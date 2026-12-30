#!/bin/bash
# bak.sh <ad> [klip:zaman]: boydan, yakın ve yüz görüntüsü -> $CIKTI/b1..b3.jpg
cd "$(dirname "$0")"; export KLIP=${2:-Idle:.3}; G=$CIKTI/$1/$1.glb
node gor.cjs $G $CIKTI/b1.jpg 0,40,90,180,215 "" "" 420 900 & node gor.cjs $G $CIKTI/b2.jpg 10,45,-40,180 1.0 ${UST:-1.9} 640 700 & node gor.cjs $G $CIKTI/b3.jpg 0,35 ${YUZ:-1.42 1.84} 700 700; wait
