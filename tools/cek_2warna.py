#!/usr/bin/env python3
"""Kartu GSB baru WAJIB sorotan dua tingkat (6 kolom). Utang lama dicatat di tools/sorot_belum.txt.
  python3 tools/cek_2warna.py             -> gagal bila ada kartu satu tingkat di luar daftar utang
  python3 tools/cek_2warna.py --perbarui  -> coret kartu yang sudah tuntas (daftar hanya boleh menyusut)"""
import os,re,sys,glob
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
B='tools/sorot_belum.txt';now=set()
for f in sorted(glob.glob('tools/gsb_src/*.txt')):
    n=None
    for l in open(f,encoding='utf8'):
        m=re.match(r'#(\d+)\b',l)
        if m:n=m[1];continue
        if n is None or not l.strip() or l.startswith(('#','//')):continue
        c=l.split('|')
        if len(c)<6 or not c[5].strip():now.add('%s#%s'%(os.path.basename(f)[:-4],n))
if not os.path.exists(B):open(B,'w').write('\n'.join(sorted(now)))
old=set(open(B).read().split())
new=sorted(now-old)
if new:print('BELUM DUA TINGKAT (kartu baru/rusak):',', '.join(new[:30]),len(new));sys.exit(1)
if '--perbarui' in sys.argv:open(B,'w').write('\n'.join(sorted(now)))
print('cek 2 warna lulus; utang lama: %d kartu'%len(now))
