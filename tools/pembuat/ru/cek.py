import json,re,sys,collections,csv,statistics,pymorphy3
D=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/docs/database/'
M=pymorphy3.MorphAnalyzer()
ST=chr(0x301);VO='аеёиоуыэюя'
bare=lambda s:s.replace("'",'')
yo=lambda s:s.replace('ё','е').replace('Ё','Е')
ex=json.load(open(D+'kosakata/ru.json'))['baris'];ko={x[0] for x in json.load(open(D+'konsep.json'))['baris']}
ada={yo(x[2].lower()):x for x in ex};isi={x[0] for x in ex};kal={x[4].rsplit(' (',1)[0] for x in ex};arti=collections.defaultdict(list)
for x in ex:arti[x[0][2:].lower()].append(x)
REF={}
for f in('nouns','verbs','adjectives','others'):
    for r in csv.DictReader(open(f'/tmp/kerja/russian-dictionary/{f}.csv'),delimiter='\t',quoting=csv.QUOTE_NONE):REF.setdefault(f,{}).setdefault(yo(r['bare']),r)
import xlrd
KL={}
for sh in [xlrd.open_workbook('/tmp/kerja/kelly/ru_m3.xls').sheet_by_index(0)]:
    for i in range(1,sh.nrows):
        v=sh.row_values(i);w=yo(str(v[0]).strip().lower());l=str(v[1]).strip()
        if l in('A1','A2','B1','B2','C1','C2'):KL[w]=min(['A1','A2','B1','B2','C1','C2'].index(l)+1,KL.get(w,9))
def E1():
    for f,p in(('n1','N'),('n2','N'),('n3','N'),('n4','N'),('v','V'),('a','A'),('o','O')):
        for l in open(f'/tmp/kerja/ru/{f}.txt'):
            l=l.rstrip('\n')
            if not l:continue
            a=l.split('|');n={'V':6,'A':6}.get(p,5)
            if len(a)!=n:print('KOLOM',f,len(a),l);continue
            yield p,a
buang=set(open('/tmp/kerja/ru/buang_.txt').read().split('\n')) if __import__('os').path.exists('/tmp/kerja/ru/buang_.txt') else set()
CL={}
try:
    for l in open('/tmp/kerja/ru/clue_.txt'):
        if '|' in l:k,c=l.rstrip('\n').split('|');CL[k]=c
except FileNotFoundError:pass
def muat():
    R=[];sw=set();kk=set();ks=set()
    for p,a in E1():
        k=p+':'+a[0];w=a[1];par=a[2] if p in'VA' else None;s,t,c=a[-3:];c=CL.get(k,c)
        if k in buang:continue
        b=yo(bare(w).lower())
        if k not in ko:print('TAKADA',k);continue
        if k in isi or k in kk:print('KONSEP TERISI',k);continue
        if b in ada or b in sw:print('KATA GANDA',k,w,ada.get(b,['baru'])[0]);continue
        if s in kal or s in ks:print('KALIMAT GANDA',k);continue
        kk.add(k);sw.add(b);ks.add(s);R.append([k,w,par,s,t,c])
    return R
if __name__=='__main__':
    R=muat();print(len(R))
    A=collections.defaultdict(list)
    for r in R:A[r[0][2:].lower()].append(r)
    for t,v in A.items():
        o=arti.get(t,[])
        if len(v)+len(o)>1:
            for y in v:
                if not y[5]:print('CLUE baru',y[0],y[1],'|',[(z[0],z[2],z[6]) for z in o],[(z[0],z[1]) for z in v if z is not y])
            for z in o:
                if not z[6]:print('CLUE lama',z[0],z[2],'|',[(y[0],y[1]) for y in v])
    for k,w,p,s,t,c in R:
        for tok in re.split('[ -]',w):
            if len(re.findall('['+VO+']',tok.lower()))>1 and "'" not in tok and 'ё' not in tok and tok!='лёгкие':print('TEKANAN?',k,w)
        if ' ' in w:continue
        r=next((REF[f][yo(bare(w))] for f in {'N':['nouns','adjectives'],'V':['verbs'],'A':['adjectives','verbs'],'O':['others','adjectives','nouns']}[k[0]] if yo(bare(w)) in REF[f]),None)
        if not r:print('~tak ada di kamus',k,w);continue
        if yo(r['accented']).lower()!=yo(w).lower() and "'" in w:print('TEKANAN BEDA',k,w,r['accented'])
    for k,w,p,s,t,c in R:
        for tok in re.findall('[а-яёА-ЯЁ-]+',s):
            if not M.word_is_known(tok.lower()):print('EJAAN',k,tok,s)
        n=len(re.findall(r'[\w-]+',s))
        if n<2 or n>9:print('PANJANG',n,s)
