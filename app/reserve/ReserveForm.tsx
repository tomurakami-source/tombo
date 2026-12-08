"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { appendAttributionToUrl, captureAttribution, trackEvent } from "@/lib/analytics";
import ShareInvite from "@/components/ShareInvite";

type Step = "form" | "confirm" | "complete";
type TicketType = "regular" | "pair";

type Props = {
  liveSlug: string;
  liveLabel: string;
  liveVenue: string;
  liveTime?: string;
  status?: "upcoming" | "soldout" | "past";
  price: number;
  drinkFee: number | null;
  pairPrice?: number;
  discount?: number;
  ticketUrl?: string;
  pairTicketUrl?: string;
  enableReserveForm?: boolean;
  lineUrl?: string;
};

const SOURCE_OPTIONS = [
  "メンバー・友人の紹介",
  "X（旧Twitter）",
  "Instagram",
  "TikTok",
  "YouTube",
  "Spotify / Apple Music",
  "ライブハウス・フライヤー",
  "その他",
];

type ReservePayload = {
  name: string;
  email: string;
  count: number;
  ticketType: TicketType;
  ticketPriceTotal: number;
  drinkTotal?: number;
  grandTotal?: number;
  date: string;
  venue: string;
  liveLabel: string;
  liveVenue: string;
  source: string;
  referrer: string;
  useLineCoupon: boolean;
  optInNews: boolean;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  submittedAt: string;
};

async function notifyReservation(payload: ReservePayload): Promise<boolean> {
  try {
    const res = await fetch("/api/reserve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { status?: string } | null;
    return data?.status === "ok";
  } catch {
    return false;
  }
}

export default function ReserveForm({
  liveSlug,
  liveLabel,
  liveVenue,
  liveTime,
  status = "upcoming",
  price,
  drinkFee,
  pairPrice,
  discount,
  ticketUrl,
  pairTicketUrl,
  enableReserveForm = false,
  lineUrl,
}: Props) {
  const [step, setStep] = useState<Step>("form");
  const [ticketType, setTicketType] = useState<TicketType>("regular");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [count, setCount] = useState(1);
  const [source, setSource] = useState("");
  const [referrer, setReferrer] = useState("");
  const [useLineCoupon, setUseLineCoupon] = useState(false);
  const [optInNews, setOptInNews] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const hasPairOption = typeof pairPrice === "number" && pairPrice > 0;
  const hasLineCouponOption =
    typeof discount === "number" && discount > 0 && Boolean(lineUrl);

  useEffect(() => {
    const attr = captureAttribution();
    if (attr.ref) {
      setReferrer((prev) => prev || attr.ref || "");
      setSource((prev) => prev || "メンバー・友人の紹介");
    }
  }, []);

  const formattedEventDate =
    liveTime && liveTime !== "TIME未定" ? `${liveLabel} ${liveTime}` : liveLabel;

  // 完売公演は予約フォーム・TIGET購入導線を完全遮断（オーバーブッキング防止）
  if (status === "soldout") {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div className="relative border-2 border-red-500/50 bg-[#0a0f1e] p-7 text-center md:p-9">
          <p className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.3em] text-red-400 uppercase">
            SOLD OUT
          </p>
          <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
            本公演のチケットは完売しました
          </h2>
          <p className="mt-3 font-[var(--font-serif-ja)] text-xs leading-loose text-[#a89880]">
            たくさんのご予約ありがとうございます。
            <br />
            次回ライブやキャンセル放出・初ワンマン先行のご案内は、お知らせメール（月1回以下・無料）にてお届けします。
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/#notify"
              className="inline-block bg-[#f97316] px-6 py-3.5 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.14em] text-[#020617] transition-colors hover:bg-[#ea6c0a]"
            >
              次回お知らせメールに登録 →
            </Link>
            <Link
              href="/"
              className="inline-block border border-[#f97316]/40 px-6 py-3.5 font-[var(--font-sans-mod)] text-xs tracking-[0.14em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f5f0e8]"
            >
              トップページへ戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 枚数・金額計算（ペア割は1組＝2名として厳密計算）
  const attendeeCount = ticketType === "pair" && hasPairOption ? count * 2 : count;
  const unitTicketTotal =
    ticketType === "pair" && hasPairOption ? pairPrice * count : price * count;
  // LINEクーポンは通常券・対象公演かつ併用不可
  const couponDeduction =
    ticketType === "regular" && hasLineCouponOption && useLineCoupon
      ? discount * attendeeCount
      : 0;
  const ticketTotalAfterDiscount = Math.max(0, unitTicketTotal - couponDeduction);
  const effectiveDrinkFee = drinkFee ?? 0;
  const drinkTotal = effectiveDrinkFee * attendeeCount;
  const grandTotal = ticketTotalAfterDiscount + drinkTotal;

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    let hasError = false;

    if (!name.trim()) {
      setNameError("お名前を入力してください");
      hasError = true;
    }
    if (!email.trim()) {
      setEmailError("メールアドレスを入力してください");
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("正しいメールアドレスを入力してください");
      hasError = true;
    }
    if (hasError) return;

    setNameError("");
    setEmailError("");
    setStep("confirm");
  }

  async function handleSubmitReservation() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");

    const attr = captureAttribution();
    const payload: ReservePayload = {
      name: name.trim(),
      email: email.trim(),
      count: attendeeCount,
      ticketType,
      ticketPriceTotal: ticketTotalAfterDiscount,
      drinkTotal: drinkFee !== null ? drinkTotal : undefined,
      grandTotal: drinkFee !== null ? grandTotal : undefined,
      // gas/notify.js 互換（同日昼夜2公演の重複ガード衝突防止＆名簿識別のため時刻を付与）
      date: formattedEventDate,
      venue: liveVenue,
      liveLabel: formattedEventDate,
      liveVenue,
      source: source || "未選択",
      referrer: referrer.trim(),
      useLineCoupon: couponDeduction > 0,
      optInNews,
      utmSource: attr.utm_source || "",
      utmMedium: attr.utm_medium || "",
      utmCampaign: attr.utm_campaign || "",
      submittedAt: new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
    };

    const ok = await notifyReservation(payload);
    setSubmitting(false);

    if (!ok) {
      setSubmitError(
        "予約の送信に失敗しました。恐れ入りますが少し時間をおいて再度お試しいただくか、公式X（@the_tonbo_bunch）のDMよりご連絡ください。"
      );
      return;
    }

    trackEvent("submit_reservation", {
      live_slug: liveSlug,
      ticket_type: ticketType,
      attendee_count: attendeeCount,
      grand_total: grandTotal,
      has_referrer: Boolean(referrer.trim()),
    });
    setStep("complete");
  }

  if (step === "complete") {
    return (
      <div className="mx-auto max-w-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center border-2 border-[#f97316]">
            <svg
              className="h-10 w-10 text-[#f97316]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="font-[var(--font-serif-ja)] text-3xl font-bold text-[#f5f0e8]">
            予約が完了しました
          </h2>
          <p className="mt-3 font-[var(--font-serif-ja)] text-sm text-[#a89880]">
            {name} 様 ／ {attendeeCount} 名様（
            {ticketType === "pair" && hasPairOption ? `ペア割 ${count}組` : `通常 ${count}枚`}）
          </p>
          <p className="mt-1 font-[var(--font-serif-ja)] text-sm text-[#a89880]">
            {formattedEventDate}｜{liveVenue}
          </p>
        </div>

        <div className="mb-6 border border-[#f97316]/45 bg-[#f97316]/10 p-4 text-left font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#f5f0e8]">
          <p className="font-bold text-[#f97316]">
            ※自動返信メールは送信されません（画面保存のお願い）
          </p>
          <p className="mt-1 text-[#f5f0e8]/90">
            当日のスムーズな入場のため、この完了画面をスクリーンショット等で保存してください。予約の変更・キャンセルは公演前日までに公式X（
            <a
              href="https://twitter.com/the_tonbo_bunch"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#f97316] underline underline-offset-2"
            >
              @the_tonbo_bunch
            </a>
            ）のDMへ「お名前・公演日」をご連絡ください。
          </p>
        </div>

        <div className="mb-6 border border-[#f97316]/20 bg-[#0a0f1e] p-6">
          <p className="mb-4 font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#f97316]">
            予約内容
          </p>
          <dl className="space-y-3 text-sm">
            {[
              { label: "お名前", value: `${name} 様` },
              { label: "メール", value: email },
              {
                label: "券種・人数",
                value:
                  ticketType === "pair" && hasPairOption
                    ? `ペア割 ${count}組（計${attendeeCount}名様・同時入場必須）`
                    : `通常 ${attendeeCount}名様`,
              },
              {
                label: "チケット代",
                value: `¥${ticketTotalAfterDiscount.toLocaleString()}`,
              },
              {
                label: "当日1drink",
                value:
                  drinkFee !== null
                    ? `¥${drinkFee.toLocaleString()} × ${attendeeCount}名 ＝ ¥${drinkTotal.toLocaleString()}`
                    : `会場所定ドリンク代 × ${attendeeCount}名（別途）`,
              },
              {
                label: "当日お支払総額",
                value:
                  drinkFee !== null
                    ? `¥${grandTotal.toLocaleString()}（当日受付にて現金）`
                    : `¥${ticketTotalAfterDiscount.toLocaleString()}＋別途ドリンク代（当日受付にて現金）`,
              },
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-4">
                <dt className="w-32 shrink-0 text-[#f97316]">{label}</dt>
                <dd className="break-all text-[#f5f0e8]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* リピーター・当日リマインド用 LINE公式ループ */}
        {lineUrl && (
          <div className="mb-6 border border-[#06c755]/40 bg-[#06c755]/10 p-6 text-center">
            <p className="font-[var(--font-sans-mod)] text-xs tracking-[0.25em] text-[#06c755] uppercase">
              OFFICIAL LINE
            </p>
            <p className="mt-2 font-[var(--font-serif-ja)] text-sm font-bold text-[#f5f0e8]">
              当日の行き方リマインド＆次回先行案内をLINEで受け取る
            </p>
            <p className="mt-1 font-[var(--font-serif-ja)] text-xs text-[#a89880]">
              配信は月1〜2回のみ。今後のワンマン先行予約パスワードもLINEからお届けします。
            </p>
            <a
              href={appendAttributionToUrl(lineUrl)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_line_cta", { location: "reserve_complete" })}
              className="mt-4 inline-block w-full bg-[#06c755] py-3.5 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] transition-opacity hover:opacity-90"
            >
              公式LINEを友だち追加する ↗
            </a>
          </div>
        )}

        {/* 予約完了後の友達紹介ループ */}
        <div className="mb-8">
          <ShareInvite campaign={liveSlug} liveLabel={liveLabel} liveVenue={liveVenue} compact />
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#a89880] transition-colors hover:text-[#f97316]"
          >
            ← TOPに戻る
          </Link>
        </div>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="mx-auto max-w-xl">
        <div className="relative border border-[#f97316]/30 bg-[#0a0f1e] p-8 md:p-10">
          <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f97316]" />
          <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f97316]" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f97316]" />
          <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f97316]" />

          <p className="mb-6 font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#f97316]">
            CONFIRM
          </p>
          <h2 className="mb-8 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
            以下の内容で取り置き予約しますか？
          </h2>

          <dl className="mb-10 space-y-4">
            {[
              { label: "対象公演", value: `${formattedEventDate}｜${liveVenue}` },
              { label: "お名前", value: `${name} 様` },
              { label: "メール", value: email },
              {
                label: "券種・人数",
                value:
                  ticketType === "pair" && hasPairOption
                    ? `ペア割 ${count}組（計${attendeeCount}名様・同時入場必須）`
                    : `通常 ${attendeeCount}名様`,
              },
              {
                label: "チケット代",
                value: `¥${ticketTotalAfterDiscount.toLocaleString()}${
                  couponDeduction > 0 ? `（LINEクーポン −¥${couponDeduction.toLocaleString()}適用）` : ""
                }`,
              },
              {
                label: "当日1drink",
                value:
                  drinkFee !== null
                    ? `¥${drinkFee.toLocaleString()} × ${attendeeCount}名 ＝ ¥${drinkTotal.toLocaleString()}`
                    : `会場所定ドリンク代 × ${attendeeCount}名（別途）`,
              },
              {
                label: "当日お支払総額",
                value:
                  drinkFee !== null
                    ? `¥${grandTotal.toLocaleString()}（当日受付にて現金）`
                    : `¥${ticketTotalAfterDiscount.toLocaleString()}＋別途ドリンク代（当日受付にて現金）`,
              },
              ...(source ? [{ label: "知ったきっかけ", value: source }] : []),
              ...(referrer.trim() ? [{ label: "紹介者", value: referrer.trim() }] : []),
              {
                label: "次回先行案内",
                value: optInNews ? "希望する（月1回以下・無料）" : "希望しない",
              },
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-4 text-sm">
                <dt className="w-32 shrink-0 text-[#f97316]">{label}</dt>
                <dd className="break-all text-[#f5f0e8]">{value}</dd>
              </div>
            ))}
          </dl>

          {submitError && (
            <p
              className="mb-6 border border-red-400/40 bg-red-950/40 p-4 font-[var(--font-serif-ja)] text-xs leading-relaxed text-red-300"
              role="alert"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setStep("form")}
              disabled={submitting}
              className="flex-1 border border-[#f97316]/40 py-4 font-[var(--font-sans-mod)] text-sm tracking-[0.1em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f5f0e8]"
            >
              ← 修正する
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitReservation}
              className="btn-reserve flex-1 bg-[#f97316] py-4 font-[var(--font-sans-mod)] text-sm font-black tracking-[0.2em] text-[#020617] uppercase transition-all duration-300 hover:bg-[#ea6c0a] active:scale-95 disabled:opacity-50"
            >
              {submitting ? "送信中..." : "この内容で予約する"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasReserveForm = enableReserveForm;

  const renderReserveFormBody = () => (
    <form onSubmit={handleConfirm} noValidate>
      <div className="relative border border-[#f97316]/30 bg-[#0a0f1e] p-8 md:p-10">
        <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f97316]" />
        <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f97316]" />
        <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f97316]" />
        <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f97316]" />

        {ticketUrl && (
          <p className="mb-6 font-[var(--font-sans-mod)] text-xs tracking-[0.25em] text-[#a89880]">
            AUXILIARY ／ 当日現金払い（移行期・補助取り置き予約）
          </p>
        )}

        {/* 券種選択（ペア割設定時） */}
        {hasPairOption && (
          <div className="mb-8">
            <p className="mb-3 font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#f97316]">
              チケット種別
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setTicketType("regular");
                  setCount(1);
                }}
                className={`border p-4 text-left transition-colors ${
                  ticketType === "regular"
                    ? "border-[#f97316] bg-[#f97316]/15 text-[#f5f0e8]"
                    : "border-[#f97316]/25 bg-[#020617] text-[#a89880]"
                }`}
              >
                <span className="block text-sm font-bold">通常チケット（1名）</span>
                <span className="mt-1 block text-xs">
                  {drinkFee !== null
                    ? `¥${price.toLocaleString()} ＋ 1D ¥${drinkFee} ＝ 総額 ¥${(price + drinkFee).toLocaleString()}`
                    : `¥${price.toLocaleString()}（別途ドリンク代）`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTicketType("pair");
                  setCount(1);
                  setUseLineCoupon(false);
                }}
                className={`border p-4 text-left transition-colors ${
                  ticketType === "pair"
                    ? "border-[#f97316] bg-[#f97316]/15 text-[#f5f0e8]"
                    : "border-[#f97316]/25 bg-[#020617] text-[#a89880]"
                }`}
              >
                <span className="block text-sm font-bold">ペア割（2名セット）</span>
                <span className="mt-1 block text-xs">
                  {drinkFee !== null
                    ? `2名 ¥${pairPrice.toLocaleString()}（1名あたり総額 ¥${Math.round(pairPrice / 2 + drinkFee).toLocaleString()}）`
                    : `2名 ¥${pairPrice.toLocaleString()}（別途ドリンク代×2）`}
                </span>
              </button>
            </div>
            {ticketType === "pair" && (
              <p className="mt-3 border-l-2 border-[#f97316] pl-3 font-[var(--font-serif-ja)] text-xs text-[#a89880]">
                ※ペア割は1予約につき2名様分です。当日は必ず2名様お揃いの上で同時入場をお願いいたします。
              </p>
            )}
          </div>
        )}

        {/* Name */}
        <div className="mb-7">
          <label
            htmlFor="name"
            className="mb-2 block font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#f97316]"
          >
            お名前 <span aria-hidden="true">*</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim()) setNameError("");
            }}
            placeholder="山田 太郎"
            autoComplete="name"
            className="w-full border border-[#f97316]/30 bg-[#020617] px-4 py-4 font-[var(--font-serif-ja)] text-base text-[#f5f0e8] placeholder-[#a89880]/40 outline-none transition-colors focus:border-[#f97316]"
          />
          {nameError && (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {nameError}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="mb-7">
          <label
            htmlFor="email"
            className="mb-2 block font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#f97316]"
          >
            メールアドレス <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (e.target.value.trim()) setEmailError("");
            }}
            placeholder="example@email.com"
            autoComplete="email"
            className="w-full border border-[#f97316]/30 bg-[#020617] px-4 py-4 font-[var(--font-sans-mod)] text-base text-[#f5f0e8] placeholder-[#a89880]/40 outline-none transition-colors focus:border-[#f97316]"
          />
          {emailError && (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {emailError}
            </p>
          )}
        </div>

        {/* Count */}
        <div className="mb-7">
          <label className="mb-3 block font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#f97316]">
            {ticketType === "pair" && hasPairOption ? "予約組数（1組＝2名様）" : "予約枚数"}
          </label>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setCount((c) => Math.max(1, c - 1))}
              disabled={count <= 1}
              aria-label="数を減らす"
              className="flex h-14 w-14 items-center justify-center border border-[#f97316]/40 text-2xl text-[#f97316] transition-colors hover:bg-[#f97316]/10 disabled:opacity-20 active:scale-95"
            >
              −
            </button>
            <span
              className="w-10 text-center font-[var(--font-sans-mod)] text-4xl font-black tabular-nums text-[#f5f0e8]"
              aria-live="polite"
            >
              {count}
            </span>
            <button
              type="button"
              onClick={() =>
                setCount((c) => Math.min(ticketType === "pair" ? 3 : 6, c + 1))
              }
              disabled={count >= (ticketType === "pair" ? 3 : 6)}
              aria-label="数を増やす"
              className="flex h-14 w-14 items-center justify-center border border-[#f97316]/40 text-2xl text-[#f97316] transition-colors hover:bg-[#f97316]/10 disabled:opacity-20 active:scale-95"
            >
              ＋
            </button>
            <span className="font-[var(--font-serif-ja)] text-sm text-[#a89880]">
              {ticketType === "pair" && hasPairOption
                ? `組（計 ${attendeeCount} 名様）`
                : "枚"}
            </span>
          </div>
        </div>

        {/* 任意：知ったきっかけ＆紹介者 */}
        <div className="mb-7 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="source"
              className="mb-2 block font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#a89880]"
            >
              どこで知りましたか？（任意）
            </label>
            <select
              id="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full border border-[#f97316]/25 bg-[#020617] px-3 py-3 font-[var(--font-serif-ja)] text-sm text-[#f5f0e8] outline-none focus:border-[#f97316]"
            >
              <option value="">選択してください</option>
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="referrer"
              className="mb-2 block font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#a89880]"
            >
              紹介者名（任意）
            </label>
            <input
              id="referrer"
              type="text"
              value={referrer}
              onChange={(e) => setReferrer(e.target.value)}
              placeholder="例：カミジョウ / たろう"
              maxLength={32}
              className="w-full border border-[#f97316]/25 bg-[#020617] px-3 py-3 font-[var(--font-serif-ja)] text-sm text-[#f5f0e8] placeholder-[#a89880]/40 outline-none focus:border-[#f97316]"
            />
          </div>
        </div>

        {/* LINEクーポン任意適用（LINE公式URL＋割引設定あり＆通常券のみ） */}
        {hasLineCouponOption && ticketType === "regular" && (
          <label className="mb-7 flex cursor-pointer items-start gap-3 border border-[#06c755]/30 bg-[#06c755]/5 p-4 text-xs text-[#f5f0e8]">
            <input
              type="checkbox"
              checked={useLineCoupon}
              onChange={(e) => setUseLineCoupon(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#06c755]"
            />
            <span>
              公式LINE登録者限定{" "}
              <strong className="text-[#06c755]">
                ¥{discount.toLocaleString()}OFF クーポン
              </strong>
              を利用する（当日受付にてLINE画面提示が必要・他割引併用不可）
            </span>
          </label>
        )}

        {/* 次回ライブ・初ワンマン先行案内メール（任意オプトイン・デフォルトOFF） */}
        <label className="mb-7 flex cursor-pointer items-start gap-3 border border-[#f97316]/25 bg-[#020617] p-4 text-xs text-[#f5f0e8]">
          <input
            type="checkbox"
            checked={optInNews}
            onChange={(e) => setOptInNews(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#f97316]"
          />
          <span className="font-[var(--font-serif-ja)] leading-relaxed text-[#a89880]">
            <strong className="text-[#f5f0e8]">
              今後のライブ・初ワンマン先行お知らせメールを受け取る（任意）
            </strong>
            <br />
            月1回以下・無料。解除は届いたメールへの返信1通でいつでも可能です。
          </span>
        </label>

        {/* Price Summary（1D 600円込みの総額明記） */}
        <div className="mb-8 border border-[#f97316]/25 bg-[#020617] p-5">
          <div className="flex justify-between text-sm text-[#a89880]">
            <span>
              チケット代（
              {ticketType === "pair" && hasPairOption
                ? `ペア割 ¥${pairPrice.toLocaleString()} × ${count}組`
                : `通常 ¥${price.toLocaleString()} × ${count}枚`}
              ）
            </span>
            <span>¥{unitTicketTotal.toLocaleString()}</span>
          </div>
          {couponDeduction > 0 && (
            <div className="mt-2 flex justify-between text-sm text-[#06c755]">
              <span>公式LINEクーポン割引</span>
              <span>− ¥{couponDeduction.toLocaleString()}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between text-sm text-[#a89880]">
            <span>
              {drinkFee !== null
                ? `入場時ドリンク代（¥${drinkFee.toLocaleString()} × ${attendeeCount}名）`
                : `入場時ドリンク代（会場所定 × ${attendeeCount}名）`}
            </span>
            <span>{drinkFee !== null ? `¥${drinkTotal.toLocaleString()}` : "別途"}</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-[#f97316]/20 pt-3">
            <span className="text-sm font-bold text-[#f5f0e8]">
              {drinkFee !== null ? `当日お支払総額（${attendeeCount}名様分）` : `チケット小計（${attendeeCount}名様分）`}
            </span>
            <span className="font-[var(--font-sans-mod)] text-2xl font-black text-[#f97316]">
              ¥{grandTotal.toLocaleString()}
              {drinkFee === null && <span className="ml-1 text-xs font-normal text-[#a89880]">＋1D別</span>}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#a89880]/70">
            {drinkFee !== null
              ? "※予約は無料です。当日受付にて現金でお支払いください。"
              : "※予約は無料です。当日受付にてチケット代＋会場所定のドリンク代を現金でお支払いください。"}
          </p>
        </div>

        <button
          type="submit"
          className="btn-reserve w-full bg-[#f97316] py-5 font-[var(--font-sans-mod)] text-sm font-black tracking-[0.2em] text-[#020617] uppercase transition-all duration-300 hover:bg-[#ea6c0a] active:scale-95"
        >
          内容を確認する →
        </button>
      </div>
    </form>
  );

  return (
    <div className="mx-auto max-w-xl space-y-8">
      {/* 1. 本番標準：TIGET一本化（事前オンライン決済・手数料0円） */}
      {ticketUrl ? (
        <div className="relative border-2 border-[#f97316] bg-[#0a0f1e] p-6 md:p-8">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.25em] text-[#f97316] uppercase">
            OFFICIAL TICKET ／ TIGET オンライン予約
          </p>
          <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
            スマホで予約＆QR入場
          </h2>
          <p className="mt-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]">
            {drinkFee !== null
              ? `決済方法・手数料の詳細はTIGET販売ページにてご確認ください。当日は受付でQR提示＋ドリンク代 ¥${drinkFee.toLocaleString()} でスムーズに入場できます。`
              : "決済方法・手数料の詳細はTIGET販売ページにてご確認ください。当日は受付でQR提示＋会場所定のドリンク代でスムーズに入場できます。"}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <a
              href={appendAttributionToUrl(ticketUrl)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_ticket_cta", { cta_type: "regular", live_slug: liveSlug })}
              className="block bg-[#f97316] px-4 py-4 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#020617] transition-colors hover:bg-[#ea6c0a]"
            >
              通常チケット購入（TIGET） ↗
              <span className="mt-1 block text-[11px] font-bold">
                {drinkFee !== null
                  ? `¥${price.toLocaleString()}＋1D ¥${drinkFee}＝総額 ¥${(price + drinkFee).toLocaleString()}`
                  : `¥${price.toLocaleString()}（別途ドリンク代）`}
              </span>
            </a>
            {hasPairOption && (
              <a
                href={appendAttributionToUrl(pairTicketUrl || ticketUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("click_ticket_cta", { cta_type: "pair", live_slug: liveSlug })}
                className="block border border-[#f97316] bg-[#f97316]/15 px-4 py-4 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#f5f0e8] transition-colors hover:bg-[#f97316] hover:text-[#020617]"
              >
                ペア割（2名分）購入（TIGET） ↗
                <span className="mt-1 block text-[11px] font-normal">
                  {drinkFee !== null
                    ? `1名あたり総額 ¥${Math.round(pairPrice / 2 + drinkFee).toLocaleString()}（1QR・同時入場）`
                    : `2名 ¥${pairPrice.toLocaleString()}＋1D×2（1QR・同時入場）`}
                </span>
              </a>
            )}
          </div>
          {hasPairOption && (
            <p className="mt-4 border-l-2 border-[#f97316] pl-3 font-[var(--font-serif-ja)] text-xs text-[#a89880]">
              ※ペア割は1購入につきQRコード1枚の発行となります。当日は必ず2名様お揃いの上で同時入場をお願いいたします。
            </p>
          )}
        </div>
      ) : !hasReserveForm ? (
        /* 2. 発売前（TIGET URL未設定・取り置き無効） */
        <div className="relative border border-[#f97316]/40 bg-[#0a0f1e] p-6 text-center md:p-8">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.25em] text-[#f97316] uppercase">
            TICKET PREPARING
          </p>
          <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
            チケット発売準備中（TIGET準備完了次第公開）
          </h2>
          <p className="mt-3 font-[var(--font-serif-ja)] text-xs leading-loose text-[#a89880]">
            本公演のチケット販売ページ（TIGET）を準備中です。
            <br />
            発売開始のお知らせ・先行予約案内はお知らせメールおよび公式SNSにていち早くお届けします。
          </p>
        </div>
      ) : null}

      {/* 3. 移行期・補助取り置きフォーム（enableReserveForm: true の公演のみ表示） */}
      {hasReserveForm &&
        (ticketUrl ? (
          <details className="border border-[#f97316]/25 bg-[#0a0f1e]/60 p-4">
            <summary className="cursor-pointer font-[var(--font-serif-ja)] text-xs font-bold text-[#a89880] hover:text-[#f97316]">
              オンライン決済が難しい方向け：当日現金払い（補助取り置き予約）を開く
            </summary>
            <div className="mt-5">{renderReserveFormBody()}</div>
          </details>
        ) : (
          renderReserveFormBody()
        ))}

      {/* 4. 常設リピーター導線（公式LINE＋友達紹介シェア） */}
      {lineUrl ? (
        <div className="border border-[#06c755]/40 bg-[#06c755]/10 p-6 text-center">
          <p className="font-[var(--font-sans-mod)] text-xs tracking-[0.25em] text-[#06c755] uppercase">
            OFFICIAL LINE
          </p>
          <p className="mt-2 font-[var(--font-serif-ja)] text-sm font-bold text-[#f5f0e8]">
            当日の道順リマインド＆次回先行予約案内をLINEで受け取る
          </p>
          <a
            href={appendAttributionToUrl(lineUrl)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("click_line_cta", { location: "reserve_page" })}
            className="mt-4 inline-block w-full bg-[#06c755] py-3.5 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] transition-opacity hover:opacity-90"
          >
            公式LINEを友だち追加する ↗
          </a>
        </div>
      ) : (
        <div className="border border-[#f97316]/20 bg-[#0a0f1e] p-5 text-center">
          <p className="font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]">
            次回ライブ・初ワンマンの先行案内はお知らせメール（無料・月1通以下）および公式SNSでお届けしています。
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            <Link
              href="/#notify"
              className="inline-block border border-[#f97316] bg-[#f97316]/15 px-5 py-2 font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.12em] text-[#f97316] transition-colors hover:bg-[#f97316] hover:text-[#020617]"
            >
              お知らせメールに登録 →
            </Link>
            <Link
              href="/#sns"
              className="inline-block border border-[#f97316]/40 px-5 py-2 font-[var(--font-sans-mod)] text-xs tracking-[0.12em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
            >
              公式SNS一覧 →
            </Link>
          </div>
        </div>
      )}

      <ShareInvite campaign={liveSlug} liveLabel={liveLabel} liveVenue={liveVenue} compact />
    </div>
  );
}
