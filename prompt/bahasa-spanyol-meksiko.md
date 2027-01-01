# Bahasa Spanyol Meksiko (es)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.
Baca dulu `bahasa-baru-dasar.md`. Kode `es`, suara dan ragam es-MX.

## Kosakata terbaru (8.12.165) — menggantikan angka lama di Progres; diperbarui 9.35.0
Keadaan 9.35.0: kosakata A1 765, A2 731, B1 692, B2 103; grammar A1 39, A2 37, B1 20. Tambah kata lewat `pasang_kosakata.py`, kartu lewat `gram_blok.py es "<LEVEL>"`. Acuan: silabus Cervantes; kata Spanyol diganti padanan Meksiko, bedanya di clue. Lihat `kosakata-level.md`. 

## Progres
- Tampilan tabel verba sudah jadi; imperatif tú/usted dibangkitkan `kjEs` (konjug.js), jangan ditulis di DXS.
- v8.12.20: Tahap A percobaan: 100 kata A1 (`tools/es_src/A1_*.txt`, dibangun `python3 tools/es_build.py` → `docs/js/data-es.js`; Excel tinjauan: `python3 tools/es_xlsx.py hasil.xlsx`). Tahap 0 dasar: D.L `es`, bentuk kata (DXS), suara es-MX, tes. Disetujui.
- v8.12.21: batch 2 (+150, total 250 kata A1); pemilik menyetujui lanjut. Tes `test_es` memastikan semua baris sumber terpasang (es_build melewati kunci yang tak ada di D.C tanpa pesan).
- v8.12.22: batch 3 (+150, total 400 kata A1).
- v8.12.23: batch 4 (+150, total 550 kata A1).
- v8.12.24: batch 5 (+93, total 643 kata A1). Daftar acuan A1 Prancis habis (kecuali «milik mereka»: su sudah dipakai «miliknya»). Berikutnya: grammar A1.

- **Utang:** `tools/gsb_src/es_A1.txt` (33 kartu) masih satu tingkat → diaudit lewat `audit-grammar.md`. Kartu es BARU langsung dua tingkat.

## Ragam
- Pakai kata Meksiko sebagai utama: carro, computadora, celular, camión (bus), alberca, jugo, papa, platicar, departamento (apartemen), lentes, boleto, ahorita.
- ustedes untuk jamak; vosotros tidak diajarkan (hanya catatan). Tú/usted sesuai konteks. Voseo tidak dipakai.
- Slang (órale, padre, güey) hanya di level B1+, diberi label ragam; yang kasar diberi peringatan.
- Kata yang berbeda arti/kasar di Spanyol vs Meksiko dijelaskan di clue (mis. coger).

## Bacaan
Ejaan Spanyol teratur, jadi IPA tidak wajib: kolom bacaan kosong, kecuali kata yang menyimpang (México /ˈme.xi.ko/, serapan, nama Nahuatl). Kalau ingin IPA penuh seperti Prancis, tanyakan dulu padaku.

## Kartu & grammar
- Nomina dengan artikel el/la (el agua: feminin). Tombol «Salah artikel» berlaku.
- Bentuk: jamak, feminin adjektiva, konjugasi (presente · pretérito · participio), tanpa vosotros.
- Aksen dan ñ wajib benar; pencocokan jawaban: beri tahu bila hanya aksen yang salah.
- Grammar A1: ser/estar, hay, artikel/gender, presente -ar/-er/-ir, gustar, negasi, pertanyaan ¿…?, ir a + infinitivo, refleksif dasar.
- Kelompok rawan tertukar: ser/estar, por/para, pretérito/imperfecto, saber/conocer, pedir/preguntar, llevar/traer, subjuntivo/indikatif.

## Jamak & kasus unik (wajib ditangani)
- Semua nomina punya entri jamak. Perhatikan: z→ces (lápiz/lápices), aksen hilang/muncul (canción/canciones, joven/jóvenes), tetap (el lunes/los lunes), hanya/lazim jamak (vacaciones, lentes, tijeras).
- Gender menipu: la mano, la foto, el día, el mapa, el problema; el agua/las aguas.
- Gender beda arti → kartu terpisah: el/la capital, el/la papa, el/la cura. Dua gender satu bentuk: el/la estudiante.
- Adjektiva memendek: buen, mal, primer, gran; posisi mengubah arti (gran/grande, pobre).
- Kata kerja: perubahan akar (e→ie, o→ue, e→i), bentuk yo (tengo, conozco), ejaan (busqué, llegué, empecé), pola gustar, refleksif yang mengubah arti (ir/irse), letak pronomina objek, "a" personal.
- Diminutif khas Meksiko (ahorita, cafecito) dijelaskan di clue.
- v8.12.25: +40 kata (39 konsep yang dipakai ≥3 bahasa lain + «milik mereka»), total 683. Acuan cek celah: konsep A1 di ≥3 dari de/en/nl/eo, bukan hanya daftar Prancis. Berikutnya: grammar A1.
- v8.12.26: grammar A1 10 kartu (tools/es_src/A1_grammar.txt) + 150 kalimat (tools/gsb_src/es_A1.txt), soal rumpang es. SISA: ir a, refleksif, ser vs estar, kata sifat (kesesuaian), kata kerja akar berubah, tak teratur (ir, tener). Kartu baru hanya di AKHIR.
- v8.12.29: +7 kartu grammar A1 (#10 ir, #11 ir a, #12 tener, #13 akar berubah, #14 refleksif, #15 kata sifat, #16 ser vs estar), masing-masing 15 kalimat; total 17 kartu/255 kalimat. Daftar SISA grammar A1 sebelumnya sudah habis. Berikutnya: tambahkan «grammar es» di tests/semua_tes.txt bila menambah kartu; kunci GSB dicek sebagai substring (es⊂fiesta/lunes/mesa; kapital berpengaruh).
- v8.12.30: +4 kartu (#17 posesif, #18 kata tunjuk, #19 jam & cuaca, #20 preposisi tempat); total 21 kartu/315 kalimat. Grammar A1 dianggap TUNTAS. Berikutnya: sisa Tahap 0, lalu tahap E (clue kosakata + TX).
- v8.12.31: audit kecukupan A1 (daftar bertema ±540 kata; acuan jumlah kartu: Prancis 29). +105 kata dasar (total 788; boleh >1 entri per konsep, tambahkan di AKHIR agar indeks ~1 stabil) dan +8 kartu (#21–#28); total 29 kartu/435 kalimat. Sisa kata di daftar audit sebagian sudah diajarkan lewat grammar (estar, hay, este…) atau sengaja tak dibuat (res, pantalón, calcetín sudah ada dalam bentuk lain). Frasa «mal», «mucho gusto» sebaiknya ditinjau pemilik (konsep pinjaman).
- SISA (menggantikan baris SISA lama): sisa Tahap 0 (teks/Pustaka/kosabaru/adapt/AI/game, abaikan artikel saat mencocokkan, peringatan aksen, «Salah artikel»), bentuk/clue (tahap E), lalu A2.
- v8.12.33: audit A1. +46 kata dasar (total 834), +3 kartu (#29 estar+gerundio, #30 también/tampoco, #31 mí/ti/conmigo) = 32 kartu / 480 kalimat.
- v8.12.34: audit ulang A1: total 860 kata, 33 kartu (+más/menos que), 495 kalimat.

## Sorotan (highlight) WAJIB benar
- Sorotan hanya kata di arti yang benar-benar menerjemahkan pola/kunci. Bila tak ada padanan, isi `-` (jangan menebak). Contoh salah: `soy` → «seorang», `son las tres` → «pukul», `está fría` → «sudah».
- Kata utuh, disalin persis dari arti, muncul tepat sekali (atau `kata#n` pada kemunculan yang benar).
- Kunci harus cocok huruf besar/kecilnya dengan kalimat dan tidak muncul sebagai potongan kata lain.
- Setiap batch: baca ulang SEMUA pasangan kunci–sorotan satu per satu, lalu lihat tampilan sorotan kartu di browser sebelum dikirim.

## Sorotan dua tingkat (terang & gelap) — WAJIB sejak kalimat pertama
KODE SUDAH MENDUKUNG. Setiap kalimat GSB baru ditulis 6 kolom: `kalimat | arti | kunci | terang // gelap (arti) | IPA/bacaan | terang // gelap (asing)`, judul blok diberi `[2warna]`. Aturan lengkap dan pola baku: `_template-kalimat-grammar.md` bagian «SOROTAN DUA TINGKAT». `python3 tools/cek_2warna.py` harus lulus.
- v8.12.74: infrastruktur fr/es di Pustaka (deteksi, bentuk kata, abaikan artikel), garis bawah kosakata, Kelas AI (AIP, AIFORM), peta grammar, Kosakata Baru. SISA: baris IPA (fr) di Pustaka/Kelas AI (AIROM + parser), IPA kalimat di editor/ekspor, tombol sembunyi IPA, «Salah artikel», Adaptasi Level, game.

## LANJUTAN infrastruktur (mulai v8.12.74) — bila terputus, kerjakan yang belum [x]
Aturan: tanpa game; `node tests/jalankan.js` harus SEMUA LULUS; tutup dengan `python3 tools/rakit.py "..."`.
- [x] 1. IPA fr di Pustaka (baris «IPA:» / «/…/» tersimpan & tampil) + prompt Kelas AI meminta IPA
- [x] 2. Sembunyi/tampil IPA · IPA kalimat (kolom ke-6) di editor & ekspor/impor
- [x] 3. «Salah artikel» fr/es
- [x] 4. Adaptasi Level fr/es
Selesai di v8.12.75. Sisa: uji tampilan manual di HP, game fr/es (di luar lingkup ini), dan isi konten (kosakata/grammar lanjutan).

## LANJUTAN infrastruktur 2 (mulai v8.12.75)
- [x] a–d selesai di v8.12.76.
- [x] e. selesai di v8.12.77 (dari tabel DXF/DXS; imparfait/subjuntivo belum ada di tabel). Sisa: uji tampilan di HP.
- v9.34.0: grammar B1 20 kartu / 300 kalimat (futuro, condicional, pluscuamperfecto, subjuntivo, dua objek, se, relatif, seguir/llevar + gerundio, por/para, kalimat tak langsung). SISA: B2 (imperfecto de subjuntivo, si + hubiera, voz pasiva), kosakata B2+.
