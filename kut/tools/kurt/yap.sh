# Kurt üretimi (V56): biçim -> iskelet -> doku ve kürk kartları. Gerekenler: numpy, scipy, scikit-image, numba, trimesh, pillow.
cd "$(dirname "$0")"; Y=${PYTHON:-python3}; $Y kur.py ${1:-.007} | tail -1 && $Y pisir.py 4600 ${2:-950} 2>&1 | grep -i "yakın\|error\|Trace" ; K=../../src/assets/kurt; cp kurt.bin $K/; $Y -c "
from PIL import Image
i=Image.open('kurt.png'); i.save('$K/kurt.webp',quality=82,method=6,alpha_quality=80,exact=True)"
