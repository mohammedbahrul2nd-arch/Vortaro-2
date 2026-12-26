# Tugas v2: login Google, sinkronisasi, repositori komunitas

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

## Tujuan
Dikerjakan SETELAH v1 terbit. Offline-first tetap: belajar tidak butuh login atau internet.

## Tanyakan dulu bila belum kuisi
Project URL dan anon key Supabase (JANGAN service_role).

## Pekerjaan
Kerjakan bertahap, satu tahap per chat, mulai dengan rancangan tertulis yang kusetujui:
A. Supabase Auth + Google (cara yang benar untuk Capacitor, bukan OAuth di WebView).
B. Sinkronisasi: tabel, Row Level Security, gabung konflik per kartu (bukan menimpa seluruh data), migrasi progres lokal saat login pertama.
C. Hapus akun dari dalam aplikasi DAN lewat halaman web; data terkait ikut terhapus.
D. Komunitas: materi privat/publik, atribusi dan lisensi, persetujuan syarat sebelum unggah, lapor konten dan pengguna, blokir pengguna, antrean moderasi sebelum tayang, validasi format, pembersihan HTML (cegah XSS; aplikasi banyak memakai innerHTML), batas laju.
E. SSV iklan bila kuota dipindah ke server.
F. Perbarui kebijakan privasi dan Data safety.
Sertakan file SQL lengkap dan tes yang membuktikan pengguna A tidak bisa membaca data privat pengguna B.

## Selesai bila
- Tiap tahap lulus tes dan punya panduan manual.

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
