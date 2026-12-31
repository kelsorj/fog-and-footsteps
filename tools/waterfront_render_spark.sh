#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
remote=.local/share/sf-walk-survey/waterfront/renderer
cache=.cache/secondTown
export RSYNC_RSH='ssh -oBatchMode=yes -oStrictHostKeyChecking=yes'
rsync -acR tools/waterfront{.json,.mjs,_compare.py} src/survey.ts "$cache"/pilotBefore*.{json,png} sparky:"$remote/"
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes -oExitOnForwardFailure=yes -R 127.0.0.1:15175:127.0.0.1:5175 sparky "
  set -e
  cd $remote
  WATERFRONT_SPARK=1 node tools/waterfront.mjs pilotAfter
  node -e 'console.log(Object.keys(require(\"./tools/waterfront.json\")).join(\"\\n\"))' > $cache/available.txt
  python3 tools/waterfront_compare.py --on-spark"
mkdir -p .cache/spark-review
rsync -ac "sparky:$remote/$cache/" .cache/spark-review/
