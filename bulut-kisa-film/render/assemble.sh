#!/bin/bash
# frames -> per-shot mp4 -> concat -> voice + ducked music (-14 LUFS) -> burned Turkish captions -> bulut_final.mp4
set -e; P=/home/user/kingazato/bulut-kisa-film; cd $P/render
E="-c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -r 30"
: > list.txt
for s in s01 s02 s03 s04 s05 s06 s07 s08 s09 s10; do
 ffmpeg -y -loglevel error -framerate 30 -i $s/f%04d.jpg -vf "scale=1080:1920:flags=lanczos" $E $s.mp4; echo "file '$s.mp4'" >> list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy body.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 body.mp4)
ffmpeg -y -loglevel error -i $P/audio/ses.mp3 -i $P/audio/muzik.wav -filter_complex "[1:a]atrim=0:$D,asetpts=N/SR/TB,aresample=48000,volume=0.30,afade=t=in:d=0.4[m];[0:a]aresample=48000,adelay=150|150,apad=whole_dur=$D,asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[md];[v2][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]" -map "[a]" -ar 48000 mix.wav
cd $P && ffmpeg -y -loglevel error -i render/body.mp4 -i render/mix.wav -vf "ass=audio/altyazi_d.ass:fontsdir=fonts" -map 0:v -map 1:a -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest bulut_final.mp4
echo "done $(ffprobe -v error -show_entries format=duration -of csv=p=0 bulut_final.mp4)"
