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
        className={`flex h-full flex-col justify-between border p-3.5 transition-colors md:p-4 ${
          isActive
            ? "border-[#f97316] bg-[#272b38]"
            : "border-white/12 bg-[#20232e] hover:border-[#fb923c]/60"
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleTrack(track, "swipe_cards")}
                aria-label={`${track.title}を${isThisPlaying ? "一時停止" : "35秒試聴再生"}`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center border transition-all active:scale-95 ${
                  isThisPlaying
                    ? "border-[#f97316] bg-[#f97316] text-[#121318]"
                    : "border-[#faf7f2] bg-[#faf7f2] text-[#121318] hover:border-[#f97316] hover:bg-[#f97316]"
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
              <div className="min-w-0">
                <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.2em] text-[#fb923c] uppercase">
                  {isThisPlaying ? "PLAYING" : `TRACK ${track.number}`}
                </p>
                <h3 className="truncate font-[var(--font-serif-ja)] text-sm font-bold text-[#faf7f2] md:text-base">
                  {track.title}
                </h3>
              </div>
            </div>

            <span className="shrink-0 font-[var(--font-sans-mod)] text-xs font-bold tabular-nums text-[#d6d3ce]">
              {isActive ? `${formatPreviewTime(currentTime)} / ${formatPreviewTime(duration)}` : "0:35"}
            </span>
          </div>

          <p className="mt-2.5 font-[var(--font-serif-ja)] text-xs font-medium text-[#fb923c]">
            {track.lyricHook}
          </p>
          <p className="mt-0.5 font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6d3ce]">
            {track.subtitle}
          </p>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden bg-[#121318]">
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
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#fb923c] uppercase">
            35 SEC PREVIEW ／ まず1曲再生
          </p>
          <h2 className="mt-0.5 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] md:text-xl">
            『何度目かの始まり』オリジナル3曲
          </h2>
        </div>
        <span className="shrink-0 border border-[#fb923c]/40 bg-[#20232e] px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.08em] text-[#fb923c]">
          ログイン不要・即再生
        </span>
      </div>

      <HorizontalCarousel
        items={slides}
        ariaLabel="オリジナル3曲 35秒試聴"
        slideWidthClass="w-[84%] sm:w-[66%]"
        desktopGridClass="md:grid md:grid-cols-3 md:gap-4 md:overflow-visible"
      />

      {errorMsg && (
        <p className="mt-2.5 font-[var(--font-serif-ja)] text-xs text-red-400" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
