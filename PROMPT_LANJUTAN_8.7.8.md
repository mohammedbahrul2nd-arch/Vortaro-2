# PROMPT LANJUTAN — Adaptasi Level 8.7.8 SELESAI (Tahap 1–5)

Lampirkan `vortaro-pwa-8_7_8.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 71 tes»). Free plan: bertahap, tanpa agen, balasan singkat; tiap selesai naikkan versi (sw.js VERSION = GM_VER di gram.js, GM_NEWS, CHANGELOG), `node tests/jalankan.js --pak`, zip ulang, kirim.

Semua tahap prompt asli sudah dikerjakan. Pekerjaan opsional berikutnya (pilih satu):
1. Uji tampilan di peramban nyata (kartu teks panjang, ◀ ▶, pemulihan draf, tombol 🛠, «Anggap dikenal») dan perbaiki CSS bila perlu.
2. Perluas/koreksi tabel `AD_GP` (pindai grammar heuristik 8.7.8: de/en/ja) atau tambah nl/zh/eo; cek salah positif dengan teks nyata.
3. Ukur kualitas dengan teks nyata: bandingkan % perkiraan «Cek» AI dengan hasil pindai aplikasi, sesuaikan instruksi prompt.
Jangan ubah Seleksi (kosabaru.js) kecuali terbukti salah; awalan `ad`; tes baru di test_adapt.js (134 asersi sekarang).
