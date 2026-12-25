"use client";

import { useEffect, useRef, useState } from "react";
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
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
    setActiveLives(filterActiveLivesClient(upcomingLives));

    const handleResume = () => {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      const vid = videoRef.current;
      if (!vid) return;
      if (vid.readyState === 0) {
        vid.load();
      }
      if (vid.paused) {
        vid.play().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("pageshow", handleResume);
    return () => {
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("pageshow", handleResume);
    };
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
          - Mobile (<768px): edge-to-edge 16:9 (~211px @ 375px)
          - Desktop (>=768px): full-bleed wide MV stage with clean PC scale
          - Poster falls back instantly to 3-piece real studio photo (EXIF=0 WebP) */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#181a22] md:aspect-auto md:h-[56vh] md:min-h-[420px] lg:h-[62vh] lg:min-h-[480px]">
        <video
          ref={videoRef}
          width={640}
          height={272}
          className="h-full w-full object-cover object-[50%_30%]"
          style={{ width: "100%", height: "100%" }}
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

        {/* Subtle top-right in-page MV link (scrolls smoothly & auto-opens MV toggle) */}
        <a
          href="#mv-player"
          onClick={() => {
            trackEvent("click_hero_full_mv");
            window.dispatchEvent(new CustomEvent("open-mv-toggle"));
          }}
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 border border-white/25 bg-[#121318]/80 px-2.5 py-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.06em] text-[#faf7f2] backdrop-blur-sm transition-colors hover:border-[#f97316] hover:text-[#fb923c] md:top-5 md:right-6 md:px-3.5 md:py-1.5 md:text-xs"
        >
          <span aria-hidden="true" className="text-[#f97316]">▶</span>
          <span>公式MVを見る ↓</span>
        </a>

        {/* Reinforced bottom-only gradient so tagline & title stay crisp even over bright sky frames */}
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-36 bg-gradient-to-t from-[#121318] via-[#121318]/82 to-transparent md:h-48"
          aria-hidden="true"
        />

        {/* Band tagline + name + 1-line catch anchored cleanly at bottom edge */}
        <div className="absolute right-0 bottom-0 left-0 z-10 mx-auto max-w-5xl px-4 pb-3 md:px-6 md:pb-6">
          <p className="inline-block border border-[#fb923c]/35 bg-[#121318]/75 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.26em] text-[#fb923c] uppercase backdrop-blur-xs md:px-2.5 md:text-xs">
            Neo-Heisei Soul Rock ／ TOKYO
          </p>
          <h1
            className="glitch-text mt-1 font-[var(--font-sans-mod)] text-[28px] leading-tight font-black tracking-tight text-[#faf7f2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-4xl md:text-5xl lg:text-6xl"
            data-text="The Tonbo Bunch"
          >
            The Tonbo Bunch
          </h1>
          <p className="mt-0.5 font-[var(--font-serif-ja)] text-xs font-medium text-[#faf7f2] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] sm:text-sm md:mt-1 md:text-lg">
            平成の熱狂を、令和のビートで。
          </p>
        </div>
      </div>

      {/* Primary single-focus TIGET CTA */}
      <div className="mx-auto max-w-5xl px-4 pt-3.5 pb-5 md:px-6 md:pt-5 md:pb-7">
        {hasBookableLive && upcomingLive ? (
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-6">
            <a
              href="/ticket"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_hero_reserve")}
              className="btn-reserve flex w-full items-center justify-center gap-2 whitespace-nowrap bg-[#f97316] px-5 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.04em] text-[#121318] transition-colors hover:bg-[#fb923c] sm:text-sm md:w-auto md:min-w-[320px] md:px-8 md:py-4 md:text-base"
            >
              <span>チケットを予約する（TIGET / 電子チケット）</span>
              <span aria-hidden="true">↗</span>
            </a>

            <div className="flex-1 border-l-2 border-[#f97316] bg-[#181a22] px-3 py-2 font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6d3ce] md:px-4 md:py-2.5 md:text-xs">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <strong className="text-[#faf7f2]">
                  {upcomingLive.label} {upcomingLive.venue}
                </strong>
                {extraCount > 0 && (
                  <span className="inline-block bg-[#f97316] px-1.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#121318]">
                    ＋他{extraCount}公演
                  </span>
                )}
                {priceSummary && <span className="text-[#fb923c]">｜{priceSummary}</span>}
              </div>
              <p className="mt-1">
                ※Web事前決済（クレジットカード・デビット/プリペイドカード対応）。当日は電子チケット画面をご提示ください。
                <br />
                ※メンバーの知人・関係者の方、またはカードをお持ちでない方は直接連絡・公式XのDMにて当日精算も承ります。
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-6">
            <a
              href="#sns"
              onClick={() => trackEvent("click_hero_notify")}
              className="btn-reserve block w-full whitespace-nowrap bg-[#f97316] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.08em] text-[#121318] transition-colors hover:bg-[#fb923c] md:w-auto md:px-8 md:py-4 md:text-base"
            >
              公式Xで次回ライブ案内を見る ↓
            </a>
            <p className="font-[var(--font-serif-ja)] text-xs text-[#d6d3ce] md:text-sm">
              現在次回日程を調整中。最新情報・先行案内は公式X（@the_tonbo_bunch）でお届けします。
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
