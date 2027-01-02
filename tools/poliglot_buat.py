#!/usr/bin/env python3
"""Pasang «Useful for polyglot» ke docs/database/poliglot.json (9.55.0).
  python3 tools/poliglot_buat.py [--baca]      --baca = cetak ringkas untuk diperiksa
Bahan: kata serumpun dihitung tools/poliglot_hitung.py (perlu: pip install hanja opencc), kecocokan kebetulan dibuang lewat tools/poliglot/buang.txt;
kawan palsu tools/poliglot/palsu.txt dan kelompok grammar tools/poliglot/grammar.txt ditulis tangan.
Jalankan ulang sesudah kosakata atau kode kartu berubah. Batas level: LEVEL (7 = semua level)."""
import json,re,os,sys
sys.dont_write_bytecode=True
R=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,R);import poliglot_hitung as H
LEVEL=7;D=H.D;LG=H.LG+['id'];P=H.polos
baca=lambda f:[x.rstrip('\n') for x in open(R+'poliglot/'+f,encoding='utf8') if x.strip() and not x.startswith('# ')]
BU={};[BU.setdefault(x.split('|')[0],set()).update(x.split('|')[1].split()) for x in baca('buang.txt')]
# ---- petunjuk: dibuat hanya bila terlihat pada anggotanya
AKH=[('kata benda «-si»',{'en':r'[st]ion$','nl':r'[st]ie$','de':r'[st]ion$','fr':r'[st]ion$','es':r'[cs]ión$','pt':r'(ção|são)$','eo':r'[csi]io$','ru':r'ция$|сия$','tr':r'[sz]yon$','tl':r's[iy]+[oy]?[oó]n$','id':r'si$'},{'en':'-tion','nl':'-tie','de':'-tion','fr':'-tion','es':'-ción','pt':'-ção','eo':'-cio','ru':'-ция','tr':'-syon','tl':'-syon','id':'-si'}),
 ('kata benda «-itas»',{'en':r'ty$','nl':r'teit$','de':r'tät$','fr':r'té$','es':r'dad$','pt':r'dade$','tr':r'te$','tl':r'dad$','id':r'tas$'},{'en':'-ty','nl':'-teit','de':'-tät','fr':'-té','es':'-dad','pt':'-dade','tr':'-te','tl':'-dad','id':'-tas'}),
 ('ilmu «-ologi»',{'en':r'logy$','nl':r'logie$','de':r'logie$','fr':r'logie$','es':r'logía$','pt':r'logia$','eo':r'logio$','ru':r'логия$','tr':r'loji$','tl':r'lohiya$','id':r'logi$'},{'en':'-logy','nl':'-logie','de':'-logie','fr':'-logie','es':'-logía','pt':'-logia','eo':'-logio','ru':'-логия','tr':'-loji','tl':'-lohiya','id':'-logi'})]
def petunjuk(k,g):
    o=[];W={}
    for l,w in g:W.setdefault(l,H.ART.sub('',w) if l not in('ja','zh','ko','ar','ru','tr','tl','eo') else w)
    for nm,A,T in AKH:
        c=[l for l in LG if l in W and l in A and re.search(A[l],W[l].split(' ')[0].lower())]
        if len([x for x in c if x!='id'])>=2:o.append('Akhirannya sepadan: '+', '.join(f'{T[l]} ({l})' for l in c)+'.');break
    def ps(a,b,ra,rb,t):
        if not o and W.get(a) and W.get(b) and re.search(ra,W[a].lower()) and re.search(rb,W[b].lower()):o.append(t)
    ps('de','en',r'^z',r'^t','Pola bunyi: z di awal kata Jerman sering menjadi t di Inggris dan Belanda (zehn, ten, tien).')
    ps('de','nl',r'^z',r'^t','Pola bunyi: z di awal kata Jerman sering menjadi t di Belanda dan Inggris (zehn, tien, ten).')
    ps('de','en',r'^pf|pf',r'p','Pola bunyi: pf Jerman = p Inggris dan Belanda (Apfel, apple, appel).')
    ps('de','nl',r'^pf|pf',r'p','Pola bunyi: pf Jerman = p Belanda dan Inggris (Apfel, appel, apple).')
    ps('de','nl',r'(ss|ß)',r'^(?!.*(ss|sz)).*t','Pola bunyi: ss atau ß Jerman = t Belanda dan Inggris (Wasser, water, water).')
    ps('de','en',r'^t',r'^d','Pola bunyi: t Jerman = d Inggris dan Belanda (Tag, day, dag).')
    ps('de','nl',r'^t',r'^d','Pola bunyi: t Jerman = d Belanda dan Inggris (Tag, dag, day).')
    ps('en','de',r'^th',r'^d','Pola bunyi: th Inggris = d Jerman dan Belanda (three, drei, drie).')
    ps('en','nl',r'^th',r'^d','Pola bunyi: th Inggris = d Belanda dan Jerman (three, drie, drei).')
    ps('en','de',r'gh',r'ch','Pola bunyi: gh yang bisu di Inggris masih berbunyi ch di Jerman dan Belanda (night, Nacht, nacht).')
    ps('nl','de',r'ui',r'(au|äu|eu)','Pola bunyi: ui Belanda = au atau eu Jerman (huis, Haus; duizend, tausend).')
    ps('nl','de',r'ij',r'ei','Pola bunyi: ij Belanda = ei Jerman (wijn, Wein).')
    ps('nl','de',r'oo',r'au','Pola bunyi: oo Belanda = au Jerman (boom, Baum).')
    ps('es','pt',r'^h',r'^f','Pola bunyi: h yang bisu di Spanyol sering menjadi f di Portugis (hijo, filho; hacer, fazer).')
    ps('es','pt',r'^ll',r'^ch','Pola bunyi: ll Spanyol = ch Portugis (llave, chave).')
    ps('es','pt',r'ue',r'^(?!.*ue).*o','Pola bunyi: ue Spanyol = o Portugis (puerta, porta).')
    ps('es','pt',r'ie',r'^(?!.*ie).*e','Pola bunyi: ie Spanyol = e Portugis (tiempo, tempo).')
    ps('es','pt',r'ón$',r'ão$','Pola bunyi: -ón Spanyol = -ão Portugis (corazón, coração).')
    ps('es','pt',r'ñ',r'nh','Pola bunyi: ñ Spanyol = nh Portugis = gn Prancis (montaña, montanha, montagne).')
    ps('fr','es',r'^é[cptm]',r'^es','Pola bunyi: é- di awal kata Prancis sering = es- Spanyol dan Portugis (école, escuela, escola).')
    ps('fr','es',r'^ch',r'^c','Pola bunyi: ch Prancis = c Spanyol dan Portugis (chanter, cantar; chemise, camisa).')
    ps('es','tl',r'f',r'p','Serapan Spanyol di Tagalog: f menjadi p (fiesta, pista).')
    ps('es','tl',r'^v|v',r'b','Serapan Spanyol di Tagalog: v menjadi b (ventana, bintana).')
    ps('es','tl',r'j|^g[ei]',r'h','Serapan Spanyol di Tagalog: j menjadi h (jardinero, hardinero; juego, huwego).')
    if set(W)&{'en','de','nl','fr','es','pt','ru','eo'}:return o[:1]   # kata internasional: arah serapannya tidak pasti
    if W.get('tr') and W.get('ar'):o.append('Kata Arab ini diserap Turki'+(' dan Indonesia' if 'id' in W else '')+', jadi sekali hafal dapat '+('tiga' if 'id' in W else 'dua')+' bahasa.')
    elif W.get('ar') and W.get('id') and len(W)==2:o.append('Serapan Arab dalam bahasa Indonesia.')
    return o[:1]
ROM={}
def sino(g,bc):
    """petunjuk bunyi untuk kata berhuruf Han"""
    ko=next((w for l,w in g if l=='ko'),'');ja=bc.get('ja','').lower()
    if ko and ja:
        j=[(ord(c)-0xAC00)%28 for c in ko if 0xAC00<=ord(c)<=0xD7A3]
        if 8 in j and re.search('tsu|chi|tt|ss|pp|kk',ja):return 'Pola bunyi: akhiran ㄹ Korea = tsu atau chi Jepang (일, ichi; 출발, shuppatsu).'
        if 1 in j and re.search('ku|ki|kk',ja):return 'Pola bunyi: akhiran ㄱ Korea = ku atau ki Jepang (학, gaku; 약, yaku).'
        if 17 in j and re.search('ō|ou|uu|ū|oo',ja):return 'Pola bunyi: akhiran ㅂ Korea = vokal panjang Jepang (십, jū; 업, gyō).'
        if 21 in j and re.search('ō|ou|ei|ē|uu|ū|oo|ii',ja):return 'Pola bunyi: akhiran ㅇ Korea = vokal panjang Jepang (동, dō; 영, ei), dan -ng di Mandarin.'
    return ''
NAMA=dict(de='Jerman',nl='Belanda',fr='Prancis',es='Spanyol',pt='Portugis')
def gender(k,g):
    if k[0]!='N':return ''
    f={}
    for l,w in g:
        m=re.match(r'(der|die|das|de|het|le|la|el|o|a) ',w)
        if m and l in NAMA and l not in f:f[l]=m[1]
    R2={l:('m' if f[l] in('le','el','o') else 'f') for l in('fr','es','pt') if l in f}
    es=next((w for l,w in g if l=='es'),'')
    if es.startswith('el agua') or es in('el águila','el área'):R2.pop('es',None)
    if len(set(R2.values()))>1:return 'Awas jenis bendanya berbeda: '+', '.join(f'{f[l]} ({l})' for l in R2)+'.'
    if f.get('nl')=='het' and f.get('de') in('der','die'):return f'Awas jenis bendanya: het di Belanda, tetapi {f["de"]} di Jerman.'
    if f.get('nl')=='de' and f.get('de')=='das':return 'Awas jenis bendanya: de di Belanda, tetapi das di Jerman.'
    return ''
def kata():
    """kelompok per konsep; anggota dari konsep lain (setara.txt) membawa id konsepnya sebagai unsur ketiga"""
    W,_=H.muat();out=[];I={};GR=H.hitung(maks=LEVEL);N=[];P_={}
    def simpul(k,l,w):
        for m in H.SEMUA.get(k,()):
            if m[0]==l and w in(m[1],m[5]):
                z=(k,l,m[1]);I[z]=m;P_.setdefault(z,z);return z
        TAK.append(f'{k} {l}:{w}')
    def cari(z):
        while P_[z]!=z:z=P_[z]
        return z
    def satu(Z):
        Z=[z for z in Z if z]
        for z in Z[1:]:P_[cari(z)]=cari(Z[0])
    for k,a,g in GR:satu([simpul(k,m[0],m[1]) for m in g if m[0] not in BU.get(k,())])
    for x in baca('tambah.txt'):
        k,_,r=x.partition('|');satu([simpul(k,*y.split(':',1)) for y in r.split(' ; ')])
    DK={}
    for x in baca('setara.txt'):
        Z=[simpul(y.split(':',1)[1].split('>')[0],y.split(':',1)[0],y.split('>',1)[1]) for y in x.split(' ; ')];satu(Z);ks={z[0] for z in Z if z}
        for a in ks:DK.setdefault(a,set()).update(ks)   # hanya konsep yang dipasangkan langsung, supaya arti tidak melenceng berantai
    C={}
    for z in P_:C.setdefault(cari(z),[]).append(z)
    han_=set()
    for C_ in C.values():
        for k in dict.fromkeys(z[0] for z in C_ if z[1]!='id'):
            sdr={z[1] for z in C_ if z[0]==k};g=[(z[0]!=k,I[z],z[0]) for z in C_ if z[0]==k or z[1] not in sdr and z[1]!='id' and z[0] in DK.get(k,())];ls={m[0] for _,m,_ in g}
            if len(ls)<2:continue
            asing=ls-{'id'}
            if 'id' in ls and len(asing)==1:
                l=next(iter(asing));w=next(m for _,m,_ in g if m[0]==l);i=next(m for _,m,_ in g if m[0]=='id')
                if l=='ko' or l!='tl' and P(w[1]).lower()==P(i[1]).lower() or l=='en' and w[5][:1].isupper():continue
            g.sort(key=lambda t:(LG.index(t[1][0]),t[0],t[1][4]));s={};A=[]
            for lain,m,kk in g:
                if s.get(m[0],0)<2 and [m[0],m[5]] not in [a[:2] for a in A]:s[m[0]]=s.get(m[0],0)+1;A.append([m[0],m[5]]+([kk] if lain else []))
            if len({a[0] for a in A})<2:continue
            han=sum(1 for _,m,_ in g if m[3])>=1 and bool(asing&{'zh','ja','ko'}) and not asing-{'zh','ja','ko'}
            bc={a[0]:next((b for w,b,v in W[a[2] if len(a)>2 else k].get(a[0],[]) if w==a[1]),'') for a in reversed(A)}
            A2=[a[:2] for a in A]
            pt=[x for x in([sino(A2,bc)] if han else petunjuk(k,A2))+[gender(k,A2)] if x]
            out.append([k,'h' if han else 'b',A,pt])
            if {'zh','ja'}<=ls:han_|={(k,m[0],m[1]) for _,m,_ in g}
    # Jepang dan Mandarin berbagi sebagian huruf (昨日, 昨天)
    for k,M in H.SEMUA.items():
        if min((m[4] for m in M),default=9)>LEVEL:continue
        Q={}
        for j in M:
            if j[0]!='ja' or not j[3] or (k,'ja',j[1]) in han_ or j[1] in BUKAN:continue
            hj=set(H.HAN.findall(j[3]));Z=[(-len(hj&set(H.HAN.findall(z[3])))/len(hj|set(H.HAN.findall(z[3]))),z[4],z[5]) for z in M if z[0]=='zh' and hj&set(H.HAN.findall(z[3])) and min(z[4],j[4])<=LEVEL]
            if Z:Q.setdefault(min(Z)[2],[]).append(j[5])
        for m in M:
            if m[0]!='zh' or (k,'zh',m[1]) in han_ or m[5] in Q:continue
            hz=set(H.HAN.findall(m[3]));Z=[(-len(hz&set(H.HAN.findall(j[3])))/len(hz|set(H.HAN.findall(j[3]))),j[4],j[5]) for j in M if j[0]=='ja' and j[3] and j[1] not in BUKAN and hz&set(H.HAN.findall(j[3])) and min(j[4],m[4])<=LEVEL]
            if Z:Q[m[5]]=[min(Z)[2]]
        for z,J_ in Q.items():out.append([k,'q',[['zh',z]]+[['ja',x] for x in J_[:2]],[]])
    U={k:n for n,k in enumerate(W)};out.sort(key=lambda r:(U[r[0]],r[1]=='q'))
    return out
TAK=[];BUKAN={'小母さん','山崩れ','自転車道','車道','外国人'}
def palsu():
    W,_=H.muat();I={}
    n=lambda l,w:re.sub(r'\s+',' ',H.ART.sub('',w).lower().strip()) if l not in('zh','ja','ko','ar','ru','tr','tl','eo') else w.lower().replace('\u0301','').strip()
    for k,X in W.items():
        for l in X:
            for w,b,v in X[l]:
                for q in re.split(r'\s*/\s*',w):I.setdefault((l,n(l,q)),[]).append((w,k))
    out=[];tak=[]
    for x in baca('palsu.txt'):
        x,_,c=x.partition('|');A=[]
        for y in x.split(' ; '):
            l,_,r=y.strip().partition(':');w,_,ar=r.partition('=');A.append([l,w.strip(),ar.strip()])
        arti={re.split('[ ,(]',a[2])[0] for a in A};ada=[a for a in A if (a[0],n(a[0],a[1])) in I]
        if not ada:tak.append(A[0][1]);continue
        out.append(['s' if len(arti)==1 else 'p',A,c.strip()])
    return out,tak
def grammar():
    K={}
    for l in H.LG:
        t=json.load(open(D+f'grammar/{l}.json'));i=t['kolom'].index('kode')
        for r in t['baris']:K[r[i]]=r[0]
    out=[]
    for x in baca('grammar.txt'):
        if x.startswith('## '):j,s,b=x[3:].split('|');out.append([j,s,b,[]]);continue
        l,_,r=x.partition(':');kd,_,r=r.partition('=');c,_,ar=r.rpartition('|')
        ids=[]
        for z in kd.split(','):
            if '..' in z:a,b=z.split('..');q=a[:-3];ids+=[v for i in range(int(a[-3:]),int(b)+1) for v in [K.get(f'{l}-{q}{i:03d}')] if v]
            elif z:ids.append(K[l+'-'+z])
        out[-1][3].append([l,list(dict.fromkeys(ids)),c,ar])
    return out
if __name__=='__main__':
    k=kata();p,tak=palsu();g=grammar()
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    T={'kata':(['konsep','jenis','anggota','petunjuk'],k),'palsu':(['jenis','anggota','catatan'],p),'grammar':(['judul','sama','beda','anggota'],g)}
    open(D+'poliglot.json','w',encoding='utf8').write('{"tabel":{\n'+',\n'.join(f'"{n}":{{"kolom":{J(c)},"baris":[\n'+',\n'.join(map(J,b))+'\n]}' for n,(c,b) in T.items())+'\n}}\n')
    TAK and print('TIDAK ADA:',TAK[:20],len(TAK))
    print(len(k),'kelompok kata,',len(p),'baris kawan palsu,',len(g),'kelompok grammar; kata palsu tanpa kartu:',tak)
    if '--baca' in sys.argv:
        for r in k:
            if r[3]:print(r[0],' '.join(':'.join(a) for a in r[2]),'#',' '.join(r[3]))
