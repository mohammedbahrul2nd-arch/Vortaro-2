import sys,re,json,unicodedata,glob,statistics,collections
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));sys.argv=['x']
from k import hr,s as SH
R=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/';D=R+'docs/database/'
N=lambda x:unicodedata.normalize('NFC',x)
F,DM,K_,SK,SH_='\u064e','\u064f','\u0650','\u0652','\u0651'
def norm(t):
    t=N(t)
    t=re.sub(r'(^|[\s«!،])([وفبك][\u064e\u0650])?ال\u0652',lambda m:m[1]+(m[2] or '')+'ال',t)
    t=re.sub(r'(^|\s)([وف]\u064e)?لِلْ',lambda m:m[1]+(m[2] or '')+'لِل',t)
    return re.sub(r'(^|\s)ا(?=[^ل\s][\u0652\u0651\u064e-\u0650]|ل\u0652)',r'\1اِ',t)
KL={}
for i in range(1,SH.nrows):
    v=SH.row_values(i)
    for w in (v[3],v[4]):
        for p in re.split('[/,،]',str(w)):
            p=hr(p)
            if p and str(v[5]).strip() in('A1','A2','B1','B2','C1','C2'):
                n=['A1','A2','B1','B2','C1','C2'].index(str(v[5]).strip())+1;KL[p]=min(n,KL.get(p,9))
lev=json.load(open('/tmp/kerja/gap.json'))[1]
ex=json.load(open(D+'kosakata/ar.json'))['baris'];ko={x[0]:x[1] for x in json.load(open(D+'konsep.json'))['baris']}
terisi={x[0] for x in ex};kata={N(x[2]):x for x in ex};ker={}
for x in ex:ker.setdefault(hr(x[2]),[]).append(x)
kal={N(x[4].rsplit(' (',1)[0]):x for x in ex}
arti={}
for x in ex:arti.setdefault(x[0][2:].lower(),[]).append(x)
def weak(w,p,a):
    w=w.split(' ')[0];p=p.split(' ')[0];a=a.split(' ')[0]
    o=['']*6 # akar hiya hum af am ap
    b=p[2:]
    m=re.search('\u064e(\u0651?)ى$',w)
    if m:q=w[:m.start()]; o[0]=q+F+m[1]+'ي'+SK;o[1]=q+F+m[1]+'ت'+SK;o[2]=q+F+m[1]+'و'+SK+'ا'
    elif re.search('\u064eا$',w):q=w[:-2];o[:3]=[q+F+'و'+SK,q+F+'ت'+SK,q+F+'و'+SK+'ا']
    elif re.search('.\u064e\u0651$',w) and re.search('[\u064e\u064f\u0650]\\w\u064e\u0651$',w):
        c=w[-3];q=w[:-3]
        if w[0]=='أ' or w.startswith('اِسْت'):q=q[:-1]+SK
        o[0]=q+(c+F+c+SK if not q.endswith(SK) else c+F+c+SK)
        if a!='-':
            if w[0]=='أ':o[5]='أَ'+w[2]+SK+c+K_+c+SK+'نَ'
            elif w.startswith('اِسْت'):o[5]=q+c+K_+c+SK+'نَ'
            elif w[0]=='ا':o[5]=q[:-1]+K_+c+K_+c+SK+'نَ' if 0 else q+c+K_+c+SK+'نَ'
            else:o[5]='ا'+DM+w[0]+SK+c+DM+c+SK+'نَ'
    elif re.search('\u064eا\\w\u064e$',w):
        q,c=w[:-4],w[-2]
        I=w[0] not in 'أا'
        vw=(DM if re.search('\u064fو.\u064f$',p) else K_) if I else F
        o[0]=q+vw+c+SK
        if a!='-':
            st=b[:-1];pre='' if I else 'أَ' if w[0]=='أ' else 'اِ'
            o[3]=pre+st+K_+'ي';o[4]=pre+st+DM+'وا'
    if w.endswith('أَ'):
        o[2]=w[:-2]+'ؤُوا'
        if a.endswith('أ'+SK):o[3]=a[:-2]+'ئِي';o[4]=a[:-2]+'ؤُوا'
    return [N(x) for x in o]
VF={}
for l in open('/tmp/kerja/arw/frasa.txt'):
    if l.strip():a=l.strip().split('|');VF[N(a[0])]=a
GANTI=dict(l.strip().split('=>') for l in open('/tmp/kerja/arw/ganti.txt') if '=>' in l)
CL={}
for l in open('/tmp/kerja/arw/clue.txt'):
    if '|' in l:a=l.rstrip('\n').split('|');CL[a[0]]=a[1]
BUANG=set(open('/tmp/kerja/arw/buang.txt').read().split('\n'))
LV=['','A1','A2','B1','B2','C1','C2']
out=[];lihat=[];seen=set();sk={};ks={};art={}
for i in range(1,8):
    try:L=open(f'/tmp/kerja/arw/{i}.txt')
    except:break
    for l in L:
        l=l.rstrip('\n')
        if not l:continue
        a=l.split('|')
        if len(a)!=6:print('KOLOM',i,l);continue
        k,w,x,ar,bt,cl=a
        if k in BUANG:continue
        w=norm(GANTI.get(w,w));x=norm(x);cl=CL.get(k,cl)
        if k not in ko:print('TAKADA',k)
        if k in terisi or k in seen:print('GANDA-KONSEP',k);continue
        if N(w) in kata or N(w) in ks:print('GANDA-KATA',k,w,(kata.get(N(w)) or [ks.get(N(w))])[0]);continue
        elif hr(w) in ker:print('~kerangka sama (lama)',k,w,[(y[0],y[2]) for y in ker[hr(w)]])
        elif hr(w) in sk:print('~kerangka sama (baru)',k,w,sk[hr(w)])
        if N(x) in kal:print('GANDA-KALIMAT',k,x);continue
        kal[N(x)]=1;sk[hr(w)]=(k,w);ks[N(w)]=k;seen.add(k)
        c=statistics.median(lev[k].values()) if lev.get(k) else None;kl=KL.get(hr(w))
        g=c if kl is None else kl if c is None else (2*c+kl)/3
        if g is None:print('TANPA LEVEL',k);g=3
        n=max(1,min(4,int(g+.5)))
        n={'V:melepas pakaian':2,'V:memandang':2,'N:halte':2,'A:dobel':2}.get(k,n)
        b=len(re.sub('[.،؟!]','',x).split())
        if not 2<=b<=8:print('PANJANG',b,k,x)
        out.append([k,w,x,ar,cl,LV[n],bt]);art.setdefault(k[2:].lower(),[]).append(out[-1])
for t,v in art.items():
    o=arti.get(t,[])
    if len(v)+len(o)>1:
        for y in v:
            if not y[4]:print('BUTUH CLUE baru',y[0],y[1],'| lama:',[(z[0],z[2],z[6]) for z in o],[(z[0],z[1]) for z in v if z is not y])
        for z in o:
            if not z[6]:print('BUTUH CLUE lama',z[0],z[2],'| baru',[(y[0],y[1]) for y in v])
print(len(out),collections.Counter(y[5] for y in out),collections.Counter(y[0][0] for y in out),'Kelly',sum(hr(y[1]) in KL for y in out))
O='/tmp/kerja/arw/o/';import os;os.makedirs(O,exist_ok=True)
fn=open(O+'ar_nomina.txt','w');fa=open(O+'ar_adjektiva.txt','w');fv=open(O+'ar_verba.txt','w')
with open(O+'ar.txt','w') as f:
    for k,w,x,ar,cl,lv,bt in out:
        f.write('|'.join([k,w,x,ar,cl,lv])+'\n');t=norm(bt).split(';')
        if k[0]=='N':
            assert t[0] in('m','f','j') ,(k,bt)
            if t[0]=='j':t=['j','-']
            if len(t)==2 and ' ' in w:t.append('-')
            if t[1]=='-' and len(t)==2:t.append('-')
            fn.write('|'.join([w]+t)+'\n')
        elif k[0]=='A' and ' ' not in w and t[0]!='-':fa.write('|'.join([w]+t)+'\n')
        elif k[0]=='V':
            if N(w) in VF:_,p,am=VF[N(w)][:3]
            elif bt:p,am=t
            else:print('VERBA TANPA BENTUK',k,w);continue
            p=norm(p).split(' ')[0];am=norm(am).split(' ')[0]
            if k=='V:membiarkan':wk=['']*6
            else:wk=weak(N(w),N(p),N(am))
            fv.write(('|'.join([w,p,am]+wk)).rstrip('|')+'\n')
