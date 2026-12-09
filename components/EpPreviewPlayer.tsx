"use client";

import { formatPreviewTime, useAudioPreview } from "./AudioPreviewContext";
import HorizontalCarousel from "./HorizontalCarousel";

export default function EpPreviewPlayer() {
  const { tracks, activeId, isPlaying, currentTime, duration, errorMsg, toggleTrack } =
    useAudioPreview();

  const slides = tracks.map((track) => {
    const isActive = activeId === track.id;
    const isThisPlaying = isActive && isPlaying;
    const progress = isActive && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

    return (
      <article
        key={track.id}
        className={`flex h-full flex-col justify-between border p-4 transition-colors ${
          isActive
            ? "border-[#f97316] bg-[#222e47]"
            : "border-[#fb923c]/35 bg-[#1c263d] hover:border-[#f97316]/60"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => toggleTrack(track, "swipe_cards")}
              aria-label={`${track.title}を${isThisPlaying ? "一時停止" : "35秒試聴再生"}`}
              className={`flex h-11 w-11 shrink-0 items-center justify-center border transition-all active:scale-95 ${
                isThisPlaying
                  ? "border-[#f97316] bg-[#f97316] text-[#0b1020]"
                  : "border-[#faf7f2] bg-[#faf7f2] text-[#0b1020] hover:border-[#f97316] hover:bg-[#f97316]"
              }`}
            >
              {isThisPlaying ? (
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                </svg>
              ) : (
                <svg className="h-5 w-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <span className="font-[var(--font-sans-mod)] text-xs font-bold tabular-nums text-[#d6cdc0]">
              {isActive ? `${formatPreviewTime(currentTime)} / ${formatPreviewTime(duration)}` : "0:35"}
            </span>
          </div>

          <h3 className="mt-3 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2]">
            <span className="mr-1.5 font-[var(--font-sans-mod)] text-xs text-[#fb923c]">
              {track.number}
            </span>
            {track.title}
          </h3>
          <p className="mt-1.5 font-[var(--font-serif-ja)] text-xs font-medium text-[#fb923c]">
            {track.lyricHook}
          </p>
          <p className="mt-1 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6cdc0]">
            {track.subtitle}
          </p>
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden bg-[#0e1424]">
          <div
            className="h-full bg-[#f97316] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </article>
    );
  });

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.3em] text-[#fb923c] uppercase">
            35 SEC PREVIEW ／ 2026 EP
          </p>
          <h2 className="mt-1 font-[var(--font-serif-ja)] text-lg font-bold text-[#faf7f2] md:text-2xl">
            『何度目かの始まり』オリジナル3曲
          </h2>
        </div>
        <span className="shrink-0 border border-[#fb923c]/40 bg-[#1c263d] px-2.5 py-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.1em] text-[#fb923c]">
          ログイン不要
        </span>
      </div>

      <HorizontalCarousel
        items={slides}
        ariaLabel="オリジナル3曲 35秒試聴"
        slideWidthClass="w-[84%] sm:w-[66%]"
        desktopGridClass="md:grid md:grid-cols-3 md:gap-4 md:overflow-visible"
      />

      {errorMsg && (
        <p className="mt-3 font-[var(--font-serif-ja)] text-xs text-red-400" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
