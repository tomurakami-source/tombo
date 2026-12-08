"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "ライブハウスって怖くないですか？",
    a: "暗くて地下にあるので、そう感じるかもしれません。でもザ・トンボバンチのライブは、40代のメンバーが等身大で鳴らす温かい空間です。普段着や仕事帰りの格好のまま、気負わずふらっとお越しください。",
  },
  {
    q: "一人で行っても大丈夫ですか？",
    a: "もちろんです。お一人で来られる方やライブハウス初体験の方も大歓迎です。開演までドリンク片手に過ごしたり、後方でゆったり聴いたりと、ご自身のペースで楽しめます。",
  },
  {
    q: "ドリンク代とは何ですか？総額はいくらになりますか？",
    a: "多くのライブハウスで採用されている「1ドリンク制」の料金です。入場時に会場受付で各会場所定のドリンク代（新大久保 CLUB Voice は600円）をお支払いいただき、バーでお好きなドリンク（ソフトドリンク・アルコール）1杯と交換できます。各公演ページにはチケット代＋ドリンク代を含めた「お支払総額」を明記しています。",
  },
  {
    q: "チケット代はいつ払いますか？手数料はかかりますか？",
    a: "事前オンライン決済（TIGET等）に対応した自主企画公演では、決済手数料を主催者負担としています（対バン公演など他者主催時は各公演ページの手数料表記をご確認ください）。取り置き予約の公演は、予約は無料で完了し、当日会場の受付にて現金でお支払いください。",
  },
  {
    q: "ペア割（2名セット）は友達と別々に入場できますか？",
    a: "ペア割対象公演の場合、1予約（1QR）につき2名様分となるため、当日は2名様お揃いの上での同時入場をお願いしております。到着時間が大きく異なる場合は、通常チケットをそれぞれご予約ください。",
  },
  {
    q: "会場への行き方や、キャンセル方法を教えてください。",
    a: "メイン会場「新大久保 CLUB Voice」はJR山手線・新大久保駅から徒歩1〜2分（一番街ビル B1F）です。当日取り置き予約の変更・キャンセルは、公演前日までに公式X（@the_tonbo_bunch）のDMへ「お名前・公演日」をご連絡ください。事前決済チケットは原則お客様都合の返金不可（公演中止・延期時は全額払い戻し）となります。",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="relative bg-[#060b18] py-24 px-4">
      <div className="mx-auto mb-16 max-w-2xl">
        <div className="flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
          <span className="font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
            FAQ
          </span>
          <div className="h-[1px] flex-1 bg-[#f97316]/30" />
        </div>
        <h2 className="mt-8 font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
          はじめての方へ
        </h2>
      </div>

      <div className="mx-auto max-w-2xl space-y-3">
        {FAQS.map((faq, i) => (
          <div
            key={i}
            className="border border-[#f97316]/20 transition-all duration-300 hover:border-[#f97316]/40"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
              aria-expanded={openIndex === i}
            >
              <span className="font-[var(--font-serif-ja)] text-sm text-[#f5f0e8] md:text-base">
                {faq.q}
              </span>
              <span
                className="ml-4 shrink-0 text-[#f97316] transition-transform duration-300"
                style={{ transform: openIndex === i ? "rotate(45deg)" : "rotate(0deg)" }}
              >
                +
              </span>
            </button>
            {openIndex === i && (
              <div className="border-t border-[#f97316]/20 px-6 pb-5 pt-4">
                <p className="font-[var(--font-serif-ja)] text-sm leading-loose text-[#a89880]">
                  {faq.a}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
