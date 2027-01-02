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
def letak(la,a,ra,lb,b,rb):
    """bunyi yang dibandingkan harus didahului konsonan yang sama: Wasser dan water ya, aussprechen dan uitspreken tidak"""
    N=lambda l,x:re.sub('[dt]+','t',re.sub('[fvw]+','v',re.sub('[ckq]+','k',(x.replace('z','t') if l=='de' else x).replace('z','s'))))
    b=b.replace("ijt","yt") if ra!="ij" else b;rb=rb.replace('^(?!.*(ss|sz)).*','');D=lambda l,x:re.sub('[aeiouyäöü]+$','',N(l,x.replace('ij','y')))[-1:]
    if la=='de' and 'ss' in ra:a=re.sub('^(aus|miss|dis|eis|das )(?=s)','',a)
    return bool({D(la,a[:m.start()]) for m in re.finditer(ra,a)}&{D(lb,b[:m.start()]) for m in re.finditer(rb,b)})
def petunjuk(k,g):
    o=[];W={}
    for l,w in g:W.setdefault(l,H.ART.sub('',w) if l not in('ja','zh','ko','ar','ru','tr','tl','eo') else w)
    for nm,A,T in AKH:
        c=[l for l in LG if l in W and l in A and re.search(A[l],W[l].split(' ')[0].lower())]
        if len([x for x in c if x!='id'])>=2:o.append('Akhirannya sepadan: '+', '.join(f'{T[l]} ({l})' for l in c)+'.');break
    def ps(a,b,ra,rb,t):
        if a+b in('dennl','denl','deen','nlde','ende') and ra[0]!='^' and W.get(a) and W.get(b) and not letak(a,W[a].lower(),ra,b,W[b].lower(),rb):return   # 9.67.0: bunyinya harus di tempat yang sama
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
BTK={}
def bentuk(l,w):
    if l not in BTK:BTK[l]={r[1]:r[2] for r in json.load(open(D+f'bentuk/{l}.json',encoding='utf8'))['baris'] if r[0]=='v'}
    return BTK[l].get(w,'')
def kerja(k,g):
    """9.67.0: petunjuk khusus kata kerja, dihitung dari bentuk kata kerja yang sudah ada di database"""
    if k[0]!='V':return []
    o=[];W={}
    for l,w in g:W.setdefault(l,w)
    N=dict(de='Jerman',nl='Belanda',en='Inggris');F={}
    for l in N:
        b=bentuk(l,W[l]).split(' · ') if l in W else []
        if len(b)<3:continue
        p=b[1].split(' ')[0];i=re.sub(r'\(.*?\)','',H.inti(l,W[l])).split(' ')[0] if l=='en' else re.sub(r'\(.*?\)|\+.*','',H.inti(l,W[l])).strip().split(' ')[-1]
        kuat=not(i.endswith((re.sub('e?te$','',p)+'en',re.sub('e?te$','',p)+'n',re.sub('te$','',p)+'n')) and p.endswith('te') if l=='de' else re.search(r'[td]e$',p) if l=='nl' else p.endswith('ed') and len(p)>len(i))
        F[l]=(kuat,b)
    ku=[l for l in F if F[l][0]]
    if len(F)>=2 and ku:
        t=lambda l:', '.join([H.inti(l,W[l]).split(' (')[0],F[l][1][1],F[l][1][2]])
        if len(ku)==len(F):o.append('Lampaunya sama-sama tidak beraturan: '+'; '.join(f'{t(l)} ({N[l]})' for l in F)+'.')
        else:
            te=[l for l in F if l not in ku];o.append('Awas, lampaunya tidak beraturan di '+' dan '.join(f'{N[l]} ({t(l)})' for l in ku)+', tetapi beraturan di '+' dan '.join(f'{N[l]} ({F[l][1][1]})' for l in te)+'.')
    if 'de' in F and 'nl' in F:
        a,b=F['de'][1][0],F['nl'][1][0];pa,pb=' ' in a,' ' in b
        if not W['de'].startswith('sich') and not W['nl'].startswith('zich') and '(' not in W['de']:
            if pa and pb:o.append(f'Sama-sama terbelah di kalimat: {a}, {b}.')
            elif pa!=pb and len(a.split())<3 and len(b.split())<3:o.append(f'Awas, hanya {"Jerman" if pa else "Belanda"} yang membelahnya: {a if pa else b}, tetapi {b if pa else a}.')
    if 'es' in W:
        b=bentuk('es',W['es']);m=re.search(r'yo (?:me )?(\S+?);',b);q=re.search(r'ell[ao]s?/ustedes (?:se )?(\S+)',b);w=W['es']
        if q and 'pt' in W and (('ue' in q[1] and 'ue' not in w) or ('ie' in q[1] and 'ie' not in w)):o.append(f'Di Spanyol vokalnya pecah: {w}, ellos {q[1]}. Portugis tidak memecah o menjadi ue atau e menjadi ie.')
        x,y=re.search(r'([aei]r)(?:se)?$',w),re.search(r'([aeio]r)(?:-se)?$',W.get('pt',''))
        if x and y and x[1]!=y[1] and y[1]!='or':o.append(f'Awas golongannya berbeda: -{x[1]} di Spanyol ({w}), -{y[1]} di Portugis ({W["pt"]}).')
    if 'fr' in W and ('es' in W or 'pt' in W) and W['fr']!='apparaître' and 'passé composé: être' in bentuk('fr',W['fr']) and not re.match(r"s[e’']",W['fr']):o.append('Awas, lampau di Prancis memakai être; Spanyol selalu haber, Portugis selalu ter.')
    if W.get('ja','').endswith('する') and W.get('ko','').endswith('하다'):o.append('する di Jepang = 하다 di Korea.'+(' Mandarin memakai katanya begitu saja.' if 'zh' in W else ''))
    return o[:3]
# 9.68.0: akhiran dan awalan yang sepadan per rumpun (kata benda, kata sifat, kata keterangan)
SEP=[('J',[('NA','heit$|keit$','heid$','hood$','-heit atau -keit','-heid','-hood'),('N','ung$','ing$','ing$','-ung','-ing','-ing'),('N','schaft$','schap$','ship$','-schaft','-schap','-ship'),
  ('AO','lich$','lijk$','ly$','-lich','-lijk','-ly'),('AO','los$','loos$','less$','-los','-loos','-less'),('AO','voll$','vol$','ful$','-voll','-vol','-ful'),('AO','bar$','baar$','able$|ible$','-bar','-baar','-able'),
  ('A','isch$','isch$','ic$|ical$|ish$','-isch','-isch','-ic'),('A','haft$','achtig$|haft$','-','-haft','-achtig',''),('AO','ig$','ig$','y$','-ig','-ig','-y'),('AO','sam$','zaam$','some$','-sam','-zaam','-some'),('N','tum$','dom$','dom$','-tum','-dom','-dom'),('A','^un','^on','^un','un-','on-','un-')]),
 ('R',[('N','aire$','ario$','ário$','-aire','-ario','-ário'),('NA','ière?$','er[oa]$','eir[oa]$','-ier','-ero','-eiro'),('N','age$','aje$','agem$','-age','-aje','-agem'),('N','ment$','mi?ento$','mento$','-ment','-miento atau -mento','-mento'),
  ('O','ment$','mente$','mente$','-ment','-mente','-mente'),('A','eux$|euse$','os[oa]$','os[oa]$','-eux','-oso','-oso'),('A','if$','ivo$','ivo$','-if','-ivo','-ivo'),('A','[ai]ble$','[ai]ble$','[aáií]vel$','-able atau -ible','-able atau -ible','-ável atau -ível'),
  ('NA','ique$','ic[oa]$','ic[oa]$','-ique','-ico atau -ica','-ico atau -ica'),('NA','[ea]nce$','[ea]ncia$','[êâ]ncia$','-ence atau -ance','-encia atau -ancia','-ência atau -ância'),('NA','[ea]nt$','[ea]nte$','[ea]nte$','-ent atau -ant','-ente atau -ante','-ente atau -ante'),
  ('N','eur$','[dt]or$|or$','[dt]or$|or$','-eur','-or','-or'),('N','ure$','ura$','ura$','-ure','-ura','-ura'),('A','el$','al$','al$','-el','-al','-al'),('N','esse$','eza$','eza$','-esse','-eza','-eza'),('N','iste$','ista$','ista$','-iste','-ista','-ista'),('N','isme$','ismo$','ismo$','-isme','-ismo','-ismo')])]
# akhiran huruf Han: (Mandarin, Jepang, Korea, arti)
HANA=[('者','者','자','orang yang melakukan atau memiliki sesuatu'),('家','家','가','orang yang ahli di bidangnya'),('员','員','원','anggota atau petugas'),('性','性','성','sifat'),('化','化','화','proses menjadi'),('学','学','학','ilmu'),('室','室','실','ruangan'),('馆','館','관','gedung'),('店','店','점','toko'),
  ('力','力','력','tenaga atau kemampuan'),('率','率','률','tingkat atau persentase'),('费','費','비','biaya'),('品','品','품','barang'),('会','会','회','perkumpulan atau pertemuan'),('人','人','인','orang'),('机','機','기','mesin'),('车','車','차','kendaraan'),('券','券','권','tiket atau kupon'),('院','院','원','lembaga'),('国','国','국','negara'),('语','語','어','bahasa'),('物','物','물','benda')]
NL_=dict(de='Jerman',nl='Belanda',en='Inggris',fr='Prancis',es='Spanyol',pt='Portugis',zh='Mandarin',ja='Jepang',ko='Korea')
DEB=dict(zip('gut viel hoch nah alt groß jung kalt kurz lang stark schwach warm hart scharf arm klug dumm gesund schwarz rot'.split(),'besser mehr höher näher älter größer jünger kälter kürzer länger stärker schwächer wärmer härter schärfer ärmer klüger dümmer gesünder schwärzer röter'.split()))
BTL={}
def btk(j,l,w):
    if l not in BTL:
        BTL[l]={}
        for r in json.load(open(D+f'bentuk/{l}.json',encoding='utf8'))['baris']:BTL[l].setdefault((r[0],r[1]),r[2])
    for y in (w,H.ART.sub('',w)):
        if (j,y) in BTL[l]:return BTL[l][(j,y)]
    return ''
HENTI=set('大学 国家 男性 女性 機会 机会 社会 文化 消費 消费 危機 危机 夫人 教会 大学院'.split())   # akhirannya tidak bermakna seperti di HANA
def tambahan(k,g,semua):
    """9.68.0: petunjuk kata benda, kata sifat, dan jenis lain"""
    t=k[0]
    if t=='V':return []
    o=[];W={};A={}
    for l,w in g:
        W.setdefault(l,H.ART.sub('',w) if l not in('ja','zh','ko','ar','ru','tr','tl','eo') else w);A.setdefault(l,w)
    daf=lambda d:', '.join(f'{v} ({NL_[l]})' for l,v in d)
    # bentuk jamak yang tidak bisa ditebak
    if t=='N':
        en=btk('n','en',W.get('en','')) if 'en' in W else '';e=W.get('en','')
        aneh=en and re.match(r'[a-z]+$',en) and en not in(e+'s',e+'es',re.sub('y$','ies',e)) and not(e.endswith('f') or e.endswith('fe'))
        nl=btk('n','nl',A.get('nl','')) if 'nl' in W else '';de=btk('n','de',A.get('de','')) if 'de' in W else ''
        x=re.sub('^de ','',nl);n0=W.get('nl','');vk=lambda s:re.sub('[^aeiou]','',s)
        anehnl=x and re.match(r'[a-z]+$',x) and (x.endswith('eren') and not n0.endswith('er') or x.endswith('en') and len(n0)<7 and vk(n0)[:1]!=vk(x)[:1])
        if (aneh or anehnl) and sum(map(bool,(en,nl,de)))>1:o.append('Jamaknya tidak biasa: '+daf([(l,v) for l,v in(('de',de),('nl',nl),('en',en)) if v and re.match(r'[\w ]+$',v)])+'.')
        pt=btk('n','pt',A.get('pt','')).split(' · ') if 'pt' in W else [];es=btk('n','es',A.get('es','')).split(' · ') if 'es' in W else []
        if len(pt)>1 and len(es)>1 and re.match('[oa]s ',pt[1]) and re.match('[el]',es[1]) and re.search('(ão|l|m)$',W['pt']) and ' ' not in W['pt']:o.append(f'Perhatikan jamaknya: {es[1]} (Spanyol), {pt[1]} (Portugis).')
    if t=='A':
        de=DEB.get(W.get('de','').split(' ')[0]);nl=btk('a','nl',W['nl']).split(' · ')[0] if 'nl' in W else '';en=btk('a','en',W['en']).split(' · ')[0] if 'en' in W else ''
        if not re.match(r'\w+$',en):en=''
        X=[(l,v) for l,v in(('de',de),('nl',nl),('en',en)) if v and re.match(r'[\w]+$',v)]
        if len(X)>1 and (de or en and not en.endswith('er') or nl in('beter','meer','minder')):o.append('Bentuk «lebih»: '+daf(X)+'.')
        f={}
        for l in('fr','es','pt'):
            if l in W:
                m=re.match(r'f\. ([\wéèêàçâôî’-]+)',btk('a',l,W[l]));f[l]=m[1] if m else ''
        if f.get('fr') and len([v for v in f.values() if v])>1 and ' ' not in W['fr']:
            bd=[l for l in f if f[l] and f[l]!=W[l]];tt=[l for l in f if f[l] and f[l]==W[l]]
            if bd and tt:o.append('Untuk kata benda feminin berubah menjadi '+daf([(l,f[l]) for l in bd])+'; tidak berubah di '+' dan '.join(NL_[l] for l in tt)+'.')
            elif bd and f['fr']!=W['fr']+'e':o.append('Untuk kata benda feminin: '+daf([(l,f[l]) for l in bd])+'.')
    if not any(x.startswith('Akhirannya') for x in petunjuk(k,g)):
        for r,L in SEP:
            B=('de','nl','en') if r=='J' else('fr','es','pt')
            for c in L:
                if t not in c[0]:continue
                h=[(l,c[4+i]) for i,l in enumerate(B) if l in W and ' ' not in W[l].strip() and c[1+i]!='-' and re.search(c[1+i],W[l].split('/')[0].lower()) and len(W[l])>4]
                if r=='J' and len({l for l,_ in h}&{'de','nl'})<1 or len(h)<2:continue
                if r=='J' and 'en' in dict(h) and len(h)==2 and c[4]=='-ig' :pass
                o.append(('Awalannya sepadan: ' if c[1][0]=='^' else 'Akhirannya sepadan: ')+daf(h)+'.');break
            else:continue
            break
    z,j,q=W.get('zh',''),W.get('ja',''),W.get('ko','')
    if t in 'AO':
        for l,w in semua:
            if l=='ja' and not re.search('(的|な)$',j) and re.search('(的|な)$',w):j=w
            elif l=='ko' and not re.search('하다$|적이다$',q) and re.search('하다$|적이다$',w):q=w
            elif l=='zh':z=z or w
    if t in 'AO' and j.endswith('的') and '적' in q:o.append('的 di Jepang = 적 di Korea.')
    elif t in 'AO' and j.endswith('な') and q.endswith('하다'):o.append('な di Jepang = 하다 di Korea.'+(' Mandarin memakai katanya begitu saja.' if z else ''))
    elif t=='N':
        for a,b,c,m in ([] if {z,j}&HENTI else HANA):
            h=[(l,v) for l,v,x in(('zh',a,z),('ja',b,j),('ko',c,q)) if len(x)>1 and x.endswith(v)]
            if len(h)>1 and (any(l!='ko' for l,_ in h)):o.append('Akhirannya sama: '+daf(h)+f', artinya {m}.');break
    return o[:2]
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
            pt=[x for x in([sino(A2,bc)] if han else petunjuk(k,A2))+[gender(k,A2)]+kerja(k,A2) if x]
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
    # 9.67.0: kata berbagi huruf Han di konsep mana pun (sehuruf.txt), satu baris untuk tiap konsep yang ikut
    ps={(k,a[0],a[1]) for k,_,A,_ in out for a in A if len({b[0] for b in A}&{'zh','ja','ko'})>1}
    sdh={}
    for k,_,A,_ in out:
        for a in A:
            for b in A:
                if a[0]!=b[0]:sdh.setdefault((a[0],a[1]),set()).add((b[0],b[1]))
    for x in baca('sehuruf.txt'):
        Z=[z for z in(simpul(y.split(':',1)[1].rsplit('>',1)[0],y.split(':',1)[0],y.rsplit('>',1)[1]) for y in x.split(' ; ')) if z]
        for k in dict.fromkeys(z[0] for z in Z):
            A=[[z[1],I[z][5]]+([z[0]] if z[0]!=k else []) for z in Z]
            A=[a for a in A if len(a)==2 or not any((a[0],a[1]) in sdh.get((b[0],b[1]),()) for b in A if len(b)==2)]
            if len({a[0] for a in A})>1:out.append([k,'q',A,[]])
    # anggota yang akarnya ternyata berbeda dilepas (lepas.txt); baris yang tinggal satu bahasa dibuang
    LP={tuple(x.split('|')[:1]+x.split('|')[1].split(':',1)) for x in baca('lepas.txt')}
    for r in out:
        A=[a for a in r[2] if (r[0],a[0],a[1]) not in LP]
        if len(A)<len(r[2]):r[2]=A;r[3]=(kerja(r[0],[a for a in A if len(a)==2])+petunjuk(r[0],[a for a in A if len(a)==2]))[:3]
    out=[r for r in out if not(r[0] in {x[0] for x in LP} and (len({a[0] for a in r[2]})<2 or {a[0] for a in r[2]}=={'id'}))]
    # dua keluarga berbeda akar dipecah (pisah.txt)
    PS=[[{tuple(y.strip().split(':',1)) for y in q.split(' ; ')} for q in x.split(' || ')] for x in baca('pisah.txt')]
    for a,b in PS:
        for r in list(out):
            if r[1]!='b' or not any((m[0],m[1]) in a for m in r[2]) or not any((m[0],m[1]) in b for m in r[2]):continue
            A=[m for m in r[2] if (m[0],m[1]) in a];B=[m for m in r[2] if (m[0],m[1]) not in a];i=out.index(r);out.remove(r)
            out[i:i]=[[r[0],r[1],Z,(kerja(r[0],[m for m in Z if len(m)==2])+petunjuk(r[0],[m for m in Z if len(m)==2]))[:3]] for Z in(A,B) if len({m[0] for m in Z})>1 and any(len(m)==2 for m in Z)]
    # kata Han yang urutan hurufnya terbalik antar bahasa (介绍, 紹介)
    for r in out:
        z=[a[1] for a in r[2] if a[0]=='zh'];j=[a[1] for a in r[2] if a[0]=='ja'];c=lambda x:BAKU(x)
        t=next(((a,b) for a in z for b in j if len(a)==len(re.sub('する$','',b))==2 and c(a)[0]!=c(a)[1] and c(a)==c(re.sub('する$','',b))[::-1]),None)
        if t:r[3]=(['Awas, urutan hurufnya terbalik: '+t[0]+' di Mandarin, '+t[1]+' di Jepang.']+r[3])[:3]
    for r in out:
        if r[0][0]!='V':
            for x in tambahan(r[0],[(a[0],a[1]) for a in r[2] if len(a)==2],[(a[0],a[1]) for a in r[2]]):
                if len(r[3])<3 and x not in r[3]:r[3]=r[3]+[x]
    U={k:n for n,k in enumerate(W)};out.sort(key=lambda r:(U[r[0]],r[1]=='q'))
    return out
import functools
@functools.lru_cache(None)
def BAKU(x):
    import opencc
    if not hasattr(BAKU,'a'):BAKU.a=opencc.OpenCC('s2t');BAKU.b=opencc.OpenCC('jp2t')
    return BAKU.b.convert(BAKU.a.convert(x))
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
