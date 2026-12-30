"use client";

import { useEffect, useRef, useState } from "react";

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

export default function ArProductionClient() {
  const sceneRef = useRef<HTMLElement | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const dangerTargetRef = useRef<HTMLElement | null>(null);
  const dangerVideoRef = useRef<HTMLVideoElement | null>(null);

  const [scriptsReady, setScriptsReady] = useState(false);
  const [arStarted, setArStarted] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  const [dangerFound, setDangerFound] = useState(false);
  const [targetsStatus, setTargetsStatus] = useState<string>("checking");
  const [mindarEvent, setMindarEvent] = useState<string>("init");
  const [cameraState, setCameraState] = useState<string>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!arStarted) return;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = "transparent";
    document.body.style.backgroundColor = "transparent";
    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, [arStarted]);

  useEffect(() => {
    let cancelled = false;
    fetch("/ar/targets.mind?v=machi2", { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setTargetsStatus(`${res.status} ${res.ok ? "OK" : "ERR"}`);
      })
      .catch(() => {
        if (!cancelled) setTargetsStatus("ERR");
      });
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
      } catch (e) {
        if (!cancelled) {
          setErrorMsg(e instanceof Error ? e.message : "ARライブラリの読み込みに失敗しました。");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!scriptsReady || !arStarted) return;
    const sceneEl = sceneRef.current;
    const targetEl = targetRef.current;
    const dangerEl = dangerTargetRef.current;
    if (!sceneEl) return;

    const onArReady = () => {
      setMindarEvent("arReady");
      setCameraState("active");
    };
    const onArError = () => {
      setMindarEvent("arError");
      setCameraState("error");
      setErrorMsg("カメラの起動に失敗しました。ブラウザのカメラ許可をご確認ください。");
    };

    const onFound0 = () => setTargetFound(true);
    const onLost0 = () => setTargetFound(false);
    const onFound1 = () => {
      setDangerFound(true);
      dangerVideoRef.current?.play().catch(() => {});
    };
    const onLost1 = () => {
      setDangerFound(false);
      dangerVideoRef.current?.pause();
    };

    sceneEl.addEventListener("arReady", onArReady);
    sceneEl.addEventListener("arError", onArError);
    targetEl?.addEventListener("targetFound", onFound0);
    targetEl?.addEventListener("targetLost", onLost0);
    dangerEl?.addEventListener("targetFound", onFound1);
    dangerEl?.addEventListener("targetLost", onLost1);

    return () => {
      sceneEl.removeEventListener("arReady", onArReady);
      sceneEl.removeEventListener("arError", onArError);
      targetEl?.removeEventListener("targetFound", onFound0);
      targetEl?.removeEventListener("targetLost", onLost0);
      dangerEl?.removeEventListener("targetFound", onFound1);
      dangerEl?.removeEventListener("targetLost", onLost1);
    };
  }, [scriptsReady, arStarted]);

  const handleStartAr = () => {
    setErrorMsg("");
    setCameraState("starting");
    setArStarted(true);
  };

  return (
    <div className={arStarted ? "relative h-screen w-screen overflow-hidden bg-transparent" : "min-h-screen bg-white text-[#181A22]"}>
      {!arStarted ? (
        <main className="mx-auto max-w-3xl px-5 py-10 md:py-14">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.26em] text-[#FF5500] uppercase">
            AR SPECIAL
          </p>
          <h1 className="mt-2 font-[var(--font-serif-ja)] text-2xl font-bold text-[#181A22] md:text-3xl">
            AR動画の楽しみ方
          </h1>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="border border-black/15 bg-[#f8fafc] p-4">
              <p className="text-xs font-bold text-[#181A22]">1. 二次元バーコードをスキャン</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                お手持ちのスマートフォンやタブレットで二次元バーコードをスキャンしてください。「ARで見る」を押下してください。
              </p>
              <div className="mt-3 flex justify-center">
                <img
                  src="/images/ar-qr.png"
                  alt="AR特典ページ 二次元バーコード"
                  className="h-32 w-32 rounded border border-black/10 bg-white p-1.5 object-contain"
                />
              </div>
            </div>
            <div className="border border-black/15 bg-[#f8fafc] p-4">
              <p className="text-xs font-bold text-[#181A22]">2. サンプル画像を認識</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                カメラが起動して確認画面が出ましたら、ページ内の「サンプル画像」を認識させてください。
              </p>
            </div>
          </div>

          <div className="mt-8 border border-dashed border-black/25 bg-[#f8fafc] p-6 text-center">
            <p className="text-xs font-bold tracking-wider text-[#475569]">サンプル画像（準備中）</p>
            <p className="mt-1 text-[11px] text-[#64748b]">
              新しいターゲット画像が確定次第、ここに表示されます。
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center">
            <button
              type="button"
              onClick={handleStartAr}
              disabled={!scriptsReady}
              className="rounded-full bg-[#FF5500] px-8 py-3.5 font-[var(--font-sans-mod)] text-sm font-black tracking-[0.14em] text-white transition-colors hover:bg-[#e04a00] disabled:opacity-50"
            >
              {scriptsReady ? "ARで見る" : "AR準備中..."}
            </button>
            {errorMsg && (
              <p className="mt-3 text-xs text-red-600" role="alert">
                {errorMsg}
              </p>
            )}
          </div>
        </main>
      ) : (
        <>
          {/* Debug info only after camera start */}
          <div className="fixed top-16 left-3 z-50 rounded bg-black/75 px-3 py-2 font-mono text-[11px] leading-relaxed text-white backdrop-blur-sm">
            <div>camera: {cameraState}</div>
            <div>mindar: {mindarEvent}</div>
            <div>targets.mind: {targetsStatus}</div>
            <div>target0: {targetFound ? "FOUND" : "lost"}</div>
            <div>target1: {dangerFound ? "FOUND" : "lost"}</div>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-5 py-2 text-xs font-bold text-white backdrop-blur-sm"
          >
            終了する
          </button>

          {/* @ts-expect-error A-Frame custom element */}
          <a-scene
            ref={sceneRef}
            mindar-image="imageTargetSrc: /ar/targets.mind?v=machi2; autoStart: true; uiLoading: no; uiScanning: yes;"
            color-space="sRGB"
            renderer="colorManagement: true; physicallyCorrectLights: true; alpha: true;"
            vr-mode-ui="enabled: false"
            device-orientation-permission-ui="enabled: false"
            className="fixed inset-0 h-full w-full"
          >
            {/* @ts-expect-error A-Frame custom element */}
            <a-assets>
              <video
                ref={dangerVideoRef}
                id="ar-danger-video"
                src="/ar/AR.mp4"
                preload="auto"
                loop
                playsInline
                webkit-playsinline="true"
                muted
              />
            {/* @ts-expect-error A-Frame custom element */}
            </a-assets>

            {/* @ts-expect-error A-Frame custom element */}
            <a-camera position="0 0 0" look-controls="enabled: false" />

            {/* @ts-expect-error A-Frame custom element */}
            <a-entity ref={targetRef} mindar-image-target="targetIndex: 0">
              {/* @ts-expect-error A-Frame custom element */}
              <a-plane position="0 0 0" height="1" width="1" material="src: /images/band/member-kamijo.webp; transparent: true" />
            {/* @ts-expect-error A-Frame custom element */}
            </a-entity>

            {/* @ts-expect-error A-Frame custom element */}
            <a-entity ref={dangerTargetRef} mindar-image-target="targetIndex: 1">
              {/* @ts-expect-error A-Frame custom element */}
              <a-video src="#ar-danger-video" width="1" height="1.4" position="0 0 0" />
            {/* @ts-expect-error A-Frame custom element */}
            </a-entity>
          {/* @ts-expect-error A-Frame custom element */}
          </a-scene>
        </>
      )}
    </div>
  );
}
