#!/bin/sh
# Masterizado compatible con ffmpeg 6: loudnorm en dos pasadas sobre el audio solo (−14 LUFS, −1 dBTP),
# luego se une con el video sin recomprimir la imagen. Uso: sh tools/master.sh out/video.mp4 out/mix.wav salida.mp4
set -e
V=$1; A=$2; O=$3; D=$(dirname "$A")
M=$(ffmpeg -hide_banner -nostats -i "$A" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -hide_banner -loglevel error -y -i "$A" -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" -c:a pcm_s24le "$D/mix_norm.wav"
ffmpeg -hide_banner -loglevel error -y -i "$V" -i "$D/mix_norm.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
