#!/usr/bin/env bash
# Share the skill between this user's rooms through one branch. See ../SYNC.md.
#   sync.sh ambil   before new work: bring in what the other rooms added
#   sync.sh kirim   after committing something: give it to the other rooms
set -euo pipefail
B=claude/room-sync
cd "$(dirname "$(readlink -f "$0")")/.."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "Folder ini bukan clone git. Jalankan dari clone repo (lihat SYNC.md)."; exit 2; }

ambil() {
  git fetch -q origin "+refs/heads/$B:refs/remotes/origin/$B" 2>/dev/null || { echo "Gagal ambil $B dari GitHub."; exit 1; }
  if git merge-base --is-ancestor "origin/$B" HEAD; then echo "Sudah paling baru."; return 0; fi
  echo "Baru dari room lain:"; git log --no-merges -n 20 --format='  - %s' "HEAD..origin/$B"
  new=$(git diff "HEAD...origin/$B" -- PANDUAN_ROOM1.md | grep -E '^\+([^+]|$)' | cut -c2- || true)
  [ -z "$new" ] || printf '\nPanduan baru (baca):\n%s\n' "$new"
  git diff --quiet "HEAD...origin/$B" -- engine/package.json || echo "Paket engine berubah: jalankan (cd engine && npm install)."
  if git merge-base --is-ancestor HEAD "origin/$B"; then git merge -q --ff-only "origin/$B"; return 0; fi
  if git merge -q --no-ff --no-commit "origin/$B"; then echo "Tergabung. Commit dulu (git commit), lalu lanjut."
  else echo "Bentrok, selesaikan lalu commit (simpan dua-duanya, lihat SYNC.md):"; git diff --name-only --diff-filter=U; fi
  exit 3
}

kirim() {
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Masih ada perubahan yang belum di-commit. Commit dulu."; exit 1; }
  ambil
  bad=$(git diff --name-only --diff-filter=AMR "origin/$B...HEAD" | grep -iE '^projects/|\.(mp4|mov|mp3|wav|m4a|aac|ogg|heic|jpe?g|png|webp)$' | grep -vE '^(engine/public/kit_|examples/)' || true)
  [ -z "$bad" ] || { printf 'Ditahan, ini nggak boleh ikut (proyek atau media pribadi):\n%s\n' "$bad"; exit 1; }
  added=$(git log -p --no-merges "origin/$B..HEAD" | grep -E '^\+' || true)
  if grep -qE '[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|icloud)\.|gh[pousr]_[A-Za-z0-9]{20}|sk-[A-Za-z0-9_-]{20}|AKIA[A-Z0-9]{12}|BEGIN [A-Z ]*PRIVATE KEY' <<<"$added"; then
    echo "Ditahan: ada email atau kunci rahasia di perubahan."; exit 1
  fi
  git push -q origin "HEAD:refs/heads/$B"
  echo "Terkirim ke $B."
}

case "${1:-}" in
  ambil) ambil ;;
  kirim) kirim ;;
  *) echo "Pakai: sync.sh ambil | kirim"; exit 2 ;;
esac
