const GUIDE_ITEMS = [
  {
    q: "初めて・久しぶりでも大丈夫？（服装・一人参加・途中入場）",
    a: "仕事帰りのスーツや普段着のまま、お一人参加・途中入場・お目当てだけ観て帰宅もごく普通です。後方で壁にもたれながらドリンク片手に聴くスタイルも大歓迎です。",
  },
  {
    q: "当日の入場〜会場アクセス（新大久保 CLUB Voice 等）",
    a: "①スマホで事前予約 → ②受付で予約名（またはQR）を伝え、会場所定のドリンク代を支払い → ③バーでお好きな1杯（ソフトドリンク可）と交換して入場。メイン拠点「新大久保 CLUB Voice」は東京都新宿区百人町1-10-7 一番街ビル B1F（JR新大久保駅 徒歩1〜2分／ドリンク代600円）です。",
  },
  {
    q: "チケット代・ドリンク代・手数料の総額はいくら？",
    a: "各公演カードに「チケット代＋別途ドリンク代」を明記しています。取り置き予約の公演は予約無料・当日受付にて現金精算です。事前オンライン決済（TIGET等）対応の自主企画では決済手数料を主催者負担としています（他者主催の対バン時は各販売ページの表記をご確認ください）。",
  },
  {
    q: "予約の変更・キャンセルはどうすればいい？",
    a: "取り置き予約の変更・キャンセルは、公演前日までに公式X（@the_tonbo_bunch）のDMへ「お名前・公演日」をご連絡ください。事前決済チケットは原則お客様都合の返金不可（公演中止・延期時は全額払い戻し）となります。",
  },
  {
    q: "ペア割（2名セット）は友達と別々に入場できますか？",
    a: "ペア割対象公演は1予約（1QR）で2名様分となるため、当日は2名様お揃いの上での同時入場をお願いしております。到着時間が大きく異なる場合は通常チケットをそれぞれご予約ください。",
  },
];

export default function FAQ() {
  return (
    <section
      id="faq"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#121318] px-4 py-10 md:px-6 md:py-16"
    >
      {/* Anchor alias for legacy #guide and #first-time links */}
      <span id="guide" className="sr-only" aria-hidden="true" />
      <span id="first-time" className="sr-only" aria-hidden="true" />

      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.3em] text-[#fb923c] uppercase">
            FIRST VISIT GUIDE &amp; FAQ
          </p>
          <h2 className="mt-1 font-[var(--font-serif-ja)] text-lg font-bold text-[#faf7f2] md:text-2xl">
            初めての方へ・よくある質問
          </h2>
          <p className="mt-1 font-[var(--font-serif-ja)] text-xs text-[#d6d3ce]">
            気になる項目だけタップして確認できます（仕事帰り・お一人・普段着OK）。
          </p>
        </div>

        {/* Native <details> accordions: ultra-compact vertically + SSR-indexed for preflight & accessibility */}
        <div className="space-y-2">
          {GUIDE_ITEMS.map((item) => (
            <details
              key={item.q}
              className="group border border-[#fb923c]/30 bg-[#20232e] transition-colors open:border-[#f97316]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-[var(--font-serif-ja)] text-sm font-bold text-[#faf7f2] [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="shrink-0 font-[var(--font-sans-mod)] text-base font-bold text-[#fb923c] transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="border-t border-[#fb923c]/25 bg-[#181a22] px-4 py-3.5">
                <p className="font-[var(--font-serif-ja)] text-xs leading-loose text-[#d6d3ce] md:text-sm">
                  {item.a}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
