#!/usr/bin/env python3
"""Hapus duplikasi kosakata ANTAR LEVEL di semua bahasa (v7.125.0).

Duplikat = entri dalam bahasa yang sama dengan kolom kosakata asing (e[0]) sama (NFKC, spasi dirapikan; zh/ja tanpa spasi sama sekali)
di level berbeda. Entri di level TERENDAH dipertahankan; semua entri di level lebih tinggi dihapus.
Duplikat di level yang sama tidak disentuh. Konsep (baris Indonesia) hanya dibuang bila sudah tak punya entri di bahasa mana pun.

Keluaran:
  tools/data_src/data.js        entri duplikat dihapus; indeks entri jamak bergeser
  docs/js/gsk-ja-N3.js   kunci kalimat bawaan ikut dipetakan
  docs/js/dedup-lv.js    tabel pemetaan kunci kartu LAMA -> BARU + fungsi migrasi progres pengguna (ddlMig)
  tools/dedup_lv_laporan.csv  daftar entri yang dihapus beserta entri yang dipertahankan
Sekali jalan: bila docs/js/dedup-lv.js sudah ada, skrip berhenti. Pakai: python3 -I tools/dedup_lv.py [--dry]"""
import json,re,sys,os,unicodedata,collections,csv
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRY='--dry' in sys.argv
JS=os.path.join(ROOT,'docs','js')
OUT=os.path.join(JS,'dedup-lv.js')
if os.path.exists(OUT) and not DRY: sys.exit('dedup-lv.js sudah ada: migrasi sudah pernah dibuat (hapus manual hanya bila ingin mengulang dari data lama).')
ORD={'zh':['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6','HSK 7-9'],'ja':['N5','N4','N3','N2','N1'],
     'de':['A1','A2','B1','B2','C1','C2'],'nl':['A1','A2','B1','B2','C1','C2'],'en':['A1','A2','B1','B2','C1','C2'],'eo':['A1','A2','B1','B2','C1','C2']}
dp=os.path.join(JS,'..','..','tools','data_src','data.js');s=open(dp,encoding='utf-8').read()
i0=s.find('"C":[')+4;C,i1=json.JSONDecoder().raw_decode(s,i0)
def nz(l,t):
    t=unicodedata.normalize('NFKC',t).strip()
    return re.sub(r'\s+','',t) if l in('zh','ja') else re.sub(r'\s+',' ',t)
key=lambda n,l,j:C[n][0]+'@'+l+('~%d'%j if j>0 else '')
grp=collections.defaultdict(list)   # (lang, teks) -> [(n,j,level)]
for n,c in enumerate(C):
    for l,es in c[3].items():
        assert l in ORD,l
        for j,e in enumerate(es):
            assert e[3] in ORD[l],(l,e[3])
            grp[(l,nz(l,e[0]))].append((n,j,e[3]))
rm={}      # (n,l,j) entri dihapus -> [(n,l,j) tujuan]
rep=[]
for (l,w),L in grp.items():
    lv=sorted({x[2] for x in L},key=ORD[l].index)
    if len(lv)<2: continue
    tg=[(n,l,j) for n,j,v in L if v==lv[0]]
    for n,j,v in L:
        if v!=lv[0]:
            rm[(n,l,j)]=tg
            rep.append((l,w,v,C[n][0],C[n][3][l][j][1],lv[0],';'.join(C[t[0]][0] for t in tg)))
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
mv={key(*a):[key(t[0],t[1],newidx[t]) for t in v] for a,v in rm.items()}
rn={key(*a):key(a[0],a[1],k) for a,k in newidx.items() if k!=a[2]}
cm={C[n][0]:sorted({C[t[0]][0] for a in rm if a[0]==n for t in rm[a]}) for n in gone}
# --- kata Tebak Gender (games.js ggAll: hanya entri PERTAMA konsep kata benda) yang akan hilang karena entri pertamanya dihapus,
#     padahal entri yang dipertahankan bukan entri pertama -> kuncinya dicatat (DDL.gk) agar ggAll tetap memuatnya
GGRE={'de':re.compile(r'^((?:der|die|das)(?:/(?:der|die|das))*)(\s+)(.+)$',re.I),'nl':re.compile(r'^((?:de|het)(?:/(?:de|het))*)(\s+)(.+)$',re.I)}
def gwords(CC,skip):
    o={}
    for n,c in enumerate(CC):
        if c[1]!='N': continue
        for l,rx in GGRE.items():
            es=[(j,e) for j,e in enumerate(c[3].get(l,[])) if (n,l,j) not in skip]
            if es:
                m=rx.match(es[0][1][0].strip())
                if m and '/' not in m.group(1): o.setdefault((l,m.group(1).lower(),m.group(3)),(n,l,es[0][0]))
    return o
gold=gwords(C,set());gnew=gwords(C,set(rm))
gk=[]
for w,(n,l,j) in sorted(gold.items()):
    if w in gnew: continue
    sv=[(m,ll,jj) for m,c in enumerate(C) if m not in gone for jj,e in enumerate(c[3].get(l,[])) for ll in [l] if (m,ll,jj) not in rm and (lambda mm:mm and mm.group(1).lower()==w[1] and mm.group(3)==w[2])(GGRE[l].match(e[0].strip()))]
    assert sv,('kata hilang tanpa pengganti',w)
    m,ll,jj=sv[0];gk.append(key(m,ll,newidx[(m,ll,jj)]))
print('kata Tebak Gender dijaga (gk):',gk)
# --- tulis data.js
D=[]
for n,c in enumerate(C):
    if n in gone: continue
    for l in list(c[3]):
        keep=[e for j,e in enumerate(c[3][l]) if (n,l,j) not in rm]
        if keep: c[3][l]=keep
        else: del c[3][l]
    D.append(c)
print('entri dihapus',len(rm),'| konsep dibuang',len(gone),'| kunci dipetakan',len(mv),'| kunci bergeser',len(rn),'| target ganda',sum(len(v)>1 for v in mv.values()))
print('per bahasa:',dict(collections.Counter(a[1] for a in rm)))
print('entri per bahasa/level sesudah:',{l:dict(collections.Counter(e[3] for c in D for e in c[3].get(l,[]))) for l in ORD})
# --- GSK
gp=os.path.join(JS,'gsk-ja-N3.js');g=open(gp,encoding='utf-8').read()
body=g[g.index('Object.assign(GSK,')+len('Object.assign(GSK,'):g.rindex('});')+1]
GSK=json.loads(body)
new={};moved=0
for k,v in GSK.items():
    if k in mv: continue
    nk=rn.get(k,k)
    assert nk not in new,('tabrakan GSK',k,nk)
    new[nk]=list(v)
for k,v in GSK.items():
    if k not in mv: continue
    for t in mv[k]:
        a=new.setdefault(t,[]);moved+=1
        for x in v:
            if x not in a: a.append(x)
print('GSK: kunci',len(GSK),'->',len(new),'| kalimat',sum(map(len,GSK.values())),'->',sum(map(len,new.values())),'| dipindah:',moved,'kunci')
# --- semua kunci tujuan harus ada di data baru
ids={c[0]:c for c in D}
def exists(k):
    cid,_,rest=k.partition('@');l,_,j=rest.partition('~');j=int(j) if j else 0
    return cid in ids and j<len(ids[cid][3].get(l,[]))
bad=[k for k in list(new)+[t for v in mv.values() for t in v]+list(rn.values()) if not exists(k)]
assert not bad,bad[:5]
if DRY: sys.exit(0)
seg=json.dumps(D,separators=(',',':'),ensure_ascii=False)
open(dp,'w',encoding='utf-8').write(s[:i0]+seg+s[i1:])
hd=g[:g.index('Object.assign(GSK,')]
open(gp,'w',encoding='utf-8').write(hd+'Object.assign(GSK,{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in new.items())+'\n});\n')
tpl=open(os.path.join(ROOT,'tools','dedup_lv_tpl.js'),encoding='utf-8').read()
tab=json.dumps({'mv':mv,'rn':rn,'cm':cm,'gk':gk},ensure_ascii=False,separators=(',',':'))
open(OUT,'w',encoding='utf-8').write(tpl.replace('/*TABEL*/',tab))
with open(os.path.join(ROOT,'tools','dedup_lv_laporan.csv'),'w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['bahasa','kosakata','level_dihapus','id_kartu_dihapus','bacaan_dihapus','level_dipertahankan','id_kartu_dipertahankan'])
    for r in sorted(rep):w.writerow(r)
print('selesai')
