"""Kartu grammar bahasa baru (ko ru tr tl pt ar) dari tools/<kode>_src/grammar.txt. Dipanggil baru_build.py.
Format:  @ LEVEL   # bagian   = judul|fn.tag|fungsi|pola|kasus khusus|kunci=nilai; kunci=nilai   kalimat~arti (3 contoh)
Romanisasi contoh (ko, ru, ar) dibuat otomatis. «! kunci=judul lama» menjaga ID saat judul diubah. Kartu baru HANYA ditambah di akhir level (GSB/GCL memakai urutan)."""
import os,re,json
from latin_ar import latin
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUJUK={'ko':'Level: daftar grammar TOPIK I (tingkat {n}).','ru':'Level: standar TORFL A1 (ТЭУ).','tr':'Level: silabus Turki A1 (Maarif Türkçe).',
'tl':'Level: silabus kursus pemula; Tagalog tidak punya ujian CEFR resmi.','pt':'Level: silabus kursus A1 Brasil; Celpe-Bras tidak menguji A1.','ar':'Level: silabus kursus A1 bahasa Arab baku.'}
RUJUK.update({('ko','TOPIK 3'):'Level: pola tingkat menengah TOPIK II. Penjelasan dan kalimat ditulis sendiri; batas tingkat 3 dan 4 adalah perkiraan.',('ko','TOPIK 4'):'Level: pola tingkat menengah TOPIK II. Penjelasan dan kalimat ditulis sendiri; batas tingkat 3 dan 4 adalah perkiraan.',('ko','TOPIK 2'):'Level: pola TOPIK I tingkat 2, dicocokkan ke dua daftar pola ujian (analisis soal TOPIK pemula dan daftar 170 pola TOPIK I).',
('ru','A2'):'Level: standar negara Rusia untuk ujian TORFL tingkat dasar (ТБУ/А2).',('tr','A2'):'Level: program Türkiye Maarif Vakfı, A2.',
('tl','A2'):'Level: silabus kuliah Filipino dasar 2. Tagalog tidak punya ujian CEFR resmi.',('pt','A2'):'Level: Referencial Camões A2 dan silabus ujian CILP A2 (Brasil).',
('ar','A2'):'Level: daftar grammar Cambridge IGCSE Arabic 0544, ujian Arab baku setingkat A2.'})
FN={k for k in json.loads(re.search(r'"T":(\{.*?\}),"G"',open(os.path.join(R,'docs/js/data-tx.js'),encoding='utf8').read()).group(1))}
AR='[\u0600-\u06ff\u0640]'
def arah(t):
    """Kurung potongan Arab dengan isolat arah agar kalimat campuran Indonesia-Arab tidak teracak."""
    return re.sub(f'{AR}+(?:[ ]{AR}+)*','\u2068\\g<0>\u2069',t)
def baca(code,rom):
    G=[];T={'G':{},'N':{}};lv=cat='';f=os.path.join(R,f'tools/{code}_src/grammar.txt')
    for no,l in enumerate(open(f,encoding='utf8'),1):
        l=l.rstrip('\n')
        if not l:continue
        if l.startswith('@ '):lv=l[2:]
        elif l.startswith('# '):cat=l[2:]
        elif l.startswith('! '):  # ID lama dipertahankan saat kartu pindah level; alasan level khusus
            k,v=l[2:].split('=',1);g=G[-1]
            if k=='id':n=f'g|{code}|{v}|{g[4]}';T['G'][n]=T['G'].pop(g[0]);g[0]=n
            elif k=='kunci':n=g[0].rsplit('|',len(g[4].split('|')))[0]+'|'+v;T['G'][n]=T['G'].pop(g[0]);g[0]=n  # judul berubah, ID (judul lama) tetap
            elif k=='alasan':g[8]=[v]
        elif l.startswith('= '):
            p=l[2:].split('|');assert len(p)==6,(code,no,len(p),l[:60])
            t,fn,desc,pat,err,forms=p;assert fn in FN,(code,no,'tag tak ada',fn)
            kv=[x.strip().split('=',1) for x in forms.split('; ')];assert all(len(x)==2 and x[1] for x in kv),(code,no,kv)
            gid=f'g|{code}|{lv}|{t}';assert gid not in T['G'],gid
            if code=='ar':desc,pat,err=arah(desc),arah(pat),arah(err)
            G.append([gid,code,lv,cat,t,desc,pat,[],[RUJUK.get((code,lv),RUJUK[code]).format(n=lv[-1])],[err],kv,'Penjelasan & Aturan','Keterangan'])
            T['G'][gid]=['%s-%s-%03d'%(code,lv.lower().replace(' ',''),sum(g[2]==lv for g in G)),fn+' pri.core']
        else:
            a,i=l.split('~');G[-1][7].append('\n'.join([a]+([rom(a)] if rom else [])+[i]))
    for g in G:
        assert len(g[7])==3,(g[0],len(g[7]))
        T['N'][T['G'][g[0]][0]]=[T['G'][h[0]][0] for h in G if h[2]==g[2] and h[3]==g[3] and h is not g][:4] or [T['G'][h[0]][0] for h in G if h[2]==g[2] and h is not g][:1]
    return G,T
def sorot(code,G):
    """Sorotan dua warna untuk contoh di badan kartu, dari baris «*» di kalimat_<LEVEL>.txt."""
    import gsb_tanda
    o={}
    for lv in dict.fromkeys(g[2] for g in G):
        f=lv.replace(' ','')
        if not os.path.exists(os.path.join(R,f'tools/{code}_src/kalimat_{f}.txt')):continue
        K=[g for g in G if g[2]==lv]
        for i,a in gsb_tanda.sorot_contoh(code,f).items():
            ex=[(e.split('\n')[0],e.split('\n')[-1]) for e in K[i][7]];assert ex==[x[:2] for x in a],('contoh kartu beda',K[i][0],ex,a)
            o[K[i][0]]=[[x[2],x[3]] for x in a]
    return o
def tulis(code,nama,warna,semua,rom):
    G,T=baca(code,rom);H=sorot(code,G);J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'));V='DXT_'+code.upper()
    print('grammar',code,{l:sum(g[2]==l for g in G) for l in dict.fromkeys(g[2] for g in G)})
    return (f"const {V}={J(T)};\nif(typeof TX!='undefined'){{Object.assign(TX.G,{V}.G);Object.assign(TX.N,{V}.N)}}\n"
            f"var GHL=typeof GHL=='undefined'?{{}}:GHL;Object.assign(GHL,{J(H)});\n"
            f"D.GL.push(['{code}','{nama}','{warna}',{J(semua)}]);\nD.G.push(...{J(G)});\n")
