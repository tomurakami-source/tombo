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

function formatShortDate(dateStr?: string): string {
  if (!dateStr) return "";
  const m = dateStr.match(/^\d{4}-(\d{2})-(\d{2})$/);
  if (!m) return "";
  return `${Number(m[1])}/${Number(m[2])}`;
}

function isTextInputElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select") return true;
  if (tag === "input") {
    const type = (el.getAttribute("type") || "text").toLowerCase();
    return !["checkbox", "radio", "button", "submit", "reset"].includes(type);
  }
  return false;
}

export default function StickyNav({ upcomingLives = [] }: Props) {
  const [activeLives, setActiveLives] = useState<LiveSummary[]>(upcomingLives);
  const [scrolledPastFv, setScrolledPastFv] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const { activeTrack, isPlaying, toggleTrack } = useAudioPreview();

  useEffect(() => {
    captureAttribution();
    setActiveLives(filterActiveLivesClient(upcomingLives));

    // Keep first view spacious at top of page; reveal sticky bar once user scrolls past Hero CTA
    const onScroll = () => setScrolledPastFv(window.scrollY > 220);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [upcomingLives]);

  // Hide bottom bar while user is typing in a form field so it never obstructs mobile keyboards
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      if (isTextInputElement(e.target as Element | null)) {
        setIsTyping(true);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        setIsTyping(isTextInputElement(document.activeElement));
      }, 60);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const nearestBookable = activeLives.find((l) => l.status !== "soldout") ?? null;
  const shortDate = formatShortDate(nearestBookable?.date);
  const showBar = !isTyping && (scrolledPastFv || isPlaying);

  return (
    <div
      className={`fixed right-0 bottom-0 left-0 z-50 border-t border-white/15 bg-[#121318]/95 backdrop-blur-md transition-transform duration-200 md:hidden ${
        showBar ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        {isPlaying ? (
          <button
            type="button"
            onClick={() => {
              trackEvent("click_sticky_preview");
              toggleTrack(activeTrack, "sticky_nav");
            }}
            aria-label="35秒試聴を一時停止"
            className="col-span-2 flex items-center justify-center gap-1.5 border-r border-white/15 bg-[#20232e] py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold whitespace-nowrap tracking-[0.04em] text-[#fb923c]"
          >
            <span aria-hidden="true">❚❚</span>
            <span>試聴を停止</span>
          </button>
        ) : (
          <a
            href="#discography"
            onClick={() => trackEvent("click_sticky_preview")}
            className="col-span-2 flex items-center justify-center gap-1 border-r border-white/15 py-3 text-center font-[var(--font-sans-mod)] text-xs font-bold whitespace-nowrap tracking-[0.04em] text-[#faf7f2] hover:text-[#fb923c]"
          >
            <span aria-hidden="true">♪</span>
            <span>35秒試聴へ</span>
          </a>
        )}

        {nearestBookable ? (
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("click_sticky_reserve")}
            className="btn-reserve col-span-3 flex items-center justify-center bg-[#f97316] py-3 text-center font-[var(--font-sans-mod)] text-xs font-black whitespace-nowrap tracking-[0.08em] text-[#121318]"
          >
            {shortDate ? `${shortDate} チケット予約 ↗` : "チケット予約 ↗"}
          </a>
        ) : (
          <a
            href="#sns"
            onClick={() => trackEvent("click_sticky_notify")}
            className="btn-reserve col-span-3 flex items-center justify-center bg-[#f97316] py-3 text-center font-[var(--font-sans-mod)] text-xs font-black whitespace-nowrap tracking-[0.06em] text-[#121318]"
          >
            公式Xで次回案内 ↓
          </a>
        )}
      </div>
    </div>
  );
}
