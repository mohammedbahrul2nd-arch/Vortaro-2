"""Cocokkan bentuk Rusia (bentuk_{n,v,a}.txt) dengan kamus pymorphy3. Tekanan TIDAK diperiksa kebenarannya."""
import collections,os,re,pymorphy3
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(os.path.join(R,'tools','ru_src'))
m=pymorphy3.MorphAnalyzer()
words=collections.defaultdict(set)
for l in [x for f in ('A1_kosakata.txt','A1_tambahan.txt','A2_kosakata.txt') if os.path.exists(f) for x in open(f,encoding='utf8')]:
    if not l.startswith('#'):
        p=l.split('|');words[p[0][0]].add(p[1].replace('\u0301',''))
def strip(s):return s.replace("'",'')
def yo(s):return s.replace('ё','е')
def forms(w,need):
    out=set()
    for p in m.parse(w):
        if p.normal_form.replace('ё','е')!=yo(w) and yo(p.word)!=yo(w):continue
        for f in p.lexeme:
            if need<=f.tag.grammemes:out.add(yo(f.word))
    return out
N={}
for l in open('bentuk_n.txt',encoding='utf8'):
    p=l.rstrip('\n').split('|');assert len(p)==4,l;assert p[0] not in N,l;N[p[0]]=p
print('nomina tanpa entri',words['N']-set(N),'berlebih',set(N)-words['N'])
for w,(_,g,gen,pl) in N.items():
    if ' ' in w or g=='x':continue
    if g in'mfn':
        tags={f'{p.tag.gender}' for p in m.parse(w) if p.tag.POS=='NOUN' and yo(p.normal_form)==yo(w)}
        gg={'m':'masc','f':'femn','n':'neut'}[g]
        if tags and gg not in tags:print('GENDER',w,g,tags)
    if gen not in('=','') :
        F=forms(w,{'gent','plur'} if g=='p' else {'gent','sing'})
        if F and yo(strip(gen)) not in F:print('GEN',w,gen,F)
    if pl not in('=','-',''):
        F=forms(w,{'nomn','plur'})
        if F and yo(strip(pl)) not in F:print('PL',w,pl,F)
# tekanan: tiap kata bersuku >=2 wajib bertanda
import re
for w,p in N.items():
    for f in p[2:]:
        for t in f.split():
            if len(re.findall('[аеёиоуыэюя]',t))>1 and "'" not in t and 'ё' not in t and t not in('фри',):print('TEKANAN',w,f)
seen=set();V={}
for l in open('bentuk_v.txt',encoding='utf8'):
    p=l.rstrip('\n').split('|');assert len(p)==10,l;assert p[0] not in V;V[p[0]]=p
base={w.split()[0] if w.split()[0] in V else w for w in words['V']|{'учить наизусть','хотеть пить'}}
print('tanpa bentuk',base-set(V));print('tak terpakai',set(V)-base)
def c(s):return s.split(' (')[0].replace("'",'').replace('ё','е')
for w,p in V.items():
    P=[x for x in m.parse(w) if x.tag.POS=='INFN']
    if not P:print('bukan infinitif',w);continue
    F=set();asp=set()
    for x in P:
        asp.add(x.tag.aspect)
        for f in x.lexeme:F.add(f.word.replace('ё','е'))
    for f in p[3:]:
        if f!='-' and c(f) not in F:print('BENTUK',w,f)
    if {'n':'impf','s':'perf'}[p[1]] not in asp:print('ASPEK',w,asp)
    if p[2]!='-':
        a={x.tag.aspect for x in m.parse(c(p[2])) if x.tag.POS=='INFN'}
        if not m.word_is_known(c(p[2])) or ('perf' if p[1]=='n' else 'impf') not in a:print('PASANGAN',w,p[2],a)
    for f in p[2:]:
        if len(re.findall('[аеёиоуыэюя]',f.split(' (')[0]))>1 and "'" not in f and 'ё' not in f:print('TEKANAN',w,f)
A={}
for l in open('bentuk_a.txt',encoding='utf8'):
    p=l.rstrip('\n').split('|');assert len(p)==5,l;A[p[0]]=p
print('tanpa bentuk',words['A']-set(A));print('tak terpakai',set(A)-words['A'])
for w,p in A.items():
    for f,need in zip(p[1:4],({'femn','nomn','sing'},{'neut','nomn','sing'},{'nomn','plur'})):
        F=forms(w,need)
        if yo(strip(f)) not in F:print('BENTUK',w,f,F)
    if p[4]!='-':
        F=forms(w,{'COMP'})
        if yo(strip(p[4])) not in F:print('KOMP',w,p[4],F)
