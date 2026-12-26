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
    <section className="relative w-full border-b border-black/10 bg-white px-4 py-10 text-[#181A22] md:px-6 md:py-16">
      <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-12 md:gap-12">
        {/* CD Jacket Visual */}
        <div className="md:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#f8fafc] shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
            <img
              src="/images/tracks/machi-no-akari.jpg"
              alt="The Tonbo Bunch『何度目かの始まり』ジャケット"
              className="aspect-[16/9] w-full object-cover md:aspect-square"
            />
          </div>
        </div>

        {/* Title & Primary CTA */}
        <div className="md:col-span-6">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#FF5500] uppercase">
            NEO-HEISEI SOUL ROCK / TOKYO
          </p>
          <h1 className="mt-2 font-[var(--font-serif-ja)] text-4xl font-black tracking-tight text-[#181A22] md:text-5xl">
            The Tonbo Bunch
          </h1>
          <p className="mt-3 font-[var(--font-serif-ja)] text-base text-[#475569]">
            平成の熱狂を、令和のビートで。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {hasBookableLive && (
              <a
                href="/ticket"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#FF5500] px-7 py-3.5 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#e04a00]"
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
              className="rounded-full border border-black/20 px-5 py-3.5 font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.08em] text-[#181A22] transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
            >
              ▶ 公式MVを見る
            </a>
          </div>

          {upcomingLive && (
            <p className="mt-4 font-[var(--font-sans-mod)] text-xs text-[#64748b]">
              NEXT LIVE：{upcomingLive.label} {upcomingLive.venue}（¥
              {upcomingLive.price.toLocaleString()}＋1D）
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
