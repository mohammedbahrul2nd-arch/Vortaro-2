#!/usr/bin/env python3
"""Isi clue kosakata 8 bahasa baru (fr es ko ru ar pt tr tl). Hanya mengisi kolom clue yang MASIH KOSONG.
  python3 tools/clue_baru.py            hitung saja
  python3 tools/clue_baru.py --pasang   tulis ke docs/database/kosakata/<kode>.json
Sumber: (1) tools/clue_tangan.txt; (2) otomatis: label arti memuat «x / y» dan y adalah kartu lain dengan kata berbeda → «y» = kata itu."""
import json,os,re,subprocess,sys,glob
R=os.path.dirname(os.path.abspath(__file__))+'/';tulis='--pasang' in sys.argv
js="process.chdir(process.argv[1]);const V=require(process.argv[1]+'/tests/load.js');console.log(JSON.stringify(V.D.C.map(c=>[c[0],c[2],c[3]])))"
D=json.loads(subprocess.run(['node','-e',js,os.path.dirname(R[:-1])],capture_output=True,text=True,check=True).stdout)
LL='fr es ko ru ar pt tr tl'.split();nt=lambda w:w.replace('\u0301','')
H={};
for x in open(R+'clue_tangan.txt',encoding='utf8'):
    if x.startswith('#') or not x.strip():continue
    l,w,c=x.rstrip('\n').split('|');H[l,nt(w)]=c
pakai=set();tot={}
bersih=lambda s:re.sub(r'\s*\([^)]*\)','',s).strip()
for l in LL:
    ku={}
    for k,lab,e in D:
        for x in e.get(l,[]):ku.setdefault(k[2:].lower(),[]).append((k,lab,x[0]))
    lb={k:lab for k,lab,_ in D};S={}
    for k,lab,e in D:
        for x in e.get(l,[]):S[k]=x[0]
    def auto(k,w):
        b=[bersih(p).lower() for p in lb.get(k,'').split('/')];o=[]
        for p in b:
            if p==k[2:].lower() or not p:continue
            a=[(kk,la,ww) for kk,la,ww in ku.get(p,[]) if nt(ww)!=nt(w)]
            if not a or any(nt(ww)==nt(w) for _,_,ww in ku.get(p,[])):continue
            m=re.search(r'\(([^)]*)\)',a[0][1].split(' / ')[0]);t=p+(' '+m.group(1).lower() if m and len(m.group(1))<25 else '')
            s=f'«{t}»: {a[0][2]}'
            if s not in o:o.append(s)
        return ('Untuk '+'; '.join(o[:3])+'.') if o else ''
    n=[0,0]
    f=f'{R}../docs/database/kosakata/{l}.json';T=json.load(open(f,encoding='utf8'));ubah=False
    for r in T['baris']:
        k,w=r[0],r[2]
        for q in((l,k+'='+nt(w)),(l,nt(w))):
            if q in H:pakai.add(q)
        if len(r)>6 and r[6].strip():continue
        c=H.get((l,k+'='+nt(w))) or H.get((l,nt(w)))
        if c:n[0]+=1
        else:
            c=auto(k,w)
            if c:n[1]+=1
        if c:
            while len(r)<7:r.append('')
            r[6]=c;ubah=True
    if tulis and ubah:
        J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
        open(f,'w',encoding='utf8').write('{"kolom":'+J(T['kolom'])+',"baris":[\n'+',\n'.join(map(J,T['baris']))+'\n]}\n')
    tot[l]=n
print('terisi [tangan, otomatis]:',tot)
sisa=[a+'|'+b for a,b in H if (a,b) not in pakai]
print('kata tidak ada di aplikasi (dilewati):',len(sisa),', '.join(sisa))
