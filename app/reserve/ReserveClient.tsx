"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LivePost } from "@/lib/lives";
import { filterActiveLivesClient } from "@/lib/liveDate";
import ShareInvite from "@/components/ShareInvite";

type Props = {
  initialLives: LivePost[];
  envLineUrl?: string;
};

export default function ReserveClient({ initialLives }: Props) {
  const [activeLives, setActiveLives] = useState<LivePost[]>(initialLives);

  useEffect(() => {
    setActiveLives(filterActiveLivesClient(initialLives));
  }, [initialLives]);

  const live = activeLives.find((l) => l.status !== "soldout") ?? activeLives[0] ?? null;

  return (
    <div className="mx-auto mt-6 max-w-xl space-y-6">
      <div className="border border-[#fb923c]/40 bg-[#20232e] p-6 md:p-8">
        <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.25em] text-[#f97316] uppercase">
          OFFICIAL TICKET ／ TIGET
        </p>
        <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold text-[#faf7f2]">
          {live ? `${live.label}｜${live.venue}` : "チケット予約（TIGET公式ページ）"}
        </h2>

        <a
          href="/ticket"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-reserve mt-5 block w-full bg-[#f97316] px-5 py-4 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.08em] text-[#121318] transition-colors hover:bg-[#fb923c]"
        >
          チケットを予約する（TIGET / 電子チケット） ↗
        </a>

        <p className="mt-3 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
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

        <div className="mt-5 border-t border-white/10 pt-4 text-center">
          <Link
            href="/"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#d6d3ce] transition-colors hover:text-[#f97316]"
          >
            ← TOPページへ戻る
          </Link>
        </div>
      </div>

      {live && (
        <ShareInvite
          campaign={live.slug}
          liveLabel={live.label}
          liveVenue={live.venue}
          compact
        />
      )}
    </div>
  );
}
