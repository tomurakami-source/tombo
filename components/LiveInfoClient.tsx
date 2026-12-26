"use client";

import { useEffect, useState } from "react";
import type { LivePost } from "@/lib/lives";
import { filterActiveLivesClient } from "@/lib/liveDate";

const DEFAULT_VENUE_NAME = "新大久保 CLUB Voice";

type Props = {
  initialLives: LivePost[];
  envLineUrl: string;
};

function formatCompactTime(openTime?: string, startTime?: string | null): string {
  if (!openTime && !startTime) return "";
  if (openTime === "TIME未定") return "";
  if (openTime && startTime) return `${openTime} / ${startTime}`;
  return openTime || startTime || "";
}

function formatCompactPrice(price: number, drinkFee: number | null): string {
  if (drinkFee !== null) {
    return `¥${price.toLocaleString()}＋1D ¥${drinkFee.toLocaleString()}`;
  }
  return `¥${price.toLocaleString()}＋別途1D`;
}

export default function LiveInfoClient({ initialLives, envLineUrl }: Props) {
  const [activeLives, setActiveLives] = useState<LivePost[]>(initialLives);

  useEffect(() => {
    setActiveLives(filterActiveLivesClient(initialLives));
  }, [initialLives]);

  // Sort bookable lives first so the nearest bookable live is always listed first
  const orderedLives = [...activeLives].sort((a, b) => {
    const aSold = a.status === "soldout" ? 1 : 0;
    const bSold = b.status === "soldout" ? 1 : 0;
    return aSold - bSold;
  });

  const primaryLive = orderedLives[0] ?? null;
  const effectiveLineUrl = primaryLive?.lineUrl || envLineUrl;

  return (
    <section
      id="live"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#121318] px-4 py-7 md:px-6 md:py-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-3.5 flex items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#fb923c] uppercase md:text-[11px]">
              NEXT LIVE{orderedLives.length > 1 ? ` ／ 全${orderedLives.length}公演` : ""}
            </p>
            <h2 className="font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] md:text-xl">
              ライブ日程・チケット予約
            </h2>
          </div>
        </div>

        {orderedLives.length === 0 ? (
          <div className="flex flex-col gap-3 border border-[#fb923c]/35 bg-[#20232e] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-[var(--font-serif-ja)] text-xs text-[#d6d3ce] md:text-sm">
              <strong className="mr-2 text-[#faf7f2]">次回ライブ日程を調整中です</strong>
              最新日程は公式X（@the_tonbo_bunch）でお届けします。
            </p>
            <a
              href={effectiveLineUrl || "#sns"}
              className="shrink-0 bg-[#f97316] px-4 py-2.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.08em] text-[#121318] transition-colors hover:bg-[#fb923c]"
            >
              公式Xで次回案内を見る ↓
            </a>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orderedLives.map((item) => {
              const isSoldOut = item.status === "soldout";
              const venueName = item.venue || DEFAULT_VENUE_NAME;
              const timeSummary = formatCompactTime(item.openTime, item.startTime);
              const priceSummary = formatCompactPrice(item.price, item.drinkFee);

              return (
                <div
                  key={item.slug}
                  className="flex flex-col gap-3 border border-[#fb923c]/40 bg-[#20232e] px-4 py-3.5 md:flex-row md:items-center md:justify-between md:gap-4 md:px-5"
                >
                  {/* 1-line summary: Date/Time + Venue + Price */}
                  <p className="min-w-0 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#faf7f2] sm:text-sm">
                    {isSoldOut && (
                      <span className="mr-2 inline-block bg-red-600 px-1.5 py-0.5 align-middle font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.12em] text-[#faf7f2]">
                        SOLD OUT
                      </span>
                    )}
                    <strong className="font-bold text-[#faf7f2]">{item.label}</strong>
                    {timeSummary && (
                      <span className="ml-1.5 font-[var(--font-sans-mod)] text-[11px] text-[#d6d3ce] sm:text-xs">
                        {timeSummary}
                      </span>
                    )}
                    <span className="mx-2 text-[#fb923c]/60" aria-hidden="true">
                      ｜
                    </span>
                    <span className="font-bold text-[#faf7f2]">{venueName}</span>
                    <span className="mx-2 text-[#fb923c]/60" aria-hidden="true">
                      ｜
                    </span>
                    <span className="font-bold text-[#fb923c]">{priceSummary}</span>
                  </p>

                  {/* TIGET reservation button */}
                  {isSoldOut ? (
                    <a
                      href="#sns"
                      className="shrink-0 border border-[#fb923c]/40 bg-[#181a22] px-4 py-2.5 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.08em] text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#fb923c]"
                    >
                      完売（公式Xで次回案内 ↓）
                    </a>
                  ) : (
                    <a
                      href="/ticket"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-reserve shrink-0 whitespace-nowrap bg-[#f97316] px-5 py-2.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.06em] text-[#121318] transition-colors hover:bg-[#fb923c] sm:text-sm"
                    >
                      TIGETで予約する ↗
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Minimal note */}
        <p className="mt-2.5 font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6d3ce]">
          ※TIGET電子チケット（Web事前決済）。カードをお持ちでない方・知人の方は公式X（
          <a
            href="https://twitter.com/the_tonbo_bunch"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#fb923c] underline underline-offset-2"
          >
            @the_tonbo_bunch
          </a>
          ）DMで当日精算も可。
        </p>
      </div>
    </section>
  );
}
