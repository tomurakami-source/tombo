"use client";

import { useState } from "react";
import { captureAttribution, trackEvent } from "@/lib/analytics";

type SubmitState = "idle" | "submitting" | "done" | "error";

export default function NotifySignupForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setState("error");
      setMessage("正しいメールアドレスを入力してください。");
      return;
    }
    if (!consent) {
      setState("error");
      setMessage("配信同意のチェックを入れてから登録してください。");
      return;
    }

    setState("submitting");
    setMessage("");

    try {
      const attr = captureAttribution();
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          consent: true,
          source: "lp_notify_section",
          utmSource: attr.utm_source || "",
          utmMedium: attr.utm_medium || "",
          utmCampaign: attr.utm_campaign || "",
          submittedAt: new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
        }),
      });

      if (!res.ok) {
        throw new Error("signup_failed");
      }

      setState("done");
      setEmail("");
      setConsent(false);
      trackEvent("submit_notify_signup", { location: "lp_notify_section" });
    } catch {
      setState("error");
      setMessage("登録処理に失敗しました。時間をおいて再度お試しいただくか、公式SNSをフォローしてください。");
    }
  }

  return (
    <section
      id="notify"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#181a22] px-4 py-10 md:px-6 md:py-14"
    >
      <div className="mx-auto max-w-5xl">
        <div className="border border-[#fb923c]/35 bg-[#20232e] p-5 md:p-7">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#fb923c] uppercase">
            SUB-INFO ／ 今回は予定が合わない方へ（無料・月1通以下）
          </p>
          <h2 className="mt-1 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] md:text-lg">
            次回ライブ・初ワンマン先行お知らせメール
          </h2>
          <p className="mt-1.5 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
            新日程の解禁や先行予約だけを月1回以下でお届けします（解除は返信1通でいつでもOK）。
          </p>

          {state === "done" ? (
            <div className="mt-4 border border-[#f97316]/50 bg-[#f97316]/10 p-4 text-center">
              <p className="font-[var(--font-serif-ja)] text-sm font-bold text-[#faf7f2]">
                ご登録ありがとうございます！
              </p>
              <p className="mt-1 font-[var(--font-serif-ja)] text-xs text-[#d6d3ce]">
                次回ライブ情報や先行案内が決まり次第お届けします。
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="notify-email" className="sr-only">
                  メールアドレス
                </label>
                <input
                  id="notify-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state === "error") setState("idle");
                  }}
                  placeholder="example@email.com"
                  autoComplete="email"
                  className="flex-1 border border-[#fb923c]/40 bg-[#121318] px-3.5 py-3 font-[var(--font-sans-mod)] text-sm text-[#faf7f2] placeholder-[#94a3b8]/70 outline-none transition-colors focus:border-[#f97316]"
                />
                <button
                  type="submit"
                  disabled={state === "submitting"}
                  className="shrink-0 border border-[#f97316] bg-[#181a22] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.14em] text-[#fb923c] transition-colors hover:bg-[#f97316] hover:text-[#121318] disabled:opacity-50"
                >
                  {state === "submitting" ? "送信中..." : "お知らせ登録"}
                </button>
              </div>

              <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[#d6d3ce]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (state === "error") setState("idle");
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#f97316]"
                />
                <span className="font-[var(--font-serif-ja)] leading-relaxed">
                  プライバシーポリシーに同意し、The Tonbo Bunch からのライブお知らせメール（月1回以下）の受信を希望します。
                </span>
              </label>

              {state === "error" && message && (
                <p className="font-[var(--font-serif-ja)] text-xs text-red-400" role="alert">
                  {message}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
