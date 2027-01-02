/* ===== Vortaro 7: Pustaka teks pribadi, pencocok kosakata (bentuk kata berubah), pemutar listening, kartu bandel =====
   Dimuat sebelum app.js; hanya memakai data/fungsi app.js saat dipanggil. */

/* ---------------------------------------------------------------------------------------------
   1. PARSER: teks tempelan dari AI -> paragraf -> kalimat (+ romanisasi + terjemahan)
   --------------------------------------------------------------------------------------------- */
/* bahasa yang bentuk katanya dibuat bentuk.js */
const BTL=['ko','ru','tr','tl','pt','ar'];
/* penyamaan ejaan: harakat Arab, tekanan Rusia, ı/İ Turki */
function btNorm(s,L){s=String(s).normalize('NFC');
 if(L=='tr')s=s.replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/[âîû]/g,c=>({'â':'a','î':'i','û':'u'}[c]));
 else if(L=='ar')s=s.replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي');
 else if(L=='ru')s=s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').normalize('NFC').replace(/ё/g,'е');
 else s=s.toLowerCase();return s}
const btW=(s,L)=>btNorm(s,L).match(/\p{L}+/gu)||[];
const LIBL=['zh','ja','de','nl','en','eo','fr','es','ko','ru','tr','tl','pt','ar'];
const libNm=l=>(typeof LN!='undefined'&&LN[l])||({zh:'Mandarin',ja:'Jepang',de:'Jerman',nl:'Belanda',en:'Inggris',eo:'Esperanto'}[l])||l;
const libId=()=>'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const LIBHN={JEPANG:'ja',MANDARIN:'zh',JERMAN:'de',BELANDA:'nl',INGGRIS:'en',ENGLISH:'en',ESPERANTO:'eo',PRANCIS:'fr',SPANYOL:'es',KOREA:'ko',RUSIA:'ru',TURKI:'tr',TAGALOG:'tl',FILIPINO:'tl',PORTUGIS:'pt',ARAB:'ar'};
const LIBSW={
 id:'yang dan di untuk dengan ini itu saya tidak adalah ke dari pada akan juga dalam sudah bisa kami kita mereka dia aku kamu ada atau karena seperti oleh sebuah lebih sangat sedang mau harus hari'.split(' '),
 de:'der die das und ist nicht ich du er sie es wir ihr ein eine einen mit auf für von zu den dem im auch sich aber wie wenn bin sind war hat haben wird'.split(' '),
 nl:'de het een en is niet ik jij je hij zij ze wij we jullie van op voor met dat die dit zijn was heeft hebben wordt ook maar als naar bij'.split(' '),
  en:'the and are were of to that it you he she we they have has had will not for with this but be as at by on from or an his her their its our your my there which would could should been being does did than then them these those what when who'.split(' '),
 eo:'la kaj estas mi vi li ŝi ni ili ne en al por kun sur ĉi tio kio ke sed aŭ mia via lia ŝia'.split(' '),
 fr:'le la les un une des est je tu il elle nous vous ils et ne pas que qui dans pour avec sur au aux ce cette mon ma très suis sont'.split(' '),
 es:'el la los las un una es yo tú él ella nosotros ustedes y no que por para con pero mi su muy estoy está son hay del al'.split(' '),
 tr:'bir ve bu çok için ne da de mi mı ben sen biz siz var yok değil ile ama daha gibi her şu evet hayır'.split(' '),
 tl:'ang ng sa mga ay si ako ka siya kami tayo sila na at hindi ito po opo ko mo niya may mayroon gusto kay ni'.split(' '),
 pt:'o os um uma e é não eu você ele ela nós de do da dos das em no na para com que muito meu minha está são tem mas por mais'.split(' ')};
const LIBSWS={};for(const l in LIBSW)LIBSWS[l]=new Set(LIBSW[l]);
function libScore(text){const t=String(text).toLowerCase().match(/[\p{L}]+/gu)||[],o={};for(const l in LIBSWS)o[l]=t.reduce((a,w)=>a+(LIBSWS[l].has(w)?1:0),0);
 if(/[ĉĝĥĵŝŭ]/i.test(text))o.eo+=4;if(/[äöüß]/i.test(text))o.de+=2;if(/\b(ij|ui)\b|[a-z]ij/i.test(text))o.nl+=1;if(/[çœ]|[àèùâêîôû]/i.test(text))o.fr+=2;if(/[ñ¿¡]/i.test(text))o.es+=3;if(/[ğşı]|İ/.test(text))o.tr+=4;if(/[ãõ]/i.test(text))o.pt+=4;return o}
const libCJK=s=>/[぀-ヿ㐀-鿿]/.test(s);
function libDetectL(t){const kana=(t.match(/[぀-ヿ]/g)||[]).length,han=(t.match(/[㐀-鿿]/g)||[]).length;
 if(kana>=2||(kana>0&&han&&kana/han>.03))return'ja';if(han>=2)return'zh';
 if((t.match(/[가-힣]/g)||[]).length>=2)return'ko';if((t.match(/[а-яё]/gi)||[]).length>=2)return'ru';if((t.match(/[\u0621-\u064a]/g)||[]).length>=2)return'ar';
 const s=libScore(t);let b='',bv=1;for(const l of['de','nl','en','eo','fr','es','tr','tl','pt'])if(s[l]>bv){b=l;bv=s[l]}return b}
function libClean(s){return String(s||'').replace(/\r\n?/g,'\n').replace(/^[ \t]*```[^\n`]*$/gm,'').replace(/\\[ \t]*$/gm,'').replace(/\\([!-\/:-@\[-`{-~’‘“”])/g,'$1').replace(/<\/?(?:underline|u|b|i|em|strong|mark|span|ins|del|br)\b[^>]*>/gi,'').replace(/[\u00a0\u200b\u2028\u2029]/g,' ')
 .replace(/(\*\*|__|`)/g,'').replace(/(^|[\s(「『“"])[*_]([^*_\n]+?)[*_](?=[\s.,!?;:)」』”"。、！？]|$)/g,'$1$2')
 .split('\n').map(l=>l.replace(/^(\s*(?:[-•]\s+)?)(\d{1,2})[.)]\s+(?=(?:V|K|G\d*)\s*[:：=])/i,'$1[$2] ').replace(/^\s*(?:#{1,6}\s+|>\s+|[-•]\s+|\d{1,2}[.)]\s+)/,'').replace(/[ \t]+$/,'')).join('\n')}
const LIBAB=/(?:\bz\.\s?B|\bd\.\s?h|\bu\.\s?a|\bo\.\s?a|\bbzw|\busw|\bca|\bDr|\bHr|\bFr|\bNr|\bSt|\bvgl|\bbijv|\benz|\bmevr|\bdhr|\bmr|\bmrs|\bms|\bprof|\bjr|\bsr|\binc|\bltd|\be\.\s?g|\bi\.\s?e|\bvs)\.$/i;
function libSplit(t,L){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return[];
 const m=t.match(/[^.!?…。！？؟]+(?:[.!?…。！？؟]+["”’»)」』）]*|$)\s*/g)||[t],out=[],cj=L=='ja'||L=='zh';
 for(const p0 of m){const p=p0.trim();if(!p)continue;const last=out[out.length-1];
  if(last&&!cj&&(LIBAB.test(last)||(/\d\.$/.test(last)&&/^\d/.test(p))))out[out.length-1]=last+' '+p;else out.push(p)}
 return out}
const libParas=b=>String(b||'').split(/\n\s*\n/).map(x=>x.split('\n').map(y=>y.trim()).filter(Boolean).join(' ')).filter(Boolean);
function libMkPara(f,i,r,L){const fa=libSplit(f,L),ia=i?libSplit(i,'id'):[],ra=r?libSplit(r,'rom'):[];
 const okI=!ia.length||ia.length==fa.length,okR=!ra.length||ra.length==fa.length;
 if(okI&&okR)return{f:fa,i:ia,r:ra.length?ra:null,a:1};
 return{f:fa,i:i?[i.replace(/\s+/g,' ').trim()]:[],r:r?[r.replace(/\s+/g,' ').trim()]:null,a:0}}
/* hasil: {L,title,ps:[{f:[],i:[],r:[]|null,a}],note,fmt} atau {err} */
/* format terkelompok per paragraf: n baris teks, n baris romanisasi, n baris terjemahan (penanda seperti 第一段 / Paragraf 1 opsional) */
function libGrouped(lines,L){const mark=l=>/^(?:第[一二三四五六七八九十百\d]+[段章节部分]|paragra[fp]h?\s*\d+|段落?\s*\d+|[①-⑩])\s*[:：.]?$/i.test(l);
 let ln=lines.map(x=>String(x).trim()).filter(Boolean),title='',i=0;const mi=ln.findIndex(mark);if(mi>0){title=ln[0];ln=ln.slice(mi)}const ls=ln.filter(x=>!mark(x)),ps=[];
 while(i<ls.length){let n=0;while(i+n<ls.length&&libCJK(ls[i+n]))n++;
  if(!n){if(!ps.length&&!title){title=ls[i];i++;continue}return null}
  let m=0;while(i+n+m<ls.length&&!libCJK(ls[i+n+m]))m++;
  if(!ps.length&&n==1&&m<2&&i+n+m<ls.length){title=title||ls[i];i+=n+m;continue}
  if(m!=2*n){/* jumlah baris tak seimbang: pisahkan romanisasi | terjemahan dengan menebak titik belahnya */
   if(m<2)return null;const nl=ls.slice(i+n,i+n+m),isId=x=>{const q=libScore(x);return q.id>=2||(q.id>=1&&!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(x)&&/[a-z]{4,}/.test(x)&&/\b(?:yang|dan|di|ke|dengan|itu|ini|adalah|saya|kami|dia|tidak)\b/i.test(x))};
   let bj=-1,bc=1e9;for(let j=1;j<m;j++){let c=0;for(let k=0;k<m;k++){const id=isId(nl[k]);if(k<j&&id)c++;if(k>=j&&!id)c++}if(c<bc){bc=c;bj=j}}
   if(bj<0||bc>Math.ceil(m*.25))return null;
   ps.push(libMkPara(ls.slice(i,i+n).join(' '),nl.slice(bj).join(' '),nl.slice(0,bj).join(' '),L));i+=n+m;continue}
  ps.push({f:ls.slice(i,i+n),r:ls.slice(i+n,i+2*n),i:ls.slice(i+2*n,i+3*n),a:1});i+=3*n}
 return ps.length?{ps,title}:null}
/* ---------------------------------------------------------------------------------------------
   v7.2 — PENANDA ID [paragraf.kalimat]
   Supaya romanisasi / terjemahan TIDAK PERNAH bergeser dari kalimatnya, prompt Kelas AI meminta tiap kalimat
   diberi nomor [1.1] [1.2] [2.1] … di SEMUA blok (teks, romaji/pinyin, terjemahan). Parser mencocokkan lewat
   nomor itu, bukan lewat urutan atau tanda baca. Kalimat yang hilang di satu blok hanya kehilangan bagiannya
   sendiri; kalimat lain tetap selaras. Tanpa nomor, parser memakai pencocokan baris / paragraf seperti sebelumnya.
   --------------------------------------------------------------------------------------------- */
const LIBID=/^\s*[\[【〔［]\s*(\d{1,3})\s*[.\-:·．]\s*(\d{1,3})\s*[\]】〕］]\s*[:：.)\-–—]?\s*/;
const LIBHD=/^\s*(?:={2,}\s*)?(?:DAFTAR\s+)?(?:KARTU\s+)?(TEKS|TEXT|ROMAJI|ROMANISASI|ROMANIZATION|PINYIN|TERJEMAHAN|TRANSLATION|ARTI|PEMBENTUK|JUDUL|TITLE)\b([^=\n]{0,45}?)\s*(?:={2,})?\s*:?\s*$/i;
const LIBHK={TEKS:'f',TEXT:'f',ROMAJI:'r',ROMANISASI:'r',ROMANIZATION:'r',PINYIN:'r',TERJEMAHAN:'i',TRANSLATION:'i',ARTI:'i',PEMBENTUK:'n',JUDUL:'t',TITLE:'t'};
const LIBHW={JEPANG:'ja',JAPANESE:'ja',MANDARIN:'zh',CHINESE:'zh',JERMAN:'de',GERMAN:'de',BELANDA:'nl',DUTCH:'nl',INGGRIS:'en',ENGLISH:'en',ESPERANTO:'eo'};
function libHead(l){if(l.length>70)return null;const m=l.match(LIBHD);if(!m)return null;
 const strong=/={2,}/.test(l)||/:\s*$/.test(l)||(l===l.toUpperCase()&&/[A-Z]/.test(l))||/^\s*(?:DAFTAR\s+)?(?:KARTU\s+)?(?:TEKS|TEXT|ROMAJI|ROMANISASI|PINYIN|TERJEMAHAN|TRANSLATION|ARTI|JUDUL|TITLE|PEMBENTUK)(?:\s+(?:BAHASA|YANG|DIPAKAI|DIGUNAKAN|JEPANG|MANDARIN|JERMAN|BELANDA|ESPERANTO|INDONESIA|ASING|JAPANESE|CHINESE|GERMAN|DUTCH))*\s*$/i.test(l);if(!strong)return null;
 const k=LIBHK[m[1].toUpperCase()];const w=(m[2]||'').trim().toUpperCase().split(/\s+/).map(x=>LIBHW[x]).find(Boolean)||'';
 /* “TEKS INDONESIA” / “TERJEMAHAN” bukan blok teks asing */
 if(k=='f'&&/\bINDONESIA\b/i.test(m[2]||''))return{k:'i',w:''};
 return{k,w}}
const libTone=x=>/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńňḿ]/i.test(x);
const libIsIndo=x=>{const q=libScore(x);return!libTone(x)&&(q.id>=2||(q.id>=1&&/\b(?:yang|dan|di|ke|dengan|itu|ini|adalah|saya|kami|dia|tidak|aku|kamu|sedang|sudah)\b/i.test(x)))};
const libLabel=x=>{const m=String(x).match(/^\s*(romaji|rōmaji|romanisasi|pinyin|arti|terjemahan|indonesia|bahasa indonesia)\s*[:：]\s*/i);if(!m)return{t:x,k:''};
 const w=m[1].toLowerCase();return{t:x.slice(m[0].length),k:/^(?:romaji|rōmaji|romanisasi|pinyin)$/.test(w)?'r':'i'}};
const libSp=x=>String(x||'').replace(/\s+/g,' ').trim();
/* baris -> entri bernomor; baris tanpa nomor yang mengikuti baris bernomor dianggap lanjutan kalimat itu */
function libIdEntries(lines){const ents=[];let last=null,has=false;
 for(const raw of lines){const ln=raw.trim();if(!ln){last=null;continue}const m=ln.match(LIBID);
  if(m){has=true;last={p:+m[1],s:+m[2],t:ln.slice(m[0].length).trim()};ents.push(last)}
  else if(last&&has)last.t=libSp(last.t+' '+ln);else ents.push({p:0,s:0,t:ln,x:1})}
 return{has:has&&ents.some(e=>!e.x),ents:ents.filter(e=>!e.x||!has)}}
/* paragraf (dipisah baris kosong) -> daftar baris */
const libParaLines=lines=>{const out=[];let cur=[];for(const raw of lines){const l=raw.trim();if(!l){if(cur.length)out.push(cur);cur=[]}else cur.push(l)}if(cur.length)out.push(cur);return out};
const libEndsS=x=>/[.!?…。！？؟]["”’»)」』）]*$/.test(x);
function libTitleOf(s){s=libSp(s).replace(/^(?:judul|title)\s*[:：]\s*/i,'');const q=s.split(/\s+[|｜]\s+|\s+\/\/\s+/);return q[0].replace(/\s*\([^)]*\)\s*$/,'').trim().slice(0,120)}
/* a) format blok: === TEKS … === / === ROMAJI|PINYIN === / === TERJEMAHAN INDONESIA === (+ PEMBENTUK, JUDUL) */
function libParseBlocks(t,L,wn){const lines=t.split('\n'),B=[];let cur={k:'pre',l:[]};B.push(cur);
 for(const ln of lines){const h=libHead(ln);if(h){cur={k:h.k,w:h.w,l:[]};B.push(cur);if(h.w&&!L)L=h.w}else cur.l.push(ln)}
 const get=k=>B.find(b=>b.k==k),F=get('f'),R=get('r'),I=get('i'),Nn=B.filter(b=>b.k=='n').map(b=>b.l.join('\n').trim()).filter(Boolean).join('\n'),Tt=get('t');
 if(!F||!F.l.join('').trim())return{err:'Blok “=== TEKS … ===” tidak ditemukan atau kosong.'};
 if(!L)L=libDetectL(F.l.join('\n'));
 let title='';if(Tt&&Tt.l.join('').trim())title=libTitleOf(Tt.l.find(x=>x.trim())||'');
 if(!title){const pm=B[0].l.map(x=>x.trim()).find(x=>/^(?:judul|title)\s*[:：]/i.test(x));if(pm)title=libTitleOf(pm)}
 const rom=L=='ja'||L=='zh',warn=[],ps=[];
 const fe=libIdEntries(F.l),re=R?libIdEntries(R.l):null,ie=I?libIdEntries(I.l):null;let fmt='aud';
 if(fe.has){
  /* pencocokan lewat nomor */
  const key=e=>e.p+'.'+e.s,rm=new Map(),im=new Map();
  if(re)re.ents.forEach(e=>{if(!rm.has(key(e)))rm.set(key(e),e.t)});if(ie)ie.ents.forEach(e=>{if(!im.has(key(e)))im.set(key(e),e.t)});
  const groups=new Map();fe.ents.forEach(e=>{if(!groups.has(e.p))groups.set(e.p,[]);groups.get(e.p).push(e)});
  let missR=0,missI=0,tot=0;
  const posR=re&&!re.has?re.ents.map(e=>e.t):null,posI=ie&&!ie.has?ie.ents.map(e=>e.t):null;let gi=0;
  for(const [pn,es] of groups){const p={f:[],i:[],r:rom&&(R||posR)?[]:null,a:1,ks:[]};
   es.forEach(e=>{tot++;p.ks.push(key(e));p.f.push(e.t);
    if(p.r){let v=re&&re.has?rm.get(key(e)):posR&&posR.length==fe.ents.length?posR[gi]:'';if(!v)missR++;p.r.push(v||'')}
    let w=ie&&ie.has?im.get(key(e)):posI&&posI.length==fe.ents.length?posI[gi]:'';if(!w&&I)missI++;p.i.push(w||'');gi++});
   if(!p.i.some(Boolean))p.i=[];if(p.r&&!p.r.some(Boolean))p.r=null;ps.push(p)}
  if(R&&!(re.has||(posR&&posR.length==fe.ents.length)))warn.push('Romanisasi tidak bernomor dan jumlah barisnya ('+(posR?posR.length:0)+') ≠ jumlah kalimat ('+fe.ents.length+'): romanisasi dilewati.');
  if(I&&!(ie.has||(posI&&posI.length==fe.ents.length)))warn.push('Terjemahan tidak bernomor dan jumlah barisnya ≠ jumlah kalimat: terjemahan dilewati.');
  if(missR&&rom&&R)warn.push(missR+' dari '+tot+' kalimat tidak punya baris romanisasi bernomor sama (dikosongkan, tidak digeser).');
  if(missI&&I)warn.push(missI+' dari '+tot+' kalimat tidak punya terjemahan bernomor sama.');
  const extraR=re&&re.has?[...rm.keys()].filter(k=>!fe.ents.some(e=>key(e)==k)).length:0;if(extraR)warn.push(extraR+' nomor romanisasi tidak ada di teks asing (diabaikan).');
  fmt='aud'
 }else{
  /* tanpa nomor: baris-ke-baris bila selaras, selain itu pecah per tanda baca (cara lama) */
  const fp=libParaLines(F.l),rp=R?libParaLines(R.l):null,ip=I?libParaLines(I.l):null;
  const lineMode=fp.some(b=>b.length>1)&&fp.every(b=>b.length>=1)&&fp.flat().filter(libEndsS).length>=fp.flat().length*.9&&
   [rp,ip].every(q=>!q||(q.length==fp.length&&q.every((b,k)=>b.length==fp[k].length)));
  fp.forEach((b,k)=>{if(lineMode){const p={f:b,i:ip?ip[k]:[],r:rom&&rp?rp[k]:null,a:1};if(!p.i||!p.i.length)p.i=[];ps.push(p)}
   else ps.push(libMkPara(b.join(' '),ip&&ip[k]?ip[k].join(' '):'',rp&&rp[k]?rp[k].join(' '):'',L))});
  if(R&&rom&&!lineMode&&ps.some(p=>p.a===0))warn.push('Jumlah kalimat romanisasi tidak sama dengan teks asing di sebagian paragraf, jadi romanisasi ditampilkan per paragraf. Pakai nomor [1.1] agar selaras per kalimat.');
  fmt='aud'}
 return{L,title,ps:ps.filter(p=>p.f.length),note:Nn.slice(0,800),fmt,warn}}
/* isi satu kelompok kalimat: baris 1 = kalimat asing (+ lanjutan), baris berikut = romanisasi dan/atau arti */
function libGrpFRI(g,rom){let f=[g.f],x=g.x.slice(),i0=0;
 if(rom)while(i0<x.length&&libCJK(x[i0])){f.push(x[i0]);i0++}
 x=x.slice(i0).map(libLabel);let r='',tr='';
 if(rom){
  if(x.length>=2){let a=x[0],b=x.slice(1);
   if(!a.k&&!b[0].k&&libIsIndo(a.t)&&!libIsIndo(b[0].t)){r=b[0].t;tr=libSp(a.t)}
   else if(a.k=='i'||(b[0].k=='r')){r=(b.find(q=>q.k=='r')||{}).t||'';tr=libSp(x.filter(q=>q.k!='r').map(q=>q.t).join(' '))}
   else{r=a.t;tr=libSp(b.map(q=>q.t).join(' '))}}
  else if(x.length==1){const q=x[0];if(q.k=='r'||(!q.k&&!libIsIndo(q.t)))r=q.t;else tr=q.t}}
 else tr=libSp(x.map(q=>q.t).join(' '));
 return{f:libSp(f.join(rom?'':' ')),r:libSp(r),i:libSp(tr)}}
/* b) format kelompok berpenanda (Reading): [1.1] kalimat asing / romanisasi / terjemahan, satu kelompok per kalimat */
function libParseStack(t,L){const lines=t.split('\n').map(x=>x.trim()),mark=l=>/^(?:paragra[fp]h?\s*\d+|第[一二三四五六七八九十百\d]+[段章节部分]|段落?\s*\d+|[①-⑩])\s*[:：.]?$/i.test(l);
 let title='',G=[],cur=null;
 for(const ln of lines){if(!ln)continue;const m=ln.match(LIBID);
  if(m){cur={p:+m[1],s:+m[2],f:ln.slice(m[0].length).trim(),x:[]};G.push(cur);continue}
  if(mark(ln)){cur=null;continue}
  if(!G.length){if(/^(?:judul|title)\s*[:：]/i.test(ln))title=libTitleOf(ln);else if(!title&&ln.length<=90&&!libEndsS(ln))title=libTitleOf(ln);continue}
  if(cur)cur.x.push(ln)}
 if(G.length<1)return null;
 if(!L)L=libDetectL(G.map(g=>g.f).join('\n'));const rom=L=='ja'||L=='zh',warn=[],groups=new Map();let missR=0,missI=0;
 for(const g of G){const e=libGrpFRI(g,rom);
  if(!groups.has(g.p))groups.set(g.p,[]);groups.get(g.p).push(e)}
 const ps=[];let tot=0;
 for(const [,es] of groups){const p={f:[],i:[],r:rom?[]:null,a:1};
  es.forEach(e=>{tot++;p.f.push(e.f);p.i.push(e.i);if(rom){p.r.push(e.r);if(!e.r)missR++}if(!e.i)missI++});
  if(!p.i.some(Boolean))p.i=[];if(p.r&&!p.r.some(Boolean))p.r=null;ps.push(p)}
 if(missR&&rom&&missR<tot)warn.push(missR+' dari '+tot+' kalimat tidak punya baris romanisasi.');
 if(missI&&missI<tot)warn.push(missI+' dari '+tot+' kalimat tidak punya terjemahan.');
 return{L,title,ps,warn,fmt:'stk'}}

let libRepd=0;
function libRepairAll(){if(libRepd||typeof S=='undefined')return;libRepd=1;let ch=0;
 for(const it of S.lib){if((it.L!='zh'&&it.L!='ja')||it.ps.some(p=>p.r&&p.r.length))continue;
  const g=libGrouped(it.ps.flatMap(p=>p.f).map(x=>libClean(x)),it.L);if(g&&g.ps.length){it.ps=g.ps;if(g.title&&(!it.t||/^\d+$/.test(it.t)))it.t=g.title;libForget(it.id);ch++}}
 for(const it of S.lib){const n=libPolishPs(it.ps,it.L,libKind(it)=='d');if(n){libForget(it.id);ch+=n}}
 if(ch){try{save()}catch(e){}}
 /* kalimat (bisa belasan ribu) diperiksa sekali saja, dicicil; sidik isi disimpan supaya tidak diulang tiap aplikasi dibuka */
 const sd=()=>{const a=S.sl;return a.length+'|'+(a[0]?a[0].id:'')+'|'+(a.length?a[a.length-1].id:'')};if(S.o.libRp===sd())return;let i=0,c2=0;
 const jl=()=>{const a=S.sl,t0=performance.now();while(i<a.length&&performance.now()-t0<12){const x=a[i++],q=libSan(x.f,x.L);let c=0;if(q.f!==x.f){x.f=q.f;c=1}if(q.r&&!x.r){x.r=q.r;c=1}if(q.i&&!x.i){x.i=q.i;c=1}if(c){c2++;libSD.delete(x.id+'|0|0')}}
  if(i<a.length)setTimeout(jl,24);else{S.o.libRp=sd();try{save()}catch(e){}}};setTimeout(jl,400)}
function libParseOld(raw,opt){opt=opt||{};let t=libClean(raw).trim();if(!t)return{err:'Teks kosong.'};
 let L=opt.L||'',title=(opt.title||'').trim(),note='',ps=[],fmt='',fm=opt.fmt||'auto';
 const cut=s=>{const m=s.search(/^\s*(?:daftar\s+)?(?:kartu\s+)?pembentuk(?:\s+yang\s+(?:dipakai|digunakan))?\s*:?\s*$/im);if(m>=0){note=s.slice(m).trim();return s.slice(0,m)}return s},
  dropLbl=s=>s.split('\n').filter(l=>!/^\s*(?:pembentuk|topik utama|tambahan)\s*:/i.test(l)).join('\n');
 /* a) format Audio / listening: tiga blok === ... === */
 if(fm=='auto'&&/^\s*={2,}\s*TEKS/im.test(t)||fm=='aud'){
  const parts=t.split(/^\s*={2,}\s*([^=\n]+?)\s*={2,}\s*$/m);let fb='',ib='',rb='';
  for(let k=1;k<parts.length;k+=2){const nm=parts[k].trim().toUpperCase(),body=parts[k+1]||'';
   if(/^TEKS/.test(nm)){fb=body;if(!L){const w=nm.split(/\s+/)[1];if(LIBHN[w])L=LIBHN[w]}}else if(/^TERJEMAHAN/.test(nm))ib=body;else if(/^(ROMAJI|ROMANISASI|PINYIN|ROMANIZATION)/.test(nm))rb=body;else note=(note?note+'\n':'')+body.trim()}
  if(!fb.trim())return{err:'Blok “=== TEKS … ===” tidak ditemukan atau kosong.'};
  if(!L)L=libDetectL(fb);
  const pf=libParas(fb),pi=libParas(ib),pr=libParas(rb);pf.forEach((p,k)=>ps.push(libMkPara(p,pi[k]||'',pr[k]||'',L)));fmt='aud'}
 /* b) format per kalimat: penanda “Paragraf N” */
 else if((fm=='auto'||fm=='sen')&&/^\s*(?:paragraf|paragraph)\s+\d+\s*:?\s*$/im.test(t)){
  t=cut(dropLbl(t));const parts=t.split(/^\s*(?:paragraf|paragraph)\s+\d+\s*:?\s*$/im);if(!title){const h=parts[0].split('\n').map(x=>x.trim()).filter(Boolean);if(h.length)title=h[0]}
  if(!L)L=libDetectL(parts.slice(1).join('\n'));const rom=L=='ja'||L=='zh';
  for(let k=1;k<parts.length;k++){const bl=parts[k].split(/\n\s*\n/).map(b=>b.split('\n').map(x=>x.trim()).filter(Boolean)).filter(b=>b.length);if(!bl.length)continue;
   const p={f:[],i:[],r:rom?[]:null,a:1};
   bl.forEach(b=>{const n=b.length;let f=b[0],r='',i='';
    if(rom&&n>=3){r=b[1];i=b.slice(2).join(' ')}else if(n>=2){i=b.slice(1).join(' ')}
    p.f.push(f);p.i.push(i);if(rom)p.r.push(r)});
   if(!p.i.some(Boolean))p.i=[];ps.push(p)}
  fmt='sen'}
 /* c) umum: judul + blok-blok */
 else{t=cut(dropLbl(t));let B=t.split(/\n\s*\n/).map(b=>b.split('\n').map(x=>x.trim()).filter(Boolean)).filter(b=>b.length);
  if(!B.length)return{err:'Teks kosong.'};
  if(!L)L=libDetectL(B.map(b=>b.join(' ')).join('\n'));
  const rom=L=='ja'||L=='zh',GR=rom?libGrouped(B.flat(),L):null;
  if(GR){ps=GR.ps;if(!title&&GR.title)title=GR.title;fmt='grp'}else{
  if(B.length>=2&&B[0].length==1&&B[0][0].length<=90&&!/[.!?。！？؟]["”)」』]?$/.test(B[0][0])){if(!title)title=B[0][0];B=B.slice(1)}
  const J=b=>b.join(' '),tgt=s=>{const x=libScore(s);return x[L]>x.id},idn=s=>{const x=libScore(s);return x.id>x[L]};
  const allLines=B.every(b=>b.length==(rom?3:2));
  const lineOK=b=>rom?(libCJK(b[0])&&!libCJK(b[1])&&!libCJK(b[2])):(tgt(b[0])&&idn(b[1]));
  if(allLines&&B.length&&B.every(lineOK)){const p0=[];B.forEach(b=>p0.push(b));
   for(let k=0;k<p0.length;k+=5){const ch=p0.slice(k,k+5);ps.push({f:ch.map(b=>b[0]),r:rom?ch.map(b=>b[1]):null,i:ch.map(b=>b[rom?2:1]),a:1})}fmt='sen'}
  else if(rom&&B.length>=3&&B.every((b,k)=>k%3==0?libCJK(J(b)):!libCJK(J(b)))){for(let k=0;k+2<B.length+0;k+=3)ps.push(libMkPara(J(B[k]),J(B[k+2]),J(B[k+1]),L));fmt='blk'}
  else if(rom&&B.length>=2&&B.every((b,k)=>k%2==0?libCJK(J(b)):!libCJK(J(b)))){for(let k=0;k<B.length;k+=2)ps.push(libMkPara(J(B[k]),B[k+1]?J(B[k+1]):'','',L));fmt='blk'}
  else if(!rom&&B.length>=2&&B.every((b,k)=>k%2==0?tgt(J(b)):idn(J(b)))){for(let k=0;k<B.length;k+=2)ps.push(libMkPara(J(B[k]),B[k+1]?J(B[k+1]):'','',L));fmt='blk'}
  else{B.forEach(b=>ps.push(libMkPara(J(b),'','',L)));fmt='txt'}}}
 ps=ps.filter(p=>p.f.length);
 if(!L)return{err:'Bahasa tidak terdeteksi. Pilih bahasa teks secara manual.'};
 if(!ps.length)return{err:'Tidak ada kalimat yang bisa dibaca dari teks ini.'};
 if(!title){const s=ps[0].f[0].replace(/\s+/g,' ');title=s.length>34?s.slice(0,32)+'…':s}
 return{L,title,ps,note:note.slice(0,800),fmt}}
/* dialog: awalan penutur “A:” / “B:” / “小明：” di kalimat asing dipisah ke p.sp */
const LIBSPK=/^\s*([A-Za-zÀ-ž]{1,12}|[㐀-鿿぀-ヿ]{1,6}|[ＡＢＣＤ])\s*[:：]\s*/;
function libSpeakers(ps){let n=0,t=0;ps.forEach(p=>p.f.forEach(f=>{t++;if(LIBSPK.test(f))n++}));if(!t||n<t*.6)return;
 ps.forEach(p=>{p.sp=p.f.map(f=>{const m=f.match(LIBSPK);return m?m[1].trim():''});p.f=p.f.map(f=>f.replace(LIBSPK,'').trim())})}
/* pintu masuk parser: blok === (Listening) -> pengurai blok; selain itu pengurai terpadu v7.3.1; terakhir cara lama (teks polos) */
/* 8.4.1: baris opsional "Kata: asing=indonesia; ..." (pemetaan kata<->terjemahan dari prompt 1 Adaptasi Level).
   libWmSplit -> t: baris Kata diberi awalan penanda \uE000 (dibaca libGroups -> g.wm); plain: tanpa baris Kata (untuk pengurai lama). Teks tanpa baris Kata tidak berubah. */
const LIBWMRE=/^\s*(?:[-*•>]\s*)?(?:\*\*)?(?:kata|words?|wm)(?:\*\*)?\s*[:：]\s*(?:\*\*)?(.*[=＝].*)$/i;
function libWmSplit(t){const a=[],b=[];let n=0;String(t).split('\n').forEach(l=>{const m=l.match(LIBWMRE);if(m){a.push('\uE000'+m[1].trim());n++}else{a.push(l);b.push(l)}});return{t:n?a.join('\n'):t,plain:n?b.join('\n'):t,n}}
const libWmStr=g=>g&&g.wm&&g.wm.length?g.wm.join('; ').slice(0,500):'';
/* ===== v8.11.6: bahasa & level ditetapkan OTOMATIS dari teks yang ditempel =====
   Sumber (urut prioritas): baris «Bahasa: …» / «Level: …» di awal teks (dari prompt aplikasi); judul «Adaptasi N4 · …»; deteksi bahasa; perkiraan level dari kosakata (libEstLv). */
const LIBLN={korea:'ko',korean:'ko',hangeul:'ko',ko:'ko',rusia:'ru',russian:'ru',ru:'ru',turki:'tr',turkish:'tr','türkçe':'tr',tr:'tr',tagalog:'tl',filipino:'tl',filipina:'tl',tl:'tl',portugis:'pt',portuguese:'pt','português':'pt',brasil:'pt',pt:'pt',arab:'ar',arabic:'ar',ar:'ar',jepang:'ja',japanese:'ja',ja:'ja',mandarin:'zh',cina:'zh',tionghoa:'zh',chinese:'zh',zh:'zh',jerman:'de',german:'de',deutsch:'de',de:'de',belanda:'nl',dutch:'nl',nederlands:'nl',nl:'nl',inggris:'en',english:'en',en:'en',esperanto:'eo',eo:'eo',prancis:'fr',french:'fr','français':'fr',francais:'fr',fr:'fr',spanyol:'es',spanish:'es','español':'es',espanol:'es',es:'es'};
function libLvNorm(L,s){const lv=typeof xcLevels=='function'?xcLevels(L):[],k=x=>String(x).toLowerCase().replace(/[\s.\-_]/g,''),t=k(s||'');return t&&lv.find(x=>k(x)==t)||''}
function libMeta(raw){let L='',lv='';const lines=String(raw||'').replace(/\r/g,'').split('\n'),out=[];
 for(let i=0;i<lines.length;i++){const l=lines[i];
  if(i<14){const m=l.match(/^[\s>*#_`-]*(bahasa|language|level|tingkat)[\s*_`]*[:：][\s*_`]*([^\n*_`]{1,40}?)[\s*_`]*$/i);
   if(m){if(/^(bahasa|language)$/i.test(m[1])){const c=LIBLN[m[2].trim().toLowerCase().replace(/^bahasa\s+/,'').split(/[\s(（]/)[0]];if(c){L=c;continue}}else{lv=m[2].trim();continue}}
   const t=l.match(/adaptasi\s+([A-Za-z]{1,4}\s?\d)\s*[·•|:\-]/i);if(t&&!lv)lv=t[1].trim()}
  out.push(l)}
 return{L,lv,text:out.join('\n')}}
function libEstLv(L,ps){try{if(typeof adCover!='function'||typeof xcLevels!='function')return'';const lv=xcLevels(L);if(!lv.length)return'';const sents=[];(ps||[]).forEach(p=>(p.f||[]).forEach(f=>{if(f)sents.push(f)}));if(!sents.length)return'';const c=adCover(L,sents.slice(0,150),lv.length-1);return c&&c.eff>=0&&lv[c.eff]?lv[c.eff]:''}catch(e){return''}}
let libLvDirty=0;
function libLvOf(it){if(it.lv==null){it.lv=libEstLv(it.L,it.ps||[]);libLvDirty=1}return it.lv||''}
function libParse1(raw,opt){opt=opt||{};const m=libMeta(raw),o=Object.assign({},opt);if(!o.L&&m.L)o.L=m.L;const r=libParse0(m.text,o);if(r&&!r.err){const lv=libLvNorm(r.L,m.lv);if(lv)r.lv=lv}return r}
function libParse0(raw,opt){opt=opt||{};const t0=libClean(raw).trim();if(!t0)return{err:'Teks kosong.'};const sp0=gmSplitTag(t0),tw=libWmSplit(sp0.body.trim()),t=tw.plain.trim(),tU=tw.t.trim(),tagTxt=sp0.tag;
 const fm=opt.fmt||'auto',L0=opt.L||'',lines=t.split('\n'),hasF=lines.some(l=>{const h=libHead(l);return h&&h.k=='f'});
 let r=null;
 if(fm=='aud'||(fm=='auto'&&hasF))r=libParseBlocks(t,L0,0);
 else if(fm!='txt')r=libParseU(tU,opt);
 if(!r){r=libParseOld(tw.n?libWmSplit(raw).plain:raw,opt);if(r.err)return r;if(opt.dlg)libSpeakers(r.ps)}
 if(r.err)return r;
 const L=L0||r.L;if(!L)return{err:'Bahasa tidak terdeteksi. Pilih bahasa teks secara manual.'};
 r.L=L;r.ps=r.ps.filter(p=>p.f.length);if(!r.ps.length)return{err:'Tidak ada kalimat yang bisa dibaca dari teks ini.'};
 libPolishPs(r.ps,L,!!opt.dlg);
 let title=(opt.title||'').trim()||r.title||'';if(!title){const x=r.ps[0].f[0].replace(/\s+/g,' ');title=x.length>34?x.slice(0,32)+'…':x}
 r.title=title;r.note=r.note||'';r.warn=r.warn||[];gmApplyTags(r,tagTxt,L);r.ps.forEach(p=>{delete p.ks});return r}
const libNS=it=>it.ps.reduce((a,p)=>a+p.f.length,0);
const libHasTr=it=>it.ps.some(p=>p.i&&p.i.length);

/* ---------------------------------------------------------------------------------------------
   v7.3.1 — PEMISAH BAHASA: kalimat asing / romanisasi / terjemahan Indonesia tidak boleh tercampur.
   Dasarnya: tiap potongan teks DIKLASIFIKASI sendiri (asing · romaji/pinyin · Indonesia), bukan hanya
   mengandalkan urutan baris. Jadi format yang melenceng (satu baris “asing | romaji | arti”, romaji dalam
   kurung, nomor di setiap baris, dialog tanpa nomor, dll.) tetap terpisah, dan suara (TTS) hanya
   membacakan bahasa asing.
   --------------------------------------------------------------------------------------------- */
const LIBIDW=new Set(('yang dan di ke dari untuk dengan ini itu saya aku kamu anda dia kami kita mereka tidak bukan belum sudah telah akan sedang masih juga hanya sangat lebih paling sekali apa siapa mana kapan bagaimana mengapa kenapa adalah ialah merupakan ada punya bisa dapat boleh harus mau ingin perlu karena jika kalau tetapi tapi atau serta pada dalam oleh agar supaya sambil sebelum sesudah setelah ketika saat hari besok kemarin pagi siang sore malam minggu bulan tahun rumah sekolah buku makan minum pergi datang pulang melihat membaca menulis belajar bekerja bermain suka tolong terima kasih maaf selamat silakan silahkan permisi halo baik sehat kabar nama orang teman ibu bapak ayah anak kakak adik guru murid mahasiswa pelajar air kopi teh roti nasi uang mobil kereta jalan kota negara sini situ sana semua banyak sedikit satu dua tiga empat lima enam tujuh delapan sembilan sepuluh jam menit pukul sekarang nanti tadi lalu kemudian lagi dulu baru bersama bagi seorang sebuah seekor beberapa setiap tiap membeli menjual naik turun masuk keluar duduk berdiri tidur bangun mandi memasak minta ingat lupa tahu mengerti bicara berbicara berkata bertanya menjawab membantu membuka menutup mencari menemukan memakai membawa mengambil memberi menunggu bertemu tinggal hidup senang sedih marah takut lapar haus lelah capek cantik tampan besar kecil panjang pendek tinggi rendah lama murah mahal dingin panas enak sibuk mudah sulit susah penting benar salah kemana dimana berapa mungkin pasti tentu jangan ayo mari sampai kepada terhadap tentang antara tanpa melalui seperti sebagai menjadi menurut yaitu yakni').split(/\s+/));
/* kata Indonesia yang bentuknya sama dengan kata bahasa lain: jangan dihitung sebagai bukti */
const LIBIDX={ja:['kita','kami','aku','mana','sana','hari','mari','baru','lama','tahu'],zh:['ke','di','dan','mana','sana'],nl:['dan','kan','mau','sana'],eo:['ke','dia','sana'],de:['mau','sana'],es:['dan','ya','mana','sana']};
const LIBJAW=new Set('wa ga wo o ni no de to mo ka ne yo da desu deshita masu mashita masen mashou deshou dewa janai nai imasu arimasu imashita arimasen kudasai onegai watashi boku ore anata kare kanojo kore sore are kono sono ano koko soko asoko doko nani dare itsu naze doushite totemo sugoku ima kyo ashita kinou ohayo konnichiwa konbanwa sayonara arigato sumimasen gomen hon gakusei sensei tomodachi nihon nihongo taberu nomu iku kuru miru suki kirai ii yoi warui ookii chiisai tte kara made yori demo mada mou desuka masuka'.split(' '));
const libFold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const libToks=s=>libFold(s).match(/[a-z]+/g)||[];
function libIdHits(x,L){const ex=LIBIDX[L]||[];let n=0;for(const w of libToks(x))if(LIBIDW.has(w)&&!ex.includes(w))n++;return n}
/* klasifikasi satu potongan teks: 'f' asing · 'r' romanisasi · 'i' Indonesia · '' tidak yakin */
function libCls(x,L){x=libSp(x);if(!x)return'';const rom=L=='ja'||L=='zh';
 if(rom){if(libCJK(x))return'f';if(!/[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(x))return'';if(libTone(x))return'r';
  const id=libIdHits(x,L);let jh=0;if(L=='ja')for(const w of libToks(x))if(LIBJAW.has(w))jh++;
  if(id>jh)return'i';if(jh>id)return'r';
  if(L=='zh'&&!id){const t=libToks(x);if(t.length&&t.every(w=>w.length<=7)&&t.reduce((a,w)=>a+w.length,0)/t.length<=4)return'r'}
  return''}
 const id=libIdHits(x,L),q=libScore(x)[L]||0;if(id>q)return'i';if(q>id)return'f';return''}
const LIBSEPS=/\s*[|｜]\s*|\t+|\s+[–—―]\s+|\s+-{1,2}\s+|\s+(?:=>|->|→|⇒|=)\s+|\s+\/\/\s+/;
const libCJKCh=/[぀-ヿ㐀-鿿々。、！？，：；「」『』（）～〜ー]/;
/* satu baris -> potongan-potongan (asing, lalu romaji/arti yang menempel di baris yang sama) */
function libSplitLine(line,L){const rom=L=='ja'||L=='zh';let s=libSp(line);if(!s)return[];const ex=[];
 s=s.replace(/[（(]([^()（）]{1,240})[）)]/g,(m,inner)=>{const c=libCls(inner,L);if(c=='i'||(rom&&c=='r')){ex.push(libSp(inner));return' '}return m});s=libSp(s);
 let parts=s.split(LIBSEPS).map(libSp).filter(Boolean);
 if(!(parts.length>1&&parts.slice(1).some(p=>{const c=libCls(p,L);return c=='r'||c=='i'})))parts=[s];
 if(parts.length==1){
  if(rom){let e=-1;for(let k=s.length-1;k>=0;k--)if(libCJKCh.test(s[k])){e=k;break}
   if(e>=0&&e<s.length-1){const head=s.slice(0,e+1),tail=libSp(s.slice(e+1));
    if(tail&&/[A-Za-zāīūēōǎ]{2,}/.test(tail)&&(/\s/.test(tail)||libCls(tail,L)=='r'||libCls(tail,L)=='i')){parts=[libSp(head)].concat(libSplit(tail,'rom'))}}}
  else{const ss=libSplit(s,L);if(ss.length>=2){let k=ss.length;while(k>1&&libCls(ss[k-1],L)=='i')k--;if(k<ss.length)parts=[ss.slice(0,k).join(' '),ss.slice(k).join(' ')]}}}
 return parts.concat(ex)}
const LIBSPKS=/^\s*(?:(?:speaker|penutur|pembicara|orang|person)\s+)?([A-HＡ-Ｈ])\s*[:：]\s*/;
const libSpN=x=>String(x).replace(/[Ａ-Ｈ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).toUpperCase();
/* furigana / sisa tanda kurung pada kalimat asing */
function libFixFText(f,L){let s=String(f||'');
 if(L=='ja')s=s.replace(/([㐀-鿿々]+)[（(][ぁ-ゟ゠-ヿー・\s]{1,24}[）)]/g,'$1');
 s=s.replace(/^\s*[\[【〔［(（]\s*\d{1,3}\s*(?:[.\-:·．]\s*\d{1,3})?\s*[\]】〕］)）]\s*[:：.)\-–—]?\s*/,'');
 return libSp(s)}
/* rakit satu kelompok baris -> {f,r,i}. Baris pertama selalu kalimat asing. */
function libAsm(lines,L,dlg){const rom=L=='ja'||L=='zh',F=[],R=[],I=[];let seenI=0,dropped=0;
 lines.forEach((ln0,li)=>{let ln=String(ln0||'').trim();if(!ln)return;
  const lb=libLabel(ln);let forced=lb.k;ln=lb.t;if(dlg&&li>0)ln=ln.replace(LIBSPKS,'');
  if(forced&&!rom&&forced=='r')return;
  const pcs=libSplitLine(ln,L);
  pcs.forEach((p,pi)=>{p=libSp(p);if(!p)return;
   let c=(li==0&&pi==0)?'f':(forced||libCls(p,L));
   if(c==''){c=rom?((!R.length&&!seenI)?'r':'i'):'i'}
   if(c=='f'){if(rom||!seenI)F.push(p);else dropped++}
   else if(c=='r'){if(rom)R.push(p);else{I.push(p);seenI=1}}
   else{I.push(p);seenI=1}})});
 return{f:libFixFText(F.join(rom?'':' '),L),r:libSp(R.join(' ')),i:libSp(I.join(' ')),dropped}}
/* satu kalimat asing apa adanya -> bersihkan campuran; ekstra dikembalikan sebagai r / i */
function libSan(f,L){const a=libAsm([String(f||'')],L);return{f:a.f||libSp(f),r:a.r,i:a.i}}
/* teks yang BOLEH dibacakan suara: hanya bahasa asing */
function ttsClean(t,L){let s=libSan(String(t||''),L).f;s=s.replace(LIBSPKS,'');
 if(L=='fr'||L=='es')s=s.replace(/\/[^\/\n]*[ɛɔɑʁɥʒʃɲɡəˈ‿\u0303][^\/\n]*\//g,'');/* IPA tidak dibacakan */
 if(L=='ja'||L=='zh')s=s.replace(/[（(][^（）()]*[A-Za-zāīūēōǎ][^（）()]*[）)]/g,'');
 return libSp(s)}
const LIBMARK=l=>/^(?:第[一二三四五六七八九十百\d]+[段章节部分]|paragra[fp]h?\s*\d+|段落?\s*\d+|[①-⑩])\s*[:：.]?$/i.test(l);
const LIBNOTE=/^\s*(?:daftar\s+)?(?:kartu\s+)?pembentuk\b[^\n]{0,45}$/im;
const LIBIDP=/^\s*[\[【〔［(（]\s*(\d{1,3})\s*[.\-:·．]\s*(\d{1,3})\s*[\]】〕］)）]\s*[:：.)\-–—]?\s*/;
const LIBIDB=/^\s*#?(\d{1,3})[.\-:·．](\d{1,3})(?:[.):：]|\s)\s*(?=\S)/;
const LIBID1=/^\s*[\[【〔［]\s*(\d{1,4})(?:\s*[.\-:·．]\s*\d{1,3})?\s*[\]】〕］]\s*[:：.)\-–—]?\s*/;
const LIBID1P=/^\s*[(（]\s*(\d{1,4})\s*[)）]\s*[:：.\-–—]?\s*/;
/* baris -> kelompok (satu kelompok = satu kalimat beserta romanisasi/arti-nya) */
function libGroups(lines,L,o){const rom=L=='ja'||L=='zh',sent=!!o.sent,G=[],pre=[];let idRe=null;
 const tiers=sent?[LIBID1,LIBID1P]:[LIBID,LIBIDP,LIBIDB];
 for(const re of tiers){const n=lines.filter(l=>re.test(l)).length;if(n>=(re===LIBIDB?2:1)){idRe=re;break}}
 const build=re=>{const out=[];let cur=null;
  for(const raw of lines){const ln=raw.trim();if(!ln)continue;if(ln.charCodeAt(0)==0xE000){if(cur)(cur.wm=cur.wm||[]).push(ln.slice(1));continue}if(LIBMARK(ln)){cur=null;continue}
   const m=re&&ln.match(re);
   if(m){const key=sent?m[1]:(m[1]+'.'+m[2]),body=ln.slice(m[0].length).trim();
    if(cur&&cur.key===key)cur.lines.push(body);else{cur={key,p:+m[1],s:sent?0:+m[2],lines:[body]};out.push(cur)}}
   else if(cur)cur.lines.push(ln);else if(!out.length)pre.push(ln)}
  return out};
 if(idRe){let g=build(idRe);
  /* nomor dipakai di SETIAP baris (asing, romaji, arti diberi nomor berurutan)? -> abaikan nomor */
  const bad=g.filter(x=>{const c=libCls(libSplitLine(x.lines[0],L)[0]||'',L);return rom?c!='f':c=='i'}).length;
  if(g.length>=3&&bad>=g.length*.4){idRe=null;pre.length=0;lines=lines.map(l=>{for(const re of tiers){const m=l.match(re);if(m)return l.slice(m[0].length)}return l})}
  else return{G:g,pre,id:1}}
 /* tanpa nomor: kelompok dimulai pada baris asing (atau baris dengan penutur A:/B:) */
 const spStrict=o.dlg&&lines.filter(l=>LIBSPKS.test(l.trim())&&!libLabel(l.trim()).k).length>=2;
 let cur=null,blank=true,mk=false;
 for(const raw of lines){const ln=raw.trim();if(!ln){blank=true;continue}
  if(ln.charCodeAt(0)==0xE000){if(cur)(cur.wm=cur.wm||[]).push(ln.slice(1));continue}
  if(LIBMARK(ln)){mk=true;blank=true;continue}
  if(!G.length&&!cur&&/^(?:judul|title)\s*[:：]/i.test(ln)){pre.push(ln);continue}
  const body=ln.replace(LIBSPKS,''),lead=libSplitLine(body,L)[0]||'',c=libCls(lead,L),hasSp=spStrict&&LIBSPKS.test(ln)&&!libLabel(ln).k;
  let start=false;
  if(hasSp)start=true;else if(spStrict&&cur)start=false;
  else if(c=='f'&&!libLabel(ln).k)start=true;else if(!cur)start=true;
  else if(c==''&&!rom&&cur.lines.slice(1).some(x=>libCls(libSplitLine(x,L)[0]||'',L)=='i'))start=true;
  if(start){cur={lines:[ln],blank,mk};G.push(cur)}else cur.lines.push(ln);blank=false;mk=false}
 return{G,pre,id:0}}
/* pengurai terpadu untuk Reading / Listening (tanpa blok ===) / Dialog */
function libParseU(t,opt){let note='',L=opt.L||'';const mi=t.search(LIBNOTE);let b=t;if(mi>=0){note=t.slice(mi).trim();b=t.slice(0,mi)}
 let lines=b.split('\n').map(x=>x.replace(/[ \t]+$/,''));
 if(!L)L=libDetectL(lines.join('\n'));if(!L)return null;
 const rom=L=='ja'||L=='zh',dlg=!!opt.dlg,warn=[];
 let r0=libGroups(lines,L,{dlg});let G=r0.G,pre=r0.pre,title='';
 if(!G.length)return null;
 /* judul */
 const pj=pre.find(x=>/^(?:judul|title)\s*[:：]/i.test(x));if(pj)title=libTitleOf(pj);
 else if(r0.id&&pre.length&&pre[0].length<=90&&!libEndsS(pre[0]))title=libTitleOf(pre[0]);
 else if(!r0.id&&G.length>1){const g0=G[0];if(g0.lines.length==1&&g0.lines[0].length<=60&&!libEndsS(g0.lines[0])&&(G[1].blank||G[1].mk||g0.mk)){title=libTitleOf(g0.lines[0]);G=G.slice(1)}}
 /* penutur */
 const E=G.map(g=>{const l0=g.lines[0]||'';let sp='';
  if(dlg){const m=l0.match(LIBSPKS);if(m&&!libLabel(l0).k){sp=libSpN(m[1]);g=Object.assign({},g,{lines:[l0.slice(m[0].length)].concat(g.lines.slice(1))})}}
  const e=libAsm(g.lines,L,dlg);return Object.assign(e,{g,sp})}).filter(e=>e.f);
 if(!E.length)return null;
 const hasTr=E.some(e=>e.i||e.r);
 if(!r0.id&&!hasTr&&!dlg)return null;
 /* paragraf */
 const ps=[];let curP=null,par=0;const anyMk=E.some(x=>x.g.mk);
 const fb=E.length>1?E.slice(1).filter(e=>e.g.blank||e.g.mk).length/(E.length-1):0;
 E.forEach((e,k)=>{let key;
  if(dlg)key=1;else if(r0.id)key=e.g.p;
  else if(fb>=.8&&!anyMk)key=Math.floor(k/5);
  else{if(k>0&&(e.g.mk||(e.g.blank&&fb<.8)))par++;key=par}
  if(!curP||curP.key!==key){curP={key,f:[],i:[],r:rom?[]:null,sp:[],ks:[],wm:[],a:1};ps.push(curP)}
  curP.wm.push(libWmStr(e.g));curP.ks.push(e.g.key||'');curP.f.push(e.f);curP.i.push(e.i||'');if(rom)curP.r.push(e.r||'');curP.sp.push(e.sp||'')});
 let miR=0,miI=0,tot=E.length,dr=E.reduce((a,e)=>a+e.dropped,0);
 ps.forEach(p=>{p.f.forEach((f,k)=>{if(rom&&!p.r[k])miR++;if(!p.i[k])miI++});
  if(!p.i.some(Boolean))p.i=[];if(p.r&&!p.r.some(Boolean))p.r=null;
  if(!p.sp.some(Boolean))delete p.sp;if(!p.wm.some(Boolean))delete p.wm;delete p.key});
 if(rom&&miR&&miR<tot)warn.push(miR+' dari '+tot+' kalimat tidak punya baris romanisasi (dikosongkan, tidak digeser).');
 if(miI&&miI<tot)warn.push(miI+' dari '+tot+' kalimat tidak punya terjemahan.');
 if(dr)warn.push(dr+' potongan teks asing di dalam baris terjemahan diabaikan (agar suara tidak membaca campuran).');
 if(dlg&&!ps.some(p=>p.sp)){const p0=ps[0];p0.sp=p0.f.map((_,k)=>k%2?'B':'A');warn.push('Penutur A:/B: tidak ditemukan; penutur diselang A/B otomatis.')}
 if(!hasTr)warn.push('Tidak ada baris terjemahan yang dikenali.');
 return{L,title,ps,note:note.slice(0,800),warn,fmt:'stk'}}
/* 7.127 (P3): penomoran badan «1.» «1)» «Kalimat 1:» «**1.**» «1:» «#1» → «[1]», HANYA bila ada blok TAG, tidak ada baris yang sudah [n]/(n), dan nomornya berurutan 1..n (boleh berulang di baris berdekatan: asing/romaji/arti) */
const LIBBN=[/^(?:[-*•>]\s+)?(?:kalimat|no\.?|nomor)\s*(\d{1,3})\s*[.):：]?\s+(?=\S)/i,/^(?:[-*•>]\s+)?\*\*\s*(\d{1,3})\s*[.):：]?\s*\*\*\s*[.):：]?\s*(?=\S)/,/^(?:[-*•>]\s+)?#\s*(\d{1,3})\s*[.):：-]?\s+(?=\S)/,/^(?:[-*•>]\s+)?(\d{1,3})\s*[.):：]\s+(?=\S)/];
function libBodyNum(lines){if(lines.some(l=>LIBID1.test(l)||LIBID1P.test(l)))return lines;
 const hit=lines.map(l=>{for(const re of LIBBN){const m=l.match(re);if(m)return{n:+m[1],rest:l.slice(m[0].length)}}return null});
 const hs=hit.filter(Boolean);if(!hs.length||hs[0].n!=1)return lines;let prev=1;for(const h of hs){if(h.n!=prev&&h.n!=prev+1)return lines;prev=h.n}
 return lines.map((l,i)=>hit[i]?'['+hit[i].n+'] '+hit[i].rest:l)}
/* bank kalimat: banyak kalimat tunggal sekaligus */
function libParseSents1(raw,opt){opt=opt||{};let t=libClean(raw).trim();if(!t)return{err:'Teks kosong.'};const sp0=gmSplitTag(t);t=libWmSplit(sp0.body.trim()).t.trim();const tagTxt=sp0.tag;
 let note='';const mi=t.search(LIBNOTE);if(mi>=0){note=t.slice(mi);t=t.slice(0,mi)}
 let lines=t.split('\n').map(x=>x.trim()).filter(x=>!/^(?:judul|title)\s*[:：]/i.test(x)&&!libHead(x));
 if(tagTxt)lines=libBodyNum(lines);
 let L=opt.L||'';if(!L)L=libDetectL(lines.filter(x=>x.charCodeAt(0)!=0xE000).join('\n'));if(!L)return{err:'Bahasa tidak terdeteksi. Pilih bahasa secara manual.'};
 const rom=L=='ja'||L=='zh',warn=[],g0=libGroups(lines,L,{sent:true}),out=[];let missR=0,missI=0,dr=0;
 for(const g of g0.G){const e=libAsm(g.lines,L,false);if(!e.f)continue;dr+=e.dropped;if(rom&&!e.r)missR++;if(!e.i)missI++;out.push({f:e.f,r:e.r,i:e.i,n:g.key||'',...(libWmStr(g)?{wm:libWmStr(g)}:{})})}
 if(!out.length)return{err:'Tidak ada kalimat yang bisa dibaca.'};
 if(rom&&missR&&missR<out.length)warn.push(missR+' dari '+out.length+' kalimat tanpa romanisasi (dibuat otomatis, perkiraan).');
 if(missI&&missI<out.length)warn.push(missI+' dari '+out.length+' kalimat tanpa terjemahan.');
 if(dr)warn.push(dr+' potongan teks asing di dalam baris terjemahan diabaikan.');
 const pb={};note.split('\n').forEach(l=>{const m=l.match(LIBID1)||l.match(LIBID1P);if(m)pb[m[1]]=l.slice(m[0].length).trim().slice(0,200)});
 out.forEach(o=>{if(o.n&&pb[o.n])o.pb=pb[o.n]});
 const res={L,sents:out,fmt:g0.id?'id':'line',warn};gmApplyTags(res,tagTxt,L);return res}
/* rapikan hasil parser (juga teks lama di Pustaka): kalimat asing dibersihkan, ekstra dipindah ke romanisasi/arti */
function libPolishPs(ps,L,dlg){const rom=L=='ja'||L=='zh';let ch=0;
 ps.forEach(p=>{if(p.a===0)return;p.f=p.f.map((f,k)=>{const s=libSan(f,L);
   if(s.f!==f)ch++;
   if(s.r&&rom){if(!p.r)p.r=p.f.map(()=>'');if(!p.r[k]){p.r[k]=s.r;ch++}}
   if(s.i){if(!p.i||!p.i.length)p.i=p.f.map(()=>'');if(!p.i[k]){p.i[k]=s.i;ch++}}
   return s.f});
  if(p.r&&!p.r.some(Boolean))p.r=null});
 if(dlg)libSpeakers(ps);return ch}

/* ---------------------------------------------------------------------------------------------
   2. PENCOCOK KOSAKATA: bentuk kata berubah (konjugasi, jamak, partisip, kata kerja terpisah, ...)
   --------------------------------------------------------------------------------------------- */
const libSet=a=>new Set(a.filter(Boolean));
const libC1=w=>String(w||'').replace(/\([^)]*\)/g,' ').replace(/[~〜～…]/g,' ').replace(/\s+/g,' ').trim();
const libLow=s=>s.toLowerCase().normalize('NFC');
const LIBSEP_DE=['ab','an','auf','aus','bei','ein','fest','her','hin','los','mit','nach','vor','weg','zu','zurück','zusammen','weiter','heraus','hinaus','herein','hinein','fern','statt','teil','vorbei','heim','zurecht','nieder','entgegen','hoch','voran','voraus','dar','bereit','frei','empor','herunter','hinunter','hinauf','herauf','zuvor','umher','hinzu','rauf','runter','raus','rein','rüber'];
const LIBSEP_NL=['aan','af','bij','door','in','mee','na','om','op','over','toe','uit','vast','voor','weg','terug','samen','binnen','rond','neer','los','voort','thuis','voorbij','vooruit','achterna','tegemoet'];
/* awalan terpanjang yang cocok (zurück ≠ zu+rück, heraus ≠ her+aus, vorbei ≠ vor+bei) */
const libPfx=(L,w)=>(L=='de'?LIBSEP_DE:LIBSEP_NL).filter(p=>w.startsWith(p)&&w.length>p.length+3).sort((a,b)=>b.length-a.length)[0];
const libEnd=(stem,a)=>a.map(x=>stem+x);
const libUml=w=>{const o=[];for(const [a,b] of[['au','äu'],['a','ä'],['o','ö'],['u','ü']]){const i=w.lastIndexOf(a);if(i>=0){o.push(w.slice(0,i)+b+w.slice(i+a.length));break}}return o};
const libAdjEnd=['','e','en','em','er','es'];

/* ---- Jerman ---- */
function libDeNoun(raw){const o=new Set(),w0=libC1(raw).replace(/^(?:(?:der|die|das)(?:\/(?:der|die|das))*)\s+/i,'');
 const pl=((typeof DX!='undefined'&&DX&&DX.n[raw])||'').replace(/^die\s+/i,'');
 for(const w of w0.split(/\s*\/\s*/)){const l=libLow(w);if(!l)continue;[l,l+'s',l+'es',l+'n',l+'en'].forEach(x=>o.add(x))}
 for(const p of pl.split(/\s*\/\s*/)){const l=libLow(libC1(p));if(l){o.add(l);if(!/[ns]$/.test(l))o.add(l+'n')}}
 return o}
function libDeVerb(raw){const o=new Set(),w=libLow(libC1(raw).replace(/^sich\s+/i,'')).trim();if(!w||/\s/.test(w))return o;
 const info=((typeof DX!='undefined'&&DX&&DX.v[raw])||'').split(' · ').map(x=>x.trim()),stemOf=x=>/(?:ern|eln)$/.test(x)?x.slice(0,-1):/en$/.test(x)?x.slice(0,-2):x.replace(/n$/,'');
 const reg=(st,P)=>{const pre=P||'';[ 'e','st','t','en','et','est','n','te','test','ten','tet','ete','etest','eten','etet'].forEach(s=>o.add(st+s));
  o.add(pre+'ge'+st+'t');o.add(pre+'ge'+st+'et');o.add(pre+'ge'+st+'en');o.add(pre+'ge'+st+'te')};
 o.add(w);reg(stemOf(w));
 let part='';
 if(info.length>=2&&info[0]){const p3=info[0].split(/\s+/),pr=info[1].split(/\s+/),pp=(info[2]||'').split(/\s+/),h3=p3[0],hr=pr[0],ppw=pp[pp.length-1];
  part=p3.length>1?p3[p3.length-1]:'';
  [h3,h3+'st',hr,hr+'st',hr+'en',hr+'t',hr+'e'].forEach(x=>o.add(libLow(x)));
  if(part&&w.startsWith(libLow(part))){const sp=o.sep=new Map();[h3,h3+'st',hr,hr+'st',hr+'en',hr+'t',hr+'e'].forEach(x=>sp.set(libLow(x),libLow(part)))}
  if(ppw&&!/^(?:hat|ist|haben|sein)$/.test(ppw)){const q=libLow(ppw);[q,q+'e',q+'en',q+'er',q+'em',q+'es'].forEach(x=>o.add(x))}
  if(part&&w.startsWith(part)){const P=libLow(part),h=libLow(h3),r=libLow(hr);[P+h,P+r,P+r+'en',P+h+'st'].forEach(x=>o.add(x));const base=w.slice(P.length);o.add(P+'zu'+base);reg(stemOf(base),P)}}
 else{const pf=libPfx('de',w);if(pf){const base=w.slice(pf.length);reg(stemOf(base),pf);o.add(pf+'zu'+base);const fin=libEnd(stemOf(base),['e','st','t','en','et','est','te','test','ten','tet']);fin.forEach(x=>o.add(x));const sp=o.sep=new Map();fin.forEach(x=>sp.set(x,pf))}}
 return o}
function libDeAdj(raw){const o=new Set(),l=libLow(libC1(raw)),bs=[l];if(l.endsWith('e'))bs.push(l.slice(0,-1));
 const all=[];bs.forEach(b=>{all.push(b);libUml(b).forEach(u=>all.push(u))});
 all.forEach(b=>{libAdjEnd.forEach(e=>{o.add(b+e);o.add(b+'er'+e);o.add(b+'st'+e);o.add(b+'est'+e)})});o.add(l);return o}
function libDeSets(raw,pos){const w0=libC1(raw).replace(/^(?:(?:der|die|das)(?:\/(?:der|die|das))*)\s+/i,'').replace(/^sich\s+/i,'');
 const ws=w0.split(' ').filter(Boolean);
 const one=(x,p)=>p=='N'?libDeNoun(x):p=='V'?libDeVerb(x):p=='A'?libDeAdj(x):new Set([libLow(libC1(x))]);
 if(ws.length<=1)return[one(raw,pos)];
 const sets=ws.slice(0,-1).map(x=>{const l=libLow(x),s=new Set([l]);libAdjEnd.concat(['s','n','t','te','st']).forEach(e=>s.add(l+e));return s});
 const head=ws[ws.length-1];sets.push(pos=='V'?libDeVerb(head):pos=='N'?libDeNoun(head):one(head,pos));return sets}

/* ---- Belanda ---- */
const libNlFix=s=>{const o=new Set([s]);const m=s.match(/^(.*[^aeiou])([aeiou])([^aeiou])$/);if(m)o.add(m[1]+m[2]+m[2]+m[3]);if(/v$/.test(s))o.add(s.slice(0,-1)+'f');if(/z$/.test(s))o.add(s.slice(0,-1)+'s');return[...o]};
function libNlNoun(raw){const o=new Set(),w0=libC1(raw).replace(/^(?:(?:de|het)(?:\/(?:de|het))*)\s+/i,'').replace(/'/g,''),pl=((typeof DXN!='undefined'&&DXN&&DXN.n[raw])||'').replace(/^(?:de|het)\s+/i,'').replace(/'/g,'');
 for(const w of w0.split(/\s*\/\s*/)){const l=libLow(w);if(!l)continue;[l,l+'s',l+'je',l+'tje',l+'pje',l+'etje',l+'jes',l+'tjes'].forEach(x=>o.add(x))}
 for(const p of pl.split(/\s*\/\s*/)){const l=libLow(libC1(p));if(l)o.add(l)}return o}
function libNlVerb(raw){const o=new Set(),w=libLow(libC1(raw).replace(/^zich\s+/i,'')).trim();if(!w||/\s/.test(w))return o;
 const info=((typeof DXN!='undefined'&&DXN&&DXN.v[raw])||'').split(' · ').map(x=>x.trim());
 const reg=(inf,P)=>{const pre=P||'',base=/en$/.test(inf)?inf.slice(0,-2):inf.replace(/n$/,'');
  for(const st of libNlFix(base)){[st,st+'t',st+'en',st+'te',st+'de',st+'ten',st+'den'].forEach(x=>o.add(pre+x));
   const nge=/^(?:be|ge|her|ont|ver|er)/.test(inf)&&!P;
   [nge?'':'ge'].forEach(g=>{o.add(pre+g+st+'t');o.add(pre+g+st+'d');o.add(pre+g+st+'te')})}
  o.add(pre+inf)};
 o.add(w);reg(w);
 let part='';
 if(info.length>=2&&info[0]){const p3=info[0].split(/\s+/),pr=info[1].split(/\s+/),pp=(info[2]||'').split(/\s+/),h3=libLow(p3[0]),hr=libLow(pr[0]),ppw=libLow(pp[pp.length-1]);
  part=p3.length>1?libLow(p3[p3.length-1]):'';
  const st=[h3];if(/t$/.test(h3))st.push(h3.slice(0,-1));
  st.forEach(s=>{o.add(s);o.add(s+'t');o.add(s+'en')});o.add(hr);o.add(hr+(/e$/.test(hr)?'n':'en'));
  if(part&&w.startsWith(part)){const sp=o.sep=new Map();st.forEach(s=>[s,s+'t',s+'en'].forEach(x=>sp.set(x,part)));[hr,hr+(/e$/.test(hr)?'n':'en')].forEach(x=>sp.set(x,part))}
  if(ppw&&!/^(?:heeft|is|hebben|zijn)$/.test(ppw)){o.add(ppw);o.add(ppw+'e')}
  if(part&&w.startsWith(part)){const base=w.slice(part.length);st.forEach(s=>{o.add(part+s);o.add(part+s+'t')});o.add(part+hr);o.add(part+hr+(/e$/.test(hr)?'n':'en'));reg(base,part)}}
 else{const pf=libPfx('nl',w);if(pf){const base=w.slice(pf.length);reg(base,pf);const sp=o.sep=new Map();/* bentuk finit tanpa awalan: «gooi … weg» */const b0=base.replace(/en$/,'').replace(/n$/,'');for(const st of libNlFix(b0))[st,st+'t',st+'en',st+'te',st+'de',st+'ten',st+'den'].forEach(x=>{o.add(x);sp.set(x,pf)})}}
 return o}
function libNlAdj(raw){const o=new Set(),l=libLow(libC1(raw)),cmp=((typeof DXN!='undefined'&&DXN&&DXN.a[raw])||'').toLowerCase();
 const bs=new Set([l]);let m=l.match(/^(.*[^aeiou])([aeiou])\2([^aeiou])$/);if(m)bs.add(m[1]+m[2]+m[3]);if(/f$/.test(l))bs.add(l.slice(0,-1)+'v');if(/s$/.test(l))bs.add(l.slice(0,-1)+'z');
 bs.forEach(b=>{[b,b+'e',b+'er',b+'ere',b+'st',b+'ste'].forEach(x=>o.add(x))});o.add(l);o.add(l+'e');o.add(l+'er');o.add(l+'st');if(cmp){o.add(cmp);o.add(cmp+'e')}return o}
function libNlSets(raw,pos){const w0=libC1(raw).replace(/^(?:(?:de|het)(?:\/(?:de|het))*)\s+/i,'').replace(/^zich\s+/i,'');const ws=w0.split(' ').filter(Boolean);
 const one=(x,p)=>p=='N'?libNlNoun(x):p=='V'?libNlVerb(x):p=='A'?libNlAdj(x):new Set([libLow(libC1(x))]);
 if(ws.length<=1)return[one(raw,pos)];
 const sets=ws.slice(0,-1).map(x=>{const l=libLow(x),s=new Set([l]);['e','en','er','s','t','te','de'].forEach(e=>s.add(l+e));return s});
 const head=ws[ws.length-1];sets.push(pos=='V'?libNlVerb(head):pos=='N'?libNlNoun(head):one(head,pos));return sets}

/* ---- Inggris (v7.6): bentuk kata dari tabel DXE + aturan reguler; kata kerja frasal dicocokkan per kalimat (urutan bebas, mis. pick it up) ---- */
const libEnDx=(k,raw)=>((typeof DXE!='undefined'&&DXE&&DXE[k]&&DXE[k][raw])||'');
function libEnGen(w){const o=new Set([w]),e=/e$/.test(w),y=/[^aeiou]y$/.test(w),st=w.slice(0,-1);o.add(w+'s');o.add(w+'es');
  if(e){o.add(w+'d');o.add(st+'ing');o.add(w+'r');o.add(w+'st')}else{o.add(w+'ed');o.add(w+'ing');o.add(w+'er');o.add(w+'est')}
  if(y){o.add(st+'ies');o.add(st+'ied');o.add(st+'ier');o.add(st+'iest');o.add(st+'ying')}
  if(/[^aeiou][aeiou][^aeiouwxy]$/.test(w)){const d=w+w.slice(-1);['ed','ing','er','est','es'].forEach(x=>o.add(d+x))}return o}
const libEnForms=(raw,k,strip)=>{const o=new Set(),f=libEnDx(k,raw);if(!f||/^(?:tak terhitung|selalu jamak)/.test(f))return o;
  for(let x of f.split(' · ')){x=libLow(x).replace(/^(?:more|most)\s+/,'');if(strip)x=x.split(' ')[0];for(const y of x.split('/'))if(y.trim())o.add(y.trim())}return o};
function libEnNoun(raw){const o=new Set(),w=libLow(libC1(raw)).replace(/'/g,'');if(!w||/\s/.test(w))return o;
  libEnGen(w).forEach(x=>{if(/s$/.test(x)||x==w)o.add(x)});libEnForms(raw,'n').forEach(x=>o.add(x.replace(/'/g,'')));
  if(/^(?:tak terhitung)/.test(libEnDx('n',raw)))o.delete(w+'s');return o}
function libEnVerb(raw){const o=new Set(),w=libLow(libC1(raw)).trim();if(!w)return o;const h=w.split(' ')[0];
  libEnGen(h).forEach(x=>{if(!/(?:er|est|r|st)$/.test(x)||x==h)o.add(x)});libEnForms(raw,'v',true).forEach(x=>o.add(x));
  if(h=='be'){['am','is','are','was','were','been','being',"'m","'s","'re"].forEach(x=>o.add(x))}
  if(h=='have'){['has','had','having']}
  return o}
function libEnAdj(raw){const o=new Set(),w=libLow(libC1(raw));if(!w||/\s/.test(w))return o;o.add(w);
  const f=libEnDx('a',raw);if(f)f.split(' · ').forEach(x=>{x=libLow(x);if(!/^more|^most/.test(x))o.add(x.trim())});
  if(!/^more|^most/.test(f)&&!f){libEnGen(w).forEach(x=>{if(/(?:er|est)$/.test(x))o.add(x)})}
  const e=/e$/.test(w);if(e){o.add(w+'r');o.add(w+'st')}if(/[^aeiou]y$/.test(w)){o.add(w.slice(0,-1)+'ier');o.add(w.slice(0,-1)+'iest')}
  if(/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w)){o.add(w+w.slice(-1)+'er');o.add(w+w.slice(-1)+'est')}return o}
function libEnSets(raw,pos){const w0=libLow(libC1(raw)).replace(/^to\s+/,'').replace(/\s*\/\s*/g,' / ');
  if(/\s\/\s/.test(w0)){const m=new Set();w0.split(' / ').forEach(x=>{const r=libEnSets(x.trim(),pos);if(r.length==1)r[0].forEach(y=>m.add(y))});return[m]}
  const ws=w0.split(' ').filter(Boolean);
  const one=(x,p)=>p=='N'?libEnNoun(x):p=='V'?libEnVerb(x):p=='A'?libEnAdj(x):new Set([libLow(libC1(x)).replace(/'/g,"'")]);
  if(ws.length<=1)return[one(raw,pos)];
  if(pos=='V'){const sets=[libEnVerb(raw)];for(const x of ws.slice(1))if(!/^(?:sb|sth|somebody|something|one|someone|oneself|your|one's|my|his|her|their|our|a|an|the)$/.test(x)&&!/^\(.*\)$/.test(x))sets.push(new Set([x]));return sets}
  const head=ws.length>2&&/^(?:cup|piece|bit|glass|bottle|lot|kind|sort|type|pair)$/.test(ws[0])?ws[0]:ws[ws.length-1];
  const sets=ws.slice(0,-1).map(x=>new Set([libLow(x)]));sets.push(pos=='N'?libEnNoun(head):pos=='A'?libEnAdj(head):new Set([libLow(head)]));return sets}

/* ---- Esperanto ---- */
const LIBEO_P=new Set(['mi','ni','vi','li','ŝi','ĝi','ili','oni','si','ci']);
function libEo(raw,pos){const o=new Set(),w=libLow(libC1(raw)).replace(/\s+/g,'');if(!w)return[o];
 o.add(w);
 if(LIBEO_P.has(w)){['n','a','aj','an','ajn'].forEach(e=>o.add(w+e));return[o]}
 if(/^(?:ki|ti|i|ĉi|neni)(?:u|a)$/.test(w)){['j','n','jn'].forEach(e=>o.add(w+e));return[o]}
 if(/^(?:ki|ti|i|ĉi|neni)o$/.test(w)){o.add(w+'n');return[o]}
 if(pos!='O'||/^[\p{L}]+[oai]$/u.test(w)&&w.length>=4){
  if(/[oaei]$/.test(w)&&w.length>=3){const r=w.slice(0,-1);
   ['o','oj','on','ojn','a','aj','an','ajn','e','en','i','as','is','os','us','u'].forEach(e=>o.add(r+e));
   for(const p of['ant','int','ont','at','it','ot'])['a','aj','an','ajn','o','oj','on','ojn','e','en'].forEach(e=>o.add(r+p+e))}}
 return[o]}

/* ---- Mandarin & Jepang (tanpa spasi: substring) ---- */
const libEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function libZhF(entries){const pats=new Set(),co=[];
 for(const e of entries){const raw=String(e[0]||'');for(let alt of raw.split(/\s*[\/、]\s*/)){alt=alt.replace(/\([^)]*\)|（[^）]*）/g,'').replace(/\s+/g,'').trim();if(!alt)continue;
  const parts=alt.split(/[…~～—]+|\.{2,}/).filter(Boolean);if(parts.length>1)co.push(parts);else if(parts[0])pats.add(parts[0])}}
 const f={k:'sub'};if(pats.size)f.re=new RegExp([...pats].sort((a,b)=>b.length-a.length).map(libEsc).join('|'),'g');if(co.length)f.co=co;return f}
const LIBROW={'る':'るりらっれろまなたてよさず','う':'うわいっえお','く':'くかきいけこ','ぐ':'ぐがぎいげご','す':'すさしせそ','つ':'つたちってと','ぬ':'ぬなにんねの','ぶ':'ぶばびんべぼ','む':'むまみんめも'};
/* romaji Hepburn -> hiragana (untuk mencocokkan teks yang ditulis dengan kana) */
const LIBKA={a:'あ',i:'い',u:'う',e:'え',o:'お',ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ',sa:'さ',si:'し',shi:'し',su:'す',se:'せ',so:'そ',ta:'た',ti:'ち',chi:'ち',tu:'つ',tsu:'つ',te:'て',to:'と',na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',ha:'は',hi:'ひ',hu:'ふ',fu:'ふ',he:'へ',ho:'ほ',ma:'ま',mi:'み',mu:'む',me:'め',mo:'も',ya:'や',yu:'ゆ',yo:'よ',ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ',wa:'わ',wo:'を',ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',za:'ざ',zi:'じ',ji:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',da:'だ',di:'ぢ',du:'づ',de:'で',do:'ど',ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ',pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
 kya:'きゃ',kyu:'きゅ',kyo:'きょ',sha:'しゃ',shu:'しゅ',sho:'しょ',sya:'しゃ',syu:'しゅ',syo:'しょ',cha:'ちゃ',chu:'ちゅ',cho:'ちょ',tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',nya:'にゃ',nyu:'にゅ',nyo:'にょ',hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ',mya:'みゃ',myu:'みゅ',myo:'みょ',rya:'りゃ',ryu:'りゅ',ryo:'りょ',gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',ja:'じゃ',ju:'じゅ',jo:'じょ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',zya:'じゃ',zyu:'じゅ',zyo:'じょ',bya:'びゃ',byu:'びゅ',byo:'びょ',pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',ti2:'てぃ',wi:'うぃ',we:'うぇ'};
function libRomaji2Kana(r){r=String(r||'').toLowerCase().replace(/[^a-zāīūēō'\- ]/g,'');if(!r.trim())return[];
 const vars=[[r]];let res=[r];
 if(/[āīūēō]/.test(r)){res=[''];for(const ch of r){const m={ā:['aa'],ī:['ii'],ū:['uu'],ē:['ee','ei'],ō:['ou','oo']}[ch];if(m){const n=[];res.forEach(x=>m.forEach(y=>n.push(x+y)));res=n.slice(0,8)}else res=res.map(x=>x+ch)}}
 const out=[];for(const s0 of res){const s=s0.replace(/[\s\-]/g,'');let k='',i=0,bad=0;
  while(i<s.length){const c=s[i];
   if(c=="'"){i++;continue}
   if(c=='n'&&(i+1==s.length||!/[aiueoy]/.test(s[i+1]))){k+='ん';i+=(s[i+1]=="'"?2:1);continue}
   if(i+1<s.length&&c==s[i+1]&&/[kstpcgzdbfhjmrw]/.test(c)){k+='っ';i++;continue}
   if(c=='t'&&s[i+1]=='c'&&s[i+2]=='h'){k+='っ';i++;continue}
   let hit=0;for(const L of[3,2,1]){const sub=s.substr(i,L);if(LIBKA[sub]){k+=LIBKA[sub];i+=L;hit=1;break}}
   if(!hit){bad=1;break}}
  if(!bad&&k)out.push(k)}
 return[...new Set(out)]}
function libJaPats(base,pos){const P=new Set(),add=x=>x&&P.add(libEsc(x));
 if(!base)return P;add(base);const last=base.slice(-1),stem=base.slice(0,-1),kanaOnly=!/[㐀-鿿]/.test(base);
 if(pos=='V'){
  if(base.length>2&&/する$/.test(base)){const s=base.slice(0,-2);if(s.length>=(kanaOnly?2:1))add(s)}
  else if(base=='する')['する','します','しません','しない','した','して','しよう','しろ','すれば','させ','され','しな','しま'].forEach(add);
  else if(base=='来る'||base=='くる'){(base=='来る'?['来る','来ます','来ません','来ない','来た','来て','来よう','来れ','来い','来られ','来させ','来な','来ま']:['くる','きます','きません','こない','きた','きて','こよう','こい','くれば','こられ','こさせ','きな']).forEach(add)}
  else if(base=='ある'||base=='有る'||base=='在る'){[base,base.slice(0,-1)+'ります',base.slice(0,-1)+'りません',base.slice(0,-1)+'った',base.slice(0,-1)+'って',base.slice(0,-1)+'れば'].forEach(add)}
  else if(LIBROW[last]&&stem.length>=1){let row=LIBROW[last];if(/(^|[てにへ])(行く|いく)$/.test(base))row+='っ';
   if(stem.length>=2||!kanaOnly)P.add(libEsc(stem)+'['+row+']');else{['ます','ません','ました','ない','なかった','た','て'].forEach(s=>add(stem+s))}}}
 else if(pos=='A'&&last=='い'&&base.length>=2){
  if(base=='いい'||base=='よい'){['いい','よい','よく','よかっ','よければ','よさ'].forEach(add)}
  else if(stem.length>=1)P.add(libEsc(stem)+'[いくかけさそ]')}
 return P}
function libJaF(entries,pos){const P=new Set(),co=[];
 for(const e of entries){const raw=String(e[0]||'');
  const kana=libRomaji2Kana(e[1]||'');
  for(let alt of raw.split(/\s*[\/、]\s*/)){alt=alt.replace(/\([^)]*\)|（[^）]*）/g,'').replace(/\s+/g,'').trim();if(!alt)continue;
   const parts=alt.split(/[…~～〜]+/).filter(Boolean);
   if(parts.length>1&&!/^[~〜～]/.test(alt)&&!/[~〜～]$/.test(alt)){co.push(parts);continue}
   const b=parts.join('');libJaPats(b,pos).forEach(x=>P.add(x))}
  if(kana.length&&/[㐀-鿿]/.test(raw)){kana.forEach(k=>{if(k.length>=2)libJaPats(k,pos).forEach(x=>P.add(x))})}}
 const f={k:'sub'};if(P.size)f.re=new RegExp([...P].sort((a,b)=>b.length-a.length).join('|'),'g');if(co.length)f.co=co;return f}


/* ---- GRAMMAR: pola literal dari judul/pola (perkiraan terbaik) ---- */
const LIBGSTOP=new Set('kata kerja bantu benda sifat keterangan dan di ke untuk dengan yang orang tunggal jamak akhiran awalan bentuk pola kalimat subjek objek predikat klausa atau dari pada dalam sebagai saat waktu tempat arah sebab akibat nama akar subjekt verb partizip akkusativ dativ genitiv nominativ nebensatz hauptsatz imperfectum perfectum'.split(' '));
const libCjkRuns=t=>String(t).replace(/\([^)]*\)|（[^）]*）/g,' ').match(/[぀-ヿ㐀-鿿々ー]+/g)||[];
const LIBGCAT=new Set(['量词','名词','动词','形容词','副词','代词','数词','助词','介词','连词','主语','谓语','宾语','补语','状语','定语','疑问代词','人称代词','名量词','动量词','数量短语','陈述句','疑问句','祈使句','感叹句','时间词','方位词','名詞','動詞','形容詞','副詞','助詞','他動詞','自動詞','主語','述語','目的語','連体詞','接続詞','形容動詞','助動詞','名詞句']);
const LIBJVB=/(する|なる|ある|いる|くる|できる|みる|おく|しまう|くれる|あげる|もらう|やる|すぎる|[行い]く)$/;
const LIBPT=/^[のがをにはもでとへ]$/;
function libJaRun(r,before,sibNoRun,j,n){let run=r;
 if(/^(.)\1/.test(run)&&run.length>2)run=run.slice(1);
 if(j==0&&/^[のがで]/.test(run)&&run.length>=4)run=run.slice(1);
 if(/(?:だ|です)$/.test(run)&&run.length>=3)run=run.replace(/(?:だ|です)$/,'');
 const te=!sibNoRun&&!/^[てで]/.test(run)&&/(?:\bV|Sifat|Adj)[-‑ ]?(?:te|て)(?:\s*\([^)]*\))?\s*\+?\s*$/i.test(before),vm=/(^|[\s+(])V[-‑ ]/.test(before);
 let src=libEsc(run);
 if(/する$/.test(run)&&run.length>=3){src=libEsc(run.slice(0,-2))+'[すしさせ]'}
 else if(run.length>=2&&LIBROW[run.slice(-1)]&&(vm||te||LIBJVB.test(run)||(/[㐀-鿿]/.test(run)&&run.length>=3))&&!/(?:ます|ませ|です)$/.test(run)){
  if(run.length==2&&!/[㐀-鿿]/.test(run)&&run!='くる'&&run!='あげる')src=libEsc(run[0])+'['+LIBROW[run[1]]+']';
  else{const P=libJaPats(run,'V');if(P.size)src='(?:'+[...P].sort((x,y)=>y.length-x.length).join('|')+')'}}
 else if(run.length>=3&&/い$/.test(run)&&/Sifat|Adj|やすい|にくい|づらい/.test(before+run)){const P=libJaPats(run,'A');if(P.size)src='(?:'+[...P].join('|')+')'}
 if(te)src='[てで](?:'+src+')';
 return src}
function libGramF(gid){const g=GK[gid];if(!g)return null;const L=g[1],title=String(g[4]||''),pat=String(g[6]||''),ex=(g[7]||[]).map(e=>String(e).split('\n')[0]);
 if(L=='zh'||L=='ja'){const alts=[];
  const gl=t=>String(t).replace(/\([^)]*\)|（[^）]*）/g,' '),exN=ex.map(e=>e.replace(/\s+/g,''));
  const isCat=r=>LIBGCAT.has(r)||/^[぀-ヿ㐀-鿿]{1,3}形$/.test(r)||(r.length>=3&&/(副词|短语|谓语|定语|状语|补语|主语|宾语|词语|量词|名词|动词|形容词|结构|类型|后缀|复句|副詞|名詞|動詞|形容詞)/.test(r));
  for(const src of[pat,title]){if(alts.length)break;
   if(src===title&&/[A-Za-z]/.test(gl(title)))continue;
   const parts=src.split(/\s*[\/／、;]\s*|\n/),sib=parts.some(x=>!libCjkRuns(x).length);
   for(const a of parts){const g=gl(a),toks=[...g.matchAll(/[぀-ヿ㐀-鿿々ー]+/g)].map(m=>({r:m[0],i:m.index,e:m.index+m[0].length}));
    let ts=toks.filter(t=>!isCat(t.r)&&(src!==title||!exN.length||exN.some(e=>e.includes(t.r))));if(!ts.length)continue;if(L=='ja'&&ts.length>1&&LIBPT.test(ts[0].r))ts=ts.slice(1);
    if(ts.map(t=>t.r).join('').length>12)continue;alts.push({ts,g,toks,sib})}}
  if(!alts.length)return null;const single=new Set(),ord=[];let gen=1;
  for(const {ts,g,toks,sib} of alts){const srcs=ts.map((t,j)=>{if(L!='ja')return libEsc(t.r);const k=toks.indexOf(t),pe=k>0?toks[k-1].e:0;return libJaRun(t.r,g.slice(pe,t.i),sib,j,ts.length)});
   if(ts.length==1&&srcs[0]==libEsc(ts[0].r))single.add(ts[0].r);else ord.push(new RegExp(srcs.join('.{0,15}?'),'g'));if(ts.map(t=>t.r).join('').length>1)gen=0}
  const f={k:'sub'};if(single.size)f.re=new RegExp([...single].sort((a,b)=>b.length-a.length).map(libEsc).join('|'),'g');if(ord.length)f.ord=ord;return{alts:[f],gen}}
 const exT=ex.map(e=>new Set(libTok(e,L))),need=exT.length?Math.max(1,Math.ceil(exT.length*.4)):0,words=new Set(),pre=[],cont=[];
 const ok=w=>w.length>=2&&!LIBGSTOP.has(w)&&!LIBSWS.id.has(w);
 const inEx=w=>!need||exT.filter(t=>t.has(w)).length>=need;
 const take=(src,single)=>{const t=String(src).replace(/\([^)]*\)/g,' ');
  for(const seg of t.split(/[:\/,;+=]|\s[–-]\s|\n/)){const ws=seg.trim().split(/\s+/).filter(Boolean);if(!ws.length)continue;if(single&&ws.length>1)continue;
   for(const w0 of ws){const m=w0.match(/^(-)?([\p{L}]{2,})(-)?$/u);if(!m)continue;const w=libLow(m[2]);if(!ok(w))continue;
    if(m[1]||m[3]){if(m[3]&&!m[1])pre.push(w);else cont.push(w);continue}
    if(!need&&LIBSWS[L]&&LIBSWS[L].has(w))continue;if(inEx(w)&&(need||single||ws.length==1))words.add(w)}}};
 take(pat,!need);take(title,!need);
 const sets=new Set();
 for(const w of words){sets.add(w);
  if(L=='de'&&/en$/.test(w)&&w.length>4)libDeVerb(w).forEach(x=>sets.add(x));
  else if(L=='nl'&&/en$/.test(w)&&w.length>4)libNlVerb(w).forEach(x=>sets.add(x));
  else if(L=='en'&&w.length>2)libEnGen(w).forEach(x=>sets.add(x));
   else if(L=='eo'&&/[aeo]?i$/.test(w)&&w.length>3)libEo(w,'V')[0].forEach(x=>sets.add(x))}
 const alts=[];if(sets.size)alts.push({k:'tok',sets:[sets]});if(pre.length||cont.length)alts.push({k:'aff',pre,cont});
 if(!alts.length&&exT.length>=2){/* tanpa pola eksplisit: tambang kata ciri dari contoh sendiri (kata yang ada di >=60% contoh & jarang di korpus) */
  const D0=libExDF(L),cnt=new Map();exT.forEach(t=>t.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1)));const mn=Math.max(2,Math.ceil(exT.length*.6)),cand=[];
  for(const [w,c] of cnt){if(c<mn||w.length<3||LIBGSTOP.has(w)||LIBSWS.id.has(w)||(LIBSWS[L]&&LIBSWS[L].has(w)))continue;const df=(D0.df.get(w)|0)/D0.n;if(df<=.03)cand.push([df,w])}
  cand.sort((a,b)=>a[0]-b[0]);if(cand.length){const st=new Set(cand.slice(0,6).map(x=>x[1]));[...st].forEach(w=>{if(L=='de'&&/en$/.test(w)&&w.length>4)libDeVerb(w).forEach(x=>st.add(x));else if(L=='nl'&&/en$/.test(w)&&w.length>4)libNlVerb(w).forEach(x=>st.add(x));else if(L=='en'&&w.length>2)libEnGen(w).forEach(x=>st.add(x))});return{alts:[{k:'tok',sets:[st]}],gen:0,mined:1}}}
 const gen=!sets.size&&alts.every(a=>a.k=='aff'&&[...a.pre,...a.cont].every(x=>x.length<=2))?1:0;
 return alts.length?{alts,gen}:null}
const LIBEXDF={};
function libExDF(L){if(LIBEXDF[L])return LIBEXDF[L];const df=new Map();let n=0;for(const g of Object.values(GK)){if(g[1]!=L)continue;for(const e of(g[7]||[])){n++;new Set(libTok(String(e).split('\n')[0],L)).forEach(w=>df.set(w,(df.get(w)|0)+1))}}return LIBEXDF[L]={df,n:Math.max(1,n)}}

/* ---- pembangun utama: kunci kartu "id@bahasa" -> bentuk-bentuk pencarian ---- */
const libFM=new Map();
/* v7.40: mode PER-ENTRI (E=true). Kartu kosakata di SRS = satu entri (kunci ...~N). Sebelumnya bentuk pencarian digabung dari SEMUA entri satu arti, sehingga kartu 吊るす bisa memanggil kalimat 掛ける. */
function libEntOnly(key){if(GK[key])return null;const c=K[base(key)],es=c&&c[3][lang(key)];if(!es||es.length<2)return null;const e=es[ent(key)];return e?[e]:null}
/* fr/es: artikel diabaikan; bentuk tak beraturan diambil dari tabel bentuk (DXF/DXS), bentuk teratur ditambah akhiran */
const LIBRO_SKIP=new Set('je j tu il elle nous vous ils elles yo tú él ella usted nosotros ustedes ellos ellas le la les l un une des el los las me te se m f jamak passé composé futur présent presente pretérito participio'.split(' '));
function libRoSets(raw,pos,L){const X=L=='es'?(typeof DXS!='undefined'?DXS:null):(typeof DXF!='undefined'?DXF:null),k={N:'n',V:'v',A:'a'}[pos];
 let w=libLow(libC1(raw)).replace(/’/g,"'").replace(L=='fr'?/^(?:(?:le|la|les|un|une|des|du|de la|se) |(?:de )?l'|s')/:/^(?:el|la|los|las|un|una|unos|unas) /,'');
 if(L=='es'&&pos=='V')w=w.replace(/([aei]r)se\b/,'$1');
 const ws=w.split(/[\s'\-]+/).filter(Boolean);if(ws.length>1)return ws.map(x=>new Set([x]));
 const o=new Set(ws);if(pos=='N'||pos=='A'){o.add(w+'s');if(L=='es'){if(!/[aeiou]$/.test(w))o.add(w.replace(/z$/,'c').replace(/ó(?=n$)/,'o')+'es')}else if(/al$/.test(w))o.add(w.slice(0,-2)+'aux')}
 const t=k&&X&&X[k]&&X[k][raw];if(t)for(const x of libLow(L=='es'?t:t.replace(/\/[^\/]*\//g,' ')).match(/\p{L}+/gu)||[])if(!LIBRO_SKIP.has(x))o.add(x);
 return[o]}
function libForms(key,E){const ck=E?'E|'+key:key;if(libFM.has(ck))return libFM.get(ck);let F=null;
 if(GK[key]){try{F=libGramF(key)}catch(e){F=null}libFM.set(ck,F);return F}
 try{const b=base(key),L=lang(key),c=K[b],es=(E&&libEntOnly(key))||(c&&c[3][L]);if(es&&es.length){const pos=c[1];
  if(L=='zh')F={alts:[libZhF(es)],rom:libRomR(es,L)};
  else if(L=='ja')F={alts:[libJaF(es,pos)],rom:libRomR(es,L)};
  else{const single=new Set(),alts=[],sep=new Map(),plain=new Set();
   const mk={de:libDeSets,nl:libNlSets,en:libEnSets,eo:libEo,fr:(r,p)=>libRoSets(r,p,'fr'),es:(r,p)=>libRoSets(r,p,'es')}[L]||(BTL.includes(L)?(r,p)=>btSets(r,p,L):null);
   for(const e of es){const sets=mk(e[0],pos);if(sets.length==1){const s0=sets[0];s0.forEach(x=>{single.add(x);if(!(s0.sep&&s0.sep.has(x)))plain.add(x)});if(s0.sep)s0.sep.forEach((p,x)=>{if(!sep.has(x))sep.set(x,p);else if(sep.get(x)!=p)plain.add(x)})}else alts.push({k:'tok',sets})}
   plain.forEach(x=>sep.delete(x));
   if(single.size)alts.unshift({k:'tok',sets:[single],sep:sep.size?sep:null});F={alts}}}}catch(e){F=null}
 libFM.set(ck,F);return F}
/* ---- v7.6: pencocokan lewat baris romaji / pinyin. Batas kata = spasi di baris romanisasi; bacaan kartu (≥4 huruf, nada pinyin dipertahankan) harus cocok persis pada batas kata. Dipakai sebagai tambahan di samping pencocokan aksara asli (hasil = nilai terbesar, tanpa hitung ganda) ---- */
const libRomN=(s,L)=>{let t=String(s).toLowerCase().normalize('NFC');if(L=='ja')t=t.replace(/ā/g,'a').replace(/ī/g,'i').replace(/ū/g,'u').replace(/ē/g,'e').replace(/ō/g,'o').replace(/ou/g,'o').replace(/oo/g,'o').replace(/uu/g,'u').replace(/aa/g,'a').replace(/ii/g,'i');return t};
const libRomT=(s,L)=>libRomN(s,L).match(/\p{L}+/gu)||[];
function libRomB(s,L){const tk=libRomT(s,L);if(!tk.length)return null;const b=new Set([0]);let j='';for(const t of tk){j+=t;b.add(j.length)}return{j,b}}
function libRomR(es,L){const o=new Set();for(const e of es)String(e[1]||'').split(/\s*[\/;,、]\s*/).forEach(v=>{const t=libRomT(v.replace(/\(.*?\)/g,''),L).join('');if(t.length>=4)o.add(t)});return[...o]}
function libRomCount(d,rom){if(!d.rs||!d.rs.some(Boolean))return 0;if(!d.rb)d.rb=d.rs.map(r=>r?libRomB(r,d.L):null);let n=0;
 for(const B of d.rb){if(!B)continue;for(const r of rom){let i=B.j.indexOf(r),ok=false;while(i>=0){if(B.b.has(i)&&B.b.has(i+r.length)){ok=true;break}i=B.j.indexOf(r,i+1)}if(ok){n++;break}}}return n}
/* v7.103: kata kerja TERPISAH (nl/de: opschrijven, aufschreiben). Bentuk finit yang terpisah (schrijf/schrijft/schreef) hanya sah bila partikelnya ada di kalimat yang sama SESUDAH kata kerja dan berada di ujung klausa (. , ; ! ? atau und/en/maar/of…). "schrijft … op het papier" (preposisi) dan "schrift" (nomina) tidak lagi cocok. */
const LIBSEP_END=/^\s*(?:$|[.,;:!?…"”)»]|(?:und|oder|aber|denn|sondern|doch|en|maar|of|want|dan|zu|te)(?![\p{L}]))/iu;
function libSepScan(f,sep){const s=String(f),T=[...s.matchAll(/\p{L}+/gu)].map(m=>({w:libLow(m[0]),a:m.index,b:m.index+m[0].length})),out=[];
 for(let i=0;i<T.length;i++){const p=sep.get(T[i].w);if(p===undefined)continue;
  for(let j=i+1;j<T.length;j++){if(/[.!?;]/.test(s.slice(T[j-1].b,T[j].a)))break;if(T[j].w==p&&LIBSEP_END.test(s.slice(T[j].b))){out.push({v:i,a:T[i].a,b:T[i].b,pa:T[j].a,pb:T[j].b});break}}}
 return out}
function libSepCnt(d,F){let n=0;const S0=F.sets[0],sep=F.sep;for(const [w,c] of d.cnt)if(S0.has(w)&&!sep.has(w))n+=c;for(const s of d.sents)n+=libSepScan(s,sep).length;return n}
const libDocs=new Map();
function libTok(s,L){if(BTL.includes(L))return btW(s,L);let t=libLow(String(s));if(L=='eo')t=t.replace(/([cghjs])x/g,(m,c)=>({c:'ĉ',g:'ĝ',h:'ĥ',j:'ĵ',s:'ŝ'}[c])).replace(/ux/g,'ŭ');return t.match(/\p{L}+/gu)||[]}
function libDoc(it){let d=libDocs.get(it.id);if(d)return d;const L=it.L,sents=[],rs=[],is=[],tgs=[];it.ps.forEach(p=>p.f.forEach((s,k)=>{sents.push(s);const a=p.a!==0;rs.push(a&&p.r?p.r[k]||'':'');is.push(a&&p.i?p.i[k]||'':'');tgs.push(p.tg&&p.tg[k]||null)}));
 d={L,sents,rs,is,tgs,flat:sents.join('').replace(/\s+/g,'')};
 if(L!='ja'&&L!='zh'){const cnt=new Map(),sT=[];sents.forEach(s=>{const tk=libTok(s,L);sT.push(new Set(tk));tk.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1))});d.cnt=cnt;d.sT=sT}
 libDocs.set(it.id,d);return d}
function libCount1(d,F){if(F.k=='aff'){let n=0;for(const [w,c] of d.cnt)if(F.pre.some(p=>w.startsWith(p))||F.cont.some(p=>w.includes(p)))n+=c;return n}
 if(F.k=='sub'){let n=0;if(F.re){F.re.lastIndex=0;const m=d.flat.match(F.re);n+=m?m.length:0}
  if(F.ord)for(const re of F.ord)for(const s of d.sents){re.lastIndex=0;const m=s.replace(/\s+/g,'').match(re);if(m)n+=m.length}
  if(F.co)for(const parts of F.co)for(const s of d.sents){const s2=s.replace(/\s+/g,'');if(parts.every(p=>s2.includes(p)))n++}
  return n}
 if(F.sets.length==1&&F.sep)return libSepCnt(d,F);
 if(F.sets.length==1){let n=0;const S0=F.sets[0];if(S0.size<=d.cnt.size){for(const w of S0)n+=d.cnt.get(w)|0}else{for(const [w,c] of d.cnt)if(S0.has(w))n+=c}return n}
 let n=0;for(const st of d.sT){if(F.sets.every(S0=>{for(const w of S0)if(st.has(w))return true;return false}))n++}return n}
function libCountKey(d,key,E){if(GK[key]&&typeof gmCount=='function')return gmCount(d,key);const F=libForms(key,E);if(!F)return 0;let n=0;for(const a of F.alts)n+=libCount1(d,a);if(F.rom&&F.rom.length)n=Math.max(n,libRomCount(d,F.rom));return n}
const libKeysByL={};
function libKeys(L){if(libKeysByL[L])return libKeysByL[L];const a=[];for(const c of D.C)if(c[3][L]&&c[3][L].length)a.push(ik(c[0],L));return libKeysByL[L]=a}
const libAna=new Map();
function libAnalyze(it){if(libAna.has(it.id))return libAna.get(it.id);const d=libDoc(it),out=[];
 for(const k of libKeys(it.L)){const n=libCountKey(d,k);if(n>0)out.push({k,n})}
 out.sort((a,b)=>b.n-a.n);libAna.set(it.id,out);return out}
const libAnaG=new Map();
function libGKeys(L){return D.G.filter(g=>g[1]==L).map(g=>g[0])}
function libAnalyzeG(it){if(libAnaG.has(it.id))return libAnaG.get(it.id);const d=libDoc(it),out=[];
 for(const k of libGKeys(it.L)){const c=gmCountL(d,k),n=c.n3+c.n2+(S.o.gmMin==1?c.n1:0);if(n>0){const F=libForms(k);out.push({k,n,n3:c.n3,n1:c.n1,gen:F&&F.gen&&!c.n3?1:0,mi:F&&F.mined?1:0})}}out.sort((a,b)=>(b.n3>0)-(a.n3>0)||(a.gen-b.gen)||b.n-a.n);libAnaG.set(it.id,out);return out}
/* hapus teks: langsung, lalu bisa diurungkan di tempat yang sama */
function libHapus(it){const i=S.lib.findIndex(t=>t.id==it.id),x=S.lib[i];if(!x)return;S.lib=S.lib.filter(t=>t.id!=x.id);libForget(x.id);libOpenId='';save();if(typeof render=='function')render();
 rdSnack('Dihapus: '+x.t,'Urungkan',()=>{S.lib.splice(Math.min(i,S.lib.length),0,x);libForget(x.id);save();if(typeof render=='function')render()})}
function libForget(id){libDocs.delete(id);libAna.delete(id);libAnaG.delete(id);if(typeof gmB!='undefined')gmB.n++}
/* status kartu: w = lemah/sedang dipelajari, m = matang/selesai, n = belum dipelajari */
function libSt(k){const g=GK[k]?1:0,s=typeof aiState=='function'?aiState(k,g):null;if(s&&s.t.length)return'w';const c=S.srs[k];if(aiRem(c,g)||S.p[k]==2)return'm';return c&&c.t?'w':S.p[k]==1?'w':'n'}
const LIBSTN={w:'dipelajari / lemah',m:'matang / selesai',n:'belum dipelajari'};
const libOfKey=k=>GK[k]?GK[k][1]:lang(k);
function libLbl(k){if(GK[k]){const g=GK[k];return{w:g[4],r:'',m:'Grammar '+g[2],L:g[1],g:1}}const b=base(k),L=lang(k),c=K[b],e=((c&&c[3][L]||[])[ent(k)])||(c&&c[3][L]||[])[0]||['',''];return{w:e[0],r:e[1]||'',m:c?c[2]:'',L}}

/* ---------------------------------------------------------------------------------------------
   3. TEKS-TO-SPEECH bersama (say() & pemutar): kecepatan 0.5–1.2×, suara pilihan
   --------------------------------------------------------------------------------------------- */
const ttsRate=()=>Math.min(1.2,Math.max(.5,+S.o.ttsr||.9));
/* 9.62.0: pemilihan suara. Kode perangkat bisa fil/tl, zh_CN_#Hans, cmn-CN, atau tiga huruf (spa-MEX). Kanton (zh-HK, yue) tidak pernah dipakai untuk Mandarin.
   Urutan wilayah per bahasa; yang tidak disebut tetap boleh, di belakang. */
const TTSW={zh:['cn','sg','tw'],ja:['jp'],ko:['kr'],de:['de','at','ch'],nl:['nl','be'],en:['us','gb','ca','au'],fr:['fr','ca','be','ch'],es:['mx','us','419','co','es'],pt:['br','pt'],ru:['ru'],tr:['tr'],tl:['ph'],ar:['sa','001','ae','eg'],eo:[],id:['id'],it:['it']},
 TTSA={cmn:'zh',zho:'zh',chi:'zh',jpn:'ja',kor:'ko',deu:'de',ger:'de',nld:'nl',dut:'nl',eng:'en',fra:'fr',fre:'fr',spa:'es',por:'pt',rus:'ru',tur:'tr',fil:'tl',tgl:'tl',ara:'ar',arb:'ar',epo:'eo',ind:'id',in:'id',ita:'it'},
 TTSN={chn:'cn',twn:'tw',hkg:'hk',jpn:'jp',kor:'kr',deu:'de',nld:'nl',usa:'us',gbr:'gb',fra:'fr',mex:'mx',esp:'es',bra:'br',prt:'pt',rus:'ru',tur:'tr',phl:'ph',sau:'sa',egy:'eg',are:'ae',idn:'id',ita:'it'},
 /* suara lelucon dan suara robot lama bawaan Apple; hanya dipakai bila tidak ada yang lain */
 TTSX=/^(?:albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|deranged|hysterical|pipe organ|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function ttsKode(c){const a=String(c||'').toLowerCase().split(/[-_]/),b=TTSA[a[0]]||a[0],w=a.slice(1).find(x=>/^(?:[a-z]{2,3}|\d{3})$/.test(x))||'';return[b,TTSN[w]||w]}
function ttsNilai(v,l){const w=ttsKode(v.lang)[1],U=TTSW[l]||[],i=U.indexOf(w),n=String(v.name||'');return(i<0?(w?60:5):i*10)+(TTSX.test(n)?200:0)-(/enhanced|premium|natural|neural/i.test(n)?4:0)-(v.default?2:0)+(v.localService===false&&typeof navigator!='undefined'&&navigator.onLine===false?100:0)}
const ttsSemua=l=>(typeof VZ!='undefined'?VZ:[]).filter(v=>{const[b,w]=ttsKode(v.lang);return b==l&&!(l=='zh'&&(w=='hk'||w=='mo'))}).map((v,i)=>[ttsNilai(v,l),i,v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
function ttsVoices(l){const a=ttsSemua(l);const b=a.length||l!='eo'?a:ttsSemua('it');return typeof svGabung=='function'?svGabung(l,b):b}
function ttsVoice(l){const code=TL[l];if(!code)return{v:null,lc:''};
 const pref=(S.o.lpV||{})[l],v=pref&&ttsVoices(l).find(x=>x.voiceURI==pref)||ttsVoices(l)[0]||null;return{v,lc:l=='eo'&&!v?'it-IT':code}}
/* Esperanto tanpa suara Esperanto dibaca suara Italia: ejaannya disesuaikan supaya ĉ ĝ ŝ c k j berbunyi benar */
function ttsEoIt(t){const M={'ĉ':['c','ci'],'ĝ':['g','gi'],'ĵ':['g','gi'],'ŝ':['sc','sci'],c:['z','z'],k:['ch','c'],g:['gh','g'],'ĥ':['ch','c'],j:['i','i'],'ŭ':['u','u']};
 return String(t).replace(/[ĉĝĵŝckgĥjŭĈĜĴŜCKGĤJŬ]/g,(h,i,s)=>{const r=M[h.toLowerCase()],e=/[eij]/i.test(s[i+1]||''),x=r[e?0:1],y=x.length>1&&x.slice(-1)=='i'&&!/[aou]/i.test(s[i+1]||'')?x.slice(0,-1):x;return h!=h.toLowerCase()?y[0].toUpperCase()+y.slice(1):y})}
const ttsIt=(t,l,r)=>l=='eo'&&r&&ttsKode(r.v?r.v.lang:r.lc)[0]=='it'?ttsEoIt(t):t;
/* tanda kamus tidak ikut dibacakan: «begegnen (+ D.)» → begegnen, «der/die Leiter/in» → der Leiter, die Leiterin, «(お)酒» → お酒, «为（介）» → 为 */
function ttsTanda(t,L){let s=String(t).replace(/\u0301/g,'').replace(/[²³¹○]/g,'');
 if(L=='de'){s=s.replace(/\bsich etw\.(?=\s|$)/g,'sich etwas').replace(/\betw\.(?=\s|$)/g,'etwas').replace(/\bjdm\.(?=\s|$)/g,'jemandem').replace(/\bjdn\.(?=\s|$)/g,'jemanden').replace(/\s*\/\s*(?:an|mit) \+ [ADG]\b\.?/g,'').replace(/\s*\+ [ADG]\b\.?/g,'').replace(/\bz\. ?B\./g,'zum Beispiel').replace(/^usw\.$/,'und so weiter').replace(/^d\. ?h\.$/,'das heißt').replace(/^ca\.$/,'circa').replace(/^vgl\.$/,'vergleiche').replace(/^sogen\.$/,'sogenannt').replace(/^Bd\.$/,'Band').replace(/^Aufl\.$/,'Auflage').replace(/^Co\.$/,'Co');
  s=s.replace(/^der\/die der\//,'der/die ').replace(/^der\/die (\S+)\/in$/,'der $1, die $1in').replace(/^der\/die ([^\s/()]+)\/([^\s/()]+)$/,'der $1, die $2').replace(/^der\/die (?:der\/)?([^\s/()]+)(?:\(r\))?$/,'der $1, die $1').replace(/^(\S+)~ (?:-?e[rs]?~? ?)+(?:-?e?s)?$/,'$1')}
 if(L=='ja')s=s.replace(/\s*[（(][＝=~〜～％%][^（）()]*[）)]/g,'');
 if(!/[.!?。！？؟]$/.test(s.replace(/(?:\.\.\.|…)$/,''))){/* hanya kata dan frasa; kalimat dibiarkan */
  if(L=='zh')s=s.replace(/（[^（）]*）$/,'');
  s=s.replace(/\s+\((?!ein\))[^()]*[\s.=≠][^()]*\)$/,'').replace(/\s*\([^()]*[+=≠][^()]*\)/g,'');if(!/^(?:ja|zh|ko)$/.test(L))s=s.replace(/\s+\([^()]*\)$/,'');
  s=s.replace(/\s*[=≠＝]\s.*$/,'')}
 s=s.replace(/-\)(\p{L})/gu,(m,a)=>')'+a.toLowerCase()).replace(/-\)/g,')');if(L=='ja'||L=='zh'||L=='ko'||!/[.!?]$/.test(s))s=s.replace(/[()（）]/g,'');
 s=s.replace(/([^\d\s])\s*\/\s*(?=[^\d\s])/g,(m,a,i,z)=>/km$/i.test(z.slice(0,i+1))?m:a+(L=='ja'||L=='zh'?'、':', ')).replace(/[~〜～]\s*(?=\S)/g,(m,i)=>i&&!/^(?:ja|zh|ko)$/.test(L)?', ':'').replace(/[~〜～]/g,'').replace(/\s*(?:\.\.\.|…)\s*(?=\S)/g,(m,i)=>i?(L=='ja'||L=='zh'?'，':', '):'').replace(/(?:\.\.\.|…)$/,'');
 if(L!='ru')s=s.replace(/^-(?=\p{L})|(\p{L})-(?=$|,|、)/gu,'$1');return s.replace(/\s+/g,' ').replace(/\s*\/\s*$/,'').trim()}
const ttsUcap=(t,L,r)=>ttsIt(ttsTanda(ttsClean(t,L),L),L,r)||String(t);
/* ---------- cek suara: semua bahasa sekaligus, di Lainnya → Pengaturan ---------- */
const TTSC={zh:'你好，我在学中文。',ja:'こんにちは。日本語を勉強しています。',ko:'안녕하세요. 한국어를 공부해요.',de:'Guten Tag! Ich lerne Deutsch.',nl:'Goedendag! Ik leer Nederlands.',en:'Hello! I am learning English.',fr:'Bonjour ! J’apprends le français.',es:'¡Hola! Estoy aprendiendo español.',pt:'Olá! Estou aprendendo português.',ru:'Здравствуйте! Я учу русский язык.',tr:'Merhaba! Türkçe öğreniyorum.',tl:'Kumusta! Nag-aaral ako ng Tagalog.',ar:'مَرْحَبًا! أَنَا أَتَعَلَّمُ العَرَبِيَّةَ.',eo:'Saluton! Mi lernas Esperanton ĉiutage.'};
const ttsKet=l=>{const r=ttsVoice(l);if(!r.v)return VZ.length?[0,'Belum terpasang']:[2,'Suara HP; ketuk untuk mencoba'];if(r.v.vx)return[1,'Suara Vortaro'];const[b,w]=ttsKode(r.v.lang);return l=='eo'&&b=='it'?[2,'Dibantu suara Italia, hanya mendekati']:[1,r.v.name+(w?' ('+w.toUpperCase()+')':'')]};
function ttsCekIsi(){const ak=typeof aktifLg=='function'?aktifLg():[],U=Object.keys(TTSC).sort((a,b)=>ak.includes(b)-ak.includes(a)),k=U.filter(l=>!ttsKet(l)[0]);
 return`<div class=nyh><h2 id=nyj>Cek suara</h2><button type=button data-ny=tutup aria-label=Tutup><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${typeof svIsi=='function'?`<div id=svk class=svk>${svIsi()}</div>`:''}<p class=nyc>Ketuk bahasa untuk mendengar contohnya.</p>${U.map(l=>{const[s,t]=ttsKet(l);return`<button type=button class="tck${s?'':' tk0'}" data-tck=${l}><span><b>${esc(libNm(l))}</b><small>${esc(t)}</small></span><i>${s==1?'✓':s?'~':'✕'}</i></button>${typeof svGanti=='function'?`<button type=button class=tcg data-svg=${l}${svGanti(l)?'':' hidden'}>${svGanti(l)}</button>`:''}`}).join('')}${k.length?`<p class=nyc><b>Atau pakai suara HP.</b> Android: Pengaturan, cari «text-to-speech», pilih mesin Google, lalu Instal data suara. iPhone: Pengaturan, Aksesibilitas, Konten Lisan, Suara. Sesudah itu tutup dan buka lagi Vortaro. Tidak semua HP punya suara untuk semua bahasa.</p>`:''}`}
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-tck]');if(!b)return;const l=b.dataset.tck;if(l=='buka')nyBuka(ttsCekIsi());else say(TTSC[l],l)});
const lpClean=(t,L)=>{let s=ttsClean(t,L).replace(/[~〜*_#`]/g,'').replace(/\s+/g,' ').trim();if(L=='ja'||L=='zh')s=s.replace(/\s+/g,'');return s};

/* ---------------------------------------------------------------------------------------------
   4. TAMBAH TEKS (modal)
   --------------------------------------------------------------------------------------------- */
/* v8.0.0 TEKS TERPADU: Reading + Listening digabung jadi satu jenis 'r' (Teks). Item lama tanpa k / k=='l' ikut jadi Teks (data tidak diubah).
   Flag it.r = sudah dibaca, it.h = sudah didengar tetap terpisah, jadi riwayat lama utuh. 'd' = Dialog. */
const libKind=it=>it&&it.k=='d'?'d':'r';
const LIBKN={r:'Teks',l:'Teks',d:'Dialog',s:'Kalimat'};
const LIBKI={r:'📖',l:'📖',d:'💬',s:'🔤'};
const libSecN=x=>x=='l'?'r':x;
let libAddK='r';
const libPH={
 r:`Judul: [judul] | [arti judul]&#10;&#10;Paragraf 1&#10;[1.1] [kalimat asing]&#10;Romaji: [romaji / pinyin (Jepang & Mandarin)]&#10;Arti: [arti Indonesia]&#10;&#10;[1.2] …`,
 d:`Judul: [judul] | [arti judul]&#10;&#10;[1.1] A: [kalimat asing]&#10;Romaji: [romaji / pinyin (Jepang & Mandarin)]&#10;Arti: [arti Indonesia]&#10;&#10;[1.2] B: …`,
 s:`[1] [kalimat asing]&#10;Romaji: [romaji / pinyin (Jepang & Mandarin)]&#10;Arti: [arti Indonesia]&#10;&#10;[2] …&#10;&#10;Atau satu baris per kalimat:&#10;kalimat asing | romaji | arti`};
const libHelp={
 r:'Teks (dibaca dan didengar): tempel hasil Kelas AI → tab Teks. Format apa pun dikenali, termasuk blok === TEKS === / ROMAJI / TERJEMAHAN: kalimat asing, romanisasi, dan arti dipisahkan otomatis per bahasa (suara hanya membacakan bahasa asing). Format dari Kelas AI paling aman karena tiap kalimat bernomor [1.1].',
 d:'Dialog: tempel hasil Kelas AI → tab Dialog (tiap baris “[1.1] A: …” + romanisasi + arti). Penutur dikenali dari awalan A: / B:.',
 s:'Kalimat: tempel BANYAK kalimat sekaligus (hasil Kelas AI → tab Kalimat, atau tulis sendiri). Tiap kalimat disimpan terpisah. Dikenali: kelompok [1] [2] …, “asing | romaji | arti”, atau satu kalimat per baris.'};
function libAddOpen(pre,kind){libAddClose();libAddK=libSecN(kind||(typeof S!='undefined'&&S.o&&S.o.libSec)||'r');const m=document.createElement('div');m.id='lbm';m.className='edm';
 m.innerHTML=`<div class=eds role=dialog aria-modal=true aria-label="Tambah teks"><div class=edh><div><b>＋ Tambah ke Pustaka</b><small>Tempel hasil dari ChatGPT / Claude / Gemini</small></div><button class=mini data-lb=close aria-label=Tutup>✕</button></div><div class=edb>`+
 `<div class=aio style="margin-top:8px"><small>Simpan ke</small><div class=chips id=lbK></div></div>`+
 `<label class=edl>Teks<small id=lbH></small><textarea id=lbX rows=11 spellcheck=false>${esc(pre||'')}</textarea></label>`+
 `<button data-lb=paste style="margin:8px 0">📋 Tempel dari clipboard</button><div class=gsub id=lbP style="margin:4px 0 10px"></div>`+
 `<div id=lbPw style="display:none"><label class=edl>Prompt yang dipakai (opsional)<small>Untuk mengecek kartu/grammar mana yang belum masuk di hasil.</small><textarea id=lbPr rows=4 spellcheck=false placeholder="Tempel prompt Kelas AI di sini"></textarea></label><button data-lb=lastpr style="margin:4px 0 8px">Pakai prompt terakhir yang kusalin</button></div>`+
 `<label class=edl id=lbTw>Judul (boleh kosong)<input id=lbT autocomplete=off placeholder="Otomatis dari judul / kalimat pertama"></label>`+
 `<div class=aiopts><label class=edl style="flex:1">Bahasa<select id=lbL><option value="">Otomatis (deteksi)</option>${LIBL.map(l=>`<option value=${l}>${libNm(l)}</option>`).join('')}</select></label>`+
 `<label class=edl style="flex:1" id=lbFw>Format<select id=lbF><option value=auto>Otomatis (disarankan)</option><option value=stk>Kelompok per kalimat [1.1]</option><option value=aud>Blok === (TEKS / ROMAJI / TERJEMAHAN)</option><option value=sen>Per kalimat “Paragraf N” (lama)</option><option value=txt>Teks polos (tanpa terjemahan)</option></select></label></div>`+
 `</div><div class=edf><button data-lb=close>Batal</button><button data-lb=save>Simpan</button><button class=pri data-lb=saveplay id=lbSP></button></div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';libAddKR();libAddPrev()}
function libAddKR(){const k=document.getElementById('lbK');if(!k)return;
 k.innerHTML=['r','d','s'].map(v=>`<button class="chip${libAddK==v?' on':''}" data-lb=tk data-v=${v}>${LIBKI[v]} ${LIBKN[v]}</button>`).join('');
 const h=document.getElementById('lbH');if(h)h.textContent=libHelp[libAddK];const x=document.getElementById('lbX');if(x)x.placeholder=libPH[libAddK].replace(/&#10;/g,'\n');
 const tw=document.getElementById('lbTw'),fw=document.getElementById('lbFw');if(tw)tw.style.display=libAddK=='s'?'none':'';if(fw)fw.style.display=libAddK=='s'?'none':'';
 const sp=document.getElementById('lbSP');if(sp){sp.style.display=libAddK=='s'?'none':'';sp.innerHTML=libAddK=='r'?'Simpan &amp; baca':'Simpan &amp; putar'}}
function libAddClose(){const m=document.getElementById('lbm');if(m)m.remove();if(!document.getElementById('lpm')&&!document.getElementById('aim')&&!document.getElementById('edm'))document.body.style.overflow=''}
function libAddRead(){const g=id=>{const e=document.getElementById(id);return e?e.value:''};return{x:g('lbX'),t:g('lbT'),L:g('lbL'),f:g('lbF')}}
function libAddParse(){const v=libAddRead();if(libAddK=='s')return libParseSents(v.x,{L:v.L});return libParse(v.x,{L:v.L,title:v.t,fmt:v.f,dlg:libAddK=='d'})}
/* v7.29.0 (B5): daftar tag Kelas AI yang gagal masuk, dengan alasan */
function libFailHtml(fl){if(!fl||!fl.length)return'';const M=40,KD={V:'V',K:'K',G:'G','?':'baris'};
 return`<details style="margin-top:6px;font-size:.84rem"><summary style="color:var(--s1)">⚠ ${fl.length} tag gagal masuk (ketuk untuk daftar)</summary>`+
  fl.slice(0,M).map(x=>`<div style="margin:4px 0;padding-left:8px;border-left:2px solid var(--b)">kalimat <b>${esc(x.key)}</b> · ${esc(KD[x.kind]||x.kind)}: <b>${esc(x.name)}</b>${x.surface&&x.surface!=x.name?' → “'+esc(x.surface)+'”':''}<br><small>${esc(x.reason)}</small></div>`).join('')+
  (fl.length>M?`<small>… dan ${fl.length-M} lainnya</small>`:'')+`</details>`}
/* v7.33: laporan kartu/grammar dari prompt yang belum masuk */
function libRepHtml(z){if(!z)return'';const M=40,li=(a,c)=>a.slice(0,M).map(x=>`<div style="margin:4px 0;padding-left:8px;border-left:2px solid ${c}">${x.kind=='G'?'Grammar':'Kata'} <b>${esc(x.name)}</b>${x.gloss?' = '+esc(x.gloss):''}${x.lv?' ['+esc(x.lv)+']':''}<br><small>${esc(x.why)}</small></div>`).join('')+(a.length>M?`<small>… dan ${a.length-M} lainnya</small>`:'');
 const bad=z.miss.length+z.unv.length;
 return `<div style="margin-top:8px;padding:8px 10px;border:1px solid var(--b);border-radius:12px;font-size:.84rem"><b>📋 Laporan prompt</b> · ${z.nS} kalimat · ${z.n} kartu di prompt · <b>${z.ok} masuk</b>${z.unv.length?' · '+z.unv.length+' bertag tapi belum terverifikasi':''} · <b style="color:${z.miss.length?'var(--bad)':'inherit'}">${z.miss.length} belum masuk</b>`+
  (bad?`<details style="margin-top:4px"><summary>Daftar kartu belum masuk / belum terverifikasi</summary>${li(z.miss,'var(--bad)')}${li(z.unv,'var(--s1)')}</details>`:'<br><small>Semua kartu di prompt punya tag di hasil yang ditempel ✓</small>')+`</div>`}
const LIB_REP_MIN=6;
function libAddPrev(){const p=document.getElementById('lbP');if(!p)return;const v=libAddRead();if(!v.x.trim()){p.textContent='Belum ada teks.';libPrBox(0);return}
 const r=libAddParse();if(r.err){p.innerHTML=`<span style="color:var(--bad)">${esc(r.err)}</span>`;return}
 p.innerHTML=libPrevHtml(r,v,libAddK)}
/* v7.107: inti pratinjau dipakai juga panel Kelas AI Pustaka (K = r/l/d/s; pr = teks prompt untuk laporan kartu) */
function libPrevHtml(r,v,libAddK,pr){let p={};
 const wr=(r.warn||[]).length?`<div style="color:var(--s1);margin-top:4px;font-size:.84rem">${r.warn.map(w=>'⚠ '+esc(w)).join('<br>')}</div>`:'';
 const wf=wr+libFailHtml(r.fail);
 if(libAddK=='s'){const rom=r.L=='ja'||r.L=='zh',n=r.sents.length,nr=r.sents.filter(x=>x.r).length,nt=r.sents.filter(x=>x.i).length,dup=r.sents.filter(x=>S.sl.some(y=>y.L==r.L&&y.f==x.f)).length;
  return `Terdeteksi: <b>${libNm(r.L)}</b> · ${n} kalimat · terjemahan ${nt}/${n}`+(rom?` · romanisasi ${nr}/${n}`:'')+(r.tagN?` · <b>${r.tagN}</b> tag grammar/kata kerja ✓`:'')+(dup?` · <b>${dup}</b> sudah ada (dilewati)`:'')+wf+libRepFor(r,v,pr)}
 const ns=r.ps.reduce((a,q)=>a+q.f.length,0),tr=r.ps.some(q=>q.i.length),rom=r.L=='ja'||r.L=='zh',rm=r.ps.some(q=>q.r&&q.r.length),al=r.ps.every(q=>q.a);
 const nr=r.ps.reduce((a,q)=>a+(q.r?q.r.filter(Boolean).length:0),0),nt=r.ps.reduce((a,q)=>a+(q.a?q.i.filter(Boolean).length:q.i.length?q.f.length:0),0);
 const FM={aud:'blok ===',stk:'kelompok [1.1]',sen:'per kalimat',grp:'terkelompok',blk:'paragraf + terjemahan',txt:'teks polos'},dl=libAddK=='d'?(r.ps.some(q=>q.sp)?' · penutur ✓':' · <b>penutur (A:/B:) tidak terbaca</b>'):'';
 return `Terdeteksi: <b>${libNm(r.L)}</b> · format ${FM[r.fmt]||r.fmt} · ${r.ps.length} paragraf · ${ns} kalimat · terjemahan ${tr?(nt==ns||!al?'✓':'✓ '+nt+'/'+ns):'—'}`+
  (rom?` · romanisasi ${rm?(nr==ns?'✓ selaras '+nr+'/'+ns:'⚠ '+nr+'/'+ns):'— (dibuat otomatis, perkiraan)'}`:'')+dl+(tr&&!al?' <small>(sebagian terjemahan per paragraf)</small>':'')+
  (r.tagN?` · <b>${r.tagN}</b> tag grammar/kata kerja ✓`:'')+(r.title?`<br><small>Judul: ${esc(r.title)}</small>`:'')+wf+libRepFor(r,v,pr)}
/* kotak prompt: tampil bila yang ditempel banyak kalimat; laporan dihitung dari prompt itu */
function libPrBox(show){const w=document.getElementById('lbPw');if(w)w.style.display=show?'':'none'}
function libRepFor(r,v,prx){const n=r.sents?r.sents.length:(r.ps||[]).reduce((a,q)=>a+q.f.length,0);if(prx===undefined)libPrBox(n>=LIB_REP_MIN);if(n<LIB_REP_MIN)return'';
 const pr=prx!==undefined?prx:((document.getElementById('lbPr')||{}).value||'');if(!pr.trim())return'<br><small>Tempel prompt yang kamu pakai di kotak “Prompt yang dipakai” untuk melihat kartu/grammar yang belum masuk.</small>';
 try{const z=gmTagReport(r,pr,v.x,r.L);return z?libRepHtml(z):'<br><small>Tidak ada daftar kartu yang dikenali di prompt itu (perlu prompt “Kelas AI · isi Pustaka”).</small>'}catch(e){return''}}
/* v7.9: batas Pustaka dinaikkan (IndexedDB tidak dibatasi 5 MB) */
const LIB_MAX=20000,LIB_SL_MAX=200000;
function libAddSave(play){const r=libAddParse();if(r.err)return toast(r.err);if(typeof rpTolak=='function'){const e=rpTolak(r.L,r);if(e&&!confirm(e+'\n\nTetap simpan sebagai '+rpNm(r.L)+'?'))return}return libSaveR(r,libAddK,play)}
function libSaveR(r,libAddK,play,stay){libAddK=libSecN(libAddK);
 if(libAddK=='s'){let n=0,d=0;const seen=new Set(S.sl.map(x=>x.L+'|'+x.f));
  r.sents.forEach(x=>{const key=r.L+'|'+x.f;if(seen.has(key)){d++;return}seen.add(key);S.sl.unshift({id:libId(),L:r.L,f:x.f,r:x.r||'',i:x.i||'',c:Date.now(),d:0,pb:x.pb||'',...(x.wm?{wm:x.wm}:{}),...(x.tg&&x.tg.length?{tg:x.tg}:{})});n++});
  if(S.sl.length>LIB_SL_MAX)S.sl.length=LIB_SL_MAX;S.o.libSec='s';save();libAddClose();toast(n+' kalimat disimpan di Pustaka → Kalimat'+(d?' ('+d+' sudah ada)':'')+' ✓');if(!stay&&typeof tab!='undefined'&&tab!='lib')tab='lib';render();return true}
 const it={id:libId(),t:r.title,L:r.L,c:Date.now(),ps:r.ps,h:0,r:0,n:0,k:libAddK};if(r.note)it.nt=r.note;if(r.lv)it.lv=r.lv;
 S.lib.unshift(it);if(S.lib.length>LIB_MAX)S.lib.length=LIB_MAX;S.o.libSec=libAddK;save();libAddClose();toast('Disimpan di Pustaka → '+LIBKN[libAddK]+' ✓');try{if(typeof xcToastNext=='function')xcToastNext(it)}catch(x){}
 if(!stay&&typeof tab!='undefined'&&tab!='lib'){tab='lib'}render();if(play)lpOpen(it,null,libAddK=='r'?'b':undefined);return true}
document.addEventListener('click',e=>{const m=document.getElementById('lbm');if(!m)return;if(e.target===m){libAddClose();return}
 const b=e.target.closest('[data-lb]');if(!b)return;const a=b.dataset.lb;
 if(a=='close')libAddClose();else if(a=='save')libAddSave(0);else if(a=='saveplay')libAddSave(1);
 else if(a=='tk'){libAddK=['r','d','s'].includes(b.dataset.v)?b.dataset.v:'r';libAddKR();libAddPrev()}
 else if(a=='lastpr'){const x=document.getElementById('lbPr'),t=typeof aiLastPrompt=='string'?aiLastPrompt:'';if(!t)toast('Belum ada prompt yang disalin di sesi ini. Tempel manual.');else if(x){x.value=t;libAddPrev()}}
 else if(a=='paste'){try{navigator.clipboard.readText().then(t=>{const x=document.getElementById('lbX');if(x){x.value=t;libAddPrev()}}).catch(()=>toast('Izin clipboard ditolak. Tempel manual di kotak teks.'))}catch(_){toast('Tempel manual di kotak teks.')}}});
document.addEventListener('input',e=>{if(e.target.id=='lbX'||e.target.id=='lbT'||e.target.id=='lbPr')libAddPrev()});
document.addEventListener('change',e=>{if(e.target.id=='lbL'||e.target.id=='lbF')libAddPrev()});
document.addEventListener('keydown',e=>{if(!document.getElementById('lbm'))return;if(e.key=='Escape')libAddClose();else if((e.ctrlKey||e.metaKey)&&e.key=='Enter'){e.preventDefault();libAddSave(0)}});

/* ---------------------------------------------------------------------------------------------
   5. PUSTAKA (tab)
   --------------------------------------------------------------------------------------------- */
const libSecV=()=>['r','d','s'].includes(libSecN(S.o.libSec))?libSecN(S.o.libSec):'r';
const libSecItems=()=>libSecV()=='s'?S.sl:S.lib.filter(t=>libKind(t)==libSecV());
let libTq='',libLg='',libStt='',libSort='new',libLim=30,libOpenId='',libQ='',libCard='',libAnaF='all',libAnaLim=40;
let libMinOv=0;
const libMinV=()=>libMinOv||Math.max(1,+S.o.libMin||4);
let libIdx=null;
function libIndex(){if(libIdx)return libIdx;libIdx=[];for(const c of D.C)for(const L of LIBL){const es=c[3][L];if(!es||!es.length)continue;libIdx.push({k:ik(c[0],L),L,t:(c[2]+' '+es.map(e=>e[0]+' '+(e[1]||'')).join(' ')).toLowerCase()})}
 for(const g of D.G)if(LIBL.includes(g[1]))libIdx.push({k:g[0],L:g[1],g:1,t:(g[4]+' '+g[6]).toLowerCase()});return libIdx}
/* 8.6.42: SATU kolom cari untuk judul, isi teks DAN kartu. Saran kartu muncul otomatis di bawah kolom cari; pilih satu untuk menyaring teks yang memuatnya. */
const libDeb=(fn,ms)=>{let t=0;const f=()=>{t=0;fn()};const g=()=>{clearTimeout(t);t=setTimeout(f,ms)};g.now=()=>{clearTimeout(t);f()};return g};
const LIBSRT={r:[['new','Terbaru'],['title','A–Z'],['weak','Kartu lemah'],['lvl','Sesuai level saya']],s:[['new','Terbaru'],['old','Terlama'],['weak','Kartu lemah']]};
const LIBMINS=[1,2,3,4,5,6,8,10];
function libSugHtml(){const q=libTq.trim().toLowerCase();if(libCard||!q)return'';
 if(q.length<2&&!/[^\u0000-\u024f]/.test(q))return'';
 const langs=new Set(libSecItems().map(t=>t.L));if(!langs.size)return'';
 const r=libIndex().filter(x=>langs.has(x.L)&&(!libLg||x.L==libLg)&&x.t.includes(q));if(!r.length)return'';
 r.sort((a,b)=>(b.t.startsWith(q)-a.t.startsWith(q))||a.t.length-b.t.length);
 return`<div class=lbsg><small>Cari teks yang memuat kartu:</small><div class="chips lbrow">`+r.slice(0,8).map(x=>{const l=libLbl(x.k);return`<button class="chip lbkc" data-a=libpick data-k="${esc(x.k)}"><b>${esc(l.w)}</b>${l.m?` <small>${esc(String(l.m).slice(0,22))}</small>`:''}<i>${x.g?'G · ':''}${esc(libNm(x.L))}</i></button>`}).join('')+`</div>`+(r.length>8?`<small>${r.length-8} kartu lain… ketik lebih spesifik.</small>`:'')+`</div>`}
function libCardBar(withMin){if(!libCard)return'';const l=libLbl(libCard),mn=libMinV();let i=LIBMINS.findIndex(v=>v>=mn);if(i<0)i=LIBMINS.length-1;
 return`<div class=lbcf><div class=lbcf1><small>${l.g?'Grammar':'Kartu'} · ${esc(libNm(l.L))}</small><b>${esc(l.w)}</b>${l.r?` <small>${esc(l.r)}</small>`:''}</div><div class=lbcf2>`+
  (withMin?`<span class=lbstp title="Minimal muncul di tiap teks"><button data-a=libmin data-v=${LIBMINS[Math.max(0,i-1)]} aria-label="Kurangi minimal muncul">−</button><span>≥ <b>${mn}×</b></span><button data-a=libmin data-v=${LIBMINS[Math.min(LIBMINS.length-1,i+1)]} aria-label="Tambah minimal muncul">+</button></span>`:'')+
  `<button class=mini data-a=libclr aria-label="Lepas filter kartu" title="Lepas filter kartu">✕</button></div></div>`+`<button class=mttaut data-a=${l.g?'gopen':'wopen'} data-k="${esc(l.g?libCard:base(libCard))}"><span>${l.g?'Buka topik grammar ini':'Buka kartu kosakata ini'}</span>${mtIk(MTI.kanan)}</button>`}
/* baris jumlah hasil + urutan (satu-satunya tempat memilih urutan) */
function libHeadRow(n,noun){const q=libTq.trim(),isS=libSecV()=='s',o=LIBSRT[isS?'s':'r'],cur=o.some(x=>x[0]==libSort)?libSort:'new';
 const t=`<b>${n}</b> ${noun}`+(q?` cocok “${esc(q)}”`:'')+(libCard?` memuat <b>${esc(libLbl(libCard).w)}</b>`:'');
 const stt=LIBSTT[libSecV()]||LIBSTT.d,pil=`<label>Tampilkan<select data-l=stt>${stt.map(([v,x])=>`<option value="${v}"${libStt==v?' selected':''}>${x}</option>`).join('')}</select></label>`,
  urt=libCard?'':`<label>Urutkan<select data-l=srt>${o.map(([v,x])=>`<option value=${v}${cur==v?' selected':''}>${x}</option>`).join('')}</select></label>`;
 const sb=(stt.find(x=>x[0]==libStt)||['',''])[1],uw=!libCard&&cur!='new'?(o.find(x=>x[0]==cur)||['',''])[1]:'',ada=[libStt?sb:'',uw].filter(Boolean).join(', ');
 return`<div class=lbhead><span aria-live=polite>${t}</span><button class=lbsar data-lbsar aria-expanded=${!!libSar}>${libSar?'Tutup saringan':ada?esc(ada):'Saring dan urutkan'}</button></div>${libSar?`<div class=lbhead2>${pil}${urt}</div>`:''}${libCard?'<small class=lbsrg>paling sering muncul dulu</small>':''}`}
/* saringan dilipat; yang sedang dipakai tertulis di tombolnya */
let libSar=0;
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lbsar]');if(!b)return;libSar=libSar?0:1;libTqGo();setTimeout(()=>{const n=document.querySelector('[data-lbsar]');if(n)n.focus({preventScroll:true})},200)});
const LIBSTT={r:[['','Semua teks'],['nr','Belum dibaca'],['nh','Belum didengar'],['r','Sudah dibaca'],['h','Sudah didengar'],['b','Dibaca dan didengar']],d:[['','Semua dialog'],['nh','Belum selesai'],['h','Selesai']],s:[['','Semua kalimat'],['n','Belum hafal'],['d','Hafal']]};
const libTqSet=e=>{const d=e.target&&e.target.dataset;if(!d||(d.l!='tq'&&d.l!='slq'))return false;libTq=slQ=libQ=e.target.value;return true};
const libTqGo=libDeb(()=>{libLim=30;slLim=40;const l=document.getElementById('lbl');if(l)l.innerHTML=libListHtml();const s=document.getElementById('slist');if(s)s.innerHTML=slList();const f=document.getElementById('libfr');if(f)f.innerHTML=libSugHtml()},140);
document.addEventListener('input',e=>{if(libTqSet(e)&&!e.isComposing)libTqGo()});
document.addEventListener('compositionend',e=>{if(libTqSet(e))libTqGo()});
document.addEventListener('change',e=>{const d=e.target&&e.target.dataset;if(d&&d.l=='stt'){libAct('libst',e.target.value);render()}else if(d&&d.l=='srt'){libSort=e.target.value;libLim=30;slLim=40;try{save()}catch(x){}render()}});
document.addEventListener('focusin',e=>{const l=e.target.dataset&&e.target.dataset.l;if(l!='tq'&&l!='slq')return;/* siapkan indeks/kamus saat idle, bukan saat huruf pertama diketik */const w=()=>{try{libIndex();if(l=='slq')libRomDict()}catch(_){}};(window.requestIdleCallback||setTimeout)(w)});
const libHayC=new WeakMap();
function libHay(t){const c=libHayC.get(t);if(c&&c[0]===t.ps&&c[1]===t.t)return c[2];const h=(t.t+' '+t.ps.map(p=>[...(p.f||[]),...(p.i||[]),...(p.r||[])].join(' ')).join(' ')).toLowerCase();libHayC.set(t,[t.ps,t.t,h]);return h}
function libFilter(){let a=libSecItems();const mc={},ws={};
 /* 8.11.6: filter bahasa diganti folder bahasa→level */
 {const q=libTq.trim().toLowerCase();if(q)a=a.filter(t=>libHay(t).includes(q))}
 if(libStt=='b')a=a.filter(t=>t.r&&t.h);else if(libStt=='nh')a=a.filter(t=>!t.h);else if(libStt=='nr')a=a.filter(t=>!t.r);else if(libStt=='h')a=a.filter(t=>t.h);else if(libStt=='r')a=a.filter(t=>t.r);
 if(libCard){const L=libOfKey(libCard),mn=libMinV();a=a.filter(t=>t.L==L);a.forEach(t=>mc[t.id]=libCountKey(libDoc(t),libCard));a=a.filter(t=>mc[t.id]>=mn).sort((x,y)=>mc[y.id]-mc[x.id])}
 else if(libSort=='weak'){const W={};a.forEach(t=>{if(!W[t.L])W[t.L]=aiSort(aiPoolV(t.L),0).slice(0,25)});
  a.forEach(t=>{const d=libDoc(t);let sc=0,n=0;W[t.L].forEach(x=>{const c=libCountKey(d,x.k);if(c>0){n++;sc+=Math.min(c,3)*(x.tier==1?2:1)}});ws[t.id]={n,of:W[t.L].length,sc}});
  a.sort((x,y)=>ws[y.id].sc-ws[x.id].sc||y.c-x.c)}
 else if(libSort=='lvl'){const sc=new Map();a.forEach(t=>{const q=libInfo(t);sc.set(t.id,q.p==null?9:Math.abs(q.p-85))});a.sort((x,y)=>sc.get(x.id)-sc.get(y.id)||y.c-x.c)}
 else if(libSort=='title')a.sort((x,y)=>x.t.localeCompare(y.t));else a.sort((x,y)=>y.c-x.c);
 return{a,mc,ws}}
const libDt=ts=>{const d=new Date(ts);return d.getDate()+' '+['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][d.getMonth()]};

/* kalimat yang memuat kartu/grammar + penyorotan */
const libSD=new Map();
function libSentDoc(it,pi,si){const key=it.id+'|'+pi+'|'+si;let d=libSD.get(key);if(d)return d;const L=it.L,P=it.ps[pi],f=P.f[si],a=P.a!==0;
 d={L,sents:[f],rs:[a&&P.r?P.r[si]||'':''],is:[a&&P.i?P.i[si]||'':''],tgs:[P.tg&&P.tg[si]||null],flat:f.replace(/\s+/g,'')};if(L!='ja'&&L!='zh'){const tk=libTok(f,L),cnt=new Map();tk.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1));d.cnt=cnt;d.sT=[new Set(tk)]}
 libSD.set(key,d);return d}
function libHits(it,key){const out=[];let g=0;it.ps.forEach((p,pi)=>p.f.forEach((f,si)=>{const n=libCountKey(libSentDoc(it,pi,si),key);if(n>0)out.push({pi,si,g:g,n,f,i:p.a!==0&&p.i&&p.i[si]?p.i[si]:'',sf:GK[key]&&typeof gmTagSf=='function'?gmTagSf(p.tg&&p.tg[si],key):[],idh:GK[key]&&typeof gmTagId=='function'?gmTagId(p.tg&&p.tg[si],key):[]});g++}));return out}
function libHL(f,key,L,E){const F=libForms(key,E);if(!F)return esc(f);
 if(L=='ja'||L=='zh'){const t=f.replace(/\s+/g,'');let res=[];const add=re=>{if(!re)return;re.lastIndex=0;let m;while((m=re.exec(t))){if(!m[0].length){re.lastIndex++;continue}res.push([m.index,m.index+m[0].length])}};
  F.alts.forEach(a=>{add(a.re);(a.ord||[]).forEach(add);(a.co||[]).forEach(parts=>parts.forEach(pt=>{let i=t.indexOf(pt);while(i>=0){res.push([i,i+pt.length]);i=t.indexOf(pt,i+pt.length)}}))});
  res.sort((a,b)=>a[0]-b[0]);const mg=[];res.forEach(r=>{const l=mg[mg.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else mg.push(r.slice())});
  let h='',p=0;mg.forEach(r=>{h+=esc(t.slice(p,r[0]))+'<mark>'+esc(t.slice(r[0],r[1]))+'</mark>';p=r[1]});return h+esc(t.slice(p))}
 const toks=[],aff=[];F.alts.forEach(a=>{if(a.k=='tok')toks.push(a);else if(a.k=='aff')aff.push(a)});
 const okSep=new Set();toks.forEach(a=>{if(a.sep)libSepScan(f,a.sep).forEach(h=>okSep.add(h.a))});
 let o='',last=0;const S0=String(f);for(const m of S0.matchAll(BTL.includes(L)?/[\p{L}\p{M}]+/gu:/[\p{L}]+/gu)){o+=esc(S0.slice(last,m.index));last=m.index+m[0].length;const l=libTok(m[0],L)[0]||'';
  const hit=toks.some(a=>a.sets.some(x=>x.has(l))&&!(a.sep&&a.sep.has(l)&&!okSep.has(m.index)))||aff.some(a=>a.pre.some(q=>l.startsWith(q))||a.cont.some(q=>l.includes(q)));o+=hit?'<mark>'+esc(m[0])+'</mark>':esc(m[0])}
 return o+esc(S0.slice(last))}
function libSnips(it){const H=libHits(it,libCard);if(!H.length)return'';const L=it.L;
 return`<div class=lbsn><small class=lbl>Ada di ${H.length} kalimat</small>`+H.slice(0,6).map(h=>`<div class=lbs data-a=libgo data-k="${esc(it.id)}" data-v=${h.g}><small>Paragraf ${h.pi+1} · kalimat ${h.si+1}</small><div class=eo>${(h.sf&&h.sf.length&&gmHLS(h.f,h.sf,L))||libHL(h.f,libCard,L)}</div>${h.i?`<div class=idn>${(h.idh&&h.idh.length&&gmHLS(h.i,h.idh,'id'))||esc(h.i)}</div>`:''}<span class=lbgo>▶ Putar dari sini</span></div>`).join('')+(H.length>6?`<small>…dan ${H.length-6} kalimat lain (buka Rincian).</small>`:'')+`</div>`}
/* 9.39.1: hitungan «% kata dikenal» dicicil di belakang layar. Dulu dihitung semua sebelum daftar teks tampil: HP lemah membeku beberapa detik. */
const libCicil=[];let libCicT=0,libCicJ=null;
function libTunda(it){if(!libCicil.some(x=>x.id==it.id))libCicil.push(it);if(!libCicT&&typeof setTimeout=='function')libCicT=setTimeout(libCicilJalan,60)}
function libCicilJalan(){libCicT=0;if(typeof tab!='undefined'&&tab!='lib'){libCicil.length=0;libCicJ=null;return}
 const it=libCicJ?libCicJ.it:libCicil[0];if(!it)return;
 try{if(!libCicJ){if(libAna.has(it.id)){libCicil.shift();libCicilTulis(it)}else libCicJ={it,d:libDoc(it),K:libKeys(it.L),i:0,o:[]}}
  if(libCicJ){const J=libCicJ,t0=performance.now();while(J.i<J.K.length&&performance.now()-t0<14){const k=J.K[J.i++],n=libCountKey(J.d,k);if(n>0)J.o.push({k,n})}
   if(J.i>=J.K.length){J.o.sort((a,b)=>b.n-a.n);if(libDocs.get(it.id)===J.d)libAna.set(it.id,J.o);libCicJ=null;libCicil.shift();if(libAna.has(it.id))libCicilTulis(it)}}}catch(e){libCicJ=null;libCicil.shift()}
 if(libCicJ||libCicil.length)libCicT=setTimeout(libCicilJalan,16)}
function libCicilTulis(it){const e=[...document.querySelectorAll('#v [data-lbk]')].find(x=>x.dataset.lbk==it.id);if(e)e.outerHTML=libPctHtml(libInfo(it))}
const libPctHtml=q=>q.p!=null?`<span class="lbk${q.p>=80?' hi':q.p<50?' lo':''}">${q.p}% kata dikenal</span>`:'';
function libInfo(it){const A=libAnalyze(it);let tot=0,kn=0;A.forEach(x=>{tot+=x.n;if(libSt(x.k)!='n')kn+=x.n});return{tot,kn,p:tot?Math.round(kn/tot*100):null}}
function libInfoHtml(it,ns){const ada=libAna.has(it.id);if(!ada)libTunda(it);const n=Math.max(1,ns),lp=it.h?100:Math.round(Math.min(n,it.lp|0)/n*100),rp=it.r?100:Math.round(Math.min(n,it.rp|0)/n*100);
 return`<div class=lbst><span>≈ ${rdMins(it)} mnt</span>${ada?libPctHtml(libInfo(it)):`<span class=lbk data-lbk="${esc(it.id)}">menghitung…</span>`}${typeof xcChip=='function'?xcChip(it):''}</div>`+(lp||rp?`<div class=lbpg>${rp?`<span>📖 ${rp}%<i style="width:${rp}%"></i></span>`:''}${lp?`<span>🎧 ${lp}%<i style="width:${lp}%"></i></span>`:''}</div>`:'')}
function libRow(it,mc,ws){const ns=libNS(it),kd=libKind(it),id=esc(it.id),done=kd=='r'?(it.r&&it.h):it.h;
 const tg=kd=='r'?`<button class="${it.r?'on':''}" data-a=libr data-k="${id}" aria-pressed=${!!it.r}>${it.r?'Sudah dibaca':'Tandai dibaca'}</button><button class="${it.h?'on':''}" data-a=libh data-k="${id}" aria-pressed=${!!it.h}>${it.h?'Sudah didengar':'Tandai didengar'}</button>`
  :`<button class="${it.h?'on':''}" data-a=libh data-k="${id}" aria-pressed=${!!it.h}>${it.h?'Selesai':'Tandai selesai'}</button>`;
 return`<div class="card lbi${done?' done':''}"><div class=lbt><div class=lbtt data-a=libdet data-k="${id}"><div class=mean>${esc(it.t)}</div><div class=lbmeta>${esc(libNm(it.L))} · ${it.ps.length} paragraf · ${ns} kalimat · ${libDt(it.c)}</div></div><button class="mini lbmn" data-a=libmenu data-k="${id}" aria-label="Kelola teks: ganti judul, pindah, hapus" title="Kelola teks">⋯</button></div>`+libInfoHtml(it,ns)+
  (mc!=null?`<div class=lbm1><b>${esc(libLbl(libCard).w)}</b> muncul <b>${mc}×</b> di teks ini</div>`:'')+
  (ws?`<div class=lbm1>Memuat <b>${ws.n}</b> dari ${ws.of} kartu lemahmu</div>`:'')+
  (mc!=null?libSnips(it):'')+
  `<div class=lbact><button class=pri data-a=libdet data-k="${id}">📖 Baca</button><button data-a=libplay data-k="${id}">▶ Putar</button></div><div class="fct lbtg">${tg}</div></div>`}
function libAnaView(it){const A=libAnalyze(it),tot=A.length,occ=A.reduce((s,x)=>s+x.n,0),cl=A.map(x=>libSt(x.k)),cw=cl.filter(x=>x=='w').length,cn=cl.filter(x=>x=='n').length,cm=tot-cw-cn;
 const rows=A.map((x,i)=>({...x,s:cl[i]})).filter(x=>libAnaF=='all'||(libAnaF=='2'?x.n>=2:x.s==libAnaF));
 const chip=(v,t,n)=>`<button class="chip${libAnaF==v?' on':''}" data-a=libana data-v=${v}>${t} <small>${n}</small></button>`;
 const AG=libAnalyzeG(it);
 return`<div class=lbana>${typeof gmVerbView=='function'?gmVerbView(it):''}<div class=gsec style="margin-top:14px">Kosakata kartumu dalam teks ini</div><p class=gsub style="margin:2px 0 6px"><b>${tot}</b> kartu berbeda · ${occ} kemunculan${libHasTr(it)?'':''}. Ketuk satu kartu untuk mencari teks lain yang juga memuatnya.</p>`+
  `<div class=chips>${chip('all','Semua',tot)}${chip('w','Lemah / dipelajari',cw)}${chip('n','Belum dipelajari',cn)}${chip('m','Matang',cm)}${chip('2','≥ 2×',A.filter(x=>x.n>=2).length)}</div>`+
  (rows.length?rows.slice(0,libAnaLim).map(x=>{const l=libLbl(x.k);return`<div class=row><div data-a=libpick data-k="${esc(x.k)}"><b>${esc(l.w)}</b> ${l.r?`<small>${esc(l.r)}</small>`:''}<br><small>${esc(l.m)} · ${LIBSTN[x.s]}</small></div><span class=bdg>${x.n}×</span></div>`}).join('')+(rows.length>libAnaLim?`<button data-a=libanamore style="width:100%;margin-top:8px">Tampilkan lebih banyak (${rows.length-libAnaLim})</button>`:''):'<small>Tidak ada kartu pada kategori ini.</small>')+
  `<div class=gsec style="margin-top:14px">Grammar yang terdeteksi <small>(✓ = ditandai AI · sisanya diverifikasi dari pola; kartu partikel 1 huruf tidak ditandai otomatis)</small></div><div class=chips><button class="chip${S.o.gmMin==1?' on':''}" data-a=libgm>Sertakan perkiraan lemah</button></div>`+(AG.length?AG.slice(0,libAnaLim).map(x=>{const g=GK[x.k];return`<div class=row><div data-a=libpick data-k="${esc(x.k)}"><b>${esc(g[4])}</b><br><small>${esc(libNm(g[1]))} ${esc(g[2])} · ${LIBSTN[libSt(x.k)]}${x.n3?' · ✓ ditandai AI':x.gen?' · pola umum (bisa meleset)':x.mi?' · dikenali dari contoh':x.n1&&S.o.gmMin==1?' · termasuk perkiraan lemah':''}</small></div><span class=bdg>${x.n}×</span></div>`}).join(''):'<small>Tidak ada grammar yang terdeteksi.</small>')+`</div>`}
const LIBDESC={r:'Simpan teks dari AI (Kelas AI → tab <b>Teks</b>): baca dengan kosakata bergaris bawah sesuai level (ketuk untuk kamus), dengarkan dengan suara perangkat, tandai sudah dibaca / didengar, dan cari teks yang memuat kartumu.',
 d:'Simpan dialog dua penutur dari AI (Kelas AI → tab <b>Dialog</b>); baca per penutur atau putar dengan suara, tandai selesai.',
 s:'Kumpulan kalimat tunggal dalam jumlah banyak (Kelas AI → tab <b>Kalimat</b>, atau tempel sendiri sekaligus): cari, saring per kartu, dengarkan, tandai hafal.'};
/* ===== v8.11.6: FOLDER Pustaka — lapisan 1 bahasa, lapisan 2 level; folder hanya ada bila berisi >=1 teks ===== */
function libFoSet(){return new Set(Array.isArray(S.o.libFo)?S.o.libFo:[])}
function libFoInit(a){if(Array.isArray(S.o.libFo))return;const n=a.slice().sort((x,y)=>y.c-x.c)[0];S.o.libFo=n?[n.L,n.L+'|'+libLvOf(n)]:[]}
function libFolderHtml(a,mc,ws){libFoInit(a);const open=libFoSet(),G=new Map();
 a.forEach(t=>{const L=t.L||'?',lv=libLvOf(t),g=G.get(L)||G.set(L,new Map()).get(L);(g.get(lv)||g.set(lv,[]).get(lv)).push(t)});
 const lo=l=>{const i=LIBL.indexOf(l);return i<0?99:i};let h='';
 [...G.keys()].sort((x,y)=>lo(x)-lo(y)).forEach(L=>{const g=G.get(L);let n=0;g.forEach(v=>n+=v.length);const oL=open.has(L),satu=g.size<2;
  h+=`<button class="lbfo lbfo1" data-a=libfo data-v="${esc(L)}" aria-expanded=${oL}>${oL?'📂':'📁'} <b>${esc(libNm(L))}</b> <small>${n}</small></button>`;
  if(!oL)return;const lvs=typeof xcLevels=='function'?xcLevels(L):[],lvo=l=>l?(lvs.indexOf(l)<0?98:lvs.indexOf(l)):99;
  [...g.keys()].sort((x,y)=>lvo(x)-lvo(y)).forEach(lv=>{const arr=g.get(lv),key=L+'|'+lv,oV=satu||open.has(key);
   h+=`<button class="lbfo lbfo2" data-a=libfo data-v="${esc(key)}" aria-expanded=${oV}>${oV?'📂':'📁'} ${lv?esc(lv):'Tanpa level'} <small>${arr.length}</small></button>`;
   if(oV)h+=`<div class=lbfb>`+arr.slice(0,libLim).map(t=>libRow(t,null,libSort=='weak'?ws[t.id]:null)).join('')+(arr.length>libLim?`<button data-a=libmore style="width:100%;margin:6px 0">Tampilkan lebih banyak (${arr.length-libLim})</button>`:'')+`</div>`})});
 if(libLvDirty){libLvDirty=0;try{save()}catch(e){}}return h}
function libListHtml(){const {a,mc,ws}=libFilter();let h=libHeadRow(a.length,'teks');
 const q=libTq.trim();
 if(!a.length)return h+`<div class="card empty"><b>${libCard?'Belum ada teks yang memuat kartu ini':'Tidak ada teks'}</b>${libCard?(libMinV()>1?'Kurangi angka “minimal muncul” di atas, atau buat':'Buat')+' teksnya dengan Kelas AI.<br><button class=pri data-a=libai style="margin-top:12px;min-height:46px">🎓 Buka Kelas AI</button>':q?'Coba kata kunci lain atau ubah filter.':'Tidak ada teks dengan filter ini.'}</div>`;
 if(!q&&!libCard)return h+libFolderHtml(a,mc,ws);
  return h+a.slice(0,libLim).map(t=>libRow(t,libCard?mc[t.id]:null,libCard?null:libSort=='weak'?ws[t.id]:null)).join('')+(a.length>libLim?`<button data-a=libmore style="width:100%;margin-top:8px">Tampilkan lebih banyak (${a.length-libLim})</button>`:'')}
function libToolbar(sec,lib,cnt){const isS=sec=='s',langs=LIBL.filter(l=>cnt[l]);
 let h=`<div class=lbsr><input type=search class=lbq data-l=${isS?'slq':'tq'} placeholder="${isS?'Cari kalimat, arti, atau kartu…':'Cari judul, isi teks, atau kartu…'}" value="${esc(libTq)}" autocomplete=off enterkeyhint=search aria-label="Cari"></div><div id=libfr>${libSugHtml()}</div>${libCardBar(!isS)}`;
 if(isS&&langs.length>1)h+=`<div class="chips lbrow"><button class="chip${libLg?'':' on'}" data-a=liblg data-v="">Semua <small>${lib.length}</small></button>${langs.map(l=>`<button class="chip${libLg==l?' on':''}" data-a=liblg data-v=${l}>${libNm(l)} <small>${cnt[l]}</small></button>`).join('')}</div>`;
 return h}
const LIBSAMPLE={en:['I usually get up at six.','Then I drink a cup of coffee.','After that, I walk to school.'],
 de:['Ich stehe meistens um sechs Uhr auf.','Dann trinke ich eine Tasse Kaffee.','Danach gehe ich zu Fuß zur Schule.'],
 ja:['私はたいてい六時に起きます。','それから、コーヒーを一杯飲みます。','そのあと、歩いて学校へ行きます。'],
 zh:['我一般六点起床。','然后我喝一杯咖啡。','之后我走路去学校。'],
 fr:['Je me lève d’habitude à six heures.','Puis je bois une tasse de café.','Après, je vais à l’école à pied.'],
 es:['Normalmente me levanto a las seis.','Luego tomo una taza de café.','Después camino a la escuela.'],
 ko:['저는 보통 여섯 시에 일어나요.','그다음에 커피를 한 잔 마셔요.','그리고 학교에 걸어서 가요.'],
 ru:['Обычно я встаю в шесть часов.','Потом я пью чашку кофе.','После этого я иду в школу пешком.'],
 tr:['Genellikle saat altıda kalkarım.','Sonra bir fincan kahve içerim.','Ondan sonra okula yürüyerek giderim.'],
 tl:['Karaniwan akong gumigising nang alas-sais.','Pagkatapos, umiinom ako ng isang tasa ng kape.','Saka ako naglalakad papunta sa paaralan.'],
 pt:['Normalmente eu acordo às seis horas.','Depois eu tomo uma xícara de café.','Em seguida, vou a pé para a escola.'],
 ar:['أَسْتَيْقِظُ عَادَةً فِي السَّاعَةِ السَّادِسَةِ.','ثُمَّ أَشْرَبُ فِنْجَانًا مِنَ القَهْوَةِ.','بَعْدَ ذَلِكَ أَذْهَبُ إِلَى المَدْرَسَةِ مَشْيًا.'],
 nl:['Ik sta meestal om zes uur op.','Dan drink ik een kop koffie.','Daarna loop ik naar school.']};
const LIBSAMPLER={ja:['Watashi wa taitei rokuji ni okimasu.','Sorekara, kōhī o ippai nomimasu.','Sono ato, aruite gakkō e ikimasu.'],zh:['Wǒ yìbān liù diǎn qǐchuáng.','Ránhòu wǒ hē yì bēi kāfēi.','Zhīhòu wǒ zǒulù qù xuéxiào.']};
function libSample(){const L=(S.o.ff||[]).map(x=>x.split(':')[0]).find(l=>LIBSAMPLE[l])||'en',f=LIBSAMPLE[L];
 libSaveR({L,title:'Contoh: Pagi hari',lv:'',ps:[{f:f.slice(),r:LIBSAMPLER[L]||['','',''],i:['Saya biasanya bangun pukul enam.','Lalu saya minum secangkir kopi.','Setelah itu, saya berjalan kaki ke sekolah.'],tg:[0,0,0]}]},'r')}
function libView(){libRepairAll();const sec=libSecV(),all=S.lib,lib=libSecItems(),cnt={},N={r:0,d:0,s:S.sl.length};all.forEach(t=>N[libKind(t)]++);lib.forEach(t=>cnt[t.L]=(cnt[t.L]|0)+1);
 const nR=lib.filter(t=>t.r).length,nH=lib.filter(t=>t.h).length,nB=lib.filter(t=>t.r&&t.h).length,
  done=sec=='s'?lib.filter(t=>t.d).length:sec=='r'?nB:nH,tot=sec=='s'?S.sl.length:lib.length,
  verb=sec=='s'?'hafal':sec=='r'?'tuntas':'selesai';
 if(typeof rpJadwal=='function')rpJadwal();
 let h=`<div id=rpw>${typeof rpKartu=='function'?rpKartu():''}</div><div class=lbbar><div class=lbseg role=tablist aria-label="Jenis isi Pustaka">${['r','d','s'].map(v=>`<button class="${sec==v?'on':''}" data-a=libsec data-v=${v} role=tab aria-selected=${sec==v} title="${esc(LIBKN[v])}"><span>${ikon(LIBKI[v])}</span><b>${LIBKN[v]}</b><em>${N[v]}</em></button>`).join('')}</div></div><div class=lbtools role=group aria-label="Alat AI"><button class=lbai data-a=libai aria-label="Kelas AI" title="Kelas AI: buat prompt untuk kartu yang belum punya contoh, lalu simpan hasilnya ke Pustaka">${ikon("🎓")}<b>Kelas AI</b></button><button class=lbai data-ad=open aria-label="Adaptasi level" title="Adaptasi level: sederhanakan ATAU naikkan teks ke level target (otomatis), sekaligus kosakata baru">${ikon("🎯")}<b>Adaptasi</b></button><button class=lbai data-xc=open aria-label="Kosakata baru" title="Seleksi kosakata baru, tambah kartu, daftar">${ikon("🧬")}<b>Kosakata</b></button></div>`;
 if(!lib.length){const akt=aktifLg(),blm=akt.length&&!akt.some(l=>LIBL.includes(l)),oth=Object.keys(N).filter(x=>x!=sec&&N[x]);return h+`<div class="card empty"><b>${LIBKN[sec]} masih kosong</b>${blm?`Pustaka belum mendukung ${esc(akt.map(l=>LN[l]||l).join(', '))}. Sementara ini, baca contoh kalimat di tab Grammar: 15 kalimat per topik`:LIBDESC[sec].replace(/\.$/,'')}.<br>${blm?'<button class=pri data-a=tab data-v=gr style="margin-top:12px;min-height:46px">Buka Grammar</button><br>':''}${sec=='r'?'<button class=pri data-a=libsample style="margin-top:12px;min-height:46px">📄 Coba teks contoh</button><br>':''}<button class="${blm||sec=='r'?'':'pri'}" data-a=libai style="margin-top:8px;min-height:46px">🎓 Buat ${LIBKN[sec].toLowerCase()} dengan Kelas AI</button>${oth.length?`<div class="chips" style="justify-content:center;margin-top:12px"><small style="width:100%">Bagian lain yang sudah terisi:</small>${oth.map(x=>`<button class=chip data-a=libsec data-v=${x}>${LIBKI[x]} ${LIBKN[x]} <small>${N[x]}</small></button>`).join('')}</div>`:''}</div>`}
 h+=`<div class=lbpr><span>${sec=='r'?`<b>${nR}</b> dibaca · <b>${nH}</b> didengar · <b>${nB}</b> tuntas <small>dari ${tot}</small>`:`<b>${done}</b> dari ${tot} ${verb}`}</span><span class=tr><i style="width:${tot?(done/tot*100).toFixed(1):0}%"></i></span></div>`;
 {const j=sec=='s'||libCard||libTq.trim()?null:lib.filter(t=>!(sec=='r'?t.r&&t.h:t.h)&&((t.rp|0)>0||(t.lp|0)>0)).sort((x,y)=>Math.max(y.rp|0,y.lp|0)-Math.max(x.rp|0,x.lp|0)||y.c-x.c)[0];if(j)h+=`<button class="pri lblj" data-a=libdet data-k="${esc(j.id)}"><span><small>Lanjutkan membaca</small><b>${esc(j.t)}</b></span>${mtIk(MTI.kanan)}</button>`}
 h+=libToolbar(sec,lib,cnt);
 return h+(sec=='s'?slView():'<div id=lbl>'+libListHtml()+'</div>')}

/* ---------- Pustaka → Kalimat: bank kalimat tunggal ---------- */
let slQ='',slLim=40;
const slPs=x=>({id:x.id,L:x.L,ps:[{f:[x.f],r:[x.r||''],i:[x.i||''],tg:[x.tg||0]}]});
/* v7.110: teks pencarian per kalimat disimpan sementara (WeakMap: tidak ikut tersimpan ke data) */
const slHay=new WeakMap();
function slH(x){const c=slHay.get(x);if(c&&c[0]===x.f&&c[1]===x.r&&c[2]===x.i)return c[3];const h=(x.f+' '+(x.r||'')+' '+(x.i||'')).toLowerCase();slHay.set(x,[x.f,x.r,x.i,h]);return h}
const slCnt=(x,key)=>libCountKey(libSentDoc(slPs(x),0,0),key);
function slFiltered(){let a=S.sl.slice();if(libLg)a=a.filter(x=>x.L==libLg);if(libStt=='n')a=a.filter(x=>!x.d);else if(libStt=='d')a=a.filter(x=>x.d);
 const q=slQ.trim().toLowerCase();if(q)a=a.filter(x=>slH(x).includes(q));
 if(libCard){const L=libOfKey(libCard);a=a.filter(x=>x.L==L&&slCnt(x,libCard)>0)}
 if(libSort=='weak'&&!libCard){const W={};a.forEach(x=>{if(!W[x.L])W[x.L]=aiSort(aiPoolV(x.L),0).slice(0,25)});
  const sc=new Map();a.forEach(x=>{let v=0;W[x.L].forEach(w=>{if(slCnt(x,w.k)>0)v+=w.tier==1?2:1});sc.set(x.id,v)});a.sort((p,q2)=>sc.get(q2.id)-sc.get(p.id)||q2.c-p.c)}
 else if(libSort=='old')a.reverse();
 return a}
function slRow(x){const m=S.o.rdt=='off'?0:S.o.rdt=='blur'?1:2,rom=x.L=='ja'||x.L=='zh';let rr=x.r||'',au=0;if(!rr&&rom){rr=libAutoRom(x.L,x.f);au=1}
 return`<div class="card lbi sli"><div class=hd><span>${esc(libNm(x.L))} · ${libDt(x.c)}</span><span>${x.d?'<span class=bdg>✓ hafal</span>':''}</span></div>`+
  `<div class=eo style="font-size:1.25rem;font-weight:600;line-height:1.5">${libCard?libHL(x.f,libCard,x.L):(typeof vtHtml=='function'?vtHtml(x.L,x.f,{tr:x.i}):esc(x.f))}${spk(x.f,x.L)}</div>`+(typeof vtLinks=='function'?vtLinks(x.L,x.f,x.i):'')+
  (rr?`<div class="r rom${au?' auto':''}">${esc(rr)}</div>`:'')+(x.i&&m?`<div class="idn${m==1?' ltm mnh':''}">${esc(x.i)}</div>`:'')+
  (x.pb?`<small class=lbl>Pembentuk: ${esc(x.pb)}</small>`:'')+
  `<div class=fct><button class="${x.d?'on':''}" data-a=slh data-k="${esc(x.id)}">${x.d?'✓ Hafal':'Tandai hafal'}</button><button data-a=sldel data-k="${esc(x.id)}" style="color:var(--bad);flex:.5">🗑</button></div></div>`}
function slList(){const a=slFiltered(),h=libHeadRow(a.length,'kalimat');if(!a.length)return h+`<div class="card empty"><b>Tidak ada kalimat</b>Tidak ada kalimat dengan filter ini.</div>`;
 return h+a.slice(0,slLim).map(slRow).join('')+(a.length>slLim?`<button data-a=slmore style="width:100%;margin-top:8px">Tampilkan lebih banyak (${a.length-slLim})</button>`:'')}
function slView(){const langs=[...new Set(S.sl.map(x=>x.L))],L=libLg||(langs.length==1?langs[0]:'');
 return(L?`<button class="pri lbplayall" data-a=slplay data-k=${L}>▶ Putar semua kalimat ${esc(libNm(L))} yang tampil</button>`:'<small class=lbnote>Pilih satu bahasa untuk memutar semua kalimatnya.</small>')+`<div id=slist>${slList()}</div>`}
function libAct(a,x,k,b){const it=k&&S.lib.find(t=>t.id==k);
  if(a=='libsample'){libSample();return 1}
  if(a=='libai'){aiLibOpen();return 1}
  else if(a=='libgm'){S.o.gmMin=S.o.gmMin==1?2:1;libAna.clear();libAnaG.clear();GMEXC.clear();save()}
 else if(a=='libsec'){S.o.libSec=['r','d','s'].includes(libSecN(x))?libSecN(x):'r';slQ='';slLim=40;libStt='';libLg='';libLim=30;libOpenId='';libCard='';libQ='';libTq='';libSort='new';save()}
 else if(a=='libmv'&&it){it.k=libKind(it)=='r'?'d':'r';S.o.libSec=it.k;libOpenId='';libStt='';libLg='';save();toast('Dipindah ke '+LIBKN[it.k]+' ✓')}
 else if(a=='libplay'){if(it)lpOpen(it);return 1}
 else if(a=='libgo'){if(it)lpOpen(it,+x);return 1}
 else if(a=='libmenu'){if(it){lpOpen(it,null,'b');setTimeout(()=>{try{if(LP&&LP.it===it){LP.rdPn='mn';rdPnR();rdHdR()}}catch(x){}},80)}return 1}
 else if(a=='libdet'){libAnaF='all';libAnaLim=40;if(it){lpOpen(it,null,'b');return 1}}
 else if(a=='slh'){const x2=S.sl.find(y=>y.id==k);if(x2)x2.d=x2.d?0:Date.now()}
 else if(a=='sldel'){const i=S.sl.findIndex(y=>y.id==k),x0=S.sl[i];if(!x0)return 1;S.sl=S.sl.filter(y=>y.id!=k);libSD.delete(k+'|0|0');save();render();rdSnack('Kalimat dihapus','Urungkan',()=>{S.sl.splice(i,0,x0);save();render()});return 1}
 else if(a=='slmore')slLim+=40;
 else if(a=='slplay'){const l=x||k,list=slFiltered().filter(y=>y.L==l).slice(0,300);if(!list.length)return 1;lpOpenTemp({id:'sl:'+l,L:l,t:'Kalimat '+libNm(l),ps:[{f:list.map(y=>y.f),i:list.map(y=>y.i||''),r:list.some(y=>y.r)?list.map(y=>y.r||''):null,a:1}]});return 1}
 else if(a=='libh'&&it){it.h=it.h?0:Date.now()}
 else if(a=='libr'&&it){it.r=it.r?0:Date.now()}
 else if(a=='libdel'&&it){libHapus(it);return 1}
 else if(a=='libren'&&it){const n=prompt('Judul baru:',it.t);if(n&&n.trim())it.t=n.trim().slice(0,120);else return 1}
 else if(a=='liblg'){libLg=x||'';libLim=30}else if(a=='libst'){libStt=x||'';libLim=30}else if(a=='libsrt'){libSort=x}
 else if(a=='libmore')libLim+=30;
 else if(a=='libfo'){const st=libFoSet();if(st.has(x))st.delete(x);else st.add(x);S.o.libFo=[...st];save()}
 else if(a=='libpick'){libMinOv=0;libCard=k;libLg='';libQ='';libTq='';slQ='';libLim=30;slLim=40;if(libSecV()!='s'){try{if(!libFilter().a.length&&libMinV()>1){libMinOv=1;toast('Belum ada teks dengan kartu ini ≥ '+(+S.o.libMin||4)+'×, jadi ditampilkan mulai 1×')}}catch(x){}}const l=libOfKey(k);if(!libSecItems().some(t=>t.L==l))toast('Belum ada teks '+libNm(l)+' di '+LIBKN[libSecV()]+'.')}
 else if(a=='libclr'){libCard='';libQ='';libMinOv=0}
 else if(a=='libmin'){libMinOv=0;S.o.libMin=+x}
 else if(a=='libana'){libAnaF=x;libAnaLim=40}else if(a=='libanamore')libAnaLim+=60;
 else if(a=='libfind'){const l0=libOfKey(k),has=q=>S.lib.some(t=>libKind(t)==q&&t.L==l0);S.o.libSec=has('r')||!has('d')?'r':'d';libCard=k;libLg='';libQ='';libLim=30;libMinOv=1;libStt='';tab='lib';goTop=1;libTq='';slQ=''}
 return 0}

/* ---------------------------------------------------------------------------------------------
   6. STUDIO TEKS (8.3.0): satu layar Baca · Dengar · Latih + mini-player tertambat. LP = state studio (nama lama dipertahankan)
   --------------------------------------------------------------------------------------------- */
let LP=null;
const ST=()=>LP;
const lpO=()=>{const o=S.o;if(o.lpM==null)o.lpM='s';if(o.lpPause==null)o.lpPause=1;if(o.lpRep==null)o.lpRep=1;if(o.lpAuto==null)o.lpAuto=1;if(o.lpLoop==null)o.lpLoop=0;if(!o.lpT)o.lpT='show';if(o.lpRom==null)o.lpRom=1;if(!o.lpLs)o.lpLs='f';if(o.lpSN==null)o.lpSN=0;return o};
const stSvg=p=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true" focusable="false">${p}</svg>`;
const STIC={prev:stSvg('<path d="M6 6h2v12H6zM20 6v12L9.5 12z"/>'),next:stSvg('<path d="M16 6h2v12h-2zM4 6v12l10.5-6z"/>'),back:stSvg('<path d="M11 6v12L2.5 12zM21.5 6v12L13 12z"/>'),fwd:stSvg('<path d="M13 6v12l8.5-6zM2.5 6v12L11 12z"/>'),play:stSvg('<path d="M8 5v14l11-7z"/>'),pause:stSvg('<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>')};
function lpBuild(it,mode){const sents=[],paras=[];
 it.ps.forEach((p,pi)=>{const a=p.a!==0,from=sents.length;
  p.f.forEach((f,si)=>sents.push({f,pi,si,tg:p.tg&&p.tg[si]||null,r:p.r&&p.r.length?(a?(p.r[si]||((it.L=='ja'||it.L=='zh')?libAutoRom(it.L,f):'')):p.r.join(' ')):((it.L=='ja'||it.L=='zh')?libAutoRom(it.L,f):''),au:!(p.r&&p.r.length),sp:p.sp&&p.sp[si]||'',wm:p.wm&&p.wm[si]||'',i:p.i&&p.i.length?(a?(p.i[si]||''):p.i.join(' ')):'',pa:!a}));
  paras.push({pi,from,to:sents.length-1})});
 const units=mode=='p'?paras.map(q=>{const ss=sents.slice(q.from,q.to+1),a=it.ps[q.pi].a!==0;return{chunks:ss.map(s=>s.f),cs:ss.map(s=>s.sp),from:q.from,to:q.to,pi:q.pi,f:ss.map(s=>s.f).join(' '),r:ss.map(s=>s.r).filter(Boolean).join(' '),i:a?ss.map(s=>s.i).filter(Boolean).join(' '):ss[0].i,is:a?ss.map(s=>s.i):null,rs:ss.map(s=>s.r),tgs:ss.map(s=>s.tg),wms:ss.map(s=>s.wm)}})
  :sents.map((s,i)=>({chunks:[s.f],cs:[s.sp],from:i,to:i,pi:s.pi,f:s.f,r:s.r,i:s.i,tgs:[s.tg],wm:s.wm}));
 return{sents,units}}
function lpOpen(it,startS,tab){libRepairAll();
 if(LP&&LP.it.id==it.id&&!it.temp){if(startS!=null)lpGoS(+startS);lpShow(tab||(startS!=null?'d':null));return}
 lpStop(true);const quiet=tab=='b';if(!tab||tab=='d')tab='b';const o=lpO(),b=lpBuild(it,o.lpM);let st=startS;const resumed=st==null&&!it.temp&&it.lp>0&&it.lp<b.sents.length;if(resumed)st=it.lp;
 LP={it,L:it.L,mode:o.lpM,sents:b.sents,units:b.units,idx:Math.max(0,b.units.findIndex(u=>st>=u.from&&st<=u.to)),rep:0,tok:0,playing:false,peek:0,timer:null,t0:0,wl:null,tab:tab,open:0,ab:null,sleep:0,sheet:0,pass:0,blind:0,reveal:0,lim:40};
 lpShow(tab);if(resumed)toast('Lanjut dari kalimat '+(st+1)+' ✓');
 if(quiet)return;
 if(!canSay()){toast('Perangkat ini belum mendukung suara. Teks tetap bisa dibaca.')}else lpSpeak()}
function lpOpenTemp(o){lpOpen({id:o.id,L:o.L,t:o.t,ps:o.ps,temp:1})}
function lpShow(tab){const P=LP;if(!P||typeof document=='undefined')return;if(tab)P.tab=tab=='d'?'b':tab;/* 8.7.3: Dengar = alias Baca */
 let m=document.getElementById('stm');
 if(!m){m=document.createElement('div');m.id='stm';m.className='edm stm';
  m.innerHTML=`<div class="eds sts" role=dialog aria-modal=true aria-label="Studio Teks"><div class=sth><div class=stt><b id=stTi></b><small id=stSu></small></div><button class=mini data-xc=studio aria-label="Seleksi kosakata teks ini" title="Seleksi kosakata">🧬</button><button class=mini data-lp=sheet aria-label="Pengaturan pemutar">⚙</button><button class=mini data-lp=close aria-label="Tutup Studio">✕</button></div><div class=stab role=tablist id=stTab></div><div class=stbd id=stBd></div><div id=lpSet class=stsh hidden></div></div>`;document.body.appendChild(m)}
 document.body.style.overflow='hidden';P.open=1;lpMiniR();lpStudioR()}
function lpStudioR(){const P=LP,bd=document.getElementById('stBd');if(!P||!bd)return;if(P.tab=='d')P.tab='b';
 const ti=document.getElementById('stTi');if(ti)ti.textContent=P.it.t;
 const tb=document.getElementById('stTab');if(tb)tb.innerHTML=[['b','📖 Baca &amp; Dengar'],['l','🎯 Latih']].map(([v,t])=>`<button role=tab aria-selected=${P.tab==v} class="${P.tab==v?'on':''}" data-lp=tab data-v=${v}>${t}</button>`).join('');
 if(P.tab=='d'){bd.className='stbd stdn';bd.innerHTML=`<div class=stcard><div id=lpNow data-lp=card></div></div><div id=lpBar class=stbar role=slider aria-label="Posisi putar" data-lp=seek tabindex=0></div><div id=lpCtl></div><div id=lpChips class=stch></div><div class=stlh id=lpLh></div><div id=lpList class="lpl stlist"></div>`;
  lpNow();lpBarR();lpCtl();lpChipsR();lpListR()}
 else if(P.tab=='b'){bd.className='stbd stread';bd.innerHTML=rdHtml(P);rdAfter()}
 else{bd.className='stbd stlat';bd.innerHTML=lpLatHtml(P)}
 lpSetR()}
function lpGoS(s){const P=LP;if(!P)return;const i=P.units.findIndex(u=>s>=u.from&&s<=u.to);if(i>=0)lpGo(i)}
function lpOverflow(quiet){if(!quiet&&typeof document!='undefined'&&!document.getElementById('aim')&&!document.getElementById('lbm')&&!document.getElementById('stm'))document.body.style.overflow=''}
/* tutup layar Studio; bila sedang memutar, pemutaran lanjut lewat mini-player */
function lpClose(quiet){const P=LP,m=typeof document!='undefined'&&document.getElementById('stm');if(m)m.remove();
 if(P&&P.playing&&!quiet){P.open=0;P.sheet=0;lpMiniR();lpOverflow(0);return}
 lpStop(quiet)}
function lpStop(quiet){const P=LP;rdClr();try{ltStop(P)}catch(e){}if(P){P.tok++;clearTimeout(P.timer);clearTimeout(P.sleepT);try{SV.cancel()}catch(e){}lpWake(0);lpSaveNow()}
 LP=null;if(typeof document=='undefined')return;const m=document.getElementById('stm');if(m)m.remove();const mi=document.getElementById('lpmini');if(mi)mi.remove();lpOverflow(quiet)}
let lpSvT=0;
function lpSaveNow(){clearTimeout(lpSvT);try{save()}catch(e){}}
function lpMiniR(){if(typeof document=='undefined')return;const P=LP;let e=document.getElementById('lpmini');
 if(!P||P.open){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='lpmini';e.className='lpmini';e.setAttribute('role','region');e.setAttribute('aria-label','Mini-player');document.body.appendChild(e)}
 const u=P.units[P.idx]||{f:''};
 e.innerHTML=`<div class=lmb data-lp=expand role=button tabindex=0 aria-label="Buka Studio Teks"><b>${esc(P.it.t)}</b><small>${P.idx+1}/${P.units.length} · ${esc(String(u.f).slice(0,70))}</small></div><button data-lp=${P.playing?'pause':'play'} aria-label="${P.playing?'Jeda':'Putar'}">${P.playing?STIC.pause:STIC.play}</button><button data-lp=next aria-label="Berikutnya">${STIC.next}</button><button data-lp=stop aria-label="Hentikan pemutar">✕</button><i class=lmp style="width:${((P.idx+1)/P.units.length*100).toFixed(1)}%"></i>`}
async function lpWake(on){try{if(!LP&&on)return;if(on){if(LP&&!LP.wl&&navigator.wakeLock)LP.wl=await navigator.wakeLock.request('screen')}else if(LP&&LP.wl){LP.wl.release();LP.wl=null}}catch(e){}}
/* kalimat panjang dipecah di tanda koma agar tidak terputus di tengah (Android/Chrome sering memotong ucapan panjang) */
function lpSplitLong(t,L){const max=(L=='ja'||L=='zh')?70:170;if(t.length<=max)return[t];
 const parts=t.match(/[^、，,;；:：]+[、，,;；:：]?\s*/g)||[t],out=[];let cur='';
 for(const q of parts){if(cur&&(cur+q).length>max){out.push(cur.trim());cur=q}else cur+=q}if(cur.trim())out.push(cur.trim());return out}
function lpSpeak(){const P=LP;if(!P||!canSay())return;const tok=++P.tok;clearTimeout(P.timer);try{SV.cancel()}catch(e){}
 const u=P.units[P.idx];if(!u)return;P.t0=Date.now();P.playing=true;P.reveal=0;
 if(!P.it.temp){P.it.lp=u.from;clearTimeout(lpSvT);lpSvT=setTimeout(()=>{try{save()}catch(e){}},1500)}
 lpCtl();lpNow();lpBarR();lpChipsR();lpListCur();lpWake(1);
 const o=lpO(),ch=u.chunks.flatMap((c,ci)=>{const cl=lpClean(c,P.L);let pos=0;return lpSplitLong(cl,P.L).map(t=>{const off=Math.max(0,cl.indexOf(t,pos));pos=off+t.length;return{t,sp:(u.cs||[])[ci]||'',g:u.from+(u.chunks.length>1?ci:0),cl,off}})}).filter(x=>x.t),vv=ttsVoice(P.L),r0=ttsRate(),rate=(o.lpSN&&!P.pass)?Math.max(.4,+(r0*.7).toFixed(2)):r0;
 P.spm=P.spm||{};const pitchOf=sp=>{if(!sp)return 1;if(!(sp in P.spm))P.spm[sp]=[1,1.3,.8,1.15][Object.keys(P.spm).length%4];return P.spm[sp]};
 if(!vv.v&&VZ.length){P.playing=false;lpCtl();return typeof svTawar=='function'?svTawar(P.L):toast('Suara '+libNm(P.L)+' belum terpasang.')}
 if(!ch.length){lpDone();return}
 const next=j=>{if(P.tok!=tok)return;if(j+1<ch.length)run(j+1);else lpDone()};
 const run=j=>{if(P.tok!=tok)return;const text=ch[j]&&ch[j].t;if(!text){next(j);return}
  rdSync(ch[j].g);const uc=ttsIt(text.replace(/\u0301/g,''),P.L,vv),ut=svU(uc);ut.onboundary=ev=>{if(P.tok!=tok||(ev&&ev.name&&ev.name!='word'))return;rdSync(ch[j].g,{cl:ch[j].cl,ix:ch[j].off+Math.round(((ev&&ev.charIndex)|0)*text.length/(uc.length||1))})};ut.lang=vv.v?vv.v.lang:vv.lc;if(vv.v)ut.voice=vv.v;ut.rate=rate;ut.pitch=pitchOf(ch[j].sp);
  let done=0,wd=0,poll=0,idle=0;const t1=Date.now();
  const fin=()=>{if(done||P.tok!=tok)return;done=1;clearTimeout(wd);clearInterval(poll);next(j)};
  const est=text.length*((P.L=='ja'||P.L=='zh'||P.L=='ko')?200:120)/rate+3000;wd=setTimeout(fin,est*(vv.v&&vv.v.vx?8:1.8));if(ch[j+1]&&vv.v&&vv.v.vx)svHangat(ch[j+1].t,P.L);else if(vv.v&&vv.v.vx&&P.units[P.idx+1])svHangat(lpClean(P.units[P.idx+1].chunks[0]||'',P.L),P.L);
  ut.onend=fin;ut.onerror=e=>{if(P.tok!=tok)return;if(e&&(e.error=='canceled'||e.error=='interrupted'))return;fin()};
  /* Android kadang tidak mengirim onend: bila antrean suara sudah kosong, anggap ucapan selesai */
  poll=setInterval(()=>{if(P.tok!=tok){clearInterval(poll);return}
   try{if(Date.now()-t1>900&&!SV.speaking&&!SV.pending){if(++idle>=3)fin()}else idle=0}catch(_){}},400);
  setTimeout(()=>{if(P.tok==tok){try{SV.speak(ut)}catch(e){fin()}}},40)};
 run(0)}
function lpAfter(fn,el){const o=lpO(),tok=LP.tok;const ms=o.lpPause=='sd'?Math.min(12000,Math.max(1000,el)):Math.max(0,+o.lpPause)*1000;
 LP.timer=setTimeout(()=>{if(LP&&LP.tok==tok)fn()},ms)}
function lpDone(){const P=LP;if(!P)return;const o=lpO(),el=Date.now()-P.t0;
 if(o.lpSN&&!P.pass){P.pass=1;lpAfter(()=>lpSpeak(),Math.min(el,800));return}
 if(P.blind&&!P.reveal){P.reveal=1;lpNow()}
 if(P.rep<(+o.lpRep)-1){P.rep++;P.pass=0;lpAfter(()=>lpSpeak(),el);return}
 P.rep=0;try{ltCnt('sd',1)}catch(e){}
 if(P.ab&&P.ab[1]!=null&&P.idx>=P.ab[1]){lpAfter(()=>{P.idx=P.ab[0];P.pass=0;P.peek=0;lpSpeak()},el);return}
 if(!o.lpAuto){P.playing=false;lpCtl();lpWake(0);return}
 if(P.idx+1<P.units.length){lpAfter(()=>{P.idx++;P.pass=0;P.peek=0;lpSpeak()},el)}
 else if(+o.lpLoop&&!(P.sleep&&P.sleep.end)){lpAfter(()=>{P.idx=0;P.pass=0;P.peek=0;lpSpeak()},el)}
 else lpFinish()}
function lpFinish(){const P=LP;if(!P)return;rdClr();P.playing=false;lpCtl();lpWake(0);const it=P.it;
 if(!it.temp){it.lp=0;if(!it.h){it.h=Date.now();it.n=(it.n|0)+1;toast('Selesai didengar ✓ Ditandai sudah didengar.')}else toast('Selesai.');save();if(typeof tab!='undefined'&&tab=='lib'&&!P.open)render();try{ltPlaylistNext(P)}catch(e){}}else toast('Selesai.')}
function lpPause(){const P=LP;if(!P)return;rdClr();P.tok++;clearTimeout(P.timer);try{SV.cancel()}catch(e){}P.playing=false;lpCtl();lpWake(0)}
function lpGo(i){const P=LP;if(!P)return;P.idx=Math.max(0,Math.min(P.units.length-1,i));P.rep=0;P.peek=0;P.pass=0;P.reveal=0;lpSpeak()}
function lpPar(d){const P=LP;if(!P)return;const cur=P.units[P.idx];if(!cur)return;let i=P.idx;
 if(d>0){while(i<P.units.length-1&&P.units[i].pi==cur.pi)i++}else{while(i>0&&P.units[i].pi==cur.pi)i--;while(i>0&&P.units[i-1].pi==P.units[i].pi)i--;if(P.units[P.idx].pi!=cur.pi||P.idx==0)i=Math.max(0,i)}
 if(d<0&&i==P.idx)i=Math.max(0,i-1);lpGo(i)}
function lpMode(m){const P=LP;if(!P||P.mode==m)return;const cur=P.units[P.idx],sent=cur?cur.from:0;lpO().lpM=m;save();
 const was=P.playing;lpPause();const b=lpBuild(P.it,m);P.mode=m;P.sents=b.sents;P.units=b.units;P.idx=Math.max(0,b.units.findIndex(u=>sent>=u.from&&sent<=u.to));P.rep=0;P.peek=0;P.ab=null;lpNow();lpBarR();lpCtl();lpChipsR();lpSetR();lpListR();if(was)lpSpeak()}
function lpAB(i){const P=LP;if(!P)return;if(!P.ab)P.ab=[i,null];else if(P.ab[1]==null){P.ab=i<P.ab[0]?[i,P.ab[0]]:[P.ab[0],i];toast('Loop A–B aktif: '+(P.ab[0]+1)+'–'+(P.ab[1]+1))}else{P.ab=null;toast('Loop A–B dimatikan')}
 lpChipsR();lpBarR();lpListCur()}
function lpSleep(){const P=LP;if(!P)return;const seq=[0,15,30,60,'end'],cur=P.sleep?(P.sleep.end?'end':P.sleep.m):0,n=seq[(seq.indexOf(cur)+1)%seq.length];
 clearTimeout(P.sleepT);P.sleep=0;
 if(n=='end'){P.sleep={end:1};toast('Berhenti di akhir teks')}else if(n){P.sleep={m:n};P.sleepT=setTimeout(()=>{if(LP===P){lpPause();P.sleep=0;lpChipsR();toast('Pewaktu tidur: pemutaran dihentikan')}},n*60000);toast('Pewaktu tidur '+n+' menit')}else toast('Pewaktu tidur mati');
 lpChipsR()}
function lpHdr(){const P=LP,s=typeof document!='undefined'&&document.getElementById('stSu');if(P&&s)s.textContent=libNm(P.L)+' · '+(P.mode=='p'?'Paragraf ':'Kalimat ')+(P.idx+1)+' / '+P.units.length}
function lpNow(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpNow');lpHdr();if(!P||!e)return;const u=P.units[P.idx]||{f:'',r:'',i:''},o=lpO();
 /* terjemahan: tiap kalimat punya blok sendiri, jadi sensor / lihat arti hanya membuka SATU blok yang diketuk */
 const parts=u.is&&u.is.filter(Boolean).length>1?u.is.filter(Boolean):(u.i?[u.i]:[]);let tr='';
 if(parts.length){tr=parts.map((t,j)=>{const pk=P.peek&&P.peek[j];
   if(o.lpT=='show')return`<div class="idn idnh" data-lp=idn data-v=${j}>${esc(t)}</div>`;
   if(o.lpT=='blur')return`<div class="idn idnh ltm mnh" data-lp=idn data-v=${j}>${esc(t)}</div>`;
   return pk?`<div class="idn idnh" data-lp=idn data-v=${j}>${esc(t)}</div>`:`<button class=mini data-lp=peek data-v=${j}>👁 Lihat arti${parts.length>1?' '+(j+1):''}</button>`}).join('')}
 else tr=`<small class=lbl>Tidak ada terjemahan untuk teks ini.</small>`;
 const rom=u.rs&&u.rs.filter(Boolean).length>1?u.rs.filter(Boolean).join(' '):u.r;
 const VH=typeof vtHtml=='function'?(t,j)=>vtHtml(P.L,t,{tr:(u.is&&u.is[j])||(u.chunks&&u.chunks.length==1?u.i:''),tg:(u.tgs&&u.tgs[j])||null}):t=>esc(t),VL=typeof vtLinks=='function'?(t,j)=>vtLinks(P.L,t,(u.is&&u.is[j])||(u.chunks&&u.chunks.length==1?u.i:'')):()=>'';
 const lf=u.cs&&u.cs.some(Boolean)?u.chunks.map((t,j)=>`<div class=lpf><b class=spk>${esc(u.cs[j]||'')}</b> ${VH(t,j)}${VL(t,j)}</div>`).join(''):(u.chunks&&u.chunks.length>1?u.chunks.map((t,j)=>`<span class=lpfc>${VH(t,j)}</span> `).join('')+u.chunks.map((t,j)=>VL(t,j)).join('').replace(/<\/div><div class=vtlks>/g,''):`<div class=lpf>${VH(u.f,0)}${VL(u.f,0)}</div>`);
 const bl=P.blind&&!P.reveal;
 e.innerHTML=`<div class="lpn${bl?' stblind':''}">${lf}${o.lpRom&&rom?`<div class="r rom">${esc(rom)}</div>`:''}${tr}${u.pa&&u.i?`<small class=lbl>Terjemahan seluruh paragraf</small>`:''}</div>${bl?'<div class=stbh>Ketuk untuk mengintip teks</div>':''}`;
 try{if(typeof xcHlApply=='function')xcHlApply()}catch(x){}}
function lpBarR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpBar');if(!P||!e)return;const n=P.units.length;
 e.innerHTML=n<=80?P.units.map((u,i)=>`<i class="${i<P.idx?'dn':i==P.idx?'cu':''}${P.ab&&i>=P.ab[0]&&i<=(P.ab[1]==null?P.ab[0]:P.ab[1])?' ab':''}"></i>`).join(''):`<span class=stfill style="width:${((P.idx+1)/n*100).toFixed(1)}%"></span>`;
 e.setAttribute('aria-valuemin',1);e.setAttribute('aria-valuemax',n);e.setAttribute('aria-valuenow',P.idx+1)}
function lpCtl(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpCtl');rdPPR();rdkR();try{ltMedia()}catch(x){}
 if(P&&P.open===0)lpMiniR();
 if(!P||!e)return;
 e.innerHTML=`<div class=lpc><button data-lp=pprev aria-label="Paragraf sebelumnya">${STIC.prev}</button><button data-lp=prev aria-label="Kalimat sebelumnya">${STIC.back}</button><button class=lpp data-lp=${P.playing?'pause':'play'} aria-label="${P.playing?'Jeda':'Putar'}">${P.playing?STIC.pause:STIC.play}</button><button data-lp=next aria-label="Kalimat berikutnya">${STIC.fwd}</button><button data-lp=pnext aria-label="Paragraf berikutnya">${STIC.next}</button></div>`;
 const hd=document.getElementById('lpHd');if(hd){hd.textContent=P.it.temp?'—':(P.it.h?'✓ Sudah didengar':'Tandai didengar');hd.disabled=!!P.it.temp}}
function lpChipsHtml(P,dock){const o=lpO(),sp=ttsRate(),T={show:'Tampil',blur:'Sensor',hide:'Sembunyi'},ab=P.ab;
 return `<span class=stsp><button data-lp=spm aria-label="Lebih lambat">−</button><b aria-live=polite>${sp.toFixed(2).replace(/0$/,'')}×</b><button data-lp=spp aria-label="Lebih cepat">+</button></span>`+
  `<button class="chip${+o.lpRep>1?' on':''}" data-lp=cyc data-o=lpRep>Ulang ${o.lpRep}×</button>`+
  `<button class="chip${+o.lpPause!==1?' on':''}" data-lp=cyc data-o=lpPause>Jeda ${o.lpPause=='sd'?'auto':o.lpPause+'s'}</button>`+
  (dock?'':`<button class="chip${o.lpT!='show'?' on':''}" data-lp=cyc data-o=lpT>Arti: ${T[o.lpT]}</button>`)+
  (typeof vtO=='function'?`<button data-vt-a=gq class="chip vgq${+vtO().vtG?' on':''}" aria-pressed=${!!+vtO().vtG} aria-label="Penanda grammar">🧩</button>`:'')+
  `<button class="chip${o.lpSN?' on':''}" data-lp=sn aria-pressed=${!!o.lpSN} title="Putar lambat dulu, lalu normal">🐢→1×</button>`+
  `<button class="chip${ab?' on':''}" data-lp=ab>${!ab?'A–B':ab[1]==null?'A:'+(ab[0]+1)+' → B?':'A–B '+(ab[0]+1)+'–'+(ab[1]+1)+' ✕'}</button>`+
  `<button class="chip${P.sleep?' on':''}" data-lp=sleep aria-label="Pewaktu tidur">😴${P.sleep?(P.sleep.end?' akhir':' '+P.sleep.m+'m'):''}</button>`+(dock?`<button class="chip${P.blind?' on':''}" data-lp=blind aria-pressed=${!!P.blind} title="Dengar murni: teks disamarkan">🙈 Murni</button>`+(P.blind?`<button class="chip${P.reveal?' on':''}" data-lp=reveal>👁 Intip</button>`:''):'')}
function lpChipsR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpChips');if(!P)return;rdkR();if(!e)return;e.innerHTML=lpChipsHtml(P)}
/* 8.7.3: dok pemutar di tab Baca (awalan rdk*): kontrol Dengar dipindah ke sini, memakai ulang aksi data-lp */
function rdkHtml(P){try{return`<div class=rdkc><button data-lp=pprev aria-label="Paragraf sebelumnya">${STIC.prev}</button><button data-lp=prev aria-label="Kalimat sebelumnya">${STIC.back}</button><button class=lpp data-lp=${P.playing?'pause':'play'} aria-label="${P.playing?'Jeda':'Putar'}">${P.playing?STIC.pause:STIC.play}</button><button data-lp=next aria-label="Kalimat berikutnya">${STIC.fwd}</button><button data-lp=pnext aria-label="Paragraf berikutnya">${STIC.next}</button><button class="${P.rdkOpen?'on':''}" data-lp=rdk aria-expanded=${!!P.rdkOpen} aria-label="Kontrol putar lainnya">⋯</button></div>${P.rdkOpen?`<div class="stch rdkh">${lpChipsHtml(P,1)}</div>`:''}`}catch(e){return''}}
function rdkR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('rdkd');if(!P||!e)return;e.innerHTML=rdkHtml(P)}
function rdkBlind(){const P=LP,r=typeof document!='undefined'&&document.getElementById('rdr');if(P&&r)r.classList.toggle('rdblind',!!(P.blind&&!P.reveal))}
function lpSetR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpSet');if(!P||!e)return;const o=lpO(),sg=(n,ops)=>`<div class=seg2>${ops.map(([v,t])=>`<button class="${o[n]==v?'on':''}" data-lp=opt data-o=${n} data-v="${v}">${t}</button>`).join('')}</div>`,vs=ttsVoices(P.L);
 e.hidden=!P.sheet;
 e.innerHTML=`<div class=stsc data-lp=sheet></div><div class=stsp2 role=dialog aria-label="Pengaturan pemutar"><div class=stgr></div><div class=sth><b>Pengaturan pemutar</b><button class=mini data-lp=sheet aria-label="Tutup pengaturan">✕</button></div><div class=stsb>`+
  `<small class=lbl>Satuan putar</small>${sg('lpM',[['s','Per kalimat'],['p','Per paragraf']])}`+
  `<small class=lbl>Jeda antar ${P.mode=='p'?'paragraf':'kalimat'}</small>${sg('lpPause',[[0,'0'],[1,'1 dtk'],[2,'2 dtk'],[3,'3 dtk'],[5,'5 dtk'],['sd','Seperti durasinya']])}`+
  `<small class=lbl>Ulangi tiap ${P.mode=='p'?'paragraf':'kalimat'}</small>${sg('lpRep',[[1,'1×'],[2,'2×'],[3,'3×'],[5,'5×']])}`+
  (typeof vtBar=='function'?vtBar(P.L):'')+
  ((P.L=='ja'||P.L=='zh')?`<small class=lbl>Romanisasi${P.it.ps.some(p=>p.r&&p.r.length)?'':' (otomatis, perkiraan)'}</small>${sg('lpRom',[[1,'Tampil'],[0,'Sembunyi']])}`:'')+
  `<label class=fcl><span><input type=checkbox data-lpc=lpAuto${o.lpAuto?' checked':''}> Lanjut otomatis ke berikutnya</span></label><label class=fcl><span><input type=checkbox data-lpc=lpLoop${+o.lpLoop?' checked':''}> Ulangi dari awal setelah selesai</span></label><label class=fcl><span><input type=checkbox data-lpc=lpSN${+o.lpSN?' checked':''}> Lambat dulu, lalu normal (🐢→1×)</span></label>`+
  `<label class=fcl><span>Suara</span><select data-lpv=1 style="width:auto;max-width:60%"><option value="">Otomatis</option>${vs.map(v=>`<option value="${esc(v.voiceURI)}"${(S.o.lpV||{})[P.L]==v.voiceURI?' selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>`+
  `<small>${vs.length?'Kualitas dan kecepatan dasar tiap suara berbeda; coba suara lain bila terasa lambat atau kaku.':'Belum ada suara '+esc(libNm(P.L))+' di perangkat ini. Pasang suara bahasa tersebut di pengaturan sistem (Text-to-speech).'}</small>`+
  `<button id=lpHd data-lp=heard style="width:100%;margin-top:10px">${P.it.temp?'—':(P.it.h?'✓ Sudah didengar':'Tandai didengar')}</button></div></div>`}
function lpListR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpList'),h=document.getElementById('lpLh');if(!P||!e)return;if(h)h.innerHTML=(P.mode=='p'?'Daftar paragraf':'Daftar kalimat')+` <small>(tahan 2 baris = loop A–B)</small> <button class="mini lnk" data-lp=cur style="float:right">↧ Ke yang sedang diputar</button>`;
 const full=lpO().lpLs!='s'&&typeof vtHtml=='function',tm=S.o.rdt=='off'?0:S.o.rdt=='blur'?1:2,rm=P.L=='ja'||P.L=='zh'||P.L=='fr',lim=Math.max(P.lim||40,P.idx+12),N=Math.min(lim,P.units.length);
 e.innerHTML=P.units.slice(0,N).map((u,i)=>{if(!full)return`<div class="lpi${i==P.idx?' cur':''}" data-lp=go data-v=${i}><i>${i+1}</i><span>${esc(u.f)}</span></div>`;
  const ch=u.chunks&&u.chunks.length>1?u.chunks:[u.f],rr=u.rs&&u.rs.filter(Boolean).length>1?u.rs.filter(Boolean).join(' '):u.r;
  return`<div class="lpi${i==P.idx?' cur':''}" data-lp=go data-v=${i}><i>${i+1}</i><span>${ch.map((t,j)=>vtHtml(P.L,t,{tr:(u.is&&u.is[j])||(ch.length==1?u.i:''),tg:(u.tgs&&u.tgs[j])||null})).join(' ')}${rm&&rr?`<div class="r rom">${esc(rr)}</div>`:''}${tm&&u.i?`<div class="idn${tm==1?' ltm mnh':''}">${esc(u.i)}</div>`:''}</span></div>`}).join('')+(N<P.units.length?`<button data-lp=more style="margin:8px;width:calc(100% - 16px)">Tampilkan lebih banyak (${P.units.length-N})</button>`:'');lpListCur()}
function lpListCur(){const P=LP,e=typeof document!='undefined'&&document.getElementById('lpList');if(!P||!e)return;e.querySelectorAll('.lpi').forEach((x,i)=>{x.classList.toggle('cur',i==P.idx);x.classList.toggle('ab',!!(P.ab&&i>=P.ab[0]&&i<=(P.ab[1]==null?P.ab[0]:P.ab[1])))})}
/* tidak ada scroll otomatis: pergantian kalimat tidak boleh menggeser layar. Tombol “Ke yang sedang diputar” menggulung atas permintaan. */
function lpScrollCur(){const c=document.querySelector('#lpList .lpi.cur'),sc=document.getElementById('lpList');if(c&&sc)sc.scrollTop+=c.getBoundingClientRect().top-sc.getBoundingClientRect().top-8}
/* ---------------------------------------------------------------------------------------------
   6b. MODE BACA modern (8.3.1): header lengket, Aa, Arti, ⋯, satu ▶ per kalimat, fokus, resume it.rp, tandai dibaca + Urungkan, it.bm, karaoke
   --------------------------------------------------------------------------------------------- */
const RDSZ=[.95,1.05,1.15,1.3,1.5],RDRE=/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
function rdO(){const o=S.o;if(o.rdSz==null)o.rdSz=2;if(o.rdLh==null)o.rdLh=1;if(o.rdW==null)o.rdW=1;if(o.rdSf==null)o.rdSf=0;if(o.rdFol==null)o.rdFol=1;if(o.rdF==null)o.rdF=0;return o}
const rdStyle=o=>`--rsz:${RDSZ[o.rdSz]||1.15}rem;--rlh:${[1.45,1.7,2][o.rdLh]||1.7};--rw:${[30,38,60][o.rdW]||38}rem`;
const rdMode=()=>S.o.rdt=='off'?0:S.o.rdt=='blur'?1:2;
function rdMins(it){const rm=it.L=='ja'||it.L=='zh',n=it.ps.reduce((s,p)=>s+p.f.reduce((q,f)=>q+(rm?String(f).replace(/\s/g,'').length:(String(f).trim().split(/\s+/).length)),0),0);return Math.max(1,Math.round(n/(rm?160:110)))}
function rdSentHtml(P,pi,si,g){const it=P.it,p=it.ps[pi],a=p.a!==0,m=rdMode(),rom=it.L=='ja'||it.L=='zh'||it.L=='fr',f=p.f[si],tr1=a?(p.i[si]||''):'',op=!!P.rdo[g],bm=it.bm&&it.bm[g]!=null;
 let rr=p.r&&p.r.length&&a?(p.r[si]||''):'',au=0;if(!rr&&rom&&a){rr=libAutoRom(it.L,f);au=1}
 const sp=p.sp&&p.sp[si]?`<b class=spk>${esc(p.sp[si])}</b> `:'',wa=p.wm&&p.wm[si]?` data-wm="${esc(p.wm[si])}"`:'',t=a&&p.i[si]?(m==2||op?`<div class="idn idnh" data-rd=idn${wa}>${esc(p.i[si])}</div>`:m==1?`<div class="idn idnh ltm mnh" data-rd=idn${wa}>${esc(p.i[si])}</div>`:''):'',nt=bm&&it.bm[g]?`<div class=rdnt>📝 ${esc(it.bm[g])}</div>`:'';
 return`<div class="rds rdx${P.rc==g?' on':''}${op?' op':''}" data-g=${g} data-rd=sent><div class=rdl>${bm?'<span class=rdbm aria-label="Penanda">🔖</span>':''}${sp}<span class=rdq>${typeof vtHtml=='function'?vtHtml(it.L,f,{tr:tr1,tg:p.tg&&p.tg[si]||null}):esc(f)}</span><button class="mini lbgo" data-rd=go data-v=${g} aria-label="Putar dari kalimat ini">▶</button></div>`+
  (rr?`<div class="r rom${au?' auto':''}">${esc(rr)}</div>`:'')+t+nt+(op?(typeof vtLinks=='function'?vtLinks(it.L,f,tr1):'')+`<div class=rdac><button data-rd=bm data-v=${g}>${bm?'✓ Penanda':'🔖 Penanda'}</button><button data-rd=note data-v=${g}>📝 Catatan</button></div>`:'')+(typeof gmTagChips=='function'?gmTagChips(p,si):'')+`</div>`}
function rdPar(P,pi){const p=P.it.ps[pi],g0=P.rg0[pi],m=rdMode();
 return`<div class="rdp${P.rc>=g0&&P.rc<g0+p.f.length?' on':''}" data-p=${pi}>`+p.f.map((f,si)=>rdSentHtml(P,pi,si,g0+si)).join('')+(p.a===0&&m?`${p.r&&p.r.length?`<div class="r rom">${esc(p.r.join(' '))}</div>`:''}${p.i.length?`<div class="idn${m==1?' ltm mnh':''}"><small>Terjemahan paragraf:</small> ${esc(p.i.join(' '))}</div>`:''}`:'')+`</div>`}
function rdMoreHtml(P,target){let h='';while(P.rdP<P.it.ps.length&&P.rdS<target){h+=rdPar(P,P.rdP);P.rdS+=P.it.ps[P.rdP].f.length;P.rdP++}return h}
function rdHd(P){const it=P.it,o=rdO(),tot=P.sents.length,A={0:'Sembunyi',1:'Ketuk',2:'Tampil'}[rdMode()];
 return`<div class=rdbar><button class="rdpp" data-rd=pp aria-label="${P.playing?'Jeda':'Putar'}">${P.playing?STIC.pause:STIC.play}</button><button data-rd=aa aria-expanded=${P.rdPn=='aa'} aria-label="Ukuran teks">Aa</button><button data-rd=arti aria-label="Tampilan arti">Arti<span class=rdst>: ${A}</span></button>${it.L=='ja'||it.L=='zh'?`<button data-rd=rom aria-label="Tampilan romanisasi" aria-pressed=${S.o.rdr=='on'}>${it.L=='ja'?'Romaji':'Pinyin'}<span class=rdst>: ${S.o.rdr=='on'?'Tampil':'Ketuk'}</span></button>`:''}<button class="${o.rdF?'on':''}" data-rd=focus aria-pressed=${!!o.rdF}>◎ Fokus</button><button class="${o.rdFol?'on':''}" data-rd=fol aria-pressed=${!!o.rdFol} aria-label="Ikuti otomatis" title="Gulir mengikuti suara">⤓<span class=rdst> Ikuti</span></button><button data-rd=menu aria-expanded=${P.rdPn=='mn'} aria-label="Kelola teks">⋯</button></div><div class=rdinf><span id=rdn>${Math.min(tot,(P.rv|0)+1)} / ${tot}</span><span>≈ ${rdMins(it)} mnt${it.r?' · ✓ dibaca':''}</span></div><i class=rdpg id=rdpg style="width:${tot?(((P.rv|0)+1)/tot*100).toFixed(1):0}%"></i>`}
function rdFoot(P){const it=P.it;return(it.temp?'':`<div class=rdend>${it.r?`<span>✓ Sudah dibaca</span><button data-rd=unread>Urungkan</button>`:`<button class=pri data-rd=read>✓ Tandai dibaca</button>`}</div>`)+(P.rdP>=it.ps.length&&!it.temp?(it.nt?`<details class=lbn><summary>Catatan pembentuk dari AI</summary><div class=gsub style="white-space:pre-line">${esc(it.nt)}</div></details>`:'')+libAnaView(it):'')}
function rdHtml(P){const o=rdO();P.rdo=P.rdo||{};P.rdP=0;P.rdS=0;let a=0;P.rg0=P.it.ps.map(p=>{const g=a;a+=p.f.length;return g});if(P.rc==null)P.rc=-1;if(P.rv==null)P.rv=(!P.it.temp&&P.it.rp)|0;
 return`<div class="rdr${P.blind&&!P.reveal?' rdblind':''}" id=rdr data-f=${o.rdF} data-sf=${o.rdSf} style="${rdStyle(o)}"><div class=rdhd id=rdhd>${rdHd(P)}</div><div class=rdpn id=rdpn hidden></div><div class=rdtx id=rdtx>${rdMoreHtml(P,Math.max(20,(P.rv|0)+14))}</div><div id=rdft>${rdFoot(P)}</div><div class=rdkd id=rdkd>${rdkHtml(P)}</div></div>`}
function rdPnR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('rdpn');if(!P||!e)return;const o=rdO(),it=P.it;e.hidden=!P.rdPn;
 const sg=(n,ops)=>`<div class=seg2>${ops.map(([v,t])=>`<button class="${o[n]==v?'on':''}" data-rd=set data-o=${n} data-v=${v}>${t}</button>`).join('')}</div>`;
 if(P.rdPn=='aa')e.innerHTML=`<small class=lbl>Ukuran huruf</small><div class=rdsz><button data-rd=sz data-v=-1 aria-label="Perkecil">A−</button><b>${Math.round(RDSZ[o.rdSz]*100)}%</b><button data-rd=sz data-v=1 aria-label="Perbesar">A+</button></div><small class=lbl>Jarak baris</small>${sg('rdLh',[[0,'Rapat'],[1,'Normal'],[2,'Lega']])}<small class=lbl>Lebar kolom</small>${sg('rdW',[[0,'Sempit'],[1,'Sedang'],[2,'Lebar']])}<small class=lbl>Huruf</small>${sg('rdSf',[[0,'Sans'],[1,'Serif']])}<small class=lbl>Mode fokus</small>${sg('rdF',[[0,'Mati'],['s','Kalimat'],['p','Paragraf']])}`+`<small class=lbl>Garis bawah kosakata &amp; grammar</small><button data-lp=sheet style="width:100%">🎨 Atur di Pengaturan ⚙</button>`;
 else if(P.rdPn=='mn'){const bm=it.bm?Object.keys(it.bm).map(Number).sort((a,b)=>a-b):[];
  e.innerHTML=(it.temp?'':`<div class=rdmn><button data-rd=ren>✎ Ganti judul</button><button data-rd=mv>⇄ Pindah ke ${libKind(it)=='r'?'Dialog':'Teks'}</button><button data-rd=del style="color:var(--bad)">🗑 Hapus</button></div>`)+`<small class=lbl>Penanda${bm.length?' ('+bm.length+')':''}</small>`+(bm.length?bm.map(g=>`<button class=rdbk data-rd=jump data-v=${g}>🔖 ${g+1}. ${esc(String((P.sents[g]||{f:''}).f).slice(0,60))}</button>`).join(''):'<small>Belum ada. Ketuk kalimat → 🔖 Penanda.</small>')+(P.rc>=0?`<button class=rdbk data-rd=jump data-v=${P.rc}>↧ Ke kalimat ${P.rc+1}</button>`:'')}}
function rdHdR(){const P=LP,e=typeof document!='undefined'&&document.getElementById('rdhd');if(P&&e)e.innerHTML=rdHd(P)}
function rdPPR(){const P=LP,b=typeof document!='undefined'&&document.querySelector('#rdhd .rdpp');if(P&&b){b.innerHTML=P.playing?STIC.pause:STIC.play;b.setAttribute('aria-label',P.playing?'Jeda':'Putar')}}
function rdAppend(P,target){const e=document.getElementById('rdtx');if(!e||P.rdP>=P.it.ps.length)return;e.insertAdjacentHTML('beforeend',rdMoreHtml(P,target));if(P.rdP>=P.it.ps.length){const f=document.getElementById('rdft');if(f)f.innerHTML=rdFoot(P)}}
function rdFootR(){const P=LP,f=typeof document!='undefined'&&document.getElementById('rdft');if(P&&f)f.innerHTML=rdFoot(P)}
function rdGet(g){return typeof document!='undefined'?document.querySelector('#rdtx .rds[data-g="'+g+'"]'):null}
function rdEnsure(P,g){let el=rdGet(g);while(!el&&P.rdP<P.it.ps.length){rdAppend(P,P.rdS+20);el=rdGet(g)}return el}
function rdAfter(){const P=LP,sc=document.getElementById('stBd');if(!P||!sc)return;rdPnR();sc.scrollTop=P.rdSt||0;
 if(!P.rdRes){P.rdRes=1;const g=P.it.temp?0:(P.it.rp|0);if(g>0&&g<P.sents.length){const el=rdEnsure(P,g);if(el){rdScrollTo(el,0);toast('Lanjut membaca dari kalimat '+(g+1)+' ✓')}}}}
function rdScrollTo(el,smooth){const sc=document.getElementById('stBd'),hd=document.getElementById('rdhd');if(!sc||!el)return;const hh=hd?hd.offsetHeight:0,r=el.getBoundingClientRect(),s=sc.getBoundingClientRect(),y=sc.scrollTop+r.top-s.top-hh-(smooth?(s.height-hh)*.28:8),red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;sc.scrollTo({top:Math.max(0,y),behavior:smooth&&!red?'smooth':'auto'})}
function rdMark(g){const P=LP;if(!P)return;P.rc=g;const c=document.getElementById('rdtx');if(!c)return;c.querySelectorAll('.rds.on,.rdp.on').forEach(x=>x.classList.remove('on'));const el=rdGet(g);if(el){el.classList.add('on');if(el.parentNode)el.parentNode.classList.add('on')}return el}
/* karaoke: sorot kalimat (selalu) + kata aktif (CSS Custom Highlight API bila ada; kalau tidak, hanya kalimat) */
function rdSync(g,w){const P=LP;if(!P||typeof document=='undefined')return;if(P.blind&&P.reveal)P.reveal=0;rdkBlind();if(P.tab=='b')rdEnsure(P,g);const el=rdMark(g);if(!el)return;
 if(P.tab=='b'&&P.playing&&rdO().rdFol&&Date.now()-(P.rdUs||0)>3500){const sc=document.getElementById('stBd'),hd=document.getElementById('rdhd');if(sc){const r=el.getBoundingClientRect(),s=sc.getBoundingClientRect(),t0=s.top+(hd?hd.offsetHeight:0)+6;if(r.top<t0||r.bottom>s.bottom-40)rdScrollTo(el,1)}}
 rdHl(el,w)}
function rdHl(el,w){try{if(typeof CSS=='undefined'||!CSS.highlights||typeof Highlight=='undefined')return;CSS.highlights.delete('rdkw');
 if(!el||!w||!w.cl||LP.L=='ja'||LP.L=='zh')return;let n=-1,i=0,m;RDRE.lastIndex=0;const ws=[];while((m=RDRE.exec(w.cl))){ws.push(m);if(m.index<=w.ix)n=i;i++}
 if(n<0||!ws[n])return;const t=el.querySelector(".rdq");if(!t)return;const tw=document.createTreeWalker(t,NodeFilter.SHOW_TEXT),ns=[];let full='',x;while((x=tw.nextNode())){ns.push([x,full.length]);full+=x.nodeValue}
 const d=[];RDRE.lastIndex=0;while((m=RDRE.exec(full)))d.push(m);const dm=d[n];if(!dm||dm[0].toLowerCase()!=ws[n][0].toLowerCase())return;
 const loc=o=>{for(let k=ns.length-1;k>=0;k--)if(ns[k][1]<=o)return[ns[k][0],o-ns[k][1]];return null},a=loc(dm.index),b=loc(dm.index+dm[0].length-1);if(!a||!b)return;
 const r=document.createRange();r.setStart(a[0],a[1]);r.setEnd(b[0],b[1]+1);CSS.highlights.set('rdkw',new Highlight(r))}catch(e){}}
function rdClr(){try{if(typeof CSS!='undefined'&&CSS.highlights)CSS.highlights.delete('rdkw')}catch(e){}}
function rdSnack(msg,lbl,fn){if(typeof document=='undefined')return;let e=document.getElementById('rdsn');if(!e){e=document.createElement('div');e.id='rdsn';e.setAttribute('role','status');document.body.appendChild(e)}
 e.innerHTML=`<span>${esc(msg)}</span><button data-rd=snack>${esc(lbl)}</button>`;e.className='on';rdSnack.fn=fn;clearTimeout(rdSnack.t);rdSnack.t=setTimeout(()=>{e.className='';rdSnack.fn=null},6000)}
function rdSetRead(it,on){if(on){it.rpPrev=it.rp|0;it.r=Date.now();it.rp=0}else{it.r=0;it.rp=it.rpPrev|0;delete it.rpPrev}save();rdHdR();rdFootR();if(typeof tab!='undefined'&&tab=='lib'&&typeof render=='function')render()}
function rdScroll(sc){const P=LP;if(!P||P.tab!='b')return;if(P.rdRaf)return;P.rdRaf=1;requestAnimationFrame(()=>{P.rdRaf=0;if(!LP||LP!==P||P.tab!='b')return;
 P.rdSt=sc.scrollTop;const hd=document.getElementById('rdhd'),t0=sc.getBoundingClientRect().top+(hd?hd.offsetHeight:0)+2;let g=P.rv|0;
 for(const el of sc.querySelectorAll('#rdtx .rds')){if(el.getBoundingClientRect().bottom>t0){g=+el.dataset.g;break}}
 P.rv=g;const tot=P.sents.length,n=document.getElementById('rdn'),pg=document.getElementById('rdpg');if(n)n.textContent=(g+1)+' / '+tot;if(pg)pg.style.width=((g+1)/tot*100).toFixed(1)+'%';
 if(!P.it.temp&&!P.it.r){P.it.rp=g;clearTimeout(lpSvT);lpSvT=setTimeout(()=>{try{save()}catch(e){}},1200)}
 const left=sc.scrollHeight-sc.scrollTop-sc.clientHeight;
 if(P.rdP<P.it.ps.length&&left<600)rdAppend(P,P.rdS+20);
 else if(P.rdP>=P.it.ps.length&&left<90&&sc.scrollTop>40&&!P.it.temp&&!P.it.r){rdSetRead(P.it,1);rdSnack('Ditandai sudah dibaca ✓','Urungkan',()=>rdSetRead(P.it,0))}})}
function rdAct(b,e){const P=LP;if(!P)return;const a=b.dataset.rd,v=b.dataset.v,it=P.it,o=rdO();
 if(a=='snack'){const f=rdSnack.fn;rdSnack.fn=null;const s=document.getElementById('rdsn');if(s)s.className='';if(f)f();return}
 if(a=='idn'){try{xcHlBaca(b)}catch(x){}return}
  if(a=='sent'){const g=+b.dataset.g;P.rdo[g]=P.rdo[g]?0:1;const el=rdGet(g);if(el){const pi=+el.parentNode.dataset.p,si=g-P.rg0[pi],on=P.rc==g;el.outerHTML=rdSentHtml(P,pi,si,g);if(on||true)rdMark(g)}return}
 if(a=='go'){P.pass=0;rdMark(+v);lpGoS(+v);return}
 if(a=='pp'){if(P.playing)lpPause();else{P.pass=0;if(P.rc>=0)lpGoS(P.rc);else lpSpeak()}return}
 if(a=='aa'||a=='menu'){const k=a=='aa'?'aa':'mn';P.rdPn=P.rdPn==k?'':k;rdPnR();rdHdR();return}
 if(a=='rom'){S.o.rdr=S.o.rdr=='on'?'blur':'on';document.body.classList.toggle('romon',S.o.rdr=='on');save();rdHdR();return}
 if(a=='arti'){S.o.rdt=rdMode()==2?'blur':rdMode()==1?'off':'on';save();lpStudioR();return}
 if(a=='focus'){o.rdF=o.rdF?0:(P.rdFp||'s');if(o.rdF)P.rdFp=o.rdF;save();const r=document.getElementById('rdr');if(r)r.dataset.f=o.rdF;rdHdR();return}
 if(a=='fol'){o.rdFol=o.rdFol?0:1;save();rdHdR();return}
 if(a=='sz'){o.rdSz=Math.max(0,Math.min(RDSZ.length-1,o.rdSz+(+v)));save();rdApply();rdPnR();return}
 if(a=='set'){const n=b.dataset.o;o[n]=(n=='rdF'&&isNaN(+v))?v:+v||(v==0?0:v);if(n=='rdF'&&v!='0')P.rdFp=v;save();rdApply();rdPnR();rdHdR();return}
 if(a=='read'){rdSetRead(it,1);rdSnack('Ditandai sudah dibaca ✓','Urungkan',()=>rdSetRead(it,0));return}
 if(a=='unread'){rdSetRead(it,0);return}
 if(a=='jump'){P.rdPn='';rdPnR();rdHdR();const el=rdEnsure(P,+v);if(el){rdMark(+v);rdScrollTo(el,1)}return}
 if(a=='bm'){const g=+v;it.bm=it.bm||{};if(it.bm[g]!=null)delete it.bm[g];else it.bm[g]='';save();rdRedo(g);return}
 if(a=='note'){const g=+v,n=prompt('Catatan untuk kalimat '+(g+1)+':',(it.bm&&it.bm[g])||'');if(n==null)return;it.bm=it.bm||{};if(n.trim())it.bm[g]=n.trim().slice(0,300);else if(it.bm[g]!=null&&!it.bm[g])delete it.bm[g];else if(!n.trim())delete it.bm[g];save();rdRedo(g);return}
 if(a=='ren'){const n=prompt('Judul baru:',it.t);if(n&&n.trim()){it.t=n.trim().slice(0,120);save();const ti=document.getElementById('stTi');if(ti)ti.textContent=it.t}return}
 if(a=='mv'){it.k=libKind(it)=='r'?'d':'r';S.o.libSec=it.k;save();toast('Dipindah ke '+LIBKN[it.k]+' ✓');rdPnR();return}
 if(a=='del'){lpStop();libHapus(it);return}}
function rdRedo(g){const P=LP,el=rdGet(g);if(!P||!el)return;const pi=+el.parentNode.dataset.p;el.outerHTML=rdSentHtml(P,pi,g-P.rg0[pi],g);rdMark(g)}
function rdApply(){const r=document.getElementById('rdr');if(!r)return;const o=rdO();r.setAttribute('style',rdStyle(o));r.dataset.f=o.rdF;r.dataset.sf=o.rdSf}
if(typeof document!='undefined'){
let lpTx=0,lpTy=0,lpLpT=0;
document.addEventListener('touchstart',e=>{const t=e.touches[0];lpTx=t.clientX;lpTy=t.clientY;const r=e.target.closest&&e.target.closest('.stm .lpi');clearTimeout(lpLpT);
 if(r&&LP){const i=+r.dataset.v;lpLpT=setTimeout(()=>{LP&&(LP.lpg=Date.now(),lpAB(i))},520)}},{passive:true});
document.addEventListener('touchmove',()=>clearTimeout(lpLpT),{passive:true});
document.addEventListener('touchend',e=>{clearTimeout(lpLpT);if(!LP||!e.target.closest||!e.target.closest('#lpNow'))return;const t=e.changedTouches[0],dx=t.clientX-lpTx,dy=t.clientY-lpTy;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){LP.sw=Date.now();lpGo(LP.idx+(dx<0?1:-1))}},{passive:true});
document.addEventListener('click',e=>{if(!LP)return;
 const m=document.getElementById('stm');
 if(m&&e.target===m){lpClose();return}
 if(e.target.closest&&e.target.closest('.vt,.vtlk,.vg,#vtp'))return;
 const b=e.target.closest('[data-lp]');if(!b)return;const a=b.dataset.lp,P=LP,o=lpO();
 if(a=='go'&&P.lpg&&Date.now()-P.lpg<700){e.stopPropagation();return}
 e.stopPropagation();
 if(a=='close')lpClose();else if(a=='stop')lpStop();else if(a=='expand')lpShow('d');
 else if(a=='tab'){if(P.lt&&b.dataset.v!='l')ltExit(P,1);P.tab=b.dataset.v=='d'?'b':b.dataset.v;lpStudioR()}
 else if(a=='sheet'){P.sheet=P.sheet?0:1;lpSetR()}
 else if(a=='play'){P.pass=0;lpSpeak()}else if(a=='pause')lpPause();else if(a=='next')lpGo(P.idx+1);else if(a=='prev')lpGo(P.idx-1);else if(a=='pnext')lpPar(1);else if(a=='pprev')lpPar(-1);else if(a=='rep'){P.rep=0;P.pass=0;lpSpeak()}
 else if(a=='go')lpGo(+b.dataset.v);
 else if(a=='more'){P.lim=(P.lim||40)+40;lpListR()}
 else if(a=='seek'){const r=b.getBoundingClientRect(),n=P.units.length;lpGo(Math.max(0,Math.min(n-1,Math.floor((e.clientX-r.left)/Math.max(1,r.width)*n))))}
 else if(a=='card'){if(P.blind&&!P.reveal){P.reveal=1;lpNow();return}const t=Date.now();if(P.sw&&t-P.sw<400)return;if(P.tap&&t-P.tap<350){P.tap=0;P.rep=0;P.pass=0;lpSpeak()}else P.tap=t}
 else if(a=='cur')lpScrollCur();
 else if(a=='idn'){try{xcHlToggle(+b.dataset.v||0)}catch(x){}}
 else if(a=='peek'){P.peek=P.peek||{};P.peek[+b.dataset.v||0]=1;lpNow()}
 else if(a=='spm'||a=='spp'){const v=Math.max(.5,Math.min(1.3,Math.round((ttsRate()+(a=='spp'?.1:-.1))*100)/100));S.o.ttsr=v;save();lpChipsR();if(P.playing){P.pass=0;lpSpeak()}}
 else if(a=='cyc'){const n=b.dataset.o,seq=n=='lpRep'?[1,2,3,5]:n=='lpPause'?[0,1,2,3,'sd']:['show','blur','hide'],i=seq.findIndex(x=>x==o[n]);o[n]=seq[(i+1)%seq.length];save();lpChipsR();lpNow();lpSetR()}
 else if(a=='sn'){o.lpSN=o.lpSN?0:1;save();lpChipsR();lpSetR()}
 else if(a=='ab')lpAB(P.idx);else if(a=='sleep')lpSleep();
 else if(a=='blind'){P.blind=P.blind?0:1;P.reveal=0;if(P.tab!='b'){P.tab='b';lpStudioR()}rdkBlind();rdkR();if(P.blind&&!P.playing)lpSpeak()}
  else if(a=='reveal'){P.reveal=P.reveal?0:1;rdkBlind();rdkR()}
  else if(a=='rdk'){P.rdkOpen=P.rdkOpen?0:1;rdkR()}
 else if(a=='opt'){const n=b.dataset.o,v=b.dataset.v;if(n=='lpM')lpMode(v);else{o[n]=(n=='lpT'||n=='lpLs')?v:(v=='sd'?'sd':+v);save();lpSetR();lpNow();lpChipsR();if(n=='lpLs')lpListR()}}
 else if(a=='heard'&&!P.it.temp){P.it.h=P.it.h?0:Date.now();save();lpCtl();lpSetR();if(typeof tab!='undefined'&&tab=='lib')render()}},true);
document.addEventListener('change',e=>{const t=e.target;if(!LP||!t.dataset)return;
 if(t.dataset.lpc){lpO()[t.dataset.lpc]=t.checked?1:0;save();lpChipsR()}
 else if(t.dataset.lpv){S.o.lpV=S.o.lpV||{};if(t.value)S.o.lpV[LP.L]=t.value;else delete S.o.lpV[LP.L];save();if(LP.playing)lpSpeak()}});
document.addEventListener('keydown',e=>{if(!LP)return;const tg=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)&&e.key!='Escape')return;
 if(!document.getElementById('stm')){return}
 if(e.key=='Escape'){if(LP.sheet){LP.sheet=0;lpSetR()}else lpClose()}else if(e.key==' '){e.preventDefault();LP.playing?lpPause():lpSpeak()}else if(e.key=='ArrowRight'){e.preventDefault();lpGo(LP.idx+1)}else if(e.key=='ArrowLeft'){e.preventDefault();lpGo(LP.idx-1)}else if(e.key=='r'||e.key=='R'){LP.rep=0;LP.pass=0;lpSpeak()}});
document.addEventListener('click',e=>{if(!LP||!e.target.closest)return;
 if(e.target.closest('.vt,.vtlk,.vg,#vtp,a'))return;
 const b=e.target.closest('[data-rd]');if(b){if(b.dataset.rd=='sent'&&e.target.closest('button,.rdac'))return;e.stopPropagation();rdAct(b,e);return}
 const a=e.target.closest('#stBd [data-a]');if(a&&/^(libana|libanamore|libgm)$/.test(a.dataset.a))setTimeout(rdFootR,30);
 else if(a&&/^(libpick|libfind)$/.test(a.dataset.a))setTimeout(()=>{if(LP)lpClose()},0)},true);
document.addEventListener('click',e=>{const s=document.getElementById('rdsn');if(!s||!e.target.closest)return;const b=e.target.closest('#rdsn [data-rd=snack]');if(b){const f=rdSnack.fn;rdSnack.fn=null;s.className='';if(f)f()}},false);
document.addEventListener('scroll',e=>{const sc=e.target;if(LP&&sc&&sc.id=='stBd'&&sc.classList.contains('stread'))rdScroll(sc)},true);
['touchstart','wheel'].forEach(n=>document.addEventListener(n,e=>{if(LP&&e.target.closest&&e.target.closest('.stread'))LP.rdUs=Date.now()},{passive:true,capture:true}));
try{speechSynthesis.addEventListener('voiceschanged',()=>{if(LP)lpSetR()})}catch(e){}
document.addEventListener('visibilitychange',()=>{if(LP&&!document.hidden&&LP.playing&&!LP.wl)lpWake(1)});
}


/* ---------------------------------------------------------------------------------------------
   6c. LATIH (8.3.1 Fase 3): Dikte, Rumpang dengar, Shadowing, Playlist, statistik sesi, eksperimen (Media Session, rekam suara)
   Event memakai data-lt (Studio=data-lp, Mode Baca=data-rd, daftar=data-a). Kode DOM hanya di dalam pelindung `typeof document`.
   --------------------------------------------------------------------------------------------- */
function ltO(){const o=S.o;if(o.ltTol==null)o.ltTol=1;if(o.ltPl==null)o.ltPl=0;if(o.ltMS==null)o.ltMS=0;if(o.ltRec==null)o.ltRec=0;if(o.ltSub!='s')o.ltSub='k';if(!o.ses||typeof o.ses!='object')o.ses={};return o}
function ltDay(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ltCnt(k,n){const o=ltO(),d=ltDay(),r=o.ses[d]||(o.ses[d]={rd:0,hr:0,sd:0});r[k]=(r[k]|0)+n;const ks=Object.keys(o.ses);if(ks.length>150)ks.sort().slice(0,ks.length-120).forEach(x=>delete o.ses[x])}
const ltStrip=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase();
const ltN1=(w,tol)=>tol?ltStrip(w):String(w).toLowerCase().normalize('NFC');
function ltLcs(a,b){const n=a.length,m=b.length,t=[];for(let i=0;i<=n;i++){t.push(new Array(m+1).fill(0))}
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
 const ia=[];let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){ia.push(i);i++;j++}else if(t[i+1][j]>=t[i][j+1])i++;else j++}return{n:t[0][0],ia}}
/* bandingkan jawaban dengan kalimat asli: toleran aksen (opsional) dan romaji/pinyin untuk ja/zh */
function ltCmp(exp,got,L,tol){exp=String(exp||'');got=String(got||'');
 if(L=='ja'||L=='zh'){const nm=s=>s.normalize('NFC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,''),e=nm(exp),g=nm(got);let ok=!!e&&e==g,note=0;
  if(!ok&&tol&&g&&/^[a-z0-9\s'’-]+$/i.test(got.trim())){let r='';try{r=typeof libAutoRom=='function'?libAutoRom(L,exp):''}catch(x){}const a=ltStrip(r).replace(/[^a-z0-9]/g,''),b=ltStrip(got).replace(/[^a-z0-9]/g,'');if(a&&a==b){ok=true;note=1}}
  const acc=ok?1:(e.length?ltLcs([...e],[...g]).n/e.length:0);return{ok,acc,note,html:esc(exp)}}
 const toks=[...exp.matchAll(/[\p{L}\p{N}]+/gu)],Gr=got.match(/[\p{L}\p{N}]+/gu)||[],E=toks.map(m=>ltN1(m[0],tol)),G=Gr.map(w=>ltN1(w,tol)),lc=ltLcs(E,G),hit=new Set(lc.ia);
 let html='',p=0;toks.forEach((m,j)=>{html+=esc(exp.slice(p,m.index))+`<span class="ltwd ${hit.has(j)?'ok':'bad'}">${esc(m[0])}</span>`;p=m.index+m[0].length});html+=esc(exp.slice(p));
 const ok=E.length>0&&lc.n==E.length&&G.length==E.length,note=ok&&tol&&Gr.map(w=>w.toLowerCase().normalize('NFC')).join(' ')!=toks.map(m=>m[0].toLowerCase().normalize('NFC')).join(' ')?1:0;
 return{ok,acc:E.length?lc.n/E.length:0,note,html}}
/* kata kunci rumpang: kosakata bergaris bawah (level tidak disembunyikan), utamakan yang belum hafal */
function ltPickBlanks(f,L){const t=String(f||''),cjk=L=='ja'||L=='zh';let segs=[];try{if(typeof vtAnn=='function')segs=vtAnn(L,t)}catch(e){}
 const hid=(typeof vtO=='function'?vtO().vtH:[])||[];
 let c=segs.filter(x=>x.refs&&x.refs.length&&!x.g&&(x.b-x.a)>=(cjk?1:3)&&hid.indexOf(x.refs[0].t)<0);
 c.sort((a,b)=>((S.p[a.refs[0].k]|0)==2)-((S.p[b.refs[0].k]|0)==2)||(a.a-b.a));let pick=c.slice(0,3).map(x=>({a:x.a,b:x.b}));
 if(!pick.length){const w=[...t.matchAll(/[\p{L}\p{N}]+/gu)].filter(m=>m[0].length>=(cjk?1:4)).sort((a,b)=>b[0].length-a[0].length).slice(0,2);pick=w.map(m=>({a:m.index,b:m.index+m[0].length}))}
 return pick.sort((a,b)=>a.a-b.a).filter((x,i,a)=>!i||x.a>=a[i-1].b).map(x=>({a:x.a,b:x.b,w:t.slice(x.a,x.b)}))}
function ltShuf(ws,seed){const a=ws.map((w,i)=>i);let s=seed*9301+49297;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 if(a.length>1&&a.every((x,i)=>x==i))a.push(a.shift());return a}
function ltSpeak(text,L,rate,cb){try{if(typeof canSay!='function'||!canSay())return false;const vv=ttsVoice(L);SV.cancel();const u=svU(ttsIt(ttsClean(text,L).replace(/\u0301/g,''),L,vv));u.lang=vv.v?vv.v.lang:vv.lc;if(vv.v)u.voice=vv.v;u.rate=rate||ttsRate();
  const t0=Date.now();let d=0;const fin=()=>{if(d)return;d=1;clearTimeout(wd);if(cb)cb(Date.now()-t0)},wd=setTimeout(fin,Math.max(3000,String(text).length*150/u.rate+3000)*(u.voice&&u.voice.vx?8:1));u.onend=fin;u.onerror=fin;SV.speak(u);return true}catch(e){return false}}
function ltStop(P){P=P||LP;const T=P&&P.lt;if(!T)return;T.tok=(T.tok|0)+1;clearTimeout(T.tm);try{SV.cancel()}catch(e){}try{if(T.rec&&T.rec.state!='inactive')T.rec.stop()}catch(e){}}
function ltExit(P,quiet){P=P||LP;if(!P)return;ltStop(P);P.lt=null;if(!quiet)ltRender(P)}
function ltRender(P){if(typeof document=='undefined'||!P||P.tab!='l')return;const bd=document.getElementById('stBd');if(bd){bd.innerHTML=lpLatHtml(P);const i=bd.querySelector('#ltIn');if(i&&P.lt&&!P.lt.res)try{i.focus({preventScroll:true})}catch(e){}}}
function ltStart(P,m){if(!P)return;try{lpPause()}catch(e){}ltStop(P);const o=ltO(),i=Math.max(0,(P.units[P.idx]||{from:0}).from);P.lt={m,i,sub:(m=='dk'&&o.ltSub=='s'&&P.L!='ja'&&P.L!='zh')?'s':'k',res:null,picked:[],tok:0,run:0,dur:{},cnt:{},n:0};ltSet(P);ltRender(P)}
function ltSet(P){const T=P.lt,s=P.sents[T.i];T.res=null;T.picked=[];T.ph='idle';T.bl=null;T.shuf=null;if(!s)return;
 if(T.m=='rp')T.bl=ltPickBlanks(s.f,P.L);
 if(T.m=='dk'){T.ws=(s.f.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[]);T.shuf=ltShuf(T.ws,T.i+1)}}
function ltHear(P,slow){const T=P.lt,s=T&&P.sents[T.i];if(!s)return;if(!ltSpeak(s.f,P.L,slow?Math.max(.4,ttsRate()*.6):0,()=>{}))toast('Perangkat ini belum mendukung suara.')}
function ltCheck(P){const T=P.lt,s=P.sents[T.i];if(!T||!s||T.res)return;const tol=!!ltO().ltTol,L=P.L;let r;
 if(T.m=='rp'){const ins=[...document.querySelectorAll('#stBd .ltbl')];const R=T.bl.map((b,j)=>ltCmp(b.w,ins[j]?ins[j].value:'',L,tol));const okc=R.filter(x=>x.ok).length;
  let h='',p=0;T.bl.forEach((b,j)=>{h+=esc(s.f.slice(p,b.a))+`<span class="ltwd ${R[j].ok?'ok':'bad'}">${esc(b.w)}</span>`;p=b.b});h+=esc(s.f.slice(p));
  r={ok:okc==R.length,acc:R.length?okc/R.length:0,note:R.some(x=>x.note),html:h}}
 else{const got=T.sub=='s'?T.picked.map(i=>T.ws[T.shuf[i]]).join(' '):((document.getElementById('ltIn')||{}).value||'');if(!String(got).trim())return toast('Tulis dulu yang kamu dengar.');r=ltCmp(s.f,got,L,tol)}
 T.res=r;if(r.acc>=.8&&!T.cnt[T.i]){T.cnt[T.i]=1;T.n++;ltCnt('sd',1);try{save()}catch(e){}}ltRender(P)}
function ltNext(P){const T=P.lt;if(!T)return;ltStop(P);T.i++;if(T.i>=P.sents.length){toast('Latihan selesai ✓ '+T.n+' kalimat');ltExit(P);return}ltSet(P);ltRender(P)}
function ltRecStart(T,ms){try{const o=ltO();if(!o.ltRec||!navigator.mediaDevices||typeof MediaRecorder=='undefined')return;navigator.mediaDevices.getUserMedia({audio:true}).then(st=>{const rc=new MediaRecorder(st),ch=[];T.rec=rc;rc.ondataavailable=e=>ch.push(e.data);rc.onstop=()=>{try{st.getTracks().forEach(x=>x.stop())}catch(e){}if(ch.length)T.recUrl=URL.createObjectURL(new Blob(ch,{type:rc.mimeType||'audio/webm'}))};rc.start();setTimeout(()=>{try{if(rc.state!='inactive')rc.stop()}catch(e){}},ms)}).catch(()=>toast('Mikrofon tidak tersedia.'))}catch(e){}}
function ltShRun(P){const T=P.lt;if(!T||T.m!='sh'||!T.run)return;const s=P.sents[T.i],tok=++T.tok;if(!s){T.run=0;ltRender(P);return}
 T.ph='say';ltRender(P);const go=d=>{if(P.lt!==T||T.tok!=tok||!T.run)return;T.dur[T.i]=d;const ms=Math.round(d*1.15+700);T.ph='wait';T.ms=ms;ltRecStart(T,ms);ltRender(P);
  T.tm=setTimeout(()=>{if(P.lt!==T||T.tok!=tok||!T.run)return;if(!T.cnt[T.i]){T.cnt[T.i]=1;T.n++;ltCnt('sd',1)}T.i++;if(T.i>=P.sents.length){T.run=0;toast('Shadowing selesai ✓ '+T.n+' kalimat');ltExit(P);return}ltSet(P);T.ph='idle';ltShRun(P)},ms)};
 if(!ltSpeak(s.f,P.L,0,go))go(T.dur[T.i]||2500)}
function ltNextText(it){const l=(S.lib||[]).filter(t=>t.L==it.L&&t.id!=it.id&&!t.h&&libKind(t)==libKind(it));return l[0]||null}
function ltPlaylistNext(P){const it=P&&P.it;if(!it||it.temp||!ltO().ltPl)return;const n=ltNextText(it);if(!n)return;toast('Berikutnya: '+n.t);
 setTimeout(()=>{if(typeof LP=='undefined'||LP!==P)return;const was=P.open;try{lpOpen(n,null,'d')}catch(e){return}if(!was&&LP){const m=document.getElementById('stm');if(m)m.remove();LP.open=0;lpMiniR();lpOverflow(0)}},1400)}
function ltMedia(){try{const ms=navigator.mediaSession;if(!ms)return;const P=LP,o=ltO();
 if(!o.ltMS||!P){['play','pause','nexttrack','previoustrack'].forEach(a=>{try{ms.setActionHandler(a,null)}catch(e){}});if(!o.ltMS)ms.metadata=null;return}
 ms.metadata=new MediaMetadata({title:P.it.t,artist:'Vortaro',album:libNm(P.L)});
 ms.setActionHandler('play',()=>{if(LP)lpSpeak()});ms.setActionHandler('pause',()=>{if(LP)lpPause()});ms.setActionHandler('nexttrack',()=>{if(LP)lpGo(LP.idx+1)});ms.setActionHandler('previoustrack',()=>{if(LP)lpGo(LP.idx-1)});ms.playbackState=P.playing?'playing':'paused'}catch(e){}}
const ltMin=s=>{const m=Math.round(s/60);return m+' mnt'};
function ltStatCard(){const o=S.o;if(!o||!o.ses)return'';const ks=Object.keys(o.ses);if(!ks.length)return'';const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=ltDay(d),r=o.ses[k]||{rd:0,hr:0,sd:0};days.push({k,d,r})}
 const T=days[6].r,sum=k=>days.reduce((a,x)=>a+(x.r[k]|0),0),mx=Math.max(60,...days.map(x=>(x.r.rd|0)+(x.r.hr|0))),nm=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
 return`<div class=card><b>🎧 Teks &amp; Latih</b><p class=gsub style="margin:2px 0 8px">Hari ini: 📖 ${ltMin(T.rd|0)} baca · 🎧 ${ltMin(T.hr|0)} dengar/latih · ✅ ${T.sd|0} kalimat selesai</p>`+
  `<div class=ltb>${days.map(x=>{const v=(x.r.rd|0)+(x.r.hr|0);return`<div title="${x.k}: ${ltMin(v)}, ${x.r.sd|0} kalimat"><span><i style="height:${Math.max(v?4:0,v/mx*100).toFixed(0)}%"></i></span><small>${nm[x.d.getDay()]}</small></div>`}).join('')}</div>`+
  `<p class=gsub style="margin:6px 0 0">7 hari: 📖 ${ltMin(sum('rd'))} · 🎧 ${ltMin(sum('hr'))} · ✅ ${sum('sd')} kalimat</p></div>`}
function lpLatHtml(P){if(P.lt)return ltExHtml(P);const o=ltO(),nx=P.it.temp?null:ltNextText(P.it),cj=P.L=='ja'||P.L=='zh',T0=o.ses[ltDay()]||{rd:0,hr:0,sd:0};
 return`<div class=card><b>🎧 Dengar murni</b><p class=gsub>Teks disamarkan saat diputar; ketuk kartu untuk mengintip. Cocok untuk menguji pemahaman telinga.</p><button class=pri data-lp=blind>${P.blind?'Matikan Dengar murni':'Mulai Dengar murni'}</button></div>`+
 `<div class=card><b>🎯 Latihan kalimat</b><p class=gsub>Mulai dari kalimat yang sedang dipilih (${(P.units[P.idx]||{from:0}).from+1}/${P.sents.length}).</p><div class=ltg><button class=pri data-lt=start data-v=dk>✍ Dikte</button><button class=pri data-lt=start data-v=rp>🕳 Rumpang dengar</button><button class=pri data-lt=start data-v=sh>🗣 Shadowing</button></div>`+
 `<label class=fcl><span><input type=checkbox data-ltc=ltTol${o.ltTol?' checked':''}> Toleran aksen${cj?' &amp; romaji/pinyin':''}</span></label></div>`+
 `<div class=card><b>📻 Playlist</b><label class=fcl><span><input type=checkbox data-ltc=ltPl${o.ltPl?' checked':''}> Putar teks berikutnya otomatis</span></label>${nx?`<p class=gsub>Berikutnya: <b>${esc(nx.t)}</b></p><button data-lt=pnext>▶ Putar sekarang</button>`:'<p class=gsub>Tidak ada teks berikutnya yang belum didengar.</p>'}</div>`+
 `<div class=card><b>📊 Sesi hari ini</b><p class=gsub>📖 ${ltMin(T0.rd|0)} baca · 🎧 ${ltMin(T0.hr|0)} dengar/latih · ✅ ${T0.sd|0} kalimat selesai. Rekap ada di Saya → Statistik.</p></div>`+
 `<details class=card><summary><b>🧪 Eksperimen</b> <small>(default mati)</small></summary><label class=fcl><span><input type=checkbox data-ltc=ltMS${o.ltMS?' checked':''}> Kontrol layar kunci / Media Session</span></label><label class=fcl><span><input type=checkbox data-ltc=ltRec${o.ltRec?' checked':''}> Rekam suaraku saat Shadowing</span></label><p class=gsub>Mungkin tidak bekerja di semua perangkat; rekaman tidak disimpan.</p></details>`}
function ltExHtml(P){const T=P.lt,s=P.sents[T.i],L=P.L,n=P.sents.length,cj=L=='ja'||L=='zh';if(!s)return'<div class=card>Selesai.</div>';
 const ti={dk:'✍ Dikte',rp:'🕳 Rumpang dengar',sh:'🗣 Shadowing'}[T.m],hd=`<div class=lthd><b>${ti}</b><small>kalimat ${T.i+1} / ${n} · ✅ ${T.n}</small><button class=mini data-lt=exit aria-label="Selesai latihan">✕</button></div>`;
 const hear=`<div class=ltg><button class=pri data-lt=hear>🔊 Dengar</button><button data-lt=slow>🐢 Pelan</button></div>`;
 const res=T.res?`<div class="ltr ${T.res.ok?'ok':'bad'}" role=status><b>${T.res.ok?(T.res.note?'✓ Benar — perhatikan aksen/ejaannya':'✓ Benar'):'✗ Belum tepat · '+Math.round(T.res.acc*100)+'%'}</b><div class=eo>${T.res.html}</div>${s.r&&cj?`<div class="r rom">${esc(s.r)}</div>`:''}${s.i?`<div class=idn>${esc(s.i)}</div>`:''}<button class=pri data-lt=next>Berikutnya ▶</button></div>`:'';
 if(T.m=='dk'){const sw=cj?'':`<div class=seg2><button class="${T.sub=='k'?'on':''}" data-lt=sub data-v=k>Ketik</button><button class="${T.sub=='s'?'on':''}" data-lt=sub data-v=s>Susun kata</button></div>`;
  const inp=T.sub=='s'?`<div class=ltans aria-label="Jawabanmu">${T.picked.map(i=>`<button class="ltch on" data-lt=unpick data-v=${i}>${esc(T.ws[T.shuf[i]])}</button>`).join('')||'<small>Ketuk kata di bawah sesuai urutan yang kamu dengar.</small>'}</div><div class=ltpool>${T.shuf.map((x,i)=>T.picked.includes(i)?'':`<button class=ltch data-lt=pick data-v=${i}>${esc(T.ws[x])}</button>`).join('')}</div>`
   :`<textarea id=ltIn rows=2 placeholder="Ketik yang kamu dengar…" autocapitalize=off autocomplete=off autocorrect=off spellcheck=false ${T.res?'readonly':''}></textarea>`;
  return`<div class="card ltx">${hd}${hear}${sw}${inp}${T.res?'':'<button class=pri data-lt=check>Periksa</button>'}${res}</div>`}
 if(T.m=='rp'){let h='',p=0;T.bl.forEach((b,j)=>{h+=esc(s.f.slice(p,b.a))+`<input class=ltbl data-i=${j} style="width:${Math.max(4,b.w.length+2)}ch" autocapitalize=off autocomplete=off autocorrect=off spellcheck=false aria-label="Kata ke-${j+1}">`;p=b.b});h+=esc(s.f.slice(p));
  return`<div class="card ltx">${hd}${hear}<p class=gsub>Dengarkan, lalu isi kata yang hilang (kosakata levelmu).</p>${T.res?'':`<div class="eo ltsn">${h}</div><button class=pri data-lt=check>Periksa</button>`}${res}</div>`}
 const w=T.ph=='wait';return`<div class="card ltx">${hd}<div class="eo ltsn">${esc(s.f)}</div>${s.r&&cj?`<div class="r rom">${esc(s.r)}</div>`:''}${T.ph=='say'?'<p class=gsub role=status>🔊 Dengarkan…</p>':w?`<p class=gsub role=status>🗣 Ulangi sekarang!</p><div class=ltpb><i style="animation-duration:${T.ms}ms"></i></div>`:'<p class=gsub>Dengar satu kalimat, lalu ulangi dengan suaramu selama jeda sepanjang durasi kalimat itu.</p>'}`+
  `<div class=ltg>${T.run?'<button class=pri data-lt=shstop>⏹ Berhenti</button>':'<button class=pri data-lt=shgo>▶ Mulai shadowing</button>'}<button data-lt=slow>🐢 Pelan</button></div>${T.recUrl?`<audio controls src="${T.recUrl}" style="width:100%;margin-top:8px"></audio>`:''}${s.i?`<div class=idn>${esc(s.i)}</div>`:''}</div>`}
if(typeof document!='undefined'&&document.addEventListener&&typeof setInterval=='function'){
 document.addEventListener('click',e=>{if(!LP||!e.target.closest)return;const b=e.target.closest('[data-lt]');if(!b)return;e.stopPropagation();const P=LP,a=b.dataset.lt,v=b.dataset.v,T=P.lt;
  if(a=='start')ltStart(P,v);else if(a=='exit')ltExit(P);else if(!T&&a=='pnext'){const n=ltNextText(P.it);if(n)lpOpen(n,null,'d')}
  else if(!T)return;
  else if(a=='hear')ltHear(P,0);else if(a=='slow')ltHear(P,1);else if(a=='check')ltCheck(P);else if(a=='next')ltNext(P);
  else if(a=='sub'){T.sub=v;ltO().ltSub=v;T.picked=[];ltRender(P)}else if(a=='pick'){T.picked.push(+v);ltRender(P)}else if(a=='unpick'){T.picked=T.picked.filter(x=>x!=+v);ltRender(P)}
  else if(a=='shgo'){T.run=1;ltShRun(P)}else if(a=='shstop'){T.run=0;ltStop(P);T.ph='idle';ltRender(P)}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!LP||!t.dataset||!t.dataset.ltc)return;ltO()[t.dataset.ltc]=t.checked?1:0;try{save()}catch(x){}if(t.dataset.ltc=='ltMS')ltMedia()},true);
 document.addEventListener('keydown',e=>{if(!LP||!LP.lt||!e.target||e.target.id!='ltIn')return;if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();e.stopPropagation();LP.lt.res?ltNext(LP):ltCheck(LP)}},true);
 let ltN=0;setInterval(()=>{try{if(document.hidden||typeof LP=='undefined'||!LP)return;const r=(ltO().ses[ltDay()]||(ltO().ses[ltDay()]={rd:0,hr:0,sd:0}));
  if(LP.playing||(LP.open&&LP.tab=='l'&&LP.lt))r.hr+=5;else if(LP.open&&LP.tab=='b'&&document.getElementById('stm'))r.rd+=5;else return;if(++ltN%6==0)save()}catch(e){}},5000)}

/* ---------------------------------------------------------------------------------------------
   7. KARTU BANDEL (leech): lupa >= ambang (default 4×)
   --------------------------------------------------------------------------------------------- */
const lchN=()=>Math.max(2,+S.o.lch||4);
const isLch=k=>{const c=S.srs[k];return!!c&&!c.z&&(c.l|0)>=lchN()};
function lchItems(){const out=[];for(const k in S.srs){if(!isLch(k))continue;const c=S.srs[k];
  if(GK[k]){const g=GK[k];out.push({k,c,l:c.l,t:g[4],r:'',m:'Grammar',sub:(LN[g[1]]||'')+' '+g[2],L:g[1],g:1})}
  else if(String(k).indexOf('@')>=0&&K[base(k)]){const L=lang(k),cd=K[base(k)],es=cd[3][L];if(!es||!es.length)continue;const e0=es[ent(k)]||es[0];out.push({k,c,l:c.l,t:e0[0],r:e0[1]||'',m:cd[2],sub:(LN[L]||L)+(e0[3]?' '+e0[3]:''),L})}}
 return out.sort((a,b)=>b.l-a.l||(a.c.i|0)-(b.c.i|0))}
let lchLg='',lchLim=8;
function lchAct(a,x){if(a=='lchlg'){lchLg=x;lchLim=8}else if(a=='lchmore')lchLim+=20}
function leechCard(){const all=lchItems();if(!all.length)return`<div class=card><b>🪨 Kartu bandel</b><p class=gsub style="margin:2px 0 0">Belum ada kartu yang dilupa ≥ ${lchN()}×. Kartu seperti itu muncul otomatis di sini. Ambang: Kartu → Pengaturan flashcard → Lanjutan.</p></div>`;
 const lgs=[...new Set(all.map(x=>x.L))],rows=lchLg?all.filter(x=>x.L==lchLg):all;
 return`<div class=card><b>🪨 Kartu bandel</b> — ${all.length} kartu dilupa ≥ ${lchN()}×<p class=gsub style="margin:2px 0 8px">Ketuk 🧠 untuk menyalin prompt mnemonik kartu itu.</p>`+
  (lgs.length>1?`<div class=chips><button class="chip${lchLg?'':' on'}" data-a=lchlg data-v="">Semua</button>${lgs.map(l=>`<button class="chip${lchLg==l?' on':''}" data-a=lchlg data-v=${l}>${esc(LN[l]||l)}</button>`).join('')}</div>`:'')+
  rows.slice(0,lchLim).map(x=>`<div class=row><div data-a=${x.g?'gopen':'wopen'} data-k="${esc(x.g?x.k:base(x.k))}"><b>${esc(x.t)}</b> ${x.r?`<small>${esc(x.r)}</small>`:''}<br><small>${esc(x.sub)} · ${esc(x.m)} · lupa ${x.l}× · ${x.c.t==2?'interval '+x.c.i+' hr':x.c.t==3?'belajar ulang':'belajar'}</small></div><button class="mini aibtn on" data-ai=leech data-k="${esc(x.k)}">🧠 Mnemonik</button></div>`).join('')+
  (rows.length>lchLim?`<button data-a=lchmore style="width:100%;margin-top:8px">Tampilkan lebih banyak (${rows.length-lchLim})</button>`:'')+`</div>`}

/* ---------- v7.1: romanisasi otomatis (perkiraan) untuk teks ja/zh yang tidak memuat romanisasi ---------- */
const LRK={};
(function(){const t='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ');
 const H='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ';
 for(let i=0;i<H.length;i++){LRK[H[i]]=t[i];LRK[String.fromCharCode(H.charCodeAt(i)+96)]=t[i]}
 LRK['ゔ']='vu';LRK['ヴ']='vu'})();
const LRKS={'ゃ':'ya','ゅ':'yu','ょ':'yo','ャ':'ya','ュ':'yu','ョ':'yo'};
function libKana2Rom(s){let o='';const ch=[...s];
 for(let i=0;i<ch.length;i++){const c=ch[i];
  if(c=='っ'||c=='ッ'){const n=LRK[ch[i+1]]||'';o+=n?(n[0]=='c'?'t':n[0]):'';continue}
  if(c=='ー'){const m=o.match(/[aiueo]$/);o+=m?m[0]:'';continue}
  const r=LRK[c];if(!r){o+=c;continue}
  if(LRKS[ch[i+1]]){const y=LRKS[ch[i+1]];let b=r.replace(/i$/,'');if(r=='shi'||r=='chi'||r=='ji')b=r.slice(0,-1)=='sh'?'sh':r.slice(0,-1);o+=(b=='sh'||b=='ch'||b=='j')?b+y.slice(1):b+y;i++;continue}
  o+=r}
 return o}
let LRD=null;
function libRomDict(){if(LRD)return LRD;LRD={ja:new Map(),zh:new Map(),st:new Set()};const add=(L,w,r)=>{w=String(w||'').replace(/[\s~〜～・]/g,'');r=String(r||'').split(/\s*[\/,;]\s*/)[0].replace(/\([^)]*\)/g,'').trim().toLowerCase();if(!w||!r||/[぀-ヿ㐀-鿿]/.test(r))return;const ol=LRD[L].get(w);if(ol==null||(r.length<ol.length&&L=='ja'))LRD[L].set(w,r)};
 const jv=(w,r)=>{add('ja',w,r);const m=w.match(/^([^ぁ-ん]+[ぁ-ん]*?)([うくぐすつぬぶむる])$/);
  if(m&&/[㐀-鿿]/.test(m[1])){const e=libKana2Rom(m[2]);if(r.toLowerCase().endsWith(e)){add('ja',m[1],r.slice(0,-e.length));LRD.st.add(m[1])}}
  const a=w.match(/^(.*[㐀-鿿])い$/);if(a&&/i$/.test(r)){add('ja',a[1],r.slice(0,-1));LRD.st.add(a[1])};
  const s=w.match(/^(.+)する$/);if(s&&/suru$/.test(r))add('ja',s[1],r.slice(0,-4))};
 for(const c of D.C){const e=c[3]||{};(e.ja||[]).forEach(x=>jv(x[0],x[1]));(e.zh||[]).forEach(x=>add('zh',x[0],x[1]))}
 for(const g of Object.values(GK)){if(g[1]!='ja'&&g[1]!='zh')continue;(g[7]||[]).forEach(ex=>{const p=String(ex).split('\n');if(p.length>=3&&p[1]){const f=p[0].replace(/[\s。、！？.,!?]/g,'');if(f.length>1&&!LRD[g[1]].has('\u0001'+f))LRD[g[1]].set('\u0001'+f,p[1].trim())}})}
 return LRD}
const LRP={'。':'.','、':',','！':'!','？':'?','，':',','；':';','：':':','「':'"','」':'"','『':'"','』':'"','（':'(','）':')','～':'~','・':' ','·':' '};
function libAutoRom(L,text){if(L!='ja'&&L!='zh')return'';const d=libRomDict()[L],src=String(text||'');
 const ex=d.get('\u0001'+src.replace(/[\s。、！？.,!?]/g,''));if(ex&&String(src).replace(/\s/g,'').length>1)return ex;
 const ch=[...src.replace(/\s+/g,L=='zh'?'':' ')],out=[];let kb='',i=0,glue=0;
 const FW=['でしょう','ました','ません','でした','です','ます','から','まで','ので','のに','より','たい','ない','ね','よ'],PA={'は':'wa','へ':'e','を':'o'};
 const seg=k=>{if(k.length==1)return PA[k]||libKana2Rom(k);const o=[];let u='',i=0;const fu=()=>{if(u){o.push(libKana2Rom(u));u=''}};
  while(i<k.length){const w=FW.find(x=>k.startsWith(x,i)&&(x.length>1||i>0&&/[ねよ]/.test(x)&&i==k.length-1));if(w){fu();o.push(libKana2Rom(w));i+=w.length}else if(k[i]=='を'){fu();o.push('o');i++}else if(/[はがをにでともの]/.test(k[i])&&i==k.length-1&&i>0&&!/[ゃゅょっ]/.test(k[i-1])){fu();o.push(PA[k[i]]||libKana2Rom(k[i]));i++}else{u+=k[i];i++}}
  fu();return o.join(' ')};
 const flush=()=>{if(!kb)return;let t=seg(kb);if(glue){if(out.length){out[out.length-1]+=t.replace(/ /g,'');t=''}glue=0}if(t)out.push(t);kb=''};
 while(i<ch.length){let hit=0;
  for(let n=Math.min(8,ch.length-i);n>=1;n--){const w=ch.slice(i,i+n).join('');if(!d.has(w))continue;
   const kanaOnly=!/[㐀-鿿]/.test(w);if(L=='ja'&&kanaOnly&&n<2)continue;
   flush();out.push(d.get(w));i+=n;hit=1;if(L=='ja'&&libRomDict().st.has(w)&&/[ぁ-ゟ]/.test(ch[i]||'')){glue=1}break}
  if(hit)continue;const c=ch[i];
  if(L=='ja'&&/[぀-ヿー]/.test(c)){if(kb&&(/[ァ-ヶー]/.test(c)!=/[ァ-ヶー]/.test(kb[kb.length-1])&&c!='ー'))flush();kb+=c;i++;continue}
  flush();out.push(LRP[c]!=null?LRP[c]:c);i++}
 flush();
 let r=out.join(' ').replace(/\s+([.,!?;:)])/g,'$1').replace(/([("])\s+/g,'$1').replace(/\s+/g,' ').trim();
 if(L=='ja')r=r.replace(/ (wa|e|o)(?= )/g,' $1');
 return r.charAt(0).toUpperCase()+r.slice(1)}

/* IPA (fr): baris «IPA: /…/» atau «/…/» dipisahkan sebelum parsing, lalu dipasang sebagai bacaan kalimat di atasnya */
const libIpaK=s=>(String(s).toLowerCase().match(/\p{L}+/gu)||[]).join('');
function libIpaSplit(raw){const map=[],out=[];let prev='';
 for(const l of String(raw).split('\n')){const m=l.match(/^[\s>*_-]*(?:IPA\s*[:：]\s*[*_]*\s*(.+?)|(\/[^\/]+\/))[\s*_]*$/i);
  if(m){const k=libIpaK(prev);if(k)map.push([k,(m[1]||m[2]).trim()]);continue}
  out.push(l);if(l.trim()&&!/^[\s>*_-]*(?:arti|terjemahan)\s*[:：]/i.test(l))prev=l}
 return{text:out.join('\n'),map}}
/* cocokkan per kalimat: baris sumber berakhiran kalimat itu (boleh berlabel/bernomor) */
const libIpaFind=(map,f)=>{const k=libIpaK(f),h=k&&(map.find(x=>x[0]==k)||map.find(x=>x[0].endsWith(k)));return h?h[1]:''};
function libParse(raw,opt){const s=libIpaSplit(raw);if(!s.map.length)return libParse1(raw,opt);const r=libParse1(s.text,opt);
 if(!r.err&&r.L=='fr')for(const p of r.ps)p.r=p.f.map((f,j)=>libIpaFind(s.map,f)||(p.r&&p.r[j])||'');return r}
function libParseSents(raw,opt){const s=libIpaSplit(raw);if(!s.map.length)return libParseSents1(raw,opt);const r=libParseSents1(s.text,opt);
 if(!r.err&&r.L=='fr')for(const x of r.sents)x.r=libIpaFind(s.map,x.f)||x.r||'';return r}
