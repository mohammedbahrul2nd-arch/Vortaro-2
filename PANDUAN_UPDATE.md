# Panduan update Vortaro (v7.118)

Tujuan: menambah game, kartu, soal, atau fitur **tanpa** mengurus daftar berkas, versi, atau zip secara manual.

## Dua perintah yang cukup
```bash
python3 tools/rakit.py --cek                       # sinkron + bangun data turunan + semua tes (tanpa naik versi)
python3 tools/rakit.py "ringkasan perubahan"       # selesai: naik versi, CHANGELOG, HTML tunggal + ZIP di /home/claude/out
python3 tools/rakit.py "ringkasan" 7.119.0         # sama, dengan nomor versi tertentu
```
`rakit` otomatis: menyamakan daftar berkas `sw.js` dengan `index.html` (kamu tidak perlu mengedit `sw.js`), membangun ulang
`gamedata-gcl.js` dan `gsb-*.js`, menjalankan semua tes, menaikkan versi (`sw.js` + `gram.js`), menulis CHANGELOG, lalu membuat HTML tunggal dan ZIP. Bila ada yang gagal ia berhenti dan
menunjukkan baris yang salah.

**Penting (sejak D1):** selalu rilis lewat `rakit.py`. Ia menulis sidik isi tiap berkas ke `sw.js`; bila berkas diubah manual tanpa itu, pengguna bisa tetap mendapat berkas lama.

## Peta berkas (docs/js, 25 berkas)
| Berkas | Isi | Cara mengubah |
|---|---|---|
| `data.js` | kosakata (D.C), grammar (D.G), teks | tulis manual / skrip tools |
| `gamedata-a.js` | data game bagian 1–6 | edit langsung (tiap bagian diberi penanda `/* ===== gamedataN.js ===== */`) |
| `gamedata-b.js` | data game bagian 7–14 (mis. Kasus Jerman, Phrasal Verbs) | edit langsung |
| `gamedata-gcl.js` | bank soal Grammar Cloze | **jangan edit**: ditulis `tools/gcl_build.py` dari `tools/gcl_src/*.txt` |
| `gsb-<bahasa>.js`, `gsb-load.js` | kalimat bawaan kartu grammar, dimuat setelah aplikasi tampil | **jangan edit**: ditulis `tools/gsb_build.py` dari `tools/gsb_src/*.txt` |
| `gsk-ja-N3.js` | kalimat bawaan kosakata N3 | ditulis `tools/gsk_apply.py` |
| `games.js` `games2.js` `games3.js` `campur.js` `daftar.js` | mesin & tampilan game, hub, daftar | edit langsung |
| `ai-class.js` `ai-cloze.js` `ai-gameq.js` | Kelas AI & Soal AI | edit langsung |
| `nav2.js` `back.js` `ui.js` | navigasi, tombol back, tampilan | edit langsung |
| `app.js` `pustaka.js` `gram.js` `vr-*.js` `reminder.js` | inti aplikasi | edit langsung |

## Resep
**Kalimat bawaan grammar (gsb):** tambahkan baris ke `tools/gsb_src/<bhs>_<level>.txt` (alur: `tools/gsb_next.py`, lihat `prompt/_template-kalimat-grammar.md`) → `python3 tools/rakit.py --cek`.
**Soal Grammar Cloze:** tambahkan ke `tools/gcl_src/<bhs>_<level>.txt` → `rakit --cek` (otomatis membangun `gamedata-gcl.js`).
**Game baru (berbasis registri, cara termudah):**
1. Kartu hub: tambah satu objek `{id,ic,t,d,tag,lg}` di array `GXL` (`games2.js`, bagian atas).
2. Mesin & soal: di `gamedata-b.js` daftarkan `GXX.<id>={pre,lvl,modes,def,cells,make,note}`; contoh paling sederhana: `GXX.kas` (Kasus Jerman). `pre` = awalan kunci SRS (**jangan diubah setelah dipakai**, itu yang menjaga progres belajar).
3. Tambah tes di `tests/` (lihat bawah) → `rakit "game <nama>"`.
**Kartu kosakata/grammar baru:** tambahkan entri di `data.js` (`D.C`/`D.G`); untuk impor banyak entri contohnya `tools/gsk_apply.py` (idempoten, tanpa duplikasi). Jangan mengubah/menghapus ID kartu yang sudah ada (ID = kunci progres); ubah isinya saja.
**Fitur / berkas JS baru:** buat `docs/js/<nama>.js`, tambahkan **satu baris** `<script src="js/<nama>.js"></script>` di `docs/index.html` (sebelum `vr-store.js`), jalankan `rakit`. `sw.js` ikut otomatis. Modul yang memakai `S`, `render`, `toast` memanggilnya saat dijalankan (bukan saat dimuat), seperti `nav2.js`.

## Tes
Semua tes ada di satu berkas `tests/semua_tes.txt` (dipisah baris `//#### test_nama.js`); penjalannya `tests/jalankan.js`.
```bash
node tests/jalankan.js              # semua; hanya yang gagal ditampilkan
node tests/jalankan.js dtv gsb      # hanya tes yang namanya memuat kata itu (keluaran penuh)
node tests/jalankan.js --ekstrak    # pecah jadi tests/test_*.js agar mudah diedit / ditambah
node tests/jalankan.js --pak        # gabungkan lagi (berkas lepas dihapus)
```
Tes baru: tulis `tests/test_baru.js` lalu `--pak`. Pola pemuat tes: `tests/load.js` dan `tests/test_aisplit.js`.

## Aturan agar progres belajar tidak hilang
Progres disimpan di IndexedDB `vortaro-data` (cadangan `localStorage['vortaro_v1']`) pada alamat tempat aplikasi dibuka.
- Jangan ubah nama DB/kunci di `vr-store.js` tanpa migrasi (sudah ada migrasi otomatis dari localStorage).
- Jangan mengubah ID kartu, awalan SRS (`pre`), atau nama kunci `S.o.*` yang sudah dipakai; menambah baru aman.
- Jangan pindah alamat (domain/folder) hosting: progres ikut alamat. Jika harus pindah, pakai «Cadangan & ekspor» di Pengaturan lebih dulu (lalu impor di alamat baru).
- Unduh cadangan sebelum update besar (Pengaturan → Cadangan & ekspor).
- Cadangan (`cadang.js`): satu berkas bernama tetap. Sebelum menimpa, `cdBanding` membandingkan isinya; bagian data baru yang perlu dijaga ditambahkan ke `CD_BAGIAN`. Jangan pakai `showSaveFilePicker`.
