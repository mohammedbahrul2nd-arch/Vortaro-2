#!/usr/bin/env python3
"""Bentuk kata Prancis: bentuk() dipakai tools/pasang_kosakata.py."""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,'tools'));
def rd(f):
    # A1_x.txt + A2_x.txt (level kedua) bila ada
    fs=[f]+([f.replace('A1_','A2_')] if f.startswith('A1_') and 'clue' not in f else [])
    return [l.split('|') for g in fs if os.path.exists(os.path.join(R,'tools/fr_src',g)) for l in open(os.path.join(R,'tools/fr_src',g),encoding='utf-8').read().strip().split('\n') if l and l[0]!='#']
def bentuk():
    """Semua bentuk kata {n,v,a} dari tools/fr_src (dipakai tools/pasang_kosakata.py)."""
    X={'n':{},'v':{},'a':{}}
    je=lambda x:('j’' if x[0] in 'aàâeéèêiîoôuûh' else 'je ')+x
    for w,g,p,ip in rd('A1_nomina.txt'):X['n'][w]=f'{g}. · {p} {ip}'.strip()
    for m,f,i,mp,fp,c in rd('A1_sifat.txt'):X['a'][m]=f'f. {f} {i} · jamak {mp}, {fp}'
    for v,p,ip,aux,pp,ipp,fu,ifu in rd('A1_kerja.txt'):
        a,b=p.split(','),ip.split(',')
        X['v'][v]='; '.join(f'{je(x) if s=="je" else s+" "+x} /{y}/' for s,x,y in zip(['je','tu','il','nous','vous','ils'],a,b))+f' · passé composé: {aux} + {pp} {ipp} · futur: {je(fu)} {ifu}'
    return X
