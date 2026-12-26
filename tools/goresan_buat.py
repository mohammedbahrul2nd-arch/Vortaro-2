#!/usr/bin/env python3
"""Buat docs/js/goresan.js: urutan goresan untuk latihan menulis A0 dan tombol «Tulis» di kartu. Tidak ikut rakit; jalankan bila huruf/kata level dasar berubah.
  python3 tools/goresan_buat.py <folder kanjivg/kanji> <folder hanzi-writer-data/package>
Sumber: ja = KanjiVG (Ulrich Apel, CC BY-SA 3.0); zh = hanzi-writer-data / Make Me a Hanzi (Arphic Public License); ko ru ar dan goresan dasar zh = tools/goresan_src/tangan.json (buatan sendiri).
Format: satu huruf = goresan dipisah spasi; satu goresan = pasangan x,y; nilai = posisi di alfabet GRA (0..85)."""
import json,sys,os,re,subprocess
from svgpathtools import parse_path
GRA=''.join(chr(c) for c in range(35,127) if chr(c) not in '\\`<&$')[:86]
KV,HW=sys.argv[1:3];A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rdp(P,e):
    if len(P)<3:return P
    (x1,y1),(x2,y2)=P[0],P[-1];L=((x2-x1)**2+(y2-y1)**2)**.5;m=-1;k=0
    for i in range(1,len(P)-1):
        x,y=P[i];d=abs((x2-x1)*(y1-y)-(x1-x)*(y2-y1))/L if L>1e-6 else ((x-x1)**2+(y-y1)**2)**.5
        if d>m:m,k=d,i
    return rdp(P[:k+1],e)[:-1]+rdp(P[k:],e) if m>e else [P[0],P[-1]]
def kode(S,e=.7):
    o=[]
    for P in S:
        q=[]
        n=len(P);P=[P[0]]+rdp(P,e)[1:] if n<3 or P[0]!=P[-1] else rdp(P[:n//2+1],e)[:-1]+rdp(P[n//2:],e)
        for x,y in P:
            t=(max(0,min(85,round(x*.85))),max(0,min(85,round(y*.85))))
            if not q or q[-1]!=t:q.append(t)
        if len(q)<2:q.append((q[0][0],min(85,q[0][1]+1)))
        o.append(''.join(GRA[a]+GRA[b] for a,b in q))
    return ' '.join(o)
def svg(d,k=1):
    p=parse_path(d);out=[]
    for s in p:
        n=1 if type(s).__name__=='Line' else 14
        for i in range(n+1):
            z=s.point(i/n);t=(z.real*k,z.imag*k)
            if not out or abs(out[-1][0]-t[0])+abs(out[-1][1]-t[1])>1e-6:out.append(t)
    return out
T=json.load(open(A+'/tools/goresan_src/tangan.json',encoding='utf8'));G={}
for L in('ko','ru','ar'):G[L]={h:kode([svg(d) for d in v]) for h,v in T[L].items()}
# huruf kecil Kiril yang bentuknya sama dengan huruf besarnya: diperkecil
for h in 'ВГДЖЗИЙКЛМНОПСТХЦЧШЩЪЫЬЭЮЯ':
    G['ru'][h.lower()]=kode([[(50+(x-50)*.76,40+(y-12)*.63) for x,y in svg(d)] for d in T['ru'][h]])
kata=json.loads(subprocess.run(['node','-e',"const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1],'utf8')+';this.D=D',c);const s={ja:new Set(),zh:new Set()};for(const x of c.D.C)for(const[L,v]of[['ja','N5'],['zh','HSK 1']])for(const e of x[3][L]||[])if(e[3]==v)for(const h of e[0])if(/[\\u3400-\\u9fff]/.test(h))s[L].add(h);console.log(JSON.stringify({ja:[...s.ja],zh:[...s.zh]}))",A+'/tools/data_src/data.js'],capture_output=True,text=True,check=True).stdout)
isi=open(A+'/docs/js/a0-isi.js',encoding='utf8').read();kj=lambda L:set(re.findall('[\u3400-\u9fff]',isi[isi.index('HRF.'+L+'='):isi.index('/*AKHIR '+L)]))
kana=[chr(c) for c in list(range(0x3041,0x3097))+list(range(0x30a1,0x30fd))]
G['ja']={};lewat=[]
for h in kana+sorted(set(kata['ja'])|kj('ja')):
    f=f'{KV}/{ord(h):05x}.svg'
    if not os.path.exists(f):lewat.append(h);continue
    d=re.findall(r'<path[^>]*\sd="([^"]+)"',open(f,encoding='utf8').read());G['ja'][h]=kode([svg(x,100/109) for x in d])
G['zh']={h:kode([svg(d) for d in v]) for h,v in T['zh'].items()}
for h in sorted(set(kata['zh'])|kj('zh')):
    f=f'{HW}/{h}.json'
    if not os.path.exists(f):lewat.append(h);continue
    G['zh'][h]=kode([[(x/10.24,(900-y)/10.24) for x,y in m] for m in json.load(open(f,encoding='utf8'))['medians']])
s='/* Urutan goresan (dibuat tools/goresan_buat.py; jangan diedit).\n   Jepang: KanjiVG, hak cipta Ulrich Apel, CC BY-SA 3.0 (kanjivg.tagaini.net), disederhanakan.\n   Mandarin: Make Me a Hanzi / hanzi-writer-data, Arphic Public License (lisensi/ARPHICPL.TXT), disederhanakan.\n   Korea, Rusia, Arab: buatan Vortaro. */\nconst GRA='+json.dumps(GRA)+';\nconst GORES='+json.dumps(G,ensure_ascii=False,separators=(',',':'))+';\n'
open(A+'/docs/js/goresan.js','w',encoding='utf8').write(s);print({k:len(v) for k,v in G.items()},len(s.encode())//1024,'KB; tanpa data:',''.join(lewat))
