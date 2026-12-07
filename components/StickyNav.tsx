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
      className="fixed bottom-0 left-0 right-0 z-50 transition-transform duration-500 md:hidden"
      style={{ transform: visible ? "translateY(0)" : "translateY(100%)" }}
    >
      <Link
        href="/reserve"
        onClick={() => trackEvent("click_sticky_reserve")}
        className="btn-reserve block w-full bg-[#f97316] py-4 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.16em] text-[#020617] uppercase"
      >
        ライブ情報・予約を見る（別途1D） →
      </Link>
    </div>
  );
}
