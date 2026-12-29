#!/bin/bash
# bash ../_kit/look.sh out.jpg cols t1 t2 ...  contact sheet, split over parallel browsers, one row each
K="$(cd "$(dirname "$0")"; pwd)"; O=$1; C=$2; shift 2; D=$(mktemp -d); i=0; IN=""
while [ $# -gt 0 ]; do node $K/sheet.cjs $D/$i.jpg $C "${@:1:$C}" 2>&1 | grep -E 'ERR|Error|^ +at .*index' | head -3 & IN="$IN -i $D/$i.jpg"; i=$((i+1)); shift $(( $# < C ? $# : C )); done; wait
rm -f $O; if [ $i -gt 1 ]; then ffmpeg -v error -y $IN -filter_complex vstack=$i $O; else cp $D/0.jpg $O; fi
