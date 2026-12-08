#!/usr/bin/env node
/**
 * The Tonbo Bunch LP 公開前セルフチェック・スクリプト
 *
 * 使い方：
 *   npm run preflight         # 構造・必須ファイル・誤住所・OGPチェック（ローカル検証用）
 *   npm run preflight:prod    # 本番公開ゲート（localhost:3000 / 旧ドメイン / TODO残存も厳格チェック）
 */

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const IS_PROD = process.argv.includes("--prod");

const errors = [];
const warnings = [];

function check(cond, msg, isWarn = false) {
  if (!cond) {
    if (isWarn) warnings.push(msg);
    else errors.push(msg);
  }
}

console.log(`=== The Tonbo Bunch LP Preflight Check (${IS_PROD ? "PROD GATE" : "LOCAL"}) ===`);

if (!fs.existsSync(OUT_DIR)) {
  console.error("ERROR: out/ ディレクトリがありません。先に `npm run build` を実行してください。");
  process.exit(1);
}

// 1. 必須出力ファイルの存在チェック
const requiredFiles = [
  "index.html",
  "reserve.html",
  "404.html",
  "_headers",
  "_redirects",
  "sitemap.xml",
  "robots.txt",
];
for (const file of requiredFiles) {
  const full = path.join(OUT_DIR, file);
  const exists = fs.existsSync(full) && fs.statSync(full).size > 0;
  check(exists, `必須ファイルが欠損または0バイトです: out/${file}`);
}

// 2. OGP画像チェック（プレフィックス一致＋非0バイト）
const outEntries = fs.readdirSync(OUT_DIR);
const ogpFiles = outEntries.filter((f) => f.startsWith("opengraph-image"));
const hasValidOgp = ogpFiles.some((f) => fs.statSync(path.join(OUT_DIR, f)).size > 0);
check(hasValidOgp, "OGP画像（out/opengraph-image*）が存在しないか0バイトです。");

// 3. テンプレートファイルがビルドに混入していないかチェック
const indexHtml = fs.existsSync(path.join(OUT_DIR, "index.html"))
  ? fs.readFileSync(path.join(OUT_DIR, "index.html"), "utf-8")
  : "";
const reserveHtml = fs.existsSync(path.join(OUT_DIR, "reserve.html"))
  ? fs.readFileSync(path.join(OUT_DIR, "reserve.html"), "utf-8")
  : "";
const sitemapXml = fs.existsSync(path.join(OUT_DIR, "sitemap.xml"))
  ? fs.readFileSync(path.join(OUT_DIR, "sitemap.xml"), "utf-8")
  : "";
const robotsTxt = fs.existsSync(path.join(OUT_DIR, "robots.txt"))
  ? fs.readFileSync(path.join(OUT_DIR, "robots.txt"), "utf-8")
  : "";

const combinedText = [indexHtml, reserveHtml, sitemapXml, robotsTxt].join("\n");

check(!combinedText.includes("TODO_EVENT_ID"), "未置換の TODO_EVENT_ID がビルド出力に混入しています。");
check(!combinedText.includes("百人町1-5-1") && !combinedText.includes("メトロビル"), "旧誤住所（百人町1-5-1 / メトロビル）が残存しています。");
check(!combinedText.includes("m-boogie.com"), "解約済みの旧ドメイン（m-boogie.com）が残存しています。");
check(indexHtml.includes("百人町1-10-7"), "正しい CLUB Voice 住所（百人町1-10-7）が index.html に見当たりません。");
check(indexHtml.includes("600"), "ドリンク代 600円 の案内が index.html に見当たりません。");

// 3.5. content/lives/*.md frontmatter 厳格検証（DEC-062 / PM P0-3）
const livesDir = path.join(ROOT, "content/lives");
if (fs.existsSync(livesDir)) {
  const mdFiles = fs.readdirSync(livesDir).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  const sameDayKeys = new Map();

  for (const filename of mdFiles) {
    const raw = fs.readFileSync(path.join(livesDir, filename), "utf-8");
    const { data } = matter(raw);
    const rawDate =
      data.date instanceof Date && !Number.isNaN(data.date.getTime())
        ? new Date(data.date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
        : typeof data.date === "string"
          ? data.date.trim()
          : "";

    const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(rawDate);
    let validCalendar = false;
    if (validFormat) {
      const [y, m, d] = rawDate.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      validCalendar =
        dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    }
    check(validFormat && validCalendar, `content/lives/${filename}: date が不正です ("${rawDate}")。実在する YYYY-MM-DD を指定してください。`);

    const status = data.status;
    check(
      status === undefined || status === "upcoming" || status === "soldout" || status === "past",
      `content/lives/${filename}: status が不正です ("${status}")。upcoming / soldout / past のいずれかを指定してください。`
    );

    const isFutureLike = status !== "past";
    if (isFutureLike) {
      if (data.price !== undefined) {
        check(
          typeof data.price === "number" && Number.isFinite(data.price) && data.price >= 0,
          `content/lives/${filename}: price は0以上の数値で指定してください。`
        );
      }

      const venue = typeof data.venue === "string" ? data.venue.trim() : "";
      const address = typeof data.address === "string" ? data.address.trim() : "";
      if (venue && !venue.includes("CLUB Voice")) {
        check(
          address.length > 0,
          `content/lives/${filename}: CLUB Voice 以外の会場 ("${venue}") では address の明記が必須です。`
        );
      }

      if (validFormat) {
        const openKey = typeof data.openTime === "string" ? data.openTime.trim() : "";
        const labelKey = typeof data.label === "string" ? data.label.trim() : "";
        const list = sameDayKeys.get(rawDate) || [];
        const dup = list.find(
          (item) =>
            (item.venue === venue) &&
            ((!openKey && !item.openKey) || (openKey === item.openKey && labelKey === item.labelKey))
        );
        check(
          !dup,
          `content/lives/${filename}: 同日 (${rawDate}) の複数公演 (${dup?.filename}) と openTime/label が重複しています。昼夜識別用の openTime または label を区別してください。`
        );
        list.push({ filename, venue, openKey, labelKey });
        sameDayKeys.set(rawDate, list);
      }
    }
  }
}

// 4. 本番公開ゲート（--prod 時のみ厳格エラー、ローカル時は警告）
const hasLocalhost = combinedText.includes("localhost:3000");
check(
  !hasLocalhost,
  "localhost:3000 が残存しています。Cloudflare Pages の NEXT_PUBLIC_SITE_URL を設定して再ビルドしてください。",
  !IS_PROD
);

const hasSitemapInRobots = /^Sitemap:\s*https:\/\/.+/m.test(robotsTxt);
check(
  hasSitemapInRobots,
  "public/robots.txt に有効な Sitemap: https://... 行が設定されていません。",
  !IS_PROD
);

const hasUnresolvedLegal =
  combinedText.includes("確認待ち") ||
  combinedText.includes("TODO:") ||
  combinedText.includes("事前オンライン決済開始時に確定表示");
check(
  !hasUnresolvedLegal,
  "特商法表記またはページ内に未確定プレースホルダー文言が残っています（事前決済有効化前に確定名義へ差し替え要）。",
  !IS_PROD
);

// 結果出力
if (warnings.length > 0) {
  console.log("\n[WARNINGS - 公開前に対応が必要]");
  warnings.forEach((w, i) => console.log(`  ${i + 1}. ${w}`));
}

if (errors.length > 0) {
  console.error("\n[ERRORS - 修正必須]");
  errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
  process.exit(1);
}

console.log(`\n✅ Preflight check PASSED (${warnings.length} warning(s)).`);
