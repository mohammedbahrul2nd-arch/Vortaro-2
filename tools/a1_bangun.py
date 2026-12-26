# Susun draf kosakata A1 Portugis (Brasil) dan Arab (MSA) dari tools/{pt,ar}_src/terjemahan/*.txt
# Sumber: n|pt|contoh_pt|ar|contoh_ar[|arti]  (n = urutan baris data di tr_src/A1_kosakata.txt)
import collections, glob, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
baca = lambda f: [l.rstrip('\n').split('|') for l in open(f, encoding='utf-8') if l.strip() and not l.startswith('#')]
tr = baca('tools/tr_src/A1_kosakata.txt')
rows = {}
for f in sorted(glob.glob('tools/pt_src/terjemahan/*.txt')):
    for p in baca(f):
        n = int(p[0]); assert n not in rows and len(p) in (5, 6), p; rows[n] = p
assert sorted(rows) == list(range(1, len(tr) + 1))
arti = {n: (rows[n][5] if len(rows[n]) > 5 else tr[n-1][3]) for n in rows}
idn = {n: tr[n-1][0].split(':', 1)[1] for n in rows}

from latin_ar import latin  # tools/latin_ar.py
# Perbaikan agar kata kembar terbedakan
GANTI = {55: {1: 'a canção', 2: 'Eu gosto desta canção.'}, 169: {1: 'o toalete', 2: 'Onde fica o toalete?'},
         785: {3: 'شَهِيّ', 4: 'هَذِهِ الحَلْوَى شَهِيَّةٌ جِدًّا.'}, 801: {3: 'اِرْتَدَى', 4: 'يَرْتَدِي الطِّفْلُ ثِيَابَهُ وَحْدَهُ.'}}
for n, g in GANTI.items():
    for k, v in g.items(): rows[n][k] = v

for kode, kol, nama in (('pt', 1, 'Portugis Brasil'), ('ar', 3, 'Arab MSA')):
    sama = collections.defaultdict(list)
    for n in rows: sama[rows[n][kol]].append(n)
    out = [f'# Draf kosakata {nama} A1 (CEFR), {len(rows)} konsep. Belum diverifikasi penutur asli.']
    out.append('# Kolom: kunci konsep|kata|contoh|arti (arti contoh)|clue' + ('|latin kata|latin contoh   (romanisasi otomatis)' if kode == 'ar' else ''))
    for n in range(1, len(tr) + 1):
        w, c = rows[n][kol], rows[n][kol+1]
        clue = ''
        if len(sama[w]) > 1:
            clue = '; '.join(f'{w} = {idn[m]}' for m in sama[w])
        baris = [tr[n-1][0], w, c, arti[n], clue]
        if kode == 'ar': baris += [latin(w, tr[n-1][0].startswith('V:')), latin(c)]
        assert all('|' not in x for x in baris) and w and c
        out.append('|'.join(baris))
    os.makedirs(f'tools/{kode}_src', exist_ok=True)
    open(f'tools/{kode}_src/A1_kosakata.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print(kode, len(out) - 2, 'kata; kembar:', sum(len(v) > 1 for v in sama.values()))
