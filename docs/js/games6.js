/* Vortaro — game khas tiap bahasa (9.14.0) dan tambahan isi game untuk bahasa lama.
   Bahasa baru: pl_ko partikel · ku_ru kasus · ra_tr rangkai akhiran · fk_tl fokus · kl_ar akar kata · ea_fr être/avoir · se_es ser/estar · gk_pt gabungan kata
   Bahasa lama: tk_ tebak kata, kk_ kata dalam kalimat (en de nl eo ja zh) · kj_ bentuk kata kerja (en de nl eo ja) · nd_zh nada · bc_ja cara baca · kr_eo tabel kata tanya & tunjuk
   Data tulis tangan dan kasus Rusia: gamedata-khas.js (tools/khas_buat.py). Selebihnya dibuat dari kalimat dan tabel yang sudah ada. */
/* semua kalimat bahasa baru: kartu grammar lalu contoh kosakata */
function g6Kal(L){const k='g6'+L+Object.keys(GSB).length;return g5C[k]||(g5C[k]=(()=>{const h=new Set(),a=[];for(const r of g4Kal(L).concat(g5Contoh(L)))if(!h.has(r.h)){h.add(r.h);a.push(r)}return g5Urut(L,a)})())}
const g6Pakai=(k,L,f)=>{const q=k+L+Object.keys(GSB).length;return g5C[q]||(g5C[q]=f())};
/* soal rumpang baku */
const g6Soal=(id,L,c,r,i0,i1,ok,sal,lab,ket)=>({g:id,k:c.k,L,cell:r.lv+' · '+lab,parts:[r.f.slice(0,i0),0,r.f.slice(i1)],asing:true,tr:r.i,blanks:[{lab:'Pilih yang tepat',opts:gxShuf([ok,...gxShuf(sal).slice(0,3)]),ok:[ok],asing:true}],fullTxt:r.f,expl:`${g5Lat(r)}${esc(r.i)}<br><small>${ket}</small>`});

/* ---------- Korea: partikel ---------- */
const PLK={'은':['는','t'],'는':['은','t'],'이':['가','s'],'가':['이','s'],'을':['를','o'],'를':['을','o'],'에':['','e'],'에서':['','d'],'으로':['로','r'],'로':['으로','r'],'과':['와','w'],'와':['과','w']};
const PLT={t:'은/는 menandai topik: «adapun …». 은 sesudah konsonan, 는 sesudah vokal.',s:'이/가 menandai pelaku atau hal yang ada. 이 sesudah konsonan, 가 sesudah vokal.',o:'을/를 menandai objek. 을 sesudah konsonan, 를 sesudah vokal.',e:'에: tempat berada, tujuan, atau waktu.',d:'에서: tempat melakukan sesuatu, atau asal «dari».',r:'(으)로: arah, alat, atau cara. 로 sesudah vokal dan ㄹ.',w:'와/과: «dan, dengan». 와 sesudah vokal, 과 sesudah konsonan.'};
function plRows(){return g6Pakai('pl','ko',()=>{const N=new Set('저 우리 여기 거기 저기 오늘 내일 집 물 밥 빵 돈 책 꽃 옷'.split(' ')),K1=new Set();for(const x of g4Kata('ko')){K1.add(x.w);if(x.pos=='N'&&x.w.length>1&&!/ /.test(x.w))N.add(x.w)}
 const o=[];for(const r of g6Kal('ko')){const c=[];for(const m of r.f.matchAll(/[가-힣]+/g)){const t=m[0];if(K1.has(t))continue;for(const p of['에서','으로','은','는','이','가','을','를','에','로','과','와']){const w=t.slice(0,-p.length);if(t.endsWith(p)&&N.has(w)&&!(p=='로'&&w.endsWith('으'))){c.push({p,w,i:m.index+w.length});break}}}
  for(const x of c){const s=plSalah(r.f,x);if(s.length>1)o.push(Object.assign({},r,x,{s,h:r.h+'.'+x.i}))}}return o})}
function plSalah(f,{p,w,i}){const b=g5Bat(w),[ganti,j]=PLK[p],pas=(a,c)=>b?a:c,s=ganti?[ganti]:[],sesudah=f.slice(i+p.length);
 if(j=='o'){if(/^\s*\S*(가|오|다니|떠나|타|걷|건너|만나)/.test(sesudah)||/싶/.test(f))return[];s.push('에',pas('과','와'))}
 if(j=='s'){if(/싶|되|아니/.test(f))return[];s.push(pas('을','를'),pas('를','을'))}
 if(j=='t')s.push('의',pas('과','와'));
 if(j=='e'){if(/살|머무/.test(f))return[];s.push('에서',pas('과','와'),'의')}
 if(j=='d'){if(/살|머무/.test(f))return[];s.push('에',pas('과','와'),pas('이','가'))}
 if(j=='r'){if(/바꾸|변/.test(f))return[];s.push(pas('이','가'),pas('과','와'))}
 if(j=='w'){if(/같|다르|비슷/.test(f))return[];s.push('에',pas('을','를'))}
 return[...new Set(s)].filter(x=>x!=p)}
const plMake=()=>c=>{const r=c.r;return g6Soal('pl_ko','ko',c,r,r.i,0,r.p,r.s,'Pilih partikel',PLT[PLK[r.p][1]])};

/* ---------- Rusia: kasus ---------- */
const KUN={gent:['genitif','«dari, milik, tanpa», jumlah, atau yang tidak ada'],datv:['datif','penerima atau «kepada»'],accs:['akusatif','objek langsung atau tujuan gerak'],ablt:['instrumental','«dengan», alat, atau letak di belakang, di atas, di depan'],loct:['prepositif','letak «di» atau topik «tentang»']};
const kuRows=()=>g6Pakai('ku','ru',()=>{const m=new Map(g6Kal('ru').map(r=>[r.f,r]));return g5Urut('ru',KHRU.map(x=>{const r=m.get(x[1]);return r&&Object.assign({},r,{lv:x[0],i0:x[2],i1:x[2]+x[3],kas:x[4],jm:x[5],pre:x[6],s:x[7].split('|'),dsr:x[8],h:r.h+'.'+x[2]})}).filter(Boolean))});
const kuMake=()=>c=>{const r=c.r,ok=r.f.slice(r.i0,r.i1),B=ok[0]!=ok[0].toLowerCase(),b=s=>B?s[0].toUpperCase()+s.slice(1):s,k=KUN[r.kas],q=g6Soal('ku_ru','ru',c,r,r.i0,r.i1,ok,r.s.map(b),'Ubah akhiran',`${r.pre?`<b lang=ru>${esc(r.pre)}</b> di sini diikuti ${k[0]}`:`Bentuk ${k[0]}`}${r.jm?' jamak':''}: ${k[1]}.`);q.hint='Kata dasar: '+b(r.dsr);return q};

/* ---------- Turki: rangkai akhiran ---------- */
const RAV=w=>[...w].reverse().find(c=>'aıoueiöü'.includes(c)),RA2=w=>'aıou'.includes(RAV(w))?'a':'e',RA4=w=>({a:'ı',ı:'ı',o:'u',u:'u',e:'i',i:'i',ö:'ü',ü:'ü'})[RAV(w)],RAK=w=>/[fstkçşhp]$/.test(w),RAVK=w=>/[aıoueiöü]$/.test(w);
/* n: kata (huruf besar = melunak), pl jamak, ps pemilik 0–5, ks kasus → daftar potongan */
function raPotong(n,pl,ps,ks){const L=n[n.length-1],lunak={P:['p','b'],K:['k','ğ']}[L],dsr=lunak?n.slice(0,-1)+lunak[0]:n;let w=dsr,o=[dsr];const tambah=s=>{if(lunak&&o.length==1&&RAVK(s[0]+'')){o[0]=n.slice(0,-1)+lunak[1];w=o[0]}o.push(s);w+=s};
 if(pl)tambah('l'+RA2(w)+'r');
 if(ps){const v=RAVK(w),i=RA4(w);tambah([,v?'m':i+'m',v?'n':i+'n',v?'s'+i:i,v?'m'+i+'z':i+'m'+i+'z',v?'n'+i+'z':i+'n'+i+'z'][ps])}
 if(ks){const n3=ps==3,v=RAVK(w),a=RA2(w),i=RA4(w),d=RAK(w)&&!n3?'t':'d';tambah({i:n3?'n'+i:v?'y'+i:i,a:n3?'n'+a:v?'y'+a:a,de:(n3?'n':'')+d+a,den:(n3?'n':'')+d+a+'n'}[ks])}return o}
const RAP=['','ku','mu','nya','kami','kalian'],RAKS={i:'objek',a:'arah',de:'letak',den:'asal'};
function raArti(j,m,pl,ps,ks){let s=pl?(/ /.test(m)?'':m+'-'+m):m;if(!s)return'';s=ps?s+(ps<4?RAP[ps]:' '+RAP[ps]):s;if(ks=='i')return s+(ps?'':' itu')+' (sebagai objek)';return ks?({a:j=='o'?'kepada ':'ke ',de:'di ',den:'dari '})[ks]+s:s}
function raRows(){return g5Ingat('ra',()=>{const o=[],lv=['','A1','A2','B1'];for(const[j,n,m]of KHTR)for(const pl of[0,1])for(const ps of[0,1,2,3,4,5])for(const ks of['','i','a','de','den']){const b=pl+!!ps+!!ks;if(!b||j=='o'&&ks=='de')continue;const arti=raArti(j,m,pl,ps,ks);if(!arti)continue;o.push({j,n,pl,ps,ks,arti,b,lv:lv[b],h:n+pl+ps+ks})}
 /* giliran: tiap pola muncul dulu dengan kata yang berbeda-beda */
 const u={};o.forEach(r=>{const p=r.lv+r.pl+r.ps+r.ks;u[p]=(u[p]|0)+1;r.u=(u[p]*7+'iadeden'.indexOf(r.ks||'z')*3+r.ps*5+r.pl*11)%KHTR.length});o.sort((a,b)=>a.u-b.u);return g5Urut('tr',o)})}
const raKet=r=>[r.pl?'-ler/-lar = banyak':'',r.ps?`akhiran pemilik = ${RAP[r.ps]}`:'',r.ks?`akhiran ${RAKS[r.ks]}`:''].filter(Boolean).join(' · ');
const raMake=()=>c=>{const{r,m}=c,p=raPotong(r.n,r.pl,r.ps,r.ks),ok=p.join(''),expl=`<b lang=tr>${esc(p.join(' + '))}</b><br>${esc(r.arti)}<br><small>${esc(raKet(r))}. Vokal akhiran mengikuti vokal terakhir katanya.</small>`;
 if(m=='s'&&p.length>2){let a=gxShuf(p);for(let i=0;i<8&&a.join()==p.join();i++)a=gxShuf(p);if(a.join()==p.join())a=p.slice().reverse();
  const q={g:'ra_tr',k:c.k,L:'tr',cell:r.lv+' · Rangkai',parts:[],asing:true,tr:r.arti,blanks:[{opts:[],ok:['x']}],kata:a,benar:p,urut:[],fullTxt:ok,expl};q.skor=()=>q.urut.map(i=>a[i]).join('|')==p.join('|')?3:1;
  q.papan=res=>`<div class=skb lang=tr aria-label="Susunanmu">${q.urut.length?q.urut.map((i,n)=>`<button class="gxo${res&&a[i]!=p[n]?' bad':res?' ok':''}" data-a=ggxsusun data-v=x data-k=${n}${res?' disabled':''}>${esc(a[i])}</button>`).join(''):'<small lang=id>Ketuk potongan di bawah secara berurutan.</small>'}</div>`+(res?'':`<div class=skb2 lang=tr>${a.map((w,i)=>`<button class=gxo data-a=ggxsusun data-v=t data-k=${i}${q.urut.includes(i)?' disabled':''}>${esc(w)}</button>`).join('')}</div>`);
  q.act=(x,k)=>{if(x=='t'){if(!q.urut.includes(+k))q.urut.push(+k)}else q.urut.splice(+k,1);if(q.urut.length==a.length)gxFinish()};return q}
 /* salah: vokal yang tidak cocok, akhiran lain, atau pemilik lain */
 const tukar=s=>s.replace(/[aeıiuüoö]/g,v=>({a:'e',e:'a',ı:'i',i:'ı',u:'ü',ü:'u',o:'ö',ö:'o'})[v]),s=[p[0]+p.slice(1).map(tukar).join('')],lain=['i','a','de','den'].filter(k=>k!=r.ks&&!(r.j=='o'&&k=='de'));if(r.ks)gxShuf(lain).forEach(k=>s.push(raPotong(r.n,r.pl,r.ps,k).join('')));if(r.ps)gxShuf([1,2,3,4,5].filter(x=>x!=r.ps)).forEach(x=>s.push(raPotong(r.n,r.pl,x,r.ks).join('')));if(!r.ks&&!r.ps){s.push(raPotong(r.n,0,4,'').join(''),raPotong(r.n,0,0,'de').join(''))}
 const u=[s[0],...gxShuf([...new Set(s.slice(1))])].filter((x,i,a)=>x!=ok&&a.indexOf(x)==i).slice(0,3);
 return{g:'ra_tr',k:c.k,L:'tr',cell:r.lv+' · Pilih bentuk',parts:[r.arti],asing:false,tr:'Kata dasar: '+raPotong(r.n,0,0,'')[0],blanks:[{lab:'Pilih bentuk yang tepat',opts:gxShuf([ok,...u]),ok:[ok],asing:true}],fullTxt:ok,expl}};

/* ---------- Tagalog: fokus ---------- */
const FKW=[['kahapon','','kemarin'],['ngayon','sedang ','sekarang'],['bukas','akan ','besok']],FKO=[['ako','ko','saya'],['siya','niya','dia'],['kami','namin','kami']];
const fkRows=()=>g5Ingat('fk',()=>{const o=[];KHTL.forEach((x,n)=>{for(let w=0;w<3;w++)for(const f of['p','o'])for(const m of['v','a'])o.push({x,w,f,m,lv:x[0],u:(n*5+w*4+(f=='o'?2:0)+(m=='a'?1:0)*7)%12,h:x[1][0]+w+f+m})});o.sort((a,b)=>a.u-b.u);return g5Urut('tl',o)});
const fkMake=()=>c=>{const r=c.r,[lv,P,O,bd,me,ds,id]=r.x,p=r.f=='p',o=gxShuf(FKO)[0],W=FKW[r.w],V=(p?P:O)[r.w],Vb=V[0].toUpperCase()+V.slice(1),org=p?o[0]:o[1],pn=p?'ng':'ang',f=`${Vb} ${org} ${pn} ${bd} ${W[0]}.`,O1=o[2][0].toUpperCase()+o[2].slice(1),arti=p?`${O1} ${W[1]}${me} ${id} ${W[2]}.`:`${id[0].toUpperCase()+id.slice(1)} itu ${W[1]}${o[2]} ${ds} ${W[2]}.`,besar=s=>s[0].toUpperCase()+s.slice(1);
 const ket=p?`Yang disorot <b>pelaku</b>: kata kerja berbentuk pelaku, orangnya <b lang=tl>${o[0]}</b>, bendanya memakai <b lang=tl>ng</b>.`:`Yang disorot <b>benda</b>: kata kerja berbentuk objek, orangnya <b lang=tl>${o[1]}</b>, bendanya memakai <b lang=tl>ang</b>.`,b=r.m=='v'?{ok:Vb,s:[(p?O:P)[r.w],...gxShuf([0,1,2].filter(i=>i!=r.w)).map((i,n)=>(n?p?O:P:p?P:O)[i])].map(besar),a:'',z:f.slice(Vb.length)}:{ok:pn,s:[p?'ang':'ng','si'],a:`${Vb} ${org} `,z:` ${bd} ${W[0]}.`};
 return{g:'fk_tl',k:c.k,L:'tl',cell:lv+' · '+(r.m=='v'?'Pilih kata kerja':'ang atau ng'),parts:[b.a,0,b.z],asing:true,tr:arti,blanks:[{lab:'Pilih yang tepat',opts:gxShuf([b.ok,...new Set(b.s.filter(x=>x!=b.ok))]),ok:[b.ok],asing:true}],fullTxt:f,expl:`${esc(arti)}<br><small>${ket}</small>`}};

/* ---------- Arab: keluarga kata ---------- */
const klRows=()=>g5Ingat('kl',()=>g5Urut('ar',KHAR.flatMap(([a,lv,k])=>k.flatMap((w,i)=>[{a,lv,k,w,i,m:'k',h:a.replace(/ /g,'')+w[0]+'k'},{a,lv,k,w,i,m:'a',h:a.replace(/ /g,'')+w[0]+'a'}])).map((r,n)=>[r.i*2+(r.m=='a'?1:0),n,r]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).map(x=>x[2])));
const klMake=()=>c=>{const r=c.r,k=r.m=='k',f=w=>w[0],hr=r.a.split(' '),lain=gxShuf(KHAR.filter(x=>x[0]!=r.a)).sort((x,y)=>y[0].split(' ').filter(z=>hr.includes(z)).length-x[0].split(' ').filter(z=>hr.includes(z)).length).map(x=>x[0]).slice(0,6),s=k?gxShuf(r.k.filter(w=>w!==r.w)).slice(0,3).map(f):gxShuf(lain).slice(0,3),ok=k?r.w[0]:r.a;
 return{g:'kl_ar',k:c.k,L:'ar',cell:r.lv+' · '+(k?'Akar → kata':'Kata → akar'),parts:[k?r.a:r.w[0]],asing:true,tr:k?`Dari akar ini, mana yang berarti «${r.w[2]}»?`:`${r.w[2]} — dari akar huruf yang mana?`,blanks:[{lab:'Pilih yang tepat',opts:gxShuf([ok,...s]),ok:[ok],asing:true}],fullTxt:r.w[0],expl:`<span class=gxpy>${esc(r.w[1])}</span><br>Keluarga <b lang=ar dir=rtl>${esc(r.a)}</b>:<br>${r.k.map(w=>`<bdi lang=ar>${esc(w[0])}</bdi> <small>${esc(w[1])}</small> = ${esc(w[2])}`).join('<br>')}`}};

/* ---------- Prancis: être atau avoir ---------- */
const EAS=[['Il','est','a','',0],['Elle','est','a','e',0],['Ils','sont','ont','s',1],['Elles','sont','ont','es',1]],EAX=/^(se réunir|se disputer|se passer|se répandre|s’appeler|s’approcher|apparaître|pleuvoir|neiger|falloir|geler|y avoir|avoir|être|passer|s’occuper de)$/;
const eaRows=()=>g5Ingat('ea',()=>{const E=[],A=[];for(const x of g5Urut('fr',g4Kata('fr').filter(x=>x.pos=='V'&&!EAX.test(x.w)))){const m=/passé composé: (être|avoir) \+ (\S+)( [^/·]+)?/.exec(DXF.v[x.w]||'');if(!m||/ /.test(x.w))if(!m||!/^se /.test(x.w)||m[3])continue;if(m[3]&&m[3].trim())continue;(m[1]=='être'?E:A).push({x,pp:m[2],et:m[1]=='être',lv:x.lv})}
 const o=[];for(let p=0;p<4;p++){const e=E.map((r,i)=>Object.assign({s:(p+i)%4},r)),a=A.map((r,i)=>Object.assign({s:(p+i)%4},r));/* selang-seling supaya jawabannya tidak bisa ditebak */let i=0,j=0;while(i<e.length||j<a.length){if(i<e.length)o.push(e[i++]);if(j<a.length)o.push(a[j++]);if(i>=e.length&&p<3&&j>e.length*1.6)break}if(p==3)break}
 const h=new Set();return g5Urut('fr',o.map(r=>Object.assign(r,{h:r.x.b+'|'+r.s})).filter(r=>!h.has(r.h)&&h.add(r.h)))});
const eaMake=()=>c=>{const r=c.r,S=EAS[r.s],ref=/^(se |s’)/.test(r.x.w),pp=r.et?(/s$/.test(r.pp)&&S[3]=='s'?r.pp:r.pp+S[3]):r.pp,ok=r.et?S[1]:S[2],vok=/^(est|a|ont)$/,a=S[0]+(ref?(ok=='sont'?' se ':' s’'):' '),z=' '+pp+'.',T=EAS[(r.s+2)%4],s=[r.et?S[2]:S[1],T[1],T[2]].filter((v,i,q)=>v!=ok&&q.indexOf(v)==i),f=a+ok+z;
 return{g:'ea_fr',k:c.k,L:'fr',cell:r.lv+' · être atau avoir',parts:[a,0,z],asing:true,tr:`${g4Id(r.x.id).split(' / ')[0]} → lampau`,blanks:[{lab:'Pilih yang tepat',opts:gxShuf([ok,...s]),ok:[ok],asing:true}],fullTxt:f,expl:`${esc(r.x.w)} = ${esc(r.x.id)}<br><small>${ref?'Kata kerja dengan <b>se</b> selalu memakai <b>être</b>.':r.et?'Kata kerja pergi, datang, dan perubahan keadaan memakai <b>être</b>.':'Sebagian besar kata kerja memakai <b>avoir</b>.'}${r.et?` Bentuk <b lang=fr>${esc(pp)}</b> mengikuti ${S[0].toLowerCase()}.`:' Bentuk lampaunya tidak ikut berubah.'}${/^(monter|descendre|sortir|rentrer|retourner)$/.test(r.x.w)?' Dengan objek langsung, kata ini memakai avoir.':''}</small>`}};

/* ---------- Spanyol: ser atau estar ---------- */
const SEPS={soy:'estoy',eres:'estás',es:'está',somos:'estamos',son:'están',era:'estaba',eran:'estaban',fue:'estuvo'},SEBL=Object.fromEntries(Object.entries(SEPS).map(([a,b])=>[b,a]));
const SEKD=/^(muy |un poco |tan |bastante |demasiado )?(cansad|enferm|ocupad|content|abiert|cerrad|rot[oa]|llen[oa]|vac[ií]|suci|limpi|mojad|enojad|triste|nervios|preocupad|embarazad|dormid|sentad|de acuerdo|casad|perdid|estresad|emocionad|sorprendid|lesionad|herid|congelad|calient|fr[ií][oa]s?\b|bien\b|mal\b|resfriad|desordenad|ordenad|sol[oa]s?\b|de vacaciones|de moda|de pie|de viaje|de mal|de buen)/;
function seAlasan(f,v,i,j){const z=f.slice(j).trim().toLowerCase(),d=f.slice(0,i).trim().toLowerCase(),ser=v in SEPS;
 if(ser){if(/^(un|una|unos|unas|el|la|los|las|mi|mis|tu|tus|su|sus|nuestr[oa]s?) /.test(z)&&!/^(la|las) (una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)/.test(z))return'Menyebut <b>apa atau siapa</b> itu → ser.';if(/^las? (una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/.test(z))return'Menyebut <b>jam</b> → ser.';if(/^de (?!acuerdo|vacaciones|moda|pie|viaje|mal|buen)/.test(z))return'Asal, bahan, atau pemilik → ser.';if(/^(maestr|doctor|médic|estudiante|ingenier|abogad|mexican|indonesi|español|profesor|enfermer|importante|posible|necesario|imposible|obligatorio|inteligente|fácil|difícil)/.test(z))return'Sifat tetap, pekerjaan, atau penilaian → ser.';if(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)/.test(z))return'Menyebut <b>hari</b> → ser.';return''}
 if(/^(\S+[aei]ndo|\S+yendo)\b/.test(z))return'Sedang berlangsung: estar + -ndo.';if(/^(en|sobre|debajo|encima|cerca|lejos|al lado|detrás|delante|enfrente|entre|dentro|fuera|aquí|ahí|allí|allá|a la (derecha|izquierda)|junto|afuera|adentro)\b/.test(z)||/^¿?(dónde)$/.test(d))return'Letak → estar.';if(SEKD.test(z))return'Keadaan yang bisa berubah → estar.';return''}
const seRows=()=>g6Pakai('se','es',()=>g6Kal('es').flatMap(r=>{const o=[];for(const m of r.f.matchAll(/(?<![\p{L}])(soy|eres|es|somos|son|estoy|estás|está|estamos|están|estaba|estaban)(?![\p{L}])/giu)){const v=m[0].toLowerCase(),k=seAlasan(r.f,v,m.index,m.index+v.length);if(k)o.push(Object.assign({},r,{v:m[0],i0:m.index,i1:m.index+v.length,ket:k,h:r.h+'.'+m.index}))}return o.slice(0,1)}));
const seMake=()=>c=>{const r=c.r,v=r.v.toLowerCase(),B=r.v[0]!=v[0],b=s=>B?s[0].toUpperCase()+s.slice(1):s,p=SEPS[v]||SEBL[v],P=[['es','está'],['son','están'],['soy','estoy'],['eres','estás']].filter(x=>!x.includes(v)&&!x.includes(p)),q=g6Soal('se_es','es',c,r,r.i0,r.i1,r.v,[],'ser atau estar',r.ket),t=gxShuf(P)[0];q.blanks[0].opts=gxShuf([r.v,b(p),b(t[0]),b(t[1])]);return q};

/* ---------- Portugis: gabungan kata ---------- */
const GKP=(()=>{const o={},A=[['o','a','os','as'],['ele','ela','eles','elas'],['este','esta','estes','estas'],['esse','essa','esses','essas'],['aquele','aquela','aqueles','aquelas']];for(const g of A)for(const w of g){o[(w.length<3&&!/^e/.test(w)?'n':'n')+w]=['em',w,g];o['d'+w]=['de',w,g]}
 A[0].forEach((w,i)=>{o[['ao','à','aos','às'][i]]=['a',w,A[0]];o[['pelo','pela','pelos','pelas'][i]]=['por',w,A[0]]});return o})();
const gkJadi=(p,w)=>Object.keys(GKP).find(k=>GKP[k][0]==p&&GKP[k][1]==w);
const gkRows=()=>g6Pakai('gk','pt',()=>g6Kal('pt').flatMap(r=>{const c=[...r.f.matchAll(/(?<![\p{L}\p{M}-])(\p{L}+)(?![\p{L}\p{M}-])/gu)].filter(m=>GKP[m[0].toLowerCase()]&&!(m[0].toLowerCase()=='nos'&&!/^ \S+s\b(?<!mos)/.test(r.f.slice(m.index+3)))).map(m=>Object.assign({},r,{w:m[0],i0:m.index,i1:m.index+m[0].length,g:GKP[m[0].toLowerCase()],h:r.h+'.'+m.index}));return c.slice(0,2)}));
const gkMake=()=>c=>{const r=c.r,[p,w,g]=r.g,B=r.w[0]!=r.w[0].toLowerCase(),b=s=>B?s[0].toUpperCase()+s.slice(1):s,s=new Set();for(const x of gxShuf(g.filter(x=>x!=w)).slice(0,2))s.add(gkJadi(p,x));for(const q of gxShuf(['em','de','a','por'].filter(x=>x!=p))){const k=gkJadi(q,w);if(k)s.add(k)}const S=[...s].filter(Boolean),q=g6Soal('gk_pt','pt',c,r,r.i0,r.i1,r.w,[],'Gabungkan kata',`<b lang=pt>${p} + ${w} = ${esc(r.w.toLowerCase())}</b>. Kedua kata ini selalu digabung.`);q.blanks[0].opts=gxShuf([r.w,...gxShuf(S.slice(0,2)).concat(S.slice(2)).slice(0,3).map(b)]);q.blanks[0].lab=`Gabungkan: ${p} + ${w}`;return q};

/* ---------- bahasa lama: kata dalam kalimat dari kalimat grammar; artinya harus muncul di terjemahan ---------- */
const G6L=['en','de','nl','eo','ja','zh'];Object.assign(G5ART,{de:/^(der |die |das )/,nl:/^(de |het )/});
function kkLama(L){return g6Pakai('kkl',L,()=>{const CJ=L=='ja'||L=='zh',M=new Map(),ix=(D.L.find(x=>x[0]==L)||[])[4]||[];for(const x of g4Kata(L)){const w=g5Inti(L,x.w);if(/[\/()…~?!+.]/.test(w)||x.pos=='O'||CJ&&(w.length<2||!/\p{Script=Han}/u.test(w)))continue;const k=L=='de'?w:w.toLowerCase();(M.get(k)||M.set(k,[]).get(k)).push(x)}
 const AK=new Map(),akar=z=>{let v=AK.get(z);if(!v)AK.set(z,v=g5Akar(z));return v},pj=CJ?Math.max(...[...M.keys()].map(k=>Math.min(6,k.length))):0,n={},o=[];
 for(const g of D.G)if(g[1]==L&&GSB[g[0]])for(const y of GSB[g[0]].slice(0,8)){if(!y[2]||y[0].length>(CJ?32:75))continue;const f=y[0],ak=new Set((y[2].toLowerCase().match(/[a-z-]{3,}/g)||[]).map(akar)),c=[],lv=ix.indexOf(g[2]);
  const coba=(w,i)=>{for(const x of M.get(w)||[]){if(ix.indexOf(x.lv)>lv)continue;const a=(x.gl||(x.gl=g4Gl(x.id).map(z=>[...g5Kata(z)].map(akar)).filter(t=>t.length))).some(t=>t.every(q=>ak.has(q)));if(a){c.push({x,i,w:f.slice(i,i+w.length)});return}}};
  if(CJ){for(let i=0;i<f.length;i++)for(let l=pj;l>1;l--){const w=f.substr(i,l);if(w.length==l&&M.has(w)){coba(w,i);i+=l-1;break}}}
  else for(const m of f.matchAll(/[\p{L}\p{M}\p{N}'’-]+/gu))if(M.has(L=='de'?m[0]:m[0].toLowerCase()))coba(L=='de'?m[0]:m[0].toLowerCase(),m.index);
  c.sort((a,b)=>(n[a.x.b]|0)-(n[b.x.b]|0));const k=c.find(z=>(n[z.x.b]|0)<4);if(!k)continue;n[k.x.b]=(n[k.x.b]|0)+1;o.push({x:k.x,f,i:y[2],r:y[1]||'',cl:'',lv:g[2],w:k.w,g:g5Gen(L,k.x.w),i0:k.i,i1:k.i+k.w.length,h:g4Hash(f)+'.'+k.i})}
 const h=new Set();return g5Urut(L,o.filter(r=>!h.has(r.h)&&h.add(r.h)))})}

/* ---------- Mandarin: nada ---------- */
const NDV=['aāáǎà','eēéěè','iīíǐì','oōóǒò','uūúǔù','üǖǘǚǜ'],ndCari=ch=>{for(const v of NDV){const i=v.indexOf(ch);if(i>0)return[v,i]}return null};
const ndRows=()=>g5Ingat('nd',()=>g5Urut('zh',g4Kata('zh').filter(x=>/^\p{Script=Han}{1,4}$/u.test(x.w)&&!/[一不]/.test(x.w)&&!/儿/.test(x.w)&&x.r&&/^[\p{L}\p{M} '’]+$/u.test(x.r)).map(x=>({x,p:x.r.toLowerCase().normalize('NFC'),lv:x.lv,h:x.b})).filter(r=>[...r.p].filter(ndCari).length>0)));
const ndMake=()=>c=>{const{r,m}=c,a=[...r.p],t=a.map((ch,i)=>ndCari(ch)?i:-1).filter(i=>i>=0),s=new Set();for(let n=0;n<40&&s.size<3;n++){const b=a.slice(),u=gxShuf(t).slice(0,t.length>1&&Math.random()<.35?2:1);for(const i of u){const[v,k]=ndCari(a[i]);b[i]=v[gxShuf([1,2,3,4].filter(z=>z!=k))[0]]}s.add(b.join(''))}s.delete(r.p);if(s.size<2)return null;const d=m=='d'&&g5Suara('zh');
 return{g:'nd_zh',k:c.k,L:'zh',cell:r.lv+' · '+(m=='d'?'Dengar → nada':'Baca → nada'),parts:[d?'':r.x.w],asing:true,tr:d?'':g4Id(r.x.id),atas:d?g5Putar(r.x.w,'Dengarkan, lalu pilih nadanya.'):'',putar:d?r.x.w:'',blanks:[{lab:'Pilih nada yang tepat',opts:gxShuf([r.p,...s]),ok:[r.p]}],fullTxt:r.x.w,expl:`<span class=gxpy>${esc(r.p)}</span><br>${esc(r.x.id)}<br><small>Nada: ${t.map(i=>['datar tinggi (1)','naik (2)','rendah (3)','turun (4)'][ndCari(a[i])[1]-1]).join(' · ')}</small>`}};

/* ---------- Jepang: cara baca ---------- */
const BCD='かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ';
/* tabel bacaan dimuat belakangan; jangan simpan hasil kosong */
const bcRows=()=>typeof FURI=='undefined'||!FURI.length?[]:g5Ingat('bc',()=>{const F=kkFuri(),K1=/\p{Script=Han}/u;return g5Urut('ja',g4Kata('ja').filter(x=>K1.test(x.w)&&/^[\p{Script=Han}\p{Script=Hiragana}々]+$/u.test(x.w)).map(x=>{const y=(F.get(x.w)||[''])[0];return y&&/^[ぁ-んー]+$/.test(y)&&y!=x.w&&y.length>1&&{x,y,lv:x.lv,h:x.b}}).filter(Boolean))});
const bcIdx=()=>g5Ingat('bci',()=>{const m=new Map();for(const r of bcRows())for(const c of r.x.w)if(/\p{Script=Han}/u.test(c))(m.get(c)||m.set(c,[]).get(c)).push(r);return m});
const bcMake=()=>c=>{const r=c.r,y=r.y,s=new Set(),sah=new Set((bcIdx().get(r.x.w[0])||[]).filter(z=>z.x.w==r.x.w).map(z=>z.y)),ekor=(/[ぁ-ん]+$/.exec(r.x.w)||[''])[0];
 for(let i=0;i<y.length-ekor.length;i++){const k=BCD.indexOf(y[i]);if(k>=0)s.add(y.slice(0,i)+BCD[k^1]+y.slice(i+1));if(/[うっー]/.test(y[i])&&i)s.add(y.slice(0,i)+y.slice(i+1));if(/[おこそとのほもよろごぞどぼょうくすつぬふむゆるゅぐ]/.test(y[i])&&y[i+1]!='う'&&y[i]!='う')s.add(y.slice(0,i+1)+'う'+y.slice(i+1))}
 if(y.length<2)return null;const mirip=[];for(const k of new Set(r.x.w))for(const z of bcIdx().get(k)||[])if(z.x.w!=r.x.w&&Math.abs(z.y.length-y.length)<2&&z.x.w.length==r.x.w.length&&(!ekor||z.y.endsWith(ekor)))mirip.push(z.y);
 const u=[...new Set([...gxShuf(mirip).slice(0,s.size<3?3:1),...gxShuf([...s])])].filter(z=>z&&z!=y&&!sah.has(z)).slice(0,3);if(u.length<2)return null;
 return{g:'bc_ja',k:c.k,L:'ja',cell:r.lv+' · Cara baca',parts:[r.x.w],asing:true,tr:g4Id(r.x.id),blanks:[{lab:'Pilih cara bacanya',opts:gxShuf([y,...u]),ok:[y],asing:true}],fullTxt:r.x.w,expl:`<b lang=ja>${esc(y)}</b> <span class=gxpy>${esc(r.x.r)}</span><br>${esc(r.x.id)}`}};

/* ---------- Esperanto: tabel kata tanya dan tunjuk ---------- */
const KRP=[['ki','tanya'],['ti','tunjuk'],['i','tak tentu'],['ĉi','semua'],['neni','tidak ada']],KRE=[['o','benda','apa|itu|sesuatu|semuanya|tidak ada apa-apa'],['u','orang atau pilihan','siapa, yang mana|yang itu|seseorang|setiap orang, setiap|tidak seorang pun'],['a','jenis','jenis apa, seperti apa|semacam itu|suatu jenis|segala jenis|tidak satu jenis pun'],['e','tempat','di mana|di sana|di suatu tempat|di mana-mana|tidak di mana pun'],['am','waktu','kapan|saat itu|suatu saat|selalu|tidak pernah'],['el','cara','bagaimana|begitu, dengan cara itu|entah bagaimana|dengan segala cara|sama sekali tidak'],['al','alasan','mengapa|karena itu|entah mengapa|karena segala alasan|tanpa alasan apa pun'],['om','jumlah','berapa banyak|sebanyak itu|sejumlah tertentu|seluruh jumlahnya|tidak sedikit pun'],['es','milik','milik siapa|milik orang itu|milik seseorang|milik semua orang|tidak milik siapa pun']];
const krRows=()=>g5Ingat('kr',()=>KRE.flatMap(([e,j,a],y)=>a.split('|').map((m,x)=>({w:KRP[x][0]+e,m,x,y,lv:x<2?'A1':'A2'}))).flatMap(r=>[Object.assign({md:'w',h:r.w+'w'},r),Object.assign({md:'a',h:r.w+'a'},r)]).sort((a,b)=>a.x-b.x||(a.md<b.md?1:a.md>b.md?-1:a.y-b.y)));
const krMake=()=>c=>{const r=c.r,A=krRows().filter(z=>z.md==r.md&&z.w!=r.w),w=r.md=='w',f=z=>w?z.w:z.m,s=[...gxShuf(A.filter(z=>z.y==r.y)).slice(0,2),...gxShuf(A.filter(z=>z.x==r.x)).slice(0,1)];
 return{g:'kr_eo',k:c.k,L:'eo',cell:r.lv+' · Tabel kata',parts:[w?r.m:r.w],asing:!w,tr:'',blanks:[{lab:w?'Pilih kata yang tepat':'Pilih artinya',opts:gxShuf([r,...s]).map(f),ok:[f(r)],asing:w}],fullTxt:r.w,expl:`<b lang=eo>${esc(r.w)}</b> = ${esc(r.m)}<br><small><b lang=eo>${KRP[r.x][0]}-</b> ${KRP[r.x][1]} + <b lang=eo>-${KRE[r.y][0]}</b> ${KRE[r.y][1]}</small>`}};

/* ---------- pendaftaran ---------- */
(function(){const kos='Kalimat sedang dimuat. Coba buka lagi sebentar.',daftar=(id,ic,t,d,rows,make,modes,n,N)=>{const s=id.slice(0,2),L=id.slice(3),M=modes||{c:'Pilih jawaban'};GXL.push({id,ic,t:t+' — '+G5NM[L],d,tag:L.toUpperCase(),lg:L});let R0=null,lv=null;
  GXX[id]={pre:s+'|'+L+'|',modes:M,def:{n:n||10,r:200,modes:Object.keys(M),lvs:[]},empty:kos,make,cells:o=>{const R=rows();return g5Sel(id+R.length,o,()=>g5Pilih(L,0,R,o).flatMap(r=>(modes?o.modes.filter(m=>!r.b||m!='s'||r.b>1):['']).map(m=>({k:`${s}|${L}|${m?m+'|':''}${r.h}`,r,m,lv:r.lv}))),N||30)}};
  Object.defineProperty(GXX[id],'lvl',{get(){const R=rows();if(R!==R0){R0=R;lv=g5Lv(L,R)}return lv.length>1?lv:null}})};
 daftar('pl_ko','를','Pilih partikel','은/는, 이/가, 을/를, 에, 에서, dan lainnya dalam kalimat.',plRows,plMake());
 daftar('ku_ru','-у','Ubah akhiran','Kata bendanya berubah menurut kalimat. Pilih akhiran yang tepat.',kuRows,kuMake());
 daftar('ra_tr','ev+','Rangkai akhiran','ev + ler + im + de = di rumah-rumahku. Pilih atau rangkai sendiri.',raRows,raMake(),{p:'Pilih bentuk',s:'Rangkai potongan'});
 daftar('fk_tl','ang','Siapa yang disorot?','Kumain ako ng isda atau Kinain ko ang isda? Pilih bentuk yang cocok.',fkRows,fkMake());
 daftar('kl_ar','كتب','Keluarga kata','Banyak kata Arab lahir dari tiga huruf yang sama. Kenali keluarganya.',klRows,klMake());
 daftar('ea_fr','est','Être atau avoir?','Pilih kata bantu yang tepat untuk kejadian lampau.',eaRows,eaMake());
 daftar('se_es','es?','Ser atau estar?','Dua kata untuk «adalah, berada». Pilih yang cocok, lengkap dengan alasannya.',seRows,seMake());
 daftar('gk_pt','na','Gabungkan kata','em + a = na, de + o = do. Pilih gabungan yang benar.',gkRows,gkMake());
 for(const L of G6L){GXL.push({id:'tk_'+L,ic:'abc',t:'Tebak kata — '+G5NM[L],d:'Dengar atau baca kata, lalu pilih artinya. Kata yang paling berguna keluar lebih dulu.',tag:L.toUpperCase(),lg:L});GXX['tk_'+L]={pre:'tk|'+L+'|',modes:TKM,def:{n:10,r:200,modes:['d','a','w'],lvs:[]},cells:o=>g5Sel('tk_'+L,o,()=>{const A=g5Urut(L,g4Kata(L).filter(x=>!(o.lvs||[]).length||o.lvs.includes(x.lv)));return A.flatMap(x=>o.modes.map(m=>({k:`tk|${L}|${m}|${x.b}`,x,m,lv:x.lv})))},24),make:tkMake(L)};let v=null;Object.defineProperty(GXX['tk_'+L],'lvl',{get(){return v||(v=g4Lv(L))}});
  daftar('kk_'+L,'＿a','Kata dalam kalimat','Kalimat dengan satu kata kosong. Pilih kata yang cocok dengan artinya.',()=>kkLama(L),kkMake(L))}
 for(const L of['en','de','nl','eo','ja'])daftar('kj_'+L,'V','Bentuk kata kerja','Pilih bentuk kata kerja yang cocok dengan pelaku dan waktunya.',()=>kjRows(L),kjMake(L));
 daftar('nd_zh','mǎ','Tebak nada','Empat nada membedakan arti. Dengar atau baca, lalu pilih nadanya.',ndRows,ndMake(),{a:'Baca → nada',d:'Dengar → nada'});
 daftar('bc_ja','読','Cara baca kanji','Pilih cara baca yang tepat; pilihan salahnya mirip sekali.',bcRows,bcMake());
 daftar('kr_eo','ki-','Tabel kata tanya dan tunjuk','kio, tio, kie, tie, kiam, neniam … Lima awalan dan sembilan akhiran untuk 45 kata.',krRows,krMake())})();
/* daftar game: hitungan yang berat diisi bertahap; kelompok «Game bahasa lain» baru dihitung saat dibuka */
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.classList||!d.classList.contains('gxlain')||!d.open)return;let n=0;d.querySelectorAll('[data-a=ggxopen]').forEach(b=>{const m=GXL.find(x=>x.id==b.dataset.v),em=b.querySelector('em');if(m&&em&&em.textContent.startsWith('menghitung'))gxFill(m,n++)})},true);
