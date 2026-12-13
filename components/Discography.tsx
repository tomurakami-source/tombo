import EpPreviewPlayer from "./EpPreviewPlayer";

const SPOTIFY_EMBED_URL =
  "https://open.spotify.com/embed/artist/5s4BP2W6yy8n4ZlzB5Cqkt?utm_source=generator&theme=0";

const OFFICIAL_MVS = [
  {
    id: "kQqYu2FCxfo",
    title: "The Tonbo Bunch 公式MV",
    embedUrl: "https://www.youtube-nocookie.com/embed/kQqYu2FCxfo",
    watchUrl: "https://youtu.be/kQqYu2FCxfo",
    credit: "",
  },
  {
    id: "_-OrzMD-qE8",
    title: "あの娘が笑えばいいのにな",
    embedUrl: "https://www.youtube-nocookie.com/embed/_-OrzMD-qE8",
    watchUrl: "https://www.youtube.com/watch?v=_-OrzMD-qE8",
    credit:
      "サンドアート集団SILTのPORCO氏によるサンドアート演出（制作：P.and.A / 半田幸一・中島麻友美）",
  },
];

const LINKS = {
  spotify: "https://open.spotify.com/artist/5s4BP2W6yy8n4ZlzB5Cqkt",
  appleMusic: "https://music.apple.com/jp/artist/1632351865",
  youtube: "https://youtu.be/kQqYu2FCxfo",
};

export default function Discography() {
  return (
    <section
      id="discography"
      className="relative scroll-mt-4 border-t border-white/10 bg-[#181a22] px-4 pt-6 pb-10 md:px-6 md:py-14"
    >
      <div className="mx-auto max-w-5xl">
        {/* Unified 2026 EP Instant 35-second Swipe Audio Preview */}
        <EpPreviewPlayer />

        {/* Lower streaming & MV block separated cleanly with breathing room */}
        <div className="mt-7 border-t border-white/10 pt-5 md:mt-8 md:pt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mr-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.2em] text-[#94a3b8] uppercase md:text-xs">
              STREAMING &amp; MV
            </span>
            <a
              href={LINKS.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#1db954]/45 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#1db954] transition-colors hover:border-[#1db954] hover:bg-[#1db954]/10 md:px-4 md:py-2"
            >
              <span>Spotify ↗</span>
            </a>
            <a
              href={LINKS.appleMusic}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#fc3c44]/45 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#fc3c44] transition-colors hover:border-[#fc3c44] hover:bg-[#fc3c44]/10 md:px-4 md:py-2"
            >
              <span>Apple Music ↗</span>
            </a>
            <a
              href={LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/15 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#fb923c] md:px-4 md:py-2"
            >
              <span>YouTube 公式MV ↗</span>
            </a>
          </div>

          {/* Collapsible 2-MV & Spotify player (0 extra height when closed) */}
          <details className="mt-3.5 border border-white/12 bg-[#121318]/90">
            <summary className="cursor-pointer px-4 py-3 font-[var(--font-serif-ja)] text-xs font-bold text-[#d6d3ce] hover:text-[#fb923c] md:text-sm">
              公式MV（2本）・Spotify 配信フル尺プレイヤーをここで開く
            </summary>
            <div className="space-y-4 border-t border-white/10 p-3.5 sm:p-4 md:p-5">
              <div className="grid gap-4 md:grid-cols-2 md:gap-5">
                {OFFICIAL_MVS.map((mv) => (
                  <div
                    key={mv.id}
                    className="min-w-0 border border-white/12 bg-[#181a22] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate font-[var(--font-serif-ja)] text-xs font-bold text-[#faf7f2] md:text-sm">
                        {mv.title}
                      </p>
                      <a
                        href={mv.watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 font-[var(--font-sans-mod)] text-[11px] font-bold text-[#fb923c] underline underline-offset-2 hover:text-[#faf7f2]"
                      >
                        YouTube ↗
                      </a>
                    </div>
                    <div className="aspect-video w-full overflow-hidden bg-[#121318]">
                      <iframe
                        src={mv.embedUrl}
                        title={`${mv.title} - The Tonbo Bunch Official Music Video`}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                    {mv.credit && (
                      <p className="mt-2 break-words font-[var(--font-serif-ja)] text-[11px] leading-relaxed text-[#d6d3ce] md:text-xs">
                        {mv.credit}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <iframe
                src={SPOTIFY_EMBED_URL}
                width="100%"
                height="352"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="block border-0"
                title="The Tonbo Bunch on Spotify"
              />
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
