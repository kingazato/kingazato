#!/bin/bash
# yap.sh <ad> [--hizli|paket]: yont, pişir, paketle.
# CIKTI: ara klasör · PY: python (numba, xatlas, cv2, bpy, skimage, fast_simplification) · NMD: node paketleri kurulu klasör (@gltf-transform, meshoptimizer, sharp, gl-matrix)
cd "$(dirname "$0")"; : "${CIKTI:?}" "${PY:=python3}" "${NMD:?}"; K="$PWD"
if [ "$2" != paket ]; then $PY $1.py || exit 1; $PY pisir.py $1 $2 2>&1 | grep -v Warning | tail -${SATIR:-2} || exit 1; fi
J="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('ayar.json'))['$1'])")"; SRC=$K/../../src/assets/models/$(node -p "JSON.parse(process.argv[1]).src" "$J").glb
sed "s#\.\./model-uretim/poz\.mjs#$K/../model-uretim/poz.mjs#" paket.mjs > "$NMD/_onder.mjs"; cd "$NMD" && node _onder.mjs $1 "$SRC" "$CIKTI/$1/$1.glb" "$J" 2>&1 | grep -v prune
