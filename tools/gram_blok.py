#!/usr/bin/env python3
"""Pasang kartu grammar + kalimat dua warna SEKALIGUS dari satu berkas blok (sekali tulis, tanpa mengetik contoh dua kali).
  python3 tools/gram_blok.py <kode> "<LEVEL>" berkas.txt ...            -> periksa saja
  python3 tools/gram_blok.py <kode> "<LEVEL>" berkas.txt ... --pasang   -> tulis grammar + kalimat
Isi berkas:  @# 3. Judul bagian          =judul|fn.tag|fungsi|pola|kasus khusus|kunci=nilai; …   (kartu baru, ditambah di AKHIR level)
             #judul kartu yang sudah ada  *contoh kartu bertanda|arti bertanda (3)   lalu 15 baris kalimat bertanda|arti bertanda
fr/es: baris boleh berkolom ketiga (IPA). Tujuan: <kode>_src/grammar.txt + kalimat_<LEVEL>.txt; fr/es: <kode>_src/A2_grammar.txt + kalimat_A2.txt."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'));import gsb_tanda as T,gram_baru as GB
def urai(files):
    """-> [{judul,kartu|None,bagian,contoh[],kalimat[]}]"""
    o=[];bag='';E=[]
    for f in files:
        for no,l in enumerate(open(f,encoding='utf8'),1):
            l=l.rstrip('\n').strip()
            if not l:continue
            if l.startswith('@# '):bag=l[3:];continue
            if l[0] in'#=':
                k=l[1:].strip();o.append({'judul':k.split('|')[0],'kartu':k if l[0]=='=' else None,'bagian':bag,'c':[],'k':[],'f':f});continue
            a=l.lstrip('*').split('|');(o[-1]['c'] if l[0]=='*' else o[-1]['k']).append(a)
            if len(a)<2:E.append((f,no,l))
    return o,E
def periksa(o,E,code,lv):
    pakai={};ada=set()
    for b in o:
        x=b['judul']
        if x in ada:E.append((x,'kartu ganda'))
        ada.add(x)
        if len(b['c'])!=3 or len(b['k'])!=15:E.append((x,'contoh',len(b['c']),'kalimat',len(b['k'])))
        if b['kartu']:
            p=b['kartu'].split('|')
            if len(p)!=6:E.append((x,'kolom kartu',len(p)));continue
            if p[1] not in GB.FN:E.append((x,'tag tak ada',p[1]))
            if not all('=' in q and q.split('=',1)[1].strip() for q in p[5].split('; ')):E.append((x,'bentuk',p[5]))
        for i,a in enumerate(b['c']+b['k']):
            if code=='fr' and (len(a)!=3 or not re.fullmatch(r'[^/|]+',a[2])):E.append((x,'IPA',a[0]))
            try:
                (f,mf),(g,mg)=T.urai(a[0]),T.urai(a[1]);hf,hg=T.kolom(f,mf,'kata' if code in T.FRES else False),T.kolom(g,mg,'id1' if code in T.FRES else True)
            except (AssertionError,SystemExit) as e:E.append((x,'tanda',str(e)[:160]));continue
            if not any(k==2 for *_,k in mf):E.append((x,'tanpa terang',a[0]))
            if any(k==1 for *_,k in mg) and not any(k==1 for *_,k in mf):E.append((x,'gelap tak berpasangan',a[0]))
            if not re.search(r'[.!?؟…]$',f):E.append((x,'tanda baca',f))
            if not re.search(r'[.!?…]$',g):E.append((x,'tanda baca arti',g))
            if sum(k==2 for *_,k in mf)>3:E.append((x,'lebih dari 3 terang',f))
            if code in T.FRES and i>=3:
                for q in T.kunci_kata(f,mf).split(' … '):
                    if not T.utuh1(f,q):E.append((x,'jawaban rumpang tidak tunggal',repr(q),f))
            if i>=3:  # aturan soal rumpang yang sama dengan gsb_build.py (kunci <= separuh kalimat, tidak terlalu pendek)
                kk=T.kunci_kata(f,mf) if code in T.FRES else ' '.join(f[p:q] for p,q,k in mf if k==2)
                if code in T.FRES:n,bl,mn=len(re.findall(r'\w+',f)),len(re.findall(r'\w+',kk)),4
                else:
                    pj=lambda z:len(re.sub(r'[\s.?!,؟،\u064B-\u0652\u0670]+','',z));n,bl,mn=pj(f),pj(kk),5
                if n<mn or bl>n*.5:E.append((x,'kalimat terlalu pendek untuk soal rumpang (kunci %d dari %d)'%(bl,n),f))
            t=sum(q-p for p,q,k in mf if k==2)
            if i>=3 and t>len(f)*.62:E.append((x,'jawaban terlalu panjang',f))
            if i>=3:
                if f in pakai:E.append((x,'kalimat ganda dengan',pakai[f],f))
                pakai[f]=x
            if code=='ar' and re.search(r'[\u0621-\u0652\u0670][\[{]|[\]}][\u0621-\u0652\u0670]',a[0]):E.append((x,'tandai kata utuh',a[0]))
    return E
def bersih(s):return T.urai(s)[0]
def main():
    a=[x for x in sys.argv[1:] if x!='--pasang'];code,lv=a[:2];o,E=urai(a[2:]);E=periksa(o,E,code,lv)
    print(code,lv,len(o),'kartu,',sum(len(b['k']) for b in o),'kalimat,',len(E),'masalah')
    for e in E[:60]:print(' ',*e)
    if E or '--pasang' not in sys.argv:sys.exit(bool(E))
    fres=code in('fr','es');gp=os.path.join(R,f'tools/{code}_src/'+('A2_grammar.txt' if fres else 'grammar.txt'));L=open(gp,encoding='utf8').read().rstrip('\n').split('\n') if os.path.exists(gp) else []
    # urutan kartu pada level ini
    ada=[];on=False
    if not fres:
        for l in L:
            if l.startswith('@ '):on=l[2:].strip()==lv
            elif on and l.startswith('= '):ada.append(l[2:].split('|')[0])
    else:ada=[l[2:].split('|')[0] for l in L if l.startswith('= ')]
    contoh=lambda b:['~'.join([bersih(c[0])]+([c[2].strip()] if len(c)>2 else [])+[bersih(c[1])]) for c in b['c']]
    M={b['judul']:b for b in o};lama=[j for j in M if j in ada];baru=[b for b in o if b['judul'] not in ada]
    assert all(b['kartu'] for b in baru),('bukan kartu lama dan bukan kartu baru:',[b['judul'] for b in baru if not b['kartu']])
    out=[];on=fres;skip=False
    for l in L:                                        # contoh kartu lama disamakan dengan yang bertanda
        if l.startswith('@ '):on=l[2:].strip()==lv
        if l.startswith('= ') and on:
            j=l[2:].split('|')[0];out.append(l);skip=j in M
            if skip:out+=contoh(M[j])
            continue
        if l.startswith(('= ','# ','@ ','! ')):skip=False if not l.startswith('! ') else skip
        if skip and not l.startswith('! '):continue
        out.append(l)
    tb=[];bag=None
    for b in baru:
        if b['bagian']!=bag:bag=b['bagian'];tb.append('# '+bag)
        tb+=['= '+b['kartu']]+contoh(b)
    if fres:out+=tb
    else:
        lvs=[i for i,l in enumerate(out) if l.startswith('@ ')];i=next((i for i in lvs if out[i][2:].strip()==lv),None)
        if i is None:out+=['@ '+lv]+tb
        else:
            n=next((x for x in lvs if x>i),len(out));out[n:n]=tb
    open(gp,'w',encoding='utf8').write('\n'.join(out)+'\n')
    urut=ada+[b['judul'] for b in baru];kp=os.path.join(R,f'tools/{code}_src/kalimat_{lv.replace(" ","")}.txt')
    t=[f'# Kalimat kartu grammar {code} {lv}. {{…}}=terang (pola; juga jawaban rumpang), […]=gelap (kata yang ditempeli). «*» = contoh di badan kartu.','# Diolah tools/gsb_tanda.py -> gsb_src (jangan edit hasilnya).']
    q=os.path.join(R,f'tools/{code}_src/gsb_lama_{lv}.txt');geser=sum(l[0]=='#' for l in open(q,encoding='utf8')) if os.path.exists(q) else 0
    for i,j in enumerate(urut,geser):
        b=M.get(j);assert b,('kartu tanpa kalimat',j)
        t+=[f'#{i}']+['*'+'|'.join(c) for c in b['c']]+['|'.join(c) for c in b['k']]
    open(kp,'w',encoding='utf8').write('\n'.join(t)+'\n');print('✓ ditulis:',len(urut),'kartu ->',os.path.basename(gp),os.path.basename(kp))
if __name__=='__main__':main()
