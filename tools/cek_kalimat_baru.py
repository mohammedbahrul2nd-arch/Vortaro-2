#!/usr/bin/env python3
"""Pemeriksa kalimat grammar BAHASA BARU (fr es ko ru tr tl pt ar). Dipanggil rakit.py; gagal = rilis berhenti.
  python3 tools/cek_kalimat_baru.py            -> periksa
  python3 tools/cek_kalimat_baru.py --status   -> tabel semua bahasa: kartu dan yang belum punya kalimat (mulai kerja dari sini)
Menangkap: kartu bukan 15 kalimat, contoh bukan 3 atau tanpa warna, warna yang tidak berpasangan (arti gelap tanpa pasangan di kalimat asing),
kalimat tanpa warna pola, sorotan Arab yang memotong kata, bahasa yang lupa didaftarkan di aplikasi."""
import os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import gramdb as D
E=[];rd=lambda p:open(os.path.join(D.R,p),encoding='utf8').read()
# keadaan lama yang diketahui (belum dibetulkan): 19 kartu fr A1 berisi 2 contoh, 3 kalimat es dipakai dua kartu
KEMBAR_LAMA={'No conozco a nadie aquí.','Las luces están apagadas.','Tengo un amigo que habla japonés.'}
def dua(s):t,_,g=s.partition('//');return t.strip() not in('','-'),g.strip() not in('','-')
def pasang(ctx,f,ha,hf):
    (at,ag),(ft,fg)=dua(ha),dua(hf)
    if not ft:E.append(f'{ctx} kalimat asing tanpa warna pola: {f}')
    if ag and not fg:E.append(f'{ctx} arti punya kata gelap tetapi kalimat asing tidak: {f}  ({ha} | {hf})')
def utuh_ar(ctx,f,hf):
    h=r'[\u0621-\u0652\u0670]';t=D.tandai(f,hf,False)
    if re.search(rf'{h}[\[{{]|[\]}}]{h}|[\]}}][\[{{]',t):E.append(f'{ctx}: tandai KATA UTUH (potongan memutus sambungan huruf): {t}')
def main():
    if '--status' in sys.argv:
        for c in D.BAHASA:
            B=D.Bhs(c)
            for lv in B.lv:
                if lv=='A0':continue  # aturan baca, sengaja tanpa kalimat latihan
                K=B.level(lv);x=sum(not B.kal.get(r[0]) for r in K)
                if K:print(f'{c} {lv:8} {len(K):3} kartu ','lengkap' if not x else f'{x} BELUM punya kalimat -> python3 tools/gsb_next.py {c} "{lv}"')
        return
    lekat=re.search(r"const LEKAT=new Set\(\[(.*?)\]\)",rd('docs/js/gram.js'))[1];gz=re.search(r'const GZ=\{(.*?)\};',rd('docs/js/app.js'))[1];n=0
    for c in D.BAHASA:
        if c in D.LAMA:continue
        B=D.Bhs(c);satu={}
        if c not in('fr','es') and f"'{c}'" not in lekat:E.append(f'{c}: belum ada di LEKAT (docs/js/gram.js)')
        if not re.search(rf'\b{c}:',gz):E.append(f'{c}: belum ada di GZ (docs/js/app.js)')
        for r in B.G:
            if '|A0|' in r[0]:continue  # aturan baca: contohnya kata, tanpa kalimat latihan
            K=B.kal.get(r[0],[]);S=r[D.SOROT] if len(r)>D.SOROT else []
            if len(K)!=15:E.append(f'{r[0]}: {len(K)} kalimat (harus 15)')
            if not(len(r[D.CONTOH])==len(S) and (len(S)==3 or len(S)==2 and r[0].startswith('g|fr|A1|'))):E.append(f'{r[0]}: {len(r[D.CONTOH])} contoh, {len(S)} berwarna (harus 3)')
            for x in K:
                n+=1
                if x[0] in satu and x[0] not in KEMBAR_LAMA:E.append(f'{r[0]} kalimat ganda dengan {satu[x[0]]}: {x[0]}')
                satu[x[0]]=r[0]
                if len(x)<6:continue  # utang satu warna: dijaga cek_2warna.py
                pasang(r[0],x[0],x[4],x[5])
                if c=='ar':utuh_ar(r[0],x[0],x[5])
            for e,(ha,hf) in zip(r[D.CONTOH],S):
                f=e.split('\n')[0];n+=1;pasang(r[0]+' contoh',f,ha,hf)
                if c=='ar':utuh_ar(r[0]+' contoh',f,hf)
    if E:print('\n'.join(E[:40]));print(len(E),'masalah');sys.exit(1)
    print('kalimat bahasa baru lulus:',n,'baris')
if __name__=='__main__':main()
