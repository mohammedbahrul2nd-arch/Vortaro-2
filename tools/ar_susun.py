#!/usr/bin/env python3
"""Ubah kosakata Arab format padat menjadi empat berkas masukan pasang_kosakata.py; tabel verba lemah diturunkan otomatis.
  python3 tools/ar_susun.py <folder>     lalu  python3 tools/pasang_kosakata.py <folder> ar
Masukan <folder>/padat.txt: kunci|kata|kalimat|arti|clue|level|bentuk
  bentuk N: gender;jamak[;dual]  (m, f, j = selalu jamak; - = tidak lazim)   A: feminin;jamak orang   V: muḍāriʿ;amr (- bila tidak ada)   O: kosong
Ikut dirapikan: ا awal kata menjadi اِ, sukun pada ال dibuang. Berongga, cacat akhir, ganda, dan berhamzah akhir dihitung `weak`."""
import sys,re,unicodedata
N=lambda x:unicodedata.normalize('NFC',x)
F,DM,K_,SK='\u064e','\u064f','\u0650','\u0652'
def norm(t):
    t=N(t)
    t=re.sub(r'(^|[\s«!،])([وفبك][\u064e\u0650])?ال\u0652',lambda m:m[1]+(m[2] or '')+'ال',t)
    t=re.sub(r'(^|\s)([وف]\u064e)?لِلْ',lambda m:m[1]+(m[2] or '')+'لِل',t)
    return re.sub(r'(^|\s)ا(?=[^ل\s][\u0652\u0651\u064e-\u0650]|ل\u0652)',r'\1اِ',t)
def weak(w,p,a):
    w=w.split(' ')[0];p=p.split(' ')[0];a=a.split(' ')[0]
    o=['']*6 # akar hiya hum af am ap
    b=p[2:]
    m=re.search('\u064e(\u0651?)ى$',w)
    if m:q=w[:m.start()]; o[0]=q+F+m[1]+'ي'+SK;o[1]=q+F+m[1]+'ت'+SK;o[2]=q+F+m[1]+'و'+SK+'ا'
    elif re.search('\u064eا$',w):q=w[:-2];o[:3]=[q+F+'و'+SK,q+F+'ت'+SK,q+F+'و'+SK+'ا']
    elif re.search('.\u064e\u0651$',w) and re.search('[\u064e\u064f\u0650]\\w\u064e\u0651$',w):
        c=w[-3];q=w[:-3]
        if w[0]=='أ' or w.startswith('اِسْت'):q=q[:-1]+SK
        o[0]=q+(c+F+c+SK if not q.endswith(SK) else c+F+c+SK)
        if a!='-':
            if w[0]=='أ':o[5]='أَ'+w[2]+SK+c+K_+c+SK+'نَ'
            elif w.startswith('اِسْت'):o[5]=q+c+K_+c+SK+'نَ'
            elif w[0]=='ا':o[5]=q+c+K_+c+SK+'نَ'
            else:o[5]='ا'+DM+w[0]+SK+c+DM+c+SK+'نَ'
    elif re.search('\u064eا\\w\u064e$',w):
        q,c=w[:-4],w[-2]
        I=w[0] not in 'أا'
        vw=(DM if re.search('\u064fو.\u064f$',p) else K_) if I else F
        o[0]=q+vw+c+SK
        if a!='-':
            st=b[:-1];pre='' if I else 'أَ' if w[0]=='أ' else 'اِ'
            o[3]=pre+st+K_+'ي';o[4]=pre+st+DM+'وا'
    if w.endswith('أَ'):
        o[2]=w[:-2]+'ؤُوا'
        if a.endswith('أ'+SK):o[3]=a[:-2]+'ئِي';o[4]=a[:-2]+'ؤُوا'
    return [N(x) for x in o]
if __name__=='__main__':
    if len(sys.argv)<2:print(__doc__);sys.exit(1)
    O=sys.argv[1].rstrip('/')+'/';f={k:open(O+v+'.txt','w',encoding='utf8') for k,v in dict(k='ar',N='ar_nomina',A='ar_adjektiva',V='ar_verba').items()}
    for l in open(O+'padat.txt',encoding='utf8'):
        if not l.strip():continue
        k,w,x,ar,cl,lv,bt=l.rstrip('\n').split('|');w=norm(w);t=norm(bt).split(';')
        f['k'].write('|'.join([k,w,norm(x),ar,cl,lv])+'\n')
        if not bt:continue
        if k[0]=='N':
            if t[0]=='j':t=['j','-']
            elif len(t)==2 and (' ' in w or t[1]=='-'):t.append('-')
            f['N'].write('|'.join([w]+t)+'\n')
        elif k[0]=='A' and ' ' not in w and t[0]!='-':f['A'].write('|'.join([w]+t)+'\n')
        elif k[0]=='V':
            p,a=(y.split(' ')[0] for y in t);f['V'].write('|'.join([w,p,a]+weak(w,p,a)).rstrip('|')+'\n')
