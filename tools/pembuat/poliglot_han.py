"""Huruf Han sama di zh dan ja tetapi tercatat di konsep berbeda. python3 tools/pembuat/poliglot_han.py 4
Artinya sama (beda jenis kata saja) -> baris siap pakai untuk setara.txt; artinya lain -> tulis di palsu.txt."""
import sys,os,collections;T=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,T);import poliglot_hitung as H
LV=int(sys.argv[1]);W,K=H.muat();H.hitung(maks=LV);F=collections.defaultdict(list)
L=open(T+'/poliglot/setara.txt').read()+open(T+'/poliglot/palsu.txt').read()
for k,M in H.SEMUA.items():
    for m in M:
        if m[0] in('zh','ja') and m[3]:F[''.join(H.HAN.findall(m[3]))].append((m[0],k,m[5],m[4]))
for h,M in F.items():
    z=[m for m in M if m[0]=='zh'];j=[m for m in M if m[0]=='ja']
    if len(h)<2 or not z or not j or {m[1] for m in z}&{m[1] for m in j}:continue
    if min(m[3] for m in M)>LV or max(min(m[3] for m in z),min(m[3] for m in j))<LV:continue
    if f'>{z[0][2]}' in L and f'>{j[0][2]}' in L or f'zh:{z[0][2]}=' in L and f'ja:{j[0][2]}=' in L:continue
    print(f'zh:{z[0][1]}>{z[0][2]} ; ja:{j[0][1]}>{j[0][2]}')
