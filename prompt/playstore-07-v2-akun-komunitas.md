# Tugas v2: login Google, sinkronisasi, repositori komunitas

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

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

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
