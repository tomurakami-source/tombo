"use client";

import { useEffect, useState } from "react";
import { captureAttribution, trackEvent } from "@/lib/analytics";

type Props = {
  campaign?: string;
  liveLabel?: string;
  liveVenue?: string;
  liveAccess?: string;
  compact?: boolean;
};

export default function ShareInvite({
  campaign = "live_share",
  liveLabel,
  liveVenue = "新大久保 CLUB Voice",
  liveAccess,
  compact = false,
}: Props) {
  const [referrer, setReferrer] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    captureAttribution();
  }, []);

  async function handleCopy() {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "";
    const params = new URLSearchParams({
      utm_source: "friend_share",
      utm_medium: "referral",
      utm_campaign: campaign,
    });
    const cleanRef = referrer.trim();
    if (cleanRef) {
      params.set("ref", cleanRef);
    }

    const shareUrl = `${origin}/?${params.toString()}`;
    const accessHint = liveAccess ? `${liveAccess}で` : "駅から近くて";
    const inviteText = liveLabel
      ? `今度 ${liveLabel} に${liveVenue}でライブあるんだけど一緒に行かない？${accessHint}初めてでも入りやすいみたい！\n${shareUrl}`
      : `知人の40代ロックバンド「The Tonbo Bunch」、東京でライブやってるんだけど今度一緒に行かない？\n${shareUrl}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(inviteText);
      } else {
        const ta = document.createElement("textarea");
        ta.value = inviteText;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      trackEvent("copy_share_url", {
        campaign,
        has_referrer_name: Boolean(cleanRef),
      });
      setTimeout(() => setCopied(false), 3500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`border border-[#f97316]/25 bg-[#0a0f1e] ${compact ? "p-5" : "p-6 md:p-8"}`}
    >
      <p className="font-[var(--font-sans-mod)] text-[11px] tracking-[0.3em] text-[#f97316] uppercase">
        INVITE A FRIEND
      </p>
      <h3 className="mt-2 font-[var(--font-serif-ja)] text-base font-bold text-[#f5f0e8] md:text-lg">
        「一緒に行かない？」と友達に送る
      </h3>
      <p className="mt-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]">
        お名前（ニックネーム可）を入れると、初心者ガイド付きの招待メッセージとあなた専用URLをまとめてコピーできます。LINEでそのまま送れます。
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={referrer}
          onChange={(e) => setReferrer(e.target.value)}
          maxLength={24}
          placeholder="あなたのニックネーム（任意）"
          aria-label="あなたのニックネーム（任意）"
          className="flex-1 border border-[#f97316]/30 bg-[#020617] px-4 py-3 font-[var(--font-serif-ja)] text-sm text-[#f5f0e8] placeholder-[#a89880]/40 outline-none transition-colors focus:border-[#f97316]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="border border-[#f97316] bg-[#f97316] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] uppercase transition-all hover:bg-transparent hover:text-[#f97316] active:scale-95"
        >
          {copied ? "コピーしました ✓" : "招待文＋URLをコピー"}
        </button>
      </div>
      {copied && (
        <p className="mt-3 font-[var(--font-serif-ja)] text-xs text-[#f97316]" role="status">
          LINEやメッセージにそのまま貼り付けて送信できます。
        </p>
      )}
    </div>
  );
}
