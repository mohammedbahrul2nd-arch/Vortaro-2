#!/usr/bin/env python3
"""Pasang clue kosakata ke docs/database/clue_kosakata.json (hanya untuk kata yang kolom catatannya kosong).
Pakai: python3 tools/vclue_tambah.py <kode> <berkas_batch.json>   (berkas = {"Arti|kata": "clue"}; calon: node tools/vclue_cari.js <kode> [level])"""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import gramdb as D
if len(sys.argv)!=3:sys.exit(__doc__)
l,f=sys.argv[1:];arti={r[0]:r[1] for r in D.baca('konsep')['baris']};K={}
for r in D.baca('kosakata/'+l)['baris']:K.setdefault(arti[r[0]]+'|'+r[2],[]).append((r[0],r[2],len(r)>6 and r[6]))
T=D.baca('clue_kosakata');ada={tuple(r[:3]):r for r in T['baris']};n=0
for k,t in json.load(open(f,encoding='utf8')).items():
    if k not in K:print('KUNCI TAK COCOK:',k);continue
    if not 20<=len(t)<=200:print('PANJANG %d:'%len(t),k);continue
    for c,w,cat in K[k]:
        if cat:print('sudah punya catatan di kosakata, dilewati:',k);continue
        if (l,c,w) in ada:print('menimpa:',k);ada[l,c,w][3]=t
        else:ada[l,c,w]=[l,c,w,t];T['baris'].append(ada[l,c,w])
        n+=1
T['baris'].sort(key=lambda r:r[0]);D.tulis('clue_kosakata',T);print('dipasang',n,'total',len(T['baris']))
