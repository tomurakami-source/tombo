/**
 * 公開URLを環境変数から安全に解決するヘルパー
 * - 独自ドメイン取得時: NEXT_PUBLIC_SITE_URL を設定するだけで全箇所へ自動反映
 * - 無料サブドメイン運用時: Vercel / Cloudflare Pages の環境変数から自動解決
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const clean = vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return `https://${clean}`;
  }

  const cfPagesUrl = process.env.CF_PAGES_URL?.trim();
  if (cfPagesUrl) return cfPagesUrl.replace(/\/+$/, "");

  return "http://localhost:3000";
}
