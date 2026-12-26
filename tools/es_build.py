#!/usr/bin/env python3
"""Bangun docs/js/data-es.js dari tools/es_src/A1_*.txt (jalankan setelah mengubah sumber)."""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sorot_fres as SF
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,'tools'));import level_baru,konsep_baru
def rd(f):
    # A1_x.txt + A2_x.txt (level kedua) bila ada
    fs=[f]+([f.replace('A1_','A2_')] if f.startswith('A1_') and 'clue' not in f else [])
    return [l.split('|') for g in fs if os.path.exists(os.path.join(R,'tools/es_src',g)) for l in open(os.path.join(R,'tools/es_src',g),encoding='utf-8').read().strip().split('\n') if l and l[0]!='#']
rows=[[r[0],[r[1],r[2],f'{r[3]} ({r[4]})',level_baru.level('es',r[0]),r[5]]] for r in rd('A1_kosakata.txt')]
level_baru.periksa('es',[(k,r[0]) for k,r in rows])
X={'n':{},'v':{},'a':{}}
for w,g,p in rd('A1_nomina.txt'):X['n'][w]=f'{g}. · {p}'
for m,f,mp,fp in rd('A1_sifat.txt'):X['a'][m]=f'f. {f} · jamak {mp}, {fp}'
S=['yo','tú','él/ella','nosotros','ellos/ustedes']
for v,p,pt,pp in rd('A1_kerja.txt'):
    j=lambda s:'; '.join(f'{a} {b}' for a,b in zip(S,s.split(',')))
    X['v'][v]=f'presente: {j(p)} · pretérito: {j(pt)} · participio: {pp}'
# Kartu di luar silabus A1; ID kartu TETAP (memuat |A1|) agar progres tidak hilang
KE_A2={'estar + gerundio: sedang','más … que, menos … que'}
G=[];T={'G':{},'N':{}};cat=''
NG={}
def no(lv):NG[lv]=NG.get(lv,0)+1;return NG[lv]
for lv,l in [(lv,l) for lv in ('A1','A2') if os.path.exists(os.path.join(R,f'tools/es_src/{lv}_grammar.txt')) for l in open(os.path.join(R,f'tools/es_src/{lv}_grammar.txt'),encoding='utf-8').read().strip().split('\n')]:
    if l.startswith('# '):cat=l[2:]
    elif l.startswith('! kunci='):n=f'g|es|{lv}|{l[8:]}';T['G'][n]=T['G'].pop(G[-1][0]);G[-1][0]=n  # judul berubah, ID (judul lama) tetap
    elif l.startswith('= '):
        t,fn,desc,pat,err,forms=l[2:].split('|')
        G.append([f'g|es|{lv}|{t}','es','A2' if t in KE_A2 else lv,cat,t,desc,pat,[],['Alasan level: '+('perluasan A2.' if t in KE_A2 else 'grammar dasar A1.' if lv=='A1' else 'A2 (DELE A2), dicocokkan dengan Plan Curricular Instituto Cervantes dan program A2 UCM.')],[err],[x.strip().split('=',1) for x in forms.split(';')],'Penjelasan & Aturan','Keterangan'])
        T['G'][G[-1][0]]=[f'es-{lv.lower()}-{no(lv):03d}',fn+' pri.core']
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
+SF.js('es',G)+f"D.G.push(...{J(G)});\n"
"(()=>{const M=new Map(D.C.map(c=>[c[0],c]));"+konsep_baru.js([r[0] for r in rows])+"for(const[k,e]of "+J(rows)+"){const c=M.get(k);if(c)(c[3].es||(c[3].es=[])).push(e)}})();\n")
