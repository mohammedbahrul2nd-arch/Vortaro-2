"""Pemeriksaan kedua (9.67.0): calon pasangan dari hukum bunyi, akar yang sama, dan leluhur kata. Hasil di /tmp/kerja/L1.txt, L2.txt, L3.txt untuk DIBACA satu per satu.
Bagian leluhur memakai data paket pip `ety` (CC BY-SA) hanya sebagai pemeriksa di /tmp/ety; datanya jangan disalin ke proyek."""
import sys,re,json,collections,itertools
R=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))+'/';sys.path[:0]=[R+'tools',R+'tools/pembuat']
import poliglot_hitung as H,poliglot_rumpun as Q
from stem_id import sama,A as AK
W,K=H.muat();D=H.D
P=json.load(open(D+'poliglot.json'))['tabel'];G=collections.defaultdict(set)
for i,r in enumerate(P['kata']['baris']):
    for a in r[2]:G[(a[0],a[1])].add(i)
PL=collections.defaultdict(set);pn=lambda l,w:H.polos(H.inti(l,w)).lower()
for i,r in enumerate(P['palsu']['baris']):
    for a in r[1]:PL[(a[0],pn(a[0],a[1]))].add(i)
def beres(a,b):return G[a]&G[b] or PL[(a[0],pn(*a))]&PL[(b[0],pn(*b))]
E={}
for k,X in W.items():
    for l,M in X.items():
        for w,b,v in M:E.setdefault(l,[]).append((k,w,v))
ID={k:re.sub(r'\(.*?\)','',K[k]) for k in K}
def main(k):return {x.strip().lower() for x in re.split(r'[/~,;]',ID.get(k,'')) if x.strip()}
# --- 1. akar sama, arti sama, susunan beda (Jermanik)
c=Q.C();I=collections.defaultdict(list)
for i,l in enumerate(('de','nl','en')):
    for k,w,v in E[l]:
        b=Q.bersih(l,w,k[0])
        if b:
            for r in {t for T in c.pot(i,b) for t in T if t[0]=='r' and sum(x[0]=='r' for x in T)==1}:I[r].append((l,k,w,v))
o=set()
for r,L in I.items():
    for a,b in itertools.combinations(L,2):
        if a[0]==b[0] or beres((a[0],a[2]),(b[0],b[2])):continue
        if a[1]==b[1] or main(a[1])&main(b[1]) or len(main(a[1]))<3 and sama(ID[a[1]],ID[b[1]]):o.add((a[1]==b[1],r[1:],f'{a[0]}:{a[1]}>{a[2]} ; {b[0]}:{b[1]}>{b[2]}',f'{ID[a[1]][:18]}/{ID[b[1]][:18]}'))
open('/tmp/kerja/L1.txt','w').write('\n'.join(f'{x[2]}\t{x[3]}' for x in sorted(o,key=lambda x:(not x[0],x[1]))));print('jermanik akar',len(o))
# --- 2. Roman: kunci bunyi Latin
def lat(l,w):
    w=H.inti(l,w).lower().replace('ç','s').replace('ñ','ny');w=re.sub(r"^(s’|se )|(-se|(?<=[aei]r)se)$",'',w)
    if l=='fr':w=re.sub('^é(?=[cpt])','es',w);w=re.sub('ê','es',w);w=re.sub('â','as',w);w=re.sub('ô','os',w);w=re.sub('î','is',w);w=re.sub('û','us',w)
    w=H.polos(w)
    if ' ' in w or '-' in w:return ''
    for a,b in {'fr':[('^ch','c'),('ch','c'),('gn','ny'),('eau$','ello'),('oi','e'),('ou','o'),('eu','o'),('ai','a'),('ie','e'),('au','al'),('vr','br'),('ill','ly'),('qu','c'),('dr(?=e$)','d'),('x$','s')],
      'es':[('^h','f'),('^ll','pl'),('lh|ll','l'),('ue','o'),('ie','e'),('ch','ct'),('j','ly'),('z','s'),('qu','c'),('^es(?=[cpt])','es')],
      'pt':[('^ch','pl'),('lh','ly'),('nh','ny'),('ei','e'),('ou','o'),('ao$','on'),('agem$','age'),('z','s'),('qu','c'),('it','ct')]}[l]:w=re.sub(a,b,w)
    w=re.sub(r'(ar|er|ir|re|o|a|e|os|as)$','',w);w=re.sub(r'c(?=[ei])','s',w);w=re.sub('h','',w);w=re.sub(r'(.)\1',r'\1',w)
    return w.replace('v','b').replace('y','i').replace('k','c')
S=collections.defaultdict(list)
for l in('fr','es','pt'):
    for k,w,v in E[l]:
        q=lat(l,w)
        if len(q)>=2:S[l].append((k,w,v,q))
o=set()
for a,b in(('fr','es'),('fr','pt'),('es','pt')):
    for k,w,v,q in S[a]:
        for k2,w2,v2,q2 in S[b]:
            if q[0]!=q2[0] or abs(len(q)-len(q2))>2:continue
            sm=k==k2 or main(k)&main(k2) or sama(ID[k],ID[k2])
            s=H.jarak(q,q2)
            if s<(.58 if sm else .93):continue
            if not sm and len(q)<4 or beres((a,w),(b,w2)):continue
            o.add((not sm,f'{a}:{k}>{w} ; {b}:{k2}>{w2}',f'{ID[k][:18]}/{ID[k2][:18]}'))
open('/tmp/kerja/L2.txt','w').write('\n'.join(('BEDA ' if x[0] else '')+x[1]+'\t'+x[2] for x in sorted(o)));print('roman bunyi',len(o),sum(x[0] for x in o))
# --- 3. leluhur dari kumpulan data etimologi (hanya pemeriksa)
J=json.load(open('/tmp/ety/e/ety/data/etymologies.json'));IS=dict(en='eng',de='deu',nl='nld',fr='fra',es='spa',pt='por')
def naik(l,w,d=5):
    R_=set();F=[(l,w)]
    for _ in range(d):
        N=[]
        for a,b in F:
            for x in J.get(a,{}).get(b) or []:
                for u,t in x.items():
                    if u[0] in'-*' and len(u)<5 or u.startswith('-') or u.endswith('-') or len(u)<3:continue
                    if (t,u) not in R_:R_.add((t,u));N.append((t,u))
        F=N
    return R_
U=collections.defaultdict(list);LU={}
for l in IS:
    for k,w,v in E[l]:
        b=H.inti(l,w);b=re.sub(r"^(s’|se )|(-se|(?<=[aei]r)se)$",'',b)
        if ' ' in b:continue
        L={(t,H.polos(u).lower()) for t,u in naik(IS[l],b)};LU[(l,w)]=L
        for z in L|{(IS[l],b)}:U[z].append((l,k,w,v))
o=set()
for z,L in U.items():
    if len(L)>60:continue
    for a,b in itertools.combinations(L,2):
        if a[0]==b[0] or beres((a[0],a[2]),(b[0],b[2])) or (a[0],a[2])==(b[0],b[2]):continue
        sm=a[1]==b[1] or bool(main(a[1])&main(b[1])) or sama(ID[a[1]],ID[b[1]])
        o.add((not sm,f'{a[0]}:{a[1]}>{a[2]} ; {b[0]}:{b[1]}>{b[2]}',f'{ID[a[1]][:18]}/{ID[b[1]][:18]}',z[1]))
open('/tmp/kerja/L3.txt','w').write('\n'.join(('BEDA ' if x[0] else '')+x[1]+'\t'+x[2]+'\t'+x[3] for x in sorted(o)));print('leluhur',len(o),sum(x[0] for x in o))
# --- 4. pemeriksaan: kelompok lama yang akarnya ternyata berbeda
o=[]
RT={}
def akr(l,w,p):
    b=Q.bersih(l,w,p);return [frozenset(t for t in T if t[0]=='r') for T in c.pot(('de','nl','en').index(l),b) if any(t[0]=='r' for t in T)] if b else []
for r in P['kata']['baris']:
    if r[1]!='b':continue
    g=[a for a in r[2] if a[0] in('de','nl','en')]
    for a,b in itertools.combinations(g,2):
        if a[0]==b[0]:continue
        x,y=akr(a[0],a[1],r[0][0]),akr(b[0],b[1],r[0][0])
        if x and y and not any(s&t for s in x for t in y):o.append(f'{r[0]}|{a[0]}:{a[1]} ; {b[0]}:{b[1]}')
print('dicurigai keliru',len(o));print('\n'.join(o))
# --- saringan untuk dibaca
def uraikan(x):
    a,b=x.split(' ; ');f=lambda y:(y.split(':',1)[0],)+tuple(y.split(':',1)[1].rsplit('>',1));return f(a),f(b)
def ketat(a,b):return a[1][0]==b[1][0] and (a[1]==b[1] or bool(main(a[1])&main(b[1])))
S=set()
for f in('L2','L3'):
    for x in open(f'/tmp/kerja/{f}.txt'):
        x=x.replace('BEDA ','').split('\t')[0]
        if x.count(' ; ')!=1:continue
        a,b=uraikan(x)
        if ketat(a,b) and not(a[0] in'de nl en'.split() and b[0] in 'de nl en'.split() and 0):S.add((a,b))
out=collections.defaultdict(list)
for a,b in sorted(S,key=str):out[a[0]+b[0]].append(f'{a[2]}~{b[2]}')
json.dump([[list(a),list(b)] for a,b in sorted(S,key=str)],open('/tmp/kerja/RS.json','w'),ensure_ascii=False)
print('\n=== SARING',len(S));[print('##',k,'|'.join(v)) for k,v in out.items()]
