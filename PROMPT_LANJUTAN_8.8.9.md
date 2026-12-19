# PROMPT — Lanjutkan Adaptasi Level (Vortaro 8.8.9)
Lampirkan `vortaro-pwa-8_8_9.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 72 tes»). Baca CHANGELOG 8.8.9.
Uji peramban (opsional): `cd docs && python3 -m http.server 8765 &` lalu `node tests/browser_adapt.js` (butuh Playwright; harus «browser_adapt OK» dan «browser_adapt2 OK»).
Claude FREE PLAN: bertahap, TANPA agen/subagen, balasan singkat (maks ~6 baris). Tiap tahap: naikkan versi (docs/sw.js VERSION = GM_VER di docs/js/gram.js, GM_NEWS, CHANGELOG), tes baru di test_adapt.js (`--ekstrak` dulu, `--pak` sesudahnya), zip ulang, salin zip + prompt baru ke /mnt/user-data/outputs/, kirim dengan SendUserFile.
Prinsip: TANPA TARGET PERSEN (persen hanya info). Awalan `ad`; tanpa tabrakan global; field `S` baru opsional, tidak ikut ekspor.
Selesai: seri Adaptasi Level 8.8.0–8.8.9 (Tahap 0, verba terpisah, A–G, perbaikan temuan uji 8.8.9). Ringkasan: lihat bagian «8.8.x» di CHANGELOG.
Ide berikutnya (belum dikerjakan, pilih salah satu): (1) uji dengan jawaban AI sungguhan (tempel 3–5 keluaran nyata dari berbagai AI ke tests/korpus_ai/ lalu jadikan tes regresi parser); (2) daftar nama diri (Anna, Berlin) agar tidak masuk «belum ada»; (3) tambah kosakata level B1+ Esperanto; (4) pindai zh: gabung karakter tunggal menjadi kata majemuk.
