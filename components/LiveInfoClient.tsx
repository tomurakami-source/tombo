"use client";

import { useEffect, useState } from "react";
import type { LivePost } from "@/lib/lives";
import { filterActiveLivesClient } from "@/lib/liveDate";
import HorizontalCarousel from "./HorizontalCarousel";
import ShareInvite from "./ShareInvite";

const DEFAULT_VENUE_NAME = "新大久保 CLUB Voice";
const DEFAULT_VENUE_ADDRESS = "東京都新宿区百人町1-10-7 一番街ビル B1F";

const CLUB_VOICE_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=%E6%96%B0%E5%A4%A7%E4%B9%85%E4%BF%9D+CLUB+Voice+%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%96%B0%E5%AE%BF%E5%8C%BA%E7%99%BE%E4%BA%BA%E7%94%BA1-10-7";

function buildVenueMapUrl(venueName: string, venueAddress: string): string {
  if (venueName.includes("CLUB Voice")) return CLUB_VOICE_MAP_URL;
  const query = venueAddress ? `${venueName} ${venueAddress}` : venueName;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

type Props = {
  initialLives: LivePost[];
  envLineUrl: string;
};

export default function LiveInfoClient({ initialLives, envLineUrl }: Props) {
  const [activeLives, setActiveLives] = useState<LivePost[]>(initialLives);

  useEffect(() => {
    setActiveLives(filterActiveLivesClient(initialLives));
  }, [initialLives]);

  // Sort bookable lives first so the nearest bookable live is always slide 1 (matches Hero & ReserveClient)
  const orderedLives = [...activeLives].sort((a, b) => {
    const aSold = a.status === "soldout" ? 1 : 0;
    const bSold = b.status === "soldout" ? 1 : 0;
    return aSold - bSold;
  });

  const primaryLive = orderedLives[0] ?? null;
  const effectiveLineUrl = primaryLive?.lineUrl || envLineUrl;

  const liveSlides = orderedLives.map((item) => {
    const isSoldOut = item.status === "soldout";
    const vName = item.venue || DEFAULT_VENUE_NAME;
    const vAddr = item.address || (vName.includes("CLUB Voice") ? DEFAULT_VENUE_ADDRESS : "");
    const vAccess =
      item.access || (vName.includes("CLUB Voice") ? "JR新大久保駅 徒歩1〜2分" : undefined);
    const vMapUrl = buildVenueMapUrl(vName, vAddr);
    const lineup = item.lineup && item.lineup.length > 0 ? item.lineup : ["The Tonbo Bunch"];
    const timeText = item.openTime
      ? item.startTime
        ? `${item.openTime} / ${item.startTime}`
        : item.openTime
      : "TIME未定";

    return (
      <article
        key={item.slug}
        className="relative flex h-full flex-col justify-between border border-[#fb923c]/45 bg-[#20232e] p-5 md:p-7"
      >
        <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#f97316]" />
        <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-[#f97316]" />

        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {isSoldOut ? (
              <span className="bg-red-600 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.14em] text-[#faf7f2]">
                SOLD OUT
              </span>
            ) : (
              <span className="bg-[#f97316]/20 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.14em] text-[#fb923c]">
                予約受付中
              </span>
            )}
            {item.title && (
              <span className="font-[var(--font-sans-mod)] text-xs font-bold text-[#fb923c]">
                {item.title}
              </span>
            )}
          </div>

          <h3 className="font-[var(--font-serif-ja)] text-2xl font-bold text-[#faf7f2] md:text-3xl">
            {item.label}
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-[#d6d3ce]">
            <p className="text-sm font-bold text-[#faf7f2]">
              {vName}
              <a
                href={vMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 font-[var(--font-sans-mod)] text-[11px] font-bold text-[#fb923c] underline underline-offset-2"
              >
                地図 ↗
              </a>
            </p>
            {(vAddr || vAccess) && (
              <p>
                {vAddr}
                {vAccess ? (vAddr ? `（${vAccess}）` : vAccess) : ""}
              </p>
            )}
            <p className="text-[#faf7f2]">
              <span className="mr-2 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.18em] text-[#fb923c]">
                TIME
              </span>
              {timeText}
            </p>
            <p className="text-[#faf7f2]/95">
              <span className="mr-2 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.18em] text-[#fb923c]">
                ACT
              </span>
              {lineup.join(" / ")}
            </p>
          </div>

          {/* Transparent total price box */}
          <div className="mt-4 border border-[#fb923c]/30 bg-[#181a22] p-3 text-xs">
            <p className="font-bold text-[#faf7f2]">
              チケット ¥{item.price.toLocaleString()}
              {item.drinkFee !== null ? (
                <>
                  <span className="font-normal text-[#d6d3ce]">
                    {" "}＋ 1D ¥{item.drinkFee.toLocaleString()} ＝{" "}
                  </span>
                  <span className="text-sm text-[#fb923c]">
                    総額 ¥{(item.price + item.drinkFee).toLocaleString()}
                  </span>
                </>
              ) : (
                <span className="font-normal text-[#d6d3ce]"> ＋ 別途ドリンク代</span>
              )}
            </p>
            {typeof item.pairPrice === "number" && (
              <p className="mt-1 text-[11px] text-[#d6d3ce]">
                ペア割（2名）：¥{item.pairPrice.toLocaleString()}
                {item.drinkFee !== null
                  ? `（1名あたり総額 ¥${Math.round(item.pairPrice / 2 + item.drinkFee).toLocaleString()}・同時入場）`
                  : "（別途1D×2・同時入場）"}
              </p>
            )}
          </div>

          <ul className="mt-3 flex flex-wrap gap-1.5">
            {["お一人歓迎", "途中入場OK", "普段着OK"].map((tag) => (
              <li
                key={tag}
                className="border border-[#fb923c]/30 bg-[#121318] px-2 py-0.5 font-[var(--font-serif-ja)] text-[10px] text-[#d6d3ce]"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA + TOP10 1-line transparent conditions */}
        <div className="mt-5">
          {isSoldOut ? (
            <a
              href="#sns"
              className="block w-full border border-[#fb923c]/40 bg-[#181a22] py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.12em] text-[#faf7f2] hover:border-[#f97316] hover:text-[#fb923c]"
            >
              完売しました（公式Xで次回案内を見る ↓）
            </a>
          ) : (
            <a
              href="/ticket"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-reserve block w-full bg-[#f97316] px-4 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.08em] text-[#121318] transition-colors hover:bg-[#fb923c] sm:text-sm"
            >
              チケットを予約する（TIGET / 電子チケット） ↗
            </a>
          )}

          <p className="mt-2.5 font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6d3ce]">
            ※Web事前決済（クレジットカード・デビット/プリペイドカード対応）。当日は電子チケット画面をご提示ください。
            <br />
            ※メンバーの知人・関係者の方、またはカードをお持ちでない方は直接連絡・公式X（
            <a
              href="https://twitter.com/the_tonbo_bunch"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#fb923c] underline underline-offset-2"
            >
              @the_tonbo_bunch
            </a>
            ）のDMにて当日精算も承ります。
          </p>
        </div>
      </article>
    );
  });

  return (
    <section
      id="live"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#121318] px-4 py-10 md:px-6 md:py-16"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.3em] text-[#fb923c] uppercase">
              NEXT LIVE {orderedLives.length > 1 ? `／ 全${orderedLives.length}公演` : ""}
            </p>
            <h2 className="mt-1 font-[var(--font-serif-ja)] text-lg font-bold text-[#faf7f2] md:text-2xl">
              ライブ日程・チケット予約
            </h2>
          </div>
        </div>

        {orderedLives.length === 0 ? (
          <div className="relative border border-[#fb923c]/40 bg-[#20232e] p-6 text-center md:p-8">
            <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.3em] text-[#fb923c] uppercase">
              COMING SOON
            </p>
            <h3 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#faf7f2]">
              次回ライブ日程を調整中です
            </h3>
            <p className="mx-auto mt-2 max-w-lg font-[var(--font-serif-ja)] text-xs leading-loose text-[#d6d3ce]">
              新大久保 CLUB Voice を中心に開催しています。新日程の解禁は無料お知らせメール・公式SNSでお届けします。
            </p>
            <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
              <a
                href={effectiveLineUrl || "#sns"}
                className="inline-block bg-[#f97316] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#121318] hover:bg-[#fb923c]"
              >
                公式Xで次回案内を見る ↓
              </a>
              <a
                href={CLUB_VOICE_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#fb923c]/40 px-5 py-3 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] hover:border-[#f97316]"
              >
                メイン会場の地図 ↗
              </a>
            </div>
          </div>
        ) : (
          <>
            <HorizontalCarousel
              items={liveSlides}
              ariaLabel="ライブ日程一覧"
              slideWidthClass="w-[90%] sm:w-[76%]"
              desktopGridClass={
                orderedLives.length > 1 ? "md:grid md:grid-cols-2 md:gap-4 md:overflow-visible" : ""
              }
            />
          </>
        )}

        {/* Compact collapsible friend share (saves 240px vertical space) */}
        <details className="mt-4 border border-[#fb923c]/25 bg-[#181a22]">
          <summary className="cursor-pointer px-4 py-3 font-[var(--font-serif-ja)] text-xs font-bold text-[#d6d3ce] hover:text-[#fb923c]">
            「一緒に行かない？」友達にLINEで送る招待文を作る
          </summary>
          <div className="border-t border-[#fb923c]/20 p-3">
            <ShareInvite
              campaign={primaryLive?.slug || "next_live"}
              liveLabel={primaryLive?.label}
              liveVenue={primaryLive?.venue || DEFAULT_VENUE_NAME}
              liveAccess={primaryLive?.access}
              compact
            />
          </div>
        </details>
      </div>
    </section>
  );
}
