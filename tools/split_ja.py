#!/usr/bin/env python3
"""PECAH MAKNA kartu grammar Jepang (7.128+): satu pola dengan beberapa makna/konteks/arti harfiah -> satu kartu per makna,
masing-masing dengan 15 kalimat bawaan (GSB). Idempoten; tidak mengganggu progres:
 - Kartu lama: KUNCI/ID TETAP (jadwal SRS, status, rotasi kalimat tak berubah); ia menjadi makna pertama di blok. Judul tampilan diberi label «（…）».
 - Kartu baru: kunci g|ja|<level>|<judul>, ditaruh di AKHIR daftar level (indeks kartu lama tidak bergeser); bidang lain disalin; entri taksonomi (TX.G) ditambah.
 - Kalimat bawaan: dibangun ulang dari tools/split_ja/orig_ja_<level>.txt (salinan sumber sebelum dipecah, dibuat otomatis) + kalimat baru di berkas spesifikasi.
Spesifikasi: tools/split_ja/ja_<level>.txt
  #<indeks kartu lama> judul lama (komentar)        <- awal blok
  == judul（label） | arti Indonesia singkat | pola [| tag taksonomi opsional]   <- satu makna; makna PERTAMA = kartu lama
  catatan: satu baris catatan (maks 3)
  @ 3 7 11                                           <- nomor kalimat LAMA (urutan di sumber asli, mulai 1) yang dipindahkan/dipertahankan di makna ini
  kalimat | arti Indonesia | kunci | sorotan Indonesia   <- kalimat baru (romaji otomatis via cutlet); total per makna maks 15
Pakai: python3 -I tools/split_ja.py [N3] [--dry]   (lalu python3 tools/gsb_build.py)"""
import json,re,os,sys,shutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DRY='--dry' in sys.argv
args=[a for a in sys.argv[1:] if not a.startswith('--')];LV=args[0] if args else 'N3'
ser=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
SPEC=os.path.join(ROOT,'tools','split_ja','ja_%s.txt'%LV);ORIG=os.path.join(ROOT,'tools','split_ja','orig_ja_%s.txt'%LV)
SRC=os.path.join(ROOT,'tools','gsb_src','ja_%s.txt'%LV)
if not os.path.exists(ORIG): shutil.copy(SRC,ORIG)
def blocks(f):
    out={};cur=None
    for raw in open(f,encoding='utf8'):
        raw=raw.rstrip('\n')
        m=re.match(r'^#(\d+)\b(.*)',raw)
        if m: cur=int(m.group(1));out[cur]={'h':raw,'rows':[]};continue
        if cur is not None and raw.strip() and not raw.startswith('//'): out[cur]['rows'].append([x.strip() for x in raw.split('|')])
    return out
ORI=blocks(ORIG)
try:
    import cutlet
    _k=cutlet.Cutlet();_k.use_foreign_spelling=False
except Exception: _k=None
def rom(s):
    if _k is None: sys.exit('pip install --break-system-packages cutlet unidic-lite')
    r=_k.romaji(s).strip();r=re.sub(r'\bwo\b','o',r)
    for a,b in (('ou','ō'),('oo','ō'),('uu','ū'),('ee','ē'),('aa','ā')): r=r.replace(a,b)
    r=r.replace('aruiha','aruiwa')
    r=re.sub(r'\b(\w*?(?:masu|mashita|masen|desu|deshita|iru|aru|ita))(ga|kara|node)\b',r'\1 \2',r);r=r.replace('ichi do','ichido').replace('ni ichido','ni ichido')
    for a,b in (('watakushi','watashi'),('Watakushi','Watashi'),('Nippon go','nihongo'),('nippon go','nihongo'),('Nippon','Nihon'),('nippon','Nihon'),('sukoshi zutsu','sukoshizutsu')): r=r.replace(a,b)
    r=re.sub(r'\b([A-Za-z]+?)(san)\b',lambda m:m.group(1).capitalize()+'-san' if m.group(1).lower() in ('yamada','tanaka') else m.group(0),r)
    r=re.sub(r'(\w)(nara|to|ba)(,|\.|$)',lambda m:m.group(0),r)
    return r[0].lower()+r[1:] if r else r
def parse():
    P=[];cur=None;it=None;errs=[]
    for ln,raw in enumerate(open(SPEC,encoding='utf8'),1):
        raw=raw.rstrip('\n')
        if not raw.strip() or raw.startswith('//'): continue
        m=re.match(r'^#(\d+)\b',raw)
        if m: cur={'i':int(m.group(1)),'items':[]};P.append(cur);continue
        if raw.startswith('== '):
            p=[x.strip() for x in raw[3:].split('|')]
            if len(p)<3: errs.append('%d: == judul | arti | pola'%ln);continue
            it={'t':p[0],'e':p[1],'p':p[2],'tag':p[3] if len(p)>3 else '','n':[],'old':[],'new':[],'ln':ln};cur['items'].append(it);continue
        if raw.startswith('catatan:'): it['n'].append(raw[8:].strip());continue
        if raw.startswith('@'): it['old']+= [int(x) for x in raw[1:].split()];continue
        p=[x.strip() for x in raw.split('|')]
        if len(p) not in (4,5,6): errs.append('%d: kalimat | arti | kunci | sorotan [| romaji] (4-5 kolom)'%ln);continue
        if len(p)==4: p.append('')
        it['new'].append(p+[ln])
    return P,errs
P,errs=parse()
dp=os.path.join(ROOT,'tools','data_src','data.js');S=open(dp,encoding='utf8').read().split('\n')
l0=S[0];i0=l0.find('"G":[')+4;G,i1=json.JSONDecoder().raw_decode(l0,i0)
l6=S[6];j0=l6.find('"G":{')+4;TG,j1=json.JSONDecoder().raw_decode(l6,j0)
t0=l6.find('"T":{')+4;TT,t1=json.JSONDecoder().raw_decode(l6,t0)
assert ser(G)==l0[i0:i1] and ser(TG)==l6[j0:j1],'serialisasi tidak identik'
lvidx=lambda:[n for n,g in enumerate(G) if g[1]=='ja' and g[2]==LV]
N0=int(open(os.path.join(ROOT,'tools','split_ja','N0_%s.txt'%LV)).read()) if os.path.exists(os.path.join(ROOT,'tools','split_ja','N0_%s.txt'%LV)) else None
if N0 is None:
    N0=len(lvidx());open(os.path.join(ROOT,'tools','split_ja','N0_%s.txt'%LV),'w').write(str(N0))
rep=[];newsrc={};used=set();ntx=0
for b in P:
    if b['i']>=N0: errs.append('indeks #%d >= %d kartu asli'%(b['i'],N0));continue
    if b['i'] in used: errs.append('blok #%d ganda'%b['i']);continue
    used.add(b['i']);pos=lvidx();old=G[pos[b['i']]];okey=old[0]
    orows=ORI.get(b['i'],{'rows':[]})['rows']
    keep=[x for x in old[8] if str(x).startswith('Sumber:')]
    claimed=[]
    for k,it in enumerate(b['items']):
        key=okey if k==0 else 'g|ja|%s|%s'%(LV,it['t'])
        rows=[]
        for n in it['old']:
            if n<1 or n>len(orows): errs.append('#%d: nomor kalimat lama %d tidak ada (1..%d)'%(b['i'],n,len(orows)));continue
            if n in claimed: errs.append('#%d: kalimat lama %d dipakai dua kali'%(b['i'],n))
            claimed.append(n);rows.append(orows[n-1][:4]+[orows[n-1][4] if len(orows[n-1])>4 else ''])
        for r in it['new']: rows.append([r[0],r[1],r[2],r[3],r[4] or rom(r[0])])
        if len(rows)>15: errs.append('#%d %s: %d kalimat (>15)'%(b['i'],it['t'],len(rows)))
        rows.sort(key=lambda r:len(r[0]))
        for r in rows:
            if r[2] not in r[0] or r[0].count(r[2])!=1: pass  # diperiksa gsb_build.py
        if len(rows)>=12: ex=[rows[2][0],rows[7][0],rows[11][0]]
        else: ex=[r[0] for r in rows[:3]]
        card=[key,'ja',LV,old[3],it['t'],it['e'],it['p'],ex,it['n']+keep,old[9],old[10],old[11],old[12]]
        assert len(card)==len(old),'panjang kartu'
        if k==0: G[pos[b['i']]]=card
        else:
            ex_=[n for n,g in enumerate(G) if g[0]==key]
            if ex_: G[ex_[0]]=card
            else: G.insert(lvidx()[-1]+1,card)
        tags=it['tag'] or TG[okey][1]
        for t in tags.split():
            if t not in TT: errs.append('tag taksonomi tidak dikenal: '+t)
        if k>0:
            if key not in TG:
                nums=[int(v[0].rsplit('-',1)[1]) for v in TG.values() if v[0].startswith('ja-%s-'%LV.lower())]
                TG[key]=['ja-%s-%03d'%(LV.lower(),max(nums)+1),tags];ntx+=1
            else: TG[key][1]=tags
        elif it['tag']: TG[key][1]=tags
        newsrc[key]=(it['t'],rows)
        rep.append('#%d %s: %d kalimat (%d lama + %d baru)'%(b['i'],it['t'],len(rows),len(it['old']),len(it['new'])))
    lost=[n for n in range(1,len(orows)+1) if n not in claimed]
    if lost: rep.append('   ! #%d kalimat lama tak terpakai: %s'%(b['i'],lost))
print('\n'.join(rep),'| entri taksonomi baru:',ntx)
if errs: print('GALAT:\n'+'\n'.join(errs));sys.exit(1)
if DRY: sys.exit(0)
S[0]=l0[:i0]+ser(G)+l0[i1:];S[6]=l6[:j0]+ser(TG)+l6[j1:]
open(dp,'w',encoding='utf8').write('\n'.join(S))
# tulis ulang sumber GSB: blok asli + blok hasil pecahan (indeks = posisi kartu pada daftar level setelah penyisipan)
pos=lvidx();idx={G[p][0]:n for n,p in enumerate(pos)};OUT=dict(ORI)
for key,(t,rows) in newsrc.items():
    n=idx[key];OUT[n]={'h':'#%d %s'%(n,t),'rows':rows}
# baris yang masih di kartu yang sama dipertahankan utuh dari sumber sekarang (hasil audit: kunci, arti, romaji, sorotan)
CUR={(i_,r[0]):r for i_,b_ in blocks(SRC).items() for r in b_['rows']}
with open(SRC,'w',encoding='utf8') as f:
    for n in sorted(OUT):
        f.write(OUT[n]['h'] if n in [idx[k] for k in newsrc] else OUT[n]['h'])
        f.write('\n')
        for r in OUT[n]['rows']: f.write(' | '.join(CUR.get((n,r[0]),r)[:6])+'\n')
print('OK: data.js dan',os.path.basename(SRC),'ditulis')
