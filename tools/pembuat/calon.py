"""Calon konsep yang belum ada di satu bahasa, urut dari yang paling banyak dipakai bahasa lain.
  python3 tools/pembuat/calon.py hitung pt ar ru      -> /tmp/kerja/gap.json + jumlah calon
  python3 tools/pembuat/calon.py pt 0 300             -> cetak calon ke-0 sampai 300, per jenis kata"""
import json,statistics,sys,re,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=R+'/docs/database/';KJ='/tmp/kerja/';os.makedirs(KJ,exist_ok=True)
def hitung(target):
    bh=json.load(open(D+'bahasa.json'))['baris'];urut={x[0]:x[3] for x in bh};M={'zh':[1,2,3,4,5,5,6],'ja':[1,2,3,4,5]};lev={};kata={}
    for l in urut:
        for r in json.load(open(D+f'kosakata/{l}.json'))['baris']:
            n=M.get(l,[1,2,3,4,5,6])[urut[l].index(r[5])];lev.setdefault(r[0],{});lev[r[0]][l]=min(n,lev[r[0]].get(l,9));kata.setdefault(r[0],{}).setdefault(l,r[2])
    baru=['fr','es','ko','ru','tr','tl','pt','ar'];G={}
    for t in target:
        isi={k[2:].lower() for k in lev if t in lev[k]}
        g=[k for k in lev if t not in lev[k] and len(lev[k])>=2 and k[2:].lower() not in isi and statistics.median(lev[k].values())<=4.5]
        g.sort(key=lambda k:(-sum(l in lev[k] for l in baru),-len(lev[k]),statistics.median(lev[k].values())));G[t]=g;print(t,len(g),'calon')
    json.dump([G,lev,kata],open(KJ+'gap.json','w'),ensure_ascii=False)
if __name__=='__main__':
    if sys.argv[1]=='hitung':hitung(sys.argv[2:]);sys.exit()
    G,lev,kata=json.load(open(KJ+'gap.json'));t,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);g=G[t][a:b]
    for p in 'NVAO':print('#'+p,' ; '.join(k[2:]+'='+re.sub(r'^(el|la|the|to|a) ','',next(kata[k][l] for l in ['en','es','de','fr']+list(kata[k]) if l in kata[k])) for k in g if k[0]==p))
