import Link from "next/link";
import LegalModal from "./LegalModal";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/12 bg-[#121318] px-4 py-10 pb-24 md:pb-12">
      <div className="mx-auto max-w-5xl text-center">
        <p className="font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
          The Tonbo Bunch
        </p>
        <p className="mt-2 font-[var(--font-serif-ja)] text-xs text-[#d6cdc0]">
          Neo-Heisei Soul Rock ／ Main Venue: 新大久保 CLUB Voice
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-6">
          <a
            href="https://twitter.com/the_tonbo_bunch"
            target="_blank"
            rel="noopener noreferrer"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
          >
            X (Twitter)
          </a>
          <a
            href="https://www.tiktok.com/@thetonbobunch"
            target="_blank"
            rel="noopener noreferrer"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
          >
            TikTok
          </a>
          <a
            href="https://www.instagram.com/the_tonbo_bunch/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
          >
            Instagram
          </a>
          <a
            href="https://youtu.be/kQqYu2FCxfo"
            target="_blank"
            rel="noopener noreferrer"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
          >
            YouTube
          </a>
          <a
            href="https://open.spotify.com/artist/5s4BP2W6yy8n4ZlzB5Cqkt"
            target="_blank"
            rel="noopener noreferrer"
            className="font-[var(--font-sans-mod)] text-xs tracking-[0.2em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
          >
            Spotify
          </a>
          <Link
            href="/column"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.15em] text-[#f97316] transition-colors hover:text-[#fb923c]"
          >
            カミジョウ一刀両断（コラム） →
          </Link>
          <Link
            href="/live-report"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.15em] text-[#f97316] transition-colors hover:text-[#fb923c]"
          >
            ライブレポート →
          </Link>
        </div>

        <LegalModal />

        <p className="mt-8 text-xs text-[#94a3b8]">
          &copy; {new Date().getFullYear()} The Tonbo Bunch. All rights reserved.
        </p>
        <p className="mt-2 font-[var(--font-serif-ja)] text-xs italic text-[#94a3b8]">
          「技術は音楽を邪魔しない。むしろ、音楽を届けるための最高の懐中電灯になる。」
        </p>
        <p className="mt-4">
          <Link
            href="/ar-test"
            className="font-[var(--font-sans-mod)] text-[10px] tracking-[0.2em] text-[#94a3b8]/45 transition-colors hover:text-[#fb923c]"
          >
            AR Test
          </Link>
        </p>
      </div>
    </footer>
  );
}
