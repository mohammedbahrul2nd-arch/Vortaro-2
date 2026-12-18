# Temuan & rancangan — perombakan Pustaka Reading/Listening (menuju 8.3.0)

Hasil pengerjaan 1 (riset saja, kode aplikasi TIDAK diubah). Baseline: `node tests/jalankan.js` → **63 tes lulus**.
Cuplikan baseline 390px: `rancangan/baseline_baca_390.png`, `rancangan/baseline_putar_390.png` (ulang dengan `tests/browser_pustaka.js`).

## 1. Peta kode (docs/js/pustaka.js, 1137 baris, tanpa build)
| Bagian | Fungsi / baris | Catatan |
|---|---|---|
| Daftar teks | `libView` 877, `libListHtml` 868, `libRow` 836 | kartu per teks; tombol 📖 Baca / ▶ Putar / Tandai dibaca / Tandai didengar |
| Pembaca | `libDetail` 845 | **dibuka inline di dalam kartu** (`libOpenId`), bukan layar sendiri |
| Aksi | `libAct` 924 (`libdet`, `libplay`, `libgo`, `libr`, `libh`, `libren`, `libmv`, `libdel`) | delegasi event lewat `data-a` |
| Pemutar | `lpOpen` 961, `lpSpeak` 977, `lpDone` 997, `lpNow` 1010, `lpCtl` 1023, `lpSetR` 1031, `lpListR` 1043, klik/ubah/tombol keyboard 1052–1075 | modal `#lpm.edm > .eds.lps`; state global `LP` |
| Opsi tersimpan | `lpO()` 953 → `S.o.lpM lpPause lpRep lpAuto lpLoop lpT lpRom lpLs lpV`, plus `S.o.rdt` (terjemahan), `S.o.ttsr` (kecepatan) | |
| Garis bawah/popup kamus | `docs/js/teks.js` (`vtHtml`, `vtBar`, `vtRefresh`, `vtRoot` pakai selektor `.lpn,.lpl,.lbd,.lbi,.sli,.vtex,.card`) | pembaca/pemutar baru WAJIB masuk selektor ini |
| CSS | `docs/css/app.css` 250–252 (`.edm/.eds`), 274–276, 325–344 (`.lbd .lp*`); `docs/css/ui.css` 214–216, 475–490, 615–617 | blok baru → tambahkan di akhir `ui.css` dengan komentar `/* 8.3.0 ... */` |
Model data teks: `it={id,t,L,c,r,h,n,k,nt,temp?, ps:[{f[],i[],r[],sp[],tg[],a}]}`; `a===0` = terjemahan per paragraf.

## 2. Temuan UX — PEMBACA (📖)
1. **Tidak ada layar baca.** Teks mengembang di dalam kartu daftar; bar tab melayang menimpa konten; teks pertama baru muncul ±550px dari atas karena tertimbun: 3 tombol kelola (Judul/Pindah/Hapus), tombol Grammar, legenda "Garis bawah level".
2. **Dua tombol per kalimat** (🔊 dan ▶) → membungkus ke baris baru, memotong alur baca. Bedanya tidak jelas bagi pengguna.
3. **Terjemahan tersensor per kalimat tanpa cara membuka cepat** (harus tahan/ketuk tiap blur); tidak ada sakelar Tampil/Sensor/Sembunyi di layar baca.
4. **Tidak ada kontrol tipografi** (ukuran huruf, jarak baris, lebar baris). Teks `1.04rem`.
5. **Tidak ada posisi terakhir / progres baca.** Tutup lalu buka = mulai dari atas; "dibaca" hanya tombol manual.
6. Tindakan merusak (🗑 Hapus) sejajar tombol biasa; tanpa menu ⋯.
7. Aksi `libmv/libren/libdel` memicu render ulang penuh daftar → posisi gulir hilang.

## 3. Temuan UX — PEMUTAR (🎧)
1. **Kontrol memakan ±55% layar** (kartu kalimat + 5 tombol + slider + 6 chip kecepatan + akordeon) → daftar kalimat hanya terlihat 1–2 baris di 390×844. Chip kecepatan membungkus (1.2× jadi baris sendiri).
2. **Tidak ada bilah progres / geser posisi**; hanya teks "Kalimat 1 / 4".
3. **Ikon jeda ⏸ tampil sebagai ▮ kecil**; ikon 🔁 (ulang) dan 🧩 (grammar) tanpa label → ambigu.
4. **Kecepatan** = slider + 6 chip (dobel). Cukup stepper `− 0.9× +` + chip cepat opsional.
5. **Opsi utama terkubur** di "Pengaturan pemutar" (jeda, ulang N×, terjemahan). Yang sering dipakai (ulang N×, jeda, sembunyikan teks) harus 1 ketukan.
6. **Tidak ada mode "dengar murni"** (teks asing disamarkan sampai diketuk) — padahal inti latihan listening.
7. **Tidak ada pewaktu tidur, tidak ada posisi lanjut** (`it.lp` belum disimpan), tidak ada Media Session (kontrol layar kunci/headset).
8. Tombol footer "Tandai didengar/Tutup" menghabiskan tinggi permanen; "Tutup" ganda dengan ✕.
9. Perpindahan kalimat sengaja TIDAK menggulung daftar (keputusan lama). Pertahankan, tapi beri chip melayang "↧ Sedang diputar" saat baris aktif di luar layar.
10. Kartu kalimat `max-height:30dvh` dengan gulir sendiri → kalimat panjang sulit dibaca; garis grammar/kamus ada tapi kecil di jari.
11. Gestur: tidak ada geser kiri/kanan untuk kalimat berikutnya/sebelumnya.
12. Aksesibilitas: target sentuh beberapa <44px (`.lbgo` 30px, chip kecepatan), tidak ada `aria-live` untuk kalimat berjalan.

## 4. Rancangan (urut prioritas)
**Tahap A — Pemutar (dampak terbesar)**
- Susun ulang atas→bawah: header ringkas (judul, ✕) → kartu kalimat sekarang (teks besar, arti, romanisasi) → **bilah progres bersegmen** (satu segmen per kalimat/paragraf, ketuk untuk loncat, label `3 / 12`) → baris transport `⏮ ⏪ ▶/⏸ ⏩ ⏭` (ikon SVG inline, label aria) → baris chip cepat 1 ketukan: `0.9× ▾` (stepper), `Ulang 2×`, `Jeda 2s`, `Arti: Sensor`, `🧩` → daftar kalimat (flex:1, gulir sendiri).
- Pengaturan lengkap pindah ke lembar bawah (bottom sheet) `⚙`.
- Mode **Dengar murni**: teks asing diblur sampai diketuk / sampai kalimat selesai diputar; opsi tersimpan `S.o.lpBlind`.
- Posisi lanjut `it.lp` (indeks kalimat) + tombol "Lanjut dari kalimat N".
- Pewaktu tidur (15/30/60 mnt, akhir teks), `S.o` tidak perlu; state di `LP`.
- Geser kiri/kanan pada kartu kalimat = berikutnya/sebelumnya; chip melayang "↧ Sedang diputar".
- Footer: hanya satu tombol `✓ Tandai didengar` (otomatis tertanda saat selesai, tetap).
- Eksperimen opsional (beri sakelar, default mati): Media Session + audio senyap agar kontrol layar kunci muncul — **risiko**: speechSynthesis tidak selalu hidup saat layar mati; jangan menjanjikan putar latar.

**Tahap B — Pembaca**
- Layar baca penuh (sheet `#rdm`, pola sama dengan `#lpm`) dibuka dari 📖 Baca; kartu daftar tidak lagi mengembang inline (hapus jalur `libOpenId` inline, tetap dukung `libOpenId` untuk kompatibilitas tes).
- Header lengket: ✕, judul, bilah progres gulir, tombol `Aa` (ukuran huruf S/M/L/XL, jarak baris, lebar), tombol `Arti` (Tampil/Sensor/Sembunyi), tombol `⋯` (Ganti judul, Pindah, Hapus, Tandai).
- Satu tombol ▶ per kalimat (gabung dengan 🔊): ketuk nomor kalimat di gutter kiri; garis grammar/kamus tetap.
- Terjemahan: ketuk kalimat → buka artinya (per kalimat); tombol "Buka semua arti".
- Simpan posisi gulir `it.rp` (paragraf+kalimat) dan tawarkan "Lanjut"; otomatis tandai dibaca saat mencapai akhir (dengan Urungkan).
- Legenda & Grammar ON dipindah ke lembar `Aa`.

**Tahap C — Pelengkap (hanya bila muat)**: kartu daftar lebih ringkas (progres per teks), pemutar → pembaca sinkron (kalimat yang diputar menyorot di layar baca), mode fokus 1 paragraf.

## 5. Risiko & batasan teknis (jangan dilanggar)
- **Tes bergantung pada HTML lama**: `tests/semua_tes.txt` ~2683 mengecek `libDetail` memuat `class="vt `, `data-a=libgo`, `vtbar`. Pertahankan `libDetail(it)` sebagai fungsi murni (boleh dipakai ulang di layar baca) atau perbarui tes secara sadar.
- Tes memuat `pustaka.js` di `vm` tanpa DOM penuh (stub `lpOpen:noop`, `libAddClose:noop`); kode baru tidak boleh menyentuh `document` saat dimuat tanpa pelindung `typeof document`.
- `vtRefresh()` (teks.js) memanggil `lpNow(); lpListR(); lpSetR()` → nama & perilaku fungsi itu dipertahankan atau teks.js disesuaikan. `vtRefresh` tidak boleh menutup popup kamus yang terbuka.
- Z-index: popup kamus `#vtp` harus tetap di atas lembar baru (`.edm` = 100).
- `document.body.style.overflow` diatur di `lpOpen/lpClose/libAddClose`; lembar baca baru harus memakai pola serupa agar tidak saling mengunci.
- Event: penangan klik global memakai `data-a` (libAct) dan `data-lp`; tambah `data-rd` terpisah, jangan tabrakan.
- Tema gelap, ≤380px, `prefers-reduced-motion`, `env(safe-area-inset-*)`, target sentuh ≥44px.
- Setiap rilis: naikkan `VERSION` di `docs/sw.js`, tambah entri teratas `CHANGELOG.md`, perbarui `README.md` (versi), jalankan `node tests/jalankan.js`. Jangan jalankan `dedup_pv*.py`.
- Kinerja: `libDetail` untuk teks panjang sudah berat (garis bawah per kalimat) → render layar baca bertahap (±20 kalimat/tahap lewat `requestIdleCallback`/`IntersectionObserver`).

## 6. REVISI: rancangan ADVANCE (menggantikan prioritas §4 bila bertentangan)
Permintaan pengguna: perubahan harus benar-benar terasa, bukan sekadar rapi-rapi. Konsep: **Studio Teks** — satu layar imersif untuk membaca + mendengar, dengan pemutar yang tetap hidup saat pengguna berpindah layar.
1. **Studio Teks (satu layar, 3 mode via tab atas: Baca · Dengar · Latih)** menggantikan `#rdm` dan `#lpm` terpisah; satu state `ST` (turunan `LP` agar `vtRefresh/lpNow/lpListR/lpSetR` tetap ada sebagai pembungkus).
2. **Karaoke read-along**: kalimat aktif disorot dan, bila tersedia, kata aktif disorot lewat `SpeechSynthesisUtterance.onboundary` (`charIndex`); fallback ke sorotan kalimat bila suara tidak mengirim boundary (sering terjadi di Android). Opsi "Ikuti otomatis" (gulir halus ke kalimat aktif, default hidup di mode Baca; kartu daftar di Dengar tetap tanpa gulir paksa).
3. **Mini-player tertambat** di bawah layar Pustaka (judul, ▶/⏸, ⏭, progres tipis) — pemutaran lanjut saat pengguna menelusuri daftar/tab lain; ketuk = buka Studio. `LP` tidak lagi dibunuh saat Studio ditutup, hanya saat ✕ di mini-player / selesai.
4. **Antrean/Playlist**: "Putar berikutnya" di akhir teks (teks belum didengar bahasa sama, urut terbaru), ulang semua.
5. **Mode Latih (listening aktif)**: (a) *Dengar murni* — teks diblur, ketuk untuk mengungkap; (b) *Dikte* — putar kalimat, pengguna mengetik/menyusun kata, cek per kata (toleransi aksen/romaji); (c) *Rumpang dengar* — 1–2 kata kunci (dari kosakata level pengguna) disembunyikan; (d) *Shadowing* — jeda otomatis sepanjang durasi kalimat agar pengguna menirukan.
6. **Pola putar cerdas**: "Lambat→Normal" (kalimat diputar 0.7× lalu 1×), ulang N×, jeda proporsional, loncat A–B (tahan di dua kalimat), geser kiri/kanan untuk kalimat, ketuk-ganda kartu = ulang.
7. **Pembaca modern**: tipografi (ukuran/jarak/lebar/serif), mode fokus 1 kalimat/1 paragraf, terjemahan per-kalimat ketuk-buka, tahan kata → popup kamus + "tambah ke kartu" (sudah ada `vtSetStatus`), penanda & catatan per kalimat (`it.bm`), progres baca + resume `it.rp`, perkiraan waktu baca.
8. **Wawasan teks**: persentase kata yang sudah dikenal pengguna (dari status kartu/`vtStat`) ditampilkan di kartu daftar dan header Studio; urut "Sesuai level saya"; statistik sesi (menit baca/dengar, kalimat selesai) disimpan ringkas di `S.o` agar masuk Statistik.
9. **Kenyamanan sistem**: pewaktu tidur, wake lock (sudah ada), Media Session sebagai sakelar eksperimen, haptik ringan (`S.o.hap`), mode gelap/AMOLED, ≤360px, `prefers-reduced-motion`, aria-live.
Batas kenyataan: speechSynthesis tidak andal saat layar mati; boundary kata tidak tersedia di semua suara; rekam/penilaian suara (SpeechRecognition) hanya eksperimen opsional, jangan jadi syarat.

## 7. POPUP KATA saat teks diketuk ("Kartu Kata") — temuan & rancangan
Kode: `docs/js/teks.js` `vtOpen` ±276, `vtPopHtml` 235, `vtGPopHtml` 488, `vtDraw` 267, `vtStep` 281, `vtRoot` 270, klik global ±290; CSS `docs/css/ui.css` 584–613 (`.vtp`, `body.vtpo`). Baseline: `rancangan/baseline_popup_390.png`.
**Temuan (terukur di 390×844):** isi popup 803px, hanya 489px terlihat; popup mulai di y=354.
1. **Menutup teks yang sedang dibaca** (58dvh) — kata yang diketuk dan kalimatnya ikut tertutup; `body.vtpo` menambah padding 60vh sehingga halaman melompat/bergeser saat dibuka-tutup.
2. **Arti kata terkubur**: urutan = kata → level → blok aturan kata kerja terpisah (panjang, selalu terbuka) → baru arti. Informasi terpenting harus pertama.
3. **Semua bagian terbuka sekaligus** (aturan, bentuk kata, contoh, status, kandidat lain, kalimat, grammar, 4 tombol, navigasi) → harus gulir di dalam popup kecil.
4. **Di pemutar, popup (z 150) menutupi kontrol transport** (z 100); pemutaran tidak otomatis jeda kecuali `vtPA`.
5. **"📚 Buka kartu" / "🔎 Teks lain" menutup pemutar (`lpClose`)** dan pindah tab → konteks dengar hilang.
6. Tidak ada gestur: tak bisa geser-bawah untuk tutup, tak bisa geser kiri/kanan antar kata; tak ada pegangan/ukuran bertingkat; hanya ketuk di luar.
7. Seluruh popup dirender ulang lewat `innerHTML` pada tiap perubahan kecil (status, lihat arti) → kedip, fokus hilang.
8. 🔊 kecil (`mini`), hanya satu kecepatan; tidak ada ucapan lambat. Tidak ada "contoh lain di Pustaka" walau `libHits/libSnips` sudah ada.
9. Hanya kata bergaris bawah yang bisa diketuk; kata di luar kamus tidak memberi respons sama sekali.
10. Di layar lebar (≥700px) tetap lembar bawah penuh, bukan popover.
**Rancangan (Kartu Kata):**
- **Tiga ukuran**: *Intip* (±24–28dvh: kata + bacaan, pil level, **arti 1–2 baris**, 🔊 besar, chip status Belum/Dipelajari/Hafal, tombol ⤢) → *Setengah* (+contoh, bentuk kata, kalimat & arti) → *Penuh*. Pegangan seret; geser ke bawah = tutup; geser kiri/kanan = kata sebelumnya/berikutnya (pertahankan tombol ‹ ›); Esc = tutup.
- **Tidak menutup konteks**: tanpa `body.vtpo` padding; setelah dibuka, gulirkan kata terpilih ke area terlihat di atas sheet (hitung `getBoundingClientRect` vs tinggi sheet), sorot kata dan kalimatnya. Non-modal: ketuk kata lain langsung berganti.
- **Urutan isi**: kata+bacaan → arti → "Dalam kalimat ini" (bentuk yang terbaca, mis. *bentuk lampau dari aufstehen*, kata dasar) → status → akordeon tertutup (Aturan kata kerja terpisah [ringkas 1 baris saat tertutup], Bentuk kata, Contoh, Kalimat & arti, Grammar di bagian ini, Cocok juga dengan…, **Contoh lain di Pustaka** 2 cuplikan dengan ketuk-untuk-loncat).
- **Aksi utama** (maks 4 tombol, ≥44px): 🔊 normal + 🐢 lambat (0.6×), `＋ Pelajari` (ubah status + haptik + toast Urungkan), `▶ Putar dari sini` (mulai Studio dari kalimat itu), `⋯` (Salin, Buka kartu, Teks lain).
- **Buka kartu / Teks lain = lembar bertingkat** di atas Studio (tombol Kembali), TANPA `lpClose`, tanpa pindah tab bila memungkinkan.
- **Pemutar**: popup menempel di atas transport (bukan menutupnya); pilihan "Jeda otomatis saat popup terbuka, lanjut otomatis saat ditutup" (`S.o.vtPA` + `S.o.vtPR`).
- **Kata dicari berulang**: hitung `S.o.vtLk[k]`; bila ≥3× tawarkan "Tambah ke latihan" (status Dipelajari) dan tandai sebagai kandidat kartu lemah.
- **Kata di luar kamus**: ketukan di kata tanpa garis bawah (deteksi via `caretRangeFromPoint`/`caretPositionFromPoint` dalam kontainer teks) menampilkan Intip minimal: "Belum ada di kamus" + Ucapkan, Salin, Simpan ke Kalimat. Jangan membungkus semua kata dengan `<span>` (jaga kinerja).
- **Layar lebar (≥700px)**: popover bertambat di dekat kata; ponsel tetap sheet bawah.
- **Teknis**: pisahkan *render awal* dan *pembaruan parsial* (status/arti kalimat) tanpa `innerHTML` penuh; pertahankan nama `vtPopHtml/vtGPopHtml/vtDraw/vtOpen/vtClose/vtStep/vtList/vtRoot` (tes ±2665 memanggil `vtOpen` lalu `vtPopHtml` dan mengharapkan `vtw` ada; tes ±2719 memeriksa `vtGPopHtml` panjang>50). Popup grammar (`kind:'g'`) memakai kerangka sheet yang sama. Tema gelap, ≤360px, `prefers-reduced-motion`, `env(safe-area-inset-bottom)`, `role=dialog` non-modal + `aria-live` untuk pergantian kata.
