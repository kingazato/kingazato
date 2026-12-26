#!/bin/sh
# joins src/ into one self-contained index.html
cd "$(dirname "$0")"
{ echo '<!doctype html><meta charset="utf-8"><title>He Gave Away His Last Light</title><style>body{margin:0;background:#000}canvas{height:100vh;display:block;margin:auto}</style><canvas id="c" width="1080" height="1920"></canvas><script>'; cat src/figure.js src/story.js src/world.js src/score.js; echo '</script>'; } > index.html
