#!/usr/bin/env python3
"""Ubah kalimat bertanda -> 6 kolom GSB dua tingkat. python3 tools/gsb_tanda.py
Sumber: tools/<kode>_src/kalimat_<LEVEL>.txt   «저는 [학생]{이에요}.|Saya [siswa].»   {…}=terang (pola & jawaban rumpang), […]=gelap (kata yang ditempeli).
Blok «#indeks» = urutan kartu pada level itu. Baris «*» = contoh di badan kartu (hanya sorotan; dipakai gram_baru.py -> GHL).
Hasil: tools/gsb_src/<kode>_<LEVEL>.txt (jangan diedit). «kata#n» dihitung otomatis dan diperiksa dengan aturan yang sama dengan gmHLPos di gram.js."""
import re,os,sys,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W=r'[^\W_]'
FRES=('fr','es')  # A1 kedua bahasa ini ditulis langsung di gsb_src (6 kolom); A2 ke atas lewat kalimat_<LEVEL>.txt
def pos(hay,nd,id_,n):
    """Salinan gmHLPos (gram.js): id=True untuk arti Indonesia, False untuk bahasa «lekat» (potongan bebas di dalam kata)."""
    al=[];i=hay.find(nd)
    while i>=0:al.append((i,i+len(nd)));i=hay.find(nd,i+len(nd))
    r=al
    if id_=='kata':  # fr/es: kata utuh diutamakan, tanpa klitik Indonesia
        w=[x for x in al if not re.search(W+'$',hay[:x[0]]) and not re.match(W,hay[x[1]:])]
        return (w or al)[n-1:n] if n else (w or al)
    if id_:
        pre=re.compile(rf'(?<!{W})(?:se|ku|kau)?$');suf=re.compile(rf'^(?:ku|mu|nya|lah|kah|pun)*(?!{W})')
        utuh=lambda a,b:any(pre.match(hay[:a],k) for k in range(max(0,a-3),a+1)) and suf.match(hay[b:])
        w=[x for x in al if utuh(*x)]
        if w:r=w
        if nd in('ku','mu','nya'):
            c=[x for x in al if not re.match(W,hay[x[1]:])]
            if c:r=c
        if not n:
            x=[y for y in r if not re.search(W+'$',hay[:y[0]]) and not re.match(W,hay[y[1]:])]
            if x:r=x
    return r[n-1:n] if n else r
def urai(s):
    t='';mk=[]
    for m in re.finditer(r'\{([^{}]*)\}|\[([^\[\]]*)\]|([^{}\[\]]+)',s):
        x=m[1] or m[2] or m[3] or ''
        if m[3] is None:mk.append((len(t),len(t)+len(x),2 if m[1] else 1))
        t+=x
    assert not re.search(r'[{}\[\]]',t) and len(t)+2*len(mk)==len(s),('tanda rusak',s)
    return t,mk
def label(t,a,b,id_):
    lo=t.replace('İ','i').lower();nd=lo[a:b]
    if pos(lo,nd,id_,0)==[(a,b)]:return t[a:b]
    for n in range(1,20):
        r=pos(lo,nd,id_,n)
        if not r:break
        if r==[(a,b)]:return '%s#%d'%(t[a:b],n)
    raise SystemExit('sorotan tidak bisa ditunjuk: %r di %r'%(t[a:b],t))
def utuh1(t,k):return len(re.findall(r'(?<![^\W_])'+re.escape(k)+r'(?![^\W_])',t,re.I))==1
def label1(t,a,b):
    """fr/es (gsb_build menuntut kata utuh sekali atau «kata#n»): beri nomor bila label polos tak memenuhi."""
    x=label(t,a,b,True)
    if '#' in x or utuh1(t,x):return x
    lo=t.replace('İ','i').lower()
    for n in range(1,20):
        if pos(lo,lo[a:b],True,n)==[(a,b)]:return '%s#%d'%(x,n)
    raise SystemExit('sorotan tidak bisa ditunjuk: %r di %r'%(x,t))
def kunci_kata(t,mk):
    """Kunci rumpang fr/es: tanda diperluas jadi kata utuh (da{me} -> dame, {n’}ai -> n’ai); bagian yang bersentuhan digabung."""
    o=[]
    for a,b,k in sorted(mk):
        if k!=2:continue
        while a and re.match(W,t[a-1]) and re.match(W,t[a]):a-=1
        while b<len(t) and re.match(W,t[b]) and (re.match(W,t[b-1]) or t[b-1]=='’'):
            b+=1
        if o and a<=o[-1][1]:o[-1][1]=max(b,o[-1][1])
        else:o.append([a,b])
    return ' … '.join(t[a:b].strip() for a,b in o)
def kolom(t,mk,id_):
    f=lambda v:' … '.join((label1(t,a,b) if id_=='id1' and v==2 else label(t,a,b,True if id_=='id1' else id_)) for a,b,k in mk if k==v)
    h,d=f(2),f(1)
    return (h or '-')+(' // '+d if d else '')
def baca(code,lv):
    """-> [(indeks, bintang, kalimat, arti, kunci, sorot_arti, sorot_asing)]"""
    out=[];i=None
    for no,l in enumerate(open(os.path.join(R,f'tools/{code}_src/kalimat_{lv}.txt'),encoding='utf8'),1):
        l=l.rstrip('\n')
        if re.fullmatch(r'#\d+',l):i=int(l[1:]);continue
        if not l or l.startswith('#'):continue
        st=l.startswith('*');a=l.lstrip('*').split('|');assert len(a)==(3 if code=='fr' else 2) and i is not None,(no,l)
        (f,mf),(g,mg)=urai(a[0]),urai(a[1]);assert any(k==2 for *_,k in mf),('tanpa terang',no,l)
        if code in FRES:out.append((i,st,f,g,kunci_kata(f,mf),kolom(g,mg,'id1'),kolom(f,mf,'kata'),a[2] if code=='fr' else ''));continue
        out.append((i,st,f,g,' … '.join(label(f,x,y,False) for x,y,k in mf if k==2),kolom(g,mg,True),kolom(f,mf,False),''))
    return out
def sorot_contoh(code,lv):
    o={}
    for i,st,f,g,_,ha,hf,_ in baca(code,lv):
        if st:o.setdefault(i,[]).append((f,g,ha,hf))
    return o
def main():
    sys.path.insert(0,os.path.join(R,'tools'));import baru_rom
    for p in sorted(glob.glob(os.path.join(R,'tools/*_src/kalimat_*.txt'))):
        code,lv=re.search(r'(\w+)_src/kalimat_(.+)\.txt$',p).groups();cur=None;o=[f'// DIBUAT oleh tools/gsb_tanda.py dari tools/{code}_src/kalimat_{lv}.txt; jangan edit manual.'];n=0
        q=os.path.join(R,f'tools/{code}_src/gsb_lama_{lv}.txt')  # kartu lama yang sudah 6 kolom (es A2 #0-#1)
        if os.path.exists(q):o+=open(q,encoding='utf8').read().rstrip('\n').split('\n')
        for i,st,f,g,k,ha,hf,ipa in baca(code,lv):
            if st:continue
            if i!=cur:cur=i;o.append(f'#{i} [2warna]')
            o.append(' | '.join([f,g,k,ha,('/%s/'%ipa.strip('/') if ipa else '' if code in FRES else baru_rom.kalimat(code,f)),hf]));n+=1
        open(os.path.join(R,f'tools/gsb_src/{code}_{lv}.txt'),'w',encoding='utf8').write('\n'.join(o)+'\n');print(code,lv,n,'kalimat')
if __name__=='__main__':main()
