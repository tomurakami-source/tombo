import Link from "next/link";
import { COLUMN_ARTICLES } from "@/data/columns";
import { LIVE_REPORTS } from "@/data/liveReports";

export default function EditorialNav() {
  const latestColumn = COLUMN_ARTICLES[0];
  const latestReport = LIVE_REPORTS[0];

  return (
    <section
      id="editorial"
      aria-label="コラム・ライブレポート"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#f8fafc] px-4 py-8 md:px-6 md:py-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#fb923c] uppercase md:text-[11px]">
            COLUMN &amp; LIVE REPORT
          </p>
          <h2 className="mt-1 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] md:text-xl">
            読みもの・ライブ記録
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {/* Column card */}
          <Link
            href="/column"
            className="group flex flex-col justify-between border border-[#fb923c]/35 bg-[#f8fafc] p-4 transition-colors hover:border-[#f97316] hover:bg-[#f8fafc] md:p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-[10px]">
                <span className="bg-[#f97316] px-2 py-0.5 font-black tracking-wider text-[#121318]">
                  COLUMN
                </span>
                {latestColumn && (
                  <span className="font-bold text-[#fb923c]">
                    {latestColumn.vol} ／ {latestColumn.date}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] group-hover:text-[#fb923c] md:text-lg">
                カミジョウ一刀両断
              </h3>
              <p className="mt-1.5 line-clamp-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
                {latestColumn
                  ? `最新回：${latestColumn.title}`
                  : "音楽シーンやライブハウスの現実を Vo/Gt カミジョウが忖度なしでぶった斬る連載コラム。"}
              </p>
            </div>
            <p className="mt-3 font-[var(--font-sans-mod)] text-xs font-bold text-[#fb923c]">
              コラム一覧を読む →
            </p>
          </Link>

          {/* Live Report card */}
          <Link
            href="/live-report"
            className="group flex flex-col justify-between border border-[#fb923c]/35 bg-[#f8fafc] p-4 transition-colors hover:border-[#f97316] hover:bg-[#f8fafc] md:p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-[10px]">
                <span className="border border-[#fb923c]/60 bg-[#f8fafc] px-2 py-0.5 font-black tracking-wider text-[#fb923c]">
                  LIVE REPORT
                </span>
                {latestReport && (
                  <span className="font-bold text-[#d6d3ce]">
                    {latestReport.date} ／ {latestReport.venue}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] group-hover:text-[#fb923c] md:text-lg">
                ライブレポート
              </h3>
              <p className="mt-1.5 line-clamp-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
                {latestReport
                  ? `最新レポ：${latestReport.title}`
                  : "各公演の空気感・セットリスト・終演後の記録を随時更新しています。"}
              </p>
            </div>
            <p className="mt-3 font-[var(--font-sans-mod)] text-xs font-bold text-[#fb923c]">
              ライブレポート一覧を読む →
            </p>
          </Link>

          {/* AR Special card */}
          <Link
            href="/ar-test"
            className="group flex flex-col justify-between border border-[#fb923c]/35 bg-[#f8fafc] p-4 transition-colors hover:border-[#f97316] hover:bg-[#f8fafc] md:p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-[var(--font-sans-mod)] text-[10px]">
                <span className="border border-[#fb923c]/60 bg-[#f8fafc] px-2 py-0.5 font-black tracking-wider text-[#fb923c]">
                  AR特典
                </span>
                <span className="font-bold text-[#d6d3ce]">WebAR体験</span>
              </div>
              <h3 className="mt-2 font-[var(--font-serif-ja)] text-base font-bold text-[#faf7f2] group-hover:text-[#fb923c] md:text-lg">
                AR特典体験
              </h3>
              <p className="mt-1.5 line-clamp-2 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
                ジャケットや会場配布カードにスマホのカメラをかざすと、立体演出や限定映像が楽しめます。
              </p>
            </div>
            <p className="mt-3 font-[var(--font-sans-mod)] text-xs font-bold text-[#fb923c]">
              AR特典を体験する →
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
