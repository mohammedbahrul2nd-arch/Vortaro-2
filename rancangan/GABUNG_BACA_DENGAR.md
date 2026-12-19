# Rancangan: gabungkan «Dengar» dan «Baca» di Pustaka (Tugas B, tahap a) — MENUNGGU PERSETUJUAN

Status: hanya pemetaan. Belum ada kode yang diubah (8.7.2 = dokumen ini saja).

## 1. Temuan penting (koreksi istilah)
- `libKind` hanya `'r'` (Teks) dan `'d'` (Dialog); `S.sl` = Kalimat. Itu BUKAN Baca/Dengar. Tab Teks/Dialog/Kalimat tidak disentuh.
- «Baca» dan «Dengar» adalah dua tab di **Studio Teks** (`lpStudioR`, pustaka.js ~968): `['b','📖 Baca'],['d','🎧 Dengar'],['l','🎯 Latih']`. Keduanya sudah memakai state yang sama (`LP`), pemutar TTS yang sama (`lpSpeak`) dan `vtHtml` yang sama, jadi garis bawah `.vt` + popup `#vtp` sudah hidup di dua tab itu.
- Tab Baca sudah punya tombol ▶ (`rdAct 'pp'`), sorotan kalimat (`rdMark/rdSync/rdHl`) dan ▶ per kalimat (`data-rd=go`). Jadi penggabungan = memindahkan kontrol Dengar ke Baca, bukan menulis ulang pemutar.
- Tombol ▶ Putar / 📖 Baca di kartu Pustaka (`libplay`, `libdet`) memanggil `lpOpen(it,s,'d'|'b')`.

## 2. Tabel fitur
| Fitur | Baca (`rd*`) | Dengar (`lp*`) | Usulan |
|---|---|---|---|
| Garis bawah kosakata `.vt` + popup | ya (`vtHtml`, `rdSentHtml`) | ya (`lpNow`, `lpListR`) | tetap di Baca (satu-satunya tampilan teks) |
| Grammar 🧩 | lewat opsi `vtG` | chip 🧩 | pindah chip ke bilah Baca |
| Putar/Jeda | ya (`rdpp`) | ya (`lpCtl`) | satu tombol (sudah sama) |
| Sebelumnya/berikutnya kalimat & paragraf | tidak | ya (`prev/next/pprev/pnext`) | PINDAH ke dok pemutar Baca |
| Kecepatan − / + | tidak | ya (`spm/spp`) | PINDAH |
| Ulang N× / Jeda antar kalimat | tidak | ya (`lpRep`, `lpPause`) | PINDAH (ke panel ⚙/dok) |
| A–B loop | tidak | ya (`ab`) | PINDAH |
| Pewaktu tidur 😴 | tidak | ya (`sleep`) | PINDAH |
| 🐢→1× | tidak | ya (`sn`) | PINDAH |
| Dengar murni (teks disamarkan, ketuk untuk intip) | tidak | ya (`blind`) | PINDAH sebagai tombol «🙈 Murni» |
| Unit paragraf vs kalimat (`lpM`) | tidak (per kalimat) | ya | PINDAH ke ⚙ (pengaturan pemutar) |
| Sorotan kalimat yang sedang diputar | ya | ya (`.lpi.cur`) | Baca saja |
| Terjemahan Tampil/Sensor/Sembunyi | ya (`rdMode`) | ya (`lpT`) | SATUKAN: pakai `rdMode`; `lpT` mengikuti |
| Ketuk terjemahan → sorotan kosakata (`xcHlBaca/xcHlApply`) | `idn` di Baca | `idn` di Dengar | satu perilaku di Baca |
| Romaji | ya | ya (`lpRom`) | satukan (Baca sudah menampilkan) |
| Bar posisi/seek, daftar kalimat | `rdpg` (bar tipis) | `lpBar`, `lpList` | seek: ketuk kalimat; daftar tidak perlu |
| Tandai «dibaca» (`it.r`) | ya | tidak | tetap |
| Tandai «didengar» (`it.h`) | tidak | ya (`heard`) | LIHAT PERTANYAAN 3 |
| Ukuran teks, Fokus, Ikuti otomatis, Penanda 🔖, Catatan 📝, tautan kamus | ya | tidak | tetap di Baca |
| Mini-player tertambat (8.3) | ya (`lpMiniR`) | ya | tetap |
| Mode layar hidup (wake lock) | — | ya (`lpWake`) | tetap (di logika pemutar) |

## 3. Usulan struktur (setelah disetujui)
1. Tab Studio menjadi **📖 Baca · 🎯 Latih**. Isi lama «Dengar» pindah ke Baca sebagai **dok pemutar** (strip di bawah bilah Baca: ⏮ ◀ ▶ ▶▶ ⏭, kecepatan, Ulang, A–B, 😴, 🙈 Murni). Pengaturan lain tetap di sheet ⚙.
2. `P.tab=='d'` dipertahankan sebagai ALIAS: `lpShow('d')`, `lpOpen(it,s,'d')`, `libplay`, mini-player, dan tes lama tetap berjalan; hasilnya membuka Baca dengan pemutaran dimulai. Tidak ada kode luar yang perlu tahu.
3. Fungsi `lpNow/lpBarR/lpListR/lpChipsR` tidak dihapus dulu: semuanya sudah aman bila elemen DOM-nya tidak ada (`getElementById` + penjaga `typeof document`). Dok pemutar baru memakai id BARU berawalan `rdk*` (tidak memakai `lpNow`, `lpCtl`, `lpChips`) supaya tidak bentrok.
4. Data tidak diubah: `S.lib` (`k:'r'|'d'`, tanpa `k`, `k=='l'`), `it.h`, `it.r`, `it.lp`, `S.o.lp*` tetap. Cadangan/ekspor/impor (`gmExpLibrary`, `gmImpData`) tidak disentuh.
5. Back/Esc: tetap satu dialog `#stm`; popup `#vtp` ditutup lebih dulu (sudah demikian di back.js/nav2.js). Tidak ada id modal baru.

## 4. Risiko dan penjaga
- Tabrakan nama: awalan baru `rdk` (fungsi `rdk*`, kelas `.rdk*`, id `rdk*`); jalankan `tests/test_globals.js` dan cek CSS `ui.css` sebelum menambah kelas.
- `rdAfter/rdScroll` mengelola scroll `#stBd`; dok pemutar harus `position:sticky` di dalam `#stBd`/tetap di luar area scroll agar tidak merusak `rdScrollTo`.
- Pemutaran per paragraf (`lpM=='p'`) di Baca perlu pemetaan unit→kalimat (`P.units[].from/to` sudah ada; `rdSync(g)` menerima indeks kalimat).
- Uji tampilan di peramban nyata belum bisa (Chromium tidak ada di sandbox); yang bisa diuji: tes unit `test_studio/test_reader/test_globals`.

## 5. Pertanyaan yang butuh jawabanmu
1. Setuju tab Studio jadi **Baca · Latih** (Dengar jadi alias, bukan hilang)? Atau tetap tiga tab tapi Dengar hanya «pintasan putar»?
2. Fitur Dengar mana yang BOLEH TIDAK dipindah? (usulanku: semua di tabel «PINDAH» dipindah, kecuali daftar kalimat `lpList` dan seek bar `lpBar`).
3. «Didengar» (`it.h`) dan «Dibaca» (`it.r`): tetap dua penanda terpisah, atau satu tombol «Selesai» yang mengisi keduanya?
4. Pemutaran per paragraf (`lpM`) dipertahankan sebagai opsi di ⚙?
5. Tombol ▶ Putar di kartu Pustaka: membuka Baca + langsung memutar (usulan), sama seperti sekarang?
