import re,sys,json
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));import poliglot_hitung as H
W,K=H.muat();P=lambda s:H.polos(s).lower().replace('ß','ss')
N={}
for k,X in W.items():
    for l,M in X.items():
        for w,b,v in M:N.setdefault((l,H.inti(l,w).lower()),(w,v));N.setdefault((l,'~'+P(H.inti(l,w))),(w,v));N.setdefault((l,w.lower()),(w,v))
ada=set()
for x in open(__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/tools/poliglot/palsu.txt'):
    if x[0]=='#':continue
    s=[(y.strip().split('=')[0].split(':',1)[0],P(H.inti(*y.strip().split('=')[0].split(':',1)))) for y in x.split('|')[0].split(' ; ')]
    for a in s:
        for b in s:ada.add((a,b))
o=[];h=0;tak=[]
for x in open('/tmp/kerja/palsu_baru.txt'):
    x=x.rstrip('\n');A=[]
    for y in x.split(' ; '):
        lw,_,a=y.partition('=');l,w=lw.split(':',1)
        if a=='x' or l not in H.LG+['id']:continue
        if l=='id':A.append((l,w,a,0));continue
        z=N.get((l,w.lower())) or N.get((l,'~'+P(w)))
        if not z:tak.append(lw);continue
        A.append((l,z[0].replace('\u0301',''),a,z[1]))
    if len(A)<2:continue
    asing=[a for a in A if a[0]!='id'];
    if len({re.sub(r',.*','',a[2]) for a in A})<2:tak.append('SAMA '+x);continue
    s=[(a[0],P(H.inti(a[0],a[1]))) for a in A]
    if all((a,b) in ada for a in s for b in s if a!=b):h+=1;continue
    for a in s:
        for b in s:ada.add((a,b))
    o.append(' ; '.join(f'{a[0]}:{a[1]}={a[2]}' for a in A))
print(len(o),'sudah ada',h,'tak ketemu',tak)
open('/tmp/kerja/palsu_ok.txt','w').write('\n'.join(o)+'\n')
