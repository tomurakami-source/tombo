"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { captureAttribution, trackEvent } from "@/lib/analytics";

export default function StickyNav() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    captureAttribution();
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#f97316]/30 bg-[#020617]/95 backdrop-blur-sm transition-transform duration-500 md:hidden"
      style={{ transform: visible ? "translateY(0)" : "translateY(100%)" }}
    >
      <div className="grid grid-cols-5">
        <a
          href="#discography"
          onClick={() => trackEvent("click_sticky_preview")}
          className="col-span-2 flex items-center justify-center border-r border-[#f97316]/30 py-4 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.12em] text-[#f5f0e8]"
        >
          ♪ 35秒試聴
        </a>
        <Link
          href="/reserve"
          onClick={() => trackEvent("click_sticky_reserve")}
          className="btn-reserve col-span-3 block bg-[#f97316] py-4 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.14em] text-[#020617] uppercase"
        >
          ライブ予約へ →
        </Link>
      </div>
    </div>
  );
}
