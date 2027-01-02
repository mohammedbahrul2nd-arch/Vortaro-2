from bentuk import *
import bentuk,csv
def frasa(k,w):
    if k in KH:return KH[k]
    t=w.split(' ')
    if len(t)==1:return None
    n=parse(t[1],{'NOUN'})
    a=parse(t[0],{'ADJF','PRTF'},lambda p:'nomn' in p.tag)
    if len(t)==2 and a and n and re.search('(ый|ий|ой|ая|яя|ое|ее|ые|ие)$',bare(t[0]).lower()):
        g,x,y=nom1(t[1]);i=vi(t[0]);T={'m':'masc','f':'femn','n':'neut'}.get(g)
        A=a if 'plur' not in a.tag else a
        e='nada'
        if g=='p':return ['p',tek(a.inflect({'gent','plur'}).word,i)+' '+x,'-']
        return [g,cap(w,tek(a.inflect({T,'gent','sing'}).word,i))+' '+x,(cap(w,tek(a.inflect({'nomn','plur'}).word,i))+' '+y) if y!='-' else '-']
    g,x,y=nom1(t[0]);r=' '+' '.join(t[1:]);return [g,x+r,y+r if y!='-' else '-']
L=['','A1','A2','B1','B2']
lev=json.load(open('/tmp/kerja/gap.json'))[1];R=muat();out=[]
for r in R:
    k,w=r[0],r[1];c=statistics.median(lev[k].values()) if k in lev else 3;kl=KL.get(yo(bare(w).lower()))
    g=c if kl is None else (2*c+kl)/3;out.append((g,kl,r))
keep=sorted(out,key=lambda x:x[0])[:1000];ids={id(x[2]) for x in keep}
print('dibuang',[x[2][0] for x in out if id(x[2]) not in ids])
import os
os.makedirs('o',exist_ok=True);f={n:open('o/'+n+'.txt','w') for n in('ru','ru_bentuk_n','ru_bentuk_v','ru_bentuk_a')};ct=collections.Counter();kk=0
for g,kl,(k,w,p,s,t,c) in out:
    if not any(x[2][0]==k for x in keep):continue
    lv=L[max(1,min(4,int(g+.5)))];ct[lv]+=1;kk+=kl is not None
    u=re.sub("(["+VO+VO.upper()+"])'",r'\1'+ST,w) if len(re.findall('['+VO+']',w.lower()))>1 else w.replace("'",'')
    u=u.replace("'",'')
    f['ru'].write('|'.join([k,u,s,t,c,lv])+'\n');b=bare(w)
    if k[0]=='N':
        z=nomina(k,w,c) or frasa(k,w)
        if z:f['ru_bentuk_n'].write('|'.join([b]+list(z))+'\n')
    elif k[0]=='V':f['ru_bentuk_v'].write('|'.join([b.split(' ')[0]]+verba(k,w,p))+'\n')
    elif k[0]=='A' and ' ' not in w:f['ru_bentuk_a'].write('|'.join([b]+adjektiva(k,w,p))+'\n')
for x in f.values():x.close()
print(ct,'Kelly',kk)
