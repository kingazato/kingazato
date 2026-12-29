#!/bin/sh
# sh ../_kit/build.sh   (inside a piece) joins the kit and src/ into one self-contained index.html
K="$(dirname "$0")"; . ./size
{ echo "<!doctype html><meta charset=\"utf-8\"><title>$TITLE</title><style>body{margin:0;background:#000}canvas{height:100vh;display:block;margin:auto}</style><canvas id=\"c\" width=\"$W\" height=\"$H\"></canvas><script>"; cat $K/figure.js $K/man.js src/world.js $K/score-head.js $K/bands.js src/music.js $K/score-tail.js; echo '</script>'; } > index.html
