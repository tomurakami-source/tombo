export interface LiveReportPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface LiveReport {
  slug: string;
  date: string;
  venue: string;
  eventTitle?: string;
  title: string;
  lead: string;
  setlist?: string[];
  body: string[];
  photos?: LiveReportPhoto[];
  author?: string;
  highlight?: string;
}

/**
 * ライブレポート一覧（新しい順に並べて追加してください）
 * 1件追加すると /live-report 一覧および /live-report/<slug> 詳細ページが自動で静的生成（SSG）されます。
 */
export const LIVE_REPORTS: LiveReport[] = [
  {
    slug: "2026-07-12-club-voice",
    date: "2026.07.12",
    venue: "新大久保 CLUB Voice",
    eventTitle: "The Tonbo Bunch LIVE at CLUB Voice",
    title: "梅雨明け前の新大久保、3ピースの生音が鳴り切った夜",
    lead: "ホームグラウンド・新大久保 CLUB Voice でのワンステージ。初見のお客さんも含めフロア全体が揺れた夜の記録。",
    setlist: [
      "あの月を揺らせ",
      "街のあかり",
      "シビれる恋の唄歌いながら行こうぜ",
    ],
    photos: [
      {
        src: "/images/band/gallery-live-bw.webp",
        alt: "新大久保 CLUB Voice での演奏風景",
        caption: "3ピースの最小編成で鳴らすストレートなロック＆ソウル",
      },
    ],
    body: [
      "日曜の夜、新大久保 CLUB Voice の地下フロアに降りると、開演前から湿気と期待感が混ざった独特の熱気があった。仕事帰りやふらっと立ち寄ってくれた初めましてのお客さんも多く、開演直前にはフロアの奥までほどよい距離感で埋まっていく。",
      "1曲目「あの月を揺らせ」のカウントが鳴った瞬間、ドラムとベースの太いグルーヴが一気に空気を変えた。余計な同期も飾りもなし。アンプと生ドラムと声だけで押していく3ピースの潔さが、この小さなハコの鳴りにぴたりとハマる。",
      "中盤の「街のあかり」では、それまで拳を上げていたフロアがすっと静まり、歌詞のひと言ひと言に耳を傾ける時間に。終盤の「シビれる恋の唄歌いながら行こうぜ」で再び一気に温度が上がり、最後は笑顔と拍手に包まれてステージを降りた。",
      "終演後のバーカウンターで交わした「また来ます」のひと言が何よりの燃料だ。次のステージは2027年1月30日（土）、高円寺グリーンアップル『まぜるな危険』。さらに熱量を上げて迎え撃つ。",
    ],
    author: "The Tonbo Bunch",
    highlight: "小さなハコの爆音は、スマホ越しでは絶対に味わえない。次は高円寺で会おう。",
  },
];

export function getLiveReportBySlug(slug: string): LiveReport | undefined {
  return LIVE_REPORTS.find((report) => report.slug === slug);
}
