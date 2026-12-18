#!/bin/sh
# Run in the private DGX run directory. The model container itself stays offline.
set -eu
umask 077
test -f base.json
mkdir -p ../recovery/model ../recovery/python
../venv/bin/python -m pip install --disable-pip-version-check --only-binary=:all: --no-deps --target ../recovery/python \
  transformers==4.57.3 huggingface-hub==0.36.0 tokenizers==0.22.1 regex==2025.11.3 \
  opencv-python-headless==4.12.0.88
../venv/bin/python - <<'PY'
import hashlib,requests
from pathlib import Path
base = 'https://huggingface.co/openmmlab/upernet-convnext-tiny/resolve/876ffc56b819a829448f7e81e9f8606deef6fb65/'
for name in ('config.json','preprocessor_config.json','model.safetensors'):
    out=Path('../recovery/model')/name
    tmp=out.with_suffix('.part')
    with requests.get(base+name,stream=True,timeout=90) as r, tmp.open('wb') as f:
        r.raise_for_status()
        for chunk in r.iter_content(1024*1024):
            f.write(chunk)
    if name.endswith('.safetensors'):
        with tmp.open('rb') as f:
            if hashlib.file_digest(f,'sha256').hexdigest() != 'cd55b1d36c6602d34f8cd300d7f788ea0fa5c3ed928e9ac98f353ecb31c7fa1d':
                raise ValueError('Model checksum mismatch')
    tmp.replace(out)
PY
