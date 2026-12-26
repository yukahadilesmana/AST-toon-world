#!/bin/bash
# latar_kosong.sh STORY_DIR OUTDIR FRAMES [SCALE 1] [CAMS.json]
# Backgrounds for a poster: the sets of a story without people, effects and captions, photographed from poster cameras.
#   FRAMES     "60,1950,2500": one frame of every shot that is wanted
#   CAMS.json  {"bham": "() => ({p: [XB, 0.95, 1.6], l: [XB, 2.75, -9], fov: 46})", ...}: the new camera of a shot in kam.ts
# Works for stories built like podcast_mangah (stage.ts ends with "return {people: P, ...", effects in bp.fx, one camera line per shot in kam.ts). The story folder itself is never changed.
export TOON_BROWSER=${TOON_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
E=$(cd "$(dirname "$0")/../../engine" && pwd); N=latar_kosong_tmp; S=$E/src/videos/$N; rm -rf "$S"; cp -r "$1" "$S"
python3 - "$S" "$5" <<'PY'
import json, re, sys
S, cams = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''
p = S + '/timeline.ts'; s = open(p).read()
s = re.sub(r'export const CAPS: \[number, number\]\[\] = .*', 'export const CAPS: [number, number][] = [[0, 0]];', s); s = re.sub(r'export const CAP_TEXT: string\[\] = .*', 'export const CAP_TEXT: string[] = [" "];', s); open(p, 'w').write(s)
p = S + '/stage.ts'; s = open(p).read(); a = '  return {people: P,'; assert s.count(a) == 1, 'stage.ts has no single "return {people: P,"'
m = re.search(r'(\w+(?:\.\w+)*\.fx)\.push\(', s); fx = m.group(1) if m else 'bp.fx'  # the list the story pushes its effects into
open(p, 'w').write(s.replace(a, f'  P.length = 0; {fx}.length = 0; return {{people: P,'))
if cams:
    p = S + '/kam.ts'; s = open(p).read()
    for k, v in json.load(open(cams)).items(): i = s.index(f'  {k}: ('); j = s.index('\n', i); s = s[:i] + f'  {k}: {v},' + s[j:]
    open(p, 'w').write(s)
PY
mkdir -p "$2"; O=$(cd "$2" && pwd); cd "$E" && node ../scripts/cepat/foto.mjs $N "$O" "${4:-1}" "$3" 1 | tail -3; rm -rf "$S"
