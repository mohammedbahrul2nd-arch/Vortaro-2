#!/usr/bin/env python3
"""Tambah clue tulis tangan ke tools/vclue_<bhs>.json dengan validasi kunci terhadap tools/data_src/data.js.
Pakai: python3 tools/vclue_tambah.py <bhs> <berkas_batch.json>   (berkas = {"Arti|kata": "clue"})"""
import json,subprocess,sys,os
bhs,f=sys.argv[1],sys.argv[2]
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
js="const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1]+'/tools/data_src/data.js','utf8')+';this.X=D',c);const o={};c.X.C.forEach(r=>(r[3][process.argv[2]]||[]).forEach(x=>o[r[2]+'|'+x[0]]=x[4]?1:0));console.log(JSON.stringify(o))"
K=json.loads(subprocess.check_output(['node','-e',js,R,bhs]))
p=os.path.join(R,'tools','vclue_%s.json'%bhs)
H=json.load(open(p,encoding='utf8')) if os.path.exists(p) else {}
B=json.load(open(f,encoding='utf8'));n=0
for k,t in B.items():
    if k not in K: print('KUNCI TAK COCOK:',k);continue
    if K[k]: print('sudah punya clue bawaan, dilewati:',k);continue
    if not(20<=len(t)<=200): print('PANJANG %d:'%len(t),k);continue
    if k in H and H[k]!=t: print('menimpa:',k)
    H[k]=t;n+=1
json.dump(H,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=0,sort_keys=True)
print('ditambah',n,'total',len(H))
