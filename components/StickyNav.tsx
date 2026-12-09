"use client";

import { useEffect, useState } from "react";
import { captureAttribution, trackEvent } from "@/lib/analytics";
import { filterActiveLivesClient } from "@/lib/liveDate";
import { useAudioPreview } from "./AudioPreviewContext";

type LiveSummary = {
  date: string;
  status: "upcoming" | "soldout" | "past";
};

type Props = {
  upcomingLives?: LiveSummary[];
};

export default function StickyNav({ upcomingLives = [] }: Props) {
  const [activeLives, setActiveLives] = useState<LiveSummary[]>(upcomingLives);
  const { activeTrack, isPlaying, toggleTrack } = useAudioPreview();

  useEffect(() => {
    captureAttribution();
    setActiveLives(filterActiveLivesClient(upcomingLives));
  }, [upcomingLives]);

  const hasBookableLive = activeLives.some((l) => l.status !== "soldout");

  return (
    <div
      className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#fb923c]/45 bg-[#0e1424]/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        <button
          type="button"
          onClick={() => {
            trackEvent("click_sticky_preview");
            toggleTrack(activeTrack, "sticky_nav");
          }}
          aria-label={isPlaying ? "35秒試聴を一時停止" : "35秒試聴を再生"}
          className={`col-span-2 flex items-center justify-center gap-1.5 border-r border-[#fb923c]/35 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.06em] transition-colors ${
            isPlaying ? "bg-[#1c263d] text-[#fb923c]" : "text-[#faf7f2]"
          }`}
        >
          <span aria-hidden="true">{isPlaying ? "❚❚" : "▶"}</span>
          <span>{isPlaying ? "停止" : "35秒試聴"}</span>
        </button>

        {hasBookableLive ? (
          <a
            href="#live"
            onClick={() => trackEvent("click_sticky_reserve")}
            className="btn-reserve col-span-3 flex items-center justify-center bg-[#f97316] py-3.5 text-center font-[var(--font-sans-mod)] text-sm font-black tracking-[0.12em] text-[#0b1020] uppercase"
          >
            ライブ予約へ →
          </a>
        ) : (
          <a
            href="#notify"
            onClick={() => trackEvent("click_sticky_notify")}
            className="btn-reserve col-span-3 flex items-center justify-center bg-[#f97316] py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.1em] text-[#0b1020]"
          >
            次回お知らせ登録 ↓
          </a>
        )}
      </div>
    </div>
  );
}
