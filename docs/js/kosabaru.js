/* ===== Vortaro 8.4.1 (+Daftar kelola S.xc, pemetaan Kata:, banner Seleksi) / 8.4.0: Kosakata baru (S.xc) + prompt Adaptasi Level + prompt Seleksi Kosakata + sorotan terjemahan =====
   Bagian 1 : basis data kosakata buatan pengguna (S.xc) -> disuntik ke D.C SEBELUM K dibuat (dipanggil dari app.js)
   Bagian 2 : cari duplikat, normalisasi level
   Bagian 3 : sorotan kosakata asing saat terjemahan Indonesia diketuk (mode Dengar)
   Bagian 4 : kandidat kata belum terindeks dari teks/kalimat Pustaka
   Bagian 5 : prompt 1 (Adaptasi Level) dan prompt 2 (Seleksi Kosakata + penentuan level)
   Bagian 6 : layar 🧬 Kosakata (Adaptasi · Seleksi · Tambah/Impor) */

/* ---------- 1. basis data ---------- */
const XC_POS={N:'Nomina',V:'Verba',A:'Adjektiva',O:'Lainnya'};
const xcSlug=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'x';
function xcIdx(D){if(D.__xcm)return D.__xcm;const m=new Map(),ids=new Set(),byId=new Map();D.C.forEach(c=>{ids.add(c[0]);byId.set(c[0],c);const k=c[1]+'|'+String(c[2]).trim().toLowerCase();if(!m.has(k))m.set(k,c)});D.__xcm=m;D.__xci=ids;D.__xcc=byId;return m}
/* tambah SATU item S.xc ke D.C; kembalikan {c,id,baru,dup} */
function xcAdd1(D,x){const m=xcIdx(D),pos=XC_POS[x.p]?x.p:'N',key=pos+'|'+String(x.n).trim().toLowerCase();let c=(x.id&&D.__xcc.get(x.id))||m.get(key),baru=false;
 if(!c){const sl=pos+':x-'+xcSlug(x.n);let id=x.id&&String(x.id).indexOf(pos+':')==0&&!D.__xci.has(x.id)?x.id:sl,n=2;while(D.__xci.has(id))id=sl+'-'+(n++);D.__xci.add(id);c=[id,pos,String(x.n).trim(),{}];m.set(key,c);D.__xcc.set(id,c);D.C.push(c);baru=true;try{if(typeof K!='undefined'&&K)K[id]=c}catch(e){}}
 const es=c[3][x.L]||(c[3][x.L]=[]),nw=xcNorm(x.w);
 let j=es.findIndex(e=>xcNorm(e[0])==nw);let dup=j>=0;if(!dup){es.push([x.w,x.r||'',x.e||'',x.v||'']);j=es.length-1}
 return{c,id:c[0],baru,dup,key:c[0]+'@'+x.L+(j>0?'~'+j:'')}}
/* dipanggil app.js sekali saat boot, sebelum const K */
function xcApply(D,S){const xc=S&&Array.isArray(S.xc)?S.xc:[];let n=0;xc.forEach(x=>{try{if(x&&x.w&&x.n&&x.L){const r=xcAdd1(D,x);if(r&&r.id&&x.id!==r.id)x.id=r.id;n++}}catch(e){}});return n}
const xcNorm=w=>String(w||'').trim().toLowerCase().replace(/^(to|der|die|das|de|het|een|ein|eine|la|le)\s+/,'');
function xcFind(L,w){const nw=xcNorm(w);for(const c of D.C){const es=c[3][L];if(!es)continue;for(let j=0;j<es.length;j++)if(xcNorm(es[j][0])==nw)return{c,e:es[j],j}}return null}
function xcLevels(L){const a=(D.GL.find(x=>x[0]==L)||[0,0,0,[]])[3]||[],b=(D.L.find(x=>x[0]==L)||[0,0,0,0,[]])[4]||[];return Array.from(new Set(a.concat(b)))}
function xcLv(L,v){const t=String(v||'').replace(/\s+/g,'').toUpperCase();return xcLevels(L).find(x=>x.replace(/\s+/g,'').toUpperCase()==t)||''}
const xcIsL=l=>D.L.some(x=>x[0]==l);
function xcLangs(){return D.L.map(l=>[l[0],l[1]])}
function xcSave(){try{save()}catch(e){}}
/* simpan ke S.xc + D.C; learn=1 -> langsung masuk antrean belajar */
function xcCommit(x,learn){if(!Array.isArray(S.xc))S.xc=[];const r=xcAdd1(D,x);if(r.dup)return{ok:0,dup:1};
 S.xc.push({L:x.L,w:x.w,r:x.r||'',n:x.n,p:XC_POS[x.p]?x.p:'N',e:x.e||'',v:x.v||'',id:r.id,t:Date.now()});if(S.xcx)delete S.xcx[xcTk(x)];xcCV++;
 try{delete VTX[x.L];vtReset()}catch(e){}
 if(learn){try{vtSetStatus(r.key,1)}catch(e){S.p[r.key]=1}}
 xcSave();return{ok:1,key:r.key}}

/* ---------- 3. sorotan terjemahan -> kosakata asing ---------- */
const XC_STOP=new Set('yang dan di ke dari untuk atau dengan itu ini ada sesuatu seseorang suatu para pada dalam oleh akan sudah telah juga saja lebih sangat tidak bukan sebuah seorang adalah adalah sebagai'.split(' '));
function xcStem(w){w=String(w).toLowerCase().replace(/[^a-zà-ÿ]/g,'');if(w.length<5)return w;
 for(const s of['kan','nya','lah','kah','an','i'])if(w.length-s.length>=4&&w.endsWith(s)){w=w.slice(0,-s.length);break}
 for(const p of['meng','meny','mem','men','me','ber','ter','per','pen','pe','di','ke','se'])if(w.length-p.length>=4&&w.startsWith(p)){w=w.slice(p.length);break}
 return w}
const xcToks=s=>(String(s||'').toLowerCase().match(/[a-zà-ÿ]+/g)||[]).filter(t=>t.length>=3&&!XC_STOP.has(t));
/* kartu cocok dengan kalimat Indonesia bila salah satu kata glosnya (mis. "Mencintai / Suka") sepangkal dengan kata di kalimat */
function xcMatch(card,idnSet){if(!card)return false;const g=xcToks(String(card[2]).replace(/[()\/,;]/g,' '));return g.some(w=>idnSet.has(w)||idnSet.has(xcStem(w)))}
/* 8.4.1: pemetaan kata<->terjemahan dari baris "Kata: asing=indonesia; ..." (u.wm / data-wm) */
function xcWmParse(s){return String(s||'').split(/[;；\n]/).map(x=>{const i=x.search(/[=＝]/);if(i<1)return null;const a=x.slice(0,i).trim(),b=x.slice(i+1).trim();return a&&b?[a,b]:null}).filter(Boolean)}
const xcFold=s=>String(s||'').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
function xcWmHit(txt,pairs){const t=xcFold(txt);if(!t)return false;const cj=XC_CJK.test(t);return pairs.some(([a])=>{const f=xcFold(a);if(!f)return false;return f==t||(cj?f.includes(t):f.split(' ').includes(t))})}
/* sorot .vt di root: pakai pemetaan bila ada & ada yang cocok; selain itu pencocokan gloss kartu terhadap teks Indonesia */
function xcHlMark(spans,wm,idn){const pairs=xcWmParse(wm);let n=0;
 if(pairs.length)spans.forEach(s=>{if(String(s.getAttribute('data-vk')).slice(0,4)!='phv:'&&xcWmHit(s.textContent,pairs)){s.classList.add('vthl');n++}});
 if(n)return n;
 const set=new Set();xcToks(idn).forEach(w=>{set.add(w);set.add(xcStem(w))});
 spans.forEach(s=>{const k=s.getAttribute('data-vk');if(String(k).slice(0,4)!='phv:'&&xcMatch(K[base(k)],set)){s.classList.add('vthl');n++}});return n}
function xcHlApply(){const P=typeof LP!='undefined'?LP:null,e=document.getElementById('lpNow');if(!P||!e)return;
 e.querySelectorAll('.vthl').forEach(x=>x.classList.remove('vthl'));e.classList.remove('xchl');
 const nt=e.querySelector('.xcnote');if(nt)nt.remove();
 if(P.hlI!==P.idx){P.hl=null;P.hlI=P.idx}if(P.hl==null)return;
 const u=P.units[P.idx]||{},parts=u.is&&u.is.filter(Boolean).length>1?u.is.filter(Boolean):(u.i?[u.i]:[]),t=parts[P.hl]||'';if(!t)return;
 const idxs=u.is&&u.is.filter(Boolean).length>1?u.is.map((x,k)=>x?k:-1).filter(k=>k>=0):[0],wm=u.wms?(u.wms[idxs[P.hl]]||''):(u.wm||'');
 const blocks=e.querySelectorAll('.lpf,.lpfc'),scope=parts.length>1&&blocks.length==parts.length?blocks[P.hl]:e.querySelector('.lpn')||e;
 const n=xcHlMark(scope.querySelectorAll('.vt[data-vk]'),wm,t);
 e.classList.add('xchl');
 if(!n){const d=document.createElement('small');d.className='lbl xcnote';d.textContent='Tidak ada kosakata terindeks yang cocok dengan terjemahan ini.';e.querySelector('.lpn')&&e.querySelector('.lpn').appendChild(d)}}
/* mode Baca: ketuk terjemahan satu kalimat -> sorot kosakata di kalimat itu (hidup/mati) */
function xcHlBaca(b){const s=b.closest('.rds');if(!s)return;const q=s.querySelector('.rdq'),on=q&&q.querySelector('.vthl');if(!q)return;q.querySelectorAll('.vthl').forEach(x=>x.classList.remove('vthl'));if(on)return;
 xcHlMark(q.querySelectorAll('.vt[data-vk]'),b.getAttribute('data-wm')||'',b.textContent)}
function xcHlToggle(j){const P=LP;if(!P)return;P.hlI=P.idx;P.hl=P.hl===j&&P.hlI===P.idx?null:j;xcHlApply()}

/* ---------- 4. kandidat kata belum terindeks ---------- */
/* kata fungsi: tidak pernah jadi kartu, jangan dibebankan ke AI */
const XC_FW={en:'the and for are but not you all any can her was one our out has have had his how its may new now see two way who did let say she too use that this with from they will would there their what about which when your been were them then than into some could other these those also just only over such very more most much many each both after before because while where being does done doing here every'.split(' '),de:'der die das und ist nicht ein eine einen einem einer eines mit von zu den dem des auf für sich auch als wie oder aber wenn dann noch nur schon sehr bei nach aus über unter durch sind war waren wird werden wurde kann können hat haben hatte dass diese dieser dieses diesem diesen'.split(' '),nl:'de het een van en dat die dit zijn was waren niet met voor ook als maar bij naar uit dan nog wel hij zij wij jullie hun haar ons onze heeft hebben wordt worden werd kan kunnen deze door over onder'.split(' '),eo:'kaj estas ankaŭ sed por kun pri sur sub tiu tio tiuj kiu kio kiuj nun tre jam nur plej pli mia via lia ŝia nia ilia'.split(' ')};
const XC_CJK=/[぀-ヿ㐀-鿿々ー]/;
function xcUnits(src){/* src = 'sl:<L>' atau id teks Pustaka -> {L,title,sents:[{f,i}]} */
 if(String(src).slice(0,3)=='sl:'){const L=src.slice(3),a=S.sl.filter(x=>x.L==L).slice(0,60);return{L,title:'Kalimat tersimpan',sents:a.map(x=>({f:x.f,i:x.i||''}))}}
 const it=S.lib.find(x=>x.id==src);if(!it)return null;let us=[];try{us=lpBuild(it,'s').units}catch(e){}
 return{L:it.L,title:it.t,sents:us.map(u=>({f:u.f||(u.chunks||[]).join(' '),i:u.i||''})).filter(s=>s.f)}}
function xcCands(L,sents){const out=new Map();const add=(w,ctx,i)=>{const k=w.toLowerCase();let o=out.get(k);if(!o){o={w:L=='de'||L=='zh'||L=='ja'?w:k,n:0,ctx,i};out.set(k,o)}o.n++};
 sents.forEach(s=>{const t=s.f;let segs=[];try{segs=vtAnn(L,t)}catch(e){}const cov=new Uint8Array(t.length+1);segs.forEach(g=>{for(let p=g.a;p<g.b;p++)cov[p]=1});
  if(L=='zh'||L=='ja'){let i=0;while(i<t.length){if(XC_CJK.test(t[i])&&!cov[i]){let j=i;while(j<t.length&&XC_CJK.test(t[j])&&!cov[j])j++;const w=t.slice(i,j);if(!(L=='ja'&&/^[぀-ゟ]{1,2}$/.test(w)))add(w,t,s.i);i=j}else i++}return}
  const re=/[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*/gu;let m;while((m=re.exec(t))){const w=m[0],a=m.index,b=a+w.length;if(w.length<3||(XC_FW[L]&&XC_FW[L].includes(w.toLowerCase())))continue;let c=0;for(let p=a;p<b;p++)if(cov[p]){c=1;break}if(c)continue;
   if(L!='de'&&a>0&&/^[A-ZÀ-Þ]/.test(w)&&/[a-zà-ÿ]/.test(t.slice(0,a)))continue;add(w,t,s.i)}});
 return Array.from(out.values()).sort((a,b)=>b.n-a.n).slice(0,400)}

/* ---------- 5. prompt ---------- */
const XC_LN={zh:'Mandarin',ja:'Jepang',de:'Jerman',en:'Inggris',nl:'Belanda',eo:'Esperanto'};
const xcLn=L=>(D.L.find(x=>x[0]==L)||[0,XC_LN[L]||L])[1];
function xcP1(o){const L=o.L,nm=xcLn(L),rom=(L=='ja'||L=='zh');const lvs=xcLevels(L);
 return `Kamu adalah penulis materi belajar ${nm} untuk penutur Indonesia. Tugasmu: ADAPTASI ${o.src?'teks sumber di bawah':'topik di bawah'} ke level ${o.lv} (${nm}).

${o.src?'TEKS SUMBER:\n"""\n'+o.src.trim()+'\n"""':'TOPIK: '+(o.topic||'(bebas, pilih topik umum yang menarik)')}

ATURAN:
1. Tulis ulang dalam ${nm} level ${o.lv} saja. Pakai kosakata dan tata bahasa yang umum dikuasai pembelajar level ${o.lv} (level yang tersedia: ${lvs.join(', ')}). Kata di atas level ${o.lv} boleh muncul hanya bila mutlak perlu (nama, istilah kunci), maksimal sekitar 5% dari kata.
2. Isi harus setia pada ${o.src?'fakta teks sumber':'topik'}; jangan menambah fakta baru. Kalimat harus NATURAL seperti ditulis penutur asli, bukan terjemahan kaku.
3. Panjang: sekitar ${o.n} kalimat, dibagi dalam 2–4 paragraf. Satu kalimat = satu baris, pendek sesuai level.
4. ${rom?`Setiap kalimat diberi ${L=='ja'?'romaji':'pinyin bernada'} pada baris "Romaji:".`:'Tanpa baris romanisasi.'} Setiap kalimat diberi terjemahan Indonesia yang alami pada baris "Arti:".
5. Setelah baris "Arti:", tambahkan baris "Kata:" berisi pasangan kata/frasa penting di kalimat ${nm} dengan padanannya dalam kalimat Indonesia pada baris "Arti:". Format: Kata: asing=indonesia; asing=indonesia. Tulis bagian asing PERSIS seperti di kalimat (bentuk berinfleksi apa adanya${rom?', aksara asli bukan romanisasi':''}) dan bagian Indonesia PERSIS seperti di baris "Arti:". Pilih 2–6 pasangan kata isi (kata benda, kata kerja, kata sifat, frasa tetap); lewati kata fungsi dan nama diri. Tanpa tanda "=" lain di dalam pasangan. Baris ini boleh dihilangkan bila kalimat terlalu pendek.
6. Jangan pakai markdown (tanpa **, #, tabel). Jangan beri komentar, pembuka, atau penutup di luar format.

FORMAT KELUARAN (persis, tempel langsung ke Pustaka):
Judul: Adaptasi ${o.lv} · [judul dalam ${nm}] | [arti judul Indonesia]

Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[1.2] …

Paragraf 2
[2.1] …`}
function xcP2(L,title,cands,note,off){off=off|0;const nm=xcLn(L),lvs=xcLevels(L),tbl=cands.map((c,i)=>`${i+1+off}. ${c.w} (${c.n}×) — «${String(c.ctx).slice(0,140)}»`).join('\n');
 return `Kamu adalah penyeleksi kosakata untuk aplikasi flashcard ${nm} (penutur Indonesia). Teks "${title}" sudah dibaca aplikasi; daftar di bawah berisi kata/potongan yang BELUM ada di database flashcard (hasil pindai otomatis, jadi bisa berupa bentuk berinfleksi, potongan salah, nama diri, atau angka).

KANDIDAT:
${tbl}

TUGAS: untuk tiap kandidat putuskan apakah LAYAK jadi kartu flashcard baru.
LAYAK bila: kata isi yang berguna dan akan dijumpai lagi (kata umum, kolokasi, istilah topik yang sering muncul di bacaan), dan kamu yakin artinya.
TIDAK layak bila: nama orang/tempat/merek, angka, potongan kata yang salah dipenggal, kata sangat langka/teknis sekali pakai, atau ejaan keliru.
Jika layak, kembalikan ke BENTUK KAMUS (lemma): kata kerja bentuk dasar/infinitif, nomina bentuk tunggal${L=='de'||L=='nl'?' dengan artikel (der/die/das atau de/het)':''}${L=='ja'?', kata kerja bentuk kamus, tulis kanji bila lazim':''}${L=='zh'?' dengan pinyin bernada pada "rd"':''}.

PENENTUAN LEVEL ("lv"): isi SATU nilai persis dari daftar ini: ${lvs.join(' | ')}. Pilih level tempat pembelajar lazim mempelajari kata itu (pertimbangkan frekuensi dan kerumitan, bukan sulitnya teks ini). Ragu antara dua level → pilih yang lebih tinggi.
${note?note+'\n':''}
KELUARAN: HANYA satu objek JSON valid (tanpa markdown, tanpa komentar), skema:
{"bahasa":"${L}","kata":[{"w":"bentuk kamus","rd":"${L=='zh'?'pinyin':L=='ja'?'bacaan/romaji':'(kosongkan)'}","idn":"arti Indonesia singkat (1–3 kata, tanpa titik)","pos":"N|V|A|O","lv":"salah satu level di atas","ex":"kalimat contoh ${nm} sederhana (terjemahan Indonesia)"}],"ditolak":[{"w":"kandidat","alasan":"singkat"}]}
Keterangan pos: N=nomina, V=verba, A=adjektiva, O=lainnya. Semua kandidat harus muncul tepat sekali, di "kata" atau di "ditolak".`}

/* ---------- 6. layar ---------- */
let XC={tab:'a',L:'en',rows:[]};
const xcEl=id=>document.getElementById(id),xcV=id=>{const e=xcEl(id);return e?e.value:''};
const xcOpts=(a,sel)=>a.map(([v,t])=>`<option value="${esc(v)}"${v==sel?' selected':''}>${esc(t)}</option>`).join('');
function xcClose(){const m=xcEl('xcm');if(m)m.remove();if(!xcEl('stm')&&!xcEl('lbm')&&!xcEl('aim')&&!xcEl('lpm'))document.body.style.overflow=''}
function xcOpen(o){o=o||{};xcClose();if(o.L)XC.L=o.L;if(o.tab)XC.tab=o.tab;XC.pre=o.pre||null;XC.rows=[];XC.ed=null;XC.q='';XC.fl='';XC.fv='';XC.lim=40;XC.bt=1;if(o.src)XC.src2=o.src;
 const m=document.createElement('div');m.id='xcm';m.className='edm';
 m.innerHTML=`<div class=eds role=dialog aria-modal=true aria-label="Kosakata baru"><div class=edh><div><b>🧬 Kosakata &amp; Adaptasi</b><small>Prompt AI → Pustaka → kartu flashcard baru</small></div><button class=mini data-xc=close aria-label=Tutup>✕</button></div><div class=edb><div class=chips id=xcTabs></div><div id=xcBd></div></div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';xcDraw()}
function xcDraw(){const t=xcEl('xcTabs'),b=xcEl('xcBd');if(!t||!b)return;
 t.innerHTML=[['a','1 · Adaptasi level'],['s','2 · Seleksi kosakata'],['t','＋ Tambah / Impor'],['l','📚 Daftar']].map(([v,l])=>`<button class="chip${XC.tab==v?' on':''}" data-xc=tab data-v=${v}>${l}</button>`).join('');
 b.innerHTML=XC.tab=='a'?xcHtmlA():XC.tab=='s'?xcHtmlS():XC.tab=='l'?xcHtmlL():xcHtmlT();if(XC.tab=='s')xcPrevS();if(XC.tab=='t')xcRowsR();if(XC.tab=='l'){xcUnR();xcListR()}}
const xcLangSel=(id,sel)=>`<select id=${id} data-xc=chg>${xcOpts(xcLangs(),sel)}</select>`;
function xcHtmlA(){const L=XC.L,lv=xcLevels(L);return`<p class=gsub>Prompt 1: minta AI menulis ulang teks ke level tertentu. Hasilnya ditempel lewat Pustaka (＋ Tambah, jenis Teks).</p>
<div class=aio><label class=edl>Bahasa ${xcLangSel('xcL',L)}</label><label class=edl>Level target<select id=xcLv>${xcOpts(lv.map(x=>[x,x]),XC.lv&&lv.includes(XC.lv)?XC.lv:lv[Math.min(2,lv.length-1)])}</select></label><label class=edl>Jumlah kalimat<input id=xcN type=number min=6 max=60 value=${XC.n||18}></label></div>
<label class=edl>Teks sumber (opsional)<small>Kosongkan bila ingin AI memilih sendiri dari topik.</small><textarea id=xcSrc rows=5 spellcheck=false>${esc(XC.src||'')}</textarea></label>
<label class=edl>Topik (bila tanpa teks sumber)<input id=xcTp value="${esc(XC.tp||'')}" placeholder="mis. banjir di Asia Selatan"></label>
<div class=edf style="padding:6px 0"><button class=pri data-xc=copy1>📋 Salin prompt 1</button><button data-xc=addtext>＋ Buka Pustaka · Tambah</button></div>
<small class=gsub>Setelah teks tersimpan, lanjut ke tab 2.</small>`}
function xcItems(){const a=S.lib.filter(x=>x&&x.L&&typeof libKind=='function'?libKind(x)!='s':1).slice(0,40).map(x=>[x.id,x.t+' · '+xcLn(x.L)]);const ls=Array.from(new Set(S.sl.map(x=>x.L)));return a.concat(ls.map(l=>['sl:'+l,'Kalimat tersimpan · '+xcLn(l)]))}
function xcHtmlS(){const it=xcItems();if(!it.length)return`<div class="card empty"><b>Pustaka masih kosong</b>Tambahkan teks dulu (tab 1), lalu kembali ke sini.</div>`;
 const cur=XC.src2&&it.some(x=>x[0]==XC.src2)?XC.src2:it[0][0];XC.src2=cur;
 return`<p class=gsub>Prompt 2: AI menilai kata yang belum terindeks: layak jadi flashcard atau tidak, sekaligus menentukan levelnya.</p>
<label class=edl>Teks / kalimat<select id=xcSel data-xc=chg2>${xcOpts(it,cur)}</select></label><div id=xcPv class=gsub style="margin:6px 0"></div>
<div class=edf style="padding:6px 0"><button class=pri data-xc=copy2>📋 Salin prompt 2</button><button data-xc=gotoT>Tempel hasil AI →</button></div>`}
function xcCand2(){const u=xcUnits(XC.src2);if(!u)return null;const c=xcCands(u.L,u.sents);return{u,c}}
const XC_BATCH=80;
function xcPrevS(){const e=xcEl('xcPv');if(!e)return;const r=xcCand2();if(!r){e.textContent='Teks tidak ditemukan.';return}XC.L=r.u.L;
 const B=Math.max(1,Math.ceil(r.c.length/XC_BATCH));if(!(XC.bt>=1&&XC.bt<=B))XC.bt=1;
 e.innerHTML=r.c.length?`<b>${r.c.length}</b> kandidat belum terindeks: ${r.c.slice(0,14).map(c=>esc(c.w)).join(', ')}${r.c.length>14?' …':''}`+(B>1?`<label class=edl style="margin-top:8px">Bagian prompt (maks ${XC_BATCH} kata per prompt)<select id=xcBt data-xc=bt>${xcOpts(Array.from({length:B},(_,k)=>[String(k+1),'Bagian '+(k+1)+' dari '+B+' (kata '+(k*XC_BATCH+1)+'–'+Math.min(r.c.length,(k+1)*XC_BATCH)+')']),String(XC.bt))}</select></label><small>Salin satu bagian, tempel hasil AI di tab ＋ Tambah, lalu ulangi untuk bagian berikutnya.</small>`:''):'Semua kata di teks ini sudah terindeks 🎉 — tidak perlu prompt 2.'}
function xcHtmlT(){const p=XC.pre||{},L=p.L||XC.L,lv=xcLevels(L);return`<p class=gsub><b>Tambah satu kata</b> — level ditentukan sendiri.</p>
<div class=aio><label class=edl>Bahasa ${xcLangSel('xcL2',L)}</label><label class=edl>Level<select id=xcLv2>${xcOpts([['','— pilih —']].concat(lv.map(x=>[x,x])),xcLv(L,p.v||''))}</select></label><label class=edl>Jenis<select id=xcPos>${xcOpts(Object.entries(XC_POS),p.p||'N')}</select></label></div>
<label class=edl>Kata (${xcLn(L)})<input id=xcW value="${esc(p.w||'')}" autocapitalize=off></label>
<label class=edl>Bacaan / romanisasi (opsional)<input id=xcR value="${esc(p.r||'')}"></label>
<label class=edl>Arti Indonesia<input id=xcN2 value="${esc(p.n||'')}" placeholder="mis. Kekeringan"></label>
<label class=edl>Contoh kalimat (opsional)<small>Format: kalimat (terjemahan)</small><input id=xcE value="${esc(p.e||'')}"></label>
<label class=edl style="flex-direction:row;gap:8px;align-items:center"><input type=checkbox id=xcLn2 checked> Langsung masuk antrean belajar</label>
<div class=edf style="padding:6px 0"><button class=pri data-xc=add1>＋ Tambah kartu</button></div>
<hr><p class=gsub><b>Impor hasil prompt 2 (JSON)</b></p>
<label class=edl><textarea id=xcJ rows=6 spellcheck=false placeholder='{"bahasa":"en","kata":[…]}'></textarea></label>
<div class=edf style="padding:6px 0"><button data-xc=pastej>📋 Tempel</button><button class=pri data-xc=parse>Periksa hasil</button></div><div id=xcRows></div>`}
/* baris pratinjau impor */
function xcParse(txt,L0){let s=String(txt||'').replace(/```[a-z]*/gi,'').trim();const a=s.search(/[\[{]/),z=Math.max(s.lastIndexOf('}'),s.lastIndexOf(']'));if(a<0||z<a)throw new Error('JSON tidak ditemukan');
 let j=JSON.parse(s.slice(a,z+1));const L=(!Array.isArray(j)&&j.bahasa&&xcIsL(j.bahasa))?j.bahasa:L0,arr=Array.isArray(j)?j:(j.kata||j.words||[]);if(!Array.isArray(arr)||!arr.length)throw new Error('daftar "kata" kosong');
 return arr.map(o=>{const l=xcIsL(o.L||o.lang)?(o.L||o.lang):L,w=String(o.w||o.kata||o.word||'').trim(),n=String(o.idn||o.arti||o.n||'').trim(),lv=xcLv(l,o.lv||o.level||o.v),f=w?xcFind(l,w):null;
  return{L:l,w,r:String(o.rd||o.r||o.bacaan||'').trim(),n,p:XC_POS[String(o.pos||o.p||'N').toUpperCase()]?String(o.pos||o.p||'N').toUpperCase():'N',e:String(o.ex||o.e||o.contoh||'').trim(),v:lv,dup:f?(f.e[3]||'ada'):'',bad:!w||!n,ck:!!(w&&n&&!f&&lv)}})}
function xcRowsR(){const e=xcEl('xcRows');if(!e)return;const R=XC.rows;if(!R.length){e.innerHTML='';return}
 const ok=R.filter(r=>r.ck).length;
 e.innerHTML=`<div class=gsub style="margin:6px 0"><b>${R.length}</b> kata · terpilih <b>${ok}</b> · ${R.filter(r=>r.dup).length} sudah ada · ${R.filter(r=>!r.v&&!r.dup&&!r.bad).length} perlu level</div>`+
  R.map((r,i)=>`<div class=xcr><label><input type=checkbox data-xc=ck data-i=${i}${r.ck?' checked':''}${r.dup||r.bad?' disabled':''}> <b>${esc(r.w||'?')}</b>${r.r?' <small>'+esc(r.r)+'</small>':''} — ${esc(r.n||'?')}</label>`+
  (r.dup?`<small class=lbl>sudah ada (level ${esc(r.dup)})</small>`:r.bad?'<small class=lbl>data kurang</small>':`<select data-xc=lvr data-i=${i} aria-label="Level">${xcOpts([['','— level? —']].concat(xcLevels(r.L).map(x=>[x,x])),r.v)}</select>`)+`</div>`).join('')+
  `<div class=edf style="padding:8px 0"><button class=pri data-xc=addrows>＋ Tambahkan ${ok} kartu</button></div>`}
/* 8.4.1: setelah teks Pustaka tersimpan -> hitung kandidat, tampilkan banner "N kata baru belum terindeks -> Seleksi" */
let xcCV=0;const xcCN=new Map();
function xcCountN(it){const u=xcUnits(it.id);if(!u)return 0;const n=xcCands(u.L,u.sents).length;xcCN.set(it.id,{v:xcCV,n});return n}
function xcBanner(it,n){let b=xcEl('xcbn');if(!b){b=document.createElement('div');b.id='xcbn';b.setAttribute('role','status');document.body.appendChild(b)}
 b.innerHTML=`<span><b>${n}</b> kata baru belum terindeks di “${esc(it.t)}”</span><button class=pri data-xc=sel data-id="${esc(it.id)}">Seleksi →</button><button class=mini data-xc=bnx aria-label="Tutup">✕</button>`;
 clearTimeout(xcBanner.t);xcBanner.t=setTimeout(()=>{const x=xcEl('xcbn');if(x)x.remove()},15000)}
function xcToastNext(it){if(!it)return;XC.src2=it.id;setTimeout(()=>{try{const n=xcCountN(it);if(!n){toast('Teks tersimpan ✓ — semua kata sudah terindeks');return}xcBanner(it,n)}catch(e){try{toast('🧬 Teks tersimpan. Buka 🧬 Kosakata → tab 2 untuk menyeleksi kata baru.')}catch(x){}}},700)}
/* chip jumlah kandidat di kartu teks Pustaka (dihitung bertahap saat idle, disimpan di cache) */
const xcChipH=(id,n)=>n?`<button class="lbk xcn" data-xc=sel data-id="${esc(id)}" aria-label="Seleksi ${n} kata baru">🧬 ${n} baru</button>`:'';
let xcLT=0;
function xcLazy(){if(xcLT)return;xcLT=setTimeout(function stp(){xcLT=0;const e=document.querySelector('[data-xcn]');if(!e)return;const id=e.getAttribute('data-xcn'),it=S.lib.find(x=>x.id==id);let n=0;try{n=it?xcCountN(it):0}catch(x){xcCN.set(id,{v:xcCV,n:0})}
  e.outerHTML=xcChipH(id,n);xcLT=setTimeout(stp,30)},80)}
function xcChip(it){if(!it||!it.id)return'';const c=xcCN.get(it.id);if(c&&c.v==xcCV)return xcChipH(it.id,c.n);xcLazy();return`<span data-xcn="${esc(it.id)}" hidden></span>`}

/* ---------- 7. (8.4.1) Daftar: kelola kosakata buatan sendiri ---------- */
const xcTk=x=>x.L+'|'+xcNorm(x.w);
function xcLoc(x){xcIdx(D);const c=(x.id&&D.__xcc.get(x.id))||D.__xcm.get((XC_POS[x.p]?x.p:'N')+'|'+String(x.n).trim().toLowerCase());if(!c)return null;
 const es=c[3][x.L]||[],nw=xcNorm(x.w),j=es.findIndex(e=>xcNorm(e[0])==nw);return j<0?null:{c,es,j,e:es[j],key:c[0]+'@'+x.L+(j>0?'~'+j:'')}}
const xcOwn=c=>/:x-/.test(c[0])&&Object.keys(c[3]).reduce((a,l)=>a+c[3][l].length,0)==1;
function xcRefresh(L){try{delete VTX[L];vtReset()}catch(e){}xcCV++;try{fcQV++}catch(e){}try{fcCur=null}catch(e){}try{render()}catch(e){}}
function xcHtmlL(){const A=S.xc||[];
 if(!A.length)return`<div class="card empty"><b>Belum ada kosakata buatan sendiri</b>Tambahkan lewat tab ＋ Tambah / Impor, atau ketuk kata di luar kamus di Teks.</div>`;
 const ls=Array.from(new Set(A.map(x=>x.L))),lvs=Array.from(new Set(A.map(x=>x.v).filter(Boolean))).sort();
 return`<div id=xcUn></div><div class=aio><label class=edl>Cari<input id=xcQ data-xc=q type=search placeholder="kata, arti, contoh" value="${esc(XC.q||'')}"></label><label class=edl>Bahasa<select id=xcFl data-xc=fl>${xcOpts([['','Semua']].concat(ls.map(l=>[l,xcLn(l)])),XC.fl||'')}</select></label><label class=edl>Level<select id=xcFv data-xc=fv>${xcOpts([['','Semua']].concat(lvs.map(x=>[x,x])),XC.fv||'')}</select></label></div><div id=xcLs></div>`}
function xcUnR(){const e=xcEl('xcUn');if(!e)return;const u=XC.undo;
 e.innerHTML=(u?`<div class="xcun" role=status><span>🗑 Dihapus: <b>${esc(u.x.w)}</b> — ${esc(u.x.n)}</span><button class=pri data-xc=undo>↩ Urungkan</button></div>`:'')+(XC.lazy?`<div class="xcun"><span>Kartu hilang sepenuhnya setelah aplikasi dimuat ulang.</span><button data-xc=reload>Muat ulang</button></div>`:'')}
function xcRowL(x,i){const loc=xcLoc(x);if(XC.ed===i)return xcRowE(x,i,loc);let s=0;try{s=loc?st(loc.key):0}catch(e){}
 return`<div class=xcr><div class=xcrh><b>${esc(x.w)}</b>${x.r?' <small>'+esc(x.r)+'</small>':''} — ${esc(x.n)}</div><div class=xcrm><span>${esc(xcLn(x.L))}</span><span>${esc(x.v||'?')}</span><span>${['Baru','Dipelajari','Selesai'][s]||'Baru'}</span>${loc?'':'<span>⚠ belum termuat</span>'}</div>${x.e?`<small class=gsub>${esc(x.e)}</small>`:''}<div class=edf style="padding:4px 0"><button data-xc=edit data-i=${i}>✎ Edit</button><button data-xc=del data-i=${i} style="color:var(--bad)">🗑 Hapus</button></div></div>`}
function xcRowE(x,i,loc){const own=loc&&xcOwn(loc.c),lv=xcLevels(x.L);
 return`<div class=xcr><div class=xcrh><b>${esc(x.w)}</b> <small>${esc(xcLn(x.L))}</small></div>
<label class=edl>Arti Indonesia${own?'':' <small>(dipakai bersama kartu lain, tidak bisa diubah di sini)</small>'}<input id=xcEn value="${esc(x.n)}"${own?'':' disabled'}></label>
<label class=edl>Bacaan<input id=xcEr value="${esc(x.r||'')}"></label>
<label class=edl>Contoh (kalimat (terjemahan))<input id=xcEe value="${esc(x.e||'')}"></label>
<label class=edl>Level<select id=xcEv>${xcOpts(lv.map(t=>[t,t]),xcLv(x.L,x.v)||x.v)}</select></label>
<div class=edf style="padding:4px 0"><button class=pri data-xc=esave data-i=${i}>Simpan</button><button data-xc=ecancel>Batal</button></div></div>`}
function xcListR(){const e=xcEl('xcLs');if(!e)return;const q=(XC.q||'').trim().toLowerCase(),A=S.xc||[];
 const R=A.map((x,i)=>({x,i})).filter(({x})=>(!XC.fl||x.L==XC.fl)&&(!XC.fv||x.v==XC.fv)&&(!q||[x.w,x.r,x.n,x.e].some(t=>String(t||'').toLowerCase().includes(q))));
 R.sort((a,b)=>(+b.x.t||0)-(+a.x.t||0));const lim=XC.lim||40;
 e.innerHTML=`<div class=gsub style="margin:6px 0"><b>${R.length}</b> dari ${A.length} kartu</div>`+R.slice(0,lim).map(({x,i})=>xcRowL(x,i)).join('')+(R.length>lim?`<div class=edf style="padding:8px 0"><button data-xc=more>Tampilkan lebih (${R.length-lim})</button></div>`:'')}
function xcEditSave(i){const x=(S.xc||[])[i];if(!x)return;const loc=xcLoc(x),own=loc&&xcOwn(loc.c),n=xcV('xcEn').trim(),v=xcLv(x.L,xcV('xcEv'));
 if(!v)return toast('Pilih level');if(own&&!n)return toast('Arti tidak boleh kosong');
 x.r=xcV('xcEr').trim();x.e=xcV('xcEe').trim();x.v=v;
 if(loc){loc.e[1]=x.r;loc.e[2]=x.e;loc.e[3]=v;
  if(own&&n!=x.n){x.n=n;loc.c[2]=n;for(const[k,c]of Array.from(D.__xcm))if(c===loc.c)D.__xcm.delete(k);D.__xcm.set((XC_POS[x.p]?x.p:'N')+'|'+n.toLowerCase(),loc.c)}}
 XC.ed=null;xcSave();xcRefresh(x.L);xcListR();toast('Tersimpan ✓')}
function xcDelAsk(i){const x=(S.xc||[])[i];if(!x)return;
 if(!confirm('Hapus kartu “'+x.w+'” ('+x.n+')?\nProgres belajar kartu ini ikut terhapus. Setelah itu masih bisa diurungkan.'))return;xcDel(i)}
function xcDel(i){const x=S.xc[i];if(!x)return;const loc=xcLoc(x),key=loc?loc.key:null,sn={x:Object.assign({},x),i,key,bag:{}};
 if(key){['p','s','srs'].forEach(b=>{if(S[b]&&key in S[b]){sn.bag[b]=JSON.parse(JSON.stringify(S[b][key]));delete S[b][key]}});
  if(S.ed&&S.ed.v&&key in S.ed.v){sn.ed=JSON.parse(JSON.stringify(S.ed.v[key]));delete S.ed.v[key]}}
 S.xc.splice(i,1);(S.xcx||(S.xcx={}))[xcTk(x)]=Date.now();
 if(loc){const{c,es,j}=loc;
  if(j==es.length-1){es.pop();if(!es.length)delete c[3][x.L];
   if(!Object.keys(c[3]).length&&/:x-/.test(c[0])){const ix=D.C.indexOf(c);if(ix>=0)D.C.splice(ix,1);try{delete K[c[0]]}catch(e){}D.__xci.delete(c[0]);D.__xcc.delete(c[0]);for(const[k,v]of Array.from(D.__xcm))if(v===c)D.__xcm.delete(k)}}
  else XC.lazy=1}
 XC.undo=sn;XC.ed=null;xcSave();xcRefresh(x.L);xcUnR();xcListR();if(XC.tab=='l'&&!S.xc.length)xcDraw()}
function xcUndo(){const u=XC.undo;if(!u)return;XC.undo=null;const x=u.x;if(S.xcx)delete S.xcx[xcTk(x)];if(!Array.isArray(S.xc))S.xc=[];S.xc.splice(Math.min(u.i,S.xc.length),0,x);
 let r=null;try{r=xcAdd1(D,x)}catch(e){}if(r&&r.id)x.id=r.id;const k=r?r.key:u.key;
 if(k){for(const b in u.bag){S[b]=S[b]||{};S[b][k]=u.bag[b]}if(u.ed!==undefined){S.ed=S.ed||{g:{},v:{}};S.ed.v=S.ed.v||{};S.ed.v[k]=u.ed}}
 xcSave();xcRefresh(x.L);if(XC.tab=='l')xcDraw();toast('Kartu dikembalikan ✓')}

/* ---------- 8. (8.4.1) cadangan / ekspor / impor / gabung antar-tab ---------- */
const xcOk=x=>!!(x&&typeof x=='object'&&typeof x.L=='string'&&typeof x.w=='string'&&typeof x.n=='string'&&x.w.trim()&&x.n.trim()&&xcIsL(x.L));
const xcT=x=>+x.t||0;
/* gabungkan o.xc (+tombstone o.xcx) ke m.xc; m = state tujuan. Kembalikan jumlah item baru. */
function xcMergeInto(m,o){if(!o||typeof o!='object')return 0;const A=Array.isArray(o.xc)?o.xc:[],ot=o.xcx&&typeof o.xcx=='object'?o.xcx:{};
 if(!Array.isArray(m.xc))m.xc=[];const mt=m.xcx&&typeof m.xcx=='object'?m.xcx:(m.xcx={});
 for(const k in ot)if(+ot[k]>(+mt[k]||0))mt[k]=+ot[k];
 const have=new Set(m.xc.filter(xcOk).map(xcTk));let n=0;
 A.forEach(x=>{if(!xcOk(x))return;const k=xcTk(x);if(have.has(k))return;if(mt[k]&&mt[k]>=xcT(x))return;
  const c={L:x.L,w:x.w.trim(),r:String(x.r||''),n:x.n.trim(),p:XC_POS[x.p]?x.p:'N',e:String(x.e||''),v:String(x.v||''),t:xcT(x)||Date.now()};if(x.id)c.id=String(x.id);m.xc.push(c);have.add(k);n++});
 m.xc=m.xc.filter(x=>xcOk(x)&&!(mt[xcTk(x)]&&mt[xcTk(x)]>=xcT(x)));
 return n}
/* impor berkas cadangan: gabung S.xc lalu suntik ke D.C/K SEBELUM pembersihan kunci tak dikenal */
function xcImport(d){if(!d||(!Array.isArray(d.xc)&&!d.xcx))return 0;const n=xcMergeInto(S,d);try{xcApply(D,S)}catch(e){}
 if(n){try{for(const l in VTX)delete VTX[l];vtReset()}catch(e){}xcCV++;try{fcQV++}catch(e){}}return n}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-xc]');if(!b)return;const a=b.dataset.xc;
 if(a=='close'){xcClose();return}
 if(a=='open'){xcOpen({});return}
 if(a=='tab'){xcKeep();XC.tab=b.dataset.v;xcDraw();return}
 if(a=='gotoT'){XC.tab='t';xcDraw();return}
 if(a=='sel'){const x=xcEl('xcbn');if(x)x.remove();xcOpen({tab:'s',src:b.dataset.id});return}
 if(a=='bnx'){const x=xcEl('xcbn');if(x)x.remove();return}
 if(a=='studio'){const it=typeof LP!='undefined'&&LP&&LP.it;if(!it||it.temp||!it.id){toast('Teks ini belum tersimpan di Pustaka');return}xcOpen({tab:'s',src:it.id});return}
 if(a=='edit'){XC.ed=+b.dataset.i;xcListR();return}
 if(a=='ecancel'){XC.ed=null;xcListR();return}
 if(a=='esave'){xcEditSave(+b.dataset.i);return}
 if(a=='del'){xcDelAsk(+b.dataset.i);return}
 if(a=='undo'){xcUndo();return}
 if(a=='more'){XC.lim=(XC.lim||40)+40;xcListR();return}
 if(a=='reload'){location.reload();return}
 if(a=='addtext'){xcKeep();xcClose();try{libAddOpen('', 'r')}catch(x){}return}
 if(a=='copy1'||a=='copy2'){xcKeep();let t='';
  if(a=='copy1'){const L=xcV('xcL'),lv=xcV('xcLv'),n=Math.max(6,Math.min(60,+xcV('xcN')||18)),src=xcV('xcSrc');t=xcP1({L,lv,n,src,topic:xcV('xcTp')})}
  else{const r=xcCand2();if(!r||!r.c.length){toast('Tidak ada kandidat baru di teks ini');return}
   const B=Math.ceil(r.c.length/XC_BATCH),bt=Math.min(Math.max(1,XC.bt|0),B),off=(bt-1)*XC_BATCH;
   t=xcP2(r.u.L,r.u.title,r.c.slice(off,off+XC_BATCH),B>1?'CATATAN: daftar ini hanya BAGIAN '+bt+' dari '+B+' untuk teks yang sama. Nomor kandidat melanjutkan bagian sebelumnya. Nilai hanya kandidat yang tercantum.':'',off)}
  try{navigator.clipboard.writeText(t).then(()=>toast('Prompt disalin ✓ — tempel di ChatGPT / Claude / Gemini')).catch(()=>toast('Izin clipboard ditolak'))}catch(x){toast('Salin manual tidak didukung')}return}
 if(a=='add1'){const L=xcV('xcL2'),w=xcV('xcW').trim(),n=xcV('xcN2').trim(),v=xcLv(L,xcV('xcLv2'));
  if(!w||!n)return toast('Isi kata dan arti Indonesia');if(!v)return toast('Pilih level dulu');
  const f=xcFind(L,w);if(f)return toast('Sudah ada: '+f.e[0]+' (level '+(f.e[3]||'?')+')');
  const r=xcCommit({L,w,r:xcV('xcR').trim(),n,p:xcV('xcPos'),e:xcV('xcE').trim(),v},xcEl('xcLn2')&&xcEl('xcLn2').checked);
  if(r.ok){toast('＋ Kartu ditambahkan: '+w+' · '+v);XC.pre=null;xcDraw();try{if(typeof render=='function')render()}catch(x){}}return}
 if(a=='pastej'){try{navigator.clipboard.readText().then(t=>{const x=xcEl('xcJ');if(x)x.value=t}).catch(()=>toast('Izin clipboard ditolak'))}catch(x){toast('Tempel manual')}return}
 if(a=='parse'){try{XC.rows=xcParse(xcV('xcJ'),xcV('xcL2')||XC.L);xcRowsR()}catch(x){toast('Gagal membaca: '+x.message)}return}
 if(a=='addrows'){let n=0;XC.rows.forEach(r=>{if(r.ck&&r.v&&!r.dup){const c=xcCommit({L:r.L,w:r.w,r:r.r,n:r.n,p:r.p,e:r.e,v:r.v},xcEl('xcLn2')?xcEl('xcLn2').checked:1);if(c.ok)n++}});
  toast(n+' kartu baru ditambahkan ✓');XC.rows=[];xcRowsR();try{if(typeof render=='function')render()}catch(x){}return}});
function xcKeep(){const g=id=>xcEl(id)?xcEl(id).value:null;if(XC.tab=='a'){if(g('xcL'))XC.L=g('xcL');XC.lv=g('xcLv')||XC.lv;XC.n=+g('xcN')||XC.n;XC.src=g('xcSrc')||'';XC.tp=g('xcTp')||''}}
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-xc]');if(!b)return;const a=b.dataset.xc,i=+b.dataset.i;
 if(a=='chg'){xcKeep();XC.L=b.value;XC.pre=null;xcDraw();return}
 if(a=='chg2'){XC.src2=b.value;XC.bt=1;xcPrevS();return}
 if(a=='bt'){XC.bt=+b.value||1;xcPrevS();return}
 if(a=='fl'){XC.fl=b.value;XC.lim=40;xcListR();return}
 if(a=='fv'){XC.fv=b.value;XC.lim=40;xcListR();return}
 if(a=='ck'){if(XC.rows[i]){XC.rows[i].ck=b.checked;xcRowsR()}return}
 if(a=='lvr'){const r=XC.rows[i];if(r){r.v=b.value;r.ck=!!(b.value&&!r.dup&&!r.bad);xcRowsR()}}});

document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('[data-xc=q]');if(!b)return;XC.q=b.value;XC.lim=40;xcListR()});
