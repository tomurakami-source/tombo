#!/usr/bin/env bash
set -euo pipefail

ISSUE_NUMBER="${1:?Usage: $0 <issue-number>}"
REPO_DIR="/Users/techuser/Projects/products/tombo"
BRANCH="factory/issue-${ISSUE_NUMBER}"
AGY_CMD="${AGY_CMD:-agy}"

cd "$REPO_DIR"
git fetch origin
git checkout -B "$BRANCH" origin/main

ISSUE_JSON="$(gh issue view "$ISSUE_NUMBER" --json title,body,url)"
ISSUE_TITLE="$(printf '%s' "$ISSUE_JSON" | jq -r '.title')"
ISSUE_BODY="$(printf '%s' "$ISSUE_JSON" | jq -r '.body')"

gh issue edit "$ISSUE_NUMBER" --remove-label "factory:ready" --add-label "factory:running" 2>/dev/null || true

TMP_PROMPT="$(mktemp)"
trap 'rm -f "$TMP_PROMPT"' EXIT

cat > "$TMP_PROMPT" <<EOF
Issue #${ISSUE_NUMBER}: ${ISSUE_TITLE}

${ISSUE_BODY}

AGENTS.md の保護ルール（/ticket や /ar-test の背景透過・targetIndex 維持）を守り、最小差分で実装してビルドまで通してください。
EOF

"$AGY_CMD" < "$TMP_PROMPT"

npm run typecheck --if-present
npm run lint --if-present
npm run build

if [ -n "$(git status --porcelain)" ]; then
  git add -A
  git commit -m "feat(factory): resolve #${ISSUE_NUMBER}"
  git push -u origin "$BRANCH" --force-with-lease

  if ! gh pr view "$BRANCH" >/dev/null 2>&1; then
    gh pr create --draft --head "$BRANCH" --title "[Factory] ${ISSUE_TITLE}" --body "Closes #${ISSUE_NUMBER}"
  fi
  gh issue edit "$ISSUE_NUMBER" --remove-label "factory:running" --add-label "factory:review" 2>/dev/null || true
else
  gh issue edit "$ISSUE_NUMBER" --remove-label "factory:running" --add-label "factory:blocked" 2>/dev/null || true
  echo "No changes produced for #${ISSUE_NUMBER}"
  exit 1
fi
