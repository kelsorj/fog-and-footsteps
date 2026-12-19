#!/bin/sh
# Run in the private DGX run directory. The model container itself stays offline.
set -eu
umask 077
test -f base.json
mkdir -p ../recovery/dino
../venv/bin/python - <<'PY'
import hashlib,requests
from pathlib import Path
base = 'https://huggingface.co/IDEA-Research/grounding-dino-tiny/resolve/a2bb814dd30d776dcf7e30523b00659f4f141c71/'
for name in ("tokenizer.json","tokenizer_config.json","vocab.txt","added_tokens.json","special_tokens_map.json",'config.json','preprocessor_config.json','model.safetensors'):
    out=Path('../recovery/dino')/name
    tmp=out.with_suffix('.part')
    with requests.get(base+name,stream=True,timeout=90) as r, tmp.open('wb') as f:
        r.raise_for_status()
        for chunk in r.iter_content(1024*1024):
            f.write(chunk)
    if name.endswith('.safetensors'):
        with tmp.open('rb') as f:
            if hashlib.file_digest(f,'sha256').hexdigest() != '1a2412ef99bd74bcd3c2a246fa1e48581f8889a1300c9051974741314fc042f3':
                raise ValueError('Model checksum mismatch')
    tmp.replace(out)
PY
