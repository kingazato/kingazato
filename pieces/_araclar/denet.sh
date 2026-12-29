# bash denet.sh <parça> <çıktı klasörü> [döküm:1|0]: süre, ses düzeyi, temas sayfası, son kareler, konuşma dökümü
cd "$(dirname "$0")/../$1" || exit 1; O=$2; f=renders/$1-hizli.mp4
for v in $f renders/$1-hizli-kapakli.mp4; do [ -f $v ] && { ffprobe -v error -count_packets -show_entries stream=codec_type,duration,nb_read_packets,width -of csv=p=0 $v; ffmpeg -nostdin -hide_banner -i $v -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; }; done
ffmpeg -nostdin -v error -y -i $f -vf "fps=1/1.4,scale=160:-1,tile=10x3" -frames:v 1 $O/$1-c.png & 
[ "${3:-1}" = 1 ] && HF_HUB_OFFLINE=1 python3 ../_araclar/dinle.py $f 2>&1 | grep -v -i warn; wait
