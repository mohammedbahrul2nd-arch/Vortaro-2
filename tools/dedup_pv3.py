#!/usr/bin/env python3
"""Hapus duplikasi PHRASAL VERB Inggris gelombang 3 (v7.131.0): kosakata (D.C) vs kartu grammar hasil pecahan kartu kategori «Phrasal verb dengan X».

Daftar judul diambil dari blok BARU saja (bagian sesudah penanda «7.131.0» di tools/split_en/pv_B1.txt), bukan tabel lama.
Entri kosakata Inggris yang teksnya sama dengan verba sebuah blok dihapus; progresnya dipindah ke kartu grammar yang dipertahankan.
Verba bermakna banyak: kartu dipilih lewat kecocokan kata arti (id konsep «V:arti» / arti Indonesia entri) dengan label makna; bila tak ada yang cocok -> kartu makna pertama.
Keluaran: tools/data_src/data.js (entri dihapus; indeks entri jamak bergeser), docs/js/dedup-pv3.js (tabel + ddqMig; penanda S.o.dd7), tools/dedup_pv3_laporan.csv.
Sekali jalan: bila dedup-pv3.js sudah ada, berhenti. Pakai: python3 -I tools/dedup_pv3.py [--dry]"""
import json,re,sys,os,csv
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DRY='--dry' in sys.argv
JS=os.path.join(ROOT,'docs','js');OUT=os.path.join(JS,'dedup-pv3.js')
if os.path.exists(OUT) and not DRY: sys.exit('dedup-pv3.js sudah ada: migrasi sudah dibuat.')
dp=os.path.join(JS,'..','..','tools','data_src','data.js');s=open(dp,encoding='utf-8').read()
i0=s.find('"C":[')+4;C,i1=json.JSONDecoder().raw_decode(s,i0)
assert json.dumps(C,separators=(',',':'),ensure_ascii=False)==s[i0:i1],'serialisasi C tidak identik'
KM=json.load(open(os.path.join(ROOT,'tools','split_en','pv_keys.json'),encoding='utf8'))
# 1. daftar judul dari blok baru saja
spec=open(os.path.join(ROOT,'tools','split_en','pv_B1.txt'),encoding='utf8').read()
spec=spec[spec.index('7.131.0'):]
tg={};blk=None;first=True
for raw in spec.split('\n'):
    m=re.match(r'^# (.+?) \| (\S+)$',raw)
    if m: blk=m.group(1);lv=m.group(2);first=True;continue
    if raw.startswith('== ') and blk:
        t=raw[3:].split('|')[0].strip();v=re.sub(r'（.*$','',t).strip();lab=(re.search(r'（(.+)）',t) or [0,''])[1]
        key=KM['%s|%s'%(lv,blk)] if first else 'g|en|%s|%s'%(lv,t);first=False
        tg.setdefault(v.lower(),[]).append((lab,key))
tg={k:v for k,v in tg.items() if ' ' in k}   # kata tunggal (ask, dst.) tetap di kosakata
def pick(v,gloss):
    c=tg[v]
    if v=='up to' and 'sampai' in gloss.lower():
        for lab,key in c:
            if lab=='hingga': return key
    if len(c)==1: return c[0][1]
    gw={w for w in re.split(r'\W+',gloss.lower()) if len(w)>3}
    best=None;sc=0
    for lab,key in c:
        lw={w for w in re.split(r'\W+',lab.lower()) if len(w)>3};n=len(gw&lw)
        if n>sc: best=key;sc=n
    return best or c[0][1]
key=lambda n,l,j:C[n][0]+'@'+l+('~%d'%j if j>0 else '')
rm={};rep=[]
for n,c in enumerate(C):
    for j,e in enumerate(c[3].get('en',[])):
        w=re.sub(r'\s+',' ',e[0].strip().lower())
        if w=='get on' and 'naik' in C[n][0]: continue   # «get on» = naik (kendaraan) bukan «akur»: makna berbeda, tetap di kosakata
        if w in tg:
            k=pick(w,C[n][0].split(':',1)[-1]);rm[(n,'en',j)]=k;rep.append((w,C[n][0],e[3],k))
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
mv={key(*a):[t] for a,t in rm.items()}
rn={key(*a):key(a[0],a[1],k) for a,k in newidx.items() if k!=a[2]}
cm={C[n][0]:[] for n in gone}
print('judul blok baru:',len(tg),'| entri kosakata dihapus',len(rm),'| konsep dibuang',len(gone),'| kunci bergeser',len(rn))
for r in rep: print('  ',r)
print('verba blok baru TANPA entri kosakata:',sorted(set(tg)-{r[0] for r in rep}))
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
tpl=tpl.replace('DDL','DDR').replace('ddlMig','ddrMig').replace('o.dd4','o.dd7')
tpl=re.sub(r'^/\*.*?\*/','/* Vortaro 7.131.0 — duplikasi phrasal verb Inggris gelombang 3 (kosakata vs kartu grammar hasil pecahan preposisi B1 dan kategori B2) dihapus; kartu grammar dipertahankan (tools/dedup_pv3.py; jangan edit tabel manual).\n   Struktur & aturan migrasi sama dengan dedup-pv.js (mv/rn/cm); penanda S.o.dd7; harus dipanggil SESUDAH ddqMig. */',tpl,count=1,flags=re.S)
tab=json.dumps({'mv':mv,'rn':rn,'cm':cm,'gk':[]},ensure_ascii=False,separators=(',',':'))
open(OUT,'w',encoding='utf-8').write(tpl.replace('/*TABEL*/',tab))
with open(os.path.join(ROOT,'tools','dedup_pv3_laporan.csv'),'w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['phrasal_verb','id_konsep_dihapus','level_kosakata','kartu_grammar_dipertahankan'])
    for r in sorted(rep):w.writerow(r)
print('selesai')
