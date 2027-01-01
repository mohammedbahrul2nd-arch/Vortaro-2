/* Vortaro 9.19.0 — daftar lencana tambahan untuk level.js: umum, tiap bahasa, lintas bahasa, dan hari istimewa.
   Bentuk: [id, ikon, nama, keterangan({n}), kelompok, ambang, terus berlipat?]. Ikon diawali «=» berarti tulisan, bukan gambar.
   ID dan ambang yang sudah dirilis JANGAN diubah (dipakai di S.xp.a); boleh menambah ambang di ujung. Ambang terakhir tiap lencana bahasa dijaga bisa dicapai (tools/cek_lencana.py). */
const LCD=(()=>{
const U=dbLencana('U');
/* 9.19.0 */
const U2=dbLencana('U2');
const X=dbLencana('X');
const X2=dbLencana('X2');
/* dua lencana tambahan tiap bahasa: [id, ikon, nama, keterangan, ambang, pola kata] */
const B2=dbLencanaBahasa(2);
/* sapaan = lencana kosakata; sisanya hanya ada di bahasa itu */
const K=[25,100,250,500,1000,2500,5000,8000],Q=[5,15,30,60,100,200,300,600];
const B=dbLencanaBahasa(1);
const GR={zh:8,ja:8,de:7,nl:8,en:8,eo:7,fr:4,es:4,ko:4,ru:4,tr:4,tl:3,pt:3,ar:4};
/* hari istimewa: cukup belajar di tanggal itu */
const T=dbHari('T');
const T2=dbHari('T2');
/* 9.20.0 (keputusan pemilik): hari bahasa hanya didapat dengan menjawab kartu bahasa itu di harinya. Hari bahasa baru WAJIB didaftarkan di sini. */
const HB=dbHariBahasa();
const T3=dbHari('T3');

const U3=dbLencana('U3');
const X3=dbLencana('X3');
/* koleksi tema: semua kata dalam satu tema harus dikenal di bahasa itu; [id, ikon, nama, keterangan, kata] */
const TM=dbTema('TM');
const TH=dbKataTema('t-hwn'),TK=dbKataTema('t-mkn');
const TB=dbLencana('TB');
/* 9.21.0 */
const T4=dbHari('T4');

const U4=dbLencana('U4');
const X4=dbLencana('X4');
const TM2=dbTema('TM2');
/* trivia hadiah: docs/database/lencana.json tabel trivia */
const TR=dbTrivia();
/* lencana rahasia: nama dan keterangan baru terlihat setelah didapat; unsur ke-8 = petunjuk */
const Z=dbLencana('Z',1).map(z=>[z[0],z[1],z[2],z[3],'rahasia',[1],0,z[4]]);
const H=[['awal','pena','Langkah pertama','Jawab kartu pertamamu','hari',[1]],['cadang','kunci','Jaga-jaga','Simpan cadangan progresmu','hari',[1]],...T.map(t=>['h-'+t[0],'='+t[0].split('-')[0],t[1],t[2],'hari',[1]])],[H2,H3,H4]=[T2,T3,T4].map(T=>T.map(t=>['h-'+t[0],'='+t[0].split('-')[0],t[1],t[2],'hari',[1]]));
const L=[];for(const l in B){const b=B[l],g='b-'+l;L.push([l+'-k','='+l.toUpperCase(),b[0],'{n} kosakata '+b[1],g,K.slice(0,b[2])],[l+'-g','susun','Grammar '+b[1],'{n} pola grammar '+b[1],g,Q.slice(0,GR[l])]);for(const u of b[3])L.push([u[0],u[1],u[2],u[3],g,u[4]]);for(const u of B2[l])L.push([u[0],u[1],u[2],u[3],g,u[4]])}
const BARU=new Set([...U2,...X2,...H2,...Z,...Object.values(B2).flat()].map(d=>d[0]));
/* 9.22.0: benar-benar tersembunyi sampai didapat (tidak tampil, hanya jumlahnya disebut). Isinya: yang menghitung banyaknya jawaban, yang kebetulan, dan sebagian besar rahasia. */
const UMPET=new Set(['seratus','jpekan','jbulan','rekor','gbanyak','marat','tangga','siang','sisi','veteran','gjenis','musim','x-ana','x-pdk','x-kons','x-vok','x-palin','x-pjg','t-cin','t-rasa','t-msk','t-lgt',...Z.map(z=>z[0]).filter(k=>!['r-13','r-kembar','r-jumat','r-purnama','r-jam','r-vort','r-42','r-aks','r-kopi','r-meong'].includes(k))]);
/* urutan tampil dalam kelompok, dari yang paling penting untuk hafalan; yang tidak disebut mengikuti urutan daftar */
const URUT={};('matang lama baja gajah takluk gmatang mulus jitu jrun nolsalah runtun pulih ulasan rentet hari pekan bulan jadian mantap hkata irama senin akhir level tgl1 kosa gram poli menit bcrun hbaca kal soal gstrk hgame gsemp lengkap simpan buatan rakb kembali duo wkt pagi sore koleksi x-mat x-lv x-kon x-gr x-aks x-hrf x-lompat x-cjk x-ger x-rom x-kembar x-palsu x-hz x-id x-adil x-pekan x-kk x-kb x-ks t-hit t-sap t-kel t-tny t-hr t-wkt t-grk t-arah t-bln t-wrn t-rmh t-tbh t-wjh t-srp t-mkn').split(' ').forEach((k,i)=>URUT[k]=i);
const BARU3=new Set([...U4,...X4,...TM2,...H4,...Z.slice(18)].map(d=>d[0]));/* 9.21.0 */
const BARU2=new Set([...U3,...X3,...TM,...TB,...H3,...Z.slice(10,18)].map(d=>d[0]));/* 9.20.0 */
/* yang sudah tercapai saat pembaruan dicatat tanpa perayaan */
/* ---------- hitungan dari kata yang sudah dipelajari ---------- */
const he=/^[\u4e00-\u9fff]{4}$/,sisi=s=>s.toLowerCase().split(/[ ,\/;(]+/);
const mirip=(x,y)=>x==y||x.length>3&&y.length>3&&(x.includes(y)||y.includes(x)||x.slice(0,5)==y.slice(0,5));
const LAT=new Set(['en','de','nl','fr','es','pt','tl','eo','tr']),polos=w=>w.toLowerCase().replace(/^(der|die|das|de|het|le|la|les|el|los|las|o|a|os|as|to|sich|se) /,'').replace(/^l[’']/,'').split(/[ ,(\/]/)[0],arti=i=>[...new Set(String(i).toLowerCase().replace(/\(.*?\)/g,' ').split(/[^a-z]+/).filter(x=>x.length>2))];
const tegang=w=>{for(const c of w){const q=c.charCodeAt(0)-0xac00;if(q>=0&&q<11172&&[1,4,8,10,13].includes(Math.floor(q/588)))return true}return false};
function kumpul(A){/* A = [[bahasa, kata, arti, konsep, level]] */
 const v={},n={},aw=new Set,lt={id:new Set,ks:new Set,vk:new Set,pd:new Set,an:new Map},tm={},ks={},bt=Object.create(null),ak2=Object.create(null),s={zh:new Set,ja:new Set,ko:new Set},ar={},kon={},lv={},t=(k,b)=>{if(b)v[k]=(v[k]|0)+1},R=(k,w,r)=>t(k,r.test(w)),art=(l,a)=>{const o=ar[l]||(ar[l]={});o[a]=(o[a]|0)+1};
 for(const[l,w,i,c,q]of A){{const o=tm[l]||(tm[l]=new Set);for(const x of String(i).toLowerCase().replace(/\(.*?\)/g,'').split(/[\/,;]/))o.add(x.trim());const z=String(c)[0];if(String(c)[1]==':')ks[z]=(ks[z]|0)+1;if(l=='eo'&&w=='vortaro')v['r-vort']=1}n[l]=(n[l]|0)+1;if(c)(kon[c]||(kon[c]=new Set)).add(l);lv[l+':'+q]=(lv[l+':'+q]|0)+1;const p=/^(der|die|das|le|la|el|o|a) /.exec(w);for(const u of B2[l]||[])if(u[5])R(u[0],w,u[5]);if(l=='ko')t('ko-3',tegang(w));if(l=='eo'){const m=/^([a-zĉĝĥĵŝŭ]{2,})([oiae])$/.exec(w);if(m)(ak2[m[1]]||(ak2[m[1]]=new Set)).add(m[2])}
  if(LAT.has(l)){const b=polos(w),satu=!/ /.test(w.replace(/^(der|die|das|de|het|le|la|el|o|a|to|sich|se) /i,'').split(/[,(\/]/)[0].trim());if(satu&&/^\p{L}+$/u.test(b)){aw.add(b[0].normalize('NFD')[0]);if(b.length>2&&b==String(i).trim().toLowerCase())lt.id.add(l+b);if(/[bcdfghjklmnpqrstvwxzß]{5}/.test(b))lt.ks.add(b);if(/[aeiouáéíóúàèùâêîôûäëïöü]{3}/.test(b))lt.vk.add(b);if(b.length<3)lt.pd.add(b);if(b.length>3){const k=l+[...b].sort().join('');(lt.an.get(k)||lt.an.set(k,new Set).get(k)).add(b)}if(b.length>(v['x-pjg']|0))v['x-pjg']=b.length;if(b.length>2&&[...b].reverse().join('')==b)(bt._p||(bt._p=new Set)).add(b);if(b.length>2)(bt[b]||(bt[b]=[])).push([l,c,arti(i)])}}
 
  if(l=='zh'){(w.match(/[\u4e00-\u9fff]/g)||[]).forEach(x=>s.zh.add(x));R('zh-2',w,he)}
  else if(l=='ja'){(w.match(/[\u4e00-\u9fff]/g)||[]).forEach(x=>s.ja.add(x));R('ja-2',w,/^[\u30a0-\u30ff]+$/)}
  else if(l=='ko'){(w.match(/[\uac00-\ud7a3]/g)||[]).forEach(x=>s.ko.add(x));R('ko-1',w,/하다$/)}
  else if(l=='de'){if(p)art(l,p[1]);t('de-2',w.replace(/^(der|die|das) /,'').split(/[ ,(\/]/)[0].length>=15)}
  else if(l=='nl'){R('nl-1',w,/^het /);R('nl-2',w,/ij/);t('nl-3',w.replace(/^(de|het) /,'').toLowerCase()==String(i).toLowerCase())}
  else if(l=='en'){R('en-1',w,/^[a-z]+ (up|down|out|off|on|in|over|away|back|through|into|after|for|with)$/);R('en-2',w,/^(to )?(kn|wr|ps|gn)|mb$|ght/)}
  else if(l=='eo'){R('eo-1',w,/^mal/);R('eo-2',w,/[ĉĝĥĵŝŭ]/)}
  else if(l=='fr'){R('fr-1',w,/[éèêëàâçîïôûùœ]/);if(p)art(l,p[1])}
  else if(l=='es'){R('es-1',w,/ñ/);if(p)art(l,p[1])}
  else if(l=='pt'){R('pt-1',w,/[ãõ]/);if(p)art(l,p[1])}
  else if(l=='ru'){R('ru-1',w,/[жшщчц]/i);R('ru-2',w,/ь/)}
  else if(l=='tr'){R('tr-1',w,/ı/);R('tr-2',w,/ğ/)}
  else if(l=='tl'){R('tl-1',w,/^(mag|nag|pag|um)/);t('tl-2',sisi(String(i)).includes(w.toLowerCase()))}
  else if(l=='ar'){R('ar-1',w,/[عحخغق]/);R('ar-2',w,/ة[\u064b-\u0652]*$/)}}
 {const T=v._tm={},ada=(o,a)=>a.some(x=>o.has(x));for(const t of[...TM,...TM2]){const r=T[t[0]]={};let n=0;for(const l in tm){const k=t[8].filter(a=>ada(tm[l],a)).length;if(k)r[l]=[k,t[8].length];if(k==t[8].length)n++}v[t[0]]=n}
 for(const[k,a]of[['t-hwn',TH],['t-mkn',TK]]){const r=T[k]={};v[k]=0;for(const l in tm){const n=a.filter(x=>tm[l].has(x)).length;if(n)r[l]=[n,0];v[k]=Math.max(v[k],n)}}
 const jm=x=>Object.keys(tm).filter(l=>tm[l].has(x)).length;v['r-meong']=jm('kucing')>4?1:0;v['r-kopi']=jm('kopi')>6?1:0;v['r-coklat']=jm('cokelat')>7?1:0;v['r-damai']=Object.keys(tm).filter(l=>tm[l].has('damai')||tm[l].has('perdamaian')).length>4?1:0;v['r-hantu']=jm('hantu')>3?1:0;v['r-mimpi']=jm('mimpi')>4?1:0;v['x-kk']=ks.V|0;v['x-kb']=ks.N|0;v['x-ks']=ks.A|0}
 v['x-id']=lt.id.size;v['x-kons']=lt.ks.size;v['x-vok']=lt.vk.size;v['x-pdk']=lt.pd.size;v['x-ana']=[...lt.an.values()].filter(x=>x.size>1).length;
 aw.delete('');v['x-abjad']=[...aw].filter(x=>/[a-z]/.test(x)).length;v['x-palin']=bt._p?bt._p.size:0;delete bt._p;v['x-kembar']=v['x-palsu']=0;
 for(const b in bt){const q=bt[b];if(q.length<2)continue;let sm=0,bd=0;for(let i=0;i<q.length;i++)for(let j=0;j<i;j++)if(q[i][0]!=q[j][0]){if(q[i][1]==q[j][1]||q[i][2].some(x=>q[j][2].some(y=>mirip(x,y))))sm=1;else bd=1}if(sm)v['x-kembar']++;else if(bd)v['x-palsu']++}
 v['eo-3']=Object.values(ak2).filter(x=>x.size>1).length;let hz=0;for(const x of s.zh)if(s.ja.has(x))hz++;v['x-hz']=hz;
 for(const l in n)v[l+'-k']=n[l];v['zh-1']=s.zh.size;v['ja-1']=s.ja.size;v['ko-2']=s.ko.size;
 const mn=(l,...a)=>Math.min(...a.map(x=>(ar[l]||{})[x]|0)),m3=(...a)=>Math.min(...a.map(x=>n[x]|0));
 v['de-1']=mn('de','der','die','das');v['fr-2']=mn('fr','le','la');v['es-2']=mn('es','el','la');v['pt-2']=mn('pt','o','a');
 v['x-cjk']=m3('zh','ja','ko');v['x-ger']=m3('en','nl','de');v['x-rom']=m3('fr','es','pt');
 const ak={};for(const l in n){const a={zh:'han',ja:'kana',ko:'hangul',ru:'kiril',ar:'arab'}[l]||'latin';ak[a]=Math.max(ak[a]|0,n[l])}v['x-aks']=Object.keys(ak).filter(a=>ak[a]>=20).length;
 let x=0;for(const c in kon)x=Math.max(x,kon[c].size);v['x-kon']=x;v._lv=lv;return v}
return{TR,DF:[...U,...U2,...U3,...U4,...X,...X2,...X3,...X4,...TM,...TM2,...TB,...L,...H,...H2,...H3,...H4,...Z],T,B,HB,BARU,BARU2,BARU3,UMPET,URUT,kumpul}})();
