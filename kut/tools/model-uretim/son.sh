#!/bin/bash
# son.sh <ad>: hazır görünüşlerle doku + iskelet + GLB (görünüş boyama yapılmaz)
set -e; n=$1; rm -f out/$n/geo.npz out/$n/rig.npz; python bake.py $n; python rig.py $n 2>&1 | grep -v "^Info\|^$"; python topack.py $n; bash paket.sh $n
