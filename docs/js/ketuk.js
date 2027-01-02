/* Vortaro — KETUK KATA di kartu (9.0.0): setiap kata pada kalimat rumpang dan contoh di kartu bisa diketuk.
   Yang terjadi saat diketuk: kartu kamus kecil di dekat kalimat + padanannya di arti Indonesia menyala.
   Bagian: 1 pemenggal kata  2 pencocok ke arti Indonesia  3 furigana/pinyin  4 pemasang ke HTML kartu  5 kartu kamus  6 peristiwa.
   Memakai mesin kosakata Pustaka (vtAnn, vtTokens, vtFWGet di teks.js) dan tabel hasil hitung: PADAN dan FURI dari docs/database (tools/padan_buat.py, tools/furi_buat.py).
   Berkas ini tidak menulis jadwal hafalan (S.srs). Yang ditulis: status kata lewat vtSetStatus (tombol «Pelajari») dan pilihan tampilan S.o.kf (bacaan), S.o.kg (garis level). */

/* ---------- 1. Pemenggal kata ---------- */
const kkNorm=(w,L)=>{let x;try{x=vtNorm(w,L)}catch(e){x=String(w).toLowerCase()}return x};
/* kunci tetap satu ruas (tidak bergantung pada progres pengguna) */
const kkKunci=(g,L)=>{const a=g.refs.map(r=>String(r.w)).sort((x,y)=>x.length-y.length||(x<y?-1:1));return kkNorm(a[0],L)};
/* teks -> [{a,b,s,key,g?,r?}]; g = ruas kosakata berkartu, tanpa g = kata fungsi atau di luar kamus */
function kkSeg(L,text){if(L=='ja'&&typeof FURI!='undefined'&&FURI.length)return kkSegJa(text);const out=[];let segs=[];try{segs=vtAnn(L,text)}catch(e){}let p=0;
 const T=vtTokens(L,text),gap=(a,b)=>{for(const t of T){const x=Math.max(a,t.a),y=Math.min(b,t.b);if(x<y&&/[\p{L}\p{N}]/u.test(text.slice(x,y)))out.push({a:x,b:y,s:text.slice(x,y),key:kkNorm(text.slice(x,y),L)})}};
 segs.forEach((g,i)=>{if(g.a<p||!g.refs||!g.refs.length)return;gap(p,g.a);out.push({a:g.a,b:g.b,s:text.slice(g.a,g.b),key:kkKunci(g,L),g,i});p=g.b});gap(p,text.length);return out}

/* Jepang: potongan dari tabel FURI (tanpa spasi), lalu dicarikan kartunya lewat kata dasarnya */
function kkSegJa(text){const ix=[];let t='';for(let i=0;i<text.length;i++)if(!/\s/.test(text[i])){ix.push(i);t+=text[i]}
 const O=kkJa(t),F=kkFuri(),I=vtIndex('ja'),out=[];
 O.forEach(([a,b],i)=>{const s=t.slice(a,b),f=F.get(s),bt=f||I.map.has(s)?null:kkBtk(s),d=f&&f[1]||bt&&bt.lem||s,pt=KKPT.has(s);let refs=pt?null:vtArr(I.map.get(s));if(!refs||!refs.length)refs=pt?[]:vtArr(I.map.get(d));
  const q={a:ix[a],b:ix[b-1]+1,s,key:d,y:kkBaca(t,O,i),d};if(refs.length)q.g={refs:refs.slice().sort((x,y)=>vtPrio(x,s)-vtPrio(y,s))};out.push(q)});return out}

/* ---------- 2. Pencocok ke arti Indonesia ---------- */
const KKUTUH=new Set('buku kuku suku laku aku paku saku siku kaku beku baku bangku pelaku perilaku berlaku melaku selaku tamu ilmu jamu semu temu bertemu ketemu bermutu tamu kamu hanya punya tanya bertanya biasanya artinya akhirnya sebenarnya sebelumnya misalnya selanjutnya umumnya khususnya sesungguhnya sepertinya kelihatannya seharusnya sebaiknya rupanya nyanya menyanya penanya mempunya menanya'.split(' '));
/* kata Indonesia; akhiran -ku -mu -nya dipisah supaya «rumahnya» = rumah + nya */
function kkId(t){const o=[];for(const x of idTok(String(t||''))){const m=/^(.{3,}?)(ku|mu|nya)$/.exec(x.w);if(m&&!KKUTUH.has(x.w)){const k=x.b-m[2].length;o.push({a:x.a,b:k,w:m[1]},{a:k,b:x.b,w:'-'+m[2]})}else o.push({a:x.a,b:x.b,w:x.w})}return o}
const KKS=[['saya','aku','ku','-ku','gue'],['kamu','anda','engkau','kau','-mu','kalian'],['dia','ia','beliau','-nya'],['kami','kita'],['tidak','tak','bukan','belum','nggak'],['sangat','sekali','amat','banget'],['akan','mau','hendak'],['sudah','telah'],['tapi','tetapi','namun'],['ayah','bapak','papa'],['ibu','mama'],['ingin','mau'],['pergi','ke'],['karena','sebab'],['seperti','kayak'],['orang','seseorang'],['saudari','saudara','kakak','adik'],['punya','memiliki','ada'],['menjadi','jadi'],['melihat','lihat','menonton'],['lagi','kembali']],KKSM=new Map();KKS.forEach(g=>g.forEach(w=>{const s=KKSM.get(w)||new Set();g.forEach(x=>s.add(x));KKSM.set(w,s)}));
/* tabel padanan: PADAN=[[bahasa, kunci, "kata:nilai,kata:nilai"], …] (nilai 1–9), dikumpulkan sekali per bahasa */
const KKP={};
function kkTabel(L){let m=KKP[L];if(m)return m;m=new Map();if(typeof PADAN=='undefined')return m;for(const r of PADAN)if(r[0]==L)m.set(r[1],r[2]);if(!m.size)return m;return KKP[L]=m}
function kkArti(s,L){const o=[];if(s.g)for(const r of s.g.refs){if(String(r.k).slice(0,4)=='phv:'){o.push(r.m||'');continue}const c=K[base(r.k)],e=c&&(c[3][L]||[])[ent(r.k)];if(c)o.push(c[2]);if(e&&e[4])o.push('\u0001'+e[4])}
 let f='';try{f=vtFWGet(L,s.s)}catch(e){}if(f)o.push('\u0002'+f);return o}
/* nilai kecocokan satu ruas asing dengan tiap kata Indonesia: tabel hasil hitung, arti kartu, glosarium kata fungsi */
function kkNilai(s,L,I){const N=new Float32Array(I.length),raw=kkTabel(L).get(s.key),P=new Map();if(raw)for(const x of raw.split(',')){const i=x.lastIndexOf(':');P.set(x.slice(0,i),+x.slice(i+1)/9)}
 I.forEach((t,i)=>{const v=P.get(t.w);if(v)N[i]=v});
 for(const m0 of kkArti(s,L)){const jn=m0[0]=='\u0001'?.45:m0[0]=='\u0002'?.7:1,m=jn<1?m0.slice(1):m0;
  for(const alt of idAlts(m.split('\u2016')[0])){if(jn<1&&alt.length>3)continue;
   for(let i=0;i+alt.length<=I.length;i++){let q=1;for(let j=0;j<alt.length&&q;j++){const w=I[i+j].w,x=alt[j];q=w==x?q:KKSM.has(w)&&KKSM.get(w).has(x)?Math.min(q,.8):x.length>3&&w.length>3&&idSame(w,x)?Math.min(q,.85):0}
    if(q)for(let j=0;j<alt.length;j++)N[i+j]=Math.max(N[i+j],(alt.length>1?.95:1)*q*jn)}}}
 if(L=='ja'&&!s.g&&KKPT.has(s.s))for(let i=0;i<N.length;i++)if(N[i]<.55)N[i]=0;
 return N}
/* bagi kata Indonesia ke ruas asing: tiap kata Indonesia milik ruas yang nilainya tertinggi; urutan dalam kalimat memutus seri.
   -> [[indeks kata Indonesia,…], …] per ruas */
function kkPadan(L,S,I){const n=S.length,V=S.map(s=>kkNilai(s,L,I)),R=S.map(()=>[]),w=(i,j)=>V[i][j]?V[i][j]*(1-.22*Math.abs((i+.5)/n-(j+.5)/I.length)):0;
 for(let j=0;j<I.length;j++){let b=-1,bv=.13;for(let i=0;i<n;i++){const x=w(i,j);if(x>bv){bv=x;b=i}}if(b>=0)R[b].push(j)}
 for(let i=0;i<n;i++){const r=R[i];if(!r.length)continue;/* satu arti muncul dua kali (atau sisa lemah): simpan yang kuat dan berdekatan */
  let top=r[0];for(const j of r)if(w(i,j)>w(i,top))top=j;const ok=new Set([top]);let ch=1;while(ch){ch=0;for(const j of r)if(!ok.has(j)&&[...ok].some(x=>Math.abs(x-j)==1)&&V[i][j]>=.2){ok.add(j);ch=1}}
  for(const j of r)if(!ok.has(j)&&V[i][j]>=.5&&I[j].w!=I[top].w&&V[i][j]>=V[i][top]*.7)ok.add(j);R[i]=r.filter(j=>ok.has(j))}
 /* ruas tanpa pasangan: pinjam kata terbaik bila nilainya tinggi (mis. dua kata asing = satu kata Indonesia) */
 for(let i=0;i<n;i++)if(!R[i].length){let b=-1,bv=.42;for(let j=0;j<I.length;j++)if(w(i,j)>bv){bv=w(i,j);b=j}if(b>=0)R[i]=[b]}
 /* sisa satu lawan satu: tinggal satu kata asing berarti dan satu gugus kata Indonesia -> pasangannya */
 const pk=new Set(R.flat()),isi=s=>s.x||(s.g?/^[NVA]/.test(String(s.g.refs[0].k)):s.s.length>3&&!KKPT.has(s.s)),F=S.map((s,i)=>i).filter(i=>!R[i].length&&isi(S[i])),J=I.map((t,j)=>j).filter(j=>!pk.has(j)&&I[j].w[0]!='-'&&!IDSTOP.has(I[j].w)&&I[j].w.length>2);
 if(F.length==1&&J.length&&J.length<4&&J[J.length-1]-J[0]==J.length-1)R[F[0]]=J;
 return R}

/* ---------- 3. Jepang: pemenggal + bacaan dari tabel FURI ---------- */
let KKF=null;
function kkFuri(){if(KKF)return KKF;KKF=new Map();if(typeof FURI!='undefined')for(const[t,b,d]of FURI)KKF.set(t,[b||'',d||'']);return KKF}
const KKJ=/[㐀-鿿々]/,KKHI=/^[ぁ-ゖー]+$/,KKPT=new Set('は が を に で の と へ も や か ね よ な だ た て し ば ぞ さ わ ん っ です ます でし まし ませ から まで より など だけ ので のに こと もの よう でしょう でしょうか だろう だろうか でした ました ません ませんでした ましょう じゃない ではない なら だった'.split(' '));
/* 9.33.0: kata di luar tabel FURI. (1) kata kartu berkanji (主義, 何でも) utuh satu potongan; (2) bentuk kata kerja/sifat dari kartu (折って, 指して, 迎えに→迎え)
   lewat indeks akar Pustaka (vtIndex.stem; murah, sudah terbangun), bacaannya diturunkan dari kata dasarnya. */
function kkBtk(s){if(s.length<2||!KKJ.test(s[0])||/する$|[てで](?!も$)[ぁ-ゖ]/.test(s))return null;/* 知って|いる, 指して|ください tetap dua kata */let T;try{T=vtIndex('ja').stem}catch(e){return null}if(!T)return null;
 for(let n=s.length-1;n>0;n--){const h=T.get(s.slice(0,n));if(!h)continue;const x=vtArr(h).find(y=>{if(y.su||!KKJ.test(y.r.w[0]))return false;const nx=y.nx.indexOf(s[n])>=0,sisa=s.slice(n+(nx?1:0));if(!nx&&!/^(?:て|た|ない|なか|ます|まし|ませ)/.test(sisa))return false;const m=sisa.match(VTJAUX);return!sisa||!!m&&m[0]==sisa});
  if(x){const w=String(x.r.w).split(/\s*[\/、]\s*/).map(v=>v.replace(/\([^)]*\)|（[^）]*）|\s/g,'')).find(v=>v.startsWith(s.slice(0,n))&&v.length==n+1);if(w)return{lem:w}}}
 return null}
const KKKB=new Map();
/* bacaan kata kartu (kana) dari tabel FURI atau romaji kartunya */
function kkKanaKartu(w){if(KKKB.has(w))return KKKB.get(w);let v='';const f=kkFuri().get(w);if(f&&f[0])v=f[0];else try{const r=vtArr(vtIndex('ja').map.get(w))[0];if(r){const e=vtEnt(r.k).e;v=(libRomaji2Kana(String(e[1]||'').toLowerCase())||[])[0]||''}}catch(e){}
 if(v&&kkRuby(w,v).length==1&&/[ぁ-ゖ]/.test(w))v='';KKKB.set(w,v);return v}
/* bacaan bentuk s dari kata dasar d: 折る/おる + 折って -> おって */
function kkBacaBtk(s,d){if(/来/.test(d))return'';const k=kkKanaKartu(d);if(!k)return'';const ds=/^[㐀-鿿々]+/.exec(d),ss=/^[㐀-鿿々]+/.exec(s);if(!ds||!ss||ds[0]!=ss[0])return'';const r=kkRuby(d,k)[0];return r[1]&&r[0]==ds[0]?r[1]+s.slice(ss[0].length):''}
/* potongan terbaik: paling sedikit potongan, huruf di luar tabel dan potongan pendek berbiaya */
function kkJa(t){let KM=null;try{KM=vtIndex('ja').map}catch(e){}const F=kkFuri(),n=t.length,B=new Array(n+1).fill(1e9),A=new Array(n+1).fill(0);B[0]=0;
 for(let i=0;i<n;i++){if(B[i]>=1e9)continue;if(!/[\p{L}\p{N}々ー]/u.test(t[i])){if(B[i]<B[i+1]){B[i+1]=B[i];A[i+1]=i}continue}
  for(let j=Math.min(n,i+14);j>i;j--){const s=t.slice(i,j);let c;if(F.has(s)||KKPT.has(s))c=1+(KKHI.test(s)&&s.length==1&&!KKPT.has(s)?.9:0)+(KKJ.test(s)?0:KKPT.has(s)?0:.12)-(j-i)*.02;
    else{const m=/^(?:[ァ-ヺー]+|[A-Za-zＡ-Ｚａ-ｚ]+|[0-9０-９]+)$/.exec(s);if(m&&!/[ァ-ヺーA-Za-z0-9]/.test(t[j]||'')&&!/[ァ-ヺーA-Za-z0-9]/.test(t[i-1]||''))c=1.1;else if(j-i>=3&&!KKJ.test(s)&&KM&&KM.has(s))c=1.15-(j-i)*.02;else if(j-i>=2&&KKJ.test(s)&&KM&&KM.has(s))c=1.02-(j-i)*.02;else if(kkBtk(s))c=1.04-(j-i)*.02;else if(j==i+1)c=2.6;else continue}
    if(i&&KKJ.test(t[i])&&KKJ.test(t[i-1]))c+=.35;if(i&&s=='だから'&&/[\p{L}\p{N}]/u.test(t[i-1]))c+=2;/* 夢だから = だ + から, bukan kata sambung «jadi» */
    if(B[i]+c<B[j]){B[j]=B[i]+c;A[j]=i}}}
 const o=[];for(let j=n;j>0;j=A[j])o.unshift([A[j],j]);return o.filter(([a,b])=>/[\p{L}\p{N}]/u.test(t.slice(a,b)))}
/* akhiran satu kanji sesudah kata majemuk dibaca on: 包装+紙 = し, bukan かみ */
const KKSU={紙:'し',機:'き',力:'りょく',車:'しゃ',室:'しつ',店:'てん',品:'ひん',費:'ひ',料:'りょう',員:'いん',者:'しゃ',館:'かん',書:'しょ',線:'せん',代:'だい',性:'せい',的:'てき',化:'か',会:'かい',部:'ぶ',証:'しょう',券:'けん',額:'がく',率:'りつ',法:'ほう',官:'かん',局:'きょく',院:'いん',園:'えん',港:'こう',駅:'えき',語:'ご'};
/* bacaan potongan ke-i, dengan pengecualian menurut kata sebelum/sesudahnya */
function kkBaca(t,O,i){const F=kkFuri(),g=x=>x?t.slice(x[0],x[1]):'',s=g(O[i]);if(!KKJ.test(s))return'';if(KKSU[s]&&i&&O[i-1][1]==O[i][0]&&/^[㐀-鿿々]{2,}$/.test(g(O[i-1]))&&!F.has(g(O[i-1])+'>'+s))return KKSU[s];const a=F.get(g(O[i-1])+'>'+s)||F.get(s+'<'+g(O[i+1]))||F.get(s);if(a)return a[0];const b=kkBtk(s);return b?kkBacaBtk(s,b.lem):kkKanaKartu(s)}
/* «取り込む»,«とりこむ» -> [[取,と],[り],[込,こ],[む]]; gagal dicocokkan -> seluruh kata */
function kkRuby(s,k){if(!k||!KKJ.test(s))return[[s]];const P=s.match(/[㐀-鿿々〇]+|[^㐀-鿿々〇]+/g)||[s],hi=x=>x.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 let re='^';for(const p of P)re+=KKJ.test(p)?'(.+?)':hi(p).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const m=new RegExp(re+'$').exec(k);if(!m)return[[s,k]];let n=1;return P.map(p=>KKJ.test(p)?[p,m[n++]]:[p])}

/* ---------- 4. Pemasang ke HTML kartu ---------- */
const KKM=new Map();let KKN=0;
/* Cara baca di atas huruf (9.18.0; semua bahasa beraksara/berejaan sulit sejak 9.27.0), diatur per bahasa. '0' = mati (Arab: harakat disembunyikan).
   ja (S.o.kfj): k = furigana, r = romaji; zh (kfz): p = pinyin; ko (kfk): r; fr (kff), en (kfe): i = IPA; ru (kfr): l = Latin; ar (kfa): h = harakat tampil.
   S.o.kfw = 'baru': hanya kata yang belum hafal (bcHafal di baca.js). ja/zh yang belum pernah diatur mengikuti sakelar lama S.o.kf */
const KKB0={ja:['kfj','k','Jepang, di atas kanji',[['k','Furigana'],['r','Romaji'],['0','Mati']]],zh:['kfz','p','Mandarin, di atas hanzi',[['p','Pinyin'],['0','Mati']]],ko:['kfk','0','Korea, di atas hangul',[['r','Romanisasi'],['0','Mati']]],
 fr:['kff','0','Prancis, di atas kata',[['i','IPA'],['0','Mati']]],en:['kfe','0','Inggris, di atas kata',[['i','IPA'],['0','Mati']]],ru:['kfr','0','Rusia, di atas kata Kiril',[['l','Latin'],['0','Mati']]],ar:['kfa','h','Arab, harakat',[['h','Harakat tampil'],['0','Disembunyikan']]]};
const KKL=Object.keys(KKB0);
const kkCara=L=>{const b=KKB0[L];return b?S.o[b[0]]||((L=='ja'||L=='zh')&&S.o.kf===0?'0':b[1]):'0'};
const kkTampil=hafal=>!(S.o.kfw=='baru'&&hafal);
const KKZ={小明:'Xiǎomíng',小红:'Xiǎohóng',小王:'Xiǎowáng',小李:'Xiǎolǐ',小张:'Xiǎozhāng',小刘:'Xiǎoliú',小陈:'Xiǎochén',小丽:'Xiǎolì',小华:'Xiǎohuá',小芳:'Xiǎofāng',小刚:'Xiǎogāng',小强:'Xiǎoqiáng',小军:'Xiǎojūn',小林:'Xiǎolín',小杨:'Xiǎoyáng',小赵:'Xiǎozhào',小周:'Xiǎozhōu',小吴:'Xiǎowú',小美:'Xiǎoměi',小东:'Xiǎodōng',小兰:'Xiǎolán',小玲:'Xiǎolíng',小梅:'Xiǎoméi',小亮:'Xiǎoliàng',小龙:'Xiǎolóng',小宁:'Xiǎoníng',李明:'Lǐ Míng',李红:'Lǐ Hóng',李华:'Lǐ Huá',李丽:'Lǐ Lì',李芳:'Lǐ Fāng',李刚:'Lǐ Gāng',李强:'Lǐ Qiáng',李军:'Lǐ Jūn',李伟:'Lǐ Wěi',李娜:'Lǐ Nà',李静:'Lǐ Jìng',李敏:'Lǐ Mǐn',李亮:'Lǐ Liàng',王明:'Wáng Míng',王红:'Wáng Hóng',王华:'Wáng Huá',王丽:'Wáng Lì',王芳:'Wáng Fāng',王刚:'Wáng Gāng',王强:'Wáng Qiáng',王军:'Wáng Jūn',王伟:'Wáng Wěi',王娜:'Wáng Nà',王静:'Wáng Jìng',王敏:'Wáng Mǐn',王亮:'Wáng Liàng',张明:'Zhāng Míng',张红:'Zhāng Hóng',张华:'Zhāng Huá',张丽:'Zhāng Lì',张芳:'Zhāng Fāng',张刚:'Zhāng Gāng',张强:'Zhāng Qiáng',张军:'Zhāng Jūn',张伟:'Zhāng Wěi',张娜:'Zhāng Nà',张静:'Zhāng Jìng',张敏:'Zhāng Mǐn',张亮:'Zhāng Liàng',刘明:'Liú Míng',刘红:'Liú Hóng',刘华:'Liú Huá',刘丽:'Liú Lì',刘芳:'Liú Fāng',刘刚:'Liú Gāng',刘强:'Liú Qiáng',刘军:'Liú Jūn',刘伟:'Liú Wěi',刘娜:'Liú Nà',刘静:'Liú Jìng',刘敏:'Liú Mǐn',刘亮:'Liú Liàng',陈明:'Chén Míng',陈红:'Chén Hóng',陈华:'Chén Huá',陈丽:'Chén Lì',陈芳:'Chén Fāng',陈刚:'Chén Gāng',陈强:'Chén Qiáng',陈军:'Chén Jūn',陈伟:'Chén Wěi',陈娜:'Chén Nà',陈静:'Chén Jìng',陈敏:'Chén Mǐn',陈亮:'Chén Liàng',赵明:'Zhào Míng',赵红:'Zhào Hóng',赵华:'Zhào Huá',赵丽:'Zhào Lì',赵芳:'Zhào Fāng',赵刚:'Zhào Gāng',赵强:'Zhào Qiáng',赵军:'Zhào Jūn',赵伟:'Zhào Wěi',赵娜:'Zhào Nà',赵静:'Zhào Jìng',赵敏:'Zhào Mǐn',赵亮:'Zhào Liàng',周明:'Zhōu Míng',周红:'Zhōu Hóng',周华:'Zhōu Huá',周丽:'Zhōu Lì',周芳:'Zhōu Fāng',周刚:'Zhōu Gāng',周强:'Zhōu Qiáng',周军:'Zhōu Jūn',周伟:'Zhōu Wěi',周娜:'Zhōu Nà',周静:'Zhōu Jìng',周敏:'Zhōu Mǐn',周亮:'Zhōu Liàng',大卫:'Dàwèi',玛丽:'Mǎlì',安娜:'Ānnà',麦克:'Màikè',约翰:'Yuēhàn',把:'bǎ',们:'men',有点儿:'yǒudiǎnr',儿:'er',打:'dǎ',有时:'yǒushí',有些:'yǒuxiē',钥匙:'yàoshi',为:'wèi',并:'bìng',第:'dì',玩:'wán',之:'zhī',批:'pī',事情:'shìqing',首:'shǒu',界:'jiè',谢:'xiè',子:'zi',正:'zhèng',李:'Lǐ',刘:'Liú',陈:'Chén',桌:'zhuō',怪:'guài',夸:'kuā',意:'yì',私:'sī',午:'wǔ',澡:'zǎo',玫瑰:'méigui',明:'míng',业:'yè',习:'xí',州:'zhōu',言:'yán',木:'mù',飘:'piāo',款:'kuǎn',脑:'nǎo',椅:'yǐ',房:'fáng',栋:'dòng',悠:'yōu',盘:'pán'};
/* akhiran kata kerja う (思う, 食う) bukan vokal panjang; ん sebelum vokal diberi apostrof */
const kkRo=(y,s)=>{const u=/[㐀-鿿々]う$/.test(s||'')&&/う$/.test(y);return libKana2Rom((u?y.slice(0,-1):y).replace(/ん(?=[あいうえおやゆよ])/g,'ん’')).replace(/ou|oo/g,'ō').replace(/uu/g,'ū')+(u?'u':'')};
const kkOp=L=>({baca:kkCara(L)!='0',garis:S.o.kg!==0});
/* pilihan yang sama dipakai di Pengaturan dan di panel «Aa»; ls = kode bahasa (satu, daftar, atau '' = semua) */
function kkAtur(ls){const l=ls?[].concat(ls):KKL,seg=(k,c,op)=>`<div class=seg2>${op.map(([v,t])=>`<button data-ses=baca2 data-k=${k} data-v=${v} class="${c==v?'on':''}" aria-pressed=${c==v}>${t}</button>`).join('')}</div>`;
 return l.map(L=>'<small class=lbl>'+KKB0[L][2]+'</small>'+seg(KKB0[L][0],kkCara(L),KKB0[L][3])).join('')+
 (l.some(L=>kkCara(L)!='0')?'<small class=lbl>Kata yang diberi cara baca</small>'+seg('kfw',S.o.kfw=='baru'?'baru':'semua',[['semua','Semua kata'],['baru','Yang belum hafal']])+(S.o.kfw=='baru'?'<small class=gsub>Hafal = kartu katanya sudah berjarak ulang 21 hari atau lebih.</small>':''):'')}
/* permintaan pemilik: pilihan hanya muncul untuk bahasa yang aktif di kartu (filter kosong = semua bahasa aktif) */
const kkAktif=l=>{const o=S.o,p=o.deck=='g'?[o.gff]:o.deck=='v'?[o.ff]:[o.ff,o.gff];return p.some(a=>!(a||[]).length||a.some(x=>String(x).split(':')[0]==l))};
const kkKartu=()=>{const l=KKL.filter(kkAktif);return l.length?`<div class=card><b>Cara baca</b><small class=gsub>Cara baca kecil di atas huruf, pada kata dan kalimat di kartu. Langsung berlaku.</small>${kkAtur(l)}</div>`:''};
const kkSuara='<svg viewBox="0 0 24 24" aria-hidden=true><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
/* simpul teks di dalam el; kotak kosong (.gzb) menjadi □, tombol dan latin dilewati */
function kkTeks(el){const N=[];let t='';(function jln(e){for(const c of e.childNodes){if(c.nodeType==3){N.push({n:c,a:t.length});t+=c.nodeValue}else if(c.nodeType==1){if(c.classList.contains('gzb')){t+='□';continue}if(c.tagName=='BUTTON'||c.tagName=='SMALL'||c.classList.contains('rom')||c.classList.contains('gl'))continue;jln(c)}}})(el);return{t,N}}
/* ganti isi simpul teks dengan potongan; bagian = [{a,b,buat(teks,a,b)->simpul}] berurutan */
function kkBungkus(T,bagian){for(const{n,a}of T.N){const v=n.nodeValue,b=a+v.length,f=document.createDocumentFragment();let p=a;for(const q of bagian){if(q.b<=p||q.a>=b)continue;const x=Math.max(q.a,p),y=Math.min(q.b,b);if(x>p)f.append(v.slice(p-a,x-a));f.append(q.buat(v.slice(x-a,y-a),x,y));p=y}if(p<b)f.append(v.slice(p-a));n.replaceWith(f)}}
const kkEl=(t,k,d)=>{const e=document.createElement(t);if(k)e.className=k;for(const x in d||{})e.setAttribute(x,d[x]);return e};
/* bacaan satu ruas Jepang/Mandarin: [[teks,bacaan],…] atau null */
function kkBacaSeg(s,L){const cr=kkCara(L);if(cr=='0')return null;if(L=='ja'&&s.y&&s.b-s.a==s.s.length)return cr=='r'?[[s.s,kkRo(s.y,s.s)]]:kkRuby(s.s,s.y);
 if(L=='zh'){if(s.g){const r=vtEnt(s.g.refs[0].k).e,w=r&&String(r[1]||'').split(/\s*[\/~,(]/)[0].trim();if(w&&s.g.refs[0].w.split(/\s*\//)[0]==s.s)return[[s.s,w]]}if(KKZ[s.s])return[[s.s,KKZ[s.s]]]}return null}
/* ruas dengan bacaan di atasnya; [teks,bacaan] diletakkan hanya bila potongan utuh ada di simpul ini */
function kkIsi(e,s,L,x,y){const P=!KKPL&&(L=='ja'||L=='zh')&&kkTampil(bcHafalRuas(s))?kkBacaSeg(s,L):null;
 if(!P){e.append(e.dataset.t);return}let p=s.a;for(const[w,k]of P){const q=p+w.length,u=Math.max(p,x),v=Math.min(q,y);if(u<v){const z=w.slice(u-p,v-p);if(k&&u==p&&v==q){const r=kkEl('ruby');r.append(z);const t=kkEl('rt');t.textContent=k;t.setAttribute('aria-hidden','true');r.append(t);e.append(r)}else e.append(z)}p=q}}
/* baris bacaan lama milik kalimat f (romanisasi, pinyin, atau IPA) */
function kkBaris(f){if(f.matches('.g1')){const p=f.parentElement;return p.querySelector(':scope>.g2.rom,:scope>.g2>.rom')}
 if(f.matches('.eo'))return f.parentElement.querySelector(':scope>.rom');
 if(f.matches('.exf')){const n=f.parentElement.nextElementSibling;return n&&n.matches('.rom')?n:null}
 let n=f.nextElementSibling;while(n&&n.matches('.gzm,.gzhd'))n=n.nextElementSibling;return n&&n.matches('.rom')?n:null}
const kkPotongIpa=s=>String(s||'').replace(/[\/\[\]]/g,' ').split(/[\s‿]+/).filter(x=>/\p{L}/u.test(x));
/* sesudah kata bisa diketuk: pasang bacaan per kata, atur harakat, buang baris lama yang isinya sama */
function kkBacaKalimat(f,L,Sg){const cr=kkCara(L),ar=L=='ar',T=bcSimpul(f),baris=kkBaris(f);
 if(ar&&cr=='0'){bcSembunyi(f,0,T.t.length);return}
 if(cr=='0')return;
 let semua=!T.t.includes('□'),gab='';
 if(L=='ja'||L=='zh'){for(const s of Sg){const P=kkBacaSeg(s,L);if(P&&P.every(x=>x[1]||L!='ja'||!KKJ.test(x[0])&&cr!='r'))gab+=P.map(x=>x[1]||x[0]).join('');else semua=false}}
 else{const toks=[...T.t.matchAll(BCTOK)];
  /* kalimat yang sudah punya IPA sendiri (contoh kartu, Pustaka) dipakai lebih dulu bila jumlah katanya pas: bacaannya sesuai konteks */
  let ipa=null;if((L=='fr'||L=='en')&&baris&&semua){const r=kkPotongIpa(baris.textContent);if(r.length==toks.length)ipa=r}
  const bag=[];toks.map((m,i)=>[m,i]).reverse().forEach(([m,i])=>{const w=m[0],a=m.index,b=a+w.length,angka=/^\p{N}+$/u.test(w);
   const ruas=Sg.filter(s=>s.g&&s.a<b&&s.b>a),tampil=kkTampil(ruas.length>0&&ruas.every(bcHafalRuas));
   if(ar){if(!tampil)bcSembunyi(f,a,b);return}
   const rd=T.t[a-1]=='□'||T.t[b]=='□'?'':ipa?ipa[i].replace(/[.,;:!?]+$/,''):bcKata(L,w);
   if(rd)gab=rd+gab;else if(angka)gab=w+gab;else semua=false;
   if(rd&&tampil)bag.unshift([a,b,rd])});
  bcRuby(f,bag)}
 if(!ar&&baris&&semua&&gab&&bcNorm(gab,L)==bcNorm(baris.textContent,L))baris.remove()}
/* teks kata kepala -> [[a,b,bacaan],…] dari kolom bacaan kartu (e[1]) */
function kkKepalaBagian(el,L,e){const cr=kkCara(L),t=bcSimpul(el).t;let r=String(e[1]||'').trim();
 if(L=='ja'){const w=t.split(/\s*\//)[0].trim();if(!KKJ.test(w))return[];const a=t.indexOf(w);if(cr=='r')return r?[[a,a+w.length,r]]:[];
  let p=a;const o=[];for(const[x,k]of kkRuby(w,kkKana(L,e))){if(k)o.push([p,p+x.length,k]);p+=x.length}return o}
 if(L=='ru')r=r.split('·').pop().trim();if(L=='en'||L=='fr')r=r.replace(/^\/|\/$/g,'').replace(/\/\s*\//g,' / ');if(!r||!t.trim())return[];
 const W=[...t.matchAll(/[^\s\/]+/g)],R=r.split(/\s+/).filter(x=>x!='/'),pas=L!='zh'&&W.length==R.length;
 /* artikel yang sedang diburamkan tidak diberi bacaan (membocorkan gender) */
 const cz=el.querySelector('.cz'),nc=cz?cz.textContent.length:0;
 if(pas)return W.map((m,i)=>[m.index,m.index+m[0].length,R[i]]).filter(x=>x[0]>=nc);
 return nc?[]:[[t.length-t.trimStart().length,t.trimEnd().length,r]]}
/* kata kepala kartu (data-bc = kunci entri): bacaan di atasnya menggantikan baris buram di bawahnya */
function kkKepala(el){const k=el.getAttribute('data-bc'),L=lang(k),cr=kkCara(L),x=vtEnt(k).e;if(!x)return;const tampil=kkTampil(bcHafal(k));el.lang=L;
 if(L=='ar'){if(cr=='0'||!tampil)bcSembunyi(el,0,bcSimpul(el).t.length);return}
 if(cr=='0')return;const baris=el.nextElementSibling&&el.nextElementSibling.matches('.rom')?el.nextElementSibling:null;
 const n=tampil?bcRuby(el,kkKepalaBagian(el,L,x)):0;if(n)el.classList.add('kkr');if(baris&&(!tampil||n))baris.remove()}
/* kata jawaban soal rumpang (data-bcj = kunci kartu): bisa bentuk lain dari kata kepala */
function kkJawab(el){const k=el.getAttribute('data-bcj'),L=lang(k),cr=kkCara(L),x=vtEnt(k).e,T=bcSimpul(el),w=T.t.trim(),lama=el.querySelector('.rom'),tampil=kkTampil(bcHafal(k));el.lang=L;
 if(L=='ar'){if(cr=='0'||!tampil)bcSembunyi(el,0,T.t.length);return}
 if(cr=='0')return;const polos=s=>String(s||'').toLowerCase().replace(/^(?:le|la|les|un|une|the|a|an|to)\s+|^l['’]/,'').trim(),sama=x&&polos(x[0])==polos(w);
 let bag=[];if(sama)bag=kkKepalaBagian(el,L,x);
 else if(L=='ja'||L=='zh'){for(const s of kkSeg(L,T.t)){let p=s.a;for(const[y,r]of kkBacaSeg(s,L)||[]){if(r)bag.push([p,p+y.length,r]);p+=y.length}}}
 else bag=[...T.t.matchAll(BCTOK)].map(m=>[m.index,m.index+m[0].length,bcKata(L,m[0])]).filter(y=>y[2]);
 const n=tampil?bcRuby(el,bag):0;if(n)el.classList.add('kkr');
 if(lama&&(!tampil||n&&(sama||bcNorm(bag.map(y=>y[2]).join(''),L)==bcNorm(lama.textContent,L))))lama.remove()}
/* 9.36.0: melengkapi ruas dengan (1) tag AI kalimat Pustaka yang artinya cocok, (2) arti yang sesuai terjemahan, (3) kata dasar untuk kata tanpa kartu */
let KKTG={n:-1};
function kkTagKal(t){const n=S.sl.length+'|'+S.lib.length+'|'+(S.sl.length?S.sl[S.sl.length-1].id:'');if(KKTG.n!=n){const m=new Map(),ad=(f,i,tg)=>{if(tg&&tg.length)m.set(String(f).replace(/\s+/g,''),[i||'',tg])};S.sl.forEach(x=>ad(x.f,x.i,x.tg));S.lib.forEach(it=>(it.ps||[]).forEach(p=>(p.f||[]).forEach((f,j)=>ad(f,p.i&&p.i[j],p.tg&&p.tg[j]))));KKTG={n,m}}return KKTG.m.get(t.replace(/\s+/g,''))}
function kkRefK(k){const e=vtEnt(k);if(!e.e)return null;const L=lang(k);return{k,L,lv:e.e[3]||'',t:vtTier(L,e.e[3]),pos:e.c[1],w:e.e[0],m:e.c[2]}}
function kkLengkap(Sg,L,t,tr){let q=null;try{q=kkTagKal(t)}catch(e){}const i0=tr||q&&q[0]||'';let gid=1000;
 if(q&&i0)for(const x of q[1]){if(x.t!='v'||!x.s)continue;let ks=gmTagKeys(x);if(!ks.length)ks=gmWordKeys(x.n||'',L);ks=ks.filter(k=>gmIdOk(i0,k)).slice(0,3);if(!ks.length)continue;
  const P=String(x.s).split(/\s*(?:…|\.{3})\s*/).filter(Boolean),J=[];let p=0,ok=1;for(const s of P){const a=t.indexOf(s,p);if(a<0){ok=0;break}p=a+s.length;let n=0;Sg.forEach((y,j)=>{if(y.a<p&&y.b>a){J.push(j);n+=y.a>=a&&y.b<=p||P.length==1&&y.a>=a-0?1:0}});if(!n)ok=0}
  if(!ok||!J.length||J.length>5)continue;const R=ks.map(kkRefK).filter(Boolean);if(!R.length)continue;
  const isi=J.filter(j=>!KKPT.has(Sg[j].s));if(J.length>1&&(isi.length<2||!/[\s]|を|が|に|と/.test(String(R[0].w))&&J.every((j,n)=>!n||j==J[n-1]+1)&&L!='ja'))if(J.length>1&&isi.length<2){const j=isi[0];if(j!=null){const y=Sg[j],o=y.g?y.g.refs.filter(r=>!R.some(z=>z.k==r.k)):[];Sg[j]={...y,g:{...(y.g||{}),refs:R.concat(o)}}}continue}
  if(J.length==1){const y=Sg[J[0]];if(y.g&&y.g.g)continue;const o=y.g?y.g.refs.filter(r=>!R.some(z=>z.k==r.k)):[];Sg[J[0]]={...y,g:{...(y.g||{}),refs:R.concat(o)}}}
  else if(!J.some(j=>Sg[j].g&&Sg[j].g.g)){gid++;const sf=J.map(j=>Sg[j].s);J.forEach((j,n)=>{const y=Sg[j],o=y.g?y.g.refs.filter(r=>!R.some(z=>z.k==r.k)):[];Sg[j]={...y,g:{refs:R.concat(o),g:gid,gn:n,gl:J.length,kind:'tag',surf:sf}}})}}
 Sg.forEach((s,j)=>{if(s.g){if(vtFWUtama(L,s.s)&&!s.g.g&&!(i0&&s.g.refs.some(r=>gmIdOk(i0,r.k)))){const y={...s};delete y.g;Sg[j]=y;return}if(i0&&!s.g.g){const g=vtUrut([s.g],i0,L)[0];if(g!==s.g)Sg[j]={...s,g}}return}
  if(L=='ja'&&KKPT.has(s.s))return;const o=vtLuar(L,s.s,i0);if(o.g)Sg[j]={...s,g:o.g};else if(o.nm)Sg[j]={...s,nm:o.nm}})}
function kkPasang(f,tr,L,jawab){const T=kkTeks(f);if(!/\p{L}/u.test(T.t)||T.t.length>400)return;const itr=tr?kkTeks(tr).t:'',Sg=kkSeg(L,T.t).filter(s=>!s.s.includes('□'));if(!Sg.length)return;kkLengkap(Sg,L,T.t,itr);const sid=++KKN,X={L,t:T.t,S:Sg,j:[],k:KKKR},CJ=L=='ja'||L=='zh'||L=='ko';
 if(jawab)for(const j of jawab)for(const s of kkSeg(L,j))X.j.push({...s,x:1});
 kkBungkus(T,Sg.map((s,i)=>({a:s.a,b:s.b,buat:(t,x,y)=>{const r=s.g&&s.g.refs[0],e=kkEl('span','kk'+(r?' t'+r.t:' kx')+(r?' s-'+vtStat(r.k):'')+(CJ&&s.s.length>1&&s.s.length<5?' kn':''),{'data-s':sid,'data-i':i,'data-t':t});if(x==s.a){e.tabIndex=0;e.setAttribute('role','button')}kkIsi(e,s,L,x,y);return e}})));
 f.classList.add('kkf');f.lang=L;if(!KKPL&&kkOp(L).garis)f.classList.add('kkg');if(KKB0[L]&&!KKPL)try{kkBacaKalimat(f,L,Sg)}catch(e){console.error('baca',e)}if(f.querySelector('rt'))f.classList.add('kkr');
 if(tr){const U=kkTeks(tr);X.it=U.t;X.I=kkId(U.t);const B=[];X.I.forEach((q,j)=>{B.push({a:q.a,b:q.b,buat:t=>{const e=kkEl('span','ki',{'data-s':sid,'data-j':j});e.textContent=t;return e}});const n=X.I[j+1];if(n&&n.a>q.b)B.push({a:q.b,b:n.a,buat:t=>{const e=kkEl('span','ki',{'data-s':sid,'data-g':j});e.textContent=t;return e}})});kkBungkus(U,B)}
 KKM.set(sid,X)}
let KKPL=0;/* 1 = pasang polos: tanpa cara baca dan garis level, supaya teks tidak bergeser saat dipencet */
let KKKR='';/* kartu yang sedang digambar: dibaca mtTautan (materi.js) */
/* HTML badan kartu -> HTML yang kata-katanya bisa diketuk. Gagal di satu kalimat tidak merusak kartu. */
function kkHtml(h,k){if(typeof document=='undefined'||!document.createElement)return h;kkTutup();if(KKM.size>600)KKM.clear();const L=GK[k]?GK[k][1]:lang(k);if(!L||!VTLG.has(L))return h;KKKR=k;
 const t=document.createElement('template');if(!t.content)return h;t.innerHTML=h;const row=GK[k]?gzpRow(k):gzvRow(k),jw=row&&row.sp?row.sp.map(([a,b])=>row.t.slice(a,b)):null,coba=(f,tr,j)=>{try{kkPasang(f,tr,L,j)}catch(e){console.error('ketuk',e)}};
 const sdr=(e,c)=>{let n=e.nextElementSibling;while(n&&!n.matches(c)){if(!n.matches('.rom,.gzhd'))return null;n=n.nextElementSibling}return n};
 t.content.querySelectorAll('.gzc:not(.gzans):not(.gzpb)').forEach(f=>{if(f.classList.contains('gzfo')){coba(f,f.previousElementSibling);return}if(f.nextElementSibling&&f.nextElementSibling.classList.contains('gzfo'))return;
  let tr=sdr(f,'.gzm');if(tr&&/^\s*🎯/.test(tr.textContent))tr=null;coba(f,tr,f.querySelector('.gzb')?jw:null)});
 t.content.querySelectorAll('.gex').forEach(e=>{const f=e.querySelector('.g1');if(f)coba(f,e.querySelector('.g2:not(.rom)'))});
 t.content.querySelectorAll('.gmr').forEach(e=>{const f=e.querySelector('.eo');if(f)coba(f,e.querySelector('.idn'))});
 t.content.querySelectorAll('.lg .ex').forEach(e=>{const f=e.querySelector('.exf');if(f)coba(f,e.querySelector('.exi'))});
 const bc=(q,fn)=>t.content.querySelectorAll(q).forEach(e=>{try{fn(e)}catch(x){console.error('baca',x)}});bc('[data-bc]',kkKepala);bc('[data-bcj]',kkJawab);
 return t.innerHTML}

/* ---------- 5. Kartu kamus ---------- */
let KKB=null;/* {s,i,c,tab} */
function kkTutup(){if(typeof document=='undefined'||!KKB)return false;KKB=null;const p=document.getElementById('kkp');if(p)p.remove();document.querySelectorAll('.kk.on,.ki.on').forEach(e=>e.classList.remove('on'));return true}
function kkPas(X){if(!X.R)X.R=X.I&&X.I.length?kkPadan(X.L,X.S.concat(X.j),X.I):X.S.map(()=>[]);return X.R}
function kkSorot(){const{s,i}=KKB,X=KKM.get(s),r=new Set(kkPas(X)[i]||[]);document.querySelectorAll('.kk.on,.ki.on').forEach(e=>e.classList.remove('on'));const g=X.S[i].g;
 document.querySelectorAll(`.kk[data-s="${s}"]`).forEach(e=>{const o=X.S[+e.dataset.i];if(+e.dataset.i==i||g&&g.g&&o.g&&o.g.g==g.g)e.classList.add('on')});
 document.querySelectorAll(`.ki[data-s="${s}"]`).forEach(e=>{const d=e.dataset;if(d.j!=null?r.has(+d.j):r.has(+d.g)&&r.has(+d.g+1))e.classList.add('on')});return[...r].sort((a,b)=>a-b)}
/* arti: kartu yang kata dasarnya sama digabung menjadi daftar bernomor */
function kkEntri(q,L){const R=(q.g?q.g.refs:[]).filter((r,i,a)=>a.findIndex(x=>x.k==r.k)==i),E=[];for(const r of R){let e=E.find(x=>x.w==r.w);if(!e)E.push(e={w:r.w,A:[]});e.A.push(r)}return E}
/* arti satu kata lepas dari gabungannya */
function kkSatu(L,s,gab){if(L=='ja'&&KKPT.has(s))return vtFWGet(L,s);const y=kkSeg(L,s)[0];if(y&&y.g){const r=y.g.refs.find(r=>r.w!=gab&&!r.phv);if(r)return String((K[base(r.k)]||[])[2]||r.m||'').split('/').slice(0,2).join('/').trim()}return vtFWGet(L,s)}
const kkLv=(L,r)=>r.lv?`<span class="kkl t${r.t}">${esc(r.lv)}</span>`:'';
const kkKana=(L,e)=>{if(L!='ja'||!e||!e[1])return'';const w=String(e[0]).split(/\s*\//)[0].replace(/\s/g,'');if(!KKJ.test(w))return'';const f=kkFuri().get(w);if(f&&f[0])return f[0];try{return(libRomaji2Kana(w.includes('を')?e[1].replace(/(^|\s)o(?=\s)/g,'$1wo'):e[1])||[])[0]||''}catch(x){return''}};
function kkContoh(L,q,r){const w=q.s,o=[],ad=(f,i)=>{if(f&&o.length<4&&!o.some(x=>x[0]==f))o.push([f,i])};if(r){const x=vtSplitEx((vtEnt(r.k).e||[])[2]);ad(x.f,x.i)}
 const X=KKM.get(KKB.s),re=L=='ja'||L=='zh'?null:new RegExp('(^|[^\\p{L}\\p{M}])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\p{L}\\p{M}])','iu');if(w.length>1||L=='zh')for(const k in GSB){if(k.split('|')[1]!=L)continue;for(const y of GSB[k])if(y[2]&&(re?re.test(y[0]):y[0].includes(w))&&y[0]!=X.t.replace(/\s/g,'')&&y[0]!=X.t){ad(y[0],y[2]);break}if(o.length>3)break}
 return o}
const kkTebal=(f,w)=>{const i=f.toLowerCase().indexOf(w.toLowerCase());return i<0?esc(f):esc(f.slice(0,i))+'<b>'+esc(f.slice(i,i+w.length))+'</b>'+esc(f.slice(i+w.length))};
function kkAksara(L,w){const h=[];for(const c of new Set([...w].filter(x=>KKJ.test(x)&&x!='々'))){const A=[];let sd=null;for(const d of D.C)for(const e of d[3][L]||[]){if(!e[0].includes(c)||e[0]==w)continue;const x={w:e[0],m:d[2],lv:e[3],t:vtTier(L,e[3]),k:e,p:d[0]};if(e[0]==c&&!sd)sd=x;else A.push(x)}A.sort((a,b)=>a.t-b.t||a.w.length-b.w.length);
  h.push(`<div class=kkz><b lang=${L}>${c}</b><div>${sd?`<p><em>${esc(String(sd.m).split(' (')[0])}</em> <small>${esc(sd.k[1]||'')}</small></p>`:''}${A.slice(0,4).map(x=>`<p><span lang=${L}>${esc(x.w)}</span> <small>${esc(kkKana(L,x.k)||x.k[1]||'')}</small> ${esc(String(x.m).split(' (')[0])}</p>`).join('')||(sd?'':'<p class=kkc>Belum ada kata lain dengan aksara ini.</p>')}</div></div>`)}return h.join('')}
function kkGambar(){const{s,i}=KKB,X=KKM.get(s);if(!X)return kkTutup();const L=X.L,q=X.S[i],E=kkEntri(q,L);KKB.c=Math.min(KKB.c||0,Math.max(0,E.length-1));const en=E[KKB.c],r=en&&en.A[0],isP=r&&String(r.k).slice(0,4)=='phv:',e=r&&!isP?vtEnt(r.k).e:null;
 const pas=kkSorot(),ind=pas.map((j,n)=>(n&&(X.I[j].a>X.I[pas[n-1]].b||pas[n-1]!=j-1)?(pas[n-1]==j-1?' ':' … '):'')+X.it.slice(X.I[j].a,X.I[j].b)).join('');
 const w=r?String(r.w):q.s,kana=L=='ja'?(kkKana(L,e)||q.y||''):'',rd=e&&e[1]?String(e[1]):'',fw=r?null:q.pm?{m:q.pm,c:''}:q.nm?{m:q.nm,c:'Nama orang atau tempat.'}:vtOMean(L,q.s);if(fw&&fw.m=='Belum ada di kamus'){const t=(kkTabel(L).get(q.key)||'').split(',').map(x=>x.split(':')).filter(x=>x[1]>=3&&x[0][0]!='-').slice(0,3).map(x=>x[0]);if(t.length){fw.m=t.join(', ');fw.c='Perkiraan dari kalimat lain di Vortaro. Kata ini belum punya kartu.'}}
 const dasar=r&&q.s.toLowerCase()!=w.toLowerCase()&&q.s.toLowerCase()!=gmArt(w.toLowerCase(),L)&&!w.split(/\s*\/\s*/).includes(q.s)&&!(q.g.surf&&q.g.surf.join(' ').toLowerCase()==w.toLowerCase());
 let bt='';if(r&&!isP)try{bt=vtForms(r)}catch(x){}const ct=kkContoh(L,q,isP?null:r),ak=(L=='ja'||L=='zh')&&KKJ.test(w)?w.split(/\s*\//)[0]:'';
 const TB=[['arti','Arti'],...(ct.length?[['contoh','Contoh']]:[]),...(ak?[['aksara',L=='ja'?'Kanji':'Hanzi']]:[]),...(bt?[['bentuk','Bentuk']]:[])],tt=mtTautan(X,i,X.k);if(KKB.tab!='gram'||!tt.g.length)if(!TB.some(t=>t[0]==KKB.tab))KKB.tab='arti';
 let b='';
 if(KKB.tab=='gram')b=mtGramHtml(tt);else if(KKB.tab=='arti'){b=r?`<ol class=kka>${en.A.map(x=>{const y=isP?null:vtEnt(x.k).e;return`<li>${en.A.length>1?kkLv(L,x)+' ':''}${esc(isP?x.m:(K[base(x.k)]||[])[2]||x.m||'')}${y&&y[4]?`<small>${esc(y[4])}</small>`:''}</li>`}).join('')}</ol>`:`<p class=kkm>${esc(fw.m)}</p>${fw.m=='Belum ada di kamus'?'':`<p class=kkc>${/^Kata fungsi/.test(fw.c)?'Kata fungsi, tidak punya kartu sendiri.':esc(fw.c)}</p>`}`;
  if(dasar)b+=`<p class=kkc>Di kalimat ini <b lang=${L} dir=auto>${esc(q.g&&q.g.surf?q.g.surf.join(q.g.kind=='tag'&&(L=='ja'||L=='zh')?'':' … '):q.s)}</b>, ${q.g.akar?'kemungkinan bentuk':'bentuk'} dari <b lang=${L} dir=auto>${esc(w)}</b>.</p>`;
  if(q.g&&q.g.g&&q.g.surf&&KKB.c==0){const D2=q.g.surf.map(s=>[s,kkSatu(L,s,en.w)]).filter(x=>x[1]);if(D2.length)b+=`<div class=kko><small>Kata demi kata</small>${D2.map(([s,m])=>`<p class=kkc><b lang=${L} dir=auto>${esc(s)}</b> ${esc(m)}</p>`).join('')}</div>`}
  if(X.I)b+=ind?`<p class=kkd><span>Di kalimat ini</span><mark>${esc(ind)}</mark></p>`:'<p class=kkc>Tidak ada padanan satu kata di arti kalimat ini.</p>';
  if(E.length>1)b+=`<div class=kko><small>Bisa juga</small>${E.map((x,n)=>n==KKB.c?'':`<button data-kk=lain data-v=${n}><b lang=${L} dir=auto>${esc(x.w)}</b> ${esc(String((K[base(x.A[0].k)]||[])[2]||x.A[0].m||'').slice(0,40))}</button>`).join('')}</div>`}
 else if(KKB.tab=='contoh')b=ct.map(([f,t])=>`<div class=kke><p lang=${L} dir=auto>${kkTebal(f,q.s)} <button class=kks data-kk=ucap data-v="${esc(f)}" aria-label="Dengarkan contoh">${kkSuara}</button></p>${t?`<p>${esc(t)}</p>`:''}</div>`).join('');
 else if(KKB.tab=='aksara')b=kkAksara(L,ak);else b=bt;
 let p=document.getElementById('kkp');if(!p){p=kkEl('div','',{id:'kkp',role:'dialog','aria-label':'Arti kata'});document.body.append(p)}
 const st=r&&!isP?S.p[r.k]|0:0,n=X.S.length;
 p.innerHTML=`<div class=kkh><div class=kkw><b lang=${L} dir=auto>${esc(w)}</b>${kana||rd?`<span>${kana?`<i lang=ja>${esc(kana)}</i> `:''}${esc(rd)}</span>`:''}</div><button class=kks data-kk=ucap data-v="${esc(w)}" aria-label="Dengarkan">${kkSuara}</button><button class=kks data-kk=tutup aria-label=Tutup><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class=kkt>${r?kkLv(L,r):''}<span>${isP?'Phrasal verb':r?esc(VTPOS[r.pos]||''):esc(LN[L]||'')}</span>${r&&!isP?`<span>${['Belum dipelajari','Sedang dipelajari','Hafal'][st]}</span>`:''}</div>
${TB.length>1?`<div class=kkb role=tablist>${TB.map(t=>`<button role=tab aria-selected=${t[0]==KKB.tab} data-kk=tab data-v=${t[0]}>${t[1]}</button>`).join('')}</div>`:''}
<div class=kkn>${b}</div>${mtTautHtml(tt)}
<div class=kkq><button data-kk=geser data-v=-1 aria-label="Kata sebelumnya"${i?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden=true><path d="M15 5l-7 7 7 7"/></svg></button>${r&&!isP?`<button class="kkj${st?' on':''}" data-kk=belajar>${st?'Dipelajari':'Pelajari'}</button><button data-kk=kartu aria-label="Buka kartu">Kartu</button>`:`<button class=kkj data-kk=ucap data-v="${esc(q.s)}">Dengarkan</button>`}<button data-kk=geser data-v=1 aria-label="Kata berikutnya"${i<n-1?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden=true><path d="M9 5l7 7-7 7"/></svg></button></div><i class=kkv aria-hidden=true></i>`;
 kkLetak();mtHitung(tt,L,()=>{const e=document.getElementById('kklib');if(e&&KKB&&KKB.s==s&&KKB.i==i)e.textContent=tt.lib||tt.kal?mtLibTeks(tt):'Cari kata ini'})}
/* di bawah arti kalimat bila muat, kalau tidak di atas kalimat; kalimat dan artinya tidak pernah tertutup */
function kkLetak(){const p=document.getElementById('kkp');if(!p||!KKB)return;const on=document.querySelector('.kk.on');if(!on)return;const f=on.closest('.kkf'),ki=document.querySelector(`.ki[data-s="${KKB.s}"]`),tr=ki&&ki.parentElement.closest('.gzm,.g2,.idn,.exi,.gzc')||f,vw=document.documentElement.clientWidth,vh=innerHeight,W=Math.min(vw-20,420),atas=(document.querySelector('.ses')?56:0)+8;
 const u=()=>{const a=f.getBoundingClientRect(),b=tr.getBoundingClientRect();return{t:Math.min(a.top,b.top),b:Math.max(a.bottom,b.bottom)}};p.style.width=W+'px';p.style.maxHeight='';let r=u(),h=p.offsetHeight;const bw=()=>vh-r.b-18,at=()=>r.t-atas-10;let ke='b';
 if(bw()<Math.min(h,300)){if(at()>=Math.min(h,300))ke='a';else{const d=r.t-atas-4;if(d>4){scrollBy({top:d,behavior:'auto'});r=u()}if(bw()<200&&at()>bw())ke='a'}}
 const mh=Math.max(170,ke=='b'?bw():at());p.style.maxHeight=mh+'px';h=Math.min(p.offsetHeight,mh);const o=on.getBoundingClientRect(),x=Math.min(Math.max(10,o.left+o.width/2-W/2),vw-W-10);p.style.left=x+'px';p.style.top=(ke=='b'?Math.min(r.b+10,vh-h-8):Math.max(atas,r.t-h-10))+'px';p.dataset.ke=ke;p.style.setProperty('--px',Math.min(W-26,Math.max(18,o.left+o.width/2-x))+'px')}
function kkBuka(e){const s=+e.dataset.s,i=+e.dataset.i;if(!KKM.has(s))return;if(KKB&&KKB.s==s&&KKB.i==i){kkTutup();return}KKB={s,i,c:0,tab:'arti'};try{buzz(6)}catch(x){}kkGambar();const q=KKM.get(s).S[i],L=KKM.get(s).L;if(S.o.kk1){try{say(q.s,L)}catch(x){}}}

/* ---------- 6. Peristiwa ---------- */
if(typeof document!='undefined'&&document.addEventListener){
document.addEventListener('click',e=>{const T=e.target;if(!T.closest)return;const pw=T.closest('.pgw:not(.kkf)');if(pw&&pgKetuk(pw,e.clientX,e.clientY)){e.preventDefault();e.stopPropagation();return}const w=T.closest('.kk')||T.tagName=='RT'&&T.parentElement.querySelector('.kk');if(w&&w.dataset.s){e.preventDefault();e.stopPropagation();kkBuka(w);return}
 const b=T.closest('#kkp [data-kk]');if(b){e.stopPropagation();const a=b.dataset.kk,v=b.dataset.v;if(!KKB)return;const X=KKM.get(KKB.s),q=X.S[KKB.i];
  if(a=='tutup')kkTutup();else if(a=='tab'){KKB.tab=v;kkGambar()}else if(a=='lain'){KKB.c=+v;kkGambar()}else if(a=='geser'){KKB.i=Math.max(0,Math.min(X.S.length-1,KKB.i+ +v));KKB.c=0;kkGambar()}
  else if(a=='gram'||a=='gcari'||a=='pustaka')mtAksi(a,v,X,KKB.i);
  else if(a=='ucap'){try{say(v.split(/\s*\/\s*/)[0],X.L)}catch(x){}}
  else{const r=kkEntri(q,X.L)[KKB.c].A[0];if(a=='belajar'){const k=r.k,s0=S.p[k]|0;vtSetStatus(k,s0?0:1);kkGambar();vtNote(s0?'Dikembalikan ke Belum':'Dipelajari: '+r.w,()=>{vtSetStatus(k,s0);if(KKB)kkGambar()})}
   else if(a=='kartu'){kkTutup();mtPindah(()=>vtGoCard({r}))}}return}
 if(T.closest('#kkp')){e.stopPropagation();return}
 if(KKB){kkTutup();if(T.closest('.fcard')&&!T.closest('button,summary,a')){e.stopPropagation();e.preventDefault()}return}
 /* sisi depan: ketukan yang meleset di sela kata tidak membuka jawaban */
 if(T.closest('.fcard[data-a=fcshow] .kkf')&&!T.closest('.gzb,button')){e.stopPropagation()}},true);
document.addEventListener('keydown',e=>{if(KKB&&e.key=='Escape'){e.stopPropagation();e.preventDefault();kkTutup();return}
 const t=e.target;if((e.key=='Enter'||e.key==' ')&&t.matches&&t.matches('.pgw:not(.kkf)')){if(pgKetuk(t)){e.preventDefault();e.stopPropagation()}return}if((e.key=='Enter'||e.key==' ')&&t.classList&&t.classList.contains('kk')){e.preventDefault();e.stopPropagation();kkBuka(t)}
 else if(KKB&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){const b=document.querySelector(`#kkp [data-kk=geser][data-v="${e.key=='ArrowLeft'?-1:1}"]`);if(b&&!b.disabled){e.preventDefault();e.stopPropagation();b.click()}}},true);
addEventListener('resize',()=>{if(KKB)kkLetak()});
let kkSy=0;addEventListener('scroll',()=>{if(!KKB||kkSy)return;kkSy=requestAnimationFrame(()=>{kkSy=0;const p=document.getElementById('kkp'),on=document.querySelector('.kk.on');if(!p||!on)return;const r=on.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)kkTutup();else{const f=on.closest('.kkf'),ki=document.querySelector(`.ki[data-s="${KKB.s}"]`),tr=ki&&ki.parentElement.closest('.gzm,.g2,.idn,.exi,.gzc')||f;p.style.top=(p.dataset.ke=='b'?Math.max(f.getBoundingClientRect().bottom,tr.getBoundingClientRect().bottom)+10:Math.min(f.getBoundingClientRect().top,tr.getBoundingClientRect().top)-p.offsetHeight-10)+'px'}})},{passive:true})}
