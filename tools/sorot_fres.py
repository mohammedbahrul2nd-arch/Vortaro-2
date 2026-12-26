"""Sorotan dua warna contoh di badan kartu fr/es (GHL). Sumber: tools/<kode>_src/sorot_contoh.txt, urutan bebas; dicocokkan lewat teks kalimat + arti."""
import os,re,glob,json,gsb_tanda as T
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def js(code,G):
    M={}
    for l in open(os.path.join(R,f'tools/{code}_src/sorot_contoh.txt'),encoding='utf8'):
        l=l.rstrip('\n')
        if not l or l[0]=='#':continue
        a=l.split('|');(f,mf),(g,mg)=T.urai(a[0]),T.urai(a[1]);M[f,g]=[T.kolom(g,mg,True),T.kolom(f,mf,'kata')]
    for p in sorted(glob.glob(os.path.join(R,f'tools/{code}_src/kalimat_*.txt'))):  # A2 ke atas: contoh bertanda «*»
        for i,st,f,g,_,ha,hf,_ in T.baca(code,re.search(r'kalimat_(.+)\.txt$',p)[1]):
            if st:M[f,g]=[ha,hf]
    o={};pakai=set()
    for g in G:
        r=[]
        for e in g[7]:
            x=e.split('\n');k=(x[0],x[-1])
            if k not in M:raise SystemExit(f'{code}: contoh kartu tanpa sorotan dua warna: {g[4]} | {k}')
            r.append(M[k]);pakai.add(k)
        if r:o[g[0]]=r
    if set(M)-pakai:raise SystemExit(f'{code}: sorot_contoh tidak cocok dengan kartu: {sorted(set(M)-pakai)[:5]}')
    return "var GHL=typeof GHL=='undefined'?{}:GHL;Object.assign(GHL,"+json.dumps(o,ensure_ascii=False,separators=(',',':'))+");\n"
