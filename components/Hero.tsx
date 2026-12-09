"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { filterActiveLivesClient } from "@/lib/liveDate";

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

const YOUTUBE_MV_URL = "https://youtu.be/kQqYu2FCxfo";

export default function Hero({ upcomingLives = [] }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeLives, setActiveLives] = useState<HeroLiveSummary[]>(upcomingLives);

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

  const priceSummary = upcomingLive
    ? upcomingLive.drinkFee !== null
      ? `¥${upcomingLive.price.toLocaleString()}＋1D ¥${upcomingLive.drinkFee.toLocaleString()}（総額¥${(
          upcomingLive.price + upcomingLive.drinkFee
        ).toLocaleString()}）`
      : `¥${upcomingLive.price.toLocaleString()}＋別途1D`
    : null;

  return (
    <section className="relative w-full overflow-hidden bg-[#121318]">
      {/* Top orange accent bar */}
      <div
        className="absolute top-0 right-0 left-0 z-20 h-[3px] bg-[#f97316]"
        aria-hidden="true"
      />

      {/* Full-width MV stage:
          - Mobile (<768px): edge-to-edge 16:9 (~211px @ 375px) so MV + Reserve CTA + 3-track preview all fit 1st screen
          - Desktop (>=768px): full-bleed 100% viewport width MV loop
          - Poster falls back instantly to 3-piece real studio photo (EXIF=0 WebP) */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#181a22] md:aspect-auto md:h-[58vh] md:min-h-[420px] lg:h-[64vh]">
        <video
          ref={videoRef}
          className="h-full w-full object-cover object-[50%_30%]"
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

        {/* Subtle top-right full MV link badge (does not duplicate the 35s audio preview) */}
        <a
          href={YOUTUBE_MV_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("click_hero_full_mv")}
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 border border-white/25 bg-[#121318]/75 px-2.5 py-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.08em] text-[#faf7f2] backdrop-blur-sm transition-colors hover:border-[#f97316] hover:text-[#fb923c] md:top-5 md:right-5 md:px-3 md:py-1.5 md:text-xs"
        >
          <span aria-hidden="true" className="text-[#f97316]">▶</span>
          <span>フルMV (YouTube) ↗</span>
        </a>

        {/* Gradient strictly limited to bottom text strip — keeps MV visuals bright and vivid */}
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-28 bg-gradient-to-t from-[#121318] via-[#121318]/65 to-transparent md:h-40"
          aria-hidden="true"
        />

        {/* Band name + 1-line catch anchored cleanly at bottom edge */}
        <div className="absolute right-0 bottom-0 left-0 z-10 mx-auto max-w-4xl px-4 pb-3 md:pb-5">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.3em] text-[#fb923c] uppercase md:text-xs">
            Neo-Heisei Soul Rock ／ TOKYO
          </p>
          <h1
            className="glitch-text mt-0.5 font-[var(--font-sans-mod)] text-[28px] leading-tight font-black tracking-tight text-[#faf7f2] sm:text-4xl md:text-5xl"
            data-text="The Tonbo Bunch"
          >
            The Tonbo Bunch
          </h1>
          <p className="mt-0.5 font-[var(--font-serif-ja)] text-xs font-medium text-[#faf7f2]/95 sm:text-sm md:text-base">
            平成の熱狂を、令和のビートで。
          </p>
        </div>
      </div>

      {/* Primary Reserve CTA + 1-line transparent conditions (35s audio preview unified directly below in #discography) */}
      <div className="mx-auto max-w-4xl px-4 pt-3 pb-4 md:pt-4 md:pb-6">
        {hasBookableLive && upcomingLive ? (
          <div className="space-y-2">
            <div className="flex items-stretch gap-2">
              <a
                href="#live"
                onClick={() => trackEvent("click_hero_reserve")}
                className="btn-reserve flex flex-1 items-center justify-center gap-1.5 bg-[#f97316] px-4 py-3 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.08em] text-[#121318] transition-colors hover:bg-[#fb923c]"
              >
                <span>次回ライブを予約する（30秒）</span>
                <span aria-hidden="true">↓</span>
              </a>
              <Link
                href={`/reserve?live=${encodeURIComponent(upcomingLive.slug)}`}
                onClick={() => trackEvent("click_hero_live_badge")}
                className="flex shrink-0 items-center justify-center border border-[#fb923c]/50 bg-[#20232e] px-3.5 py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#fb923c]"
              >
                予約画面 ↗
              </Link>
            </div>
            <p className="border-l-2 border-[#f97316] bg-[#181a22] px-3 py-2 font-[var(--font-serif-ja)] text-[11px] leading-snug text-[#d6d3ce]">
              <strong className="text-[#faf7f2]">
                {upcomingLive.label} {upcomingLive.venue}
              </strong>
              {extraCount > 0 && (
                <span className="ml-1.5 inline-block bg-[#f97316] px-1.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#121318]">
                  ＋他{extraCount}公演
                </span>
              )}
              <span className="mx-1 text-[#fb923c]">｜</span>
              {priceSummary}・当日現金精算・キャンセルは公式X（@the_tonbo_bunch）DMまで
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <a
              href="#notify"
              onClick={() => trackEvent("click_hero_notify")}
              className="btn-reserve block w-full bg-[#f97316] px-5 py-3 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.1em] text-[#121318] transition-colors hover:bg-[#fb923c]"
            >
              次回ライブ先行案内を受け取る（無料） ↓
            </a>
            <p className="text-center font-[var(--font-serif-ja)] text-[11px] text-[#d6d3ce]">
              現在次回日程を調整中。月1通以下・解除いつでもOKのお知らせメールで最速ご案内します。
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
