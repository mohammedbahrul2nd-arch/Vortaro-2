#!/usr/bin/env python3
"""Kartu grammar baru WAJIB sorotan dua warna (kolom sorot_kalimat terisi di semua kalimat). Utang lama dicatat di tools/sorot_belum.txt (ID kartu).
  python3 tools/cek_2warna.py             -> gagal bila ada kartu satu warna di luar daftar utang
  python3 tools/cek_2warna.py --perbarui  -> coret kartu yang sudah tuntas (daftar hanya boleh menyusut)"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import gramdb as D
B=os.path.join(D.R,'tools','sorot_belum.txt');now=set()
for l in D.BAHASA:
    for r in D.baca('kalimat/'+l)['baris']:
        if len(r)<8 or not r[7].strip():now.add(r[0])
old=set(open(B,encoding='utf8').read().split('\n'))-{''}
new=sorted(now-old)
if new:print('BELUM DUA WARNA (kartu baru/rusak):',', '.join(new[:30]),len(new));sys.exit(1)
if '--perbarui' in sys.argv:open(B,'w',encoding='utf8').write('\n'.join(sorted(now))+'\n')
print('cek 2 warna lulus; utang lama: %d kartu'%len(now))
