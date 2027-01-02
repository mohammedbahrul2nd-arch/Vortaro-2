/* Pembaca/penulis docs/database untuk alat dan tes (Node).
   mentah()      isi semua berkas: {bahasa, konsep, 'kosakata/zh':…, 'bentuk/de':…};  baca(f)/tulis(f,t)  satu tabel, mis. 'game/phrasal_verb'
   kode(lama)    teks JS yang membangun D, DX*, TX, data game, dan clue (sama seperti di aplikasi); lama=true -> hanya zh ja de eo nl en
   kal(kode)     teks JS yang mengisi GSB[id kartu] dengan kalimat grammar bahasa itu;  gsk()  teks JS yang mengisi GSK
   D()           objek D berisi kosakata dan grammar semua bahasa
   node tools/db.js --cek   periksa keutuhan database */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..'),DB=path.join(R,'docs','database'),LAMA=['zh','ja','de','eo','nl','en'];
const berkasJ=f=>JSON.parse(fs.readFileSync(path.join(DB,f+'.json'),'utf8'));
/* berkas bertema memuat beberapa tabel: {"tabel":{nama:{kolom,baris}}}. game/<tema>.json -> 'game/<tabel>', pemula.json -> 'pemula/<tabel>', lencana.json -> 'lencana/<tabel>' */
const AKAR=['pemula','lencana'],tema=()=>[...AKAR,'poliglot',...fs.readdirSync(path.join(DB,'game')).filter(f=>f.endsWith('.json')).sort().map(f=>'game/'+f.slice(0,-5))],diTema=f=>/^(game|pemula|lencana|poliglot)\//.test(f);
const urai=m=>{const o={};for(const f in m)if(m[f].tabel)for(const n in m[f].tabel)o[f.split('/')[0]+'/'+n]=m[f].tabel[n];else o[f]=m[f];return o};
const cariTema=f=>{const[d,n]=f.split('/');for(const t of tema())if(t.split('/')[0]==d){const j=berkasJ(t);if(j.tabel[n])return[t,j]}throw new Error('tabel '+f+' tidak ada')};
const baca=f=>diTema(f)?cariTema(f)[1].tabel[f.split('/')[1]]:berkasJ(f);
const daftar=()=>['bahasa','konsep',...['tag_grammar','grammar_hubungan','grammar_tertukar','grammar_prasyarat','grammar_ciri','grammar_mirip','grammar_beda','clue_kosakata','pemula','furigana','padanan','kata_bantu','lencana','prompt_ai','poliglot'],...['kosakata','bentuk','grammar','grammar_pov','kalimat','kalimat_kosakata','bacaan','game'].flatMap(d=>fs.readdirSync(path.join(DB,d)).filter(f=>f.endsWith('.json')).sort().map(f=>d+'/'+f.slice(0,-5)))];
/* kalimat grammar dan cara baca dimuat belakangan di aplikasi; mentah(true) menyertakannya */
const mentah=semua=>Object.fromEntries(daftar().filter(f=>semua||!/^(kalimat|bacaan|grammar_pov|poliglot)/.test(f)).map(f=>[f,berkasJ(f)]));
const rakit=()=>['data-rakit.js','game-rakit.js','isi-rakit.js'].map(f=>fs.readFileSync(path.join(R,'docs','js',f),'utf8')).join('\n');
function kode(lama){const m=mentah();
 if(lama){const lg=k=>LAMA.includes(k.slice(0,2));m.grammar_hubungan.baris=m.grammar_hubungan.baris.filter(r=>lg(r[0]));
  m.bahasa.baris=m.bahasa.baris.filter(b=>LAMA.includes(b[0]));const ada=new Set(LAMA.flatMap(l=>m['kosakata/'+l].baris.map(r=>r[0])));
  m.konsep.baris=m.konsep.baris.filter(k=>ada.has(k[0])).map(k=>k[2]?[k[0],k[1],k[2].split(' ').filter(l=>LAMA.includes(l)).join(' ')]:k)}
 return'globalThis.VRDB='+JSON.stringify(m)+';\n'+rakit()+'\n'}
const kelompok=(f,g)=>{const o={};for(const r of baca(f).baris)(o[r[0]]=o[r[0]]||[]).push(g(r));return o};
const kal=l=>'Object.assign(GSB,'+JSON.stringify(kelompok('kalimat/'+l,r=>r.slice(2)))+');\n';
const pov=l=>'Object.assign(GPOV,'+JSON.stringify(Object.fromEntries(baca('grammar_pov/'+l).baris))+');\n';
const gsk=()=>'Object.assign(GSK,'+JSON.stringify(kelompok('kalimat_kosakata/ja',r=>r[2]))+');\n';
/* hanya isi-rakit.js (pelajaran huruf, goresan, furigana, padanan, lencana, prompt), untuk uji yang tidak perlu D */
const isi=()=>{const m=Object.fromEntries([...AKAR,'furigana','padanan','kata_bantu','prompt_ai'].map(f=>[f,berkasJ(f)])),J=f=>fs.readFileSync(path.join(R,'docs','js',f),'utf8');
 return'globalThis.VRDB='+JSON.stringify(m)+';\n'+J('game-rakit.js').split('\n').filter(x=>/^const db(Tabel|T|Obj)=/.test(x)).join('\n')+'\n'+J('isi-rakit.js')+'\n'};
const D=()=>{const c={};vm.createContext(c);vm.runInContext(kode()+';this.X=D',c);return c.X};
function cek(){const m=urai(mentah(true)),g=[],e=x=>g.push(x);
 const KOL={bahasa:5,konsep:3};for(const f in m)for(const r of m[f].baris)if(r.length>m[f].kolom.length||!r.every(x=>x!=null))e(f+': kolom salah '+JSON.stringify(r).slice(0,90));
 const K=new Map();for(const[id,arti,ur]of m.konsep.baris){if(!/^[NAVO]:/.test(id))e('id konsep '+id);if(K.has(id))e('konsep kembar '+id);if(!arti)e('arti kosong '+id);K.set(id,{ur,ada:[]})}
 const L=new Map(m.bahasa.baris.map(b=>[b[0],b[3]]));
 for(const[l,lv]of L){const t=m['kosakata/'+l];if(!t){e('kosakata/'+l+'.json tidak ada');continue}const n=new Map();let akhir=-1;const pos=new Map(m.konsep.baris.map((k,i)=>[k[0],i]));
  for(const[k,u,w,,,v]of t.baris){const c=K.get(k);if(!c){e(l+': konsep tak dikenal '+k);continue}if(u!==(n.get(k)||0))e(l+': nomor urut '+k+' harus '+(n.get(k)||0)+', tertulis '+u);n.set(k,(n.get(k)||0)+1);if(u==0)c.ada.push(l);if(!w)e(l+': kata kosong '+k);if(w.includes('→'))e(l+': catatan koreksi di kata '+w);if(!lv.includes(v))e(l+': level '+v+' '+k);if(pos.get(k)<akhir)e(l+': urutan baris harus mengikuti konsep.json: '+k);akhir=pos.get(k)}}
 for(const[id,c]of K){if(!c.ada.length)e('konsep tanpa kata '+id);if(c.ur&&c.ur.split(' ').sort().join()!=c.ada.slice().sort().join())e('urutan_bahasa '+id+' tidak cocok: '+c.ur+' / '+c.ada)}
 for(const f in m)if(f.startsWith('bentuk/')){const s=new Set();for(const[j,w,b]of m[f].baris){if(!'nva'.includes(j)||!w||!b)e(f+': '+w);if(s.has(j+w))e(f+': kembar '+w);s.add(j+w)}}
 /* ---- grammar ---- */
 const TG=new Set(m.tag_grammar.baris.map(r=>r[0])),KD=new Map(),GI=new Map();
 for(const[id,induk]of m.tag_grammar.baris)if(induk&&!TG.has(induk))e('tag_grammar: induk '+id);
 for(const[l,,,,lg]of m.bahasa.baris){const t=m['grammar/'+l];if(!t){e('grammar/'+l+'.json tidak ada');continue}const ur=new Set();
  for(const r of t.baris){const[id,lv,,judul,,,ct,cat,kk,bt,,,kode,tag,,us,so]=r;if(!id.startsWith('g|'+l+'|'))e('id kartu '+id);if(GI.has(id))e('id kartu kembar '+id);if(KD.has(kode)||!kode.startsWith(l+'-'))e('kode '+kode+' '+id);GI.set(id,l);KD.set(kode,id);ur.add(us);
   if(!lg.includes(lv))e('level '+lv+' '+id);if(!judul)e('judul kosong '+id);if(![ct,cat,kk,bt,r[14]].every(Array.isArray))e('kolom larik '+id);for(const x of tag.split(' '))if(!TG.has(x))e('tag '+x+' '+id);
   if(so&&so.length!=ct.length)e('sorot_contoh '+id+' harus sebanyak contohnya')}
  if(ur.size!=t.baris.length||Math.max(...ur)!=t.baris.length-1)e(l+': urut_saran harus 0..'+(t.baris.length-1)+' tanpa kembar');
  const gp=new Map(t.baris.map((r,i)=>[r[0],i]));let akhir=-1;const n=new Map(),k=m['kalimat/'+l];if(!k){e('kalimat/'+l+'.json tidak ada');continue}
  for(const[id,u,f,,arti,kunci,sa]of k.baris){if(!gp.has(id)){e('kalimat/'+l+': kartu tak dikenal '+id);continue}if(u!==(n.get(id)||0))e('kalimat '+id+' urut '+u);n.set(id,u+1);if(gp.get(id)<akhir)e('kalimat/'+l+': urutan harus mengikuti grammar: '+id);akhir=gp.get(id);if(!f||!arti||!kunci||!sa)e('kalimat kosong '+id+' '+u)}}
 /* tiap kartu punya satu catatan sudut pandang Indonesia, urut seperti kartunya */
 for(const l of L.keys()){const t=m['grammar_pov/'+l];if(!t){e('grammar_pov/'+l+'.json tidak ada');continue}const a=t.baris.map(r=>r[0]),b=m['grammar/'+l].baris.map(r=>r[0]);if(a.join('\n')!==b.join('\n')){const s=new Set(a),u=new Set(b);e('grammar_pov/'+l+': beda dari kartu grammar (isi lewat tools/pov_pasang.py '+l+'); kurang '+b.filter(x=>!s.has(x)).slice(0,3)+' lebih '+a.filter(x=>!u.has(x)).slice(0,3))}for(const r of t.baris)if(!r[1]||r[1].length<12||r[1].length>260)e('grammar_pov: panjang catatan '+r[0])}
 const kd=(x,f)=>{if(!KD.has(x))e(f+': kode tak dikenal '+x)};
 for(const l of L.keys())for(const r of(m['grammar/'+l]||{baris:[]}).baris)for(const x of r[14])kd(x,'mirip '+r[0]);
 for(const r of m.grammar_hubungan.baris){kd(r[0],'hubungan');kd(r[1],'hubungan')}for(const r of m.grammar_tertukar.baris)kd(r[2],'tertukar');for(const r of m.grammar_prasyarat.baris){kd(r[0],'prasyarat');kd(r[2],'prasyarat')}
 {const t=m.grammar_tertukar.baris;t.forEach((r,i)=>{if(r[0]!==(i?t[i-1][0]:0)&&r[0]!==t[i-1][0]+1)e('tertukar: nomor kelompok '+r[0])})}
 for(const f in m)if(f.startsWith('kalimat_kosakata/')){const l=f.split('/')[1],ada=new Set(m['kosakata/'+l].baris.map(r=>r[0]+'@'+l+(r[1]?'~'+r[1]:'')));for(const r of m[f].baris)if(!ada.has(r[0]))e(f+': kata tak dikenal '+r[0])}
 /* ---- game dan clue ---- */
 const B=f=>(m['game/'+f]||(e('game/'+f+'.json tidak ada'),{baris:[]})).baris,kartu=(x,f)=>{if(!GI.has(x))e(f+': kartu tak dikenal '+x)},unik=(a,f)=>{const s=new Set();for(const x of a){if(s.has(x))e(f+': kembar '+x);s.add(x)}},
  urut=(a,f)=>{const n=new Map();let id=null;for(const r of a){if(r[0]!==id&&n.has(r[0]))e(f+': baris '+r[0]+' harus berkumpul');id=r[0];if(r[1]!==(n.get(id)||0))e(f+': urut '+id+' harus '+(n.get(id)||0));n.set(id,r[1]+1)}};
 {const Z=new Set(B('penggolong').map(r=>r[0]));unik(B('penggolong').map(r=>r[0]),'penggolong');unik(B('penggolong_benda').map(r=>r[0]),'penggolong_benda');for(const r of B('penggolong_benda'))for(const c of r[3].split('/'))if(!Z.has(c))e('penggolong_benda: penggolong '+c+' ('+r[0]+') belum ada di penggolong.json');for(const r of B('penggolong_kalimat'))for(const c of r[3])if(!Z.has(c))e('penggolong_kalimat: '+c)}
 for(const f of['penggolong_jepang','phrasal_verb','kasus_benda'])unik(B(f).map(r=>r[0]),f);
 urut(B('soal_grammar'),'soal_grammar');for(const r of B('soal_grammar')){kartu(r[0],'soal_grammar');const n=r[2].split('___').length-1;if(!n||!Array.isArray(r[3])||n>1&&r[3].length!=n||!r[4])e('soal_grammar: '+r[0]+' #'+r[1])}
 urut(B('phrasal_verb_kalimat'),'phrasal_verb_kalimat');{const P=new Set(B('phrasal_verb').map(r=>r[0]));for(const r of B('phrasal_verb_kalimat'))if(!P.has(r[0]))e('phrasal_verb_kalimat: '+r[0])}
 {const P=new Set(B('kasus_benda').map(r=>r[0]));for(const r of B('kasus_dua_arah'))for(const x of r[3])if(!P.has(x))e('kasus_dua_arah: benda '+x)}
 for(const f of Object.keys(m))if(f.startsWith('game/')&&m[f].kolom[0]=='bahasa')for(const r of m[f].baris)if(!L.has(r[0]))e(f+': bahasa '+r[0]);
 {const W=new Set();for(const l of L.keys())for(const r of(m['kosakata/'+l]||{baris:[]}).baris)W.add(l+'|'+r[0]+'|'+r[2]);for(const r of m.clue_kosakata.baris)if(!W.has(r[0]+'|'+r[1]+'|'+r[2])||!r[3])e('clue_kosakata: '+r.slice(0,3))}
 unik(m.clue_kosakata.baris.map(r=>r.slice(0,3).join('|')),'clue_kosakata');
 for(const f of['grammar_ciri','grammar_mirip'])for(const r of m[f].baris){kartu(r[0],f);for(const x of r[r.length-1])kartu(x,f)}for(const r of m.grammar_beda.baris){kartu(r[0],'grammar_beda');kartu(r[1],'grammar_beda');if(!(r[0]<r[1])||!r[2])e('grammar_beda: urutan atau isi '+r[0]+' / '+r[1])}
 /* ---- isi lain ---- */
 {const P=new Map(m['pemula/huruf_pelajaran'].baris.map(r=>[r[0],-1]));let k='';for(const r of m['pemula/huruf_butir'].baris){if(r.length!=9||r.some(x=>x===''))e('huruf_butir '+r[3]);const n=P.get(r[0]);if(n==null)e('huruf_butir: bahasa '+r[0]);if(r[1]!==n&&r[1]!==n+1)e('huruf_butir: nomor kelompok '+r.slice(0,4));P.set(r[0],r[1])}
  for(const r of m['pemula/kata_awal'].baris)if(!K.has(r[0]))e('kata_awal: '+r[0]);unik(m['pemula/kata_awal'].baris.map(r=>r[0]),'kata_awal');unik(m['pemula/huruf_goresan'].baris.map(r=>r[0]+r[1]),'huruf_goresan')}
 for(const f in m)if(f.startsWith('bacaan/')){unik(m[f].baris.map(r=>r[0]),f);for(const r of m[f].baris)if(!r[1]||f=='bacaan/ru'&&!/^\d+$/.test(r[1]))e(f+': '+r)}
 {/* poliglot: konsep, kata, dan kartu yang dirujuk harus ada; kata yang dihapus -> jalankan tools/poliglot_buat.py */
  const W=new Map(),GI=new Set();for(const l of L.keys()){W.set(l,new Set(m['kosakata/'+l].baris.map(r=>r[0]+'|'+r[2])));for(const r of m['grammar/'+l].baris)GI.add(r[0])}
  for(const r of m['poliglot/kata'].baris){if(new Set(r[2].map(a=>a[0])).size<2)e('poliglot/kata: kurang dari dua bahasa '+r[0]);for(const[l,w,kl]of r[2])if(l!='id'&&!(W.has(l)&&W.get(l).has((kl||r[0])+'|'+w)))e('poliglot/kata: '+r[0]+' '+l+' '+w+' tidak ada (jalankan tools/poliglot_buat.py)')}
  for(const r of m['poliglot/grammar'].baris){if(!r[0]||!r[1]||r[3].length<2)e('poliglot/grammar: '+r[0]);for(const a of r[3])for(const k of a[1])if(!GI.has(k))e('poliglot/grammar: kartu '+k+' tidak ada')}}
 unik(m.furigana.baris.map(r=>r[0]),'furigana');unik(m.padanan.baris.map(r=>r[0]+'|'+r[1]),'padanan');unik(m.kata_bantu.baris.map(r=>r[0]+'|'+r[1]),'kata_bantu');for(const r of m.kata_bantu.baris)if(!L.has(r[0])||!r[1]||!r[2]||r[2]=='!')e('kata_bantu: '+r);for(const r of m.padanan.baris)if(!L.has(r[0])||!/^[^:]+:\d(,[^:]+:\d)*$/.test(r[2]))e('padanan: '+r);
 {const id=[...['umum','tema','bahasa_khusus'].flatMap(t=>m['lencana/'+t].baris.map(r=>t=='bahasa_khusus'?r[2]:r[1])),...m['lencana/rahasia'].baris.map(r=>r[0]),...m['lencana/hari'].baris.map(r=>'h-'+r[1])];unik(id,'lencana');urut(m['lencana/trivia'].baris,'trivia');
  for(const t of['umum','tema'])for(const r of m['lencana/'+t].baris){const a=r[t=='umum'?6:5];if(!a.every((x,i)=>!i||x>a[i-1]))e('lencana ambang '+r[1])}for(const r of m['lencana/trivia'].baris)if(!r[2]||r[2].length>=190)e('trivia kosong atau terlalu panjang: '+r[0]);for(const r of m['lencana/bahasa_khusus'].baris)if(r[7])try{new RegExp(r[7],r[8]||'')}catch(x){e('lencana pola '+r[2])}}
 return g}
/* satu baris per catatan supaya perubahan mudah dilihat */
const teksTabel=t=>'{"kolom":'+JSON.stringify(t.kolom)+',"baris":[\n'+t.baris.map(r=>JSON.stringify(r)).join(',\n')+'\n]}';
const tulis=(f,t)=>{if(!diTema(f))return fs.writeFileSync(path.join(DB,f+'.json'),teksTabel(t)+'\n');const[b,j]=cariTema(f);j.tabel[f.split('/')[1]]=t;fs.writeFileSync(path.join(DB,b+'.json'),'{"tabel":{\n'+Object.entries(j.tabel).map(([n,x])=>JSON.stringify(n)+':'+teksTabel(x)).join(',\n')+'\n}}\n')};
module.exports={isi,mentah,baca,tulis,kode,kal,pov,gsk,D,cek,daftar,LAMA};
if(require.main===module){if(process.argv[2]=='--berkas'){console.log(daftar().join('\n'));process.exit(0)}
 const g=cek();if(g.length){console.log('GAGAL database: '+g.length+'\n'+g.slice(0,20).join('\n'));process.exit(1)}
 const m=urai(mentah(true)),j=p=>Object.keys(m).filter(f=>f.startsWith(p)).reduce((a,f)=>a+m[f].baris.length,0);
 console.log('database utuh: '+m.konsep.baris.length+' konsep, '+j('kosakata/')+' kata, '+j('bentuk/')+' bentuk, '+j('grammar/')+' kartu grammar, '+j('kalimat/')+' kalimat, '+j('game/')+' baris soal game, '+j('clue_')+' clue kosakata, '+j('furigana')+' furigana, '+j('bacaan/')+' cara baca, '+j('padanan')+' padanan, '+j('kata_bantu')+' kata bantu, '+(j('lencana/')-j('lencana/trivia'))+' baris lencana')}
