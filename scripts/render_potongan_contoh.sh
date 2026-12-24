#!/bin/bash
# render_v2c.sh: last part of v2 with the new bundle (flag in a visible fist, card text the right way round). n = replaces a whole piece, q = repair inside a piece, p = new piece
export TOON_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell VIDEO=bedul_balapan REMOTION_LOOK=lite
P=/home/user/bedul-balapan; D=$P/work/v2; B=$D/bundle2; mkdir -p $D/n $D/q; rm -rf $D/lock3; mkdir $D/lock3
cp $P/story/* /root/AI-Skills/ast-toon-world/engine/src/videos/bedul_balapan/; cd /root/AI-Skills/ast-toon-world/engine
rm -rf $B; NODE_OPTIONS=--max-old-space-size=2500 npx remotion bundle src/index.ts --out-dir $B > $D/log/bundle2.log 2>&1 || { echo "BUNDLE FAILED"; tail -5 $D/log/bundle2.log; exit 1; }; echo "BUNDLE2 OK $(date +%T)"
LIST="n2110-2214 p84-166 p844-949 p950-1054 q1925-1966 p717-780 p781-843"
rusak() { ffprobe -v error -f lavfi -i "movie=$1,scale=270:-2,signalstats" -show_entries frame_tags=lavfi.signalstats.YAVG -of csv=p=0 | tr -d ',' | awk '$1>225{n++} END{exit !(n>0)}'; }
kerja() { [ -n "$1" ] && until [ -f $D/p/$1.mp4 ]; do sleep 1; done
  for r in $LIST; do mkdir $D/lock3/$r 2>/dev/null || continue
  t=${r:0:1}; s=${r:1}; a=${s%-*}; b=${s#*-}; o=$(printf 'p%05d_%05d' $a $b)
  for k in 1 2 3; do npx remotion render $B Video $D/tmpc_$t$o.mp4 --codec h264 --crf 18 --image-format png --concurrency 1 --frames=$a-$b --browser-executable $TOON_BROWSER > $D/log/c_$t$o.log 2>&1 && { rusak $D/tmpc_$t$o.mp4 && echo "RETRY $r: white pictures" || { mv $D/tmpc_$t$o.mp4 $D/$t/$o.mp4; break; }; } || echo "RETRY $r ($k) $(tail -c 160 $D/log/c_$t$o.log | tr '\n' ' ')"; done
  [ -f $D/$t/$o.mp4 ] && echo "PIECE $r done $(date +%T)" || echo "PIECE FAILED $r"; done; }
kerja & sleep 2; kerja & kerja p00000_00083 & wait; echo "ALL PIECES C $(date +%T)"
