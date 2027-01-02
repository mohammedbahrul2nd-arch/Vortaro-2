import json,re,statistics,glob,sys
G,lev,kata=json.load(open('/tmp/kerja/gap.json'))
D=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/docs/database/'
ex=json.load(open(D+'kosakata/pt.json'))['baris'];kn={r[0]:r[1] for r in json.load(open(D+'konsep.json'))['baris']}
W={r[2].lower():r for r in ex};S={re.sub(r' \([^)]*\)$','',r[4]) for r in ex};T={r[0] for r in ex};AR={}
for r in ex:AR.setdefault(r[0][2:].lower(),[]).append(r)
JM=dict(l.rstrip('\n').split('|') for l in open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/pt_jamak.txt'))
def jm(w):
    a,_,x=w.partition(' ')
    if w in JM:return JM[w]
    if a in('os','as'):return 'tanpa tunggal'
    a2={'o':'os','a':'as','um':'uns'}[a];k=x.split(' ')
    def p(z):
        if '-' in z:raise Exception(w)
        if re.search('[aeiouáéíóúâêôãw]$',z) and not z.endswith('ão'):return z+'s'
        if z.endswith('ão'):return z[:-2]+'ões'
        if z.endswith('m'):return z[:-1]+'ns'
        if z.endswith('al') or z.endswith('ul') or z.endswith('ol'):return z[:-1]+'is' if z[-2] in 'au' else z[:-2]+'óis'
        if z.endswith('el'):return z[:-2]+'éis'
        if z.endswith('il'):return z[:-1]+'s'
        if z[-1] in 'rzns' or z.endswith('ês'):return {'ês':z[:-2]+'eses'}.get(z[-2:],z+'es')
        return z+'s'
    k[0]=p(k[0]);return a2+' '+' '.join(k)
L=['A1','A2','B1','B2','C1','C2'];out=[];N=[];A=[];V=[];bu=[];w2=set();kon=set()
def plA(z):
    if z.endswith('ável') or z.endswith('ível'):return z[:-2]+'eis'
    if z=='ágil':return 'ágeis'
    if z=='frágil':return 'frágeis'
    if z in('infantil','inútil'):return {'infantil':'infantis','inútil':'inúteis'}[z]
    if z.endswith('al'):return z[:-1]+'is'
    if z.endswith('ês'):return z[:-2]+'eses'
    if z.endswith('r'):return z+'es'
    return z+'s'
for f in sorted(glob.glob('/tmp/kerja/pt/*.txt')):
    for l in open(f):
        l=l.rstrip('\n')
        if not l:continue
        if l[0]=='#':p=l[1];continue
        a=l.split('|');c=p+':'+a[0]
        if c not in kn:bu.append(('takada',c));continue
        w,_,fem=a[1].partition(';');cl=a[4] if len(a)>4 else ''
        if c in T or c in kon:bu.append(('terisi',c,w));continue
        if w.lower() in W or w.lower() in w2:bu.append(('kata',c,w,W.get(w.lower(),['?'])[0]));continue
        if a[2] in S:bu.append(('kal',c,a[2]));continue
        kw=a[0].lower()
        if kw in AR and not cl:bu.append(('arti',c,w,[(r[0],r[2],r[6]) for r in AR[kw]]));continue
        m=statistics.median(lev[c].values());out.append('|'.join([c,w,a[2],a[3],cl,L[min(3,max(0,int(m+.5)-1))]]));w2.add(w.lower());kon.add(c)
        if p=='N':N.append(w+'|'+jm(w))
        if p=='A' and ' ' not in w:
            fe=fem or w;pl={'mal-educado':'mal-educados'}.get(w,plA(w));A.append('|'.join([w,fe,pl,plA(fe)]))
        if p=='V' and ' ' not in w:V.append(w)
if __name__=='__main__':
    from collections import Counter
    print(len(out),Counter(x.split('|')[5] for x in out),Counter(b[0] for b in bu))
    for b in bu:print(b)
