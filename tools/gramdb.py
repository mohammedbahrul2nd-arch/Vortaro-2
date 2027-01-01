"""Membaca dan menulis kartu grammar + kalimatnya di docs/database (dipakai gram_blok, gram_pecah, split_umum, gsb_build, cek_*).
Kolom kartu: id level bagian judul fungsi pola contoh catatan kasus_khusus bentuk judul_fungsi judul_catatan kode tag mirip urut_saran [sorot_contoh]"""
import os,re,sys,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DB=os.path.join(R,'docs','database')
sys.path.insert(0,os.path.join(R,'tools'))
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
def _muat(f):return json.load(open(f'{DB}/{f}.json',encoding='utf8'))
def _tema(f):
    """berkas bertema memuat beberapa tabel: 'game/<tabel>' di game/<tema>.json, 'pemula/<tabel>' di pemula.json, 'lencana/<tabel>' di lencana.json"""
    d,n=f.split('/')
    for b in(['game/'+x[:-5] for x in sorted(os.listdir(DB+'/game'))] if d=='game' else [d]):
        j=_muat(b)
        if n in j['tabel']:return b,j
    raise KeyError(f)
_bertema=lambda f:f.split('/')[0] in('game','pemula','lencana')
def _teks(t):return '{"kolom":'+J(t['kolom'])+',"baris":[\n'+',\n'.join(map(J,t['baris']))+'\n]}'
def baca(f):return _tema(f)[1]['tabel'][f.split('/')[1]] if _bertema(f) else _muat(f)
def tulis(f,t):
    if _bertema(f):
        b,j=_tema(f);j=dict(j['tabel'],**{f.split('/')[1]:t});f=b;x='{"tabel":{\n'+',\n'.join(J(n)+':'+_teks(v) for n,v in j.items())+'\n}}\n'
    else:x=_teks(t)+'\n'
    open(f'{DB}/{f}.json','w',encoding='utf8').write(x)
ID,LV,BAG,JUDUL,FUNGSI,POLA,CONTOH,CATATAN,KHUSUS,BENTUK,JF,JC,KODE,TAG,MIRIP,URUT,SOROT=range(17)
BAHASA=[r[0] for r in baca('bahasa')['baris']]
LAMA=('zh','ja','de','eo','nl','en')
def tag():return {r[0] for r in baca('tag_grammar')['baris']}
class Bhs:
    """Grammar satu bahasa. kal[id] = [[kalimat, baca, arti, kunci, sorot arti, sorot kalimat], …]"""
    def __init__(s,code):
        s.code=code;s.g=baca('grammar/'+code);s.k=baca('kalimat/'+code);s.G=s.g['baris'];s.kal={};s.asli={}  # asli: kalimat lama yang dipindah apa adanya (gram_pecah)
        for r in s.k['baris']:s.kal.setdefault(r[0],[]).append(r[2:])
        s.lv=next(r[4] for r in baca('bahasa')['baris'] if r[0]==code)
    def level(s,lv):return [r for r in s.G if r[LV]==lv]
    def cari(s,id_):return next((r for r in s.G if r[ID]==id_),None)
    def judul(s,lv,j):return next((r for r in s.level(lv) if r[JUDUL]==j),None)
    def tambah(s,lv,isi):
        """Kartu baru di AKHIR levelnya; kode, kartu mirip, dan urutan dihitung di sini. isi = kolom BAG..JC + tag + sorot_contoh|None"""
        assert lv in s.lv,lv
        K=s.level(lv);id_=f'g|{s.code}|{lv}|{isi[1]}';assert not s.cari(id_),('ID sudah ada',id_)
        pre=K[-1][KODE].rsplit('-',1)[0] if K else f"{s.code}-{lv.lower().replace(' ','')}"
        no=1+max([int(r[KODE].rsplit('-',1)[1]) for r in s.G if r[KODE].rsplit('-',1)[0]==pre] or [0])
        mirip=([r[KODE] for r in K if r[BAG] and r[BAG]==isi[0]] or [r[KODE] for r in K[:1]])[:4]
        rendah=[r for r in s.G if s.lv.index(r[LV])<=s.lv.index(lv)];at=(s.G.index(rendah[-1])+1) if rendah else 0
        u=(max(r[URUT] for r in rendah)+1) if rendah else 0
        for r in s.G:
            if r[URUT]>=u:r[URUT]+=1
        row=[id_,lv]+isi[:10]+['%s-%03d'%(pre,no),isi[10],mirip,u]+([isi[11]] if isi[11] else [])
        s.G.insert(at,row);return row
    def simpan(s):
        s.k['baris']=[[r[ID],i]+x for r in s.G for i,x in enumerate(s.kal.get(r[ID],[]))]
        tulis('grammar/'+s.code,s.g);tulis('kalimat/'+s.code,s.k)
# ---------- kalimat bertanda {terang} [gelap] <-> kolom
def olah(code,a):
    """[kalimat bertanda, arti bertanda(, IPA)] -> (kalimat, baca, arti, kunci, sorot arti, sorot kalimat)"""
    import gsb_tanda as T,baru_rom
    (f,mf),(g,mg)=T.urai(a[0]),T.urai(a[1]);assert any(k==2 for *_,k in mf),('tanpa terang',a)
    if code in T.FRES:return [f,'/%s/'%a[2].strip().strip('/') if code=='fr' else '',g,T.kunci_kata(f,mf),T.kolom(g,mg,'id1'),T.kolom(f,mf,'kata')]
    return [f,baru_rom.kalimat(code,f),g,' … '.join(T.label(f,x,y,False) for x,y,k in mf if k==2),T.kolom(g,mg,True),T.kolom(f,mf,False)]
def tandai(t,sorot,mode):
    """Kebalikan olah untuk satu teks: pasang lagi {…} dan […]. mode: False (kalimat asing), 'kata' (fr/es), True (arti)"""
    import gsb_tanda as T
    lo=t.replace('İ','i').lower();mk=[]
    for bag,(a,b) in zip(sorot.partition('//')[::2],('{}','[]')):
        for x in re.split(r'\s*…\s*',bag.strip()):
            if x in('','-'):continue
            m=re.match(r'^(.*?)(?:#(\d+))?$',x);r=T.pos(lo,m[1].replace('İ','i').lower(),mode,int(m[2] or 0))
            if not r:raise SystemExit('sorotan tidak ditemukan: %r di %r'%(x,t))
            mk.append((*r[0],a,b))
    for p,q,a,b in sorted(mk,reverse=True):t=t[:p]+a+t[p:q]+b+t[q:]
    return t
def bertanda(code,r):
    """baris kalimat database -> [kalimat bertanda, arti bertanda(, IPA)]"""
    return [tandai(r[0],r[5],'kata' if code in('fr','es') else False),tandai(r[2],r[4],True)]+([r[1].strip('/')] if code=='fr' else [])
def contoh(code,cs):
    """3 contoh bertanda -> (kolom contoh, sorot_contoh)"""
    import gram_baru,baru_rom
    besar=lambda s:s[:1].upper()+s[1:];C=[];S=[]
    for c in cs:
        f,ipa,g,_,ha,hf=olah(code,c)
        rom={'ko':baru_rom.rom_ko,'ru':baru_rom.rom_ru,'ar':gram_baru.latin}.get(code)
        C.append('\n'.join([f]+([ipa] if code=='fr' else [besar(rom(f))] if rom else [])+[g]));S.append([ha,hf])
    return C,S
def pasang(B,lv,b,id_=None):
    """Pasang satu blok {judul, kartu:'judul|tag|fungsi|pola|kasus khusus|kunci=nilai; …' atau None, bagian, c, k}.
    id_ = kartu lama yang diganti isinya (ID tetap); tanpa id_: kartu baru di akhir level."""
    import gram_baru as GB
    code=B.code;C,S=contoh(code,b['c']);K=[B.asli.get('|'.join(x)) or olah(code,x) for x in b['k']]
    if b['kartu']:
        t,fn,desc,pat,err,forms=b['kartu'].split('|');kv=[x.strip().split('=',1) for x in forms.split(';') if x.strip()]
        if code=='ar':desc,pat,err=map(GB.arah,(desc,pat,err))
    if id_:
        r=B.cari(id_);r[CONTOH]=C;del r[SOROT:];r.append(S)
        if b['kartu']:r[JUDUL],r[FUNGSI],r[POLA],r[KHUSUS],r[BENTUK],r[TAG]=t,desc,pat,[err],kv,fn+' pri.core'
    else:
        ruj=GB.RUJUK.get((code,lv)) or (GB.RUJUK[code] if code in GB.RUJUK and lv in('A1','TOPIK 1') else 'Level: %s. Penjelasan dan kalimat ditulis sendiri.'%lv)
        r=B.tambah(lv,[b['bagian'],t,desc,pat,C,[ruj.format(n=lv[-1])],[err],kv,'Penjelasan & Aturan','Keterangan',fn+' pri.core',S])
    B.kal[r[ID]]=K;return r
