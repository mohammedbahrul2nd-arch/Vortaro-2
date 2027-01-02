"""Kata Korea dari huruf Han yang di zh/ja tercatat di konsep lain: seakar → setara.txt, artinya lain → palsu.txt. Banyak homofon: buang yang huruf Han-nya beda. python3 tools/pembuat/poliglot_korea.py 4"""
from poliglot_awal import *
import hanja
import functools
# Korea dari huruf Han zh/ja di konsep lain
ko=collections.defaultdict(list)
for k,m in E:
    if m[0]=='ko':
        w=re.sub('(하다|되다|적이다|스럽다|롭다|이다|의|적|히)$','',m[1])
        if re.fullmatch('[가-힣]{2,}',w):ko[w].append((k,m))
o={}
for k,m in E:
    if m[0] not in('zh','ja') or not m[3]:continue
    hh=''.join(H.HAN.findall(m[3]))
    if len(hh)<2 or hh!=re.sub('[^㐀-鿿]','',m[3]):continue
    if m[0]=='ja' and re.sub('(する|な|の|に|だ|と)$','',m[1])!=re.sub('[^㐀-鿿]','',m[1]):continue
    opt=[set([a])|set(H.BACA.get(c,'')) for a,c in zip(hanja.translate(hh,'substitution'),hh)]
    for w in (''.join(x) for x in itertools.product(*opt)):
        for k2,q in ko.get(w,[]):
            if k2==k or tt(m,q) or min(m[4],q[4])>LV or max(m[4],q[4])<LV:continue
            o.setdefault((hh,q[1],k2),[]).append((m,k))
print(len(o))
for (hh,w,k2),L in sorted(o.items(),key=lambda x:x[0][1]):print(f'{w}[{ID[k2][:28]}]',' '.join(f'{m[0]}:{m[1]}[{ID[k][:28]}]' for m,k in L[:2]))
