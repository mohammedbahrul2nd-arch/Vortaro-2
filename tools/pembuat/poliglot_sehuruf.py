import sys,re,json,collections
import os;D_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(D_),D_]
import poliglot_hitung as H
from stem_id import *
import stem_id
H.hitung(maks=7);S=H.SEMUA;W,K=H.muat();D=H.D
P=json.load(open(D+'poliglot.json'))['tabel']['kata']['baris']
HJ={}
for x in open(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/poliglot/hanja_ko.txt').read().split():
    a,b=x.split('=');HJ[a]=b
Z={};J={}
for k,M in S.items():
    for m in M:
        if m[0] in('zh','ja') and m[3]:(Z if m[0]=='zh' else J)[(m[5])]=''.join(H.HAN.findall(m[3]))
st=lambda w:re.sub('(하다|되다|시키다|적이다)$','',w)
for r in P:
    if r[1]!='h':continue
    hs=[(Z if a[0]=='zh' else J).get(a[1]) for a in r[2] if a[0] in('zh','ja')]
    for a in r[2]:
        if a[0]=='ko':
            for h in hs:
                if h and len(h)==len(st(a[1])):HJ.setdefault(st(a[1]),h)
grp=collections.defaultdict(set)
for n,r in enumerate(P):
    for a in r[2]:grp[(a[0],a[1])].add(n)
def g(k):
    t=re.sub(r'\(.*?\)','',K.get(k,'')).lower();o=set()
    for x in re.split(r'[/~,;]',t):
        x=x.strip()
        if x:o.add(x)
        if x and ' ' not in x:o.add('~'+stem_id.akar(x) if hasattr(stem_id,'akar') else '~'+re.sub(r'^(?:mem(?=[bpf])|men(?=[cdjtsz])|meng|meny|me|ber|ter|di|pe[mn]?g?|ke)|(?:kan|i|an|nya)$','',x))
    return o
L=collections.defaultdict(list)
for k,M in S.items():
    for m in M:
        h=''
        if m[0]=='ko':h=HJ.get(m[5]) or HJ.get(st(m[5])) or ''
        elif m[0] in('zh','ja'):h=''.join(H.HAN.findall(m[3] or ''))
        h=h.replace('飮','飲').replace('研','研')
        if h and h!='-':L[m[0]].append((k,m[5],h,m[4]))
G={k:g(k) for k in S}
ix=collections.defaultdict(list)
for l in('zh','ko'):
    for e in L[l]:
        for c in set(e[2]):ix[(l,c)].append(e)
STOP=set('的子一不大小人上下中出入手心日年月')
out=[]
def cari(e,l,l0):
    R=[]
    for c in set(e[2]):
        for z in ix[(l,c)]:
            if c in STOP and len(e[2])==1 and z[0]!=e[0]:continue
            if z[0]!=e[0] and not G[z[0]]&G[e[0]]:continue
            if grp[(l0,e[1])]&grp[(l,z[1])]:return [0]
            R.append((z[0]!=e[0],-len(set(z[2])&set(e[2]))/len(set(z[2])|set(e[2])),z[3],len(z[1]),z))
    return [min(R)[4]] if R else []
for e in L['ja']:
    a=cari(e,'zh','ja');b=cari(e,'ko','ja')
    a=[x for x in a if x];b=[x for x in b if x]
    if a or b:out.append([('ja',)+e[:2]]+[('zh',)+x[:2] for x in a]+[('ko',)+x[:2] for x in b])
ada={(x[0],x[2]) for o in out for x in o}
for e in L['ko']:
    if ('ko',e[1]) in ada:continue
    a=[x for x in cari(e,'zh','ko') if x]
    if a:out.append([('ko',)+e[:2],('zh',)+a[0][:2]])
open('/tmp/kerja/sehuruf.txt','w').write('\n'.join(' ; '.join(f'{l}:{k}>{w}' for l,k,w in o) for o in out)+'\n')
print(len(HJ),len(out),collections.Counter(o[0][1][0] for o in out))
for o in out:
    if o[0][1][0]!='V':print(' '.join(f'{w}'+('' if n==0 or k==o[0][1] else '('+K[k][:13]+')') for n,(l,k,w) in enumerate(o)),'['+K[o[0][1]][:14]+']',end=' | ')
