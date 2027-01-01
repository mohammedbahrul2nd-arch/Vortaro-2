#!/usr/bin/env python3
"""v8.11.3: isi tetangga taksonomi (TX.N) untuk kartu yang belum punya. Hanya MENAMBAH; entri yang sudah ada tidak disentuh.
Skor = kosinus tag fn.* (tag induk ikut, bobot IDF per bahasa) + kemiripan judul/arti + kedekatan level. Maks 5 tetangga, bahasa sama.
Pakai: python3 tools/tx_tetangga.py [--tulis] [--uji]"""
import json,re,math,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import gramdb as D
BH={l:D.Bhs(l) for l in D.LAMA};short=lambda g:g if g[:3] in('eo-','nl-','en-') else g[3:]
TX={'G':{r[0]:[r[D.KODE],r[D.TAG]] for B in BH.values() for r in B.G},'N':{short(r[D.KODE]):[short(x) for x in r[D.MIRIP]] for B in BH.values() for r in B.G}}
# kartu D.G (id,lang,level,name,gloss) dibaca lewat node agar sama dengan aplikasi
import subprocess
import subprocess
HAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tests','adapt_harness.js')
js="const {X}=require(process.argv[1]);console.log(JSON.stringify(X.D.G.map(g=>[g[0],g[1],g[2],g[4],g[5]])))"
try:
    G=json.loads(subprocess.check_output(['node','-e',js,HAR],text=True,stderr=subprocess.PIPE,timeout=120))
except Exception as e:
    sys.exit('gagal membaca D.G (jalankan dulu: node tests/jalankan.js --ekstrak): %s'%e)
LV={'zh':['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5'],'ja':['N5','N4','N3','N2','N1'],'de':['A1','A2','B1','B2','C1'],'eo':['A1','A2','B1','B2','C1','C2'],'nl':['A1','A2','B1','B2','C1','C2'],'en':['A1','A2','B1','B2','C1','C2']}
short=lambda g:g if g[:3] in('eo-','nl-','en-') else g[3:]
def expand(tags):
    s=set()
    for x in tags:
        if not x.startswith('fn.'):continue
        p=x.split('.')
        for k in range(2,len(p)+1):s.add('.'.join(p[:k]))
    return s
tok=lambda x:set(w for w in re.findall(r'[^\W\d_]{3,}',str(x).lower()))
cards={}
for g in G:
    if g[0] not in TX['G']:continue
    gid,tg=TX['G'][g[0]];L=g[1]
    cards.setdefault(L,[]).append(dict(id=g[0],gid=gid,s=short(gid),li=LV[L].index(g[2]) if g[2] in LV[L] else 0,fn=expand(tg.split()),ot=set(x for x in tg.split() if not x.startswith(('fn.','pri.'))),tk=tok(g[3])|tok(g[4])))
def build(L):
    cs=cards[L];n=len(cs);df={}
    for c in cs:
        for f in c['fn']:df[f]=df.get(f,0)+1
    idf={f:math.log(1+n/d) for f,d in df.items()}
    for c in cs:c['nm']=math.sqrt(sum(idf[f]**2 for f in c['fn'])) or 1
    return idf
def near(L,c,idf,k=5):
    out=[]
    for o in cards[L]:
        if o is c:continue
        sh=c['fn']&o['fn']
        if not sh:continue
        sc=sum(idf[f]**2 for f in sh)/(c['nm']*o['nm'])
        tj=len(c['tk']&o['tk'])/(len(c['tk']|o['tk']) or 1)
        sc+=.35*tj-.03*abs(c['li']-o['li'])
        out.append((sc,o['s']))
    out.sort(key=lambda x:-x[0]);return [s for _,s in out[:k]]
def cadangan(L,c,k=3):
    # tak ada tag fn bersama: pakai kata judul/arti yang sama, lalu tag non-fn (register, slot, dst) yang sama; tanpa kesamaan = dibiarkan kosong
    out=[]
    for o in cards[L]:
        if o is c:continue
        tj=len(c['tk']&o['tk'])/(len(c['tk']|o['tk']) or 1);sh=len(c['ot']&o['ot'])
        sc=tj*2+(.3 if sh else 0)-.03*abs(c['li']-o['li'])
        if tj>0 or sh:out.append((sc,o['s']))
    out.sort(key=lambda x:-x[0]);return [x for _,x in out[:k]]
if '--uji' in sys.argv:  # sanity: tetangga lama vs hasil algoritma
    import random
    for L in cards:
        idf=build(L);h=tot=0;rnd=0
        for c in cards[L]:
            old=TX['N'].get(c['s'],[])
            if not old:continue
            nw=near(L,c,idf);tot+=len(old);h+=len(set(old)&set(nw))
        print(L,'tetangga lama ditemukan ulang:',h,'/',tot,'(%.0f%%)'%(100*h/max(tot,1)))
    sys.exit()
# koreksi tangan untuk kartu yang tak punya tag fn bersama (hasil cadangan kata judul kurang pas); diterapkan hanya pada kartu yang diisi alat ini
KOREKSI={'nl-a2-055':['nl-a2-053','nl-a2-054','nl-a2-056'],'en-a1-027':['en-a2-095','en-a2-096','en-b2-064'],'nl-b2-061':['nl-c1-026'],'nl-c1-040':['nl-b1-038','nl-b1-069','nl-c2-019']}
add=0;left=[];by={}
for L in cards:
    idf=build(L)
    for c in cards[L]:
        if TX['N'].get(c['s']):continue
        nb=near(L,c,idf)
        if not nb:nb=KOREKSI.get(c['s']) or cadangan(L,c)
        if nb:TX['N'][c['s']]=nb;add+=1;by[L]=by.get(L,0)+1
        else:left.append(c['id'])
print('tetangga ditambah:',add,json.dumps(by),'| tetap tanpa tetangga:',len(left),left[:8])
if '--tulis' in sys.argv:
    penuh={short(r[D.KODE]):r[D.KODE] for B in BH.values() for r in B.G}
    for B in BH.values():
        for r in B.G:r[D.MIRIP]=[penuh[x] for x in TX['N'].get(short(r[D.KODE]),[])]
        B.simpan()
    print('docs/database/grammar ditulis')
