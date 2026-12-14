#!/usr/bin/env bash
# Append a 1 s cover (PNG) to the end of a 1080x1920 (or 1920x1080) video, fading the audio out. Usage: kapakla.sh in.mp4 kapak.png out.mp4
set -e
IN="$1"; K="$2"; OUT="$3"; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
WH=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=s=x:p=0 "$IN")
T=$(mktemp --suffix=.mp4)
ffmpeg -v error -y -loop 1 -t 1 -i "$K" -f lavfi -t 1 -i anullsrc=r=48000:cl=stereo -vf "scale=${WH/x/:},fps=24,format=yuv420p" -c:v libx264 -c:a aac -shortest "$T"
ffmpeg -v error -y -i "$IN" -i "$T" -filter_complex "[0:a]afade=t=out:st=$(python3 -c "print($D-0.4)"):d=0.4,aresample=48000[a0];[0:v]fps=24,format=yuv420p[v0];[1:v]format=yuv420p[v1];[v0][a0][v1][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -f "$T"
