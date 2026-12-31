#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -f ios/Runtime/files/words.txt || ${REFRESH:-0} = 1 ]]; then BRAIN=small npm run assets -- ios/Runtime/files; fi
python3 - <<'PY'
from pathlib import Path
import json,hashlib
j=json.loads(Path('src/brain/files.json').read_text()); m=j['models']['small']
for f,(n,checks) in m['files'].items():
 p=Path('ios/Runtime/files/makers/brain')/m['name'].split('/')[-1]/f
 assert p.stat().st_size==n,f
 with p.open('rb') as fp:
  for h in checks: assert hashlib.sha256(fp.read(j['piece'])).hexdigest()==h,f
print('Verified local model',m['name'])
PY
python3 ios/cpu.py
VITE_ASSETS=/files/ VITE_STANDALONE=1 BASE=/ npm run build:app
cp -R app-dist/. ios/Runtime/
cat NOTICE CREDIT.md LICENSE MODEL-LICENSE.md THIRD_PARTY.md ios/LFM-LICENSE.txt > ios/Runtime/Credits.txt
cd ios
icons=App/Assets.xcassets/AppIcon.appiconset
mkdir -p "$icons"
sips -z 1024 1024 ../app/public/icon-512.png --out "$icons/Icon.png" >/dev/null
printf '%s' '{"images":[{"filename":"Icon.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}' > "$icons/Contents.json"
printf '%s' '{"info":{"author":"xcode","version":1}}' > App/Assets.xcassets/Contents.json
xcodegen generate
