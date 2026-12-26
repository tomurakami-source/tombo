import type { Metadata } from "next";
import Link from "next/link";
import { LIVE_REPORTS } from "@/data/liveReports";

export const metadata: Metadata = {
  title: "ライブレポート | The Tonbo Bunch",
  description:
    "The Tonbo Bunch のライブレポート一覧。新大久保 CLUB Voice や高円寺など各公演の空気感・セットリスト・当日の記録をお届けします。",
};

export default function LiveReportIndexPage() {
  return (
    <main className="min-h-screen bg-[#121318] text-[#faf7f2]">
      <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-[var(--font-sans-mod)] text-xs font-bold tracking-wider text-[#d6d3ce] underline underline-offset-4 hover:text-[#f97316]"
          >
            ← The Tonbo Bunch トップへ
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/column"
              className="font-[var(--font-sans-mod)] text-xs font-bold tracking-wider text-[#d6d3ce] hover:text-[#fb923c]"
            >
              コラムへ →
            </Link>
            <span className="border border-[#f97316]/50 px-2.5 py-0.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-widest text-[#fb923c] uppercase">
              LIVE REPORT
            </span>
          </div>
        </div>

        {/* Header */}
        <header className="mb-10 border-b border-white/10 pb-8">
          <p className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.22em] text-[#fb923c] uppercase">
            THE TONBO BUNCH ARCHIVE
          </p>
          <h1 className="mt-1.5 font-[var(--font-serif-ja)] text-2xl font-black tracking-tight text-[#faf7f2] md:text-3xl">
            ライブレポート
          </h1>
          <p className="mt-3 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#d6d3ce]">
            ステージの熱気、セットリスト、終演後の余韻まで。The Tonbo Bunch のライブ記録を随時更新しています。
          </p>
        </header>

        {/* Report List */}
        {LIVE_REPORTS.length === 0 ? (
          <div className="border border-white/15 bg-[#181a22] p-8 text-center">
            <p className="font-[var(--font-serif-ja)] text-sm text-[#d6d3ce]">
              現在ライブレポートを準備中です。公開までしばらくお待ちください。
            </p>
          </div>
        ) : (
          <section className="space-y-6">
            {LIVE_REPORTS.map((report) => (
              <Link
                key={report.slug}
                href={`/live-report/${report.slug}`}
                className="block border border-white/15 bg-[#181a22] p-6 transition-colors hover:border-[#f97316]"
              >
                <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-xs">
                  <span className="bg-[#f97316] px-2 py-0.5 font-black text-[#121318]">
                    {report.date}
                  </span>
                  <span className="border border-white/20 px-2 py-0.5 text-[10px] text-[#d6d3ce]">
                    {report.venue}
                  </span>
                  {report.eventTitle && (
                    <span className="text-[11px] text-[#fb923c]">{report.eventTitle}</span>
                  )}
                </div>
                <h2 className="mt-3 font-[var(--font-serif-ja)] text-xl font-bold leading-snug text-[#faf7f2]">
                  {report.title}
                </h2>
                <p className="mt-2 font-[var(--font-serif-ja)] text-sm leading-relaxed text-[#d6d3ce]">
                  {report.lead}
                </p>
                <p className="mt-4 font-[var(--font-sans-mod)] text-xs font-bold text-[#fb923c]">
                  レポートを読む →
                </p>
              </Link>
            ))}
          </section>
        )}

        {/* Footer CTA */}
        <footer className="mt-14 border-t border-white/10 pt-8 text-center">
          <p className="font-[var(--font-serif-ja)] text-xs text-[#d6d3ce]">
            2027.01.30 (土) 高円寺グリーンアップル「まぜるな危険」
          </p>
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block bg-[#f97316] px-6 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-wider text-[#121318] transition-colors hover:bg-[#fb923c]"
          >
            次回ライブを予約する（TIGET） ↗
          </a>
        </footer>
      </div>
    </main>
  );
}
