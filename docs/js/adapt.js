/* ===== Vortaro 8.7.0: 🎯 ADAPTASI LEVEL (fitur sendiri, terpisah dari 🧬 Kosakata) =====
   Alur: tempel teks -> pilih level -> aplikasi memindai % kosakata yang sudah setara level itu
         -> prompt AI (sederhanakan ke level itu, sekaligus daftar KOSAKATA BARU lengkap bacaan + arti)
         -> tempel SATU jawaban AI -> dapat teks adaptasi + kartu flashcard baru -> [Cukup] atau [Sederhanakan lagi].
   Bagian 1: pemindai persentase level (adCover)   Bagian 2: prompt (adPrompt)
   Bagian 3: penguraian jawaban AI (teks + blok KOSAKATA BARU)   Bagian 4: layar #adm
   Memakai: vtAnn (teks.js), xcCands/xcFind/xcCommit/xcLevels/xcLv/xcNorm (kosabaru.js), libParse/libSaveR (pustaka.js). */

let AD={cp:0,reg:'',gen:'',orig:'',undo:null,prev:null,nv:30,L:'',lv:'',src:'',tp:'',step:'in',round:1,cov:null,out:'',res:null,acc:[],learn:1,hist:[],fixP:null,fixMsg:'',known:new Set(),split:1,parts:[],pi:0,done:[]};
const adEl=id=>document.getElementById(id),adV=id=>{const e=adEl(id);return e?e.value:''};

/* ---------- 1. pemindai level ---------- */
function adLvIdx(L,v){const t=xcLv(L,v);return t?xcLevels(L).indexOf(t):-1}
/* teks -> daftar kalimat (satu baris atau lebih; dipenggal di . ! ? 。！？) */
function adSplit(text){const out=[];String(text||'').replace(/\r/g,'').split(/\n+/).forEach(l=>{l=l.trim();if(!l)return;const m=l.match(/[^.!?。！？]+[.!?。！？]*/g)||[l];m.forEach(x=>{x=x.trim();if(x)out.push(x)})});return out}
/* v8.7.4 Tahap 4: teks panjang dipotong per bagian (paragraf dikelompokkan ≤ ~1200 karakter / 18 kalimat) */
const AD_LONG_CH=1500,AD_LONG_S=25,AD_PART_CH=1200,AD_PART_S=18;
function adParts(src){const t=String(src||'').trim(),ss=adSplit(t);if(t.length<=AD_LONG_CH&&ss.length<=AD_LONG_S)return[t];
 const paras=t.replace(/\r/g,'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean),out=[];let cur=[],ch=0,n=0;
 const flush=()=>{if(cur.length){out.push(cur.join('\n\n'));cur=[];ch=0;n=0}};
 paras.forEach(q=>{const sq=adSplit(q),k=sq.length;
  if(k>AD_PART_S||q.length>AD_PART_CH){flush();let b=[],bc=0;sq.forEach(x=>{if(b.length&&(bc+x.length>AD_PART_CH||b.length>=AD_PART_S)){out.push(b.join('\n'));b=[];bc=0}b.push(x);bc+=x.length});if(b.length)out.push(b.join('\n'));return}
  if(cur.length&&(ch+q.length>AD_PART_CH||n+k>AD_PART_S))flush();cur.push(q);ch+=q.length;n+=k});flush();return out.length?out:[t]}
function adSetParts(){AD.parts=AD.src.trim()?adParts(AD.src):[];AD.pi=0;AD.done=[]}
const adMulti=()=>!!AD.split&&AD.parts.length>1,adCur=()=>adMulti()?(AD.parts[AD.pi]||''):AD.src;
/* kandidat belum-terindeks. Jepang: xcCands mengembalikan deretan campur kanji+kana (政策を, されています) -> ambil hanya deretan kanji (≥2 huruf, atau satu kanji yang berdiri sendiri) */
function adCands(L,ss){const a=xcCands(L,ss);if(L!='ja')return a;const m=new Map();
 a.forEach(c=>{const ps=c.w.match(/[㐀-鿿々]+/g)||[];ps.forEach(w=>{if(w.length<2&&c.w!==w)return;const o=m.get(w);if(o)o.n+=c.n;else m.set(w,{w,n:c.n,ctx:c.ctx,i:c.i})})});
 return Array.from(m.values()).sort((x,y)=>y.n-x.n)}
/* v8.7.1: pencocokan CADANGAN (langkah terakhir, hanya petunjuk, tidak pernah dihitung "dikenal"): akhiran per bahasa -> kata kamus.
   adBases(L): Map huruf-kecil kata tunggal kamus -> bentuk kamus asli. adStem(L,w): kata kamus yang mungkin menjadi dasar w, atau ''. */
const AD_BASE={};
function adBases(L){if(AD_BASE[L])return AD_BASE[L];const m=new Map();
 for(const c of D.C)(c[3][L]||[]).forEach(e=>{const w=String(e[0]||'').toLowerCase().replace(/\([^)]*\)/g,'').split(/\s*[\/,;]\s*/)[0].replace(/^(?:to|der|die|das|de|het|een|sich|a|an|the)\s+/,'').trim();
  if(w&&!/\s/.test(w)&&w.length>=3&&!m.has(w))m.set(w,String(e[0]))});
 return AD_BASE[L]=m}
const AD_SUF={
 en:[[/ies$/,'y'],[/ied$/,'y'],[/(?:es|s)$/,''],[/ed$/,''],[/ed$/,'e'],[/ing$/,''],[/ing$/,'e'],[/(.)\1ed$/,'$1'],[/(.)\1ing$/,'$1'],[/ers?$/,''],[/est$/,''],[/ly$/,''],[/n't$/,'']],
 de:[[/(?:e|en|n|er|es|em|s|st|t|te|ten)$/,''],[/(?:e|st|t|te|ten|en)$/,'en'],[/^ge(.+)(?:t|en)$/,'$1en'],[/^ge(.+)t$/,'$1'],[/ä(?=[^aeiouäöü]*(?:e|er|en|s)?$)/,'a'],[/ö(?=[^aeiouäöü]*(?:e|er|en|s)?$)/,'o'],[/ü(?=[^aeiouäöü]*(?:e|er|en|s)?$)/,'u']],
 nl:[[/(?:en|s|e|t|te|de|ten|den|je|tje)$/,''],[/(?:t|te|de|ten|den|e)$/,'en'],[/^ge(.+)[dt]$/,'$1en'],[/zen$/,'s'],[/ven$/,'f']]};
function adStem(L,w){w=String(w||'').toLowerCase();if(w.length<4||L=='ja'||L=='zh')return'';const B=adBases(L);
 const ok=x=>x&&x.length>=3&&x!=w?B.get(x)||'':'';
 if(L=='eo'){const r=w.replace(/(?:[aoe]j?n?|[aiou]s|[ui]|[aio]nt[aoe]?j?n?)$/,'');if(r.length>=3&&r!=w)for(const v of['o','a','e','i']){const h=B.get(r+v);if(h)return h}return''}
 if(L=='de'){/* v8.9.2: partisip kuat (entschieden→entscheiden, geblieben→bleiben) & infinitif dengan «zu» (wegzuziehen→wegziehen) */
  const ab=x=>x.replace(/ie(?=[^aeiouäöü]{1,3}en$)/,'ei'),nz=x=>x.replace(/^([a-zäöüß]{2,}?)zu(?=[a-zäöüß]{3,}en$)/,'$1');
  for(const b of[nz(w),w.replace(/^ge(?=[a-zäöüß]{4,})/,''),ab(w),ab(w.replace(/^ge(?=[a-zäöüß]{4,})/,''))]){const h=ok(b);if(h)return h}}
 for(const[re,to]of AD_SUF[L]||[]){if(!re.test(w))continue;const h=ok(w.replace(re,to));if(h)return h}return''}
/* kata kamus (tanpa artikel/to) dari ref vtAnn, huruf kecil */
const adHw=w=>String(w||'').toLowerCase().replace(/\([^)]*\)/g,'').split(/\s*[\/,;]\s*/)[0].replace(/^(?:to|der|die|das|de|het|een|sich|a|an|the)\s+/,'').trim();
/* v8.7.4 Tahap 3: pengecualian hitungan KHUSUS adapt.js (Seleksi/XC_FW tidak diubah) */
const AD_FW={de:['sie','ihnen','ihr','ihre','ihren','ihrem','ihrer','ihres','wir','uns','unser','euch','mich','dich','mir','dir','mein','dein','bin','bist','seid','zum','zur','im','am','beim','vom','ans','aufs','fürs','ums','übers','durchs'],nl:['zij','jullie','hun','haar','mij','jou','jouw','uw','mijn','zijn','heb','hebt','ben','bent'],en:['nor','you','your','yours','them','their','theirs','she','her','hers','its'],eo:['mia','via','lia','ŝia','nia','ilia','min','vin','lin','ŝin','nin','ilin']};
/* nama diri (en/nl/eo): kata selalu berhuruf kapital dan tidak pernah di awal kalimat pada konteks yang ada. Jerman tidak dicoba (semua nomina berkapital). */
/* v8.8.9: nama orang/tempat umum (huruf kapital; bentuk genitif -s dikenali). Hanya yang tidak ambigu dengan kata biasa. */
const AD_NAMES=new Set(('anna maria peter paul hans karl thomas michael julia sarah lisa laura lena sophie max felix lukas jan tim tom john david james emma sven jonas klaus petra sabine monika andrea stefan markus eva ali budi siti ahmed mehmet hiroshi yuki kenji lars piet kees jeroen marieke sanne daan emily jack oliver george charlie '+
 'berlin münchen hamburg köln frankfurt stuttgart düsseldorf dresden leipzig bremen hannover nürnberg wien zürich genf bern basel salzburg deutschland österreich schweiz europa asien afrika amerika australien indonesien jakarta bali paris london rom madrid amsterdam brüssel moskau tokio peking japan china frankreich italien spanien polen türkei '+
 'nederland holland duitsland frankrijk engeland brussel rotterdam utrecht antwerpen tokyo beijing england germany france spain italy europe asia africa america australia indonesia vienna munich berlijn parizo londono romo eŭropo azio afriko ameriko japanio ĉinio francio germanio italio hispanio').split(' '));
const AD_NAMES_CJK=new Set('日本 中国 韓国 韓国人 東京 大阪 京都 北京 上海 台湾 香港 米国 アメリカ イギリス フランス ドイツ インドネシア ジャカルタ バリ 美国 英国 法国 德国 日本人 中国人 印度尼西亚 雅加达 台北 广州 深圳 韩国'.split(' '));
function adIsName(L,c){if(L=='ja'||L=='zh')return AD_NAMES_CJK.has(String(c.w||'')); /* v8.9.2: nama negara/kota umum ja/zh */{const w=String(c.w||'');if(w[0]&&w[0]===w[0].toUpperCase()&&w[0]!==w[0].toLowerCase()){const l=w.toLowerCase();if(AD_NAMES.has(l)||(/s$/.test(l)&&AD_NAMES.has(l.slice(0,-1))))return true}}
 if(L!='en'&&L!='nl'&&L!='eo')return false;const t=String(c.ctx||''),re=new RegExp('(^|[^\\p{L}\\p{M}])('+c.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\p{L}\\p{M}])','giu');let m,n=0;
 while((m=re.exec(t))){const a=m.index+m[1].length,w=m[2];if(w[0]!==w[0].toUpperCase()||w[0]===w[0].toLowerCase())return false;if(!t.slice(0,a).replace(/[\s"'«»“”‘’(\[-]+$/,'').length||/[.!?。！？:]\s*["'«»“”]?$/.test(t.slice(0,a)))return false;n++}
 return n>0}
/* sents: larik kalimat asing; ti: indeks level target; ext: Map kata-baru(norm)->indeks level (perkiraan setelah kartu baru ditambahkan) */
function adCover(L,sents,ti,ext){
 const ss=sents.map(f=>({f,i:''})),up=new Map(),fo=new Set(),cjkF=L=='zh'||L=='ja',uAll=new Set(),uIn=new Set(),kn=AD.known||new Set();let tot=0,inl=0,foN=0,nmN=0,frN=0;const nm=[];const hist=[],lowM=new Map(),bLo=ti>=2?ti-1:ti;let nK=0,bandN=0,nA=0;/* v8.9.0: sebaran level kata berlevel (untuk arah naik/turun) */
 sents.forEach(f=>{let segs=[];try{segs=vtAnn(L,f)}catch(e){}let p=0;
  segs.forEach(g=>{if(g.a<p)return;p=g.b;const r=g.refs&&g.refs[0];if(!r)return;if(g.gn>0)return;/* verba terpisah/phrasal: bagian ke-2 dst. tidak dihitung lagi */nA++;/* v8.9.1: semua token berrujukan (termasuk partikel kana) */if(L=='ja'&&/^[ぁ-ゟ]{1,2}$/.test(f.slice(g.a,g.b)))return;tot++;if(!cjkF){const sf=f.slice(g.a,g.b).toLowerCase();if(sf!=adHw(r.w)){foN++;fo.add(sf)}}const li=adLvIdx(L,r.lv);if(li>=0){hist[li]=(hist[li]||0)+1;nK++;if(li>=bLo&&li<=ti)bandN++;else if(li<bLo){const o=lowM.get(r.k)||{k:r.k,w:r.w,lv:r.lv,n:0};o.n++;lowM.set(r.k,o)}}
   uAll.add(r.k);if(li<0||li<=ti){inl++;uIn.add(r.k)}else{const o=up.get(r.k)||{k:r.k,w:r.w,lv:r.lv,m:r.m,n:0};o.n++;up.set(r.k,o)}})});
 let unN=0,unC=0;const un=[],cjk=L=='zh'||L=='ja';
 const uExt=new Set();
 adCands(L,ss).forEach(c=>{const nw=xcNorm(c.w);
  if(L=='zh'&&[...c.w].length==1&&!kn.has(nw)){frN+=c.n;return}/* karakter tunggal tak dikenal = serpihan kata majemuk yang gagal dipecah (依存, 日益); bukan kata */
  if((AD_FW[L]||[]).includes(c.w.toLowerCase())||adIsName(L,c)){nmN+=c.n;if(nm.length<30)nm.push(c.w);return}
  if(kn.has(nw)){tot+=c.n;inl+=c.n;uAll.add('~'+nw);uIn.add('~'+nw);return}
  unN+=c.n;uAll.add('~'+nw);let h=ext?ext.get(nw):null;
  if(h==null&&ext&&!cjk)for(const[k,v]of ext)if(k.length>=4&&nw.startsWith(k)&&nw.length-k.length<=3){h=v;break}
  if(h!=null&&h<=ti){unC+=c.n;uExt.add('~'+nw)}else un.push(c)});
 if(!cjk)un.forEach(c=>{const h=adStem(L,c.w);if(h)c.maybe=h});
 let eff=-1;if(nK>=5){let cum=0;for(let j=0;j<hist.length;j++){cum+=hist[j]||0;if(cum*100>=nK*AD_EFF){eff=j;break}}}
 const T=tot+unN,upA=Array.from(up.values()),upN=upA.reduce((a,x)=>a+x.n,0);
 const P=x=>T?Math.round(x*100/T):0;
 const U=uAll.size,PU=x=>U?Math.round(x*100/U):0;
 return{hist,nK,nA,band:bandN,bandPct:nK?Math.round(bandN*100/nK):0,eff,lowL:Array.from(lowM.values()).sort((a,b)=>b.n-a.n),nmN,frN,nm,uT:U,pctU:PU(uIn.size),pctU2:PU(uIn.size+uExt.size),nS:sents.length,T,inl,upN,unN,unC,foN,foW:fo.size,unW:un.length,mbW:un.filter(c=>c.maybe).length,pct:P(inl),pct2:P(inl+unC),pUp:P(upN),pUn:P(unN-unC),up:upA.sort((a,b)=>b.n-a.n),un:un.sort((a,b)=>b.n-a.n)}}
function adRun(){/* pindai teks sumber dengan pengaturan sekarang */
 const L=AD.L,ti=adLvIdx(L,AD.lv);const cur=adCur();AD.cov=cur.trim()&&ti>=0?adCover(L,adSplit(cur),ti):null;if(AD.cov){AD.cov.gm=adGram(L,adSplit(cur),ti);AD.cov.sg=adLvSug(L,adSplit(cur),ti,AD.cov.pct);
  const w=adMulti()?adCover(L,adSplit(AD.src),ti):AD.cov;AD.cov.dir=adDirOf(w,ti);/* v8.9.0: arah otomatis dari level terpilih */
  /* v8.9.1: niat naik/turun dihitung ULANG tiap putaran dari teks ASLI (AD.orig bila putaran>=2), pada level terpilih sekarang */
  const bs=AD.round>1&&AD.orig&&AD.orig.trim()?adCover(L,adSplit(AD.orig),ti):w;AD.upm=adDirOf(bs,ti)=='naik'}else AD.upm=false;return AD.cov}

/* ---------- 1b. v8.7.8: pindai pola tata bahasa (HEURISTIK regex, hanya de/en/ja; bahasa lain kosong) ---------- */
/* v8.8.5 Tahap D: pola dengan lookaround Unicode (\b tidak mengenali ä/ö/ü/ĝ); entri ke-4 true = pola leksikal: dilewati bila kata yang cocok sudah dikenal di level <= target.
   Daftar pengecualian dipakai untuk mengurangi salah positif (gegen/geben/gehen ≠ Partizip II, adjektiva ≠ Passiv, would like = A2). */
const adRx=(s,f)=>new RegExp(s.replace(/«/g,'(?<![\\p{L}])').replace(/»/g,'(?![\\p{L}])'),f||'iu');
const AD_PDE='(?:(?:an|auf|aus|ein|mit|vor|zu|ab|nach|fest|weg|zurück|her|hin)?ge(?!(?:gen|ben|hen|rn|rne|nug|nau|lten)»)\\p{L}{2,}(?:t|en))»';
const AD_PNL='(?!(?:geen|genoeg|gewoon|gelukkig|gezellig|gelijk|gezond|gebouw|gebied|gezin|geluid|gesprek|gevoel|gezicht|gerecht|gebruik)»)ge\\p{L}{2,}(?:d|t|en)»';
const AD_GP={
 de:[['Perfekt (haben/sein + Partizip II)','A2',adRx('«(?:habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)»(?:\\s+\\S+){0,6}?\\s+'+AD_PDE)],['Nebensatz weil/dass/wenn','A2',adRx('«(?:weil|dass|wenn)»')],
  ['Nebensatz obwohl/damit/während','B1',adRx('«(?:obwohl|damit|während|nachdem|bevor)»')],['um … zu + Infinitiv','B1',adRx('«um»(?:\\s+\\S+){0,8}?\\s+zu\\s+\\p{L}+en»')],['Passiv (werden + Partizip II)','B1',adRx('«(?:wird|werden|wurde|wurden)»(?:\\s+\\S+){0,6}?\\s+'+AD_PDE)],
  ['Konjunktiv II (würde/hätte/wäre)','B1',adRx('«(?:würde|würden|würdest|hätte|hätten|wäre|wären|könnte|könnten)»')],['Plusquamperfekt','B1',adRx('«(?:hatte|hatten|war|waren)»(?:\\s+\\S+){0,6}?\\s+'+AD_PDE)],
  ['Genitiv (des/der + nomen-s)','B2',adRx('«des»\\s+\\p{L}+(?:s|es)»')],['Nominalisierung (-ungen, -keiten, -heiten)','B2',adRx('«\\p{L}{4,}(?:ungen|keiten|heiten)»'),true],
  ['Nebensatz falls/sobald/solange/indem/sodass','B1',adRx('«(?:falls|sobald|solange|indem|sodass)»')],['Zweiteilige Konnektoren (sowohl…als auch, weder…noch, entweder…oder, je…desto)','B2',adRx('«(?:sowohl|weder|entweder)»(?:\\s+\\S+){1,8}?\\s+«(?:als|noch|oder)»|«je»(?:\\s+\\S+){1,8}?\\s+«(?:desto|umso)»')],['Relativpronomen dessen/deren','B2',adRx('«(?:dessen|deren)»')],
  ['Genitiv-Präposition (aufgrund, angesichts, infolge, hinsichtlich)','C1',adRx('«(?:aufgrund|angesichts|infolge|mithilfe|anlässlich|hinsichtlich|bezüglich|seitens)»')],['Genitiv-/Dativ-Präposition (wegen, trotz, statt/anstatt, innerhalb, außerhalb, dank)','B1',adRx('«(?:wegen|trotz|statt|anstatt|innerhalb|außerhalb|dank)»')],['Funktionsverbgefüge (in Betracht ziehen, zur Verfügung stehen)','C1',adRx('«(?:in\\s+Betracht|zur\\s+Verfügung|zur\\s+Kenntnis|in\\s+Anspruch)»')]],
 en:[['Present perfect','B1',/\b(?:have|has)\s+(?:\w+ed|been|done|gone|seen|made|taken|had|got|given|known)\b/i],['Passive','B1',/\b(?:is|are|was|were|been|being)\s+(?!(?:tired|excited|interested|worried|scared|bored|surprised|pleased|married|crowded|relaxed|embarrassed|confused|annoyed|shocked|amazed|disappointed|frightened|satisfied|retired|used|closed|packed|prepared|limited|talented|advanced|supposed|related|located|named|called)\b)(?:\w+ed|made|done|given|taken|known|seen|written|built)\b/i],
  ['Conditional (would)','B1',/\bwould\b(?!\s+(?:you\s+like|you\s+mind|like|love|prefer|rather)\b)/i],['Relative whose/whom','B2',/\b(?:whom|whose)\b/i],['Past perfect / would have','B2',/\b(?:had\s+(?:been|\w+ed)|would have|could have|should have)\b/i],['Concessive although/despite','B2',/\b(?:despite|whereas|nevertheless|notwithstanding|in spite of)\b/i]/* v8.10.4: although/even though = B1, tidak lagi ditandai */,
  ['Present perfect continuous','B1',/\b(?:have|has)\s+been\s+\w+ing\b/i],['Wish / if only','B2',/\bif only\b|\bwish(?:ed)?\b[^.!?]{0,25}\b(?:were|had|would|could)\b/i],['Future perfect (will have + participle)','B2',/\bwill have\s+(?:been|\w+ed|done|gone|made|taken|seen)\b/i],['Negative inversion (never/rarely/not only + auxiliary)','C1',/\b(?:never|rarely|seldom|hardly|scarcely|not only)\s+(?:have|has|had|did|do|does|can|could|will|would)\s+(?:I|you|he|she|we|they|it|\w+)\b/i],
  ['Subjunctive (suggest/insist that + base form)','C1',/\b(?:suggest|recommend|insist|demand|propose|require)(?:s|ed|ing)?\s+that\s+\w+\s+(?:be|not\s+be|have|not\s+have)\b/i],['Inverted conditional (Had I… / Were it… / Should you…)','C1',/^(?!.*\?\s*$)\s*(?:had|were|should)\s+(?:I|you|he|she|we|they|it)\b[^,]*,/i]],
 ja:[['〜なければならない','N4',/なければなり|なくてはいけ|なくてはなら/],['〜ので','N4',/ので(?!す)/],['〜ようと思う','N4',/ようと思/],['受身・可能 〜られる','N4',/られ(?:る|ます|た|て|ない)/],
  ['〜ことになる','N3',/ことにな[るっ]/],['〜ようにする/なる','N3',/ように(?:し|す|な)/],['〜わけ','N3',/わけ(?:が|で|に|だ)/],['〜によって/により','N3',/によって|により/],['〜ばかり','N3',/ばかり/],['使役受身 〜させられる','N3',/させられ/],
  ['〜とされている','N2',/とされて/],['〜にもかかわらず','N2',/にもかかわらず/],['〜ざるを得ない','N2',/ざるを得/],
  ['〜はずだ','N4',/はず(?:だ|です|が|の|な)/],['〜に違いない','N3',/に違いな/],['〜わけにはいかない','N3',/わけにはいかな/],['〜に対して/に対する','N3',/に対し[てよ]|に対する/],['〜に関して/に関する','N3',/に関して|に関する/],
  ['〜において/における','N2',/において|における/],['〜をはじめ','N2',/をはじめ/],['〜つつある','N2',/つつあ/],['〜がちだ','N2',/がち(?:だ|で|な|です)/],['〜に伴い','N2',/に伴[いっうえ]/],['〜をめぐって','N2',/をめぐ[っる]/],['〜かねない','N1',/かねな/],['〜ずにはいられない','N1',/ずにはいられ/]],
 nl:[['Perfectum (hebben/zijn + voltooid deelwoord)','A2',adRx('«(?:heb|hebt|heeft|hebben|ben|bent|is|zijn)»(?:\\s+\\S+){0,5}?\\s+'+AD_PNL)],['Bijzin omdat/zodat','A2',adRx('«(?:omdat|zodat)»')],
  ['Bijzin terwijl/hoewel/nadat/voordat','B1',adRx('«(?:terwijl|hoewel|nadat|voordat|doordat)»')],['Passief (worden + voltooid deelwoord)','B1',adRx('«(?:wordt|worden|werd|werden)»(?:\\s+\\S+){0,5}?\\s+'+AD_PNL)],
  ['Voorwaardelijke wijs (zou/zouden)','B1',adRx('«(?:zou|zouden)»')],['om … te + infinitief','B1',adRx('«om»(?:\\s+\\S+){0,8}?\\s+te\\s+\\p{L}{3,}»')],
  ['Formeel voegwoord (aangezien, waarbij, waardoor)','B2',adRx('«(?:aangezien|waarbij|waardoor|waarmee|hetgeen)»')],['Nominalisatie (-heden, -ingen)','B2',adRx('«\\p{L}{4,}(?:heden|ingen)»'),true],
  ['Bijzin als/wanneer/toen','A2',adRx('«(?:wanneer|toen)»')],['Relatieve bijwoorden (waarvan, waarop, waarover)','B2',adRx('«(?:waarvan|waarop|waaraan|waarover|waaruit|waarin)»')],['Voegwoord tenzij/mits/indien/ofschoon','B2',adRx('«(?:tenzij|mits|indien|ofschoon|alhoewel)»')],['Tweeledig voegwoord (zowel … als, noch … noch)','B2',adRx('«zowel»(?:\\s+\\S+){1,8}?\\s+«als»|«noch»(?:\\s+\\S+){1,8}?\\s+«noch»')],
  ['Formeel (derhalve, dienaangaande, aldus, niettemin)','C1',adRx('«(?:derhalve|dienaangaande|aldus|desalniettemin|niettemin)»')]],
 eo:[['Participoj -ant-/-int-/-ont-','B1',adRx('«\\p{L}{2,}[aio]nt[aoe]j?n?»'),true],['Pasivo estas + -at-/-it-/-ot-','B1',adRx('«(?:estas|estis|estos)»\\s+\\p{L}{2,}[aio]t[aoe]j?n?»')],
  ['Kondiĉa modo -us','B1',adRx('«(?!plus|minus|ĝus|ĵus)\\p{L}{2,}us»')],['Koncesiaj kvankam/malgraŭ/tamen','B1',adRx('«(?:kvankam|malgraŭ|tamen)»')],
  ['Sufiksoj -ind-/-ebl-','B2',adRx('«\\p{L}{2,}(?:ind|ebl)[aoe]j?n?»')],['Nek … nek','B2',adRx('«nek»(?:\\s+\\S+){1,8}?\\s+«nek»')],['Formalaj konektiloj (sekve, konsekvence, aliflanke, cetere)','B2',adRx('«(?:sekve|konsekvence|aliflanke|cetere)»')],['Posesiva rilata kies','B2',adRx('«kies»')]],
 zh:[['把字句','HSK 3',/(?<![一二两三几每])把(?![手握柄])/u],['被字句','HSK 4',/被(?!子)/u],['虽然…但是 / 尽管','HSK 4',/虽然|尽管/u],['越…越…','HSK 4',/越[^，。！？]{0,6}越/u],
  ['连…都/也','HSK 4',/连[^，。！？]{1,8}[都也]/u],['不但/不仅','HSK 4',/不但|不仅/u],['即使/无论/不管/既然','HSK 5',/即使|无论|不管|既然/u],['以便/从而/因而/以至/鉴于','HSK 6',/以便|从而|因而|以至|鉴于/u],
  ['除了…以外','HSK 3',/除了[^，。！？]{1,10}(?:以外|之外)/u],['否则','HSK 4',/否则/u],['对…来说','HSK 4',/对[^，。！？]{1,6}来说/u],['随着','HSK 5',/随着/u],['难道','HSK 5',/难道/u],['假如/倘若/要是','HSK 5',/假如|倘若|要是/u],['宁可/宁愿','HSK 6',/宁可|宁愿/u]]};
const AD_GAUTO={};
/* ===== v8.11.0: pola grammar OTOMATIS dari kartu database (ja, zh, frasa en) =====
   Jangkar (potongan teks khas) diambil dari NAMA kartu D.G, lalu disaring dengan data sendiri: jangkar harus muncul di contoh kartunya
   (>=50%) dan JANGAN muncul di >1 kalimat contoh kartu level lebih rendah (tanda jangkar terlalu umum). Pola tulisan tangan (AD_GP) menang bila tumpang tindih. */
const adGSp=t=>String(t||'').replace(/\s+/g,'');
function adJaAnchors(name){let t=String(name||'').replace(/[（(][^）)]*[）)]/g,'').trim();const core=t.replace(/^[〜～~\s]+|[〜～~\s]+$/g,'');if(!core||/[〜～~…]/.test(core)||/[A-Za-z0-9]/.test(core))return[];
 return core.split(/[\/／・、,，]/).map(x=>x.replace(/\s+/g,'')).filter(x=>x.length>=3&&/^[\u3040-\u30ff\u3400-\u9fff]+$/.test(x))}
function adZhParts(name){let t=String(name||'').replace(/[（(][^）)]*[）)]/g,'');const k=t.search(/[:：]/);if(k>=0)t=t.slice(k+1);t=t.trim();
 if(!t||/\//.test(t)&&/[\u4e00-\u9fff]\s*\/|\/\s*[\u4e00-\u9fff]/.test(t))return null;if(!/^[\u4e00-\u9fff…\.。，,\s]+$/.test(t))return null;
 const p=t.match(/[\u4e00-\u9fff]+/g)||[];const tot=p.join('').length;if(!p.length||tot<2||(p.length==1&&p[0].length<2)||(p.length>1&&!p.some(x=>x.length>=2)&&tot<3))return null;return p}
const adRxCh=s=>Array.from(s).map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s*');
function adEnPhrase(name){const t=String(name||'').trim();return /^[a-z]+(?: [a-z']+){1,3}$/.test(t)?t:''}
/* v8.11.1: jangkar leksikal en/de/nl. en/nl: nama huruf kecil 2-4 kata (nl juga 1 kata >=6 huruf); de: kata/«a / b» sebelum «(arti)». Penyaring presisi sama seperti ja/zh. */
function adLexAnchors(L,name,li){let t=String(name||'').replace(/\s*[（(][^）)]*[）)]/g,'').trim();if(!t)return[];
 const ok=x=>L=='de'?/^[a-zäöüß]{5,}$/.test(x):L=='nl'?(/^[a-zëïéèüö]+(?: [a-zëïéèüö']+){1,3}$/.test(x)||(li>=2&&/^[a-zëïéèüö]{6,}$/.test(x))):/^[a-z']+(?: [a-z']+){1,3}$/.test(x);
 return t.split(/\s*\/\s*/).map(x=>x.trim()).filter(ok)}
const adLexRx=a=>new RegExp(a.map(x=>'(?<![\\p{L}])'+x.replace(/ /g,'\\s+')+"(?![\\p{L}'’])").join('|'),'iu');
function adGAuto(L){if(L in AD_GAUTO&&AD_GAUTO[L].n==D.G.length)return AD_GAUTO[L].a;const out=[];
 try{if(L=='ja'||L=='zh'||L=='en'||L=='de'||L=='nl'){const M=adGMap(L).a,man=AD_GP[L]||[],cand=[];
  M.forEach(c=>{if(!c.exs.length)return;let spec=null;
   if(L=='ja'){const al=adJaAnchors(c.name);if(al.length)spec={al,flat:al,re:new RegExp(al.map(adRxCh).join('|'),'u')}}
   else if(L=='zh'){const p=adZhParts(c.name);if(p)spec={al:[p.join('')],parts:p,re:new RegExp(p.map(adRxCh).join('[^。！？!?]*?'),'u')}}
   else if(c.li>=1){const al=adLexAnchors(L,c.name,c.li);if(al.length)spec={al,re:adLexRx(al)}}
   if(spec)cand.push({c,spec})});
  const corp=[];M.forEach(c=>c.exs.forEach(e=>corp.push({li:c.li,id:c.id,f:(L=='ja'||L=='zh')?adGSp(e):e})));
  const seen=new Set();
  cand.forEach(({c,spec})=>{const re=spec.re;let own=0;c.exs.forEach(e=>{if(re.test((L=='ja'||L=='zh')?adGSp(e):e))own++});if(own<Math.ceil(c.exs.length/2))return;
   let low=0;for(const x of corp){if(x.li<c.li&&re.test(x.f)){low++;if(low>1)break}}if(low>1)return;
   if(man.some(m=>adGCore(m[0])==adGCore(c.name)))return;
   let cov=0;c.exs.forEach(e=>{if(man.some(m=>{try{return m[2].test(e)}catch(x){return false}}))cov++});if(cov>=Math.ceil(c.exs.length/2))return;
   const key=spec.al.join('|');if(seen.has(key))return;seen.add(key);out.push([c.name,c.lv,re,L=='en',c])})}}catch(e){}
 AD_GAUTO[L]={n:D.G.length,a:out};return out}
const adGpAll=L=>(AD_GP[L]||[]).concat(adGAuto(L));
/* pola di atas level target: [{name,lv,n,ex}] terbanyak dulu; n = jumlah kalimat yang memuat pola */
function adGram(L,sents,ti){const out=[];adGpAll(L).forEach(([name,lv,re,lex])=>{if(adLvIdx(L,lv)<=ti)return;let n=0,ex='';sents.forEach(f=>{const m=f.match(re);if(!m)return;if(lex&&adKnownLow(L,m[0],ti))return;n++;if(!ex)ex=f});if(n)out.push({name,lv,n,ex})});
 /* v8.11.2: kartu database yang cocok lewat sidik jari contoh (hanya bila yakin dan di atas level, belum tertandai pola lain) */
 try{if(AD_GFPG[L]){const seen=new Set(out.map(x=>adGCore(x.name)));sents.forEach(f=>{const m=adGMatch(L,f);if(!m||!m.sure||m.c.li<=ti)return;const nm=m.c.name,kk=adGCore(nm);if(adGpAll(L).some(p=>{try{return p[2].test(f)}catch(e){return false}}))return;let o=out.find(x=>x.fp&&adGCore(x.name)==kk);if(!o){o={name:nm,lv:m.c.lv,n:0,ex:f,fp:true};out.push(o)}o.n++})}}catch(e){}
 return out.sort((a,b)=>b.n-a.n)}
/* v8.8.5: kata (atau bentuk dasarnya) sudah ada di database pada level <= target */
function adKnownLow(L,w,ti){try{let e=xcFind(L,w);if(!e){const h=adStem(L,String(w).toLowerCase());if(h)e=xcFind(L,h)}if(!e)return false;const i=adLvIdx(L,e.e[3]);return i>=0&&i<=ti}catch(x){return false}}
/* ---------- 1c. v8.8.6 Tahap E: saran level, gaya (register/genre), prompt ringkas ---------- */
/* bila hanya < 40% kata setara level target: sarankan level terendah yang >= 40% (info; tombol «Pakai level X») */
const AD_SUG_MIN=40;
function adLvSug(L,sents,ti,pct){if(ti<0||pct==null||pct>=AD_SUG_MIN)return null;const lv=xcLevels(L);
 for(let j=ti+1;j<lv.length;j++){const p=adCover(L,sents,j).pct;if(p>=AD_SUG_MIN)return{pct,to:lv[j],pctTo:p}}return{pct,to:'',pctTo:0}}
/* ---------- 1d. v8.9.0: arah adaptasi OTOMATIS (turun / naik). Tanpa pengaturan: hanya level target yang dipilih. ---------- */
/* 'naik' bila teks sumber lebih mudah dari level target: >= 85% kata berlevel (di database) sudah setara level di bawah target. Selain itu 'turun' (perilaku lama). Hanya info/penentu arah, BUKAN target persen. */
const AD_EFF=85;
function adDirOf(c,ti){if(!c||ti<1||c.eff<0||c.eff>=ti||c.pUn>25)return'turun';return'naik'}
const adUpMode=()=>!!AD.upm&&!!String(AD.src||'').trim();
const adBandLo=ti=>ti>=2?ti-1:ti;
const adBandLbl=(L,ti)=>{const lv=xcLevels(L),a=adBandLo(ti);return a==ti?(lv[ti]||''):(lv[a]||'')+'–'+(lv[ti]||'')};
/* padanan level target (pita ti-1..ti) untuk kata yang jauh lebih mudah: dari kartu yang sama, lalu kartu dengan judul arti sama */
const AD_UPM={};
function adUpMaps(L){const n=(typeof D!='undefined'&&D.C)?D.C.length:0,m=AD_UPM[L];if(m&&m.n==n)return m;const byK=new Map(),byT=new Map();
 for(const c of D.C){if(!c[3][L])continue;byK.set(c[0],c);const a=byT.get(c[2]);if(a)a.push(c);else byT.set(c[2],[c])}return AD_UPM[L]={n,byK,byT}}
function adUpEquiv(L,w,k,ti,max){const M=adUpMaps(L),a=adBandLo(ti),out=[],seen=new Set([adHw(w)]);max=max||2;
 const take=c=>{(c[3][L]||[]).forEach(e=>{const li=adLvIdx(L,e[3]),h=adHw(e[0]);if(li>=a&&li<=ti&&h&&!seen.has(h)&&out.length<max){seen.add(h);out.push(String(e[0]).trim()+' ['+e[3]+']')}})};
 const c0=M.byK.get(k);if(c0){take(c0);if(out.length<max)(M.byT.get(c0[2])||[]).forEach(c=>{if(c!==c0)take(c)})}return out}
/* n contoh kata level sasaran (pita ti-1..ti) yang belum ada di teks sumber; konsep umum (>=3 bahasa), pengacakan deterministik per bahasa+level+putaran */
function adBandWords(L,ti,n,srcTxt){const cjk=L=='zh'||L=='ja',a=adBandLo(ti),pool=[],nn=[],txt=String(srcTxt||'').toLowerCase();
 /* kata kerja/sifat/penghubung (netral topik) didahulukan; nomina (terikat topik) hanya mengisi sisa */
 for(const c of D.C){if(Object.keys(c[3]).length<3)continue;(c[3][L]||[]).forEach(e=>{const li=adLvIdx(L,e[3]);if(li<a||li>ti)return;const w=String(e[0]||'').trim(),h=adHw(w);
  if(!h||/[\s(\/,;]/.test(h)||h.length>(cjk?4:12)||(!cjk&&h.length<4)||txt.indexOf(h)>=0)return;(c[1]=='N'?nn:pool).push(w)})}
 const mix=a=>{const u=Array.from(new Set(a));return u};
 if(pool.length<n)mix(nn).slice(0,Math.max(0,n-pool.length)).forEach(w=>pool.push(w));
 const u=Array.from(new Set(pool)),rnd=adRng(L+'|up|'+ti+'|'+(AD.round||1));for(let i=u.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[u[i],u[j]]=[u[j],u[i]]}return u.slice(0,n)}
/* pola tata bahasa level sasaran (dari AD_GP) dan jumlah kalimat yang memuat pola itu */
function adBandGram(L,ti){const a=adBandLo(ti),o=[],seen=new Set();(AD_GP[L]||[]).forEach(([name,lv])=>{const i=adLvIdx(L,lv);if(i>=a&&i<=ti&&!seen.has(name)){seen.add(name);o.push({name,lv})}});return o}
function adGramHit(L,sents,ti){const a=adBandLo(ti);let n=0;adGpAll(L).forEach(([name,lv,re])=>{const i=adLvIdx(L,lv);if(i<a||i>ti)return;sents.forEach(f=>{if(re.test(f))n++})});return n}
/* ===== v8.10.0: padanan TATA BAHASA lewat arti Indonesia (naik & turun) =====
   Kartu grammar database (D.G: nama g[4], arti Indonesia g[5], contoh g[7]) dikelompokkan menurut ARTI-nya: pola di atas level
   dicari pasangannya yang artinya sama tetapi levelnya ≤ target (turun); pola di bawah pita dicari pasangannya di pita (naik).
   Prompt meminta AI memahami arti Indonesia kalimat dulu, baru menulis ulang dengan pola padanan (bukan menyalin struktur sumber). */
const AD_GSTOP=new Set('yang dan untuk dengan di ke dari pada atau sebagai dalam oleh ini itu adalah ialah juga lebih menyatakan menunjukkan menggunakan digunakan dipakai dipakai pola bentuk kata kalimat sebuah suatu dapat bisa akan tentang mengenai secara agar-nya nya'.split(' '));
/* v8.11.0: sinonim arti Indonesia → satu token kanonik, supaya «karena/sebab/lantaran» atau «meskipun/walaupun/biarpun» dianggap sama */
const AD_GSYN={};'karena sebab alasan lantaran gara-gara|meskipun walaupun biarpun sekalipun kendati padahal|jika kalau bila apabila seandainya andaikan|harus wajib mesti|hanya cuma saja melulu sekadar semata-mata|sudah telah|sedang tengah lagi|ingin mau hendak|boleh diizinkan|bisa dapat mampu|setelah sesudah usai|ketika saat waktu tatkala|sambil seraya|agar supaya demi|menurut berdasarkan|tentang mengenai perihal|terlalu berlebihan kelewat|sangat amat sekali|tidak tak bukan|biasanya lazimnya|segera lekas|selalu senantiasa|mungkin barangkali kemungkinan|sebaiknya seharusnya|walau meskipun'.split('|').forEach(g=>{const w=g.split(' ');w.forEach(x=>{if(!AD_GSYN[x])AD_GSYN[x]=w[0]})});
const adGTok=s=>{const o=new Set();String(s||'').toLowerCase().replace(/\([^)]*\)/g,' ').split(/[^\p{L}]+/u).forEach(w=>{if(w.length>=3&&!AD_GSTOP.has(w))o.add(AD_GSYN[w]||w)});return o};
const AD_GM={};
function adGMap(L){const n=(typeof D!='undefined'&&D.G)?D.G.length:0,m=AD_GM[L];if(m&&m.n==n)return m;const a=[];
 for(const g of D.G){if(g[1]!=L)continue;const li=adLvIdx(L,g[2]);if(li<0)continue;const mean=String(g[5]||'').trim(),exs=(g[7]||[]).map(e=>String(e).split('\n')[0]).filter(Boolean);
  a.push({id:g[0],name:String(g[4]||''),lv:g[2],li,mean,toks:adGTok(mean+' '+(String(g[4]||'').match(/[（(]([^）)]*)[）)]/)||['',''])[1]),exs,ex:exs[0]||''})}
 return AD_GM[L]={n,a}}
/* ===== v8.11.2: sidik jari kartu grammar — cocokkan kalimat teks pengguna ke SEMUA kartu D.G lewat contoh kartunya =====
   Fitur: ja/zh n-gram huruf 2-3; bahasa lain kata + bigram kata. Bobot IDF antar kartu; skor = kosinus (kalimat biner × kartu berbobot frekuensi contoh).
   Dipakai untuk kartu yang tidak punya pola/jangkar bersih (mis. de, eo, kartu bernama deskriptif). */
const AD_GFP={};
function adFeat(L,t){const s=new Set();
 if(L=='ja'||L=='zh'){const x=adGSp(t).replace(/[。、！？!?，,．.「」『』（）()…・~〜～:：;；"'“”‘’\d]/g,'');for(let n=2;n<=3;n++)for(let i=0;i+n<=x.length;i++)s.add(x.substr(i,n))}
 else{const w=String(t).toLowerCase().match(/[\p{L}']+/gu)||[];w.forEach((a,i)=>{s.add(a);if(i)s.add(w[i-1]+' '+a)})}
 return s}
function adGIdx(L){const n=(typeof D!='undefined'&&D.G)?D.G.length:0,m=AD_GFP[L];if(m&&m.n==n)return m;
 const M=adGMap(L).a,cards=[],df=new Map();
 M.forEach(c=>{if(!c.exs.length)return;const sets=c.exs.map(e=>adFeat(L,e)),cnt=new Map();sets.forEach(st=>st.forEach(f=>cnt.set(f,(cnt.get(f)||0)+1)));cnt.forEach((v,f)=>df.set(f,(df.get(f)||0)+1));cards.push({c,sets,cnt,ne:c.exs.length})});
 const N=cards.length,idf=new Map(),inv=new Map(),stop=Math.max(8,N*.25);
 df.forEach((d,f)=>{if(d<=stop)idf.set(f,Math.log(1+N/d))});
 cards.forEach((k,i)=>{let nn=0;k.cnt.forEach((v,f)=>{const w=idf.get(f);if(!w)return;nn+=(v*w/k.ne)**2;let a=inv.get(f);if(!a)inv.set(f,a=[]);a.push(i)});k.norm=Math.sqrt(nn)||1});
 return AD_GFP[L]={n,cards,idf,inv}}
/* skip={ci,ei}: contoh ke-ei dari kartu ci dikeluarkan (untuk uji leave-one-out) */
function adGScore(L,sent,skip){const X=adGIdx(L),q=adFeat(L,sent),sc=new Map();let qn=0;
 q.forEach(f=>{const w=X.idf.get(f);if(!w)return;qn+=w*w;const a=X.inv.get(f);if(!a)return;a.forEach(i=>{if(skip&&skip.ci==i)return;const k=X.cards[i];sc.set(i,(sc.get(i)||0)+w*w*(k.cnt.get(f)/k.ne))})});
 const out=[];sc.forEach((v,i)=>out.push([i,v/(X.cards[i].norm*Math.sqrt(qn||1))]));
 if(skip){const k=X.cards[skip.ci],ne=k.ne-1;if(ne>0){const cnt=new Map();k.sets.forEach((st,j)=>{if(j!=skip.ei)st.forEach(f=>cnt.set(f,(cnt.get(f)||0)+1))});let nn=0,v=0;cnt.forEach((c2,f)=>{const w=X.idf.get(f);if(!w)return;nn+=(c2*w/ne)**2;if(q.has(f))v+=w*w*(c2/ne)});if(v)out.push([skip.ci,v/((Math.sqrt(nn)||1)*Math.sqrt(qn||1))])}}
 out.sort((a,b)=>b[1]-a[1]);return out.slice(0,5).map(([i,v])=>({c:X.cards[i].c,score:v}))}
/* Gerbang per bahasa (diukur leave-one-out di tes): hanya bahasa dengan presisi >=90% yang dipakai untuk menandai; lainnya hanya info («mungkin»). */
const AD_GFPG={ja:{s:.5,m:.2},en:{s:.8,m:.1}};
function adGMatch(L,sent){const r=adGScore(L,sent);if(!r.length)return null;const top=r[0],m=top.score-(r[1]?r[1].score:0),g=AD_GFPG[L];
 return {c:top.c,score:top.score,margin:m,sure:!!(g&&top.score>=g.s&&m>=g.m),maybe:top.score>=.3&&m>=.1}}
/* Daftar kartu grammar database yang terdeteksi di teks (untuk panel/info): yakin = lolos gerbang; mungkin = skor >=.3 & selisih >=.1 (level ±1 benar ±91-96% di uji, kartu persisnya kurang pasti) */
function adGCards(L,sents,max){const mp=new Map();try{sents.forEach(f=>{const m=adGMatch(L,f);if(!m||!(m.sure||m.maybe))return;let o=mp.get(m.c.id);if(!o)mp.set(m.c.id,o={id:m.c.id,name:m.c.name,lv:m.c.lv,li:m.c.li,sure:m.sure,n:0,ex:f});o.n++;if(m.sure)o.sure=true})}catch(e){}
 return[...mp.values()].sort((a,b)=>(b.sure-a.sure)||b.n-a.n||b.li-a.li).slice(0,max||12)}
/* pola AD_GP → kartu database (contoh kartu yang cocok dengan regex pola) */
const AD_GLK={};
const adGCore=t=>String(t||'').toLowerCase().replace(/[〜～~\s（）()\[\]「」…・\/／+,，:：]/g,'');
function adGLink(L,name){const k=L+'|'+name;if(k in AD_GLK)return AD_GLK[k];const p=adGpAll(L).find(x=>x[0]==name);let best=null;
 if(p&&p[4]){best=p[4]}else if(p){const M=adGMap(L).a,nc=adGCore(name),pc=adGCore(String(name).replace(/[（(].*$/,''));
  best=M.find(c=>c.exs.length&&adGCore(c.name)==nc)||(pc.length>=2&&M.find(c=>c.exs.length&&c.lv==p[1]&&adGCore(c.name)==pc))||null;
  if(!best){let bs=0;M.forEach(c=>{if(!c.exs.length)return;let m=0;c.exs.forEach(e=>{try{if(p[2].test(L=='zh'?adGSp(e):e))m++}catch(x){}});if(!m||m/c.exs.length<.5)return;const cn=adGCore(c.name),sc=m/c.exs.length*10+(c.lv==p[1]?5:0)+(cn&&pc&&(cn.indexOf(pc)>=0||pc.indexOf(cn)>=0)?5:0);if(sc>bs){bs=sc;best=c}})}}
 return AD_GLK[k]=best}
function adGSim(a,b){if(!a.size||!b.size)return 0;let i=0;a.forEach(t=>{if(b.has(t))i++});return i?i/(a.size+b.size-i):0}
/* padanan satu kartu: kartu lain di L pada rentang level [lo..hi] yang artinya sama */
function adGEqCards(L,card,lo,hi,max,hiFirst,minS){if(!card)return[];const out=[],cc=adGCore(card.name);
 adGMap(L).a.forEach(c=>{if(c===card||c.id==card.id||c.li<lo||c.li>hi||!c.exs.length||c.name==card.name||/\b(?:kasar|laki-laki)\b/i.test(c.mean))return;const c2=adGCore(c.name);if(c2.length>=2&&cc.length>=2&&(c2.indexOf(cc)>=0||cc.indexOf(c2)>=0))return;const s=adGSim(card.toks,c.toks);if(minS>=.67){let sh=0;card.toks.forEach(t=>{if(c.toks.has(t))sh++});if(sh<2)return}if(s>=(minS||.5))out.push({c,s})});
 out.sort((x,y)=>y.s-x.s||(hiFirst?y.c.li-x.c.li:x.c.li-y.c.li));return out.slice(0,max||2).map(x=>x.c)}
/* ===== v8.11.4: TAKSONOMI grammar (TX) membantu padanan konversi level =====
   Tiap kartu punya tag fungsi fn.* (hierarkis), prioritas pri.*, register reg.*; TX.R memuat relasi contrast/confusable. Padanan fungsi = kartu berlevel di pita target
   yang berbagi fungsi (bobot IDF per bahasa) + arti Indonesia mirip; kartu relasi 'contrast' dibuang, 'confusable' diberi catatan beda; register tidak boleh lebih formal. */
const AD_TXC={};
const adTxShort=g=>/^(eo|nl|en)-/.test(g)?g:String(g).slice(3);
function adTxExp(tags){const s=new Set();tags.forEach(x=>{if(!x.startsWith('fn.'))return;const p=x.split('.');for(let k=2;k<=p.length;k++)s.add(p.slice(0,k).join('.'))});return s}
function adTx(L){if(typeof TX=='undefined'||!TX.G)return null;const n=Object.keys(TX.G).length,m=AD_TXC[L];if(m&&m.n==n)return m;
 const info={},df={};let N=0;
 adGMap(L).a.forEach(c=>{const v=TX.G[c.id];if(!v)return;const tg=v[1].split(' ').filter(Boolean),fn=adTxExp(tg);info[c.id]={sh:adTxShort(v[0]),fn,pri:tg.includes('pri.core')?1:tg.includes('pri.rare')?3:2,reg:new Set(tg.filter(x=>x.startsWith('reg.'))),nm:0};N++;fn.forEach(f=>df[f]=(df[f]||0)+1)});
 const idf={};Object.keys(df).forEach(f=>idf[f]=Math.log(1+N/df[f]));
 Object.values(info).forEach(o=>{let q=0;o.fn.forEach(f=>q+=idf[f]**2);o.nm=Math.sqrt(q)||1});
 const rel={};(TX.R||[]).forEach(([a,b,ty,note])=>{const x=adTxShort(a),y=adTxShort(b);[[x,y],[y,x]].forEach(([p,q])=>(rel[p]||(rel[p]={}))[q]={ty,note})});
 return AD_TXC[L]={n,info,idf,rel}}
/* skor fungsi (kosinus berbobot IDF) antara dua kartu; 0 bila tak ada tag bersama */
function adTxSim(T,a,b){const x=T.info[a.id],y=T.info[b.id];if(!x||!y)return 0;let s=0;x.fn.forEach(f=>{if(y.fn.has(f))s+=T.idf[f]**2});return s/(x.nm*y.nm)}
const AD_TXG={min:.35,weak:.6};/* min: ambang skor bila arti Indonesia berbagi >=1 token; weak: ambang bila hanya fungsi yang sama (diberi label «arti bisa beda») */
function adGEqFn(L,card,lo,hi,max,hiFirst,exclude){const T=adTx(L);if(!T||!card||!T.info[card.id])return[];const cc=adGCore(card.name),mine=T.info[card.id],rl=T.rel[mine.sh]||{},out=[];
 adGMap(L).a.forEach(c=>{if(c===card||c.id==card.id||c.li<lo||c.li>hi||!c.exs.length||c.name==card.name||/\b(?:kasar|laki-laki)\b/i.test(c.mean))return;const o=T.info[c.id];if(!o)return;
  const c2=adGCore(c.name);if(c2.length>=2&&cc.length>=2&&(c2.indexOf(cc)>=0||cc.indexOf(c2)>=0))return;
  const r=rl[o.sh];if(r&&r.ty=='contrast')return;
  let rg=0;o.reg.forEach(x=>{if(!mine.reg.has(x))rg=1});
  const fs=adTxSim(T,card,c);if(fs<=0)return;const gs=adGSim(card.toks,c.toks);
  let sc=.6*fs+.4*gs-(rg?.25:0)-(o.pri==3?.08:0)+(o.pri==1?.04:0);
  const weak=gs<=0;if(sc<(weak?AD_TXG.weak:AD_TXG.min))return;
  if(exclude&&exclude.some(e=>e.id==c.id))return;
  out.push({c,sc,weak,note:r&&r.ty=='confusable'?String(r.note||'').slice(0,80):''})});
 out.sort((x,y)=>y.sc-x.sc||(hiFirst?y.c.li-x.c.li:x.c.li-y.c.li));
 return out.slice(0,max||2).map(x=>Object.assign({},x.c,{via:'fn',weak:x.weak,note:x.note,fnSc:x.sc}))}
/* pola anjuran pita dari taksonomi: kartu pri.core di pita [adBandLo..ti] dengan fungsi berbeda (satu per fungsi utama), melengkapi AD_GP */
function adBandCore(L,ti,max,skip){const T=adTx(L);if(!T)return[];const a=adBandLo(ti),have=new Set((skip||[]).map(x=>adGCore(x.name))),fnSeen=new Set(),out=[];
 adGMap(L).a.filter(c=>c.li>=a&&c.li<=ti&&c.exs.length&&T.info[c.id]&&T.info[c.id].pri==1&&String(c.mean||'').length>2&&!((L=='en'||L=='nl')&&/^[a-zëé']+(?: \([^)]*\))?$/i.test(c.name))).sort((x,y)=>y.li-x.li||x.name.length-y.name.length).forEach(c=>{if(out.length>=(max||6))return;const f=[...T.info[c.id].fn].sort((p,q)=>q.length-p.length)[0];if(!f||fnSeen.has(f)||have.has(adGCore(c.name)))return;fnSeen.add(f);out.push({name:c.name,lv:c.lv,mean:c.mean,fn:f,tx:1})});return out}
const adGClip=(t,n)=>{t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t};
const adGShow=c=>c.name+' ['+c.lv+'] «'+adGClip(c.mean,48)+'»'+(c.ex?' mis. '+adGClip(c.ex,40):'')+(c.via=='fn'?' ('+(c.weak?'fungsi sama, arti bisa beda':'fungsi dan arti mirip')+(c.note?'; beda: '+adGClip(c.note,60):'')+')':'');
const AD_GEQC={};
/* padanan pola AD_GP bernama name: dir 'turun' → level ≤ ti; 'naik' → pita [adBandLo(ti)..ti] */
function adGEq(L,name,ti,dir){const k=[L,name,ti,dir].join('|');if(k in AD_GEQC)return AD_GEQC[k];let r=[];try{const cd=adGLink(L,name),gp=adGpAll(L).find(x=>x[0]==name);
  const okc=c=>{try{return!(gp&&gp[2].test(String(c.name).replace(/[〜～~]/g,'')))}catch(e){return true}},lo=dir=='naik'?adBandLo(ti):0;
  if(cd){r=adGEqCards(L,cd,lo,ti,2,dir=='naik',dir=='naik'?.67:.5).filter(okc);
   if(r.length<2)r=r.concat(adGEqFn(L,cd,lo,ti,2-r.length,dir=='naik',r).filter(okc))}}catch(e){r=[]}
 return AD_GEQC[k]=r}
/* teks padanan untuk daftar pola [{name,lv,...}]; mean = arti Indonesia pola sumber */
function adGEqTxt(L,list,ti,dir,max){const o=[];(list||[]).forEach(g=>{if(o.length>=(max||5))return;const cd=adGLink(L,g.name),q=adGEq(L,g.name,ti,dir);if(!q.length)return;
  o.push(g.name+' ['+g.lv+']'+(cd&&cd.mean?' «'+adGClip(cd.mean,48)+'»':'')+' → '+q.map(adGShow).join(' / '))});return o}
/* mode naik: pola AD_GP yang muncul di teks tetapi levelnya DI BAWAH pita */
function adGramLow(L,sents,ti){const a=adBandLo(ti),out=[];adGpAll(L).forEach(([name,lv,re])=>{const i=adLvIdx(L,lv);if(i<0||i>=a)return;let n=0;sents.forEach(f=>{if(re.test(f))n++});if(n)out.push({name,lv,n})});return out.sort((x,y)=>y.n-x.n)}
/* tangga padanan: pasangan «dasar → naik» dengan arti Indonesia sama (kartu pita dengan kartu di bawah pita) */
const AD_GLD={};
function adGLadder(L,ti,n,seed){const k=L+'|'+ti;let all=AD_GLD[k];const M=adGMap(L);if(!all||all.n!=M.n){const a=adBandLo(ti),res=[];
  M.a.forEach(c=>{if(c.li<a||c.li>ti||!c.exs.length||c.toks.size<1)return;const lo=adGEqCards(L,c,0,a-1,1,true,.67)[0]||adGEqFn(L,c,0,a-1,1,true)[0];if(lo)res.push({lo,hi:c})});all=AD_GLD[k]={n:M.n,res}}
 const u=all.res.slice(),rnd=adRng(L+'|gl|'+ti+'|'+(seed||1));for(let i=u.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[u[i],u[j]]=[u[j],u[i]]}
 return u.slice(0,n||4).map(x=>x.lo.name+' ['+x.lo.lv+'] «'+adGClip(x.lo.mean,36)+'» → '+adGShow(x.hi))}
/* langkah «arti Indonesia dulu» untuk prompt (dir 'turun' | 'naik') */
function adGmEqLine(L,gm,ti,max){try{const q=adGEqTxt(L,gm,ti,'turun',max||5);return q.length?'Padanan pola (arti Indonesia sama, level ≤ target; perkiraan, pakai hanya bila konteks kalimat cocok): '+q.join('; ')+'\n'+adGPivot('turun')+'\n':''}catch(e){return''}}
const adGPivot=dir=>dir=='naik'?'Untuk kalimat yang tata bahasanya masih dasar: (1) baca baris «Arti» kalimat itu (arti Indonesia), (2) tulis ulang dari ARTI itu memakai pola padanan setingkat pita (daftar di atas), jangan hanya menambah kata pada struktur lama.':'Untuk kalimat dengan pola di atas level: (1) pahami ARTI Indonesia kalimat itu dulu, (2) tulis ulang dari arti itu memakai pola padanan yang dianjurkan (setelah tanda →), jangan menerjemahkan struktur sumber kata demi kata.';
function adUpEqList(c,L,ti,max){const eq=[];(c.lowL||[]).forEach(x=>{if(eq.length>=max)return;const q=adUpEquiv(L,x.w,x.k,ti,2);if(q.length)eq.push(x.w+' ['+x.lv+'] → '+q.join(' / '))});return eq}
/* bagian pindai untuk prompt lengkap (mode naik) */
function adUpScan(c,L,ti){const lvs=xcLevels(L),lv=AD.lv,bl=adBandLbl(L,ti),eq=adUpEqList(c,L,ti,20),bw=adBandWords(L,ti,25,adCur()),bg=(()=>{const b=adBandGram(L,ti);try{return b.concat(adBandCore(L,ti,Math.max(0,8-b.length),b))}catch(e){return b}})(),still=c.eff>=0&&c.eff<ti;
 const head=still?`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): teks ini LEBIH MUDAH daripada level ${lv}. Kosakata berlevelnya kebanyakan setara ${lvs[c.eff]||lvs[0]}; kata setingkat ${bl} hanya ${c.bandPct}% (${c.band} kata). Tugasmu: NAIKKAN teks ke level ${lv}.\n`
  :`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): ${c.pct}% kata setara ${lv} atau lebih rendah; kata setingkat ${bl} ${c.bandPct}%. Tujuan tetap MENAIKKAN teks ke level ${lv}: kalimat yang masih hanya berisi kata dan pola dasar harus dinaikkan.\n`;
 return head+(eq.length?`Kata sumber yang bisa DINAIKKAN (ganti dengan padanan setingkat ${bl} bila maknanya tetap pas; padanan di kanan →): ${eq.join(', ')}\n`:'')
  +(bw.length?`Contoh kata level ${bl} yang dianjurkan dipakai (belum ada di teks sumber; pilih yang cocok dengan isi, jangan dipaksakan): ${bw.join(', ')}\n`:'')
  +(bg.length?`Pola TATA BAHASA level ${bl} yang dianjurkan (variasikan di banyak kalimat): ${bg.map(g=>g.name+' ['+g.lv+']').join(', ')}\n`:'')
  +adUpGram(L,ti,8)}
/* v8.10.0: tata bahasa mode naik: pola dasar yang terdeteksi + tangga padanan «dasar → pita» menurut arti Indonesia */
function adUpGram(L,ti,max){let o='';try{const lw=adGramLow(L,adSplit(adCur()),ti),eq=adGEqTxt(L,lw,ti,'naik',Math.min(max,4)),ld=adGLadder(L,ti,Math.min(max,4),AD.round||1);
 if(eq.length)o+='Pola tata bahasa DASAR di teks sumber, padanan setingkat pita (arti sama; perkiraan, pakai hanya bila konteks kalimat cocok): '+eq.join('; ')+'\n';
 if(ld.length)o+='Contoh tangga tata bahasa «dasar → pita» menurut arti Indonesia (perkiraan): '+ld.join('; ')+'\n';
 if(o)o+=adGPivot('naik')+'\n'}catch(e){}return o}
function adUpGoal(L,ti){const lv=AD.lv,lvs=xcLevels(L),bl=adBandLbl(L,ti);
 return 'teks sumber terlalu mudah; tulis ulang agar kosakata dan tata bahasanya terasa level '+lv+': di setiap kalimat pakai kata dan/atau pola level '+bl+' (bukan hanya kata dasar), gabungkan kalimat pendek menjadi kalimat majemuk atau pakai anak kalimat/penghubung yang sesuai level, dan variasikan struktur kalimat. JANGAN melewati level '+lv+': kata/pola di atas '+lv+' hanya bila mutlak perlu (nama, istilah kunci). Isi dan fakta tetap sama. Level yang tersedia: '+lvs.join(', ')+'.'
  +(AD.round>1?' Ini putaran '+AD.round+': teks sumber adalah hasil putaran sebelumnya; NAIKKAN LAGI kalimat yang masih hanya berisi kata dan pola dasar, dan sederhanakan kata/pola yang melewati level '+lv+' (daftar di atas); jangan mengubah hal lain.':'')}
function adUpGoalC(L,ti){const lv=AD.lv,lvs=xcLevels(L),bl=adBandLbl(L,ti);
 return 'teks sumber terlalu mudah; tulis ulang agar kosakata dan tata bahasanya setara '+lv+' (tiap kalimat memuat kata/pola level '+bl+'; gabung kalimat pendek jadi majemuk), TANPA melewati level '+lv+' (level: '+lvs.join(', ')+'); isi, nama, angka, istilah kunci tetap.'
  +(AD.round>1?' Putaran '+AD.round+': naikkan lagi yang masih dasar, sederhanakan yang melewati level, jangan ubah hal lain.':'')}
function adUpCompact(c,L,ti){const bl=adBandLbl(L,ti),eq=adUpEqList(c,L,ti,8),bw=adBandWords(L,ti,12,adCur()),bg=adBandGram(L,ti).slice(0,4);
 return(eq.length?'Kata sumber yang bisa dinaikkan: '+eq.join(', ')+'.\n':'')+(bw.length?'Kata level '+bl+' dianjurkan (belum ada di teks): '+bw.join(', ')+'.\n':'')+(bg.length?'Pola level '+bl+': '+bg.map(g=>g.name).join(', ')+'.\n':'')+adUpGram(L,ti,3)}
function adUp0(){try{const L=AD.L,ti=adLvIdx(L,AD.lv),a=adSplit(AD.orig||AD.src);if(!a.length)return null;const c=adCover(L,a,ti);return{eff:c.eff,bandPct:c.bandPct}}catch(e){return null}}
const AD_REG=[['','Sama dengan sumber'],['formal','Formal / sopan'],['santai','Santai / sehari-hari']];
const AD_GEN=[['','Sama dengan sumber'],['berita','Artikel berita'],['cerita','Cerita pendek'],['dialog','Percakapan (dialog)'],['email','Surat / email'],['penjelasan','Penjelasan / deskripsi']];
function adStyle(){const L=AD.L,r=AD_REG.find(x=>x[0]==AD.reg),g=AD_GEN.find(x=>x[0]==AD.gen);if(!AD.reg&&!AD.gen)return'';
 const nu=AD.reg=='formal'?(L=='ja'?' (です・ます)':L=='de'?' (Sie)':''):AD.reg=='santai'?(L=='ja'?' (だ形)':L=='de'?' (du)':''):'';
 return'GAYA: '+(AD.reg?'register '+r[1].toLowerCase()+nu:'')+(AD.reg&&AD.gen?'; ':'')+(AD.gen?'genre '+g[1].toLowerCase()+(AD.gen=='dialog'?' (tiap ucapan satu kalimat bernomor; tanpa nama pembicara di luar kalimat bila bisa)':''):'')+'. Sesuaikan gaya penulisan tanpa mengubah fakta.\n'}
const adFar=c=>c&&c.sg?'CATATAN: teks sumber jauh di atas level; boleh meringkas dan menulis ulang bebas, pertahankan gagasan pokok.\n':'';
/* prompt RINGKAS: format sama persis (parser tidak berubah), tanpa patokan 45 kata, daftar dipangkas; kerangka < 3500 karakter */
function adPromptCompact(){const L=AD.L,nm=xcLn(L),rom=(L=='ja'||L=='zh'),lvs=xcLevels(L),lv=AD.lv,c=AD.cov,src=adCur().trim(),N=adMulti()?AD.parts.length:1,k=AD.pi+1;
 const nS=Math.max(6,Math.min(60,c?c.nS:18)),ti=adLvIdx(L,lv),mx=adMaxLen(L,ti,adUpMode()),unit=(L=='zh'||L=='ja')?'karakter':'kata',nv=adNvOf();
 const nk=adUpMode()&&!!c&&!!src,nkl=nk?adUpCompact(c,L,ti):'';
 const up=c&&c.up.length?'Ganti kata di atas level: '+c.up.slice(0,12).map(x=>{const q=adEquiv(L,x,ti);return x.w+(q.length?'→'+q.slice(0,2).join('/'):'')}).join(', ')+'.\n':'';
 const gm=c&&c.gm&&c.gm.length?'Pola tata bahasa di atas level (sederhanakan): '+c.gm.slice(0,4).map(g=>g.name).join(', ')+'.\n'+adGmEqLine(L,c.gm,ti,3):'';
 const un=c&&c.un.length?'Kata belum di database (bila dipakai, masukkan ke KOSAKATA BARU): '+c.un.slice(0,12).map(x=>x.w).join(', ')+'.\n':'';
 const acc=AD.acc&&AD.acc.length?' Jangan ulangi: '+AD.acc.slice(0,25).map(x=>x.w).join(', ')+'.':'';
 return`${nk?'Naikkan level':'Adaptasi'} ${src?'teks':'topik'} ${nm} ke level ${lv} untuk penutur Indonesia, plus daftar kosakata baru untuk flashcard.
${N>1?'BAGIAN '+k+' dari '+N+': adaptasi HANYA bagian ini; penomoran mulai Paragraf 1.\n':''}${src?'TEKS:\n"""\n'+src+'\n"""':'TOPIK: '+(AD.tp||'(bebas)')}
${adCalibWarn()}${adStyle()}${adFar(c)}${up}${gm}${un}${nkl}SASARAN: ${nk?adUpGoalC(L,ti):`kosakata dan tata bahasa level ${lv} atau lebih rendah di SEMUA kalimat (level: ${lvs.join(', ')}); nama, angka, istilah kunci tetap.${AD.round>1?' Putaran '+AD.round+': sederhanakan lagi yang masih di atas level, jangan ubah hal lain.':''}`}
ATURAN:
1. Sekitar ${nS} kalimat dalam 2–4 paragraf, satu kalimat per baris${mx?', maks '+mx+' '+unit:''}. Alami, setia pada isi, tanpa fakta baru.
2. Setelah tiap kalimat: ${rom?'"Romaji:" ('+(L=='ja'?'romaji':'pinyin bernada')+'), ':''}"Arti:" (Indonesia), "Kata:" asing=indonesia; asing=indonesia (2–6 kata isi, PERSIS seperti di kalimat dan di "Arti:"; boleh dihapus).${adSepKata(L)}
3. Tanpa markdown, komentar, pembuka, atau penutup.
4. Kosakata baru: HINGGA ${nv} kata/frasa dari teksmu yang mungkin belum ada di flashcard (bukan nama, angka, kata fungsi), bentuk kamus${L=='de'||L=='nl'?', nomina dengan artikel':''}.${acc}${adSepRule(L)}
FORMAT (persis):
Judul: Adaptasi ${lv} · [judul ${nm}] | [arti Indonesia]
Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [...]\n':''}Arti: [...]
Kata: [asing]=[indonesia]; [asing]=[indonesia]
=== KOSAKATA BARU ===
kata | ${L=='ja'?'bacaan':L=='zh'?'pinyin':'bacaan (boleh kosong)'} | arti singkat | N/V/A/O | level kata itu sendiri (${lvs.join('/')}) | contoh ${nm} (arti)
Cek: [angka]% perkiraan (kata isi level ${lv} atau lebih rendah; hanya info)

${adMini(L,lvs,1)}`}

/* v8.8.7 Tahap F: contoh mini BENTUK keluaran (bukan isi). Lengkap = 2 kalimat; ringkas (cp) = 1 kalimat. */
const AD_MINI={
 de:{s:['Ich stehe um sieben Uhr auf.','Aku bangun jam tujuh.','sieben=tujuh; Uhr=jam'],v:['aufstehen','','bangun','V','Ich stehe früh auf. (Aku bangun pagi.)']},
 nl:{s:['Ik sta om zeven uur op.','Aku bangun jam tujuh.','zeven=tujuh; uur=jam'],v:['opstaan','','bangun','V','Ik sta vroeg op. (Aku bangun pagi.)']},
 en:{s:['I get up at seven.','Aku bangun jam tujuh.','get=bangun; seven=tujuh'],v:['get up','','bangun','V','I get up early. (Aku bangun pagi.)']},
 eo:{s:['Mi ellitiĝas je la sepa.','Aku bangun jam tujuh.','ellitiĝas=bangun; sepa=ketujuh'],v:['ellitiĝi','','bangun','V','Mi ellitiĝas frue. (Aku bangun pagi.)']},
 ja:{s:['私は七時に起きます。','Aku bangun jam tujuh.','七時=jam tujuh; 起きます=bangun'],r:'Watashi wa shichiji ni okimasu.',v:['起きる','おきる','bangun','V','毎朝六時に起きます。(Aku bangun jam enam tiap pagi.)']},
 zh:{s:['我七点起床。','Aku bangun jam tujuh.','七点=jam tujuh; 起床=bangun'],r:'Wǒ qī diǎn qǐchuáng.',v:['起床','qǐchuáng','bangun','V','我每天早上六点起床。(Aku bangun jam enam tiap pagi.)']}};
function adMini(L,lvs,cp){const m=AD_MINI[L];if(!m)return'';const rom=!!m.r,l0=lvs[0]||'';
 const sen=`[1.1] ${m.s[0]}\n${rom?'Romaji: '+m.r+'\n':''}Arti: ${m.s[1]}\nKata: ${m.s[2]}`;
 return`CONTOH BENTUK (hanya ilustrasi struktur; JANGAN disalin, isi dan kosakata dari teksmu sendiri):\nParagraf 1\n${sen}\n${cp?'':'\n[1.2] …\n'}=== KOSAKATA BARU ===\n${m.v.slice(0,4).join(' | ')} | ${l0} | ${m.v[4]}`}

/* ---------- 2. prompt ---------- */
/* v8.7.4 (Tahap 1): patokan level konkret, padanan kata di atas level, batas panjang kalimat */
const AD_LEN={zh:[10,14,18,24],ja:[14,20,28,38],def:[8,11,15,20]};
/* batas kata (zh/ja: karakter) per kalimat menurut posisi level; 0 = bebas (level paling atas / dua teratas pada 6 level) */
/* v8.9.1: up=true (mode naik) -> batas dilonggarkan +50% dan dicabut mulai t>=.6 (prompt naik menyuruh menggabungkan kalimat) */
function adMaxLen(L,ti,up){const n=xcLevels(L).length;if(ti<0||n<2)return 0;const t=ti/(n-1);if(t>=.8||(up&&t>=.6))return 0;const m=(AD_LEN[L]||AD_LEN.def)[t<.2?0:t<.4?1:t<.6?2:3];return up?Math.round(m*1.5):m}
function adRng(s){let h=1779033703;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
/* n contoh kata level ≤ ti. Database tak punya angka frekuensi, jadi «frekuensi tinggi» didekati dengan konsep yang ada di ≥3 bahasa (konsep umum), kata tunggal pendek; pengacakan deterministik per bahasa+level. */
function adExamples(L,ti,n){const cjk=L=='zh'||L=='ja',pools=[];for(let i=0;i<=ti;i++)pools.push([]);
 for(const c of D.C){if(Object.keys(c[3]).length<3)continue;(c[3][L]||[]).forEach(e=>{const li=adLvIdx(L,e[3]);if(li<0||li>ti)return;const w=String(e[0]||'').trim(),h=adHw(w);
  if(!h||/[\s(\/,;]/.test(h)||h.length>(cjk?4:12)||(!cjk&&h.length<3))return;pools[li].push(w)})}
 const rnd=adRng(L+'|'+ti);pools.forEach(a=>{const u=Array.from(new Set(a));for(let i=u.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[u[i],u[j]]=[u[j],u[i]]}a.length=0;u.forEach(x=>a.push(x))});
 const nT=ti?Math.ceil(n*.45):n,rest=ti?Math.ceil((n-nT)/ti):0,out=[];
 pools.forEach((a,i)=>{const k=i==ti?nT:rest,pick=a.slice(0,k);if(pick.length)out.push({lv:xcLevels(L)[i],ws:pick})});return out}
/* padanan level ≤ ti untuk kata di atas level: dari kartu yang sama, lalu kartu lain dengan judul arti sama */
function adEquiv(L,up,ti,cl){const byK=new Map(),byT=new Map();
 for(const c of D.C){if(!c[3][L])continue;byK.set(c[0],c);const a=byT.get(c[2]);if(a)a.push(c);else byT.set(c[2],[c])}
 const out=[],seen=new Set();
 const take=c=>{(c[3][L]||[]).forEach(e=>{const li=adLvIdx(L,e[3]),h=adHw(e[0]);if(li>=0&&li<=ti&&h&&h!=adHw(up.w)&&!seen.has(h)&&out.length<2){seen.add(h);out.push(String(e[0]).trim()+' ['+e[3]+']'+(cl&&e[4]&&typeof adGClip=='function'?' «'+adGClip(e[4],38)+'»':''))}})};
 const c0=byK.get(up.k);if(c0){take(c0);if(out.length<2)(byT.get(c0[2])||[]).forEach(c=>{if(c!==c0)take(c)})}
 return out}
/* verba terpisah (de trennbar / nl scheidbaar / en phrasal): aturan khusus di prompt */
function adSepRule(L){return L=='de'?' KATA KERJA TERPISAH (trennbar, mis. aufstehen, anrufen): tulis sebagai infinitif BERSAMBUNG (aufstehen), JANGAN «steht auf»; kalimat contoh memakai bentuk terpisah wajar (Ich stehe um 7 Uhr auf).':L=='nl'?' WERKWOORD SCHEIDBAAR (mis. opstaan, opbellen): tulis sebagai infinitif BERSAMBUNG (opstaan), JANGAN «sta op»; kalimat contoh memakai bentuk terpisah wajar (Ik sta om 7 uur op).':L=='en'?' PHRASAL VERB (mis. get up, put up with): tulis LENGKAP dengan partikelnya («get up»), bukan kata kerjanya saja.':''}
function adSepKata(L){return L=='de'||L=='nl'?'\n   Kata kerja terpisah dalam kalimat (mis. «stehe … auf»): tulis KEDUA bagiannya sebagai dua pasangan dengan arti sama (stehe=bangun; auf=bangun).':L=='en'?'\n   Phrasal verb terpisah (mis. «turned the light off»): tulis kata kerja dan partikelnya sebagai dua pasangan dengan arti sama (turned=mematikan; off=mematikan).':''}
/* Tahap B: kalibrasi klaim «Cek: n%» AI terhadap pindai aplikasi (info saja). d = klaim − pindai (poin); >15 optimis, <−15 pesimis */
function adCalib(cek,pct){if(cek==null||pct==null||isNaN(cek)||isNaN(pct))return null;const d=Math.round(cek-pct);return{d,tag:d>15?'optimis':d<-15?'pesimis':'ok'}}
const adCalibTxt=(c,cek,pct)=>!c?'':c.tag=='ok'?` Klaim AI ~${cek}% ≈ pindai ${pct}% (selisih ${c.d>0?'+':''}${c.d}).`:` Klaim AI ~${cek}% vs pindai ${pct}%: <b>AI terlalu ${c.tag}</b> (${c.d>0?'+':''}${c.d} poin).`;
/* AI optimis pada ≥ 2 putaran terakhir berturut-turut → baris peringatan di prompt berikutnya */
function adCalibWarn(){const h=AD.hist.filter(x=>x.t=='full'&&x.d!=null);if(h.length<2)return'';const l=h.slice(-2);if(!l.every(x=>x.d>15))return'';
 const avg=Math.round(l.reduce((a,x)=>a+x.d,0)/l.length);return`PERINGATAN: perkiraan «Cek» pada ${l.length} putaran terakhir terlalu tinggi (rata-rata ${avg} poin di atas pindai aplikasi). Periksa lebih ketat: kata yang kamu ragukan anggap DI ATAS level dan ganti.\n\n`}
function adPrompt(){
 if(AD.cp)return adPromptCompact();
 const L=AD.L,nm=xcLn(L),rom=(L=='ja'||L=='zh'),lvs=xcLevels(L),lv=AD.lv,c=AD.cov,src=adCur().trim(),N=adMulti()?AD.parts.length:1,k=AD.pi+1;
 const nS=Math.max(6,Math.min(60,c?c.nS:18)),ti=adLvIdx(L,lv),mx=adMaxLen(L,ti,adUpMode()),unit=(L=='zh'||L=='ja')?'karakter':'kata';
 const ex=ti>=0?adExamples(L,ti,45).map(g=>g.lv+': '+g.ws.join(', ')).join('\n'):'';
 const lst=(a,f)=>a.slice(0,40).map(f).join(', ');
 const up=adUpMode()&&!!c&&!!src,bl=ti>=0?adBandLbl(L,ti):lv;
 const scan=c?(up?adUpScan(c,L,ti):`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): hanya ${c.pct}% kata yang dikenali berada di level ${lv} atau lebih rendah; ${c.pUp}% di atas level ${lv}; ${c.pUn}% belum ada di database aplikasi.\n`)+
  (c.up.length?`Kata di ATAS level ${lv} (ganti dengan padanan yang dianjurkan bila ada → di kanan; bila tidak ada, pakai kata level ${lv} atau lebih rendah, atau sederhanakan kalimatnya): ${c.up.slice(0,30).map(x=>{const q=adEquiv(L,x,ti,1);return x.w+' ['+x.lv+']'+(q.length?' → '+q.join(' / '):'')}).join(', ')}\n`:'')+
  (c.gm&&c.gm.length?`Pola TATA BAHASA di atas level ${lv} yang terdeteksi (perkiraan; ganti dengan struktur yang lebih sederhana): ${c.gm.slice(0,8).map(g=>g.name+' ['+g.lv+'] ×'+g.n).join(', ')}\n`+adGmEqLine(L,c.gm,ti):'')+
  (c.un.length?`Kata yang BELUM ada di database aplikasi (hindari bila ada padanan yang lebih umum; jika tetap dipakai, WAJIB masuk daftar KOSAKATA BARU): ${lst(c.un,x=>x.w+(x.maybe?' (mungkin bentuk dari '+x.maybe+')':''))}\n`:''):'';
 return `Kamu adalah penulis materi belajar ${nm} untuk penutur Indonesia. Tugasmu: ${up?'NAIKKAN LEVEL':'ADAPTASI'} ${src?'teks sumber di bawah':'topik di bawah'} ke level ${lv} (${nm}) dan sekaligus menyiapkan daftar kosakata baru untuk aplikasi flashcard.

${N>1?'BAGIAN '+k+' dari '+N+': teks sumber panjang dipotong; adaptasi HANYA bagian ini'+(k>1?', dengan gaya dan istilah yang konsisten dengan bagian sebelumnya':'')+(k<N?' (jangan menyimpulkan cerita)':'')+'. Mulai penomoran dari Paragraf 1.\n\n':''}${src?'TEKS SUMBER:\n"""\n'+src+'\n"""':'TOPIK: '+(AD.tp||'(bebas, pilih topik umum yang menarik)')}

${adCalibWarn()}${adStyle()}${adFar(c)}${scan}
${ex?'PATOKAN LEVEL (contoh kata level '+lv+' atau lebih rendah yang BOLEH dipakai bebas; kata yang jelas lebih sulit dari contoh-contoh ini anggap di atas level):\n'+ex+'\n\n':''}SASARAN: ${up?adUpGoal(L,ti):`pakai kosakata dan tata bahasa level ${lv} atau lebih rendah untuk SEMUA kalimat; kata/pola di atas level hanya bila mutlak perlu (nama, istilah kunci). Level yang tersedia: ${lvs.join(', ')}.${AD.round>1?' Ini putaran '+AD.round+': teks sumber adalah hasil putaran sebelumnya; SEDERHANAKAN LAGI kata dan pola yang masih di atas level (daftar di atas), jangan mengubah hal lain.':''}`}

ATURAN TEKS:
1. ${up?`Tulis ulang dalam ${nm} level ${lv} dengan kosakata dan tata bahasa yang LEBIH KAYA: ganti kata dasar/umum dengan padanan setingkat ${bl} (daftar di atas), pakai penghubung dan anak kalimat sesuai level, variasikan pola kalimat. Boleh menambah ungkapan atau penghubung yang wajar, tetapi TANPA fakta baru.`:`Tulis ulang dalam ${nm} level ${lv}. Pakai kosakata dan pola tata bahasa yang umum dikuasai pembelajar level ${lv}. Kata di atas level hanya bila mutlak perlu.`}
   JANGAN mengubah nama diri, angka/tanggal, dan istilah kunci topik (aplikasi tidak menghitungnya sebagai kata di atas level); tulis persis seperti di sumber.
2. Setia pada ${src?'fakta teks sumber':'topik'}; jangan menambah fakta baru. Kalimat NATURAL seperti ditulis penutur asli, bukan terjemahan kaku.
3. Panjang sekitar ${nS} kalimat (±20%), dibagi dalam 2–4 paragraf. Satu kalimat = satu baris; ${mx?'MAKSIMAL '+mx+' '+unit+' per kalimat (pecah kalimat yang lebih panjang).':'panjang kalimat bebas.'}
4. ${rom?`Setiap kalimat diberi ${L=='ja'?'romaji':'pinyin bernada'} pada baris "Romaji:".`:'Tanpa baris romanisasi.'} Setiap kalimat diberi terjemahan Indonesia yang alami pada baris "Arti:".
5. Setelah baris "Arti:", tambahkan baris "Kata:" berisi 2–6 pasangan kata isi di kalimat ${nm} dan padanannya di baris "Arti:". Format: Kata: asing=indonesia; asing=indonesia. Bagian asing PERSIS seperti di kalimat${rom?' (aksara asli, bukan romanisasi)':''}; bagian Indonesia PERSIS seperti di baris "Arti:". Lewati kata fungsi dan nama diri. Baris ini boleh dihilangkan bila kalimat terlalu pendek.${adSepKata(L)}
6. Jangan pakai markdown (tanpa **, #, tabel). Tanpa komentar, pembuka, atau penutup di luar format.
7. UJI MANDIRI: ${up?`sebelum menjawab, periksa tiap kalimat: ada sedikitnya satu kata atau pola level ${bl} (bila belum, naikkan) dan tidak ada kata/pola di atas level ${lv} (bila ada, ganti).`:`sebelum menjawab, hitung ulang berapa persen kata isi di teksmu yang masih di atas level ${lv}; ganti yang tersisa.`} Lalu tulis SATU baris terakhir persis: Cek: [angka]% perkiraan (persen kata yang setara ${lv} atau lebih rendah). Hanya informasi.

ATURAN KOSAKATA BARU:
Setelah seluruh teks, tulis satu baris persis "=== KOSAKATA BARU ===" lalu daftar HINGGA ${adNvOf()} kata/frasa (urut dari yang paling penting; jangan melebihi ${adNvOf()}) dari teks hasil adaptasimu yang kemungkinan belum ada di database flashcard. Prioritas: (a) kata dari daftar "belum ada di database" di atas yang kamu pakai; (b) kata isi lain yang berguna dan akan dijumpai lagi. Jangan masukkan nama orang/tempat, angka, atau kata fungsi.${AD.acc&&AD.acc.length?' JANGAN ulangi kata yang sudah ada di daftar sebelumnya: '+AD.acc.slice(0,40).map(x=>x.w).join(', ')+'.':''} Tulis dalam BENTUK KAMUS (kata kerja bentuk dasar${L=='de'||L=='nl'?', nomina dengan artikel der/die/das atau de/het':''}${L=='ja'?', tulis kanji bila lazim':''}).${adSepRule(L)}
Satu kata per baris, kolom dipisah " | " (6 kolom, kolom kosong tetap ditulis):
kata | ${L=='ja'?'bacaan/romaji':L=='zh'?'pinyin bernada':'bacaan (boleh kosong)'} | arti Indonesia singkat (1–3 kata) | jenis (N=nomina, V=verba, A=adjektiva, O=lainnya) | level kata ITU SENDIRI, bukan level target (salah satu: ${lvs.join(' / ')}) | kalimat contoh ${nm} sederhana (terjemahan Indonesia)

FORMAT KELUARAN (persis):
Judul: Adaptasi ${lv} · [judul dalam ${nm}] | [arti judul Indonesia]

Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[1.2] …

Paragraf 2
[2.1] …

=== KOSAKATA BARU ===
[baris kosakata sesuai kolom di atas]

Cek: [angka]% perkiraan

${adMini(L,lvs,0)}`}

/* ---------- 3. penguraian jawaban AI ---------- */
function adPos(s){const t=String(s||'').trim().toLowerCase();if(!t)return'N';if(/^(n|noun|nomina|kata benda)/.test(t))return'N';if(/^(v|verb|kata kerja)/.test(t))return'V';if(/^(a|adj)/.test(t))return'A';return'O'}
/* verba terpisah ditulis AI dalam bentuk finit («steht auf», «stehe … auf», «aufstehen (steht auf)») -> infinitif bersambung. de/nl saja. */
function adSepNorm(L,w){w=String(w||'').trim();if(L!='de'&&L!='nl')return{w,sep:0};const orig=w;
 w=w.replace(/\s*\([^)]*\)\s*$/,'').replace(/^(?:sich|zich)\s+/i,m=>m).trim();
 const P=L=='de'?LIBSEP_DE:LIBSEP_NL,m=w.match(/^(\p{L}+)\s*(?:…|\.{2,3}|~)?\s+(\p{L}+)$/u);
 if(m&&P.indexOf(m[2].toLowerCase())>=0){const fin=m[1].toLowerCase(),pt=m[2].toLowerCase();
  const sd=fin.replace(/(?:est|et|st|t|e|en)$/,''),sn=fin.replace(/(?:et|t|en)$/,''),NLS={sta:'staan',ga:'gaan',sla:'slaan',doe:'doen',zie:'zien',ben:'zijn',kom:'komen'};
  const cands=L=='de'?[sd+'en',sd+'n',fin+'n']:[NLS[fin]||'',sn+'en',sn+sn.slice(-1)+'en',sn.replace(/([aeou])\1([^aeiou])$/,'$1$2')+'en',sn+'n'].filter(Boolean);
  let j='';for(const c of cands){const h=pt+c;try{if(xcFind(L,h)){j=h;break}}catch(e){}}if(!j)j=pt+cands[0];
  return{w:j,sep:1,from:orig}}
 const pf=(typeof libPfx=='function')?libPfx(L,w.toLowerCase().replace(/^(?:sich|zich)\s+/,'')):'';
 return{w,sep:pf?1:0,from:w!=orig?orig:''}}
const AD_POSRE=/^(?:n|v|a|o|adj|noun|verb|nomina|kata benda|kata kerja)$/i;
function adParseVocab(blk,L){const rows=[],seen=new Set();
 String(adClean(blk)).split('\n').forEach(raw=>{let s=raw.trim().replace(/｜|│|¦/g,'|').replace(/^(?:[-*•]|\d+[.)])\s+/,'');if(s.indexOf('|')<0&&/\t/.test(s))s=s.replace(/\t/g,' | ');if(!s||s.indexOf('|')<0)return;s=s.replace(/^\|/,'').replace(/\|$/,'');if(/^[\s\-:|]+$/.test(s))return;
  const f=s.split('|').map(x=>x.trim().replace(/^[*_`]+|[*_`]+$/g,'').trim());if(f.length>=3&&f.length<=5&&AD_POSRE.test(f[2])&&!AD_POSRE.test(f[1]))f.splice(1,0,'');/* tanpa kolom bacaan: kata | arti | N | level */if(/^(kata|word|kata\/frasa)$/i.test(f[0]))return;
  const sn=adSepNorm(L,f[0]),w=sn.w,n=f[2]||'',v=xcLv(L,String(f[4]||'').replace(/[()\[\]]/g,'').trim()),nk=xcNorm(w),fd=w?xcFind(L,w):null;let dup=fd?(fd.e[3]||'ada'):'';if(!dup&&seen.has(nk))dup='ganda';seen.add(nk);
  rows.push({L,w,sep:(sn.sep||(L=='en'&&/^\p{L}+(?:\s+\p{L}+){1,2}$/u.test(w)&&adPos(f[3])=='V'))?1:0,wf:sn.from||'',r:f[1]||'',n,p:adPos(f[3]),pr:f[3]||'',v,e:f.slice(5).join(' | ').trim(),dup,bad:!w||!n,ck:!!(w&&n&&!dup&&v)})});
 return rows}
/* v8.8.4 Tahap C: validasi baris KOSAKATA BARU. Hanya MENANDAI (mungkin sudah ada, usul level, peringatan); tidak menolak. */
const AD_NVS=[10,20,30],AD_NV_MAX=30,adNvOf=()=>AD_NVS.indexOf(+AD.nv)>=0?+AD.nv:AD_NV_MAX;
function adVet(L,rows,sents,ti,nv){const txt=sents.join('\n').toLowerCase(),cj=L=='ja'||L=='zh',lvN=xcLevels(L).length;
 rows.forEach(x=>{x.mb='';x.sug='';x.sugWhy='';x.wn=[];if(!x.w||x.bad||x.dup)return;
  const core=xcNorm(x.w).replace(/^(?:sich|zich)\s+/,''),wn=x.wn;let bl='';
  if(!x.sep&&!cj&&!/\s/.test(core)){let h='';try{h=adStem(L,core)}catch(e){}
   if(h&&xcNorm(h)!=xcNorm(x.w)){x.mb=h;const f=xcFind(L,h);bl=f?(f.e[3]||''):'';if(!x.mbSet){x.ck=false;x.mbSet=1}}}
  const vi=x.v?adLvIdx(L,x.v):-1;
  if(!x.v){if(x.mb&&bl&&adLvIdx(L,bl)>=0){x.sug=bl;x.sugWhy='sama dengan «'+x.mb+'»'}else if(ti>=0){x.sug=AD.lv;x.sugWhy='level target'}}
  if(x.over){wn.push('melebihi batas '+nv+' kata baru; tidak dipilih otomatis');if(!x.overSet){x.ck=false;x.overSet=1}}
  if(vi>=0&&ti>=0&&vi>ti)wn.push('level '+x.v+' di atas target '+AD.lv+' (kata ini ikut membuat teks di atas level)');
  if(x.mb&&bl&&vi>=0&&Math.abs(vi-adLvIdx(L,bl))>=2&&lvN>2)wn.push('level '+x.v+' jauh dari «'+x.mb+'» ('+bl+')');
  if((L=='de'||L=='nl')&&x.pr){if(x.p=='N'&&!/^(?:der|die|das|de|het)\s/i.test(x.w))wn.push('nomina tanpa artikel '+(L=='de'?'der/die/das':'de/het'));if(x.p=='V'&&!x.sep&&!/n$/i.test(core))wn.push('kata kerja bukan bentuk dasar (infinitif)')}
  if(/\d/.test(x.w))wn.push('mengandung angka');
  if(String(x.n).length>45)wn.push('arti terlalu panjang (>45 karakter)');
  if(txt&&!x.sep&&core){const t=core.toLowerCase(),st=cj?t:t.length>5?t.slice(0,t.length-2):t.length>3?t.slice(0,t.length-1):t;
   let hit=txt.indexOf(st)>=0||(L=='de'&&st.length>=5&&(txt.indexOf(st.replace(/ei/,'ie'))>=0||txt.indexOf(st.replace(/ie/,'ei'))>=0));if(!hit&&!cj&&t.length>=3){hit=new RegExp('(^|[^\\p{L}])'+st.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'u').test(txt)}
   if(!hit)wn.push('tidak terlihat di teks adaptasi (perkiraan)')}});
 return rows}
/* pisahkan jawaban AI: teks adaptasi | blok KOSAKATA BARU */
const AD_CEK=/^[ \t>*_#`-]*cek\s*[:：][*_`\s]*[~≈]?\s*\[?\s*(\d{1,3})(?:\s*[-–~]\s*(\d{1,3}))?\s*\]?\s*%[^\n]*$/gim;
/* v8.8.7 Tahap F: bersihkan keluaran AI sebelum dibaca: CRLF, pagar kode ```, ocehan di luar pagar. */
function adClean(raw){let t=String(raw||'').replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ');
 if(/```/.test(t)){const bl=[...t.matchAll(/```[^\n]*\n([\s\S]*?)(?:```|$)/g)].map(m=>m[1]).filter(b=>/(?:^|\n)\W*(?:arti|artinya|terjemahan)\s*[:：]|\[\d+\.\d+\]|kosakata\s+baru/i.test(b));
  t=bl.length?bl.join('\n'):t.replace(/^[ \t]*```[^\n]*$/gm,'')}
 return t}
/* v8.8.9: samakan label baris dengan yang diminta prompt (Arti:/Romaji:/Kata:); tanpa ini «Translation: …» ikut tersimpan SEBAGAI isi arti. */
function adLabels(t){return String(t||'')
 .replace(/^([ \t>*_#`-]*)(?:artinya|arti\s+indonesia|terjemahan(?:\s+indonesia)?|bahasa\s+indonesia|indonesian|indonesia|translation|meaning)([*_`\s]*)[:：]/gim,'$1Arti$2:')
 .replace(/^([ \t>*_#`-]*)(?:romanization|romanisation|romanisasi|transliteration|transliterasi|reading|bacaan|pinyin|romaji|rōmaji)([*_`\s]*)[:：]/gim,'$1Romaji$2:')
 .replace(/^([ \t>*_#`-]*)(?:words|key\s+words|vocab|vocabulary|kosakata|kata\s+kunci)([*_`\s]*)[:：]/gim,'$1Kata$2:')}
function adSplitOut(raw){raw=adClean(raw);let cek=null;raw=raw.replace(AD_CEK,(m,v,v2)=>{cek=v2?Math.min(+v,+v2):+v;return''});const m=raw.search(/^[ \t>*#=_`-]*(?:kosakata\s+baru|new\s+vocab(?:ulary)?)[ \t]*(?:\([^)\n]*\))?[ \t:=*_`-]*$/im);
 if(m<0)return{text:adLabels(raw),vocab:'',cek,has:false};return{text:adLabels(raw.slice(0,m)),vocab:raw.slice(m).split('\n').slice(1).join('\n'),cek,has:true}}
function adSentsOf(r){const a=[];(r.ps||[]).forEach(q=>(q.f||[]).forEach(f=>{if(f)a.push(f)}));return a}
function adExtMap(rows,L){const m=new Map();rows.forEach(r=>{if(!r.ck||r.bad||r.dup||!r.v)return;m.set(xcNorm(r.w),adLvIdx(L,r.v))});return m}
/* gabung semua bagian yang sudah ditempel (mentah, urut) jadi satu hasil */
function adMergeParts(){const L=AD.L,N=AD.parts.length;let r0=null;const ps=[];
 for(let i=0;i<N;i++){const raw=AD.done[i];if(!raw)return{err:'Bagian '+(i+1)+' dari '+N+' belum ditempel.'};
  let r=null;try{r=libParse(adSplitOut(raw).text,{L,title:'',fmt:'auto',dlg:false})}catch(e){r={err:String(e&&e.message||e)}}
  if(!r||r.err)return{err:'Bagian '+(i+1)+': '+((r&&r.err)||'tidak terbaca')};if(!r0)r0=r;(r.ps||[]).forEach(q=>ps.push(q))}
 return Object.assign({},r0,{ps})}
function adCheck(){
 AD.out=adV('adOut');const L=AD.L,sp=adSplitOut(AD.out);
 if(!sp.text.trim()){if(AD.out.trim()){AD.res={err:'Hanya blok «KOSAKATA BARU» yang terbaca; teks adaptasi (kalimat bernomor + baris «Arti:») tidak ada di jawaban ini. Minta AI mengirim ulang SELURUH jawaban.'};adRender();return}toast('Tempel jawaban AI dulu');return}
 if(AD.fixP&&AD.res&&!AD.res.err){adApplyFix(AD.out);return}
 AD.fixMsg='';AD.undo=null;if(AD.round==1)AD.orig=AD.src;
 if(!/^\s*[>*_#-]*\s*(?:arti|artinya|terjemahan)\s*[:：]/im.test(sp.text)&&!/\[\d+\.\d+\]/.test(sp.text)){AD.res={err:'Tidak ada baris «Arti:» dan tidak ada kalimat bernomor [1.1] di jawaban. AI tampaknya tidak mengikuti format; minta ulang dengan format di prompt.'};adRender();return}
 let r=null;try{r=libParse(sp.text,{L,title:'',fmt:'auto',dlg:false})}catch(e){r={err:String(e&&e.message||e)}}
 if(!r||r.err){AD.res={err:'Teks adaptasi tidak terbaca: '+((r&&r.err)||'format tidak dikenali')};adRender();return}
 const sents0=adSentsOf(r);if(!sents0.length){AD.res={err:'Tidak ada kalimat terbaca di jawaban ini.'};adRender();return}
 if(!/^\s*[>*_#-]*\s*(?:arti|artinya|terjemahan)\s*[:：]/im.test(sp.text)){AD.res={err:'Kalimat terbaca tetapi tidak ada baris «Arti:» (terjemahan Indonesia).'};adRender();return}
 const nw=adParseVocab(sp.vocab,L),keep=new Map(),nvM=adNvOf();nw.forEach((x,i)=>{x.over=i>=nvM});
 AD.acc.forEach(x=>keep.set(xcNorm(x.w),x));nw.forEach(x=>keep.set(xcNorm(x.w),x));
 const rows=Array.from(keep.values()).map(x=>{const f=xcFind(L,x.w);if(f&&!x.dup){x.dup=f.e[3]||'ada';x.ck=false}return x});
 const vs=!sp.has?'none':!sp.vocab.trim()?'empty':nw.length?'ok':'bad';
 if(adMulti()){AD.done[AD.pi]=AD.out;AD.acc=rows;
  if(AD.pi<AD.parts.length-1){AD.res={partDone:AD.pi+1,vs,nv:nw.length,sn:sents0.length};adDraftSave();adRender();return}
  const mg=adMergeParts();if(mg.err){AD.res={err:mg.err};adRender();return}r=mg}
 if(!AD.cov&&AD.src.trim())adRun();
 const from=adMulti()?adCover(L,adSplit(AD.src),adLvIdx(L,AD.lv)).pct:(AD.cov?AD.cov.pct:null);
 adVet(L,rows,adSentsOf(r),adLvIdx(L,AD.lv),nvM);
 AD.res=adBuild(r,rows,{cek:sp.cek,hasV:!!sp.vocab.trim(),vs});AD.res.gm=adGram(L,adSentsOf(r),adLvIdx(L,AD.lv));
 AD.hist=AD.hist.filter(h=>h.r!=AD.round||h.t!='full');{const cb=adCalib(sp.cek,AD.res.est.pct2);AD.hist.push({r:AD.round,t:'full',from,to:AD.res.now.pct,cek:sp.cek,d:cb?cb.d:null})}adDraftSave();adRender()}
/* draf sementara di S.adDraft (opsional; tidak ikut ekspor/cadangan) */
function adDraftSave(){try{if(typeof S!='object'||!S)return;if(!AD.src.trim()&&!AD.out.trim()&&!AD.tp.trim()){if(S.adDraft){delete S.adDraft;save()}return}
 S.adDraft={L:AD.L,lv:AD.lv,src:AD.src,tp:AD.tp,round:AD.round,out:AD.out,pi:AD.pi,done:AD.done.slice(),split:AD.split,nv:AD.nv,cp:AD.cp,reg:AD.reg,gen:AD.gen,up:AD.upm?1:0,at:Date.now()};save()}catch(e){}}
function adDraftLoad(){try{const d=typeof S=='object'&&S&&S.adDraft;if(!d||!d.L||(!d.src&&!d.out&&!d.tp))return false;
 AD.L=d.L;AD.lv=d.lv||'';AD.src=d.src||'';AD.tp=d.tp||'';AD.round=d.round||1;AD.out=d.out||'';AD.split=d.split==null?1:d.split;AD.nv=AD_NVS.indexOf(+d.nv)>=0?+d.nv:30;AD.cp=d.cp?1:0;AD.upm=!!d.up;AD.reg=AD_REG.some(x=>x[0]==d.reg)?d.reg||'':'';AD.gen=AD_GEN.some(x=>x[0]==d.gen)?d.gen||'':'';AD.cov=null;AD.res=null;AD.acc=[];AD.hist=[];AD.known=new Set();
 adSetParts();AD.pi=Math.min(d.pi||0,Math.max(0,AD.parts.length-1));AD.done=Array.isArray(d.done)?d.done.slice(0,AD.parts.length):[];return true}catch(e){return false}}

/* ---------- 3b. v8.7.4 Tahap 2: perbaikan terarah ---------- */
function adBuild(r,rows,x){const L=AD.L,ti=adLvIdx(L,AD.lv),sents=adSentsOf(r);return Object.assign({r,sents,rows,now:adCover(L,sents,ti),est:adCover(L,sents,ti,adExtMap(rows,L)),bad:adBad(L,r,ti),gm:adGram(L,sents,ti),up0:adUpMode()?adUp0():null},x||{})}
/* daftar kalimat berlabel «p.j» (nomor paragraf.kalimat, mulai 1) */
function adLab(r){const a=[];(r.ps||[]).forEach((q,p)=>(q.f||[]).forEach((f,j)=>{if(f)a.push({p,j,lab:(p+1)+'.'+(j+1),f})}));return a}
/* kalimat yang masih berisi kata di atas level, terburuk dulu */
/* v8.8.5: kalimat bermasalah = memuat kata di atas level ATAU pola tata bahasa di atas level (perkiraan); gm = daftar pola */
function adBad(L,r,ti){const o=[],um=adUpMode();adLab(r).forEach(x=>{const c=adCover(L,[x.f],ti),g=adGram(L,[x.f],ti);
  /* v8.9.3 mode naik: SATU kata tepat 1 level di atas target dalam kalimat panjang (>=8 kata) tidak dianggap bermasalah (kalimat B2 baik sering memuat 1 kata C1); >=2 kata, selisih >=2 level, atau pola tata bahasa tetap ditandai */
  const tol=um&&c.upN==1&&c.T>=8&&c.up[0]&&adLvIdx(L,c.up[0].lv)==ti+1;/* v8.10.3: mode naik: SATU pola tata bahasa tepat 1 level di atas target (1 kalimat >=8 kata, tanpa kata di atas level) juga ditoleransi */const gtol=um&&!c.upN&&c.T>=8&&g.length==1&&g[0].n==1&&adLvIdx(L,g[0].lv)==ti+1;if((c.upN&&!tol)||(g.length&&!gtol))o.push(Object.assign({},x,{n:c.upN,up:c.up||[],gm:g}));
  /* v8.9.0 mode naik: kalimat TERLALU MUDAH = tak ada kata maupun pola setingkat level target (pita ti-1..ti) */
  else if(um&&!c.upN&&(c.nK>=3||(c.nK>=2&&!c.unN)||(L=='ja'&&c.nK>=1&&!c.unN))&&!c.band&&!adGramHit(L,[x.f],ti)){/* v8.9.1: kalimat pendek (nK=2) dan ja berkana (nK>=1) juga bisa «terlalu mudah» bila semua katanya dikenal */const h=[];(c.lowL||[]).forEach(w=>{if(h.length>=3)return;const q=adUpEquiv(L,w.w,w.k,ti,1);if(q.length)h.push(w.w+' → '+q[0])});o.push(Object.assign({},x,{n:0,up:[],gm:[],lo:true,hint:h}))}});return o.sort((a,b)=>(b.n+b.gm.length)-(a.n+a.gm.length)||a.p-b.p||a.j-b.j)}
function adFixPrompt(){const R=AD.res;if(!R||R.err||!R.bad||!R.bad.length)return'';const L=AD.L,nm=xcLn(L),lv=AD.lv,ti=adLvIdx(L,lv),rom=L=='ja'||L=='zh',mx=adMaxLen(L,ti,adUpMode()),unit=rom?'karakter':'kata',bad=R.bad.slice(0,15),bl=adBandLbl(L,ti),bg=adBandGram(L,ti),hasU=bad.some(x=>!x.lo),hasL=bad.some(x=>x.lo);let bwL=[];try{bwL=hasL?adBandWords(L,ti,12,bad.map(x=>x.f).join(' ')):[]}catch(e){}
 const it=bad.map(x=>{const q=R.r.ps[x.p],ar=(q.i&&q.i[x.j])||'';return`[${x.lab}] ${x.f}\n   Arti saat ini: ${ar||'-'}\n   ${x.up.length?'Kata terlarang: '+x.up.map(u=>{const e=adEquiv(L,u,ti,1);return u.w+' ['+u.lv+']'+(e.length?' → '+e.join(' / '):'')}).join(', '):''}${x.gm&&x.gm.length?(x.up.length?'\n   ':'')+'Pola tata bahasa di atas level (ganti dengan struktur lebih sederhana): '+x.gm.map(g=>g.name+' ['+g.lv+']').join(', ')+(adGEqTxt(L,x.gm,ti,'turun',2).length?' → padanan: '+adGEqTxt(L,x.gm,ti,'turun',2).map(t=>t.replace(/^.*? → /,'')).join(' | '):''):''}${x.lo?'Terlalu mudah untuk level '+lv+' (hanya kata/pola dasar): naikkan ke level '+bl+(x.hint&&x.hint.length?'; saran kata: '+x.hint.join(', '):'')+(bg.length?'; pola yang bisa dipakai: '+bg.slice(0,2).map(g=>g.name).join(' / '):''):''}`}).join('\n');
 return`Perbaiki HANYA kalimat ${nm} di bawah ini. ${!hasL?`Tiap kalimat masih memuat kata atau pola tata bahasa di atas level ${lv}. Tulis ulang kalimat itu memakai kata dan struktur level ${lv} atau lebih rendah (padanan yang dianjurkan ada setelah tanda →), dengan makna yang sama.`:hasU?`Kalimat bermasalah dua jenis (tertera di bawah tiap kalimat): (a) memuat kata atau pola di atas level ${lv} → sederhanakan ke level ${lv} atau lebih rendah (padanan setelah tanda →); (b) terlalu mudah → naikkan ke level ${bl}. Jangan melewati level ${lv}. Makna tetap sama.`:`Tiap kalimat masih TERLALU MUDAH untuk level ${lv}. Tulis ulang memakai kosakata dan struktur setingkat ${bl} (saran di bawah tiap kalimat), JANGAN melewati level ${lv}, dengan makna yang sama.`} Nama diri, angka, dan istilah kunci tetap.

KALIMAT:
${it}${R.bad.length>bad.length?'\n(masih ada '+(R.bad.length-bad.length)+' kalimat lain; perbaiki dulu yang ini)':''}${hasL&&bwL.length?'\n\nContoh kata level '+bl+' yang boleh dipakai (pilih yang cocok dengan makna): '+bwL.join(', '):''}

ATURAN:
1. Satu jawaban per kalimat dengan NOMOR YANG SAMA persis seperti di atas, urutan bebas. Jangan menambah, menghapus, atau menggabung nomor.
2. ${mx?'Maksimal '+mx+' '+unit+' per kalimat.':'Panjang kalimat bebas.'} Kalimat natural, seperti ditulis penutur asli.
3. Jangan pakai markdown, komentar, pembuka, atau penutup.

FORMAT (persis):
[${bad[0].lab}] [kalimat ${nm} baru]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[nomor berikutnya] …`}
/* uraikan jawaban perbaikan: {map:Map lab->{lab,f,i,r,wm},err} */
function adParseFix(raw,want){const m=new Map();let cur=null;
 adLabels(adClean(raw).replace(AD_CEK,'')).split('\n').forEach(l0=>{const l=l0.trim().replace(/^[*_>#`\s]+/,'');if(!l)return;const h=l.match(/^[\[(](\d+)\.(\d+)[\])]\s*[*_]*\s*(.*)$/);
  if(h){cur={lab:h[1]+'.'+h[2],f:h[3].trim()};m.set(cur.lab,cur);return}
  const k=cur&&l.match(/^(romaji|pinyin|arti|kata)\s*[:：]\s*(.*)$/i);if(!k)return;const key=k[1].toLowerCase(),v=k[2].replace(/^[*_\s]+|[*_`]+$/g,'').trim();
  if(key=='arti')cur.i=v;else if(key=='kata')cur.wm=v;else cur.r=v});
 if(!m.size)return{err:'Tidak ada baris bernomor seperti [1.3] di jawaban ini. Tempel hanya kalimat pengganti dengan nomor yang diminta.'};
 const bad=[],noArti=[],empty=[];m.forEach((c,k)=>{if(!want.includes(k))bad.push(k);else if(!c.f)empty.push(k);else if(!c.i)noArti.push(k)});
 if(bad.length)return{err:'Nomor '+bad.map(x=>'['+x+']').join(', ')+' tidak cocok dengan kalimat yang diminta ('+want.map(x=>'['+x+']').join(', ')+'). Tidak ada yang diubah.'};
 if(empty.length)return{err:'Kalimat '+empty.map(x=>'['+x+']').join(', ')+' kosong.'};
 if(noArti.length)return{err:'Kalimat '+noArti.map(x=>'['+x+']').join(', ')+' tidak punya baris Arti:.'};
 return{map:m}}
/* gabungkan kalimat pengganti ke hasil; kalimat lain tidak disentuh */
function adMergeFix(r,map){let n=0;map.forEach(c=>{const[a,b]=c.lab.split('.').map(Number),q=(r.ps||[])[a-1];if(!q||!q.f||!q.f[b-1])return;const j=b-1;
  q.f[j]=c.f;if(!q.i)q.i=[];q.i[j]=c.i;if(c.r&&Array.isArray(q.r))q.r[j]=c.r;
  if(c.wm!=null){if(!Array.isArray(q.wm))q.wm=q.f.map(()=>'');q.wm[j]=c.wm}else if(Array.isArray(q.wm))q.wm[j]='';n++});return n}
function adApplyFix(raw){const R=AD.res,want=AD.fixP||[],p=adParseFix(raw,want);
 if(p.err){AD.fixMsg='⚠ '+p.err;toast(p.err.slice(0,80));adRender();return}
 const before=R.now.pct,snap=JSON.parse(JSON.stringify(R.r.ps||[])),n=adMergeFix(R.r,p.map);if(!n){AD.fixMsg='⚠ Tidak ada kalimat yang cocok untuk diganti.';adRender();return}
 AD.undo={ps:snap,h:AD.hist.length,cek:R.cek,vs:R.vs};
 AD.res=adBuild(R.r,R.rows,{cek:null,hasV:R.hasV});AD.hist.push({r:AD.round,t:'fix',from:before,to:AD.res.now.pct});
 AD.fixP=null;AD.out='';AD.fixMsg='✓ '+n+' kalimat diganti ('+before+'% → '+AD.res.now.pct+'%). Kalimat lain tidak diubah.'+(n<want.length?' '+(want.length-n)+' kalimat yang diminta belum dijawab.':'');adRender()}
const adGmHtml=g=>g&&g.length?`<small class=gsub style="display:block;margin-top:4px"><b>Pola tata bahasa di atas level (perkiraan):</b> ${g.slice(0,6).map(x=>esc(x.name)+' ('+esc(x.lv)+') ×'+x.n).join(', ')}</small>${adGmEqHtml(g)}`:'';
function adGmEqHtml(g){try{const L=AD.L,ti=adLvIdx(L,AD.lv),q=adGEqTxt(L,g,ti,'turun',3);return q.length?`<small class=gsub style="display:block;margin-top:2px"><b>Padanan menurut arti Indonesia:</b> ${q.map(esc).join('; ')}</small>`:''}catch(e){return''}}
const adHist=()=>AD.hist.length?`<small class=gsub style="display:block;margin-top:4px">Riwayat: ${AD.hist.map(h=>h.t=='fix'?'🛠 '+h.from+'% → '+h.to+'%':'Putaran '+h.r+': '+(h.from==null?'?':h.from+'%')+' → '+h.to+'%'+(h.d!=null&&Math.abs(h.d)>15?' (AI '+(h.d>0?'+':'')+h.d+')':'')).join(' · ')}</small>`:'';
const adBadHtml=R=>{if(!R.bad||!R.bad.length)return'';const nu=R.bad.filter(x=>!x.lo),nl=R.bad.filter(x=>x.lo),bl=adBandLbl(AD.L,adLvIdx(AD.L,AD.lv)),hd=[];
 if(nu.length)hd.push(nu.length+' kalimat masih berisi kata'+(nu.some(x=>x.gm&&x.gm.length)?' atau pola tata bahasa':'')+' di atas level '+esc(AD.lv));
 if(nl.length)hd.push(nl.length+' kalimat masih terlalu mudah untuk level '+esc(AD.lv)+' (tanpa kata/pola setingkat '+esc(bl)+')');
 return`<div class="card adcv"><b>${hd.join(' · ')}</b><small class=gsub style="display:block">Terburuk dulu</small>`+R.bad.slice(0,8).map(x=>`<div class=gsub style="margin-top:4px"><b>[${x.lab}]</b> ${esc(x.f.length>70?x.f.slice(0,70)+'…':x.f)}<br><i>${x.lo?'terlalu mudah'+(x.hint&&x.hint.length?' — saran: '+x.hint.map(esc).join(', '):''):x.up.map(u=>esc(u.w)+' ('+esc(u.lv)+')').join(', ')+(x.gm&&x.gm.length?(x.up.length?' · ':'')+'pola: '+x.gm.map(g=>esc(g.name)+' ('+esc(g.lv)+')').join(', '):'')}</i></div>`).join('')+(R.bad.length>8?`<small class=gsub>… +${R.bad.length-8} lagi</small>`:'')+`<div class=edf style="padding:6px 0"><button data-ad=fix>🛠 Perbaiki kalimat bermasalah saja</button></div></div>`};

/* ---------- 4. layar ---------- */
const adMeter=(a,b,lbl)=>`<div class=adbar role=img aria-label="${esc(lbl)}"><i style="width:${Math.min(100,a)}%"></i><u style="width:${Math.max(0,Math.min(100,b)-Math.min(100,a))}%"></u></div>`;
function adClose(){const m=adEl('adm');if(m)m.remove();if(!adEl('xcm')&&!adEl('stm')&&!adEl('lbm')&&!adEl('aim')&&!adEl('lpm'))document.body.style.overflow=''}
function adOpen(o){o=o||{};try{xcClose()}catch(e){}adClose();
 if(!AD.L)AD.L=(typeof XC!='undefined'&&XC.L)||'en';if(o.L&&o.L!=AD.L){AD.L=o.L;AD.lv='';AD.cov=null}
 if(!AD.src.trim()&&!AD.out.trim()&&o.src==null&&adDraftLoad())setTimeout(()=>{try{toast('Draf Adaptasi dipulihkan')}catch(e){}},0);
 if(o.src!=null){AD.src=o.src;adSetParts();AD.cov=null;AD.step='in';AD.round=1;AD.res=null;AD.acc=[];AD.hist=[];AD.fixP=null;AD.fixMsg='';AD.known=new Set();AD.orig='';AD.undo=null;AD.prev=null}
 const lv=xcLevels(AD.L);if(!AD.lv||adLvIdx(AD.L,AD.lv)<0)AD.lv=lv[Math.min(2,lv.length-1)]||'';
 const m=document.createElement('div');m.id='adm';m.className='edm';
 m.innerHTML=`<div class=eds role=dialog aria-modal=true aria-label="Adaptasi level"><div class=edh><div><b>🎯 Adaptasi Level</b><small>Sesuaikan teks ke levelmu · teks + kosakata baru sekaligus</small></div><button class=mini data-ad=close aria-label=Tutup>✕</button></div><div class=edb><div class=chips id=adTabs></div><div id=adBd></div></div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';adRender()}
function adRender(){const t=adEl('adTabs'),b=adEl('adBd');if(!t||!b)return;
 t.innerHTML=[['in','1 · Periksa &amp; prompt'],['out','2 · Tempel hasil '+(adMulti()?'bagian '+(AD.pi+1)+'/'+AD.parts.length:'AI')]].map(([v,l])=>`<button class="chip${AD.step==v?' on':''}" data-ad=step data-v=${v}>${l}</button>`).join('')+(AD.round>1?`<span class=chip style="pointer-events:none">Putaran ${AD.round}</span>`:'');
 b.innerHTML=AD.step=='in'?adHtmlIn():adHtmlOut()}
function adKeep(){const g=id=>adEl(id)?adEl(id).value:null;
 if(AD.step=='in'){const s=g('adSrc');if(s!=null&&s!==AD.src){AD.src=s;AD.cov=null;AD.known=new Set();adSetParts()}const sp=adEl('adSp');if(sp&&!!sp.checked!=!!AD.split){AD.split=sp.checked?1:0;AD.cov=null}if(g('adTp')!=null)AD.tp=g('adTp');if(g('adLv'))AD.lv=g('adLv')}
 else if(g('adOut')!=null)AD.out=g('adOut');
 const l=adEl('adLn');if(l)AD.learn=l.checked?1:0;adDraftSave()}
function adHtmlIn(){const L=AD.L,lv=xcLevels(L),c=AD.cov;
 return`<p class=gsub>Tempel teks sumber, pilih level. Aplikasi memindai berapa persen kosakata teks yang sudah setara level itu, lalu menyiapkan prompt AI yang menyesuaikan teks ke level itu: teks yang <b>lebih sulit disederhanakan</b>, teks yang <b>lebih mudah dinaikkan</b> (otomatis menurut level pilihanmu, tanpa pengaturan tambahan). Jawaban AI berisi teks adaptasi <b>dan</b> kosakata baru sekaligus.</p>
<div class=aio><label class=edl>Bahasa<select id=adL data-ad=chgL>${xcOpts(xcLangs(),L)}</select></label><label class=edl>Level<select id=adLv data-ad=chgLv>${xcOpts(lv.map(x=>[x,x]),AD.lv)}</select></label><label class=edl>Kosakata baru maks.<select id=adNv data-ad=nv>${xcOpts(AD_NVS.map(n=>[String(n),n+' kata']),String(adNvOf()))}</select></label></div>
<div class=aio><label class=edl>Register<select id=adReg data-ad=reg>${xcOpts(AD_REG,AD.reg)}</select></label><label class=edl>Genre<select id=adGen data-ad=gen>${xcOpts(AD_GEN,AD.gen)}</select></label></div>
<label class=edl style="flex-direction:row;gap:8px;align-items:center"><input type=checkbox id=adCp data-ad=cp${AD.cp?' checked':''}> Prompt ringkas (untuk AI gratis / konteks kecil; format jawaban sama)</label>
<label class=edl>Teks sumber<textarea id=adSrc rows=6 spellcheck=false placeholder="Tempel teks ${esc(xcLn(L))} di sini">${esc(AD.src)}</textarea></label>
<label class=edl>Topik (hanya bila tanpa teks sumber)<input id=adTp value="${esc(AD.tp)}" placeholder="mis. banjir di Asia Selatan"></label>
${AD.parts.length>1?`<div class="card adcv"><b>Teks panjang: ${adSplit(AD.src).length} kalimat · ${AD.src.length} karakter</b><label class=edl style="flex-direction:row;gap:8px;align-items:center"><input type=checkbox id=adSp data-ad=splt${AD.split?' checked':''}> Potong otomatis per paragraf (${AD.parts.length} bagian)</label>${AD.split?`<div class=gsub>Bagian <b>${AD.pi+1}</b> dari ${AD.parts.length} · ${adSplit(adCur()).length} kalimat <button class=mini data-ad=part data-v=-1${AD.pi?'':' disabled'}>◀</button> <button class=mini data-ad=part data-v=1${AD.pi<AD.parts.length-1?'':' disabled'}>▶</button><br><small>Salin prompt tiap bagian, tempel hasilnya berurutan di langkah 2; semua bagian digabung otomatis.</small></div>`:''}</div>`:''}
<div class=edf style="padding:6px 0"><button data-ad=scan>🔍 Periksa teks</button><button class=pri data-ad=copy>📋 Salin prompt</button>${AD.prev&&AD.round>1&&!adMulti()?'<button data-ad=back>↩ Kembali ke hasil putaran '+AD.prev.round+'</button>':''}</div>`+(c?adHtmlCov(c,AD.lv,adMulti()?'Bagian '+(AD.pi+1)+' dari '+AD.parts.length:AD.round>1?'Teks (hasil putaran '+(AD.round-1)+')':'Teks sumber'):'')+
 adHist()+`<div class=edf style="padding:8px 0"><button data-ad=step data-v=out>Tempel hasil AI →</button></div>`}
/* ringkasan netral (tanpa target): jumlah kalimat yang masih memuat kata di atas level */
function adNBad(L,lv,sents){const ti=adLvIdx(L,lv);let n=0;try{(sents||[]).forEach(f=>{if(adCover(L,[f],ti).upN)n++})}catch(e){}return n}
function adUpHtml(c){if(!c||c.dir!='naik')return'';const L=AD.L,ti=adLvIdx(L,AD.lv),eq=adUpEqList(c,L,ti,5);let gq=[];try{gq=adGEqTxt(L,adGramLow(L,adSplit(adCur()),ti),ti,'naik',3)}catch(e){}
 return(eq.length?`<small class=gsub style="display:block;margin-top:6px"><b>Bisa dinaikkan:</b> ${eq.map(esc).join(', ')}</small>`:'')+(gq.length?`<small class=gsub style=\"display:block;margin-top:4px\"><b>Tata bahasa dasar → padanan pita (arti Indonesia sama):</b> ${gq.map(esc).join('; ')}</small>`:'')}
function adSumm(c,lv,k){if(c.dir=='naik'){const lvs=xcLevels(AD.L),ti=adLvIdx(AD.L,lv);return`⬆ Teks ini <b>lebih mudah</b> daripada ${esc(lv)}: kosakata ±${esc(lvs[c.eff]||'')} · kata setingkat ${esc(adBandLbl(AD.L,ti))}: <b>${c.bandPct}%</b>. Prompt akan meminta AI <b>menaikkan</b> teks ke ${esc(lv)} (tanpa melewati ${esc(lv)})${c.upN?' · '+c.upN+' kata di atas level akan diganti':''}`}
 return c.upN?`Setara ${esc(lv)}: <b>${c.pct}%</b> · di atas level: <b>${c.upN}</b> kata · <b>${k}</b> kalimat masih berisi kata di atas level`:`✓ Tidak ada kata di atas level yang terdeteksi <small>(setara ${esc(lv)}: ${c.pct}%)</small>`}
const adSugHtml=c=>!c||!c.sg?'':`<div class=gsub style="margin-top:6px"><b>💡 Saran level:</b> hanya ${c.sg.pct}% kata teks ini setara ${esc(AD.lv)} (di bawah ${AD_SUG_MIN}%). ${c.sg.to?`Teks ini lebih cocok untuk <b>${esc(c.sg.to)}</b> (${c.sg.pctTo}%). Tetap di ${esc(AD.lv)} berarti penulisan ulang besar-besaran. <button class=mini data-ad=sugLv data-v="${esc(c.sg.to)}">Pakai level ${esc(c.sg.to)}</button>`:'Teks jauh di atas semua level yang tersedia; hasilnya akan berupa penulisan ulang bebas.'}</div>`;
function adHtmlCov(c,lv,ttl){const k=adNBad(AD.L,lv,adSplit(adCur()));
 return`<div class="card adcv"><b>${esc(ttl)}: ${c.dir=='naik'?'lebih mudah dari '+esc(lv)+' (kosakata ±'+esc(xcLevels(AD.L)[c.eff]||'')+')':c.pct+'% setara '+esc(lv)+' atau lebih rendah'}</b>${c.dir=='naik'?adMeter(c.bandPct,c.bandPct,'Kata setingkat '+adBandLbl(AD.L,adLvIdx(AD.L,lv))):adMeter(c.pct,c.pct,ttl)}<small class=gsub style="display:block">Per token: <b>${c.pct}%</b> · per kata unik: <b>${c.pctU}%</b> (${c.uT} kata unik)${c.nmN?' · '+c.nmN+' nama/kata ganti dikecualikan':''}</small><small class=gsub>${c.nS} kalimat · ${c.T} kata dikenali/terhitung · di atas level ${c.pUp}% · belum ada di database ${c.pUn}% (kata fungsi tidak dihitung)</small>`+
 `<div class=gsub style="margin-top:6px">Rincian: <b>${c.foN}</b> kata berbentuk lain (jamak/kala/akhiran) sudah dikenali lewat database (${c.foW} bentuk unik) · <b>${c.upN}</b> kata di atas level · <b>${c.unW}</b> kata unik belum ada di database${c.mbW?' ('+c.mbW+' di antaranya <i>mungkin</i> bentuk dari kata kamus, ditandai di bawah)':''}.</div>`+
 adGmHtml(c.gm)+adSugHtml(c)+adUpHtml(c)+`<div class=gsub style="margin-top:6px">${adSumm(c,lv,k)}. Salin prompt, kirim ke AI, lalu tempel jawabannya.</div>`+
 (c.up.length?`<small class=gsub style="display:block;margin-top:6px"><b>Di atas level:</b> ${c.up.slice(0,10).map(x=>esc(x.w)+' ('+esc(x.lv)+')').join(', ')}${c.up.length>10?' …':''}</small>`:'')+
 (c.un.some(x=>!x.maybe)?`<small class=gsub style="display:block;margin-top:4px"><b>Belum di database:</b> ${c.un.filter(x=>!x.maybe).slice(0,10).map(x=>esc(x.w)).join(', ')}${c.un.filter(x=>!x.maybe).length>10?' …':''}</small>`:'')+
 (c.un.some(x=>x.maybe)?`<div class=gsub style="margin-top:6px"><b>Mungkin bentuk dari kata kamus</b> (belum dihitung dikenal):`+c.un.filter(x=>x.maybe).slice(0,10).map(x=>`<div>${esc(x.w)} → <i>${esc(x.maybe)}</i> <button class=mini data-ad=know data-w="${esc(x.w)}">Anggap dikenal</button></div>`).join('')+`<small>«Anggap dikenal» hanya berlaku untuk perhitungan sesi ini.</small></div>`:'')+(AD.known&&AD.known.size?`<small class=gsub style="display:block;margin-top:4px">Dianggap dikenal (sesi ini): ${esc(Array.from(AD.known).slice(0,10).join(', '))} <button class=mini data-ad=knowoff>Reset</button></small>`:'')+`</div>`}
function adHtmlOut(){return`<p class=gsub>${adMulti()?'<b>Bagian '+(AD.pi+1)+' dari '+AD.parts.length+'</b>: ':''}Tempel <b>seluruh</b> jawaban AI: teks adaptasi + daftar “=== KOSAKATA BARU ===”.</p>
<label class=edl><textarea id=adOut rows=8 spellcheck=false placeholder="Judul: Adaptasi ${esc(AD.lv)} · …&#10;Paragraf 1&#10;[1.1] …&#10;=== KOSAKATA BARU ===&#10;kata | bacaan | arti | N | ${esc(AD.lv)} | contoh">${esc(AD.out)}</textarea></label>
${AD.fixP?`<div class="card adcv"><b>Mode perbaikan: ${AD.fixP.length} kalimat</b><small class=gsub style="display:block">Tempel HANYA kalimat pengganti ${AD.fixP.map(x=>'['+x+']').join(' ')} dari AI.</small><button class=mini data-ad=fixoff>Batal, tempel jawaban lengkap</button></div>`:''}<div class=edf style="padding:6px 0"><button data-ad=paste>📋 Tempel</button><button class=pri data-ad=check>Periksa hasil</button></div><div id=adRes>${adHtmlRes()}</div>`}
function adUnWarn(R){/* v8.9.1: mode naik: kata yang tak ada di database & tak dilaporkan di KOSAKATA BARU bisa saja melewati level target (AI kebablasan) */
 const decl=new Set((R.rows||[]).map(x=>xcNorm(x.w||''))),u=(R.now.un||[]).filter(x=>!x.maybe&&!decl.has(xcNorm(x.w)));if(!u.length)return'';
 return`<div class=gsub style="margin-top:6px">⚠ <b>Kata belum ada di database</b> (cek manual, mungkin melewati level ${esc(AD.lv)}): ${u.slice(0,12).map(x=>esc(x.w)).join(', ')}${u.length>12?' …':''}</div>`}
function adUpRes(R){if(!adUpMode()||!R||!R.now)return'';const L=AD.L,lvs=xcLevels(L),ti=adLvIdx(L,AD.lv),bl=adBandLbl(L,ti),a=R.up0,b=R.now,nm=e=>e>=0?'±'+esc(lvs[e]):'?';
 return`<div class=gsub style="margin-top:6px">⬆ <b>Naik level</b>: tingkat kosakata ${a?nm(a.eff):'?'} → ${nm(b.eff)} · kata setingkat ${esc(bl)}: ${a?a.bandPct+'%':'?'} → <b>${b.bandPct}%</b> <small>(info, bukan target)</small></div>`+adUnWarn(R)}
function adHtmlRes(){const R=AD.res;if(!R)return AD.fixMsg?`<div class="card empty">${esc(AD.fixMsg)}</div>`:'';if(R.err)return`<div class="card empty"><b>Gagal membaca</b>${esc(R.err)}</div>`;
 if(R.partDone)return`<div class="card adcv"><b>✓ Bagian ${R.partDone} dari ${AD.parts.length} tersimpan</b><small class=gsub style="display:block">${R.sn} kalimat · ${R.vs=='ok'?R.nv+' kosakata baru':R.vs=='none'?'blok KOSAKATA BARU tidak ditemukan':R.vs=='empty'?'blok KOSAKATA BARU kosong':'blok KOSAKATA BARU ada tetapi tidak ada baris «kata | bacaan | arti …» yang terbaca'}</small><div class=edf style="padding:6px 0"><button class=pri data-ad=nextpart>Bagian ${R.partDone+1} →</button></div></div>`;
 const fm=AD.fixMsg?`<div class="card empty">${esc(AD.fixMsg)}</div>`:'';
 const rows=R.rows,ok=rows.filter(x=>x.ck).length,nb=(R.bad||[]).filter(x=>x.up&&x.up.length).length,ng=(R.bad||[]).filter(x=>!x.lo&&!(x.up&&x.up.length)).length,nlo=(R.bad||[]).filter(x=>x.lo).length;
 return fm+`<div class="card adcv"><b>${esc(R.r.title||'(tanpa judul)')}</b><small class=gsub style="display:block">${R.sents.length} kalimat · ${(R.vs||(R.hasV?'ok':'none'))=='ok'?rows.length+' kosakata baru terbaca':R.vs=='empty'?'<b>blok KOSAKATA BARU kosong</b>':R.vs=='bad'?'<b>blok KOSAKATA BARU tidak terbaca (tak ada baris «kata | bacaan | arti …»)</b>':'<b>blok KOSAKATA BARU tidak ditemukan</b>'}</small>
${adUpMode()?adMeter(R.now.bandPct,R.now.bandPct,'Kata setingkat '+adBandLbl(AD.L,adLvIdx(AD.L,AD.lv))):adMeter(R.now.pct,R.est.pct2,'Setara '+AD.lv)}<div class=gsub style="margin-top:4px">${adUpMode()?'Kata setingkat <b>'+esc(adBandLbl(AD.L,adLvIdx(AD.L,AD.lv)))+'</b>: <b>'+R.now.bandPct+'%</b> <small>(info; setara '+esc(AD.lv)+' '+R.now.pct+'% → '+R.est.pct2+'% bila kosakata baru ditambahkan, perkiraan)</small>':'Setara '+esc(AD.lv)+': <b>'+R.now.pct+'%</b> sekarang → <b>'+R.est.pct2+'%</b> bila kosakata baru ditambahkan (perkiraan).'} ${R.cek!=null?' <small>'+adCalibTxt(adCalib(R.cek,R.est.pct2),R.cek,R.est.pct2)+' (info saja)</small>':''}</div>
<div style="margin-top:6px">${R.now.upN?`Di atas level: <b>${R.now.upN}</b> kata · <b>${nb}</b> kalimat masih berisi kata di atas level`:'✓ Tidak ada kata di atas level yang terdeteksi'}${ng?` · <b>${ng}</b> kalimat berpola tata bahasa di atas level (perkiraan)`:''}${nlo?` · <b>${nlo}</b> kalimat masih terlalu mudah (belum setingkat ${esc(AD.lv)})`:''}</div>${adUpRes(R)}${adHist()}${adGmHtml(R.gm)}</div>`+adPreviewHtml(R)+adBadHtml(R)+
 (rows.length?`<div class=gsub style="margin:8px 0"><b>${rows.length}</b> kata · terpilih <b>${ok}</b> · ${rows.filter(x=>x.dup).length} sudah ada · ${rows.filter(x=>x.mb&&!x.dup&&!x.bad).length} mungkin sudah ada · ${rows.filter(x=>!x.v&&!x.dup&&!x.bad).length} perlu level · ${rows.filter(x=>(x.wn||[]).length).length} dengan peringatan</div>`+(rows.some(x=>!x.v&&x.sug&&!x.dup&&!x.bad)?`<div class=edf style="padding:0 0 6px"><button class=mini data-ad=sugall>Terapkan usul level (${rows.filter(x=>!x.v&&x.sug&&!x.dup&&!x.bad).length})</button></div>`:'')+
  rows.map((x,i)=>`<div class=xcr><label><input type=checkbox data-ad=ck data-i=${i}${x.ck?' checked':''}${x.dup||x.bad?' disabled':''}> <b>${esc(x.w||'?')}</b>${x.r?' <small>'+esc(x.r)+'</small>':''} — ${esc(x.n||'?')}${x.sep?' <small class=lbl>'+(x.L=='en'?'phrasal':'verba terpisah')+'</small>':''}${x.wf?' <small class=lbl>dari «'+esc(x.wf)+'»</small>':''}</label>`+
   (x.dup?`<small class=lbl>sudah ada (${esc(x.dup)})</small>`:x.bad?'<small class=lbl>data kurang</small>':(x.mb?`<small class=lbl>mungkin sudah ada: bentuk dari «${esc(x.mb)}»</small>`:'')+`<select data-ad=lvr data-i=${i} aria-label="Level">${xcOpts([['',x.sug?'— level? usul: '+x.sug+' —':'— level? —']].concat(xcLevels(x.L).map(t=>[t,t])),x.v)}</select>`+(x.sug&&!x.v?`<small class=gsub style="display:block">usul level ${esc(x.sug)} (${esc(x.sugWhy)})</small>`:'')+((x.wn||[]).length?`<small class=gsub style="display:block">⚠ ${x.wn.map(esc).join(' · ')}</small>`:''))+`</div>`).join(''):'')+
 `<label class=edl style="flex-direction:row;gap:8px;align-items:center;margin-top:8px"><input type=checkbox id=adLn${AD.learn?' checked':''}> Kartu baru langsung masuk antrean belajar</label>
<div class=edf style="padding:8px 0"><button class=pri data-ad=save>✓ Cukup — simpan teks${ok?' + '+ok+' kartu':''}</button><button data-ad=more>${adUpMode()?'↻ Naikkan lagi':'↻ Sederhanakan lagi'}</button>${AD.undo?'<button data-ad=undo>↩ Kembalikan perbaikan terakhir</button>':''}</div>`}
/* ---------- v8.8.6 Tahap E: pratinjau sebelum→sesudah + Kembalikan ---------- */
function adPairs(a,b){const n=Math.max(a.length,b.length),o=[];for(let i=0;i<n;i++)o.push({a:a[i]||'',b:b[i]||'',same:!!a[i]&&a[i]==b[i]});return o}
const adCut=(t,n)=>t.length>n?t.slice(0,n)+'…':t;
/* v8.11.0: pola tata bahasa di atas level, sebelum → sesudah adaptasi */
function adGDelta(L,before,after,ti){try{const b=adGram(L,before,ti),a=adGram(L,after,ti);if(!b.length&&!a.length)return'';const an=new Set(a.map(x=>x.name)),gone=b.filter(x=>!an.has(x.name));
 return' · pola tata bahasa di atas level '+b.length+' → '+a.length+(gone.length?' (hilang: '+esc(gone.slice(0,3).map(x=>String(x.name).replace(/\s*\(.*$/,'')).join(', '))+')':'')}catch(e){return''}}
function adPreviewHtml(R){if(!R||R.err||!AD.orig||!AD.orig.trim())return'';const L=AD.L,ti=adLvIdx(L,AD.lv),a=adSplit(AD.orig);if(!a.length)return'';
 let A=null;try{A=adCover(L,a,ti)}catch(e){}if(!A)return'';const pr=adPairs(a,R.sents),ch=pr.filter(x=>!x.same).length;
 return`<details class="card adcv"><summary><span><b>Pratinjau sebelum → sesudah</b> · ${a.length} → ${R.sents.length} kalimat · ${ch} berubah · kata di atas level ${A.upN} → ${R.now.upN}${adGDelta(L,a,R.sents,ti)}</span></summary>`+
  (a.length!=R.sents.length?'<small class=gsub style="display:block">Jumlah kalimat berbeda; pasangan di bawah hanya berdasarkan urutan (perkiraan).</small>':'')+
  pr.slice(0,6).map((x,i)=>`<div class=gsub style="margin-top:6px"><b>${i+1}.</b> ${x.same?'<i>tidak berubah:</i> '+esc(adCut(x.a,120)):'<s>'+esc(adCut(x.a,120))+'</s><br>→ '+esc(adCut(x.b,120))}</div>`).join('')+(pr.length>6?`<small class=gsub style="display:block;margin-top:4px">… +${pr.length-6} pasangan lagi</small>`:'')+`</details>`}
/* Kembalikan perbaikan 🛠 terakhir (snapshot kalimat sebelum diganti) */
function adUndo(){const R=AD.res,u=AD.undo;if(!R||R.err||!u)return;R.r.ps=u.ps;AD.hist.length=Math.min(AD.hist.length,u.h);
 AD.res=adBuild(R.r,R.rows,{cek:u.cek,hasV:R.hasV,vs:u.vs});AD.undo=null;AD.fixP=null;AD.out=AD.out||'';AD.fixMsg='↩ Perbaikan terakhir dikembalikan.';adRender()}
/* Kembali ke hasil putaran sebelumnya (jawaban AI putaran itu dibaca ulang) */
function adBack(){const q=AD.prev;if(!q||q.multi)return;AD.src=q.src;AD.acc=q.acc;AD.round=q.round;AD.out=q.out;adSetParts();AD.hist=AD.hist.filter(h=>h.r<=q.round);AD.cov=null;AD.res=null;AD.fixP=null;AD.fixMsg='';AD.undo=null;AD.prev=null;AD.step='out';adRender();adCheck()}
/* Cukup: kartu dulu (supaya garis bawah teks langsung mengenalinya), lalu teks ke Pustaka → Teks */
function adSave(){const R=AD.res;if(!R||R.err||R.partDone)return;adKeep();let n=0;
 R.rows.forEach(x=>{if(x.ck&&x.v&&!x.dup){const c=xcCommit({L:x.L,w:x.w,r:x.r,n:x.n,p:x.p,e:x.e,v:x.v},AD.learn);if(c.ok)n++}});
 const r=R.r;if(!r.title)r.title='Adaptasi '+AD.lv;
 try{libSaveR(r,'r',false,true)}catch(e){toast('Gagal menyimpan teks: '+(e&&e.message||e));return}
 AD.res=null;AD.acc=[];AD.out='';AD.round=1;AD.src='';AD.cov=null;AD.upm=false;AD.step='in';AD.hist=[];AD.fixP=null;AD.fixMsg='';AD.known=new Set();AD.parts=[];AD.pi=0;AD.done=[];AD.orig='';AD.undo=null;AD.prev=null;try{if(S.adDraft){delete S.adDraft;save()}}catch(e){}adClose();
 try{if(typeof render=='function')render()}catch(e){}
 toast('✓ Teks disimpan di Pustaka'+(n?' + '+n+' kartu baru':''))}
/* Sederhanakan lagi: hasil jadi teks sumber putaran berikut, level tetap */
function adMore(){const R=AD.res;if(!R||R.err||R.partDone)return;adKeep();
 AD.prev=adMulti()?null:{src:AD.src,out:AD.out,round:AD.round,acc:AD.acc};AD.undo=null;
 AD.acc=R.rows;const ps=(R.r.ps||[]).map(q=>(q.f||[]).filter(Boolean).join('\n')).filter(Boolean);AD.src=ps.join('\n\n');adSetParts();
 AD.round++;AD.res=null;AD.out='';AD.fixP=null;AD.fixMsg='';AD.step='in';adRun();adRender();toast('Putaran '+AD.round+' · level '+AD.lv+' tetap — salin prompt berikutnya')}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ad]');if(!b)return;const a=b.dataset.ad;
 if(a=='open'){adOpen({});return}
 if(a=='close'){adKeep();adClose();return}
 if(a=='step'){adKeep();AD.step=b.dataset.v;adRender();return}
 if(a=='scan'){adKeep();if(!AD.src.trim()){toast('Tempel teks sumber dulu');return}adRun();adRender();return}
 if(a=='copy'){adKeep();if(AD.src.trim())adRun();else AD.cov=null;if(!AD.src.trim()&&!AD.tp.trim()){toast('Isi teks sumber atau topik dulu');return}
  const t=adPrompt();adRender();
  try{navigator.clipboard.writeText(t).then(()=>toast('Prompt disalin ✓ — kirim ke ChatGPT / Claude / Gemini, lalu tempel jawabannya di langkah 2')).catch(()=>toast('Izin clipboard ditolak'))}catch(x){toast('Salin manual tidak didukung')}return}
 if(a=='paste'){try{navigator.clipboard.readText().then(t=>{const x=adEl('adOut');if(x)x.value=t}).catch(()=>toast('Izin clipboard ditolak'))}catch(x){toast('Tempel manual')}return}
 if(a=='check'){adKeep();adCheck();return}
 if(a=='save'){adSave();return}
 if(a=='more'){adMore();return}
 if(a=='fix'){adKeep();const t=adFixPrompt();if(!t){toast('Tidak ada kalimat bermasalah');return}AD.fixP=AD.res.bad.slice(0,15).map(x=>x.lab);AD.out='';AD.fixMsg='';adRender();
  try{navigator.clipboard.writeText(t).then(()=>toast('Prompt perbaikan disalin ✓ — tempel hanya kalimat pengganti')).catch(()=>toast('Izin clipboard ditolak'))}catch(x){toast('Salin manual tidak didukung')}return}
 if(a=='part'){adKeep();AD.pi=Math.max(0,Math.min(AD.parts.length-1,AD.pi+(+b.dataset.v)));AD.cov=null;adRun();adRender();adDraftSave();return}
 if(a=='nextpart'){AD.pi=Math.min(AD.parts.length-1,AD.pi+1);AD.out='';AD.res=null;AD.step='in';AD.cov=null;adRun();adRender();adDraftSave();return}
 if(a=='sugall'){const R=AD.res;if(!R||R.err)return;R.rows.forEach(x=>{if(!x.v&&x.sug&&!x.dup&&!x.bad){x.v=x.sug;x.ck=!x.mb&&!x.over}});adRefreshRes();return}
 if(a=='sugLv'){adKeep();AD.lv=b.dataset.v;AD.cov=null;adRun();adRender();return}
 if(a=='undo'){adUndo();return}
 if(a=='back'){adBack();return}
 if(a=='know'){adKeep();AD.known.add(xcNorm(b.dataset.w||''));adRun();adRender();return}
 if(a=='knowoff'){adKeep();AD.known=new Set();adRun();adRender();return}
 if(a=='fixoff'){AD.fixP=null;AD.fixMsg='';adRender();return}});
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-ad]');if(!b)return;const a=b.dataset.ad,i=+b.dataset.i;
 if(a=='chgL'){adKeep();AD.known=new Set();AD.L=b.value;AD.lv='';AD.cov=null;AD.res=null;AD.acc=[];const lv=xcLevels(AD.L);AD.lv=lv[Math.min(2,lv.length-1)]||'';adRun();adRender();return}
 if(a=='nv'){AD.nv=+b.value;adDraftSave();return}
 if(a=='reg'){AD.reg=b.value;adDraftSave();return}
 if(a=='gen'){AD.gen=b.value;adDraftSave();return}
 if(a=='cp'){AD.cp=b.checked?1:0;adDraftSave();return}
 if(a=='splt'){adKeep();AD.pi=0;AD.done=[];AD.cov=null;adRender();return}
 if(a=='chgLv'){adKeep();AD.lv=b.value;AD.cov=null;adRun();adRender();return}
 if(a=='ck'){const x=AD.res&&AD.res.rows[i];if(x){x.ck=b.checked;adRefreshRes()}return}
 if(a=='lvr'){const x=AD.res&&AD.res.rows[i];if(x){x.v=b.value;x.ck=!!(b.value&&!x.dup&&!x.bad&&!x.mb&&!x.over);adRefreshRes()}}});
/* ubah pilihan kartu -> hitung ulang perkiraan % tanpa mengosongkan kotak tempel */
function adRefreshRes(){const R=AD.res;if(!R||R.err)return;adKeep();
 const ext=new Map();R.rows.forEach(x=>{if(x.ck&&x.v&&!x.dup&&!x.bad)ext.set(xcNorm(x.w),adLvIdx(AD.L,x.v))});
 R.est=adCover(AD.L,R.sents,adLvIdx(AD.L,AD.lv),ext);const e=adEl('adRes');if(e)e.innerHTML=adHtmlRes()}

/* draf: simpan otomatis 0,8 dtk setelah mengetik, supaya tidak hilang saat layar tertutup */
document.addEventListener('input',e=>{const t=e.target;if(!t||(t.id!='adSrc'&&t.id!='adOut'&&t.id!='adTp'))return;clearTimeout(AD._t);AD._t=setTimeout(()=>{try{adKeep()}catch(x){}},800)});
