#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
remote=.local/share/sf-walk-survey/waterfront/pilot
cache=.cache/secondTown
export RSYNC_RSH='ssh -oBatchMode=yes -oStrictHostKeyChecking=yes'
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes sparky "umask 077; mkdir -p $remote"
# Limit transfer to rendered frames and their camera records. Never send the raw survey archive.
printf "%s\n" "$cache"/pilotAfter*.json | sed -E "s|.*/pilotAfter(.*).json|\\1|" > "$cache/available.txt"
rsync -acR "$cache/available.txt" tools/waterfront_compare.py tools/waterfront.json "$cache"/pilot{Before,After}*.{json,png} sparky:"$remote/"
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes sparky "cd $remote && python3 tools/waterfront_compare.py --on-spark"
rsync -ac sparky:"$remote/$cache/waterfront-review.json" "$cache/"
