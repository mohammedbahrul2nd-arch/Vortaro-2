"""Level kosakata bahasa baru (fr es pt ru tr tl ar ko), dibaca dari tools/level_baru.txt.
Yang tidak tercantum di sana memakai level terendah. Untuk memindah level: ubah/ tambah baris di berkas itu, lalu jalankan build bahasanya."""
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CEFR=['A1','A2','B1','B2','C1','C2'];KO=['TOPIK %d'%i for i in range(1,7)]
SEMUA=lambda code:KO if code=='ko' else CEFR
_T={}
for l in open(os.path.join(R,'tools/level_baru.txt'),encoding='utf8'):
    if l.startswith('#') or not l.strip():continue
    c,k,v=l.rstrip('\n').split('|')
    assert v in SEMUA(c),('level tak dikenal',l);assert (c,k) not in _T,('baris ganda',l);_T[c,k]=v
def level(code,key):return _T.get((code,key),SEMUA(code)[0])
def periksa(code,rows):
    """rows=[(kunci,kata)]: tiap baris level harus terpakai; kata yang sama harus satu level."""
    ada={k for k,_ in rows};sisa=[k for c,k in _T if c==code and k not in ada]
    assert not sisa,('level_baru.txt menunjuk konsep yang tak punya kata',code,sisa)
    lv={}
    for k,w in rows:
        v=level(code,k);assert lv.setdefault(w,v)==v,('kata sama beda level',code,w,lv[w],v,k)
