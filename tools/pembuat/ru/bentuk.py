import re,os,json,collections,statistics
from cek import *
V_='аеёиоуыэюя'
def vi(w):  # indeks vokal bertekanan
    if 'ё' in w:return len(re.findall('['+V_+']',w[:w.index('ё')]))
    if "'" in w:return len(re.findall('['+V_+']',w[:w.index("'")].lower()))-1
    return 0
def tek(f,i):  # pasang tekanan di vokal ke-i (negatif = dari belakang)
    f=f.replace("'",'')
    P=[m.start() for m in re.finditer('['+V_+']',f.lower())]
    if len(P)<2 or 'ё' in f:return f
    if i<0:i+=len(P)
    i=min(i,len(P)-1);return f[:P[i]+1]+"'"+f[P[i]+1:]
def parse(w,pos,ok=lambda p:True):
    c=[p for p in M.parse(bare(w).lower()) if p.tag.POS in pos and ok(p) and p.is_known]
    c=c or [p for p in M.parse(bare(w).lower()) if p.tag.POS in pos]
    return c[0] if c else None
def cap(w,f):return f[0].upper()+f[1:] if w[0].isupper() else f
KH={}
if os.path.exists('/tmp/kerja/ru/khusus_.txt'):
    for l in open('/tmp/kerja/ru/khusus_.txt'):
        if '|' in l:a=l.rstrip('\n').split('|');KH[a[0]]=a[1:]
def nom1(w):
    """-> gender, gen, jamak"""
    b=bare(w).lower()
    adj=parse(w,{'ADJF','PRTF'}) if re.search('(ый|ий|ой|ее|ая|ие|ые)$',b) and not parse(w,{'NOUN'}) else None
    p=parse(w,{'NOUN'},lambda p:p.normal_form.replace('ё','е')==yo(b) or 'Pltm' in p.tag or 'nomn' in p.tag)
    i=vi(w)
    if p is None or adj:
        p=adj or parse(w,{'ADJF','PRTF'});g={'masc':'m','femn':'f','neut':'n'}.get(p.tag.gender,'p')
        if 'plur' in p.tag:return 'p',tek(p.inflect({'gent','plur'}).word,i),'-'
        return g,tek(p.inflect({'gent','sing'}).word,i),tek(p.inflect({'nomn','plur'}).word,i)
    if 'Fixd' in p.tag:return {'masc':'m','femn':'f','neut':'n'}.get(p.tag.gender,'n'),'=','='
    if 'Pltm' in p.tag or 'plur' in p.tag and p.word==b and 'sing' not in p.tag:
        x=p.inflect({'gent','plur'});return 'p',tek(x.word,i),'-'
    g={'masc':'m','femn':'f','neut':'n','ms-f':'m'}[p.tag.gender or 'masc']
    a=p.inflect({'gent','sing'}).word;q=p.inflect({'nomn','plur'})
    return g,cap(w,tek(a,i)),(cap(w,tek(q.word,i)) if q else '-')
SG=re.compile('Selalu tunggal')
def nomina(k,w,c):
    if k in KH:return KH[k]
    t=w.split(' ')
    if len(t)==1 and '-' not in w:
        g,a,b=nom1(w)
        if c and SG.search(c):b='-'
        return [g,a,b]
    return None
def adjektiva(k,w,cmp):
    if k in KH:return KH[k]
    p=parse(w,{'ADJF','PRTF'});i=vi(w)
    r=[]
    for G in({'femn','sing','nomn'},{'neut','sing','nomn'},{'plur','nomn'}):r.append(tek(p.inflect(G).word if p.inflect(G) else '?',i))
    return r+[cmp]
def verba(k,w,pair):
    if k in KH:return KH[k]
    w=w.split(' ')[0];b=bare(w);i=vi(w)
    c=[p for p in M.parse(b) if p.tag.POS=='INFN' and p.word==b];c.sort(key=lambda p:p.tag.aspect!='impf');p=c[0]
    asp='n'
    sg1=p.inflect({'pres','1per','sing'} if p.tag.aspect=='impf' else {'futr','1per','sing'}).word
    G=lambda *g:p.inflect(set(g)).word
    T='pres' if p.tag.aspect=='impf' else 'futr'
    f=[G(T,'1per','sing'),G(T,'2per','sing'),G(T,'3per','plur')]
    past=[G('past','masc'),G('past','femn'),G('past','plur')]
    imp=p.inflect({'impr','sing','excl'});imp=imp.word if imp else '-'
    core=re.sub('(ся|сь)$','',b);re_=b.endswith(('ся','сь'))
    j1=re.sub('(ся|сь)$','',f[0]);
    if re.search('[аяеу]ть$',core) and re.search('[аяеу]ю$',j1) and not re.search('(ов|ев)ать$',core):  # -аю
        r=[tek(x,i) for x in f];im=tek(imp,i)
    elif re.search('(ов|ев)ать$',core) and re.search('[ую]ю$',j1):
        nv=len(re.findall('['+V_+']',core));
        if i==nv-1:r=[tek(f[0],i-1),tek(f[1],i-1),tek(f[2],i-1)];im=tek(imp,i-1)
        else:r=[tek(x,i) for x in f];im=tek(imp,i)
    else:
        nv=len(re.findall('['+V_+']',core))
        if i==nv-1:r=[tek(x,i) for x in f];im=tek(imp,i)
        else:r=[tek(x,i) for x in f];im=tek(imp,i)
    return [asp,pair]+r+[tek(x,i) for x in past]+[im]
if __name__=='__main__':
    R=muat();beda=0
    for k,w,p,s,t,c in R:
        r=None
        if k[0]=='N':
            f=nomina(k,w,c)
            if not f:continue
            r=REF['nouns'].get(yo(bare(w)))
            if r and k not in KH:
                lk=[r['sg_gen'],r['pl_nom']] if f[0]!='p' else [r['pl_gen']]
                for a,b in zip(f[1:],lk):
                    if b and a not in('=','-') and bare(yo(a)) and yo(a) not in [yo(z.strip()) for z in re.split('[,/]',b)]:
                        x=[z.strip() for z in re.split('[,/]',b)]
                        if len(re.findall('['+V_+']',b.lower()))>1:print('N',k,w,f,'kamus',r['sg_gen'],r['pl_nom'],r['pl_gen'],r['gender']);break
                if f[0] in 'mfn' and r['gender'] and r['gender']!=f[0]:print('GENDER',k,w,f,r['gender'])
        elif k[0]=='V':
            f=verba(k,w,p);r=REF['verbs'].get(yo(bare(w.split(' ')[0])))
            if r and k not in KH:
                lk=[r['presfut_sg1'],r['presfut_sg2'],r['presfut_pl3'],r['past_m'],r['past_f'],r['past_pl'],r['imperative_sg']]
                bd=[(a,b) for a,b in zip(f[2:],lk) if b and yo(a) not in [yo(z.strip()) for z in re.split('[,/]',b)] and len(re.findall('['+V_+']',b))>1]
                if bd:print('V',k,w,bd)
            elif k not in KH:print('V? tanpa kamus',k,w,f)
            q=REF['verbs'].get(yo(bare(p)))
            if p!='-' and not q:print('PASANGAN?',k,w,p)
            elif p!='-' and yo(q['accented'])!=yo(p) and "'" in p:print('TEKANAN PASANGAN',k,p,q['accented'])
        elif k[0]=='A' and ' ' not in w:
            f=adjektiva(k,w,p);r=REF['adjectives'].get(yo(bare(w)))
            if r and k not in KH:
                lk=[r['decl_f_nom'],r['decl_n_nom'],r['decl_pl_nom'],r['comparative']]
                for a,b in zip(f,lk):
                    if b and a!='-' and yo(a) not in [yo(z.strip()) for z in re.split('[,;/]',b)]:print('A',k,w,f,lk);break
