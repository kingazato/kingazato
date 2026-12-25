#!/bin/bash
# Android uygulamasını derler: derle.sh <cikti.apk> [surum kodu] [surum adi]
#   Önce: kut/ içinde "npx vite build" (dist/). Gerekenler: aapt2, zipalign, apksigner (Ubuntu paketleri), JDK 17+, python3.
#   ARAC    : android-all-14.jar (Maven Central: org.robolectric:android-all:14-robolectric-10818077; Ubuntu aapt2 daha yenisini okuyamıyor) ve r8.jar (r8-releases) klasörü
#   ANAHTAR : imza anahtarı (.p12), SIFRE: şifre dosyası. İKİSİ DE DEPOYA KONMAZ; kaybolursa uygulama güncellenemez.
#   HATA_AYIKLA=1 : hata ayıklanabilir sürüm (yalnız sınama)
set -euo pipefail
B=$(cd "$(dirname "$0")" && pwd); K=$(dirname "$B"); CIKTI=$(realpath -m "$1"); KOD=${2:-51}; AD=${3:-V51}
: "${ARAC:?}" "${ANAHTAR:?}" "${SIFRE:?}"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
SDK=$ARAC/android-all-14.jar
mkdir -p "$T"/{assets/oyun,sinif,dex}; cp -r "$K/dist/." "$T/assets/oyun/"
python3 - "$T/assets/oyun/index.html" "$B/web/uygulama.js" <<'PY'
import sys
h, k = open(sys.argv[1], encoding='utf-8').read(), open(sys.argv[2], encoding='utf-8').read()
im = '<meta charset="UTF-8" />'; assert h.count(im) == 1 and '</script' not in k
open(sys.argv[1], 'w', encoding='utf-8').write(h.replace(im, im + '\n<script>\n' + k + '</script>', 1))
PY
aapt2 compile --dir "$B/res" -o "$T/res.zip"
aapt2 link -o "$T/a.apk" -I "$SDK" --manifest "$B/AndroidManifest.xml" -A "$T/assets" --java "$T/r" --min-sdk-version 26 --target-sdk-version 36 \
  --version-code "$KOD" --version-name "$AD" ${HATA_AYIKLA:+--debug-mode} "$T/res.zip"
sessiz() { "$@" 2>"$T/hata.txt" || { grep -v "JAVA_TOOL_OPTIONS\|_JAVA_OPTIONS" "$T/hata.txt" | head -40 >&2; echo "DERLENEMEDİ: $1" >&2; exit 1; }; }
JDK=$(dirname "$(dirname "$(realpath "$(command -v javac)")")")
sessiz javac -nowarn -Xlint:-options -encoding UTF-8 --release 8 -cp "$SDK" -d "$T/sinif" $(find "$B/java" "$T/r" -name '*.java')
sessiz java -cp "$ARAC/r8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib "$SDK" --lib "$JDK" --output "$T/dex" $(find "$T/sinif" -name '*.class')
(cd "$T/dex" && zip -q -X "$T/a.apk" classes.dex)
zipalign -f -p 4 "$T/a.apk" "$T/b.apk"
mkdir -p "$(dirname "$CIKTI")"
sessiz apksigner sign --ks "$ANAHTAR" --ks-type PKCS12 --ks-pass "file:$SIFRE" --min-sdk-version 26 --v1-signing-enabled false --v4-signing-enabled false --out "$CIKTI" "$T/b.apk"
sessiz apksigner verify --min-sdk-version 26 "$CIKTI"
ls -la "$CIKTI"
