#!/bin/bash
# Full pipeline: render 6 shots -> cut to the voice -> music under the voice -> burn captions.
# usage: bash assemble.sh voice.mp3 music.mp3 out.mp4      (run inside a folder with: npm i playwright three@0.128.0)
# Timeline (from the voice's word timings): S1 0-4.866 | S2 4.866-12.433 | S3 12.433-22.566 | S4 22.566-24.9 | S5 24.9-28.266 | S6 28.266-34.03
set -e
V=$1; M=$2; OUT=$3; K=$(cd "$(dirname "$0")/.." && pwd); T=$K/tools; W=build; mkdir -p $W
loc(){ sed -e "s#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#$(pwd)/node_modules/three/build/three.min.js#" -e 's/const pr=Math.min(window.devicePixelRatio||1,1.5);/const pr=Math.min(window.devicePixelRatio||1,2);/' "$1" > "$2"; }
R(){ loc "$K/shots/$1" $W/$2.html; N=$4; h=$((N/2)); node $T/render_frames.js $(pwd)/$W/$2.html $W/$2 $3 0 $h 1 & node $T/render_frames.js $(pwd)/$W/$2.html $W/$2 $3 $h $N 1 & wait; }
R 01_near_miss_4.9s.html s1 4.866 146
R 02_policeman_stop_go_7.6s.html s2 7.566 227
R 03_garrett_car_and_T_signal_10.1s.html s3 10.1 303
R 04_all_stop_crossing_clears_2.3s.html s4 2.333 70
R 05_GE_cheque_3.4s.html s5 3.366 101
R 06_modern_yellow_light_5.4s.html s6 5.4 162
E="-c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -r 30"; S="scale=1080:1920:flags=lanczos"
enc(){ ffmpeg -y -loglevel error -framerate 30 -i $W/$1/f%04d.jpg -vf $S,tpad=stop_mode=clone:stop_duration=$3 -t $2 $E $W/$1.mp4; }
enc s1 4.866 0; enc s2 7.566 .1; enc s3 10.133 .1; enc s4 2.333 0; enc s5 3.366 .1; enc s6 5.766 .5
printf "file 's1.mp4'\nfile 's2.mp4'\nfile 's3.mp4'\nfile 's4.mp4'\nfile 's5.mp4'\nfile 's6.mp4'\n" > $W/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $W/list.txt -c copy $W/body.mp4
# music: 22% volume, ducked under the voice (sidechain), fade out at the end, whole mix -14 LUFS
ffmpeg -y -loglevel error -i $V -i $M -filter_complex "[1:a]atrim=0:34.03,asetpts=N/SR/TB,aresample=48000,volume=0.22,afade=t=in:d=0.3,afade=t=out:st=32.6:d=1.4[m];[0:a]aresample=48000,apad=whole_dur=34.03,asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[md];[v2][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]" -map "[a]" -ar 48000 $W/mix.wav
ffmpeg -y -loglevel error -i $W/body.mp4 -i $W/mix.wav -vf "ass=$K/audio/captions_final.ass:fontsdir=$T" -map 0:v -map 1:a -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest $OUT
echo "done -> $OUT"
