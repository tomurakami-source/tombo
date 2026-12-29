import type { Metadata } from "next";
import Link from "next/link";
import PortalHeader from "@/components/PortalHeader";
import { COLUMN_ARTICLES } from "@/data/columns";

export const metadata: Metadata = {
  title: "カミジョウ一刀両断 | The Tonbo Bunch",
  description:
    "The Tonbo Bunch Vo/Gt カミジョウが現代の音楽シーンを独自の視点でぶった斬るロックコラム。",
  openGraph: {
    title: "カミジョウ一刀両断 | The Tonbo Bunch",
    description:
      "The Tonbo Bunch Vo/Gt カミジョウが現代の音楽シーンを独自の視点でぶった斬るロックコラム。",
    images: ["/images/hero-main.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "カミジョウ一刀両断 | The Tonbo Bunch",
    description:
      "The Tonbo Bunch Vo/Gt カミジョウが現代の音楽シーンを独自の視点でぶった斬るロックコラム。",
    images: ["/images/hero-main.jpg"],
  },
};

export default function ColumnIndexPage() {
  return (
    <main className="min-h-screen bg-white text-[#181A22]">
      <PortalHeader />
      <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-wider text-[#475569] underline underline-offset-4 hover:text-[#FF5500]"
          >
            ← The Tonbo Bunch トップへ
          </Link>
          <span className="border border-[#FF5500]/50 px-2.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-widest text-[#FF5500] uppercase">
            COLUMN
          </span>
        </div>

        {/* Header */}
        <header className="mb-10 border-b border-black/15 pb-8">
          <div className="flex items-center gap-4">
            <img
              src="/images/band/member-kamijo.webp"
              alt="カミジョウ"
              className="h-16 w-16 rounded-full border-2 border-[#FF5500] object-cover"
            />
            <div>
              <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#FF5500]">
                The Tonbo Bunch PRESENTS
              </p>
              <h1 className="mt-1 font-[var(--font-serif-ja)] text-2xl font-black tracking-tight text-[#181A22] md:text-3xl">
                カミジョウ一刀両断
              </h1>
            </div>
          </div>
          <p className="mt-4 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#475569]">
            音楽シーンの流行、ライブハウスの現実、40代バンドマンの本音まで。忖度なしでぶった斬るコラム連載。
          </p>
        </header>

        {/* Article List */}
        <section className="space-y-6">
          {COLUMN_ARTICLES.map((article) => (
            <Link
              key={article.slug}
              href={`/column/${article.slug}`}
              className="block border border-black/15 bg-white p-6 transition-colors hover:border-[#FF5500]"
            >
              <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-xs">
                <span className="bg-[#FF5500] px-2 py-0.5 font-black text-[#121318]">
                  {article.vol}
                </span>
                <span className="text-[#475569]">{article.date}</span>
                <span className="border border-black/15 px-2 py-0.5 text-[10px] text-[#475569]">
                  {article.category}
                </span>
              </div>
              <h2 className="mt-3 font-[var(--font-serif-ja)] text-xl font-bold leading-snug text-[#181A22]">
                {article.title}
              </h2>
              <p className="mt-2 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#475569]">
                {article.lead}
              </p>
              <p className="mt-4 font-[var(--font-sans-mod)] text-xs font-bold text-[#FF5500]">
                続きを読む →
              </p>
            </Link>
          ))}
        </section>

        {/* Footer CTA */}
        <footer className="mt-14 border-t border-black/15 pt-8 text-center">
          <p className="font-[var(--font-serif-ja)] text-xs text-[#475569]">
            2027.01.30 (土) 高円寺グリーンアップル「まぜるな危険」
          </p>
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block bg-[#FF5500] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-wider text-[#121318] transition-colors hover:bg-[#fb923c]"
          >
            次回ライブを予約する（TIGET）
          </a>
        </footer>
      </div>
    </main>
  );
}
