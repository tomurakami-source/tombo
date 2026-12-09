"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { filterActiveLivesClient } from "@/lib/liveDate";
import { formatPreviewTime, useAudioPreview } from "./AudioPreviewContext";

export type HeroLiveSummary = {
  slug: string;
  date: string;
  title?: string;
  label: string;
  venue: string;
  price: number;
  drinkFee: number | null;
  status: "upcoming" | "soldout" | "past";
};

type Props = {
  upcomingLives?: HeroLiveSummary[];
};

export default function Hero({ upcomingLives = [] }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeLives, setActiveLives] = useState<HeroLiveSummary[]>(upcomingLives);
  const { activeTrack, isPlaying, currentTime, duration, toggleTrack } = useAudioPreview();

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
    setActiveLives(filterActiveLivesClient(upcomingLives));
  }, [upcomingLives]);

  const bookableLives = activeLives.filter((l) => l.status !== "soldout");
  const upcomingLive = bookableLives[0] ?? activeLives[0] ?? null;
  const extraCount = Math.max(0, activeLives.length - 1);
  const hasBookableLive = bookableLives.length > 0;
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const priceSummary = upcomingLive
    ? upcomingLive.drinkFee !== null
      ? `¥${upcomingLive.price.toLocaleString()}＋1D ¥${upcomingLive.drinkFee.toLocaleString()}（総額¥${(
          upcomingLive.price + upcomingLive.drinkFee
        ).toLocaleString()}）`
      : `¥${upcomingLive.price.toLocaleString()}＋別途1D`
    : null;

  return (
    <section className="relative w-full overflow-hidden bg-[#0e1424] pt-2 pb-7 md:pt-6 md:pb-12">
      {/* Top orange accent bar */}
      <div
        className="absolute top-0 right-0 left-0 z-20 h-[3px] bg-[#f97316]"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-[calc(100svh-76px)] max-w-4xl flex-col justify-between px-4 md:min-h-0">
        {/* 1. Compact MV video stage (brightened overlay + real band WebP poster fallback) */}
        <div className="relative overflow-hidden border border-[#fb923c]/35 bg-[#151d30]">
          <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8]">
            <video
              ref={videoRef}
              className="h-full w-full object-cover object-center"
              poster="/images/band/band-group-studio.webp"
              muted
              autoPlay
              loop
              playsInline
              preload="auto"
              aria-label="The Tonbo Bunch 公式MVダイジェスト映像"
            >
              <source src="/hero.mp4" type="video/mp4" />
            </video>
          </div>
          {/* Soft bottom legibility gradient only — keeps MV visuals bright and clear */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1424]/90 via-[#0e1424]/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute right-0 bottom-0 left-0 p-4 sm:p-6">
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.32em] text-[#fb923c] uppercase sm:text-xs">
              Neo-Heisei Soul Rock ／ TOKYO
            </p>
            <h1
              className="glitch-text mt-1 font-[var(--font-sans-mod)] text-3xl font-black tracking-tight text-[#faf7f2] sm:text-5xl md:text-6xl"
              data-text="The Tonbo Bunch"
            >
              The Tonbo Bunch
            </h1>
            <p className="mt-1 font-[var(--font-serif-ja)] text-sm font-medium text-[#faf7f2]/95 sm:text-lg">
              平成の熱狂を、令和のビートで。
            </p>
          </div>
        </div>

        {/* 2. Instant 1-tap 35s audio preview bar inside FV (TOP1 & TOP3) */}
        <div className="mt-3 border border-[#fb923c]/40 bg-[#1c263d] p-3.5 sm:p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleTrack(activeTrack, "hero_fv")}
              aria-label={`${activeTrack.title}を${isPlaying ? "一時停止" : "35秒サビ試聴再生"}`}
              className={`flex h-12 w-12 shrink-0 items-center justify-center border transition-all active:scale-95 ${
                isPlaying
                  ? "border-[#f97316] bg-[#f97316] text-[#0b1020]"
                  : "border-[#faf7f2] bg-[#faf7f2] text-[#0b1020] hover:border-[#f97316] hover:bg-[#f97316]"
              }`}
            >
              {isPlaying ? (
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
              <div className="flex items-center justify-between gap-2">
                <span className="font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.2em] text-[#fb923c] uppercase">
                  {isPlaying ? "NOW PLAYING ／ 35秒サビ試聴" : "TAP TO LISTEN ／ まず35秒試聴"}
                </span>
                <span className="font-[var(--font-sans-mod)] text-[11px] tabular-nums text-[#d6cdc0]">
                  {isPlaying || currentTime > 0
                    ? `${formatPreviewTime(currentTime)} / ${formatPreviewTime(duration)}`
                    : "0:35"}
                </span>
              </div>
              <p className="mt-0.5 truncate font-[var(--font-serif-ja)] text-sm font-bold text-[#faf7f2]">
                {activeTrack.title}
                <span className="ml-2 text-xs font-normal text-[#d6cdc0]">
                  {activeTrack.lyricHook}
                </span>
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden bg-[#0e1424]">
                <div
                  className="h-full bg-[#f97316] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#d6cdc0]">
            <span>ログイン不要・音が出ます</span>
            <a
              href="#discography"
              onClick={() => trackEvent("click_hero_preview")}
              className="font-bold text-[#fb923c] underline underline-offset-2 hover:text-[#faf7f2]"
            >
              他2曲もスワイプで聴く ↓
            </a>
          </div>
        </div>

        {/* 3. Primary CTA + 1-line price/condition transparency (TOP1, TOP6, TOP10) */}
        <div className="mt-3 space-y-2">
          {hasBookableLive && upcomingLive ? (
            <>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href="#live"
                  onClick={() => trackEvent("click_hero_reserve")}
                  className="btn-reserve flex flex-1 items-center justify-center gap-2 border-2 border-[#f97316] bg-[#f97316] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.12em] text-[#0b1020] transition-colors hover:bg-[#fb923c]"
                >
                  <span>次回ライブを予約する（30秒）</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Link
                  href={`/reserve?live=${encodeURIComponent(upcomingLive.slug)}`}
                  onClick={() => trackEvent("click_hero_live_badge")}
                  className="flex items-center justify-center border border-[#fb923c]/50 bg-[#151d30] px-5 py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.1em] text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#fb923c] sm:w-auto"
                >
                  専用予約フォームへ ↗
                </Link>
              </div>
              <p className="border-l-2 border-[#f97316] bg-[#151d30] px-3 py-2 font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6cdc0]">
                <strong className="text-[#faf7f2]">
                  {upcomingLive.label}｜{upcomingLive.venue}
                </strong>
                {extraCount > 0 && (
                  <span className="ml-1.5 inline-block bg-[#f97316] px-1.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#0b1020]">
                    ＋他{extraCount}公演
                  </span>
                )}
                <br />
                {priceSummary}・当日受付にて現金精算・キャンセルは公式X（@the_tonbo_bunch）DMまで
              </p>
            </>
          ) : (
            <>
              <a
                href="#notify"
                onClick={() => trackEvent("click_hero_notify")}
                className="btn-reserve block w-full border-2 border-[#f97316] bg-[#f97316] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.12em] text-[#0b1020] transition-colors hover:bg-[#fb923c]"
              >
                次回ライブ先行案内を受け取る（無料） ↓
              </a>
              <p className="text-center font-[var(--font-serif-ja)] text-[11px] text-[#d6cdc0]">
                現在次回日程を調整中。月1通以下・解除いつでもOKのお知らせメールで最速ご案内します。
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
