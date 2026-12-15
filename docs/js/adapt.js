/* Vortaro — adapt.js: Mesin Adaptasi Level (Language Level Adaptation Engine).
   Murni logika (tanpa DOM) → bisa diuji di Node. Dipakai oleh adapt-ui.js.
   Alur: teks asli → tokenisasi (kamus lokal + deinflection + derivasi) → pencocokan database → klasifikasi level
         (kosakata + grammar + panjang kalimat) → perkiraan level teks → laporan cakupan → prompt konversi untuk AI → pemeriksaan hasil AI (loop revisi).
   Infrastruktur: PWA statis tanpa server → "otak" penerjemah/penyusun ulang = AI eksternal lewat prompt
   (seperti Kelas AI); semua analisis & batasan level dihitung OFFLINE dari database Vortaro. */
(function(g){
'use strict';
const X=g.ADPL||{};/* profil per bahasa (adapt-lang.js); semua pemakaian dijaga bila tak dimuat */
const CEFR=['A1','A2','B1','B2','C1','C2'];
const ORD={ja:['N5','N4','N3','N2','N1'],zh:['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6','HSK 7-9'],de:CEFR,nl:CEFR,en:CEFR,eo:CEFR};
const LNAME={ja:'Jepang',zh:'Mandarin',de:'Jerman',nl:'Belanda',en:'Inggris',eo:'Esperanto'};
const CJK=l=>l=='ja'||l=='zh';
const rank=(L,lv)=>{const i=(ORD[L]||[]).indexOf(String(lv||'').trim());return i<0?0:i+1};
const RK=/[\u4e00-\u9fff\u3400-\u4dbf々]/,RH=/[\u3041-\u309f]/,RT=/[\u30a0-\u30ffー]/;
const PUN=/[\s。、，．,.!?！？…・「」『』（）()［］\[\]{}【】〈〉《》〜～~：:;；"'“”‘’\-—–/／\\|*+=<>@#$%^&_`、。]/;
const esc_=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/* ───── kata fungsi (partikel, kopula, bantu, penunjuk) — tidak dihitung sebagai kosakata ───── */
const FJA=('いる は が を に で と の も へ や か ね よ わ ぞ ぜ な から まで より だけ しか ばかり ほど くらい ぐらい など なんて って でも ので のに けど けれど けれども し ても ば たら なら さえ こそ すら ほか て で た だ です でした だった じゃ じゃない じゃなかった ではない ではありません じゃありません ではありませんでした でしょう だろう ます ました ません ませんでした ましょう ましょうか ない なかった たい たく れる られる せる させる よう そう らしい みたい はず べき ため ところ わけ もの こと ん これ それ あれ どれ この その あの どの ここ そこ あそこ どこ こちら そちら あちら どちら こう そう ああ どう こんな そんな あんな どんな だれ なに なぜ いつ いくつ いくら し します しました しません しない しなかった して した しよう すれば しろ させ され できる できます できた できない き きます きた きて きません こない こよう くれ くれる くれた くださ ください あげ あげる もらい もらう もらっ い います いた いて いません いない いれ あり あります ありません ありませんでした あった あって あれば わたし あなた ぼく おれ かれ かのじょ みんな みなさん もう まだ とても すごく あまり ぜんぜん ちょっと たくさん いつも よく ときどき すぐ もっと いちばん ずっと また そして それから しかし だから でも ですから ですが が ただ つまり たとえば ええ はい いいえ ええと あの ねえ ほんとう ほんとに ぜひ きっと たぶん やっぱり やはり まず つぎ ちゃ ちゃう じゃう みる みて みた みよう おく おい おいて おき しまう しまっ しまい いく いっ いき くる てる でる ある い う さん ちゃん くん さま 達 たち ら ごろ ごと ずつ ほう ほうが ながら ところ ばかり とき うち まま ようだ ようです ようで ように ような そうだ そうです そうで そうに そうな にくい やすい すぎる すぎ すぎた なさい なさる ください おる おります ございます いたします ませ ず ぬ'.split(/\s+/));
const FZH=new Set('的 了 着 过 吗 呢 吧 啊 嘛 呀 哦 吗 地 得 把 被 让 给 对 向 从 在 和 与 跟 而 并 或 又 也 都 就 才 还 只 很 太 最 更 不 没 别 吧'.split(/\s+/));
const STOP={
 en:'a an the and or but of to in on at for with by from as is are was were be been am it its this that these those i you he she we they my your his her our their me him them us not no do does did will would can could should may might shall must have has had there here what who whom which when where why how if then than so also very just too'.split(/\s+/),
 de:'ins im am zum zur beim vom aufs fürs ans ums übers der die das den dem des ein eine einer einem einen eines und oder aber ich du er sie es wir ihr mein meine dein sein seine ist sind war waren bin bist habe hast hat haben hatte nicht kein keine in an auf mit von zu zum zur bei nach aus für über um als wie wenn dass daß dann denn doch auch noch schon nur sehr mich dich sich uns euch mir dir ihm ihn ihnen'.split(/\s+/),
 nl:'de het een en of maar ik jij je hij zij ze wij we u jullie mij me hem haar ons ons is zijn was waren ben bent heb hebt heeft hebben had niet geen in op aan met van voor naar bij uit over om dan als dat die dit deze er ook nog al zo heel erg wel toch'.split(/\s+/),
 eo:'la kaj aŭ sed mi vi li ŝi ĝi ni ili oni estas estis estos estus ne en de al kun por sur sub el pri kiel ke se ĉar tre ankaŭ nur jam ĉi tiu tio tie tiel nun'.split(/\s+/)};
const IRR={de:{gegangen:'gehen',ging:'gehen',gekommen:'kommen',kam:'kommen',gesehen:'sehen',sah:'sehen',gegessen:'essen',aß:'essen',getrunken:'trinken',trank:'trinken',gefahren:'fahren',fuhr:'fahren',gewesen:'sein',hatte:'haben',gehabt:'haben',wurde:'werden',geworden:'werden',gab:'geben',gegeben:'geben',nahm:'nehmen',genommen:'nehmen',wusste:'wissen',gewusst:'wissen',dachte:'denken',gedacht:'denken',brachte:'bringen',gebracht:'bringen',stand:'stehen',gestanden:'stehen',saß:'sitzen',gesessen:'sitzen',lief:'laufen',gelaufen:'laufen',schrieb:'schreiben',geschrieben:'schreiben',las:'lesen',gelesen:'lesen',sprach:'sprechen',gesprochen:'sprechen',fand:'finden',gefunden:'finden',schlief:'schlafen',geschlafen:'schlafen',blieb:'bleiben',geblieben:'bleiben',ließ:'lassen',gelassen:'lassen',begann:'beginnen',begonnen:'beginnen',kannte:'kennen',gekannt:'kennen',rief:'rufen',gerufen:'rufen',half:'helfen',geholfen:'helfen',zog:'ziehen',gezogen:'ziehen',ist:'sein',sind:'sein',bin:'sein',bist:'sein',seid:'sein',war:'sein',waren:'sein',kann:'können',konnte:'können',muss:'müssen',musste:'müssen',will:'wollen',wollte:'wollen',soll:'sollen',sollte:'sollen',darf:'dürfen',durfte:'dürfen',mag:'mögen',mochte:'mögen',möchte:'mögen',weiß:'wissen',nimmt:'nehmen',gibt:'geben',sieht:'sehen',liest:'lesen',isst:'essen',fährt:'fahren',läuft:'laufen',schläft:'schlafen',spricht:'sprechen',hilft:'helfen',lässt:'lassen',trägt:'tragen',trug:'tragen',getragen:'tragen',fiel:'fallen',gefallen:'fallen',schien:'scheinen',geschienen:'scheinen',lag:'liegen',gelegen:'liegen',verstand:'verstehen',verstanden:'verstehen',bekam:'bekommen',bekommen:'bekommen',gewann:'gewinnen',gewonnen:'gewinnen',traf:'treffen',getroffen:'treffen',verlor:'verlieren',verloren:'verlieren',bat:'bitten',gebeten:'bitten',hielt:'halten',gehalten:'halten',lud:'laden',geladen:'laden',sang:'singen',gesungen:'singen',schwamm:'schwimmen',geschwommen:'schwimmen'},nl:{ging:'gaan',gegaan:'gaan',kwam:'komen',gekomen:'komen',zag:'zien',gezien:'zien',at:'eten',gegeten:'eten',dronk:'drinken',gedronken:'drinken',reed:'rijden',gereden:'rijden',had:'hebben',gehad:'hebben',werd:'worden',geworden:'worden',gaf:'geven',gegeven:'geven',nam:'nemen',genomen:'nemen',wist:'weten',gewist:'weten',dacht:'denken',gedacht:'denken',bracht:'brengen',gebracht:'brengen',stond:'staan',gestaan:'staan',zat:'zitten',gezeten:'zitten',liep:'lopen',gelopen:'lopen',schreef:'schrijven',geschreven:'schrijven',las:'lezen',gelezen:'lezen',sprak:'spreken',gesproken:'spreken',vond:'vinden',gevonden:'vinden',sliep:'slapen',geslapen:'slapen',bleef:'blijven',gebleven:'blijven',liet:'laten',gelaten:'laten',begon:'beginnen',begonnen:'beginnen',kende:'kennen',gekend:'kennen',riep:'roepen',geroepen:'roepen',hielp:'helpen',geholpen:'helpen',is:'zijn',ben:'zijn',bent:'zijn',was:'zijn',waren:'zijn',geweest:'zijn',kan:'kunnen',kon:'kunnen',moet:'moeten',moest:'moeten',wil:'willen',wilde:'willen',zal:'zullen',zou:'zullen',mag:'mogen',mocht:'mogen',deed:'doen',gedaan:'doen',doet:'doen',ziet:'zien',gaat:'gaan',komt:'komen',geeft:'geven',neemt:'nemen',weet:'weten',eet:'eten',kreeg:'krijgen',gekregen:'krijgen',won:'winnen',gewonnen:'winnen',trok:'trekken',getrokken:'trekken',verloor:'verliezen',verloren:'verliezen',hield:'houden',gehouden:'houden',zong:'zingen',gezongen:'zingen',zwom:'zwemmen',gezwommen:'zwemmen',viel:'vallen',gevallen:'vallen',lag:'liggen',gelegen:'liggen',verstond:'verstaan',begreep:'begrijpen',begrepen:'begrijpen',ontmoette:'ontmoeten',schoot:'schieten',gebeurde:'gebeuren',ging:'gaan'},en:{went:'go',gone:'go',was:'be',were:'be',been:'be',am:'be',is:'be',are:'be',had:'have',has:'have',did:'do',done:'do',does:'do',saw:'see',seen:'see',took:'take',taken:'take',made:'make',said:'say',came:'come',got:'get',gotten:'get',gave:'give',given:'give',knew:'know',known:'know',thought:'think',found:'find',told:'tell',felt:'feel',left:'leave',kept:'keep',began:'begin',begun:'begin',brought:'bring',bought:'buy',ate:'eat',eaten:'eat',wrote:'write',written:'write',ran:'run',sat:'sit',stood:'stand',men:'man',women:'woman',children:'child',people:'person',feet:'foot',teeth:'tooth',better:'good',best:'good',worse:'bad',worst:'bad',spoke:'speak',spoken:'speak',heard:'hear',met:'meet',paid:'pay',read:'read',lost:'lose',won:'win',held:'hold',stopped:'stop',lay:'lie',built:'build',sent:'send',spent:'spend',understood:'understand',drove:'drive',driven:'drive',flew:'fly',flown:'fly',wore:'wear',worn:'wear',chose:'choose',chosen:'choose',broke:'break',broken:'break',forgot:'forget',forgotten:'forget',slept:'sleep',sold:'sell',taught:'teach',caught:'catch',fell:'fall',fallen:'fall'}};

/* ───── konjugasi Jepang (deinflection dibalik: bangkitkan semua bentuk kata kerja / sifat-i) ───── */
const ROW={う:'わいうえお',く:'かきくけこ',ぐ:'がぎぐげご',す:'さしすせそ',つ:'たちつてと',ぬ:'なにぬねの',ぶ:'ばびぶべぼ',む:'まみむめも',る:'らりるれろ'};
const TEF={う:['って','った'],つ:['って','った'],る:['って','った'],む:['んで','んだ'],ぶ:['んで','んだ'],ぬ:['んで','んだ'],く:['いて','いた'],ぐ:['いで','いだ'],す:['して','した']};
function conjV(w){
 const out=[],P=(b,a,l)=>a.forEach(x=>out.push([b+x,l]));
 const last=w.slice(-1),stem=w.slice(0,-1);
 if(w.endsWith('する')){
  const b=w.slice(0,-2);
  P(b,['し'],null);P(b,['しない','しなかった','しなくて','しなければ'],'nai');P(b,['します','しました','しません','しませんでした','しましょう'],'masu');
  P(b,['して'],'te');P(b,['した'],'ta');P(b,['したら'],'tara');P(b,['しよう'],'vol');P(b,['すれば'],'ba');P(b,['しろ'],'imp');
  P(b,['される','され','された','されない','されて'],'pass');P(b,['させる','させ','させた','させない','させて'],'caus');P(b,['したい','したく','したかった','したくない'],'tai');
  return out}
 if(w=='来る'||w=='くる'){const k=w=='来る'?'来':'';
  P(k,w=='来る'?['ない','なかった','なくて']:['こない'],'nai');if(k)P(k,['ない'],'nai');
  P(k,['ます','ました','ません','ませんでした','ましょう'],'masu');P(k,['て'],'te');P(k,['た'],'ta');P(k,['よう'],'vol');P(k,['れば'],'ba');P(k,['られる'],'pot');P(k,['い'],'imp');
  if(!k){P('',['きます','きました','きません','きて','きた','こない','こなかった','こよう','くれば','こられる'],'masu')}
  return out}
 if(last=='る'){const p=[['','',null],['ない','nai'],['なかった','nai'],['なくて','nai'],['なければ','nai'],['ます','masu'],['ました','masu'],['ません','masu'],['ませんでした','masu'],['ましょう','masu'],['て','te'],['た','ta'],['たら','tara'],['たり','ta'],['よう','vol'],['れば','ba'],['ろ','imp'],['よ','imp'],['られる','pot'],['られ','pot'],['られた','pot'],['られない','pot'],['られて','pot'],['させる','caus'],['させ','caus'],['させた','caus'],['させない','caus'],['させて','caus'],['たい','tai'],['たく','tai'],['たかった','tai'],['たくない','tai'],['たくて','tai']];
  p.forEach(x=>{if(x.length==3)out.push([stem,null]);else out.push([stem+x[0],x[1]])})}
 const R=ROW[last];if(R){const a=R[0],i=R[1],e=R[3],o=R[4],t=TEF[last]||[],iku=w.endsWith('行く')||w=='いく'||w.endsWith('行く');
  P(stem+a,['ない','なかった','なくて','なければ'],'nai');P(stem+a,['れる','れ','れた','れない','れて'],'pass');P(stem+a,['せる','せ','せた','せない','せて'],'caus');
  P(stem+i,['ます','ました','ません','ませんでした','ましょう','ませ'],'masu');P(stem+i,['たい','たく','たかった','たくない','たくて'],'tai');P(stem+i,[''],null);
  P(stem+e,['ば'],'ba');P(stem+e,['る','れ','ない','た','て','ます'],'pot');P(stem+e,[''],'imp');P(stem+o,['う'],'vol');
  if(t.length){const te=iku?'って':t[0],ta=iku?'った':t[1];P(stem,[te],'te');P(stem,[ta],'ta');P(stem,[ta+'ら'],'tara');P(stem,[ta+'り'],'ta')}}
 return out}
function conjA(w){const out=[],s=w.slice(0,-1),P=(a,l)=>a.forEach(x=>out.push([s+x,l]));
 P(['く','さ','そう','すぎ'],null);P(['くて'],'te');P(['くない','くなかった','くありません'],'nai');P(['かった','かったです'],'ta');P(['ければ'],'ba');
 if(w=='いい'||w=='良い'){const t=w=='いい'?'よ':'良';[['く',null],['くて','te'],['くない','nai'],['くなかった','nai'],['かった','ta'],['ければ','ba']].forEach(x=>out.push([t+x[0],x[1]]))}
 return out}
const FORMLV={masu:[1,'bentuk ます (sopan)'],nai:[1,'bentuk ない (negatif)'],te:[1,'bentuk て'],ta:[1,'bentuk た (lampau)'],tara:[2,'bentuk たら (jika/setelah)'],vol:[2,'bentuk volisional (よう/おう)'],ba:[2,'bentuk ば (kondisional)'],pot:[2,'bentuk potensial/pasif (れる/られる)'],pass:[2,'bentuk pasif (れる/られる)'],caus:[2,'bentuk kausatif (せる/させる)'],imp:[3,'bentuk perintah']};


/* romaji (Hepburn, makron ō/ū) → hiragana: dipakai agar teks yang menulis kosakata dalam hiragana tetap dikenali */
const RM={};('a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ shi し si し su す se せ so そ ta た chi ち ti ち tsu つ tu つ te て to と na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ hu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zi じ zu ず ze ぜ zo ぞ da だ di ぢ dzu づ du づ de で do ど ba ば bi び bu ぶ be べ bo ぼ pa ぱ pi ぴ pu ぷ pe ぺ po ぽ kya きゃ kyu きゅ kyo きょ sha しゃ shu しゅ sho しょ sya しゃ syu しゅ syo しょ cha ちゃ chu ちゅ cho ちょ tya ちゃ tyu ちゅ tyo ちょ nya にゃ nyu にゅ nyo にょ hya ひゃ hyu ひゅ hyo ひょ mya みゃ myu みゅ myo みょ rya りゃ ryu りゅ ryo りょ gya ぎゃ gyu ぎゅ gyo ぎょ ja じゃ ju じゅ jo じょ jya じゃ jyu じゅ jyo じょ bya びゃ byu びゅ byo びょ pya ぴゃ pyu ぴゅ pyo ぴょ').split(' ').forEach((x,i,a)=>{if(i%2==0)RM[x]=a[i+1]});
function r2k(r){
 let s=r.toLowerCase().replace(/['’]/g,'`'),o='',i=0;
 while(i<s.length){const c=s[i],n=s[i+1];
  if(c=='`'){i++;continue}
  if(c=='n'&&(!n||!/[aiueoy]/.test(n))){o+='ん';i++;continue}
  if(n&&c==n&&/[ksthmrgzdbpjfwcy]/.test(c)){o+='っ';i++;continue}
  if(c=='t'&&s.substr(i+1,2)=='ch'){o+='っ';i++;continue}
  let m=null;for(let l=3;l>=1&&!m;l--){const k=s.substr(i,l);if(RM[k]){m=[k,RM[k]]}}
  if(!m)return null;o+=m[1];i+=m[0].length}
 return o}
function kanaVariants(rd){
 if(!rd||/[^A-Za-zāīūēōĀĪŪĒŌâîûêô'’ \/-]/.test(rd))return[];
 const out=new Set();
 rd.split(/\s*\/\s*/).forEach(p=>{p=p.replace(/[\s-]+/g,'');if(!p)return;
  const nm=(p.match(/[āīūēōâîûêô]/gi)||[]).length;if(nm>2)return;
  let vs=[p.toLowerCase()];
  const rep=(re,a,b)=>{const nv=[];vs.forEach(v=>{nv.push(v.replace(re,a));if(b)nv.push(v.replace(re,b))});vs=[...new Set(nv)]};
  rep(/[āâ]/g,'aa');rep(/[īî]/g,'ii');rep(/[ūû]/g,'uu');rep(/[ēê]/g,'ei','ee');rep(/[ōô]/g,'ou','oo');
  vs.forEach(v=>{const k=r2k(v);if(k)out.add(k)})});
 return[...out]}

/* ───── indeks per bahasa (dibangun sekali, di-cache) ───── */
const CACHE={};
function surfaces(w,L){
 const out=new Set();
 String(w||'').split(/\s*\/\s*|、/).forEach(p=>{
  let s=p.replace(/[～〜~]/g,'').trim();if(!s)return;
  const vars=[s];const m=s.match(/[（(]([^）)]*)[）)]/);
  if(m){vars.length=0;vars.push(s.replace(m[0],''),s.replace(m[0],m[1]))}
  vars.forEach(v=>{v=v.trim();if(L=='en')v=v.replace(/^to\s+/i,'');if(L=='de'||L=='nl')v=v.replace(/^(der|die|das|de|het|een)\s+/i,'');
   if(v){out.add(L=='ja'||L=='zh'?v:v.toLowerCase());if(L=='ja'&&/[^\u3040-\u30ff]な$/.test(v))out.add(v.slice(0,-1))}})});
 return[...out]}
const GSEP=/\s*[\/;,~]\s*/;
const AUXV=['いる','ある','しまう','くれる','もらう','あげる','みる','おく','いく','くる','できる','なる','する','思う','ください','言う','聞く','なさる','いただく','くださる','やる','すぎる'];
function tailAlt(p,L){
 if(L!='ja')return esc_(p);
 for(const a of AUXV){if(p.length>a.length&&p.endsWith(a)){const h=p.slice(0,-a.length),f=new Set([a]);conjV(a).forEach(x=>f.add(x[0]));
  return esc_(h)+'(?:'+[...f].filter(Boolean).sort((x,y)=>y.length-x.length).map(esc_).join('|')+')'}}
 if(p.length>2&&p.endsWith('ない'))return esc_(p.slice(0,-2))+'(?:ない|なかった|なくて|なければ)';
 return esc_(p)}
const ZMETA=/字句|句式|复句|补语|助词|副词|介词|连词|量词|代词|动词性?|形容词性?|名词性?|短语|词语|用法|固定格式|口语格式|格式|方法|提问|强调|表示|重叠|的态|句群|主谓句|疑问句|比较句|存现句|兼语句|被动句|特殊表达法|概数表示法|疑问代词|方位名词|结构|句型|语气|非疑问用法|数量|趋向|状态|程度|可能|持续态|经历态|等/g;
function zhSurf(t){/* judul pola Mandarin → bentuk permukaan; judul metalinguistik (mis. «趋向补语: 引申用法») dibuang */
 t=String(t).replace(/[（(][^）)]*[）)]/g,' ');
 const cols=t.split(/[:：]/),quoted=/[“"「][\u4e00-\u9fff]+[”"」]/.test(t);
 const out=[];
 [cols.length>1?cols.slice(1).join(' '):cols[0],cols.length>1?cols[0]:''].forEach((cand,ci)=>{
  if(!cand||(ci==1&&out.length))return;
  const raw=(cand.match(/[\u4e00-\u9fff]/g)||[]).length;if(!raw)return;
  cand.split(/\s*[\/、]\s*|\s+或\s+/).forEach(a=>{
   a=a.replace(/[“”"「」]/g,'').replace(ZMETA,'～').replace(/[…⋯，,]+/g,'～').replace(/[^\u4e00-\u9fff～]+/g,'～').replace(/～+/g,'～').replace(/^～|～$/g,'');
   const kept=(a.match(/[\u4e00-\u9fff]/g)||[]).length;
   if(!kept||kept>12)return;
   if(ci==1&&!quoted&&kept/raw<.5)return;
   if(ci==0&&kept/raw<.5&&!quoted)return;
   out.push(a)})});
 return out}
function patternsFor(D,L){
 const best=new Map();
 for(const q of D.G){if(q[1]!=L)continue;const r=rank(L,q[2]);if(!r)continue;
  let vs=[];
  if(L=='ja'){
   if(/形|動詞|&/.test(q[4]))continue;
   vs=q[4].replace(/[（(][^）)]*[）)]/g,'').replace(/\[[^\]]*\]/g,'').split(/\s*\/\s*/)}
  else if(L=='zh'){vs=zhSurf(q[4])}
  else continue;
  vs.forEach(v=>{v=v.replace(/\s+/g,'').replace(/^[～〜]+/,'').replace(/[～〜]+$/,'');
   if(!v||/[A-Za-z0-9]/.test(v)||!/[\u3040-\u30ff\u4e00-\u9fff]/.test(v))return;
   const parts=v.split(/[～〜]/).filter(Boolean),fixed=parts.join('').length;
   if(parts.length>1&&fixed<3&&L=='ja')return;
   if(fixed==1&&!RK.test(parts[0])&&L=='ja')return;
   let src=parts.map((x,i)=>i==parts.length-1?tailAlt(x,L):esc_(x)).join('.{1,12}?');
   if(L=='ja'&&/^て/.test(src))src='[てで]'+src.slice(1);
   const old=best.get(src);
   if(!old||r<old.r)best.set(src,{src,re:new RegExp(src,'g'),r,lv:q[2],title:q[4],id:q[0],mean:q[5]||'',len:fixed})})}
 return[...best.values()].sort((a,b)=>b.len-a.len)}
function buildIndex(D,L){
 if(CACHE[L]&&CACHE[L].D===D)return CACHE[L];
 const ix={D,L,ord:ORD[L],voc:new Map(),forms:new Map(),byId:new Map(),gloss:new Map(),func:new Set(),maxLen:1,pats:[]};
 const T=CJK(L),alt=[];
 const reg=(key,v,isAlt)=>{const old=ix.voc.get(key);if(!old||(isAlt?(old.alt&&v.r<old.r):(old.alt||v.r<old.r)))ix.voc.set(key,v)};
 for(const e of D.C){const rows=e[3][L];if(!rows)continue;
  const pa=String(e[2]||'').toLowerCase().replace(/~/g,'/').split(GSEP).map(x=>x.trim()).filter(x=>x.length>=2);
  rows.forEach(row=>{const r=rank(L,row[3]);if(!r)return;
   const kv=L=='ja'?kanaVariants(row[1]):[];
   for(const s of surfaces(row[0],L)){
    const v={w:s,r,id:e[0],pos:e[1],mean:e[2],rd:row[1]||'',lv:row[3],pa,kn:kv[0]||''};
    reg(s,v,false);
    if(!T){const n=s.split(' ').length;if(n>ix.maxLen)ix.maxLen=n}else if(s.length>ix.maxLen)ix.maxLen=Math.min(s.length,14);
    let a=ix.byId.get(e[0]);if(!a)ix.byId.set(e[0],a=[]);a.push(v);
    if(pa.length){let b=ix.gloss.get(pa[0]);if(!b)ix.gloss.set(pa[0],b=[]);b.push(v)}
    if(L=='ja'){
     const gen=e[1]=='V'?conjV(s):e[1]=='A'&&/い$/.test(s)?conjA(s):null;
     if(gen)gen.forEach(([f,lab])=>{const o=ix.forms.get(f);if(!o||r<o.v.r)ix.forms.set(f,{v,f:lab});if(f.length>ix.maxLen)ix.maxLen=Math.min(f.length,14)});
     /* ejaan hiragana dari bacaan romaji (hanya kata ber-kanji, ≥2 kana) */
     if(RK.test(s)&&!/[\u3040-\u30ff]$/.test(s.replace(/[\u3040-\u309f]+$/,''))||RK.test(s))kv.forEach(k=>{if(k.length>=2&&!/[^\u3041-\u309f]/.test(k))alt.push([k,v,e[1]])})}}})}
 alt.forEach(([k,v,pos])=>{reg(k,{...v,w:v.w,alt:1},true);
  const gen=pos=='V'?conjV(k):pos=='A'&&/い$/.test(k)?conjA(k):null;
  if(gen)gen.forEach(([f,lab])=>{if(f.length>=2&&!ix.voc.has(f)){const o=ix.forms.get(f);if(!o||(o.v.alt&&v.r<o.v.r))ix.forms.set(f,{v:{...v,alt:1},f:lab,alt:1})}})});
 if(L=='ja')FJA.forEach(x=>ix.func.add(x));else if(L=='zh')FZH.forEach(x=>ix.func.add(x));else(STOP[L]||[]).forEach(x=>ix.func.add(x));
 if(X.func&&X.func[L])X.func[L].forEach(x=>ix.func.add(x));
 ix.pats=patternsFor(D,L);
 CACHE[L]={D,...ix};return CACHE[L]}

/* ───── tokenisasi ───── */
function segCJK(text,ix,L){
 const n=text.length,INF=1e9,best=new Array(n+1).fill(INF),bk=new Array(n+1).fill(null);best[0]=0;
 const relax=(i,j,c,tk)=>{const v=best[i]+c;if(v<best[j]-1e-9){best[j]=v;bk[j]=[i,tk]}};
 for(let i=0;i<n;i++){if(best[i]>=INF)continue;const c=text[i];
  if(PUN.test(c)){relax(i,i+1,0,{t:'p'});continue}
  if(/[0-9０-９]/.test(c)){let j=i;while(j<n&&/[0-9０-９.,，]/.test(text[j]))j++;let e=j;if(X.COUNT&&X.COUNT[L])for(const u of X.COUNT[L]){if(text.startsWith(u,j)){e=j+u.length;break}}relax(i,e,.5,{t:'n'});continue}
  if(X.COUNT&&X.COUNT[L]&&/[〇零一二三四五六七八九十百千万億亿兆两兩]/.test(c)){let j=i;while(j<n&&/[〇零一二三四五六七八九十百千万億亿兆两兩]/.test(text[j]))j++;
   let e=j;for(const u of X.COUNT[L]){if(text.startsWith(u,j)){e=j+u.length;break}}
   if(e>j||j-i>=2)relax(i,e,1.0,{t:'n',kn:1})}
  if(/[A-Za-zＡ-Ｚａ-ｚ]/.test(c)){let j=i;while(j<n&&/[A-Za-zＡ-Ｚａ-ｚ'’-]/.test(text[j]))j++;relax(i,j,1,{t:'l'});continue}
  const mx=Math.min(ix.maxLen,n-i);
  for(let len=1;len<=mx;len++){const s=text.substr(i,len),eps=.01*len;
   const v=ix.voc.get(s);if(v)relax(i,i+len,(v.alt?1.15:1)-eps,{t:'w',v:v.alt?{...v}:v,kana:!!v.alt});
   if(ix.forms.size){const f=ix.forms.get(s);if(f)relax(i,i+len,(f.alt?1.15:1)-eps+.001,{t:'w',v:f.v,f:f.f,infl:s!==f.v.w,kana:!!f.alt})}
   if(ix.func.has(s)&&!v&&!ix.forms.has(s))relax(i,i+len,.9-eps,{t:'f'})}
  if(RT.test(c)){let j=i;while(j<n&&RT.test(text[j]))j++;for(let k=i+1;k<=j;k++)relax(i,k,2+.1*(k-i),{t:'u',sc:'k'})}
  else relax(i,i+1,RK.test(c)?2.5:3,{t:'u',sc:RK.test(c)?'h':'a'})}
 const out=[];let j=n;while(j>0){const[i,tk]=bk[j];out.push({...tk,i,e:j,s:text.slice(i,j)});j=i}
 out.reverse();
 /* gabung 'u' berurutan satu skrip */
 const m=[];for(const t of out){const p=m[m.length-1];
  if(p&&t.t=='u'&&p.t=='u'&&p.sc==t.sc&&p.e==t.i){p.e=t.e;p.s+=t.s}else m.push({...t})}
 m.forEach(t=>{if(t.t=='u'&&t.sc=='a'){t.t=t.s.length>=2?'u':'f'}});
 return m}
const LEMC={};
function lemmas(w,L){
 const ck=L+'|'+w,hit=LEMC[ck];if(hit)return hit;
 const c=[w];const ir=(IRR[L]||{})[w];if(ir)c.push(ir);
 if(L=='en'){
  if(/ies$/.test(w))c.push(w.slice(0,-3)+'y');if(/(s|x|z|ch|sh)es$/.test(w))c.push(w.slice(0,-2));if(/s$/.test(w))c.push(w.slice(0,-1));
  if(/ied$/.test(w))c.push(w.slice(0,-3)+'y');if(/ed$/.test(w)){c.push(w.slice(0,-2),w.slice(0,-1));if(/(.)\1ed$/.test(w))c.push(w.slice(0,-3))}
  if(/ing$/.test(w)){c.push(w.slice(0,-3),w.slice(0,-3)+'e');if(/(.)\1ing$/.test(w))c.push(w.slice(0,-4))}
  if(/er$/.test(w))c.push(w.slice(0,-2),w.slice(0,-1));if(/est$/.test(w))c.push(w.slice(0,-3),w.slice(0,-2));if(/ly$/.test(w))c.push(w.slice(0,-2));if(/ier$/.test(w))c.push(w.slice(0,-3)+'y');if(/iest$/.test(w))c.push(w.slice(0,-4)+'y')}
 else if(L=='de'||L=='nl'){
  const suf=L=='de'?['en','er','es','em','e','n','s','st','t','te','ten','tet','et']:['en','e','s','t','te','ten','de','den','d','er','st'];
  suf.forEach(s=>{if(w.length>s.length+2&&w.endsWith(s)){const b=w.slice(0,-s.length);c.push(b,b+'en',b+'n',b+'e')}});
  if(L=='de'){if(/^ge.+t$/.test(w))c.push(w.slice(2,-1)+'en');if(/^ge.+en$/.test(w))c.push(w.slice(2))}
  if(L=='nl'&&/^ge.+[dt]$/.test(w))c.push(w.slice(2,-1)+'en',w.slice(2)+'en')}
 else if(L=='eo'){
  let b=w.replace(/[jn]+$/,'');c.push(b);
  if(/(as|is|os|us)$/.test(b))c.push(b.slice(0,-2)+'i');if(/u$/.test(b)&&b.length>3)c.push(b.slice(0,-1)+'i');if(/i$/.test(b)){}
  if(/[aeo]$/.test(b)){const r=b.slice(0,-1);c.push(r+'o',r+'a',r+'e',r+'i')}}
if(X.lemmas){X.lemmas(L,w).forEach(x=>{if(x&&x!==w)c.push(x)})}
 if(L=='en')c.slice().forEach(x=>{const y=x.replace(/our$/,'or').replace(/ise$/,'ize').replace(/yse$/,'yze').replace(/isation$/,'ization').replace(/tre$/,'ter').replace(/ll(ed|ing)$/,'l$1');if(y!==x)c.push(y)});
 const r=[...new Set(c)];if(Object.keys(LEMC).length>40000)for(const k in LEMC)delete LEMC[k];LEMC[ck]=r;return r}
function funcKeys(low,L){
 if(L=='en'){const c=X.clit?X.clit(low):low;return c&&c!==low?[low,c]:[low]}
 if(L=='eo'){const b=low.replace(/[jn]+$/,'');return b!==low?[low,b]:[low]}
 return[low]}
function mkDerived(ix,w,d){
 const pr=d.parts;let r=Math.max(...pr.map(p=>p.r),d.floor||1);r=Math.min(r,ix.ord.length);
 const head=pr[pr.length-1];
 return{w,r,id:'drv|'+w,pos:head.pos,mean:pr.map(p=>p.w+' = '+String(p.mean||'').split(GSEP)[0]).join(' + '),rd:'',lv:ix.ord[r-1],pa:[],kn:'',der:d.label,parts:pr.map(p=>p.w+'('+p.lv+')'),cmp:d.cmp?1:0}}
function segWords(text,ix,L){
 const re=/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*|\d+(?:[.,]\d+)*/gu,W=[];let m;
 while((m=re.exec(text)))W.push({s:m[0],i:m.index,e:m.index+m[0].length});
 const out=[];let k=0;
 const sentStart=idx=>{const pre=text.slice(0,W[idx].i).replace(/[\s"'“”‘’(\[«»¿¡-]+$/,'');return !pre||/[.!?…\n]$/.test(pre)};
 while(k<W.length){const w=W[k];
  if(/^\d/.test(w.s)){out.push({t:'n',i:w.i,e:w.e,s:w.s});k++;continue}
  const low0=w.s.toLowerCase().replace(/’/g,"'"),fk=funcKeys(low0,L);let hit=null;
  for(let n=Math.min(3,W.length-k,ix.maxLen);n>=1&&!hit;n--){
   const ws=W.slice(k,k+n).map(x=>x.s.toLowerCase().replace(/’/g,"'"));
   const fl=n==1?lemmas(ws[0],L):lemmas(ws[0],L).slice(0,6).map(x=>x);
   for(const f of fl){const key=n==1?f:[f,...ws.slice(1)].join(' '),v=ix.voc.get(key);if(v){hit={n,v,f:f!==ws[0]};break}}
   if(!hit&&n>1){const key=ws.join(' '),v=ix.voc.get(key);if(v)hit={n,v}}}
  /* homograf: kata fungsi (das, may, der…) yang di DB berupa nomina → tetap kata fungsi */
  if(hit&&hit.n==1&&hit.v.pos=='N'&&fk.some(x=>ix.func.has(x)))hit=null;
  if(hit){const l=W[k+hit.n-1];out.push({t:'w',v:hit.v,i:w.i,e:l.e,s:text.slice(w.i,l.e),infl:hit.f});k+=hit.n;continue}
  const low=low0;
  if(fk.some(x=>ix.func.has(x))||w.s.length==1){out.push({t:'f',i:w.i,e:w.e,s:w.s});k++;continue}
  /* derivasi: majemuk (de/nl/eo), afiks (en/eo), partisip eo → level = tertinggi dari bagian-bagiannya */
  const cap=/^[A-ZÀ-ÖŜĜĤĴĈŬ]/.test(w.s)&&L!='de'&&!sentStart(k);
  if(X.derive&&!cap&&!/^\d/.test(w.s)){
   const look=q=>{const v=ix.voc.get(q);return v&&!v.alt?v:null};
   let d=null;for(const f of [low,...lemmas(low,L).slice(1,5)]){d=X.derive(L,f,look,ix.ord);if(d)break}
   if(d){out.push({t:'w',v:mkDerived(ix,w.s.toLowerCase(),d),i:w.i,e:w.e,s:w.s,infl:true,der:1});k++;continue}}
  out.push({t:cap?'name':'u',i:w.i,e:w.e,s:w.s});k++}
 return out}
const ABBR=/(?:^|[\s(])(?:mr|mrs|ms|dr|prof|st|sr|jr|vs|etc|e\.g|i\.e|no|nr|z\.b|bzw|usw|ca|ggf|d\.h|u\.a|z\.t|ir|drs|mw|mevr|dhr|enz|bijv|o\.a|inc|ltd|co|fig|vol|approx|cf|sra|sro|ĝ)$/i;
function splitSents(text,L){
 const out=[];
 if(CJK(L)){const re=/[^。！？!?\n]+[。！？!?]*[」』）)]*|\n/g;let m;
  while((m=re.exec(text))){const s=m[0];if(!s.trim())continue;out.push({s:s.trim(),i:m.index+s.search(/\S/),e:m.index+s.search(/\S/)+s.trim().length})}
  return out}
 let start=0;const push=(a,b)=>{const t=text.slice(a,b),l=t.length-t.trimStart().length,u=t.trim();if(u)out.push({s:u,i:a+l,e:a+l+u.length})};
 const re=/[.!?…]+["”’')\]»]*(?=\s|$)|\n/g;let m;
 while((m=re.exec(text))){
  const end=m.index+m[0].length;
  if(m[0]!=='\n'&&m[0][0]=='.'){
   const af=text.slice(end).match(/^\s*(\S)/);
   if(ABBR.test(text.slice(Math.max(0,m.index-8),m.index)))continue;
   if(af&&/[a-zà-ÿäöüßĉĝĥĵŝŭ]/.test(af[1]))continue}
  push(start,end);start=end}
 push(start,text.length);
 return out}

/* ───── analisis ───── */
function subsFor(ix,it,T){
 const seen=new Set([it.w]),r=[];
 const push=v=>{if(v.r<=T&&!seen.has(v.w)&&!/\s\/\s/.test(v.w)&&!v.alt){seen.add(v.w);r.push(v)}};
 (ix.byId.get(it.id)||[]).forEach(push);
 const pa=it.pa||[];
 if(r.length<3&&pa.length)(ix.gloss.get(pa[0])||[]).forEach(v=>{if(v.id!=it.id&&v.pos==it.pos&&v.pa&&v.pa[0]==pa[0])push(v)});
 return r.sort((a,b)=>a.r-b.r||a.w.length-b.w.length).slice(0,4)}
const AUXJ=new Set(['いる','ある','しまう','くれる','もらう','あげる','みる','おく','いく','くる','くださる','やる','なさる','いただく','もらえる']);
function analyze(D,o){
 const L=o.L,text=String(o.text||'').replace(/\r\n?/g,'\n'),ix=buildIndex(D,L),T=Math.max(1,Math.min(o.T||1,ix.ord.length));
 const toks=CJK(L)?segCJK(text,ix,L):segWords(text,ix,L);
 const sents=splitSents(text,L).map((s,k)=>({...s,k,va:0,ga:0,un:0,n:0}));
 const sentOf=pos=>{let lo=0,hi=sents.length-1;while(lo<=hi){const m=(lo+hi)>>1,s=sents[m];if(pos<s.i)hi=m-1;else if(pos>=s.e)lo=m+1;else return s}return null};
 const tr=String(o.trans||'').toLowerCase(),hasTr=!!tr.trim();
 const V={ok:new Map(),above:new Map(),unk:new Map()};let content=0,known=0,okN=0,abN=0,unN=0,aligned=0;
 const add=(m,key,t,extra)=>{let it=m.get(key);if(!it){it={...extra,n:0,forms:new Set(),sent:[]};m.set(key,it)}it.n++;it.forms.add(t.s);const s=sentOf(t.i);if(s&&!it.sent.includes(s.k))it.sent.push(s.k);return it};
 if(L=='ja'){let pv=null;for(const t of toks){if(t.t=='p')continue;
  if(t.t=='w'&&AUXJ.has(t.v.w)&&pv&&/[てで]$/.test(pv.s)){t.t='f';t.aux=1}pv=t}}
 toks.forEach(t=>{
  const s=sentOf(t.i);t.sk=s?s.k:-1;
  if(t.t=='w'){content++;known++;t.r=t.v.r;t.ok=t.v.r<=T;
   const it=add(t.ok?V.ok:V.above,t.v.id+'|'+t.v.w,t,{w:t.v.w,id:t.v.id,r:t.v.r,lv:t.v.lv,mean:t.v.mean,rd:t.v.rd,pos:t.v.pos,kn:t.v.kn,pa:t.v.pa,der:t.v.der,parts:t.v.parts});
   if(t.ok)okN++;else{abN++;if(s)s.va++}
   if(hasTr){const al=String(t.v.mean||'').toLowerCase().split(GSEP).some(x=>x.trim().length>=3&&tr.includes(x.trim()));if(al){aligned++;t.al=1}}
   if(s)s.n++}
  else if(t.t=='u'){content++;unN++;t.ok=false;add(V.unk,t.s.toLowerCase(),t,{w:t.s});if(s){s.un++;s.n++}}
  else if(t.t=='name'){t.ok=true}});
 for(const it of V.above.values())it.subs=subsFor(ix,it,T);
 /* grammar: pola DB + bentuk konjugasi */
 const G={ok:new Map(),above:new Map()};
 const tokStart=new Map(),tokEnd=new Set();toks.forEach(t=>{tokStart.set(t.i,t);tokEnd.add(t.e)});
 const tokAt=pos=>{const a=tokStart.get(pos);if(a)return a;let lo=0,hi=toks.length-1;while(lo<=hi){const m=(lo+hi)>>1,t=toks[m];if(pos<t.i)hi=m-1;else if(pos>=t.e)lo=m+1;else return t}return null};
 const addG=(key,title,r,lv,mean,at,src)=>{const m=r<=T?G.ok:G.above;let it=m.get(key);
  if(!it){it={title,r,lv,mean,n:0,sent:[],src};m.set(key,it)}it.n++;const s=sentOf(at);if(s){if(!it.sent.includes(s.k))it.sent.push(s.k);if(r>T)s.ga++}};
 const RS=X.ruleSet?X.ruleSet(L,ix.ord):[];
 const ctx={has:w=>ix.voc.has(w),isInf:w=>{const v=ix.voc.get(String(w).toLowerCase());return !!v&&v.pos=='V'}};
 if(ix.pats.length||RS.length){
  for(const s of sents){const seg=text.slice(s.i,s.e),base=s.i,used=[];
   for(const p of ix.pats){p.re.lastIndex=0;let m;
    while((m=p.re.exec(seg))){const a=base+m.index,b=a+m[0].length;if(!m[0].length){p.re.lastIndex++;continue}
     const ts=tokAt(a),okS=ts&&(ts.i==a||(ts.t=='w'&&ts.infl&&CJK(L)&&L=='ja')),okE=tokEnd.has(b);
     if(okS&&okE&&!used.some(u=>a<u[1]&&b>u[0]&&u[2]>=p.len)){used.push([a,b,p.len]);addG('p|'+p.id+'|'+p.src,p.title,p.r,p.lv,p.mean,a,'db')}
     if(m.index==p.re.lastIndex)p.re.lastIndex++}}
   if(RS.length){const sg=L=='en'?seg.replace(/[’‘]/g,"'").toLowerCase():seg.replace(/[’‘]/g,"'");
    for(const RL of RS){RL.re.lastIndex=0;let m;
     while((m=RL.re.exec(sg))){
      if(!m[0].length){RL.re.lastIndex++;continue}
      if(RL.ok&&!RL.ok(m,sg,ctx)){if(RL.re.lastIndex<=m.index)RL.re.lastIndex=m.index+1;continue}
      const a=base+m.index,b=a+m[0].length;
      if(CJK(L)&&used.some(u=>a<u[1]&&b>u[0]))continue;/* sudah dicakup pola DB */
      addG('r|'+RL.id,RL.t,RL.r,RL.lv,RL.m,a,'aturan');
      if(RL.re.lastIndex<=m.index)RL.re.lastIndex=m.index+1}}}}}
 if(L=='ja')toks.forEach(t=>{if(t.t=='w'&&t.f&&FORMLV[t.f]){const[r,n]=FORMLV[t.f];addG('f|'+t.f,n,r,ix.ord[Math.min(r,ix.ord.length)-1],'',t.i,'bentuk')}});
 const gArr=m=>[...m.values()].sort((a,b)=>b.r-a.r||b.n-a.n);
 const vArr=m=>[...m.values()].sort((a,b)=>(b.r||0)-(a.r||0)||b.n-a.n);
 const lenOf=str=>CJK(L)?[...str].filter(c=>!PUN.test(c)).length:(str.match(/[\p{L}\p{M}\d]+(?:['’-][\p{L}\p{M}\d]+)*/gu)||[]).length;
 const bud=X.bud?X.bud(L,T):null;
 sents.forEach(s=>{s.len=lenOf(s.s);s.long=!!(bud&&s.len>bud[1]);s.hard=s.va+s.ga+s.un>0;s.score=s.va*2+s.ga*2+s.un+(s.long?2:0)});
 const lens=sents.map(s=>s.len),avgL=lens.length?lens.reduce((a,b)=>a+b,0)/lens.length:0;
 const lenInfo={avg:Math.round(avgL*10)/10,max:lens.length?Math.max(...lens):0,bud,unit:(X.UNIT&&X.UNIT[L])||'kata',long:sents.filter(s=>s.long).map(s=>s.k),avgOver:!!(bud&&avgL>bud[0]*1.15)};
 /* perkiraan level teks: kosakata (95% token terkenal tercakup) + grammar (pola tertinggi) */
 const hist=new Array(ix.ord.length+1).fill(0);let kn=0;toks.forEach(t=>{if(t.t=='w'){hist[t.v.r]++;kn++}});
 let vT=1;if(kn){let cum=0;vT=ix.ord.length;for(let r=1;r<=ix.ord.length;r++){cum+=hist[r];if(cum/kn>=.95){vT=r;break}}}
 let gT=1;[...G.ok.values(),...G.above.values()].forEach(x=>{if(x.r>gT)gT=x.r});
 const eT=Math.max(vT,gT),est={T:eT,vT,gT,lv:ix.ord[eT-1],vLv:ix.ord[vT-1],gLv:ix.ord[gT-1],gap:eT-T};
 /* nama / istilah yang harus dipertahankan (dipakai verify) */
 const isStart=pos=>{const pre=text.slice(Math.max(0,pos-8),pos).replace(/[\s"'“”‘’(\[«»¿¡-]+$/,'');return !pre||/[.!?…\n]$/.test(pre)};
 const names=new Set();
 toks.forEach(t=>{
  if(t.t=='name')names.add(t.s);
  else if(CJK(L)&&t.t=='u'&&t.sc=='k'&&t.s.length>=3)names.add(t.s);
  else if(CJK(L)&&t.t=='l'&&t.s.length>=2)names.add(t.s);
  else if(L=='de'&&t.t=='u'&&/^[A-ZÄÖÜ]/.test(t.s)&&t.s.length>=3&&!/(?:ung|heit|keit|schaft|ion|ität|tum|ismus|ment|ling|nis|chen|lein|ik|er|en|in|ur|ie)$/.test(t.s)&&!isStart(t.i))names.add(t.s)});
 const pct=(a,b)=>b?Math.round(a/b*1000)/10:100;
 const vtypes=V.ok.size+V.above.size;
 return{L,T,lv:ix.ord[T-1],ix,toks,sents,text,
  vocab:{ok:vArr(V.ok),above:vArr(V.above),unk:vArr(V.unk)},
  grammar:{ok:gArr(G.ok),above:gArr(G.above)},
  len:lenInfo,est,names:[...names],
  cover:{content,known,ok:okN,above:abN,unk:unN,pctDb:pct(known,content),pctTarget:pct(okN,content),pctNear:pct(toks.filter(t=>t.t=='w'&&t.v.r>=Math.max(1,T-1)&&t.v.r<=T).length,kn),types:vtypes,
   aligned,pctAlign:hasTr?pct(aligned,known):null,gTotal:G.ok.size+G.above.size,gPct:G.ok.size+G.above.size?pct(G.ok.size,G.ok.size+G.above.size):null,hasG:!!(ix.pats.length||RS.length||L=='ja')}}}

/* ───── prompt ───── */
const mn=m=>String(m||'').replace(/\s*~\s*/g,' / ');
const gClean=t=>String(t).replace(/[（(][^）)]*[）)]/g,'').replace(/\s+/g,' ').trim();
const gOk=(L,t)=>!CJK(L)||/[\u3040-\u30ff\u4e00-\u9fff]/.test(String(t).replace(/[A-Za-z]+/g,''))&&!/^[A-Za-z\s]+$/.test(t)&&!/[A-Za-z]{3,}/.test(t);
function allowedGrammar(D,L,T){return D.G.filter(q=>q[1]==L&&rank(L,q[2])&&rank(L,q[2])<=T&&gOk(L,gClean(q[4]))).map(q=>[rank(L,q[2]),q[2],gClean(q[4]),q[5]||''])}
function allowedVocab(ix,T,max){const a=[];const seen=new Set();for(const v of ix.voc.values()){if(v.r<=T&&!seen.has(v.w)){seen.add(v.w);a.push(v)}}
 a.sort((x,y)=>x.r-y.r);return a.length>max?null:a}
const LIM={ja:'Gunakan HANYA kanji, kosakata, dan pola kalimat yang termasuk level ini atau di bawahnya. Kanji di atas level boleh ditulis dalam hiragana bila katanya sendiri masih dalam level.',zh:'Gunakan HANYA kosakata dan pola kalimat sampai level ini.',def:'Gunakan HANYA kosakata dan struktur kalimat sampai level ini (kalimat pendek, kala sederhana, tanpa idiom yang sulit).'};
function buildPrompt(D,an,o){
 o=o||{};const L=an.L,lvN=an.lv,T=an.T,name=LNAME[L],ix=an.ix,lines=[];
 const num=an.sents.map((s,i)=>'['+(i+1)+'] '+s.s).join('\n');
 lines.push(`PERAN: Kamu editor materi belajar bahasa ${name}. Tugasmu mengubah TEKS ASLI di bawah menjadi teks ${name} yang SESUAI KEMAMPUAN pembelajar level ${lvN}, tanpa menghilangkan informasi pentingnya.`);
 lines.push('');
 const est=an.est,gd=X.guide?X.guide(L,T):null,bd=an.len&&an.len.bud;
 if(est){lines.push(`TINGKAT KESULITAN: teks asli ≈ ${est.lv} (kosakata ≈ ${est.vLv}, grammar ≈ ${est.gLv}); target ${lvN}${est.gap>0?` → turun ${est.gap} level`:est.gap<0?' → teks asli sudah lebih mudah dari target (jangan dipersulit; cukup rapikan)':' → level sama, rapikan elemen yang melampaui batas'}.`);
  if(est.gap>=2)lines.push('Selisih besar: jangan menerjemahkan kalimat per kalimat secara harfiah. Pecah kalimat panjang, ringkas detail kecil yang tidak penting, tetapi pertahankan semua fakta inti.')}
 if(bd)lines.push(`BATAS PANJANG KALIMAT (${lvN}): rata-rata ≤ ${bd[0]} ${an.len.unit}, tiap kalimat ≤ ${bd[1]} ${an.len.unit}.`);
 if(gd){lines.push(`STRUKTUR YANG LAZIM DI ${lvN}: ${gd[0]}`);if(gd[1]&&gd[1]!='—')lines.push(`HINDARI DI ${lvN}: ${gd[1]}`)}
 if(X.STYLE&&X.STYLE[L])lines.push('GAYA: '+X.STYLE[L]);
 lines.push('');
 lines.push('EMPAT PRINSIP (semuanya wajib):');
 lines.push('1. MEANING PRESERVATION — pertahankan semua fakta, tokoh, angka, tanggal, urutan peristiwa, sebab-akibat, dan nada teks asli. Boleh menghapus hanya hiasan yang tidak membawa informasi.');
 lines.push(`2. VOCABULARY CONSTRAINT — pakai kosakata level ${ORD[L].slice(0,T).join(' / ')} (acuan: database pembelajar). ${LIM[L]||LIM.def} Kata yang tidak masuk level: ganti dengan kata level rendah yang artinya sama, atau jelaskan dengan frasa sederhana. Jangan membuat kata baru. Jangan menurunkan terlalu jauh: pakai sebagian kosakata level ${lvN} sendiri (bukan hanya level terendah) agar teks tetap menantang tetapi terjangkau.`);
 lines.push(`3. GRAMMAR CONSTRAINT — pakai hanya pola yang sudah dipelajari sampai ${lvN} (daftar di bawah). Pecah kalimat panjang menjadi beberapa kalimat pendek; hindari anak kalimat bertingkat, bentuk pasif/kausatif rumit, dan ungkapan resmi/sastra bila di atas level.`);
 lines.push('4. NATURALNESS — hasil harus terdengar alami bagi penutur asli, bukan sekadar mengganti kata sulit dengan kata mudah. Susun ulang kalimat bila perlu. Nama orang/tempat dan istilah khusus tanpa padanan sederhana boleh dipertahankan (beri penjelasan singkat dalam bahasa Indonesia di [CATATAN]).');
 lines.push('');
 lines.push('CARA KERJA (lakukan di kepalamu, tulis hanya hasil akhir sesuai format):');
 lines.push(o.trans?'A. Pahami makna lewat TERJEMAHAN INDONESIA yang disediakan (anggap akurat; cocokkan dengan teks asli).':'A. Terjemahkan teks asli ke bahasa Indonesia yang akurat dan natural (untuk memastikan makna).');
 lines.push('B. Tulis ulang terjemahan itu dalam bahasa Indonesia yang SEDERHANA (kata umum, kalimat pendek, semua informasi tetap ada).');
 lines.push(`C. Dari versi sederhana itu, susun teks ${name} level ${lvN}. Periksa setiap kata dan pola terhadap batasan di atas sebelum menjawab.`);
 lines.push('');
 lines.push(`HASIL ANALISIS PROGRAM (database lokal, level target ${lvN}):`);
 const c=an.cover;
 lines.push(`- ${c.content} unit isi; ${c.pctDb}% ada di database; ${c.pctTarget}% sudah sesuai ${lvN}.`);
 if(an.vocab.above.length){lines.push(`- KOSAKATA DI ATAS ${lvN} (WAJIB diganti/dijelaskan):`);
  an.vocab.above.slice(0,o.maxAbove||60).forEach(v=>{const sb=(v.subs||[]).map(x=>x.w+'('+x.lv+')').join(', ');lines.push(`  • ${v.w}${v.kn?'（'+v.kn+'）':''} = ${mn(v.mean)} (${v.lv})${sb?' → alternatif level aman: '+sb:''}`)});
  if(an.vocab.above.length>(o.maxAbove||60))lines.push(`  • …dan ${an.vocab.above.length-(o.maxAbove||60)} kata lain di atas level (turunkan semuanya).`)}
 if(an.vocab.unk.length){lines.push(`- KATA YANG BELUM ADA DI DATABASE (nilai sendiri; jika kemungkinan di atas ${lvN} dan bukan nama, ganti):`);
  lines.push('  '+an.vocab.unk.slice(0,50).map(v=>v.w).join('、'))}
 if(an.grammar.above.length){lines.push(`- POLA GRAMMAR DI ATAS ${lvN} (hindari, tulis ulang kalimatnya):`);
  an.grammar.above.slice(0,40).forEach(g=>{const k=g.sent.slice(0,3).map(i=>'['+(i+1)+']').join('');lines.push(`  • ${g.title} (${g.lv})${k?' di kalimat '+k:''}`)})}
 const hard=an.sents.filter(s=>s.hard||s.long);
 if(hard.length)lines.push(`- Kalimat paling berat: ${hard.sort((a,b)=>b.score-a.score).slice(0,10).map(s=>'['+(s.k+1)+']').join(' ')} (perlu disusun ulang, bukan hanya ganti kata).`);
 if(an.len&&an.len.long.length)lines.push(`- Kalimat terlalu panjang (> ${an.len.bud[1]} ${an.len.unit}): ${an.len.long.slice(0,12).map(i=>'['+(i+1)+']').join(' ')} — pecah menjadi kalimat pendek.`);
 if(!an.vocab.above.length&&!an.grammar.above.length&&!an.vocab.unk.length)lines.push('- Tidak ada elemen di atas level. Tugasmu: pastikan teks tetap alami dan sederhana.');
 const gl=allowedGrammar(D,L,T);
 if(o.grammarList!==false&&gl.length){lines.push('');
  const cut=gl.length>260?gl.filter(x=>x[0]>=T):gl;
  lines.push(`POLA GRAMMAR YANG BOLEH (${gl.length} pola sampai ${lvN}${cut.length<gl.length?'; di bawah ini hanya level '+lvN+', semua pola level lebih rendah juga boleh':''}):`);
  lines.push(cut.map(x=>x[2]).filter((x,i,a)=>a.indexOf(x)==i).join(' | '))}
 if(o.vocabList){const av=allowedVocab(ix,T,o.vocabMax||1500);
  if(av){lines.push('');lines.push(`DAFTAR KOSAKATA ${lvN} KE BAWAH (${av.length} kata; utamakan ini, kata di luar daftar hanya bila terpaksa):`);lines.push(av.map(v=>v.w).join('、'))}}
 lines.push('');lines.push('TEKS ASLI (bernomor per kalimat):');lines.push(num);
 if(o.trans){lines.push('');lines.push('TERJEMAHAN INDONESIA (acuan makna):');lines.push(String(o.trans).trim())}
 lines.push('');
 lines.push('FORMAT JAWABAN (persis, tanpa penjelasan lain):');
 lines.push('[TEKS]');lines.push(`(teks ${name} hasil adaptasi, SATU KALIMAT PER BARIS, tanpa nomor, tanpa romanisasi)`);
 lines.push('[ARTI]');lines.push('(terjemahan Indonesia sederhana, jumlah & urutan baris SAMA dengan [TEKS])');
 lines.push('[CATATAN]');lines.push('(maks 5 butir: info yang sengaja disederhanakan/dipertahankan, nama khusus, dan kata yang masih di atas level beserta alasannya)');
 return lines.join('\n')}

/* ───── parsing & pemeriksaan jawaban AI ───── */
function parseAnswer(raw){
 const t=String(raw||'').replace(/\r\n?/g,'\n').replace(/^```[^\n]*$/gm,'').trim();
 const sec={},re=/^\s*\[(TEKS|ARTI|CATATAN)\]\s*$/gim;let m,last=null,pos=0;
 while((m=re.exec(t))){if(last)sec[last]=t.slice(pos,m.index).trim();last=m[1].toUpperCase();pos=m.index+m[0].length}
 if(last)sec[last]=t.slice(pos).trim();
 const clean=x=>String(x||'').split('\n').map(l=>l.replace(/^\s*(?:\[\d+\]|\d+[.)])\s*/,'').trim()).filter(Boolean);
 const teks=sec.TEKS!==undefined?clean(sec.TEKS):clean(t);
 return{teks,arti:clean(sec.ARTI),catatan:clean(sec.CATATAN),structured:sec.TEKS!==undefined}}
function keyItems(text,L){const s=String(text||'');
 const arab=s=>s.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/(\d),(?=\d{3}\b)/g,'$1');
 let nums=(arab(s).match(/\d+(?:[.,]\d+)?/g)||[]);
 if(CJK(L||'ja')&&X.kanjiNum){(s.match(X.KNUM)||[]).forEach(k=>{const n=X.kanjiNum(k);if(n!=null&&n>=10)nums.push(String(n))})}
 return{nums:[...new Set(nums)]}}
const hasName=(text,n)=>text.toLowerCase().indexOf(String(n).toLowerCase())>=0;
function verify(D,an0,raw){
 const pa=parseAnswer(raw),text=pa.teks.join('\n'),an=analyze(D,{L:an0.L,T:an0.T,text});
 const k0=keyItems(an0.text,an0.L),k1=keyItems(text,an0.L),has=(arr,x)=>arr.indexOf(x)>=0;
 const lostNums=k0.nums.filter(x=>!has(k1.nums,x)),lostNames=(an0.names||[]).filter(x=>!hasName(text,x));
 const bad=an.vocab.above.length+an.grammar.above.length;
 const ln=an.len||{long:[],avgOver:false},nS=Math.max(1,an.sents.length),longBad=ln.long.length>Math.max(0,Math.floor(nS*.1))||ln.avgOver,longSome=ln.long.length>0;
 const unkOk=an.vocab.unk.length<=Math.ceil(an.cover.content*.03);
 const verdict=!text.trim()?'kosong':bad==0&&unkOk&&!longBad?'lulus':bad<=3&&!(ln.long.length>nS*.34)?'hampir':'revisi';
 const near=an.cover.pctNear;
 return{pa,an,text,lostNums,lostNames,verdict,longN:ln.long.length,longSome,avgOver:ln.avgOver,
  tooEasy:an.T>=3&&near!=null&&near<12&&an.cover.known>=15,
  ratio:an0.text.replace(/\s/g,'').length?Math.round(text.replace(/\s/g,'').length/an0.text.replace(/\s/g,'').length*100):0,
  sentDiff:pa.teks.length-an0.sents.length,artiMismatch:pa.arti.length&&pa.arti.length!=pa.teks.length}}
function revisePrompt(D,an0,v){
 const an=v.an,L=an.L,name=LNAME[L],lvN=an.lv,l=[];
 l.push(`Teks ${name} hasil adaptasimu sebelumnya masih punya masalah terhadap level ${lvN} (kosakata/grammar di atas level atau kalimat terlalu panjang). Perbaiki HANYA bagian bermasalah, pertahankan sisanya dan semua makna, lalu jawab dengan format yang sama ([TEKS], [ARTI], [CATATAN]).`);
 l.push('');
 if(an.vocab.above.length){l.push(`KOSAKATA DI ATAS ${lvN} (ganti):`);an.vocab.above.slice(0,40).forEach(x=>{const sb=(x.subs||[]).map(y=>y.w+'('+y.lv+')').join(', ');const ks=x.sent.slice(0,3).map(i=>'['+(i+1)+']').join('');l.push(`• ${x.w} = ${mn(x.mean)} (${x.lv})${ks?' kalimat '+ks:''}${sb?' → '+sb:''}`)})}
 if(an.grammar.above.length){l.push('');l.push('POLA GRAMMAR DI ATAS LEVEL (tulis ulang kalimatnya):');an.grammar.above.slice(0,30).forEach(x=>{const ks=x.sent.slice(0,3).map(i=>'['+(i+1)+']').join('');l.push(`• ${x.title} (${x.lv})${ks?' kalimat '+ks:''}`)})}
 if(an.len&&an.len.long.length){l.push('');l.push(`KALIMAT TERLALU PANJANG (batas ${an.len.bud[1]} ${an.len.unit} per kalimat, rata-rata ≤ ${an.len.bud[0]}): `+an.len.long.slice(0,15).map(i=>'['+(i+1)+']').join(' ')+' — pecah menjadi kalimat pendek.')}
 if(an.vocab.unk.length){l.push('');l.push('KATA TAK DIKENAL DATABASE (periksa; ganti bila di atas level & bukan nama): '+an.vocab.unk.slice(0,30).map(x=>x.w).join('、'))}
 if(v.lostNums.length||v.lostNames.length){l.push('');l.push('INFORMASI YANG HILANG DARI TEKS ASLI (kembalikan):'+(v.lostNums.length?' angka '+v.lostNums.join(', ')+';':'')+(v.lostNames.length?' nama/istilah '+v.lostNames.join(', ')+';':''))}
 l.push('');l.push('TEKS HASIL ADAPTASI SAAT INI (bernomor):');l.push(v.pa.teks.map((s,i)=>'['+(i+1)+'] '+s).join('\n'));
 l.push('');l.push('TEKS ASLI (untuk memeriksa makna):');l.push(an0.sents.map((s,i)=>'['+(i+1)+'] '+s.s).join('\n'));
 return l.join('\n')}

/* deteksi bahasa dari teks */
function detect(text){const s=String(text||'');if(/[\u3041-\u30ff]/.test(s))return'ja';if(RK.test(s))return'zh';
 const w=(s.toLowerCase().match(/[\p{L}]+/gu)||[]),sc={};['en','de','nl','eo'].forEach(l=>{const st=new Set(STOP[l]);sc[l]=w.reduce((a,x)=>a+(st.has(x)?1:0),0)+(l=='eo'?w.filter(x=>/[ĉĝĥĵŝŭ]/.test(x)).length*3:0)});
 return Object.keys(sc).sort((a,b)=>sc[b]-sc[a])[0]||'en'}

g.ADP={r2k,kanaVariants,ORD,LNAME,rank,buildIndex,analyze,buildPrompt,parseAnswer,verify,revisePrompt,detect,allowedGrammar,allowedVocab,CJK,splitSents,FORMLV};
})(typeof window!=='undefined'?window:globalThis);
