# Tugas: sistem kuota kartu baru (offline)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

## Tujuan
Kartu BARU dibatasi per hari; ulasan selalu gratis; bisa bekerja tanpa internet.

## Pekerjaan
1. Modul js/kuota.js dengan konstanta: GRATIS=15, BONUS=15, MAKS_BONUS_PER_HARI=5.
2. Kuota terpakai saat kartu baru pertama kali DINILAI, bukan saat dibuka. Urungkan mengembalikan kuota. «Sudah tahu» tidak memakai kuota.
3. Hari memakai fcDay (batas hari yang sama dengan SRS). Simpan di S.o.kuota (kunci baru). Jam HP yang dimundurkan tidak boleh mengisi ulang kuota. Sisa bonus tidak hangus saat offline pada hari yang sama.
4. Cari SEMUA jalur yang memperkenalkan kartu baru (Kartu, grammar, kartu dan pelajaran A0, jawab dengan mengetik atau bicara, game, tes penempatan) dan sebutkan mana yang dibatasi.
5. Kuota habis: ulasan tetap jalan; tampilkan sisa kuota dan tombol «Tonton iklan: +15 kartu». Belum ada iklan: sediakan fungsi KUOTA.tambah() dan antarmuka penyedia iklan tiruan untuk tes.
6. Hanya aktif di aplikasi native. Target harian pengguna tetap ada; kuota adalah batas terpisah, jelaskan di layar bila target > sisa kuota.
7. Tes: pergantian hari, urungkan, jam mundur, batas bonus, impor cadangan lama.

## Selesai bila
- Tes kuota lulus, progres lama tidak berubah, PWA tidak terpengaruh.

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
