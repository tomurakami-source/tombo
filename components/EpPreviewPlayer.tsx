"use client";

import { formatPreviewTime, useAudioPreview } from "./AudioPreviewContext";
import HorizontalCarousel from "./HorizontalCarousel";

/**
 * 将来バナー画像（推奨: 1200x600px / 2:1 WebP）を public/images/tracks/ に配置した際、
 * 該当曲のパス（例: "/images/tracks/track-01.webp"）を設定してください。
 * null の間はリンク切れを防ぐため <img> を描画せず、CSS バナーを表示します。
 */
const TRACK_BANNERS: Record<string, string | null> = {
  "yakousei-no-jounetsu": "/images/tracks/yakousei-no-jounetsu.jpg",
  "ano-tsuki-wo-yurase": "/images/tracks/ano-tsuki-wo-yurase.jpg",
  "shibireru-koi-no-uta": "/images/tracks/shibireru-koi-no-uta.jpg",
};

export default function EpPreviewPlayer() {
  const { tracks, activeId, isPlaying, currentTime, duration, volume, setVolume, errorMsg, toggleTrack } =
    useAudioPreview();

  const slides = tracks.map((track) => {
    const isActive = activeId === track.id;
    const isThisPlaying = isActive && isPlaying;
    const progress = isActive && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    const bannerSrc = TRACK_BANNERS[track.id];

    return (
      <article
        key={track.id}
        className={`flex h-full flex-col justify-between overflow-hidden border transition-colors ${
          isActive
            ? "border-[#FF5500] bg-[#f8fafc]"
            : "border-white/12 bg-[#f8fafc] hover:border-[#FF5500]/60"
        }`}
      >
        {/* Pattern A: Horizontal 2:1 Visual Banner */}
        <div className="relative aspect-[2/1] w-full overflow-hidden bg-[#f8fafc]">
          {/* CSS Dark Charcoal (#1E1E1E) x Orange (#FF5500) gradient fallback */}
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(255,85,0,0.28)_0%,rgba(255,85,0,0.08)_42%,transparent_70%),linear-gradient(135deg,#1E1E1E_0%,#15161b_65%,#2a1912_100%)]"
            aria-hidden="true"
          />
          <div
            className="absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-[#FF5500] via-[#FF5500]/60 to-transparent"
            aria-hidden="true"
          />

          {/* Track banner artwork image */}
          {bannerSrc && (
            <img
              src={bannerSrc}
              alt={`${track.title} バナー`}
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center brightness-110"
            />
          )}

          {/* Light bottom-only scrim for crisp title contrast without darkening artwork */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
            aria-hidden="true"
          />

          {/* Banner Foreground: non-overlapping layout */}
          <div className="relative z-10 flex h-full flex-col justify-between p-3.5 md:p-4">
            {/* Top row: Track label + Time */}
            <div className="flex items-center justify-between gap-2">
              {isThisPlaying ? (
                <span className="inline-block border border-[#FF5500]/50 bg-[#f8fafc]/80 px-2 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.18em] text-[#FF5500] uppercase">
                  PLAYING
                </span>
              ) : (
                <span />
              )}
              <span className="font-[var(--font-sans-mod)] text-xs font-bold tabular-nums text-[#faf7f2]/90">
                {isActive ? `${formatPreviewTime(currentTime)} / ${formatPreviewTime(duration)}` : "0:35"}
              </span>
            </div>

            {/* Bottom row: Play/Pause button */}
            <div className="flex items-end justify-end gap-2.5">

              <button
                type="button"
                onClick={() => toggleTrack(track, "swipe_cards")}
                aria-label={`${track.title}を${isThisPlaying ? "一時停止" : "35秒試聴再生"}`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 ${
                  isThisPlaying
                    ? "border-[#FF5500] bg-[#FF5500] text-[#121318] shadow-[0_0_16px_rgba(255,85,0,0.45)]"
                    : "border-[#faf7f2]/80 bg-[#faf7f2] text-[#121318] hover:border-[#FF5500] hover:bg-[#FF5500]"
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
            </div>
          </div>
        </div>

        {/* Lower title & progress bar */}
        <div className="flex flex-1 flex-col justify-between p-3.5 pt-2.5 md:p-4 md:pt-3">
          <h3 className="line-clamp-1 font-[var(--font-serif-ja)] text-sm font-bold text-[#181A22]">
            {track.title}
          </h3>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[#f8fafc]">
            <div
              className="h-full bg-[#FF5500] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </article>
    );
  });

  return (
    <div>
      <div className="mb-3.5 flex items-end justify-between gap-2 md:mb-5">
        <div>
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#fb923c] uppercase md:text-xs">
            35 SEC PREVIEW ／ まず1曲再生
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 border border-[#E6E6EA] bg-white px-2.5 py-1 rounded-md">
            <button
              type="button"
              onClick={() => setVolume(volume > 0 ? 0 : 0.55)}
              aria-label={volume === 0 ? "ミュート解除" : "ミュート"}
              className="text-xs text-[#5A5E6B] hover:text-[#181A22]"
            >
              {volume === 0 ? "🔇" : "🔊"}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="試聴音量"
              className="h-1.5 w-20 cursor-pointer accent-[#FF5500] md:w-24"
            />
            <span className="w-8 text-right font-[var(--font-sans-mod)] text-[10px] font-semibold tabular-nums text-[#5A5E6B]">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <span className="shrink-0 border border-[#fb923c]/40 bg-[#f8fafc] px-2.5 py-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.06em] text-[#fb923c] md:text-xs">
            ログイン不要
          </span>
        </div>
      </div>

      <HorizontalCarousel
        items={slides}
        ariaLabel="オリジナル3曲 35秒試聴"
        slideWidthClass="w-[84%] sm:w-[66%]"
        desktopGridClass="md:grid md:grid-cols-3 md:gap-5 md:overflow-visible"
      />

      {errorMsg && (
        <p className="mt-3 font-[var(--font-serif-ja)] text-xs text-red-400" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
