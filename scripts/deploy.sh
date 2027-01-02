#!/usr/bin/env bash
# Publishes the website; only a person runs it: bash scripts/deploy.sh
# Much of it is made by scripts and not in git, so it stops when one kind is missing, and looks at the live site after.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ -f .env.local ]] || { echo "No .env.local: /legal would say that the company is missing. Nothing was published."; exit 1; }
npm run check
npm run build
npx tsx scripts/check-first.ts
for file in index.html parts.json parts/button.json llms.txt llms-full.txt sitemap.xml robots.txt; do
  [[ -s "dist/site/$file" ]] || { echo "dist/site/$file is missing. Nothing was published."; exit 1; }
done
units=$(find dist/site/parts -name '*.json' | wc -l)
((units >= 87)) || { echo "Only $units descriptions of parts. Nothing was published."; exit 1; }
npx wrangler deploy

# A missing file is answered with the start page, so the kind of answer counts, not only its number.
site=$(grep -o 'https://kitaloo[^/"` ]*' README.md | head -1)
look() {
  local answer=""
  for _ in 1 2 3 4 5; do
    answer=$(curl -s -o /dev/null -m 20 -w '%{http_code} %{content_type}' "$site$1") || true
    [[ "$answer" == "200 $2"* ]] && return
    sleep 3
  done
  echo "LIVE BUT BROKEN: $site$1 answers $answer. Way back: npx wrangler rollback"
  exit 1
}
look / text/html
look /example text/html
look /parts/button.json application/json
look /llms.txt text/plain
look /robots.txt text/plain
look /sitemap.xml application/xml
look "$(grep -o '/assets/[^"]*\.js' dist/site/index.html | head -1)" text/javascript
echo "Live, and one of each kind was fetched."
