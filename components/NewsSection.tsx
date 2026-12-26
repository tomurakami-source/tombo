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
      className="border-b border-black/10 bg-white px-4 py-14 text-[#181A22] md:px-6 md:py-20"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.28em] text-[#FF5500] uppercase">
              LATEST INFORMATION
            </p>
            <h2 className="mt-1 font-[var(--font-sans-mod)] text-3xl font-black tracking-[0.06em] text-[#181A22] md:text-4xl">
              NEWS
            </h2>
          </div>
        </div>

        <div className="divide-y divide-black/10 border-t border-b border-black/15">
          {NEWS_ITEMS.map((item) =>
            item.external ? (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-1.5 py-5 transition-colors hover:bg-black/[0.02] md:flex-row md:items-center md:gap-8 md:px-3"
              >
                <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-xs">
                  <span className="font-semibold text-[#64748b]">{item.date}</span>
                  <span className="rounded-full border border-[#FF5500] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FF5500]">
                    {item.tag}
                  </span>
                </div>
                <p className="font-[var(--font-serif-ja)] text-sm font-medium text-[#181A22] transition-colors group-hover:text-[#FF5500] md:text-base">
                  {item.title}
                </p>
              </a>
            ) : (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col gap-1.5 py-5 transition-colors hover:bg-black/[0.02] md:flex-row md:items-center md:gap-8 md:px-3"
              >
                <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-xs">
                  <span className="font-semibold text-[#64748b]">{item.date}</span>
                  <span className="rounded-full border border-[#FF5500] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FF5500]">
                    {item.tag}
                  </span>
                </div>
                <p className="font-[var(--font-serif-ja)] text-sm font-medium text-[#181A22] transition-colors group-hover:text-[#FF5500] md:text-base">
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
