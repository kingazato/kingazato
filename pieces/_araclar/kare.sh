# bash kare.sh <parça> "t1,t2,.." <çıktı.png> [ölçek] [derle:1|0]  — derler ve denetim kareleri çıkarır
R=$(cd "$(dirname "$0")/../.." && pwd); O=$(realpath -m "$3"); cd "$R/.claude/skills/animate" || exit 1
[ "${5:-1}" = 1 ] && { node tools/build.mjs ../../../pieces/$1 | tail -1 | cut -c1-90; }
timeout 100 node tools/still.mjs ../../../pieces/$1 "$2" "$O" --scale ${4:-0.4} 2>&1 | tail -2 | cut -c1-300
