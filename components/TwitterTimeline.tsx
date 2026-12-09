const SNS_LINKS = [
  { label: "X", handle: "@the_tonbo_bunch", href: "https://twitter.com/the_tonbo_bunch" },
  { label: "TikTok", handle: "@thetonbobunch", href: "https://www.tiktok.com/@thetonbobunch" },
  { label: "Instagram", handle: "@the_tonbo_bunch", href: "https://www.instagram.com/the_tonbo_bunch/" },
  { label: "YouTube", handle: "Official MV", href: "https://youtu.be/kQqYu2FCxfo" },
];

export default function TwitterTimeline() {
  return (
    <section
      id="sns"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#0e1424] px-4 py-8"
    >
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-center font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.3em] text-[#fb923c] uppercase">
          OFFICIAL SNS
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SNS_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center border border-[#fb923c]/35 bg-[#1c263d] px-3 py-3 text-center transition-colors hover:border-[#f97316] hover:bg-[#222e47]"
            >
              <span className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#faf7f2]">
                {item.label} ↗
              </span>
              <span className="mt-0.5 text-[10px] text-[#d6cdc0]">{item.handle}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
