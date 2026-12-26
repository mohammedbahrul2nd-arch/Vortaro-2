/* Vortaro — ramah pemula: bahasa pilihan didahulukan, urutan kata baru, dan pengenalan huruf (ko ru ar). Dimuat sebelum app.js. */
/* ---------- 1. Bahasa yang sedang dipelajari (dari filter flashcard). [] = semua / belum memilih ---------- */
function aktifLg(){try{const a=[...new Set((S.o.ff||[]).concat(S.o.deck=='g'?S.o.gff||[]:[]).map(x=>String(x).split(':')[0]))];return a.length>=D.L.length?[]:a}catch(e){return[]}}
/* daftar bahasa: yang dipelajari dulu, urutan lain tetap */
function lgDulu(list,kode){const a=aktifLg();if(!a.length)return list;const f=kode||(x=>x[0]);return list.filter(x=>a.includes(f(x))).concat(list.filter(x=>!a.includes(f(x))))}

/* ---------- 2. Urutan kata baru untuk pemula ----------
   Hanya urutan KEMUNCULAN kartu baru. Data, ID kartu, dan jadwal tidak berubah. Kata di luar daftar ini menyusul dengan urutan lama.
   Berlaku untuk bahasa baru; S.o.udh = 'semua' menerapkannya ke bahasa lama juga, 'off' mematikannya. */
/* «Tolong / pasti» berisi kata «pasti» (обязательно, 꼭, mutlaka, siguraduhin) di bahasa ini: tidak ikut didahulukan */
const UD_LEWAT={ru:['O:tolong'],ko:['O:tolong'],tr:['O:tolong'],tl:['O:tolong']};
const UD_BARU=['fr','es','ko','ru','tr','tl','pt','ar'];
const UD_KATA=`O:halo|O:terima kasih|O:ya|O:tidak|O:saya|O:maaf|O:kamu|O:ini|O:apa|N:air|N:nama|V:makan|O:selamat pagi|O:itu|O:tolong|V:minum|O:di mana|A:baik|O:sama-sama|N:toilet|
O:apa kabar?|O:nama saya|O:bukan|O:tidak mau|O:ini adalah|O:inilah|O:benda ini|O:benda itu|O:benda di sana|O:ini feminin|O:aku|O:dia perempuan|O:kamu perempuan|O:mereka perempuan|O:kami saja|O:si|O:si nama orang|O:penanda jamak|O:apakah?|O:minta tolong|O:ya sopan|N:orang indonesia|O:halo di telepon|
O:satu|O:dua|O:tiga|O:selamat tinggal|O:anda|V:pergi|N:rumah|O:siapa|O:sampai jumpa|V:adalah|N:orang|N:teman|O:di sini|V:ingin|O:berapa|N:nasi|O:empat|O:lima|V:datang|N:ibu|
O:apa?|O:di mana?|O:ke mana|O:berapa banyak|O:jenis apa|O:yang seperti apa|O:milik siapa|O:berapa umur|O:tahun|O:jam berapa|O:pukul|O:sampai besok|O:dah|O:jangan|O:tidak boleh|O:perlu|V:ada|O:lebih|O:di dekat|O:dari seseorang|O:di permukaan|O:di rumah seseorang|O:miliknya laki-laki|O:milik kalian|O:milik saya|O:milikmu|O:sedangkan|O:seperti ini|O:sini|O:di sebelah|O:satu orang|O:dua orang|O:dua kali|O:tanggal berapa|N:nama hari|N:hal atau benda|N:adik|O:akan|O:awal|A:sedikit|O:ia|O:orang|O:wahai|
N:ayah|O:selamat malam|A:besar|A:kecil|O:hari ini|V:tidur|O:enam|O:tujuh|V:mempunyai|V:punya|N:uang|A:enak|O:kapan|N:sekolah|O:delapan|O:sembilan|O:sepuluh|O:permisi|V:bernama|O:dia|
N:kopi|N:teh|V:suka|O:besok|O:kami|V:melihat|N:hari|A:mahal|A:murah|O:kemarin|N:anak|V:tahu|V:mengerti|O:sekarang|N:buku|V:membeli|O:mereka|N:restoran|A:panas|A:dingin|
O:mengapa|O:bagaimana|N:roti|V:bisa|N:jalan|V:berbicara|O:silakan|N:jam|O:selamat siang|N:toko|N:keluarga|O:sangat|O:sedikit|O:banyak|V:bekerja|N:pekerjaan|O:dan|O:dengan|O:tetapi|O:atau|
A:cantik|A:baru|N:kamar|V:tinggal|N:hotel|V:membayar|N:pasar|N:telepon|N:ponsel|V:membaca|V:menulis|V:mendengar|V:belajar|N:bahasa|N:kata|O:juga|O:semua|N:kanan|N:kiri|O:lurus|N:mobil|
N:bus|N:kereta|N:stasiun|N:bandara|N:tiket|N:taksi|N:guru|N:siswa|N:murid|N:dokter|N:rumah sakit|N:obat|A:sakit|N:lapar|N:haus|A:lelah|A:senang|A:bahagia|A:sedih|N:pagi|
N:siang|N:malam|N:petang|N:minggu|N:bulan|N:tahun|N:waktu|O:nanti|O:sudah|O:lagi|O:selalu|O:sering|O:kadang-kadang|O:tidak pernah|N:pria|N:wanita|N:kakak laki-laki|N:kakak perempuan|N:adik laki-laki|N:adik perempuan|
N:saudara laki-laki|N:saudara perempuan|N:suami|N:istri|N:anak laki-laki|N:anak perempuan|N:kakek|N:nenek|N:orang tua|N:daging|N:ikan|N:ayam|N:telur|N:sayur|N:buah|N:susu|N:gula|N:garam|N:sup|N:apel|N:pisang|
N:sarapan|N:makan siang|N:makan malam|N:makanan|N:minuman|N:piring|N:gelas|N:sendok|N:pisau|N:meja|N:kursi|N:pintu|N:jendela|N:tempat tidur|N:dapur|N:kamar mandi|N:kunci|N:tas|N:pakaian|N:sepatu|N:kemeja|N:celana|N:topi|N:payung|
A:putih|A:hitam|A:merah|A:biru|A:hijau|A:kuning|N:warna|N:matahari|N:hujan|V:turun hujan|N:cuaca|N:angin|N:salju|N:laut|N:gunung|N:pohon|N:bunga|N:anjing|N:kucing|N:burung|
V:duduk|V:berdiri|V:berjalan|V:berlari|V:bangun|V:masuk|V:keluar|V:pulang|V:kembali|V:menunggu|V:membuka|V:menutup|V:memberi|V:mengambil|V:membawa|V:mencari|V:bertanya|V:menjawab|V:berkata|V:membantu|V:mulai|V:harus|V:boleh|V:mandi|V:memasak|V:mencuci|V:bermain|V:menonton|V:mendengarkan|V:bertemu|V:mencintai|
A:tinggi|A:rendah|A:panjang|A:pendek|A:lama|A:tua|A:muda|A:mudah|A:sulit|A:cepat|A:lambat|A:bersih|A:penting|A:benar|A:salah|A:sibuk|A:sama|O:dekat|O:jauh|O:di sana|O:di atas|O:di bawah|O:di dalam|O:di luar|O:di depan|O:di belakang|O:di|O:ke|O:dari|O:untuk|O:karena|
N:kepala|N:mata|N:telinga|N:hidung|N:mulut|N:tangan|N:kaki|N:perut|N:gigi|N:rambut|N:kota|N:negara|N:desa|N:kantor|N:bank|N:apotek|N:taman|N:perpustakaan|N:supermarket|N:kelas|N:universitas|N:komputer|N:televisi|N:film|N:musik|N:lagu|N:foto|N:kertas|N:pulpen|N:pensil|N:alamat|N:nomor|N:harga|N:pertanyaan|N:ujian|N:hobi|N:olahraga|N:ulang tahun|N:hadiah|
N:senin|N:selasa|N:rabu|N:kamis|N:jumat|N:sabtu|N:hari minggu|O:sebelas|O:dua belas|O:dua puluh|O:nol|O:seratus|O:seribu`.replace(/\n/g,'').split('|');
let UD_R=null;const udRank=b=>{if(!UD_R)UD_R=new Map(UD_KATA.map((k,i)=>[k,i]));const r=UD_R.get(b);return r===undefined?1e6:r};
/* kartu yang baru saja tampil: dipakai agar bahasa bergantian dan konsepnya tidak langsung berulang */
let udBaru=[];
/* 9.6.0 porsi bahasa: S.o.pb={bahasa:1|2|4} (tak ada = 2). S.o.udc={d:hari,v:{},g:{}} = kartu baru hari ini per bahasa, S.o.udg = bahasa grammar baru terakhir. */
const udPorsi=l=>((S.o.pb||{})[l]|0)||2;
function udCatat(k,n){const d=fcDay(Date.now()),g=!!GK[k],l=g?GK[k][1]:lang(k);let c=S.o.udc;if(!c||c.d!==d)c=S.o.udc={d,v:{},g:{}};const m=g?c.g:c.v;m[l]=Math.max(0,(m[l]|0)+n);if(g&&n>0)S.o.udg=l}
/* pemilih giliran: porsi sama = bergantian; berbeda = bahasa yang paling tertinggal dari porsinya */
function udGiliran(ur,jenis){const c0=S.o.udc&&S.o.udc.d===fcDay(Date.now())?S.o.udc[jenis]||{}:{},beda=new Set(ur.map(udPorsi)).size>1,c={};let p=-1;ur.forEach(l=>c[l]=beda?c0[l]|0:0);
 return ada=>{let b=-1,s=1e9;for(let n=1;n<=ur.length;n++){const i=(p+n)%ur.length;if(!ada(i))continue;const v=beda?(c[ur[i]]+1)/udPorsi(ur[i]):n;if(v<s-1e-9){s=v;b=i}}if(b>=0){c[ur[b]]++;p=b}return b}}
function udGrammar(G){const by=new Map();for(const k of G){const l=GK[k][1];let a=by.get(l);if(!a)by.set(l,a=[]);a.push(k)}if(by.size<2)return G;
 const L=D.L.map(l=>l[0]).filter(l=>by.has(l)),ps=L.indexOf(S.o.udg),ur=L.slice(ps+1).concat(L.slice(0,ps+1)),A=ur.map(l=>by.get(l)),i=ur.map(()=>0),pilih=udGiliran(ur,'g'),V=[];for(let n=0;n<400;n++){const j=pilih(x=>i[x]<A[x].length);if(j<0)break;V.push(A[j][i[j]++])}
 A.forEach((a,j)=>{for(let q=i[j];q<a.length;q++)V.push(a[q])});return V}
function udUrut(N){const o=S.o;if(o.ord=='rand')return N;const G=[],by=new Map();
 for(const k of N){if(GK[k]){G.push(k);continue}const p=k.lastIndexOf('@'),L=k.slice(p+1,p+3);let a=by.get(L);if(!a)by.set(L,a=[]);a.push(k)}
 if(!by.size)return udGrammar(N);const m=o.udh||'baru';
 if(m!='off')by.forEach((a,L)=>{if(m=='semua'||UD_BARU.includes(L)){const w=a.map((k,i)=>[(UD_LEWAT[L]||[]).includes(base(k))?1e6:udRank(base(k)),i,k]);w.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);by.set(L,w.map(x=>x[2]))}});
 let V;if(by.size==1)V=[...by.values()][0];
 else{/* beberapa bahasa: bergiliran, dan konsep yang baru saja muncul di satu bahasa ditunda di bahasa lain supaya tidak tertukar */
  const akhir=o.fcn;if(akhir&&udBaru[udBaru.length-1]!=akhir){udBaru.push(akhir);if(udBaru.length>40)udBaru.shift()}
  const JD=Math.min(40,8*by.size),near=udBaru.map(k=>base(k)).slice(-JD),lgs=D.L.map(l=>l[0]).filter(l=>by.has(l)),sisa=[...by.keys()].filter(l=>!lgs.includes(l)),ps=lgs.indexOf(String(akhir||'').slice(String(akhir||'').lastIndexOf('@')+1).replace(/~\d+$/,'')),ur=lgs.slice(ps+1).concat(lgs.slice(0,ps+1),sisa),A=ur.map(l=>({a:by.get(l),i:0,d:new Set()}));V=[];let n=0;
  const beda=new Set(ur.map(udPorsi)).size>1,pilih=beda&&udGiliran(ur,'v'),maju=q=>{while(q.i<q.a.length&&q.d.has(q.i))q.i++;return q.i<q.a.length};
  while(n<400){let ada=0;const giliran=beda?[A[pilih(x=>maju(A[x]))]].filter(Boolean):A;for(const q of giliran){if(!maju(q))continue;ada=1;
    let j=q.i;for(let s=0;s<60&&j<q.a.length;j++){if(q.d.has(j))continue;s++;if(!near.includes(base(q.a[j])))break}
    if(j>=q.a.length||near.includes(base(q.a[j])))j=q.i;q.d.add(j);V.push(q.a[j]);n++;near.push(base(q.a[j]));if(near.length>JD)near.shift()}
   if(!ada)break}
  for(const q of A){const d=q.d,a=q.a;for(let i=0;i<a.length;i++)if(!d.has(i))V.push(a[i])}}
 return V.concat(udGrammar(G))}

/* ---------- 3. Pelajaran A0: isi huruf ko ru ar (ja zh di a0-isi.js) ---------- */
/* [huruf, bunyi, petunjuk, kata contoh, cara baca, arti] */
const HRF={
ko:{n:'Hangul (Korea)',s:'Hangul disusun per suku kata: konsonan + vokal, kadang ditutup konsonan lagi. Mulai dari vokal.',g:[
 ['Vokal dasar',[['ㅏ','a','seperti a pada «apa»','아이','ai','anak'],['ㅓ','eo','antara o dan e; mulut lebih terbuka','어머니','eomeoni','ibu'],['ㅗ','o','o bulat, seperti «toko»','오이','oi','mentimun'],['ㅜ','u','seperti u pada «buku»','우유','uyu','susu'],['ㅡ','eu','seperti e pada «emas», bibir ditarik ke samping','그','geu','itu'],['ㅣ','i','seperti i pada «ini»','이','i','ini; dua'],['ㅐ','ae','seperti e pada «bebek»','개','gae','anjing'],['ㅔ','e','sekarang dibaca sama dengan ㅐ','네','ne','ya']]],
 ['Konsonan dasar',[['ㄱ','g','g; di akhir suku kata menjadi k','가다','gada','pergi'],['ㄴ','n','n','나','na','aku'],['ㄷ','d','d; di akhir suku kata menjadi t','다리','dari','kaki; jembatan'],['ㄹ','r','r ringan; di akhir menjadi l','라면','ramyeon','mi instan'],['ㅁ','m','m','물','mul','air'],['ㅂ','b','b; di akhir suku kata menjadi p','밥','bap','nasi'],['ㅅ','s','s; sebelum ㅣ terdengar seperti «sy»','사람','saram','orang'],['ㅇ','ng','di awal suku kata tidak berbunyi; di akhir ng','방','bang','kamar'],['ㅈ','j','j','집','jip','rumah'],['ㅎ','h','h','하나','hana','satu']]],
 ['Vokal gabungan',[['ㅑ','ya','ㅏ ditambah satu garis','야구','yagu','bisbol'],['ㅕ','yeo','ㅓ ditambah satu garis','여자','yeoja','perempuan'],['ㅛ','yo','ㅗ ditambah satu garis','요리','yori','masakan'],['ㅠ','yu','ㅜ ditambah satu garis','유리','yuri','kaca'],['ㅘ','wa','ㅗ + ㅏ','과일','gwail','buah'],['ㅝ','wo','ㅜ + ㅓ','원','won','won (uang)'],['ㅟ','wi','ㅜ + ㅣ','귀','gwi','telinga'],['ㅢ','ui','ㅡ + ㅣ','의사','uisa','dokter'],['ㅚ','oe','dibaca seperti «we»','회사','hoesa','perusahaan']]],
 ['Konsonan kuat',[['ㅋ','k','k dengan hembusan napas','커피','keopi','kopi'],['ㅌ','t','t dengan hembusan napas','토요일','toyoil','Sabtu'],['ㅍ','p','p dengan hembusan napas','포도','podo','anggur'],['ㅊ','ch','c dengan hembusan napas','친구','chingu','teman'],['ㄲ','kk','k ditekan, tanpa hembusan','꼬리','kkori','ekor'],['ㄸ','tt','t ditekan, tanpa hembusan','딸','ttal','anak perempuan'],['ㅃ','pp','p ditekan, tanpa hembusan','빵','ppang','roti'],['ㅆ','ss','s ditekan','쌀','ssal','beras'],['ㅉ','jj','c ditekan, tanpa hembusan','짜다','jjada','asin']]],
 ['Membaca suku kata',[['가','ga','ㄱ + ㅏ','가방','gabang','tas'],['너','neo','ㄴ + ㅓ','너','neo','kamu'],['도','do','ㄷ + ㅗ (vokal di bawah)','도시','dosi','kota'],['무','mu','ㅁ + ㅜ (vokal di bawah)','나무','namu','pohon'],['한','han','ㅎ + ㅏ + ㄴ di bawah','한국','hanguk','Korea'],['밥','bap','ㅂ + ㅏ + ㅂ di bawah','밥','bap','nasi'],['집','jip','ㅈ + ㅣ + ㅂ di bawah','집','jip','rumah'],['공','gong','ㄱ + ㅗ + ㅇ di bawah','공','gong','bola']]]]},
ru:{n:'Kiril (Rusia)',s:'Ada 33 huruf. Sebagian sudah kamu kenal; hati-hati dengan yang bentuknya sama tetapi bunyinya lain.',g:[
 ['Mirip huruf Latin',[['А','a','sama seperti a','мама','mama','ibu'],['К','k','sama seperti k','кот','kot','kucing'],['М','m','sama seperti m','молоко','moloko','susu'],['О','o','o; tanpa tekanan terdengar seperti a','окно','okno','jendela'],['Т','t','sama seperti t','там','tam','di sana'],['Е','ye','«ye»; sesudah konsonan e','нет','nyet','tidak']]],
 ['Bentuk sama, bunyi beda',[['В','v','bukan b, melainkan v','вода','voda','air'],['Н','n','bukan h, melainkan n','нос','nos','hidung'],['Р','r','bukan p, melainkan r','рука','ruka','tangan'],['С','s','bukan c, melainkan s','суп','sup','sup'],['У','u','bukan y, melainkan u','утро','utro','pagi'],['Х','kh','bukan x, melainkan kh','хлеб','khleb','roti']]],
 ['Bentuk baru 1',[['Б','b','b','брат','brat','saudara laki-laki'],['Г','g','g','город','gorod','kota'],['Д','d','d','дом','dom','rumah'],['З','z','z','зима','zima','musim dingin'],['И','i','i','имя','imya','nama'],['Й','y','y pendek, seperti akhir «sepoi»','чай','chay','teh'],['Л','l','l','лампа','lampa','lampu'],['П','p','p','парк','park','taman'],['Ф','f','f','фото','foto','foto']]],
 ['Bentuk baru 2',[['Ж','zh','seperti s pada «vision» (Inggris)','жена','zhena','istri'],['Ц','ts','ts','цена','tsena','harga'],['Ч','ch','c pada «cari»','час','chas','jam'],['Ш','sh','sy pada «syarat», lidah agak ke belakang','школа','shkola','sekolah'],['Щ','shch','sy yang panjang dan lembut','борщ','borshch','sup bit']]],
 ['Vokal lain dan tanda',[['Ё','yo','selalu bertekanan','ёлка','yolka','pohon cemara'],['Ы','y','antara i dan u; tidak ada di Indonesia','сын','syn','putra'],['Э','e','e pada «enak»','это','eto','ini'],['Ю','yu','yu','юг','yug','selatan'],['Я','ya','ya','яблоко','yabloko','apel'],['Ь','tanda lunak','tidak berbunyi; melunakkan konsonan sebelumnya','день','den’','hari'],['Ъ','tanda keras','tidak berbunyi; memisahkan konsonan dan vokal','объект','ob”yekt','objek']]]]},
ar:{n:'Huruf Arab',s:'Ditulis dari kanan ke kiri dan bersambung. Bentuknya berubah di awal, tengah, dan akhir kata; titiknya tetap.',g:[
 ['Satu bentuk, beda titik',[['ا','a (panjang)','alif; tidak menyambung ke huruf sesudahnya','بَاب','bāb','pintu'],['ب','b','satu titik di bawah','بَيْت','bayt','rumah'],['ت','t','dua titik di atas','تُفَّاح','tuffāḥ','apel'],['ث','th','tiga titik di atas; th pada «think»','ثَلَاثَة','thalātha','tiga'],['ن','n','satu titik di atas','نَعَم','naʿam','ya'],['ي','y','dua titik di bawah; juga i panjang','يَد','yad','tangan']]],
 ['Jim dan kawan-kawan',[['ج','j','titik di tengah','جَدِيد','jadīd','baru'],['ح','ḥ','tanpa titik; h dari tenggorokan','حَلِيب','ḥalīb','susu'],['خ','kh','titik di atas; kh pada «akhir»','خُبْز','khubz','roti'],['د','d','tidak menyambung ke huruf sesudahnya','دَرْس','dars','pelajaran'],['ذ','dh','dal dengan titik; th pada «this»','هَذَا','hādhā','ini'],['ر','r','tidak menyambung ke huruf sesudahnya','رَجُل','rajul','pria'],['ز','z','ra dengan titik','زَيْت','zayt','minyak'],['و','w','tidak menyambung; juga u panjang','وَلَد','walad','anak laki-laki']]],
 ['Sin sampai zha',[['س','s','tiga gigi tanpa titik','سُوق','sūq','pasar'],['ش','sh','tiga titik; sy pada «syarat»','شَمْس','shams','matahari'],['ص','ṣ','s tebal','صَبَاح','ṣabāḥ','pagi'],['ض','ḍ','d tebal','أَرْض','arḍ','tanah'],['ط','ṭ','t tebal','طَعَام','ṭaʿām','makanan'],['ظ','ẓ','zh tebal','نَظِيف','naẓīf','bersih']]],
 ['Ain sampai kaf',[['ع','ʿ','suara dari tenggorokan, seperti ain','عَيْن','ʿayn','mata'],['غ','gh','gh, seperti berkumur','غُرْفَة','ghurfa','kamar'],['ف','f','satu titik di atas','فِيل','fīl','gajah'],['ق','q','dua titik; k dari pangkal lidah','قَلَم','qalam','pena'],['ك','k','k biasa','كِتَاب','kitāb','buku']]],
 ['Sisanya dan harakat',[['ل','l','l','لَيْل','layl','malam'],['م','m','m','مَاء','māʾ','air'],['ه','h','h biasa','هُوَ','huwa','dia (laki-laki)'],['ء','ʾ','hamzah: hentian sejenak','سَأَلَ','saʾala','dia bertanya'],['بَ','ba','fathah: garis di atas = a','بَحْر','baḥr','laut'],['بِ','bi','kasrah: garis di bawah = i','بِنْت','bint','anak perempuan'],['بُ','bu','dhammah: wau kecil di atas = u','بُن','bunn','biji kopi']]]]}};
const HR_PUTUS='ادذروزء';
const hrSt=L=>{const o=S.o.hrf||(S.o.hrf={});return o[L]||(o[L]={})};
const hrBeres=L=>HRF[L].g.filter((g,i)=>hrSt(L)[i]).length;
/* layar pelajaran: a0.js; isi ja zh: a0-isi.js; papan tulis: tulis.js */
/* tombol masuk: tab Grammar (selalu) dan bagian «Lanjutkan» di Kartu (selama belum tuntas) */
const hrTombol=L=>HRF[L]?`<button class=hrbk data-hrbuka=${L}><b>Pelajaran A0: huruf dan menulis</b><small>${esc(HRF[L].n)} · ${hrBeres(L)} dari ${HRF[L].g.length} pelajaran selesai</small></button>`:'';
/* disarankan hanya kepada yang belajar dari level paling dasar dan belum banyak hafal; yang sudah mahir tidak diganggu */
function hrPerlu(L){if(!HRF[L]||hrBeres(L)>=HRF[L].g.length)return false;if(hrBeres(L)||(S.o.hrp||{})[L])return true;const d=(typeof D!='undefined'&&D.L.find(x=>x[0]==L)||[])[4]||[],f=(S.o.ff||[]).filter(x=>x.startsWith(L+':'));if(d.length&&f.length&&!f.includes(L+':'+d[0]))return false;let n=0;for(const k in S.srs)if(k.endsWith('@'+L)&&S.srs[k].t==2&&++n>=40)return false;return true}
const hrSaran=()=>aktifLg().filter(hrPerlu).slice(0,2).map(hrTombol).join('');
