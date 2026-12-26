#!/usr/bin/env python3
"""Bangun docs/js/data-ko.js & data-ru.js dari tools/{ko,ru}_src (kosakata, bentuk kata, dan kartu grammar).
Romanisasi dibuat otomatis: Korea = Revised Romanization dengan perubahan bunyi umum; Rusia = transliterasi Latin."""
import sys,os,json,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,'tools'));import level_baru,konsep_baru
from baru_rom import rom_ko,rom_ru
def build(code,nama,warna,level,src):
    rows=[];mentah=[]
    # kosakata awal + kosakata tambahan (A1_tambahan.txt) + level kedua (A2_kosakata.txt / TOPIK2_kosakata.txt)
    baris=[l for f in (src,f'tools/{code}_src/A1_tambahan.txt',f'tools/{code}_src/'+('TOPIK2' if code=='ko' else 'A2')+'_kosakata.txt') if os.path.exists(os.path.join(R,f)) for l in open(os.path.join(R,f),encoding='utf8')]
    for l in baris:
        l=l.rstrip('\n')
        if not l or l.startswith('#'): continue
        k,w,ex,arti,clue,*lat=l.split('|')
        if code=='ru':
            plain=w.replace('\u0301','');rd=(w+' · ' if plain!=w else '')+rom_ru(w);w=plain
        elif code=='ko': rd=rom_ko(w)
        elif code=='ar': rd=lat[0]
        else: rd=''
        ro=lat[1] if code=='ar' else rom_ru(ex) if code=='ru' else rom_ko(ex) if code=='ko' else ''
        rows.append([k,[w,rd,f'{ex} ({arti})',level_baru.level(code,k),clue,ro[:1].upper()+ro[1:]]])
    level_baru.periksa(code,[(k,r[0]) for k,r in rows])
    bentuk=''
    if code=='ru':
        X=ru_bentuk();out={'n':{},'v':{},'a':{}}
        pos={k:k[0] for k,_ in rows}
        for k,r in rows:
            p={'N':'n','V':'v','A':'a'}.get(pos[k]);w=r[0]
            if not p:continue
            if w in X[p]:out[p][w]=X[p][w][0]('') if p=='v' else X[p][w]
            elif p=='v' and w.split(' ',1)[0] in X['v'] and ' ' in w:
                b,sisa=w.split(' ',1);out[p][w]=X['v'][b][0](' '+sisa)
        bentuk='const DXR='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
        print('bentuk ru',{p:len(v) for p,v in out.items()})
    if code=='tl':
        sys.path.insert(0,os.path.join(R,'tools'));import tl_bentuk
        pos={k:k[0] for k,_ in rows}
        v={w:('tidak berubah menurut aspek' if x is None else 'akar %s · fokus %s · selesai %s · berlangsung %s · akan %s'%tuple(x))
           for w,x in tl_bentuk.semua([r[0] for k,r in rows if pos[k]=='V']).items()}
        bentuk='const DXL='+json.dumps({'n':{},'v':v,'a':{}},ensure_ascii=False,separators=(',',':'))+';\n'
        print('bentuk tl',len(v))
        kurang=[r[0] for k,r in rows if pos[k]=='V' and r[0] not in v]
        assert not kurang,('verba tl tanpa bentuk (tambahkan di tools/tl_bentuk.py)',kurang)
    if code in ('pt','ar'):
        sys.path.insert(0,os.path.join(R,'tools'));import ptar_bentuk
        X=getattr(ptar_bentuk,code)([[k]+r for k,r in rows])
        bentuk='const %s='%{'pt':'DXP','ar':'DXA'}[code]+json.dumps(X,ensure_ascii=False,separators=(',',':'))+';\n'
        print('bentuk',code,{p:len(v) for p,v in X.items()})
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    import gram_baru
    besar=lambda s:s[:1].upper()+s[1:]
    rom={'ko':lambda t:besar(rom_ko(t)),'ru':lambda t:besar(rom_ru(t)),'ar':lambda t:besar(gram_baru.latin(t))}.get(code)
    gram=gram_baru.tulis(code,nama,warna,level_baru.SEMUA(code),rom)
    open(os.path.join(R,f'docs/js/data-{code}.js'),'w',encoding='utf8').write(
        "/* Dibuat oleh tools/baru_build.py — jangan diedit langsung */\n"+bentuk+
        f"D.L.push(['{code}','{nama}','{warna}',0,{J(level_baru.SEMUA(code))}]);\n"
        "(()=>{const M=new Map(D.C.map(c=>[c[0],c]));"+konsep_baru.js([r[0] for r in rows])+"for(const[k,e]of "+J(rows)+"){const c=M.get(k);if(c)(c[3]."+code+"||(c[3]."+code+"=[])).push(e)}})();\n"+gram)
    print(code,len(rows))
assert rom_ko('한국말')=='hangungmal' and rom_ko('좋아')=='joa' and rom_ko('신라')=='silla' and rom_ko('입학')=='ipak'
def ru_bentuk():
    """Tabel bentuk Rusia dari tools/ru_src/bentuk_{n,v,a}.txt (' = tekanan pada vokal sebelumnya)."""
    tk=lambda s:s.replace("'",'\u0301')
    def baca(n,pisah):
        o={}
        for l in open(os.path.join(R,'tools/ru_src/bentuk_%s.txt'%n),encoding='utf8'):
            if l.startswith('#') or not l.strip():continue
            for r in (l.strip().split(';') if pisah else [l.strip()]):
                p=r.split('|');o[p[0]]=p[1:]
        return o
    N,V,A=baca('n',True),baca('v',False),baca('a',True)
    X={'n':{},'v':{},'a':{}}
    G={'m':'maskulin','f':'feminin','n':'netral'}
    for w,(g,gen,pl) in N.items():
        if g=='x':continue
        if g=='p':s='hanya jamak'+(' · tak berubah' if gen=='=' else ' · genitif '+gen)
        elif gen=='=':s=G[g]+' · tak berubah'
        else:s=G[g]+' · genitif '+gen+(' · tanpa jamak' if pl=='-' else ' · jamak '+pl)
        X['n'][w]=tk(s)
    lawan={'n':'selesai','s':'tak selesai'}
    for w,(asp,ps,ya,ty,oni,m,f,pl,imp) in V.items():
        fut=w=='быть' or asp=='s';ya,ty,oni=[x.replace(' (futur)','') for x in (ya,ty,oni)]
        def teks(sisa,w=w,asp=asp,ps=ps,ya=ya,ty=ty,oni=oni,m=m,f=f,pl=pl,imp=imp,fut=fut):
            k=lambda x:x+sisa
            return tk(('selesai' if asp=='s' else 'tak selesai')+('' if ps=='-' else ' (pasangan %s: %s)'%(lawan[asp],ps+sisa))+
              ' · %sя %s, ты %s, они %s'%('futur ' if fut else '',k(ya),k(ty),k(oni))+' · lampau %s, %s, %s'%(k(m),k(f),k(pl))+('' if imp=='-' else ' · perintah '+k(imp)))
        X['v'][w]=(teks,)
    for w,(f,nt,pl,komp) in A.items():
        X['a'][w]=tk('f. %s · n. %s · jamak %s · lebih: %s'%(f,nt,pl,'бо\'лее + kata dasar' if komp=='-' else komp))
    return X
build('ko','Korea','#0f766e','TOPIK 1','tools/ko_src/TOPIK1_kosakata.txt')
build('ru','Rusia','#9f1239','A1','tools/ru_src/A1_kosakata.txt')
build('tr','Turki','#c2410c','A1','tools/tr_src/A1_kosakata.txt')
build('tl','Tagalog','#1d4ed8','A1','tools/tl_src/A1_kosakata.txt')
build('pt','Portugis (Brasil)','#15803d','A1','tools/pt_src/A1_kosakata.txt')
build('ar','Arab','#7c2d12','A1','tools/ar_src/A1_kosakata.txt')
