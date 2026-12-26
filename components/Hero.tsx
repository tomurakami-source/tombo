"use client";

import { useEffect, useState } from "react";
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

export default function Hero({ upcomingLives = [] }: Props) {
  const [activeLives, setActiveLives] = useState<HeroLiveSummary[]>(upcomingLives);

  useEffect(() => {
    setActiveLives(filterActiveLivesClient(upcomingLives));
  }, [upcomingLives]);

  const bookableLives = activeLives.filter((l) => l.status !== "soldout");
  const upcomingLive = bookableLives[0] ?? activeLives[0] ?? null;
  const hasBookableLive = bookableLives.length > 0;

  return (
    <section className="portal-hero relative w-full overflow-hidden border-b border-black/10 bg-white">
      {/* Full-bleed Main Visual (mrsgreenapple.com style) */}
      <div className="relative h-[58vh] min-h-[380px] w-full md:h-[72vh] md:min-h-[520px]">
        <img
          src="/images/hero-main.jpg"
          alt="The Tonbo Bunch メインビジュアル"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          aria-hidden="true"
        />

        <div className="absolute right-0 bottom-0 left-0 mx-auto max-w-6xl px-4 pb-8 md:px-6 md:pb-12">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#FF5500] uppercase">
            NEO-HEISEI SOUL ROCK / TOKYO
          </p>
          <h1 className="mt-1.5 font-[var(--font-serif-ja)] text-4xl font-black tracking-tight text-white drop-shadow-sm md:text-6xl">
            The Tonbo Bunch
          </h1>
          <p className="mt-2 font-[var(--font-serif-ja)] text-sm text-white/90 md:text-base">
            平成の熱狂を、令和のビートで。
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {hasBookableLive && (
              <a
                href="/ticket"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#FF5500] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-white shadow-md transition-colors hover:bg-[#e04a00]"
              >
                チケットを予約する（TIGET）
              </a>
            )}
            <a
              href="#mv-player"
              onClick={() => {
                trackEvent("click_hero_full_mv");
                window.dispatchEvent(new CustomEvent("open-mv-toggle"));
              }}
              className="rounded-full border border-white/40 bg-black/40 px-5 py-3 font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
            >
              ▶ 公式MVを見る
            </a>
          </div>

          {upcomingLive && (
            <p className="mt-3 font-[var(--font-sans-mod)] text-xs text-white/80">
              NEXT LIVE：{upcomingLive.label} {upcomingLive.venue}（¥
              {upcomingLive.price.toLocaleString()}＋1D）
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
