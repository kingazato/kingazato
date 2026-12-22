#!/bin/bash
cd "$(dirname "$0")/n"; node pack.mjs $1 /home/user/kingazato/kut/src/assets/models/abasi.glb ../out/$1/$1.glb "$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('../ek.json'))['$1']||{})")" 2>&1 | grep -v prune
