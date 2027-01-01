#!/usr/bin/env python3
"""Pasang SOAL ISIAN GRAMMAR (game Grammar Cloze, GCX):
  python3 tools/gcl_build.py <kode> "<LEVEL>" berkas.txt             -> periksa saja
  python3 tools/gcl_build.py <kode> "<LEVEL>" berkas.txt --pasang    -> tulis ke docs/database/game/soal_grammar.json
Isi berkas:
  #<nomor kartu pada level itu, mulai 0> judul kartu (komentar)   <- awal blok kartu (daftar: node tests/gcl_report.js --list <kode> "<LEVEL>")
  kalimat dengan ___ | jawaban | terjemah Indonesia | petunjuk | romaji/kana (ja) | pengecoh terlarang a~b
  jawaban: alternatif dipisah ~ (yang pertama = utama); beberapa celah dipisah ;  (mis. 不但~不仅;而且~也)
  zh: kalimat dipisah spasi per kata; pinyin dibuat otomatis (override: 咱们{zánmen}); pengecoh terlarang di kolom 5
Minimal 2 soal per kartu. Kartu yang sudah punya soal: soal lamanya DIGANTI. Kunci hafalan = nomor soal, jadi jangan mengubah urutan soal lama."""
import sys,os,re,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=('zh','ja','de','en','nl','eo')  # bahasa yang punya game gcl_ (GCLG di gamedata-b.js)
PUN='，。！？、：；“”‘’（）…—,.!?:;"\'()'
BAD=re.compile(r'undefined|\bnull\b|\bNaN\b|\[object')
PIN_EXTRA={'弟弟':'dìdi','论':'lùn','彩笔':'cǎibǐ','柳树':'liǔshù','盛':'chéng','烫':'tàng','亲戚':'qīnqi','沾':'zhān','土':'tǔ','饭粒':'fànlì','粒':'lì','浇':'jiāo','娇气':'jiāoqi','淋':'lín','惹':'rě','丝':'sī','倔':'juè','私':'sī','抖':'dǒu','逗':'dòu','愣':'lèng','哈尔滨':'Hā\'ěrbīn','事儿':'shìr','音':'yīn','导':'dǎo','充实':'chōngshí','哄':'hǒng','众':'zhòng','恼':'nǎo','益':'yì','及':'jí','许':'xǔ','意':'yì','蹦':'bèng','悠久':'yōujiǔ','所':'suǒ','盘':'pán','挥':'huī','谢':'xiè','操心':'cāoxīn','栋':'dòng','么':'me','孩':'hái','命':'mìng','食':'shí','脑':'nǎo','故':'gù','房':'fáng','椅':'yǐ','文':'wén','商':'shāng','量':'liàng','佩服':'pèifú','尾':'wěi','号楼':'hàolóu','不一会儿':'bùyíhuìr','什么的':'shénmede','玩':'wán','照相':'zhàoxiàng','一会儿':'yíhuìr','妹妹':'mèimei','姐姐':'jiějie','爸爸':'bàba','零':'líng','第':'dì','们':'men','地':'de','得':'de','的':'de','了':'le','都':'dōu','还':'hái','觉得':'juéde','睡觉':'shuìjiào','没':'méi','哪':'nǎ','几':'jǐ','什么':'shénme','一起':'yìqǐ','一边':'yìbiān','一块儿':'yíkuàir','早点儿':'zǎodiǎnr','玩儿':'wánr','事':'shì','把':'bǎ','钥匙':'yàoshi','有点儿':'yǒudiǎnr','点儿':'diǎnr','一点儿':'yìdiǎnr','李':'lǐ','画儿':'huàr','照相机':'zhàoxiàngjī','玫瑰':'méigui','奇怪':'qíguài','欧洲':'Ōuzhōu','并':'bìng','机':'jī','觉':'jiào','第一':'dìyī','里':'li','南':'nán','个个':'gègè','活儿':'huór','难怪':'nánguài','怪':'guài','鸟儿':'niǎor','瓶子':'píngzi','灰尘':'huīchén','支':'zhī','子':'zi','带子':'dàizi','绳子':'shéngzi','批':'pī','桌上':'zhuōshang','沙':'shā','灰':'huī','砍':'kǎn','掌':'zhǎng','广州':'Guǎngzhōu','州':'zhōu','火':'huǒ','言':'yán','木':'mù','夕':'xī','砖':'zhuān','瓦':'wǎ','桌':'zhuō','首':'shǒu','明':'míng','夸':'kuā'}  # koreksi/kamus tambahan (menimpa hasil otomatis)
def dump():
    r=subprocess.run(['node',os.path.join(ROOT,'tools','gcl_dump.js')],capture_output=True,text=True,check=True,cwd=ROOT)
    d=json.loads(r.stdout);d['pin'].update(PIN_EXTRA);return d
def pin_tokens(s,pin,errs,ctx):
    out=[]
    s=re.sub(r'([^\s{}'+re.escape(PUN)+r']+(?:\{[^}]*\})?)',r' \1 ',re.sub(r'(\{[^}]*\})',lambda m:m.group(1).replace(' ','\u0001'),s))
    for tok in s.split():
        tok=tok.replace('\u0001',' ')
        m=re.match(r'^(.*?)\{([^}]+)\}$',tok)
        if m: out.append(m.group(2));continue
        lead=re.match('^['+re.escape(PUN)+']*',tok).group(0);tr=re.search('['+re.escape(PUN)+']*$',tok).group(0)
        core=tok[len(lead):len(tok)-len(tr)] if len(tok)>len(lead)+len(tr) else ''
        if not core: out.append(tok);continue
        segs=[];i=0
        if core in pin: segs=[pin[core]]
        else:
            while i<len(core):
                for j in range(len(core),i,-1):
                    if core[i:j] in pin: segs.append(pin[core[i:j]]);i=j;break
                else:
                    if re.match(r'[A-Za-z0-9]',core[i]): segs.append(core[i]);i+=1
                    else: errs.append('pinyin? %r di %s'%(core[i:],ctx));segs.append('?');i=len(core)
        out.append(lead+''.join(segs)+tr)
    r=' '.join(out)
    for a,b in {'，':',','。':'.','！':'!','？':'?','、':',','：':':','；':';','“':'"','”':'"'}.items(): r=r.replace(a,b)
    r=re.sub(r'\s+([,.!?:;])',r'\1',r)
    for k,c in enumerate(r):
        if c.isalpha(): r=r[:k]+c.upper()+r[k+1:];break
    return r
def parse_answers(a,ngap):
    gaps=[[x.strip() for x in g.split('~') if x.strip()] for g in a.split(';')]
    if len(gaps)!=ngap: raise ValueError('jumlah celah %d != jawaban %d'%(ngap,len(gaps)))
    if any(not g for g in gaps): raise ValueError('jawaban kosong')
    return gaps[0] if ngap==1 else [g[0] if len(g)==1 else g for g in gaps]
def soal(lang,raw,pin,errs,ctx):
    """satu baris teks -> [kalimat, jawaban, arti, petunjuk, baca, terlarang]"""
    p=[x.strip() for x in raw.split('|')]
    if len(p)<3: errs.append('kolom kurang '+ctx);return None
    sent,ans,tr=p[0],p[1],p[2];hint=p[3] if len(p)>3 else '';extra=p[4] if len(p)>4 else '';ban=p[5].split('~') if len(p)>5 and p[5] else []
    if lang=='zh': ban=extra.split('~') if extra else [];extra=''
    ng=sent.count('___')
    if ng<1: errs.append('tanpa ___ '+ctx);return None
    try: a=parse_answers(ans,ng)
    except Exception as e: errs.append('%s %s'%(e,ctx));return None
    disp=re.sub(r'\{[^}]*\}','',sent)
    gl=[a] if ng==1 else [g if isinstance(g,list) else [g] for g in a]
    filled=sent
    for g in gl: filled=filled.replace('___',g[0],1)
    if BAD.search(sent+tr+hint): errs.append('kata terlarang '+ctx)
    q=[disp,a,tr,hint,pin_tokens(filled,pin,errs,ctx) if lang=='zh' else extra]
    if ban: q.append(ban)
    while q and q[-1]=='': q.pop()
    return q
def teks(lang,q):
    """kebalikan soal()"""
    q=q+['']*(6-len(q));ng=q[0].count('___');a=q[1] if ng>1 else [q[1]]
    j=';'.join('~'.join(x) if isinstance(x,list) else x for x in a);ban='~'.join(q[5])
    return '|'.join([q[0],j,q[2],q[3]]+([ban] if lang=='zh' else [q[4],ban])).rstrip('|')
class Bank:
    """isi game/soal_grammar.json: b[id kartu]=[soal, …]"""
    def __init__(s):
        import gramdb as D
        s.D=D;s.t=D.baca('game/soal_grammar');s.b={}
        for r in s.t['baris']:s.b.setdefault(r[0],[]).append(r[2:])
    def simpan(s):s.t['baris']=[[k,i]+q for k,v in s.b.items() for i,q in enumerate(v)];s.D.tulis('game/soal_grammar',s.t)
def main():
    a=[x for x in sys.argv[1:] if x!='--pasang']
    if len(a)!=3 or a[0] not in OUT:sys.exit(__doc__)
    lang,lv,f=a;d=dump();lst=[c for c in d['cards'][lang] if c[1]==lv];errs=[];bank={};cur=None
    for ln,raw in enumerate(open(f,encoding='utf8'),1):
        raw=raw.rstrip('\n');ctx='%s:%d'%(os.path.basename(f),ln)
        if not raw.strip() or raw.startswith('//'):continue
        if raw.startswith('#'):
            m=re.match(r'^#(\d+)',raw)
            if not m or int(m[1])>=len(lst):errs.append('nomor kartu salah '+ctx);cur=None;continue
            cur=lst[int(m[1])][0];bank[cur]=[];continue
        if cur is None:errs.append('soal tanpa kartu '+ctx);continue
        q=soal(lang,raw,d['pin'],errs,ctx)
        if q:bank[cur].append(q)
    for k,v in bank.items():
        if len(v)<2:errs.append('kartu %s hanya %d soal'%(k,len(v)))
    B=Bank()
    for k,v in bank.items():
        if len(v)<len(B.b.get(k,[])):errs.append('kartu %s: soal berkurang dari %d menjadi %d (jadwal hafalan soal yang hilang ikut hilang)'%(k,len(B.b[k]),len(v)))
    for e in errs[:60]:print('  !',e)
    print(lang,lv,len(bank),'kartu',sum(map(len,bank.values())),'soal,',len(errs),'galat')
    if errs or '--pasang' not in sys.argv:sys.exit(1 if errs else 0)
    B.b.update(bank);B.simpan();print('✓ masuk database; lanjut: python3 tools/rakit.py --cek')
if __name__=='__main__': main()
