#!/bin/bash
# uji4k_laju.sh A-B NAME: speed of a real 4K render (scale 2)
export TOON_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell VIDEO=bedul_balapan REMOTION_LOOK=lite
cd /root/AI-Skills/ast-toon-world/engine; npx remotion render /home/user/bedul-balapan/work/v2/bundle2 Video /tmp/pk/uji4k_$2.mp4 --codec h264 --crf 18 --image-format png --concurrency 1 --scale=2 --timeout=240000 --frames=$1 --browser-executable $TOON_BROWSER 2>&1 | tr '\r' '\n' | while read -r l; do case "$l" in *Rendered*|*rror*) echo "$(date +%s) $l";; esac; done > /tmp/pk/uji4k_$2.log
