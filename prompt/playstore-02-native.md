# Tugas: ganti fitur browser yang tidak jalan di WebView Android

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

## Tujuan
Semua fitur yang ada di PWA tetap bekerja di aplikasi Android. Prasyarat: tugas 01 selesai.

## Pekerjaan
Satu batch per butir, urut:
1. Suara: speechSynthesis di app.js (`say`, `canSay`, daftar suara) dan games3.js. Buat satu adaptor (mis. js/native-tts.js) berbasis plugin TTS; pertahankan kecepatan, pilihan suara, ttsClean, dan cancel. Bila suara suatu bahasa tidak terpasang, tampilkan petunjuk. Periksa semua pemanggil canSay, termasuk pemutar Pustaka.
2. Pengenalan suara: js/speech.js (webkitSpeechRecognition), dipakai game suara DAN jawab flashcard dengan bicara (`docs/js/jawab.js`). Pakai plugin; izin diminta saat fitur dipakai.
3. Rekam suara: pustaka.js (getUserMedia/MediaRecorder): izin RECORD_AUDIO, uji jalan.
4. Pengingat: reminder.js memakai periodicSync; di native pakai local notifications terjadwal (jam dari pengaturan pengguna, dibatalkan untuk hari ini bila kartu sudah habis, tahan reboot, izin notifikasi Android 13+). Sembunyikan bagian ntfy di native.
5. Cadangan: semua keluaran lewat `docs/js/cadang.js` (`cdTeks`, `cdBlob`); unduhan `<a download>` dan File System Access tidak jalan di WebView; pakai filesystem + share. Pastikan impor .json bisa memilih file.
6. Tombol back: back.js memakai history; sambungkan ke event backButton plugin app (di layar akar, keluar setelah dua kali tekan; hormati peringatan Lock-in).
7. Tautan AI dan clipboard (ai-class.js, pustaka.js): tautan luar terbuka di browser; salin/tempel tetap jalan.

## Selesai bila
- Tiap butir punya perilaku yang bisa kuperiksa lewat daftar uji bagian D tutorial.
- Tidak ada izin Android yang tidak dipakai.

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
