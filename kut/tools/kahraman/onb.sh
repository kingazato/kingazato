#!/bin/bash
# onb.sh <ad>: pişirmeden iki önizleme (boydan ve yakın)
cd "$(dirname "$0")"; $PY on.py $1 | cut -c1-${KES:-900}; node gor.cjs $CIKTI/$1-on.glb $CIKTI/on1.jpg 0,40,90,180,215 "" "" 420 900 & node gor.cjs $CIKTI/$1-on.glb $CIKTI/on2.jpg 10,45,-40,180 1.0 1.9 500 560; wait
