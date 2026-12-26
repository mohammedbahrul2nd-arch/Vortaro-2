#!/usr/bin/env python3
"""PECAH MAKNA PHRASAL VERB Inggris (7.129+): satu phrasal verb dengan beberapa makna -> satu kartu grammar per makna, tiap kartu 5 kalimat bawaan (GSB).
Idempoten; tidak mengganggu progres:
 - Kartu lama: KUNCI/ID TETAP, menjadi makna pertama di blok (judul tampilan «pola（label）»).
 - Kartu baru: kunci g|en|<level>|<judul>, ditaruh di AKHIR daftar level (indeks lama tidak bergeser); bidang lain disalin; entri taksonomi (TX.G) ditambah.
 - Duplikat kartu (DUP di bawah) dihapus dari data.js bersama taksonomi & sumber GSB; progresnya dipetakan oleh tools/dedup_pv.py.
 - Sumber GSB (tools/gsb_src/en_<level>.txt) ditulis ulang per blok; tools/split_en/pv_keys.json mencatat judul lama -> kunci lama.
Spesifikasi: tools/split_en/pv_B1.txt (format di kepala berkas).
Pakai: python3 -I tools/split_pv.py [--dry]   (lalu python3 tools/gsb_build.py en)"""
import json,re,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DRY='--dry' in sys.argv
ser=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
SPEC=os.path.join(ROOT,'tools','split_en','pv_B1.txt');KEYS=os.path.join(ROOT,'tools','split_en','pv_keys.json')
DUP={'g|en|B1|pick on':'g|en|A2|pick on'}   # kartu duplikat (level lebih tinggi) -> kartu yang dipertahankan (level terendah)
def parse():
    P=[];cur=None;it=None;errs=[]
    for ln,raw in enumerate(open(SPEC,encoding='utf8'),1):
        raw=raw.rstrip('\n')
        if not raw.strip() or raw.startswith('//'): continue
        m=re.match(r'^# (.+?) \| (\S+)$',raw)
        if m: cur={'t':m.group(1),'lv':m.group(2),'items':[]};P.append(cur);continue
        if raw.startswith('== '):
            p=[x.strip() for x in raw[3:].split('|')]
            if len(p)!=3: errs.append('%d: == judul | penjelasan | pola'%ln);continue
            it={'t':p[0],'e':p[1],'p':p[2],'n':[],'rows':[],'ln':ln};cur['items'].append(it);continue
        if raw.startswith('catatan:'): it['n'].append(raw[8:].strip());continue
        p=[x.strip() for x in raw.split('|')]
        if len(p)!=4: errs.append('%d: kalimat | arti | kunci | sorotan (4 kolom)'%ln);continue
        it['rows'].append(p)
    for b in P:
        for it in b['items']:
            if len(it['rows'])!=5: errs.append('%s / %s: %d kalimat (harus 5)'%(b['t'],it['t'],len(it['rows'])))
    return P,errs
P,errs=parse()
dp=os.path.join(ROOT,'tools','data_src','data.js');S=open(dp,encoding='utf8').read().split('\n')
l0=S[0];i0=l0.find('"G":[')+4;G,i1=json.JSONDecoder().raw_decode(l0,i0)
l6=S[6];j0=l6.find('"G":{')+4;TG,j1=json.JSONDecoder().raw_decode(l6,j0)
assert ser(G)==l0[i0:i1] and ser(TG)==l6[j0:j1],'serialisasi tidak identik'
KM=json.load(open(KEYS,encoding='utf8')) if os.path.exists(KEYS) else {}
lvidx=lambda lv:[n for n,g in enumerate(G) if g[1]=='en' and g[2]==lv]
rep=[];newsrc={};ntx=0
# 1. hapus kartu duplikat
for dk in DUP:
    ix=[n for n,g in enumerate(G) if g[0]==dk]
    if ix:
        lv=G[ix[0]][2];idx=lvidx(lv).index(ix[0]);G.pop(ix[0]);TG.pop(dk,None);rep.append('hapus kartu duplikat %s (indeks level %d)'%(dk,idx))
# 2. pecah
for b in P:
    k0='%s|%s'%(b['lv'],b['t'])
    okey=KM.get(k0)
    if okey is None:
        c=[g for g in G if g[1]=='en' and g[2]==b['lv'] and g[4]==b['t']]
        if len(c)!=1: errs.append('kartu lama %r (%s): %d cocok'%(b['t'],b['lv'],len(c)));continue
        okey=c[0][0];KM[k0]=okey
    pos=lvidx(b['lv']);ix=[n for n in pos if G[n][0]==okey]
    if not ix: errs.append('kunci lama tidak ada: '+okey);continue
    old=G[ix[0]];first=True
    for k,it in enumerate(b['items']):
        key=okey if k==0 else 'g|en|%s|%s'%(b['lv'],it['t'])
        rows=sorted([r[:4] for r in it['rows']],key=lambda r:len(r[0]))
        title=old[4] if it['t']=='=' else it['t']
        e=old[5] if it['e']=='=' else it['e'];p=old[6] if it['p']=='=' else it['p']
        keep=[x for x in old[8] if str(x).startswith('Sumber:')]
        notes=(it['n'] if it['n'] else [x for x in old[8] if not str(x).startswith('Sumber:')])+keep
        ex=[r[0]+'\n'+r[1] for r in rows[:3]]
        card=[key,'en',b['lv'],old[3],title,e,p,ex,notes,old[9],old[10],old[11],old[12]]
        assert len(card)==len(old)
        if k==0: G[ix[0]]=card
        else:
            ex_=[n for n,g in enumerate(G) if g[0]==key]
            if ex_: G[ex_[0]]=card
            else: G.insert(lvidx(b['lv'])[-1]+1,card)
            if key not in TG:
                nums=[int(v[0].rsplit('-',1)[1]) for v in TG.values() if v[0].startswith('en-%s-'%b['lv'].lower())]
                TG[key]=['en-%s-%03d'%(b['lv'].lower(),max(nums)+1),TG[okey][1]];ntx+=1
        newsrc[key]=(title,rows);rep.append('%s: %s'%(b['lv'],title))
print('\n'.join(rep),'\nentri taksonomi baru:',ntx)
if errs: print('GALAT:\n'+'\n'.join(errs));sys.exit(1)
if DRY: sys.exit(0)
S[0]=l0[:i0]+ser(G)+l0[i1:];S[6]=l6[:j0]+ser(TG)+l6[j1:]
open(dp,'w',encoding='utf8').write('\n'.join(S))
json.dump(KM,open(KEYS,'w',encoding='utf8'),ensure_ascii=False,indent=0)
# 3. sumber GSB: ganti/sisipkan blok per indeks (blok lain dibiarkan utuh)
for lv in sorted({b['lv'] for b in P}):
    f=os.path.join(ROOT,'tools','gsb_src','en_%s.txt'%lv);blocks={};order=[];cur=None
    for raw in open(f,encoding='utf8').read().split('\n'):
        m=re.match(r'^#(\d+)\b(.*)',raw)
        if m: cur=int(m.group(1));blocks[cur]=[raw];continue
        if cur is not None and raw.strip(): blocks[cur].append(raw)
    pos=lvidx(lv);idx={G[p][0]:n for n,p in enumerate(pos)}
    for key,(t,rows) in newsrc.items():
        if key not in idx: continue
        blocks[idx[key]]=['#%d %s'%(idx[key],t)]+[' | '.join(r) for r in rows]
    # blok milik kartu yang sudah dihapus: indeks > kartu terakhir tidak ada; kartu duplikat B1 tidak punya blok
    with open(f,'w',encoding='utf8') as fo:
        for n in sorted(blocks): fo.write('\n'.join(blocks[n])+'\n')
print('OK: data.js, pv_keys.json, gsb_src ditulis')
