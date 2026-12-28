#!/usr/bin/env bash
# Builds the site and publishes it at www.framivo.in. GitHub Pages serves the finished files on the main branch;
# this project lives on the source branch. Usage: scripts/publish.sh "What changed"
set -euo pipefail
cd "$(dirname "$0")/.."
NEXT_PUBLIC_BASE= NEXT_PUBLIC_SITE=https://www.framivo.in npm run build
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
git clone -q --depth 1 --branch main --filter=blob:none --no-checkout "$(git remote get-url origin)" "$tmp/site"
name="$(git config user.name)"; mail="$(git config user.email)"
cp -r out/. "$tmp/site/"; cd "$tmp/site"; touch .nojekyll
git config user.name "$name"; git config user.email "$mail"; git config core.autocrlf false; git config http.postBuffer 524288000
git read-tree HEAD
git rm -rq --cached --ignore-unmatch _next  # last build's code; everything else is kept or replaced
git add -f .nojekyll $(ls -A | grep -vxE '\.git|\.nojekyll')
git commit -qm "${1:-Update site}"
git diff --stat HEAD~1 2>/dev/null | tail -1 || true
[ "${DRY:-}" ] && { git ls-tree -r --name-only HEAD | grep -v '^_next\|^media' ; exit; }
git push origin HEAD:main
