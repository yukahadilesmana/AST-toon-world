# Agent instructions (Claude Code)

**User pasted this repo's GitHub link and asked to install it?** Follow `INSTALL_FOR_AI.md` step by step (ask before installing any program), then tell them to open a new chat and type `/ast-toon-world`.

Claude Code loads `SKILL.md` automatically once this folder is installed as a skill (`python3 install.py claude`).
If you opened this folder directly: this is the **ast-toon-world** skill (9:16 toon-world story reels with white ball-head characters, made from the user's own voice-over; three.js + Remotion, free and local). When the user asks for such a reel, **read `SKILL.md` and follow it exactly**. In short: setup check → 7 start questions → script (wait for OK) → their own voice → plan → check → **storyboard, then STOP for their OK** → approve → render → sheets.

Never generate a voice, never render without an approved storyboard, free and local only, never name or copy the channel this style was studied from.

**Session baru untuk user ini:** baca `PANDUAN_ROOM1.md` dulu (gaya, selera, dan pelajaran teknis user).
Tambahan dari room 2 (berlaku juga):
- Thumbnail selalu 3 opsi; tulisan sedikit dan besar (yang kecil tidak terbaca di TikTok); wajah + teks di y 290-1500 (grid profil 3:4).
- Sebelum kirim video: lihat semua sheet, cek kedip satu frame, cek sambungan potongan, cek loudness. Jangan sampai user minta revisi karena glitch.
- Kuota token user terbatas: kerja hemat, laporan singkat.
- Nama yang sudah dipakai video di branch ini tetap; versi room 1/3 yang namanya sama pakai akhiran `_r1` (karakter `bedulsma gbA gbB gbC gbD topi ustA wasit`, gerakan `doa kartu`, motif `retro`), dan set SMA mereka ada di `kits/sma`. Opsi karakter lama di sini: `limbCol`, `watchCol`, `phonesCol` (`limbs`, `watch`, `phones` milik versi HD).
- Video yang dibuat sebelum gabungan room 1/3 (24 Des 2026) punya `export const FEET_AT_ZERO = true;` di `story/takes.ts`: jangan dihapus (kamera jadi beda). Video baru tidak pakai.
