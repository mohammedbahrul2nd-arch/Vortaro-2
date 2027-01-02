#!/usr/bin/env python3
"""Pasang satu batch kosakata bahasa baru (hasil tulis tangan atau hasil beberapa agen) ke docs/database.
  python3 tools/pasang_kosakata.py <folder> <kode> [kode ...]            periksa saja
  python3 tools/pasang_kosakata.py <folder> <kode> [kode ...] --pasang   periksa lalu tulis (berhenti bila ada galat)
Isi folder: <kode>.txt berisi `kunci|kata|kalimat|arti|clue|level[|sumber]` (level: A1 A2 B1 … / TOPIK 1 …; ru bertanda tekanan U+0301; ar berharakat)
Bentuk kata, format PERSIS berkas proyek (boleh kosong bila tidak ada kata jenis itu):
  fr: fr_ipa.txt (kata|/IPA kata/|/IPA kalimat/) fr_nomina.txt fr_sifat.txt fr_kerja.txt    es: es_nomina.txt es_sifat.txt es_kerja.txt
  ru: ru_bentuk_n.txt ru_bentuk_v.txt ru_bentuk_a.txt    ar: ar_nomina.txt ar_adjektiva.txt ar_verba.txt
  pt: pt_nomina.txt pt_sifat.txt pt_verba.txt    tl: tl_verba.txt    ko, tr: tidak perlu
Kata masuk ke docs/database/kosakata/<kode>.json dan bentuknya ke docs/database/bentuk/<kode>.json (romanisasi dan bentuk dihitung otomatis).
Konsep yang belum ada: daftarkan dulu di berkas <folder>/konsep.txt, satu baris `id|arti` (mis. N:balon|Balon); ditambahkan di akhir konsep.json."""
import sys,os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,R)
a=[x for x in sys.argv[1:] if x!='--pasang'];tulis='--pasang' in sys.argv
if len(a)<2:print(__doc__);sys.exit(1)
F=a[0].rstrip('/')+'/'
rd=lambda f:[l.rstrip('\n') for l in open(f,encoding='utf8') if l.strip()] if os.path.exists(f) else []
def wr(f,t):open(f,'w',encoding='utf8').write('\n'.join(t)+'\n')
js="process.chdir(process.argv[1]);const V=require(process.argv[1]+'/tests/load.js');console.log(JSON.stringify(V.D.C.map(c=>[c[0],Object.fromEntries(Object.entries(c[3]).map(([l,e])=>[l,e.map(x=>[x[0],x[3]])]))])))"
D=dict(json.loads(subprocess.run(['node','-e',js,os.path.dirname(R[:-1])],capture_output=True,text=True,check=True).stdout))
LV={x[0]:x[3] for x in json.load(open(R+'../docs/database/bahasa.json',encoding='utf8'))['baris']}
KB=dict(x.split('|',1) for x in rd(F+'konsep.txt'))
for k in KB:
    assert re.match(r'[NAVO]:.',k) and KB[k],('konsep.txt',k);D.setdefault(k,{})
BENTUK={'fr':[('fr_nomina','A2_nomina','N'),('fr_sifat','A2_sifat','A'),('fr_kerja','A2_kerja','V')],'es':[('es_nomina','A2_nomina','N'),('es_sifat','A2_sifat','A'),('es_kerja','A2_kerja','V')],
 'ru':[('ru_bentuk_n','bentuk_n','N'),('ru_bentuk_v','bentuk_v','V'),('ru_bentuk_a','bentuk_a','A')],'ar':[('ar_nomina','nomina','N'),('ar_adjektiva','adjektiva','A'),('ar_verba','verba','V')],
 'pt':[('pt_nomina','nomina_A2','N'),('pt_sifat','sifat_A2','A'),('pt_verba','verba_A2','V')],'tl':[('tl_verba','verba_A2','V')]}
galat=0;rencana=[]
for l in a[1:]:
    rows=[r.split('|') for r in rd(F+l+'.txt')];lv=LV[l];ada={}
    for k,x in D.items():
        for w,v in x.get(l,[]):ada[w.lower()]=(k,v)
    ipa={x.split('|')[0]:x.split('|')[1:] for x in rd(F+'fr_ipa.txt')} if l=='fr' else {};kk=set();n={}
    def e(i,m):
        global galat;galat+=1;print(f'{l}:{i} {m}')
    for i,r in enumerate(rows,1):
        if len(r) not in(6,7):e(i,'jumlah kolom '+str(len(r)));continue
        k,w,ex,ar,cl,v=r[:6];w0=w.replace('\u0301','').lower();n[v]=n.get(v,0)+1
        if k not in D:e(i,'kunci tidak ada: '+k);continue
        if l in D[k] or k in kk:e(i,f'konsep sudah terisi: {k} = {D[k].get(l)}')
        if w0 in ada:e(i,f'kata sudah ada: {w} di {ada[w0]}')
        if v not in lv:e(i,'level tak dikenal: '+v)
        if not ex or not ar or re.search(r'[()]',w+ar):e(i,'kalimat/arti kosong atau memakai kurung: '+w)
        if l=='fr' and len(ipa.get(w,[]))!=2:e(i,'IPA belum ada: '+w)
        if l=='ru' and '\u0301' not in w and 'ё' not in w and any(len(re.findall('[аеиоуыэюя]',q))>1 for q in re.split('[ -]',w.lower()) if q not in('то','есть')):e(i,'tekanan belum ada: '+w)
        kk.add(k);ada[w0]=(k,v)
    for b,_,p in BENTUK.get(l,[]):
        punya={x.split('|')[0] for x in rd(F+b+'.txt')}
        for i,r in enumerate(rows,1):
            if len(r)>5 and r[0][0]==p and r[1].replace('\u0301','') not in punya and ' ' not in r[1]:print(f'~ {l}:{i} belum punya bentuk di {b}.txt: {r[1]}')
    print(l,len(rows),'kata',n);rencana.append((l,rows,ipa,lv))
if galat:sys.exit(f'✗ {galat} galat, tidak ada yang ditulis')
if not tulis:print('✓ bersih; jalankan lagi dengan --pasang');sys.exit()
DB=os.path.join(R,'..','docs','database');J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
muat=lambda f:json.load(open(f'{DB}/{f}.json',encoding='utf8'))
def simpan(f,t):open(f'{DB}/{f}.json','w',encoding='utf8').write('{"kolom":'+J(t['kolom'])+',"baris":[\n'+',\n'.join(map(J,t['baris']))+'\n]}\n')
konsep=muat('konsep');ada={x[0] for x in konsep['baris']};dipakai={r[0] for _,rows,_,_ in rencana for r in rows}
konsep['baris']+=[[k,t] for k,t in KB.items() if k not in ada and k in dipakai]
bhs=[x[0] for x in muat('bahasa')['baris']];pos={x[0]:i for i,x in enumerate(konsep['baris'])}
import baru_build,importlib
for l,rows,ipa,lv in rencana:
    S=f'{R}{l}_src/'
    for b,g,_ in BENTUK.get(l,[]):
        t=rd(S+g+'.txt');h={x.split('|')[0] for x in t};wr(S+g+'.txt',t+[x for x in rd(F+b+'.txt') if x.split('|')[0] not in h and x[0]!='#'])
    if l=='fr':baru=[[r[0],[r[1],ipa[r[1]][0],f'{r[2]} ({r[3]})',r[5],r[4],ipa[r[1]][1]]] for r in rows]
    elif l=='es':baru=[[r[0],[r[1],'',f'{r[2]} ({r[3]})',r[5],r[4]]] for r in rows]
    else:
        if l=='ar':from latin_ar import latin
        baru=baru_build.baris(l,['|'.join(r[:5]+([latin(r[1],r[0][0]=='V'),latin(r[2])] if l=='ar' else [])) for r in rows])
        for x,r in zip(baru,rows):x[1][3]=r[5]
    X=importlib.import_module(l+'_build').bentuk() if l in('fr','es') else baru_build.bentuk(l,baru)
    t=muat('kosakata/'+l);t['baris']+=[[k,0]+x for k,x in baru];t['baris'].sort(key=lambda x:(pos[x[0]],x[1]));simpan('kosakata/'+l,t)
    # urutan_bahasa khusus: bahasa baru ditambahkan di belakang
    for x in konsep['baris']:
        if len(x)>2 and x[2] and x[0] in {k for k,_ in baru}:x[2]+=' '+l
    if X:
        t=muat('bentuk/'+l);h={(x[0],x[1]) for x in t['baris']};w={r[1].replace('\u0301','') for r in rows}
        t['baris']+=[[j,k,v] for j in X for k,v in X[j].items() if k in w and (j,k) not in h];simpan('bentuk/'+l,t)
simpan('konsep',konsep)
subprocess.run(['node',R+'db.js','--cek'],check=True);print('✓ terpasang; lanjut: python3 tools/rakit.py --cek')
