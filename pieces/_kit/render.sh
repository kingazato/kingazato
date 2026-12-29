#!/bin/bash
# bash ../_kit/render.sh   (inside a piece) frames + both sound mixes + MP4s + contact sheet renders/sheet.jpg
K="$(cd "$(dirname "$0")"; pwd)"; . ./size; X=$(echo /root/.claude/plugins/synced/*/animate/skills/animate/tools/export.mjs); mkdir -p renders; rm -rf frames
(node $X . --workers 4 --no-audio --no-mux > exp.log 2>&1; echo "frames $(ls frames | wc -l) of $((DUR*30)), errors $(grep -ci error exp.log)") & (node $K/audio.cjs; node $K/audio.cjs sfx) & wait
ffmpeg -v error -y -framerate 30 -i frames/f%04d.png -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p renders/v.mp4
m(){ I=$(ffmpeg -hide_banner -i renders/$1.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE '\-[0-9.]+'); G=$(python3 -c "print(round($3-($I),1))")
ffmpeg -v error -y -i renders/v.mp4 -i renders/$1.wav -map 0:v -map 1:a -c:v copy -af "volume=${G}dB,lowpass=f=16500,aresample=192000,alimiter=limit=0.6:level=0:attack=1:release=60,aresample=48000" -c:a aac -aac_coder twoloop -aac_tns 0 -aac_pns 0 -aac_is 0 -b:a 320k -t $DUR -movflags +faststart $2
echo "$2 $(ffprobe -v error -show_entries stream=codec_name,nb_frames,duration,width -of csv=p=0 $2 | tr '\n' ' ') $(ffmpeg -hide_banner -i $2 -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|Peak:' | tail -2 | tr -s ' ' | tr '\n' ' ')"; }
[ $W -gt $H ] && T="fps=1,scale=240:-1,tile=10x15" || T="fps=2,scale=150:-1,tile=16x4"
m audio $NAME.mp4 -11 & m sfx $NAME-NoMusic.mp4 -17 & ffmpeg -v error -y -i renders/v.mp4 -vf "$T" -frames:v 1 renders/sheet.jpg & wait
