import EpPreviewPlayer from "./EpPreviewPlayer";

const SPOTIFY_EMBED_URL =
  "https://open.spotify.com/embed/artist/5s4BP2W6yy8n4ZlzB5Cqkt?utm_source=generator&theme=0";
const YOUTUBE_EMBED_URL =
  "https://www.youtube-nocookie.com/embed/kQqYu2FCxfo";

const LINKS = {
  spotify: "https://open.spotify.com/artist/5s4BP2W6yy8n4ZlzB5Cqkt",
  appleMusic: "https://music.apple.com/jp/artist/1632351865",
  youtube: "https://youtu.be/kQqYu2FCxfo",
};

export default function Discography() {
  return (
    <section
      id="discography"
      className="relative scroll-mt-4 border-t border-white/10 bg-[#181a22] px-4 pt-5 pb-8 md:py-10"
    >
      <div className="mx-auto max-w-4xl">
        {/* Unified 2026 EP Instant 35-second Swipe Audio Preview */}
        <EpPreviewPlayer />

        {/* Lightweight streaming & MV links */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={LINKS.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#1db954]/45 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#1db954] transition-colors hover:border-[#1db954] hover:bg-[#1db954]/10"
          >
            <span>Spotify ↗</span>
          </a>
          <a
            href={LINKS.appleMusic}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#fc3c44]/45 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#fc3c44] transition-colors hover:border-[#fc3c44] hover:bg-[#fc3c44]/10"
          >
            <span>Apple Music ↗</span>
          </a>
          <a
            href={LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-white/15 bg-[#20232e] px-3 py-1.5 font-[var(--font-sans-mod)] text-xs font-bold text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#fb923c]"
          >
            <span>YouTube 公式MV ↗</span>
          </a>
        </div>

        {/* Collapsible MV & Spotify player to keep vertical scroll compact */}
        <details className="mt-3 border border-white/12 bg-[#121318]/90">
          <summary className="cursor-pointer px-4 py-2.5 font-[var(--font-serif-ja)] text-xs font-bold text-[#d6d3ce] hover:text-[#fb923c]">
            公式MV・Spotify 配信フル尺プレイヤーをここで開く
          </summary>
          <div className="space-y-4 border-t border-white/10 p-4">
            <div className="aspect-video w-full overflow-hidden border border-white/12 bg-[#121318]">
              <iframe
                src={YOUTUBE_EMBED_URL}
                title="The Tonbo Bunch Official Music Video"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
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
    </section>
  );
}
