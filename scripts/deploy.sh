#!/bin/sh
# Publishes falkai.org: builds the site locally, checks it, and pushes the result to the
# gh-pages branch, which GitHub Pages serves. The source (main) is pushed too.
# Run from the repository root: npm run deploy
set -e

if [ "$(git rev-parse --abbrev-ref HEAD)" != "main" ]; then
  echo "Deploy only from main (you are on $(git rev-parse --abbrev-ref HEAD))."; exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "There are uncommitted changes. Commit them first, so the published site matches main."; git status --short; exit 1
fi

npm run build --silent
node scripts/check.mjs

# The built site lives in .deploy/, a worktree of the gh-pages branch (ignored by main).
if [ ! -d .deploy ]; then
  git fetch origin gh-pages 2>/dev/null || true
  if git show-ref --quiet refs/remotes/origin/gh-pages; then
    git worktree add .deploy -B gh-pages origin/gh-pages
  else
    git worktree add --detach .deploy
    (cd .deploy && git checkout --orphan gh-pages && git rm -rfq . )
  fi
fi

SRC=$(git rev-parse --short HEAD)
MSG=$(git log -1 --format=%s)
rsync -a --delete --exclude .git _site/ .deploy/
cd .deploy
git add -A
if git diff --cached --quiet; then
  echo "The built site has not changed. Nothing to publish."
else
  git commit -q -m "Bygge av $SRC: $MSG"
  git push -q origin gh-pages
  echo "Published. GitHub Pages is live in about a minute."
fi
cd ..
git push -q origin main
