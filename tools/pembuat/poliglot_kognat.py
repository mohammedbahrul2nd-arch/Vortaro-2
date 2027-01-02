"""Tulis baris kata seasal (contoh: kognat_contoh.txt); alat ini mencari konsepnya dan mencetak baris tambah.txt / setara.txt. Yang tidak seasal harus dihapus tangan. python3 tools/pembuat/poliglot_kognat.py berkas.txt"""
import sys
F_=next((a for a in sys.argv[1:] if a.endswith('.txt')),'kognat.txt')
from poliglot_awal import *
# indeks kata -> konsep
I=collections.defaultdict(list)
def nk(l,w):
    w=H.inti(l,w)
    if l=='ar':w=re.sub('^ال','',re.sub('[\u064b-\u0652\u0670]','',w))
    if l in('ru',):w=w.replace('\u0301','')
    return (w.lower() if l=='de' or 1 else w).strip()
for k,M in H.SEMUA.items():
    for m in M:I[(m[0],nk(m[0],m[5]))].append((k,m))
IDK=collections.defaultdict(list)
for k in H.SEMUA:
    for x in ID[k].split('/'):
        x=x.strip()
        if x:IDK[x].append(k)
tam=[];seta=[];tak=[];satu_=0
f=F_
KG={}
for r in P['kata']['baris']:
    for m in r[2]:KG.setdefault((m[0],m[1],m[2] if len(m)>2 else r[0]),[])
def ada(a,b):return (a[1][0],a[1][5],b[1][0],b[1][5]) in T
for no,l in enumerate(open(f),1):
    W=re.findall(r'([a-z]{2}):(.*?)(?= [a-z]{2}:|\s*$)',l.strip());W=[w for w in W if w[1]]
    if len(W)<2:continue
    C=[]
    for g,w in W:
        if g=='id':C.append(('id',w,[(k,None) for k in IDK.get(w,[])]));continue
        h=I.get((g,nk(g,w)),[]);C.append((g,w,h))
        if not h:tak.append(g+':'+w)
    # pilih konsep: untuk tiap kata, konsep yang paling sering dipakai kata lain di baris ini
    ct=collections.Counter(k for g,w,h in C for k in {k for k,_ in h})
    S=[]
    for g,w,h in C:
        if not h:continue
        k,m=max(h,key=lambda z:(ct[z[0]],-(z[1][4] if z[1] else 0)))
        if g=='id' and ct[k]<2:continue
        S.append((g,k,m[5] if m else w,m))
    per=collections.defaultdict(list)
    for g,k,w,m in S:per[k].append((g,w,m))
    for k,v in per.items():
        if len(v)>1:
            K0=[x for x in v if x[0]!='id']
            # sudah satu kelompok?
            base=v[0]
            ok=all((base[0],base[1],x[0],x[1]) in T or x is base for x in v)
            if ok:satu_+=1
            else:tam.append(k+'|'+' ; '.join(f'{g}:{w}' for g,w,_ in v))
    if len(per)>1:
        v=[next((x for x in per[k] if x[0]!='id'),None) for k in per];v=[(x[0],k,x[1]) for x,k in zip(v,per) if x]
        A=[(g,k,w) for g,k,w,m in S if g!='id']
        if len({k for _,k,_ in A})>1:seta.append(A)
if __name__=='__main__':
    print('tak ada',len(tak),' '.join(tak))
    print('sudah',satu_,'tambah',len(tam));print('\n'.join(tam))
    print('## beda konsep',len(seta))
    for A in seta:print(' ; '.join(f'{g}:{w}[{ID[k][:22]}]' for g,k,w in A))
