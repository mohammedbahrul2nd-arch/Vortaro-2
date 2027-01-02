# Membenahi warna sorotan kartu grammar lama

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

Masalah: kalimat dan artinya benar, tetapi warnanya masih satu tingkat atau tidak tepat. Bahasa baru sudah benar semua; sisanya hanya bahasa lama. Daftar sisa per level: kolom «satu warna» di `STATUS.md`; ID kartunya di `tools/sorot_belum.txt`.

## Keputusan pemilik
- Bila saat membaca menemukan kalimat, arti, romaji, atau kunci yang salah, LANGSUNG dibetulkan.
- Kartu yang tercatat di `tools/grammar_diaudit.txt` jangan diperiksa lagi.

## Urutan (maksimal 40 kartu sekali jalan)
1. de A1 yang tersisa. 2. ja N2. 3. de A2–C1, nl, en, eo, zh.
Kode tampilannya sudah selesai. Jangan mengubah gram.js untuk pekerjaan ini.

## Cara
1. Baca semua kalimat kartu di `docs/database/kalimat/<kode>.json`; isi `sorot_arti` dan `sorot_kalimat` dengan `terang // gelap`.
2. Pola baku per jenis kartu dan contohnya: `kalimat-grammar.md` bagian «SOROTAN DUA TINGKAT».
3. `python3 tools/audit_sorot.py` memberi calon yang meleset (bukan vonis). Pola berpasangan (semakin … semakin) memang menyorot keduanya.
4. Selesai satu bagian: tambahkan ID kartu ke `tools/grammar_diaudit.txt`, lalu `python3 tools/cek_2warna.py --perbarui`, lalu rakit.

## Kriteria sorotan benar
- Sorotan TERANG = padanan fungsi grammar di kartu itu (kata isi hanya boleh GELAP, lihat di bawah): für → "untuk" (bukan "untukmu" seluruhnya).
- Seminimal mungkin tetapi utuh; pola terpisah pakai "A … B" (tidak hanya … tetapi juga).
- Kata sama muncul dua kali → pilih yang sesuai posisi fungsi.
- Makna melebur dalam imbuhan/kata lain (bester → "terbaik") → sorot unit terkecil yang mewakili.
- Tidak ada padanan (mis. kopula) → tanpa sorotan, jangan dipaksa.
- Konsisten antar-15 kalimat dalam satu kartu.
