"""Memeriksa pasangan yang sudah terpasang: dua kata yang leluhurnya tercatat tetapi tidak bertemu (9.68.0). Hasilnya calon untuk DIBACA; yang benar salah masuk lepas.txt atau pisah.txt.
Data asal kata dari paket pip `ety` di /tmp/ety hanya pemeriksa, jangan disalin ke proyek. Jalankan dari folder proyek."""
import json,sys,re,itertools;sys.path[:0]=['tools'];import poliglot_hitung as H
J=json.load(open('/tmp/ety/e/ety/data/etymologies.json'));IS=dict(en='eng',de='deu',nl='nld',fr='fra',es='spa',pt='por')
def naik(l,w):
    R={};F=[(l,w)]
    for d in range(7):
        N=[]
        for a,b in F:
            for x in J.get(a,{}).get(b) or []:
                for u,t in x.items():
                    if u.startswith('-') or u.endswith('-'):continue
                    if (t,u) not in R:R[(t,u)]=d;N.append((t,u))
        F=N
    return R
n=lambda u:re.sub(r'[^a-z]','',H.polos(u).lower())
# bahasa leluhur yang cukup tua agar perbandingannya sah
TUA={'lat','gem-pro','gmw-pro','ine-pro','grc','fra','frm','fro','ita','goh','osx','odt','ang','non','ara','spa'}
P=json.load(open('docs/database/poliglot.json'))['tabel']['kata']['baris'];s=set();o=[];c=0
for r in P:
    if r[1]!='b':continue
    A=[a for a in r[2] if a[0] in IS]
    for a,b in itertools.combinations(A,2):
        if a[0]==b[0]:continue
        k=(a[0],a[1],b[0],b[1])
        if k in s:continue
        s.add(k);x=H.inti(a[0],a[1]);y=H.inti(b[0],b[1])
        if ' ' in x+y:continue
        L,M=naik(IS[a[0]],x),naik(IS[b[0]],y)
        T=[u for u in L if u[0] in TUA];U=[u for u in M if u[0] in TUA]
        if not T or not U:continue
        c+=1
        X={n(u) for _,u in L}|{n(x)};Y={n(u) for _,u in M}|{n(y)}
        if X&Y:continue
        # leluhur yang awalnya sama dianggap cocok
        if any(p[:4]==q[:4] for p in X for q in Y if len(p)>3 and len(q)>3):continue
        o.append(f'{r[0][0]}:{r[0][2:12]} {a[0]}:{x}({max(T,key=lambda u:L[u])[1]})~{b[0]}:{y}({max(U,key=lambda u:M[u])[1]})')
print(c,len(o));print(' | '.join(o))
