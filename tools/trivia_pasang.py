"""Memasang tools/trivia_lencana.txt ke docs/js/lencana.js (const TR). python3 tools/trivia_pasang.py [--cek]"""
import json,os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');t={}
for b in open(R+'/tools/trivia_lencana.txt',encoding='utf8'):
    b=b.strip()
    if not b or b[0]=='#':continue
    k,v=b.split(' = ',1);assert k not in t,'dobel '+k;t[k]=[x.strip() for x in v.split(' || ')];assert all(len(x)<190 for x in t[k]),(k,'terlalu panjang')
p=R+'/docs/js/lencana.js';s=open(p,encoding='utf8').read();n=re.sub(r'const TR=\{.*\};/\*TR\*/',lambda m:'const TR='+json.dumps(t,ensure_ascii=False,separators=(',',':'))+';/*TR*/',s)
assert '/*TR*/' in s
if '--cek' in sys.argv:assert n==s,'trivia belum dipasang'
else:open(p,'w',encoding='utf8').write(n)
print(len(t),'lencana bertrivia,',sum(map(len,t.values())),'trivia')
