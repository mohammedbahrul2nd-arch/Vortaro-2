"""Kartu bahasa, logo, dan tulisan di animasi pembuka (#pmb di docs/index.html). Jalankan dari folder utama: python3 tools/pembuka_buat.py
Kartu meluncur lurus sepanjang dua lengan V (pangkal dulu), V dibalik sekaligus sebagai satu kartu besar, sisi belakangnya logo.
Bahasa baru: tambah satu baris di K (kode, huruf khas, warna yang sama dengan D.L). Letaknya dihitung sendiri, juga bila jumlahnya ganjil."""
import math,re
K=[('zh','中','#e11d48'),('ko','한','#0f766e'),('en','A','#65a30d'),('ar','ع','#7c2d12'),('fr','ç','#c026d3'),('ru','Я','#9f1239'),('de','ß','#0d9488'),
   ('ja','あ','#7c3aed'),('tr','ğ','#c2410c'),('pt','ã','#15803d'),('nl','ij','#ea580c'),('eo','ĉ','#0284c7'),('tl','ng','#1d4ed8'),('es','ñ','#a16207')]
MIR=225/564;SUD=math.degrees(math.atan(MIR))  # kemiringan lengan V pada logo
n=len(K);baris=math.ceil(n/2);h=''
for i,(k,c,w) in enumerate(K):
    b,s=i//2,-1 if i%2==0 else 1;y=-88+b*160/(baris-1);x=s*(27+(72-y)*MIR)
    h+=f'<i lang="{k}" style="--m:{baris-1-b};--s:{s};--x:{x:.1f}px;--y:{y:.1f}px;--r:{s*SUD:.2f}deg;--w:{w}">{c}</i>'
logo=('<div class="pmh"><svg class="pmv" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="225" fill="#1f3a5f"/>'
 '<polygon points="205,317 369,317 512,676 655,317 819,317 594,881 430,881" fill="#fff"/></svg></div>'
 '<svg class="pms" viewBox="0 0 1024 1024"><polygon points="788,72 814,139 886,142 829,187 849,257 788,217 728,257 748,187 691,142 763,139" fill="#2bb673"/></svg>')
# Nama ditulis pena bintang, huruf demi huruf. Huruf TIDAK PERNAH bergeser (hanya opacity), jadi tidak bisa terseret walau perangkat lambat.
# Arab dipotong hanya di tempat yang memang tidak bersambung. (kode, potongan, ukuran px, arah pena: 1 kiri->kanan, -1 kanan->kiri)
T=[('ar',['فو','ر','تا','ر','و'],50,-1),('ko',list('보르타로'),41,1),('ja',list('ヴォルタロ'),34,-1),('ru',list('Вортаро'),37,1),('eo',list('Vortaro'),42,-1)]
MULAI,JATAH,AKHIR,TOTAL=.08,.38,.5,2.11  # detik: awal, tiap aksara, Latin, seluruh tulisan
MUNCUL,PUDAR=.09,.08                    # lama huruf muncul/pudar
# Pena berjalan TEPAT DI TENGAH KATA (permintaan pengguna: "on the word"). Supaya tidak menutupi huruf: huruf lama sudah pudar sebelum bintang sampai,
# huruf baru baru muncul setelah bintang lewat. W = setengah lintasan (sedikit di luar kata), Y = 0 tengah kata, NAMA = jarak pusat logo ke pusat nama, JARI = jari-jari bintang.
W,Y,NAMA,LEBAR,JARI=122,0,140,160,11
assert all(x[3]!=y[3] for x,y in zip(T,T[1:])),'arah pena harus selalu berganti (kanan-kiri-kanan), supaya pena tidak pernah meloncat balik'
pc=lambda t:f'{max(0,min(100,t/TOTAL*100)):.2f}'.rstrip('0').rstrip('.')+'%'
laju=lambda u:u-.75*math.sin(2*math.pi*u)/(2*math.pi)   # melambat halus di tiap belokan
def balik(v):                                          # kapan pena sampai di bagian v (0..1) lintasannya
    lo,hi=0,1
    for _ in range(40):
        c=(lo+hi)/2;lo,hi=(c,hi) if laju(c)<v else (lo,c)
    return lo
def saat(i,px):                                        # detik saat pena berada di px (dari tengah kata) pada tulisan ke-i
    a=T[i][3];v=max(0,min(1,(px*a+W)/(2*W)));return MULAI+i*JATAH+balik(v)*(AKHIR if i==len(T)-1 else JATAH)
nama='';kf='';no=0
for i,(k,H,z,a) in enumerate(T):
    isi='';asli=-1 if k=='ar' else 1               # arah baca huruf, menentukan letaknya
    for j,c in enumerate(H):
        f=(j+.5)/len(H);x=f if asli==1 else 1-f;px=(x-.5)*LEBAR;g=LEBAR/len(H)/2*.8+JARI;m=saat(i,px+a*g)
        if i<len(T)-1:
            hb=max(saat(i+1,px-T[i+1][3]*g)-PUDAR,m+MUNCUL)
            kf+=f'@keyframes pmL{no}{{0%,{pc(m)}{{opacity:0}}{pc(m+MUNCUL)},{pc(hb)}{{opacity:1}}{pc(hb+PUDAR)},to{{opacity:0}}}}\n'
        else:kf+=f'@keyframes pmL{no}{{0%,{pc(m)}{{opacity:0}}{pc(min(m+MUNCUL,TOTAL-.01))},to{{opacity:1}}}}\n'
        isi+=f'<b style="--l:pmL{no};--j:{j}">{c}</b>';no+=1
    nama+=f'<span class="pmw{" pma" if i==len(T)-1 else ""}" lang="{k}"{" dir=\"rtl\"" if k=="ar" else ""} style="font-size:{z}px">{isi}</span>'
kf+=f'@keyframes pmPena{{0%{{opacity:0;transform:translate({-W*T[0][3]}px,{Y}px)}}'
for i,(_,_,_,a) in enumerate(T):
    d=AKHIR if i==len(T)-1 else JATAH
    for n_ in range(0 if i==0 else 1,11):kf+=f'{pc(MULAI+i*JATAH+n_/10*d)}{{opacity:1;transform:translate({(2*laju(n_/10)-1)*W*a:.1f}px,{Y}px)}}'
UJ=MULAI+(len(T)-1)*JATAH+AKHIR;kf+=f'{pc(UJ+.012)},to{{opacity:0;transform:translate({W*T[-1][3]}px,{Y}px)}}}}\n'
# Lompatan bintang (koordinat terhadap pusat logo): berangkat persis dari ujung pena, melengkung di luar tulisan dan logo, mendarat di pojok logo.
def lompat(nm,B):
    o='@keyframes '+nm+'{0%{opacity:0}1%{opacity:1}'
    for n_ in range(21):
        u=n_/20;e=u*u*(3-2*u);x,y=(sum(c*q[z] for c,q in zip(((1-e)**3,3*e*(1-e)**2,3*e*e*(1-e),e**3),B))-(47.5,-59.8)[z] for z in(0,1))
        o+=f'{u*100:.0f}%{{transform:translate({x:.1f}px,{y:.1f}px) rotate({-216*(1-e):.0f}deg) scale({.64+.36*e:.3f})}}'
    return o+'}\n'
kf+=lompat('pmBintang',[(W*T[-1][3],NAMA+Y),(-165,40),(-90,-235),(47.5,-59.8)])
kf+=lompat('pmBintangS',[(W,NAMA+Y),(128,70),(120,-20),(47.5,-59.8)])
nama+='<svg class="pmp" viewBox="0 0 1024 1024"><polygon points="512,60 625,395 980,400 695,612 800,950 512,745 224,950 329,612 44,400 399,395" fill="#2bb673"/></svg>'
p='docs/css/ui.css';s=open(p,encoding='utf8').read()
s,m=re.subn(r'(/\* <pembuka-tulis>[^\n]*\n).*?(?=/\* </pembuka-tulis> \*/)',lambda q:q[1]+kf,s,flags=re.S);assert m==1
open(p,'w',encoding='utf8').write(s)
p='docs/index.html';s=open(p,encoding='utf8').read()
s,m=re.subn(r'(<div class="pmk">).*?(?=</div><div class="pmn">)',lambda q:q[1]+'<div class="pmf">'+h+'</div>'+logo,s,flags=re.S);assert m==1
s,m=re.subn(r'(<div class="pmn">).*?(?=</div><p>)',lambda q:q[1]+nama,s,flags=re.S);assert m==1
open(p,'w',encoding='utf8').write(s);print(n,'kartu')
