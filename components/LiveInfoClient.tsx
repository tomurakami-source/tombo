"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LivePost } from "@/lib/lives";
import { filterActiveLivesClient } from "@/lib/liveDate";
import CountdownTimer from "./CountdownTimer";
import ShareInvite from "./ShareInvite";

const DEFAULT_VENUE_NAME = "新大久保 CLUB Voice";
const DEFAULT_VENUE_ADDRESS = "東京都新宿区百人町1-10-7 一番街ビル B1F";
const DEFAULT_DRINK_FEE = 600;

const CLUB_VOICE_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=%E6%96%B0%E5%A4%A7%E4%B9%85%E4%BF%9D+CLUB+Voice+%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%96%B0%E5%AE%BF%E5%8C%BA%E7%99%BE%E4%BA%BA%E7%94%BA1-10-7";

function buildVenueMapUrl(venueName: string, venueAddress: string): string {
  if (venueName.includes("CLUB Voice")) return CLUB_VOICE_MAP_URL;
  const query = venueAddress ? `${venueName} ${venueAddress}` : venueName;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function isValidCountdownDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d &&
    !Number.isNaN(Date.parse(`${dateStr}T00:00:00+09:00`))
  );
}

function buildFirstVisitSteps(
  venueName: string,
  venueAccess: string | undefined,
  drinkFee: number | null
) {
  const isClubVoice = venueName.includes("CLUB Voice");
  return [
    {
      step: "01",
      title: "スマホで1分予約",
      desc: "当ページの取り置きフォームまたはオンライン予約（TIGET等）で完了。予習もドレスコードも不要です。",
    },
    {
      step: "02",
      title: isClubVoice ? "駅改札から徒歩1〜2分" : "最寄駅から徒歩すぐ",
      desc: isClubVoice
        ? "メイン会場の新大久保 CLUB Voice はJR山手線「新大久保駅」改札から徒歩1〜2分、一番街ビル B1F です。"
        : `${venueName} は${venueAccess || "最寄駅から徒歩圏内"}。開場後の途中入場もOKです。`,
    },
    {
      step: "03",
      title: "受付で入場＋1drink",
      desc:
        drinkFee !== null
          ? `受付で予約名（またはQR）を伝え、ドリンク代（¥${drinkFee.toLocaleString()}）をお支払い。バーでお好きな1杯と交換できます。`
          : "受付で予約名（またはQR）を伝え、会場所定のドリンク代をお支払い。バーでお好きな1杯と交換できます。",
    },
    {
      step: "04",
      title: "お好きな場所で楽しむだけ",
      desc: "お一人参加も、後方でドリンク片手にゆったり聴くのも自由。仕事帰りの普段着でお越しください。",
    },
  ];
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

  // Hero・ReserveClient と統一し、受付中（非完売）の直近公演を主表示に優先選定
  const live = activeLives.find((l) => l.status !== "soldout") ?? activeLives[0] ?? null;
  const additionalLives = live ? activeLives.filter((l) => l.slug !== live.slug) : [];
  const effectiveLineUrl = live?.lineUrl || envLineUrl;

  const venueName = live?.venue || DEFAULT_VENUE_NAME;
  const venueAddress = live
    ? live.address || (venueName.includes("CLUB Voice") ? DEFAULT_VENUE_ADDRESS : "")
    : DEFAULT_VENUE_ADDRESS;
  const venueAccess =
    live?.access || (venueName.includes("CLUB Voice") ? "JR山手線「新大久保駅」徒歩1〜2分" : undefined);
  const drinkFee = live ? live.drinkFee : DEFAULT_DRINK_FEE;
  const lineup = live?.lineup && live.lineup.length > 0 ? live.lineup : ["The Tonbo Bunch"];
  const venueMapUrl = buildVenueMapUrl(venueName, venueAddress);
  const firstVisitSteps = buildFirstVisitSteps(venueName, venueAccess, drinkFee);
  const isClubVoice = venueName.includes("CLUB Voice");
  const isPrimarySoldOut = live?.status === "soldout";

  return (
    <section id="live" className="relative bg-[#020617] py-24 px-4">
      {/* Section divider */}
      <div className="mx-auto mb-16 max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
          <span className="font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
            Next Live
          </span>
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
        </div>
      </div>

      <div className="mx-auto max-w-4xl">
        {!live ? (
          <div className="relative border border-[#f97316]/30 bg-[#0a0f1e] p-8 text-center md:p-12">
            <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f97316]" />
            <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f97316]" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f97316]" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f97316]" />

            <p className="mb-4 font-[var(--font-sans-mod)] text-xs tracking-[0.5em] text-[#f97316] uppercase">
              Coming Soon
            </p>
            <h2 className="font-[var(--font-serif-ja)] text-2xl font-bold text-[#f5f0e8] md:text-3xl">
              次回ライブ日程・先行案内を準備中
            </h2>
            <p className="mx-auto mt-4 max-w-xl font-[var(--font-serif-ja)] text-sm leading-loose text-[#a89880]">
              新大久保 CLUB Voice を中心に年間約10本のライブを開催しています。
              <br />
              次回公演の先行予約や限定案内は、お知らせメール・公式SNSにていち早くお届けします。
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {effectiveLineUrl ? (
                <a
                  href={effectiveLineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border border-[#06c755] bg-[#06c755] px-8 py-4 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] uppercase transition-all hover:bg-transparent hover:text-[#06c755]"
                >
                  公式LINEで次回先行案内を受け取る ↗
                </a>
              ) : (
                <a
                  href="#notify"
                  className="inline-block border border-[#f97316] bg-[#f97316] px-8 py-4 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] uppercase transition-all hover:bg-transparent hover:text-[#f97316]"
                >
                  次回ライブお知らせメールに登録する ↓
                </a>
              )}
              <a
                href={CLUB_VOICE_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#f97316]/40 px-6 py-4 font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#f5f0e8] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
              >
                メイン会場の地図を見る ↗
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Countdown for the nearest upcoming live (only when YYYY-MM-DD is valid) */}
            {isValidCountdownDate(live.date) && (
              <CountdownTimer targetDate={new Date(`${live.date}T00:00:00+09:00`).toISOString()} />
            )}

            {/* Primary upcoming live card */}
            <div className="relative border border-[#f97316]/30 bg-[#0a0f1e] p-8 md:p-12">
              <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f97316]" />
              <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f97316]" />
              <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f97316]" />
              <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f97316]" />

              <div className="grid gap-8 md:grid-cols-2">
                {/* Info */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {isPrimarySoldOut && (
                      <span className="bg-red-600 px-2.5 py-0.5 font-[var(--font-sans-mod)] text-[11px] font-black tracking-[0.15em] text-[#f5f0e8]">
                        SOLD OUT
                      </span>
                    )}
                    {live.title && (
                      <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#f97316]">
                        {live.title}
                      </p>
                    )}
                  </div>
                  <h2 className="mb-6 font-[var(--font-serif-ja)] text-3xl font-bold text-[#f5f0e8] md:text-4xl">
                    {live.label}
                  </h2>
                  <dl className="space-y-3 text-sm">
                    <div className="flex gap-3">
                      <dt className="w-20 shrink-0 text-[#f97316]">VENUE</dt>
                      <dd className="text-[#f5f0e8]">{venueName}</dd>
                    </div>
                    {(venueAddress || venueAccess) && (
                      <div className="flex gap-3">
                        <dt className="w-20 shrink-0 text-[#f97316]">ADDRESS</dt>
                        <dd className="text-xs leading-relaxed text-[#a89880]">
                          {venueAddress}
                          {venueAccess && (
                            <span className="mt-1 block text-[#f5f0e8]/70">{venueAccess}</span>
                          )}
                        </dd>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <dt className="w-20 shrink-0 text-[#f97316]">TIME</dt>
                      <dd className="text-[#f5f0e8]">
                        {live.openTime || "TIME未定"}
                        {live.startTime ? ` / ${live.startTime}` : ""}
                      </dd>
                    </div>
                    <div className="flex gap-3">
                      <dt className="w-20 shrink-0 text-[#f97316]">TOTAL</dt>
                      <dd className="space-y-2 text-xs leading-relaxed text-[#f5f0e8]">
                        <div>
                          <span className="font-bold text-[#f5f0e8]">
                            通常：¥{live.price.toLocaleString()}
                          </span>
                          {drinkFee !== null ? (
                            <>
                              <span className="text-[#a89880]">
                                ＋ 当日1drink ¥{drinkFee.toLocaleString()} ＝{" "}
                              </span>
                              <strong className="text-sm text-[#f97316]">
                                総額 ¥{(live.price + drinkFee).toLocaleString()}
                              </strong>
                            </>
                          ) : (
                            <span className="text-[#a89880]">（別途ドリンク代）</span>
                          )}
                        </div>
                        {typeof live.pairPrice === "number" && (
                          <div className="border-l-2 border-[#f97316] pl-2">
                            <span className="font-bold text-[#f5f0e8]">
                              ペア割（2名）：¥{live.pairPrice.toLocaleString()}
                            </span>
                            {drinkFee !== null ? (
                              <>
                                <span className="text-[#a89880]">
                                  {" "}＋ 1drink ¥{drinkFee.toLocaleString()}×2 ＝{" "}
                                </span>
                                <strong className="text-[#f97316]">
                                  1名あたり総額 ¥
                                  {Math.round(live.pairPrice / 2 + drinkFee).toLocaleString()}
                                </strong>
                              </>
                            ) : (
                              <span className="text-[#a89880]">（別途ドリンク代×2）</span>
                            )}
                            <span className="block text-[11px] text-[#a89880]/80">
                              ※1QRにつき2名様分・お揃いでの同時入場が必要です
                            </span>
                          </div>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Lineup + CTA */}
                <div className="flex flex-col justify-between">
                  <div>
                    <p className="mb-3 text-xs tracking-[0.3em] text-[#f97316]">LINEUP</p>
                    <ul className="space-y-2">
                      {lineup.map((act, idx) => (
                        <li
                          key={act}
                          className={
                            idx === 0
                              ? "font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]"
                              : "font-[var(--font-serif-ja)] text-base text-[#f5f0e8]/85"
                          }
                        >
                          <span className="mr-2 text-xs text-[#f97316]">
                            {idx === 0 ? "★" : "・"}
                          </span>
                          {act}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs leading-relaxed text-[#a89880]">
                      決済手数料の扱いは各公演の販売ページをご確認ください。
                      <br />
                      {drinkFee !== null
                        ? `入場時に会場でドリンク代 ¥${drinkFee.toLocaleString()} を別途お支払いください。`
                        : "入場時に会場所定のドリンク代を別途お支払いください。"}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {["お一人参加歓迎", "途中入場OK", "普段着でOK", "最新オリジナル曲も演奏予定"].map(
                        (tag) => (
                          <li
                            key={tag}
                            className="border border-[#f97316]/30 bg-[#020617] px-2.5 py-1 font-[var(--font-serif-ja)] text-[11px] text-[#f5f0e8]/90"
                          >
                            {tag}
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-3">
                    {isPrimarySoldOut ? (
                      <>
                        <div className="border border-red-500/50 bg-red-950/30 py-4 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.18em] text-red-300">
                          SOLD OUT（本公演は完売しました）
                        </div>
                        <a
                          href="#notify"
                          className="block w-full border border-[#f97316] bg-[#f97316]/15 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.14em] text-[#f97316] transition-colors hover:bg-[#f97316] hover:text-[#020617]"
                        >
                          次回公演のお知らせメールに登録する ↓
                        </a>
                      </>
                    ) : live.ticketUrl ? (
                      <>
                        <a
                          href={live.ticketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-reserve block w-full bg-[#f97316] py-5 text-center font-[var(--font-sans-mod)] text-base font-black tracking-[0.16em] text-[#020617] uppercase transition-all duration-300 hover:bg-[#ea6c0a] active:scale-95"
                        >
                          チケットを予約・購入する（TIGET） ↗
                        </a>
                        <Link
                          href={`/reserve?live=${encodeURIComponent(live.slug)}`}
                          className="block w-full border border-[#f97316]/40 py-3.5 text-center font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#f5f0e8] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
                        >
                          料金詳細・予約案内を見る →
                        </Link>
                      </>
                    ) : (
                      <Link
                        href={`/reserve?live=${encodeURIComponent(live.slug)}`}
                        className="btn-reserve block w-full bg-[#f97316] py-5 text-center font-[var(--font-sans-mod)] text-base font-black tracking-[0.2em] text-[#020617] uppercase transition-all duration-300 hover:bg-[#ea6c0a] active:scale-95"
                      >
                        チケット案内・予約ページへ →
                      </Link>
                    )}
                    <a
                      href="#discography"
                      className="block w-full border border-[#f97316]/30 py-3 text-center font-[var(--font-sans-mod)] text-xs tracking-[0.14em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
                    >
                      まずは最新3曲を35秒試聴してみる ↓
                    </a>
                  </div>
                </div>
              </div>

              {/* Intro copy */}
              <div className="mt-10 border-t border-[#f97316]/20 pt-8">
                <p className="font-[var(--font-serif-ja)] text-sm leading-loose text-[#a89880] md:text-base">
                  ライブハウスは、扉を開けるまでが一番勇気がいる。
                  <br />
                  でも、その先にはあなたを肯定する爆音が待っている。
                  <br />
                  The Tonbo Bunch は、初めての人も、一人の人も、女性も、
                  <br className="hidden md:block" />
                  等しく楽しめる場所を目指しています。
                </p>
              </div>
            </div>

            {/* Additional overlapping upcoming lives (2公演目以降の同時掲載＆個別予約導線) */}
            {additionalLives.length > 0 && (
              <div className="mt-10 border border-[#f97316]/30 bg-[#060b18] p-6 md:p-8">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.35em] text-[#f97316] uppercase">
                      UPCOMING SCHEDULE
                    </p>
                    <h3 className="mt-1 font-[var(--font-serif-ja)] text-lg font-bold text-[#f5f0e8] md:text-xl">
                      そのほかの開催予定ライブ（全{activeLives.length}公演受付中）
                    </h3>
                  </div>
                  <Link
                    href="/reserve"
                    className="font-[var(--font-sans-mod)] text-xs tracking-[0.12em] text-[#f97316] underline underline-offset-4 hover:text-[#f5f0e8]"
                  >
                    全公演の予約ページへ →
                  </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {additionalLives.map((item) => {
                    const itemVenue = item.venue || DEFAULT_VENUE_NAME;
                    const itemAddress =
                      item.address || (itemVenue.includes("CLUB Voice") ? DEFAULT_VENUE_ADDRESS : "");
                    const itemMapUrl = buildVenueMapUrl(itemVenue, itemAddress);
                    const itemSoldOut = item.status === "soldout";
                    return (
                      <article
                        key={item.slug}
                        className="flex flex-col justify-between border border-[#f97316]/25 bg-[#0a0f1e] p-5"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {itemSoldOut && (
                              <span className="bg-red-600 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black text-[#f5f0e8]">
                                SOLD OUT
                              </span>
                            )}
                            {item.title && (
                              <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.15em] text-[#f97316]">
                                {item.title}
                              </p>
                            )}
                          </div>
                          <h4 className="mt-1 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
                            {item.label}
                          </h4>
                          <p className="mt-2 font-[var(--font-serif-ja)] text-sm text-[#f5f0e8]/90">
                            {itemVenue}
                          </p>
                          {item.access && (
                            <p className="mt-0.5 text-xs text-[#a89880]">{item.access}</p>
                          )}
                          <p className="mt-2 text-xs text-[#a89880]">
                            {item.openTime || "TIME未定"}
                            {item.startTime ? ` / ${item.startTime}` : ""}
                            {" ｜ "}
                            {item.drinkFee !== null
                              ? `¥${item.price.toLocaleString()}＋1D ¥${item.drinkFee.toLocaleString()}`
                              : `¥${item.price.toLocaleString()}（別途1D）`}
                          </p>
                          {item.lineup && item.lineup.length > 0 && (
                            <p className="mt-2 text-xs text-[#f5f0e8]/80">
                              出演：{item.lineup.join(" / ")}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {itemSoldOut ? (
                            <span className="flex-1 border border-red-500/40 bg-red-950/30 px-4 py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.14em] text-red-300">
                              SOLD OUT
                            </span>
                          ) : (
                            <Link
                              href={`/reserve?live=${encodeURIComponent(item.slug)}`}
                              className="flex-1 bg-[#f97316] px-4 py-3 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.14em] text-[#020617] transition-colors hover:bg-[#ea6c0a]"
                            >
                              この公演を予約する →
                            </Link>
                          )}
                          <a
                            href={itemMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border border-[#f97316]/40 px-3 py-3 text-center font-[var(--font-sans-mod)] text-xs text-[#f97316] transition-colors hover:bg-[#f97316] hover:text-[#020617]"
                          >
                            地図 ↗
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* First-Visit 4-Step Guide (扉を開ける4ステップ — 次回公演会場に自動連動) */}
        <div id="guide" className="mt-12 border border-[#f97316]/20 bg-[#060b18] p-6 md:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-[var(--font-sans-mod)] text-[11px] tracking-[0.35em] text-[#f97316] uppercase">
                First Visit Guide
              </p>
              <h3 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8] md:text-2xl">
                扉を開ける4ステップ（{venueName}）
              </h3>
            </div>
            <a
              href={venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block self-start border border-[#f97316]/40 px-4 py-2 font-[var(--font-sans-mod)] text-xs tracking-[0.12em] text-[#f97316] transition-colors hover:bg-[#f97316] hover:text-[#020617] sm:self-auto"
            >
              Googleマップで道順を見る ↗
            </a>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {firstVisitSteps.map((item) => (
              <li
                key={item.step}
                className="border border-[#f97316]/20 bg-[#0a0f1e] p-5"
              >
                <span className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.2em] text-[#f97316]">
                  STEP {item.step}
                </span>
                <h4 className="mt-2 font-[var(--font-serif-ja)] text-sm font-bold text-[#f5f0e8]">
                  {item.title}
                </h4>
                <p className="mt-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-5 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]/80">
            {isClubVoice ? (
              <>
                会場住所：{DEFAULT_VENUE_ADDRESS}（JR新大久保駅 徒歩1〜2分／JR大久保駅 徒歩4〜5分／収容目安：スタンディング約150名／ドリンク代 {DEFAULT_DRINK_FEE}円）
              </>
            ) : (
              <>
                次回会場：{venueName}（{venueAddress}
                {venueAccess ? `／${venueAccess}` : ""}）
                <br />
                ※メイン活動拠点：{DEFAULT_VENUE_NAME}（{DEFAULT_VENUE_ADDRESS}／ドリンク代 {DEFAULT_DRINK_FEE}円）でも年間を通じて開催しています。
              </>
            )}
          </p>
        </div>

        {/* Friend referral share box */}
        <div className="mt-6">
          <ShareInvite
            campaign={live?.slug || "next_live"}
            liveLabel={live?.label}
            liveVenue={venueName}
            liveAccess={venueAccess}
          />
        </div>
      </div>
    </section>
  );
}
