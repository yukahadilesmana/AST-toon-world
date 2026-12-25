# Sync antar room

Room 1, 2, dan 3 (sesi cloud milik user) memakai satu skill yang sama lewat branch `claude/room-sync`
di fork GitHub user. User yang minta (24 Des 2026).

## Aturan
1. **Sebelum mulai kerjaan baru** (video atau thumbnail): `bash scripts/sync.sh ambil`, lalu baca panduan baru yang muncul.
2. **Ada yang layak dibagi** (koreksi atau selera user, set / karakter / gerakan baru, perbaikan engine):
   tulis pelajarannya 1–2 baris di `PANDUAN_ROOM1.md`, commit, lalu `bash scripts/sync.sh kirim`. Jangan ditunda.
3. Yang dibagi cuma skill: `engine`, `library`, `scripts`, `references`, file `.md`. Jangan pernah commit
   `projects/`, video, audio, foto kiriman user, atau data pribadi (repo ini publik). Jangan push ke `main`
   atau upstream, jangan bikin PR.
4. **Bentrok:** simpan dua-duanya. Nama yang sudah ada jangan ditimpa; yang baru masuk kasih akhiran
   room (`_r1`, `_r2`, `_r3`). Sesudah menggabung, cek type-check dan 1 gambar sebelum `kirim`.
5. Kalau push ke `claude/room-sync` ditolak, push ke branch room sendiri lalu bilang ke user.

## Sync pertama (room 1 dan room 3)
- `git fetch origin claude/room-sync`, lalu merge ke branch lo. Sesudah itu `scripts/sync.sh` sudah ada.
- Folder skill yang dipakai harus sama isinya dengan clone git (kalau folder skill-nya terpisah, salin hasil merge ke sana).
  Paling gampang: jadikan folder skill itu sendiri clone dari fork user (ganti `.git`-nya, yang lama disimpan), jadi `sync.sh` jalan langsung dari sana.
- Story video **lama** yang mau di-render ulang: `bedulsma gbA gbB gbC gbD topi ustA wasit`, gerakan `doa` `kartu`,
  dan print `retro` punya room 1/3 sekarang berakhiran `_r1`, dan `kits/sekolah` versi lo jadi `kits/sma`.
  Di `kits/podcast4` nama kursinya juga ikut: `topi` jadi `topi_r1`.
  Ganti dulu di story itu, lalu bandingkan 1 gambar sebelum render.
