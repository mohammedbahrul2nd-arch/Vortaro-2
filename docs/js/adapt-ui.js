/* Vortaro — adapt-ui.js: layar «Adaptasi Level» (UI untuk adapt.js). Dibuka dari Pustaka (tombol ✨) atau adpOpen().
   Alur: ① teks asli + level target (+ terjemahan opsional) → ② laporan analisis offline → ③ prompt untuk AI →
         ④ tempel jawaban AI → pemeriksaan otomatis (+ prompt revisi) → ⑤ simpan ke Pustaka · Reading. */
(function(){
'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LGS=['ja','zh','en','de','nl','eo'];
let A={L:'ja',T:1,text:'',trans:'',ans:'',an:null,ver:null,tab:'above',opt:{vl:true,gl:true},prompt:''};
const $=id=>document.getElementById(id);
const say=m=>{try{toast(m)}catch(_){}};
function load(){try{const o=S.o||{};if(o.adL&&ADP.ORD[o.adL])A.L=o.adL;if(o.adT)A.T=o.adT}catch(_){}}
function savePref(){try{S.o.adL=A.L;S.o.adT=A.T;save()}catch(_){}}
const lvs=()=>ADP.ORD[A.L];
const lvName=()=>lvs()[A.T-1];
function copy(t){return typeof ltCopy=='function'?ltCopy(t):Promise.resolve(false)}

/* ───── bagian tampilan ───── */
function chipsHtml(){
 const L=LGS.map(l=>`<button type=button class="chip${A.L==l?' on':''}" data-ad=lg data-v=${l}>${l.toUpperCase()}</button>`).join('');
 const T=lvs().map((v,i)=>`<button type=button class="chip${A.T==i+1?' on':''}" data-ad=lv data-v=${i+1}>${E(v)}</button>`).join('');
 return`<small class=lbl>Bahasa teks asli</small><div class=chips>${L}<button type=button class=chip data-ad=det title="Deteksi otomatis dari teks">🔎 Deteksi</button></div><small class=lbl>Level target</small><div class=chips>${T}</div>`}
function hl(text,an){
 let h='',cur=0;
 an.toks.forEach((t,i)=>{if(t.i>cur)h+=E(text.slice(cur,t.i));
  const cls=t.t=='w'?(t.ok?'ak':'ab'):t.t=='u'?'au':'';
  h+=cls?`<span class="adt ${cls}" data-ad=tok data-v=${i}>${E(t.s)}</span>`:E(t.s);cur=t.e});
 if(cur<text.length)h+=E(text.slice(cur));
 return h}
function stat(n,l,c){return`<div class="ads ${c||''}"><b>${n}</b><small>${l}</small></div>`}
function reportHtml(an,pre){
 const c=an.cover,lv=an.lv,g=an.grammar;
 let h=`<div class=adsr>${stat(c.pctDb+'%','cakupan database')}${stat(c.pctTarget+'%','sesuai '+E(lv),c.pctTarget>=95?'g':c.pctTarget>=80?'y':'r')}${stat(an.vocab.above.length,'kosakata di atas',an.vocab.above.length?'r':'g')}${stat(an.vocab.unk.length,'tak ada di DB',an.vocab.unk.length?'y':'g')}`+
  (c.hasG?`${stat(g.above.length,'grammar di atas',g.above.length?'r':'g')}${stat(g.ok.length,'grammar sesuai','g')}`:'')+
  (c.pctAlign!=null?stat(c.pctAlign+'%','terjangkau di terjemahan'):'')+
  (an.len&&an.len.bud?stat(an.len.avg+' '+an.len.unit,'rata-rata kalimat (batas '+an.len.bud[0]+')',an.len.avgOver?'y':'g')+(an.len.long.length?stat(an.len.long.length,'kalimat terlalu panjang','r'):''):'')+`</div>`;
 if(an.est){const e=an.est;h+=`<p class=gsub>Perkiraan level teks asli: <b>${E(e.lv)}</b> <small>(kosakata ≈ ${E(e.vLv)} · grammar ≈ ${E(e.gLv)})</small> — ${e.gap>0?`<b>${e.gap} level di atas</b> target ${E(lv)}; AI perlu menyusun ulang, bukan sekadar mengganti kata.`:e.gap<0?`sudah lebih mudah dari target ${E(lv)}.`:`sama dengan target ${E(lv)}; cukup rapikan elemen yang melampaui batas.`}</p>`}
 if(!c.hasG)h+=`<p class=gsub>Pola grammar tidak dipindai untuk bahasa ini; batas grammar tetap masuk ke prompt (daftar pola sampai ${E(lv)}).</p>`;
 h+=`<div class=adtx lang=${an.L}>${hl(an.text,an)}</div><div class=adleg><span class="adt ak">sesuai ${E(lv)}</span><span class="adt ab">di atas level</span><span class="adt au">tak ada di DB</span></div><div id=adTip class=adtip>Ketuk kata berwarna untuk melihat arti, level, dan pengganti.</div>`;
 const tabs=[['above','Di atas level',an.vocab.above.length],['unk','Tak ada di DB',an.vocab.unk.length],['ok','Sesuai',an.vocab.ok.length]];
 if(c.hasG)tabs.push(['gab','Grammar di atas',g.above.length],['gok','Grammar sesuai',g.ok.length]);
 tabs.push(['sent','Per kalimat',an.sents.length]);
 h+=`<div class="chips adtabs">${tabs.map(([k,t,n])=>`<button type=button class="chip${A.tab==k?' on':''}" data-ad=tab data-v=${k}>${t} ${n}</button>`).join('')}</div><div class=adl>${listHtml(an)}</div>`;
 return h}
function vrow(v,showSub){
 const sb=showSub&&v.subs&&v.subs.length?`<div class=adsub>→ ${v.subs.map(x=>`<b>${E(x.w)}</b> <small>${E(x.lv)}</small>`).join(' · ')}</div>`:'';
 return`<div class=adr><div><b lang=${A.L}>${E(v.w)}</b>${v.kn?` <small>${E(v.kn)}</small>`:''} ${v.lv?`<i class=adlv>${E(v.lv)}</i>`:''}${v.n>1?` <small>×${v.n}</small>`:''}<div class=adm>${E(String(v.mean||'').replace(/\s*~\s*/g,' / '))}</div>${v.der?`<div class=adm><small>turunan: ${E(v.der)}${v.parts?' · '+E(v.parts.join(' + ')):''}</small></div>`:''}${sb}</div></div>`}
function listHtml(an){
 const t=A.tab,none=m=>`<p class=gsub>${m}</p>`;
 if(t=='above')return an.vocab.above.length?an.vocab.above.map(v=>vrow(v,1)).join(''):none('Tidak ada kosakata di atas level. 🎉');
 if(t=='unk')return an.vocab.unk.length?an.vocab.unk.map(v=>`<div class=adr><div><b lang=${A.L}>${E(v.w)}</b>${v.n>1?` <small>×${v.n}</small>`:''}<div class=adm>belum ada di database — nilai sendiri (bisa nama/istilah)</div></div></div>`).join(''):none('Semua kata isi dikenali database.');
 if(t=='ok')return an.vocab.ok.length?an.vocab.ok.map(v=>vrow(v,0)).join(''):none('Belum ada kosakata yang sesuai.');
 if(t=='gab'||t=='gok'){const a=t=='gab'?an.grammar.above:an.grammar.ok;
  return a.length?a.map(x=>`<div class=adr><div><b lang=${A.L}>${E(x.title)}</b> <i class=adlv>${E(x.lv)}</i>${x.n>1?` <small>×${x.n}</small>`:''}${x.mean?`<div class=adm>${E(x.mean)}</div>`:''}${x.sent.length?`<div class=adm>kalimat ${x.sent.slice(0,6).map(i=>i+1).join(', ')}</div>`:''}</div></div>`).join(''):none(t=='gab'?'Tidak ada pola grammar di atas level.':'Belum ada pola grammar terdeteksi.')}
 return an.sents.map(s=>`<div class=adr><div><small>${s.k+1}</small> <span lang=${A.L}>${E(s.s)}</span><div class=adm>${s.hard?`<span class=adbad>${s.va} kata di atas · ${s.ga} grammar di atas · ${s.un} tak dikenal</span>`:'✓ sesuai level'}${s.long?` <span class=adbad>· terlalu panjang (${s.len} ${E(an.len.unit)}, batas ${an.len.bud[1]})</span>`:` <small>· ${s.len} ${E(an.len.unit)}</small>`}</div></div></div>`).join('')}
function promptOpts(){return{vocabList:A.opt.vl,grammarList:A.opt.gl,trans:A.trans.trim()}}
function promptHtml(){
 const an=A.an;if(!an)return'';
 A.prompt=ADP.buildPrompt(D,an,promptOpts());
 const big=!ADP.allowedVocab(an.ix,an.T,1500);
 return`<div class=card><b>③ Prompt untuk AI</b><p class=gsub>Prompt memuat batasan level, temuan analisis (kata &amp; pola yang harus diganti beserta alternatif dari database), teks asli bernomor, dan format jawaban yang bisa diperiksa otomatis.</p>
<label class=fcl><span><input type=checkbox data-ad=opt data-v=vl${A.opt.vl&&!big?' checked':''}${big?' disabled':''}> Sertakan daftar kosakata ${E(lvName())} ke bawah${big?' <small>(terlalu panjang untuk level ini, dilewati)</small>':''}</span></label>
<label class=fcl><span><input type=checkbox data-ad=opt data-v=gl${A.opt.gl?' checked':''}> Sertakan daftar pola grammar yang boleh</span></label>
<button type=button class=pri id=adCopy data-ad=copy>📋 Salin prompt <i>${A.prompt.length.toLocaleString('id')} karakter</i></button>
<div class=aisites style="margin-top:8px"><a href="https://chatgpt.com/" target=_blank rel=noopener>ChatGPT</a><a href="https://claude.ai/new" target=_blank rel=noopener>Claude</a><a href="https://gemini.google.com/app" target=_blank rel=noopener>Gemini</a></div>
<details style="margin-top:8px"><summary>Lihat isi prompt</summary><textarea id=adPT readonly rows=8 spellcheck=false>${E(A.prompt)}</textarea></details></div>`}
function verHtml(){
 const v=A.ver;if(!v)return'';
 const an=v.an,M={lulus:['✅','Lulus — sesuai '+an.lv,'g'],hampir:['🟡','Hampir — tinggal beberapa elemen','y'],revisi:['🔴','Perlu revisi','r'],kosong:['⚠️','Jawaban kosong','r']}[v.verdict];
 let h=`<div class="adv ${M[2]}"><b>${M[0]} ${M[1]}</b></div>`;
 if(v.verdict!='kosong'){
  h+=`<div class=adsr>${stat(an.cover.pctTarget+'%','sesuai '+E(an.lv),an.cover.pctTarget>=95?'g':'y')}${stat(an.vocab.above.length,'kosakata di atas',an.vocab.above.length?'r':'g')}${an.cover.hasG?stat(an.grammar.above.length,'grammar di atas',an.grammar.above.length?'r':'g'):''}${stat(an.vocab.unk.length,'tak ada di DB',an.vocab.unk.length?'y':'g')}${an.len&&an.len.bud?stat(an.len.avg+' '+an.len.unit,'rata-rata kalimat (batas '+an.len.bud[0]+')',v.avgOver?'y':'g'):''}${v.longN?stat(v.longN,'kalimat terlalu panjang','r'):''}${stat(v.ratio+'%','panjang vs asli')}${stat(v.pa.teks.length+'/'+A.an.sents.length,'kalimat')}</div>`;
  h+=`<div class=adtx lang=${an.L}>${hl(an.text,an)}</div>`;
  const w=[];
  if(!v.pa.structured)w.push('Format [TEKS] tidak ditemukan — seluruh jawaban dianggap teks adaptasi.');
  if(v.lostNums.length)w.push('Angka dari teks asli yang tidak ditemukan: '+v.lostNums.map(E).join(', '));
  if(v.lostNames.length)w.push('Nama/istilah dari teks asli yang tidak ditemukan: '+v.lostNames.map(E).join(', '));
  if(v.artiMismatch)w.push('Jumlah baris [ARTI] ('+v.pa.arti.length+') ≠ [TEKS] ('+v.pa.teks.length+').');
  if(v.longN)w.push('Kalimat terlalu panjang untuk '+an.lv+': '+an.len.long.slice(0,8).map(i=>i+1).join(', ')+' (batas '+an.len.bud[1]+' '+an.len.unit+').');
  if(v.tooEasy)w.push('Teks mungkin terlalu disederhanakan: hanya '+an.cover.pctNear+'% kosakata berada di level '+an.lv+' atau satu level di bawahnya.');
  if(v.ratio<45)w.push('Teks hasil jauh lebih pendek ('+v.ratio+'%) — kemungkinan ada informasi yang hilang.');
  if(w.length)h+=`<div class=adw>${w.map(x=>'⚠ '+x).join('<br>')}</div>`;
  if(an.vocab.above.length)h+=`<small class=lbl>Masih di atas level</small>`+an.vocab.above.slice(0,12).map(x=>vrow(x,1)).join('');
  if(an.grammar.above.length)h+=`<small class=lbl>Grammar di atas level</small>`+an.grammar.above.slice(0,8).map(x=>`<div class=adr><div><b>${E(x.title)}</b> <i class=adlv>${E(x.lv)}</i></div></div>`).join('');
  h+=`<div class=btns style="margin-top:10px">`+(v.verdict!='lulus'?`<button type=button class=pri data-ad=rev>🔁 Salin prompt revisi</button>`:'')+`<button type=button class="${v.verdict=='lulus'?'pri':''}" data-ad=save>💾 Simpan ke Pustaka</button></div>`}
 return h}

/* ───── kerangka & aksi ───── */
function open(){
 close();load();
 const m=document.createElement('div');m.id='adpm';m.className='edm';
 m.innerHTML=`<div class="eds adp" role=dialog aria-modal=true aria-label="Adaptasi Level"><div class=edh><div><b>✨ Adaptasi Level</b><small>Ubah teks asli ke level kemampuanmu · analisis offline dari database Vortaro</small></div><button type=button class=mini data-ad=close aria-label=Tutup>✕</button></div>
<div class=edb><div class=card><b>① Teks &amp; level</b><div id=adCh>${chipsHtml()}</div>
<small class=lbl>Teks asli</small><textarea id=adTx rows=6 spellcheck=false placeholder="Tempel teks asli di sini (artikel, berita, cerita…)">${E(A.text)}</textarea>
<small class=lbl>Terjemahan Indonesia <i style="font-weight:400">(opsional — jika kosong, AI yang menerjemahkan)</i></small><textarea id=adTr rows=3 spellcheck=false placeholder="Opsional">${E(A.trans)}</textarea>
<button type=button class=pri id=adGo data-ad=go style="margin-top:10px">🔍 Analisis teks</button></div>
<div id=adRep></div><div id=adPr></div>
<div id=adAn class=card style="display:none"><b>④ Tempel jawaban AI</b><p class=gsub>Salin balasan AI (format [TEKS] / [ARTI] / [CATATAN]) lalu periksa: program memindai ulang dengan aturan yang sama.</p>
<button type=button class=mini data-ad=paste>📥 Tempel dari clipboard</button><textarea id=adAs rows=6 spellcheck=false placeholder="Atau tempel manual di sini">${E(A.ans)}</textarea>
<button type=button class=pri data-ad=check style="margin-top:10px">✅ Periksa hasil</button><div id=adVr style="margin-top:10px"></div></div></div></div>`;
 document.body.appendChild(m);
 m.addEventListener('input',e=>{if(e.target.id=='adTx')A.text=e.target.value;else if(e.target.id=='adTr')A.trans=e.target.value;else if(e.target.id=='adAs')A.ans=e.target.value});
 m.addEventListener('click',onClick);
 if(A.an)showAnalysis();
}
function close(){const m=$('adpm');if(m)m.remove()}
function showAnalysis(){
 $('adRep').innerHTML=`<div class=card><b>② Hasil analisis · target ${E(A.an.lv)}</b>${reportHtml(A.an)}</div>`;
 $('adPr').innerHTML=promptHtml();$('adAn').style.display='';$('adVr').innerHTML=verHtml()}
function go(){
 const t=($('adTx').value||'').trim();if(!t)return say('Tempel teks asli dulu.');
 A.text=t;A.trans=($('adTr').value||'').trim();
 if(t.length>12000)return say('Teks terlalu panjang (maks 12.000 karakter). Bagi menjadi beberapa bagian.');
 const b=$('adGo');b.disabled=true;b.textContent='Memproses…';
 setTimeout(()=>{try{A.an=ADP.analyze(D,{L:A.L,T:A.T,text:A.text,trans:A.trans});A.ver=null;A.tab=A.an.vocab.above.length?'above':'unk';savePref();showAnalysis();
   const r=$('adRep');if(r&&r.scrollIntoView)r.scrollIntoView({behavior:'smooth',block:'start'})}
  catch(e){say('Gagal menganalisis: '+(e&&e.message||e))}
  b.disabled=false;b.textContent='🔍 Analisis teks'},30)}
function tip(i){
 const t=A.an.toks[i],el=$('adTip');if(!t||!el)return;
 if(t.t=='u'){el.innerHTML=`<b lang=${A.L}>${E(t.s)}</b> — belum ada di database. Bisa nama/istilah khusus; AI diminta menilai sendiri levelnya.`;return}
 const v=t.v,it=A.an.vocab[t.ok?'ok':'above'].find(x=>x.id==v.id&&x.w==v.w);
 const sb=!t.ok&&it&&it.subs&&it.subs.length?`<br>Pengganti dari database: ${it.subs.map(x=>`<b lang=${A.L}>${E(x.w)}</b> <small>${E(x.lv)}</small>`).join(' · ')}`:'';
 const f=t.f&&ADP.FORMLV[t.f]?`<br><small>bentuk: ${E(ADP.FORMLV[t.f][1])}</small>`:'';
 el.innerHTML=`<b lang=${A.L}>${E(t.s)}</b>${t.s!=v.w&&!v.der?` ← ${E(v.w)}`:''}${v.der?` <small>(turunan: ${E(v.der)})</small>`:''}${v.kn?` <small>${E(v.kn)}</small>`:''} <i class=adlv>${E(v.lv)}</i> ${t.ok?'✓ sesuai':'⚠ di atas level'}<br>${E(String(v.mean||'').replace(/\s*~\s*/g,' / '))}${f}${sb}`}
function onClick(e){
 const m=$('adpm');if(e.target===m){close();return}
 const b=e.target.closest('[data-ad]');if(!b)return;const a=b.dataset.ad,v=b.dataset.v;
 if(a=='close')close();
 else if(a=='lg'){A.text=$('adTx').value;A.trans=$('adTr').value;A.L=v;A.T=Math.min(A.T,lvs().length);$('adCh').innerHTML=chipsHtml()}
 else if(a=='lv'){A.T=+v;$('adCh').innerHTML=chipsHtml()}
 else if(a=='det'){const t=$('adTx').value;if(!t.trim())return say('Tempel teks dulu.');A.L=ADP.detect(t);A.T=Math.min(A.T,lvs().length);$('adCh').innerHTML=chipsHtml();say('Terdeteksi: '+ADP.LNAME[A.L])}
 else if(a=='go')go();
 else if(a=='tok')tip(+v);
 else if(a=='tab'){A.tab=v;showAnalysis()}
 else if(a=='opt'){A.opt[v]=b.checked;$('adPr').innerHTML=promptHtml()}
 else if(a=='copy'){copy(A.prompt).then(ok=>{if(ok)say('Prompt disalin ✓ Tempel di ChatGPT / Claude / Gemini');else{const x=$('adPT');if(x){x.closest('details').open=true;x.focus();x.select()}say('Salin otomatis gagal. Teks prompt sudah terpilih — salin manual.')}})}
 else if(a=='paste'){
  try{if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(t=>{if(!String(t||'').trim())return say('Clipboard kosong.');A.ans=t;$('adAs').value=t;check()},()=>say('Akses clipboard ditolak. Tempel manual di kotak teks.'));return}}catch(_){}
  say('Tempel manual di kotak teks.')}
 else if(a=='check')check();
 else if(a=='rev'){if(!A.ver)return;copy(ADP.revisePrompt(D,A.an,A.ver)).then(ok=>say(ok?'Prompt revisi disalin ✓ Kirim di percakapan AI yang sama':'Salin gagal.'))}
 else if(a=='save')save_()}
function check(){
 A.ans=$('adAs').value;if(!A.an)return say('Analisis teks asli dulu.');
 if(!A.ans.trim())return say('Tempel jawaban AI dulu.');
 A.ver=ADP.verify(D,A.an,A.ans);$('adVr').innerHTML=verHtml()}
function save_(){
 const v=A.ver;if(!v||!v.pa.teks.length)return;
 const L=A.L,title=('Adaptasi '+A.an.lv+' · '+(v.pa.teks[0]||'').slice(0,24));
 const sents=v.pa.teks,ids=v.pa.arti.length==sents.length?v.pa.arti:[];
 try{
  const raw=sents.map((s,i)=>'['+(i+1)+'] '+s+(ids.length?'\n'+ids[i]:'')).join('\n');
  const r=libParse(raw,{L:L});
  if(!r||r.err)throw new Error(r&&r.err||'format tidak dikenali');
  r.title=title;
  libSaveR(r,'r',0,false);close();
 }catch(e){
  copy(sents.join('\n')).then(()=>say('Tidak bisa menyimpan otomatis ('+(e&&e.message||e)+'). Teks adaptasi disalin ke clipboard.'))}}

document.addEventListener('click',function(e){const b=e.target.closest&&e.target.closest('[data-a=adpt]');if(!b)return;e.stopPropagation();e.preventDefault();open()},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('adpm')){e.stopPropagation();close()}},true);
window.adpOpen=open;
})();
