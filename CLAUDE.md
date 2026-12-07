# The Tonbo Bunch サイト — Claude向けコンテキスト

## サイト情報
- ホスティング基本方針：**Cloudflare Pages（無料・商用可）＋ 初期は無料 `*.pages.dev`（固定費0円）**（独自ドメインは2年目以降順調時に同一プロジェクトへ追加検討・旧URL維持）
- 旧URL: https://tombo-bunch.m-boogie.com/（※解約済み。公開URLは `NEXT_PUBLIC_SITE_URL` で管理）
- GitHub: https://github.com/tomurakami-source/tombo.git（mainブランチ）
- ビルド設定（Cloudflare Pages）：Build command `npm run build` ／ Output directory `out`（`output: "export"` 静的出力）
- 予約基本方針：**TIGET一本化**（frontmatter `ticketUrl` 設定時はTIGETのみ表示・GAS保守不要。移行期のみ `enableReserveForm: true` ＋ `functions/api/reserve.ts` で補助併用可）

## バンド情報
- バンド名: The Tonbo Bunch（ザ・トンボバンチ）
- ジャンル: Neo-Heisei Soul Rock
- メンバー:
  - Vo / Gt: カミジョウ（写真: `/public/member_kamijo.png`）
  - B.: ヨネ助（写真: `/public/member_yonesuke.png`）
  - Dr.: ヨースケ（写真: `/public/member_yohsuke.png`）
- SNS:
  - X: https://twitter.com/the_tonbo_bunch
  - TikTok: https://www.tiktok.com/@thetonbobunch
  - Instagram: https://www.instagram.com/the_tonbo_bunch/

---

## 毎月のライブ更新ワークフロー

新しいライブが決まったら `/content/lives/YYYY-MM-DD.md` を作成するだけ。

```markdown
---
date: "2026-12-XX"
label: "2026年12月XX日（日）"
venue: "新大久保 CLUB Voice"
address: "東京都新宿区百人町1-10-7 一番街ビル B1F"
openTime: "OPEN 17:00"
startTime: "START 17:30"
price: 3500
drinkFee: 600
pairPrice: 6000
# ticketUrl: "https://tiget.net/events/XXXXXX"   # 設定時はTIGET事前決済（手数料0円・主催者負担）へ一本化
# pairTicketUrl: "https://tiget.net/events/XXXXXX"
# enableReserveForm: false                       # 移行期に補助取り置きフォームを出す場合のみ true
# discount: 500                                  # LINE登録者限定クーポン（任意・通常券のみ）
# status: "upcoming"                             # 省略時は date と当日(JST)比較で自動判定
photos: []
---
ライブの詳細・インタビューなど（アーカイブに表示される）
```

以下が自動で切り替わる：
- トップページのライブ情報・カウントダウン
- 予約フォームのライブ名・会場名
- 予約確認メールのライブ名・会場名
- 前のライブはアーカイブに自動移動

---

## 予約管理
- スプレッドシート: https://docs.google.com/spreadsheets/d/1TW9OefJCYunIYH_chUIj0DJEvWXM9Y_KBYz9dw9cgOM/
- 記録項目: 日時・名前・メール・枚数・ライブ名・会場名
- 予約完了後に確認メール自動送信（GAS + Gmail）
- キャンセル: 前日までにメール返信

---

## 技術スタック
- Next.js 16.2.6（App Router）
- TypeScript / Tailwind CSS v4 / Framer Motion / gray-matter

## 重要ファイル

| ファイル | 役割 |
|---|---|
| `/lib/lives.ts` | ライブ情報の読み込みロジック（`getCurrentLive()` / `getArchivedLives()`） |
| `/content/lives/` | ライブ情報Markdownファイル置き場 |
| `components/LiveInfo.tsx` | トップページのライブ情報（サーバーコンポーネント） |
| `components/CountdownTimer.tsx` | カウントダウン（クライアントコンポーネント） |
| `components/LiveArchive.tsx` | 過去ライブ一覧 |
| `components/Bio.tsx` | メンバー情報（photoフィールドで写真管理） |
| `components/LoadingScreen.tsx` | 初回ローディングアニメーション（バンド名タイピング） |
| `components/TwitterTimeline.tsx` | SNSセクション（X・TikTok・Instagram） |
| `app/reserve/ReserveForm.tsx` | 予約フォーム（クライアントサイドのみ、useStateでform→confirm→complete） |
| `app/api/reserve/route.ts` | GAS通知用API Route |
| `app/layout.tsx` | メタデータ・JSON-LD・GA4 |
| `app/sitemap.ts` | サイトマップ自動生成 |
| `public/robots.txt` | クローラー設定 |

## 環境変数（Cloudflare Pages 公開時の必須設定）
- `NEXT_PUBLIC_SITE_URL` = `https://<project>.pages.dev`（※**未設定だと `canonical` / `og:url` / `sitemap.xml` が `http://localhost:3000` にフォールバックするため、Pages初回デプロイでURL確定後に必ず設定して再デプロイ＋`public/robots.txt`の`Sitemap:`行を有効化すること**）
- `NEXT_PUBLIC_GA_ID` = `G-23KSLBN2KX`
- `NEXT_PUBLIC_LINE_URL` = 公式LINE友だち追加URL（準備完了後）
- `GAS_WEBHOOK_URL` = GASのWebhook URL（※移行期に `enableReserveForm: true` で補助取り置きを使う場合のみ設定。TIGET一本化後は不要）

---

## SEO状況
- Google Search Console: 登録済み・インデックス済み（2026-06-28）
- サイトマップ: https://tombo-bunch.m-boogie.com/sitemap.xml
- ファビコン: 設定済み（Googleへの反映は数週間かかる見込み）

---

## 過去にやらかしたこと（注意点）

- **Next.js の `redirect()` を try/catch で囲まない** → 内部で例外をスローするため捕捉されると動かない
- **`searchParams` は Next.js 16 で Promise** → `async/await` でアクセスする
- **環境変数を Vercel で変更したら必ず再デプロイ** → 変更しただけでは反映されない
- **サーバーアクション経由の予約フローは不安定** → クライアントサイドのみ（useState）で完結させた
- **GAS の新しい権限（MailApp など）追加時は再承認が必要**

---

## メンバー写真の追加方法

1. `/public/` に画像を配置
2. `components/Bio.tsx` の該当メンバーの `photo` フィールドにパスを指定

```typescript
{ role: "Vo / Gt", name: "カミジョウ", photo: "/member_kamijo.png", desc: "..." }
```
