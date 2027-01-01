#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $1 =~ ^[0-9]{15}-[0-9]+(-retry|-alternate)?$ && $2 =~ ^pilot(Before|After)$ ]] || exit 2
views=""
for id in "${@:3}"; do
  [[ $2 = pilotAfter && $id =~ ^[0-9]{7}$ ]] || exit 2
  views+=" $id"
done
localdir=.cache/city-blocks/$1
# An empty retry is valid when all staged cameras hit their targets.
if [[ $2 == pilotBefore && -f "$localdir/shots.json" ]] &&
   grep -Eq '^[[:space:]]*[{][[:space:]]*[}][[:space:]]*$' "$localdir/shots.json"; then
  echo "No cameras staged for $1. Skipping render."
  exit 0
fi
remote=.local/share/sf-walk-survey/waterfront/renderer/blocks/$1
cache=.cache/secondTown
export RSYNC_RSH='ssh -oBatchMode=yes -oStrictHostKeyChecking=yes'
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes sparky "umask 077; mkdir -p $remote/{$cache,src,tools}"
rsync -acR tools/waterfront{.mjs,_compare.py} src/survey.ts sparky:"$remote/"
rsync -ac "$localdir/shots.json" sparky:"$remote/tools/waterfront.json"
rsync -ac "$localdir"/[0-9]*.json sparky:"$remote/$cache/"
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes -oExitOnForwardFailure=yes -R 127.0.0.1:15175:127.0.0.1:5175 sparky "
  set -e
  cd $remote
  if [ $2 = pilotBefore ]; then WATERFRONT_SPARK=1 node tools/waterfront.mjs $2; fi
  node --input-type=module <<'JS'
import fs from 'node:fs'
const path = 'tools/waterfront.json'
const shots = JSON.parse(fs.readFileSync(path))
for (const id of Object.keys(shots)) {
  const m = JSON.parse(fs.readFileSync('$cache/pilotBefore' + id + '.json'))
  if (!m.hashes[0] || m.center !== id) {
    console.log('Needs camera review', id)
    delete shots[id]
  }
}
fs.writeFileSync(path, JSON.stringify(shots))
JS
  if [ $2 = pilotAfter ]; then WATERFRONT_SPARK=1 node tools/waterfront.mjs $2 $views; fi
  find $cache -name 'pilotAfter*.json' -printf '%f\n' | sed 's/^pilotAfter//;s/\.json$//' > $cache/available.txt
  python3 tools/waterfront_compare.py --on-spark"
rsync -ac --include='pilot*' --include='waterfront-review.json' --exclude='*' "sparky:$remote/$cache/" "$localdir/"
