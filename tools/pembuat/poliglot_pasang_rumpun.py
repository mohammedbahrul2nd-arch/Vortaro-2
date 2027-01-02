"""Memasang pasangan yang sudah dibaca: /tmp/kerja/rs.txt (bahasa:kata ; bahasa:kata) dan pv.txt (kawan palsu) ke sumber poliglot. Jalankan sekali saja dengan argumen «pasang»; sv.txt dan jer_sama.txt boleh kosong."""
import sys,re,json,collections
R=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))+'/';sys.path[:0]=[R+'tools',R+'tools/pembuat']
import poliglot_hitung as H
from stem_id import sama
W,K=H.muat();D=H.D
IX=collections.defaultdict(list)
def n(l,w):return re.sub(r'\s+',' ',re.sub(r'\(.*?\)|\+.*','',w)).strip().lower()
for k,X in W.items():
    for l,M in X.items():
        for w,b,v in M:
            a={w.lower(),n(l,w),H.inti(l,w).lower()}
            for y in a:
                e=(k,w,v)
                if e not in IX[(l,y)]:IX[(l,y)].append(e)
def cari(l,w):
    w=w.strip();E=IX.get((l,w.lower())) or []
    p=[e for e in E if e[1].lower()==w.lower()]
    if p:return p
    w2=re.sub(r"^(sich|se|s’) ?",'',w);return [e for e in E or IX.get((l,w2.lower())) or [] ]
P=json.load(open(D+'poliglot.json'))['tabel']['kata']['baris'];G=collections.defaultdict(set)
for i,r in enumerate(P):
    for a in r[2]:G[(a[0],a[1])].add(i)
GR=[]
for x in open('/tmp/kerja/sv.txt'):
    a,_,r=x.strip().partition(' ');a,b=a.split('>')
    for y in r.split(';'):
        y=y.strip();t=y.split(' ')
        if 'x' in t:continue
        best=None
        for i in range(1,len(t)):
            p,q=' '.join(t[:i]),' '.join(t[i:])
            A,B=cari(a,p),cari(b,q)
            if A and B:
                ex=any(e[1].lower()==p.lower() for e in A)+any(e[1].lower()==q.lower() for e in B)
                if best is None or ex>best[0]:best=(ex,p,q)
        if best:GR.append([(a,best[1]),(b,best[2])])
        else:print('TAK',a,b,y)
for x in open('/tmp/kerja/rs.txt'):
    g=[tuple(y.strip().split(':',1)) for y in x.strip().split(' ; ') if ':' in y]
    g2=[(l,w) for l,w in g if cari(l,w)];
    if len(g2)>1:GR.append(g2)
T=[];S=[];sudah=0;seen=set()
for g in GR:
    C=[cari(l,w) for l,w in g];cnt=collections.Counter(k for c in C for k in {e[0] for e in c})
    top=max(cnt.values());pk=[k for k in cnt if cnt[k]==top];pk.sort(key=lambda k:min(e[2] for c in C for e in c if e[0]==k));k0=pk[0]
    Z=[]
    for (l,w),c in zip(g,C):
        e=next((e for e in c if e[0]==k0),None) or min(c,key=lambda e:(not sama(K[e[0]],K[k0]),e[2]));Z.append((l,e[0],e[1]))
    Z=list(dict.fromkeys(Z))
    if len({z[0] for z in Z})<2:continue
    if all(G[(a[0],a[2])]&G[(b[0],b[2])] for a in Z for b in Z if a[0]!=b[0]):sudah+=1;continue
    key=tuple(Z)
    if key in seen:continue
    seen.add(key)
    if len({z[1] for z in Z})==1:T.append(Z[0][1]+'|'+' ; '.join(f'{z[0]}:{z[2]}' for z in Z))
    else:S.append(' ; '.join(f'{z[0]}:{z[1]}>{z[2]}' for z in Z))
bad='A:alot|A:kosong|de:leer|N:lichaam'.split('|')
n0=0
for x in open('/tmp/kerja/jer_sama.txt'):
    x=x.split('\t')[0].strip()
    if not x:continue
    T.append(x);n0+=1
T=list(dict.fromkeys(T));print('tambah',len(T),'(hitungan',n0,') setara',len(S),'sudah',sudah)
def tulis(f,L):
    s=open(R+'tools/poliglot/'+f).read().rstrip('\n');ada=set(s.split('\n'));open(R+'tools/poliglot/'+f,'w').write(s+'\n# 9.67.0: per rumpun (Jermanik, Roman), terutama kata kerja\n'+'\n'.join(x for x in L if x not in ada)+'\n')
# kawan palsu
ada=set();pn=lambda l,w:(l,H.polos(H.inti(l,w)).lower().replace('ß','ss'))
for x in open(R+'tools/poliglot/palsu.txt'):
    if x[0]=='#':continue
    s=[pn(*y.strip().split('=')[0].split(':',1)) for y in x.split('|')[0].split(' ; ') if ':' in y]
    ada|={(a,b) for a in s for b in s}
Q=[];lama=0
for x in open('/tmp/kerja/pv.txt'):
    x=x.strip();s=[pn(*y.strip().split('=')[0].split(':',1)) for y in x.split('|')[0].split(' ; ')]
    if all((a,b) in ada for a in s for b in s if a!=b):lama+=1;continue
    ada|={(a,b) for a in s for b in s};Q.append(x.replace('; ',', ') if 0 else x)
print('palsu baru',len(Q),'sudah ada',lama)
if len(sys.argv)>1:
    tulis('tambah.txt',T);tulis('setara.txt',S);tulis('palsu.txt',Q)
else:print('\n'.join(S[:40]))
