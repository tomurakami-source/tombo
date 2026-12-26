import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LIVE_REPORTS, getLiveReportBySlug } from "@/data/liveReports";

export function generateStaticParams() {
  return LIVE_REPORTS.map((report) => ({
    slug: report.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const report = getLiveReportBySlug(slug);
  if (!report) return { title: "ライブレポート | The Tonbo Bunch" };
  return {
    title: `${report.date} ${report.title} | ライブレポート | The Tonbo Bunch`,
    description: report.lead,
  };
}

export default async function LiveReportDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = getLiveReportBySlug(slug);
  if (!report) notFound();

  return (
    <main className="min-h-screen bg-[#121318] text-[#faf7f2]">
      <article className="mx-auto max-w-2xl px-5 py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/live-report"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-wider text-[#d6d3ce] underline underline-offset-4 hover:text-[#f97316]"
          >
            ← ライブレポート一覧へ戻る
          </Link>
          <span className="bg-[#f97316] px-2.5 py-0.5 font-[var(--font-sans-mod)] text-xs font-black text-[#121318]">
            {report.date}
          </span>
        </div>

        <header className="border-b border-white/15 pb-6">
          <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-xs text-[#d6d3ce]">
            <span className="border border-white/20 px-2 py-0.5 text-[10px]">
              {report.venue}
            </span>
            {report.eventTitle && (
              <span className="text-[#fb923c]">{report.eventTitle}</span>
            )}
          </div>
          <h1 className="mt-3 font-[var(--font-serif-ja)] text-2xl font-black leading-snug text-[#faf7f2] md:text-3xl">
            {report.title}
          </h1>
          <p className="mt-4 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#d6d3ce]">
            {report.lead}
          </p>
        </header>

        {/* Photos */}
        {report.photos && report.photos.length > 0 && (
          <div className="mt-8 space-y-4">
            {report.photos.map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden border border-white/15 bg-[#181a22]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full object-cover"
                />
                {photo.caption && (
                  <figcaption className="px-4 py-2.5 font-[var(--font-serif-ja)] text-xs text-[#d6d3ce]">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="mt-8 space-y-6 font-[var(--font-serif-ja)] text-base leading-[1.9] text-[#faf7f2]/95">
          {report.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Setlist */}
        {report.setlist && report.setlist.length > 0 && (
          <section className="mt-10 border border-[#fb923c]/30 bg-[#181a22] p-5">
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.22em] text-[#fb923c] uppercase">
              SETLIST
            </p>
            <ol className="mt-3 space-y-1.5 font-[var(--font-serif-ja)] text-sm text-[#faf7f2]">
              {report.setlist.map((song, idx) => (
                <li key={song} className="flex items-baseline gap-2.5">
                  <span className="font-[var(--font-sans-mod)] text-xs font-bold tabular-nums text-[#fb923c]">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{song}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Highlight / Closing Note */}
        {report.highlight && (
          <aside className="mt-8 border-l-4 border-[#f97316] bg-[#181a22] p-5">
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.2em] text-[#fb923c] uppercase">
              AFTER NOTE{report.author ? ` / ${report.author}` : ""}
            </p>
            <p className="mt-2 font-[var(--font-serif-ja)] text-base font-bold leading-relaxed text-[#faf7f2]">
              「{report.highlight}」
            </p>
          </aside>
        )}

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/live-report"
              className="font-[var(--font-sans-mod)] text-xs font-bold text-[#d6d3ce] underline underline-offset-4 hover:text-[#f97316]"
            >
              ← ライブレポート一覧へ
            </Link>
            <Link
              href="/column"
              className="font-[var(--font-sans-mod)] text-xs font-bold text-[#d6d3ce] underline underline-offset-4 hover:text-[#fb923c]"
            >
              コラムを読む →
            </Link>
          </div>
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#f97316] px-5 py-2.5 font-[var(--font-sans-mod)] text-xs font-black tracking-wider text-[#121318] transition-colors hover:bg-[#fb923c]"
          >
            次回ライブ予約（TIGET） ↗
          </a>
        </footer>
      </article>
    </main>
  );
}
