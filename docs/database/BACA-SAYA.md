# Folder database

Satu-satunya tempat isi Vortaro: kosakata, grammar, kalimat, soal game, clue, pelajaran huruf, furigana, lencana, dan teks prompt AI. Aplikasi membacanya langsung, jadi tidak ada salinan lain yang perlu disamakan.

| Berkas | Isi | Kolom |
|---|---|---|
| `bahasa.json` | 14 bahasa | kode, nama, warna, level_kosakata, level_grammar |
| `konsep.json` | arti Indonesia, satu baris per arti | id, arti, urutan_bahasa |
| `kosakata/<kode>.json` | kata per bahasa | konsep, urut, kata, baca, contoh, level, catatan, baca_contoh |
| `bentuk/<kode>.json` | jamak, konjugasi, bentuk sifat | jenis (n/v/a), kata, bentuk |
| `grammar/<kode>.json` | kartu grammar | id, level, bagian, judul, fungsi, pola, contoh, catatan, kasus_khusus, bentuk, judul_fungsi, judul_catatan, kode, tag, mirip, urut_saran, sorot_contoh |
| `kalimat/<kode>.json` | kalimat latihan tiap kartu grammar | kartu, urut, kalimat, baca, arti, kunci, sorot_arti, sorot_kalimat |
| `grammar_pov/<kode>.json` | penjelasan tiap kartu dari sudut pandang orang Indonesia; wajib satu per kartu, 12–260 huruf, urut seperti `grammar/` | kartu, catatan |
| `kalimat_kosakata/ja.json` | kalimat tambahan kosakata N3 | kartu, urut, kalimat |
| `tag_grammar.json` | fungsi grammar (kemampuan, sebab, waktu …) | id, induk, nama |
| `grammar_hubungan.json`, `grammar_tertukar.json`, `grammar_prasyarat.json` | pasangan yang dibandingkan, kelompok yang sering tertukar, kartu yang perlu dikuasai dulu | memakai kolom `kode` kartu |
| `clue_kosakata.json` | pembeda kata yang artinya mirip; tampil bila kolom catatan kata itu kosong | bahasa, konsep, kata, clue |
| `grammar_ciri.json`, `grammar_mirip.json`, `grammar_beda.json` | grammar Jepang: ciri pembeda, kartu mirip, dan beda sepasang kartu | |
| `furigana.json` | pemenggal kata dan cara baca Jepang; dibuat `tools/furi_buat.py` | tulisan, baca, dasar |
| `kata_bantu.json` | arti kata umum yang tidak punya kartu (kata fungsi, angka, bentuk tak teratur, nama negara), dipakai popup ketuk kata; arti berawalan `!` menang atas kartu yang tidak cocok | bahasa, kata, arti |
| `padanan.json` | padanan kata asing dan Indonesia untuk sorotan arti; dibuat `tools/padan_buat.py` | bahasa, kata, padanan (`arti:nilai`) |
| `bacaan/<kode>.json` | cara baca per bentuk kata: IPA (en, fr), nomor huruf bertekanan (ru); dibuat `tools/bacaan_buat.py`, diambil aplikasi hanya bila fiturnya menyala. Sumber: `docs/lisensi/bacaan.txt` | kata, bacaan |
| `prompt_ai.json` | keterangan tiap bahasa, aturan, dan contoh untuk prompt AI | bagian, kunci, isi |
| `poliglot.json` | «Useful for polyglot»: tabel `kata` (kata serumpun; unsur ketiga anggota = konsep asalnya bila berbeda), `palsu` (mirip tetapi beda arti), `grammar` (pola yang sama antarbahasa); dibuat `tools/poliglot_buat.py` | |
| `pemula.json`, `lencana.json` | beberapa tabel (di bawah) | |
| `game/*.json` | soal game (tabel di bawah) | |
| `schema.sql` | tabel untuk Supabase | |

Kerangka kalimat prompt AI ada di `docs/js/prompt/`, karena berupa kode yang menyusun teks dari level, kartu, dan pilihan pengguna.

## Isi `pemula.json`
| Tabel | Isi |
|---|---|
| `huruf_pelajaran` | nama dan keterangan pelajaran A0 (14 bahasa) |
| `huruf_butir` | huruf dan bunyi tiap kelompok. Kelompok baru HANYA di akhir: progres memakai nomor kelompok |
| `huruf_goresan` | urutan goresan untuk latihan menulis; dibuat `tools/goresan_buat.py` |
| `kata_awal` | kata yang didahulukan untuk pemula, dari yang paling penting |

Sumber goresan: Jepang dari KanjiVG, hak cipta Ulrich Apel, CC BY-SA 3.0 (kanjivg.tagaini.net). Mandarin dari Make Me a Hanzi / hanzi-writer-data, Arphic Public License (`docs/lisensi/ARPHICPL.TXT`). Keduanya disederhanakan. Korea, Rusia, Arab buatan Vortaro. Keterangan ini harus ikut ke mana pun datanya dipindah.

## Isi `lencana.json`
| Tabel | Isi |
|---|---|
| `umum` | lencana kebiasaan, jumlah, dan lintas bahasa. `{n}` = angka target, `ambang` = daftar targetnya, `berlipat` 1 = berlanjut setelah target terakhir |
| `tema`, `kata_tema` | koleksi tema dan kata yang dihitung (koma = butir, garis tegak = pilihan kata) |
| `bahasa`, `bahasa_khusus` | sapaan dan nama tiap bahasa; lencana yang hanya ada di satu bahasa (`pola` = pola kata yang dihitung) |
| `hari` | hari istimewa (tanggal-bulan); kolom `bahasa` terisi = hanya didapat dengan menjawab kartu bahasa itu |
| `rahasia` | lencana rahasia dan petunjuknya |
| `trivia` | fakta hadiah tiap lencana, di bawah 190 huruf |

`bagian` mengatur urutan tampil. ID dan ambang yang sudah dirilis jangan diubah; ambang baru hanya di ujung. Cara menghitungnya ada di `docs/js/lencana.js` dan `level.js`. Di Supabase nama tabelnya `lencana_<nama tabel>`.

## Isi `game/`

Satu berkas per tema, masing-masing memuat beberapa tabel. Di Supabase nama tabelnya `game_<nama tabel>`.

| Berkas | Tabel |
|---|---|
| `soal_grammar` | `soal_grammar` (isian grammar), `kata_setara` (kata yang sama-sama benar atau sekelas) |
| `penggolong` | Mandarin: `penggolong`, `penggolong_benda`, `penggolong_pola`, `penggolong_kalimat`, `penggolong_ragam` (l = lisan lazim, d = diperdebatkan). Jepang: `penggolong_jepang`. Kata satuan di kartu: `kata_satuan`, `kata_satuan_baca` |
| `nomina` | `pola_nomina` (jamak dan genitif de, nl), `bingkai_kalimat`, `satuan_ukur` (game harga) |
| `verba` | `phrasal_verb`, `phrasal_verb_kalimat` (en), `verba_awalan` (de, nl), `awalan_nyata` (verba yang benar ada, tidak boleh jadi pengecoh), `preposisi` (en de nl) |
| `kasus` | Jerman: `kasus_preposisi`, `kasus_frasa`, `kasus_verba`, `kasus_verba_preposisi`, `kasus_dua_arah`, `kasus_benda`. Rusia: `kasus_rusia` (dibuat `tools/khas_buat.py`) |
| `bicara` | `bicara_rumpang` (Speaking Cloze), `bicara_ulang` (Shadowing) |
| `khas` | `akar_arab`, `fokus_tagalog`, `nomina_turki` |

Baris baru ditambahkan di akhir kelompoknya; jangan menghapus atau mengacak baris lama, karena sebagian jadwal hafalan game memakai urutan baris.

## Mengedit
- Satu baris = satu kata. Ubah kata, contoh, level, atau catatan langsung di barisnya.
- **Jangan mengubah `konsep`, `urut`, atau susunan baris.** ID kartu dibentuk dari sana (`N:hobi@ja`, kata kedua `N:hobi@ja~1`), dan jadwal hafalan pengguna menempel pada ID itu.
- Kata baru: `python3 tools/pasang_kosakata.py`. Konsep baru selalu di akhir `konsep.json`.
- **Jangan mengubah `id` dan `kode` kartu grammar**, walau judulnya diganti.
- Warna kalimat: `terang // gelap`; `kata#2` = kemunculan kedua. Jangan ditulis tangan; pakai alat di bawah dengan kalimat bertanda `{terang}` `[gelap]`.
- Kartu grammar baru + kalimatnya (bahasa baru): `tools/gram_blok.py`. Memecah kartu: `tools/gram_pecah.py` (bahasa baru), `tools/split_umum.py` (en zh ja de nl).
- Catatan sudut pandang Indonesia: `tools/pov_pasang.py` (wajib untuk kartu baru). Keadaan semua isi: `prompt/STATUS.md`.
- Kalimat untuk kartu yang belum punya: `tools/gsb_next.py` (daftar), `tools/gsb_build.py` (pasang).
- Soal isian grammar: `tools/gcl_build.py`. Clue kosakata: `tools/vclue_cari.js` (calon), `tools/vclue_tambah.py` (pasang). Soal game lain: edit barisnya langsung.
- Setelah mengedit: `node tools/db.js --cek`, lalu `python3 tools/rakit.py --cek`.

## Memindahkan ke Supabase
1. `python3 tools/db_csv.py hasil_csv` membuat CSV.
2. Di Supabase, buka SQL Editor dan jalankan `schema.sql`.
3. Di Table Editor, impor CSV sesuai nomor di nama berkasnya: mulai dari 1. Nama setelah nomor = nama tabelnya.

Tabelnya terkunci sejak awal: hanya pemilik yang bisa membukanya lewat dashboard. Kunci `service_role` tidak boleh ada di aplikasi, repositori, atau chat.

Mengunci Supabase tidak menyembunyikan isi yang ikut diterbitkan bersama aplikasi: apa pun yang dibaca aplikasi di HP pengguna bisa disalin orang yang paham teknis.
