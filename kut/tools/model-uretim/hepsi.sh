#!/bin/bash
# hepsi.sh: sekiz modeli dörder dörder yeniden üretir ve oyuna kopyalar
G=/home/user/kingazato/kut/src/assets/models; declare -A I=([erlik]=erlik-2 [basbug]=basbug-4 [abasi]=abasi-2 [gulyabani]=gulyabani-2 [albasti]=albasti-1 [sahmeran]=sahmeran-1y [kor]=kor-2 [kirici]=kirici-1)
printf '%s\n' ${@:-erlik basbug gulyabani sahmeran abasi albasti kor kirici} | xargs -P4 -I{} bash -c 'declare -A I=([erlik]=erlik-2 [basbug]=basbug-4 [abasi]=abasi-2 [gulyabani]=gulyabani-2 [albasti]=albasti-1 [sahmeran]=sahmeran-1y [kor]=kor-2 [kirici]=kirici-1); timeout 200 bash yap.sh {} img/${I[{}]}.png > out-{}.log 2>&1; tail -n1 out-{}.log'
for n in ${@:-erlik basbug gulyabani sahmeran abasi albasti kor kirici}; do t=$n; [ $n = abasi ] && t=abasi2; [ $n = albasti ] && t=albasti2; cp out/$n/$n.glb $G/$t.glb; done
