#!/usr/bin/env bash
# Redraws icons/ and art/. Needs `npm start` running, Microsoft Edge and ffmpeg.
set -e; cd "$(dirname "$0")/.."
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; OUT="$(cygpath -m "$(pwd)")"; PROFILE="$(cygpath -m "$(mktemp -d)")"
shot() { "$EDGE" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" --window-size=512,512 --virtual-time-budget=4000 --screenshot="$OUT/$2" "http://localhost:4173/tools/art.html?$1" 2>/dev/null; }
shot icon icons/icon-512.png
for s in 180 192; do ffmpeg -v error -y -i icons/icon-512.png -vf scale=$s:$s:flags=lanczos icons/icon-$s.png; done
for g in $(node --input-type=module -e "import('./js/stations.js').then(m=>console.log(m.GENRES.map(g=>g.id).join(' ')))"); do shot "$g" "art/$g.png"; done
