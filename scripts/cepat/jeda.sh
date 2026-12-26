#!/bin/bash
# jeda.sh STOP|CONT SLUG: pause / resume a running render.mjs of SLUG (that render and its children only), e.g. to use all cores for a round of stills.
# Finish early without losing the pieces in progress: put empty files with the names of the later pieces in the output folder (render.mjs skips names that exist),
# resume, and start the corrected story in a second folder with ranges. Delete the empty files before gabung.py.
[ -z "$2" ] && { echo "jeda.sh STOP|CONT SLUG"; exit 1; }
for R in $(pgrep -f "cepat/render.mjs $2 "); do A="$R"; Q="$R"; while [ -n "$Q" ]; do N=""; for p in $Q; do N="$N $(pgrep -P "$p" | tr '\n' ' ')"; done; Q=$(echo $N); A="$A $Q"; done; kill -"$1" $A 2>/dev/null; echo "$1 $(echo $A | wc -w) processes"; done
