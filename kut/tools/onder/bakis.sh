#!/bin/bash
# bakis.sh <ad> <önek> <y0> <y1> [klip:an]: yap + iki görünüş (boydan, yakın)
cd "$(dirname "$0")"; ./yap.sh $1 $HIZ || exit 1; G=$CIKTI/$1/$1.glb; (KLIP=${5:-Idle:.3} node bak.cjs $G $2-1.jpg & KLIP=${5:-Idle:.3} node bak.cjs $G $2-2.jpg yuz $3 $4 & wait) | tail -1; $PY - $2 <<'P'
import sys; from PIL import Image; a,b=[Image.open(f'{sys.argv[1]}-{i}.jpg').resize((1400,700),1) for i in (1,2)]; o=Image.new('RGB',(1400,1400)); o.paste(a,(0,0)); o.paste(b,(0,700)); o.save(sys.argv[1]+'.jpg',quality=90)
P
