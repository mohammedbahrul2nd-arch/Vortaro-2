#!/usr/bin/env python3
"""Bangun docs/js/data-es.js dari tools/es_src/A1_*.txt (jalankan setelah mengubah sumber)."""
import os,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda f:[l.split('|') for l in open(os.path.join(R,'tools/es_src',f),encoding='utf-8').read().strip().split('\n')]
PINDAH=set(open(os.path.join(R,'tools/es_src/A2_pindah.txt'),encoding='utf-8').read().strip().split('\n'))
# urutan baris A1 dipertahankan (indeks kartu SRS tetap); A2 ditambahkan di akhir
rows=[[r[0],[r[1],r[2],f'{r[3]} ({r[4]})','A2' if lv=='A2' or r[1] in PINDAH else 'A1',r[5]]] for lv in ('A1','A2') for r in rd(lv+'_kosakata.txt')]
X={'n':{},'v':{},'a':{}}
for w,g,p in rd('A1_nomina.txt')+rd('A2_nomina.txt'):X['n'][w]=f'{g}. · {p}'
for m,f,mp,fp in rd('A1_sifat.txt')+rd('A2_sifat.txt'):X['a'][m]=f'f. {f} · jamak {mp}, {fp}'
S=['yo','tú','él/ella','nosotros','ellos/ustedes']
for v,p,pt,pp in rd('A1_kerja.txt')+rd('A2_kerja.txt'):
    j=lambda s:'; '.join(f'{a} {b}' for a,b in zip(S,s.split(',')))
    X['v'][v]=f'presente: {j(p)} · pretérito: {j(pt)} · participio: {pp}'
G=[];T={'G':{},'N':{}};cat=''
for l in open(os.path.join(R,'tools/es_src/A1_grammar.txt'),encoding='utf-8').read().strip().split('\n'):
    if l.startswith('# '):cat=l[2:]
    elif l.startswith('= '):
        t,fn,desc,pat,err,forms=l[2:].split('|')
        G.append([f'g|es|A1|{t}','es','A1',cat,t,desc,pat,[],['Alasan level: grammar dasar A1.'],[err],[x.strip().split('=',1) for x in forms.split(';')],'Penjelasan & Aturan','Keterangan'])
        T['G'][G[-1][0]]=[f'es-a1-{len(G):03d}',fn+' pri.core']
    else:
        a,i=l.split('~');G[-1][7].append(f'{a}\n{i}')
ids=[v[0] for v in T['G'].values()]
for k,g in enumerate(G):T['N'][ids[k]]=[ids[j] for j,h in enumerate(G) if h[3]==g[3] and j!=k][:4]
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(os.path.join(R,'docs/js/data-es.js'),'w',encoding='utf-8').write(
"/* Dibuat oleh tools/es_build.py — jangan diedit langsung */\n"
"D.L.push(['es','Spanyol (Meksiko)','#a16207',0,['A1','A2','B1','B2','C1','C2']]);\n"
f"var DXS={J(X)};\n"
f"var DXST={J(T)};\n"
"if(typeof TX!='undefined'){Object.assign(TX.G,DXST.G);Object.assign(TX.N,DXST.N)}\n"
"D.GL.push(['es','Spanyol (Meksiko)','#a16207',['A1','A2','B1','B2','C1','C2']]);\n"
f"D.G.push(...{J(G)});\n"
"(()=>{const M=new Map(D.C.map(c=>[c[0],c]));for(const[k,e]of "+J(rows)+"){const c=M.get(k);if(c)(c[3].es||(c[3].es=[])).push(e)}})();\n")
