# Adaptasi Level

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.

Lampirkan zip Vortaro terbaru, ekstrak, `node tests/jalankan.js` (harus SEMUA LULUS). Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. Nomor versi di bawah adalah catatan riwayat.

Hanya lewat `node tests/jalankan.js --ekstrak`, ubah tes, lalu `--pak`. Baca CHANGELOG 8.11.x dan docs/js/prompt/README.md.

Selesai: 8.11.7 kode prompt per tugas di js/prompt/ · 8.11.6 Pustaka berfolder bahasa→level + bahasa/level otomatis saat tempel · 8.11.5 ketuk semua kata, tombol Romaji/Pinyin, laporan menyusut/mengembang · 8.11.4 taksonomi untuk padanan.
Usul 8.11.8
1. Uji di BROWSER nyata (tests/browser_*.js bila ada Playwright): folder Pustaka, tombol Romaji/Pinyin, ketuk kata .vx, laporan 📏.
2. Uji dengan 2-3 jawaban AI sungguhan (naik/turun) dari pengguna; cek baris «Bahasa:» ikut dan level terbaca.
3. Glosarium kata fungsi zh/eo masih tipis (14% / 0% kata tanpa kartu berarti); tambah hanya yang pasti.
4. Selisih level pola tulisan tangan vs kartu (CHANGELOG 8.11.1).

## Sisa dari prompt lama (belum dikerjakan)
- Panel «Grammar di teks ini» memakai `adGCards` (nama kartu, level, status belajar, tombol buka kartu).
- Catatan beda untuk pola yang sering tertukar (TX.K).

## Ide opsional lama (belum dicek ulang)
- Daftar nama diri (Anna, Berlin) agar tidak masuk «belum ada».
- Tambah kosakata B1+ Esperanto dan kata umum yang hilang (en quick, de entscheiden/wegziehen, eo reformo).
- Periksa level janggal (en reconsider C2, ja 終わる N2, on time C1).
- Pindai zh: gabung karakter tunggal menjadi kata majemuk.
