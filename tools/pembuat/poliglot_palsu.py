# calon kawan palsu: bentuk sama, konsep berbeda, salah satunya level 3
import sys,json,re,collections;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));import poliglot_hitung as H
LV=int(sys.argv[1])  # level yang baru: 4 = B2, HSK 4, N2, TOPIK 4
W,K=H.muat();H.hitung(maks=LV)
art={};E=collections.defaultdict(list)
for k,M in H.SEMUA.items():
    for l,w0,key,h,v,w in M:
        if l in('zh','ja','ko','ar'):continue
        f=H.polos(w0).lower().replace('ß','ss')
        if len(f)>=3 and ' ' not in f:E[f].append((l,k,w,v,key))
lama=open(__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/tools/poliglot/palsu.txt').read()
import itertools
o=[];kons=collections.defaultdict(set)
for f,L in E.items():
    for l,k,w,v,_ in L:kons[(l,f)].add(k)
for f,L in E.items():
    ls={l for l,*_ in L}
    if len(ls)<2:continue
    for a,b in itertools.combinations(sorted(ls),2):
        if kons[(a,f)]&kons[(b,f)]:continue
        va=min(x[3] for x in L if x[0]==a);vb=min(x[3] for x in L if x[0]==b)
        if min(va,vb)>3 or max(va,vb)<3:continue
        if {a,b}<={'es','pt'} or 1:o.append((a,b,f,sorted(k[2:] for k in kons[(a,f)])[:3],sorted(k[2:] for k in kons[(b,f)])[:3]))
print(len(o))
for a,b,f,x,y in sorted(o,key=lambda t:t[2]):print(f'{f}|{a}:{"/".join(x)}|{b}:{"/".join(y)}')
