# Temuan kekurangan (audit 8.12.81)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

Dikerjakan bertahap. Satu chat = satu tahap atau satu prompt. Lampirkan ZIP versi terbaru, lalu tempel perintahnya.
Nomor = nomor temuan audit. Hapus butir yang sudah tuntas.

## Selesai di 8.12.82 (tahap 1)
9 (Periksa menutupi pilihan), 1 (cache tercampur), 22 (petunjuk tombol di HP), 24 (aria-live Kartu), 25 (warna tema),
29 (catatan versi), 30 (tulisan 3.0), 32 (label Spanyol), 34 (README), 35 (manifest), 33 sebagian (tombol impor).

## Selesai di 8.12.83 (tahap 2)
4 (pengingat ekspor), 10 (kartu semakna), 3 (tanya sebelum update), 13 & 14 (label tab, tombol level), 16 (alat Pustaka),
20 (pesan internal), 21 (petunjuk bagian buram).

## Selesai di 8.12.85 (tahap 3)
26, 27, 28, 31, 33, 15, 18, 19, 23. Semua tahap kecil tuntas; yang tersisa hanya proyek besar di bawah.

## Selesai di 8.12.152 (audit pemula & polyglot)
Urutan kata pemula, kenalan dengan huruf, bahasa pilihan didahulukan (Games, Grammar, Daftar, pencarian, detail kata), soal tertutup tombol di layar pendek,
tombol «Mulai latihan», folder putih di mode gelap, level kosong disembunyikan, pilihan level untuk «Semua bahasa», bahasa bergiliran.
Selesai di 8.12.154: game, Pustaka, dan Kelas AI untuk ko ru tr tl pt ar. Sisa: romanisasi otomatis di Pustaka untuk ko ru ar;
kata sangat umum yang belum punya kartu (daftar terbaru: `kosakata-level.md` §2); unduhan awal 14,5 MB (dimuat semua bahasa sekaligus); mikrofon, suara, dan iPhone belum diuji.

## Selesai di 8.12.161–165 (tampilan baru, sambutan, kosakata A2)
- 161: menu 7 tab menjadi 5 (Beranda, Kartu, Games, Materi, Saya), Beranda, rencana hari ini, kilas balik, filter Kartu dilipat. Tidak ada fitur yang dipangkas; progres lama diuji `cek_progres.py`.
- 162–163: pengguna baru memilih beberapa bahasa + level tiap bahasa. Layar sambutan LAMA (`#onb`, satu bahasa) dihapus: dulu muncul bila localStorage diblokir (HTML dibuka langsung di HP) atau `vr_onb` ada tetapi data kosong. `S.o.onb` kini selalu diisi saat selesai.
- 163: HTML dibuat dari `docs/index.html` dan dibandingkan dengan ZIP di setiap rilis. Beda yang disengaja: HTML tanpa manifest, service worker, dan pengingat latar; datanya terpisah dari PWA.
- 164–165: kosakata A2 (lihat `kosakata-level.md`).

## Belum diuji atau belum dikerjakan (per 8.12.165)
- HP sungguhan: ketukan, tombol kembali, suara, mikrofon, pemasangan, iPhone. Semua uji sejauh ini di browser komputer.
- Tinjauan penutur asli untuk 8 bahasa baru.
- Unduhan awal makin besar setelah kosakata A2 (ZIP ±15 MB, HTML ±23 MB): lihat P4/P5 di bawah.
- Game konjugasi, romanisasi otomatis di Pustaka untuk ko ru ar. (Kartu grammar A2 SELESAI di 9.3.0.)

## Proyek besar (satu prompt per chat)

### A. Terjemahan contoh (6)
> Tambahkan arti Indonesia dalam kurung pada contoh kalimat yang belum punya, hanya untuk bahasa [X] level [A1/N5], maksimal 300 contoh per chat.
> Jangan ubah ID kartu. Pakai skrip idempoten di tools/, laporkan sisa yang belum, jalankan tes.

Inggris A1: 50 diisi di 8.12.87 (docs/js/arti-en.js).

Jumlah awal tanpa arti: Inggris 10.032, Belanda 9.997, Jerman 9.029, Mandarin 7.893, Jepang 4.548, Esperanto 3.040.

### B. Entri tanpa contoh (7)
> Buat contoh kalimat + arti untuk entri [Jepang/Esperanto] yang belum punya, 100 entri per chat, mulai level terendah.

Jumlah awal: Jepang 448, Esperanto 393. Sisa: Jepang 418 (30 diisi di 8.12.86, lanjutkan di docs/js/contoh-ja.js), Esperanto 393.

### C. Grammar Prancis & Spanyol (8)
> Tambah topik grammar [Prancis/Spanyol] level [A1] mengikuti format yang ada. Lewati bila sudah ada di rancangan lain.

Sekarang (9.35.0): Prancis 82 (A1, A2), Spanyol 96 (A1, A2, B1); semua 15 kalimat dua warna.

### D. Pisahkan data per bahasa (2, 5)
D1 selesai di 8.12.93 (update hanya mengunduh berkas berubah). D2 selesai di 8.12.94 (gsb per bahasa, dimuat setelah aplikasi tampil). D3 selesai di 8.12.95 (data dipecah per bahasa; sumber di tools/data_src/data.js). Bagian D: target buka < 2 detik BELUM diukur di HP.
### E. Selesai di 8.12.88 (11, 12)
Onboarding pilih bahasa & level (pengguna baru saja); «Lanjutkan» di layar Kartu melengkapi hitungan Baru/Belajar/Ulas.

### F. Panel Kelas AI & Adaptasi (17)
F1a selesai di 8.12.89, F1b di 8.12.90 (draf tempelan tetap, tombol pindah jenis, ringkasan + «Batch berikutnya»; prompt & pembaca hasil tidak
diubah). F2 selesai di 8.12.91 (Adaptasi Level: tiga langkah, opsi lanjutan, tahan simpan bila bahasa beda, pindah ke Hasil, ringkasan). Bagian F tuntas.

> Sederhanakan kedua panel: pilihan utama di depan, sisanya di "Lanjutan", teks penjelasan dipangkas. Tunjukkan rancangan sebelum mengubah kode.

### G. Pengingat ntfy pintar (36)
Selesai di 8.12.92 (aplikasi kirim tanggal ke <topik>-selesai; workflow melewati pengingat terjadwal).

> Pengingat ntfy tetap terkirim walau kartu sudah selesai. Jelaskan dulu cara workflow GitHub bisa tahu status selesai tanpa membocorkan data, baru kerjakan.

## Selesai di 8.12.101
P3 (pencarian Daftar tersendat): menunggu jeda ketik 180 ms, indeks cari dibuat sekali. Diukur di browser uji, BELUM di HP asli (termasuk keyboard Jepang/Mandarin).

## Selesai di 8.12.100
P2 (tab Games lambat): hitungan Shadowing diisi setelah daftar tampil, normalisasi dobel dihapus. Diukur di browser uji, BELUM di HP asli.

## Selesai di 8.12.99
P1 (ketukan lambat): fcPoolV di-cache, gmVerFirst hanya memeriksa kartu yang punya contoh. Diukur di browser uji, BELUM di HP asli.

## Selesai di 8.12.97
P7 (data/impor rusak membuat aplikasi gagal dimuat): vrClean di vr-store.js + tombol pulihkan di layar gagal; tes test_vrclean.js.

## Uji 8.12.96 (browser tanpa GPU, layar 360x740; «4x» = CPU diperlambat 4x; BELUM diukur di HP asli)
Urut dampak. Satu chat = satu butir.
- P4/P5 SELESAI sebagian di 8.12.167. Angka (simulasi, CPU 4x; `python3 tools/ukur_buka.py 3 docs <docs-lama>`):
  - Kunjungan pertama, sambutan terlihat: 6,7 -> 0,5 dtk (8 Mbps), 26 -> 1,2 dtk (1,6 Mbps). Caranya: `sambut.js` dimuat sebelum data.
  - Unduhan pertama total: 12,1 -> 7,0 MB. Caranya: sw.js memakai salinan browser bila sidiknya cocok; didaftarkan setelah layar pertama tampil.
  - Pembukaan berikutnya SUDAH cepat (+-0,9 dtk). Angka lama 2,4-2,6 dtk diukur dengan service worker mati: JANGAN mengukur begitu lagi.
  - Masih lama: semua kartu siap tetap 6 dtk (8 Mbps) / 25 dtk (1,6 Mbps) pada kunjungan pertama. Satu-satunya jalan besar = data per bahasa,
    TIDAK dikerjakan karena app.js (K, GK, GT, WI, migrasi dd3-dd7, statistik) menganggap semua bahasa ada; risikonya ke progres lama tidak sepadan.
  - Prototipe JSON.parse lebih lambat (dibatalkan).
- P6 Kecil: kotak kalender Statistik 16x16 px (sulit diketuk); teks kosong Pustaka diawali huruf kecil «simpan teks».
Belum diuji: isi permainan, Kelas AI, ekspor/impor, suara, pengingat.

## Uji lanjutan 8.12.96 (impor, permainan, data)
- P8 Grammar tanpa kalimat bawaan: ja N1 253, en A2-C2 487, nl 44 (37 di antaranya tanpa contoh sama sekali), eo A1 6.
  Kurang dari 15 kalimat: zh 380, ja 77, de 9, eo 216, nl 90, en 27.
- P9 Kartu «Info versi» berhenti di 8.12.89 (GM_NEWS di gram.js), padahal versi 8.12.96.
Sudah diuji tanpa temuan: 42 permainan terbuka tanpa error (ronde belum dimainkan); ekspor->impor progres identik (5 kartu);
muatan skrip di berkas impor tidak tereksekusi pada layar yang dibuka (bukan audit keamanan lengkap).
Data kosakata (sudah ada di butir A/B): tanpa arti contoh ±44.500 entri; tanpa contoh ja 448, eo 393.
Belum diuji: Kelas AI, suara, pengingat, HP asli.

## Selesai di 9.1.0 (ramah untuk semua, Kelas AI dan Adaptasi)
Kontras, tulisan kecil, fokus, nama tombol; Kenyamanan; Bantuan; sesi singkat. Adaptasi: bentuk Spanyol él/ella … ellos/ustedes yang ikut terhapus sebagai IPA, elisi Prancis (j’ai, c’est),
bentuk tak beraturan pt ar ko ru tr, tanda tanya Arab ؟, aturan khas per bahasa, bahasa dan level bawaan mengikuti yang dipelajari.
Sisa: Adaptasi belum mengenali POLA grammar di atas level untuk 8 bahasa baru (`AD_GP` kosong, kartu grammar baru ada di level terendah); kata Arab berimbuhan masih ±10% tidak dikenali;
pembaca layar (TalkBack/VoiceOver) dan HP asli belum diuji.

## Selesai di 9.2.0 (pelajaran A0 dan latihan menulis)
A0 untuk ja zh ko ru ar; tombol Tulis di kartu. Sisa: goresan kanji di atas N5 dan hanzi di atas HSK 1 (sekarang jiplak); bentuk sambung Arab dan tulisan sambung Rusia belum dinilai;
isi A0 dan goresan ko ru ar belum diperiksa penutur asli; belum diuji di HP asli.
