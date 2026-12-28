#!/bin/bash
# 提出物チェック（public/teishutsu/index.html）を GitHub Pages（gh-pages ブランチの teishutsu/）に出す。
#   公開先: https://dora9991.github.io/math-dialogue/teishutsu/
# ほかの公開物にはさわらない（gh-pages の teishutsu/ の中だけを入れかえる）。force push はしない。
# 使い方: bash teishutsu/deploy-ghpages.sh
#   COMMIT_TRAILER を指定すると、公開コミットの末尾に足す
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/teishutsu-ghp.XXXXXX")"
cleanup() { cd "$ROOT"; git worktree remove --force "$WORK/ghp" >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT
cd "$ROOT"
git fetch origin gh-pages --quiet
git worktree add --detach "$WORK/ghp" origin/gh-pages >/dev/null
rm -rf "$WORK/ghp/teishutsu"
mkdir -p "$WORK/ghp/teishutsu"
cp "$ROOT/public/teishutsu/index.html" "$WORK/ghp/teishutsu/index.html"
cd "$WORK/ghp"
git add -A -- teishutsu
if git diff --cached --quiet; then echo "変更はありません（公開中と同じ）"; exit 0; fi
git diff --cached --stat | tail -5
git commit -q -m "提出物チェックを /teishutsu/ に公開（teishutsu/ だけを入れかえ。ほかの公開物は変えない）" ${COMMIT_TRAILER:+-m "$COMMIT_TRAILER"}
git push origin HEAD:gh-pages
echo "公開しました: https://dora9991.github.io/math-dialogue/teishutsu/ （反映まで1〜2分）"
