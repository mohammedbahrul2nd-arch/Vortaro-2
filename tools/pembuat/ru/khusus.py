from bentuk import *
R=muat();o=[];lihat=[]
SK={'N:jalan buntu',"N:pramugara",'V:mengukir','V:mencerminkan','N:amatir','N:bikini'}
pil=lambda z,f:[x.strip() for x in re.split('[,/]+',z)][0]
for k,w,p,s,t,c in R:
    if k[0]=='N' and ' ' not in w and '-' not in w:
        f=nomina(k,w,c);r=REF['nouns'].get(yo(bare(w)))
        if not r:lihat.append((w,f[1],f[2]));continue
        if k in SK:continue
        g=[pil(r['sg_gen'],0),pil(r['pl_nom'],0)]
        if f[0]=='p':
            if r['pl_gen'] and yo(f[1])!=yo(pil(r['pl_gen'],0)):o.append('|'.join([k,'p',pil(r['pl_gen'],0),'-']))
        elif yo(f[1])!=yo(g[0]) and g[0] or f[2] not in('-','=') and g[1] and yo(f[2])!=yo(g[1]):
            if f[1]=='=':continue
            o.append('|'.join([k,f[0],g[0] or f[1],'-' if f[2]=='-' else g[1] or f[2]]))
    if k[0]=='V':
        f=verba(k,w,p);r=REF['verbs'].get(yo(bare(w.split(' ')[0])))
        if not r or k in SK:lihat.append((w,f));continue
        lk=[pil(r[x] or '',0) for x in('presfut_sg1','presfut_sg2','presfut_pl3','past_m','past_f','past_pl','imperative_sg')]
        n=[b if b and yo(a)!=yo(b) else a for a,b in zip(f[2:],lk)]
        if n!=f[2:]:o.append('|'.join([k]+f[:2]+n))
o+=['N:jalan buntu|m|тупика\'|тупики\'','N:landak|m|ежа\'|ежи\'','N:memar|m|синяка\'|синяки\'']
d={}
for x in o:d.setdefault(x.split('|')[0],x)
open('khusus_.txt','w').write('\n'.join(d.values())+'\n')
print(len(d));print('\n'.join(x for x in d.values() if x[0]=='V'));print(lihat)
