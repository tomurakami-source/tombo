"use client";

/**
 * 静的エクスポート（Cloudflare Pages）環境で、ライブ終了翌日に再デプロイ前でも
 * 終了済み公演を自動で非表示・次公演へロールオーバーするためのクライアント側 JST 日付判定。
 */
export function getTodayJstYmdClient(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export function filterActiveLivesClient<T extends { date: string }>(lives: T[]): T[] {
  const today = getTodayJstYmdClient();
  return lives.filter((live) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(live.date)) return true;
    return live.date >= today;
  });
}
