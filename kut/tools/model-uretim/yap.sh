#!/bin/bash
# yap.sh <ad> <görsel> [ek json] : görsel -> kabartma -> görünüşler -> doku -> iskelet -> GLB
set -e; n=$1; M=/home/user/kingazato/kut/src/assets/models
python kabart.py $n $2; python views.py $n --kaba 2>&1 | grep uyum; for v in back left right; do cp views/_$n-$v.png views/$n-$v.png; done
rm -f out/$n/geo.npz out/$n/rig.npz; python bake.py $n; python rig.py $n 2>&1 | grep -v "^Info\|^$"; python topack.py $n; [ -f yilan-$n ] && python yilan.py $n || true
bash paket.sh $n
