# Panduan update Vortaro

Tujuan: menambah game, kartu, soal, atau fitur **tanpa** mengurus daftar berkas, versi, atau zip secara manual.

## Dua perintah yang cukup
```bash
python3 tools/rakit.py --cek                       # sinkron + bangun data turunan + semua tes (tanpa naik versi)
python3 tools/rakit.py "ringkasan perubahan"       # selesai: naik versi, CHANGELOG, HTML tunggal + ZIP di /home/claude/out
python3 tools/rakit.py "ringkasan" 7.119.0         # sama, dengan nomor versi tertentu
```
`rakit` otomatis: menyamakan daftar berkas `sw.js` dengan `index.html` (kamu tidak perlu mengedit `sw.js`), memeriksa
`docs/database`, menulis `prompt/STATUS.md`, menjalankan semua tes, menaikkan versi (`sw.js` + `gram.js`), menulis CHANGELOG, lalu membuat HTML tunggal dan ZIP. Bila ada yang gagal ia berhenti dan
menunjukkan baris yang salah.

**Penting (sejak D1):** selalu rilis lewat `rakit.py`. Ia menulis sidik isi tiap berkas ke `sw.js`; bila berkas diubah manual tanpa itu, pengguna bisa tetap mendapat berkas lama.

## Peta berkas
| Berkas | Isi |
|---|---|
| `docs/database/` | SEMUA isi; cara mengedit: `docs/database/BACA-SAYA.md` |
| `docs/js/data-rakit.js`, `db-muat.js`, `gsb-load.js` | menyusun dan memuat isi (kalimat dan catatan sudut pandang dimuat belakangan) |
| `app.js`, `vr-*.js`, `cadang.js` | inti, penyimpanan, cadangan |
| `klu.js`, `jawab.js`, `srsx.js`, `ketuk.js`, `baca.js`, `sesi.js`, `a0.js` | flashcard: petunjuk, tata letak, mengetik/bicara, ketuk kata, cara baca, mode belajar, A0 |
| `gram.js`, `pustaka.js`, `teks.js`, `rapi.js` | grammar, Pustaka |
| `ai-class.js`, `ai-cloze.js`, `ai-gameq.js`, `adapt.js`, `kosabaru.js`, `prompt/` | Kelas AI, Adaptasi, Kosakata Baru |
| `games*.js`, `gamedata-*.js`, `campur.js` | game |
| `beranda.js`, `back.js`, `nav2.js`, `ui.js`, `sambut.js` | navigasi dan sambutan |

Daftar lengkap menurut kebutuhan: `prompt/SUDAH-ADA.md`.

## Resep
**Kalimat grammar untuk kartu yang belum punya:** `tools/gsb_next.py` (daftar) → tulis berkas batch → `tools/gsb_build.py <kode> "<LEVEL>" berkas.txt --pasang` → `python3 tools/rakit.py --cek`.
**Soal Grammar Cloze:** tulis berkas batch → `tools/gcl_build.py <kode> "<LEVEL>" berkas.txt --pasang` → `python3 tools/rakit.py --cek`.
**Game baru (berbasis registri, cara termudah):**
1. Kartu hub: tambah satu objek `{id,ic,t,d,tag,lg}` di array `GXL` (`games2.js`, bagian atas).
2. Mesin & soal: di `gamedata-b.js` daftarkan `GXX.<id>={pre,lvl,modes,def,cells,make,note}`; contoh paling sederhana: `GXX.kas` (Kasus Jerman). `pre` = awalan kunci SRS (**jangan diubah setelah dipakai**, itu yang menjaga progres belajar).
3. Tambah tes di `tests/` (lihat bawah) → `rakit "game <nama>"`.
**Kartu kosakata baru:** `tools/pasang_kosakata.py` (masuk ke `docs/database`). **Kartu grammar baru:** `tools/gram_blok.py`, lalu `tools/pov_pasang.py`. Jangan mengubah/menghapus ID kartu yang sudah ada (ID = kunci progres); ubah isinya saja.
**Fitur / berkas JS baru:** buat `docs/js/<nama>.js`, tambahkan **satu baris** `<script src="js/<nama>.js"></script>` di `docs/index.html` (sebelum `vr-store.js`), jalankan `rakit`. `sw.js` ikut otomatis. Modul yang memakai `S`, `render`, `toast` memanggilnya saat dijalankan (bukan saat dimuat), seperti `nav2.js`.

## Tes
Semua tes ada di satu berkas `tests/semua_tes.txt` (dipisah baris `//#### test_nama.js`); penjalannya `tests/jalankan.js`.
```bash
node tests/jalankan.js              # semua; hanya yang gagal ditampilkan
node tests/jalankan.js dtv gsb      # hanya tes yang namanya memuat kata itu (keluaran penuh)
node tests/jalankan.js --ekstrak    # pecah jadi tests/test_*.js agar mudah diedit / ditambah
node tests/jalankan.js --pak        # gabungkan lagi (berkas lepas dihapus)
```
Tes baru: tulis `tests/test_baru.js` lalu `--pak`. Pola pemuat tes: `tests/load.js` dan tes lain di `tests/semua_tes.txt`.

## Aturan agar progres belajar tidak hilang
Progres disimpan di IndexedDB `vortaro-data` (cadangan `localStorage['vortaro_v1']`) pada alamat tempat aplikasi dibuka.
- Jangan ubah nama DB/kunci di `vr-store.js` tanpa migrasi (sudah ada migrasi otomatis dari localStorage).
- Jangan mengubah ID kartu, awalan SRS (`pre`), atau nama kunci `S.o.*` yang sudah dipakai; menambah baru aman.
- Jangan pindah alamat (domain/folder) hosting: progres ikut alamat. Jika harus pindah, pakai «Cadangan & penyimpanan» di Pengaturan lebih dulu (lalu impor di alamat baru).
- Unduh cadangan sebelum update besar (Pengaturan → Cadangan & penyimpanan).
- Cadangan (`cadang.js`): satu berkas bernama tetap. Sebelum menimpa, `cdBanding` membandingkan isinya; bagian data baru yang perlu dijaga ditambahkan ke `CD_BAGIAN`. Jangan pakai `showSaveFilePicker`.
