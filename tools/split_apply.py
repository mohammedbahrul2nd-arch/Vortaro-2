#!/usr/bin/env python3
"""Pecah kartu grammar Inggris: satu kartu = satu hafalan.
Sumber: tools/split_en/en_<level>.txt (format di PROMPT_PECAH_KARTU_INGGRIS.md). Idempoten.
- Kartu lama: kunci/ID tetap, jadi item pertama (judul tampilan, penjelasan, pola, contoh, catatan diganti).
- Kartu baru: kunci g|en|<level>|<judul>, ditaruh di AKHIR daftar level (indeks lama tidak bergeser), bidang lain disalin; entri taksonomi (TX.G) disalin.
Pakai: python3 tools/split_apply.py [--dry]"""
import json,re,os,sys,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DRY='--dry' in sys.argv
ser=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
dp=os.path.join(ROOT,'tools','data_src','data.js');S=open(dp,encoding='utf8').read().split('\n')
l0=S[0];i0=l0.find('"G":[')+4;G,i1=json.JSONDecoder().raw_decode(l0,i0)
l6=S[6];j0=l6.find('"G":{')+4;TG,j1=json.JSONDecoder().raw_decode(l6,j0)
assert ser(G)==l0[i0:i1] and ser(TG)==l6[j0:j1],'serialisasi tidak identik'
def parse(f):
    blocks=[];cur=None;it=None
    for ln,raw in enumerate(open(f,encoding='utf8'),1):
        raw=raw.rstrip('\n')
        if not raw.strip() or raw.startswith('//'): continue
        m=re.match(r'^#(\d+)\s',raw)
        if m: cur={'i':int(m.group(1)),'items':[]};blocks.append(cur);continue
        if raw.startswith('== '):
            p=[x.strip() for x in raw[3:].split('|')]
            assert len(p)==3,'%s:%d judul | penjelasan | pola'%(f,ln)
            it={'t':p[0],'e':p[1],'p':p[2],'ex':[],'n':[]};cur['items'].append(it);continue
        if raw.startswith('catatan:'): it['n'].append(raw[8:].strip());continue
        p=[x.strip() for x in raw.split('|')]
        assert len(p)==2 and it is not None,'%s:%d contoh: Inggris | Indonesia'%(f,ln)
        it['ex'].append(p[0]+'\n'+p[1])
    return blocks
def lvidx(lv): return [n for n,g in enumerate(G) if g[1]=='en' and g[2]==lv]
rep=[];ntx=0
for f in sorted(glob.glob(os.path.join(ROOT,'tools','split_en','en_*.txt'))):
    lv=re.match(r'en_(.+)\.txt',os.path.basename(f)).group(1)
    for b in parse(f):
        pos=lvidx(lv)
        old=G[pos[b['i']]];okey=old[0]
        keep=[x for x in old[8] if x.startswith('Sumber:')]
        newkeys=[]
        for k,it in enumerate(b['items']):
            key=okey if k==0 else 'g|en|%s|%s'%(lv,it['t'])
            card=[key,'en',lv,old[3],it['t'],it['e'],it['p'],it['ex'],it['n']+keep,old[9],old[10],old[11],old[12]]
            assert len(card)==len(old),'panjang kartu'
            if k==0: G[pos[b['i']]]=card
            else:
                ex=[n for n,g in enumerate(G) if g[0]==key]
                if ex: G[ex[0]]=card
                else:
                    last=lvidx(lv)[-1];G.insert(last+1,card)
            newkeys.append(key)
            if k>0 and key not in TG:
                nums=[int(v[0].rsplit('-',1)[1]) for v in TG.values() if v[0].startswith('en-%s-'%lv.lower())]
                gid='en-%s-%03d'%(lv.lower(),max(nums)+1)
                TG[key]=[gid,TG[okey][1]];ntx+=1
        rep.append('%s #%d -> %d kartu'%(lv,b['i'],len(b['items'])))
print('\n'.join(rep),'| entri taksonomi baru:',ntx)
if not DRY:
    S[0]=l0[:i0]+ser(G)+l0[i1:];S[6]=l6[:j0]+ser(TG)+l6[j1:]
    open(dp,'w',encoding='utf8').write('\n'.join(S))
