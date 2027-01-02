import sys,itertools,collections;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));import poliglot_hitung as H
LV=int(sys.argv[1])  # level yang baru: 4 = B2, HSK 4, N2, TOPIK 4
W,K=H.muat();G=H.hitung(maks=LV);grp=collections.defaultdict(dict)
for i,(k,a,g) in enumerate(G):
    for m in g:grp[k][(m[0],m[5])]=i
o=[]
for k,M in H.SEMUA.items():
    M=[m for m in M if m[0]!='id']
    if min((m[4] for m in M),default=9)!=LV:continue
    M=[m for m in M if m[0] not in('zh','ja','ko')]
    for a,b in itertools.combinations(M,2):
        if a[0]==b[0]:continue
        ga,gb=grp[k].get((a[0],a[5])),grp[k].get((b[0],b[5]))
        if ga is not None and ga==gb or min(len(a[2]),len(b[2]))<3:continue
        s=H.jarak(a[2],b[2])
        if .5<=s<.68:o.append((k,a[0],a[5],b[0],b[5],s))
best={}
for x in o:
    key=(x[0],grp[x[0]].get((x[1],x[2]),x[1]+x[2]),grp[x[0]].get((x[3],x[4]),x[3]+x[4]))
    if key not in best or best[key][5]<x[5]:best[key]=x
L=sorted(best.values(),key=lambda x:x[0])
c=collections.defaultdict(list)
for x in L:c[x[0]].append(f'{x[1]}:{x[2]}~{x[3]}:{x[4]}')
import re
H_=re.compile
print(len(L));print('\n'.join(k+'|'+' , '.join(v) for k,v in c.items() if ' ' not in k))
