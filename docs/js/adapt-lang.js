/* Vortaro — adapt-lang.js: PROFIL PER BAHASA untuk mesin Adaptasi Level (adapt.js). Murni logika, tanpa DOM.
   Berisi, untuk tiap bahasa (ja zh en de nl eo):
   · func    — kata fungsi tambahan (tidak dihitung sebagai kosakata)
   · lemmas  — kandidat lemma tambahan (morfologi: bentuk tak beraturan, klitik, partisip, jamak…)
   · derive  — penurunan kata yang tak ada di DB (kata majemuk de/nl, afiks en/eo, partisip eo) → level = tertinggi dari bagian-bagiannya
   · RULES   — aturan grammar (regex) untuk bahasa yang DB-nya tak punya pola permukaan: en de nl eo, + zh (kurasi HSK) + ja (tambahan)
   · BUD     — anggaran panjang kalimat per level [rata-rata, maksimum] (kata untuk en/de/nl/eo, karakter untuk ja/zh)
   · GUIDE   — struktur yang layak / dihindari per level (masuk ke prompt)
   Dipakai lewat window.ADPL; adapt.js tetap berfungsi bila berkas ini tidak dimuat (semua pemakaian dijaga). */
(function(g){
'use strict';
const X={RULES:{},func:{},BUD:{},GUIDE:{},UNIT:{ja:'karakter',zh:'karakter',en:'kata',de:'kata',nl:'kata',eo:'kata'}};
const W=s=>s.split(/\s+/).filter(Boolean);
const SET=s=>new Set(W(s));
const rank=(ord,lv)=>ord.indexOf(lv)+1;

/* ═════════ anggaran panjang kalimat [rata-rata, maks] per level (indeks = level-1) ═════════ */
X.BUD.ja=[[14,24],[20,34],[28,46],[38,62],[50,90]];
X.BUD.zh=[[8,13],[10,17],[14,24],[18,31],[24,42],[30,52],[40,70]];
X.BUD.en=[[7,11],[10,16],[15,23],[20,31],[26,41],[32,52]];
X.BUD.de=[[7,11],[10,16],[14,22],[19,30],[25,40],[32,52]];
X.BUD.nl=X.BUD.de;
X.BUD.eo=[[6,10],[9,15],[13,21],[18,29],[24,38],[32,50]];

/* ═════════ kata fungsi tambahan ═════════ */
X.func.en=W("down up out off over away back about around along through across into onto by apart ahead together aside forward after before between under above below near behind beside beyond within without toward towards against during until since while n't 's 're 've 'll 'd 'm cannot gonna wanna gotta ok okay yes no oh well please thanks thank hello hi bye mr mrs ms dr sir madam shall ought upon whom whose whoever whatever whenever wherever however");
X.func.de=W("würde würden würdest würdet hätte hätten hättest hättet wäre wären wärst wärt wird wirst werde werden werdet kann kannst können könnt könnte könnten muss musst müssen müsst musste mussten müsste müssten soll sollst sollen sollt sollte sollten will willst wollen wollt wollte wollten darf darfst dürfen dürft durfte durften dürfte mag magst mögen mögt mochte möchte möchten mein meine meinen meinem meiner meines dein deine deinen deinem deiner unser unsere unseren unserem unserer euer eure euren ihr ihre ihren ihrem ihrer sein seine seinen seinem seiner dieser diese dieses diesen diesem jeder jede jedes jeden jedem welche welcher welches welchen welchem man jemand niemand etwas nichts alles alle allen aller allem viele vielen mehr weniger kein keinen keinem keiner keines doch ja nein bitte danke hallo tschüss aber denn weil dass daß ob wenn als wie wo wann warum wieso weshalb wer wen wem wessen was womit wofür worüber dabei dafür damit dazu davon daran darauf darin darum deshalb deswegen trotzdem außerdem also sonst jedoch dagegen hier da dort jetzt heute gestern morgen immer nie oft manchmal bald schon noch erst wieder mal nun ganz gar fast eher etwa ca zu zum zur sehr so auch nur schon sogar vielleicht");
X.func.nl=W("zou zouden zal zult zullen kan kunt kunnen kon konden moet moeten moest moesten wil wilt willen wilde wilden mag mogen mocht mochten ben bent is zijn was waren geweest heb hebt heeft hebben had hadden word wordt worden werd werden mijn mijne jouw jouwe uw zijn haar ons onze hun hen hem haar jullie dit deze zo dat die er hier daar nu toen dan nog al wel toch maar ook echt zeer erg heel veel weinig meer minder niets iets iemand niemand alles ieder iedere elke elk andere ja nee alsjeblieft dank bedankt hallo doei omdat want dus maar dat als of toen terwijl hoe waar wanneer waarom wie wat welke welk waarmee waarvoor daarvoor daarmee ermee erover eraan erop erin eruit ernaar erbij erdoor deze die");
X.func.eo=(()=>{const o=W("mi vi li ŝi ĝi ni ili oni si mia via lia ŝia ĝia nia ilia sia unu du tri kvar kvin ses sep ok naŭ dek cent mil la kaj aŭ sed ĉar ke se ol nek ĉu jen ja nu do tial tamen plej pli tre tro nur ankaŭ ankoraŭ jam ne nun tuj tiam ĉiam neniam ofte foje al ĝis de da en el pri por per kun sen sur sub super tra trans ekster inter anstataŭ antaŭ apud ĉe ĉirkaŭ dum kontraŭ krom laŭ malgraŭ post preter pro ĉi jes bonvolu dankon saluton adiaŭ almenaŭ kvankam kvazaŭ eĉ ĝuste hodiaŭ hieraŭ morgaŭ ĉirkaŭe hejme ĉu mem ambaŭ ĉiuj ĉio");
 ['ki','ti','i','ĉi','neni'].forEach(p=>['u','o','a','e','es','el','am','al','om'].forEach(s=>o.push(p+s)));return o})();
X.func.zh=[];X.func.ja=[];

/* ═════════ morfologi: kandidat lemma tambahan ═════════ */
const EN_IRR_EXTRA={sought:'seek',led:'lead',fed:'feed',fought:'fight',dealt:'deal',dug:'dig',hung:'hang',meant:'mean',swept:'sweep',wept:'weep',lit:'light',shot:'shoot',shone:'shine',struck:'strike',swung:'swing',tore:'tear',torn:'tear',bit:'bite',bitten:'bite',blew:'blow',blown:'blow',ground:'grind',forgave:'forgive',forgiven:'forgive',froze:'freeze',frozen:'freeze',lent:'lend',rose:'rise',risen:'rise',shook:'shake',shaken:'shake',stole:'steal',stolen:'steal',woke:'wake',woken:'wake',wrote:'write',threw:'throw',thrown:'throw',grew:'grow',grown:'grow',drew:'draw',drawn:'draw',showed:'show',shown:'show',became:'become',sang:'sing',sung:'sing',swam:'swim',swum:'swim',drank:'drink',drunk:'drink',hid:'hide',hidden:'hide',rode:'ride',ridden:'ride',rang:'ring',rung:'ring',sank:'sink',sunk:'sink',stuck:'stick',swore:'swear',sworn:'swear',beat:'beat',beaten:'beat',bent:'bend',bound:'bind',bled:'bleed',bred:'breed',clung:'cling',crept:'creep',flung:'fling',fled:'flee',leapt:'leap',slid:'slide',spun:'spin',spat:'spit',split:'split',sprang:'spring',sprung:'spring',stung:'sting',strove:'strive',swelled:'swell',taught:'teach',thrust:'thrust',trod:'tread',wound:'wind',wrung:'wring',lay:'lie',lain:'lie',laid:'lay',mice:'mouse',lives:'life',wives:'wife',knives:'knife',leaves:'leaf',shelves:'shelf',wolves:'wolf',thieves:'thief',loaves:'loaf',halves:'half',geese:'goose',oxen:'ox',criteria:'criterion',phenomena:'phenomenon',analyses:'analysis',crises:'crisis',theses:'thesis',bases:'base',data:'datum',media:'medium',busses:'bus',gases:'gas',lying:'lie',dying:'die',tying:'tie',happier:'happy',happiest:'happy',easier:'easy',easiest:'easy',busier:'busy',busiest:'busy',earlier:'early',earliest:'early',luckier:'lucky',heavier:'heavy',funnier:'funny',further:'far',farther:'far',elder:'old',eldest:'old',older:'old',oldest:'old',less:'little',least:'little',more:'much',most:'much'};
const DE_IRR_EXTRA={wird:'werden',wirst:'werden',werde:'werden',werdet:'werden',würde:'werden',würden:'werden',würdest:'werden',würdet:'werden',hat:'haben',hast:'haben',habe:'haben',habt:'haben',hatten:'haben',hattest:'haben',hattet:'haben',hätte:'haben',hätten:'haben',hättest:'haben',hättet:'haben',wäre:'sein',wären:'sein',wärst:'sein',wärt:'sein',sei:'sein',seien:'sein',seiest:'sein',gewesen:'sein',könnte:'können',könnten:'können',könntest:'können',könnt:'können',kannst:'können',konnten:'können',musst:'müssen',müsst:'müssen',müsste:'müssen',müssten:'müssen',mussten:'müssen',sollst:'sollen',sollt:'sollen',sollten:'sollen',wollen:'wollen',willst:'wollen',wollt:'wollen',wollten:'wollen',darfst:'dürfen',dürft:'dürfen',durften:'dürfen',dürfte:'dürfen',dürften:'dürfen',magst:'mögen',mögt:'mögen',mochten:'mögen',möchten:'mögen',weißt:'wissen',wisst:'wissen',wussten:'wissen',wüsste:'wissen',gehst:'gehen',geht:'gehen',ginge:'gehen',gingen:'gehen',kamen:'kommen',käme:'kommen',kommst:'kommen',kommt:'kommen',sahen:'sehen',siehst:'sehen',sehe:'sehen',nahmen:'nehmen',nimmst:'nehmen',nähme:'nehmen',gaben:'geben',gäbe:'geben',gibst:'geben',fanden:'finden',fände:'finden',standen:'stehen',stünde:'stehen',blieben:'bleiben',liefen:'laufen',läufst:'laufen',schrieben:'schreiben',lasen:'lesen',liest:'lesen',liesest:'lesen',sprachen:'sprechen',sprichst:'sprechen',fuhren:'fahren',fährst:'fahren',aßen:'essen',isst:'essen',trank:'trinken',tranken:'trinken',dachten:'denken',dächte:'denken',brachten:'bringen',brächte:'bringen',wusste:'wissen',ließen:'lassen',lässt:'lassen',ließe:'lassen',hielten:'halten',hältst:'halten',trugen:'tragen',trägst:'tragen',fielen:'fallen',fällt:'fallen',verstanden:'verstehen',verstünde:'verstehen',bekamen:'bekommen',begannen:'beginnen',gewannen:'gewinnen',trafen:'treffen',triffst:'treffen',trifft:'treffen',verloren:'verlieren',baten:'bitten',schienen:'scheinen',schliefen:'schlafen',schläfst:'schlafen',tat:'tun',tun:'tun',tust:'tun',tut:'tun',getan:'tun',täte:'tun',taten:'tun',lagen:'liegen',saßen:'sitzen',zogen:'ziehen',riefen:'rufen',halfen:'helfen',hilfst:'helfen',gewusst:'wissen',gekonnt:'können',gemusst:'müssen',gewollt:'wollen',gedurft:'dürfen',gemocht:'mögen',gesollt:'sollen',besser:'gut',beste:'gut',besten:'gut',bester:'gut',bestem:'gut',bestes:'gut',mehr:'viel',meisten:'viel',meiste:'viel',höher:'hoch',hohe:'hoch',hohen:'hoch',hoher:'hoch',hohem:'hoch',hohes:'hoch',lieber:'gern',liebsten:'gern',am:'an',ans:'an',aufs:'auf',beim:'bei',fürs:'für',ins:'in',im:'in',vom:'von',zum:'zu',zur:'zu',ums:'um',übers:'über',daß:'dass',kenntnis:'kennen',kannte:'kennen',kannten:'kennen',nannte:'nennen',genannt:'nennen',rannte:'rennen',gerannt:'rennen',brannte:'brennen',gebrannt:'brennen',sandte:'senden',gesandt:'senden',wandte:'wenden',gewandt:'wenden',bat:'bitten',gebeten:'bitten',schnitt:'schneiden',geschnitten:'schneiden',schloss:'schließen',geschlossen:'schließen',zeigte:'zeigen',lud:'laden',schlug:'schlagen',geschlagen:'schlagen',stieg:'steigen',gestiegen:'steigen',flog:'fliegen',geflogen:'fliegen',wuchs:'wachsen',gewachsen:'wachsen',starb:'sterben',gestorben:'sterben',wusch:'waschen',gewaschen:'waschen',warf:'werfen',geworfen:'werfen',zwang:'zwingen',gezwungen:'zwingen',lügt:'lügen',log:'lügen',gelogen:'lügen',stahl:'stehlen',gestohlen:'stehlen',sprang:'springen',gesprungen:'springen',sank:'sinken',gesunken:'sinken',schwieg:'schweigen',geschwiegen:'schweigen',entschied:'entscheiden',entschieden:'entscheiden',unterschied:'unterscheiden',beschloss:'beschließen',beschlossen:'beschließen',erhielt:'erhalten',erhalten:'erhalten',empfahl:'empfehlen',empfohlen:'empfehlen',vergaß:'vergessen',vergessen:'vergessen',gewann:'gewinnen',gelang:'gelingen',gelungen:'gelingen',geschah:'geschehen',geschehen:'geschehen',passierte:'passieren',galt:'gelten',gegolten:'gelten',half:'helfen',gelitten:'leiden',litt:'leiden',verbrachte:'verbringen',verbracht:'verbringen',erfand:'erfinden',erfunden:'erfinden',verbot:'verbieten',verboten:'verbieten',anbot:'anbieten',angeboten:'anbieten',bot:'bieten',geboten:'bieten'};
const NL_IRR_EXTRA={zei:'zeggen',zeiden:'zeggen',gezegd:'zeggen',zegt:'zeggen',bezocht:'bezoeken',bezochten:'bezoeken',zou:'zullen',zouden:'zullen',zal:'zullen',zult:'zullen',zullen:'zullen',kon:'kunnen',konden:'kunnen',kunt:'kunnen',gekund:'kunnen',moest:'moeten',moesten:'moeten',gemoeten:'moeten',wilde:'willen',wilden:'willen',wilt:'willen',gewild:'willen',mocht:'mogen',mochten:'mogen',gemogen:'mogen',gaan:'gaan',ga:'gaan',gaat:'gaan',gingen:'gaan',kwamen:'komen',komt:'komen',kom:'komen',zagen:'zien',zie:'zien',keek:'kijken',keken:'kijken',gekeken:'kijken',dacht:'denken',dachten:'denken',bracht:'brengen',brachten:'brengen',kocht:'kopen',kochten:'kopen',gekocht:'kopen',zocht:'zoeken',zochten:'zoeken',gezocht:'zoeken',vroeg:'vragen',vroegen:'vragen',gevraagd:'vragen',woonde:'wonen',gewoond:'wonen',werkte:'werken',gewerkt:'werken',speelde:'spelen',gespeeld:'spelen',maakte:'maken',maakten:'maken',gemaakt:'maken',leefde:'leven',geleefd:'leven',sprak:'spreken',spraken:'spreken',gesproken:'spreken',vonden:'vinden',stonden:'staan',zaten:'zitten',liepen:'lopen',lag:'liggen',lagen:'liggen',las:'lezen',lazen:'lezen',schreven:'schrijven',gaven:'geven',namen:'nemen',kenden:'kennen',bleven:'blijven',reden:'rijden',aten:'eten',dronken:'drinken',sliepen:'slapen',begonnen:'beginnen',begonnen:'beginnen',begrepen:'begrijpen',begreep:'begrijpen',begrepen:'begrijpen',verstond:'verstaan',verstaan:'verstaan',vergat:'vergeten',vergeten:'vergeten',verloor:'verliezen',verloren:'verliezen',ontving:'ontvangen',ontvangen:'ontvangen',besloot:'besluiten',besloten:'besluiten',kreeg:'krijgen',kregen:'krijgen',trok:'trekken',trokken:'trekken',viel:'vallen',vielen:'vallen',hield:'houden',hielden:'houden',liet:'laten',lieten:'laten',vertrok:'vertrekken',vertrokken:'vertrekken',schreef:'schrijven',sloot:'sluiten',gesloten:'sluiten',opende:'openen',geopend:'openen',won:'winnen',wonnen:'winnen',zong:'zingen',zongen:'zingen',zwom:'zwemmen',zwommen:'zwemmen',stierf:'sterven',gestorven:'sterven',koos:'kiezen',gekozen:'kiezen',vloog:'vliegen',gevlogen:'vliegen',bood:'bieden',geboden:'bieden',beter:'goed',best:'goed',beste:'goed',meer:'veel',meeste:'veel',minder:'weinig',liever:'graag',eerder:'eerder',mensen:'mens',kinderen:'kind',eieren:'ei',steden:'stad',dagen:'dag',wegen:'weg',glazen:'glas',huizen:'huis',goden:'god',lonen:'loon',gedaan:'doen',doe:'doen',doen:'doen',deden:'doen',weten:'weten',wisten:'weten',gewist:'weten',wist:'weten',ziet:'zien',zien:'zien',gezien:'zien',komen:'komen',gekomen:'komen',gebracht:'brengen',gedacht:'denken',gegeven:'geven',genomen:'nemen',gevonden:'vinden',gestaan:'staan',gezeten:'zitten',gelopen:'lopen',geschreven:'schrijven',gegeten:'eten',gedronken:'drinken',geslapen:'slapen',gebleven:'blijven',gereden:'rijden',gelaten:'laten',gehouden:'houden',gevallen:'vallen',getrokken:'trekken',gewonnen:'winnen',gezongen:'zingen',gezwommen:'zwemmen',gekregen:'krijgen'};
const EO_PART=/^(.*?)(ant|int|ont|at|it|ot)(a|aj|an|ajn|e|o|oj|on|ojn)$/;

function clit(low){/* klitik Inggris → bentuk dasar */
 if(/^(can|won|shan)'t$/.test(low))return {can:'can',won:'will',shan:'shall'}[low.slice(0,-2)];
 if(/n't$/.test(low))return low.slice(0,-3);
 const m=low.match(/^(.+?)'(s|re|ve|ll|d|m)$/);if(m)return m[1];
 return low}
X.clit=clit;

X.lemmas=function(L,w){
 const c=[];
 if(L=='en'){
  const x=EN_IRR_EXTRA[w];if(x)c.push(x);
  if(w.indexOf("'")>=0){const b=clit(w);if(b&&b!==w){c.push(b);const e=EN_IRR_EXTRA[b];if(e)c.push(e);
   if(/s$/.test(b))c.push(b.slice(0,-1));if(/ied$|ies$/.test(b))c.push(b.slice(0,-3)+'y')}}
  if(/^s?(?:he|she|it)'s$/.test(w))c.push(w.replace(/'s$/,''));
  if(/ies$/.test(w))c.push(w.slice(0,-3)+'y');
  if(/ves$/.test(w))c.push(w.slice(0,-3)+'f',w.slice(0,-3)+'fe');
  if(/oes$/.test(w))c.push(w.slice(0,-2));
  if(/ically$/.test(w))c.push(w.slice(0,-4),w.slice(0,-6)+'y');
  if(/ally$/.test(w))c.push(w.slice(0,-2));
  if(/ily$/.test(w))c.push(w.slice(0,-3)+'y');
  if(/ably$|ibly$/.test(w))c.push(w.slice(0,-1)+'e');
  if(/ier$|iest$/.test(w))c.push(w.replace(/ie(r|st)$/,'y'));
  if(/(.)\1(er|est|ed|ing)$/.test(w))c.push(w.replace(/(.)\1(er|est|ed|ing)$/,'$1'));
  if(/(er|est)$/.test(w))c.push(w.replace(/(er|est)$/,'e'));
 }
 else if(L=='de'){
  const x=DE_IRR_EXTRA[w];if(x)c.push(x);
  const um=s=>s.replace(/äu/g,'au').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u');
  const sx=['','e','er','en','n','es','s'];
  /* jamak/umlaut: Häuser→Haus, Bücher→Buch, Äpfel→Apfel */
  for(const s of ['er','e','en','n','']){if(w.length>s.length+2&&w.endsWith(s)){const b=s?w.slice(0,-s.length):w;const u=um(b);if(u!==b){c.push(u);if(u.endsWith('el')||u.endsWith('er'))c.push(u)}}}
  /* feminin -in/-innen */
  if(/innen$/.test(w))c.push(w.slice(0,-5));if(/in$/.test(w)&&w.length>5)c.push(w.slice(0,-2));
  /* superlatif/komparatif */
  ['sten','ste','ster','stem','stes','esten','este','ester','er','ere','eren','erer','erem','eres'].forEach(s=>{if(w.length>s.length+2&&w.endsWith(s)){const b=w.slice(0,-s.length);c.push(b,um(b))}});
  /* adjektiva berimbuhan: großen→groß */
  ['e','en','em','er','es'].forEach(s=>{if(w.length>s.length+2&&w.endsWith(s)){const b=w.slice(0,-s.length);c.push(b,b.replace(/ss$/,'ß'))}});
  /* partisip kata kerja terpisah: angekündigt→ankündigen, aufgestanden→aufstehen(irreg), angefangen→anfangen, zuzumachen→zumachen */
  const m=w.match(/^(an|auf|aus|ab|ein|mit|vor|zu|nach|bei|fest|weg|her|hin|zurück|um|durch|über|unter|wieder|vorbei|zusammen|heraus|herein|hinaus|hinein|weiter|statt|teil|los|frei|fort|dar|entgegen|empor|voraus|zurecht|hoch|runter|rauf|raus|rein|rüber|hinüber|herüber|herunter|hinunter|herauf|hinauf|herum|umher|auseinander|beisammen|nieder|bereit|kennen|spazieren|stehen|liegen|sitzen|laufen|fahren|fliegen|schwimmen|radfahren)ge(.{2,})(t|en)$/);
  if(m){c.push(m[1]+m[2]+'en',m[1]+m[2]+'n',m[1]+m[2]+'ten');const u=m[2];if(m[3]=='en')c.push(m[1]+u+'en')}
  const z=w.match(/^(an|auf|aus|ab|ein|mit|vor|nach|bei|fest|weg|her|hin|zurück|um|durch|wieder|vorbei|zusammen|heraus|herein|hinaus|hinein|weiter|teil|los|fort|dar)zu(.{3,})en$/);if(z)c.push(z[1]+z[2]+'en');
  /* ge-partisip tak beraturan dengan perubahan vokal sudah di IRR; ge-…-t / ge-…-en umum */
  if(/^ge.{3,}t$/.test(w))c.push(w.slice(2,-1)+'en',w.slice(2,-1)+'n');
  if(/^ge.{3,}en$/.test(w))c.push(w.slice(2));
  if(/iert$/.test(w))c.push(w.slice(0,-1)+'en');if(/ierte[ns]?$/.test(w))c.push(w.replace(/ierte[ns]?$/,'ieren'));
  /* verba -(e)n dengan stem -t/-d/-ig: arbeitet→arbeiten, kündigt→kündigen */
  if(/(et|est)$/.test(w))c.push(w.replace(/e?s?t$/,'en'));
  if(/ß/.test(w))c.push(w.replace(/ß/g,'ss'));if(/ss/.test(w))c.push(w.replace(/ss/g,'ß'));
 }
 else if(L=='nl'){
  const x=NL_IRR_EXTRA[w];if(x)c.push(x);
  /* batang → infinitif: maak→maken, loop→lopen, vertel→vertellen, leef→leven, lees→lezen */
  const inf=b=>{const r=new Set();if(b.length<2)return r;r.add(b+'en');
   if(/([aeou])\1([^aeiou])$/.test(b))r.add(b.replace(/([aeou])\1([^aeiou])$/,'$1$2')+'en');
   if(/[^aeiou][aeiou][^aeiou]$/.test(b)&&b.length>2)r.add(b+b.slice(-1)+'en');
   if(/f$/.test(b))r.add(b.slice(0,-1)+'ven'),r.add(b.replace(/([aeou])\1f$/,'$1ven'));
   if(/s$/.test(b))r.add(b.slice(0,-1)+'zen'),r.add(b.replace(/([aeou])\1s$/,'$1zen'));
   if(/ij$/.test(b))r.add(b+'en');
   if(/(.)\1$/.test(b)&&b.length>3)r.add(b.slice(0,-1)+'en');
   return r};
  const bases=new Set();
  if(/(de|te)$/.test(w))bases.add(w.slice(0,-2));if(/(den|ten)$/.test(w))bases.add(w.slice(0,-3));
  if(/^ge.+[dt]$/.test(w))bases.add(w.slice(2,-1)),bases.add(w.slice(2));
  const pm=w.match(/^(aan|af|bij|binnen|door|in|mee|na|om|onder|op|over|samen|terug|toe|uit|vast|voor|weg|zich|rond|neer|thuis|open|dicht|vrij|los|voort|achter|tegen)ge(.{2,})(d|t|en)$/);
  if(pm){bases.add(pm[2]);const stem=pm[2];[...inf(stem)].forEach(i=>c.push(pm[1]+i));if(pm[3]=='en')c.push(pm[1]+pm[2]+'en')}
  bases.add(w);if(/en$/.test(w))bases.add(w.slice(0,-2));if(/[td]$/.test(w))bases.add(w.slice(0,-1));if(/e$/.test(w))bases.add(w.slice(0,-1));
  bases.forEach(b=>inf(b).forEach(i=>c.push(i)));
  if(/tje$|je$|pje$|etje$/.test(w))c.push(w.replace(/(e?t|p|m)?je$/,''),w.replace(/etje$/,''));
  if(/s$/.test(w)&&w.length>3)c.push(w.slice(0,-1));if(/'s$/.test(w))c.push(w.slice(0,-2));
  if(/en$/.test(w))c.push(w.slice(0,-2),w.slice(0,-2).replace(/([aeiou])([^aeiou])$/,'$1$1$2'));
  if(/ere?n?$/.test(w))c.push(w.replace(/ere?n?$/,''));
  if(/(.)\1en$/.test(w))c.push(w.replace(/(.)\1en$/,'$1'));
  if(/zen$/.test(w))c.push(w.slice(0,-3)+'s');if(/ven$/.test(w))c.push(w.slice(0,-3)+'f');
  if(/^ver.+d$/.test(w)||/^be.+d$/.test(w))c.push(w.slice(0,-1)+'en');
 }
 else if(L=='eo'){
  const m=w.match(EO_PART);
  if(m){c.push(m[1]+'i')}
  /* bentuk akhir: -j/-n, -as/-is/-os/-us/-u → -i */
  let b=w.replace(/[jn]+$/,'');
  if(/^[a-zĉĝĥĵŝŭ]+(as|is|os|us)$/.test(b))c.push(b.slice(0,-2)+'i');
  if(/^[a-zĉĝĥĵŝŭ]{3,}u$/.test(b))c.push(b.slice(0,-1)+'i');
  if(/[aeo]$/.test(b)){const r=b.slice(0,-1);c.push(r+'o',r+'a',r+'e',r+'i')}
  if(/e$/.test(b)&&b.length>4)c.push(b.slice(0,-1)+'a');
 }
 return c};

/* ═════════ derivasi: kata tak ada di DB → bagian-bagian yang ada ═════════ */
const EN_PRE=[['un',2],['re',2],['dis',3],['mis',3],['over',3],['under',3],['out',3],['pre',3],['non',3],['in',3],['im',3],['il',3],['ir',3],['inter',4],['anti',4],['sub',4],['super',4],['semi',4],['de',3],['co',3],['fore',4],['counter',4],['self',3],['multi',4]];
const EN_SUF=[
 ['ically',['','y','e'],4],['ization',['ize','ise',''],4],['isation',['ise','ize',''],4],['ability',['able',''],4],['ibility',['ible',''],4],['fulness',['ful',''],3],['lessness',['less',''],3],
 ['ational',['ate','e','ation'],4],['ations',['ation','ate','e',''],4],['ation',['ate','e','ify',''],3],['ition',['ite','e',''],3],['ically',['ic',''],4],['ically',['y'],4],['ically',[''],4],
 ['ments',['ment',''],3],['ment',['','e'],3],['ness',['','e','y'],1],['iness',['y'],1],['ful',['','y','e'],1],['less',[''],1],['able',['','e','y'],3],['ible',['','e'],3],
 ['ity',['','e','le','ble','al','y'],4],['ities',['','e','y'],4],['ous',['','e','y','ion'],3],['ious',['y','ion','e'],3],['ive',['','e','ion','ate'],3],['ize',['','e','y'],3],['ise',['','e'],3],['ify',['','e'],4],
 ['ist',['','y','e','ic'],3],['ism',['','y','e'],4],['ship',[''],3],['hood',[''],3],['dom',[''],3],['ish',['','e'],2],['ward',['','s'],3],['wards',['','s'],3],['wise',[''],3],
 ['ical',['y','','ic'],4],['ic',['y','','e','ics'],4],['ial',['y','e',''],4],['al',['','e','y','ion'],3],['ion',['e','','t','te','ate'],3],['er',['','e'],1],['or',['','e','ate'],2],['ing',['','e'],1],['ly',['','le'],1],['en',['','e'],2],['y',['','e'],1],['ed',['','e'],1],['s',[''],1]];
function enDerive(w,look,ord){
 /* awalan */
 for(const [p,fl] of EN_PRE){if(w.length>p.length+3&&w.startsWith(p)){const r=w.slice(p.length);const h=look(r);if(h)return{parts:[h],floor:fl,label:p+'-'+h.w}}}
 for(const [s,reps,fl] of EN_SUF){if(w.length>s.length+2&&w.endsWith(s)){const b=w.slice(0,-s.length);for(const rp of reps){const h=look(b+rp);if(h)return{parts:[h],floor:fl,label:h.w+'+-'+s}}}}
 /* awalan + akhiran */
 for(const [p,fl0] of EN_PRE){if(w.length>p.length+5&&w.startsWith(p)){const r=w.slice(p.length);for(const [s,reps,fl] of EN_SUF){if(r.length>s.length+2&&r.endsWith(s)){const b=r.slice(0,-s.length);for(const rp of reps){const h=look(b+rp);if(h)return{parts:[h],floor:Math.max(fl,fl0),label:p+'-'+h.w+'+-'+s}}}}}}
 /* majemuk dua kata: toothbrush, headline */
 if(w.length>=8){for(let i=3;i<=w.length-3;i++){const a=look(w.slice(0,i)),b=a&&look(w.slice(i));if(a&&b&&a.w.length>=3&&b.w.length>=3)return{parts:[a,b],floor:1,label:a.w+' + '+b.w,cmp:1}}}
 return null}
const DE_LINK=['','s','es','n','en','e','er','ens','-'];
function deNlDerive(w,look,L){
 if(w.length<7)return null;
 const cand=s=>{const o=[];if(s.length>=3)o.push(s);return o};
 /* dua bagian, lalu tiga bagian */
 const part=(s,minLen)=>{if(s.length<minLen)return null;const h=look(s);return h&&h.w.length>=minLen?h:null};
 for(let i=3;i<=w.length-3;i++){
  for(const lk of DE_LINK){const l=lk==='-'?'':lk;if(i<l.length+3)continue;
   const a=part(w.slice(0,i-l.length),3);
   if(!a||(l&&w.slice(i-l.length,i)!==l))continue;
   const b=part(w.slice(i),3);if(b&&a.w.length+b.w.length>=w.length-3)return{parts:[a,b],floor:1,label:a.w+' + '+b.w,cmp:1}}}
 for(let i=3;i<=w.length-6;i++)for(let j=i+3;j<=w.length-3;j++){
  for(const l1 of DE_LINK.slice(0,5))for(const l2 of DE_LINK.slice(0,5)){
   if(i<l1.length+3||j-i<l2.length+3)continue;
   const a=part(w.slice(0,i-l1.length),3);if(!a||w.slice(i-l1.length,i)!==l1)continue;
   const b=part(w.slice(i,j-l2.length),3);if(!b||w.slice(j-l2.length,j)!==l2)continue;
   const c=part(w.slice(j),3);if(c)return{parts:[a,b,c],floor:1,label:a.w+' + '+b.w+' + '+c.w,cmp:1}}}
 /* akhiran turunan Jerman/Belanda: -ung -heit -keit -lich -isch -bar -los -chen -lein -er */
 const SUF=L=='de'?[['ungen','en'],['ung','en'],['heit',''],['keit','ig'],['keit',''],['lich',''],['isch',''],['bar','en'],['los',''],['chen',''],['lein',''],['schaft',''],['nis',''],['tum',''],['ling','']]:[['ingen','en'],['ing','en'],['heid',''],['elijk',''],['lijk',''],['achtig',''],['baar','en'],['loos',''],['tje',''],['je',''],['schap',''],['nis',''],['dom','']];
 for(const [s,rp] of SUF){if(w.length>s.length+3&&w.endsWith(s)){const h=look(w.slice(0,-s.length)+rp)||(rp?look(w.slice(0,-s.length)):null);if(h)return{parts:[h],floor:2,label:h.w+' + -'+s}}}
 return null}
const EO_AFF={pre:[['mal',2],['bo',4],['ge',3],['pra',4],['eks',4],['re',3],['fi',4],['dis',4],['ek',4],['mis',4],['for',3]],
 suf:[['ad',3],['aĵ',3],['an',3],['ar',3],['ebl',3],['ec',3],['eg',3],['ej',3],['em',4],['er',4],['estr',4],['et',3],['id',4],['ig',4],['iĝ',5],['il',3],['in',2],['ind',4],['ing',5],['ist',3],['nj',4],['obl',4],['on',4],['op',4],['uj',3],['ul',3],['um',5],['cx',9]]};
function eoDerive(w,look){
 let b=w.replace(/[jn]+$/,'');
 /* participio */
 const pm=b.match(EO_PART);
 if(pm){const root=pm[1],kind=pm[2],h=look(root+'i');if(h)return{parts:[h],floor:{ant:2,int:3,ont:3,at:3,it:4,ot:4}[kind],label:h.w+' + -'+kind+'-'}}
 const e=b.match(/^(.*?)(as|is|os|us|u|i|o|a|e)$/);if(!e)return null;
 const stem=e[1];if(stem.length<2)return null;
 const tryRoot=(s)=>{for(const end of ['o','a','e','i']){const h=look(s+end);if(h)return h}return null};
 const strip=(s,depth)=>{/* kembalikan {root,affixes[]} */
  if(depth>2||s.length<2)return null;
  const h=tryRoot(s);if(h&&depth>0)return{root:h,aff:[]};
  for(const [p,fl] of EO_AFF.pre){if(s.length>p.length+1&&s.startsWith(p)){const r=strip(s.slice(p.length),depth+1)||(tryRoot(s.slice(p.length))&&{root:tryRoot(s.slice(p.length)),aff:[]});if(r)return{root:r.root,aff:[[p+'-',fl],...r.aff]}}}
  for(const [sf,fl] of EO_AFF.suf){if(s.length>sf.length+1&&s.endsWith(sf)){const base=s.slice(0,-sf.length);const r=tryRoot(base)&&{root:tryRoot(base),aff:[]}||strip(base,depth+1);if(r)return{root:r.root,aff:[...r.aff,['-'+sf+'-',fl]]}}}
  return null};
 const r=strip(stem,0);if(r&&r.aff.length){const fl=Math.max(...r.aff.map(a=>a[1]));return{parts:[r.root],floor:fl,label:r.root.w+' + '+r.aff.map(a=>a[0]).join(' ')}}
 /* majemuk akar+akar: ŝtatpolicano */
 if(stem.length>=6){for(let i=3;i<=stem.length-3;i++){const a=tryRoot(stem.slice(0,i)),c=a&&tryRoot(stem.slice(i));if(a&&c)return{parts:[a,c],floor:1,label:a.w+' + '+c.w,cmp:1}}}
 return null}
X.derive=function(L,w,look,ord){
 if(w.length<4)return null;
 let d=null;
 if(L=='en')d=enDerive(w,look,ord);
 else if(L=='de'||L=='nl')d=deNlDerive(w,look,L);
 else if(L=='eo')d=eoDerive(w,look,ord);
 return d};

/* ═════════ aturan grammar ═════════ */
const R=(L,lv,id,t,m,re,ok,fl)=>{(X.RULES[L]=X.RULES[L]||[]).push({id,lv,t,m,re:new RegExp(re,(f=>f.indexOf('g')<0?f+'g':f)(fl||'g')),ok})};
const last=m=>{for(let i=m.length-1;i>0;i--)if(m[i]!==undefined)return m[i];return''};

/* ——— Inggris (CEFR, selaras dengan level DB) ——— */
const EN_PP_IRR='been done gone seen taken made said come got gotten given known thought found told felt left kept begun brought bought eaten written run sat stood spoken heard met paid read lost won held built sent spent understood driven flown worn chosen broken forgotten slept sold taught caught fallen become shown drawn thrown grown sung swum drunk hidden ridden risen shaken stolen woken lent put cut set let hit hurt shut cost quit bet spread sought led fed fought dealt dug hung meant swept wept lit shot struck swung torn bitten blown frozen forgiven lain laid begun'.split(' ');
const EN_IRRSET=new Set(EN_PP_IRR),PPE='('+EN_PP_IRR.join('|')+'|[a-z]{2,}ed)';
const EN_NOTED=SET('need feed seed speed indeed hundred bleed breed proceed succeed exceed weed greed naked wicked sacred shed sled bed red led wed fed');
const EN_ADJED=SET('tired interested excited bored worried married surprised pleased scared confused annoyed satisfied disappointed amazed embarrassed relaxed crowded supposed concerned shocked terrified frightened depressed exhausted thrilled delighted determined organized organised limited advanced experienced skilled talented gifted qualified mixed')
const enPP=w=>EN_IRRSET.has(w)||(/ed$/.test(w)&&w.length>3&&!EN_NOTED.has(w));
const BEV="(?:is|are|was|were|am|isn't|aren't|wasn't|weren't|be|been|being)";
const ADV="(?:(?:not|also|often|usually|always|never|still|already|then|now|only|widely|currently|recently|just|ever|yet|really|always|actually|finally|quickly|fully|probably|clearly)\\s+)?";
R('en','A2','pp','Present perfect (have/has + participle)','have/has + past participle: pengalaman, hasil, since/for',"(?:\\b(?:have|has|haven't|hasn't)|'ve)\\s+"+ADV+PPE+"\\b",m=>enPP(last(m)));
R('en','B1','ppc','Present perfect continuous','have/has been + V-ing',"(?:\\b(?:have|has|haven't|hasn't)|'ve)\\s+"+ADV+"been\\s+[a-z]{3,}ing\\b");
R('en','B1','pastp','Past perfect (had + participle)','had + past participle: peristiwa sebelum peristiwa lampau lain',"\\b(?:had|hadn't|'d)\\s+"+ADV+PPE+"\\b",(m,seg)=>enPP(last(m))&&!/\bhad\s+(?:to|better)\b/.test(m[0]));
R('en','B2','pastpc','Past perfect continuous','had been + V-ing',"\\b(?:had|hadn't|'d)\\s+"+ADV+"been\\s+[a-z]{3,}ing\\b");
R('en','A2','pastc','Past continuous','was/were + V-ing',"\\b(?:was|were|wasn't|weren't)\\s+"+ADV+"[a-z]{3,}ing\\b",m=>!/(?:evening|morning|nothing|something|anything|everything|king|ring|thing|spring|string|ceiling|building|wedding|feeling|meaning|being)$/.test(m[0]));
R('en','A2','fut','Future (will / be going to)','will + V; be going to + V',"\\b(?:will|won't|shall|'ll)\\s+(?:not\\s+|never\\s+|also\\s+|always\\s+)?[a-z]{2,}|\\b(?:am|is|are|'m|'re|isn't|aren't)\\s+(?:not\\s+)?going\\s+to\\s+[a-z]{2,}");
R('en','B2','futp','Future perfect','will have + participle',"\\b(?:will|won't|'ll)\\s+(?:not\\s+)?have\\s+"+PPE+"\\b",m=>enPP(last(m)));
R('en','B2','futc','Future continuous','will be + V-ing',"\\b(?:will|won't|'ll)\\s+(?:not\\s+)?be\\s+[a-z]{3,}ing\\b");
R('en','B1','pass','Passive voice (be + participle)','be + past participle: pelaku opsional (by …)',"\\b"+BEV+"\\s+"+ADV+PPE+"\\b",m=>{const p=last(m);return enPP(p)&&!EN_ADJED.has(p)&&!/^(been|gone|come|become|run|sat|stood|lain|grown|left|set|put|cut|let|hit|hurt|shut|cost|quit|bet|spread|born|read)$/.test(p)||/\b(?:was|were|is|are)\s+(?:left|set|put|cut|read)\s+by\b/.test(m[0])});
R('en','B1','passm','Passive dengan modal','modal + be + participle',"\\b(?:can|could|will|would|should|must|may|might|can't|couldn't|won't|shouldn't|mustn't)\\s+(?:not\\s+)?be\\s+"+PPE+"\\b",m=>enPP(last(m))&&!EN_ADJED.has(last(m)));
R('en','B2','passp','Passive perfect (have been + participle)','has/have/had been + participle',"\\b(?:have|has|had|haven't|hasn't|hadn't|'ve)\\s+"+ADV+"been\\s+"+ADV+PPE+"\\b",m=>enPP(last(m))&&last(m)!='been'&&!EN_ADJED.has(last(m)));
R('en','B2','modp','Modal perfect (should/could/might have + participle)','penyesalan, tebakan masa lalu, kritik',"\\b(?:should|could|would|might|may|must|can't|cannot|couldn't|wouldn't|shouldn't)\\s+(?:not\\s+)?have\\s+"+PPE+"\\b|\\b(?:should|could|would|might|must)'ve\\s+"+PPE+"\\b",m=>enPP(last(m)));
R('en','A2','cond1','First conditional','if + present, will + V',"\\bif\\b[^.!?;]*?\\b(?:will|won't|'ll|can|must|should)\\b[^.!?;]*|\\b(?:will|won't|'ll)\\b[^.!?;]*?\\bif\\b[^.!?;]*",(m,seg)=>!/\b(?:would|could|might|had)\b/.test(m[0]));
R('en','B1','cond2','Second conditional','if + past, would + V',"\\bif\\b[^.!?;]*?\\b(?:would|wouldn't|could|might)\\s+(?!have\\b)[a-z]+|\\b(?:would|wouldn't)\\s+(?!have\\b)[a-z]+[^.!?;]*?\\bif\\b[^.!?;]*",(m,seg)=>!/\bhad\s+(?:not\s+|never\s+)?[a-z]+(?:ed|en|n|t)\b/.test(m[0]));
R('en','B2','cond3','Third conditional','if + had + participle, would have + participle',"\\bif\\b[^.!?;]*?\\bhad\\s+(?:not\\s+|never\\s+)?"+PPE+"\\b[^.!?;]*?\\b(?:would|could|might|should)\\s+(?:not\\s+)?have\\b|\\b(?:would|could|might)\\s+(?:not\\s+)?have\\s+"+PPE+"\\b[^.!?;]*?\\bif\\b[^.!?;]*?\\bhad\\b",null);
R('en','B1','unless','unless','unless = if … not',"\\bunless\\b");
R('en','B1','wish','wish / if only','wish + past (keinginan tak nyata)',"\\bi\\s+wish\\b|\\bif\\s+only\\b|\\bwish(?:es|ed)?\\s+(?:i|he|she|we|they|you|it)\\b");
R('en','B1','rep','Reported speech','said/told/asked + that / if / wh-',"\\b(?:said|says|told|tells|asked|asks|explained|announced|claimed|mentioned|added|replied|admitted|insisted|promised|warned|reported|stated|believed|thought|decided|suggested|wondered|knew|realised|realized)\\s+(?:(?:me|him|her|us|them|you)\\s+)?(?:that|if|whether|what|where|when|why|how|who)\\b");
R('en','B1','rel','Klausa relatif (who / which / whose)','klausa relatif defining',"\\b[a-z]+\\s+(?:who|whom|whose|which)\\s+(?:[a-z']+)",(m,seg)=>!/^(?:ask|asks|asked|know|knew|wonder|wondered|see|saw|tell|told|say|said|decide|decided|show|showed|explain|explained|understand|understood|remember|remembered|think|thought|about|of|on|in|at|to|for|with|from|and|or|but|so|than|if|whether|where|when|why)\s/.test(m[0]));
R('en','B2','relnd','Klausa relatif non-defining (, who / , which)','klausa relatif dengan koma',",\\s*(?:who|whom|whose|which)\\b");
R('en','B2','partcl','Klausa participial (V-ing / having + participle)','klausa participial di awal kalimat',"(?:^|[.!?]\\s+)(?:having\\s+"+PPE+"|[a-z]{4,}ing)\\b[^.!?;]{3,60}?,\\s+[a-z]",m=>{const w=m[0].replace(/^[.!?\s]+/,'').split(/\s+/)[0];return !/^(?:during|morning|evening|nothing|something|anything|everything|according|including|regarding|concerning|being|having|going|ceiling|building|feeling|meaning|spring|string|king|thing)$/.test(w)||/^having$/.test(w)});
R('en','B1','ger','Gerund setelah preposisi / sebagai subjek','V-ing setelah by, without, before, after, of, about…',"\\b(?:by|without|before|after|of|about|for|at|instead of|despite|in spite of|while|when|on|in)\\s+(?:not\\s+)?([a-z]{3,}ing)\\b|^\\s*([a-z]{3,}ing)\\s+[^.,;]{0,30}?\\b(?:is|are|was|were)\\b",m=>{const w=m[1]||m[2];return !/^(?:evening|morning|nothing|something|anything|everything|king|ring|thing|spring|string|ceiling|building|wedding|feeling|meaning|being|during|boring|exciting|interesting|amazing|following|clothing|lightning|painting|beginning|ending|sibling|darling|bring|sing|swing|cling|sting|wing|zing)$/.test(w)});
R('en','B1','used','used to / be used to','used to + V; be/get used to + V-ing',"\\bused\\s+to\\s+(?:not\\s+)?[a-z]{2,}|\\b(?:be|am|is|are|was|were|get|got|getting)\\s+(?:not\\s+)?used\\s+to\\s+[a-z]{3,}ing");
R('en','B1','caus','Kausatif (make / let + objek + V)','make/let sb do',"\\b(?:make|makes|made|making|let|lets|letting)\\s+(?:him|her|me|us|them|you|it)\\s+[a-z]{2,}\\b");
const EN_EST=SET('west rest forest interest nest guest request test contest harvest honest crest chest quest pest vest suggest arrest protest invest digest east');
R('en','A2','cmp','Komparatif & superlatif','-er than, more … than, as … as, the most / -est',"\\b[a-z]{3,}er\\s+than\\b|\\bmore\\s+[a-z]+\\s+than\\b|\\bless\\s+[a-z]+\\s+than\\b|\\bas\\s+[a-z]+\\s+as\\b|\\bthe\\s+(?:most|least)\\s+[a-z]+|\\bthe\\s+([a-z]{3,}est)\\b",m=>!m[1]||!EN_EST.has(m[1]));
R('en','A2','modal','Modal obligation (must / should / have to)','kewajiban, saran',"\\b(?:must|should|mustn't|shouldn't)\\s+[a-z]+|\\b(?:have|has|had)\\s+to\\s+[a-z]+");
R('en','A2','toofe','too / enough','too + adj; adj + enough',"\\btoo\\s+(?:[a-z]{3,})\\b|\\b[a-z]{3,}\\s+enough\\b|\\benough\\s+[a-z]{3,}\\b",m=>!/^too\s+(?:much|many)?$/.test(m[0]));
R('en','B1','sothat','so … that / such … that','akibat: sangat … sehingga',"\\bso\\s+[a-z]+\\s+that\\b|\\bsuch\\s+(?:a|an)\\s+(?:[a-z]+\\s+){1,2}that\\b");
R('en','B1','tag','Tag question','…, isn\'t it?',",\\s*(?:isn't|aren't|wasn't|weren't|don't|doesn't|didn't|can't|won't|haven't|hasn't|shall|wouldn't|couldn't|shouldn't)\\s+(?:it|he|she|you|they|we|i|there)\\s*\\?");
R('en','B1','rather','would rather / had better','preferensi / saran kuat',"\\bwould\\s+rather\\b|'d\\s+rather\\b|\\bhad\\s+better\\b|'d\\s+better\\b");
R('en','B2','notonly','Korelatif (not only … but also, either … or, both … and)','pasangan konjungsi',"\\bnot\\s+only\\b[^.!?]*?\\bbut\\s+also\\b|\\beither\\b[^.!?]*?\\bor\\b|\\bneither\\b[^.!?]*?\\bnor\\b|\\bboth\\b[^.!?]*?\\band\\b");
R('en','C1','inv','Inversi (Never have I… / Not only did…)','inversi setelah adverbia negatif',"(?:^|[.!?]\\s+)(?:never|rarely|seldom|hardly|scarcely|barely|little|nowhere|not\\s+only|no\\s+sooner|only\\s+(?:when|after|then|by))\\s+(?:have|has|had|do|does|did|can|could|will|would|is|are|was|were)\\s+[a-z]+",null,"i");
R('en','C1','invc','Inversi kondisional (Were I… / Had I… / Should you…)','tanpa if',"(?:^|[.!?]\\s+)(?:were|had|should)\\s+(?:i|you|he|she|it|we|they)\\b");
R('en','C1','mand','Subjunctive mandatif','suggest/recommend/insist that + bentuk dasar',"\\b(?:suggest|recommend|insist|demand|propose|require|request|ask|urge|advise)(?:s|ed|ing)?\\s+that\\s+\\w+\\s+(?:not\\s+)?(?:be|have|do|go|take|make|come|give|get|see|[a-z]{3,})\\b",m=>/\bthat\s+\w+\s+(?:not\s+)?(?:be|have|do|go|take|make|come|give|get|see|leave|stay|remain|pay|send|submit|provide|ensure|consider|review|attend|report)\b/.test(m[0]));
R('en','C1','cleft','Cleft sentence (It was … that …)','penegasan',"(?:^|[.!?]\\s+)it\\s+(?:is|was)\\s+(?:not\\s+)?(?:only\\s+|just\\s+|precisely\\s+)?(?:(?:[a-z]+\\s+){1,5})(?:that|who)\\b",m=>/\b(?:it\s+(?:is|was)\s+(?:not\s+)?(?:only|just|precisely|because|then|there|here|in|on|at|from|by|with|during|after|before|when|the|a|an|my|his|her|our|their|your))\b/.test(m[0]));

/* ——— Jerman ——— */
const DE_PII="((?:[a-zäöüß]*ge[a-zäöüß]{2,}(?:t|en))|(?:be|ver|er|ent|zer|emp|miss)[a-zäöüß]{2,}(?:t|en)|[a-zäöüß]{3,}iert)";
const DE_AUXH="habe|hast|hat|haben|habt",DE_AUXS="bin|bist|ist|sind|seid",DE_AUXHP="hatte|hattest|hatten|hattet",DE_AUXSP="war|warst|waren|wart";
const DE_SEINPP=/(?:gangen|kommen|fahren|flogen|laufen|wesen|worden|blieben|stiegen|sprungen|reist|schwommen|fallen|wachsen|storben|passiert|schehen|landet|zogen|wacht|lungen|gnet|schienen|schwunden|schlafen|standen|wandert|gerannt|geeilt|gestürzt|verschwunden|gelungen)$/;
const dePP=(w,ctx)=>/^[a-zäöüß]/.test(w)&&!/(sten|ste|ster|stem|stes)$/.test(w)&&!(ctx&&ctx.isInf&&ctx.isInf(w));
R('de','A2','perf','Perfekt (haben/sein + Partizip II)','haben/sein + Partizip II',"\\b("+DE_AUXH+"|"+DE_AUXS+")\\b[^.;!?]*?\\b"+DE_PII+"\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>{const pp=m[2];return dePP(pp,ctx)&&(!/^(?:bin|bist|ist|sind|seid)$/i.test(m[1])||DE_SEINPP.test(pp.toLowerCase()))},'gi');
R('de','A2','perf','Perfekt (haben/sein + Partizip II)','haben/sein + Partizip II',"\\b"+DE_PII+"\\s+("+DE_AUXH+"|"+DE_AUXS+")\\b",(m,seg,ctx)=>{const pp=m[1];return dePP(pp,ctx)&&(!/^(?:bin|bist|ist|sind|seid)$/i.test(m[2])||DE_SEINPP.test(pp.toLowerCase()))},'gi');
R('de','B1','plus','Plusquamperfekt (hatte/war + Partizip II)','peristiwa sebelum lampau',"\\b("+DE_AUXHP+"|"+DE_AUXSP+")\\b[^.;!?]*?\\b"+DE_PII+"\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>dePP(m[2],ctx)&&(!/^(?:war|warst|waren|wart)$/i.test(m[1])||DE_SEINPP.test(m[2].toLowerCase())),'gi');
R('de','B1','plus','Plusquamperfekt (hatte/war + Partizip II)','peristiwa sebelum lampau',"\\b"+DE_PII+"\\s+("+DE_AUXHP+"|"+DE_AUXSP+")\\b",(m,seg,ctx)=>dePP(m[1],ctx)&&(!/^(?:war|warst|waren|wart)$/i.test(m[2])||DE_SEINPP.test(m[1].toLowerCase())),'gi');
R('de','B1','prat','Präteritum (bentuk lampau tak beraturan)','ging, kam, sah, fand, blieb, …',"\\b(?:ging|gingen|kam|kamen|sah|sahen|nahm|nahmen|gab|gaben|fand|fanden|stand|standen|blieb|blieben|lief|liefen|schrieb|schrieben|las|lasen|sprach|sprachen|fuhr|fuhren|aß|aßen|trank|tranken|dachte|dachten|brachte|brachten|wusste|wussten|ließ|ließen|hielt|hielten|trug|trugen|fiel|fielen|verstand|verstanden|bekam|bekamen|begann|begannen|gewann|trafen|traf|verlor|bat|baten|schien|schienen|schlief|schliefen|lag|lagen|saß|saßen|zog|zogen|rief|riefen|half|halfen|tat|taten|wurde|wurden|konnte|konnten|musste|mussten|wollte|wollten|sollte|sollten|durfte|durften|mochte|mochten)\\b",null,'gi');
R('de','A2','futur','Futur I (werden + Infinitiv)','werden + Infinitiv',"\\b(?:werde|wirst|wird|werden|werdet)\\b[^.;!?]*?\\b([a-zäöüß]{3,}en)\\s*(?=[.;!?]|$|,)",(m,seg,ctx)=>/^[a-zäöüß]/.test(m[1])&&!!(ctx&&ctx.isInf&&ctx.isInf(m[1])),'gi');
R('de','B1','pass','Vorgangspassiv (werden + Partizip II)','werden + Partizip II',"\\b(?:wird|werden|wurde|wurden|wirst|werdet|wurdest|wurdet)\\b[^.;!?]*?\\b"+DE_PII+"(?:\\s+(?:von|durch)\\s[^.;!?]*)?\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>dePP(m[1],ctx),'gi');
R('de','B2','passm','Passiv dengan modal / perfek (… worden sein)','Modalverb + Partizip II + werden; ist … worden',"\\b(?:kann|können|muss|müssen|soll|sollen|darf|dürfen|will|wollen|konnte|konnten|musste|mussten|sollte|sollten|durfte|wollte)\\b[^.;!?]*?\\b"+DE_PII+"\\s+werden\\b|\\b(?:ist|sind|war|waren)\\b[^.;!?]*?\\bworden\\b",(m,seg,ctx)=>!m[1]||dePP(m[1],ctx),'gi');
R('de','B1','konj2','Konjunktiv II (hätte / wäre / würde / könnte)','pengandaian & sopan',"\\b(?:hätte|hättest|hätten|hättet|wäre|wärst|wären|wärt|würde|würdest|würden|würdet|könnte|könntest|könnten|müsste|müssten|dürfte|dürften|wüsste|ginge|käme|gäbe|täte|bräuchte|fände|bliebe)\\b",null,'gi');
R('de','B2','konj2p','Konjunktiv II Vergangenheit (hätte/wäre + Partizip II)','pengandaian masa lalu',"\\b(?:hätte|hättest|hätten|hättet|wäre|wärst|wären|wärt)\\b[^.;!?]*?\\b"+DE_PII+"\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>dePP(m[1],ctx),'gi');
R('de','B2','konj1','Konjunktiv I (ucapan tak langsung)','sei, habe, könne, …',"\\b(?:sei|seien|seiest)\\b|\\b(?:er|sie|es|man)\\s+(?:habe|könne|müsse|wolle|solle|dürfe|werde|gebe|komme|gehe|wisse|brauche|nehme|sehe|finde|bleibe)\\b",null,'gi');
const DE_SUB=[['weil','A2'],['dass','A2'],['daß','A2'],['wenn','A2'],['ob','B1'],['obwohl','B1'],['damit','B1'],['bevor','B1'],['nachdem','B1'],['falls','B1'],['sobald','B1'],['solange','B1'],['während','B1'],['indem','B2'],['sodass','B2'],['so dass','B2'],['obgleich','C1'],['sofern','C1'],['als ob','B2'],['ohne dass','B2'],['(?:an)?statt dass','C1']];
DE_SUB.forEach(([w,lv])=>R('de',lv,'sub|'+w.replace(/\W/g,''),'Anak kalimat dengan «'+w.replace(/[()?]/g,'')+'»','kata kerja di akhir klausa',",?\\s*\\b"+w+"\\b",null,'gi'));
R('de','B1','zu','zu + Infinitiv / um … zu','zu + infinitif',"\\b(?:um|ohne|(?:an)?statt)?\\s*\\b[a-zäöüß]+\\s+zu\\s+([a-zäöüß]{3,}en)\\b",(m,seg,ctx)=>!!(ctx&&ctx.isInf&&ctx.isInf(m[1])),'gi');
R('de','B1','relsatz','Relativsatz (, der / die / das …)','kata kerja di akhir',",\\s*(?:der|die|das|dem|den|dessen|deren|denen|welche[rsmn]?)\\s+[a-zäöüß]+",null,'gi');
R('de','B2','relprep','Relativsatz dengan preposisi (, in dem / mit der …)','preposisi + pronomina relatif',",\\s*(?:in|mit|auf|von|an|für|aus|bei|nach|zu|über|durch|unter|vor|um|gegen|ohne)\\s+(?:dem|der|den|denen|dessen|deren|die|das|welchem|welcher|welchen)\\b",null,'gi');
R('de','B1','gen','Genitiv (des / eines + nomina -s)','kepemilikan',"\\b(?:des|eines|dieses|jenes|meines|seines|ihres|unseres)\\s+[a-zäöüßA-ZÄÖÜ]+(?:s|es)\\b",null,'gi');
R('de','B2','part1','Partizip I sebagai adjektiva (-end)','V + -end(e)',"\\b([a-zäöüß]{3,}ende[nrsm]?)\\b",(m,seg,ctx)=>{const b=m[1].replace(/ende[nrsm]?$/,'');return !!(ctx&&ctx.isInf&&(ctx.isInf(b+'en')||ctx.isInf(b+'n')))},'gi');
R('de','B2','dopp','Konjungsi berpasangan (entweder … oder, sowohl … als auch)','pasangan konjungsi',"\\bentweder\\b[^.!?]*?\\boder\\b|\\bsowohl\\b[^.!?]*?\\bals\\s+auch\\b|\\bweder\\b[^.!?]*?\\bnoch\\b|\\bnicht\\s+nur\\b[^.!?]*?\\bsondern\\s+auch\\b|\\bje\\b[^.!?]*?\\bdesto\\b|\\bje\\b[^.!?]*?\\bum\\s+so\\b",null,'gi');
R('de','C1','fut2','Futur II (werden + Partizip II + haben/sein)','prediksi / asumsi selesai',"\\b(?:werde|wirst|wird|werden|werdet)\\b[^.;!?]*?\\b"+DE_PII+"\\s+(?:haben|sein)\\b",(m,seg,ctx)=>dePP(m[1],ctx),'gi');
R('de','A2','kmp','Komparatif & Superlatif','-er als, am -sten, so … wie',"\\b[a-zäöüß]{3,}er\\s+als\\b|\\bam\\s+[a-zäöüß]{3,}sten\\b|\\bso\\s+[a-zäöüß]{3,}\\s+wie\\b|\\bmehr\\s+[a-zäöüß]+\\s+als\\b",null,'gi');
R('de','B1','refl','Kata kerja refleksif (sich …)','sich freuen, sich erinnern, …',"\\bsich\\b",null,'gi');

/* ——— Belanda ——— */
const NL_PII="((?:[a-z]*ge[a-z]{2,}(?:d|t|en)|[a-z]*ge(?:gaan|staan|daan|slagen))|(?:be|ver|ont|her|er)[a-z]{2,}(?:d|t|en))";
const NL_AUXH="heb|hebt|heeft|hebben",NL_AUXZ="ben|bent|is|zijn",NL_PSEIN=/(?:gaan|komen|bleven|weest|worden|vallen|storven|trokken|reden|vlogen|lopen|varen|stegen|huisd|slaagd|beurd|gonnen|trokken|kwam|trok)$/;
const NL_NOPP=SET('geen gelijk gebouw geld gerecht gezin gezicht geluk gevaar gesprek gebied gevoel geval gedrag geheim gewicht gebruik genoeg geheel gedeelte gezelschap gezondheid geboorte geschiedenis gebeurtenis gemeente gebaar geweld geweten gelukkig gemeenten gebouwen gesprekken gevoelens gebieden gezichten gerechten gebruiken gedachten geluiden gelegenheid');
const nlPP=(w,ctx)=>/^[a-z]/.test(w)&&!NL_NOPP.has(w)&&!(ctx&&ctx.isInf&&ctx.isInf(w));
R('nl','A2','perf','Perfectum (hebben/zijn + voltooid deelwoord)','hebben/zijn + ge-…-d/t/en',"\\b("+NL_AUXH+"|"+NL_AUXZ+")\\b[^.;!?]*?\\b"+NL_PII+"\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>nlPP(m[2],ctx)&&(!/^(?:ben|bent|is|zijn)$/.test(m[1])||NL_PSEIN.test(m[2])||/^ge(?:weest|worden)$/.test(m[2])),'gi');
R('nl','A2','perf','Perfectum (hebben/zijn + voltooid deelwoord)','hebben/zijn + ge-…-d/t/en',"\\b"+NL_PII+"\\s+("+NL_AUXH+"|"+NL_AUXZ+")\\b",(m,seg,ctx)=>nlPP(m[1],ctx)&&(!/^(?:ben|bent|is|zijn)$/.test(m[2])||NL_PSEIN.test(m[1])||/^ge(?:weest|worden)$/.test(m[1])),'gi');
R('nl','A2','imp','Imperfectum (verleden tijd)','was, had, ging, kwam, zag, …',"\\b(?:was|waren|had|hadden|ging|gingen|kwam|kwamen|zag|zagen|deed|deden|kon|konden|moest|moesten|wilde|wilden|mocht|mochten|zei|zeiden|gaf|gaven|nam|namen|vond|vonden|stond|stonden|zat|zaten|bleef|bleven|liep|liepen|schreef|schreven|sprak|spraken|dacht|dachten|bracht|brachten|wist|wisten|kreeg|kregen|liet|lieten|hield|hielden|viel|vielen|reed|reden|at|aten|dronk|dronken|sliep|sliepen)\\b",null,'gi');
R('nl','B1','plus','Plusquamperfectum (had/was + voltooid deelwoord)','sebelum lampau',"\\b(?:had|hadden|was|waren)\\b[^.;!?]*?\\b"+NL_PII+"\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>nlPP(m[1],ctx)&&(!/\b(?:was|waren)\b/.test(m[0].split(/\s+/)[0].toLowerCase())||NL_PSEIN.test(m[1])),'gi');
R('nl','B1','pass','Passief (worden + voltooid deelwoord)','worden + ge-…',"\\b(?:wordt|worden|werd|werden)\\b[^.;!?]*?\\b"+NL_PII+"(?:\\s+door\\s[^.;!?]*)?\\s*(?=[.,;!?]|$)",(m,seg,ctx)=>nlPP(m[1],ctx),'gi');
R('nl','B1','zou','zou / zouden (pengandaian)','zou + infinitif',"\\b(?:zou|zouden)\\b",null,'gi');
R('nl','B1','zal','Futurum (zullen)','zal + infinitif',"\\b(?:zal|zult|zullen)\\b",null,'gi');
const NL_SUB=[['omdat','A2'],['dat','A2'],['als','A2'],['toen','A2'],['terwijl','A2'],['voordat','A2'],['nadat','A2'],['hoewel','B1'],['zodat','B1'],['zodra','B1'],['totdat','B1'],['opdat','B1'],['doordat','B2'],['aangezien','B2'],['tenzij','B2'],['indien','C1'],['mits','C1'],['naarmate','C1'],['alhoewel','C2'],['ofschoon','C2']];
NL_SUB.forEach(([w,lv])=>{if(w=='dat'||w=='als'||w=='toen')return;R('nl',lv,'sub|'+w,'Bijzin dengan «'+w+'»','kata kerja di akhir klausa',",?\\s*\\b"+w+"\\b",null,'gi')});
R('nl','B2','omte','om … te','om + … + te + infinitif',"\\bom\\b[^.;!?]*?\\bte\\s+[a-z]{3,}en\\b",(m,seg,ctx)=>true,'gi');
R('nl','B1','te','te + infinitif','te + infinitif',"\\b[a-z]+\\s+te\\s+([a-z]{3,}en)\\b",(m,seg,ctx)=>!!(ctx&&ctx.isInf&&ctx.isInf(m[1])),'gi');
R('nl','A2','aanhet','aan het + infinitif','sedang melakukan',"\\baan\\s+het\\s+[a-z]{3,}en\\b",null,'gi');
R('nl','B1','relbij','Bijzin relatif (, die / dat / waar…)','klausa relatif',",\\s*(?:die|dat|waar|waarin|waarmee|waarop|waaraan|waarvan|waarvoor|wie|welke|wiens|wier)\\s+[a-z]+",null,'gi');
R('nl','B1','erprep','er + preposisi (erover, ermee, …)','pronomina bahan',"\\ber(?:over|mee|aan|van|voor|op|in|uit|naar|bij|door|om|na|achter|tegen)\\b",null,'gi');
R('nl','A2','cmp','Komparatif & superlatif','-er dan, meer … dan, zo … als',"\\b[a-z]{3,}er\\s+dan\\b|\\bmeer\\s+[a-z]+\\s+dan\\b|\\bzo\\s+[a-z]{3,}\\s+als\\b|\\bhet\\s+[a-z]{3,}ste\\b",null,'gi');
R('nl','B1','refl','Kata kerja refleksif (zich)','zich herinneren, zich voelen, …',"\\bzich(?:zelf)?\\b",null,'gi');
R('nl','B2','dinf','Dubbele infinitief','heb willen/kunnen/laten + inf.',"\\b(?:heb|hebt|heeft|hebben|had|hadden)\\b[^.;!?]*?\\b(?:willen|kunnen|moeten|mogen|laten|zien|horen|durven|blijven)\\s*(?=[.,;!?]|$)",null,'gi');
R('nl','B2','corr','Korelatif (zowel … als, niet alleen … maar ook, hoe … hoe)','pasangan konjungsi',"\\bzowel\\b[^.!?]*?\\bals\\b|\\bniet\\s+alleen\\b[^.!?]*?\\bmaar\\s+ook\\b|\\bnoch\\b[^.!?]*?\\bnoch\\b|\\bhoe\\b[^.!?]*?\\bhoe\\b|\\bofwel\\b|\\bhetzij\\b",null,'gi');

/* ——— Esperanto ——— */
const EO_L="[a-zĉĝĥĵŝŭ]";
R('eo','B1','relat','Klausa relatif (, kiu / kio / kies …)','klausa dengan kiu',",\\s*(?:kiu|kiuj|kiun|kiujn|kio|kion|kies|kia|kiel|kie|kiam|kiom)\\s+"+EO_L+"+",null,'gi');
R('eo','B1','kvank','kvankam / kvazaŭ / por ke','konjungsi lanjut',"\\bkvankam\\b|\\bkvazaŭ\\b|\\bpor\\s+ke\\b|\\bantaŭ\\s+ol\\b|\\bpost\\s+kiam\\b|\\btuj\\s+kiam\\b|\\bdum\\s+kiam\\b",null,'gi');
R('eo','B2','juDes','ju … des / ju pli … des pli','perbandingan korelatif',"\\bju\\b[^.!?]*?\\bdes\\b",null,'gi');
R('eo','C1','us','Modus kondisional (-us)','mi volus, se mi estus…',"\\b("+EO_L+"{2,})us\\b",(m,seg,ctx)=>!!(ctx&&ctx.has&&ctx.has(m[1]+'i')),'gi');
R('eo','A2','imper','Modus volitif / imperatif (-u)','imperatif & harapan: Venu!',"\\b("+EO_L+"{2,})u\\b",(m,seg,ctx)=>!/^(?:ti|ki|i|ĉi|neni|un|tut|ĉiu|neniu|unu)$/.test(m[1])&&!!(ctx&&ctx.has&&ctx.has(m[1]+'i')),'gi');
const EO_PT={ant:['A2','Partisip aktif kini -ant-'],int:['B1','Partisip aktif lampau -int-'],ont:['B1','Partisip aktif depan -ont-'],at:['B1','Partisip pasif kini -at-'],it:['B2','Partisip pasif lampau -it-'],ot:['B2','Partisip pasif depan -ot-']};
['ant','int','ont','at','it','ot'].forEach(k=>R('eo',EO_PT[k][0],'part|'+k,EO_PT[k][1],'participio sebagai adjektiva/adverbia/nomina',"\\b("+EO_L+"+?)"+k+"(?:a|aj|an|ajn|e|o|oj|on|ojn)\\b",(m,seg,ctx)=>{
 const pre=seg.slice(Math.max(0,m.index-8),m.index);return !/\bes(?:tas|tis|tos)\s$/.test(pre)&&!!(ctx&&ctx.has&&ctx.has(m[1]+'i'))},'gi'));
const EO_CT=[['ant','B1','Kala majemuk aktif (estas/estis/estos + -ant-)'],['int','B1','Kala majemuk perfek (estas/estis + -int-)'],['ont','B1','Kala majemuk futurum (estas + -ont-)'],['at','B1','Pasif (estas/estis + -at-)'],['it','B2','Pasif perfek (estas/estis + -it-)'],['ot','B2','Pasif futurum (estas/estis + -ot-)']];
EO_CT.forEach(([k,lv,t])=>R('eo',lv,'ct|'+k,t,'kala majemuk dengan participio',"\\bes(?:tas|tis|tos|tus|tu|ti)\\s+("+EO_L+"+?)"+k+"(?:a|aj|an|ajn|e)\\b",(m,seg,ctx)=>!!(ctx&&ctx.has&&ctx.has(m[1]+'i')),'gi'));

/* ——— Mandarin: aturan kurasi (pola permukaan HSK; melengkapi pola DB) ——— */
const ZP="[^，。！？；：、\\s]";
R('zh','HSK 3','ba','把字句 (把 + objek + verba + komplemen)','objek dibawa ke depan verba',"(?:^|[^一两几这那每])把(?!握|手|戏|柄|关|脉)"+ZP+"{1,14}",null);
R('zh','HSK 4','bei','被字句 (被 + pelaku + verba)','kalimat pasif',"被(?!子)"+ZP+"{1,12}",null);
R('zh','HSK 2','bi','比较句 (A 比 B + sifat)','perbandingan dengan 比',"比(?!赛|如|较|例|萨|方|喻|分|重|比|利时|特)"+ZP+"{1,8}(?:更|还|高|大|多|好|快|早|小|少|矮|低|慢|晚|贵|便宜|远|近|长|短|重|轻|难|容易|漂亮|聪明)");
R('zh','HSK 3','yibian','一边……一边……','dua tindakan bersamaan',"一边"+ZP+"{1,10}一边");
R('zh','HSK 3','yuelai','越来越 / 越……越……','semakin',"越来越|越"+ZP+"{1,6}越");
R('zh','HSK 3','chule','除了……以外','selain / kecuali',"除了"+ZP+"{1,14}(?:以外|之外|外)?[，,]?"+ZP+"{0,10}(?:还|也|都)");
R('zh','HSK 4','lian','连……都/也……','bahkan',"连"+ZP+"{1,10}(?:都|也)");
R('zh','HSK 4','duilaishuo','对……来说','bagi …',"对"+ZP+"{1,8}来说");
R('zh','HSK 4','jiyou','既……又……','selain … juga …',"既"+ZP+"{1,10}又");
R('zh','HSK 4','kenengbuyu','可能补语 (V得/不 + komplemen)','bisa / tidak bisa',"[听看说吃做写找买卖拿放记懂去来进出回过起上下完到见]"+"[得不](?:了|到|起|上|下|动|懂|完|见|清|着|出来|下去|过来)");
R('zh','HSK 2','de-comp','Komplemen derajat (V得 + sifat)','tingkat tindakan',"[跑说写做吃唱跳走看玩睡学长画打讲开飞笑哭考忙累急气冷热疼痛起]得(?:很|非常|太|特别|真|相当|极|比较|不|挺|十分)?[好快慢多少早晚高大小清楚累整齐流利漂亮认真仔细厉害对错满足开心高兴难受舒服饱香]");
R('zh','HSK 3','qushi','Komplemen arah (V + 进/出/回/过/起/上/下 + 来/去)','arah gerak',"[走跑跳爬拿带送寄飞搬放]?[进出回过起上下][来去]");
R('zh','HSK 2','yao-le','要/快要/就要……了','segera',"(?:快要|就要|快|要)"+ZP+"{0,6}了");
R('zh','HSK 3','yi-jiu','一……就……','begitu … langsung …',"一(?:到|看|听|见|回|下课|放学|吃|说|来|下雨|起床|学|做|喝|累|忙)"+ZP+"{0,8}就");
R('zh','HSK 4','bujin','不但/不仅/不光……而且/还/也……','bukan hanya … tetapi juga',"(?:不但|不仅|不光)"+ZP+"{1,16}[，,]?"+ZP+"{0,4}(?:而且|还|也|并且)");
R('zh','HSK 5','wulun','无论/不管/不论……都……','apa pun … tetap …',"(?:无论|不管|不论)"+ZP+"{1,14}[，,]?"+ZP+"{0,6}(?:都|也|总)");
R('zh','HSK 5','jishi','即使/就算/哪怕……也……','sekalipun',"(?:即使|就算|哪怕|纵然)"+ZP+"{1,14}[，,]?"+ZP+"{0,6}也");
R('zh','HSK 5','yiwei','以……为……','menjadikan … sebagai …',"以"+ZP+"{1,8}为"+ZP+"{1,6}");
R('zh','HSK 5','zhiyou','只有……才……','hanya jika … baru …',"只有"+ZP+"{1,14}[，,]?"+ZP+"{0,6}才");
R('zh','HSK 6','zhisuoyi','之所以……是因为……','alasan dibalik hasil',"之所以"+ZP+"{1,16}[，,]?"+ZP+"{0,6}是因为");
R('zh','HSK 6','yuqi','与其……不如……','daripada … lebih baik …',"与其"+ZP+"{1,14}[，,]?"+ZP+"{0,6}不如");
R('zh','HSK 6','ningke','宁可/宁愿……也不……','lebih baik … daripada …',"(?:宁可|宁愿|宁肯)"+ZP+"{1,14}[，,]?"+ZP+"{0,6}(?:也)?(?:不|决不)");
R('zh','HSK 4','dehua','……的话','kalau',"的话");
R('zh','HSK 3','ci-chongdie','Reduplikasi verba (看看, 想想)','mencoba / santai',"(看|听|想|说|试|问|找|等|走|玩|休息|学习|研究|考虑|讨论|介绍)\\1");

/* ——— Jepang: tambahan di luar pola DB ——— */
R('ja','N4','nakereba','なければならない / なくてはいけない','keharusan',"なければ(?:なりません|ならない|いけません|いけない)|なくては(?:いけません|いけない|なりません|ならない)|なきゃ|なくちゃ");
R('ja','N4','temoii','てもいい / てはいけない','izin & larangan',"[てで](?:も(?:いい|よろしい|かまいません|大丈夫)|は(?:いけません|いけない|だめ|ダメ|ならない))");
R('ja','N3','youni','ように / ようにする / ようになる','agar / jadi bisa',"(?:ような|ように|ようになる|ようになった|ようにする|ようにして|ようにしている)");
R('ja','N3','toiu','という / といった / とする','disebut / dianggap',"(?:という|といった|といって|として|とする|とすれば)");
R('ja','N2','wake','わけ (わけだ / わけではない / わけがない)','alasan / bukan berarti',"わけ(?:だ|です|が(?:ない|ありません)|では(?:ない|ありません)|にはいかない)");
R('ja','N2','nikakawarazu','にもかかわらず / にかかわらず','meskipun / tanpa memandang',"に(?:も)?かかわらず");
R('ja','N2','tarashii','にすぎない / に違いない / ざるを得ない','tak lebih / pasti / terpaksa',"にすぎない|に違いない|にちがいない|ざるを得ない|ざるをえない|かねない|かねる");
R('ja','N1','hodo','べく / ものを / ところを / をもって','bahasa tulis / formal',"(?:べく|ものを|ところを|をもって|をおいて|ならでは|に至って|に至るまで|かたわら|いかん|ゆえ)");

/* ═════════ panduan level (masuk ke prompt) ═════════ */
X.GUIDE.ja=[
 ['gaya sopan 〜です／〜ます, 〜ています, 〜たい, 〜てください, 〜から (alasan), kalimat pendek satu klausa','pasif, kausatif, 〜ば／〜たら, keigo, 〜ように／〜ために, anak kalimat bertingkat, kanji di luar N5 (tulis hiragana)'],
 ['〜てもいい／〜てはいけない, 〜なければならない, 〜たら／〜ば sederhana, 〜と思う, 〜そうだ, 〜ことがある, 〜ながら, 〜てしまう, pasif sederhana','〜わけ, 〜ものの, 〜に対して, 〜によると, keigo rumit, 〜させられる, gaya tulis berat'],
 ['pasif/kausatif, 〜ように, 〜ために, 〜はず, 〜らしい, 〜によると, anak kalimat modifikasi nomina yang tidak terlalu panjang','〜をめぐって, 〜にあたって, 〜ざるを得ない, istilah birokrasi/akademik, kalimat berlapis lebih dari dua anak kalimat'],
 ['〜に対して, 〜にもかかわらず, 〜わけではない, 〜に違いない, gaya tulis berita yang umum','bahasa sastra klasik, 〜んがため, 〜ならでは secara berlebihan'],
 ['tanpa batas ketat; tetap natural','gaya sastra klasik yang tidak lazim dipakai sehari-hari']];
X.GUIDE.zh=[
 ['是／有／在, 不／没, 吗, 的, 了 sederhana, urutan S-V-O','把, 被, 比较, 补语, kalimat majemuk, 成语'],
 ['比, 过, 着, V得+sifat, 要……了, 因为……所以, 虽然……但是, 先……再','把, 被, 连……都, 可能补语'],
 ['把, 一边……一边, 越来越, 除了……以外, 如果……就, 趋向补语, 一……就','被, 可能补语, 连……都, 成语'],
 ['被, 是……的, 连……都, 对……来说, 既……又, 可能补语, 不但……而且','成语 (kecuali yang sangat umum), kata/pola tulis (之, 其, 乃)'],
 ['无论……都, 以……为, 即使……也, 只有……才, kalimat majemuk umum','pola klasik/tulis berat'],
 ['之所以……是因为, 与其……不如, 宁可……也不, 成语umum','gaya klasik 文言 yang berlebihan'],
 ['tanpa batas ketat; tetap natural','文言 yang tidak lazim']];
const CEFR_GUIDE=(a,b,c,d,e,f)=>[a,b,c,d,e,f];
X.GUIDE.en=CEFR_GUIDE(
 ['present simple & continuous, be, can, have got, there is/are, imperatif, kalimat pendek','past, perfect, kondisional, pasif, klausa relatif, modal rumit'],
 ['past simple & continuous, will / be going to, present perfect dasar, komparatif, must/have to, first conditional, too/enough','past perfect, second/third conditional, pasif, reported speech, klausa relatif panjang'],
 ['present perfect (continuous), past perfect, second conditional, pasif, reported speech, klausa relatif defining, used to, gerund/infinitif, make/let','third conditional, inversi, subjunctive, klausa participial, non-defining panjang'],
 ['third conditional, modal perfect, future perfect, pasif perfect, relatif non-defining, klausa participial, korelatif','inversi negatif, cleft, subjunctive mandatif secara berlebihan'],
 ['inversi, cleft, subjunctive mandatif, pasif get/impersonal, struktur formal','idiom sangat jarang'],
 ['tanpa batas ketat; tetap natural','jargon yang tidak perlu']);
X.GUIDE.de=CEFR_GUIDE(
 ['Präsens, kalimat utama (verba di posisi 2), modalverb, trennbare Verben sederhana, negasi nicht/kein','Perfekt, Präteritum, anak kalimat, genitif, pasif, Konjunktiv'],
 ['Perfekt (+ Präteritum sein/haben/modal), weil/dass/wenn, Komparativ, Futur dengan werden, refleksif dasar','Plusquamperfekt, Passiv, Relativsatz, Genitiv, Konjunktiv'],
 ['Präteritum, Plusquamperfekt, Passiv, Relativsatz, Konjunktiv II (hätte/wäre/würde), zu+Infinitiv, um…zu, obwohl/damit/bevor/nachdem, Genitiv','Konjunktiv I, Partizip I/II sebagai atribut panjang, nominalisasi berat'],
 ['Passiv dengan modal, Konjunktiv II perfek, Konjunktiv I, relatif dengan preposisi, korelatif (entweder…oder)','Partizipialattribut panjang, Futur II, bahasa kantor'],
 ['Futur II, Partizipialattribut, nominalisasi, bahasa formal/tulis','—'],
 ['tanpa batas ketat; tetap natural','kalimat bersarang tak perlu']);
X.GUIDE.nl=CEFR_GUIDE(
 ['tegenwoordige tijd, urutan SVO, hebben/zijn, modal, diminutif','perfectum, imperfectum, bijzin, passief'],
 ['perfectum, imperfectum (was/had/kon), omdat/dat/toen, zullen, aan het + inf., komparatif','plusquamperfectum, passief, relatif, zou'],
 ['plusquamperfectum, passief (worden), zou/zouden, hoewel/zodat, relatif (die/dat), te + inf., er + preposisi, refleksif','om…te panjang, dubbele infinitief, bahasa formal'],
 ['om…te, voltooid deelwoord + -e, dubbele infinitief, korelatif, doordat/aangezien','konstruksi formal berat'],
 ['indien/mits, naarmate, bahasa tulis formal','—'],
 ['tanpa batas ketat; tetap natural','kalimat bersarang tak perlu']);
X.GUIDE.eo=CEFR_GUIDE(
 ['-as/-is/-os, akusativ -n, jamak -j, kalimat pendek, ĉu/ne','participio, -us, afiks jarang'],
 ['mal-, -u (imperatif), -in-, -et-, -eg-, ĉar/ke/se, pli…ol, ankaŭ','participio, -ig-, -iĝ-, kiu relatif'],
 ['kiu relatif, kvankam, por ke, participio aktif/pasif sederhana, -ul-, -ej-, -ist-, -ar-, -ebl-','-ig-/-iĝ- berlapis, -us, majemuk panjang'],
 ['-ig-, -ind-, kala majemuk dengan participio, ju…des','-iĝ- dan -um- jarang, -us berlebihan'],
 ['-iĝ-, -us, majemuk panjang, afiks langka','—'],
 ['tanpa batas ketat; tetap natural','kata langka tak perlu']);

/* gaya per bahasa (tambahan ke prompt) */
X.STYLE={
 ja:'Pertahankan kesopanan yang konsisten (です・ます) untuk N5–N3. Kanji di atas level boleh ditulis hiragana bila katanya masih sesuai level. Jangan menambah furigana/romaji di [TEKS].',
 zh:'Gunakan hanzi sederhana (jiantizi), tanpa pinyin di [TEKS]. Pakai kata penghitung dengan benar dan hindari 儿化 serta 成语 bila belum dipelajari.',
 en:'Gunakan ejaan satu ragam (Amerika atau Inggris) secara konsisten. Hindari phrasal verb dan idiom di atas level; pakai bentuk kontraksi hanya bila alami.',
 de:'Perhatikan urutan kata (verba di posisi 2; di akhir pada anak kalimat), genus/kasus yang benar, dan huruf kapital untuk nomina. Hindari kalimat bersarang.',
 nl:'Perhatikan urutan kata (verba di posisi 2; di akhir pada bijzin) dan penggunaan de/het yang benar. Hindari kalimat bersarang.',
 eo:'Pakai afiks hanya yang sudah dipelajari pada level ini dan akhiran gramatikal yang tepat (-o -a -e -i -n -j). Jangan membentuk kata baru yang tidak baku (hindari neologisme).'};

/* ═════════ angka kanji → arab (ja/zh) ═════════ */
const KD={'〇':0,'零':0,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'两':2,'兩':2};
const KU={'十':10,'百':100,'千':1000};
const KB={'万':1e4,'億':1e8,'亿':1e8,'兆':1e12};
X.KNUM=/[〇零一二三四五六七八九十百千万億亿兆两兩]+/g;
X.kanjiNum=function(s){
 if(!s)return null;
 if(!/[十百千万億亿兆]/.test(s)){/* posisional: 二〇二四 */
  let n='';for(const c of s){if(!(c in KD))return null;n+=KD[c]}return +n}
 let total=0,sec=0,cur=0;
 for(const c of s){
  if(c in KD)cur=KD[c];
  else if(c in KU){sec+=(cur||1)*KU[c];cur=0}
  else if(c in KB){total+=(sec+cur||1)*KB[c];sec=0;cur=0}
  else return null}
 return total+sec+cur};
X.COUNT={ja:['時間','週間','ヶ月','か月','カ月','時','分','秒','年','月','日','歳','才','円','人','本','枚','個','回','階','冊','台','匹','杯','つ','番','目','度','倍','号','頭','羽','件','軒','足','着','通','%','パーセント','メートル','キロ','センチ','グラム','ドル','ページ','番目','曜日','世紀','代'],
 zh:['点钟','分钟','小时','公里','厘米','公斤','点','分','秒','年','月','号','日','岁','块','元','个','本','次','天','位','只','条','张','件','口','双','杯','瓶','米','倍','层','页','周','星期','世纪','岁','辆','台','家','些','种','遍','场','句','封']};

/* ═════════ penunjang untuk adapt.js ═════════ */
X.guide=function(L,T){const g=X.GUIDE[L];return g&&g[Math.max(0,Math.min(T,g.length)-1)]||null};
X.bud=function(L,T){const b=X.BUD[L];return b&&b[Math.max(0,Math.min(T,b.length)-1)]||null};
X.ruleSet=function(L,ord){
 const rs=X.RULES[L];if(!rs)return[];
 if(!rs._ok)rs.forEach(r=>{r.r=rank(ord,r.lv);r.re.lastIndex=0});
 rs._ok=1;return rs};
g.ADPL=X;
})(typeof window!=='undefined'?window:globalThis);
