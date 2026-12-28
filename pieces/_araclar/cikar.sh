# bash cikar.sh <parça> <günlük klasörü>  — kareleri ve sesi arka planda ayrı çıkarır; bitince FRAMES-DONE / AUDIO-DONE yazar
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R/.claude/skills/animate" || exit 1
P=../../../pieces/$1; L=$(realpath "$2")
setsid nohup sh -c "node tools/export.mjs $P --no-audio --no-mux --workers 3; echo FRAMES-DONE" > "$L/$1-v.log" 2>&1 < /dev/null &
setsid nohup sh -c "node tools/export.mjs $P --only-audio --no-mux --workers 1; echo AUDIO-DONE" > "$L/$1-a.log" 2>&1 < /dev/null &
