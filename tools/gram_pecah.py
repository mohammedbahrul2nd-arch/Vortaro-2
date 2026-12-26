#!/usr/bin/env python3
"""Pecah kartu grammar bermakna ganda: SATU KARTU = SATU MAKNA. Kartu lama tetap ada (progres aman), makna lain jadi kartu baru di akhir level.
  python3 tools/gram_pecah.py <kode> tools/pecah/<kode>.txt            -> periksa saja
  python3 tools/gram_pecah.py <kode> tools/pecah/<kode>.txt --pasang   -> tulis grammar + kalimat (sekali saja; berkas itu jadi arsip)
  python3 tools/gram_pecah.py <kode> --lihat "<LEVEL>" 3,8             -> tampilkan kartu + 15 kalimat bernomor sebelum memecah
Isi berkas:
  % LEVEL|nomor        kartu yang dipecah (nomor = urutan pada level, mulai 0; es A2 tidak menghitung 2 kartu lama)
  = judul|[fn.tag|]fungsi|pola|kasus khusus|kunci=nilai; …     blok PERTAMA = kartu lama yang dipersempit, sisanya kartu baru
  < 1,4,6;2            kalimat lama yang pindah ke sini ; contoh lama yang pindah ke sini
  *contoh|arti         contoh kartu tambahan sampai genap 3       kalimat|arti   kalimat tambahan sampai genap 15 (fr: kolom ketiga IPA)
ID kartu lama dipertahankan dengan baris «! kunci=judul lama»."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'));import gsb_tanda as T,gram_blok as GBL
rd=lambda p:open(p,encoding='utf8').read()
def sumber(code):
    fres=code in T.FRES;p=os.path.join(R,f'tools/{code}_src/'+('A2_grammar.txt' if fres else 'grammar.txt'));L=rd(p).rstrip('\n').split('\n');K={};lv='A2' if fres else ''
    cat=''
    for i,l in enumerate(L):
        if l.startswith('@ '):lv=l[2:].strip()
        elif l.startswith('# '):cat=l[2:]
        elif l.startswith('= '):K.setdefault(lv,[]).append([i,cat,l[2:].split('|')])
    return p,L,K
def geser(code,lv):
    q=os.path.join(R,f'tools/{code}_src/gsb_lama_{lv}.txt');return sum(l[0]=='#' for l in open(q,encoding='utf8')) if os.path.exists(q) else 0
def kal(code,lv):
    p=os.path.join(R,f'tools/{code}_src/kalimat_{lv.replace(" ","")}.txt');B={};c=None;K=[]
    for l in rd(p).rstrip('\n').split('\n'):
        if re.fullmatch(r'#\d+',l):c=int(l[1:])-geser(code,lv);B[c]=[[],[]]
        elif c is None:K.append(l)
        elif l and l[0]!='#':B[c][l[0]!='*'].append(l.lstrip('*'))
    return p,K,B
def lihat(code,lv,ix):
    _,_,G=sumber(code);_,_,B=kal(code,lv)
    for i in ix:
        print(f'#{i}','|'.join(G[lv][i][2]))
        for n,x in enumerate(B[i][0],1):print(f'  *{n}',x)
        for n,x in enumerate(B[i][1],1):print(f'   {n}',x)
def baca(f):
    o=[]
    for no,l in enumerate(open(f,encoding='utf8'),1):
        l=l.strip()
        if not l:continue
        if l.startswith('% '):lv,i=l[2:].split('|');o.append({'lv':lv,'i':int(i),'b':[]})
        elif l.startswith('= '):o[-1]['b'].append({'k':l[2:].split('|'),'n':[],'c':[],'ex':[],'kal':[]})
        elif l.startswith('< '):
            a=(l[2:]+';').split(';');b=o[-1]['b'][-1];b['n']=[int(x) for x in a[0].split(',') if x.strip()];b['c']=[int(x) for x in a[1].split(',') if x.strip()]
        elif l[0]=='*':o[-1]['b'][-1]['ex'].append(l[1:])
        else:o[-1]['b'][-1]['kal'].append(l)
    return o
def main():
    a=[x for x in sys.argv[1:] if x!='--pasang'];code=a[0]
    if a[1]=='--lihat':return lihat(code,a[2],[int(x) for x in a[3].split(',')])
    o=baca(a[1]);E=[];gp,L,G=sumber(code);KB={lv:kal(code,lv) for lv in G if os.path.exists(os.path.join(R,f'tools/{code}_src/kalimat_{lv.replace(" ","")}.txt'))}
    semua={}
    for lv,(_,_,B) in KB.items():
        for i,(c,k) in B.items():
            for x in k:semua[T.urai(x.split('|')[0])[0]]=(lv,i)
    ganti={};sisip={};per={};baru=0
    for s in o:
        lv,i=s['lv'],s['i'];row,cat,kl=G[lv][i];B=KB[lv][2];pakai=[]
        for n,b in enumerate(s['b']):
            if not b['k'][1].startswith('fn.'):b['k'].insert(1,kl[1])
            t=b['k'][0]
            if t in per.setdefault(lv,{}) or t!=kl[0] and any(t==g[2][0] for g in G[lv]):E.append((t,'judul sudah ada'))
            pakai+=b['n'];C=([B[i][0][x-1] for x in b['c']]+b['ex'])[:3];K=[B[i][1][x-1] for x in b['n']];teks=lambda x:T.urai(x.split('|')[0])[0];cu={teks(x) for x in C}
            for x in b['kal']:                       # cadangan: yang kembar / terlalu pendek dilewati, sisanya dipakai sampai 15
                f=teks(x);e=[]
                if len(K)>=15:break
                if f in semua or f in cu:print('  - dilewati (sudah ada%s):'%(' di %s #%s'%semua[f] if f in semua else ' di contoh'),f);continue
                GBL.periksa([{'judul':t,'kartu':None,'c':[x.split('|')]*3,'k':[x.split('|')]}],e,code,lv)
                e=[z for z in e if 'terlalu' in str(z[1])]
                if e:print('  - dilewati (%s):'%e[0][1],f);continue
                K.append(x);semua[f]=(lv,t);baru+=1
            if len(K)!=15 or len(C)!=3:E.append((lv,i,t,'kalimat',len(K),'contoh',len(C)))
            per[lv][t]={'judul':t,'kartu':'|'.join(b['k']),'bagian':cat,'c':[x.split('|') for x in C],'k':[x.split('|') for x in K]}
            for x in b['n']:
                if teks(B[i][1][x-1]) in cu:E.append((t,'contoh = kalimat',teks(B[i][1][x-1])))
            if n==0:ganti[(lv,i)]=t
            else:sisip.setdefault(lv,[]).append(t)
        if len(pakai)!=len(set(pakai)):E.append((lv,i,'kalimat lama dipakai dua kali'))
        if set(range(1,16))-set(pakai):print('  ~',lv,i,kl[0],'-> kalimat lama yang dilepas:',sorted(set(range(1,16))-set(pakai)))
    for lv,p in per.items():GBL.periksa(list(p.values()),E,code,lv)
    nb=sum(len(p) for p in per.values());print(code,len(o),'kartu dipecah jadi',nb,';',baru,'kalimat baru;',len(E),'masalah')
    for e in E:print(' ',*e)
    if E or '--pasang' not in sys.argv:sys.exit(bool(E))
    ch=lambda b:['~'.join([T.urai(c[0])[0]]+([c[2].strip()] if len(c)>2 else [])+[T.urai(c[1])[0]]) for c in b['c']]
    baris={G[lv][i][0]:(lv,i) for lv,i in ganti};out=[];skip=False;tail={}
    lvl='A2' if code in T.FRES else None
    def tutup(lv):
        cat=None
        for t in sisip.get(lv,[]):
            b=per[lv][t]
            if b['bagian']!=cat:cat=b['bagian'];out.append('# '+cat)
            out.append('= '+b['kartu']);out.extend(ch(b))
    for n,l in enumerate(L):
        if l.startswith('@ '):
            if lvl:tutup(lvl)
            lvl=l[2:].strip();skip=False
        if n in baris:
            lv,i=baris[n];b=per[lv][ganti[lv,i]];tua=G[lv][i][2][0];out+=['= '+b['kartu']]+ch(b)
            if tua!=b['judul'] and not any(x.startswith('! kunci=') for x in L[n+1:n+7] if x[:2]=='! '):out.append('! kunci='+tua)
            skip=True;continue
        if l.startswith(('= ','# ','@ ')):skip=False
        if skip and not l.startswith('! '):continue
        out.append(l)
    tutup(lvl);open(gp,'w',encoding='utf8').write('\n'.join(out)+'\n')
    for lv,p in per.items():
        kp,H,B=KB[lv];n=len(G[lv]);g=geser(code,lv)
        for (l2,i),t in ganti.items():
            if l2==lv:B[i]=[['|'.join(x) for x in p[t]['c']],['|'.join(x) for x in p[t]['k']]]
        for k,t in enumerate(sisip.get(lv,[])):B[n+k]=[['|'.join(x) for x in p[t]['c']],['|'.join(x) for x in p[t]['k']]]
        t=list(H)
        for i in sorted(B):t+=[f'#{i+g}']+['*'+x for x in B[i][0]]+B[i][1]
        open(kp,'w',encoding='utf8').write('\n'.join(t)+'\n');print('✓',code,lv,n,'->',len(B),'kartu')
if __name__=='__main__':main()
