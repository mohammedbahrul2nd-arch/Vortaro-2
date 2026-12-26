#!/usr/bin/env python3
"""Ganti catatan kartu grammar Jepang yang tadinya berisi arti Inggris dari daftar pihak lain dengan catatan pemakaian buatan sendiri.
Sumber: tools/tulis_ulang/catatan_ja.json {id: [nomor catatan, teks lama, teks baru, level]}. Sudah dipasang di 9.15.0; aman dijalankan ulang."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));p=R+'/tools/data_src/data.js'
s=open(p,encoding='utf8').read();D=json.load(open(R+'/tools/tulis_ulang/catatan_ja.json',encoding='utf8'));n=0;J=lambda x:json.dumps(x,ensure_ascii=False)
for k,L in D.items():
    i=s.find('['+J(k)+',"ja"');assert i>=0,k
    e=s.find('["g|',i+5);e=len(s) if e<0 else e;b=s[i:e]
    for _,a,z,_ in L:
        if J(z) in b:continue
        assert b.count(J(a))==1,(k,a,b[:600]);b=b.replace(J(a),J(z));n+=1
    s=s[:i]+b+s[e:]
open(p,'w',encoding='utf8').write(s);print(n,'catatan diganti dari',sum(len(x) for x in D.values()))
