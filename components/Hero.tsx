"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { filterActiveLivesClient } from "@/lib/liveDate";

type UpcomingLiveSummary = {
  date: string;
  title?: string;
  label: string;
  venue: string;
  status: "upcoming" | "soldout" | "past";
};

type Props = {
  upcomingLives?: UpcomingLiveSummary[];
};

export default function Hero({ upcomingLives = [] }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeLives, setActiveLives] = useState<UpcomingLiveSummary[]>(upcomingLives);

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

  return (
    <section className="relative h-screen w-full overflow-hidden scanlines">
      {/* Background: gradient fallback (replace src with actual video) */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        poster="/images/band/hero-poster.webp"
        muted
        autoPlay
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/hero.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay for text readability */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#020617]/55 via-[#020617]/20 to-[#020617]/75"
        aria-hidden="true"
      />

      {/* Sepia vignette */}
      <div className="vignette absolute inset-0 z-[1]" aria-hidden="true" />

      {/* Orange horizontal line accent */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] bg-[#f97316] z-10"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        {/* Band label */}
        <p
          className="mb-4 font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase fade-in-up"
          style={{ animationDelay: "0.2s", opacity: 0 }}
        >
          Neo-Heisei Soul Rock
        </p>

        {/* Band name */}
        <h1
          className="glitch-text mb-5 font-[var(--font-sans-mod)] text-5xl font-black tracking-tight text-[#f5f0e8] md:text-7xl lg:text-8xl fade-in-up"
          data-text="The Tonbo Bunch"
          style={{ animationDelay: "0.4s", opacity: 0 }}
        >
          The Tonbo Bunch
        </h1>

        {/* Tagline */}
        <p
          className="mb-1.5 font-[var(--font-serif-ja)] text-lg text-[#f5f0e8]/85 md:text-2xl fade-in-up"
          style={{ animationDelay: "0.6s", opacity: 0 }}
        >
          平成の熱狂を、令和のビートで。
        </p>
        <p
          className="mb-6 font-[var(--font-serif-ja)] text-sm text-[#a89880] md:text-lg fade-in-up"
          style={{ animationDelay: "0.7s", opacity: 0 }}
        >
          新しいロックンロールの夜明け。
        </p>

        {/* Upcoming Live Pill */}
        {upcomingLive && (
          <a
            href="#live"
            onClick={() => trackEvent("click_hero_live_badge")}
            className="fade-in-up mb-7 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border border-[#f97316]/60 bg-[#020617]/80 px-4 py-2 text-xs text-[#f5f0e8] backdrop-blur-sm transition-colors hover:border-[#f97316] hover:bg-[#f97316]/15"
            style={{ animationDelay: "0.8s", opacity: 0 }}
          >
            <span className="font-[var(--font-sans-mod)] font-black tracking-[0.15em] text-[#f97316]">
              NEXT LIVE
            </span>
            <span className="font-[var(--font-serif-ja)] font-bold">
              {upcomingLive.label}
            </span>
            <span className="text-[#a89880]">｜</span>
            <span className="font-[var(--font-serif-ja)]">{upcomingLive.venue}</span>
            {upcomingLive.status === "soldout" && (
              <span className="ml-1 bg-red-600 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#f5f0e8]">
                SOLD OUT
              </span>
            )}
            {extraCount > 0 && (
              <span className="ml-1 bg-[#f97316] px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#020617]">
                ＋他{extraCount}公演
              </span>
            )}
          </a>
        )}

        {/* Dual CTA: Reserve (or Notify when 0 bookable lives) + Instant 35s Preview */}
        <div
          className="fade-in-up flex w-full max-w-md flex-col items-center justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row"
          style={{ animationDelay: "0.9s", opacity: 0 }}
        >
          {hasBookableLive ? (
            <Link
              href="/reserve"
              onClick={() => trackEvent("click_hero_reserve")}
              className="btn-reserve inline-block w-full rounded-none border-2 border-[#f97316] bg-[#f97316] px-9 py-4 font-[var(--font-sans-mod)] text-sm font-bold tracking-[0.18em] text-[#020617] uppercase transition-all duration-300 hover:bg-transparent hover:text-[#f97316] sm:w-auto"
            >
              ライブを予約する
            </Link>
          ) : (
            <a
              href="#notify"
              onClick={() => trackEvent("click_hero_notify")}
              className="btn-reserve inline-block w-full rounded-none border-2 border-[#f97316] bg-[#f97316] px-9 py-4 font-[var(--font-sans-mod)] text-sm font-bold tracking-[0.16em] text-[#020617] uppercase transition-all duration-300 hover:bg-transparent hover:text-[#f97316] sm:w-auto"
            >
              次回ライブ案内を受け取る ↓
            </a>
          )}
          <a
            href="#discography"
            onClick={() => trackEvent("click_hero_preview")}
            className="inline-block w-full rounded-none border border-[#f5f0e8]/50 bg-[#020617]/70 px-7 py-4 font-[var(--font-sans-mod)] text-sm font-bold tracking-[0.15em] text-[#f5f0e8] backdrop-blur-sm transition-all duration-300 hover:border-[#f97316] hover:text-[#f97316] sm:w-auto"
          >
            新曲を35秒試聴する ↓
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs tracking-[0.3em] text-[#a89880]">SCROLL</span>
          <div className="h-8 w-[1px] bg-gradient-to-b from-[#f97316] to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}
