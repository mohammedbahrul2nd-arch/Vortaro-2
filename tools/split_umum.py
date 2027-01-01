#!/usr/bin/env python3
"""PECAH MAKNA kartu grammar bahasa lama (en zh ja de nl): satu kartu = satu pola, 15 kalimat dua warna per kartu.
  python3 tools/split_umum.py tools/split_umum/<berkas>.txt            -> periksa saja
  python3 tools/split_umum.py tools/split_umum/<berkas>.txt --pasang   -> tulis ke docs/database SEKALI (berkas itu jadi arsip; jangan dipasang ulang)
Kartu lama: ID tetap, menjadi makna PERTAMA. Kartu lain: ID baru di AKHIR level.
Isi berkas:
  @ <bahasa>|<level>|<indeks>
  = judul|fungsi|pola|arti singkat|petunjuk soal|jawaban terlarang jadi pengecoh (a~b)|catatan ;; catatan|tag taksonomi (opsional)
  < 1 5 7 ; 1 ; op      nomor kalimat lama ; nomor soal rumpang lama ; kata yang terang pada kalimat lama (opsional, bila kuncinya kepanjangan)
  kalimat|arti          {…} = terang (pola, juga jawaban rumpang), […] = gelap. zh: kata dipisah spasi, pinyin otomatis; ja: romaji otomatis (cutlet)."""
import json,re,os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'))
import gsb_tanda as T,gcl_build as GC,gramdb as D
ser=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
def baca(f):
    P=[]
    for no,l in enumerate(open(f,encoding='utf8'),1):
        l=l.strip()
        if not l or l.startswith('//'):continue
        if l[0]=='@':a=[x.strip() for x in l[1:].split('|')];P.append({'l':a[0],'v':a[1],'i':int(a[2]),'b':[]})
        elif l[0]=='=':
            a=[x.strip() for x in l[1:].split('|')]+['']*8;P[-1]['b'].append(dict(zip(('t','f','p','a','h','x','n','g'),a),old=[],gc=[],hl='',new=[]))
        elif l[0]=='<':
            a=[x.strip() for x in l[1:].split(';')]+['','',''];b=P[-1]['b'][-1];b['old']=[int(x) for x in a[0].split()];b['gc']=[int(x) for x in a[1].split()];b['hl']=a[2]
        else:
            assert l.count('|')==1,(no,l);P[-1]['b'][-1]['new'].append([x.strip() for x in l.split('|')])
    return P
def dari_db(X,v):
    """kalimat satu level dalam bentuk lama: {nomor:['#n judul','kalimat | arti | kunci | sorot arti | baca | sorot kalimat',…]}"""
    return [],{i:['#%d %s'%(i,r[D.JUDUL])]+[' | '.join([x[0],x[2],x[3],x[4],x[1],x[5] if len(x)>5 else '']) for x in X.kal.get(r[D.ID],[])] for i,r in enumerate(X.level(v))}
BK=GC.Bank();ASLI={}   # soal lama dipindah apa adanya lewat ASLI[teks]
def gcl_db(X,v):
    o={}
    for i,r in enumerate(X.level(v)):
        if r[D.ID] in BK.b:
            o[i]=['#%d %s'%(i,r[D.JUDUL])]
            for q in BK.b[r[D.ID]]:t=GC.teks(X.code,q);ASLI[t]=q;o[i].append(t)
    return [],o
_k=None
def romaji(s):
    global _k
    if _k is None:
        import cutlet;_k=cutlet.Cutlet();_k.use_foreign_spelling=False
    r=re.sub(r'\bwo\b','o',_k.romaji(s).strip())
    for a,b in (('ou','ō'),('oo','ō'),('uu','ū'),('ee','ē'),('aa','ā'),('watakushi','watashi'),('Watakushi','Watashi'),('nippon','nihon'),('Nippon','Nihon')):r=r.replace(a,b)
    r=r[0].lower()+r[1:]
    for a,b in (('sandō','yamamichi'),('gaikoku go','gaikokugo'),('ichi banchū','hitobanjū'),('toruto','toru to'),('ichi jikan','ichijikan'),(' nan o ',' nani o '),(' nan ga ',' nani ga '),('hiraite imai','aite imai')):r=(' '+r).replace(a,b).strip()
    return r[0].lower()+r[1:]
def main():
    P=baca(sys.argv[1]);E=[];DBX={l:D.Bhs(l) for l in dict.fromkeys(x['l'] for x in P)}
    G=[[r[0],l]+r[1:12] for l,X in DBX.items() for r in X.G];TG={r[0]:[r[D.KODE],r[D.TAG]] for X in DBX.values() for r in X.G};TT=D.tag()
    pin=GC.dump()['pin'];F={};per=0;baru=0
    idx=lambda l,v:[n for n,g in enumerate(G) if g[1]==l and g[2]==v]
    awal={}
    for s in P:
        l,v=s['l'],s['v'];awal.setdefault((l,v),idx(l,v));kv='%s_%s'%(l,v.replace(' ',''))
        if kv not in F:F[kv]=[dari_db(DBX[l],v),gcl_db(DBX[l],v)]
        old=G[awal[l,v][s['i']]];okey=old[0];(H,B),(QH,Q)=F[kv];rows=B.get(s['i'],[''])[1:];gcl=Q.get(s['i'],[''])[1:] if Q else [];cj=l in('zh','ja');pakai=[]
        ada={re.sub(r'\s','',r.split('|')[0]).lower():k for k,b in B.items() for r in b[1:]}
        for n,b in enumerate(s['b']):
            K=[]
            for o in b['old']:
                c=[x.strip() for x in rows[o-1].split('|')];c+=['']*(6-len(c));pakai.append(o)
                if '…' in b['hl']:c[5],_,z=b['hl'].partition('>');c[3]=z or c[3]   # «从 … 到>dari … sampai»
                if not c[5]:
                    if b['hl']:
                        m=re.search(b['hl'] if cj else r'(?<![^\W_])(?:%s)(?![^\W_])'%b['hl'],c[0],re.I)
                        if not m:E.append((b['t'],'terang tidak ada',c[0]));continue
                        c[5]=T.label(re.sub(r'\s+','',c[0]) if cj else c[0],*( (lambda t,z:(t.index(z),t.index(z)+len(z)))(re.sub(r'\s+','',c[0]),m[0].replace(' ','')) if cj else m.span()),False)
                    else:c[5]=re.sub(r'\s+','',c[2]) if cj else c[2]
                if l=='ja' and not c[4]:c[4]=romaji(c[0])
                K.append(c)
            for a,g in b['new']:
                try:
                    (f,mf),(t,mt)=T.urai(a),T.urai(g);flat=lambda x:re.sub(r'\s+','',x) if cj else x
                    ff=re.sub(r'\s+','',a) if cj else a;f2,m2=T.urai(ff)
                    kunci=' … '.join(f2[x:y] for x,y,k in m2 if k==2) if cj else T.kunci_kata(f2,m2);hf=T.kolom(f2,m2,False);hg=T.kolom(t,mt,True)
                except (AssertionError,SystemExit) as e:E.append((b['t'],str(e)[:150]));continue
                if not kunci:E.append((b['t'],'tanpa terang',a))
                pp=0
                for x in kunci.split(' … '):   # syarat test_gsb: tiap bagian kunci hanya sekali, juga di dalam kata
                    jj=f2.find(x)
                    if f2.count(x)!=1 or jj<pp:E.append((b['t'],'kunci %r muncul lagi di kata lain'%x,f));break
                    pp=jj+len(x)
                if any(k==1 for *_,k in mt) and not any(k==1 for *_,k in mf):E.append((b['t'],'gelap tak berpasangan',a))
                nk=re.sub(r'\s','',f).lower()
                if nk in ada:E.append((b['t'],'kalimat sudah ada di #%s'%ada[nk],f))
                ada[nk]=b['t'];K.append([f,t,kunci,hg,romaji(f) if l=='ja' else '',hf]);baru+=1
            if len(K)!=15:E.append((b['t'],'%d kalimat (harus 15)'%len(K)))
            K.sort(key=lambda r:len(r[0]))
            key=okey if n==0 else 'g|%s|%s|%s'%(l,v,b['t'])
            if n and any(g[0]==key for g in G):E.append((b['t'],'kartu sudah ada'));continue
            if len({x['t'] for x in s['b']})!=len(s['b']):E.append((b['t'],'judul kembar'))
            ex=[]
            for r in [K[i] for i in (1,6,10) if i<len(K)]:
                if l=='ja':ex.append(r[0])
                elif l=='zh':ex.append(re.sub(r'\{[^}]*\}','',r[0])+'\n'+GC.pin_tokens(r[0],pin,E,b['t'])+'\n'+r[1])
                else:ex.append(r[0]+'\n'+r[1])
            tab=[[x,(b['a'] if re.search(r'^(Makna|Arti|Ungkapan|Fungsi)',x) else y)] for x,y in old[10]]
            nt=[x.strip() for x in b['n'].split(';;') if x.strip()]+[x for x in old[8] if str(x).startswith('Sumber:')]
            tab=[r for r in tab if not re.match(r'(Contoh|Arti Contoh|Kosa ?[Kk]ata|Subjek \(|Objek \(|Posesif \()',r[0])]   # sisa contoh / bentuk campuran dari kartu lama; contoh ada di badan kartu
            if b['t'].startswith(('zullen we','zal ik')):tab=tab[:1]
            for r in tab:
                if r[0]=='Preposisi' and '/' in r[1]:r[1]=b['t'].split(' (')[0]
                if r[0]=='Kasus' and '(' in b['t']:r[1]=re.search(r'\((.*?)\)',b['t'])[1]
            c=list(old);c[0],c[4],c[5],c[6],c[7],c[8]=key,b['t'],b['f'],b['p'],ex,nt
            c[9]=[];c[10]=tab
            tg=b['g'] or TG[okey][1]
            for x in tg.split():
                if x not in TT:E.append((b['t'],'tag tak dikenal',x))
            if n==0:G[awal[l,v][s['i']]]=c;no=s['i'];TG[okey]=[TG[okey][0],tg]
            else:
                at=idx(l,v);no=len(at);G.insert(at[-1]+1,c);per+=1
                for q in awal:awal[q]=[x+(x>at[-1]) for x in awal[q]]
                pre=TG[okey][0].rsplit('-',1)[0]+'-';TG[key]=[pre+'%03d'%(1+max(int(z[0].rsplit('-',1)[1]) for z in TG.values() if z[0].startswith(pre))),tg]
            tanda='#%d %s  [2warna]'%(no,b['t']);b['K']=(no,[tanda]+[' | '.join(r[:6]) for r in K])
            if Q is not None:
                q=[gcl[x-1] for x in b['gc']]
                for r in ([K[i] for i in (4,9,2) if i<len(K)]):
                    if len(q)>=2:break
                    if '…' in r[2]:continue
                    if l=='zh':
                        pat=r'\s*'.join(map(re.escape,re.sub(r'\s','',r[2])));so,nn=re.subn(pat,'___',r[0],count=1)
                    else:so,nn=re.subn(('' if cj else r'(?<![^\W_])')+re.escape(r[2])+('' if cj else r'(?![^\W_])'),'___',r[0],count=1)
                    if nn!=1:E.append((b['t'],'soal rumpang',r[0]));continue
                    ks=re.search(r'\s*'.join(map(re.escape,re.sub(r'\s','',r[2]))),r[0])[0] if l=='zh' else r[2]
                    kol=[so,ks,r[1],b['h']]
                    q.append('|'.join(kol+([b['x']] if l=='zh' else [r[4],b['x']])))
                b['Q']=(no,['#%d %s'%(no,b['t'])]+q)
        if len(pakai)!=len(set(pakai)):E.append((s,'kalimat lama dua kali'))
        lep=sorted(set(range(1,len(rows)+1))-set(pakai));print(kv,'#%d'%s['i'],'->',len(s['b']),'kartu',('; kalimat lama dilepas: %s'%lep) if lep else '')
        for b in s['b']:
            if 'K' in b:B[b['K'][0]]=b['K'][1]
            if 'Q' in b:Q[b['Q'][0]]=b['Q'][1]
    print(len(P),'kartu lama,',per,'kartu baru,',baru,'kalimat baru,',len(E),'masalah')
    for e in E:print(' ',*e)
    if E or '--pasang' not in sys.argv:sys.exit(bool(E))
    for l,X in DBX.items():
        baru_id={g[0]:g for g in G if g[1]==l}
        for id_,g in baru_id.items():
            r=X.cari(id_)
            if r:r[1:12]=g[2:13];r[D.TAG]=TG[id_][1]
            else:r=X.tambah(g[2],g[3:13]+[TG[id_][1],None]);assert r[0]==id_;r[D.KODE]=TG[id_][0]
        for v in X.lv:
            kv='%s_%s'%(l,v.replace(' ',''))
            if kv not in F:continue
            for i,r in enumerate(X.level(v)):
                K=[]
                for q in F[kv][0][1].get(i,[''])[1:]:
                    c=[x.strip() for x in q.split('|')]
                    if l=='zh':
                        if not c[4]:c[4]=GC.pin_tokens(c[0],pin,E,r[0])
                        c[0]=re.sub(r'\s+','',re.sub(r'\{[^}]*\}','',c[0]))
                    K.append([c[0],c[4],c[1],c[2],c[3]]+([c[5]] if c[5] else []))
                X.kal[r[0]]=K
        X.simpan()
    for l,X in DBX.items():
        for v in X.lv:
            kv='%s_%s'%(l,v.replace(' ',''))
            if kv in F:
                for i,r in enumerate(X.level(v)):
                    q=F[kv][1][1].get(i,[''])[1:]
                    if q:BK.b[r[D.ID]]=[ASLI.get(t) or GC.soal(l,t,pin,E,r[D.ID]) for t in q]
    BK.simpan()
    print('✓ ditulis')
if __name__=='__main__':main()
