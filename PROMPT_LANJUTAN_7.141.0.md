## TUGAS: ISI GAME PHRASAL VERB (phv) VORTARO — LANJUTAN DARI v7.141.0
Lampirkan `vortaro-pwa-7.141.0.zip`, ekstrak, `node tests/jalankan.js` harus «SEMUA LULUS». **Claude free plan:** tanpa subagen, jangan cetak berkas besar, satu batch ±25–30 verba, kirim zip + prompt lanjutan SEBELUM token habis. Balas bahasa Indonesia, singkat.

Status: PHV 584 item. Rilis berikutnya 7.142.0. Kosakata B1 SUDAH SELESAI (sisa 10 entri sengaja dilewati). Bila diminta lanjut: ubah filter ke A2/B2 (`r[3]`).

1. Kandidat:
```
cd vortaro && python3 - <<'PY'
import json,re
s=open('docs/js/data.js',encoding='utf8').read()
C=json.JSONDecoder().raw_decode(s,s.find('"C":[')+4)[0]
G=json.JSONDecoder().raw_decode(s,s.find('"G":[')+4)[0]
P=set('up down on off out in over away back about around along through across into by apart ahead together aside forward after'.split())
ex=set(re.findall(r"^'([^|\n]*)\|",open('docs/js/gamedata-a.js',encoding='utf8').read(),re.M))
ti={re.sub(r'（.*$','',g[4]) for g in G if g[1]=='en'}
print('; '.join(sorted({r[0] for e in C for r in e[3].get('en',[]) if 2<=len(r[0].split())<=3 and r[0].split()[-1] in P and r[3]=='B1' and r[0] not in ex|ti})))
PY
```
Lewati yang janggal/bukan phrasal verb (all over, inside out, ban on, argument over, dst.).
2. Tambahkan dengan satu `cat >> tools/split_en/phv_extra.txt`, diawali `// ===== 7.142.0 =====`. Format: `verba | partikel | arti | kalimat1 / terjemahan1 | ... (tepat 5 pasang)`; tiap kalimat memuat tepat satu `{partikel}`; partikel tunggal; terjemahan > 6 karakter; A2–B1; tanpa «|» atau « / » di dalam kalimat.
3. `python3 -I tools/phv_add.py | tail -1` (pesan «lewati (rumpang gagal)» untuk verba tiga unsur itu normal).
4. `python3 tools/gsb_release.py "<ringkasan>" 7.142.0`, perbarui prompt ini, zip ulang, kirim.

Jangan: menjalankan dedup_pv*.py lagi; mengganti judul kartu grammar pecahan. `test_tagreport.js` kadang acak gagal (ulangi).

---
Catatan 7.141.0 (+22): penutup B1. Dilewati: all over, all along, inside out, ban on, argument over, check up on, fall back on, clamp down on, know about, wheeze out. Perlu dicek: arti kosakata «speak out» tertulis «Bersuara (hewan)».
