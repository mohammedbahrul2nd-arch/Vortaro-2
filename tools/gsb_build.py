#!/usr/bin/env python3
"""Pasang KALIMAT BAWAAN untuk kartu grammar yang sudah ada:
  python3 tools/gsb_build.py <kode> "<LEVEL>" berkas.txt             -> periksa saja
  python3 tools/gsb_build.py <kode> "<LEVEL>" berkas.txt --pasang    -> tulis ke docs/database/kalimat/<kode>.json
Isi berkas:
  #<nomor kartu pada level itu, mulai 0> judul (komentar)   <- awal blok kartu (daftar: python3 tools/gsb_next.py <kode> "<LEVEL>")
  kalimat | arti Indonesia | potongan kunci | sorotan arti // sorotan gelap | baca | sorotan kalimat asing
  - zh: kalimat boleh dipisah spasi per kata (pinyin otomatis; override 咱们{zánmen}); disimpan TANPA spasi.   - ja: kolom 5 = romaji.   - fr: kolom 5 = IPA.
  - kunci: potongan terpendek yang utuh dari kalimat (SATU jawaban wajar); pola terpisah: 'A … B'. Harus muncul TEPAT SEKALI.
  - sorotan: salin persis; pola terpisah 'A … B'; 'kata#2' = hanya kemunculan ke-2; '-' bila tak ada padanan. Kolom 6 WAJIB (dua warna).
  Maks 15 kalimat per kartu. Blok kartu yang sudah punya kalimat MENGGANTI kalimat lamanya.
Bahasa baru lebih mudah lewat tools/gram_blok.py (kalimat bertanda {…} dan […])."""
import sys,os,re,json,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import gcl_build as G
ROOT=G.ROOT;N=15
CJ=('zh','ja')
LEKAT=tuple(re.findall(r"'(\w+)'",re.search(r'const LEKAT=new Set\(\[(.*?)\]\)',open(os.path.join(ROOT,'docs/js/gram.js'),encoding='utf8').read())[1]))  # satu sumber: docs/js/gram.js; akhiran menempel: kunci boleh potongan di dalam kata, «kunci#n» = kemunculan ke-n, spasi dipertahankan
BARU=['ko','ru','tr','tl','pt','ar']
def cnt_once(t,k,cj):
    if cj: return t.count(k)
    return len(re.findall(r'(?<![^\W_])'+re.escape(k)+r'(?![^\W_])',t,re.I))
def parts(s): return [x.strip() for x in re.split(r'\s*(?:…|\.\.\.)\s*',s) if x.strip()]
def find_in(text,ps,cj,ci=False):
    t=text.lower() if ci else text;p=0
    for x in ps:
        x=x.lower() if ci else x
        i=t.find(x,p)
        if i<0: return False
        p=i+len(x)
    return True
def build(lang,dmp,files):
    out={};errs=[];warn=[];total=0
    cards=dmp['cards'][lang]
    for f in files:
        lv=LVL.replace(' ','')
        lvc=[c for c in cards if c[1].replace(' ','')==lv]
        cur=None;seen={}
        for ln,raw in enumerate(open(f,encoding='utf8'),1):
            raw=raw.rstrip('\n')
            if not raw.strip(): continue
            m=re.match(r'^#(\d+)\b',raw)
            if m:
                i=int(m.group(1))
                if i>=len(lvc): errs.append('%s:%d indeks kartu %d di luar %d'%(os.path.basename(f),ln,i,len(lvc)));cur=None;continue
                cur=lvc[i][0];out.setdefault(cur,[]);continue
            if raw.startswith('#') or raw.startswith('//'): continue
            ctx='%s:%d'%(os.path.basename(f),ln)
            if cur is None: errs.append(ctx+' baris tanpa kartu');continue
            c=[x.strip() for x in raw.split('|')]
            if len(c)<4: errs.append(ctx+' kurang kolom (kalimat | arti | kunci | sorotan)');continue
            sent,arti,key,hl=c[0],c[1],c[2],c[3];rom=c[4] if len(c)>4 else ''
            fh=c[5] if len(c)>5 else ''
            hl,_,dimid=[x.strip() for x in hl.partition('//')]
            flat=re.sub(r'\{[^}]*\}','',sent)
            t=re.sub(r'\s+','',flat) if lang in CJ else re.sub(r'\s+',' ',flat).strip()
            kp=[re.sub(r'\s+','',x) if lang in CJ else x for x in parts(key)]
            if not re.search(r'[。！？.!?؟]$',t): errs.append(ctx+' kalimat tidak berakhir tanda baca akhir')
            if lang=='zh' and re.search(r'[A-Za-z]',t): errs.append(ctx+' huruf Latin di kalimat zh')
            if not kp: errs.append(ctx+' kunci kosong');continue
            ok=True;p=0
            if lang in LEKAT:
                for x in kp:
                    m=re.match(r'^(.*?)(?:#(\d+))?$',x);c=t.replace('İ','i').lower().count(m[1].replace('İ','i').lower())
                    if c<int(m[2] or 1) or (not m[2] and c!=1): errs.append(ctx+' kunci %r muncul %d kali'%(x,c));ok=False
                if not rom and lang in('ko','ru','ar'): errs.append(ctx+' romanisasi kosong');ok=False
            for x in ([] if lang in LEKAT else kp):
                if cnt_once(t,x,lang in CJ)!=1: errs.append(ctx+' kunci %r muncul %d kali (harus 1)'%(x,cnt_once(t,x,lang in CJ)));ok=False;break
                j=t.find(x) if lang in CJ else (re.search(r'(?<![^\W_])'+re.escape(x)+r'(?![^\W_])',t,re.I).start())
                if j<p: errs.append(ctx+' urutan bagian kunci salah');ok=False;break
                p=j+len(x)
            if not ok: continue
            if lang=='fr':
                if not re.match(r'^/[^/|]+/$',rom): errs.append(ctx+' IPA wajib di kolom 5 (/.../)');continue
                if hl!='-' and any('#' not in x and cnt_once(arti,x,False)!=1 for x in parts(hl)): errs.append(ctx+' sorotan %r harus kata utuh dan muncul tepat sekali (atau pakai kata#n)'%hl);continue
            if lang=='es' and hl!='-' and any('#' not in x and cnt_once(arti,x,False)!=1 for x in parts(hl)): errs.append(ctx+' sorotan %r harus kata utuh dan muncul tepat sekali'%hl);continue
            if hl!='-' :
                hp=parts(hl);occ=[re.match(r'^(.*?)#(\d+)$',x) for x in hp]
                if any(m and arti.lower().count(m.group(1).lower())<int(m.group(2)) for m in occ): errs.append(ctx+' sorotan %r: kemunculan ke-n tidak ada'%hl);continue
                if not hp or not find_in(arti,[m.group(1) if m else x for x,m in zip(hp,occ)],False,True): errs.append(ctx+' sorotan %r tidak ada di arti'%hl);continue
            flatt=re.sub(r'\s+','',t)
            if any(x!='-' and re.sub(r'#\d+$','',x).lower() not in arti.lower() for x in parts(dimid)): errs.append(ctx+' sorotan gelap tidak ada di arti');continue
            if any(x!='-' and re.sub(r'\s+','',re.sub(r'#\d+$','',x)) not in flatt for g in fh.split('//') for x in parts(g.strip())): errs.append(ctx+' sorotan asing tidak ada di kalimat');continue
            if dimid: hl=hl+' // '+dimid
            sy=lang in CJ+LEKAT
            n=len(re.sub(r'[\s.?!,؟،\u064B-\u0652\u0670]+','',t)) if sy else len(re.findall(r'\w+',t))
            lim=(5,70,16) if sy else (4,32,6)
            bl=0
            for x in kp:
                w=len(re.sub(r'#\d+$|[\s\u064B-\u0652\u0670]','',x)) if sy else len(re.findall(r'\w+',x));bl+=w
                if w>lim[2]: warn.append(ctx+' potongan kunci terlalu panjang untuk soal rumpang')
            if len(kp)>3 or n<lim[0] or n>lim[1] or bl>n*.5: warn.append(ctx+' tidak lolos syarat soal rumpang (panjang %d, kunci %d)'%(n,bl))
            nk=t.lower()
            if nk in seen: errs.append(ctx+' kalimat ganda = baris %d (ganti kalimat ini)'%seen[nk]);continue
            seen[nk]=ln
            if lang=='zh': rom=G.pin_tokens(sent,dmp['pin'],errs,ctx)
            if len(out[cur])>=N: errs.append(ctx+' lebih dari %d kalimat untuk kartu ini'%N);continue
            out[cur].append([t,rom,arti,'…'.join(kp) if False else (' … '.join(kp) if len(kp)>1 else kp[0]),hl]+([fh] if fh else []));total+=1
    if lang in BARU+['fr','es']:errs+=[w+' (panjangkan kalimat atau pendekkan kunci)' for w in warn];warn=[]  # bahasa baru: tiap kalimat wajib bisa jadi soal rumpang
    return out,errs,warn,total
def main():
    global LVL
    a=[x for x in sys.argv[1:] if x!='--pasang']
    if len(a)!=3:sys.exit(__doc__)
    import gramdb as D
    lang,LVL,f=a;B=D.Bhs(lang);bank,errs,warn,tot=build(lang,G.dump(),[f]);bank={k:v for k,v in bank.items() if v}
    semua={r[0]:k for k,v in B.kal.items() if k not in bank for r in v}
    for k,v in bank.items():
        for r in v:
            if r[0] in semua:errs.append('kalimat sudah ada di kartu %s: %s'%(semua[r[0]],r[0]))
            if len(r)<6:errs.append('sorotan kalimat asing (kolom 6) belum ada: '+r[0])
    for e in errs[:40]:print('  !',e)
    for w in warn[:20]:print('  ~',w)
    print(lang,LVL,len(bank),'kartu (%d penuh=%d kalimat)'%(sum(len(v)>=N for v in bank.values()),N),tot,'kalimat',len(errs),'galat')
    if errs or '--pasang' not in sys.argv:sys.exit(1 if errs else 0)
    B.kal.update(bank);B.simpan();print('✓ masuk database; lanjut: python3 tools/rakit.py --cek')
if __name__=='__main__': main()
