import Link from "next/link";

const GUIDE_CARDS = [
  {
    num: "01",
    title: "仕事帰りの服装・カバン・ドリンク",
    body: "スーツや普段着のまま、後ろのほうで壁にもたれながら聴くのも普通のこと。仕事カバンはフロア脇に置いたり、気になる場合は最寄り周辺のコインロッカーに預けられます。受付のドリンク交換はお酒だけでなくソフトドリンクも選べます（別途ドリンク代は現金があるとスムーズです）。",
  },
  {
    num: "02",
    title: "途中入場・お目当てだけ観て帰宅もOK",
    body: "①事前に予約 → ②入口受付でお名前（または電子チケット画面）を伝える → ③ドリンクを受け取って好きな位置へ。対バン公演でも、仕事終わりの途中入場やお目当てのステージだけ聴いて終電前に帰るスタイルはごく一般的です。",
  },
  {
    num: "03",
    title: "メイン会場（新大久保 CLUB Voice）の雰囲気",
    body: "大久保通りから一本入った路地の一番街ビル地下にある、ほどよい距離感のライブハウスです。音はしっかりロックですが後方にもゆとりがあり、バーカウンターで一息つきながらマイペースに聴けます（各回の出演順・終演目安は公演案内やお知らせメール・公式SNSでお知らせします）。",
  },
];

export default function FirstTimeGuide() {
  return (
    <section
      id="first-time"
      className="relative scroll-mt-8 border-t border-[#f97316]/15 bg-[#020617] py-24 px-4"
    >
      {/* Section divider */}
      <div className="mx-auto mb-14 max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
          <span className="font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
            First Time / Welcome Back
          </span>
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
        </div>
      </div>

      <div className="mx-auto max-w-4xl">
        {/* Intro heading */}
        <div className="mb-12 border-l-2 border-[#f97316] pl-6">
          <p className="font-[var(--font-sans-mod)] text-[11px] tracking-[0.3em] text-[#f97316] uppercase">
            初めて・久しぶりのライブハウスへ
          </p>
          <h2 className="mt-2 font-[var(--font-serif-ja)] text-xl font-bold leading-relaxed text-[#f5f0e8] md:text-2xl">
            仕事カバンのまま来て、お目当てだけ観て帰っても大丈夫。
          </h2>
          <p className="mt-3 font-[var(--font-serif-ja)] text-sm leading-loose text-[#a89880]">
            ライブハウスは久しぶり、あるいは初めてという方へ。
            昔のように構えず足を運べるよう、当日のリアルな勝手だけシンプルにまとめました。
          </p>
        </div>

        {/* 3 practical cards */}
        <div className="grid gap-5 md:grid-cols-3">
          {GUIDE_CARDS.map((card) => (
            <article
              key={card.num}
              className="border border-[#f97316]/20 bg-[#0a0f1e] p-6 transition-colors duration-300 hover:border-[#f97316]/45"
            >
              <span className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.25em] text-[#f97316]">
                POINT {card.num}
              </span>
              <h3 className="mt-3 font-[var(--font-serif-ja)] text-base font-bold text-[#f5f0e8]">
                {card.title}
              </h3>
              <p className="mt-3 font-[var(--font-serif-ja)] text-xs leading-[1.95] text-[#a89880] md:text-[13px]">
                {card.body}
              </p>
            </article>
          ))}
        </div>

        {/* Subtle bottom actions */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#f97316]/15 pt-8">
          <p className="font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#a89880]">
            会場や料金・ドリンク代などの詳細は公演ページでご案内しています。予定の合う日にふらっとどうぞ。
          </p>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/reserve"
              className="inline-block border border-[#f97316] bg-[#f97316] px-5 py-3 font-[var(--font-sans-mod)] text-xs font-black tracking-[0.15em] text-[#020617] transition-all hover:bg-transparent hover:text-[#f97316]"
            >
              次回ライブの案内を見る →
            </Link>
            <a
              href="#faq"
              className="inline-block border border-[#f97316]/35 px-5 py-3 font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f5f0e8]"
            >
              よくある質問へ ↓
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
