# AGENTS.md (The Tonbo Bunch / tombo)

## 1. プロジェクト概要
- Cloudflare Pages で配信する The Tonbo Bunch の公式LP・チケット導線（`/ticket`）・WebAR（`/ar-test`）リポジトリ。
- `/ar-test` は MindAR + A-Frame のマルチターゲット構成（index 0: 街の明かり＋立体カミジョウ / index 1: まぜるな危険＋AR.mp4）。

## 2. 絶対ルール（禁止事項）
- `.github/workflows/**`、`AGENTS.md`、`_redirects`（明示指定がない場合）、秘密情報ファイルは編集禁止。
- `main` ブランチへの直接 push 禁止。作業は必ず Issue 専用のブランチで行い Draft PR を出す。
- `/ar-test` のカメラ背景透過（`alpha: true` / `<video>` レイヤー分離）と `targetIndex: 0` の挙動を、別タスクで無断変更しない。
- 同じ修正アプローチを2回連続で繰り返さない。失敗時は原因を記録して別案へ切り替える。

## 3. 検証コマンド（PR作成前に必ず実行）
- `npm run typecheck --if-present`
- `npm run lint --if-present`
- `npm run build`
