/* Vortaro 9.7.0 — daftar lencana tambahan untuk level.js: umum, tiap bahasa, lintas bahasa, dan hari istimewa.
   Bentuk: [id, ikon, nama, keterangan({n}), kelompok, ambang, terus berlipat?]. Ikon diawali «=» berarti tulisan, bukan gambar.
   ID dan ambang yang sudah dirilis JANGAN diubah (dipakai di S.xp.a); boleh menambah ambang di ujung. Ambang terakhir tiap lencana bahasa dijaga bisa dicapai (tools/cek_lencana.py). */
const LCD=(()=>{
const U=[
 ['level','piala','Pendaki level','Capai level {n}','tekun',[5,10,20,30,50,75,100],1],
 ['bulan','kal','Bulan penuh','{n} bulan dengan 20 hari belajar','tekun',[1,3,6,12,24],1],
 ['akhir','pekan','Teman akhir pekan','{n} akhir pekan belajar di Sabtu dan Minggu','tekun',[1,4,12,26,52],1],
 ['nolsalah','jitu','Tanpa lupa','{n} hari tanpa satu pun jawaban Lagi (minimal 20 kartu)','ingat',[1,3,10,30,60],1],
 ['seratus','kilat','Klub seratus','{n} hari dengan 100 jawaban kartu','ingat',[1,5,20,50,100],1],
 ['gmatang','pohon','Pola melekat','{n} kartu grammar matang','ingat',[5,25,50,100,250,500]],
 ['simpan','buku','Rak Pustaka','{n} bacaan tersimpan di Pustaka','lain',[1,5,20,50,100],1],
 ['buatan','pena','Penyusun kamus','{n} kosakata buatanmu sendiri','lain',[1,10,50,100,250],1],
 ['pagi','=06','Pejuang pagi','Belajar sebelum pukul 7 pagi di {n} hari','tantang',[1,5,20,50,100],1],
 ['sore','=21','Penutup hari','Belajar setelah pukul 9 malam di {n} hari','tantang',[1,5,20,50,100],1],
 ['koleksi','piala','Pemburu lencana','Kumpulkan {n} tingkat lencana','tantang',[10,25,50,100,200,300]]];
const X=[
 ['x-kon','bumi','Satu arti, banyak bahasa','Satu kosakata dipelajari dalam {n} bahasa','lintas',[2,3,5,7,10,14]],
 ['x-lompat','balik','Pelompat bahasa','{n} bahasa dalam sehari','lintas',[2,3,5,7,10]],
 ['x-aks','=Aあ','Pembaca aksara','{n} aksara, masing-masing 20 kosakata','lintas',[2,3,4,5,6]],
 ['x-hrf','=ㄱ','Mengenal huruf','{n} pelajaran huruf A0 selesai','lintas',[1,5,10,20]],
 ['x-lv','piala','Tuntas level','{n} level kosakata selesai dikenalkan','lintas',[1,3,5,10,20,30]],
 ['x-cjk','=漢','Segitiga Asia Timur','{n} kosakata di Mandarin, Jepang, dan Korea sekaligus','lintas',[10,50,150,400,800]],
 ['x-ger','=th','Rumpun Jermanik','{n} kosakata di Inggris, Belanda, dan Jerman sekaligus','lintas',[25,100,300,1000,2500]],
 ['x-rom','=ão','Rumpun Roman','{n} kosakata di Prancis, Spanyol, dan Portugis sekaligus','lintas',[10,50,200,500,1000]]];
/* sapaan = lencana kosakata; sisanya hanya ada di bahasa itu */
const K=[25,100,250,500,1000,2500,5000,8000],Q=[5,15,30,60,100,200,300,600];
const B={
 zh:['你好','Mandarin',8,[['zh-1','=字','Kolektor hanzi','{n} hanzi berbeda',[50,150,300,600,1000,1500,2500]],['zh-2','=四','Empat hanzi','{n} kata yang ditulis dengan empat hanzi',[5,25,100,300,600,1000]]]],
 ja:['こんにちは','Jepang',7,[['ja-1','=漢','Kolektor kanji','{n} kanji berbeda',[25,100,250,500,1000,1600]],['ja-2','=ア','Raja katakana','{n} kata katakana',[10,50,100,250,500]]]],
 de:['Hallo','Jerman',8,[['de-1','=der','der, die, das','{n} nomina untuk masing-masing artikel',[5,25,50,100,250,500,1000]],['de-2','=ß','Kata raksasa','{n} kata berisi 15 huruf atau lebih',[1,10,50,150,400,750]]]],
 nl:['Hoi','Belanda',8,[['nl-1','=het','Jagoan het','{n} nomina het',[10,50,100,250,500,1000]],['nl-2','=ij','Sahabat ij','{n} kata dengan ij',[10,50,150,400,800]],['nl-3','=id','Kata warisan','{n} kata Belanda yang sama dengan bahasa Indonesia',[3,10,30,75,150]]]],
 en:['Hello','Inggris',8,[['en-1','=up','Phrasal verb','{n} phrasal verb',[5,25,75,150,300,400]],['en-2','=kn','Huruf bisu','{n} kata dengan huruf yang tidak dibaca (kn-, wr-, -ght, -mb)',[3,15,40,80,130]]]],
 eo:['Saluton','Esperanto',6,[['eo-1','=mal','Serba kebalikan','{n} kata berawalan mal-',[3,10,30,60,100]],['eo-2','=ĝ','Huruf bertopi','{n} kata dengan huruf bertopi (ĉ ĝ ĥ ĵ ŝ ŭ)',[10,50,150,300,500]]]],
 fr:['Bonjour','Prancis',5,[['fr-1','=é','Pemburu aksen','{n} kata beraksen',[10,50,100,200,300]],['fr-2','=le','le dan la','{n} nomina untuk masing-masing gender',[5,25,75,150]]]],
 es:['Hola','Spanyol',5,[['es-1','=ñ','Sahabat ñ','{n} kata dengan ñ',[3,10,20,30]],['es-2','=el','el dan la','{n} nomina untuk masing-masing gender',[5,25,75,150]]]],
 ko:['안녕','Korea',5,[['ko-1','=하','Keluarga 하다','{n} kata berakhiran 하다',[5,20,50,100]],['ko-2','=한','Balok hangul','{n} suku kata hangul berbeda',[50,150,300,450]]]],
 ru:['Привет','Rusia',5,[['ru-1','=ж','Desis Rusia','{n} kata dengan ж, ч, ш, щ, atau ц',[10,50,150,300]],['ru-2','=ь','Tanda lunak','{n} kata dengan ь',[10,50,150,300]]]],
 tr:['Merhaba','Turki',5,[['tr-1','=ı','i tanpa titik','{n} kata dengan ı',[10,50,100,200]],['tr-2','=ğ','g lembut','{n} kata dengan ğ',[5,20,40,70]]]],
 tl:['Kumusta','Tagalog',5,[['tl-1','=mag','Pemakai imbuhan','{n} kata berawalan mag-, nag-, pag-, atau um-',[5,25,60,120]],['tl-2','=id','Kata serumpun','{n} kata Tagalog yang sama dengan bahasa Indonesia',[3,10,20,30]]]],
 pt:['Oi','Portugis',5,[['pt-1','=ã','Suara hidung','{n} kata dengan ã atau õ',[5,20,40,60]],['pt-2','=o','o dan a','{n} nomina untuk masing-masing gender',[5,25,75,150]]]],
 ar:['مرحبا','Arab',5,[['ar-1','=ع','Suara tenggorokan','{n} kata dengan ع ح خ غ atau ق',[10,50,150,300,500]],['ar-2','=ة','Ta marbutah','{n} kata berakhiran ة',[5,25,75,150]]]]};
const GR={zh:8,ja:8,de:7,nl:8,en:8,eo:7,fr:4,es:4,ko:4,ru:4,tr:4,tl:3,pt:3,ar:4};
/* hari istimewa: cukup belajar di tanggal itu */
const T=[['1-1','Resolusi pertama','Belajar pada Tahun Baru, 1 Januari'],['21-2','Hari Bahasa Ibu','Belajar pada Hari Bahasa Ibu Internasional, 21 Februari'],['29-2','Hari kabisat','Belajar pada 29 Februari'],['17-8','Merdeka','Belajar pada Hari Kemerdekaan, 17 Agustus'],['26-9','Hari Bahasa Eropa','Belajar pada Hari Bahasa Eropa, 26 September'],['28-10','Sumpah Pemuda','Belajar pada Hari Sumpah Pemuda, 28 Oktober'],['15-12','Hari Zamenhof','Belajar pada ulang tahun pencipta Esperanto, 15 Desember']];
const H=[['awal','pena','Langkah pertama','Jawab kartu pertamamu','hari',[1]],['cadang','kunci','Jaga-jaga','Simpan cadangan progresmu','hari',[1]],...T.map(t=>['h-'+t[0],'='+t[0].split('-')[0],t[1],t[2],'hari',[1]])];
const L=[];for(const l in B){const b=B[l],g='b-'+l;L.push([l+'-k','='+l.toUpperCase(),b[0],'{n} kosakata '+b[1],g,K.slice(0,b[2])],[l+'-g','susun','Grammar '+b[1],'{n} pola grammar '+b[1],g,Q.slice(0,GR[l])]);for(const u of b[3])L.push([u[0],u[1],u[2],u[3],g,u[4]])}
/* ---------- hitungan dari kata yang sudah dipelajari ---------- */
const he=/^[\u4e00-\u9fff]{4}$/,sisi=s=>s.toLowerCase().split(/[ ,\/;(]+/);
function kumpul(A){/* A = [[bahasa, kata, arti, konsep, level]] */
 const v={},n={},s={zh:new Set,ja:new Set,ko:new Set},ar={},kon={},lv={},t=(k,b)=>{if(b)v[k]=(v[k]|0)+1},R=(k,w,r)=>t(k,r.test(w)),art=(l,a)=>{const o=ar[l]||(ar[l]={});o[a]=(o[a]|0)+1};
 for(const[l,w,i,c,q]of A){n[l]=(n[l]|0)+1;if(c)(kon[c]||(kon[c]=new Set)).add(l);lv[l+':'+q]=(lv[l+':'+q]|0)+1;const p=/^(der|die|das|le|la|el|o|a) /.exec(w);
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
 for(const l in n)v[l+'-k']=n[l];v['zh-1']=s.zh.size;v['ja-1']=s.ja.size;v['ko-2']=s.ko.size;
 const mn=(l,...a)=>Math.min(...a.map(x=>(ar[l]||{})[x]|0)),m3=(...a)=>Math.min(...a.map(x=>n[x]|0));
 v['de-1']=mn('de','der','die','das');v['fr-2']=mn('fr','le','la');v['es-2']=mn('es','el','la');v['pt-2']=mn('pt','o','a');
 v['x-cjk']=m3('zh','ja','ko');v['x-ger']=m3('en','nl','de');v['x-rom']=m3('fr','es','pt');
 const ak={};for(const l in n){const a={zh:'han',ja:'kana',ko:'hangul',ru:'kiril',ar:'arab'}[l]||'latin';ak[a]=Math.max(ak[a]|0,n[l])}v['x-aks']=Object.keys(ak).filter(a=>ak[a]>=20).length;
 let x=0;for(const c in kon)x=Math.max(x,kon[c].size);v['x-kon']=x;v._lv=lv;return v}
return{DF:[...U,...X,...L,...H],T,B,kumpul}})();
