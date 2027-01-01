#!/usr/bin/env python3
"""Bentuk kata Spanyol: bentuk() dipakai tools/pasang_kosakata.py."""
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,'tools'));
def rd(f):
    # A1_x.txt + A2_x.txt (level kedua) bila ada
    fs=[f]+([f.replace('A1_','A2_')] if f.startswith('A1_') and 'clue' not in f else [])
    return [l.split('|') for g in fs if os.path.exists(os.path.join(R,'tools/es_src',g)) for l in open(os.path.join(R,'tools/es_src',g),encoding='utf-8').read().strip().split('\n') if l and l[0]!='#']
def bentuk():
    """Semua bentuk kata {n,v,a} dari tools/es_src (dipakai tools/pasang_kosakata.py)."""
    X={'n':{},'v':{},'a':{}}
    for w,g,p in rd('A1_nomina.txt'):X['n'][w]=f'{g}. · {p}'
    for m,f,mp,fp in rd('A1_sifat.txt'):X['a'][m]=f'f. {f} · jamak {mp}, {fp}'
    S=['yo','tú','él/ella','nosotros','ellos/ustedes']
    for v,p,pt,pp in rd('A1_kerja.txt'):
        j=lambda s:'; '.join(f'{a} {b}' for a,b in zip(S,s.split(',')))
        X['v'][v]=f'presente: {j(p)} · pretérito: {j(pt)} · participio: {pp}'
    return X
