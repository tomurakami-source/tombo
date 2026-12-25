export interface ColumnArticle {
  slug: string;
  vol: string;
  title: string;
  date: string;
  category: string;
  lead: string;
  body: string[];
  verdict: string;
}

export const COLUMN_ARTICLES: ColumnArticle[] = [
  {
    slug: "vol-01-initial-impulse",
    vol: "Vol.01",
    title: "サブスク時代のロックに「初期衝動」は残っているか",
    date: "2026.12.25",
    category: "音楽シーン考察",
    lead: "再生数やアルゴリズムがすべてを決める時代に、あえてライブハウスの爆音と汗にこだわる理由をカミジョウがぶった斬る。",
    body: [
      "最近、SNSを開けば「バズるイントロ」「最初の3秒で掴む曲作り」といった言葉が並んでいる。もちろん、届かなければ始まらない。俺たち自身もショート動画で試行錯誤しているから、その重要性は痛いほどわかる。",
      "ただ、スマホの小さなスピーカーから流れてくる「最適化された音」ばかりを聴いていると、ふと物足りなくなる瞬間がある。綺麗に整えられたピッチ、完璧なグリッド、失敗のない展開。そこに「人間が鳴らしている温度」はあるのか？",
      "俺たちが1990年代〜2000年代初頭のロックに痺れたのは、上手さよりも「今ここで鳴らさなきゃ死ぬ」みたいな切迫感だったはずだ。アンプの真空管が温まる匂い、スティックが折れる音、ボーカルが声を枯らして叫ぶ瞬間。",
      "時代がどれだけ変わっても、ライブハウスの暗闇で鳴る3ピースの生音だけは、アルゴリズムに媚びる必要がない。40代になっても、いや40代になったからこそ、誤魔化しの効かない爆音で勝負したいと思っている。"
    ],
    verdict: "綺麗な音はスマホに任せろ。心を揺らすのは、いつだって不器用な生音だ。",
  },
];

export function getColumnBySlug(slug: string): ColumnArticle | undefined {
  return COLUMN_ARTICLES.find((a) => a.slug === slug);
}
