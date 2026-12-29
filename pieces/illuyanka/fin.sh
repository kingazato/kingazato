#!/usr/bin/env bash
# frames/ + renders/audio.wav + voice/ -> renders/illuyanka-hizli.mp4 (1.12x tempo, cut) and the version with the 1 s cover, one encode each
set -e
cd "$(dirname "$0")"; CUT=${1:-44.81}; R=renders; K=../illuyanka-kapak/renders/kapak.png
ffmpeg -v error -y -framerate 24 -i frames/f%04d.png -i $R/audio.wav -map 0:v -map 1:a -vf scale=108:-2 -c:v libx264 -preset ultrafast -pix_fmt yuv420p -c:a aac -b:a 256k $R/share.mp4
python3 mix.py
V="[0:v]setpts=PTS/1.12,fps=24,trim=0:$CUT,setpts=PTS-STARTPTS,format=yuv420p"; A="[1:a]atempo=1.12,atrim=0:$CUT,asetpts=PTS-STARTPTS"; X="-c:v libx264 -crf 20 -preset fast -threads 2 -c:a aac -b:a 192k -movflags +faststart"
ffmpeg -nostdin -v error -y -framerate 24 -i frames/f%04d.png -i $R/share-sesli.mp4 -filter_complex "$V[v];$A[a]" -map "[v]" -map "[a]" $X $R/illuyanka-hizli.mp4 &
ffmpeg -nostdin -v error -y -framerate 24 -i frames/f%04d.png -i $R/share-sesli.mp4 -loop 1 -framerate 24 -t 1 -i $K -filter_complex "$V[v0];[2:v]fps=24,format=yuv420p,setsar=1[k];[v0]setsar=1[v1];[v1][k]concat=n=2:v=1:a=0[v];$A,afade=t=out:st=$(python3 -c "print($CUT-0.4)"):d=0.4,apad=pad_dur=1[a]" -map "[v]" -map "[a]" $X -shortest $R/illuyanka-hizli-kapakli.mp4 &
wait; echo FIN
