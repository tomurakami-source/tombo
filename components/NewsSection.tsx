import Link from "next/link";

const NEWS_ITEMS = [
  {
    date: "2026.12.26",
    tag: "COLUMN",
    title: "Vo/Gt カミジョウによる新連載「カミジョウ一刀両断」公開",
    href: "/column",
  },
  {
    date: "2026.12.20",
    tag: "LIVE",
    title: "2027.01.30(土) 高円寺グリーンアップル「まぜるな危険」TIGET受付中",
    href: "/ticket",
    external: true,
  },
  {
    date: "2026.12.15",
    tag: "REPORT",
    title: "ライブレポートアーカイブ公開開始",
    href: "/live-report",
  },
];

export default function NewsSection() {
  return (
    <section
      id="news"
      className="border-b border-white/10 bg-[#121318] px-4 py-12 md:px-6 md:py-16"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-baseline justify-between">
          <div>
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#f97316] uppercase">
              INFORMATION
            </p>
            <h2 className="mt-1 font-[var(--font-sans-mod)] text-2xl font-black tracking-[0.08em] text-[#faf7f2] md:text-3xl">
              NEWS
            </h2>
          </div>
        </div>

        <div className="divide-y divide-white/10 border-t border-b border-white/10">
          {NEWS_ITEMS.map((item) =>
            item.external ? (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-1.5 py-4 transition-colors hover:bg-white/[0.02] md:flex-row md:items-center md:gap-6 md:px-2"
              >
                <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-xs">
                  <span className="text-[#94a3b8]">{item.date}</span>
                  <span className="border border-[#f97316]/50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#f97316]">
                    {item.tag}
                  </span>
                </div>
                <p className="font-[var(--font-serif-ja)] text-sm text-[#faf7f2] transition-colors group-hover:text-[#f97316]">
                  {item.title}
                </p>
              </a>
            ) : (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col gap-1.5 py-4 transition-colors hover:bg-white/[0.02] md:flex-row md:items-center md:gap-6 md:px-2"
              >
                <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-xs">
                  <span className="text-[#94a3b8]">{item.date}</span>
                  <span className="border border-[#f97316]/50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#f97316]">
                    {item.tag}
                  </span>
                </div>
                <p className="font-[var(--font-serif-ja)] text-sm text-[#faf7f2] transition-colors group-hover:text-[#f97316]">
                  {item.title}
                </p>
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}
