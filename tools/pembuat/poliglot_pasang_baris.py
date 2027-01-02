"""Menambah baris atau kode ke kelompok grammar.txt yang sudah ada (/tmp/kerja/baris_baru.txt) dan menempelkan kelompok baru (/tmp/kerja/grammar_dalam.txt)."""
import json,re
T=__import__('os').path.abspath(__file__).rsplit('tools/',1)[0];F=T+'tools/poliglot/grammar.txt'
L=open(F).read().rstrip('\n').split('\n');G=[];cur=None
for x in L:
    if x.startswith('## '):cur=[x];G.append(cur)
    elif cur:cur.append(x)
    else:G.append([x]);cur=None
Q={g[0][3:].split('|')[0]:g for g in G if g[0].startswith('## ')}
t=None;n=0
for x in open('/tmp/kerja/baris_baru.txt'):
    x=x.rstrip()
    if x[:3]=='## ':t=Q.get(x[3:]);t or print('judul?',x);continue
    i=next((i for i,y in enumerate(t) if y.startswith(x[:3])),None)
    if i is None:t.append(x);n+=1
    else:
        h,_,r=t[i].partition('=');k=[z for z in h[3:].split(',') if z]+[z for z in x.split('=')[0][3:].split(',') if z and z not in h];t[i]=x[:3]+','.join(k)+'='+r


open(F,'w').write('\n'.join('\n'.join(g) for g in G)+'\n'+open('/tmp/kerja/grammar_dalam.txt').read());print(n)
