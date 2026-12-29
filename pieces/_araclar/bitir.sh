# bash bitir.sh <parça> <kesim> <günlük klasörü> — kare ve ses bitince montajı yapar, denetler, SONRA ara dosyaları siler. Arka planda çalıştır; sonunda "BITTI" yazar.
cd "$(dirname "$0")/.." || exit 1; P=$1; S=$3
until grep -q FRAMES-DONE $S/$P-v.log && grep -q AUDIO-DONE $S/$P-a.log; do sleep 2; done
(cd $P && bash fin.sh $2) || { echo HATA; exit 1; }
bash _araclar/denet.sh $P $S; cp ../pieces/$P-kapak/renders/kapak.png $P/renders/$P-kapak.png
ffprobe -v error $P/renders/$P-hizli.mp4 && ffprobe -v error $P/renders/$P-hizli-kapakli.mp4 && rm -rf $P/frames $P/renders/share*.mp4 $P/renders/stem-*.wav $P/renders/audio.wav
echo BITTI
