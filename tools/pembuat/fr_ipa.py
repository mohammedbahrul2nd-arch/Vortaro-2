import re,json,espeakng_loader,unicodedata
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer.backend import EspeakBackend
from phonemizer.punctuation import Punctuation
B=EspeakBackend('fr-fr',preserve_punctuation=False,with_stress=False,language_switch='remove-flags')
V='aɑeɛəiɔoøœuy';N='\u0303';K='ʁlwjɥ'
BET0=lambda x:x.replace('yi','ɥi').replace('ɒ','o').replace('ɜ','œ').replace('ʼ','')
def es(L):return [BET0(re.sub(r'\s+',' ',x.replace('ː','').replace('-','').replace('ɡ','ɡ').replace('g','ɡ')).strip()) for x in B.phonemize(L,strip=True)]
def seg(w):return re.findall(r'.\u0303?',w)
BET=lambda x:re.sub(r'yi','ɥi',x).replace('ɒ','o').replace('ɜ','œ')
def suku(w):
    s=seg(w);vi=[i for i,c in enumerate(s) if c[0] in V]
    if len(vi)<2:return w
    cut=[]
    for a,b in zip(vi,vi[1:]):
        k=s[a+1:b]
        if not k:cut.append(b)
        elif len(k)==1:cut.append(a+1)
        else:
            # semi-vokal menempel ke vokal berikutnya
            n=1
            if k[-1] in 'wjɥ':n=2
            o=k[-n:] if n<=len(k) else k
            if n<len(k) and o[0] in 'ʁl' and k[-n-1] in 'pbtdkɡfv' and not(o[0]=='l' and k[-n-1] in 'td'):n+=1
            elif n==1 and k[-1] in 'ʁl' and k[-2] in 'pbtdkɡfv' and not(k[-1]=='l' and k[-2] in 'td'):n=2
            cut.append(b-min(n,len(k)))
    o='';
    for i,c in enumerate(s):
        if i in cut:o+='.'
        o+=c
    return o
DB=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/docs/database/'
F=json.load(open(DB+'kosakata/fr.json'))['baris']
KAM={}
for l in open('/tmp/kerja/ipa-dict/data/fr_FR.txt',encoding='utf8'):
    a,b=l.rstrip('\n').split('\t');KAM[a.lower()]=b.split(',')[0].strip('/ ').replace('g','ɡ')
MIL={}
for r in F:
    w=re.sub(r'^(le|la|les|un|une) |^l’','',r[2]).lower()
    if ' ' not in w and '’' not in w and '-' not in w:
        q=r[3].strip('/').split(' ')[-1].split('‿')[-1].replace('.','')
        if r[2].startswith('l’') and q[:1]=='l' and '‿' not in r[3]:q=q[1:]
        MIL[w]=q
MIL.update(fait='fɛ',sens='sɑ̃',lis='li',vis='vi',haute='ot',haut='o',don='dɔ̃',reporter='ʁəpɔʁtɛʁ',honte='ɔ̃t',jumeau='ʒymo')
def inti(w):
    w=w.lower();return MIL.get(w) or KAM.get(w) or es([w])[0].replace(' ','')
LIA=set('un mon ton son bon aucun les des mes tes ses nos vos leurs ces aux nous vous ils elles on est sont ont en dans chez sans très deux trois six dix quand petit petits grand grands bien tout plus moins c’est beaux belles autres certains plusieurs quels quelles cent vingt premier dernier d’un qu’un suis était'.split())
def bersih(lw):
    if lw in('l’honte',):return None
    if lw in('est','es','et','as','plus','tous','fils','dix','six','huit','os'):return None
    m=re.match(r'^(l|d|j|n|s|m|t|c|qu)’(.+)$',lw)
    a,b=({'qu':'k','c':'s','j':'ʒ'}.get(m[1],m[1]),m[2]) if m else ('',lw)
    if '’' in b or '-' in b or len(b)<(2 if m else 3) or b in('est','es','ai','as','a','y'):return None
    q=MIL.get(b) or KAM.get(b)
    return a+q if q else None
def kalimat(t,tim={}):
    toks=re.findall(r"[^\s.,!?;:«»…]+",t.replace("'",'’'))
    e=es([' '.join(toks)])[0].split(' ')
    if len(e)!=len(toks):e=[x.replace(' ','') for x in es(toks)]  # cadangan: per kata
    iso=[x.replace(' ','') for x in es([x for x in toks])];o=[]
    for i,(w,x) in enumerate(zip(toks,e)):
        lia='';
        if i<len(e)-1 and len(x)==len(iso[i])+1 and x[:-1]==iso[i] and x[-1] in 'ztnʁp':lia=x[-1];x=x[:-1]
        elif i<len(e)-1 and x!=iso[i] and x[-1:] in 'ztn' and toks[i].lower() in('un','mon','ton','son','bon','aucun','les','des','mes','tes','ses','nos','vos','leurs','ces','aux'):lia=x[-1];x=x[:-1]
        lw=w.lower();q=tim.get(lw) or bersih(lw)
        if lia and lw not in LIA:lia='';x=iso[i]
        x=q or x
        o.append((suku(x),lia))
    s=''
    for i,(x,l) in enumerate(o):
        if l:s+=x+'.'+l+'‿'
        else:s+=x+(' ' if i<len(o)-1 else '')
    return s
def kata(w):
    m=re.match(r'^(le|la|les|un|une|se) (.+)$',w);l=re.match(r'^(l|s)’(.+)$',w)
    if ' ' in (m[2] if m else l[2] if l else w) or '-' in w:
        r=kalimat(w);return r
    if m:
        x=inti(m[2]);a={'le':'lə','la':'la','les':'le','se':'sə','un':'œ̃','une':'yn'}[m[1]]
        if m[1]=='les' and x[0] in V and not m[2].startswith('h'):return 'le.z‿'+suku(x)
        return a+' '+suku(x)
    if l:return l[1]+'‿'+suku(inti(l[2])) if l[1]=='l' else suku('s'+inti(l[2]))
    return suku(inti(w))
