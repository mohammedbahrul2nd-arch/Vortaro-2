#!/usr/bin/env python3
"""Penjelasan dari sudut pandang orang Indonesia untuk kartu grammar (docs/database/grammar_pov).
  python3 tools/pov_pasang.py <kode>                        -> daftar kartu yang BELUM punya catatan (kode kartu | judul | fungsi)
  python3 tools/pov_pasang.py <kode> berkas.txt             -> periksa berkas
  python3 tools/pov_pasang.py <kode> berkas.txt --pasang    -> tulis ke docs/database/grammar_pov/<kode>.json
Berkas: satu catatan per baris, «kode[,kode…]|catatan». Kode kartu dari kolom `kode` (mis. ko-topik3-063); beberapa kartu berpola sama boleh memakai satu catatan.
Catatan yang sudah ada diganti bila kodenya ditulis lagi. Urutan baris mengikuti grammar/<kode>.json secara otomatis.
Gaya: 1–2 kalimat, 12–260 huruf. Padanan ucapan sehari-hari dalam «…», jebakan khas orang Indonesia, kebiasaan sosial bila memang ada. Jangan mengulang isi kolom fungsi."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import gramdb as D
def main(a):
    pasang='--pasang' in a;a=[x for x in a if x!='--pasang'];l=a[0];G=D.baca('grammar/'+l)['baris'];kode={r[D.KODE]:r[D.ID] for r in G};E=[];baru={}
    try:lama={k:c for k,c in D.baca('grammar_pov/'+l)['baris']}
    except FileNotFoundError:lama={}
    if len(a)==1:
        b=[r for r in G if r[D.ID] not in lama]
        for r in b:print(r[D.KODE],'|',r[D.JUDUL],'|',' '.join(r[D.FUNGSI].split())[:90])
        print(len(b),'kartu belum punya catatan dari',len(G));return 0
    for n,ln in enumerate(open(a[1],encoding='utf8'),1):
        ln=ln.strip()
        if not ln or ln.startswith('#'):continue
        if '|' not in ln:E.append(f'baris {n}: tanpa |');continue
        k,c=ln.split('|',1);c=c.strip()
        if not 12<=len(c)<=260:E.append(f'baris {n}: {len(c)} huruf (harus 12–260)')
        if c.count('«')!=c.count('»'):E.append(f'baris {n}: tanda «» tidak berpasangan')
        if any(x in c for x in '<>|'):E.append(f'baris {n}: memuat < > atau |')
        for x in k.split(','):
            x=x.strip()
            if x not in kode:E.append(f'baris {n}: kode tak dikenal {x}')
            elif kode[x] in baru:E.append(f'baris {n}: kode ganda {x}')
            else:baru[kode[x]]=c
    for e in E:print('!',e)
    jadi={**lama,**baru};sisa=[r[D.KODE] for r in G if r[D.ID] not in jadi];print(len(baru),'kartu diisi,',len(E),'masalah,',len(sisa),'masih kosong',sisa[:5])
    if E:return 1
    if pasang:
        D.tulis('grammar_pov/'+l,{'kolom':['kartu','catatan'],'baris':[[r[D.ID],jadi[r[D.ID]]] for r in G if r[D.ID] in jadi]});print('dipasang')
    return 0
if __name__=='__main__':
    if len(sys.argv)<2:print(__doc__);sys.exit(1)
    sys.exit(main(sys.argv[1:]))
