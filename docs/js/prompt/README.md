# Prompt aplikasi — peta untuk developer (9.36.0)

Semua fungsi yang **menyusun teks untuk ditempel ke AI** dipisah per **tugas** di folder ini. Tidak ada modul/`import`: berkas-berkas ini adalah skrip klasik, fungsinya global, dan dimuat tepat **setelah** berkas induknya (lihat `index.html` dan `sw.js`). Logika aplikasi (pindai level, pencocokan, penyimpanan, tampilan) tetap di berkas induk.

| Tugas | Berkas | Fungsi | Dipanggil dari |
|---|---|---|---|
| Adaptasi level: prompt konversi (turun/naik) | `adapt-konversi.js` | `adPrompt` (lengkap, bisa BAGIAN k/N), `adPromptCompact` (ringkas, paket gratis; dipanggil `adPrompt`), `adStyle` (register/gender), `adMini` (contoh format mini) | `adapt.js` (tombol salin prompt; tingkat atas) |
| Adaptasi level: blok khusus arah NAIK/TURUN | `adapt-naik-turun.js` | `adUpGoal` (tujuan naik, dipakai `adPrompt`), `adUpGoalC` (versi ringkas, dipakai `adPromptCompact`), `adUpScan` (hasil pindai teks terlalu mudah, dipakai `adPrompt`), `adGmEqLine` (padanan pola grammar, dipakai keduanya) | `adPrompt`, `adPromptCompact` |
| Adaptasi level: putaran perbaikan | `adapt-perbaikan.js` | `adFixPrompt` | `adapt.js` (hasil periksa jawaban AI; tingkat atas) |
| Kelas AI: peran guru/tutor | `ai-kelas-guru.js` | `aiBuildG` (grammar), `aiBuildV` (kosakata), `aiBuildT` (tutor menulis), `aiBuildMn` (mnemonik), `aiBuildAcc` (mode kalimat akurat; memanggil `aiBuildSent`) | tabel pembangun di `ai-class.js` |
| Kelas AI: pembuat bahan | `ai-kelas-bahan.js` | `aiBuildText` (teks bacaan/dengar; memanggil `aiOutSpec`), `aiBuildDialog`, `aiBuildSent` (dua-duanya memanggil `aiTagSpec`) | tabel pembangun di `ai-class.js`; `aiBuildSent` juga dari `aiBuildAcc` dan `aqSentBuild` |
| Kelas AI: format keluaran | `ai-kelas-format.js` | `aiOutSpec` (bentuk `[1.1] [1.2]`), `aiTagSpec` (penanda kartu G1…), `aiPasteFmt` (contoh format tempel) | `aiBuildText`, `aiBuildDialog`, `aiBuildSent`; `aiPasteFmt` dari `aiPasteState` (`ai-class.js`) |
| Game: Grammar Cloze | `ai-cloze.js` | `aczBuild` | `aczText` (`ai-cloze.js`) |
| Game: soal dari AI | `ai-soal-game.js` | `aqBuild` (per kartu), `aqSentBuild` (per kalimat) | tabel pembangun di `ai-gameq.js`; `aqSentPanel` |
| Kosakata baru dari teks/topik | `kosakata-baru.js` | `xcP1` (prompt utama), `xcP2` (daftar kata + konteks) | `kosabaru.js` (tingkat atas / panel kosakata baru) |

## Aturan saat mengubah prompt
1. Format keluaran harus tetap bisa dibaca parser Pustaka (`libParse`): baris `Judul:` dan `Bahasa:` (v8.11.6), paragraf, `[n.m]`, `Romaji:`/`Arti:`/`Kata:`. Baris `Bahasa:`/`Level:` di awal teks menetapkan bahasa dan level Pustaka otomatis.
2. Batas panjang prompt diuji di `tests/test_adapt.js` (mis. <6200 karakter per bagian untuk Adaptasi Level) — paket AI gratis punya batas pesan.
2b. Kelas AI: instruksi < 9.800 karakter dan contoh `AITAG` tiap bahasa harus lolos pembaca tag (`test_popup`).
3. Jangan menaruh logika non-prompt di sini; fungsi di sini hanya merakit string dari data yang sudah dihitung.
4. Jalankan `node tests/jalankan.js --ekstrak`, ubah tes, lalu `--pak`. Pemuat tes membaca berkas induk + berkas prompt-nya lewat `tests/prompt_parts.js`.

## Yang BUKAN prompt (tetap di tempat)
`gram.js` (`gmPromptCards` mengurai prompt; `gm*Spec` adalah spesifikasi pencocok kartu), `adapt.js` (`adCover`, `adGEq*`, pindai level), `ai-class.js` (`aiGather*`, parser tempel).
