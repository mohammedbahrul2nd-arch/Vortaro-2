#!/usr/bin/env python3
"""Hapus duplikasi PHRASAL VERB Inggris antara KOSAKATA dan kartu GRAMMAR (v7.129.0).

Duplikat = entri kosakata Inggris (D.C) yang teksnya sama dengan sebuah phrasal verb yang kini punya kartu grammar per makna
(daftar judul di tools/split_en/pv_B1.txt + 'rely on'). Kartu grammar dipertahankan (isinya lebih lengkap: makna dipecah, 5 kalimat);
entri kosakata dihapus. Konsep (baris Indonesia) hanya dibuang bila tak punya entri bahasa apa pun lagi.
Kartu grammar duplikat B1 «pick on» (sudah ada di A2) ikut dipetakan ke kartu A2 (kartunya sudah dihapus oleh tools/split_pv.py).
Keluaran: tools/data_src/data.js (entri dihapus; indeks entri jamak bergeser), docs/js/dedup-pv.js (tabel + ddpMig: progres pengguna dimigrasi SEKALI, penanda S.o.dd5),
tools/dedup_pv_laporan.csv. Sekali jalan: bila dedup-pv.js sudah ada, berhenti. Pakai: python3 -I tools/dedup_pv.py [--dry]"""
import json,re,sys,os,collections,csv
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DRY='--dry' in sys.argv
JS=os.path.join(ROOT,'docs','js');OUT=os.path.join(JS,'dedup-pv.js')
if os.path.exists(OUT) and not DRY: sys.exit('dedup-pv.js sudah ada: migrasi sudah dibuat.')
dp=os.path.join(JS,'..','..','tools','data_src','data.js');s=open(dp,encoding='utf-8').read()
i0=s.find('"C":[')+4;C,i1=json.JSONDecoder().raw_decode(s,i0)
assert json.dumps(C,separators=(',',':'),ensure_ascii=False)==s[i0:i1],'serialisasi C tidak identik'
l0=s.split('\n')[0];g0=l0.find('"G":[')+4;G,_=json.JSONDecoder().raw_decode(l0,g0)
KM=json.load(open(os.path.join(ROOT,'tools','split_en','pv_keys.json'),encoding='utf8'))
tg={}   # teks phrasal verb -> kunci kartu grammar yang dipertahankan
for k0,okey in KM.items():
    lv,t=k0.split('|',1);tg[t.lower()]=okey
g=[x for x in G if x[1]=='en' and x[4]=='rely on']
if g: tg['rely on']=g[0][0]
key=lambda n,l,j:C[n][0]+'@'+l+('~%d'%j if j>0 else '')
rm={};rep=[]
for n,c in enumerate(C):
    for j,e in enumerate(c[3].get('en',[])):
        w=re.sub(r'\s+',' ',e[0].strip().lower())
        if w in tg: rm[(n,'en',j)]=tg[w];rep.append((w,C[n][0],e[3],tg[w]))
newidx={};gone=set()
for n,c in enumerate(C):
    left=0
    for l,es in c[3].items():
        k=0
        for j,e in enumerate(es):
            if (n,l,j) in rm: continue
            newidx[(n,l,j)]=k;k+=1
        left+=k
    if left==0: gone.add(n)
mv={key(*a):[t] for a,t in rm.items()};mv['g|en|B1|pick on']=['g|en|A2|pick on']
rn={key(*a):key(a[0],a[1],k) for a,k in newidx.items() if k!=a[2]}
cm={C[n][0]:[] for n in gone}
print('entri kosakata dihapus',len(rm),'| konsep dibuang',len(gone),'| kunci bergeser',len(rn))
for r in rep: print('  ',r)
if DRY: sys.exit(0)
D=[]
for n,c in enumerate(C):
    if n in gone: continue
    for l in list(c[3]):
        keep=[e for j,e in enumerate(c[3][l]) if (n,l,j) not in rm]
        if keep: c[3][l]=keep
        else: del c[3][l]
    D.append(c)
open(dp,'w',encoding='utf-8').write(s[:i0]+json.dumps(D,separators=(',',':'),ensure_ascii=False)+s[i1:])
tpl=open(os.path.join(ROOT,'tools','dedup_lv_tpl.js'),encoding='utf-8').read()
tpl=tpl.replace('DDL','DDP').replace('ddlMig','ddpMig').replace('o.dd4','o.dd5')
tpl=re.sub(r'^/\*.*?\*/','/* Vortaro 7.129.0 — duplikasi phrasal verb Inggris (kosakata vs kartu grammar per makna) dihapus; kartu grammar dipertahankan (tools/dedup_pv.py; jangan edit tabel manual).\n   Struktur & aturan migrasi sama dengan dedup-lv.js (mv/rn/cm); penanda S.o.dd5; harus dipanggil SESUDAH ddlMig. */',tpl,count=1,flags=re.S)
tab=json.dumps({'mv':mv,'rn':rn,'cm':cm,'gk':[]},ensure_ascii=False,separators=(',',':'))
open(OUT,'w',encoding='utf-8').write(tpl.replace('/*TABEL*/',tab))
with open(os.path.join(ROOT,'tools','dedup_pv_laporan.csv'),'w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['phrasal_verb','id_konsep_dihapus','level_kosakata','kartu_grammar_dipertahankan'])
    for r in sorted(rep):w.writerow(r)
print('selesai')
