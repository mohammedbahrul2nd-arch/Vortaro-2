/* Vortaro — empat game untuk bahasa baru (fr es ko ru tr tl pt ar). Kerangka: games2.js (antrean, jadwal, tampilan).
   tk_ Tebak kata    : kosakata; dengar/baca → arti, arti → kata. Urutannya ikut udUrut (kata penting dulu).
   lk_ Lengkapi      : kalimat bawaan kartu grammar (GSB); pilihan salah diambil dari kunci lain di kartu yang sama.
   sk_ Susun kalimat : kata dari kalimat yang sama, diketuk berurutan.
   ak_ Angka         : angka dibuat fungsi G4ANG (diperiksa tools/cek_angka.py).
   Bahasa baru: tambah kodenya di G4L, warna ikon di ui.css, dan (untuk ak_) satu fungsi di G4ANG. Tidak ada data soal terpisah. */
const G4L=['fr','es','ko','ru','tr','tl','pt','ar'],G4NM={fr:'Prancis',es:'Spanyol (Meksiko)',ko:'Korea',ru:'Rusia',tr:'Turki',tl:'Tagalog',pt:'Portugis (Brasil)',ar:'Arab'};
const G4IC={fr:'le',es:'ñ',ko:'한',ru:'Я',tr:'ş',tl:'ng',pt:'ã',ar:'ع'};
const g4Hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const g4L=g=>g.slice(3);
const g4Lv=L=>{const l=(D.L.find(x=>x[0]==L)||[])[4]||[],n={};for(const c of D.C)for(const e of(c[3][L]||[]))n[e[3]]=(n[e[3]]|0)+1;return l.filter(v=>(n[v]|0)>=30)};
/* soal baru dibuka bertahap menurut urutan materi: hanya N soal baru terdepan yang bisa keluar, sisanya menunggu */
function g4Buka(a,N){const o=[];let n=0;for(const x of a){const c=S.gg[x.k];if(c&&c.t)o.push(x);else if(n<N){n++;o.push(x)}}return o}
const g4Hint=x=>`<div class=gxnote>${x}</div>`;

/* ---------- 1. Tebak kata ---------- */
const g4K={};
function g4Kata(L){if(g4K[L])return g4K[L];const ks=[],m=new Map();for(const c of D.C){const es=c[3][L];if(!es||!es.length)continue;const e=es[0],k=c[0]+'@'+L;ks.push(k);m.set(k,{k0:k,w:e[0],r:e[1]||'',pos:c[1],id:c[2],lv:e[3],b:c[0]})}
 const u=ks.map((k,i)=>[typeof udRank=='function'?udRank(m.get(k).b):1e6,i,k]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).map(x=>m.get(x[2]));return g4K[L]=u}
const g4Gl=s=>String(s).toLowerCase().replace(/\([^)]*\)/g,' ').split(/\s*[\/,;~]\s*/).map(x=>x.trim()).filter(Boolean);
const g4Sg=(a,b)=>{const A=new Set(g4Gl(a).flatMap(x=>[x,...x.split(' ')]).filter(x=>x.length>3||g4Gl(a).includes(x)));return g4Gl(b).some(x=>A.has(x)||x.split(' ').some(y=>y.length>3&&A.has(y)))};
const g4Id=s=>String(s).replace(/~.*/,'').replace(/\s*\([^)]*\)\s*$/,'')||String(s);
const TKM={d:'Dengar → arti',a:'Baca → arti',w:'Arti → kata'};
function tkCells(L){return o=>{const A=g4Kata(L).filter(x=>!(o.lvs||[]).length||o.lvs.includes(x.lv)),out=[];for(const x of A)for(const m of o.modes)out.push({k:`tk|${L}|${m}|${x.b}`,x,m,lv:x.lv});return g4Buka(out,24)}}
function tkMake(L){return c=>{const {x,m}=c,A=g4Kata(L),i=A.indexOf(x),dk=A.filter((y,j)=>y!==x&&y.pos==x.pos&&y.lv==x.lv&&Math.abs(j-i)<60&&y.w!=x.w&&!g4Sg(x.id,y.id)),jauh=A.filter(y=>y!==x&&y.pos==x.pos&&y.w!=x.w&&!g4Sg(x.id,y.id)),pick=[];
 for(const y of gxShuf(dk).concat(gxShuf(jauh))){if(pick.length>=3)break;if(pick.some(z=>z.w==y.w||g4Sg(z.id,y.id)))continue;pick.push(y)}
 if(pick.length<2)return null;const kata=m=='w',dengar=m=='d'&&typeof canSay=='function'&&canSay()&&!vgNoVoice(L),f=y=>kata?y.w:g4Id(y.id);
 return{g:'tk_'+L,k:c.k,L,cell:x.lv+' · '+TKM[m],parts:[dengar?'':kata?g4Id(x.id):x.w],asing:!kata,tr:'',atas:dengar?`<div class=vgp><button class=vgplay data-a=ggxsay data-k="${esc(x.w)}" aria-label="Putar ulang">🔊</button><small>Dengarkan, lalu pilih artinya.</small></div>`:'',putar:dengar?x.w:'',
  blanks:[{lab:kata?'Pilih kata yang tepat':'Pilih artinya',opts:gxShuf([x,...pick]).map(f),ok:[f(x)],asing:kata}],fullTxt:x.w,expl:(x.r?`<span class=gxpy>${esc(x.r)}</span><br>`:'')+esc(x.id)}}}

/* ---------- 2. Lengkapi kalimat ----------
   Pilihan salah harus benar-benar salah. Bawaan: hanya kunci yang ARTInya berbeda (kolom sorotan Indonesia).
   aman : kartu perubahan bentuk (harmoni vokal, kesesuaian, konjugasi): bentuk lain di kartu itu selalu salah, artinya boleh sama.
   ekstra: pengecoh tambahan untuk kartu berkunci tunggal. lewat: kartu yang pilihannya mudah punya dua jawaban benar.
   setara: pasangan yang sama-sama bisa dipakai; tidak pernah ditawarkan bersama. Kecocokan judul memakai awalan judul kartu. */
const G4ATUR={
ko:{aman:['N이에요','N입니다','은/는','이/가:','을/를','-아요','-ㅂ니다','-았어요','-(으)ㄹ 거','-아서','-(으)면','-(으)ㄹ 수','-(으)세요','N이/가 아니'],
 ekstra:{'(으)로: dengan':['하고','보다'],'-기로 하다':['지 않았어요','고 싶어요'],'-지 말다':['고 싶어요','지 않아요'],'-고 있다':['고 싶어요','지 않아요'],'-고 나서':['지만','기 전에'],'N 동안':['마다','부터'],'-네요':['지 않아요','고 싶어요'],'-지요':['지 않아요','고 싶어요'],'N마다':['까지','처럼'],'-게 되다':['지 않아요','고 싶어요'],'-다가':['기 전에','지만'],'을/를':['에','에서'],'은/는':['에서','의'],'이/가:':['을','를'],'에:':['에서','의'],'에서:':['에','을'],'도:':['만','의'],'만:':['도','의'],'하고':['도','만'],'의 dan':['를','도'],'안:':['못','잘'],'-지 않다':['고 싶어요','고 싶지 않아요'],'-(으)ㄹ 거':['수 있어요','고 싶어요'],'-고:':['지만','면'],'-지만':['고','면'],'-(으)면':['지만','고'],'N 주세요':['있어요','예요'],'Jam:':['분','월'],'N이/가 있다':['예요']},
 lewat:['-(으)면 큰일','-는, -(으)ㄴ','-(으)시-','-아/어 드리다','어울리다','부터'],setara:['겠습니다|겠어요','있어요|계세요','으면 좋겠어요|았으면 좋겠어요|었으면 좋겠어요','는 것|는 게|는 걸','에게|한테|께','줄 몰라요|줄 모르세요','처럼|만큼','기 좋아요|기 편해요|기 쉬워요','기 힘들어요|기 어려워요|기 불편해요','이 아니에요|이 아닙니다|가 아니에요|가 아닙니다','있어요|있습니다','없어요|없습니다','아래에 있어요|밑에 있어요','하고|와|과','제|내|의','누구|누가','어느|어디|무슨|뭐','개|권|병|장|잔','지 않아요|지 않습니다|지 않았어요','지 못해요|지 못했어요','안|못 … 지','이 아닙니다|입니다']},
ru:{lewat:['приехать, уехать','нести','свой'],aman:['Gender','Jamak','Posesif','Kata sifat: ','Ini/itu','Konjugasi','Kata kerja -ся','Kala lampau','Kala depan','Imperatif','хотеть','Akusatif','в / на + akusatif','в / на + prep','о + prep','Genitif','у меня','Instrumental','Jam:','Hari dan','Anak'],
 ekstra:{'можно:':['нельзя','надо'],'нельзя:':['можно','нужно'],'надо, нужно':['можно','нельзя'],'по + datif':['в','на','о'],'в / на + akusatif':['из','у'],'это, вот':['Где']},
 setara:['перестал|закончил|кончает|кончите','его|её','ем|ём','ет|ёт','ешь|ёшь','ете|ёте','и|ите|йте','и|те','идёшь|едешь','идёт|ездит|едет','едем|ходим|идём','идут|едут','приехал|ездил|пришли','пойду|езжу','а|но','у неё есть|у него есть','по-английски|английский язык','сделал|прочитала','о|об|обо','он|оно','в|во','нет|не','это|вот','купил|приготовил']},
tr:{lewat:['hem …'],aman:['Harmoni','Perubahan','Jamak','«Adalah»','değil','mi / mı','Akusatif','Datif','Lokatif','Ablatif','Milik','Frasa','Şimdiki','Geniş','Lampau','idi','Gelecek','Perintah','İstek','-mek istemek','-mek için','-meden','ile /','ile, ','-li /','Sifat -ki'],
 ekstra:{'-im var / yok':['değil'],'N için':['ile','kadar'],'N kadar':['için','ile'],'-e kadar':['için','sonra'],'angka + kadar':['için','önce'],'var / yok':['değil']},setara:['mutlaka|kesinlikle','belki|galiba','demin|az önce','yakında|birazdan','me|meyin','ma|mayın','burası|burada','orası|orada','bu|bunlar','o|onlar','şu|şunlar|o','daha|den daha|dan daha','her zaman|her gün|sık sık|genellikle']},
tl:{aman:['ang dan si','ng dan ni','sa dan kay','Verba -um-','Verba mag-','Verba ma-','Aspek'],
 ekstra:{'na:':['pa','hindi pa'],'pa:':['na','hindi na'],'hindi pa:':['hindi na','huwag'],'hindi na:':['hindi pa','huwag'],'rin / din':['lang','muna'],'lang:':['rin','muna'],'muna:':['lang','rin'],'kung:':['dahil','pero'],'nang + sifat':['ng','ang'],'nang: ketika':['dahil','pero'],'V nang V':['ng','at'],'ay:':['ng','sa'],'mga:':['ng','sa'],'hindi':['Huwag','Wala']},lewat:['maka- / makapag-','kasing- / magkasing-','Verba -in','Perintah','po, opo','Kata sifat ma-','Penghubung'],
 setara:['puwede|maaari','pampa|pang','nag|nag-','ang|ang mga|sina','si|sina|ang mga','ng|ng mga|nina','ni|nina','kay|kina','ikaw|ka','roon|nandoon|doon','riyan|nandiyan|roon|iyan','may|mayroon','walang|wala','kailangan|dapat','kahapon|kanina','rin|din','dahil|kasi','bukas|sa','pero|at']},
pt:{ekstra:{'quando:':['enquanto','porque'],'enquanto:':['quando','porque']},aman:['ser: identitas','estar: keadaan','ser atau','ter:','ficar','Artikel','Jamak','Kesesuaian','Gabungan','Kata tunjuk','Posesif','Presente','Verba tak','ir + inf','estar + ger','Pretérito','acabar','poder','ter que','gostar','Refleksif','muito','Jam dan'],
 lewat:['quando, enquanto','Imperativo'],setara:['queria|gostaria de','queríamos|gostaríamos de','ainda não tinha|nunca tinha','me|para mim','te|para você','lhe|para ele|para ela|para você','todos|cada','todas|cada','calmamente|lentamente','né|não é','é|está','são|estão','tem|há','fica|ficou','ficam|ficaram','o|um','a|uma','as|umas','os|uns','no|pelo|ao','na|pela|à','nas|pelas','este|esse','esta|essa','estes|esses','estas|essas','isto|isso','posso|consigo|sei|conheço','pode|consegue|sabe|conhece','podem|conseguem|sabem','podemos|conseguimos','temos que|precisamos','tem que|precisa|precisa de|deve','tenho que|preciso|preciso de','têm que|precisam|precisam de|devem','em|na frente da','a gente|nós','o senhor|a senhora','às|são|é','em|no|na|ao','então|por isso|porque','seu|dele|sua|dela']},
ar:{aman:['الَّذِي','Gender','Kata tunjuk','لَيْسَ','لَا، مَا','أُرِيدُ'],ekstra:{'قَبْلَ (':['بَعْدَ','بَعْدَ أَنْ'],'بَعْدَ (':['قَبْلَ','قَبْلَ أَنْ'],'إِلَّا:':['مَعَ','مِنْ'],'لَا … إِلَّا':['مَعَ','فِي'],'الثَّالِثَةُ إِلَّا':['مَعَ','بَعْدَ'],'هَلْ':['مَا','أَيْنَ']},
 setara:['بِبُطْءٍ|بِهُدُوءٍ','لَسْتَ|لَسْتِ','لَا|مَا','لَا|لَمْ','هُنَاكَ|يُوجَدُ|تُوجَدُ','لَيْسَ هُنَاكَ|لَا يُوجَدُ|لَا تُوجَدُ','عِنْدَهُ|لَهُ|مَعَهُ','عِنْدَهَا|لَهَا','عِنْدِي|لِي|مَعِي','عِنْدَنَا|لَنَا','عِنْدَكَ|مَعَكِ|عِنْدَكُمْ','هَذَا|ذَلِكَ','هَذِهِ|تِلْكَ','مِنْ|مِنَ','فَوْقَ|عَلَى','أَنْتَ|أَنْتِ','ثُمَّ|أَوْ','ذَكِيٌّ|قَدِيمَةٌ','لِأَنَّ|لِأَنَّهُ','فِي|عَلَى','مَعَ|بِجَانِبِ','يَوْمَ|يَوْمُ']},
fr:{ekstra:{'y: ':['en','le'],'en: itu':['y','les'],'ne … plus':['… jamais','… rien','… pas encore'],'ne … jamais':['… plus','… personne','… pas encore'],'ne … pas encore':['… plus','… jamais'],'il y a + waktu':['dans','pendant'],'pendant:':['dans','il y a'],'dans + waktu':['il y a','pendant'],'en + waktu':['il y a','depuis']},aman:['Relatif qui','être','avoir','aller','Futur proche','vouloir','faire','savoir','Artikel tak tentu','Artikel tentu','Artikel partitif','Kontraksi','Kesesuaian','Posesif','Demonstratif','Menyatakan jam','Tanggal','à, en','quel'],
 setara:['doucement|calmement|lentement','veux|voudrais|peux','belle|jolie|bon','petit|jeune','elle|lui|eux|elles','sur|au-dessus du|dans','à côté de|près de|devant','un|le','peut|doit','du|de|de la|de l’eau','ce|cet','il est|elle est|c’est','an|année|ans','mon|ton|son','ma|ta|sa','mes|tes|ses','midi|minuit','le|l’hôtel','aime|adore|préfère','aimes|adores|préfères']},
es:{lewat:['cuando, mientras'],aman:['ser: ','estar: ','Artikel','gustar','ir: ','ir a','tener','ser atau','Kata ganti milik','Kata tunjuk','Jam &','Gabungan','muy vs','creo que','estar + ger'],
 ekstra:{'hace + waktu: yang':['desde','en'],'desde:':['hasta','durante'],'hasta:':['desde','durante'],'durante:':['desde','hasta'],'hay':['está','es'],'Gabungan':['el'],'para + inf':['por','de']},
 setara:['por eso|entonces|así que','siga|vaya','encanta|interesa','encantan|interesan','hay que|tengo que','hay que|tenemos que','hay que|tienes que','hay que|tiene que','hay que|tienen que','hay que|tuve que','es|está','son|están','soy|estoy','eres|estás','somos|estamos','el|un|él','la|una','este|ese|aquel','esta|esa|aquella','estos|esos|aquellos','estas|esas|aquellas','en|sobre|dentro de|encima del','al lado del|junto a|cerca del','delante del|frente al','debes|puedes|quieres','deben|pueden','debemos|podemos','creo que|pienso que','creemos que|pensamos que','crees que|piensa que','llueve|está lloviendo','ahí|allí|allá|aquel','aquí|acá','muy|muchísimo','sabemos|conocemos','sé|conozco|conocer','mi|tu|su','mis|tus|sus','esto|eso|aquello','hoy|mañana|ahora','siempre|muchas veces|todos los días','hace|está','voy|voy a','también|tampoco','no quiero|no puedo|no tengo|no sé|no entiendo|no soy','no come|no habla|no es|no está','lo|la|los|las']}};
/* orang yang gendernya tidak terlihat: kedua bentuk benar */
const G4GEN={ru:[/(^|[\s«])(я|ты)(?![\p{L}])/iu,['л|ла','болен|больна','рад|рада','должен|должна','готов|готова','занят|занята']],fr:[/(^|\s)(je|tu|j’|moi|toi)/i,['grand|grande','petit|petite','content|contente','heureux|heureuse']],pt:[/(^|\s)(eu|você|estou|sou)\b/i,['cansado|cansada','atrasado|atrasada']],ar:[/(^|\s)(أَنَا|أَنْتَ|أَنْتِ)/,['طَبِيبٌ|طَبِيبَةٌ']]};
const g4Raw=s=>s.replace(/#\d+/g,'').trim(),g4Low=s=>g4Raw(s).toLocaleLowerCase();
function g4Set(L,a,b,f){a=g4Low(a);b=g4Low(b);if(a==b)return true;const R=G4ATUR[L]||{},c=l=>l.some(s=>{const p=s.split('|');return p.includes(a)&&p.includes(b)});if(c(R.setara||[]))return true;
 const G=G4GEN[L];if(G&&G[0].test(f)&&c(G[1]))return true;
 if(L=='tr'){const p=[a,b].sort((x,y)=>x.length-y.length);if(/l[ae]r$/.test(p[1])&&(p[1]==p[0]+p[1].slice(-3)||/^[iıuü]?yor/.test(p[0])&&/yorlar$/.test(p[1])))return true}
 if(L=='tl'&&(a.endsWith(b)||b.endsWith(a)))return true;
 /* satu termuat utuh di yang lain (gosto de / gosto da; el lunes / lunes) */
 if(L!='ko'&&L!='tr'&&(' '+a+' ').includes(' '+b+' ')||L!='ko'&&L!='tr'&&(' '+b+' ').includes(' '+a+' '))return true;
 if(L=='pt'&&/^gost/.test(a)&&a.split(' ')[0]==b.split(' ')[0])return true;return false}
/* potong kalimat menurut kunci: {p:[potongan kalimat], t:'L'/'R' menempel} */
function g4Potong(f,k,L){const R=[];let dari=0;for(const s0 of String(k).split(/\s*…\s*/)){const m=/^(.*?)(?:#(\d+))?$/.exec(s0.trim()),s=m[1];if(!s)return null;let i=-1;
  if(m[2]){for(let n=+m[2],p=0;n>0;n--){i=f.indexOf(s,p);if(i<0)return null;p=i+1}}
  else if(L=='fr'||L=='es'){const r=new RegExp('(?<![\\p{L}\\p{N}])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','iu').exec(f.slice(dari));i=r?r.index+dari:-1}
  else i=f.indexOf(s,dari);
  if(i<0)return null;R.push([i,i+s.length]);dari=i+s.length}
 for(let i=1;i<R.length;i++)if(R[i][0]<R[i-1][1])return null;
 const hf=c=>!!c&&/[\p{L}\p{M}]/u.test(c),t=R.map(r=>(hf(f[r[0]-1])?'L':'')+(hf(f[r[1]])?'R':'')).join('/');return{R,t}}
const g4C={};
function g4Kal(L){const n=Object.keys(GSB).length;if(g4C[L]&&g4C[L].n==n)return g4C[L].a;const a=[],T=G4ATUR[L]||{},kena=(l,j)=>(l||[]).some(x=>j.startsWith(x));
 D.G.filter(g=>g[1]==L&&GSB[g[0]]).forEach((g,gi)=>{const j=String(g[4]||''),aman=kena(T.aman,j),lewat=kena(T.lewat,j),ek=Object.keys(T.ekstra||{}).filter(x=>j.startsWith(x)).flatMap(x=>T.ekstra[x]);
  const rows=GSB[g[0]].map(x=>{const q=g4Potong(x[0],x[3],L);return q&&{f:x[0],r:x[1]||'',i:x[2]||'',s:x[3],hl:String(x[4]||'-').split('//')[0].replace(/#\d+/g,'').trim().toLowerCase(),q,g,lv:g[2],h:g4Hash(x[0])}}).filter(Boolean),pool=[];
  for(const r of rows)if(!pool.some(p=>g4Low(p.s)==g4Low(r.s)&&p.q.t==r.q.t))pool.push(r);
  for(const r of rows){r.d=lewat?[]:pool.filter(p=>p.q.t==r.q.t&&!g4Set(L,p.s,r.s,r.f)&&(aman||p.hl!=r.hl)&&!(L=='tl'&&r.hl=='-'&&p.hl=='sedang')).map(p=>g4Raw(p.s)).concat(ek.map(e=>e[0]!='…'?r.s.includes('…')?'':e:/^n[e’'] … /i.test(r.s)?r.s.split('…')[0]+e:'').filter(e=>e&&!g4Set(L,e,r.s,r.f)));
   r.d=[...new Set(r.d.map(x=>g4Besar(x,r.s,L)))].filter(x=>g4Low(x)!=g4Low(r.s));a.push(r)}});
 g4C[L]={n,a};return a}
function g4Besar(x,s,L){const l=L=='tr'?'tr':'en',b=s[0]!=s[0].toLocaleLowerCase(l);return b?x[0].toLocaleUpperCase(l)+x.slice(1):/^[A-ZÀ-ÞА-ЯÇĞİÖŞÜ]/.test(x)?x[0].toLocaleLowerCase(l)+x.slice(1):x}
function lkCells(L){return o=>g4Buka(g4Kal(L).filter(r=>r.d.length&&(!(o.lvs||[]).length||o.lvs.includes(r.lv))).map(r=>({k:`lk|${L}|${r.h}`,r,lv:r.lv})),30)}
function g4Jelas(r){const g=r.g;return`${r.r?`<span class=gxpy>${esc(r.r)}</span><br>`:''}${esc(r.i)}${g?`<br><small>📘 <b>${esc(g[4])}</b>${g[5]?' — '+esc(g[5]):''}</small>`:r.x?`<br><small><b>${esc(r.x.w)}</b> = ${esc(r.x.id)}</small>`:''}`}
function lkMake(L){return c=>{const r=c.r,f=r.f,R=r.q.R,p=[f.slice(0,R[0][0]),0],ts=r.q.t.split('/');for(let i=0;i<R.length;i++){if(i)p.push('＿＿');p.push(f.slice(R[i][1],i+1<R.length?R[i+1][0]:undefined))}
 const ok=g4Raw(r.s),pre=/^L/.test(ts[0])?'-':'',suf=/R$/.test(ts[ts.length-1])?'-':'';
 return{g:'lk_'+L,k:c.k,L,cell:r.lv+' · Lengkapi kalimat',parts:p,asing:true,tr:r.i,blanks:[{lab:R.length>1?'Pilih pasangan yang tepat':'Pilih yang tepat',opts:gxShuf([ok,...gxShuf(r.d).slice(0,3)]),ok:[ok],asing:true,lbl:v=>pre+v+suf,isi:R.length>1?v=>v.split('…')[0].trim():null}],fullTxt:f,expl:g4Jelas(r)}}}

/* ---------- 3. Susun kalimat ---------- */
const SKBEBAS=new Set(['ko','ru','tr','tl']),skBersih=s=>s.replace(/^[«"“¿¡(]+|[.,!?;:؟،؛»"”)…]+$/g,'');
function skTok(f){const t=f.trim().split(/\s+/).map(skBersih).filter(Boolean);return t.length>=3&&t.length<=7&&t.every(x=>/[\p{L}\p{N}]/u.test(x))&&new Set(t).size>2?t:null}
function skCells(L){return o=>g4Buka(g4Kal(L).filter(r=>(r.sk===undefined?r.sk=skTok(r.f):r.sk)&&(!(o.lvs||[]).length||o.lvs.includes(r.lv))).map(r=>({k:`sk|${L}|${r.h}`,r,lv:r.lv})),30)}
function skMake(L){return c=>{const r=c.r,t=r.sk;let a=gxShuf(t);for(let i=0;i<5&&a.join(' ')==t.join(' ');i++)a=gxShuf(t);if(a.join(' ')==t.join(' '))a=t.slice().reverse();
 const q={g:'sk_'+L,k:c.k,L,cell:r.lv+' · Susun kalimat',parts:[],asing:true,tr:r.i,blanks:[{opts:[],ok:['x']}],kata:a,urut:[],fullTxt:r.f,expl:g4Jelas(r)};
 q.skor=()=>q.urut.map(i=>a[i]).join(' ')==t.join(' ')?3:SKBEBAS.has(L)?2:1;q.sebagian='◐ Urutanmu berbeda dari contoh';q.expl2=SKBEBAS.has(L)?'Urutan kata di bahasa ini agak bebas, jadi susunanmu bisa saja dipahami. Bandingkan dengan contoh: ini urutan yang paling lazim.':'';
 q.papan=res=>`<div class=skb lang=${L}${L=='ar'?' dir=rtl':''} aria-label="Susunanmu">${q.urut.length?q.urut.map((i,n)=>`<button class="gxo${res&&a[i]!=t[n]?' bad':res?' ok':''}" data-a=ggxsusun data-v=x data-k=${n}${res?' disabled':''}>${esc(a[i])}</button>`).join(''):'<small lang=id dir=ltr>Ketuk kata di bawah secara berurutan.</small>'}</div>`+(res?'':`<div class=skb2 lang=${L}${L=='ar'?' dir=rtl':''}>${a.map((w,i)=>`<button class=gxo data-a=ggxsusun data-v=t data-k=${i}${q.urut.includes(i)?' disabled':''}>${esc(w)}</button>`).join('')}</div>`);
 q.act=(x,k)=>{if(x=='t'){if(!q.urut.includes(+k))q.urut.push(+k)}else q.urut.splice(+k,1);if(q.urut.length==a.length)gxFinish()};return q}}

/* ---------- 4. Angka ---------- */
const G4ANG={
ko(n,m){if(m=='n'){const s=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉'],p=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];return n>0&&n<100?p[n/10|0]+s[n%10]:''}
 if(!n)return'영';const s=['','일','이','삼','사','오','육','칠','팔','구'];let o='';[[1000,'천'],[100,'백'],[10,'십']].forEach(([v,w])=>{const d=(n/v|0)%10;if(d)o+=(d>1?s[d]:'')+w});return o+s[n%10]},
ru(n){const s='ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' '),p='  двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто'.split(' '),h=' сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот'.split(' ');
 if(n<20)return s[n];const o=[],k=n/1000|0;if(k)o.push(k==1?'тысяча':(k==2?'две':s[k])+(k<5?' тысячи':' тысяч'));const r=n%1000;if(r/100|0)o.push(h[r/100|0]);const t=r%100;if(t>19){o.push(p[t/10|0]);if(t%10)o.push(s[t%10])}else if(t)o.push(s[t]);return o.join(' ')},
tr(n){if(!n)return'sıfır';const s=' bir iki üç dört beş altı yedi sekiz dokuz'.split(' '),p=' on yirmi otuz kırk elli altmış yetmiş seksen doksan'.split(' '),o=[],k=n/1000|0,h=(n/100|0)%10;if(k)o.push(k>1?s[k]+' bin':'bin');if(h)o.push(h>1?s[h]+' yüz':'yüz');if((n/10|0)%10)o.push(p[(n/10|0)%10]);if(n%10)o.push(s[n%10]);return o.join(' ')},
tl(n){const s='sero isa dalawa tatlo apat lima anim pito walo siyam sampu labing-isa labindalawa labintatlo labing-apat labinlima labing-anim labimpito labingwalo labinsiyam'.split(' '),p='  dalawampu tatlumpu apatnapu limampu animnapu pitumpu walumpu siyamnapu'.split(' '),g=' isang dalawang tatlong apat_na limang anim_na pitong walong siyam_na'.split(' ').map(x=>x.replace('_',' '));
 if(n<20)return s[n];if(n<100)return p[n/10|0]+(n%10?"'t "+s[n%10]:'');if(n<1000)return n%100?'':g[n/100]+(/na$/.test(g[n/100])?' raan':' daan');return n%1000||n>9000?'':g[n/1000]+' libo'},
pt(n){const s='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' '),p='  vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' '),h=' cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ');
 const r=x=>x<20?s[x]:x<100?p[x/10|0]+(x%10?' e '+s[x%10]:''):x==100?'cem':h[x/100|0]+(x%100?' e '+r(x%100):'');if(n<1000)return r(n);const k=n/1000|0,t=n%1000;return(k>1?s[k]+' mil':'mil')+(t?(t<100||t%100==0?' e ':' ')+r(t):'')},
es(n){const s='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '),p='   treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' '),h=' ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ');
 const r=x=>x<30?s[x]:x<100?p[x/10|0]+(x%10?' y '+s[x%10]:''):x==100?'cien':h[x/100|0]+(x%100?' '+r(x%100):'');if(n<1000)return r(n);const k=n/1000|0,t=n%1000;return(k>1?s[k]+' mil':'mil')+(t?' '+r(t):'')},
fr(n){const s='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' '),p='  vingt trente quarante cinquante soixante'.split(' ');
 const d=x=>{if(x<20)return s[x];const t=x/10|0,u=x%10;if(t==7||t==9){const b=t==7?'soixante':'quatre-vingt';return b+(t==7&&u==1?' et ':'-')+s[10+u]}if(t==8)return u?'quatre-vingt-'+s[u]:'quatre-vingts';return p[t]+(u==1?' et un':u?'-'+s[u]:'')},r=x=>{const h=x/100|0,t=x%100;return[h?(h>1?s[h]+' cent'+(t?'':'s'):'cent'):'',t||!h?d(t):''].filter(Boolean).join(' ')};
 if(n<1000)return r(n);const k=n/1000|0,t=n%1000;return(k>1?s[k]+' mille':'mille')+(t?' '+r(t):'')},
ar(n){const s=['صِفْر','وَاحِد','اِثْنَان','ثَلَاثَة','أَرْبَعَة','خَمْسَة','سِتَّة','سَبْعَة','ثَمَانِيَة','تِسْعَة','عَشَرَة'],p=['','','عِشْرُون','ثَلَاثُون','أَرْبَعُون','خَمْسُون','سِتُّون','سَبْعُون','ثَمَانُون','تِسْعُون'],h=['','مِئَة','مِئَتَان','ثَلَاثُمِئَة','أَرْبَعُمِئَة','خَمْسُمِئَة','سِتُّمِئَة','سَبْعُمِئَة','ثَمَانِمِئَة','تِسْعُمِئَة'],b=['','أَلْف','أَلْفَان'];
 const d=x=>x<11?s[x]:x==11?'أَحَدَ عَشَرَ':x==12?'اِثْنَا عَشَرَ':x<20?s[x-10]+'َ عَشَرَ':x%10?s[x%10]+' وَ'+p[x/10|0]:p[x/10|0],o=[],k=n/1000|0,r=n%1000;if(k)o.push(k<3?b[k]:s[k]+' آلَاف');if(r/100|0)o.push(h[r/100|0]);if(r%100||!n)o.push(d(r%100));return o.join(' وَ')}};
const AKM={w:'Kata → angka',a:'Angka → kata',d:'Dengar → angka'},AKLV=['0–10','11–20','Puluhan','21–99','Ratusan','Ribuan'];
const akDaftar={};
function akItems(L){if(akDaftar[L])return akDaftar[L];const a=[],P=(lv,n,s)=>{const w=G4ANG[L](n,s);if(w)a.push({lv,n,s:s||'',id:(s||'')+n})},K=L=='ko',S2=K?['s','n']:[''];
 for(const s of S2){for(let i=s=='n'?1:0;i<=10;i++)P(AKLV[0],i,s)}for(const s of S2){for(let i=11;i<=20;i++)P(AKLV[1],i,s)}for(const s of S2){for(let i=30;i<100;i+=10)P(AKLV[2],i,s)}
 for(const s of S2)for(let i=0;i<8;i++)a.push({lv:AKLV[3],s,id:s+'p'+i,acak:[21,99]});
 for(let i=100;i<1000;i+=100)P(AKLV[4],i,K?'s':'');if(L!='tl')for(let i=0;i<5;i++)a.push({lv:AKLV[4],s:K?'s':'',id:'r'+i,acak:[101,999]});
 for(let i=1000;i<=9000;i+=1000)P(AKLV[5],i,K?'s':'');if(L!='tl')for(let i=0;i<5;i++)a.push({lv:AKLV[5],s:K?'s':'',id:'b'+i,acak:[1001,9999]});return akDaftar[L]=a}
function akCells(L){return o=>{const out=[];for(const x of akItems(L))if(!(o.lvs||[]).length||o.lvs.includes(x.lv))for(const m of o.modes)out.push({k:`ak|${L}|${m}|${x.id}`,x,m,lv:x.lv});return g4Buka(out,20)}}
function akDekat(n){const a=[n+1,n-1,n+10,n-10,n+2,n-2].concat(n>=100?[n+100,n-100]:[],n>=1000?[n+1000,n-1000]:[]),s=String(n);if(s.length>1){a.push(+[...s].reverse().join(''));a.push(+(s.slice(0,-2)+s.slice(-1)+s.slice(-2,-1)))}if(n>12&&n<20)a.push((n-10)*10);if(n>=20&&n<100&&n%10==0)a.push(n/10+10,n/10);return a}
function akMake(L){return c=>{const {x,m}=c,F=v=>G4ANG[L](v,x.s);let n=x.n;if(x.acak)for(let i=0;i<30;i++){n=x.acak[0]+Math.floor(Math.random()*(x.acak[1]-x.acak[0]+1));if(F(n)&&(n>99||n%10))break}
 const mx=x.s=='n'?99:9999,bl=n%100==0&&n>=100?(n>=1000?1000:100):0,ds=[];for(const v of gxShuf([...new Set(bl?[n+bl,n-bl,n+2*bl,n-2*bl,n/10,n*10,n+3*bl]:akDekat(n))])){if(ds.length>=3)break;if(v>=0&&v<=mx&&Number.isInteger(v)&&v!=n&&F(v)&&F(v)!=F(n)&&!ds.includes(v)&&(n<1000||v>=100))ds.push(v)}
 if(ds.length<2)return null;const dg=v=>v.toLocaleString('id-ID'),kata=m=='a',dengar=m=='d'&&typeof canSay=='function'&&canSay()&&!vgNoVoice(L),w=F(n),f=v=>kata?F(v):dg(v),sis=L=='ko'?(x.s=='n'?' · angka asli Korea':' · Sino-Korea'):'';
 return{g:'ak_'+L,k:c.k,L,cell:x.lv+sis,parts:[dengar?'':kata?dg(n):w],asing:!kata,tr:'',atas:dengar?`<div class=vgp><button class=vgplay data-a=ggxsay data-k="${esc(w)}" aria-label="Putar ulang">🔊</button><small>Dengarkan, lalu pilih angkanya.</small></div>`:'',putar:dengar?w:'',
  blanks:[{lab:kata?'Pilih kata yang tepat':'Pilih angkanya',opts:gxShuf([n,...ds]).map(f),ok:[f(n)],asing:kata}],fullTxt:w,expl:`<b>${dg(n)}</b>${L=='ko'?`<br><small>${x.s=='n'?'Angka asli Korea: jumlah benda, umur, dan jam.':'Sino-Korea: tanggal, uang, menit, dan nomor.'}</small>`:''}`}}}

/* ---------- pendaftaran ---------- */
(function(){const SK=['tk','lk','sk','ak'],
 T={tk:['Tebak kata','Dengar atau baca kata, lalu pilih artinya. Kata yang paling berguna keluar lebih dulu.'],lk:['Lengkapi kalimat','Pilih bentuk grammar yang tepat dalam kalimat.'],sk:['Susun kalimat','Ketuk kata-kata sampai menjadi kalimat yang benar.'],ak:['Angka','Dari 0 sampai ribuan: dengar, baca, dan pilih.']};
 for(const L of G4L){const nm=G4NM[L];if(!GXLG.some(x=>x[0]==L))GXLG.push([L,nm]);
  const ic={tk:G4IC[L],lk:'＿',sk:'⇄',ak:'123'};for(const s of SK)GXL.push({id:s+'_'+L,ic:ic[s],t:T[s][0]+' — '+nm,d:T[s][1],tag:L.toUpperCase(),lg:L});
  const kos='Kalimat sedang dimuat. Coba buka lagi sebentar.';
  GXX['tk_'+L]={pre:'tk|'+L+'|',modes:TKM,def:{n:10,r:200,modes:['d','a','w'],lvs:[]},cells:tkCells(L),make:tkMake(L),lvd:()=>g4Lv(L)};
  GXX['lk_'+L]={pre:'lk|'+L+'|',modes:{c:'Pilih bentuk'},def:{n:10,r:200,modes:['c'],lvs:[]},cells:lkCells(L),make:lkMake(L),empty:kos,lvd:()=>[...new Set(g4Kal(L).map(r=>r.lv))]};
  GXX['sk_'+L]={pre:'sk|'+L+'|',modes:{c:'Susun kata'},def:{n:8,r:200,modes:['c'],lvs:[]},cells:skCells(L),make:skMake(L),empty:kos,lvd:()=>[...new Set(g4Kal(L).map(r=>r.lv))]};
  GXX['ak_'+L]={pre:'ak|'+L+'|',modes:AKM,def:{n:12,r:200,modes:['w','a','d'],lvs:[]},cells:akCells(L),make:akMake(L),lvl:AKLV}}
 for(const g in GXX)if(GXX[g].lvd){let v=null;Object.defineProperty(GXX[g],'lvl',{get(){const a=v&&v.length?v:(v=GXX[g].lvd());return a.length>1?a:null}})}})();
/* dipanggil gsb-load.js setiap kali kalimat satu bahasa selesai dimuat */
function g4Muat(L){try{if(tab=='gm'&&!gxRes&&(!gxCur?aktifLg().includes(L):gxCur.slice(3)==L&&!gxQ))render()}catch(e){}}
