#!/usr/bin/env python3
"""Tambah item game Phrasal Verb (phv) dari spesifikasi pecah-makna tools/split_en/pv_B1.txt (v7.129.0). Idempoten.
Tiap makna = satu item (id = 'verba' atau 'verba#label' bila verba itu sudah punya item lain); 5 kalimat, partikel dirumpangkan otomatis.
Makna yang labelnya sudah termuat di arti item lama pada verba yang sama dilewati. Pakai: python3 -I tools/phv_add.py"""
import re,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(ROOT,'tools'))
SPEC=os.path.join(ROOT,'tools','split_en','pv_B1.txt');GP=os.path.join(ROOT,'docs','js','gamedata-a.js')
SINGLE={'look over':'memeriksa sekilas','hang up':'menutup telepon','shut up':'diam; tutup mulut','die down':'mereda','pipe down':'mengecilkan suara; tenang','step down':'mengundurkan diri','catch up on':'mengejar yang tertinggal','drag on':'berlarut-larut','pick on':'mengganggu; menindas','nod off':'tertidur sebentar','wear off':'hilang pelan-pelan (efek)','wind down':'bersantai','move on':'melanjutkan hidup'}
s=open(GP,encoding='utf8').read()
phv=s[s.index('const PHV=['):s.index('\n];',s.index('const PHV=['))]
exist={}
for l in phv.split('\n')[1:]:
    m=re.match(r"^'(.*)',?$",l.strip())
    if m:
        a=m.group(1).split('|');exist.setdefault(a[0],[]).append(a[2]+('|'+a[5] if len(a)>5 else ''))
allar={x.split('|')[0] for v in exist.values() for x in v}
parts=lambda k:[x.strip() for x in re.split(r'\s*…\s*',k) if x.strip()]
blocks=[];cur=None
for raw in open(SPEC,encoding='utf8'):
    raw=raw.rstrip('\n')
    m=re.match(r'^# (.+?) \| \S+$',raw)
    if m: cur={'v':m.group(1),'its':[]};blocks.append(cur);continue
    if raw.startswith('== '):
        t=raw[3:].split('|')[0].strip();lab=re.search(r'（(.+)）',t);cur['its'].append({'lab':lab.group(1) if lab else None,'v':re.sub(r'（.*$','',t).strip(),'rows':[]});continue
    if raw.startswith(('//','catatan:')) or not raw.strip(): continue
    p=[x.strip() for x in raw.split('|')]
    if len(p)==4: cur['its'][-1]['rows'].append(p)
PV=[];PX=[];n=0
def sent(r,p):
    k=parts(r[2])[-1];pw=p.split()
    m=None
    for x in re.finditer(r'(?<![\w])'+r'\s+'.join(map(re.escape,pw))+r'(?![\w])',k,re.I): m=x
    if not m: return None
    ks=r[0].find(k) if r[0].count(k)==1 else (re.search(re.escape(k),r[0],re.I).start())
    if ks<0 or len(re.findall(re.escape(k),r[0],re.I))!=1: return None
    a=ks+m.start();b=ks+m.end()
    if r[0][a:b].lower()!=p.lower(): return None
    return r[0][:a]+'{'+r[0][a:b].lower()+'}'+r[0][b:]
for b in blocks:
    for it in b['its']:
        # blok kategori («Phrasal verb dengan COME», 7.130): verba diambil dari judul item «verba（label）»
        v=it['v'] if b['v'].startswith('Phrasal verb dengan') else b['v'];p=' '.join(v.split()[1:])
        if v=='=' or len(v.split())<2: continue
        lab=it['lab'] or SINGLE.get(v)
        if not lab: continue
        old=exist.get(v,[])
        if v in SINGLE and v in exist: continue   # idempoten: verba SINGLE yang sudah ada tidak ditambah lagi
        if any(lab.split()[0].lower().strip('/;,') in o.lower() for o in old) and v not in SINGLE: continue
        tag=lab.split('/')[0].split(';')[0].strip() if old else ''
        ident=v+('#'+tag if tag else '')
        if ident in {k for k in exist} or any(ident==x for x in exist): continue
        ar=lab if lab not in allar else lab+' ('+v+')'
        if ar in allar: continue
        ss=[(sent(r,p),r[1]) for r in it['rows']]
        if any(x[0] is None for x in ss): print('lewati (rumpang gagal):',ident,[r[0] for r,x in zip(it['rows'],ss) if x[0] is None]);continue
        allar.add(ar);exist[ident]=[ar]
        PV.append("'%s|%s|%s|%s|%s%s',"%(v,p,ar,ss[0][0],ss[0][1],'|'+tag if tag else '')) if False else PV.append(("%s|%s|%s|%s|%s%s"%(v,p,ar,ss[0][0],ss[0][1],'|'+tag if tag else '')).replace("'","\\'"))
        PX.append(("%s|"%ident+'|'.join(x[0]+'|'+x[1] for x in ss[1:])).replace("'","\\'"));n+=1
# 7.130.0: verba tambahan dari kosakata (tools/split_en/phv_extra.txt)
EX=os.path.join(ROOT,'tools','split_en','phv_extra.txt');nx=0
if os.path.exists(EX):
    for ln,raw in enumerate(open(EX,encoding='utf8'),1):
        raw=raw.rstrip('\n')
        if not raw.strip() or raw.startswith('//'): continue
        f=[x.strip() for x in raw.split(' | ')]
        if len(f)!=8: print('galat extra baris',ln,'(harus verba|partikel|arti|5 pasang)');continue
        v,pp,ar=f[:3];pairs=[x.split(' / ') for x in f[3:]]
        if v in exist or any(len(x)!=2 for x in pairs): 
            if v not in exist: print('galat extra baris',ln,'pasangan')
            continue
        if ar in allar: ar=ar+' ('+v+')'
        if ar in allar or any(len(re.findall(r'\{[^}]+\}',a))!=1 or '{'+pp+'}' not in a or len(b)<=6 for a,b in pairs): print('galat extra',v);continue
        allar.add(ar);exist[v]=[ar]
        PV.append(("%s|%s|%s|%s|%s"%(v,pp,ar,pairs[0][0],pairs[0][1])).replace("'","\\'"))
        PX.append(("%s|"%v+'|'.join(a+'|'+b for a,b in pairs[1:])).replace("'","\\'"));n+=1;nx+=1
print('item game baru:',n,'(dari phv_extra:',nx,')')
if not n: sys.exit(0)
i=s.index('\n];',s.index('const PHX=['));s=s[:i]+''.join("\n'%s',"%x for x in PX)+s[i:]
i=s.index('\n];',s.index('const PHV=['));s=s[:i]+''.join("\n'%s',"%x for x in PV)+s[i:]
open(GP,'w',encoding='utf8').write(s)
