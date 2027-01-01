#!/usr/bin/env python3
"""Pasang kartu grammar + kalimat dua warna SEKALIGUS dari satu berkas blok (sekali tulis, tanpa mengetik contoh dua kali).
  python3 tools/gram_blok.py <kode> "<LEVEL>" berkas.txt ...            -> periksa saja
  python3 tools/gram_blok.py <kode> "<LEVEL>" berkas.txt ... --pasang   -> tulis ke docs/database/{grammar,kalimat}/<kode>.json
Isi berkas:  @# 3. Judul bagian          =judul|fn.tag|fungsi|pola|kasus khusus|kunci=nilai; …   (kartu baru, ditambah di AKHIR level)
             #judul kartu yang sudah ada  *contoh kartu bertanda|arti bertanda (3)   lalu 15 baris kalimat bertanda|arti bertanda
fr: kolom ketiga = IPA. Romanisasi ko ru ar, kode kartu, dan kartu mirip dihitung otomatis. «#judul kartu lama» = ganti contoh dan kalimatnya; ID tetap."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'));import gsb_tanda as T,gram_baru as GB,gramdb as D
def urai(files):
    """-> [{judul,kartu|None,bagian,contoh[],kalimat[]}]"""
    o=[];bag='';E=[]
    for f in files:
        for no,l in enumerate(open(f,encoding='utf8'),1):
            l=l.rstrip('\n').strip()
            if not l:continue
            if l.startswith('@# '):bag=l[3:];continue
            if l[0] in'#=':
                k=l[1:].strip();o.append({'judul':k.split('|')[0],'kartu':k if l[0]=='=' else None,'bagian':bag,'c':[],'k':[],'f':f});continue
            a=l.lstrip('*').split('|');(o[-1]['c'] if l[0]=='*' else o[-1]['k']).append(a)
            if len(a)<2:E.append((f,no,l))
    return o,E
def periksa(o,E,code,lv):
    pakai={};ada=set()
    for b in o:
        x=b['judul']
        if x in ada:E.append((x,'kartu ganda'))
        ada.add(x)
        if len(b['c'])!=3 or len(b['k'])!=15:E.append((x,'contoh',len(b['c']),'kalimat',len(b['k'])))
        if b['kartu']:
            p=b['kartu'].split('|')
            if len(p)!=6:E.append((x,'kolom kartu',len(p)));continue
            if p[1] not in GB.FN:E.append((x,'tag tak ada',p[1]))
            if not all('=' in q and q.split('=',1)[1].strip() for q in p[5].split('; ')):E.append((x,'bentuk',p[5]))
        for i,a in enumerate(b['c']+b['k']):
            if code=='fr' and (len(a)!=3 or not re.fullmatch(r'[^/|]+',a[2])):E.append((x,'IPA',a[0]))
            try:
                (f,mf),(g,mg)=T.urai(a[0]),T.urai(a[1]);hf,hg=T.kolom(f,mf,'kata' if code in T.FRES else False),T.kolom(g,mg,'id1' if code in T.FRES else True)
            except (AssertionError,SystemExit) as e:E.append((x,'tanda',str(e)[:160]));continue
            if not any(k==2 for *_,k in mf):E.append((x,'tanpa terang',a[0]))
            if any(k==1 for *_,k in mg) and not any(k==1 for *_,k in mf):E.append((x,'gelap tak berpasangan',a[0]))
            if not re.search(r'[.!?؟…]$',f):E.append((x,'tanda baca',f))
            if not re.search(r'[.!?…]$',g):E.append((x,'tanda baca arti',g))
            if sum(k==2 for *_,k in mf)>3:E.append((x,'lebih dari 3 terang',f))
            if code in T.FRES and i>=3:
                for q in T.kunci_kata(f,mf).split(' … '):
                    if not T.utuh1(f,q):E.append((x,'jawaban rumpang tidak tunggal',repr(q),f))
            if i>=3:  # aturan soal rumpang yang sama dengan gsb_build.py (kunci <= separuh kalimat, tidak terlalu pendek)
                kk=T.kunci_kata(f,mf) if code in T.FRES else ' '.join(f[p:q] for p,q,k in mf if k==2)
                if code in T.FRES:n,bl,mn=len(re.findall(r'\w+',f)),len(re.findall(r'\w+',kk)),4
                else:
                    pj=lambda z:len(re.sub(r'[\s.?!,؟،\u064B-\u0652\u0670]+','',z));n,bl,mn=pj(f),pj(kk),5
                if n<mn or bl>n*.5:E.append((x,'kalimat terlalu pendek untuk soal rumpang (kunci %d dari %d)'%(bl,n),f))
            t=sum(q-p for p,q,k in mf if k==2)
            if i>=3 and t>len(f)*.62:E.append((x,'jawaban terlalu panjang',f))
            if i>=3:
                if f in pakai:E.append((x,'kalimat ganda dengan',pakai[f],f))
                pakai[f]=x
            if code=='ar' and re.search(r'[\u0621-\u0652\u0670][\[{]|[\]}][\u0621-\u0652\u0670]',a[0]):E.append((x,'tandai kata utuh',a[0]))
    return E
def bersih(s):return T.urai(s)[0]
def main():
    a=[x for x in sys.argv[1:] if x!='--pasang'];code,lv=a[:2];o,E=urai(a[2:]);E=periksa(o,E,code,lv)
    print(code,lv,len(o),'kartu,',sum(len(b['k']) for b in o),'kalimat,',len(E),'masalah')
    for e in E[:60]:print(' ',*e)
    if E or '--pasang' not in sys.argv:sys.exit(bool(E))
    B=D.Bhs(code);ada={b['judul']:B.judul(lv,b['judul']) for b in o}
    x=[b['judul'] for b in o if not ada[b['judul']] and not b['kartu']];assert not x,('bukan kartu lama dan bukan kartu baru:',x)
    semua={r[0]:id_ for id_,K in B.kal.items() for r in K};ganti={r[D.ID] for r in ada.values() if r}
    kembar=[(f,semua[f]) for b in o for c in b['k'] for f in [bersih(c[0])] if f in semua and semua[f] not in ganti]
    if kembar:print('kalimat sudah dipakai kartu lain:',*kembar[:10],sep='\n  ');sys.exit(1)
    for b in o:
        r=ada[b['judul']];D.pasang(B,lv,b,r and r[D.ID])
    B.simpan();print('✓ masuk database:',len(o),'kartu,',sum(not r for r in ada.values()),'di antaranya baru. Lanjut: node tools/db.js --cek')
if __name__=='__main__':main()
