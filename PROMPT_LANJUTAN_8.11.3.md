PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.11.3 → 8.11.4)
Lampirkan `vortaro-pwa-8_11_3.zip`, ekstrak, `node tests/jalankan.js --ekstrak` lalu `node tests/jalankan.js` (harus «SEMUA LULUS: 74 tes»). Baca CHANGELOG 8.11.1-8.11.3. Free plan: bertahap, tanpa subagen, balasan maks ~6 baris. Selesai tes: `--pak`.
Selesai: 8.11.3 tetangga taksonomi lengkap (565 kartu) · 8.11.2 sidik jari kartu · 8.11.1 pola otomatis en/nl.
Usul 8.11.4 (memakai taksonomi untuk konversi level)
1. Muat TX di tests/adapt_harness.js (TX ada di data.js, global lewat `const`).
2. Padanan turun/naik dari tag fungsi sama (fn.*, tag induk ikut) di pita level target, diurutkan arti Indonesia; pri.core dulu; ukur berapa padanan tetap berarti sama sebelum diaktifkan.
3. Tangga naik dari fungsi yang sama; pola anjuran per pita dari kartu pri.core.
4. Hindari saran sekluster/kontras (TX.K, TX.R) dengan catatan beda; jaga register (reg.*).
5. Panel UI «Grammar di teks ini» memakai adGCards; deteksi tingkat fungsi untuk zh/nl/eo (fungsi sama 36-66% di LOO).
