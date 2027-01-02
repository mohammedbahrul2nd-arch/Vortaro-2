#!/usr/bin/env python3
"""Memasang tools/urut_a1.txt ke kolom urut_saran. Kartu A1 bertukar tempat hanya di antara sesamanya; level lain tidak bergeser.
   Kartu A1 baru yang belum ditulis di urut_a1.txt menggagalkan pemasangan, supaya tidak ada yang tertinggal di ujung."""
import json,os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));LV={'A1','HSK 1','N5','TOPIK 1'};cek='--cek' in sys.argv;bad=0
U={x.split()[0]:x.split()[1:] for x in open(R+'/tools/urut_a1.txt',encoding='utf8') if x.strip() and x[0]!='#'}
dump=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
for l,u in U.items():
    p=f'{R}/docs/database/grammar/{l}.json';s=open(p,encoding='utf8').read();B=json.loads(s)['baris'];A={x[12].split('-')[-1]:x for x in B if x[1] in LV}
    k=set(A)-set(u);t=set(u)-set(A);g=[x for x in set(u) if u.count(x)>1]
    if k or t or g:print(l,'belum diurutkan:',sorted(k),'tidak dikenal:',sorted(t),'kembar:',g);bad=1;continue
    tempat=sorted(x[15] for x in A.values());ubah=0
    for kode,n in zip(u,tempat):
        x=A[kode]
        if x[15]==n:continue
        ubah+=1;a=dump(x)
        if s.count(a)!=1:print(l,kode,'baris tidak ditemukan persis');bad=1;break
        y=list(x);y[15]=n;s=s.replace(a,dump(y).replace('"'+kode+'"','"'+kode+'"'))
    print(l,len(u),'kartu,',ubah,'pindah')
    if ubah and cek:bad=1
    if not cek and not bad:open(p,'w',encoding='utf8').write(s)
sys.exit(bad)
