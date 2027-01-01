#!/usr/bin/env python3
"""Pecah kartu grammar bermakna ganda: SATU KARTU = SATU MAKNA. Kartu lama tetap ada (progres aman), makna lain jadi kartu baru di akhir level.
  python3 tools/gram_pecah.py <kode> tools/pecah/<kode>.txt            -> periksa saja
  python3 tools/gram_pecah.py <kode> tools/pecah/<kode>.txt --pasang   -> tulis ke docs/database (sekali saja; berkas itu jadi arsip)
  python3 tools/gram_pecah.py <kode> --lihat "<LEVEL>" 3,8             -> tampilkan kartu + 15 kalimat bernomor sebelum memecah
Isi berkas:
  % LEVEL|nomor        kartu yang dipecah (nomor = urutan pada level, mulai 0)
  = judul|[fn.tag|]fungsi|pola|kasus khusus|kunci=nilai; …     blok PERTAMA = kartu lama yang dipersempit, sisanya kartu baru
  < 1,4,6;2            kalimat lama yang pindah ke sini ; contoh lama yang pindah ke sini
  *contoh|arti         contoh kartu tambahan sampai genap 3       kalimat|arti   kalimat tambahan sampai genap 15 (fr: kolom ketiga IPA)
ID kartu lama tidak berubah walau judulnya berubah."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'));import gsb_tanda as T,gram_blok as GBL,gramdb as D
rd=lambda p:open(p,encoding='utf8').read()
def sumber(B):
    """{level:[[kartu, bagian, [judul,tag,fungsi,pola,kasus khusus,bentuk]]]}"""
    b=lambda x:x.replace('\u2068','').replace('\u2069','')
    return {lv:[[r,r[D.BAG],[r[D.JUDUL],r[D.TAG].split(' ')[0],b(r[D.FUNGSI]),b(r[D.POLA]),b((r[D.KHUSUS] or [''])[0]),'; '.join('='.join(x) for x in r[D.BENTUK])]] for r in B.level(lv)] for lv in B.lv if B.level(lv)}
def kal(B,lv):
    """{nomor:[contoh bertanda, kalimat bertanda]}; kalimat lama yang tak dapat ditandai ulang persis dipindah apa adanya (B.asli)"""
    o={}
    for i,r in enumerate(B.level(lv)):
        c=[]
        for e,(ha,hf) in zip(r[D.CONTOH],r[D.SOROT] if len(r)>D.SOROT else []):
            x=e.split('\n');c.append('|'.join(D.bertanda(B.code,[x[0],x[1] if len(x)>2 else '',x[-1],'',ha,hf])))
        k=[]
        for x in B.kal.get(r[D.ID],[]):
            y='|'.join(D.bertanda(B.code,x)) if len(x)>5 else x[0]+'|'+x[2];k.append(y);B.asli[y]=x
        o[i]=[c,k]
    return o
def lihat(code,lv,ix):
    X=D.Bhs(code);G=sumber(X);B=kal(X,lv)
    for i in ix:
        print(f'#{i}','|'.join(G[lv][i][2]))
        for n,x in enumerate(B[i][0],1):print(f'  *{n}',x)
        for n,x in enumerate(B[i][1],1):print(f'   {n}',x)
def baca(f):
    o=[]
    for no,l in enumerate(open(f,encoding='utf8'),1):
        l=l.strip()
        if not l:continue
        if l.startswith('% '):lv,i=l[2:].split('|');o.append({'lv':lv,'i':int(i),'b':[]})
        elif l.startswith('= '):o[-1]['b'].append({'k':l[2:].split('|'),'n':[],'c':[],'ex':[],'kal':[]})
        elif l.startswith('< '):
            a=(l[2:]+';').split(';');b=o[-1]['b'][-1];b['n']=[int(x) for x in a[0].split(',') if x.strip()];b['c']=[int(x) for x in a[1].split(',') if x.strip()]
        elif l[0]=='*':o[-1]['b'][-1]['ex'].append(l[1:])
        else:o[-1]['b'][-1]['kal'].append(l)
    return o
def main():
    a=[x for x in sys.argv[1:] if x!='--pasang'];code=a[0]
    if a[1]=='--lihat':return lihat(code,a[2],[int(x) for x in a[3].split(',')])
    o=baca(a[1]);E=[];X=D.Bhs(code);G=sumber(X);KB={lv:kal(X,lv) for lv in G}
    semua={}
    for lv,B in KB.items():
        for i,(c,k) in B.items():
            for x in k:semua[T.urai(x.split('|')[0])[0]]=(lv,i)
    ganti={};sisip={};per={};baru=0
    for s in o:
        lv,i=s['lv'],s['i'];row,cat,kl=G[lv][i];B=KB[lv];pakai=[]
        for n,b in enumerate(s['b']):
            if not b['k'][1].startswith('fn.'):b['k'].insert(1,kl[1])
            t=b['k'][0]
            if t in per.setdefault(lv,{}) or t!=kl[0] and any(t==g[2][0] for g in G[lv]):E.append((t,'judul sudah ada'))
            pakai+=b['n'];C=([B[i][0][x-1] for x in b['c']]+b['ex'])[:3];K=[B[i][1][x-1] for x in b['n']];teks=lambda x:T.urai(x.split('|')[0])[0];cu={teks(x) for x in C}
            for x in b['kal']:                       # cadangan: yang kembar / terlalu pendek dilewati, sisanya dipakai sampai 15
                f=teks(x);e=[]
                if len(K)>=15:break
                if f in semua or f in cu:print('  - dilewati (sudah ada%s):'%(' di %s #%s'%semua[f] if f in semua else ' di contoh'),f);continue
                GBL.periksa([{'judul':t,'kartu':None,'c':[x.split('|')]*3,'k':[x.split('|')]}],e,code,lv)
                e=[z for z in e if 'terlalu' in str(z[1])]
                if e:print('  - dilewati (%s):'%e[0][1],f);continue
                K.append(x);semua[f]=(lv,t);baru+=1
            if len(K)!=15 or len(C)!=3:E.append((lv,i,t,'kalimat',len(K),'contoh',len(C)))
            per[lv][t]={'judul':t,'kartu':'|'.join(b['k']),'bagian':cat,'c':[x.split('|') for x in C],'k':[x.split('|') for x in K]}
            for x in b['n']:
                if teks(B[i][1][x-1]) in cu:E.append((t,'contoh = kalimat',teks(B[i][1][x-1])))
            if n==0:ganti[(lv,i)]=t
            else:sisip.setdefault(lv,[]).append(t)
        if len(pakai)!=len(set(pakai)):E.append((lv,i,'kalimat lama dipakai dua kali'))
        if set(range(1,16))-set(pakai):print('  ~',lv,i,kl[0],'-> kalimat lama yang dilepas:',sorted(set(range(1,16))-set(pakai)))
    for lv,p in per.items():GBL.periksa(list(p.values()),E,code,lv)
    nb=sum(len(p) for p in per.values());print(code,len(o),'kartu dipecah jadi',nb,';',baru,'kalimat baru;',len(E),'masalah')
    for e in E:print(' ',*e)
    if E or '--pasang' not in sys.argv:sys.exit(bool(E))
    for (lv,i),t in ganti.items():D.pasang(X,lv,per[lv][t],G[lv][i][0][D.ID])
    for lv,ts in sisip.items():
        for t in ts:D.pasang(X,lv,per[lv][t])
    X.simpan();print('✓ masuk database:',code,len(ganti),'kartu dipersempit,',sum(map(len,sisip.values())),'kartu baru. Lanjut: node tools/db.js --cek')
if __name__=='__main__':main()
