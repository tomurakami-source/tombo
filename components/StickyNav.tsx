"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { captureAttribution, trackEvent } from "@/lib/analytics";
import { filterActiveLivesClient } from "@/lib/liveDate";

type LiveSummary = {
  date: string;
  status: "upcoming" | "soldout" | "past";
};

type Props = {
  upcomingLives?: LiveSummary[];
};

export default function StickyNav({ upcomingLives = [] }: Props) {
  const [visible, setVisible] = useState(false);
  const [activeLives, setActiveLives] = useState<LiveSummary[]>(upcomingLives);

  useEffect(() => {
    captureAttribution();
    setActiveLives(filterActiveLivesClient(upcomingLives));
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [upcomingLives]);

  const hasBookableLive = activeLives.some((l) => l.status !== "soldout");

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#fb923c]/40 bg-[#0e1424]/95 backdrop-blur-sm transition-transform duration-500 md:hidden"
      style={{ transform: visible ? "translateY(0)" : "translateY(100%)" }}
    >
      <div className="grid grid-cols-5">
        <a
          href="#discography"
          onClick={() => trackEvent("click_sticky_preview")}
          className="col-span-2 flex items-center justify-center gap-1 border-r border-[#fb923c]/40 bg-[#1e293b] py-4 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#faf7f2] transition-colors hover:bg-[#293750]"
        >
          <span className="text-[#fbbf24]">♪</span> 35秒試聴
        </a>
        {hasBookableLive ? (
          <Link
            href="/reserve"
            onClick={() => trackEvent("click_sticky_reserve")}
            className="btn-reserve col-span-3 block bg-[#f97316] py-4 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.14em] text-[#0b1020] uppercase"
          >
            ライブ予約へ →
          </Link>
        ) : (
          <a
            href="#notify"
            onClick={() => trackEvent("click_sticky_notify")}
            className="btn-reserve col-span-3 block bg-[#f97316] py-4 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#0b1020] uppercase"
          >
            次回お知らせ登録 ↓
          </a>
        )}
      </div>
    </div>
  );
}
