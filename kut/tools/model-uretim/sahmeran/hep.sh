#!/bin/bash
cd "$(dirname "$0")"; PY=../venv/bin/python; [ "$1" = boya ] || $PY kur2.py | tail -1; $PY boya.py 2>&1 | tail -2 && (cd ../m3d; bash paket.sh sahmeran | grep GLB); G=../m3d/out/sahmeran/sahmeran.glb; (KLIP=Dur:.4 node bak.cjs $G ta.jpg & node bak.cjs $G tb.jpg yuz 1.0 2.05 & node bak.cjs $G tc.jpg yuz 1.5 1.92 & wait)
