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
    <section id="notify" className="relative bg-[#060b18] py-20 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="relative border border-[#f97316]/35 bg-[#0a0f1e] p-7 md:p-10">
          <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#f97316]" />
          <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#f97316]" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#f97316]" />
          <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f97316]" />

          <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.35em] text-[#f97316] uppercase">
            LIVE NOTICE ／ 無料・月1通以下
          </p>
          <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8] md:text-2xl">
            次回ライブ・初ワンマン先行お知らせメール
          </h2>
          <p className="mt-3 font-[var(--font-serif-ja)] text-xs leading-loose text-[#a89880] md:text-sm">
            「今回は予定が合わないけれど、次のライブや初ワンマンは行きたい」という方へ。
            <br />
            新公演の解禁やチケット先行など、大切なご案内だけを月1回以下でお届けします（解除はメール返信1通でいつでも可能）。
          </p>

          {state === "done" ? (
            <div className="mt-6 border border-[#f97316]/50 bg-[#f97316]/10 p-5 text-center">
              <p className="font-[var(--font-serif-ja)] text-sm font-bold text-[#f5f0e8]">
                ご登録ありがとうございます！
              </p>
              <p className="mt-1 font-[var(--font-serif-ja)] text-xs text-[#a89880]">
                次回ライブ情報や先行案内が決まり次第、ご登録のメールアドレスへお届けします。
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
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
                  className="flex-1 border border-[#f97316]/30 bg-[#020617] px-4 py-3.5 font-[var(--font-sans-mod)] text-sm text-[#f5f0e8] placeholder-[#a89880]/40 outline-none transition-colors focus:border-[#f97316]"
                />
                <button
                  type="submit"
                  disabled={state === "submitting"}
                  className="btn-reserve shrink-0 bg-[#f97316] px-7 py-3.5 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] transition-colors hover:bg-[#ea6c0a] disabled:opacity-50"
                >
                  {state === "submitting" ? "送信中..." : "登録する"}
                </button>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#a89880]">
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
                  フッター記載のプライバシーポリシーに同意し、The Tonbo Bunch からのライブお知らせメール（月1回以下）の受信を希望します。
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
