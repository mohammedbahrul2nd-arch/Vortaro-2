import json,re
B,S=json.load(open('/tmp/kerja/b.json'));from collections import defaultdict
best=defaultdict(float)
for k,la,wa,lb,wb,s,t in S:
    for z in((k,la,wa),(k,lb,wb)):best[z]=max(best[z],s)
o=[];ok=0
for k,a,g in B:
    r=[m for m in g if best[(k,m[0],m[5])]<.86 or len(m[2])<=3]
    if all(m[0] in('zh','ja','ko') for m in g):ok+=1;continue
    if not r:ok+=1;continue
    o.append(k+'|'+' '.join((('*' if m in r else '')+m[0]+':'+m[5]).replace(' ','_') for m in g))
print(len(o),ok);open('/tmp/kerja/sus.txt','w').write('\n'.join(o))
