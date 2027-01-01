#!/bin/bash
set -o pipefail
# yap.sh <ad> [pisir|paket]: kur (kumaş hesabı saklanır), pişir (DOKU 2048), oranla (ayar.json oran), paketle -> $CIKTI/<ad>/<ad>.glb
cd "$(dirname "$0")"; K="$PWD"; export EKBOYA=$K/kboya DOKU=${DOKU:-2048}
[ -n "$2" ] || { $PY $1.py > $CIKTI/$1-kur.log 2>&1 || { tail -5 $CIKTI/$1-kur.log; exit 1; }; tail -1 $CIKTI/$1-kur.log; }
export ALT="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'].alt||{})")"
[ "$2" = paket ] || $PY ../onder/pisir.py $1 2>&1 | grep -v "Warning\|color_man\|^$" | tail -${SATIR:-6} || exit 1
grep -q '"oran"' <<< "$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")" && { $PY oran.py $1 || exit 1; }
grep -q '"yuk"' <<< "$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")" && { $PY yuksel.py $1 || exit 1; }
if grep -q '"binek"' <<< "$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; then cp binpaket.mjs "$NMD/_binpaket.mjs"; AJ="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; B=$(node -p "JSON.parse(process.argv[1]).binek" "$AJ"); G=$K/kaynak/$B.glb; [ -f "$G" ] || G=$K/../../src/assets/models/$B.glb; cd "$NMD" && node _binpaket.mjs $1 "$G" "$CIKTI/$1/$1.glb" "$AJ" | grep -v prune; exit; fi
if grep -q '"klip"' <<< "$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; then cp yalin.mjs "$NMD/_yalin.mjs"; AJ="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; cd "$NMD" && node _yalin.mjs $1 "$CIKTI/$1/$1.glb" "$AJ" | grep -v prune; exit; fi
J="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; SRC=$K/kaynak/$(node -p "JSON.parse(process.argv[1]).src" "$J").glb
sed "s#\.\./model-uretim/poz\.mjs#$K/../model-uretim/poz.mjs#" ../onder/paket.mjs > "$NMD/_kah_$1.mjs"; cd "$NMD" && node _kah_$1.mjs $1 "$SRC" "$CIKTI/$1/$1.glb" "$J" 2>&1 | grep -v prune
