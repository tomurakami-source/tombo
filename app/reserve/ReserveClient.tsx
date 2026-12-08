"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LivePost } from "@/lib/lives";
import { filterActiveLivesClient } from "@/lib/liveDate";
import ReserveForm from "./ReserveForm";

const DEFAULT_VENUE_NAME = "新大久保 CLUB Voice";
const DEFAULT_VENUE_ADDRESS = "東京都新宿区百人町1-10-7 一番街ビル B1F";

type Props = {
  initialLives: LivePost[];
  envLineUrl: string;
};

function pickDefaultLive(lives: LivePost[]): LivePost | null {
  if (lives.length === 0) return null;
  return lives.find((l) => l.status !== "soldout") ?? lives[0];
}

export default function ReserveClient({ initialLives, envLineUrl }: Props) {
  const [activeLives, setActiveLives] = useState<LivePost[]>(initialLives);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    () => pickDefaultLive(initialLives)?.slug || ""
  );
  const [expiredNotice, setExpiredNotice] = useState(false);

  useEffect(() => {
    const filtered = filterActiveLivesClient(initialLives);
    setActiveLives(filtered);

    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get("live");
    if (requestedSlug && filtered.some((l) => l.slug === requestedSlug)) {
      setSelectedSlug(requestedSlug);
      setExpiredNotice(false);
    } else if (filtered.length > 0) {
      const fallback = pickDefaultLive(filtered) ?? filtered[0];
      setSelectedSlug((prev) =>
        filtered.some((l) => l.slug === prev) ? prev : fallback.slug
      );
      if (requestedSlug) {
        setExpiredNotice(true);
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("live", fallback.slug);
          window.history.replaceState({}, "", url.toString());
        } catch {
          // URL更新失敗は無視
        }
      }
    }
  }, [initialLives]);

  const live = activeLives.find((l) => l.slug === selectedSlug) ?? pickDefaultLive(activeLives);

  if (!live) {
    return (
      <div className="mx-auto mb-10 max-w-xl">
        <div className="mt-8 border border-[#f97316]/30 bg-[#0a0f1e] p-6">
          <p className="font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#f97316] uppercase">
            COMING SOON
          </p>
          <p className="mt-3 font-[var(--font-serif-ja)] text-base font-bold text-[#f5f0e8]">
            現在、次回ライブの日程を調整中です
          </p>
          <p className="mt-2 font-[var(--font-serif-ja)] text-xs leading-loose text-[#a89880]">
            新しい日程が決まり次第、トップページおよびお知らせメール・公式SNSにて先行案内をお届けします。
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {envLineUrl ? (
              <a
                href={envLineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#06c755] bg-[#06c755] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#020617] transition-all hover:bg-transparent hover:text-[#06c755]"
              >
                公式LINEで次回先行案内を受け取る ↗
              </a>
            ) : (
              <Link
                href="/#notify"
                className="inline-block border border-[#f97316] bg-[#f97316] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#020617] transition-all hover:bg-transparent hover:text-[#f97316]"
              >
                お知らせメールに登録する →
              </Link>
            )}
            <Link
              href="/"
              className="inline-block border border-[#f97316]/30 px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f5f0e8]"
            >
              トップページへ戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const liveLabel = live.label;
  const liveTitle = live.title;
  const liveVenue = live.venue || DEFAULT_VENUE_NAME;
  const liveAddress =
    live.address || (liveVenue.includes("CLUB Voice") ? DEFAULT_VENUE_ADDRESS : "");
  const liveAccess =
    live.access || (liveVenue.includes("CLUB Voice") ? "JR新大久保駅 徒歩1〜2分" : undefined);
  const liveLineup = live.lineup && live.lineup.length > 0 ? live.lineup : undefined;
  const liveTime = live.openTime
    ? live.startTime
      ? `${live.openTime} / ${live.startTime}`
      : live.openTime
    : "TIME未定";
  const price = live.price ?? 3000;
  const drinkFee = live.drinkFee;
  const pairPrice = live.pairPrice;
  const discount = live.discount;
  const ticketUrl = live.ticketUrl;
  const pairTicketUrl = live.pairTicketUrl;
  const lineUrl = live.lineUrl || envLineUrl || undefined;

  return (
    <>
      <div className="mx-auto mb-10 max-w-xl">
        {/* Notice when user clicked an expired /reserve?live=<old> link */}
        {expiredNotice && (
          <p
            className="mt-6 border border-[#f97316]/40 bg-[#f97316]/10 p-3.5 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#f5f0e8]"
            role="status"
          >
            ご指定の公演は受付を終了したため、現在受付中の公演を表示しています。日程をご確認のうえご予約ください。
          </p>
        )}

        {/* Multi-live switcher (only shown when 2+ upcoming lives overlap) */}
        {activeLives.length > 1 && (
          <div className="mt-6 mb-6">
            <p className="mb-2.5 font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#f97316]">
              予約する公演を選択（全{activeLives.length}公演）
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2" role="tablist" aria-label="受付中の公演一覧">
              {activeLives.map((item) => {
                const isSelected = item.slug === live.slug;
                const isSoldOut = item.status === "soldout";
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedSlug(item.slug);
                      setExpiredNotice(false);
                      try {
                        const url = new URL(window.location.href);
                        url.searchParams.set("live", item.slug);
                        window.history.replaceState({}, "", url.toString());
                      } catch {
                        // URL更新失敗は無視
                      }
                    }}
                    className={`border p-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-[#f97316] bg-[#f97316]/15 text-[#f5f0e8]"
                        : "border-[#f97316]/25 bg-[#0a0f1e] text-[#a89880] hover:border-[#f97316]/60 hover:text-[#f5f0e8]"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2 font-[var(--font-serif-ja)] text-sm font-bold">
                      <span>{item.label}</span>
                      {isSoldOut && (
                        <span className="bg-red-600 px-1.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#f5f0e8]">
                          SOLD OUT
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs opacity-90">
                      {item.venue}
                      {item.openTime ? `（${item.openTime}）` : ""}
                    </span>
                    {item.title && (
                      <span className="mt-0.5 block truncate text-[11px] opacity-75">
                        {item.title}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected live info card */}
        <div className="mt-6 border border-[#f97316]/30 bg-[#0a0f1e] p-6">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            {live.status === "soldout" && (
              <span className="bg-red-600 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.14em] text-[#f5f0e8]">
                SOLD OUT
              </span>
            )}
            {liveTitle && (
              <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.18em] text-[#f97316]">
                {liveTitle}
              </p>
            )}
          </div>
          <p className="font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
            {liveLabel}
          </p>
          <p className="mt-1 text-sm text-[#a89880]">{liveVenue}</p>
          {(liveAddress || liveAccess) && (
            <p className="mt-1 text-xs text-[#a89880]/70">
              {liveAddress}
              {liveAccess ? (liveAddress ? `（${liveAccess}）` : liveAccess) : ""}
            </p>
          )}
          {liveLineup && (
            <p className="mt-3 text-xs text-[#f5f0e8]/90">
              <span className="mr-2 font-[var(--font-sans-mod)] text-[10px] tracking-[0.2em] text-[#f97316]">
                ACT
              </span>
              {liveLineup.join(" / ")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="border border-[#f97316]/30 px-3 py-1 text-[#f97316]">
              {liveTime}
            </span>
            <span className="border border-[#f97316]/30 px-3 py-1 text-[#f5f0e8]">
              {drinkFee !== null ? (
                <>
                  通常 ¥{price.toLocaleString()}＋1D ¥{drinkFee.toLocaleString()} ＝{" "}
                  <strong className="text-[#f97316]">
                    総額 ¥{(price + drinkFee).toLocaleString()}
                  </strong>
                </>
              ) : (
                <>通常 ¥{price.toLocaleString()}（別途ドリンク代）</>
              )}
            </span>
            {typeof pairPrice === "number" && (
              <span className="border border-[#f97316] bg-[#f97316]/10 px-3 py-1 text-[#f5f0e8]">
                {drinkFee !== null ? (
                  <>
                    ペア割（2名）¥{pairPrice.toLocaleString()}＋1D×2 ＝{" "}
                    <strong className="text-[#f97316]">
                      1名あたり ¥{Math.round(pairPrice / 2 + drinkFee).toLocaleString()}
                    </strong>
                  </>
                ) : (
                  <>ペア割（2名）¥{pairPrice.toLocaleString()}（別途ドリンク代×2）</>
                )}
              </span>
            )}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#a89880]/80">
            {drinkFee !== null
              ? `※決済手数料の扱いは各公演の販売ページをご確認ください。入場時に会場でドリンク代 ¥${drinkFee.toLocaleString()} を別途お支払いください。`
              : "※決済手数料の扱いは各公演の販売ページをご確認ください。入場時に会場所定のドリンク代を別途お支払いください。"}
          </p>
        </div>
      </div>

      {/* key={live.slug} ensures clean form state reset whenever switching between overlapping lives */}
      <ReserveForm
        key={live.slug}
        liveSlug={live.slug}
        liveLabel={liveLabel}
        liveVenue={liveVenue}
        liveTime={liveTime}
        status={live.status}
        price={price}
        drinkFee={drinkFee}
        pairPrice={pairPrice}
        discount={discount}
        ticketUrl={ticketUrl}
        pairTicketUrl={pairTicketUrl}
        enableReserveForm={live.enableReserveForm}
        lineUrl={lineUrl}
      />
    </>
  );
}
