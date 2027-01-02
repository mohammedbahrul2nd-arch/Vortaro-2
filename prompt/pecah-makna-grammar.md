# Pecah makna: satu kartu = satu makna

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

Aturannya ada di `kalimat-grammar.md` «SATU KARTU = SATU MAKNA». Pemilik sudah mengizinkan pemecahan kartu bahasa lama. Kartu ditulis dengan KODE, bukan nomor urut, karena nomor bergeser (A0 menggeser nl, eo, ar di 9.42.0).

## Cara
**Bahasa baru:** `python3 tools/gram_pecah.py <kode> --lihat "<LEVEL>" 3,8` → tulis berkas di `tools/pecah/<kode>-<versi>.txt` (contoh: `tools/pecah/ko.txt`) → periksa → `--pasang` SEKALI.
**Bahasa lama:** berkas baru di `tools/split_umum/<kode>-<versi>.txt`, lalu `tools/split_umum.py` (format di kepala alat). Nomor urut kartu: `python3 tools/gsb_next.py` atau hitung dari `grammar/<kode>.json`.
**Sesudah memasang, selalu:**
1. `python3 tools/pov_pasang.py <kode>`: isi catatan sudut pandang untuk kartu baru, dan periksa catatan kartu lama yang dipersempit.
2. Bahasa baru: tambah `ekstra` di `G4ATUR` (games4.js) bila judul kartunya berubah. Kartu en zh ja de nl yang levelnya punya soal isian: 2 soal per kartu baru lewat `tools/gcl_build.py`, soal lama yang maknanya pindah ikut dipindah.
3. `python3 tools/tx_tetangga.py --tulis`, `python3 tools/furi_buat.py` (bila ja), `python3 tools/padan_buat.py`, lalu rakit.
- Kartu lama tetap memakai ID lama dan makna pertama. Bila tetangganya sudah punya kartu, kartu lama cukup dipersempit.
- Berkas yang sudah dipasang jangan dipasang ulang.

## Sudah selesai
ja N5, N4, N3 tuntas. Phrasal verb Inggris B1 (36 kata kerja + kartu kategori COME, GET, GIVE, LOOK, BREAK, PUT, RUN, TAKE) tuntas. Putaran 9.15.0 (bahasa baru) dan 9.16.0 (en zh ja N2 de nl) terpasang.

## Belum: bahasa baru (calon, baca kalimatnya dulu)
- ko: topik1-006 은/는 (topik / kontras), topik2-033, topik2-047, topik2-048, topik2-050, topik2-053.
- ru: a1-002 это/вот, a1-027 instrumental (bersama / alat / profesi), a1-031 hari / bagian hari, a2-004, a2-013.
- ar: a1-026 لا/ما/لم, a1-030 jam / hari, a2-020 إنّ/أنّ/لكنّ.
- pt: a1-023 ter que / precisar / dever, a2-008, a2-018 já / ainda, a2-025 né / que!.
- tr: a1-016 kebiasaan / permintaan, a1-021, a1-025 önce / sonra, a1-027 daha / en, a1-028 -li / -siz.
- tl: a1-016 gusto / ayaw, a1-017, a1-031, a2-008 para, a2-024, a2-025.
- es: a1-013 tener, a1-020 jam / cuaca, a1-035, a1-036, a1-039, a2-025.
- fr: a1-001 être, a1-002 avoir, a1-007, a1-008 faire, a2-017, a2-023, a2-024.

## Belum: bahasa lama, sudah dibaca dan jelas bercampur
- nl: a1-042 … a1-049 (subjek / objek / milik), a1-070, a1-077 … a1-080 (satu ungkapan per kartu), b1-004 zou, b1-005 kunnen.
- zh: h1-102 (4 arah), h1-121 没 (tidak / belum), h1-107, h1-109, h1-112.
- ja: n2-029 一応.
- en: a1-042, a1-043, a1-046 (pembanding).

## Belum: bahasa lama, kalimatnya belum dibaca
- en: a1-006, 007, 013, 024, 025, 044, 045, 047, 059, 101; a2-080, 084, 087, 089 … 097, 100, 154; B1–C2. B2 phrasal verb yang masih berupa kelompok.
- zh: h2-010, 021, 028, 051, 054, 071, 072, 108, 130, 175, 180, 185, 190, 202, 211; h3-002, 011, 038, 048, 081, 084, 130; HSK 4–5.
- de: a2-015, a2-042, b1-009, c1-004, tabel deklinasi B1.
- nl: a2-075, a2-083, b2-029, 031, 032, 033, 035, 042, 078, 082, c1-009, 010, 027, 028.
- ja: n2-002, 080, 084, 110, 111, 162, 187; N1 (belum punya kalimat). eo belum diperiksa.
