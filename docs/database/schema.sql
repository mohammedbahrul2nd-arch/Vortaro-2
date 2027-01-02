-- Vortaro: tabel isi untuk Supabase (kosakata, grammar, kalimat, soal game, clue, pelajaran huruf, furigana, padanan, lencana, teks prompt AI).
-- Jalankan di Supabase > SQL Editor, lalu impor CSV dari `python3 tools/db_csv.py` sesuai nomor di nama berkas/foldernya (1, 2, 3, ...).
-- Kolom yang boleh kosong (baca, contoh, catatan, ...) berisi NULL setelah impor CSV.
-- Semua tabel TERKUNCI: row level security menyala tanpa aturan baca, jadi aplikasi dan pengunjung tidak bisa membaca apa pun.
-- Pemilik tetap bisa membuka dan mengubah semuanya lewat dashboard Supabase.

create table if not exists public.bahasa (
  kode            text primary key,
  urut            integer not null unique,
  nama            text not null,
  warna           text not null,
  level_kosakata  text[] not null,
  level_grammar   text[] not null
);

create table if not exists public.konsep (
  id              text primary key,
  urut            integer not null unique,      -- urutan kartu di aplikasi; jangan diacak
  jenis           text not null generated always as (left(id, 1)) stored check (jenis in ('N','A','V','O')),
  arti            text not null,
  urutan_bahasa   text      -- hanya diisi bila urutannya tidak biasa
);

create table if not exists public.kosakata (
  id              text primary key,             -- <konsep>@<bahasa>[~urut]; jadwal hafalan pengguna menempel di ID ini
  konsep          text not null references public.konsep (id) on update cascade,
  bahasa          text not null references public.bahasa (kode),
  urut            integer not null check (urut >= 0),
  kata            text not null check (kata <> ''),
  baca            text,
  contoh          text,
  level           text not null,
  catatan         text,
  baca_contoh     text,
  unique (konsep, bahasa, urut),
  check (id = konsep || '@' || bahasa || case when urut > 0 then '~' || urut::text else '' end)
);
create index if not exists kosakata_bahasa_level on public.kosakata (bahasa, level);

create table if not exists public.bentuk_kata (
  bahasa          text not null references public.bahasa (kode),
  jenis           text not null check (jenis in ('n','v','a')),
  kata            text not null,
  bentuk          text not null,
  primary key (bahasa, jenis, kata)
);

create table if not exists public.tag_grammar (
  id              text primary key,             -- mis. fn.ability.can
  induk           text references public.tag_grammar (id) deferrable initially deferred,
  nama            text not null
);

create table if not exists public.grammar (
  id              text primary key,             -- g|<bahasa>|<level>|<judul asal>; jadwal hafalan menempel di ID ini, tidak berubah walau judul berubah
  bahasa          text not null references public.bahasa (kode),
  urut            integer not null,             -- urutan kartu dalam bahasa itu
  level           text not null,
  bagian          text,
  judul           text not null,
  fungsi          text,
  pola            text,
  contoh          jsonb not null default '[]',  -- ["kalimat\nbaca\narti", ...]
  catatan         jsonb not null default '[]',
  kasus_khusus    jsonb not null default '[]',
  bentuk          jsonb not null default '[]',  -- [["nama","isi"], ...]
  judul_fungsi    text not null,
  judul_catatan   text not null,
  kode            text not null unique,         -- mis. ja-n5-001; dipakai tabel hubungan, tertukar, prasyarat
  tag             text not null,                -- id tag_grammar dipisah spasi
  mirip           jsonb not null default '[]',  -- kode kartu yang mirip
  urut_saran      integer not null,             -- urutan rekomendasi belajar
  sorot_contoh    jsonb,                        -- [["sorot arti","sorot kalimat"], ...] per contoh
  unique (bahasa, urut),
  unique (bahasa, urut_saran)
);
create index if not exists grammar_bahasa_level on public.grammar (bahasa, level);

create table if not exists public.grammar_hubungan (
  urut            integer primary key,
  kode_a          text not null references public.grammar (kode),
  kode_b          text not null references public.grammar (kode),
  jenis           text not null,
  penjelasan      text
);

create table if not exists public.grammar_tertukar (
  kelompok        integer not null,
  urut            integer not null,
  judul           text not null,
  kode            text not null references public.grammar (kode),
  penjelasan      text,
  primary key (kelompok, urut)
);

create table if not exists public.grammar_prasyarat (
  kode            text not null references public.grammar (kode),
  urut            integer not null,
  butuh           text not null references public.grammar (kode),
  primary key (kode, urut)
);

create table if not exists public.kalimat (
  kartu           text not null references public.grammar (id),
  urut            integer not null,
  bahasa          text not null references public.bahasa (kode),
  kalimat         text not null,
  baca            text,
  arti            text not null,
  kunci           text not null,                -- jawaban soal rumpang
  sorot_arti      text not null,                -- terang // gelap
  sorot_kalimat   text,
  primary key (kartu, urut)
);
create index if not exists kalimat_bahasa on public.kalimat (bahasa);

create table if not exists public.kalimat_kosakata (
  kartu           text not null references public.kosakata (id),
  urut            integer not null,
  kalimat         text not null,
  primary key (kartu, urut)
);

alter table public.bahasa      enable row level security;
alter table public.konsep      enable row level security;
alter table public.kosakata    enable row level security;
alter table public.bentuk_kata enable row level security;
alter table public.tag_grammar enable row level security;
alter table public.grammar enable row level security;
alter table public.grammar_hubungan enable row level security;
alter table public.grammar_tertukar enable row level security;
alter table public.grammar_prasyarat enable row level security;
alter table public.kalimat enable row level security;
alter table public.kalimat_kosakata enable row level security;

-- ---------- soal game dan clue (tahap 3). nomor = urutan baris; jangan diacak karena sebagian kunci hafalan memakai urutan ----------

create table if not exists public.game_akar_arab (
  nomor integer primary key,
  akar text not null,
  level text not null,
  kata jsonb not null
);

create table if not exists public.game_awalan_nyata (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  jenis text not null,
  batang text not null,
  awalan jsonb not null
);

create table if not exists public.game_bicara_rumpang (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  level text not null,
  arti text not null,
  kalimat text not null,
  kosakata text not null,
  grammar text not null,
  alternatif text
);

create table if not exists public.game_bicara_ulang (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  level text not null,
  kalimat text not null,
  arti text not null
);

create table if not exists public.game_bingkai_kalimat (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  jenis text not null,
  kalimat text not null,
  tanda text
);

create table if not exists public.game_fokus_tagalog (
  nomor integer primary key,
  level text not null,
  fokus_pelaku jsonb not null,
  fokus_objek jsonb not null,
  benda text not null,
  arti_pelaku text not null,
  arti_objek text not null,
  arti_benda text not null
);

create table if not exists public.game_kasus_benda (
  nomor integer primary key,
  id text not null,
  kata text not null,
  gender text not null,
  unique (id)
);

create table if not exists public.game_kasus_dua_arah (
  nomor integer primary key,
  preposisi text not null,
  kalimat_di text not null,
  kalimat_ke text not null,
  benda jsonb not null,
  level text not null
);

create table if not exists public.game_kasus_frasa (
  nomor integer primary key,
  kalimat text not null,
  kasus text not null,
  peran text not null,
  level text not null,
  arti text not null
);

create table if not exists public.game_kasus_preposisi (
  nomor integer primary key,
  preposisi text not null,
  kasus text not null,
  level text not null,
  contoh text not null,
  arti text not null
);

create table if not exists public.game_kasus_rusia (
  nomor integer primary key,
  level text not null,
  kalimat text not null,
  mulai integer not null,
  panjang integer not null,
  kasus text not null,
  jamak integer not null,
  preposisi text,
  pengecoh text not null,
  kata_dasar text not null
);

create table if not exists public.game_kasus_verba (
  nomor integer primary key,
  verba text not null,
  kasus text not null,
  level text not null,
  contoh text not null,
  arti text not null
);

create table if not exists public.game_kasus_verba_preposisi (
  nomor integer primary key,
  kalimat text not null,
  arti text not null,
  pola text not null,
  kasus text not null,
  level text not null
);

create table if not exists public.game_kata_satuan (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  satuan text not null,
  nomina jsonb not null
);

create table if not exists public.game_kata_satuan_baca (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  satuan text not null,
  baca text not null
);

create table if not exists public.game_kata_setara (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  jenis text not null,
  kata jsonb not null
);

create table if not exists public.game_nomina_turki (
  nomor integer primary key,
  kelompok text not null,
  kata text not null,
  arti text not null
);

create table if not exists public.game_penggolong (
  nomor integer primary key,
  penggolong text not null,
  baca text not null,
  pemakaian text not null,
  unique (penggolong)
);

create table if not exists public.game_penggolong_benda (
  nomor integer primary key,
  benda text not null,
  baca text not null,
  arti text not null,
  penggolong text not null,
  kelompok text not null,
  catatan text,
  unique (benda)
);

create table if not exists public.game_penggolong_jepang (
  nomor integer primary key,
  id text not null,
  kanji text not null,
  kana text not null,
  tipe text not null,
  kelompok text not null,
  level integer not null,
  arti text not null,
  contoh jsonb not null,
  catatan text,
  khusus jsonb,
  unique (id)
);

create table if not exists public.game_penggolong_kalimat (
  nomor integer primary key,
  kalimat text not null,
  baca text not null,
  arti text not null,
  jawaban jsonb not null,
  catatan text
);

create table if not exists public.game_penggolong_pola (
  nomor integer primary key,
  awal text not null,
  baca_awal text not null,
  akhir text,
  baca_akhir text,
  arti text not null,
  kelompok text not null
);

create table if not exists public.game_penggolong_ragam (
  nomor integer primary key,
  benda text not null,
  penggolong text not null,
  ragam text not null
);

create table if not exists public.game_phrasal_verb (
  nomor integer primary key,
  id text not null,
  partikel text not null,
  arti text not null,
  kalimat text not null,
  terjemahan text not null,
  unique (id)
);

create table if not exists public.game_phrasal_verb_kalimat (
  nomor integer primary key,
  verba text not null,
  urut integer not null,
  kalimat text not null,
  terjemahan text not null,
  unique (verba, urut)
);

create table if not exists public.game_pola_nomina (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  jenis text not null,
  pola text not null,
  kata text not null,
  bentuk text
);

create table if not exists public.game_preposisi (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  kata text not null,
  preposisi text not null,
  kalimat text not null,
  arti text not null,
  level text not null,
  jenis text not null,
  terlarang text
);

create table if not exists public.game_satuan_ukur (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  id text not null,
  nama jsonb not null,
  dikenali text not null,
  jumlah jsonb not null,
  lambang text not null,
  benda jsonb not null,
  jenis text,
  penggolong text
);

create table if not exists public.game_soal_grammar (
  nomor integer primary key,
  kartu text not null references public.grammar (id),
  urut integer not null,
  kalimat text not null,
  jawaban jsonb not null,
  arti text not null,
  petunjuk text not null,
  baca text,
  terlarang jsonb,
  unique (kartu, urut)
);

create table if not exists public.game_verba_awalan (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  jenis text not null,
  verba text not null,
  awalan text not null,
  arti text not null,
  perfek text not null,
  infinitif_zu text not null,
  kalimat jsonb not null,
  level text
);

create table if not exists public.clue_kosakata (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  konsep text not null references public.konsep (id),
  kata text not null,
  clue text not null,
  unique (bahasa, konsep, kata)
);

create table if not exists public.grammar_ciri (
  nomor integer primary key,
  kartu text not null references public.grammar (id),
  ciri jsonb not null,
  mirip jsonb not null,
  unique (kartu)
);

create table if not exists public.grammar_mirip (
  nomor integer primary key,
  kartu text not null references public.grammar (id),
  mirip jsonb not null,
  unique (kartu)
);

create table if not exists public.grammar_beda (
  nomor integer primary key,
  kartu_a text not null references public.grammar (id),
  kartu_b text not null references public.grammar (id),
  beda text not null,
  unique (kartu_a, kartu_b)
);

alter table public.game_akar_arab enable row level security;
alter table public.game_awalan_nyata enable row level security;
alter table public.game_bicara_rumpang enable row level security;
alter table public.game_bicara_ulang enable row level security;
alter table public.game_bingkai_kalimat enable row level security;
alter table public.game_fokus_tagalog enable row level security;
alter table public.game_kasus_benda enable row level security;
alter table public.game_kasus_dua_arah enable row level security;
alter table public.game_kasus_frasa enable row level security;
alter table public.game_kasus_preposisi enable row level security;
alter table public.game_kasus_rusia enable row level security;
alter table public.game_kasus_verba enable row level security;
alter table public.game_kasus_verba_preposisi enable row level security;
alter table public.game_kata_satuan enable row level security;
alter table public.game_kata_satuan_baca enable row level security;
alter table public.game_kata_setara enable row level security;
alter table public.game_nomina_turki enable row level security;
alter table public.game_penggolong enable row level security;
alter table public.game_penggolong_benda enable row level security;
alter table public.game_penggolong_jepang enable row level security;
alter table public.game_penggolong_kalimat enable row level security;
alter table public.game_penggolong_pola enable row level security;
alter table public.game_penggolong_ragam enable row level security;
alter table public.game_phrasal_verb enable row level security;
alter table public.game_phrasal_verb_kalimat enable row level security;
alter table public.game_pola_nomina enable row level security;
alter table public.game_preposisi enable row level security;
alter table public.game_satuan_ukur enable row level security;
alter table public.game_soal_grammar enable row level security;
alter table public.game_verba_awalan enable row level security;
alter table public.clue_kosakata enable row level security;
alter table public.grammar_ciri enable row level security;
alter table public.grammar_mirip enable row level security;
alter table public.grammar_beda enable row level security;

-- Tahap 4: pelajaran huruf, furigana, padanan sorotan, lencana, teks prompt AI.
-- huruf_goresan: Jepang dari KanjiVG (Ulrich Apel, CC BY-SA 3.0), Mandarin dari Make Me a Hanzi / hanzi-writer-data (Arphic Public License); keduanya disederhanakan.
create table if not exists public.huruf_pelajaran (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  nama text not null,
  keterangan text not null,
  unique (bahasa)
);

create table if not exists public.huruf_butir (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  kelompok integer not null,
  judul text not null,
  huruf text not null,
  bunyi text not null,
  petunjuk text not null,
  contoh text not null,
  baca text not null,
  arti text not null
);

create table if not exists public.huruf_goresan (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  huruf text not null,
  goresan text not null,
  unique (bahasa, huruf)
);

create table if not exists public.kata_awal (
  nomor integer primary key,
  konsep text not null references public.konsep (id),
  unique (konsep)
);

create table if not exists public.furigana (
  nomor integer primary key,
  tulisan text not null unique,
  baca text,
  dasar text
);

create table if not exists public.padanan (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  kata text not null,
  padanan text not null,
  unique (bahasa, kata)
);
-- arti kata umum yang tidak punya kartu (popup ketuk kata)
create table if not exists public.kata_bantu (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  kata text not null,
  arti text not null,
  unique (bahasa, kata)
);

create table if not exists public.lencana_umum (
  nomor integer primary key,
  bagian text not null,
  id text not null unique,
  ikon text not null,
  nama text not null,
  keterangan text not null,
  kelompok text not null,
  ambang jsonb not null,
  berlipat integer
);

create table if not exists public.lencana_tema (
  nomor integer primary key,
  bagian text not null,
  id text not null unique,
  ikon text not null,
  nama text not null,
  keterangan text not null,
  ambang jsonb not null,
  kata text not null
);

create table if not exists public.lencana_kata_tema (
  nomor integer primary key,
  lencana text not null unique,
  kata jsonb not null
);

create table if not exists public.lencana_hari (
  nomor integer primary key,
  bagian text not null,
  tanggal text not null unique,
  nama text not null,
  keterangan text not null,
  bahasa jsonb
);

create table if not exists public.lencana_bahasa (
  nomor integer primary key,
  bahasa text not null references public.bahasa (kode),
  sapaan text not null,
  nama text not null,
  jumlah_ambang integer not null,
  unique (bahasa)
);

create table if not exists public.lencana_bahasa_khusus (
  nomor integer primary key,
  bagian integer not null,
  bahasa text not null references public.bahasa (kode),
  id text not null unique,
  ikon text not null,
  nama text not null,
  keterangan text not null,
  ambang jsonb not null,
  pola text,
  tanda_pola text
);

create table if not exists public.lencana_rahasia (
  nomor integer primary key,
  id text not null unique,
  ikon text not null,
  nama text not null,
  keterangan text not null,
  petunjuk text not null
);

create table if not exists public.lencana_trivia (
  nomor integer primary key,
  lencana text not null,
  urut integer not null,
  trivia text not null,
  unique (lencana, urut)
);

create table if not exists public.prompt_ai (
  nomor integer primary key,
  bagian text not null,
  kunci text,
  isi json not null,      -- json, bukan jsonb: susunan kuncinya dipertahankan
  unique (bagian, kunci)
);

alter table public.huruf_pelajaran enable row level security;
alter table public.huruf_butir enable row level security;
alter table public.huruf_goresan enable row level security;
alter table public.kata_awal enable row level security;
alter table public.furigana enable row level security;
alter table public.padanan enable row level security;
alter table public.kata_bantu enable row level security;
alter table public.lencana_umum enable row level security;
alter table public.lencana_tema enable row level security;
alter table public.lencana_kata_tema enable row level security;
alter table public.lencana_hari enable row level security;
alter table public.lencana_bahasa enable row level security;
alter table public.lencana_bahasa_khusus enable row level security;
alter table public.lencana_rahasia enable row level security;
alter table public.lencana_trivia enable row level security;
alter table public.prompt_ai enable row level security;

-- Cara baca per bentuk kata: IPA (en, fr), letak tekanan (ru). Inggris dari CMU Pronouncing Dictionary; keterangan lengkap: docs/lisensi/bacaan.txt.
create table if not exists public.bacaan (
  bahasa text not null references public.bahasa (kode),
  kata text not null,
  bacaan text not null,
  primary key (bahasa, kata)
);
alter table public.bacaan enable row level security;

-- Penjelasan tiap kartu grammar dari sudut pandang orang Indonesia (bahasa dan sosial budaya).
create table if not exists public.grammar_pov (
  kartu text primary key references public.grammar (id),
  bahasa text not null references public.bahasa (kode),
  catatan text not null
);
create index if not exists grammar_pov_bahasa on public.grammar_pov (bahasa);
alter table public.grammar_pov enable row level security;

-- «Useful for polyglot»: kata serumpun, kawan palsu, dan pola grammar yang sama antarbahasa.
create table if not exists public.poliglot_kata (
  nomor integer primary key,
  konsep text not null references public.konsep (id),
  jenis text not null check (jenis in ('h','q','b')),
  anggota jsonb not null,
  petunjuk jsonb not null default '[]'
);
create index if not exists poliglot_kata_konsep on public.poliglot_kata (konsep);
alter table public.poliglot_kata enable row level security;
create table if not exists public.poliglot_palsu (
  nomor integer primary key,
  jenis text not null check (jenis in ('p','s')),
  anggota jsonb not null,
  catatan text not null default ''
);
alter table public.poliglot_palsu enable row level security;
create table if not exists public.poliglot_grammar (
  nomor integer primary key,
  judul text not null,
  sama text not null,
  beda text not null,
  anggota jsonb not null
);
alter table public.poliglot_grammar enable row level security;
