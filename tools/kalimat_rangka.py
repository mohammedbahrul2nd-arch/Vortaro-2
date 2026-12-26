#!/usr/bin/env python3
"""Rangka kalimat grammar untuk satu level bahasa baru: python3 tools/kalimat_rangka.py ko "TOPIK 2"
Menulis tools/<kode>_src/draf_kalimat_<LEVEL>.txt: tiap kartu lengkap dengan pola, penjelasan, dan 3 contoh «*» yang TINGGAL DITANDAI.
Isi 15 kalimat per kartu, lalu ganti nama draf_kalimat_* menjadi kalimat_* (draf tidak dibaca rilis)."""
import os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
c,lv=sys.argv[1:3];f=lv.replace(' ','');d=os.path.join(R,f'tools/{c}_src/')
o=[f'# Kalimat kartu grammar {c} {lv}. {{…}}=terang (pola; juga jawaban rumpang), […]=gelap (kata yang ditempeli). «*» = contoh di badan kartu: teks JANGAN diubah, hanya diberi tanda.','# Aturan: prompt/bahasa-sekali-jalan.md §3. Diolah tools/gsb_tanda.py -> gsb_src (jangan edit hasilnya).']
if os.path.exists(d+f'kalimat_{f}.txt') or os.path.exists(d+f'draf_kalimat_{f}.txt'):sys.exit('sudah ada: kalimat atau draf untuk level ini. Lanjutkan yang ada.')
on=False;i=-1
for l in open(d+'grammar.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if l.startswith('@'):on=l[1:].strip()==lv
    elif on and l.startswith('= '):
        i+=1;a=l[2:].split('|');o+=[f'#{i}',f'# {a[0]} · {a[2]} · {a[3]} · {a[4]}']
    elif on and '~' in l:o.append('*'+l.replace('~','|',1))
if i<0:sys.exit(f'tidak ada kartu {c} {lv} di grammar.txt')
open(d+f'draf_kalimat_{f}.txt','w',encoding='utf8').write('\n'.join(o)+'\n');print(f'{i+1} kartu ->',f'tools/{c}_src/draf_kalimat_{f}.txt')
