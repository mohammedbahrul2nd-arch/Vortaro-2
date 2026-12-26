#!/usr/bin/env python3
"""Bangun docs/js/data-fr.js dari tools/fr_src/A1_*.txt (jalankan setelah mengubah sumber)."""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sorot_fres as SF
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,'tools'));import level_baru,konsep_baru
def rd(f):
    # A1_x.txt + A2_x.txt (level kedua) bila ada
    fs=[f]+([f.replace('A1_','A2_')] if f.startswith('A1_') and 'clue' not in f else [])
    return [l.split('|') for g in fs if os.path.exists(os.path.join(R,'tools/fr_src',g)) for l in open(os.path.join(R,'tools/fr_src',g),encoding='utf-8').read().strip().split('\n') if l and l[0]!='#']
rows=[[r[0],[r[1],r[2],f'{r[3]} ({r[4]})',level_baru.level('fr',r[0]),r[6],r[5]]] for r in rd('A1_kosakata.txt')]
level_baru.periksa('fr',[(k,r[0]) for k,r in rows])
X={'n':{},'v':{},'a':{}}
je=lambda x:('j’' if x[0] in 'aàâeéèêiîoôuûh' else 'je ')+x
for w,g,p,ip in rd('A1_nomina.txt'):X['n'][w]=f'{g}. · {p} {ip}'.strip()
for m,f,i,mp,fp,c in rd('A1_sifat.txt'):X['a'][m]=f'f. {f} {i} · jamak {mp}, {fp}'
for v,p,ip,aux,pp,ipp,fu,ifu in rd('A1_kerja.txt'):
    a,b=p.split(','),ip.split(',')
    X['v'][v]='; '.join(f'{je(x) if s=="je" else s+" "+x} /{y}/' for s,x,y in zip(['je','tu','il','nous','vous','ils'],a,b))+f' · passé composé: {aux} + {pp} {ipp} · futur: {je(fu)} {ifu}'
G=[];T={'G':{},'N':{}};cat=''
NG={}
def no(lv):NG[lv]=NG.get(lv,0)+1;return NG[lv]
for lv,l in [(lv,l) for lv in ('A1','A2') if os.path.exists(os.path.join(R,f'tools/fr_src/{lv}_grammar.txt')) for l in open(os.path.join(R,f'tools/fr_src/{lv}_grammar.txt'),encoding='utf-8').read().strip().split('\n')]:
    if l.startswith('# '):cat=l[2:]
    elif l.startswith('! kunci='):n=f'g|fr|{lv}|{l[8:]}';T['G'][n]=T['G'].pop(G[-1][0]);G[-1][0]=n  # judul berubah, ID (judul lama) tetap
    elif l.startswith('= '):
        t,fn,desc,pat,err,forms=l[2:].split('|')
        G.append([f'g|fr|{lv}|{t}','fr',lv,cat,t,desc,pat,[],['Alasan level: '+('grammar dasar A1.' if lv=='A1' else 'A2 (DELF A2). DELF tidak menerbitkan daftar grammar; kartu ini ada di daftar A2 Aix-Marseille, Jenewa, atau CASNAV.')],[err],[x.strip().split('=',1) for x in forms.split(';')],'Penjelasan & Aturan','Keterangan'])
        T['G'][G[-1][0]]=[f'fr-{lv.lower()}-{no(lv):03d}',fn+' pri.core']
    else:
        a,ip,i=l.split('~');G[-1][7].append(f'{a}\n/{ip}/\n{i}')
ids=[v[0] for v in T['G'].values()]
for k,g in enumerate(G):
    same=[ids[j] for j,h in enumerate(G) if h[3]==g[3] and j!=k]
    T['N'][ids[k]]=same[:4]
def gid(p):
    m=[v[0] for k,v in T['G'].items() if k.split('|')[2]=='A1' and k.split('|')[3].startswith(p)];assert len(m)==1,(p,m);return m[0]
RL=[[gid(a),gid(b),ty,n] for a,b,ty,n in (l.split('~') for l in open(os.path.join(R,'tools/fr_src/A1_clue.txt'),encoding='utf-8').read().strip().split('\n'))]
for a,b,ty,n in RL:
    for x,y in((a,b),(b,a)):
        if y not in T['N'][x]:T['N'][x].insert(0,y)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(os.path.join(R,'docs/js/data-fr.js'),'w',encoding='utf-8').write(
"/* Dibuat oleh tools/fr_build.py — jangan diedit langsung */\n"
"D.L.push(['fr','Prancis','#c026d3',0,['A1','A2','B1','B2','C1','C2']]);\n"
f"var DXF={J(X)};\n"
f"var DXT={J(T)};\n"
"if(typeof TX!='undefined'){Object.assign(TX.G,DXT.G);Object.assign(TX.N,DXT.N);TX.R.push(..."+J(RL)+")}\n"
"D.GL.push(['fr','Prancis','#c026d3',['A1','A2','B1','B2','C1','C2']]);\n"
+SF.js('fr',G)+f"D.G.push(...{J(G)});\n"
"(()=>{const M=new Map(D.C.map(c=>[c[0],c]));"+konsep_baru.js([r[0] for r in rows])+"for(const[k,e]of "+J(rows)+"){const c=M.get(k);if(c)(c[3].fr||(c[3].fr=[])).push(e)}})();\n")
