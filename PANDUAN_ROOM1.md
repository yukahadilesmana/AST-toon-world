# Panduan Room 1 (baca ini dulu sebelum kerja)

Ditulis 23 Des 2026 (ditambah 24 Des: pelajaran dari "Bedul Balapan"), merangkum cara kerja dan selera user di session "room 1", supaya session baru hasilnya sama.
Kalau panduan ini beda dengan `SKILL.md`, ikuti panduan ini. Kalau user minta lain di chat, ikuti user.

## 1. Cara ngobrol
- Bahasa Indonesia santai (gue/lo), jawaban singkat.
- Kasih update pendek tiap mau jalanin sesuatu yang agak lama.
- Ada yang nggak jelas (kata di audio, siapa yang ngomong, logo): tanya dulu, sebut detiknya. Sudah jelas semua: langsung render (storyboard dibuat, dicek sendiri, disetujui sendiri, lalu render).
- Video jadi: langsung kirim. Sesudah itu langsung bikin 3 thumbnail TikTok.

## 2. Gaya video
- 9:16, 1080×1920, 30 fps, HD. **Tanpa blur sama sekali** (dof 0 di semua key kamera).
- Objek dan karakter detail dan bertekstur, garis tegas.
- Warna kulit muka, tangan, dan kaki tiap orang **harus sama**.
- Anatomi wajar: kaki dan lengan nggak boleh kelihatan patah atau nyilang aneh.
- Video podcast: orang dan setup studio dibikin semirip klip aslinya, ditambah adegan animasi dari ceritanya, efek animasi, dan SFX.
- Suara = audio klip kiriman user. Nggak pakai suara AI atau gambar AI. Semua gratis dan lokal.
- Subtitle 1–3 kata, huruf kecil, **persis** yang diucapkan; kata kasar disensor (a***ng).
- Tanpa SFX ketawa (ketawa asli di rekaman dibiarkan).
- Buang: QR code, watermark akun/editor lain yang nempel di klip sumber, overlay donasi, judul/subtitle bawaan editor, watermark "SC: YT Podkesmas".
- Teks bikinan sendiri di set pakai **"yapper studio"** (bukan "gas terus", bukan "setia rahayu").
- Tulis **"finish"**, bukan "finis" (subtitle dan tulisan di set).
- **Cerita harus masuk akal di tempatnya.** Balapan harus keliling satu putaran sirkuit (start, tikungan, lurusan, jembatan, tikungan pasir, finish), jangan di garis start terus.
- **Tangan harus benar-benar memegang bendanya.** Gitar listrik: act `gitaris` (kiri di neck, kanan metik senar). Bendera: act `kibarb` (kepalan di samping kepala, tiang di dalam kepalan). Cek dari dekat sebelum render.
- Logo/merek/tokoh asli hanya kalau user minta. Jangan pakai nama asli sebagai label di layar.
- Tulisan tercetak jangan pernah di-mirror. Nggak ada anak kecil dalam konteks pernikahan.
- **Muka Grind Boys selalu normal, jangan dibuat bonyok** (plester, mata biru, goresan, muka kotor), walaupun rekamannya bilang "babak belur". Di video maupun thumbnail. Capeknya cukup dari pose, keringat, napas, dan bintang di atas kepala.

## 3. Thumbnail TikTok
- 3 konsep, gaya poster film komedi Hollywood: cinematic, elegan, kelihatan mahal, tetap lucu.
- Tulisan cuma yang penting, besar, dan kebaca di HP.
- Aman TikTok (kanvas 1080×1920): teks dan muka di y 240–1500; hindari x>960 pada y 900–1600; ±22% bawah ketutup UI; grid profil memotong y 240–1680.
- Cara bikin: render "plate" karakter/latar dari engine, lalu susun HTML/CSS/SVG → PNG pakai Playwright. Contoh: `scripts/thumbs_contoh/`.

## 4. Sesudah kirim hasil
Ingatkan: download (server sementara); kredit suara (nama file audio kiriman user) dan sumber podcast aslinya; nyalakan upload HD di TikTok.

## 5. Aturan file dan privasi
- Jangan hapus versi lama; nomor versi selalu naik; backup sebelum mengubah file.
- Email pribadi user **jangan pernah** dikirim ke layanan luar atau ditulis di file/commit.

## 6. Teknis (pelajaran dari room 1)
- Set di shell yang sama sebelum `treel.py`:
  `export TOON_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  (kalau nomor folder beda, cek `ls /opt/pw-browsers`).
- Mesin 4 core / 16 GB: render 3 worker, kira-kira 1,1 detik per frame.
- **Memori:** set berat (kits/balapan) makan 3–4,7 GB per renderer, jadi maksimal 3 renderer. Kalau lebih, gambar diam-diam jadi putih lalu hitam tanpa pesan error. Cek tiap potongan (`scripts/check/cek_rusak.py FILE START`), dan jalankan still/tes di samping render lewat `scripts/jaga.py` (berhenti sendiri kalau memori mepet).
- Render penuh: `scripts/render_par.py 3 PROJECT` (12 potongan, disambung, ditambah suara + musik). Contoh antrean potongan kecil: `scripts/render_potongan_contoh.sh`.
- Sambung potongan revisi tanpa encode ulang: `scripts/sambung_p.py LAMA.mp4 START FOLDER_POTONGAN KELUARAN.mp4` (tiap gambar dibandingkan dengan sumbernya). Jam potongan beda-beda bikin durasi salah: `scripts/seragam.py`.
- Still cepat: `engine/stills_par.mjs` (frame pilihan) dan `engine/draf.mjs` (tiap N frame). Rancang kamera drone/kejar-kejaran dulu di peta 2D: `scripts/peta/cam.py`.
- 4K asli: `--scale=2`, sekitar 11–12 detik per frame per renderer (film 84 detik ±2,5–3,5 jam dengan 3 renderer). Kirim HD dulu, 4K hanya kalau user minta.
- Perbaikan sebagian: `scripts/patch_par.py PROJECT OUTDIR a-b,...` lalu `scripts/splice.py PROJECT PATCHDIR OUT.mp4 --verify`.
  Potongan mulai/berakhir di keyframe chunk lama; hard-link chunk lama ke folder hash yang baru.
- Jangan render still 3D atau ekspor poster saat worker video jalan (kehabisan memori).
- Shot pertama tiap beat harus mulai di frame kamera pindah (`span(beat)[0]*30`), bukan `Math.round(t*30)`.
- Aksi guling: `roll` 0,76–1,36 supaya kepala nggak tenggelam. Papan tulisan kasih lebar lebih ±20%. Panah: cek ujungnya kena benda yang dimaksud.
- Cek hasil sebelum kirim: `scripts/check/` (`chunk_sheet.py` frame tiap 0,5 dtk, `runtun.py` frame berurutan di pergantian adegan, `kedip.py` glitch 1 frame, `tiga.py`, `besar.py`, `kembar.py`, `check_av.py` sinkron suara). Loudness sekitar −14 LUFS.
- Sebagian script di `check/` dan `thumbs_contoh/` masih berisi path proyek lama; sesuaikan dulu.
- Katalog karakter: `library/characters/CHARACTERS.md`. Katalog set: `library/environments/ENVIRONMENTS.md`.

## 7. Siapkan session baru
1. Pasang repo ini (branch `claude/room1-animasi`), lalu `ln -sfn <folder repo> ~/.claude/skills/ast-toon-world`.
2. `python3 ~/.claude/skills/ast-toon-world/scripts/treel.py setup`; kalau paket engine belum ada, `setup --install` (±600 MB).
3. Transkripsi di room 1 pakai faster-whisper (model diunduh dari huggingface.co; host ini sudah diizinkan di environment user).

## 8. Room 1, 2, dan 3 sudah digabung (24 Des 2026)
Branch `claude/ustadz-majelis` memuat kerjaan ketiga room. Nama yang bentrok: versi room 1/3 dapat akhiran `_r1`
(karakter `bedulsma gbA gbB gbC gbD topi ustA wasit`, gerakan `doa kartu`, print `retro`); `kits/sekolah` versi mereka jadi `kits/sma`.
Gitar: `strum` = gitar umum (versi room 3), `gitaris` = gitar listrik Bedul di balapan (versi room 1, tangan `petik_r1`).
**Sync antar room: ikuti `SYNC.md`** (ambil sebelum kerja, kirim sesudah ada hal baru).
Video lama room 2 pakai `FEET_AT_ZERO = true` di `takes.ts` supaya kameranya tidak berubah; video baru tidak perlu.
Kalau ganti nama karakter atau gerakan, cari nama lamanya di semua `kits/` juga (poster, kursi, kartu). Cara cepat nemuin yang kelewat: render 3 gambar storyboard video lama di versi lama dan versi gabungan, lalu bandingkan.

## 9. Standar kualitas (wajib, samakan dengan hasil Room 1)
- Patokan: studio `kits/taburai` + karakter `tbA` / `tbB` / `tbC`. Dites 23 Des di session lain: tekstur dan detailnya setara frame Room 1
  (look `lite`, TOD `'day'` bawaan template, `dof: 0` di key kamera).
- Karakter baru: `hd: true` (lapisan lukis `chars/hd*.ts`), rambut bergaris, detail baju, tangan dan sepatu. Kalau duduk, kaki lengkap kelihatan.
- Set baru: tekstur canvas (kain, karpet, dinding, kayu) seperti `kits/taburai/draw.ts`; perabot jangan warna polos rata; poster dan prop detail.
- Belum cukup: set polos, karakter datar tanpa kaki, orang kecil di tengah ruangan kosong.
- Di tes, `--look full` bikin garis dobel tebal di kepala karakter HD berambut panjang; pakai `lite` kecuali sudah dicek.
- Sebelum render penuh: render satu still per adegan, zoom, bandingkan dengan patokan.

## 10. Pelajaran dari video "reuni di warung kopi" (23 Des 2026)
- Posisi di meja podcast: **Bedul di kanan, mantannya di kiri** (permintaan user), di video dan di thumbnail.
- Kata serapan dari bahasa Inggris ditulis pakai ejaan Inggris di subtitle (focus, team, surprise, moment).
- Kamera bebas per adegan (`kam.ts` + tabel `look.ts`): semua set, staging, cahaya, dan kamera baca satu tabel waktu, jadi pindah adegan selalu di frame yang sama.
- Alat cepat di `scripts/cepat/`: `foto.mjs` (still banyak frame, bundle sekali), `render.mjs` (render per 72 frame, 3 browser, 1.800 frame ±35 menit, potongan jadi bisa langsung dicek),
  `cek_potong.py` (sheet + deteksi frame rusak), `cek_akhir.py` (sinkron suara, kedip, frame kosong).
- Lengan tampak depan yang tangannya dekat dada, leher, atau mulut: pakai `siku()` di `rig.tsx`, jangan `armIK` (kelihatan patah).
- Warna yang harus tetap kuat (tulisan emas, hati, spanduk) pakai material tanpa cahaya; tulisan emas di tembok terang butuh papan gelap di belakangnya.
- SFX dan musik: tahan pita 260–4400 Hz waktu orang ngomong (±8 dB), hasil akhir −14 LUFS, lalu transkrip ulang mix-nya buat mastiin semua kata masih kebaca.
- Render di belakang layar kepotong kalau lewat batas waktu bawaan (30 menit): kasih `timeout` paling panjang, dan selalu render per potongan supaya yang sudah jadi nggak hilang.
- Pita atau asap yang "kesedot" ke hidung: kecilin lebarnya sampai hilang, jangan cuma dipendekin (sisa pendeknya jadi bentuk aneh di pipi).
- Sinar lampu sorot ditaruh di belakang papan tulisan, jangan di depannya (tulisan jadi abu-abu).
- Garis tepi rambut HD harus ngikutin bentuk rambut: fungsi rambut manggil `inkEdge(P)` dengan path-nya sendiri. Dulu yang ditebelin lingkaran kepalanya, jadi kelihatan nembus rambut dari belakang (sudah diperbaiki di `hdpaint.ts`, `hdgrind.ts`, `hdcr7.ts`).
- Pose buat poster: act `pipi` (dua tangan nempel di pipi) + ekspresi `teriak` (mulut nganga lebar). Di poster kopi muncrat, mic dipindah rendah ke depan panci (`tanpaMik: 'LR'` + `MikMeja`) supaya muka nggak ketutup.
- Thumbnail gaya poster film komedi: pakai `scripts/thumbs_contoh/poster_alat.py` (judul emas dan putih, mahkota, cipratan kopi, tumpukan koin / biji kopi / hati retak, petir, cek area aman TikTok), `poster_senja.py` (langit biru jadi senja), `poster_pisah.py` (pisahin orang dari latar biar bisa dikasih cahaya tepi). Urutannya: muka besar di atas, judul 2 baris di y 1050 sampai 1500, bagian bawah diisi tumpukan benda yang nyambung sama ceritanya, jangan dibiarin gelap kosong.
- Bintang kilau dan cipratan jangan nutup huruf judul. Tulisan gedung yang kena bayangan diterangin dulu biar kebaca.
- Megang gitar (koreksi user, 24 Des): act `strum` + `guitar: true` sekarang pose gitaris beneran dilihat dari depan: badan gitar di perut, leher gitar naik ke kanan layar, tangan di leher mencengkeram dari bawah (jari di depan leher, jempol nongol di atas), tangan satunya megang pick di atas senar, ada tali gitar. Jangan pernah balik ke pose lama (leher ke kiri, lengan nyilang di dada, siku ke atas). `pointUp: 1` = lagi loncat, `lf` kelipatan 6,4 = pas jreng.
- Kabel gitar di `TembokPunk`: ujungnya (`colok`) harus ikut gitarnya. Buat act `gitaris` pakai `colokGitaris(p, cam)` tiap frame, biar tetap nyolok waktu orangnya loncat.
- Orang megang alat (gitar, mic, HP): atur kamera supaya **kedua tangannya ada di atas subtitle**, dan petir / not / asap nggak nutup tangan, alatnya, atau muka.
- Sebelum kirim, zoom frame pertama tiap adegan dan cek cara tiap orang megang barang; salah pegang di detik pertama langsung kelihatan.
- Orang yang berdiri rapat jangan pakai pose tangan rentang (`pesawat`, `sorak`): tangannya nutupin muka orang di sebelahnya. Buat yang mabuk wangi / kesengsem pakai act `kasmaran` (dua tangan nempel di pipi, badan ngayun pelan, kaki ngegantung).

## 11. Pelajaran dari video "Ronaldo di Tebet" versi HD (24 Des 2026)
- Set baru `kits/tebet` (studio GRIND BALL, stadion final + Euro 2016, lapangan kampung PSPT, truk kampanye) dan orangnya di `chars/hdtebet.ts`: daftar lengkap di `library/`. Penonton stadion dipanggang dulu jadi gambar (`scripts/cepat/bake_penonton.mjs`), jadi 200 orang tetap ringan.
- **Cek kedip sebelum render, 1 detik:** `cd engine && npx tsx --tsconfig src/videos/<slug>/tsconfig.json src/engine/check/loncat.ts`. Nemuin pose / muka / layar yang berubah cuma 1–3 frame sebelum atau sesudah pindah adegan, dan orang atau barang yang loncat. Obatnya: jepit waktu pose ke frame potongannya (fungsi `jepit` di `stage.ts` video ini). Sekarang juga nemuin **badan yang balik arah 1–3 frame** (depan / samping / belakang): arah badan dipilih mesin dari gerakan orangnya, jadi orang yang goyang kiri-kanan bisa berkedip pas balik arah. Obatnya: kasih `view: 'front'` (atau `'side'` + `dir`) di detik itu.
- **Cek kedip sesudah render, dua alat:** `python3 scripts/check/kilat.py DIR|VIDEO` (benda atau warna yang muncul / hilang satu frame, tahan gerakan) dan `python3 scripts/check/kedip_halus.py DIR|VIDEO` (cahaya, tembok, lantai yang kedip halus). Dua-duanya masih nunjuk tangan dan kaki yang cepat: lihat frame-nya, jangan langsung render ulang.
- **Jebakan cahaya di lantai:** bidang cahaya / stiker di lantai atau tembok jangan ikut grup yang goyang (mobil, truk) dan kasih jarak 3–5 cm. Contoh nyata: cahaya sirine di `y 0.012` ikut goyangan ±0.012, pas di titik terbawah dia masuk ke rumput dan hilang satu frame. Render ulang frame-nya sebagai gambar diam: kalau tetap rusak, sumbernya set, bukan kompresi.
- **Perbaikan sebagian:** render ulang potongan yang rusak saja ke `DIR/tambal` (`render.mjs … DIR/tambal 3 72 a-b`), satu adegan penuh dari potongan ke potongan, lalu `scripts/cepat/gabung.py DIR MIX OUT` yang pakai tambalannya. Tiap rentang `a-b` dikerjakan satu worker: pecah jadi beberapa rentang (`765-807,808-850,…`) biar 3 worker kepakai.
- **Ukuran file:** set HD di crf 17 = 25 Mbit/s (270 MB untuk 88 detik). `highlight.py … 48 20` (crf 20) kelihatan sama di HP dan sepertiga lebih kecil.
- **Tokoh thumbnail tanpa render 3D:** `node scripts/thumbs_contoh/tokoh.mjs FOLDER/hero all DAFTAR.ts SLUG FOLDER/fontpkg` menggambar tokoh dan barang langsung dari kode karakter: transparan, 3220 px, 30 gambar dalam 10 detik. Contoh daftar `tokoh_ronaldo_hd.ts`, tata letak `poster_ronaldo_hd.py` (salin jadi `FOLDER/poster.py`), lalu `poster_alat.py FOLDER a b c v1`. Ukur dulu tinggi rambut dan dagu tiap tokoh; judul 900 px lebar, `cx` −24, atas kepala minimal y 290.
- **Lihat gerak sebelum render penuh:** `scripts/cepat/pratinjau.mjs` (tiap 4 frame, seluruh video ±10 menit) + `lembar_gerak.py` (sheet per adegan). Masalah yang cuma kelihatan waktu bergerak: subtitle nutup muka di awal kamera naik, tulisan jam bolak-balik, barang meja terbang ke muka.
- Kamera naik dari bawah (stadion, truk): di frame pertamanya muka orang harus sudah di atas garis subtitle (y 0,70). Kurangi miringnya, jangan geser subtitle.
- Suara: `scripts/cepat/campur.py VOICE SFX OUT -4 8 -14 words.tsv` → efek turun waktu orang ngomong, dan tiap kata minimal 11 dB di atas efek (kata pelan di tengah sorakan tetap jelas).
- Highlight di depan + rewind + PLAY: `scripts/cepat/highlight.py MASTER MIX A B OUT` (A dan B = frame potongan kamera).
- Pose toa pakai `toahd` (muka nggak ketutup corong), orang tergeletak pakai `lie: 1, rebah: .05`, kartu efek yang harus selebar layar pakai `lebar` (meter).

## 12. Pelajaran dari video "Malu sama Haji Bolot" versi HD (24 Des 2026)
- Studio Podcast Seminggu = `kits/taburai` (sofa biru, ON AIR, TV). User lebih suka studio ini daripada studio papan lubang yang lama. Set cerita lain di `kits/bolot`, orangnya di `chars/hdbolot.ts`: daftar lengkap di `library/`.
- **Kalimat sensitif:** user minta bagian itu cuma pakai tanda tanya, jadi dibuat dunia khusus berisi tanda tanya 3D (`TNY`). Jangan pernah digambar harfiah.
- **Satu daftar potongan** (`story/kam.ts`: nama, frame, titik tengah, lebar meter, sudut) dibaca kamera dan staging, jadi pindah tempat selalu jatuh di frame yang sama. Gerak kamera cepat pakai `ease: 'cepat'`, titik tengah boleh fungsi waktu (geser ke jendela pas ada yang lewat).
- **Warna jam (malam, fajar, pagi) harus dipasang saat bahan dibuat**, bukan cuma di loop tiap frame: kalau tidak, frame pertama tiap potongan render warnanya siang dan kelihatan kedip di sambungan. Obatnya `nd()` + `nada()` di `kits/bolot/bolot.tsx`.
- **Adegan ramai di 9:16:** kamera agak dari atas (`el` 13-14), pemeran utama di tengah belakang, orang lain menyebar ke dalam (z), bukan ke samping. Orang tidur atau barang di depan taruh di bawah garis subtitle.
- Isi sepertiga bawah layar dengan barang cerita (ayam, barbel kecil, meja kopi) biar tanahnya nggak kosong.
- Latar yang dekat kamera pakai gambar datar resolusi tinggi, jangan bola langit: bola langit jadi kelihatan blur.
- **`loncat.ts` sekarang juga cek ANGKA:** sudut, ukuran, atau bukaan benda yang melenceng 1-2 frame, paling sering di frame pertama sesudah potongan. Contoh nyata: getaran `exp(-(t - t0) * 6)` kepakai SEBELUM `t0`, kalender miring 95 derajat selama satu frame. Obatnya `t < t0 ? 0 : ...`. Jalankan sebelum render, 1 detik.
- Pose yang mulai tepat di potongan masih bercampur 6 frame dengan pose sebelumnya (tangan bisa hilang di balik badan). Mulai posenya sekitar 0,2 detik SEBELUM potongan kalau orangnya harus langsung siap, dan jangan ganti pose di awal gerakan jatuh.
- Benda yang muter di sekitar kepala: taruh di atas kepala, jangan lewat depan muka.
- Poster: latar kosong = still dari salinan cerita sementara (`engine/src/videos/<slug>_latar`, orang dan efek dikosongkan, subtitle dikosongkan), hapus salinannya sesudahnya. Contoh daftar `tokoh_bolot_hd.ts`, tata letak `poster_bolot_hd.py` (tumpukan barang cerita di bawah = fungsi `tumpuk`).

## 13. Pelajaran dari video podcast sofa lantai "bhap" (25 Des 2026)
- Set dan orangnya: `kits/bhap` + `chars/hdbhap.ts` (studio sofa toska, jalan tol + mobil atap terbuka, minimarket, HP raksasa, pojok bayi, teriakan huruf 3D). Daftar lengkap di `library/`.
- **Waktu kata dari Whisper sering kecepetan 0,3-0,7 detik sesudah jeda.** Kalau dipakai mentah, subtitle dan ledakan muncul duluan dari teriakannya. Jalankan `python3 scripts/check/mulai_kata.py VOICE.wav story/timeline.ts` sebelum bikin staging dan SFX, betulin awal katanya dulu.
- Efek suara teriakan / ledakan paling keras 4-6 dB di atas suara orangnya, jangan lebih: kalau 10 dB, waktu dinormalkan ke -14 LUFS omongannya jadi kecil. Kata yang pelan dinaikkan pelan-pelan per kata (maksimal +6 dB) sebelum di-mix. Minimal 2 dB, rata-rata 12 dB di atas efek + musik.
- User minta potongan (menit sekian sampai sekian): potong dan sambung suaranya dulu, cek sambungannya, baru hitung waktu kata dari suara hasil potongan.
- Kata yang ejaannya ditentukan user (contoh "BHAPPPPP", "VHOOOMB") ditulis persis begitu di subtitle, huruf 3D, dan thumbnail.
- Foto orang yang dikirim user dipakai buat ciri khasnya saja (topi, jaket, kumis, barang yang dipegang), jadi tokoh bola yang ramah. Nama asli jangan ditulis jadi label.
- Orang yang pakai topi atau baju bertulisan jangan di-`flipF` (logo topinya kebalik): pakai act `pointL`.
- Huruf raksasa 3D lebarnya maksimal 86 % layar, kalau lebih huruf terakhirnya kepotong. Tanda tanya 3D: tinggi 0,24-0,3 dan jangan lewat tepi atas.
- Sebelum kirim, lihat semua sheet khusus buat nyari **benda yang nutup muka atau mulut**: bunga, hati, awan bau, badge 99+, dan piala di tangan orang sebelahnya. Bunga di adegan berdua pakai `bungaB` (lewat di belakang kepala), awan bau taruh di sisi yang kosong, piala diturunin (`pointUp` negatif).
- Dunia HP raksasa (`HapeSet`) punya penonton bawaan. Kalau cuma butuh HP-nya: `penonton: false`, kalau nggak ada orang nyasar di pinggir layar.
- Frame terakhir video: semua orang harus utuh di layar dan mukanya kelihatan (jangan pose `tutup`, jangan zoom terlalu dekat).
- Subtitle jangan nimpa tulisan besar di barang (misalnya dus popok): geser barangnya ke bawah garis subtitle.
- Lihat hasil render sambil render masih jalan: `python3 scripts/check/lihat_potongan.py DIR OUT.jpg 196 14 0-419:6`, terus zoom frame yang mencurigakan (`380 6 n1,n2,…`). Sesudah menambal: `batas.py VIDEO n1,n2,…` buat ngecek pinggir tambalannya nggak loncat.
- Poster mobil: orangnya digedein 1,4x dibanding mobilnya (`LOOKS.<id>.scale` di salinan cerita sementara), kamera dari depan samping rendah, jadi muka besar dan lampu + pelek mobil tetap kelihatan di atas judul.
- **Siapa yang ada di adegan = siapa yang lagi ngomong "gue"** (user pernah minta revisi karena ini). Obrolan podcast sering main peran, jadi sebelum bikin adegan cerita lihat klip aslinya per kalimat: `scripts/check/siapa_ngomong.py CLIP TIMELINE.ts OUT.jpg A B STEP COLS --potong … --crop …` (gambar klip + subtitle + nama adegan). Kalau pembawa acara yang niruin salah satu orang, yang digambar orang yang ditiru. Masih ragu: tanya, sebut detiknya.
- Revisi kecil: render cuma adegan yang diminta (`render.mjs … a-b,c-d` ke `vN/tambal`, potongan lama di-hardlink), terus `scripts/check/beda_versi.py LAMA BARU a-b,c-d` buat buktiin bagian lain nggak berubah. Orang diganti = cek lagi rambut panjang di lantai/tumpukan dan pinggir layar.
- Poster baru: bingkai emas ukir, wallpaper, cincin zigzag, tumpukan kubus huruf / dus / asap: `scripts/thumbs_contoh/tokoh_bhap.ts` + `poster_bhap.py`.

## 14. Pelajaran dari video "Wancoy jadi MC" (25 Des 2026)
- Studio lesehan dinding anyaman, panggung festival, backstage, brankas, dan panggung kuis = `kits/mc`, orangnya di `chars/hdmc.ts` + `chars/topengmc.ts` (topeng karet yang bisa dikupas): daftar lengkap di `library/`.
- **Tokoh publik di cerita:** netral dan ramah, cuma main hal yang memang diucapkan di podcast. Nggak ada label nama di layar.
- **Lampu sorot jangan di depan muka:** bidang cahayanya taruh sedikit di belakang orangnya. Di depan, mukanya jadi kuning tembus pandang.
- **Dua permukaan jangan persis di bidang yang sama** (pintu di kusen, papan di meja): di satu sudut kamera barangnya hilang jadi putih. Kasih jarak minimal 2-3 cm.
- **Layar yang ganti gambar** pakai dua kepingan yang jatuh (`Lipat` di `kits/mc/mc.tsx`), bukan dipipihkan: kalau dipipihkan, layarnya kosong gelap 3 frame dan kelihatan kayak kedip.
- Tulisan di layar panggung harus muat di gambar: `pas(n, key)` di `stage.ts` video ini mengecilkan dan menggeser tulisannya sesuai lebar kamera tiap potongan.
- Subtitle ada di y 0,69: angka papan skor, tulisan meja, dan tulisan ledakan jangan di garis itu. Geser titik tengah kameranya di `kam.ts`.
- Lantai harus dipanjangin sampai di belakang kamera, kalau tidak ada garis langit di tepi bawah waktu kamera mundur.
- Cache build Remotion (`engine/node_modules/.cache/webpack`) bisa membengkak sampai 16 GB. Hapus isinya yang lama kalau disk penuh; aman, dibuat ulang otomatis.
- **Tanda baca nyasar di subtitle** ("presiden loh,"): `treel.py timeline` sekarang ngasih tahu kalau ada subtitle yang berakhir koma/titik atau pakai huruf besar. Bersihin di `plan.json` sebelum render.
- Efek kecil di atas kepala (spiral pusing, bintang) jangan nutup huruf di layar panggung: taruh di samping kepala.
- **Poster, orang megang papan:** pakai pose `gotong` lalu tukar gambar kotaknya (`tersangka()` di `tokoh_wancoy_mc.ts`), jangan nempel jari di papan, nanti tangannya jadi empat. Barisan belakang berdiri di undakan (`undak()` di `poster_wancoy_mc.py`), jangan melayang.
- **Poster, latar di samping judul harus polos:** potongan huruf dari kotak atau kaos di belakang judul bikin judulnya susah dibaca. Gelapin latarnya mulai lebih atas, atau tutup celah antar kata.
- **Subtitle kecepetan, benerin sebelum render:** jalankan `scripts/check/mulai_kata.py`, lalu isi `plan.json` → `"mulai": {"70": 24.8}` (nomor kata dari `work/words_index.txt`, detik mulai yang benar). `treel.py timeline` menggeser subtitle dan mulut kata itu, potongan adegannya tetap. Di video ini ada 15 kata yang kecepetan 0,15-0,4 detik dan baru ketahuan sesudah videonya dikirim.
- **Pose `pusing` (dua tangan di kepala) hilang di belakang kepala yang lebar** (`mcW`, `mcWm`): orangnya kelihatan kayak nggak punya tangan. Untuk kepala lebar pakai `pipi` (telapak di pipi, di depan muka).
- **Cek semua pose sekali lihat:** `python3 scripts/check/semua_pose.py projects/<slug> VIDEO` bikin 1 gambar per pose (video ini 113 gambar = 4 lembar). Lembaran tiap 0,5 detik kurang cukup buat nemuin tangan yang hilang.

## 15. Pelajaran dari video "Mangah, nenek paling Birmingham" (25 Des 2026)
- **Aturan user buat Gofar:** pas nggak pakai topi, rambutnya = rambut Bedul (jambul); **tanpa kumis dan tanpa jenggot di semua adegan dan thumbnail**. Noda jelaga di dekat mulut juga kebaca kumis, jadi area mulut harus bersih.
- **Lihat gerakannya dulu sebelum render HD:** `pratinjau.mjs` ukuran 0.3 tiap 4 frame (video 94 detik kira-kira 12 menit) langsung ketahuan 4 salah framing: konde kepotong, tulisan "GEMES!" nutupin logo, orang yang kaget cuma kelihatan setengah, dan adegan lebar yang kelamaan diam.
- **Orang yang bereaksi harus utuh di layar.** Kalau dua orang di satu gambar, hitung lebar layar di jarak orang yang paling dekat kamera, bukan di jarak yang duduk di belakang.
- **Tulisan komik (`kata`) jangan pernah nutupin logo di tembok**, taruh di celah antara logo dan topi.
- Adegan lebar lebih dari 3 detik: mulai dari dua orang yang lagi ngobrol, baru melebar pas semua ketawa.
- `mv()` di `kam.ts` ngembaliin pose, bukan daftar angka. Kalau mau ditumpuk: `const q = mv(...); return mv([q.p, q.l, q.fov, q.roll], ...)`. Kalau lupa, SEMUA foto dan render gagal walau framenya bukan di adegan itu.
- Benda di dalam set yang digeser (`<group position>`) pakai x lokal, bukan x dunia. `smooth()` di hdgrind nggak buka garis baru sendiri: pakai `halus` atau panggil `beginPath` dulu.
- **Suara:** musik -14 dB, efek -4 dB, bed turun 6 dB pas orang ngomong = kata paling lemah masih 7 dB di atas bed, rata-rata 17 dB.
- **Thumbnail:** muka raksasa digambar sendiri dengan `globalThis.TEXK = 2` (tekstur 2x lebih halus, jadi nggak blur). Mata muka raksasa diarahkan ke tokoh kecilnya (`look: -0.75`), badan raksasanya digelapin, tokoh kecil dikasih lampu lantai. Kaki orang di belakang ditutup gumpalan asap biar nggak kelihatan melayang. Percikan api jangan kena muka (`bara(..., jauh=)`). Karung pasir harus lonjong dan ada kuping karungnya, kalau kotak kelihatan kayak kursi bioskop. Latar kosong: `scripts/thumbs_contoh/latar_kosong.sh`. Contoh: `tokoh_mangah.ts` + `poster_mangah.py`.
- **Limit 5 jam:** user minta kerjaan lanjut sendiri begitu limit reset. Pasang jadwal tiap jam ke room itu (`create_trigger`, `0 * * * *`), isi pesannya "lanjutin kerjaan yang belum kelar, jangan ulang yang udah jadi", dan matikan (`enabled: false`) begitu semua hasil terkirim.
- **Barang di tangan harus digenggam.** Pose kaget/angkat bahu bikin telapak kebuka, jadi barang properti `gm...` melayang di bawahnya. Sekarang rig otomatis ngepalin tangan kanan kalau pegang properti `gm...`. Habis render selalu zoom tangan yang pegang barang (potong 700x560 px dari HD), di lembar kecil nggak kelihatan.
- `scripts/check/check_av.py VIDEO` sekarang ambil suara dari `assets/voice.wav` proyek videonya sendiri (dulu selalu proyek Wancoy, jadi angka sinkronnya ngaco). Hasil bener = 0,0 ms di enam titik.
- Perbaikan pendek: `render.mjs SLUG DIR/tambal 3 72 a-b,c-d` (48 frame = 1 menit), lalu cek frame terakhir sebelum potongan adegan, karena batasnya sering geser satu frame dari detik x 30.
- **Omongan asal bunyi jangan ditulis tebakannya.** Revisi user (v2 Mangah): subtitle "wuliok" dan "malamaranna" dihapus karena beda dari suara aslinya. Kalau nggak kedengeran jelas: kosongin subtitle-nya (hapus barisnya di `plan.json` lalu `treel.py timeline`; mulut tetap gerak karena ikut WORDS, bukan CAPS), atau pakai simbol kalau user setuju.

## 16. Pelajaran dari video "supir taksi ternyata manager" (25 Des 2026)
- **Yang ditegur user:** (1) karakter pencerita di luar set podcast harus pakai tampilan yang user udah kenal (rambut botak fade, tanpa sorban). Aksesori podcast cuma dipakai di set podcast, termasuk di thumbnail. (2) Kaki orang duduk di sofa aneh. Sarung = satu tabung kain nutup dua lutut, dua kaki napak di lantai. Bandingin selalu sama klip aslinya sebelum storyboard, dan kalau ketemu salah di satu orang, cek semua orang yang duduk.
- **Kalau kena limit 5 jam** user minta lanjut otomatis: pasang jadwal per jam ke sesi ini, hapus setelah semuanya terkirim.
- Mobil yang diminta "detail dari atas, bawah, kanan, kiri" harus punya kolong beneran dan satu shot dari bawah (loncat polisi tidur) biar kelihatan.
- Hotel mewah: `kits/taksi/hotel.tsx`. Dari jauh pun kasih halaman, lampu, dan palem; depan kosong bikin murahan.
- Benda yang tumbuh dari muka (hidung bohong) jangan nutup mata atau pipi orang sebelah: tumbuh dari samping muka, lewat di bawah kacamata dan di atas mulut. Di poster pakai kepala tampak samping.
- Uang, kertas, dan pecahan kaca terbang rendah atau ke luar, jangan lewat depan muka.
- Benda yang nempel di muka (hidung, janggut, kacamata) dilukis datar segaya mukanya (`hidungP`), bukan bola/silinder 3D: garis luarnya jadi sama tebal dan nggak kelihatan tempelan.
- Gambar di dalam balon pikiran, plang, dan kartu dicek dari dekat ukuran penuh (pernah ada cincin putih motong tulisan). Huruf besar yang terbang mulai dari atas kepala, bukan dari depan muka.
- Pose tangan yang nutup mata di satu dua frame (facepalm waktu marah) ganti `pusing` (tangan di samping kepala), atau `gaze: 'cam'` kalau tangannya di pipi.
- **Orang makan nasi pakai act `suap`** (user negur: "tangan karakternya pas makan aneh, ga normal kayak orang makan"). Tangan kanannya sendiri megang sendok (kiri layar), tangan kiri nyangga piring dari bawah dengan jempol di bibir piring, siku di sisi masing-masing, lengan jangan nyilang. Sendok beneran masuk mulut: ambil nasi, angkat, mangap, sendok di mulut tertutup, sendok keluar kosong, ngunyah. Piring dan sendok digambar act-nya sendiri, jadi `prop`/`propL` nggak perlu.
  - `pointUp` 0..1 = fase dari cerita (0,5 = sendok di mulut), contoh: `const SUAP = (tb, P = 2.1) => ({sit: true, act: 'suap', pointUp: 0.0001 + 0.9998 * ((((t - tb) / P + 0.5) % 1 + 1) % 1)})`. Atur `tb` supaya suapannya jatuh di shot dekat. Dua orang semeja jangan barengan.
  - Kaget di tengah makan: `pointUp: 1 + fase` dan `lf` = frame sejak kaget. Sendok dan piring tetap dipegang, jangan ganti act, nanti piringnya hilang.
  - Act `makan` yang lama (mangkok + sumpit, lengan nyilang) jangan dipakai lagi buat orang tampak depan.
  - Orang yang makan sikutnya makan tempat: orang di sebelahnya pakai gestur sempit (`shrug` + `pointUp: 1`), biar tangannya nggak ketutup sikut.
- Suara asli yang pelan: naikin per kata (sampai 11 dB) dan turunin efek di detik itu. `cek_bunyi` = selisih suara lawan efek per kata, minimal 4 dB.
- Poster dari taksi: foto 3D di bola hijau (`sphereGeometry` + `BackSide`), potong pakai `scripts/thumbs_contoh/nyamar_key.py`, orangnya dari `poster_taksi.ts`.

## 17. Pelajaran dari video "seafood Bali" (26 Des 2026)
- **Tangan harus kayak manusia: ada sikunya** (user negur: "gaada sikunya, ukurannya aneh, bentuknya aneh"). Lengan satu pita melengkung jangan dipakai buat orang podcast. Pakai `lentur` (dua tulang, siku bulat, lipatan di siku): lengan atas .22 m, lengan bawah .21 m, telapak normal.
- **Tangan jangan ngumpet setengah di balik kepala.** Yang kelihatan tinggal siku, jadi kayak buntung. Kalau dekat kepala: taruh di depan muka, atau geser keluar (x >= .35).
- **Orang berjajar jangan semua buka tangan lebar.** Tangannya numpuk di belakang tangan sebelahnya. Kasih gaya beda-beda: satu angkat tangan, satu pegang topi, satu pegang dagu. Orang rambut panjang yang sorak: tangan bentuk V lebar (`baSorak` + `pointUp: 2`), kalau sempit ketutup rambut.
- **Kaki sila** (user negur: "kayak bukan orang duduk bersila"): lutut kebuka ke samping dan rendah, tulang kering nyilang di tengah, telapak di bawah lutut seberangnya, tangan di lutut. Contoh jadi: `silaBL` di `chars/hdbali.ts`. Cek HD dekat sebelum render, jangan cuma di lembar kecil.
- Orang berkumis yang teriak pakai mulut `teriakK` (mulai di bawah kumis). Nambah orang berkumis baru = tambahin di `mulutK`.
- Orang/monyet di tangga: kaki ikut garis ujung anak tangga, jangan rata-rata dua anak tangga (kakinya tenggelam).
- Subtitle jangan nutup mulut: orang berdiri di depan toko, arahkan kamera ke y 1,6.
- Gambar tempel (udang, kartu) kasih kanvas lebih: antena udang pernah kepotong datar di tepi kanvas.
- Kata yang nggak kedengeran jelas: user minta dikosongin, animasi tetap jalan.
- Sebelum render penuh, gambar semua pose tiap orang di 2-3 fase gerak (`scripts/thumbs_contoh/tokoh.mjs`, 25 detik buat 30 gambar). Pose yang bagus di satu fase bisa jelek di fase lain.
- **Ketemu cacat pas render jalan:** `scripts/cepat/jeda.sh STOP SLUG` (render berhenti sementara, nggak hilang), cek semua adegan sisa sekaligus pakai 4 pekerja foto, benerin, `CONT`, lalu sisanya dirender dari versi baru. `scripts/check/ambil.sh` = ambil frame ukuran penuh dari potongan yang udah jadi.
- Kain/tirai yang jatuh di depan orang: jangan nerima bayangan (`receiveShadow` mati). Bayangan tangan orang kelihatan kayak noda gelap 2 frame.
- Nambal beberapa frame pas render utama hampir kelar: jalanin `render.mjs` kedua dengan 1 pekerja ke folder lain, hasilnya taruh di `tambal/`. Nggak nambah waktu tunggu.
- **Transisi antar scene: jangan nyapu layar** (ombak, kain, tirai, buka lembar). User pusing: "kayak buka lembar buku, apus aja". Dia mau potongan biasa tapi tetap halus. Pakai larut pendek `engine/render/larut.tsx`: pindah tempat 10 frame, tempat sama 4 frame (lebih panjang bikin muka dobel). Subtitle tetap tajam karena larutnya di bawah subtitle. Suara "wuss" pergantian scene juga nggak dipakai.
- **Transisi campur, jangan halus semua** (user, setelah oke sama versi halusnya: "ga mesti selalu smooth, kalo lagi punchline atau momen lucu pake transisi kayak sebelum-sebelumnya"). Aturannya:
  - Ganti scene biasa (cerita jalan, pindah tempat): larut halus.
  - Punchline, reaksi kaget, dan momen lucu: potongan langsung pas di katanya, kayak video Mangah, Nyamar, Grind Boys, Balapan. Boleh ditambah kilat putih singkat (`FLASHES` di `takes.ts`, a 0,2-0,5) atau zoom cepat.
  - Tetap nggak ada sapuan layar (ombak, kain, tirai), termasuk pas punchline.
  - Di `SAMBUNG` (`set.tsx`): angka 5 = larut, 0 = potongan langsung. Tandain punchline-nya pas bikin daftar adegan, sebelum render.
- Cara pasang larut: foto dua sisi tiap potongan tanpa subtitle (`TOON_CAP=0 node ../scripts/cepat/foto.mjs SLUG public/SLUG/sambung 1 c-1,c,... 4`), pasang `Hud` di `set.tsx` (contoh di kepala `larut.tsx`), render ulang cuma frame di sekitar potongan.
- `gabung.py` sekarang kuat puluhan tambalan sekaligus, tambalan paling baru yang menang.
- **Kamera juga harus smooth:** getaran kamera kecil dan pendek (0,02-0,03 m, reda cepat), kamera maju ke muka minimal 0,5 detik. Ngeceknya pakai angka: `scripts/check/gerak.py VIDEO` (seberapa jauh gambar geser per frame). Versi yang bikin pusing punya 69 frame dengan perubahan di atas 50, versi halus 0.

## 18. Pelajaran dari video "Wancoy dikasih duit" (26 Des 2026)
Kit `kits/duit/` (jalan depan rumah no. 28, loket gajian, laut di dalam saku, kantong celana raksasa), tokoh `dtW / dtR / dtG`, polah `chars/polahduit.ts`. Transisi campur (18 larut, 13 potongan langsung) langsung dari versi pertama.
- **Duduk sila, bentuk yang user bilang "udah bener":** satu kaki utuh dari paha sampai sepatu, baju jatuh di depan paha, tulang kering nyilang. **Telapak kaki nggak napak:** sepatu rebah di sisi luarnya, tali sepatu ngadep penonton, sol ngadep ke luar. Yang nempel lantai cuma pinggir sepatu. Contoh jadi: `silaBL` + `sepatuRebah` di `chars/hdbali.ts`. Jangan diubah lagi.
- **Tangan harus kelihatan megang bendanya.** Tali tambang yang ujungnya nggak di kepalan kelihatan aneh: mending orangnya megang barangnya langsung (`dtTarik` dengan |pointUp| 1..2). Dorong motor dari belakang: `act 'dorong', pointUp: 1` (dua tangan nempel di jok, naik-turun jalannya diperkecil). Cek HD dekat di tiap adegan yang ada pegang-pegangannya.
- Orang yang berdiri di depan benda tinggi: kasih peti (`besar.peti`, `PETI`) biar mukanya di atas subtitle.
- Subtitle ada di 70 % tinggi gambar. Dagu, mulut, dan tulisan surat harus di luar area itu.
- **Kata komik muncul 1,3 x lebih gede pas frame pertama** (setengah lebar = 1,3 x W). Syarat muat: x + 1,3 x W ≤ 0,95. Kalau lebih, hurufnya kepotong 1 frame di pinggir.
- Sinar lampu/hujan duit yang terang taruh di BELAKANG orang. Di depan bikin mukanya pucat.
- Tulisan di benda yang dipegang (surat, duit): geser dari jempol, cap jangan nutup tulisan.
- Duit yang masuk kantong: gelombangnya kecil (bend ≤ 0,35), kalau lebih dia nembus kain.
- Preview gerak (`pratinjau.mjs`) kelamaan buat set seberat ini. Yang lebih cepat dan cukup: foto semua adegan + foto dua sisi tiap potongan, terus tonton potongan HD-nya sambil render jalan (`lihat_potongan.py`).
- Preview dan foto ninggalin folder `/tmp/remotion-webpack-bundle-*` (0,6-0,8 GB per biji). Hapus punya sendiri sebelum render, biar disk nggak penuh.
- Thumbnail: `poster_duit.py` + `tokoh_duit.ts`. Kantong bermuka (`kt*b` belakang, `kt*d` depan) dipisah dua lapis, jadi duit sama orang bisa "masuk" ke mulutnya. `latar_kosong.sh` sekarang nemu sendiri daftar efek cerita mana pun.
- **Bayangan di bawah badan getar tipis** = bayangan bulat tokoh dan karpet sama-sama di tinggi 6 mm (rebutan tempat). Bayangan tokoh yang duduk sila sekarang di 12 mm, yang berdiri tetap 6 mm (`rig.tsx`, dua-duanya). Set baru: karpet tempat orang duduk jangan di 0,010-0,014, karpet tempat orang berdiri jangan di 0,004-0,008. `kedip_halus.py` sekarang nyebut duluan tempat yang getar berulang; jalanin di 2-3 potongan HD PERTAMA, jangan nunggu semua render selesai (di sini baru ketauan di akhir, jadi render ulang 1.259 frame).

## 19. Pelajaran dari video "stadion bola + motor bebek" (26 Des 2026)
- **User lihat semua gambar tes, bukan cuma hasil akhir.** Jangan pakai nama contoh ("KAPTEN", "KIPER") di punggung jersey: dia langsung negur. Isi nama dan nomor asli dari awal (`isiNama(LOOKS, NAMA)`, `story/nama.ts`), cek nomornya lewat pencarian, dan kasih sumbernya di laporan. File nama nggak pernah masuk repo.
- Klub, stadion, atau motor asli yang diminta user: cari dulu (warna, tulisan, bagian khas dari tiap sisi), bikin gambar tes tiap sisi, baru dipakai di cerita. Yang nggak ketemu fotonya: bilang terus terang, bikin dari spesifikasi, dan tawarin user kirim foto.
- **Penonton:** puluhan ribu orang = gambar jadi (`scripts/cepat/bake_tribun.mjs`), baris depan orang beneran (`FansHD`). Barang di dalam set wajib di grup yang digeser ke titik set (`<group position={[OTX, 0, 0]}>`), kalau nggak baris depannya kosong.
- **Debu lari:** gumpalan krem bersih (`debuR`), jangan banyak bulatan kecil (kelihatan kayak popcorn). Muka orang yang jatuh harus di atas garis subtitle.
- **Hujan:** selalu kasih `cam={cam}` ke `Hujan`. Tetes yang lewat persis depan kamera kelihatan sebagai garis putih yang kedip satu frame (ketemu pakai `scripts/check/kilat.py`).
- Benda yang dilempar atau jatuh jangan lewat depan muka: geser orangnya ke samping, jatuhin bendanya di depan sisi lain.
- **Nama ekspresi jangan dipaksa `as Expr`.** Satu nama salah bikin render mati di tengah, dan pemeriksa tipe nggak nangkap.
- Pose di potongan tengah kalimat mulai 1 frame setelah waktunya (`C1`): tulis 28,23, bukan 28,2. Kalau nggak, posenya kedip 1 frame sebelum potongan. Ngeceknya: `engine/src/engine/check/loncat.ts`.
- Preview seluruh video dulu (tiap 4 frame, skala 0,3, sekitar 8 menit), lihat semua lembarnya, baru foto larut dan render penuh. Semua cacat ketemu sebelum render sejam.
- **Suara:** alat bunyi lengkap ada di `scripts/audio_contoh/komedi/bunyi_alat.py` (stadion, peluit, bedug, hujan, motor, tepok jidat massal, band kecil). Patokan yang udah diterima user: suara rekaman 11-12 LU di atas efek dan 18-22 LU di atas musik.
- **Muka bonyok ditolak user** ("normal aja"), jadi versi berplester dari orang-orang ini udah dihapus dari engine. Aturannya di bagian 2. Konfeti juga jangan lewat depan muka: serpihan pink atau merah di pipi kelihatan kayak plester. Taruh semua konfeti di belakang orang (`p` z negatif, `w`, `h`, dan `k` digedein).
- **Sesudah revisi, buktiin cuma yang diminta yang berubah:** `scripts/check/beda_versi.py LAMA.mp4 BARU.mp4 a-b,c-d` (frame mana) dan `scripts/check/beda_tempat.py LAMA.mp4 FOLDER_POTONGAN OUT.jpg f1,f2` (bagian gambar mana; putih = berubah).
- **Thumbnail:** orang di atas motor dipotong pakai `kunci_bw.py` (tembok hitam lawan tembok putih, semua warna aman). Dua muka besar lebih kuat dari tiga. Barang utama cerita (motor) jangan ketutup judul: judulnya taruh di atas.

## 20. Film horor sinematik: jalur baru, bukan toon (27 Des 2026)

Jalur kedua di skill ini: orang, tangan, hantu dan kamar yang kelihatan nyata, hitam putih + aksen merah. Dipakai buat horor / thriller pendek 9:16. Jalur toon lama nggak berubah.

**Bagian-bagiannya**
- `engine/src/film.ts` = pintu masuk sendiri. Render dan foto: `TOON_ENTRY=src/film.ts node scripts/cepat/render.mjs SLUG OUT 3 96` (jalur toon tetap tanpa variabel itu).
- `engine/src/engine/film/`: `muat` (mesh + morph + tekstur), `bahan` (kulit, rambut, gigi, benda), `Film` (render per frame, glow, grading, vinyet merah, glitch), `tokoh` (kepala bisa berekspresi), `hp` (HP dengan aplikasi yang digambar), `kamar` (kamar tidur, jam digital, lekukan kasur, 3 lampu).
- `scripts/sinema/`: pembuat mesh. Data manusianya MakeHuman (CC0). Contoh cerita lengkap: `scripts/sinema/contoh/film_contoh.tsx`. Contoh suara: `scripts/audio_contoh/horor_bunyi.py` + `horor_master.py`.
- Hasil mesh dan tekstur (226 MB) NGGAK ada di GitHub. Bikin ulang (sekitar 10 menit): clone MakeHuman, set `MH`, `pip install embreex trimesh numba scikit-image scipy`, lalu di `scripts/sinema`: `python3 tekstur.py; python3 tokoh.py korban; python3 tokoh.py hantu; python3 tangan.py; python3 kamar.py; python3 tidur.py badan; python3 tidur.py miring; python3 tidur.py lurus; python3 tidur.py pak`.

**Pelajaran**
- **Pantulan:** jangan cermin lewat matriks kamera, arah cahaya di kulit kebalik dan muka jadi item. Render biasa ke target, terus balik koordinat x waktu dibaca di layar HP.
- **Hantu di belakang bahu:** geser 22 cm ke samping dan 15 cm ke belakang, satu lampu sempit (sudut 0.17) per muka, badan dibiarin gelap. Kalau lampunya lebar, potongan kaos di bahu kelihatan sobek.
- **Bibir:** mesh dasarnya sedikit kebuka. Mulut nutup = `buka: -0.2`. Gigi yang ngintip pas tidur atau nahan napas langsung kelihatan aneh.
- **Selimut:** simulasi kain bebas gampang meledak atau tembus. Yang jalan: tenda dari peta tinggi badan (`selubung`), diendapin 40 langkah (`settle`), terus diangkat di tempat badan masih nembus (`angkat`). Kaki yang tegak bikin menara, jadi pendekin dulu.
- **Gelap tapi kebaca:** muka sekitar 90-120 dari 255, latar 5-25. Terangin lewat `C.gain`, bukan exposure, biar item tetap item. Foto kecil selalu kelihatan lebih gelap dari video aslinya.
- **Subtitle:** jangan nabrak tombol play atau baris daftar di aplikasi. Taruh di sela-selanya (`CY`) dan kasih bayangan bulat hitam tipis.
- **Jumpscare:** ukur mulai katanya dari gelombang suara, bukan dari catatan waktu per kata (di sini telat 0,3 detik). Gambar, sting dan kata harus di frame yang sama. Sedetik sebelumnya beneran sunyi, napas rekaman ikut dimatiin.
- **Suara:** drone 40 Hz nggak kedengeran di HP. Tambah nada 160-400 Hz dan ukur ulang lapisan di atas 180 Hz. Detak jantung butuh ketukan 110-230 Hz.
- **Kain biar keliatan HD:** tenunan halus aja hilang di gambar lebar dan jadi kayak blur. Kasih pola tegas (kotak-kotak, `tekstur.selimut`), arah teksturnya ikut grid kain, bukan panjang lipatan (polanya melintir).
- **Kasur amblas:** `Kamar.lekukan` terima beberapa titik beban sekaligus. Kameranya di atas selimut, liat ke ujung kaki yang kosong, terus titik kedua muncul lebih deket ke kamera. Dari sudut rendah lekukannya nggak keliatan.
- **Grading akhir:** kurva ffmpeg yang naikin abu-abu gelap (0.10 ke 0.125, 0.20 ke 0.31, 0.35 ke 0.50) bikin kebaca di HP. Matiin di jumpscare biar kulitnya nggak putih rata.
- **Render tambalan:** satu rentang = satu potongan. Pecah rentang panjang sendiri (100 frame) biar semua pekerja kepake.
- `SpotLight` pertama pakai peta bayangan 4096 (garis cahaya jendela tajam), dua lainnya 2048.
