#!/bin/sh
# Launch from the existing survey run, with only the sealed inputs mounted.
set -eu
root="$PWD/.cache/facades/pipeline"
out="$root/openings"
mkdir -p "$out"
docker run --rm --pull=never --network=none --gpus=all --init \
  --user "$(id -u):$(id -g)" --cap-drop=ALL --security-opt=no-new-privileges \
  --read-only --tmpfs /tmp:rw,nosuid,nodev,size=1g --memory=14g --cpus=3 \
  -e TOKENIZERS_PARALLELISM=false -e USER=survey -e HOME=/tmp -e PYTHONPATH=/deps:/tools -e HF_HUB_OFFLINE=1 \
  -e HF_HUB_DISABLE_TELEMETRY=1 -e OPENBLAS_NUM_THREADS=1 -e OMP_NUM_THREADS=1 \
  -v "$root/first-pass/delivery.json:/first/delivery.json:ro" \
  -v "$root/first-pass/photos:/first/photos:ro" \
  -v "$root/delivery.json:/survey/delivery.json:ro" \
  -v "$PWD/public/world/photos:/survey/photos:ro" \
  -v "$root/recovered/delivery.json:/recovery/delivery.json:ro" \
  -v "$root/recovered/photos.json:/recovery/photos.json:ro" \
  -v "$root/recovered/photos:/recovery/photos:ro" \
  -v "$root/audit/legacy:/legacy/photos:ro" \
  -v "$PWD/tools/remote:/tools:ro" -v "$PWD/../recovery/dino:/model:ro" \
  -v "$PWD/../recovery/python:/deps:ro" -v "$out:/output" \
  --entrypoint python nvcr.io/nvidia/pytorch:26.01-py3 -u /tools/proposals.py "$@"
