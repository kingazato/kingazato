#!/bin/bash
# build_shot.sh sNN -> shots/sNN.html (+ local_sNN.html)
P=/home/user/kingazato/bulut-kisa-film; cd $P
{ echo "// ================= SHOT: Bulut $1 (deterministic: window.__t = seconds) ================="; cat shots/_prelude.js shots/$1.js; } > work/shot_$1.js
python3 -I kit_v6/tools/merge.py work/shot_$1.js shots/$1.html MY_FOUNDATION.html >/dev/null
