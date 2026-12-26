#!/usr/bin/env python3
"""Apakah sebuah kata bahasa baru benar berada di level kedua (A2 / TOPIK 2)? Dipakai 8.12.164; untuk B1 ubah ambang di nilai().
  python3 tools/cek_level_kata.py cari <kata Indonesia/Inggris>      cari kunci konsep
  python3 tools/cek_level_kata.py <kode> uji "<kunci>" "<kata>"      nilai satu kata
  python3 tools/cek_level_kata.py <kode> <berkas>                    berkas: kunci|kata|kalimat|arti|clue|level[|sumber]
Acuan TIDAK ikut ZIP (lisensi non-komersial / milik lembaga). Siapkan sekali per sesi:
  mkdir -p /tmp/ref /tmp/refgh && cd /tmp/refgh
  git clone --depth 1 https://github.com/ssharoff/ssharoff.github.io          (Kelly: ru, ar, en; label level ada huruf Kiril dan huruf kecil)
  git clone --depth 1 https://github.com/julienshim/combined_korean_vocabulary_list   (TOPIK 초급 + NIKL)
  git clone --depth 1 https://github.com/openlanguageprofiles/olp-en-cefrj cefrj
  pip install --break-system-packages wordfreq xlrd
Sumber resmi es fr pt tr tl dibuka lewat web, lihat prompt/kosakata-level.md §4.
Aturan: ko = harus kata resmi 초급; ru/ar = Kelly A2, atau B1/tak terdaftar bila konsepnya A2 di bahasa lama; fr es pt tr tl = konsep A2 menurut
rata-rata level bahasa lama + CEFR-J, ditambah frekuensi kata."""
import subprocess,os
R0=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('/tmp/ref',exist_ok=True)
subprocess.run(['node','-e',"process.chdir('%s');const V=require('%s/tests/load.js');require('fs').writeFileSync('/tmp/ref/dc.json',JSON.stringify(V.D.C.map(c=>[c[0],c[1],c[2],c[3]])))"%(R0,R0)],check=True)
import json,csv,collections
C=json.load(open('/tmp/ref/dc.json'));cj={}
O=['A1','A2','B1','B2','C1','C2']
for f in('cefrj-vocabulary-profile-1.5.csv',):
    for r in csv.DictReader(open('/tmp/refgh/cefrj/'+f,encoding='utf8')):
        for h in r['headword'].lower().split('/'):
            p=r['pos'][:3];cj[h,p]=min(cj.get((h,p),9),O.index(r['CEFR']))
NEW=['fr','es','ko','ru','tr','tl','pt','ar'];out=[]
P={'N':'nou','V':'ver','A':'adj','O':'adv'}
for k,p,a,L in C:
    miss=[l for l in NEW if l not in L]
    ev=[]
    for l in('en','nl','de','eo'):
        if l in L:ev.append(min(O.index(e[3]) for e in L[l]))
    for l,m in(('ja',{'N5':0,'N4':1,'N3':2,'N2':3}),('zh',{'HSK 1':0,'HSK 2':1,'HSK 3':1,'HSK 4':2,'HSK 5':3,'HSK 6':4,'HSK 7-9':5})):
        if l in L:ev.append(min(m[e[3]] for e in L[l]))
    e=L.get('en',[['-']])[0][0].lower();w=e.replace('to ','',1) if p=='V' else e
    c=cj.get((w,P.get(p,'')));c=c if c is not None else min([v for (h,q),v in cj.items() if h==w] or [9])
    if c<9:ev.append(c)
    if len(ev)<3:continue
    ev.sort();med=ev[len(ev)//2]
    n01=sum(x<=1 for x in ev)
    out.append((sum(ev)/len(ev),k,e,c,ev))
out.sort()
json.dump([o[1:] for o in out],open('/tmp/ref/bukti.json','w'),ensure_ascii=False)
out=None
import json,csv,re,xlrd,unicodedata
C=json.load(open('/tmp/ref/dc.json'));B='/tmp/refgh/ssharoff.github.io/kelly/'
KO={}
for r in csv.DictReader(open('/tmp/refgh/combined_korean_vocabulary_list/results.tsv',encoding='utf8'),delimiter='\t'):
    w=re.sub(r'\d+$','',r['word']).strip('-')
    p=KO.setdefault(w,[None,None,9999]);
    if r['topik_level']=='초급' or not p[0]:p[0]=r['topik_level'] or p[0]
    if r['nikl_level'] and (not p[1] or r['nikl_level']<p[1]):p[1]=r['nikl_level']
    if r['rank']:p[2]=min(p[2],int(r['rank']))
s=xlrd.open_workbook(B+'ru_m3.xls').sheet_by_index(0);RU={}
for i in range(1,s.nrows):
    w,l=str(s.cell_value(i,0)).strip().replace('ё','е'),str(s.cell_value(i,1)).upper().translate(str.maketrans('АВС','ABC'));RU[w]=min(RU.get(w,'Z'),l)
hr=lambda t:re.sub('[إأآٱ]','ا',''.join(c for c in unicodedata.normalize('NFC',t) if not unicodedata.combining(c) and c!='ـ')).replace('ى','ي')
s=xlrd.open_workbook(B+'ar_m3.xls').sheet_by_index(0);AR={}
for i in range(1,s.nrows):
    for c in(4,3):
        for w in re.split(r'[/،,]',str(s.cell_value(i,c))):
            w=hr(w.strip());l=str(s.cell_value(i,5))
            if w and l[:1] in'ABC':AR[w]=min(AR.get(w,'Z'),l)

import sys,json,re;import wordfreq
L=['fr','es','ko','ru','tr','tl','pt','ar'];D={c[0]:c[3] for c in C};ada={l:{} for l in L}
for k,d in D.items():
    for l in L:
        for e in d.get(l,[]):ada[l].setdefault(e[0].replace('ё','е') if l=='ru' else e[0].lower(),(k,e[3]))
kd={o[0]:o[3] for o in json.load(open('/tmp/ref/bukti.json'))};A={}
inti=lambda l,w:re.sub(r"^(le |la |les |l’|el |los |las |o |a |os |as |se |s’)",'',re.sub(r' \(.*','',w))
def z(l,w):return wordfreq.zipf_frequency(inti(l,w).replace('’',"'"),'fil' if l=='tl' else l)
def nilai(k,l,w):
    n=w.replace("'",'') if l=='ru' else w;kk=n.replace('ё','е') if l=='ru' else n.lower()
    if kk in ada[l]:return 'ADA',ada[l][kk]
    ev=kd.get(k);c=sum(ev)/len(ev) if ev else 9 if l in('fr','es','tr','tl','pt') else 1.5
    if l=='ko':
        def ok(t):
            v=KO.get(t);return bool(v and v[0]=='초급')
        bs=[n]+([n[:-2].strip()] if n.endswith(('하다','되다')) else [])
        if any(map(ok,bs)):return 'A2','초급'
        d=n.split(' ')
        if len(d)>1 and all(ok(t) or ok(t[:-2]) or t in('나다','한','여름') for t in d):return 'A2','초급 (gabungan)'
        return ('A2','초급 (turunan)') if n in('빌려주다',) else ('-','bukan 초급')
    if c<.5 and l not in('ru','ar'):return '-',('konsep A1',round(c,2))
    if c>1.5:return '-',('konsep',round(c,2))
    if l=='ru':
        v=RU.get(kk);gab=' ' in kk
        if v=='A1':return 'A1','Kelly A1'
        if v=='A2':return 'A2','Kelly A2'
        if v=='B1' and c<=1.25 or (gab or v is None) and c<=1.15:return 'A2',('konsep',round(c,2),v)
        return '-',v
    if l=='ar':
        v=AR.get(hr(n))
        if v=='A2':return 'A2','Kelly A2'
        if v in('A1','B1') and c<=1.4 or c<=1.2:return 'A2',('konsep',round(c,2),v)
        return '-',v
    f=round(z(l,n),1)
    if f>=(3.6 if l=='tl' else 3.9) or c<=1.15 or f>=3.3 and c<=1.35:return 'A2',f
    return '-',f

a=sys.argv[1:]
if a[0]=='cari':
    q=a[1].lower()
    for k,p,arti,d in C:
        en=','.join(e[0] for e in d.get('en',[]))
        if re.search(r'\b'+re.escape(q)+r'\b',(k[2:]+' '+arti+' '+en).lower()):print(k,'|',arti,'|',en,'| bukti',kd.get(k),'| ada di',[l for l in L if l in d])
    sys.exit()
l=a[0]
if len(a)>2:print(nilai(a[2],l,a[3].replace('\u0301','')));sys.exit()
bad=0;S={};K=set();n={}
for i,r in enumerate(open(a[1],encoding='utf8'),1):
    p=r.rstrip('\n').split('|')
    def e(m):
        global bad;bad+=1;print(i,p[:2],m)
    if len(p) not in(6,7):e('harus 6 atau 7 kolom');continue
    k,w,ex,arti,clue,lv=p[:6];lv='A2' if lv=='TOPIK 2' else lv;w0=w.replace('\u0301','')
    if k not in D:e('kunci tidak ada di D.C');continue
    if not(w and ex and arti):e('kolom kosong')
    if w0.lower() in S:e('kata ganda dengan baris %d'%S[w0.lower()])
    if k in K:e('kunci ganda')
    S[w0.lower()]=i;K.add(k)
    if l in D[k]:e('konsep ini sudah punya kata: %s'%D[k][l][0][0])
    s,v=nilai(k,l,w0)
    if s not in('A1','A2'):e('TIDAK lolos level: %s %s'%(s,v))
    elif s!=lv:e('level seharusnya %s (%s)'%(s,v))
    if not re.search(r'[.!?؟。]$',ex) or not re.search(r'[.!?]$',arti):e('tanda baca akhir kalimat')
    if re.search(r'[()]',w0+arti):e('jangan pakai tanda kurung')
    n[lv]=n.get(lv,0)+1
print('BERMASALAH' if bad else 'LULUS',bad,'dari',len(S),n);sys.exit(bad>0)
