#!/bin/bash
cd "$(dirname "$0")/n"; G=/home/user/kingazato/kut/src/assets/models; J="$(node -p "JSON.stringify(JSON.parse(fs.readFileSync('../ek.json'))['$1']||{})")"
S=$(node -p "JSON.parse(process.argv[1]).src||'$G/abasi.glb'" "$J"); node pack.mjs $1 "$S" ../out/$1/$1.glb "$J" 2>&1 | grep -v prune
