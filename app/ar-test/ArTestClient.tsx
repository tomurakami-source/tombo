"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

declare global {
  interface Window {
    AFRAME?: unknown;
  }
}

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
  const [scriptsReady, setScriptsReady] = useState(false);
  const [arStarted, setArStarted] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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
    const onFound = () => setTargetFound(true);
    const onLost = () => setTargetFound(false);
    targetEl.addEventListener("targetFound", onFound);
    targetEl.addEventListener("targetLost", onLost);
    return () => {
      targetEl.removeEventListener("targetFound", onFound);
      targetEl.removeEventListener("targetLost", onLost);
    };
  }, [scriptsReady]);

  async function handleStartAr() {
    setErrorMsg("");
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sceneEl = sceneRef.current as any;
      const system = sceneEl?.systems?.["mindar-image-system"];
      if (!system) {
        setErrorMsg("ARシステムの初期化中です。数秒待ってからもう一度タップしてください。");
        return;
      }
      await system.start();
      setArStarted(true);
    } catch {
      setErrorMsg("カメラの起動が許可されませんでした。ブラウザのカメラ権限を許可して再試行してください。");
    }
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#121318] text-[#faf7f2]">
      {/* Start overlay (required for iOS Safari user-gesture camera & inline video permission) */}
      {!arStarted && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#121318]/95 px-6 text-center">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.28em] text-[#FF5500] uppercase">
            WebAR Prototype Test (noindex)
          </p>
          <h1 className="mt-2 font-[var(--font-serif-ja)] text-2xl font-bold text-[#faf7f2]">
            The Tonbo Bunch AR検証
          </h1>
          <p className="mt-3 max-w-md font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
            「ARカメラを起動する」をタップし、対象画像（『街のあかり』バナー画像）をカメラにかざしてください。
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

      {/* MindAR + A-Frame Scene (custom elements rendered client-side) */}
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
          <a-camera position="0 0 0" look-controls="enabled: false" />

          {/* @ts-expect-error A-Frame custom element */}
          <a-entity ref={targetRef} mindar-image-target="targetIndex: 0">
            {/* Charcoal (#1E1E1E) x Orange (#FF5500) floating overlay panel */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-plane
              position="0 0 0.02"
              width="1.05"
              height="0.56"
              color="#1E1E1E"
              opacity="0.92"
            />
            {/* Orange animated border frame */}
            {/* @ts-expect-error A-Frame custom element */}
            <a-plane
              position="0 0.27 0.03"
              width="1.05"
              height="0.025"
              color="#FF5500"
              animation="property: scale; from: 0.2 1 1; to: 1 1 1; dur: 900; dir: alternate; loop: true"
            />
            {/* @ts-expect-error A-Frame custom element */}
            <a-text
              value="THE TONBO BUNCH"
              position="0 0.1 0.04"
              align="center"
              color="#FF5500"
              width="2.2"
            />
            {/* @ts-expect-error A-Frame custom element */}
            <a-text
              value="2027.01.30 KOENJI GREEN APPLE"
              position="0 -0.05 0.04"
              align="center"
              color="#FAF7F2"
              width="1.65"
            />
            {/* @ts-expect-error A-Frame custom element */}
            <a-text
              value="AR TRACKING ACTIVE"
              position="0 -0.18 0.04"
              align="center"
              color="#D6D3CE"
              width="1.2"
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
            ● ターゲット認識中：THE TONBO BUNCH
          </div>
        )}
        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          className="pointer-events-auto border border-[#FF5500]/60 bg-[#1E1E1E]/90 px-4 py-2.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] backdrop-blur-sm hover:border-[#FF5500] hover:text-[#FF5500]"
        >
          AR認識テスト中（うまく映らない場合はこちら）
        </button>

        {showHelp && (
          <div className="pointer-events-auto w-full max-w-md border border-[#FF5500] bg-[#1E1E1E]/95 p-4 text-left text-xs leading-relaxed text-[#d6d3ce]">
            <p className="font-bold text-[#FF5500]">認識しにくい場合のチェックポイント</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>対象画像（『街のあかり』バナー）を画面いっぱいに映し、20〜30cm離してください。</li>
              <li>反射や暗すぎる場所を避け、正面からゆっくりかざしてください。</li>
              <li>iOS Safari でカメラが止まる場合は「設定 &gt; Safari &gt; カメラ」を許可にして再読み込みしてください。</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
