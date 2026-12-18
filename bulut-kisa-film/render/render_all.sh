#!/bin/bash
# renders every shot to render/sNN/fNNNN.jpg at 1080x1920 (2x), 30 fps, 4 parallel workers
P=/home/user/kingazato/bulut-kisa-film; cd $P; export NODE_PATH=$(npm root -g)
sed -i 's/const pr=Math.min(window.devicePixelRatio||1,1.5);/const pr=Math.min(window.devicePixelRatio||1,2);/' shots/local_s*.html
declare -A L=([s01]=4.6 [s02]=5.8 [s03]=6.4 [s04]=6.1 [s05]=2.05 [s06]=2.9 [s07]=2.9 [s08]=2.85 [s09]=5.4 [s10]=4.92)
jobsl=()
for s in s01 s02 s03 s04 s05 s06 s07 s08 s09 s10; do N=$(python3 -c "print(round(${L[$s]}*30))"); h=$((N/2));
 for r in "0 $h" "$h $N"; do jobsl+=("$s ${L[$s]} $r"); done; done
for j in "${jobsl[@]}"; do set -- $j
 node kit_v6/tools/render_frames.js $P/shots/local_$1.html $P/render/$1 $2 $3 $4 1 &
 while [ $(jobs -r | wc -l) -ge 4 ]; do sleep 2; done; done; wait; echo ALLDONE
