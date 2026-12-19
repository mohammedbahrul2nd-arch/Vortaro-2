# PROMPT — Lanjutkan Adaptasi Level (Vortaro 8.8.7 → 8.8.x)
Lampirkan `vortaro-pwa-8_8_7.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 72 tes»). Baca CHANGELOG 8.8.7.
Claude FREE PLAN: bertahap, TANPA agen/subagen, balasan singkat (maks ~6 baris). Tiap tahap: naikkan versi (docs/sw.js VERSION = GM_VER di docs/js/gram.js, GM_NEWS, CHANGELOG), tes baru di test_adapt.js (`--ekstrak` dulu, `--pak` sesudahnya), zip ulang, salin zip + prompt baru ke /mnt/user-data/outputs/, kirim dengan SendUserFile.
Prinsip: TANPA TARGET PERSEN (persen hanya info). Awalan `ad`; tanpa tabrakan global; field `S` baru opsional, tidak ikut ekspor.
Selesai: Tahap 0 (8.8.0), verba terpisah (8.8.1), A (8.8.2), B (8.8.3), C (8.8.4), D (8.8.5), E (8.8.6: adPreviewHtml, adUndo/adBack, AD.cp, AD.reg/gen, adLvSug), F (8.8.7: adMini contoh format, adClean + parser tahan pagar kode/CRLF/tebal/tab/｜/«Cek» rentang).
Sisa: G (rapikan: periksa adapt.js dari kode mati/duplikat, samakan istilah UI, ringkas CHANGELOG 8.8.x, uji ulang semua bahasa dengan tools/laporan_adapt.js, prompt lanjutan akhir).
Kerjakan Tahap G (rilis 8.8.8).
