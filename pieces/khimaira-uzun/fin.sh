#!/usr/bin/env bash
# frames/ + renders/audio.wav + voice/ -> renders/khimaira-uzun.mp4 (normal tempo), then checks; cleans up only after the file opens
set -e
cd "$(dirname "$0")"; R=renders; O=$R/khimaira-uzun.mp4; L=${1:-/tmp}
ffmpeg -nostdin -v error -y -framerate 24 -i frames/f%04d.png -i $R/audio.wav -map 0:v -map 1:a -vf scale=192:-2 -c:v libx264 -preset ultrafast -pix_fmt yuv420p -c:a aac -b:a 256k $R/share.mp4
python3 mix.py
ffmpeg -nostdin -v error -y -framerate 24 -i frames/f%04d.png -i $R/share-sesli.mp4 -map 0:v -map 1:a -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O
ffprobe -v error -count_packets -show_entries stream=codec_type,duration,nb_read_packets,width -of csv=p=0 $O
ffmpeg -nostdin -hide_banner -i $O -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
for k in 0 1; do ffmpeg -nostdin -v error -y -ss $((k*92)) -t 92 -i $O -vf "fps=1/3.1,scale=320:-1,tile=6x5" -frames:v 1 $L/uz$k.png; done
HF_HUB_OFFLINE=1 python3 ../_araclar/dinle.py $O 2>&1 | grep -v -i warn
rm -rf frames $R/share*.mp4 $R/audio.wav $R/stem-*.wav; echo BITTI
