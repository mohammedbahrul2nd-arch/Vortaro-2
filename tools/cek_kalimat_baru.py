#!/usr/bin/env python3
"""Pemeriksa kalimat grammar BAHASA BARU (fr es ko ru tr tl pt ar ...). Dipanggil rakit.py; gagal = rilis berhenti.
  python3 tools/cek_kalimat_baru.py            -> periksa
  python3 tools/cek_kalimat_baru.py --status   -> tabel: level mana yang sudah / belum punya kalimat (mulai kerja dari sini)
Menangkap: kartu < 15 kalimat, contoh «*» kurang, warna yang tidak berpasangan (arti gelap tanpa pasangan di kalimat asing),
kalimat tanpa warna pola, sorotan Arab yang memotong kata, bahasa yang lupa didaftarkan di aplikasi."""
import os,re,sys,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'))
import gsb_tanda as T
E=[];rd=lambda p:open(os.path.join(R,p),encoding='utf8').read()
def kartu(code):
    """{level: [judul, ...]} dari tools/<kode>_src/grammar.txt"""
    o={};lv=None
    for l in rd(f'tools/{code}_src/grammar.txt').split('\n'):
        if l.startswith('@'):lv=l[1:].strip();o[lv]=[]
        elif l.startswith('= '):o[lv].append(l[2:].split('|')[0])
    return o
KODE=sorted(os.path.basename(os.path.dirname(p))[:-4] for p in glob.glob(os.path.join(R,'tools/*_src/grammar.txt')))
def dua(s):t,_,g=s.partition('//');return t.strip() not in('','-'),g.strip() not in('','-')
def pasang(ctx,f,ha,hf):
    (at,ag),(ft,fg)=dua(ha),dua(hf)
    if not ft:E.append(f'{ctx} kalimat asing tanpa warna pola: {f}')
    if ag and not fg:E.append(f'{ctx} arti punya kata gelap tetapi kalimat asing tidak: {f}  ({ha} | {hf})')
def main():
    if '--status' in sys.argv:
        for c in KODE:
            for lv,k in kartu(c).items():
                p=f'tools/{c}_src/kalimat_{lv.replace(" ","")}.txt';print(f'{c} {lv:8} {len(k):3} kartu ',('SUDAH' if os.path.exists(os.path.join(R,p)) else 'BELUM ada kalimat -> python3 tools/kalimat_rangka.py %s "%s"'%(c,lv)))
        print('fr, es: A1 ditulis langsung di tools/gsb_src (6 kolom), A2 ke atas lewat kalimat_<LEVEL>.txt + gram_blok.py; contoh kartu di tools/<kode>_src/sorot_contoh.txt');return
    lekat=re.search(r"const LEKAT=new Set\(\[(.*?)\]\)",rd('docs/js/gram.js'))[1];gz=re.search(r'const GZ=\{(.*?)\};',rd('docs/js/app.js'))[1];n=0
    for c in KODE:
        for lv,k in kartu(c).items():
            f=lv.replace(' ','')
            if not os.path.exists(os.path.join(R,f'tools/{c}_src/kalimat_{f}.txt')):continue
            if f"'{c}'" not in lekat:E.append(f'{c}: belum ada di LEKAT (docs/js/gram.js)')
            if not re.search(rf'\b{c}:',gz):E.append(f'{c}: belum ada di GZ (docs/js/app.js)')
            jml={i:[0,0] for i in range(len(k))}
            for i,st,a,g,_,ha,hf,_ in T.baca(c,f):
                ctx=f'{c} {lv} #{i}'
                if i not in jml:E.append(f'{ctx} nomor kartu tidak ada');continue
                jml[i][st]+=1;n+=1;pasang(ctx,a,ha,hf)
            for i,(b,s) in jml.items():
                if b!=15:E.append(f'{c} {lv} #{i} «{k[i]}»: {b} kalimat (harus 15)')
                if s!=3:E.append(f'{c} {lv} #{i} «{k[i]}»: {s} baris contoh «*» (harus 3)')
            if c=='ar':
                h=r'[\u0621-\u0652\u0670]'
                for no,l in enumerate(rd(f'tools/ar_src/kalimat_{f}.txt').split('\n'),1):
                    if '|' in l and not l.startswith('#') and re.search(rf'{h}[\[{{]|[\]}}]{h}|[\]}}][\[{{]',l.split('|')[0]):E.append(f'ar {lv} baris {no}: tandai KATA UTUH (potongan memutus sambungan huruf): {l}')
    for p in sorted(glob.glob(os.path.join(R,'tools/gsb_src/fr_*.txt'))+glob.glob(os.path.join(R,'tools/gsb_src/es_*.txt'))):
        k=''
        for l in open(p,encoding='utf8'):
            if l.startswith('#'):k=l.split()[0];continue
            x=[y.strip() for y in l.split('|')]
            if len(x)>=6:n+=1;pasang(f'{os.path.basename(p)[:-4]} {k}',x[0],x[3],x[5])
    if E:print('\n'.join(E[:40]));print(len(E),'masalah');sys.exit(1)
    print('kalimat bahasa baru lulus:',n,'baris')
if __name__=='__main__':main()
