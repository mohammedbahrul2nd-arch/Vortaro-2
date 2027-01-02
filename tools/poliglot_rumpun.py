#!/usr/bin/env python3
"""Kata serumpun Jermanik yang bunyinya sudah jauh, dicari lewat susunannya: awalan + akar + akhiran (verschreiben, voorschrijven tidak; vorschreiben, voorschrijven ya).
   python3 tools/poliglot_rumpun.py <folder keluaran>   -> jer_sama.txt (konsep sama, belum sekelompok), jer_beda.txt (konsep lain, untuk DIBACA)
Akar ditulis tangan di tools/poliglot/jermanik.txt. Dua kata cocok hanya bila seluruh potongannya sama; kata berisi satu akar saja juga ikut."""
import json,re,sys,os
from collections import defaultdict
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';D=R+'docs/database/'
AW=[('ver','ver','for'),('be','be','be'),('ent,emp','ont',''),('miss,miß','mis','mis'),('vor','voor','fore'),('nach','na','after'),('aus','uit','out'),('auf','op','up'),('ein','in','in'),('mit','mee,mede','along'),('weg','weg','away'),('hin','heen',''),('ab','af','off'),('an','aan','on'),('um','om',''),('zu','toe','to'),('durch','door','through'),('unter','onder','under'),('über','over','over'),('wider','weder',''),('wieder','weer,her','again'),('zurück','terug','back'),('zusammen','samen','together'),('fort','voort','forth'),('hinter','achter','behind'),('entgegen','tegemoet',''),('voraus','vooruit','ahead'),('vorbei','voorbij','by'),('ge','ge',''),('un','on','un'),('er','er',''),('zer','',''),('nieder','neer','down'),('bei','bij','by'),('her','her',''),('ur','oer,oor',''),('innen','binnen','inside'),('außen','buiten','outside'),('haupt','hoofd','head'),('in','in','in')]
AK=[('ung','ing','ing'),('heit,keit,igkeit','heid','hood,ness'),('lich','lijk','ly'),('ig','ig','y'),('isch','isch,s','ish'),('schaft','schap','ship'),('los','loos','less'),('bar','baar','able'),('sam','zaam','some'),('er','er,aar,el','er'),('nis','nis,enis','ness'),('tum','dom','dom'),('haft','achtig',''),('voll','vol','ful'),('chen,lein','je,tje,pje',''),('er+in','ster',''),('mann','man','man'),('t,te','te,t','th')]
def akar():
    M=[defaultdict(set),defaultdict(set),defaultdict(set)]
    for n,x in enumerate(open(R+'tools/poliglot/jermanik.txt',encoding='utf8')):
        x=x.strip()
        if not x or x[0]=='#':continue
        a=x.split('=')+['','']
        for i in range(3):
            for w in a[i].split(','):
                w=w.strip('_ ')
                if w:M[i][w].add('r'+a[0].split(',')[0])
    for J,S in(('p',AW),('s',AK)):
        for n,t in enumerate(S):
            for i in range(3):
                for w in t[i].split(','):
                    if w:M[i][J+'#'+w].add(J+str(n))
    return M
def varnl(w):
    """huruf Belanda: schrijven/schrijf, reizen/reis, maken/maak, hakken/hak"""
    o={w}
    if w.endswith('v'):o.add(w[:-1]+'f')
    if w.endswith('z'):o.add(w[:-1]+'s')
    if len(w)>2 and w[-1]==w[-2] and w[-1] not in 'aeiou':o.add(w[:-1])
    for q in list(o):
        m=re.search(r'([aeou])([bcdfgklmnprstvzh])$',q)
        if m and not re.search(r'[aeiou][aeou][a-z]$',q):o.add(q[:m.start()]+m[1]*2+m[2])
    return o
class C:
    def __init__(s):s.M=akar();s.c={}
    def pot(s,i,w):
        """semua cara memotong w menjadi potongan yang dikenal"""
        k=(i,w)
        if k in s.c:return s.c[k]
        M=s.M[i];H=set()
        def f(r,T,ada):
            if len(H)>12:return
            if not r or ada and r in('e','n','en','s','es','er','t'):H.add(T);return
            for n in range(1,len(r)+1):
                p,q=r[:n],r[n:]
                if not ada and q:
                    for x in M.get('p#'+p,()):f(q,T+(x,),False)
                for v in(varnl(p) if i==1 else {p}):
                    if len(v)>1:
                        for x in M.get(v,()):
                            f(q,T+(x,),True)
                            for h in('s','es','en','n','e'):
                                if q.startswith(h) and len(q)>len(h)+1:f(q[len(h):],T+(x,),True)
                if ada:
                    for x in M.get('s#'+p,()):f(q,T+(x,),True)
        f(w,(),False);s.c[k]=H;return H
def bersih(l,w,p):
    w=re.sub(r'\(.*?\)|\+.*','',w).split('/')[0].strip();t=[x for x in w.split() if x.lower() not in('der','die','das','de','het','sich','zich','to','the','a')]
    if not t or len(t)>(2 if l=='en' else 1):return ''
    if l=='en':
        if p=='V' and len(t)==2:return t[1]+t[0]
        return t[0] if len(t)==1 else ''
    w=t[0].lower()
    if p=='V':w=re.sub(r'(ieren|eren)$','',w) if 0 else re.sub(r'(?<=[lr])n$|en$|n$','',w)
    return w
def main(out):
    L=['de','nl','en'];c=C();I=[defaultdict(list) for _ in L];A={x[0]:x[1] for x in json.load(open(D+'konsep.json'))['baris']}
    P=json.load(open(D+'poliglot.json'))['tabel']['kata']['baris'];G=defaultdict(set)
    for n,r in enumerate(P):
        for a in r[2]:G[(a[0],a[1])].add(n)
    n=0
    for i,l in enumerate(L):
        for x in json.load(open(D+f'kosakata/{l}.json'))['baris']:
            p=x[0][0];w=bersih(l,x[2],p)
            if not w:continue
            for T in c.pot(i,w):
                if any(t[0]=='r' for t in T):I[i][('V' if p=='V' else 'X',T)].append((x[0],x[2],x[5]))
        print(l,sum(map(len,I[i].values())))
    S=set();B=set()
    for a,b in((0,1),(0,2),(1,2)):
        for T,X in I[a].items():
            for k,w,v in X:
                for k2,w2,v2 in I[b].get(T,()):
                    if G[(L[a],w)]&G[(L[b],w2)]:continue
                    (S if k==k2 else B).add((k,A[k],L[a]+':'+w,k2,A[k2],L[b]+':'+w2,'+'.join(T[1])))
    os.makedirs(out,exist_ok=True)
    open(out+'/jer_sama.txt','w').write('\n'.join(sorted(f'{k}|{w} ; {z}\t{t}' for k,_,w,_,_,z,t in S))+'\n')
    open(out+'/jer_beda.txt','w').write('\n'.join(sorted(f'{w}\t{z}\t{a}\t{b}\t{k}\t{q}' for k,a,w,q,b,z,t in B))+'\n');print('sama',len(S),'beda',len(B))
if __name__=='__main__':main(sys.argv[1])
