#!/usr/bin/env python3
"""Periksa pembuat angka di docs/js/games4.js (G4ANG) terhadap pustaka num2words (fr es ko ru tr pt ar) dan kosakata aplikasi.
Pakai: pip install num2words --break-system-packages; python3 tools/cek_angka.py   (tl tidak ada di num2words: hanya dicetak)"""
import json,re,subprocess,sys,os,unicodedata
from num2words import num2words
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
js=open(R+'/docs/js/games4.js',encoding='utf8').read();i=js.index('const G4ANG={');j=js.index('const AKM=')
N=[*range(0,1200),*range(1200,10000,37),2000,5000]
out=json.loads(subprocess.run(['node','-e',js[i:j]+f";const N={json.dumps(N)};const o={{}};for(const L in G4ANG)o[L]=N.map(n=>G4ANG[L](n,''));console.log(JSON.stringify(o))"],capture_output=True,text=True,check=True).stdout)
def nz(s,L):
    s=s.lower().replace(',','').strip()
    if L=='ar':s=''.join(c for c in unicodedata.normalize('NFC',s) if not unicodedata.combining(c)).replace('ا'+'ثنان','اثنان').replace('إ','ا').replace('أ','ا').replace('ى','ا')
    if L=='ru':s=s.replace('одна тысяча','тысяча')
    if L=='pt':s=s.replace('catorze','quatorze')
    if L=='ar':s=s.replace('مائت','مئت').replace('مائة','مئة').replace('مئتين','مئتان')
    if L in('ko','tr','ar'):s=s.replace(' ','')
    return s
bad=0
for L,k in dict(fr='fr',es='es',ko='ko',ru='ru',tr='tr',pt='pt_BR',ar='ar').items():
    d=[(n,a,num2words(n,lang=k)) for n,a in zip(N,out[L]) if nz(a,L)!=nz(num2words(n,lang=k),L)]
    print(L,'beda',len(d),d[:6]);bad+=len(d)
print('tl',[x for n,x in zip(N,out['tl']) if x and (n<32 or n%100==0)])
sys.exit(bool(bad))
