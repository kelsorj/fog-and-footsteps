#!/bin/bash
# Backfill the original delivery, whose audit ran before polygons were enabled.
set -e
dst=.local/share/sf-walk-survey/run
sub=.cache/facades/pipeline/audit
.venv/bin/python - <<'PY'
import gzip,json,pathlib
base=pathlib.Path('.cache/facades/pipeline/audit')
m=json.load(open('public/world/revision.json'))
hide=json.load(open('public/facades/audit/'+m['audit']+'.json'))['hidden']
res=json.load(gzip.open(base/'first.json.gz'))['results']
(base/'mask-input').mkdir(exist_ok=True)
(base/'mask-input/first.json').write_text(json.dumps({k:r[1] for k,r in res.items() if k not in hide or set(hide[k][1:]) <= {'traffic','fragment'}}))
PY
ssh -oBatchMode=yes sparky "mkdir -p $dst/$sub/district"
rsync -rt tools/remote/{audit_service,car_masks}.py sparky:$dst/tools/remote/
rsync -rt public/facades/manifest.json public/facades/walls-*.jpg public/facades/reviewed $sub/mask-input/first.json sparky:$dst/$sub/district/
ssh -oBatchMode=yes sparky "cd $dst && PYTHONPATH=tools/remote python3 -c 'from audit_service import *; launch(\"masks\", ROOT/\"first-pass\",ROOT/\"first-pass\")'"
rsync -rt sparky:$dst/$sub/results/first-masks.json.gz $sub/
rsync -rt sparky:$dst/$sub/results/district.json src/districtMasks.json
