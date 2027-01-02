# Alat pembuat isi (jangan ditulis ulang)

Semua skrip yang dulu hanya ada di folder sementara. Folder kerja: `/tmp/kerja` (tidak ikut proyek). Bahan acuan diunduh ke sana, tidak disimpan di proyek (`prompt/hak-cipta.md`).

| Alat | Gunanya |
|---|---|
| `calon.py hitung <kode…>` lalu `calon.py <kode> 0 300` | daftar konsep yang belum ada di satu bahasa, urut dari yang paling berguna |
| `pt.py` (+ `ptbuat.py`, `pt_jamak.txt`) | `/tmp/kerja/pt/*.txt` → berkas siap pasang; jamak dan feminin otomatis |
| `ar/ar.py` (+ `k.py`) | `/tmp/kerja/arw/1.txt` … `7.txt` → siap pasang; akar verba lemah, kata ganda, level Kelly |
| `ru/cek.py`, `ru/bentuk.py`, `ru/khusus.py`, `ru/pasang.py` | `/tmp/kerja/ru/{n1..n4,v,a,o}.txt` → periksa kata dan tekanan, buat bentuk, cocokkan kamus, pilih 1.000 termudah |
| `khas.py`, `khas_fr.py` | kata khas 8 bahasa dari `/tmp/kerja/khas/<kode>.txt` → siap pasang |
| `fr_ipa.py` (`kata`, `kalimat`), `fr_ipa_blok.py <berkas>` | IPA Prancis untuk kata, kalimat, dan berkas blok grammar |
| `clue_cek.js` | kartu 8 bahasa baru yang masih butuh clue, dan kalimat yang dipakai dua kartu |
| `poliglot_beda.py <level>`, `poliglot_sus.py`, `poliglot_dekat.py <level>`, `poliglot_han.py <level>`, `poliglot_palsu.py <level>`, `poliglot_silang.py <level>`, `poliglot_korea.py <level>`, `poliglot_kognat.py <berkas>`, `poliglot_pasangpalsu.py`, `poliglot_pasang_baris.py`, `poliglot_cekgram.py` | memperluas «Useful for polyglot», urutannya di `prompt/poliglot.md` |
| `rilis.sh "<ringkasan>" <versi>` | seluruh langkah rilis, jalankan di latar belakang |

Bahan: Kelly ru dan ar (`kelly/ru_m3.xls`, `kelly/ar_m3.xls`) dan `russian-dictionary/` dari GitHub, `ipa-dict/` dari GitHub open-dict-data. Alamatnya di `prompt/kosakata-level.md` §4.

Bentuk baris masukan (baris `#N`, `#V`, `#A`, `#O` memulai jenis kata; nama konsep tanpa awalan):
- pt: `gaji|o salário|O salário cai no quinto dia útil.|Gaji masuk pada hari kerja kelima.|clue`
- ar: `N:lingkungan|بِيئَة|kalimat|arti|f;بِيئَات|clue` (verba: bentuk kini;perintah)
- ru: nomina `hubungan|связь|kalimat|arti|clue`; verba `mendidik|воспи'тывать|воспита'ть|kalimat|arti|clue`; sifat dengan komparatif di kolom ketiga. Tanda `'` = tekanan.
- khas: `N|nama konsep Indonesia|kata|kalimat|arti|clue|level|bentuk…`
