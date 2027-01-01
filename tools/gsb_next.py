#!/usr/bin/env python3
"""Daftar kartu yang BELUM punya kalimat: python3 tools/gsb_next.py zh "HSK 1" [jumlah=10]
Menampilkan #nomor | judul | pola | contoh. Pasang kalimatnya lewat tools/gsb_build.py."""
import sys,os,re,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lang,lv=sys.argv[1:3];n=int(sys.argv[3]) if len(sys.argv)>3 else 10
sys.path.insert(0,os.path.join(R,'tools'));import gramdb as D
B=D.Bhs(lang);K=B.level(lv);kurang=[(i,r) for i,r in enumerate(K) if not B.kal.get(r[D.ID])]
print('%s %s: %d kartu, %d belum punya kalimat'%(lang,lv,len(K),len(kurang)))
for i,r in kurang[:n]:print(('#%d %s | %s | %s'%(i,r[D.JUDUL],r[D.POLA].split('\n')[0],' / '.join((r[D.CONTOH] or [''])[0].split('\n'))))[:150])
