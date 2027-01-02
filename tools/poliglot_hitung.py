#!/usr/bin/env python3
"""Cari calon kata serumpun antarbahasa untuk «Useful for polyglot» (9.55.0).
  python3 tools/poliglot_hitung.py > /tmp/calon.txt      daftar calon untuk DIBACA, bukan langsung dipasang
Dua kata dibandingkan hanya bila konsepnya sama. Huruf Han: bentuk tradisional sama (zh, ja) atau bunyi Korea dari huruf itu = kata Korea (pip hanja, opencc).
Lainnya: kerangka bunyi yang disamakan (c/k/q, ph/f, v/w, …) lalu jarak suntingan; vokal dihitung lebih ringan daripada konsonan."""
import json,re,sys,unicodedata,itertools
sys.path.insert(0,'/tmp/x')
D=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/docs/database/'
LG='en nl de fr es pt eo ru tr tl ar ja zh ko'.split()
def muat():
    b=json.load(open(D+'bahasa.json'))['baris'];LV={x[0]:x[3] for x in b};W={}
    for l in LG:
        for r in json.load(open(D+f'kosakata/{l}.json'))['baris']:W.setdefault(r[0],{}).setdefault(l,[]).append((r[2],r[3] or '',LV[l].index(r[5])+1))
    return W,{r[0]:r[1] for r in json.load(open(D+'konsep.json'))['baris']}
ART=re.compile(r"^(?:der|die|das|de|het|een|the|to|sich|zich|le|la|les|el|los|las|o|a|os|as|un|une|um|uma|se)\s+|^l[’']",re.I)
def polos(s):return re.sub(r'[\u0300-\u036f]','',unicodedata.normalize('NFD',s))
def inti(l,w):
    w=re.sub(r'[(（].*?[)）]','',w).split('/')[0].split(',')[0].strip();return ART.sub('',w) if l not in('ja','zh','ko','ar','ru','tr','tl','eo') else w
def kunci(l,w,b):
    if l in('ru','ar','ja','ko'):
        w=b.split('·')[-1].strip() if b else w
        if l=='ko':w=w.replace('eo','o').replace('eu','u').replace('ae','e')
        if l=='ja':w=re.sub(r'(?<=[bcdfghjklmnprstvz])u(?=[^aiueo]|$)','',w.lower()).replace('ou','o')
        if l=='ar':w=w.lower().replace('ʿ','').replace('ʾ','')
    w=w.lower()
    if l=='tr':w=w.replace('ç','tch').replace('c','dj').replace('ş','sh').replace('ı','i').replace('ğ','g')
    if l=='eo':w=w.replace('ĉ','tch').replace('ŝ','sh').replace('ĝ','dj').replace('c','ts')
    if l=='ru':w=w.replace('ʹ','')
    w=polos(w.replace('ß','ss').replace('ñ','ny').replace('ø','o'))
    if l=='de':w=re.sub('sch','sh',w)
    w=re.sub(r'[^a-z]','',w);w=re.sub('ph','f',w);w=re.sub('th','t',w);w=re.sub('ck','k',w);w=re.sub('qu','k',w);w=re.sub('c(?=[eiy])','s',w);w=re.sub('tch|ch','c',w) if l!='fr' else re.sub('ch','sh',w)
    w=re.sub('x','ks',w);w=re.sub('sh','s',w);w=re.sub('c','k',w);w=re.sub('[wv]','v',w);w=re.sub('z','s',w);w=re.sub('[yj]','i',w)
    w=re.sub(r'(.)\1+',r'\1',w)
    for l2,e in(('fr','(?:er|ir|re|e|eau)$'),('es','(?:ar|er|ir|o|a|e)$'),('pt','(?:ar|er|ir|o|a|e)$'),('eo','(?:i|o|a|e)$'),('nl','(?:en|e)$'),('de','(?:en|e)$'),('ru','(?:at|it|a|y|o|ii|yi)$'),('tl','(?:o|a)$'),('tr','(?:mak|mek|i)$')):
        if l==l2 and len(re.sub(e,'',w))>=3:w=re.sub(e,'',w)
    return w
V='aeiou'
def jarak(a,b):
    c=lambda x:.45 if x in V else 1
    def g(x,y):
        if x==y:return 0
        if x in V and y in V:return .35
        if x in V or y in V:return 1.3
        for S in('pbf','fv','bv','td','ts','ds','kg','gh','kh','mn','lr','iy'):
            if x in S and y in S:return .55
        return 1.2
    M=[[0]*(len(b)+1) for _ in range(len(a)+1)]
    for i in range(len(a)):M[i+1][0]=M[i][0]+c(a[i])
    for j in range(len(b)):M[0][j+1]=M[0][j]+c(b[j])
    for i,x in enumerate(a):
        for j,y in enumerate(b):M[i+1][j+1]=min(M[i][j+1]+c(x),M[i+1][j]+c(y),M[i][j]+g(x,y))
    t=max(sum(map(c,a)),sum(map(c,b)),1);return 1-M[-1][-1]/t
HAN=re.compile(r'[㐀-鿿]')
SISI=[];SEMUA={}
# huruf yang punya lebih dari satu bacaan Korea
BACA={'車':'차거','樂':'락악낙','數':'수숫','畫':'화획','茶':'차다','臺':'대태','便':'편변','度':'도탁','北':'북배','易':'이역','惡':'악오','復':'복부','省':'성생','殺':'살쇄','切':'절체','說':'설세','更':'경갱','宅':'댁택','金':'금김','見':'견현','行':'행항','降':'강항','識':'식지','讀':'독두','率':'률율솔','葉':'엽섭','糖':'당탕','宿':'숙수'}
def bacaKo(hanja,hh,kw):
    if len(hh)!=len(kw):return 0
    r=hanja.translate(hh,'substitution')
    return all(a==b or b in BACA.get(c,'') for a,b,c in zip(r,kw,hh))
def hitung(batas=.68,maks=2):
    import hanja;from opencc import OpenCC
    s2t,j2t=OpenCC('s2t'),OpenCC('jp2t');VAR=str.maketrans('爲衆裏強説産內戶眞敎敎臺台氷収売画黄歩','為眾裡强說產內戶真教教臺臺冰收賣畫黃步')
    W,K=muat();out=[];SISI.clear();SEMUA.clear()
    for k,X in W.items():
        M=[]
        for l in X:
            seen=set()
            for w,b,v in X[l]:
                w0=inti(l,w)
                if w0 in seen:continue
                seen.add(w0);h=''
                if l=='zh':h=s2t.convert(w0).translate(VAR)
                if l=='ja' and HAN.search(w0):h=j2t.convert(w0).translate(VAR)
                M.append([l,w0,kunci(l,w0,b),h,v,w])
        SEMUA[k]=M
        if min((m[4] for m in M),default=9)>maks:continue
        ind=[x.strip() for x in re.sub(r'\(.*?\)','',K.get(k,'')).split('/')]
        for x in ind:
            if x and ' ' not in x:M.append(['id',x.lower(),kunci('en',x,''),'',0,x])
        n=len(M);P=list(range(n))
        def cari(i):
            while P[i]!=i:i=P[i]
            return i
        for i,j in itertools.combinations(range(n),2):
            a,b=M[i],M[j]
            if a[0]==b[0]:continue
            s=0;t=''
            ha,hb=a[3],b[3]
            if ha and hb:
                xa,xb=''.join(HAN.findall(ha)),''.join(HAN.findall(hb))
                if xa==xb:s,t=1,'han'
            elif {a[0],b[0]}&{'ko'} and (ha or hb):
                kk=a if a[0]=='ko' else b;hh=''.join(HAN.findall(ha or hb));kw=re.sub('(하다|되다|적이다|의|적)$','',kk[1])
                if len(hh)>=1 and hh==re.sub('[^㐀-鿿]','',ha or hb) and kw and bacaKo(hanja,hh,kw):s,t=1,'hanja'
            elif not(a[0] in('zh',) or b[0] in('zh',)):
                if (a[0]=='ja' and ha) or (b[0]=='ja' and hb):continue
                if min(len(a[2]),len(b[2]))<3:
                    s=1 if a[2]==b[2] and len(a[2])>=2 else 0
                else:s=jarak(a[2],b[2])
                if s<batas:continue
                t='bunyi'
            if s:P[cari(i)]=cari(j);SISI.append((k,a,b,round(s,2),t))
        G={}
        for i in range(n):G.setdefault(cari(i),[]).append(M[i])
        for g in G.values():
            if len({m[0] for m in g})>1 and any(m[0]!='id' for m in g):out.append((k,K.get(k,''),g))
    return out
if __name__=='__main__':
    for k,a,g in hitung():print(k+'|'+' '.join(m[0]+':'+m[5] for m in sorted(g,key=lambda m:(LG+['id']).index(m[0]))))
