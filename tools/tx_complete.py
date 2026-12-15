#!/usr/bin/env python3
"""Lengkapi taksonomi (matriks fungsi x level) untuk kartu grammar hasil pecahan makna (v7.145).

Yang dikerjakan (idempoten, jalankan dari folder vortaro):
 1. Perbaiki tag fungsi (fn.*) 89 kartu ja N5/N4/N3 hasil pecahan yang mewarisi tag induk yang tidak pas
    (mis. に（tempat） dulu fn.time.point -> fn.place.static). Tag att./reg./nu./pri. tidak diubah.
 2. Beri TX.N (tetangga «Mirip», maks 5) bagi kartu yang belum punya (ja 89 + en 466): saudara makna
    (judul dasar sama / kata kerja phrasal sama) dulu, lalu kesamaan fungsi, kategori, dan kedekatan level.
Kartu yang sudah punya TX.N tidak disentuh.
  python3 tools/tx_complete.py          # terapkan ke docs/js/data.js
  python3 tools/tx_complete.py --cek    # hanya laporan
"""
import json, re, sys
P = 'docs/js/data.js'
s = open(P, encoding='utf8').read()
dec = json.JSONDecoder()
ti = s.find('const TX=') + len('const TX=')
TX, te = dec.raw_decode(s, ti)
gi = s.find('"G":[', 0) + 4
D_G, _ = dec.raw_decode(s, gi)
assert D_G[0][0].startswith('g|'), 'D.G tidak terbaca'
T, TG, N = TX['T'], TX['G'], TX['N']

LV = {'zh': ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7-9'], 'ja': ['N5', 'N4', 'N3', 'N2', 'N1'],
      'de': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], 'eo': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
      'nl': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], 'en': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']}

# ---- 1. koreksi fn ja (id tanpa awalan 'ja-' -> daftar fn baru, utama dulu) ----
FIX = {
 'n5-085': 'particle.case manner.way', 'n5-086': 'particle.case place.static', 'n5-087': 'particle.case giving',
 'n5-089': 'particle.case place.origin', 'n5-090': 'particle.case preference',
 'n5-091': 'aspect.progressive time.freq', 'n5-092': 'aspect.resultative aspect.progressive',
 'n5-093': 'particle.case place.route', 'n5-094': 'particle.topic contrast.compare', 'n5-095': 'addition.plus',
 'n5-097': 'change.become',
 'n4-134': 'manner.way change.become', 'n4-135': 'focus.extreme', 'n4-136': 'contrast.regardless',
 'n4-137': 'time.sequence', 'n4-138': 'addition.plus', 'n4-139': 'cond.general time.immediate',
 'n4-140': 'time.sequence cond.general', 'n4-141': 'cond.general', 'n4-142': 'time.point',
 'n4-143': 'aspect.directional change.progressive', 'n4-145': 'manner.ease tendency', 'n4-148': 'voice.causative permit',
 'n4-150': 'time.sequence time.immediate', 'n4-151': 'compare.similarity guess.inference',
 'n4-152': 'contrast.regardless contrast.concession', 'n4-153': 'aspect.near guess.appearance', 'n4-154': 'hearsay',
 'n4-155': 'guess.possible question.confirm',
 'n3-183': 'voice.passive', 'n3-184': 'cause.neutral', 'n3-185': 'manner.way', 'n3-186': 'cause.neutral',
 'n3-187': 'request purpose', 'n3-188': 'desire.self', 'n3-189': 'compare.similarity manner.way',
 'n3-190': 'futility contrast.concession', 'n3-191': 'time.immediate', 'n3-192': 'degree.intensity',
 'n3-194': 'discourse.attitude', 'n3-195': 'thought volition.plan', 'n3-196': 'volition.plan',
 'n3-197': 'discourse.restate', 'n3-198': 'discourse.restate guess.inference', 'n3-199': 'purpose',
 'n3-200': 'giving contrast.compare', 'n3-202': 'degree.intensity desire.self', 'n3-203': 'attempt',
 'n3-204': 'time.span', 'n3-205': 'time.during change.progressive', 'n3-206': 'degree.extent', 'n3-207': 'degree.extent',
 'n3-208': 'compare.lesser', 'n3-209': 'quantity.approx', 'n3-212': 'tendency', 'n3-213': 'time.since',
 'n3-215': 'aspect.directional', 'n3-216': 'degree.extreme', 'n3-218': 'contrast.compare',
 'n3-219': 'time.span topic.scope', 'n3-220': 'basis.accord change.progressive', 'n3-222': 'topic.scope time.sequence',
 'n3-223': 'oblig.should', 'n3-225': 'guess.possible question.confirm',
}
K = {TG[k][0]: k for k in TG}
errs = []
nfix = 0
for sid, fns in FIX.items():
    k = K.get('ja-' + sid)
    if not k:
        errs.append('id tak ada: ' + sid); continue
    new = ['fn.' + x for x in fns.split()]
    for t in new:
        if t not in T: errs.append('tag tak terdaftar: ' + t)
    old = TG[k][1].split(' ')
    rest = [t for t in old if not t.startswith('fn.')]
    nt = ' '.join(new + rest)
    if nt != TG[k][1]:
        TG[k][1] = nt; nfix += 1
if errs:
    print('\n'.join(errs)); sys.exit(1)

# ---- 2. tetangga ----
card = {g[0]: g for g in D_G}
sidk = lambda gid: gid if re.match(r'(eo|nl|en)-', gid) else gid[3:]
kid = {}
for k in TG:
    if k in card: kid[sidk(TG[k][0])] = k
fnt = lambda k: [t for t in TG[k][1].split(' ') if t.startswith('fn.')]
dom = lambda t: (T.get(t) or ['', ''])[0] or t
lvi = lambda k: (LV[card[k][1]].index(card[k][2]) if card[k][2] in LV[card[k][1]] else 0)
base = lambda g: re.sub(r'（.*$', '', g[4]).strip()
rel = set()
for a, b, *_ in TX['R']:
    rel.add((a, b)); rel.add((b, a))
def sub(g): return (g[3] or '').split(' › ')[-1]
def cat(g): return (g[3] or '').split(' › ')[0]
def head(g):
    return base(g).split(' ')[0].lower() if 'hrasal' in (g[3] or '') and ' ' in base(g) else None

def score(k, o):
    g, h = card[k], card[o]
    sc = 0.0
    if base(g) == base(h): sc += 10
    hk, ho = head(g), head(h)
    if hk and hk == ho: sc += 6
    fa, fb = fnt(k), fnt(o)
    sc += 3 * len(set(fa) & set(fb)) + 1 * len({dom(t) for t in fa} & {dom(t) for t in fb})
    if g[3] and cat(g) == cat(h): sc += 1.5
    if g[3] and sub(g) == sub(h): sc += 1
    if TG[k][0] and (TG[k][0], TG[o][0]) in rel: sc += 5
    sc -= 0.7 * abs(lvi(k) - lvi(o))
    if g[1] == 'ja' and set(t for t in TG[k][1].split() if t.startswith('att.')) & set(t for t in TG[o][1].split() if t.startswith('att.')): sc += .3
    return sc

todo = [k for k in card if not N.get(sidk(TG[k][0]))]
by = {}
for k in todo: by.setdefault(card[k][1], []).append(k)
pool = {}
for k in card: pool.setdefault(card[k][1], []).append(k)
added = 0
for lg, ks in by.items():
    for k in ks:
        cands = []
        for o in pool[lg]:
            if o == k: continue
            sc = score(k, o)
            has = bool({dom(t) for t in fnt(k)} & {dom(t) for t in fnt(o)}) or base(card[k]) == base(card[o])
            if has and sc > 0.5: cands.append((-sc, abs(lvi(k) - lvi(o)), TG[o][0], o))
        cands.sort()
        nb = [sidk(TG[o][0]) for _, _, _, o in cands[:5]]
        if nb:
            N[sidk(TG[k][0])] = nb; added += 1
rest = [k for k in todo if not N.get(sidk(TG[k][0]))]
print('koreksi fn ja:', nfix, '| tetangga baru:', added, '| tetap tanpa tetangga:', len(rest), [card[k][4] for k in rest][:10])
if '--cek' in sys.argv:
    for k in todo[:0]: pass
    sys.exit(0)
out = json.dumps(TX, ensure_ascii=False, separators=(',', ':'))
open(P, 'w', encoding='utf8').write(s[:ti] + out + s[te:])
print('data.js ditulis')
