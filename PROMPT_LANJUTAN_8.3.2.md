# PENGERJAAN — Vortaro 8.3.2 (sisa)
Balas bahasa Indonesia, singkat. Baseline: `node tests/jalankan.js` = 66 tes; uji browser: `(cd docs && python3 -m http.server 8765 &) ; sleep 1.5 ; node tests/browser_pustaka.js /tmp/png`. Aturan: event baru `data-rd`; CSS baru di akhir ui.css dengan komentar `/* 8.3.2 ... */`; kelas `.ltw` sudah dipakai app.css (pakai `.ltwd` untuk penanda dikte).
## Sisa
1. Uji nyata di perangkat: Media Session (ltMS) dan rekam suara Shadowing (ltRec) hanya diuji default-mati; uji hidup di HP.
2. Cek visual mini-player di ≤360px bersama nav bawah.
3. Gulir horizontal ±2px di daftar Pustaka (`.chips.lbrow` di 390/360) — tidak berasal dari Latih; periksa.
4. Opsional: statistik sesi per hari (grafik) di Statistik.
