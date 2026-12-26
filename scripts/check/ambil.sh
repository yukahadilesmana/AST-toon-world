#!/bin/bash
# ambil.sh DIR OUTDIR f1 f2 ...: full-size frames out of the finished pieces pAAAAA_BBBBB.mp4 of render.mjs (look at hands, legs and captions at 1:1 while the rest still renders)
D=$1; O=$2; shift 2; mkdir -p "$O"
for n in "$@"; do ( for p in "$D"/p*.mp4; do b=$(basename "$p" .mp4); a=$((10#${b:1:5})); z=$((10#${b:7:5})); [ "$n" -ge "$a" ] && [ "$n" -le "$z" ] && ffmpeg -v error -y -i "$p" -vf "select=eq(n\,$((n - a)))" -vsync 0 -frames:v 1 "$O/f$(printf %05d "$n").png"; done ) & done; wait
