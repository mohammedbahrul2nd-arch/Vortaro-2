#!/usr/bin/env python3
"""Generator KALIMAT BAWAAN kartu grammar (GSB): python3 tools/gsb_build.py [lang ...]
Sumber: tools/gsb_src/<lang>_<level>.txt  (mis. zh_HSK1.txt)
  #<indeks kartu pada daftar D.G bahasa+level itu, mulai 0> judul (komentar)   <- awal blok kartu (node tests/gcl_report.js --list zh "HSK 1")
  kalimat | arti Indonesia | potongan kunci | sorotan Indonesia
  - zh: kalimat boleh dipisah spasi per kata (pinyin otomatis dari kamus data; override 咱们{zánmen}); disimpan TANPA spasi.
  - ja: kolom 5 = romaji (opsional).  de/nl/en/eo: tanpa romanisasi.
  - kunci: potongan terpendek yang utuh dari kalimat (SATU jawaban wajar); pola terpisah: 'A … B'. Harus muncul TEPAT SEKALI.
  - sorotan: potongan di kolom arti (salin persis, huruf besar/kecil bebas); pola terpisah 'A … B'; 'kata#2' = hanya kemunculan ke-2; '-' bila tak ada padanan (tidak menyorot apa pun).
  Maks 15 kalimat per kartu (GSBN). >=15 -> kartu tidak memakai Pustaka lagi.
Keluaran: docs/js/gsb-all.js (gabungan semua bahasa/level)  + sinkron daftar <script> di docs/index.html dan SHELL di docs/sw.js.
"""
import sys,os,re,json,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import gcl_build as G
ROOT=G.ROOT;N=15
CJ=('zh','ja')
LEKAT=tuple(re.findall(r"'(\w+)'",re.search(r'const LEKAT=new Set\(\[(.*?)\]\)',open(os.path.join(ROOT,'docs/js/gram.js'),encoding='utf8').read())[1]))  # satu sumber: docs/js/gram.js; akhiran menempel: kunci boleh potongan di dalam kata, «kunci#n» = kemunculan ke-n, spasi dipertahankan
BARU=sorted({os.path.basename(os.path.dirname(p))[:-4] for p in glob.glob(os.path.join(ROOT,'tools/*_src/kalimat_*.txt'))})  # otomatis; bahasa baru yang sudah punya kalimat (tools/gsb_tanda.py)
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
        lv=re.match(r'^%s_(.+)\.txt$'%lang,os.path.basename(f)).group(1)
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
    if lang in('fr','es'):  # kalimat A1 (dan 2 kartu lama es A2) ditulis sebelum aturan ini: cukup peringatan
        q=os.path.join(ROOT,'tools/%s_src/gsb_lama_A2.txt'%lang);m=len(open(q,encoding='utf8').read().split('\n')) if os.path.exists(q) else 0
        lama=lambda w:w.startswith(lang+'_A1') or int(re.match(r'[^:]+:(\d+)',w)[1])<=m+1
        errs+=[w+' (panjangkan kalimat atau pendekkan {…})' for w in warn if not lama(w)];warn=[w for w in warn if lama(w)]
    elif lang in BARU:errs+=[w+' (panjangkan kalimat atau pendekkan {…})' for w in warn];warn=[]  # bahasa baru: tiap kalimat wajib bisa jadi soal rumpang
    return out,errs,warn,total
LOADER="""/* DIBUAT oleh tools/gsb_build.py; jangan edit manual. D2: kalimat bawaan dimuat SETELAH aplikasi tampil, bahasa aktif lebih dulu. */
const GSB_LANGS=__L__,gsbAda=new Set();let gsbJalan=0;
function gsbMuat(){
 if(gsbJalan||globalThis.GSB_INLINE)return;
 const akt=(typeof S!='undefined'&&S.o&&S.o.lang)||'',l=[...(typeof aktifLg=='function'&&typeof D!='undefined'?aktifLg():[]),akt,...GSB_LANGS].find(x=>GSB_LANGS.includes(x)&&!gsbAda.has(x));if(!l)return;
 gsbJalan=1;const s=document.createElement('script');s.src='js/gsb-'+l+'.js';
 s.onload=()=>{gsbAda.add(l);gsbJalan=0;if(typeof g4Muat=='function')g4Muat(l);try{GMVER.sigG=null}catch(e){}
  /* gambar ulang sekali untuk bahasa aktif, kecuali pengguna sedang mengetik atau panel terbuka */
  if(l==akt){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!document.querySelector('.edm'))try{render()}catch(e){}}
  setTimeout(gsbMuat,60)};
 s.onerror=()=>{s.remove();gsbJalan=0};/* dicoba lagi saat online */
 document.body.appendChild(s)}
if(typeof window!='undefined')window.addEventListener('online',()=>gsbMuat());
"""
def sync(names):
    """index.html hanya memuat gsb-load.js; berkas per bahasa masuk SHELL sw.js (offline) dan dimuat belakangan."""
    p=os.path.join(ROOT,'docs','index.html');s=open(p,encoding='utf8').read()
    s=re.sub(r'(<script src="js/gsb-[^"]+"></script>)+','',s)
    a='<script src="js/ai-cloze.js"></script>';assert a in s
    s=s.replace(a,'<script src="js/gsb-load.js"></script>'+a,1);open(p,'w',encoding='utf8').write(s)
    p=os.path.join(ROOT,'docs','sw.js');s=open(p,encoding='utf8').read()
    s=re.sub(r"'js/gsb-[^']+',","",s);a="'js/ai-cloze.js',";assert a in s
    s=s.replace(a,''.join("'js/%s',"%n for n in ['gsb-load.js']+names)+a,1);open(p,'w',encoding='utf8').write(s)
def main():
    dmp=G.dump();langs=list(G.OUT)+['fr','es']+BARU;bad=0;chunks={}  # D2: selalu bangun SEMUA bahasa -> satu berkas per bahasa docs/js/gsb-<bahasa>.js
    for lang in langs:
        for f in sorted(glob.glob(os.path.join(ROOT,'tools','gsb_src',lang+'_*.txt'))):
            lv=re.match(r'^%s_(.+)\.txt$'%lang,os.path.basename(f)).group(1)
            bank,errs,warn,tot=build(lang,dmp,[f])
            for e in errs[:40]: print('  !',e)
            for w in warn[:20]: print('  ~',w)
            if errs: bad+=len(errs)
            full=sum(1 for v in bank.values() if len(v)>=N)
            body=',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in bank.items() if v)
            fn='gsb-%s-%s.js'%(lang,lv)
            chunks.setdefault(lang,[]).append('/* Kalimat bawaan kartu grammar (%s %s) — DIBUAT oleh tools/gsb_build.py dari tools/gsb_src/%s_%s.txt; jangan edit manual. Baris: [kalimat, romanisasi, arti, kunci, sorotan Indonesia] */\nObject.assign(GSB,{\n%s\n});\n'%(lang,lv,lang,lv,body))
            print(fn,len([v for v in bank.values() if v]),'kartu (%d penuh=%d kalimat)'%(full,N),tot,'kalimat',len(errs),'galat')
    out=os.path.join(ROOT,'docs','js');names=['gsb-%s.js'%l for l in chunks]
    for fn in os.listdir(out):
        if fn.startswith('gsb-') and fn not in names+['gsb-load.js']: os.remove(os.path.join(out,fn))
    for l,c in chunks.items():
        hdr='/* Kalimat bawaan kartu grammar (%s) — DIBUAT oleh tools/gsb_build.py; jangan edit manual. */\n'%l
        open(os.path.join(out,'gsb-%s.js'%l),'w',encoding='utf8').write(hdr+''.join(c))
    open(os.path.join(out,'gsb-load.js'),'w',encoding='utf8').write(LOADER.replace('__L__',json.dumps(list(chunks))))
    sync(names);sys.exit(1 if bad else 0)
if __name__=='__main__': main()
