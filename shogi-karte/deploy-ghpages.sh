#!/bin/bash
# 将棋カルテ（public/shogi-karte/）を GitHub Pages に出す。gh-pages の shogi-karte/ だけを入れかえ、ほかの公開物にはさわらない。
#   公開先: https://dora9991.github.io/math-dialogue/shogi-karte/
# 使い方: bash shogi-karte/deploy-ghpages.sh   （COMMIT_TRAILER を指定すると、公開コミットの末尾に足す）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/shogi-ghp.XXXXXX")"
cleanup() { cd "$ROOT"; git worktree remove --force "$WORK/ghp" >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT
cd "$ROOT"
git fetch origin gh-pages --quiet
git worktree add --detach "$WORK/ghp" origin/gh-pages >/dev/null
rm -rf "$WORK/ghp/shogi-karte"
cp -R "$ROOT/public/shogi-karte" "$WORK/ghp/shogi-karte"
cd "$WORK/ghp"
git add -A -- shogi-karte
if git diff --cached --quiet; then echo "変更はありません（公開中と同じ）"; exit 0; fi
git diff --cached --stat | tail -5
git commit -q -m "将棋カルテを公開（shogi-karte/ だけを入れかえ。ほかの公開物は変えない）" ${COMMIT_TRAILER:+-m "$COMMIT_TRAILER"}
git push origin HEAD:gh-pages
echo "公開しました: https://dora9991.github.io/math-dialogue/shogi-karte/ （反映まで1〜2分）"
