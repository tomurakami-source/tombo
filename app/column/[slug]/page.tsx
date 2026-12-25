import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLUMN_ARTICLES, getColumnBySlug } from "@/data/columns";

export function generateStaticParams() {
  return COLUMN_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getColumnBySlug(slug);
  if (!article) return { title: "カミジョウ一刀両断 | The Tonbo Bunch" };
  return {
    title: `${article.vol} ${article.title} | カミジョウ一刀両断`,
    description: article.lead,
  };
}

export default async function ColumnDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getColumnBySlug(slug);
  if (!article) notFound();

  return (
    <main className="min-h-screen bg-[#121318] text-[#faf7f2]">
      <article className="mx-auto max-w-2xl px-5 py-12 md:py-16">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/column"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-wider text-[#d6d3ce] underline underline-offset-4 hover:text-[#FF5500]"
          >
            ← コラム一覧へ戻る
          </Link>
          <span className="bg-[#FF5500] px-2.5 py-0.5 font-[var(--font-sans-mod)] text-xs font-black text-[#121318]">
            {article.vol}
          </span>
        </div>

        <header className="border-b border-white/15 pb-6">
          <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-xs text-[#d6d3ce]">
            <span>{article.date}</span>
            <span className="border border-white/20 px-2 py-0.5 text-[10px]">
              {article.category}
            </span>
          </div>
          <h1 className="mt-3 font-[var(--font-serif-ja)] text-2xl font-black leading-snug text-[#faf7f2] md:text-3xl">
            {article.title}
          </h1>
          <p className="mt-4 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#d6d3ce]">
            {article.lead}
          </p>
        </header>

        <div className="mt-8 space-y-6 font-[var(--font-serif-ja)] text-base leading-[1.9] text-[#faf7f2]/95">
          {article.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Verdict */}
        <aside className="mt-10 border-l-4 border-[#FF5500] bg-[#181A22] p-5">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.2em] text-[#FF5500] uppercase">
            KAMIIJO&apos;S VERDICT / 一刀両断
          </p>
          <p className="mt-2 font-[var(--font-serif-ja)] text-base font-bold leading-relaxed text-[#faf7f2]">
            「{article.verdict}」
          </p>
        </aside>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
          <Link
            href="/column"
            className="font-[var(--font-sans-mod)] text-xs font-bold text-[#d6d3ce] underline underline-offset-4 hover:text-[#FF5500]"
          >
            ← コラム一覧へ
          </Link>
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#FF5500] px-5 py-2.5 font-[var(--font-sans-mod)] text-xs font-black tracking-wider text-[#121318] transition-colors hover:bg-[#fb923c]"
          >
            1/30 ライブ予約（TIGET）
          </a>
        </footer>
      </article>
    </main>
  );
}
