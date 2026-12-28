#!/usr/bin/env python3
"""Cara baca per BENTUK kata yang muncul di kartu -> docs/js/bacaan.js
  pip install --break-system-packages cmudict playwright ; apt-get install espeak-ng ; python3 tools/bacaan_buat.py
BACAAN.en / BACAAN.fr = "bentuk=IPA|…" (tanpa garis miring). BACAAN.ru = "kata=letak tekanan|…" (nomor huruf yang bertekanan).
Sumber (lisensi: docs/lisensi/bacaan.txt): bacaan kata kartu (kolom e[1]); Inggris: CMU Pronouncing Dictionary; Prancis: eSpeak NG;
Rusia: tanda tekanan dari e[1] dan tools/ru_src/bentuk_*.txt. Bila tidak yakin, kata DILEWATI (tidak diberi cara baca).
Jalankan ulang bila kalimat atau kata Inggris, Prancis, atau Rusia bertambah."""
import asyncio,collections,functools,glob,http.server,json,os,re,subprocess,threading,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS=r"""()=>{const O={};for(const L of['en','fr']){const P=new Set(),add=f=>{f=String(f||'');if(f)P.add(f)};
for(const k in GSB)if(k.split('|')[1]==L||GK[k]&&GK[k][1]==L)GSB[k].forEach(r=>add(r[0]));
for(const k in GSK){const x=GK[k]?GK[k][1]:lang(k);if(x==L||k.endsWith('@'+L))GSK[k].forEach(y=>add(Array.isArray(y)?y[0]:y))}
for(const c of D.C)for(const e of c[3][L]||[])add(vtSplitEx(e[2]).f);
for(const g of D.G)if(g[1]==L)for(const x of g[7]||[])add(gzLn(x)[0]);
O[L]={kal:[...P],kata:D.C.flatMap(c=>(c[3][L]||[]).map(e=>[e[0],e[1]||'']))}}
O.ru=D.C.flatMap(c=>(c[3].ru||[]).map(e=>[e[0],e[1]||'']));return O}"""
async def ambil():
    from playwright.async_api import async_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R+'/docs'));threading.Thread(target=sv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await(await b.new_context(service_workers='block')).new_page();await g.goto('http://127.0.0.1:%d/index.html'%sv.server_port)
        await g.wait_for_function("typeof gsbAda!='undefined'&&gsbAda.size==GSB_LANGS.length",timeout=120000);r=await g.evaluate(JS);await b.close();return r
# sama dengan BCTOK di docs/js/baca.js
TOK=re.compile(r"[^\W\d_]+(?:['’\-][^\W\d_]+)*")
kunci=lambda w:w.lower().replace('’',"'")
def kata(s):return[kunci(x) for x in TOK.findall(unicodedata.normalize('NFC',s))]
# ejaan sama, bacaan beda menurut arti atau jenis kata: lebih baik kosong daripada salah
GANDA_EN=set('''read live lives lead wind winds tear tears bow bows row close closes use uses used present presents record records object objects produce permit
content desert deserts minute bass does wound sow refuse separate estimate excuse house houses suspect conduct contract contrast increase decrease export import
insult perfect progress project projects protest rebel subject subjects survey transport upset conflict address advocate alternate approximate associate
attribute deliberate graduate moderate duplicate elaborate appropriate abuse mouth mouths polish resume sewer dove invalid entrance console converse
combine compound compact convert convict digest extract perfume recall refund reject relay update upgrade overflow'''.split())
TETAP_EN={'a':'ə','an':'ən','the':'ðə','and':'ænd','to':'tuː','of':'ʌv','for':'fɔːr','i':'aɪ'}
GANDA_FR=set('plus fils couvent président os as tous'.split())
# bacaan eSpeak yang diketahui keliru
TETAP_FR={'amer':'amɛʁ','suspect':'syspɛ','aspect':'aspɛ','respect':'ʁɛspɛ',"l'aspect":'laspɛ',"l'euro":'løʁo','euro':'øʁo','euros':'øʁo'}
V={'AA':'ɑː','AE':'æ','AH':'ʌ','AO':'ɔː','AW':'aʊ','AY':'aɪ','EH':'e','ER':'ɜːr','EY':'eɪ','IH':'ɪ','IY':'iː','OW':'oʊ','OY':'ɔɪ','UH':'ʊ','UW':'uː'}
K={'B':'b','CH':'tʃ','D':'d','DH':'ð','F':'f','G':'ɡ','HH':'h','JH':'dʒ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
AWAL=set('pr br tr dr kr ɡr fr θr ʃr pl bl kl ɡl fl sl sp st sk sm sn sw tw dw kw θw pj bj kj fj vj mj hj spr str skr spl skw'.split())
def arpa(ph):
    "ARPAbet -> IPA gaya kolom e[1]: tanda tekanan di depan suku, tanpa tanda pada kata bersuku satu"
    syl=sum(p[-1].isdigit() for p in ph);out=[];kons=[]
    for p in ph:
        if not p[-1].isdigit():kons.append(K[p]);continue
        b,s=p[:-1],p[-1]
        v='ə' if (b,s)==('AH','0') else 'ər' if (b,s)==('ER','0') else 'i' if (b,s)==('IY','0') else 'u' if (b,s)==('UW','0') else V[b]
        tanda={'1':'ˈ','2':'ˌ'}.get(s,'') if syl>1 else ''
        if not out:cut=0
        else:
            cut=len(kons)
            while cut>0:
                on=''.join(kons[cut-1:])
                if len(kons)-cut+1==1 and on!='ŋ' or on in AWAL:cut-=1
                else:break
        out+=kons[:cut]+[tanda]+kons[cut:]+[v];kons=[]
    return ''.join(out+kons)
def rapi_fr(w,r):
    "samakan gaya dengan IPA di kartu: tanpa tekanan/panjang; o dan eu di suku tertutup dibaca terbuka (kecuali ditulis au/ô, atau sebelum z)"
    r=re.sub(r'[ˈˌː\-_\u200d\s]','',r).replace('yi','ɥi')
    if not re.search('au|ô',w):r=re.sub(r'o(?=[^z\u0303])','ɔ',r)
    r=re.sub(r'ø(?=[^z])','œ',r)
    if re.search('ou(es|ent)$',w) and r.endswith('w'):r=r[:-1]+'u'   # joues, jouent
    if 'gn' in w:r=r.replace('nj','ɲ')
    r=re.sub(r'(?<![ptkbdɡfv][lʁ])y(?=[aɑeɛiɔoøœ])','ɥ',r)
    if re.search(r'es?$',w) and re.search(r'[^aɑeɛiɔoœøuyə\u0303]{2}ə$',r):r=r[:-1]
    return r
def espeak(ws):
    "satu panggilan per kata supaya tidak ada penyambungan antar kata"
    from concurrent.futures import ThreadPoolExecutor
    def satu(w):
        r=subprocess.run(['espeak-ng','-q','--ipa','-v','fr-fr','--',w],capture_output=True,text=True).stdout.strip()
        if '(' in r:return w,''   # eSpeak pindah bahasa: bukan kata Prancis
        return w,rapi_fr(w,r)
    with ThreadPoolExecutor(8) as ex:return dict(ex.map(satu,ws))
def dari_kartu(daftar):
    "bacaan yang sudah ada di kartu: kata tunggal, atau frasa yang jumlah kata dan bacaannya sama"
    o=collections.defaultdict(set)
    for w,r in daftar:
        r=r.strip().strip('/').strip();ws=kata(w)
        if not r or re.search(r'[/(),;·]',w+r):continue
        rs=r.split()
        if len(ws)==len(rs):
            for a,b in zip(ws,rs):o[a].add(b.replace('.','').replace('‿',''))
    return o
def bahasa(L,d):
    perlu=set()
    for s in d['kal']:perlu.update(kata(s))
    for w,_ in d['kata']:perlu.update(kata(w))
    kartu=dari_kartu(d['kata']);out={};lewat=[]
    if L=='en':
        import cmudict
        C=cmudict.dict()
        for w in sorted(perlu):
            if w in GANDA_EN:lewat.append(w);continue
            if w in TETAP_EN:out[w]=TETAP_EN[w];continue
            v=C.get(w)
            if len(kartu.get(w,()))==1:out[w]=next(iter(kartu[w]));continue
            if not v:lewat.append(w);continue
            out[w]=arpa(v[0])
    else:
        e=espeak(sorted(perlu))
        for w in sorted(perlu):
            if w in GANDA_FR:lewat.append(w);continue
            if w in TETAP_FR:out[w]=TETAP_FR[w];continue
            if len(kartu.get(w,()))==1:out[w]=next(iter(kartu[w]));continue
            if not e[w]:lewat.append(w);continue
            out[w]=e[w]
    return out,lewat,perlu
def rusia(daftar):
    "letak tekanan hanya dari data; dua tekanan berbeda untuk ejaan sama -> tidak dipakai"
    o=collections.defaultdict(set)
    def satu(f):
        f=unicodedata.normalize('NFD',f.strip().lower().replace("'",'\u0301'))
        f=unicodedata.normalize('NFC',f)
        if not re.fullmatch('[а-яё\u0301-]+',f) or f.count('\u0301')!=1:return
        i=f.index('\u0301');p=f.replace('\u0301','')
        if len(re.findall('[аеёиоуыэюя]',p))>1:o[p].add(i-1)
    for w,r in daftar:
        if '·' in r:
            for t in re.findall('[а-яёА-ЯЁ\u0301-]+',r.split('·')[0]):satu(t)
    for f in glob.glob(R+'/tools/ru_src/bentuk_*.txt'):
        for ln in open(f,encoding='utf8'):
            for x in ln.strip().split('|')[1:]:
                for t in re.split(r'[\s,/]+',x):satu(t)
    return{w:str(next(iter(v))) for w,v in o.items() if len(v)==1}
def main():
    d=asyncio.run(ambil());T={}
    for L in('en','fr'):
        T[L],lewat,perlu=bahasa(L,d[L])
        print(L,len(perlu),'bentuk,',len(T[L]),'diberi bacaan,',len(lewat),'dilewati:',' '.join(lewat[:40]))
    T['ru']=rusia(d['ru']);print('ru',len(T['ru']),'kata bertekanan diketahui')
    s={L:'|'.join(k+'='+v for k,v in sorted(t.items())) for L,t in T.items()}
    open(R+'/docs/js/bacaan.js','w',encoding='utf8').write('/* DIBUAT oleh tools/bacaan_buat.py; jangan edit manual. IPA per bentuk kata (en, fr) dan letak tekanan (ru). Lisensi: docs/lisensi/bacaan.txt */\nvar BACAAN='+json.dumps(s,ensure_ascii=False)+';\n')
    print(os.path.getsize(R+'/docs/js/bacaan.js')//1024,'KB')
    json.dump({'T':T,'d':{L:d[L] for L in('en','fr')}},open('/tmp/bacaan_uji.json','w'),ensure_ascii=False)
main()
