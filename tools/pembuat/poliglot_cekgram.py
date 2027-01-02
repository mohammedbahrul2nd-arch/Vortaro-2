"""Periksa kode kartu dan format tools/poliglot/grammar.txt"""
import json,re,os;T=os.path.abspath(__file__).rsplit('/tools/',1)[0]
K={}
for l in 'en nl de fr es pt eo ru tr tl ar ja zh ko'.split():
    K[l]={x[12] for x in json.load(open(f'{T}/docs/database/grammar/{l}.json'))['baris']}
n=0
for i,x in enumerate(open(T+'/tools/poliglot/grammar.txt'),1):
    x=x.rstrip('\n')
    if not x or x[0]=='#' and x[1]!='#':continue
    if x[:2]=='##':
        n+=1
        if x.count('|')!=2:print(i,'kolom',x)
        continue
    m=re.match(r'^([a-z]{2}):([^=]*)=(.+)\|(.+)$',x)
    if not m:print(i,'format',x);continue
    for c in filter(None,m[2].split(',')):
        if f'{m[1]}-{c}' not in K[m[1]] and '..' not in c:print(i,'kode',m[1],c)
print(n,'kelompok')
