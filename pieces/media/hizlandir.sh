#!/usr/bin/env bash
# Shorts tempo standard (izlenme planı 2026-12-14): speed a finished video up (default 1.12x), keep pitch, 24 fps,
# optionally cut the end. Usage: hizlandir.sh in.mp4 out.mp4 [factor=1.12] [end_seconds_in_output]
set -e
IN="$1"; OUT="$2"; F="${3:-1.12}"; END="$4"
T=(); [ -n "$END" ] && T=(-t "$END")
ffmpeg -v error -y -i "$IN" -filter_complex "[0:v]setpts=PTS/$F,fps=24,format=yuv420p[v];[0:a]atempo=$F[a]" -map "[v]" -map "[a]" "${T[@]}" \
  -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
