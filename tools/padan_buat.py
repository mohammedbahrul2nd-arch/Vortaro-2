#!/usr/bin/env python3
"""Hitung padanan kata asing -> kata Indonesia dari semua pasangan kalimat Vortaro (dipakai sorotan arti saat kata di kartu diketuk).
  python3 tools/padan_buat.py          -> docs/js/padan.js
Cara: pemenggal kata aplikasi sendiri (kkSeg, kkId di docs/js/ketuk.js) dijalankan di browser, lalu IBM Model 1 dua arah.
Jalankan ulang bila kalimat atau kosakata bertambah banyak; tidak ikut rakit karena ±3 menit. Tabelnya hanya petunjuk sorotan, bukan kamus."""
import asyncio,json,os,collections,threading,http.server,functools,math
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LG=['ja','zh','de','nl','en','eo','fr','es','ko','ru','tr','tl','pt','ar']
JS="""l=>{const P=new Map(),add=(f,i)=>{f=String(f||'').trim();i=String(i||'').trim();if(f&&i&&f.length<200)P.set(f,i)};
for(const k in GSB)if(k.split('|')[1]==l)GSB[k].forEach(r=>add(r[0],r[2]));
for(const c of D.C)for(const e of c[3][l]||[]){const x=vtSplitEx(e[2]);if(x.i)add(x.f,x.i)}
for(const g of D.G)if(g[1]==l)for(const x of g[7]||[]){const a=gzLn(x),t=gzTr(a);if(t)add(a[0],t)}
return[...P].map(([f,i])=>[kkSeg(l,f).map(s=>s.key),kkId(i).map(x=>x.w)])}"""
async def ambil():
    from playwright.async_api import async_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R+'/docs'));threading.Thread(target=sv.serve_forever,daemon=True).start();o={}
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await(await b.new_context(service_workers='block')).new_page();await g.goto('http://127.0.0.1:%d/index.html'%sv.server_port)
        await g.wait_for_function("typeof gsbAda!='undefined'&&gsbAda.size==GSB_LANGS.length",timeout=120000)
        for l in LG:o[l]=await g.evaluate(JS,l)
        await b.close()
    return o
def model1(P,n=9):
    """P: [(F,E)]; t[f][e] = p(e|f), dengan kata kosong"""
    t={};
    for F,E in P:
        for f in set(F)|{None}:
            d=t.setdefault(f,{})
            for e in E:d[e]=1.
    for f,d in t.items():
        s=len(d)
        for e in d:d[e]=1/s
    for _ in range(n):
        c={f:collections.defaultdict(float) for f in t}
        for F,E in P:
            G=F+[None]
            for e in E:
                w=[t[f].get(e,0) for f in G];s=sum(w)
                if s:
                    for f,x in zip(G,w):c[f][e]+=x/s
        for f,d in c.items():
            s=sum(d.values()) or 1;t[f]={e:x/s for e,x in d.items() if x/s>1e-4}
    return t
def tabel(P):
    P=[(f,e) for f,e in P if f and e];a=model1(P);b=model1([(e,f) for f,e in P]);nf=collections.Counter(x for f,_ in P for x in set(f));out=[]
    co=collections.Counter()
    for f,e in P:
        for x in set(f):
            for y in set(e):co[x,y]+=1
    for f in sorted(k for k in a if k):
        if any(z in f for z in '|=,:') or not f.strip():continue
        r=[]
        for e,x in a[f].items():
            y=b.get(e,{}).get(f,0);s=math.sqrt(x*y) if nf[f]>1 else math.sqrt(x*y)*.75
            if co[f,e]<2 and s<.45:continue
            if s>=.1:r.append((s,e))
        r=sorted(r,reverse=True)[:6]
        if r:out.append(f+'='+','.join('%s:%d'%(e,min(9,max(1,round(s*9)))) for s,e in r))
    return '|'.join(out)
if __name__=='__main__':
    D=asyncio.run(ambil());T={}
    for l in LG:T[l]=tabel(D[l]);print(l,len(D[l]),'pasangan',T[l].count('|')+1,'kata',len(T[l].encode())//1024,'KB')
    open(R+'/docs/js/padan.js','w',encoding='utf8').write('/* DIBUAT oleh tools/padan_buat.py; jangan edit manual. Padanan kata asing -> Indonesia hasil hitung statistik dari kalimat Vortaro; hanya petunjuk sorotan. */\nvar PADAN='+json.dumps(T,ensure_ascii=False,separators=(',',':'))+';\n')
