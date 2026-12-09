"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

type TrackItem = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  lyricHook: string;
  src: string;
  durationSec: number;
};

const EP_TRACKS: TrackItem[] = [
  {
    id: "machi-no-akari",
    number: "01",
    title: "街のあかり",
    subtitle: "終電帰りの夜に沁みるソウルロック・バラード",
    lyricHook: "「傷だらけでいいから凛と前を向け」",
    src: "/audio/machi-no-akari-preview.mp3",
    durationSec: 35,
  },
  {
    id: "ano-tsuki-wo-yurase",
    number: "02",
    title: "あの月を揺らせ",
    subtitle: "理屈抜きで身体が動くロック・アンセム",
    lyricHook: "「こんな騒がしい夜に 何かが起きないはずはない」",
    src: "/audio/ano-tsuki-wo-yurase-preview.mp3",
    durationSec: 35,
  },
  {
    id: "shibireru-koi-no-uta",
    number: "03",
    title: "シビれる恋の唄歌いながら行こうぜ",
    subtitle: "理屈抜きで拳が上がる、ストレート・ロックンロール",
    lyricHook: "「シビれる恋の唄 歌いながら行こうぜ」",
    src: "/audio/shibireru-koi-no-uta-preview.mp3",
    durationSec: 35,
  },
];

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function EpPreviewPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(35);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (activeId) {
        const track = EP_TRACKS.find((t) => t.id === activeId);
        trackEvent("complete_audio_preview", {
          track_id: activeId,
          track_title: track?.title || activeId,
        });
      }
    };
    const onError = () => {
      setIsPlaying(false);
      setErrorMsg("音声の読み込みに失敗しました。通信環境をご確認のうえ再度お試しください。");
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [activeId]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  async function handleToggle(track: TrackItem) {
    const audio = audioRef.current;
    if (!audio) return;
    setErrorMsg("");

    if (activeId === track.id) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        try {
          await audio.play();
          setIsPlaying(true);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setErrorMsg("ブラウザの設定により再生がブロックされました。もう一度タップしてください。");
        }
      }
      return;
    }

    audio.pause();
    audio.src = track.src;
    audio.currentTime = 0;
    setActiveId(track.id);
    setCurrentTime(0);
    setDuration(track.durationSec);

    try {
      await audio.play();
      setIsPlaying(true);
      trackEvent("play_audio_preview", {
        track_id: track.id,
        track_title: track.title,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setIsPlaying(false);
      setErrorMsg("音声の再生を開始できませんでした。もう一度再生ボタンをタップしてください。");
    }
  }

  return (
    <div className="mb-12 border border-[#f97316]/40 bg-[#1c263d] p-6 md:p-8">
      <audio ref={audioRef} preload="none" />

      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#fb923c]/30 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.35em] text-[#f97316] uppercase">
            2026 EP PREVIEW ／ 35 SEC
          </p>
          <h3 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#faf7f2] md:text-2xl">
            『何度目かの始まり』オリジナル3曲 試聴
          </h3>
          <p className="mt-1 font-[var(--font-serif-ja)] text-sm text-[#d6cdc0]">
            SNS動画で使用中の最新オリジナル音源（作詞・作曲：カミジョウテツヤ）をこの場ですぐ35秒試聴できます。
          </p>
        </div>
        <span className="self-start border border-[#f97316]/40 bg-[#f97316]/10 px-3 py-1 font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.15em] text-[#f97316] sm:self-auto">
          ログイン不要・即再生
        </span>
      </div>

      <div className="space-y-3">
        {EP_TRACKS.map((track) => {
          const isActive = activeId === track.id;
          const isThisPlaying = isActive && isPlaying;
          const progress = isActive && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

          return (
            <div
              key={track.id}
              className={`border p-4 transition-colors ${
                isActive
                  ? "border-[#f97316] bg-[#f97316]/10"
                  : "border-[#fb923c]/30 bg-[#0e1424]/80 hover:border-[#f97316]/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleToggle(track)}
                  aria-label={`${track.title}を${isThisPlaying ? "一時停止" : "35秒試聴再生"}`}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center border-2 transition-all active:scale-95 ${
                    isThisPlaying
                      ? "border-[#f97316] bg-[#f97316] text-[#0b1020] shadow-[0_0_16px_rgba(249,115,22,0.5)]"
                      : "border-[#fb923c] bg-[#f97316]/25 text-[#fbbf24] hover:bg-[#f97316] hover:text-[#0b1020]"
                  }`}
                >
                  {isThisPlaying ? (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2]">
                      <span className="mr-2 font-[var(--font-sans-mod)] text-xs text-[#f97316]">
                        {track.number}
                      </span>
                      {track.title}
                    </p>
                    <span className="font-[var(--font-sans-mod)] text-xs tabular-nums text-[#d6cdc0]">
                      {isActive ? `${formatTime(currentTime)} / ${formatTime(duration)}` : "0:35"}
                    </span>
                  </div>
                  <p className="mt-1 font-[var(--font-serif-ja)] text-xs text-[#f97316]/90">
                    {track.lyricHook}
                  </p>
                  <p className="mt-0.5 font-[var(--font-serif-ja)] text-xs text-[#d6cdc0]">
                    {track.subtitle}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-1 w-full overflow-hidden bg-[#f97316]/15">
                <div
                  className="h-full bg-[#f97316] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <p className="mt-3 font-[var(--font-serif-ja)] text-xs text-red-400" role="alert">
          {errorMsg}
        </p>
      )}

      {/* Bridge CTA from audio preview to Live Reservation */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-[#fb923c]/30 pt-5 sm:flex-row">
        <p className="font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#faf7f2]/90">
          気になった曲が1曲でもあれば、ぜひライブハウスの生音で。
        </p>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link
            href="/reserve"
            onClick={() => trackEvent("click_preview_to_reserve")}
            className="bg-[#f97316] px-6 py-3 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#0b1020] transition-colors hover:bg-[#ea6c0a]"
          >
            次回ライブを予約する →
          </Link>
          <a
            href="#notify"
            onClick={() => trackEvent("click_preview_to_notify")}
            className="border border-[#f97316]/40 px-5 py-3 text-center font-[var(--font-sans-mod)] text-xs tracking-[0.12em] text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
          >
            先行お知らせ登録
          </a>
        </div>
      </div>
    </div>
  );
}
