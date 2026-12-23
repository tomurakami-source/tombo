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
  const standyRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [scriptsReady, setScriptsReady] = useState(false);
  const [arStarted, setArStarted] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [standySrc, setStandySrc] = useState<string>(FALLBACK_IMAGE_PATH);

  // Make html & body transparent on /ar-test so MindAR's camera <video> (z-index: -2) is never hidden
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

    const onFound = () => {
      setTargetFound(true);
      // Trigger pop-up standy bounce animation on each recognition
      if (standyRef.current) {
        standyRef.current.dispatchEvent(new CustomEvent("ar-popup"));
      }
      if (videoRef.current) {
        videoRef.current.muted = soundMuted;
        videoRef.current.play().catch(() => {});
      }
      if (audioRef.current && !soundMuted) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    };

    const onLost = () => {
      setTargetFound(false);
      if (videoRef.current) {
        videoRef.current.pause();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };

    targetEl.addEventListener("targetFound", onFound);
    targetEl.addEventListener("targetLost", onLost);
    return () => {
      targetEl.removeEventListener("targetFound", onFound);
      targetEl.removeEventListener("targetLost", onLost);
    };
  }, [scriptsReady, soundMuted]);

  async function handleStartAr() {
    setErrorMsg("");
    // Unlock video and audio on user gesture for iOS Safari
    if (videoRef.current) {
      try {
        videoRef.current.muted = true;
        await videoRef.current.play();
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        videoRef.current.muted = soundMuted;
      } catch {
        // Ignore if video is unavailable
      }
    }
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
      // Ensure MindAR's camera <video> is above body background and plays inline
      document.querySelectorAll("video").forEach((v) => {
        if (v.id !== "ar-video") {
          v.style.zIndex = "0";
          v.setAttribute("playsinline", "");
        }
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
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#121318]/95 px-6 text-center">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.28em] text-[#FF5500] uppercase">
            WebAR 2.5D / 3D Showcase (noindex)
          </p>
          <h1 className="mt-2 font-[var(--font-serif-ja)] text-2xl font-bold text-[#faf7f2]">
            The Tonbo Bunch 飛び出すAR検証
          </h1>
          <p className="mt-3 max-w-md font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
            「ARカメラを起動する」をタップし、対象画像（1/30 高円寺グリーンアップル フライヤー）をカメラにかざしてください。認識すると映像が立体的に浮かび上がります。
          </p>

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
          mindar-image="imageTargetSrc: /ar/targets.mind; autoStart: false; uiScanning: no; uiLoading: no;"
          color-space="sRGB"
          renderer="colorManagement: true, physicallyCorrectLights"
          vr-mode-ui="enabled: false"
          device-orientation-permission-ui="enabled: false"
          playsinline=""
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}
        >
          {/* @ts-expect-error A-Frame custom element */}
          <a-assets>
            <img id="kamijo-standy-tex" src={standySrc} crossOrigin="anonymous" alt="" />
            <video
              ref={videoRef}
              id="ar-video"
              src="/ar/AR.mp4"
              preload="auto"
              loop
              playsInline
              crossOrigin="anonymous"
            />
            {/* 3Dスキャン(.glb)差し替え時は以下に public/ar/kamijo.glb を配置してください
            <a-asset-item id="kamijo-glb" src="/ar/kamijo.glb" />
            */}
          {/* @ts-expect-error A-Frame custom element */}
          </a-assets>

          {/* @ts-expect-error A-Frame custom element */}
          <a-camera position="0 0 0" look-controls="enabled: false" />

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
              <a-video
                src="#ar-video"
                position="0 0.28 0"
                width="0.85"
                height="0.48"
                material="side: double"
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
          {/* @ts-expect-error A-Frame custom element */}
        </a-scene>
      )}

      {/* Fixed bottom HTML overlay UI */}
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {targetFound && (
          <div className="border border-[#FF5500] bg-[#1E1E1E]/90 px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#FF5500]">
            ● 立体AR再生中：THE TONBO BUNCH
          </div>
        )}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !soundMuted;
              setSoundMuted(next);
              if (audioRef.current) audioRef.current.muted = next;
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
