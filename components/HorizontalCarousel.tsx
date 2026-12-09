"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  items: ReactNode[];
  ariaLabel: string;
  /** Width class for each slide on mobile (keeps peek visible on right) */
  slideWidthClass?: string;
  /** Optional desktop grid layout class; if omitted, remains horizontal carousel with arrows */
  desktopGridClass?: string;
  /** Hide dots even on mobile if single item */
  showDesktopArrows?: boolean;
};

export default function HorizontalCarousel({
  items,
  ariaLabel,
  slideWidthClass = "w-[84%] sm:w-[68%]",
  desktopGridClass = "",
  showDesktopArrows = false,
}: Props) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = items.length;

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || count <= 1) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const slides = Array.from(el.children) as HTMLElement[];
        if (slides.length === 0) return;
        const containerLeft = el.scrollLeft;
        let closestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < slides.length; i++) {
          const dist = Math.abs(slides[i].offsetLeft - containerLeft);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = i;
          }
        }
        setActiveIndex(closestIdx);
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", onScroll);
    };
  }, [count]);

  function scrollToIndex(idx: number) {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(count - 1, idx));
    const target = el.children[clamped] as HTMLElement | undefined;
    if (target) {
      el.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
      setActiveIndex(clamped);
    }
  }

  if (count === 0) return null;

  const isSingle = count === 1;

  return (
    <div className="relative" role="region" aria-label={ariaLabel}>
      {showDesktopArrows && !isSingle && (
        <div className="mb-3 hidden items-center justify-end gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={activeIndex <= 0}
            aria-label="前のスライドへ"
            className="flex h-8 w-8 items-center justify-center border border-[#fb923c]/40 bg-[#1c263d] text-sm text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#f97316] disabled:opacity-30"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={activeIndex >= count - 1}
            aria-label="次のスライドへ"
            className="flex h-8 w-8 items-center justify-center border border-[#fb923c]/40 bg-[#1c263d] text-sm text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#f97316] disabled:opacity-30"
          >
            →
          </button>
        </div>
      )}

      <div
        ref={scrollerRef}
        className={
          isSingle
            ? "w-full"
            : `no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 ${desktopGridClass}`
        }
      >
        {items.map((node, idx) => (
          <div
            key={idx}
            className={
              isSingle
                ? "w-full"
                : `shrink-0 snap-start ${slideWidthClass} ${desktopGridClass ? "md:w-auto" : ""}`
            }
          >
            {node}
          </div>
        ))}
      </div>

      {/* Pagination dots (●○○) */}
      {!isSingle && (
        <div
          className={`mt-3.5 flex items-center justify-center gap-2 ${
            desktopGridClass ? "md:hidden" : ""
          }`}
          role="tablist"
          aria-label={`${ariaLabel}のページ選択`}
        >
          {items.map((_, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`${idx + 1}枚目へ移動`}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  isCurrent ? "w-6 bg-[#f97316]" : "w-2 bg-[#64748b]/70 hover:bg-[#94a3b8]"
                }`}
              />
            );
          })}
          <span className="ml-1.5 font-[var(--font-sans-mod)] text-[10px] tracking-[0.12em] text-[#94a3b8]">
            スワイプ →
          </span>
        </div>
      )}
    </div>
  );
}
