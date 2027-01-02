# Tutorial: hal yang harus kamu kerjakan sendiri

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

Disusun 25 Des 2026. Aturan dan tampilan Google bisa berubah. Kalau layarmu berbeda, ikuti petunjuk di layar.
Tidak perlu laptop: kode dibangun oleh GitHub Actions. Yang dibutuhkan: HP Android asli, akun GitHub, akun Google.

## Urutan kerja

| Tahap | Prompt (Claude) | Bagianmu |
|---|---|---|
| 1 | (belum ada) | A. Keputusan, B. Daftar akun Play (mulai sekarang, verifikasi butuh beberapa hari) |
| 2 | playstore-01-capacitor | C. Ambil APK uji dan pasang di HP |
| 3 | playstore-02-native | D. Uji di HP |
| 4 | playstore-03-kuota | D. Uji di HP |
| 5 | playstore-05-privasi-lisensi | E. Website dan kebijakan privasi |
| 6 | playstore-04-admob | F. Akun AdMob |
| 7 | playstore-06-rilis | G. Kunci tanda tangan, H. Uji tertutup, I. Produksi |
| Nanti (v2) | playstore-07-v2-akun-komunitas | J. Supabase |

Cara memakai prompt: buka chat baru, lampirkan ZIP proyek terbaru, lalu tempel seluruh isi satu file prompt.

## A. Keputusan (isi dulu, tempel bersama prompt 01)

- Nama aplikasi: ______ (cari di Play Store, pastikan tidak membingungkan dengan aplikasi lain)
- ID paket: ______ (contoh `id.namamu.vortaro`; TIDAK BISA diubah setelah terbit)
- Email kontak publik: ______
- Username GitHub: ______
- Target usia: 13+ atau 18+ (saran: jangan menyasar anak, aturannya jauh lebih ketat)
- Kuota: 15 kartu baru gratis per hari, +15 per iklan, ulasan selalu gratis (ubah bila mau)
- Asal data: zh ja de eo sudah ditulis ulang, bahasa baru buatan AI. Yang masih kamu perlu ingat-ingat: asal kalimat Inggris dan Belanda ______ (lihat `hak-cipta.md`)

## B. Akun Google Play Console

1. Buka https://play.google.com/console/signup dengan akun Google khusus developer. Usia minimal 18 tahun.
2. Pilih **Personal**. (Akun Organisasi butuh badan usaha dan nomor D-U-N-S.)
3. Bayar biaya pendaftaran sekali, USD 25.
4. Verifikasi identitas (KTP/paspor). Nama harus sama persis dengan dokumen dan profil pembayaran.
5. Pasang aplikasi **Play Console** di HP Android (bukan hasil root), masuk dengan akun yang sama, selesaikan verifikasi perangkat.

## C. Mengambil APK uji

1. Buat repo GitHub (boleh private), unggah isi folder `vortaro/`. Dari HP, paling mudah lewat Codespaces: Code > Codespaces > seret ZIP > `unzip` > commit > push.
2. Setelah prompt 01 selesai dan hasilnya di-push: buka tab **Actions** > pilih workflow build Android > **Run workflow**.
3. Setelah hijau, unduh artifact APK, ekstrak, buka di HP, izinkan "pasang dari sumber tidak dikenal".
4. Bila merah: salin 50 baris terakhir log, tempel ke chat.

Pindahkan progres dari PWA lama: di PWA, Atur > Cadangan & ekspor > unduh. Di aplikasi baru, impor file itu.

## D. Daftar uji di HP (catat yang gagal, kirim ke Claude)

- [ ] Buka dalam mode pesawat
- [ ] Suara tiap bahasa (14 bahasa); catat yang bisu
- [ ] Latihan bicara, jawab kartu dengan bicara, dan rekam suara (izin mikrofon muncul)
- [ ] Pengingat muncul saat aplikasi ditutup dan setelah HP dinyalakan ulang
- [ ] Tombol back
- [ ] Ekspor lalu impor cadangan
- [ ] Tautan Claude/ChatGPT/Gemini terbuka di luar aplikasi
- [ ] Kuota habis, iklan uji, kartu bertambah; mode pesawat saat kuota habis
- [ ] Ulasan tetap jalan saat kuota habis

## E. Website dan kebijakan privasi

1. Buat repo publik bernama persis `<username>.github.io`.
2. Unggah `index.html`, `privacy.html` (hasil prompt 05). Settings > Pages > Deploy from branch > main.
3. Cek `https://<username>.github.io/privacy.html` terbuka dalam mode penyamaran.

Harus di akar domain: AdMob mencari `app-ads.txt` di akar, bukan di `github.io/nama-repo/`.

## F. AdMob

1. Daftar di https://admob.google.com (18+), isi data pembayaran dan pajak.
2. Apps > Add app > Android > "belum ada di toko". Catat **App ID** (bertanda `~`).
3. Add ad unit > **Rewarded**. Reward: 15, nama `kartu`. Catat **Ad unit ID** (bertanda `/`).
4. Privacy & messaging: buat pesan persetujuan (GDPR), pakai URL privasi dari bagian E.
5. Unggah `app-ads.txt` ke repo `<username>.github.io`. Isinya salin dari AdMob, bentuknya:
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
6. Setelah aplikasi terbit: hubungkan ke listing Play di AdMob, isi **Website** developer di listing dengan alamat github.io, tunggu minimal 24 jam, lalu cek status app-ads.txt dan review kesiapan aplikasi. Sebelum disetujui, iklan bisa terbatas.

**JANGAN PERNAH mengklik atau menonton iklan asli milikmu sendiri.** Selama pengembangan dan uji tertutup pakai ID uji Google; akun bisa diblokir.

## G. Kunci tanda tangan (sekali saja)

1. Di terminal Codespaces, di LUAR folder repo:
   `cd ~ && keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. `base64 -w0 upload.jks > upload.b64`
3. Repo > Settings > Secrets and variables > Actions, buat: `KEYSTORE_B64` (isi upload.b64), `KEYSTORE_PASSWORD`, `KEY_ALIAS` (= upload), `KEY_PASSWORD`.
4. Unduh `upload.jks`, simpan di dua tempat aman bersama sandinya.
5. Jangan pernah commit atau kirim file kunci/sandi ke chat mana pun.

Saat unggah pertama, aktifkan **Play App Signing**.

## H. Uji tertutup

1. Play Console > Create app (nama, bahasa Indonesia, App, Free).
2. Isi semua di "App content" memakai jawaban dari prompt 05/06: privacy policy, ads = Ya, data safety, content rating, target audience.
3. Testing > Closed testing > buat track > unggah **AAB** dari Actions > tambahkan email penguji > kirim tautan opt-in.
4. Kumpulkan **15 sampai 20 orang** (syarat minimal 12, harus tetap terdaftar 14 hari berturut-turut).
5. Minta mereka benar-benar memakai aplikasi. Catat masukan dan perbaikanmu; akan ditanyakan saat mengajukan produksi.

Pesan ajakan: "Aku lagi uji aplikasi belajar bahasa. Boleh kirim email Gmail-mu? Nanti klik tautan, pasang, pakai beberapa menit sehari, dan jangan keluar dari program uji selama 14 hari. Terima kasih!"

## I. Produksi

Setelah 14 hari: Dashboard > **Apply for production** > jawab pertanyaan dengan jujur > tunggu review > Production > Create release > pilih AAB yang sama.

## J. Supabase (hanya untuk v2)

1. Buat proyek di https://supabase.com. Catat Project URL dan **anon key** (boleh ada di aplikasi). `service_role` key TIDAK PERNAH boleh ada di aplikasi, repo, atau chat.
2. Google Cloud Console: buat OAuth consent screen dan OAuth client (Web + Android). Client Android butuh SHA-1 dari Play Console > App integrity.
3. Supabase > Authentication > Providers > Google: isi client ID dan secret.
4. Jalankan file SQL hasil prompt 07 di SQL Editor.
