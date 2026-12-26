# Tugas: sistem kuota kartu baru (offline)

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

## Tujuan
Kartu BARU dibatasi per hari; ulasan selalu gratis; bisa bekerja tanpa internet.

## Pekerjaan
1. Modul js/kuota.js dengan konstanta: GRATIS=15, BONUS=15, MAKS_BONUS_PER_HARI=5.
2. Kuota terpakai saat kartu baru pertama kali DINILAI, bukan saat dibuka. Urungkan mengembalikan kuota. «Sudah tahu» tidak memakai kuota.
3. Hari memakai fcDay (batas hari yang sama dengan SRS). Simpan di S.o.kuota (kunci baru). Jam HP yang dimundurkan tidak boleh mengisi ulang kuota. Sisa bonus tidak hangus saat offline pada hari yang sama.
4. Cari SEMUA jalur yang memperkenalkan kartu baru (Kartu, grammar, game, tes penempatan) dan sebutkan mana yang dibatasi.
5. Kuota habis: ulasan tetap jalan; tampilkan sisa kuota dan tombol «Tonton iklan: +15 kartu». Belum ada iklan: sediakan fungsi KUOTA.tambah() dan antarmuka penyedia iklan tiruan untuk tes.
6. Hanya aktif di aplikasi native. Target harian pengguna tetap ada; kuota adalah batas terpisah, jelaskan di layar bila target > sisa kuota.
7. Tes: pergantian hari, urungkan, jam mundur, batas bonus, impor cadangan lama.

## Selesai bila
- Tes kuota lulus, progres lama tidak berubah, PWA tidak terpengaruh.

## Aturan kerja (wajib)
- Proyek: PWA Vortaro (vanilla HTML/CSS/JS, tanpa build; kode di docs/, tes di tests/). Ekstrak ZIP terlampir, baca README.md dan PANDUAN_UPDATE.md, jalankan `node tests/jalankan.js` sebelum mengubah apa pun.
- Aku memakai Claude paket gratis dan bekerja dari HP: batch kecil, tanpa subagen, jangan membaca berkas data besar (data-*.js, gsb-*.js, gamedata-*.js).
- Jangan ubah ID kartu, awalan SRS, kunci S.o.*, atau nama DB/kunci di vr-store.js.
- Berkas JS baru didaftarkan di docs/index.html (sebelum vr-store.js). Rilis lewat `python3 tools/rakit.py "ringkasan"`; semua tes harus lulus; tambahkan tes untuk logika baru.
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, service_role key). Pakai GitHub Secrets.
- Setelah tiap batch kirim ZIP proyek + file prompt ini yang sudah diperbarui (bagian Progres). Bila tugas tuntas, hapus file prompt ini dari ZIP.
- Akhiri dengan: apa yang berubah, apa yang belum diuji, dan langkah manualku (rujuk prompt/playstore-00-tutorial-manual.md).

## Progres
- (belum mulai)
