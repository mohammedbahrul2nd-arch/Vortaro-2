import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));import poliglot_hitung as H
LV=int(sys.argv[1])  # level yang baru: 4 = B2, HSK 4, N2, TOPIK 4
LG=H.LG+['id']
A={(k,tuple(sorted((m[0],m[5]) for m in g))) for k,_,g in H.hitung(maks=LV-1)}
G=H.hitung(maks=LV);S=list(H.SISI)
B=[(k,a,sorted(g,key=lambda m:LG.index(m[0]))) for k,a,g in G if (k,tuple(sorted((m[0],m[5]) for m in g))) not in A]
han=[x for x in B if all(m[0] in('zh','ja','ko') for m in x[2])]
print(len(A),len(G),len(B),'han',len(han))
json.dump([B,[(k,a[0],a[5],b[0],b[5],s,t) for k,a,b,s,t in S]],open('/tmp/kerja/b.json','w'),ensure_ascii=False)
