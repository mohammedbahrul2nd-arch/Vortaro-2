"""Kata Eropa yang bentuknya mirip tetapi konsepnya beda. python3 tools/pembuat/poliglot_silang.py 4 > /tmp/kerja/silang.txt ; baca dua-duanya."""
from poliglot_awal import *
from stem_id import *
# Eropa dan serapan: bentuk mirip, konsep beda
LL='en nl de fr es pt eo ru tr tl ar'.split()
X=[(k,m) for k,m in E if m[0] in LL and len(m[2])>=4 and ' ' not in m[1] and '-' not in m[1]]
B=collections.defaultdict(list)
for i,(k,m) in enumerate(X):B[re.sub('[aeiou]','',m[2])[:3]].append(i)
kl=collections.defaultdict(set)
for k,m in E:kl[(m[0],m[1].lower())].add(k)
S=[];F=[]
for g in B.values():
    for i,j in itertools.combinations(g,2):
        (k,a),(q,b)=X[i],X[j]
        if k==q or a[0]==b[0] or min(a[4],b[4])>LV or max(a[4],b[4])<LV:continue
        if a[2][0]!=b[2][0] and not(a[2][0] in 'aeiou' and b[2][0] in 'aeiou'):continue
        if kl[(a[0],a[1].lower())]&kl[(b[0],b[1].lower())] or tt(a,b):continue
        s=H.jarak(a[2],b[2])
        if s<.72:continue
        if sama(ID[k],ID[q]):S.append((s,k,a,q,b))
        elif s>=.84:F.append((s,k,a,q,b))
if __name__=='__main__':
    print('## seakar (setara.txt)',len(S))
    for s,k,a,q,b in sorted(S,key=lambda x:x[1]):print(f'{a[0]}:{k}>{a[5]} ; {b[0]}:{q}>{b[5]}   # {ID[k][:20]} / {ID[q][:20]}')
    print('## calon kawan palsu (palsu.txt)',len(F))
    for s,k,a,q,b in F:
        if s>=.9 and len(a[2])>4:print(f'{a[0]}:{a[5]}={ID[k][:25]} ; {b[0]}:{b[5]}={ID[q][:25]}')
