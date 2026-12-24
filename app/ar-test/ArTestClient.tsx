"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const STANDY_IMAGE_PATH = "/ar/kamijo.png";
const FALLBACK_IMAGE_PATH = "/images/band/member-kamijo.webp";
const AR_SOUND_PATH = "/audio/machi-no-akari-preview.mp3";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export default function ArTestClient() {
  const sceneRef = useRef<HTMLElement | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const dangerTargetRef = useRef<HTMLElement | null>(null);
  const standyRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dangerVideoRef = useRef<HTMLVideoElement | null>(null);
  const overlayDangerVideoRef = useRef<HTMLVideoElement | null>(null);
  const resetDangerVideoOnLost = false; // false: 一時停止のまま維持 / true: 先頭に戻す

  const [scriptsReady, setScriptsReady] = useState(false);
  const [arStarted, setArStarted] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  const [dangerFound, setDangerFound] = useState(false);
  const [manualActive, setManualActive] = useState(false);
  const [manualDanger, setManualDanger] = useState(false);
  const dangerHoldUntilRef = useRef<number>(0);
  const [lastTrigger, setLastTrigger] = useState<"none" | "mindar" | "light" | "manual">("none");
  const [holdRemainingMs, setHoldRemainingMs] = useState(0);
  const [showDebug, setShowDebug] = useState(false);
  const [targetsStatus, setTargetsStatus] = useState<string>("checking");
  const [mindarEvent, setMindarEvent] = useState<string>("init");
  const [cameraState, setCameraState] = useState<string>("idle");
  const [soundMuted, setSoundMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [standySrc, setStandySrc] = useState<string>(FALLBACK_IMAGE_PATH);
  const holdUntilRef = useRef<number>(0);

  // Make html & body transparent on /ar-test so MindAR's camera <video> is never hidden
  useEffect(() => {
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = "transparent";
    document.body.style.backgroundColor = "transparent";
    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, []);

  // Check if /ar/kamijo.png exists; if not, keep fallback without 404 console noise
  useEffect(() => {
    let cancelled = false;
    fetch("/ar/targets.mind?v=machi2", { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setTargetsStatus(`${res.status} ${res.ok ? "OK" : "ERR"}`);
      })
      .catch(() => {
        if (!cancelled) setTargetsStatus("ERR");
      });
    fetch(STANDY_IMAGE_PATH, { method: "HEAD" })
      .then((res) => {
        if (!cancelled && res.ok) {
          setStandySrc(STANDY_IMAGE_PATH);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadScript("https://aframe.io/releases/1.5.0/aframe.min.js");
        await loadScript("https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js");
        if (!cancelled) setScriptsReady(true);
      } catch {
        if (!cancelled) {
          setErrorMsg("ARライブラリの読み込みに失敗しました。通信環境をご確認のうえ再読み込みしてください。");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const targetEl = targetRef.current;
    if (!targetEl) return;

    const getKamijoHoldMs = () => {
      const dur = audioRef.current?.duration;
      return dur && Number.isFinite(dur) && dur > 0 ? Math.ceil(dur * 1000) : 35000;
    };

    const triggerHold = (source: "mindar" | "light") => {
      holdUntilRef.current = Date.now() + getKamijoHoldMs();
      setLastTrigger(source);
      setTargetFound(true);
      if (standyRef.current) {
        standyRef.current.dispatchEvent(new CustomEvent("ar-popup"));
      }
      if (audioRef.current && !soundMuted) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    };

    const onFound = () => {
      setMindarEvent("targetFound");
      triggerHold("mindar");
    };
    const onLost = () => {
      setMindarEvent("targetLost");
      // Do not immediately hide; holdUntilRef keeps it stable
    };
    const sceneEl = sceneRef.current;
    const onArReady = () => setMindarEvent("arReady");
    sceneEl?.addEventListener("arReady", onArReady);

    const onDangerFound = () => {
      setMindarEvent("targetFound(1)");
      setLastTrigger("mindar");
      // 映している間は再生を維持（targetLost 時に 1.5秒猶予へ切り替え）
      dangerHoldUntilRef.current = Number.MAX_SAFE_INTEGER;
      setDangerFound(true);
      setTargetFound(false);
      [dangerVideoRef.current, overlayDangerVideoRef.current].forEach((v) => {
        if (v) {
          v.muted = soundMuted;
          v.play().catch(() => {});
        }
      });
    };
    const onDangerLost = () => {
      setMindarEvent("targetLost(1)");
      // 手ブレ対策の1.5秒猶予後に必ず pause() & 非表示
      dangerHoldUntilRef.current = Date.now() + 1500;
    };
    const dangerEl = dangerTargetRef.current;
    dangerEl?.addEventListener("targetFound", onDangerFound);
    dangerEl?.addEventListener("targetLost", onDangerLost);

    targetEl.addEventListener("targetFound", onFound);
    targetEl.addEventListener("targetLost", onLost);
    return () => {
      sceneEl?.removeEventListener("arReady", onArReady);
      targetEl.removeEventListener("targetFound", onFound);
      targetEl.removeEventListener("targetLost", onLost);
      dangerEl?.removeEventListener("targetFound", onDangerFound);
      dangerEl?.removeEventListener("targetLost", onDangerLost);
    };
  }, [scriptsReady, soundMuted]);

  // Light-reactive detection (streetlights / neon / bright lights) + 4s hold timer
  useEffect(() => {
    if (!arStarted) return;
    const probeCanvas = document.createElement("canvas");
    probeCanvas.width = 16;
    probeCanvas.height = 16;
    const ctx = probeCanvas.getContext("2d", { willReadFrequently: true });

    const runLightProbe = () => {
      const now = Date.now();
      const remaining = Math.max(0, holdUntilRef.current - now);
      setHoldRemainingMs(remaining);

      const dangerRemaining = Math.max(0, dangerHoldUntilRef.current - now);
      if (dangerRemaining === 0 && !manualDanger) {
        setDangerFound(false);
        [dangerVideoRef.current, overlayDangerVideoRef.current].forEach((v) => {
          if (v && !v.paused) {
            v.pause();
            if (resetDangerVideoOnLost) v.currentTime = 0;
          }
        });
      }

      if (remaining === 0 && !manualActive) {
        setTargetFound(false);
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
      }

      // Skip light-probe Kamijo trigger while targetIndex 1 (AR.mp4) is active
      if (dangerRemaining > 0 || manualDanger) return;

      if (!ctx) return;
      const video = document.querySelector("video");
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;

      try {
        ctx.drawImage(video, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let brightPixels = 0;
        for (let i = 0; i < data.length; i += 4) {
          const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (luma >= 215) brightPixels++;
        }
        const brightRatio = brightPixels / (16 * 16);
        if (brightRatio >= 0.06) {
          const aDur = audioRef.current?.duration;
          const holdMs = aDur && Number.isFinite(aDur) && aDur > 0 ? Math.ceil(aDur * 1000) : 35000;
          holdUntilRef.current = now + holdMs;
          setLastTrigger("light");
          setTargetFound((prev) => {
            if (!prev && standyRef.current) {
              standyRef.current.dispatchEvent(new CustomEvent("ar-popup"));
            }
            return true;
          });
          if (audioRef.current && !soundMuted && audioRef.current.paused) {
            audioRef.current.play().catch(() => {});
          }
        }
      } catch {
        // Ignore cross-origin or transient frame errors
      }
    };

    runLightProbe();
    const interval = window.setInterval(runLightProbe, 180);

    return () => window.clearInterval(interval);
  }, [arStarted, manualActive, manualDanger, soundMuted]);

  async function handleStartAr() {
    setErrorMsg("");
    // Unlock audio on user gesture for iOS Safari
    if (audioRef.current) {
      try {
        audioRef.current.muted = true;
        await audioRef.current.play();
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.muted = soundMuted;
      } catch {
        // Ignore if audio file is unavailable
      }
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sceneEl = sceneRef.current as any;
      const system = sceneEl?.systems?.["mindar-image-system"];
      if (!system) {
        setErrorMsg("ARシステムの初期化中です。数秒待ってからもう一度タップしてください。");
        return;
      }
      await system.start();
      setCameraState("active");
      // Ensure MindAR's camera <video> is visible above body and behind A-Frame canvas
      const enforceCameraVideoStyle = () => {
        document.querySelectorAll("video").forEach((v) => {
          if (v.id === "ar-video-danger" || v.dataset.arContent === "true") return;
          v.setAttribute("playsinline", "");
          v.setAttribute("muted", "");
          v.setAttribute("autoplay", "");
          v.muted = true;
          Object.assign(v.style, {
            position: "fixed",
            top: "0",
            left: "0",
            width: "100vw",
            height: "100vh",
            objectFit: "cover",
            display: "block",
            visibility: "visible",
            opacity: "1",
            zIndex: "0",
            pointerEvents: "none",
          });
        });
        const canvas = sceneEl?.querySelector("canvas");
        if (canvas) {
          canvas.style.position = "fixed";
          canvas.style.inset = "0";
          canvas.style.zIndex = "1";
          canvas.style.background = "transparent";
        }
        if (sceneEl?.renderer?.domElement) {
          sceneEl.renderer.domElement.style.background = "transparent";
        }
      };
      enforceCameraVideoStyle();
      const observer = new MutationObserver(() => enforceCameraVideoStyle());
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
      if (sceneEl?.renderer) {
        sceneEl.renderer.setClearColor(0x000000, 0);
      }
      sceneEl?.addEventListener("renderstart", () => {
        if (sceneEl?.renderer) {
          sceneEl.renderer.setClearColor(0x000000, 0);
        }
        enforceCameraVideoStyle();
      });
      setArStarted(true);
    } catch {
      setErrorMsg("カメラの起動が許可されませんでした。ブラウザのカメラ権限を許可して再試行してください。");
    }
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-transparent text-[#faf7f2]">
      <audio ref={audioRef} src={AR_SOUND_PATH} preload="none" playsInline />

      {/* Start overlay (required for iOS Safari user-gesture camera & audio unlock) */}
      {!arStarted && (
        <div className="fixed inset-0 z-40 flex flex-col items-center overflow-y-auto bg-[#121318]/95 px-6 py-10 text-center">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.28em] text-[#FF5500] uppercase">
            WebAR 2.5D / 3D Showcase (noindex)
          </p>
          <h1 className="mt-2 font-[var(--font-serif-ja)] text-2xl font-bold text-[#faf7f2]">
            The Tonbo Bunch 飛び出すAR検証
          </h1>
          <p className="mt-3 max-w-md font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
            「ARカメラを起動する」をタップし、対象画像（『街のあかり』バナー画像）をカメラにかざしてください。認識するとカミジョウが立体的に起き上がります。
          </p>

          <div className="mt-6 flex w-full max-w-xs flex-col items-center gap-24 pb-8">
            <div className="w-56 overflow-hidden rounded border border-[#FF5500]/50 bg-[#1E1E1E] p-2">
              <img
                src="/images/tracks/machi-no-akari.jpg"
                alt="街のあかり ターゲット画像"
                className="h-auto w-full rounded-sm object-cover"
              />
              <p className="mt-1.5 text-[11px] text-[#d6d3ce]">▲ ①『街のあかり』（立体カミジョウ）</p>
            </div>
            <div className="w-56 overflow-hidden rounded border border-[#FF5500]/50 bg-[#1E1E1E] p-2">
              <img
                src="/ar/flyer-target.jpg"
                alt="まぜるな危険 フライヤー ターゲット画像"
                className="h-auto w-full rounded-sm bg-white object-contain"
              />
              <p className="mt-1.5 text-[11px] text-[#d6d3ce]">▲ ②『まぜるな危険』（AR.mp4 再生）</p>
            </div>
          </div>

          <button
            type="button"
            disabled={!scriptsReady}
            onClick={handleStartAr}
            className="mt-6 bg-[#FF5500] px-7 py-4 font-[var(--font-sans-mod)] text-sm font-black tracking-[0.1em] text-[#121318] transition-colors hover:bg-[#fb923c] disabled:opacity-40"
          >
            {scriptsReady ? "ARカメラを起動する" : "ARライブラリ読込中..."}
          </button>

          {errorMsg && (
            <p className="mt-4 max-w-sm text-xs text-red-400" role="alert">
              {errorMsg}
            </p>
          )}

          <Link
            href="/"
            className="mt-6 font-[var(--font-sans-mod)] text-xs text-[#d6d3ce] underline underline-offset-4 hover:text-[#FF5500]"
          >
            ← LPトップへ戻る
          </Link>
        </div>
      )}

      {/* MindAR + A-Frame 3-Layer Z-Axis Scene */}
      {scriptsReady && (
        // @ts-expect-error A-Frame custom element
        <a-scene
          ref={sceneRef}
          mindar-image="imageTargetSrc: /ar/targets.mind?v=multi1; autoStart: false; uiScanning: no; uiLoading: no;"
          color-space="sRGB"
          renderer="alpha: true; antialias: true; colorManagement: true; physicallyCorrectLights: true;"
          vr-mode-ui="enabled: false"
          device-orientation-permission-ui="enabled: false"
          playsinline=""
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}
        >
          {/* @ts-expect-error A-Frame custom element */}
          <a-assets>
            <img id="kamijo-standy-tex" src={standySrc} crossOrigin="anonymous" alt="" />
            <video
              ref={dangerVideoRef}
              id="ar-video-danger"
              src="/ar/AR.mp4"
              preload="metadata"
              loop
              muted
              playsInline
              crossOrigin="anonymous"
            />
            {/* 3Dスキャン(.glb)差し替え時は以下に public/ar/kamijo.glb を配置してください
            <a-asset-item id="kamijo-glb" src="/ar/kamijo.glb" />
            */}
          {/* @ts-expect-error A-Frame custom element */}
          </a-assets>

          {/* @ts-expect-error A-Frame custom element */}
          <a-camera position="0 0 0" look-controls="enabled: false">
            {/* 街の明かり / 手動トリガー時に見切れず・途切れず表示するカメラ正面AR */}
            {(targetFound || manualActive) && (
              // @ts-expect-error A-Frame custom element
              <a-entity position="0 -0.05 -1.5">
                {/* リムライト風の暖色ポイントライト */}
                {/* @ts-expect-error A-Frame custom element */}
                <a-light type="point" color="#FF5500" intensity="2.0" position="0 0.6 0.4" />
                {/* @ts-expect-error A-Frame custom element */}
                <a-ring
                  position="0 0.1 -0.15"
                  radius-inner="0.42"
                  radius-outer="0.46"
                  color="#FF5500"
                  animation="property: rotation; to: 0 0 -360; loop: true; dur: 9000; easing: linear"
                />
                {/* @ts-expect-error A-Frame custom element */}
                <a-image
                  src="#kamijo-standy-tex"
                  position="0 0.12 0"
                  width="0.62"
                  height="0.62"
                  material="side: double; transparent: true; alphaTest: 0.1"
                  animation__float="property: position; from: 0 0.10 0; to: 0 0.15 0; dur: 1400; dir: alternate; loop: true; easing: easeInOutSine"
                />
              {/* @ts-expect-error A-Frame custom element */}
              </a-entity>
            )}
          {/* @ts-expect-error A-Frame custom element */}
          </a-camera>

          {/* @ts-expect-error A-Frame custom element */}
          <a-entity ref={targetRef} mindar-image-target="targetIndex: 0">
            {/* =========================================================
                1. 背面レイヤー (Z = 0.05): #1E1E1E レコード盤 ＋ #FF5500 ネオンリング回転
               ========================================================= */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-entity
              position="0 0 0.05"
              animation="property: rotation; to: 0 0 -360; loop: true; dur: 9000; easing: linear"
            >
              {/* @ts-expect-error A-Frame custom element */}
              <a-cylinder
                rotation="90 0 0"
                radius="0.48"
                height="0.015"
                color="#1E1E1E"
                opacity="0.92"
              />
              {/* @ts-expect-error A-Frame custom element */}
              <a-ring
                position="0 0 0.01"
                radius-inner="0.45"
                radius-outer="0.49"
                color="#FF5500"
              />
              {/* @ts-expect-error A-Frame custom element */}
              <a-ring
                position="0 0 0.012"
                radius-inner="0.16"
                radius-outer="0.18"
                color="#FF5500"
              />
            {/* @ts-expect-error A-Frame custom element */}
            </a-entity>

            {/* =========================================================
                2. 中間レイヤー (Z = 0.25): 飛び出すアクスタ立ち絵（90度起き上がり＋浮遊）
               ========================================================= */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-entity
              ref={standyRef}
              position="0 -0.08 0.25"
              rotation="90 0 0"
              animation__popup="property: rotation; from: 90 0 0; to: 0 0 0; dur: 850; easing: easeOutBack; startEvents: ar-popup"
            >
              {/* @ts-expect-error A-Frame custom element */}
              <a-image
                src="#kamijo-standy-tex"
                position="0 0.28 0"
                width="0.56"
                height="0.56"
                material="side: double; transparent: true; alphaTest: 0.1"
                animation__float="property: position; from: 0 0.27 0; to: 0 0.31 0; dur: 1400; dir: alternate; loop: true; easing: easeInOutSine"
              />

              {/* 3Dモデル(.glb)へ差し替える場合は上の <a-image> をコメントアウトし、以下を有効化してください:
              <a-gltf-model
                src="#kamijo-glb"
                position="0 0 0"
                scale="0.35 0.35 0.35"
                animation__float="property: position; from: 0 0 0; to: 0 0.04 0; dur: 1400; dir: alternate; loop: true; easing: easeInOutSine"
              />
              */}
            {/* @ts-expect-error A-Frame custom element */}
            </a-entity>

            {/* =========================================================
                3. 前面レイヤー (Z = 0.45): 視差タイトルプレート ＋ 光のパーティクル
               ========================================================= */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-entity position="0 -0.26 0.45">
              {/* @ts-expect-error A-Frame custom element */}
              <a-plane width="0.98" height="0.22" color="#1E1E1E" opacity="0.94" />
              {/* @ts-expect-error A-Frame custom element */}
              <a-plane
                position="0 0.105 0.005"
                width="0.98"
                height="0.015"
                color="#FF5500"
              />
              {/* @ts-expect-error A-Frame custom element */}
              <a-text
                value="THE TONBO BUNCH"
                position="0 0.03 0.01"
                align="center"
                color="#FF5500"
                width="1.9"
              />
              {/* @ts-expect-error A-Frame custom element */}
              <a-text
                value="2027.01.30 KOENJI GREEN APPLE"
                position="0 -0.05 0.01"
                align="center"
                color="#FAF7F2"
                width="1.35"
              />
            {/* @ts-expect-error A-Frame custom element */}
            </a-entity>

            {/* Floating light particles for parallax depth */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-sphere
              position="-0.38 0.32 0.45"
              radius="0.022"
              color="#FF5500"
              animation="property: position; from: -0.38 0.28 0.45; to: -0.38 0.38 0.45; dur: 1600; dir: alternate; loop: true"
            />
            {/* @ts-expect-error A-Frame custom element */}
            <a-sphere
              position="0.38 0.22 0.42"
              radius="0.018"
              color="#FAF7F2"
              animation="property: position; from: 0.38 0.20 0.42; to: 0.38 0.30 0.42; dur: 1900; dir: alternate; loop: true"
            />
          {/* @ts-expect-error A-Frame custom element */}
          </a-entity>

          {/* 2つ目のターゲット (targetIndex: 1): 「まぜるな危険」フライヤー → AR.mp4 再生 */}
          {/* @ts-expect-error A-Frame custom element */}
          <a-entity ref={dangerTargetRef} mindar-image-target="targetIndex: 1">
            {/* @ts-expect-error A-Frame custom element */}
            <a-video
              src="#ar-video-danger"
              width="1"
              height="0.5625"
              position="0 0 0"
            />
          {/* @ts-expect-error A-Frame custom element */}
          </a-entity>
          {/* @ts-expect-error A-Frame custom element */}
        </a-scene>
      )}

      {/* Top-right Debug toggle */}
      {arStarted && (
        <div className="fixed top-3 right-3 z-30 flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => setShowDebug((v) => !v)}
            className="rounded border border-white/25 bg-[#121318]/80 px-2.5 py-1 font-mono text-[10px] text-[#faf7f2] backdrop-blur-sm"
          >
            {showDebug ? "Debug: ON" : "Debug"}
          </button>
          {showDebug && (
            <div className="rounded border border-[#FF5500]/50 bg-[#121318]/85 px-2.5 py-1.5 font-mono text-[10px] leading-tight text-green-400">
              <div>cam: {cameraState} | mindar: {scriptsReady ? "ready" : "loading"}</div>
              <div>targets.mind: {targetsStatus}</div>
              <div>event: {mindarEvent} | trig: {lastTrigger}</div>
              <div>visible: {String(targetFound || manualActive)} | scale: 1 | hold: {(holdRemainingMs / 1000).toFixed(1)}s</div>
            </div>
          )}
        </div>
      )}

      {/* Guaranteed 2.5D Kamijo + Neon Ring overlay when targetIndex 0 / light / manualActive */}
      {arStarted && (targetFound || manualActive) && !(dangerFound || manualDanger) && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
          <div className="relative flex flex-col items-center">
            <div className="h-56 w-56 animate-spin rounded-full border-4 border-dashed border-[#FF5500]/80 shadow-[0_0_30px_rgba(255,85,0,0.45)]" style={{ animationDuration: "9s" }} />
            <img
              src={standySrc}
              alt="カミジョウ 立体AR"
              className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 animate-bounce rounded-full object-cover shadow-[0_12px_32px_rgba(0,0,0,0.75)] ring-2 ring-[#FF5500]"
              style={{ animationDuration: "2.4s" }}
            />
            <div className="mt-4 border border-[#FF5500] bg-[#1E1E1E]/90 px-4 py-1.5 text-center shadow-lg">
              <p className="font-[var(--font-sans-mod)] text-xs font-black tracking-widest text-[#FF5500]">
                THE TONBO BUNCH
              </p>
              <p className="font-[var(--font-sans-mod)] text-[10px] text-[#faf7f2]">
                2027.01.30 KOENJI GREEN APPLE
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Guaranteed AR.mp4 video overlay when targetIndex 1 (flyer) or manualDanger is active */}
      {arStarted && (dangerFound || manualDanger) && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-4">
          <div className="w-full max-w-sm overflow-hidden rounded border-2 border-[#FF5500] bg-[#121318]/90 shadow-[0_0_30px_rgba(255,85,0,0.5)]">
            <video
              ref={overlayDangerVideoRef}
              src="/ar/AR.mp4"
              data-ar-content="true"
              autoPlay
              loop
              muted={soundMuted}
              playsInline
              className="aspect-video w-full object-cover"
            />
            <div className="border-t border-[#FF5500]/40 bg-[#1E1E1E] px-3 py-1.5 text-center">
              <p className="font-[var(--font-sans-mod)] text-xs font-black tracking-wider text-[#FF5500]">
                まぜるな危険 — 2027.01.30 高円寺グリーンアップル
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fixed bottom HTML overlay UI */}
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {(targetFound || manualActive) && (
          <div className="border border-[#FF5500] bg-[#1E1E1E]/90 px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#FF5500]">
            ● 立体AR再生中：THE TONBO BUNCH
          </div>
        )}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !manualActive;
              setManualActive(next);
              if (next) {
                setManualDanger(false);
                setLastTrigger("manual");
              }
            }}
            className="border border-[#FF5500] bg-[#1E1E1E]/90 px-3 py-2 font-[var(--font-sans-mod)] text-xs font-bold text-[#FF5500] backdrop-blur-sm hover:bg-[#FF5500] hover:text-[#121318]"
          >
            {manualActive ? "①カミジョウ: ON" : "①カミジョウテスト"}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !manualDanger;
              setManualDanger(next);
              if (next) {
                setManualActive(false);
                setLastTrigger("manual");
              }
            }}
            className="border border-[#FF5500] bg-[#1E1E1E]/90 px-3 py-2 font-[var(--font-sans-mod)] text-xs font-bold text-[#FF5500] backdrop-blur-sm hover:bg-[#FF5500] hover:text-[#121318]"
          >
            {manualDanger ? "②AR.mp4: ON" : "②AR.mp4テスト"}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !soundMuted;
              setSoundMuted(next);
              if (audioRef.current) audioRef.current.muted = next;
              if (dangerVideoRef.current) dangerVideoRef.current.muted = next;
            }}
            className="border border-white/20 bg-[#1E1E1E]/90 px-3 py-2 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] backdrop-blur-sm hover:border-[#FF5500]"
          >
            {soundMuted ? "♪ 音声OFF" : "♪ 音声ON"}
          </button>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            className="border border-[#FF5500]/60 bg-[#1E1E1E]/90 px-4 py-2 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] backdrop-blur-sm hover:border-[#FF5500] hover:text-[#FF5500]"
          >
            AR認識テスト中（うまく映らない場合はこちら）
          </button>
        </div>

        {showHelp && (
          <div className="pointer-events-auto w-full max-w-md border border-[#FF5500] bg-[#1E1E1E]/95 p-4 text-left text-xs leading-relaxed text-[#d6d3ce]">
            <p className="font-bold text-[#FF5500]">認識しにくい場合のチェックポイント</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>対象画像（『街のあかり』バナー）を画面いっぱいに映し、20〜30cm離してください。</li>
              <li>斜めから覗き込むと、背面リング・アクスタ・前面プレートの3層立体視差が確認できます。</li>
              <li>iOS Safari でカメラが止まる場合は「設定 &gt; Safari &gt; カメラ」を許可にして再読み込みしてください。</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
