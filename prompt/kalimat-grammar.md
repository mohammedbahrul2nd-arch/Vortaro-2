# Kalimat latihan grammar: bahasa lama (en nl de eo ja zh) dan aturan warna semua bahasa

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

Bahasa baru ditulis lewat `tools/gram_blok.py`: lihat `bahasa-sekali-jalan.md` §3. Aturan warna di bawah berlaku untuk semuanya. Yang belum punya kalimat, kurang dari 15, atau masih satu warna: `STATUS.md`. Jangan menghitung sendiri.

## Keputusan pemilik
- Tiap kartu 15 kalimat. Kalimat NATURAL lebih penting daripada jumlah: lebih baik kurang dari 15 daripada janggal.
- Kartu pengucapan dan A0 tidak dibuatkan kalimat. nl C1 «Reformasi ejaan» dan nl C2 pelafalan, ejaan, dan «Grammar Belgia» SENGAJA dilewati.
- Urutan: bahasa Inggris dikerjakan paling akhir. Jadi: ja N1, lalu menggenapi yang kurang dari 15, lalu en A2 → C2.
- Kartu yang sudah penuh tidak mengambil contoh dari Pustaka.

## Alur
1. `python3 tools/gsb_next.py ja "N1" 12` mencetak kartu berikutnya (nomor, judul, pola, contoh).
2. Tulis satu berkas di /tmp (format di kepala `tools/gsb_build.py`, 6 kolom). Romaji: tulis 4 kolom, lalu `python3 -I tools/gsb_rom.py mentah.txt` (butuh cutlet). Pinyin otomatis.
3. `python3 tools/gsb_build.py ja "N1" berkas.txt` sampai 0 galat, lalu ulangi dengan `--pasang`. Mandarin: cek kata di luar level dengan `python3 tools/gsb_lvl.py berkas_HSK4.txt`.
4. Jepang: `python3 tools/furi_buat.py`. Semua: `python3 tools/padan_buat.py`; en: `python3 tools/bacaan_buat.py`.
5. `python3 tools/rakit.py "ringkasan"`.

## Aturan isi
1. Kalimat memuat pola kartu itu, berdiri sendiri, urut pendek ke panjang, beragam subjek dan situasi, diakhiri tanda baca. zh/ja 8–35 aksara (minimal 5), bahasa lain 6–20 kata.
2. Kosakata tidak melebihi level kartu. Tidak ada kalimat yang sama di dua kartu.
3. Kunci = bagian terpendek yang utuh, satu jawaban wajar, muncul TEPAT SEKALI, termasuk sebagai potongan kata lain (at ⊂ father, auf ⊂ laufen, iam ⊂ tiam, 在 ⊂ 现在). Kunci pendek: perpanjang («bei der»), jangan di awal kalimat.
4. Pola terpisah ditulis `A … B`; pola berulang: kunci rentang («有的X，有的»).
5. Arti Indonesia tepat dan natural; `-` bila pola tidak punya padanan. Jangan memakai ？ di tengah kalimat Mandarin.
6. Romaji dibaca ulang: 開く aite atau hiraite, 空いている suite, 辛い karai, 十分 juppun atau jūbun. Kata tanpa pinyin: `PIN_EXTRA` di `tools/gcl_build.py`; nama diri: `北京{Běijīng}`.

## ATURAN WAJIB: SATU KARTU = SATU MAKNA (keputusan pemilik, 9.15.0)
- Satu kartu grammar hanya menjelaskan SATU konsep: satu makna dalam satu konteks. Bentuk yang sama dengan arti Indonesia berbeda («에» = ke / pada) = kartu berbeda. Dua bentuk dengan fungsi berbeda (sebelum / sesudah, boleh / tidak boleh) = kartu berbeda.
- Tanda harus dipecah: judul atau artinya memakai «dan», «;», atau koma antar-arti; kotak bentuk berisi arti berbeda; terang di arti Indonesia berbeda-beda; satu aturan hanya berlaku untuk sebagian kalimat.
- TIDAK dipecah: variasi bentuk dari makna yang sama (이/가, 와/과, akhiran orang, bentuk lampau), sinonim yang bisa saling ganti (надо/нужно), dan kartu yang memang membandingkan dua hal (ser atau estar?). Kartu pembanding hanya boleh ada bila tiap bentuk sudah punya kartunya sendiri.
- Judul = pola + satu arti: «에: ke (tujuan)». Kasus khusus menyebut kartu tetangganya supaya tidak tertukar.
- Tiap kartu hasil pecahan: 3 contoh + 15 kalimat, semuanya dengan makna kartu itu, dua warna, tanpa kalimat ganda di bahasa yang sama.
- Kartu lama tetap ada dengan ID lama dan makna pertama; makna lain menjadi kartu baru di AKHIR level (progres pengguna aman).
- Jangan menyalin arti, catatan, atau kalimat dari situs lain. Daftar pola boleh dipakai sebagai acuan; penjelasan dan kalimat ditulis sendiri dalam bahasa Indonesia, tanpa terjemahan Inggris.
Cara memecah dan sisanya: `pecah-makna-grammar.md`.

## SOROTAN DUA TINGKAT: TERANG & GELAP (berlaku SEMUA bahasa)
Dipakai di sisi asing DAN sisi arti Indonesia.
- **Terang = prioritas**: penanda yang membawa makna topik kartu: pola grammar, kata penanda (もう, sudah, already), penanda kala/aspek/negasi (ました・した, -is, -ed).
- **Gelap = ancang-ancang**: kata isi tempat penanda itu menempel atau diterapkan (akar kata kerja/sifat/benda). Pembaca mulai bersiap dari sini.
- Subjek, objek, keterangan, partikel, dan kata lain di luar itu TIDAK disorot.

Contoh topik «sudah melakukan X» (terang / gelap):

| Bahasa | Kalimat | Terang | Gelap |
|---|---|---|---|
| id | (saya) sudah makan | sudah | makan |
| ja | もう食べました | もう, ました | 食べ |
| zh | 我已经吃了 | 已经, 了 | 吃 |
| en | I have already finished | have, already, -ed | finish |
| de | Ich habe schon gemacht | habe, schon, ge-, -t | mach |
| nl | Ik heb al gewerkt | heb, al, ge-, -t | werk |
| eo | Mi jam manĝis | jam, -is | manĝ |
| es | Ya he comido | Ya, he, -ido | com |
| fr | J’ai déjà mangé | ai, déjà, -é | mang |

- Sisi asing boleh memotong DI DALAM kata (akar gelap, imbuhan terang); ini pengecualian dari aturan batas kata.
- Bentuk lebur/tak teratur yang tak bisa dipisah dengan jujur (ate, fui) → seluruh kata terang.
- Penanda tanpa padanan Indonesia tetap terang di sisi asing; jangan dipaksakan di arti.
- Konsisten dalam satu kartu.
- Format: kolom 4 `terang // gelap` (mis. `sudah // makan`); kolom 6 = sorotan asing (mis. `もう … ました // 食べ`); kolom 5 tetap romaji/IPA, boleh kosong. Tanpa `//` = semuanya terang. `kunci` (kolom 3) TIDAK berubah karena dipakai soal rumpang.
- Wajib untuk SEMUA kalimat baru. `python3 tools/cek_2warna.py` (di dalam rakit) menggagalkan rilis bila kartu baru belum dua warna.

### Pola baku per jenis kartu (dipakai di ja N5–N3 dan de A1; ikuti agar konsisten)
| Jenis kartu | Terang | Gelap |
|---|---|---|
| Pola/akhiran (てはいけない, -ed) | polanya | akar kata yang ditempeli |
| Konjugasi kata kerja | akhiran (`e#1`, `st`, `t`) | akar (`wohn`) |
| Kata bantu/modal | kata bantunya | kata kerja/sifat/benda utama |
| Artikel, preposisi, partikel | artikel/preposisi/partikel | kata benda yang ditempeli |
| Kata ganti, kata tanya, Ja/Nein, angka | kata itu | (tidak ada) |

- Penanda tanpa padanan Indonesia: kolom 4 `- // kata isi` (mis. が, ている kebiasaan, konjugasi).
- Potongan pendek yang muncul lebih dari sekali WAJIB `#n` (kemunculan ke-n): `か#1 … か#2`, `e#2`, `dingin#2`. Tanpa `#n` semua/yang pertama ikut tersorot.
- Kata Indonesia disalin utuh dari arti. Arti tidak menambah kata yang tak ada di kalimat asing (mis. «mobil baru» untuk *ein Auto*).
- Romaji/IPA dibaca ulang: 開く «aite» (terbuka sendiri) vs «hiraite» (membuka sesuatu), 空いている «suite», 辛い «karai», 十分 «juppun» (10 menit) vs «jūbun» (cukup), 寝ちゃ «nechaa», kōhī, pātī.
