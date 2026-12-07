#!/bin/sh
# Reconstruye "Control de cambios" desde cero. Requiere la biblioteca Lemo-Opuscar (LIB) con `setup.sh deps` hecho.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "define LIB con la carpeta de la biblioteca Lemo-Opuscar"; exit 1; }
sh "$HERE/tools/fonts.sh"
mkdir -p "$HERE/out"
cd "$LIB"
"$LIB/.venv/bin/python" core/audio/sampler.py --need "$HERE/score.py"
node core/render/events.mjs "$HERE" --size 1080x1080
"$LIB/.venv/bin/python" "$HERE/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1080 --out "$HERE/out/video.mp4"
if ffmpeg -version | head -1 | grep -qE 'version n?[7-9]'; then
  sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/control-de-cambios.mp4" 24 2
else
  sh "$HERE/tools/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/control-de-cambios.mp4"   # ffmpeg 6
fi
node core/render/still.mjs "$HERE" 36 --size 1080x1080 --prefix poster_ --out "$HERE/out" && cp "$HERE/out/poster_36.jpg" "$HERE/poster.jpg"
