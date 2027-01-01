# tr1 — Turki: infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (lebih ringan bila ko1 sudah membuktikan pola).

## Keputusan dasar
Kode `tr`, nama «Turki», suara tr-TR, warna belum dipakai. Level A1–C2. Tanpa kolom romanisasi (huruf Latin; lafal teratur).

## Pekerjaan (satu butir per batch)
1. Rangka data SUDAH ADA (`tools/tr_src/`, `tools/baru_build.py` → `data-tr.js`); tidak perlu tr_build.py atau 10 kata percobaan. Sisa butir ini: 1 kartu grammar percobaan.
2. Daftarkan `tr` di semua tempat pada tabel peta §2.
3. Huruf i/ı/İ/I (PALING RAWAN): `'I'.toLowerCase()` menghasilkan i, seharusnya ı. Buat satu fungsi huruf kecil per bahasa (`toLocaleLowerCase('tr')`) dan pakai di libLow, pencocokan jawaban, pencarian, highlight. Di Python gsb_build, `re.I`/`.lower()` juga salah: ganti untuk tr.
4. Audit `[a-z]`, `\b`, `\w` (ç ğ ı ö ş ü putus) dan penghapus diakritik NFD: ı≠i, ş≠s, ö≠o adalah huruf berbeda.
5. Apostrof nama diri (İstanbul'da) harus satu token di Pustaka.
6. Highlight: `libTrSets` dengan aglutinasi: harmoni vokal, kasus (-ı, -a, -da, -dan, -ın), jamak, milik, bisa bertumpuk (evlerimizde). Bangkitkan bentuk dari akar + tabel, termasuk pelunakan (kitap → kitabı, gitmek → gidiyor). Jangan mencocokkan substring bebas.
   Bentuk verba diambil dari fungsi `kjTr` di `docs/js/konjug.js` (pakai ulang, jangan menulis konjugator kedua); hanya kasus, milik, dan jamak nomina yang perlu dibuat baru.
7. Deteksi Pustaka (ğ, ş, ı, kata fungsi bir, ve, bu, için, değil); TTS/SR tr-TR; Kelas AI: AIP.tr, AIFORM.tr.
8. Tes `test_turki.js`: daftar, i/ı, bentuk bertumpuk, pelunakan, tidak ada false positive.

## Juga WAJIB di tahap ini (pada fr/es semua ini menyusul belakangan dan jadi kerja ulang)
- Putuskan butir `bahasa-sekali-jalan.md` §4; uji highlight dua tingkat di kartu percobaan.
- Pustaka, garis bawah kosakata (VTLG, vtTokens, VTFWS.tr), Kosakata Baru (XC_FW, XC_LN), AD_FW di Adaptasi.
- Editor kartu + ekspor/impor (termasuk romanisasi contoh bila ada), tombol sembunyi bacaan, onboarding pilih bahasa.
- Peringatan salah partikel/akhiran (bila relevan), pencocokan jawaban.
- vclue_build.js membaca data-tr.js; gcl_dump/gsb_next mengenal `tr`; ambang cakupan GCL (GCMIN) di tes.

## Selesai bila
- Kata yang sudah ada dan 1 kartu percobaan tampil benar di Kartu, Pustaka (tersorot), rumpang; semua tes lulus.

## Progres
- SUDAH: kosakata A1, TTS; data dimuat di index.html dan tests/load.js.
- SUDAH: tabel verba (konjug.js). BELUM: huruf i/ı (butir 3), grammar, Pustaka/highlight, pengenalan suara selain kode bahasa, Kelas AI, tes khusus.
