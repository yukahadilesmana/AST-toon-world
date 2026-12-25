#!/usr/bin/env python3
"""jaga.py CMD...: run a side job, and stop only that job when memory gets tight (the renders go on)"""
import os, signal, subprocess, sys, time
from pathlib import Path
G = Path('/sys/fs/cgroup/memory' + [l.split(':')[2] for l in Path('/proc/self/cgroup').read_text().splitlines() if ':memory:' in l][0].strip())
def rss(): s = dict(l.split() for l in (G / 'memory.stat').read_text().splitlines()); return (int(s['total_rss']) + int(s.get('total_shmem', 0))) / 1048576
def anak(pid):
    ch = {}
    for d in Path('/proc').iterdir():
        if d.name.isdigit():
            try: t = (d / 'stat').read_text(); ch.setdefault(int(t.rsplit(')', 1)[1].split()[1]), []).append(int(d.name))
            except OSError: pass
    out, q = [], [pid]
    while q: p = q.pop(); out.append(p); q += ch.get(p, [])
    return out
p = subprocess.Popen(sys.argv[1:]); top = 0
while p.poll() is None:
    m = rss(); top = max(top, m)
    if m > 12600:
        for q in reversed(anak(p.pid)):
            try: os.kill(q, signal.SIGKILL)
            except OSError: pass
        p.wait(); sys.exit(f'STOPPED: memory {m:.0f} MB')
    time.sleep(0.3)
print(f'top memory {top:.0f} MB'); sys.exit(p.returncode)
