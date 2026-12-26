/* Data game (7–14) — gabungan 8 berkas (v7.118). Isi asli tiap berkas dipertahankan apa adanya. */
/* ===== gamedata7.js ===== */
/* Game 3 — Harga & satuan (px_<lang>) + satuan ukur untuk zcl. Dimuat setelah games3.js.
   Memakai mesin VG (games3.js) dan srPrice/srJudgePrice (speech.js). Prefiks SRS: 'px|<lang>|'. */
const PXM={pm:'Harga bulat',pc:'Harga dengan sen',ms:'Satuan ukur',ch:'Kasir · kembalian',ds:'Diskon & pajak',sm:'Jumlah belanja',pf:'Pecahan sen (halus)',qt:'Jumlah × harga satuan',dd:'Diskon bertingkat',kg:'Harga per kilo',sp:'Bagi rata tagihan',tx:'Pajak (netto → bruto)',up:'Harga per 100 g'};
const PXML={zh:{pm:'Harga bulat (块)',pc:'块 · 毛 · 分',ds:'Diskon (打折)',pf:'毛 & 分 halus (零)',dd:'Diskon bertingkat (再打折)'},ja:{pm:'Harga kecil (円)',pc:'Ribuan & 万円',ds:'割引 & 税込',pf:'Bacaan tak beraturan (300·600·3000…)',dd:'割引 bertingkat (さらに)'}};
const PXPRE=l=>'px|'+l+'|';
const PXCUR={en:['USD','GBP','EUR'],de:['EUR'],nl:['EUR'],eo:['EUR'],zh:['CNY'],ja:['JPY']};
const PXSM={de:['Brot','Milch','Käse','Äpfel','Kaffee','Butter'],nl:['brood','melk','kaas','appels','koffie','boter'],en:['bread','milk','cheese','apples','coffee','butter'],eo:['pano','lakto','fromaĝo','pomoj','kafo','butero'],zh:['面包','牛奶','苹果','鸡蛋','咖啡','豆腐'],ja:['パン','牛乳','りんご','たまご','コーヒー','とうふ']};
const pxZ=n=>{const w=vgW(n,'zh');return n==2?'两':/^二(百|千|万)/.test(w)?w.replace(/^二/,'两'):w};
function pxSay(v,cur,l){const M=Math.floor(v/100),m=v%100;
 if(l=='en'){const W=n=>vgW(n,'en'),u={USD:['dollar','dollars','cent','cents'],GBP:['pound','pounds','penny','pence'],EUR:['euro','euros','cent','cents']}[cur||'USD'];
  return M?W(M)+' '+(M==1?u[0]:u[1])+(m?' '+W(m):''):W(m)+' '+(m==1?u[2]:u[3])}
 if(l=='de'){const e=n=>n==1?'ein':vgW(n,'de');return M?e(M)+' Euro'+(m?' '+vgW(m,'de'):''):e(m)+' Cent'}
 if(l=='nl'){const W=n=>vgW(n,'nl');return M?W(M)+' euro'+(m?' '+W(m):''):W(m)+' cent'}
 if(l=='eo'){const W=n=>vgW(n,'eo');return M?W(M)+(M==1?' eŭro':' eŭroj')+(m?' '+W(m):''):W(m)+(m==1?' cendo':' cendoj')}
 if(l=='zh'){const j=m/10|0,f=m%10,J=j==2&&!M?'两':vgW(j,'zh');let s='';if(M)s+=pxZ(M)+'块';
  if(j&&f)s+=J+'毛'+vgW(f,'zh');else if(j)s+=M?J:J+'毛';else if(f)s+=(M?'零':'')+vgW(f,'zh')+(M?'':'分');return s}
 const n=v/100;let k=jaK(n);if(n%10==4)k=k.replace(/よん$/,'よ');return k+'えん'}
const pxWords=(v,cur,l)=>l=='ja'?vgW(v/100,'ja')+'円':pxSay(v,cur,l);
function pxShow(v,cur,l,dec){const M=Math.floor(v/100),m=v%100,sd=l=='de'||l=='nl'||l=='eo'?',':'.',num=dec?vgFmt(M,l)+sd+String(m).padStart(2,'0'):vgFmt(M,l);
 if(l=='ja')return Math.random()<.5?'¥'+num:num+'円';if(l=='zh')return '¥'+num;
 if(cur=='USD')return '$'+num;if(cur=='GBP')return M?'£'+num:m+'p';if(l=='nl')return '€ '+num;return l=='en'?'€'+num:num+' €'}
function pxJaEq(a,v){if(v%100)return false;const n=v/100;let t=String(a).replace(/[円えん\s,、。¥￥]|です/g,'');if(/^\d+$/.test(t))return+t===n;if(!t)return false;const k=jaK(n);if(t===k||t===k.replace(/よん$/,'よ'))return true;return typeof jaStrict=='function'&&jaStrict(t)===n}
function pxJ(a,v,l,how,dir,w,read){if(l=='ja'){for(const z of a||[])if(pxJaEq(z,v))return{ok:true,got:srFmtPrice(v,l),alt:z}}
 if(read&&how=='type'&&dir=='B'&&(l=='de'||l=='nl'||l=='en'||l=='eo')&&a.some(z=>/\d/.test(z)))return{ok:false,got:'ketik dalam kata'};
 return srJudgePrice(a,v,l,{eoWords:l=='eo'?[w,w.replace(/ /g,'')]:null})}
const PXTIP={
 de:{tx:'netto + Mehrwertsteuer = brutto: 100 € + 19 % = 119 €. „netto“ = sebelum pajak, „brutto“ = termasuk.',up:'Preis pro 100 g × Gramm: 300 g zu 1,20 € je 100 g = 3,60 €. „pro hundert Gramm“.',kg:'Preis pro Kilo × Kilo: 3 Kilo zu 2,50 € = 7,50 €. „das Kilo“ = per kilo.',sp:'Rechnung geteilt: 12 € ÷ 3 = 4 € pro Person. „jeder“ / „pro Person“ = per orang.',pf:'0,05 € = fünf Cent; 1,05 € = ein Euro fünf; 0,99 = neunundneunzig Cent. Bei 1–9 Cent nur den Cent-Betrag nennen (ohne Euro).',qt:'Menge × Einzelpreis: 3 × 2,50 € = 7,50 €. „zu je“ / „das Stück“ = per buah.',dd:'Diskon berurutan dikalikan, bukan dijumlah: −20 % lalu −10 % = × 0,8 × 0,9 = × 0,72 (bukan −30 %).',pm:'„ein Euro“ (bukan „eins Euro“). Euro dan Cent tidak berubah di jamak: zwei Euro, fünf Cent.',pc:'2,50 € = zwei Euro fünfzig; „Euro“ boleh dilesapkan: zwei fünfzig. Koma = desimal, titik = ribuan.',ms:'Setelah angka, Kilo/Pfund/Gramm/Liter tetap tunggal: drei Kilo, zwei Pfund. 1 Pfund = 500 g.',ch:'Rückgeld/Wechselgeld = kembalian: bayar − total. Hitung Euro dan Cent terpisah.',ds:'20 % Rabatt = bayar 80 %. „Prozent“ dibaca setelah angka: zwanzig Prozent.',sm:'Jumlahkan Euro dan Cent terpisah; 100 Cent = 1 Euro. Sebut: „…Euro …“.'},
 nl:{tx:'exclusief btw + btw = inclusief btw: € 100 + 21 % = € 121.',up:'prijs per 100 gram × gram: 300 g à € 1,20 = € 3,60.',kg:'prijs per kilo × kilo: 3 kilo à € 2,50 = € 7,50.',sp:'rekening delen: € 12 ÷ 3 = € 4 per persoon. „ieder“ = setiap orang.',pf:'0,05 = vijf cent; 1,05 = één euro vijf; 0,99 = negenennegentig cent.',qt:'aantal × stukprijs: 3 × € 2,50 = € 7,50. „à“ / „per stuk“ = per buah.',dd:'Diskon berurutan dikalikan: −20 % dan −10 % = × 0,8 × 0,9 = × 0,72 (bukan −30 %).',pm:'Euro tidak jamak: twee euro, drie euro. „één euro“ (bukan „een euros“).',pc:'twee euro vijftig = twee vijftig = € 2,50; 50 cent = vijftig cent. Koma desimal.',ms:'kilo/gram/liter tetap tunggal setelah angka: drie kilo, twee liter. 1 pond = 500 g.',ch:'Wisselgeld = kembalian: betaald − totaal.',ds:'20 procent korting = bayar 80 %.',sm:'Jumlahkan euro dan cent terpisah; 100 cent = 1 euro.'},
 en:{tx:'before tax + tax = total: $100 + 8 % = $108. „before tax“ = sebelum pajak.',up:'price per 100 g × grams: 300 g at $1.20 per 100 g = $3.60.',kg:'price per kilo × kilos: 3 kilos at $2.50 = $7.50. „per kilo“ = a kilo.',sp:'split the bill: $12 ÷ 3 = $4 each. „each“ / „per person“.',pf:'5¢ = five cents; $1.05 = one oh five / one dollar five; 99¢ = ninety-nine cents; £0.07 = seven pence.',qt:'quantity × unit price: 3 × $2.50 = $7.50. „each“ = per buah.',dd:'Diskon berurutan dikalikan: 20 % off then 10 % off = × 0.8 × 0.9 = × 0.72 (bukan 30 % off).',pm:'one dollar (tunggal) vs two dollars (jamak). Simbol $ £ € dibaca sebagai kata di akhir: five dollars.',pc:'two fifty = $2.50; ninety-nine cents; £: fifty pence / 50p. „and“ boleh dilesapkan.',ms:'pound ≈ 454 g, mile ≈ 1,6 km; foot → feet, inch → inches. Sebut angka + satuan.',ch:'change = kembalian: paid − total. „Here’s your change.“',ds:'20 % off = bayar 80 %. „twenty percent off“.',sm:'Jumlahkan dollars dan cents terpisah; 100 cents = 1 dollar.'},
 eo:{tx:'sen imposto + imposto = entute: 100 + 20 % = 120.',up:'prezo por 100 g × gramoj: 300 g po 1,20 por 100 g = 3,60.',kg:'prezo por kilogramo × kilogramoj: tri × 2,50 = 7,50. „por“ = per.',sp:'dividi la fakturon: 12 ÷ 3 = 4 po persono. „ĉiu“ = setiap orang.',pf:'0,05 = kvin cendoj; 1,05 = unu eŭro kvin; 0,99 = naŭdek naŭ cendoj.',qt:'kvanto × prezo: tri × 2,50 = 7,50. „po“ = per buah (tri pomoj po du eŭroj).',dd:'Diskon berurutan dikalikan: 20 % lalu 10 % = × 0,8 × 0,9 = × 0,72 (bukan 30 %).',pm:'unu eŭro, du eŭroj; setelah kata kerja boleh akusatif: tri eŭrojn. Kata bilangan tak berubah.',pc:'du eŭroj kvindek = 2,50; naŭdek naŭ cendoj = 99 sen. „cendo“ = sen.',ms:'kilogramo/litro/metro: jamak +j (tri kilogramoj); „da“ = dari (tri kilogramoj da pomoj).',ch:'restmono = kembalian: pagita − sumo.',ds:'20 % rabato = bayar 80 %. „dudek procentoj“.',sm:'Jumlahkan eŭroj dan cendoj terpisah; 100 cendoj = 1 eŭro.'},
 zh:{tx:'不含税 + 税 = 含税: 100块 + 13 % = 113块. 含税 = termasuk pajak.',up:'每100克价格 × 克数: 300克, 每100克一块二 = 三块六. 200 → 两百克.',kg:'每公斤价格 × 公斤数: 三公斤 × 两块五 = 七块五. 2 → 两公斤.',sp:'平分账单: 12块 ÷ 3 = 4块/人. 每人 = per orang; 2人 = 两个人.',pf:'五分 = 0,05; 一块零五 = 1,05 („零“ mengisi 毛 yang kosong); 两毛五 = 0,25; 三块二毛五 = 3,25.',qt:'数量 × 单价: 三个 × 两块五 = 七块五. 每个 = per buah; angka 2 → 两个.',dd:'打八折再打九折 = × 0,8 × 0,9 = 七二折 (bukan 七折!).',pm:'二 → 两 sebelum satuan/ratusan: 两块, 两百块 (bukan 二块/二百). 块 (lisan) = 元 (tulis).',pc:'一块五 = 1,50 (毛 terakhir dilesapkan); 三块二毛五 = 3,25; 一块零五 = 1,05; 五毛 = 0,50; 五分 = 0,05.',ms:'斤 = 500 g, 公斤 = 1 kg = 2斤. 两 untuk angka 2: 两斤, 两米. 升 = liter, 公里 = km.',ch:'找钱 / 找您 = kembalian: 付 − 总共. 「找您三块五」。',ds:'打八折 = bayar 80 % (bukan 8 %!). 打五折 = setengah harga; 七五折 = 75 %.',sm:'Jumlahkan 块 dan 毛 terpisah; 10毛 = 1块.'},
 ja:{tx:'税抜 + 税 = 税込: 1000円 + 10 % = 1100円.',up:'100gの値段 × グラム数: 300g, 100gで120円 = 360円.',kg:'1キロの値段 × キロ数: 3キロ × 250円. キロ: いっキロ・さんキロ・ろっキロ.',sp:'割り勘 (わりかん) = bagi rata: 1200円 ÷ 3人 = 400円. 2人 ふたり, 3人 さんにん.',pf:'Bacaan tak beraturan: 300円 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく, 3000 さんぜん, 8000 はっせん, 14円 じゅうよえん.',qt:'ひとつ ふたつ みっつ … ここのつ (bukan いちつ). Jumlah × harga satuan.',dd:'2割引のあと さらに1割引 = ×0,8 ×0,9 = ×0,72 (bukan 3割引).',pm:'4円 = よえん (bukan よんえん). 1円 いちえん, 5円 ごえん, 10円 じゅうえん, 50円 ごじゅうえん.',pc:'300円 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく; 3000 さんぜん, 8000 はっせん; 10000 = いちまんえん.',ms:'キロ: いっキロ・さんキロ・ろっキロ・はっキロ・じゅっキロ. グラム: 100g ひゃくグラム. リットル・メートル teratur.',ch:'おつり = kembalian: 預かり − 合計. 「おつりは三百円です」。',ds:'2割引 = diskon 20 % (bayar 80 %). 税込 = termasuk pajak; 税抜 + 10 % = 税込.',sm:'Jumlahkan lalu baca: 合計 ごうけい. 1000円 = せんえん (bukan いちせんえん).'}};
/* ---- satuan ukur ---- */
const PXU={
 de:[{id:'kg',n:['Kilo','Kilo'],al:'kilogramm|kilos?|kg',q:[1,2,3,4,5,10],it:['Kartoffeln','Äpfel','Zwiebeln','Mehl'],sh:'kg'},{id:'g',n:['Gramm','Gramm'],al:'gramm|gr|g',q:[100,200,250,300,500],it:['Käse','Schinken','Butter'],sh:'g'},{id:'lb',n:['Pfund','Pfund'],al:'pfund|pf',q:[1,2,3,5],it:['Äpfel','Zucker','Kaffee'],sh:'Pfund'},{id:'l',n:['Liter','Liter'],al:'litern?|l',q:[1,2,3,5,10],it:['Milch','Wasser','Saft'],sh:'l'},{id:'m',n:['Meter','Meter'],al:'meter|m',q:[2,3,5,10,20],it:['Stoff','Kabel','Seil'],sh:'m'},{id:'km',n:['Kilometer','Kilometer'],al:'kilometer|km',q:[2,3,5,10,20],t:'dist',sh:'km'}],
 nl:[{id:'kg',n:['kilo','kilo'],al:'kilogram|kilo\'?s?|kg',q:[1,2,3,4,5,10],it:['aardappelen','appels','uien','bloem'],sh:'kg'},{id:'g',n:['gram','gram'],al:'gram|gr|g',q:[100,200,250,300,500],it:['kaas','ham','boter'],sh:'g'},{id:'lb',n:['pond','pond'],al:'pond',q:[1,2,3,5],it:['appels','suiker','koffie'],sh:'pond'},{id:'l',n:['liter','liter'],al:'liter|l',q:[1,2,3,5,10],it:['melk','water','sap'],sh:'l'},{id:'m',n:['meter','meter'],al:'meter|m',q:[2,3,5,10,20],it:['stof','kabel','touw'],sh:'m'},{id:'km',n:['kilometer','kilometer'],al:'kilometer|km',q:[2,3,5,10,20],t:'dist',sh:'km'}],
 en:[{id:'kg',n:['kilo','kilos'],al:'kilograms?|kilos?|kg',q:[1,2,3,4,5,10],it:['potatoes','apples','onions','flour'],sh:'kg'},{id:'lb',n:['pound','pounds'],al:'pounds?|lbs?',q:[1,2,3,5,10],it:['apples','sugar','coffee','potatoes'],sh:'lb'},{id:'l',n:['liter','liters'],al:'liters?|litres?|l',q:[1,2,3,5,10],it:['milk','water','juice'],sh:'L'},{id:'gal',n:['gallon','gallons'],al:'gallons?|gal',q:[1,2,5,10],it:['milk','gas','paint'],sh:'gal'},{id:'mi',n:['mile','miles'],al:'miles?|mi',q:[2,3,5,10,20],t:'dist',sh:'mi'},{id:'ft',n:['foot','feet'],al:'feet|foot|ft',q:[2,3,5,6,10],t:'len',sh:'ft'},{id:'in',n:['inch','inches'],al:'inch(?:es)?|in',q:[4,6,8,12,24],t:'len',sh:'in'}],
 eo:[{id:'kg',n:['kilogramo','kilogramoj'],al:'kilogramoj?n?|kilo|kg',q:[1,2,3,4,5,10],it:['terpomoj','pomoj','cepoj'],sh:'kg'},{id:'g',n:['gramo','gramoj'],al:'gramoj?n?|g',q:[100,200,250,300,500],it:['fromaĝo','ŝinko','butero'],sh:'g'},{id:'l',n:['litro','litroj'],al:'litroj?n?|l',q:[1,2,3,5,10],it:['lakto','akvo','suko'],sh:'l'},{id:'m',n:['metro','metroj'],al:'metroj?n?|m',q:[2,3,5,10,20],t:'len',sh:'m'},{id:'km',n:['kilometro','kilometroj'],al:'kilometroj?n?|km',q:[2,3,5,10,20],t:'dist',sh:'km'}],
 zh:[{id:'jin',n:['斤'],al:'(?<!公)斤',q:[1,2,3,5],it:['苹果','香蕉','白菜'],sh:'斤'},{id:'gj',n:['公斤'],al:'公斤|千克',q:[1,2,3,5,10],it:['大米','土豆','面粉'],sh:'公斤'},{id:'ke',n:['克'],al:'克',q:[100,200,250,300,500],it:['奶酪','火腿','黄油'],sh:'克'},{id:'sh',n:['升'],al:'(?<!毫)升',q:[1,2,3,5],it:['牛奶','水','果汁'],sh:'升'},{id:'m',n:['米'],al:'(?<![厘公])米',q:[2,3,5,10,20],it:['布','绳子','电线'],sh:'米'},{id:'km',n:['公里'],al:'公里|千米',q:[2,3,5,10,20],t:'dist',sh:'公里'}],
 ja:[{id:'kiro',n:['キロ'],al:'キロ|きろ|kg',q:[1,2,3,4,5,10],it:['じゃがいも','りんご','お米'],sh:'キロ',jc:'kiro'},{id:'guramu',n:['グラム'],al:'グラム|ぐらむ|g',q:[100,200,300,500],it:['チーズ','ハム','バター'],sh:'グラム',jc:'guramu'},{id:'rittoru',n:['リットル'],al:'リットル|りっとる|l',q:[1,2,3,5,10],it:['牛乳','水','ジュース'],sh:'リットル',jc:'rittoru'},{id:'metoru',n:['メートル'],al:'メートル|めーとる|m',q:[2,3,5,10],it:['布','ひも','ケーブル'],sh:'メートル',jc:'metoru'},{id:'senchi',n:['センチ'],al:'センチ|せんち|cm',q:[2,3,5,10],t:'len',sh:'センチ',jc:'senchi'}]};
function pxMsMake(c,q,key){const l=c.l,u=vgPick(PXU[l]),n=vgPick(u.q),it=u.it?vgPick(u.it):'',W=l=='zh'?pxZ(n):vgW(n,l);let say,words,show=vgFmt(n,l)+' '+u.sh+(it&&l!='ja'?' · '+it:it?' · '+it:'');
 const unit=(l=='en'||l=='eo')?u.n[n==1?0:1]:u.n[0];
 if(l=='de')say=u.t=='dist'?`Bis dahin sind es ${W} ${unit}.`:u.t=='len'?`Es ist ${W} ${unit} lang.`:`Ich hätte gern ${n==1?'ein':W} ${unit} ${it}.`;
 else if(l=='nl')say=u.t=='dist'?`Het is nog ${W} ${unit}.`:u.t=='len'?`Het is ${W} ${unit} lang.`:`Ik wil graag ${W} ${unit} ${it}.`;
 else if(l=='en')say=u.t=='dist'?`It's ${W} ${unit} away.`:u.t=='len'?`It's ${W} ${unit} long.`:`I'd like ${W} ${unit} of ${it}.`;
 else if(l=='eo')say=u.t=='dist'?`Estas ${W} ${unit} ĝis tie.`:u.t=='len'?`Ĝi estas ${W} ${unit}n longa.`:`Mi volus ${W} ${unit}n da ${it}.`;
 else if(l=='zh')say=u.t=='dist'?`到那儿有${W}${unit}。`:`我要${W}${unit}${it}。`;
 else{const c0=JCC.find(z=>z.id==u.jc),rd=n<=10?jcRd(c0,n)[0].r:jaK(n)+c0.b;say=u.t=='len'?`ながさは ${rd}です。`:`${it}を ${rd} ください。`}
 words=say;q.say=say;q.words=words;q.show=show;q.exp=n;q.unit=u;q.kind='ms';q.hn='数と単位'==''?'':'jumlah dan satuannya';
 let sub='';if(l=='zh')sub=zhPinyin(say.replace(/。/g,''));
 q.key=key(say.replace(/。$/,''),sub);
 q.judge=a=>pxMsJ(a,n,u,l);return q}
function pxLastEq(pre,n,l){const asia=l=='zh'||l=='ja';pre=pre.trim();if(!pre)return false;
 if(asia){for(let k=1;k<=Math.min(10,pre.length);k++){const g=srNum(pre.slice(-k),l);if(g===n)return true}return false}
 const w=pre.split(/\s+/);for(let k=1;k<=Math.min(4,w.length);k++){const g=srNum(w.slice(-k).join(' ').replace(/(\d)\s*$/,'$1'),l);if(g===n)return true}return false}
function pxMsJ(alts,n,u,l){let got=null;const asia=l=='zh'||l=='ja';
 const rx=new RegExp(asia?'(?:'+u.al+')':'(?<![a-zäöüéèêëïôûçßĉĝĥĵŝŭ])(?:'+u.al+')(?![a-zäöüéèêëïôûçßĉĝĥĵŝŭ])','i');
 for(const a of alts||[]){const t=String(a).toLowerCase().replace(/(\d)([^\d\s.,])/g,'$1 $2'),m=rx.exec(asia?String(a).toLowerCase():t);
  if(!m){const g=srNum(t,l);if(g!=null&&got==null)got=String(g);continue}
  const pre=(asia?String(a).toLowerCase():t).slice(0,m.index);if(pxLastEq(pre,n,l))return{ok:true,got:n+' '+u.sh,alt:a};
  if(got==null){const g=srNum(pre.trim().split(/\s+/).slice(-3).join(' '),l);got=g!=null?g+' '+u.sh:null}}
 return{ok:false,got:got}}
/* ---- soal ---- */
function pxRandF(l){const r=vgRi;
 if(l=='ja')return vgPick([3,4,6,7,8,9,14,17,19,40,300,600,800,900,3000,4000,6000,8000,9000,30000,40000,60000,80000])*100;
 if(l=='zh'){const M=Math.random()<.4?0:r(1,20),j=M?vgPick([0,0,1,2,3,5,8]):r(0,9),f=r(1,9);return M*100+j*10+f}
 const c=vgPick([1,2,3,4,6,7,8,9,11,12,13,14,15,16,17,18,19,21,31,41,61,71,81,91,99]);return(Math.random()<.4?0:r(1,20))*100+c}
/* ---- v7.85: jumlah × harga satuan (qt) & diskon bertingkat (dd) ---- */
const PXQT={de:['Brötchen','Äpfel','Eier','Bananen'],nl:['broodjes','appels','eieren','bananen'],en:['rolls','apples','eggs','bananas'],eo:['bulketoj','pomoj','ovoj','bananoj'],zh:[['个','苹果'],['个','鸡蛋'],['根','香蕉'],['个','包子']],ja:['りんご','たまご','みかん','パン']};
function pxQt(l,cur,sy){const n=vgRi(2,9),p=l=='ja'?vgRi(1,30)*10*100:l=='zh'?vgRi(1,12)*100+vgPick([0,0,50,20,80]):vgRi(1,6)*100+vgPick([0,0,50,20,30,90,99,10]),it=vgPick(PXQT[l]),W=x=>vgW(x,l),v=n*p,sp=pxShow(p,cur,l,l!='ja'&&p%100);let say,nm=l=='zh'?it[1]:it;
 if(l=='en')say=`${W(n)} ${it}, ${sy(p)} each.`;else if(l=='de')say=`${W(n)} ${it} zu je ${sy(p)}.`;else if(l=='nl')say=`${W(n)} ${it} à ${sy(p)} per stuk.`;else if(l=='eo')say=`${W(n)} ${it}, po ${sy(p)}.`;
 else if(l=='zh')say=`买${pxZ(n)}${it[0]}${it[1]}，每${it[0]}${sy(p)}。`;else say=`${it}を ${jcRd(JCI.tsu,n)[0].r}、 ひとつ ${sy(p)}です。`;
 return{v,say,lines:[[n+' × '+nm,sp]],show:n+' × '+sp,calc:`${n} × ${sp} = ${pxShow(v,cur,l,l!='ja'&&v%100)}`,hn:'total harganya'}}
function pxDd(l,cur,sy){const p1=vgPick(l=='ja'?[10,20,30,50]:[10,20,25,30,50]),p2=vgPick(l=='ja'?[10,20]:[10,20,50]),O=l=='ja'?vgRi(1,30)*1000*100:vgRi(1,25)*400,v=O*(100-p1)*(100-p2)/10000,W=x=>vgW(x,l),so=pxShow(O,cur,l,0),Z=x=>p=>vgW((100-p)/10,'zh');let say,lines,show;
 const zz=p=>p==25?'七五':vgW((100-p)/10,'zh');
 if(l=='zh'){say=`原价${sy(O)}，先打${zz(p1)}折，再打${zz(p2)}折。`;lines=[['原价',so],['',`打${zz(p1)}折`],['',`再打${zz(p2)}折`]];show=`原价 ${so} · 打${zz(p1)}折 + 再打${zz(p2)}折`}
 else if(l=='ja'){say=`ていかは ${sy(O)}、 ${jaK(p1/10)}わりびきの あと、 さらに ${jaK(p2/10)}わりびきです。`;lines=[['定価',so],['',`${p1/10}割引`],['',`さらに${p2/10}割引`]];show=`定価 ${so} · ${p1/10}割引 + さらに${p2/10}割引`}
 else{say={en:`It's ${sy(O)}, with ${W(p1)} percent off, and then another ${W(p2)} percent off.`,de:`Das kostet ${sy(O)}, erst ${W(p1)} Prozent Rabatt, dann noch einmal ${W(p2)} Prozent.`,nl:`Het kost ${sy(O)}, eerst ${W(p1)} procent korting en dan nog ${W(p2)} procent.`,eo:`Ĝi kostas ${sy(O)}, kun ${W(p1)} procentoj da rabato kaj poste ankoraŭ ${W(p2)} procentoj.`}[l];
  const rb={en:'off',de:'Rabatt',nl:'korting',eo:'rabato'}[l];lines=[[{en:'Price',de:'Preis',nl:'Prijs',eo:'Prezo'}[l],so],['',`${p1} % ${rb}`],['',`+ ${p2} % ${rb}`]];show=`${so} · ${p1} % + ${p2} % ${rb}`}
 return{v,say,lines,show,calc:`${so} × ${100-p1} % × ${100-p2} % = ${pxShow(v,cur,l,l!='ja'&&v%100)}`,hn:'harga akhirnya'}}
const PXKG={de:['Äpfel','Kartoffeln','Zwiebeln','Bananen'],nl:['appels','aardappelen','uien','bananen'],en:['apples','potatoes','onions','bananas'],eo:['pomoj','terpomoj','cepoj','bananoj'],zh:['苹果','土豆','洋葱','香蕉'],ja:['りんご','じゃがいも','たまねぎ','バナナ']};
function pxKg(l,cur,sy){const k=vgRi(2,6),p=l=='ja'?vgRi(1,20)*10*100:l=='zh'?vgRi(1,10)*100+vgPick([0,0,50,20,80]):vgRi(1,6)*100+vgPick([0,0,50,20,30,90,10]),it=vgPick(PXKG[l]),W=x=>vgW(x,l),v=k*p,sp=pxShow(p,cur,l,l!='ja'&&p%100);let say;
 if(l=='en')say=`${it[0].toUpperCase()+it.slice(1)} cost ${sy(p)} per kilo. How much for ${W(k)} kilos?`;else if(l=='de')say=`${it} kosten ${sy(p)} das Kilo. Was kosten ${W(k)} Kilo?`;else if(l=='nl')say=`${it[0].toUpperCase()+it.slice(1)} kosten ${sy(p)} per kilo. Wat kosten ${W(k)} kilo?`;else if(l=='eo')say=`${it[0].toUpperCase()+it.slice(1)} kostas ${sy(p)} por kilogramo. Kiom kostas ${W(k)} kilogramoj?`;
 else if(l=='zh')say=`${it}一公斤${sy(p)}，${pxZ(k)}公斤多少钱？`;else say=`${it}は いっキロ ${sy(p)}です。 ${jcRd(JCI.kiro,k)[0].r}で いくらですか。`;
 return{v,say,lines:[[it+' / kg',sp],[k+' kg','']],show:k+' kg × '+sp,calc:`${k} × ${sp} = ${pxShow(v,cur,l,l!='ja'&&v%100)}`,hn:'total harganya'}}
function pxSp(l,cur,sy){const n=vgRi(2,6),p=l=='ja'?vgRi(1,30)*100*100:l=='zh'?vgRi(1,15)*100+vgPick([0,0,50,20,80]):vgRi(1,12)*100+vgPick([0,0,50,20,30,90,25]),T=n*p,W=x=>vgW(x,l),st=pxShow(T,cur,l,l!='ja'&&T%100);let say;
 if(l=='en')say=`The bill is ${sy(T)}. There are ${W(n)} of us. How much does each person pay?`;else if(l=='de')say=`Die Rechnung beträgt ${sy(T)}. Wir sind ${W(n)} Personen. Wie viel zahlt jeder?`;else if(l=='nl')say=`De rekening is ${sy(T)}. We zijn met ${W(n)}. Hoeveel betaalt ieder?`;else if(l=='eo')say=`La fakturo estas ${sy(T)}. Ni estas ${W(n)}. Kiom pagas ĉiu?`;
 else if(l=='zh')say=`一共${sy(T)}，我们${pxZ(n)}个人，每人多少钱？`;else say=`ごうけいは ${sy(T)}です。 ${jcRd(JCI.nin,n)[0].r}で わりかんです。 ひとり いくらですか。`;
 return{v:p,say,lines:[[{en:'Bill',de:'Rechnung',nl:'Rekening',eo:'Fakturo',zh:'总共',ja:'合計'}[l],st],[{en:'People',de:'Personen',nl:'Personen',eo:'Personoj',zh:'人数',ja:'人数'}[l],String(n)]],show:`${st} ÷ ${n}`,calc:`${st} ÷ ${n} = ${pxShow(p,cur,l,l!='ja'&&p%100)}`,hn:'bagian tiap orang'}}
const PXTR={de:19,nl:21,en:8,eo:20,zh:13,ja:10},PXUP={de:['Käse','Schinken','Butter'],nl:['Kaas','Ham','Boter'],en:['Cheese','Ham','Butter'],eo:['Fromaĝo','Ŝinko','Butero'],zh:['奶酪','火腿','黄油'],ja:['チーズ','ハム','バター']};
function pxTx(l,cur,sy){const r=PXTR[l],O=l=='ja'?vgRi(1,50)*100*100:vgRi(1,40)*100,v=O*(100+r)/100,W=x=>vgW(x,l),so=pxShow(O,cur,l,0);let say;
 if(l=='en')say=`It's ${sy(O)} before tax, and the tax is ${W(r)} percent. What's the total?`;else if(l=='de')say=`Das kostet ${sy(O)} netto, plus ${W(r)} Prozent Mehrwertsteuer. Wie viel brutto?`;else if(l=='nl')say=`Het kost ${sy(O)} exclusief btw, plus ${W(r)} procent btw. Wat is het totaal?`;else if(l=='eo')say=`Ĝi kostas ${sy(O)} sen imposto, plus ${W(r)} procentoj da imposto. Kiom entute?`;
 else if(l=='zh')say=`不含税${sy(O)}，税率百分之${W(r)}，含税多少钱？`;else say=`ぜいぬきで ${sy(O)}、 ぜいは ${jaK(r)}パーセントです。 ぜいこみは いくらですか。`;
 const lb={en:['Before tax','Tax'],de:['Netto','MwSt'],nl:['Excl. btw','btw'],eo:['Sen imposto','Imposto'],zh:['不含税','税率'],ja:['税抜','税']}[l];
 return{v,say,lines:[[lb[0],so],[lb[1],r+' %']],show:`${so} + ${r} %`,calc:`${so} × ${100+r} % = ${pxShow(v,cur,l,l!='ja'&&v%100)}`,hn:'harga akhirnya'}}
function pxUp(l,cur,sy){const g=vgPick([200,300,400,500,600]),p=l=='ja'?vgRi(5,40)*10*100:l=='zh'?vgRi(1,8)*100+vgPick([0,50,20,80]):vgRi(1,4)*100+vgPick([20,50,80,90,40,60,30,10]),it=vgPick(PXUP[l]),W=x=>vgW(x,l),v=p*g/100,sp=pxShow(p,cur,l,l!='ja'&&p%100);let say;
 if(l=='en')say=`${it} costs ${sy(p)} per hundred grams. How much for ${W(g)} grams?`;else if(l=='de')say=`${it} kostet ${sy(p)} pro hundert Gramm. Was kosten ${W(g)} Gramm?`;else if(l=='nl')say=`${it} kost ${sy(p)} per honderd gram. Wat kosten ${W(g)} gram?`;else if(l=='eo')say=`${it} kostas ${sy(p)} por cent gramoj. Kiom kostas ${W(g)} gramoj?`;
 else if(l=='zh')say=`${it}一百克${sy(p)}，${pxZ(g)}克多少钱？`;else say=`${it}は ひゃくグラム ${sy(p)}です。 ${W(g)}グラムで いくらですか。`;
 return{v,say,lines:[[it+' / 100 g',sp],[g+' g','']],show:g+' g × '+sp+' / 100 g',calc:`${g/100} × ${sp} = ${pxShow(v,cur,l,l!='ja'&&v%100)}`,hn:'total harganya'}}
function pxRand(l,m){const r=vgRi;
 if(l=='ja')return m=='pm'?(Math.random()<.5?r(1,99):r(1,9)*10)*100:(Math.random()<.6?r(10,98)*100:r(1,9)*1000+r(0,9)*100*(Math.random()<.5?1:0))*(Math.random()<.2?10:1);
 if(l=='zh'){const M=m=='pm'?(Math.random()<.7?r(1,99):r(1,9)*100+(Math.random()<.5?0:r(1,9)*10)):r(0,30);if(m=='pm')return M*100;
  const j=r(0,9),f=Math.random()<.3?r(1,9):0;return(M||j||f?M:1)*100+j*10+f||150}
 if(m=='pm')return(Math.random()<.8?r(1,49):r(50,200))*100;
 const mn=[5,10,15,20,25,30,40,45,49,50,60,75,80,90,95,99];return Math.random()<.3?vgPick(mn)||50:r(0,49)*100+vgPick(mn)}
function pxMake(c){const l=c.l,m=c.m,dir=c.dir,cur=vgPick(PXCUR[l]),q={L:l,dir,cell:(PXML[l]&&PXML[l][m]||PXM[m])+' · '+(dir=='A'?'dengar':'lihat')+' → '+(dir=='A'?'jumlah':'ucapkan')};
 const tip=PXTIP[l][m],key=(main,sub,x)=>({main,sub:sub||'',tip,x:x||''}),sy=v=>pxSay(v,cur,l),sub=(v)=>l=='zh'?zhPinyin(sy(v)):l=='ja'?'':(l=='en'||l=='de'||l=='nl')&&v%100?'':'';
 q.inm=dir=='A'?'decimal':'text';q.ph=dir=='A'?'Jumlah (mis. 2,50)':'Bacaan';
 if(m=='ms')return pxMsMake(c,q,key);
 if(m=='pm'||m=='pc'||m=='pf'){const v=m=='pf'?pxRandF(l):pxRand(l,m),w=sy(v);q.exp=v;q.show=pxShow(v,cur,l,(m=='pc'||m=='pf')&&l!='ja'&&l!='zh'||l=='zh'&&(m=='pc'||m=='pf')&&v%100);q.say=w;q.words=pxWords(v,cur,l);q.kind='price';q.hn='harganya';
  let s='';if(l=='zh')s=zhPinyin(w);else if(l=='ja')s=pxWords(v,cur,l);else if(v%100&&Math.floor(v/100))s=({en:'singkat: ',de:'singkat: ',nl:'singkat: ',eo:'singkat: '}[l])+w.replace(/ (euros?|dollars?|pounds?|euro|eŭroj?|Euro)/,'');
  q.key=key(q.words,s);q.judge=(a,h)=>pxJ(a,v,l,h,dir,w,true);return q}
 const lines=[];let v,say,html='',show='';
 if(m=='ch'){let T,P;if(l=='ja'){T=vgRi(1,49)*100*100;P=T<100000?100000:T<500000?500000:1000000;if(T<50000&&Math.random()<.4)P=100000}
  else{T=(vgRi(1,19)*100+vgPick([0,50,25,75,20,80,90,10,40]));P=vgPick([5,10,20,50]);while(P*100<=T)P*=2;P*=100;if(l=='zh'){T=vgRi(2,49)*100+vgPick([0,0,50,20,80]);P=vgPick([5,10,20,50,100]);while(P*100<=T)P*=2;P*=100}}
  v=P-T;const t=sy(T),p=sy(P);
  say={en:`That'll be ${t}, please. Here you go, ${p}.`,de:`Das macht ${t}. Hier sind ${p}.`,nl:`Dat is dan ${t}. Alsjeblieft, ${p}.`,eo:`Tio estas ${t}. Jen ${p}.`,zh:`一共${t}。给你${p}。`,ja:`ぜんぶで ${t}です。 ${p}で おねがいします。`}[l];
  show=`${pxShow(T,cur,l,l!='ja'&&T%100)}  ·  ${pxShow(P,cur,l,0)}`;lines.push([{en:'Total',de:'Summe',nl:'Totaal',eo:'Sumo',zh:'总共',ja:'合計'}[l],pxShow(T,cur,l,l!='ja'&&T%100)],[{en:'Paid',de:'Gegeben',nl:'Betaald',eo:'Pagita',zh:'付',ja:'預かり'}[l],pxShow(P,cur,l,0)]);
  q.calc=`${pxShow(P,cur,l,l!='ja'&&(P-T)%100||0)} − ${pxShow(T,cur,l,l!='ja'&&T%100)} = ${pxShow(v,cur,l,l!='ja'&&v%100)}`;q.hn='kembaliannya'}
 else if(m=='ds'){const p=l=='ja'?vgPick([10,20,30,50]):vgPick([10,20,25,30,50]);let O;
  if(l=='ja'&&Math.random()<.4){O=vgRi(1,19)*10*100*(Math.random()<.5?5:1);v=O*11/10;say=`ぜいぬきで ${sy(O)}、しょうひぜいは じゅっパーセント。 ぜいこみは いくらですか。`;lines.push(['税抜',pxShow(O,cur,l,0)],['消費税','10%']);q.calc=`${pxShow(O,cur,l,0)} × 1,1 = ${pxShow(v,cur,l,0)}`;show=`税抜 ${pxShow(O,cur,l,0)} · 消費税 10%`}
  else{O=l=='ja'?vgRi(1,50)*100*(Math.random()<.5?10:1)/ (Math.random()<.5?1:1):vgRi(1,25)*100*4/ (Math.random()<.2?4:1);if(l=='ja')O=Math.round(O/1000)*1000||1000;O=Math.max(O,l=='ja'?100000:400);
   if(l!='ja'&&O%400)O-=O%400;v=O*(100-p)/100;const W=n=>vgW(n,l);
   if(l=='zh'){const z=(100-p)/10;say=`原价${sy(O)}，打${p==25?'七五':vgW(z,'zh')}折。`;lines.push(['原价',pxShow(O,cur,l,0)],['',`打${p==25?'七五':vgW(z,'zh')}折`]);show=`原价 ${pxShow(O,cur,l,0)} · 打${p==25?'七五':vgW(z,'zh')}折`}
   else if(l=='ja'){say=`ていかは ${sy(O)}、${jaK(p/10)}わりびきです。`;lines.push(['定価',pxShow(O,cur,l,0)],['',`${p/10}割引`]);show=`定価 ${pxShow(O,cur,l,0)} · ${p/10}割引`}
   else{say={en:`It's ${sy(O)}, with ${W(p)} percent off.`,de:`Das kostet ${sy(O)}, mit ${W(p)} Prozent Rabatt.`,nl:`Het kost ${sy(O)}, met ${W(p)} procent korting.`,eo:`Ĝi kostas ${sy(O)}, kun ${W(p)} procentoj da rabato.`}[l];
    const rb={en:'off',de:'Rabatt',nl:'korting',eo:'rabato'}[l];lines.push([{en:'Price',de:'Preis',nl:'Prijs',eo:'Prezo'}[l],pxShow(O,cur,l,0)],['',`${p} % ${rb}`]);show=`${pxShow(O,cur,l,0)} · ${p} % ${rb}`}
   q.calc=`${pxShow(O,cur,l,0)} × ${100-p} % = ${pxShow(v,cur,l,l!='ja'&&v%100)}`}
  q.hn='harga akhirnya'}
 else if(m=='qt'||m=='dd'||m=='kg'||m=='sp'||m=='tx'||m=='up'){const o={qt:pxQt,dd:pxDd,kg:pxKg,sp:pxSp,tx:pxTx,up:pxUp}[m](l,cur,sy);v=o.v;say=o.say;lines.push(...o.lines);show=o.show;q.calc=o.calc;q.hn=o.hn}
 else{const n=vgRi(2,3),pool=PXSM[l].slice().sort(()=>Math.random()-.5).slice(0,n);let tot=0;const sj=[],lh=[];
  pool.forEach(nm=>{let pv=l=='ja'?vgRi(1,30)*10*100:vgRi(1,6)*100+vgPick([0,0,50,20,30,90,99,10]);if(l=='zh')pv=vgRi(1,25)*100+vgPick([0,0,50,20,80]);tot+=pv;sj.push(l=='ja'?`${nm} ${sy(pv)}`:`${nm} ${sy(pv)}`);lh.push([nm,pxShow(pv,cur,l,l!='ja'&&pv%100)])});
  v=tot;say=sj.join(l=='zh'||l=='ja'?'、 ':', ')+'.';lines.push(...lh);show=lh.map(z=>z.join(' ')).join(' + ');q.calc=lh.map(z=>z[1]).join(' + ')+' = '+pxShow(v,cur,l,l!='ja'&&v%100);q.hn='jumlah totalnya'}
 const w=sy(v);q.exp=v;q.say=say;q.words=say;q.kind='price';
 if(dir=='B'){q.noBig=true;q.html=`<div class=pxl>${lines.map(z=>`<div><span>${esc(z[0])}</span><b>${esc(z[1])}</b></div>`).join('')}</div>`;q.show=show;q.ph='Bacaan atau jumlah'}
 else{q.show=show}
 q.key=key(pxWords(v,cur,l),(l=='zh'?zhPinyin(w):'')+(q.calc?(l=='zh'?' · ':'')+q.calc:''));q.judge=(a,h)=>pxJ(a,v,l,h,dir,w,false);return q}
function pxCells(l,o){const cs=[];for(const m of o.modes)for(const dir of(o.dir=='M'?['A','B']:[o.dir]))cs.push({k:PXPRE(l)+m+'|'+dir,l,m,dir});return cs}
VGLG.forEach(l=>{VG['px_'+l]={lg:l,pre:PXPRE(l),modes:Object.assign({},PXM,PXML[l]||{}),dirs:{A:'Dengar → jumlah',B:'Lihat → ucapkan'},
 def:{n:10,r:200,modes:['pm','pc','ms','ch'],dir:'M',inp:'v'},cells:o=>pxCells(l,o),make:c=>pxMake(c)};
 GXL.push({id:'px_'+l,ic:l=='ja'?'円':l=='zh'?'块':'€',t:'Harga & satuan — '+VGLN[l],d:'Harga & mata uang, satuan ukur, kasir (kembalian), diskon, jumlah belanja. Dengar → jawab, lihat → ucapkan.',tag:l.toUpperCase(),lg:l})});
/* ---- zcl: satuan ukur & uang (sempurnakan game lama; semua opsi & SRS lama tetap) ---- */
Object.assign(ZCL,{'斤':['jīn','500 gram; harga pasar per 斤'],'公斤':['gōngjīn','kilogram (= 2斤)'],'克':['kè','gram'],'升':['shēng','liter'],'毫升':['háoshēng','mililiter'],'米':['mǐ','meter'],'公里':['gōnglǐ','kilometer'],'角':['jiǎo','jiao = 1/10 yuan (tulis)'],'毛':['máo','mao = 1/10 yuan (lisan)'],'元':['yuán','yuan (tulis, ¥)']});
ZCV.push(
 ['我想买两___苹果，大概一公斤。','wǒ xiǎng mǎi liǎng ___ píngguǒ, dàgài yì gōngjīn.','Saya mau beli dua jin apel, kira-kira satu kilo.',['斤'],'1 斤 = 500 g, jadi 2 斤 ≈ 1 kg'],
 ['他的体重是七十___，也就是七十千克。','tā de tǐzhòng shì qīshí ___, yě jiùshì qīshí qiānkè.','Berat badannya tujuh puluh kilo (70 kg).',['公斤'],'公斤 = kilogram; 斤 hanya setengahnya'],
 ['请给我一___牛奶，也就是一千毫升。','qǐng gěi wǒ yì ___ niúnǎi, yě jiùshì yìqiān háoshēng.','Tolong beri saya satu liter susu (1000 ml).',['升'],'升 = liter'],
 ['这块布长三___，可以做一条裙子。','zhè kuài bù cháng sān ___, kěyǐ zuò yì tiáo qúnzi.','Kain ini panjangnya tiga meter, cukup untuk satu rok.',['米'],'米 = meter (juga: beras/nasi mentah)'],
 ['从这儿到火车站有五___，开车要十分钟。','cóng zhèr dào huǒchēzhàn yǒu wǔ ___, kāichē yào shí fēnzhōng.','Dari sini ke stasiun lima kilometer, naik mobil sepuluh menit.',['公里'],'公里 = kilometer'],
 ['一块钱等于十___。','yí kuài qián děngyú shí ___.','Satu yuan sama dengan sepuluh jiao.',['毛','角'],'毛 lisan, 角 tulisan: 1块 = 10毛 = 10角'],
 ['这瓶水五百___，不贵，两块钱。','zhè píng shuǐ wǔbǎi ___, bú guì, liǎng kuài qián.','Botol air ini 500 mililiter, tidak mahal, dua yuan.',['毫升'],'毫升 = mililiter'],
 ['一公斤等于两___。','yì gōngjīn děngyú liǎng ___.','Satu kilogram sama dengan dua jin.',['斤'],'1公斤 = 2斤 = 1000克'],
 ['一___等于一百厘米。','yì ___ děngyú yìbǎi límǐ.','Satu meter sama dengan seratus sentimeter.',['米'],''],
 ['一斤等于五百___。','yì jīn děngyú wǔbǎi ___.','Satu jin sama dengan lima ratus gram.',['克'],'克 = gram'],
 ['这杯咖啡二十八___，不便宜。','zhè bēi kāfēi èrshíbā ___, bú piányi.','Kopi ini dua puluh delapan yuan, tidak murah.',['块','元'],'块 lisan, 元 tulisan (¥)']);
ZCG.push(['斤','公斤','克','升','毫升','米','公里'],['块','元','角','毛']);
;
/* ===== gamedata8.js ===== */
/* Game 4 — Shadowing (shd_<lang>): dengar kalimat → tirukan → skor kemiripan 0–100 + selisih berwarna.
   Memakai mesin VG (games3.js). Sumber kalimat: contoh kartu (D.C), contoh tata bahasa (D.G), kalimat Pustaka (S.sl).
   Dimuat SETELAH games3.js. */
const SHPRE=l=>'sh|'+l+'|';
const SHMODES={s:'Pendek',m:'Sedang',l:'Panjang'};
const SHSRC={a:'Semua',b:'Bawaan',c:'Kartu',g:'Tata bahasa',p:'Pustaka'};
let SHPOOL={};
const shCJK=l=>l=='zh'||l=='ja';
const shHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
/* panjang kalimat dalam satuan (zh/ja: karakter, lain: kata) → kelas s/m/l; null bila tak layak */
function shCls(n,l){const cj=shCJK(l);if(cj){if(n<4||n>60)return null;return n<=8?'s':n<=16?'m':'l'}
 if(n<3||n>25)return null;return n<=5?'s':n<=10?'m':'l'}
/* pisahkan terjemahan "kalimat (arti)" yang dipakai data zh/ja; kembalikan {f,t} atau null bila tak layak */
function shSplit(raw,l){let s=String(raw||'').replace(/\s+/g,' ').trim(),t='';if(!s)return null;
 const m=s.match(/^(.*?)\s*[(（]([^()（）]*)[)）]\s*$/);
 if(m){if(/[A-Za-z]{3}/.test(m[2])&&m[2].length>=6){s=m[1].trim();t=m[2].trim()}else s=m[1].trim()}
 if(/[(（)）]/.test(s))return null;
 if(/[0-9０-９→=\/|_<>@#]|\.\.\.|…|\s[–—-]\s/.test(s))return null;
 if(shCJK(l)){s=s.replace(/\s+/g,'');if(!/[\u3040-\u30ff\u3400-\u9fff]/.test(s))return null}
 else if(!/\p{L}/u.test(s))return null;
 return{f:s,t}}
function shItem(f,t,r,lv,src,ck,w,l){const n=srShNorm(f,l),c=shCls(!n?0:SRCJK(l)?Array.from(n).length:n.split(' ').length,l);if(!c)return null;
 return{f,t:t||'',r:r||'',lv:lv||'',s:src,ck:ck||'',w:w||'',c,l,k:SHPRE(l)+shHash(n)}}
function shPool(l){if(SHPOOL[l])return SHPOOL[l];const out=[],seen=new Set(),add=it=>{if(!it||seen.has(it.k))return;seen.add(it.k);out.push(it)};
 try{for(const c of(typeof D!='undefined'&&D.C)||[]){const es=c[3]&&c[3][l];if(!es)continue;
  es.forEach((e,i)=>{if(!e[2])return;const p=shSplit(e[2],l);if(!p)return;
   add(shItem(p.f,p.t,'',e[3],'c',(typeof ik=='function'?ik(c[0],l):c[0]+'@'+l)+(i>0?'~'+i:''),e[0]+(c[2]?' — '+c[2]:''),l))})}}catch(e){}
 try{for(const g of(typeof D!='undefined'&&D.G)||[]){if(g[1]!=l||!g[7])continue;
  for(const ex of g[7]){const ln=String(ex).split('\n').map(z=>z.trim()).filter(Boolean);if(!ln.length)continue;
   const p=shSplit(ln[0],l);if(!p)continue;const tr=ln.length>1?ln[ln.length-1]:'',rom=l=='zh'&&ln.length>2?ln[1]:'';
   add(shItem(p.f,p.t||(tr!=ln[0]?tr:''),rom,g[2],'g','',g[4]||'',l))}}}catch(e){}
 try{if(typeof SHB!='undefined')(SHB[l]||'').split('\n').forEach(ln=>{const a=ln.trim().split('|');if(a.length<3)return;add(shItem(a[1],a[2],'',a[0],'b','','',l))})}catch(e){}
 return SHPOOL[l]=out}
/* kalimat Pustaka pengguna (dinamis, tidak di-cache) */
function shLib(l){const a=[];try{for(const x of(typeof S!='undefined'&&S.sl)||[]){if(x.L!=l||!x.f)continue;const p=shSplit(x.f,l);if(!p)continue;const it=shItem(p.f,p.t||x.i||'',x.r||'','','p','','',l);if(it)a.push(it)}}catch(e){}return a}
const shWeak=it=>{try{const c=it.ck&&S.srs&&S.srs[it.ck];return!!c&&(c.t==1||c.t==3)}catch(e){return false}};
function shCells(l,o){const md=new Set(o.modes||[]),src=o.src||'a',lv=o.lv||'';let a=[];
 if(src=='a'||src=='b'||src=='c'||src=='g')a=shPool(l).filter(x=>src=='a'||x.s==src);
 if(src=='a'||src=='p')a=a.concat(shLib(l));
 return a.filter(x=>md.has(x.c)&&(!lv||x.lv==lv)&&(o.weak!='1'||shWeak(x)))}
/* TTS dengan kecepatan sendiri (0,7× / 1×) dan pengulangan */
function shRate(o){const b=typeof ttsRate=='function'?ttsRate():.9;return o.spd=='0.7'?Math.max(.4,b*.7):b}
function shSay(t,l,rate,n){if(typeof canSay!='function'||!canSay()||typeof TL=='undefined'||!TL[l])return;
 const r=typeof ttsVoice=='function'?ttsVoice(l):{};
 if(!r.v&&typeof VZ!='undefined'&&VZ.length)return typeof toast=='function'&&toast('Suara '+(typeof LN!='undefined'&&LN[l]||l)+' belum terpasang di perangkat ini.');
 try{speechSynthesis.cancel();const x=(typeof ttsClean=='function'?ttsClean(t,l):String(t)).replace(/[~〜]/g,'').trim();
  for(let i=0;i<(n||1);i++){const u=new SpeechSynthesisUtterance(x);u.lang=r.v?r.v.lang:r.lc;if(r.v)u.voice=r.v;u.rate=rate;speechSynthesis.speak(u)}}catch(e){}}
function shMake(c){const l=c.l,g='shd_'+l,o=GXO(g),thr=+o.thr||80,rep=Math.max(1,Math.min(3,+o.rep||1));
 const self=o.self=='s'||(l=='eo'&&(!srSupported()||srEoMode()=='off'));
 const q={L:l,dir:'A',cell:'Shadowing'+(c.lv?' · '+c.lv:''),show:'',say:c.f,words:c.f,kind:'sh',hn:'kalimatnya',self,showTxt:o.hide=='0',
  key:{main:c.f,sub:[c.r,c.t].filter(Boolean).join(' · '),tip:(c.s=='c'?'Dari kartu kata ':c.s=='g'?'Dari tata bahasa ':'Dari Pustaka-mu')+(c.w&&c.s!='p'?c.w:'')},
  play:()=>shSay(c.f,l,shRate(o),rep),slow:()=>shSay(c.f,l,Math.max(.4,(typeof ttsRate=='function'?ttsRate():.9)*.7),1)};
 q.htmlA=`<div class=btns><button class=chip data-a=ggxvslow>🐢 Putar lambat (0,7×)</button></div>`;
 q.ph='Ketik apa yang kamu ucapkan';
 q.judge=(a,h)=>h=='self'?{ok:a[0]=='ok',got:{self:1}}:srJudgeSim(a,c.f,l,thr);
 q.resHtml=r=>{const again=`<div class=btns><button class=chip data-a=ggxvagain>🔁 Ulangi (latihan bebas)</button></div>`,gt=r.got||{};
  if(gt.self)return`<div class=shs>Penilaian sendiri: <b>${r.sc==3?'sudah sama':'perlu diulang'}</b></div>${again}`;
  if(r.skip||gt.sim==null)return again;
  const d=srDiff(c.f,gt.alt||r.heard,l),sp=d.cj?'':' ';
  return`<div class=shs><b>${gt.sim}</b>/100 <small>(lulus ≥ ${gt.thr})</small></div><div class=shbar><i style="width:${gt.sim}%"></i></div>`+
   `<div class=shd>${d.parts.map(p=>`<span class="${p.s==1?'shk':p.s==0?'shm':''}">${esc(p.t)}</span>`).join(sp)}</div>`+
   (d.extra.length?`<small>Terdengar tambahan: ${esc(d.extra.join(sp))}</small>`:'')+again};
 return q}
function shExtra(g,o){const l=VG[g].lg,lvs=(((typeof D!='undefined'&&D.L.find(z=>z[0]==l))||[])[4]||[]).slice();shPool(l).forEach(x=>{if(x.lv&&!lvs.includes(x.lv))lvs.push(x.lv)});
 const ch=(f,lab,list)=>`<small>${lab}</small><div class=chips>${list.map(z=>`<button class="chip${String(o[f])==String(z[0])?' on':''}" data-a=ggxvset data-v=${f} data-k="${esc(z[0])}">${z[1]}</button>`).join('')}</div>`;
 return ch('src','Sumber kalimat',Object.entries(SHSRC))+ch('lv','Level',[['','Semua']].concat(lvs.map(z=>[z,esc(z)])))+
  ch('spd','Kecepatan suara',[['1','1×'],['0.7','0,7×']])+ch('rep','Putar berapa kali',[['1','1×'],['2','2×'],['3','3×']])+
  ch('hide','Teks kalimat',[['1','Sembunyikan'],['0','Tampilkan']])+ch('thr','Ketat penilaian',[['70','Longgar'],['80','Sedang'],['90','Ketat']])+
  ch('self','Penilaian',[['a','Otomatis'],['s','Swa-nilai']])+ch('weak','Fokus',[['0','Semua kalimat'],['1','Hanya kata kartu lemah']])}
VGLG.forEach(l=>{VG['shd_'+l]={lg:l,pre:SHPRE(l),modes:SHMODES,noDir:true,extra:shExtra,
 empty:o=>o.weak=='1'?'Belum ada kata kartu lemah yang punya kalimat. Matikan “Hanya kata kartu lemah” di pengaturan.':'Tidak ada kalimat untuk pilihan ini. Pilih level/sumber lain atau tambah kalimat di Pustaka.',
 def:{n:10,r:200,modes:['s','m'],dir:'A',inp:'v',src:'a',lv:'',spd:'1',rep:'1',hide:'1',thr:'80',self:'a',weak:'0'},
 cells:o=>shCells(l,o),make:c=>shMake(c)};
 GXL.push({id:'shd_'+l,ic:'🗣',t:'Shadowing — '+VGLN[l],d:'Dengar kalimat lalu tirukan. Skor kemiripan 0–100 dengan selisih berwarna, kecepatan 0,7× / 1×, kalimat dari kartu, tata bahasa & Pustaka.',tag:l.toUpperCase(),lg:l})});
;
/* ===== gamedata9.js ===== */
/* ===== Game Kasus Jerman (ks) v7.79 — mesin GXX (games2.js) =====
   Jenis soal: pr Präposition→kasus · id kasus frasa bergaris · qw kata tanya · vb verba→kasus objek · vp verba+preposisi · vc kasus setelah verba+preposisi · wp Wechselpräposition (Wo?/Wohin?)
   Level A1–C1 (o.lvs). SRS: kunci 'ks|<mode>|<id>'. */
const KSM={pr:'Preposisi → kasus',id:'Kasus frasa bergaris',qw:'Kata tanya (wer/wen/wem/wessen)',vb:'Verba → kasus objek',vp:'Verba + preposisi',vc:'Kasus setelah verba + preposisi',wp:'Wechselpräposition (Wo? / Wohin?)',pa:'Preposisi + artikel',ar:'Artikel menurut kasus'};
const KSC={N:'Nominativ',A:'Akkusativ',D:'Dativ',G:'Genitiv',W:'Wechsel (Akk. / Dat.)',AD:'Akkusativ + Dativ',AG:'Akkusativ + Genitiv'};
const KSQ={N:'Wer? / Was?',A:'Wen? / Was?',D:'Wem?',G:'Wessen?'};
/* preposisi: prep|kasus|level|contoh|arti */
const KSP=`mit|D|A1|Ich fahre mit dem Bus.|Aku naik bus.
bei|D|A1|Sie wohnt bei ihren Eltern.|Dia tinggal bersama orang tuanya.
nach|D|A1|Nach dem Essen gehen wir spazieren.|Setelah makan kami jalan-jalan.
von|D|A1|Das Geschenk ist von meiner Oma.|Hadiah itu dari nenekku.
zu|D|A1|Ich gehe zu meinem Freund.|Aku pergi ke rumah temanku.
aus|D|A1|Er kommt aus der Schweiz.|Dia berasal dari Swiss.
seit|D|A2|Seit einem Jahr lerne ich Deutsch.|Sejak setahun aku belajar bahasa Jerman.
gegenüber|D|B1|Das Café liegt gegenüber dem Bahnhof.|Kafe itu berseberangan dengan stasiun.
ab|D|B1|Ab nächstem Monat arbeite ich hier.|Mulai bulan depan aku bekerja di sini.
außer|D|B1|Alle außer meinem Bruder sind da.|Semua hadir kecuali kakakku.
entgegen|D|C1|Entgegen dem Rat der Ärzte reiste er ab.|Bertentangan dengan saran dokter, dia berangkat.
gemäß|D|C1|Gemäß dem Vertrag zahlt er monatlich.|Menurut kontrak, dia membayar tiap bulan.
durch|A|A1|Wir gehen durch den Park.|Kami berjalan melewati taman.
für|A|A1|Das Geschenk ist für meine Mutter.|Hadiah ini untuk ibuku.
ohne|A|A1|Er kommt ohne seinen Bruder.|Dia datang tanpa kakaknya.
gegen|A|A2|Ich bin gegen diesen Plan.|Aku menentang rencana ini.
um|A|A2|Wir sitzen um den Tisch.|Kami duduk mengelilingi meja.
bis|A|B1|Ich warte bis nächsten Montag.|Aku menunggu sampai Senin depan.
pro|A|B2|Er verdient zehn Euro pro Stunde.|Dia mendapat sepuluh euro per jam.
an|W|A2|Das Bild hängt an der Wand.|Gambar itu tergantung di dinding.
auf|W|A2|Das Buch liegt auf dem Tisch.|Buku itu ada di atas meja.
hinter|W|A2|Der Ball liegt hinter dem Haus.|Bola itu ada di belakang rumah.
in|W|A1|Wir sind in der Küche.|Kami ada di dapur.
neben|W|A2|Die Tasche steht neben dem Sofa.|Tas itu ada di samping sofa.
über|W|A2|Die Lampe hängt über dem Tisch.|Lampu tergantung di atas meja.
unter|W|A2|Die Katze schläft unter dem Bett.|Kucing tidur di bawah tempat tidur.
vor|W|A2|Das Auto steht vor dem Haus.|Mobil itu di depan rumah.
zwischen|W|B1|Der Tisch steht zwischen dem Sofa und dem Fenster.|Meja ada di antara sofa dan jendela.
wegen|G|B1|Wegen des Wetters bleiben wir zu Hause.|Karena cuaca kami tinggal di rumah.
trotz|G|B1|Trotz des Regens gehen wir spazieren.|Meskipun hujan kami jalan-jalan.
während|G|B1|Während der Ferien fahren wir ans Meer.|Selama liburan kami pergi ke laut.
statt|G|B1|Statt eines Autos kauft er ein Fahrrad.|Alih-alih mobil, dia membeli sepeda.
außerhalb|G|B2|Außerhalb der Stadt gibt es viele Felder.|Di luar kota ada banyak ladang.
innerhalb|G|B2|Innerhalb einer Woche ist alles fertig.|Dalam seminggu semuanya selesai.
aufgrund|G|B2|Aufgrund des Streiks fällt der Zug aus.|Karena pemogokan, kereta dibatalkan.
anlässlich|G|C1|Anlässlich des Jubiläums gibt es ein Fest.|Dalam rangka hari jadi ada pesta.`;
/* frasa bergaris: kalimat dgn [frasa]|kasus|peran|level|arti */
const KSI=`[Der Hund] schläft im Garten.|N|Subjek|A1|Anjing itu tidur di kebun.
Heute kommt [meine Schwester] zu Besuch.|N|Subjek|A1|Hari ini saudariku datang berkunjung.
[Die Kinder] spielen im Park.|N|Subjek|A1|Anak-anak bermain di taman.
Mein Bruder ist [ein guter Lehrer].|N|Pelengkap subjek (setelah sein)|A2|Kakakku adalah guru yang baik.
Gestern hat [der neue Kollege] angerufen.|N|Subjek|A2|Kemarin kolega baru menelepon.
Morgen beginnt [der Kurs] um acht Uhr.|N|Subjek|A2|Besok kursus mulai pukul delapan.
Er wird [ein berühmter Arzt].|N|Pelengkap subjek (setelah werden)|B1|Dia akan menjadi dokter terkenal.
Sie bleibt [eine gute Freundin].|N|Pelengkap subjek (setelah bleiben)|B1|Dia tetap menjadi teman baik.
Ich sehe [den Mann] auf der Straße.|A|Objek langsung|A1|Aku melihat pria itu di jalan.
Wir kaufen [einen neuen Tisch].|A|Objek langsung|A1|Kami membeli meja baru.
Hast du [meine Tasche] gesehen?|A|Objek langsung|A1|Apakah kamu melihat tasku?
Sie liebt [ihren kleinen Bruder].|A|Objek langsung|A1|Dia menyayangi adik laki-lakinya.
Ich besuche [meine Großeltern] jeden Sonntag.|A|Objek langsung|A1|Aku mengunjungi kakek-nenekku tiap Minggu.
Ich habe [einen Hund] und eine Katze.|A|Objek langsung|A1|Aku punya anjing dan kucing.
Wir treffen [unsere Freunde] im Café.|A|Objek langsung|A1|Kami bertemu teman-teman di kafe.
Ich möchte [ein Glas Wasser].|A|Objek langsung|A1|Aku mau segelas air.
Sie hat [keinen Hunger].|A|Objek langsung (haben + Akkusativ)|A1|Dia tidak lapar.
Der Lehrer fragt [den Schüler].|A|Objek langsung (fragen + Akkusativ)|A2|Guru bertanya kepada murid itu.
Der Lehrer lobt [die Schülerin].|A|Objek langsung|A2|Guru memuji murid perempuan itu.
Es gibt [einen Supermarkt] in der Nähe.|A|Objek (es gibt + Akkusativ)|A2|Ada supermarket di dekat sini.
Jeden [Morgen] trinke ich Kaffee.|A|Keterangan waktu (Akkusativ)|A2|Setiap pagi aku minum kopi.
Er wartet auf [den Bus].|A|Setelah preposisi auf (warten auf + Akkusativ)|A2|Dia menunggu bus.
Wir gehen durch [den Park].|A|Setelah preposisi durch|A1|Kami berjalan melewati taman.
Das Geschenk ist für [meine Mutter].|A|Setelah preposisi für|A1|Hadiah ini untuk ibuku.
Er kommt ohne [seinen Bruder].|A|Setelah preposisi ohne|A1|Dia datang tanpa kakaknya.
Wir fahren in [die Stadt].|A|Setelah preposisi in (arah: wohin? → Akkusativ)|A2|Kami pergi ke kota.
Er legt das Buch auf [den Tisch].|A|Setelah preposisi auf (arah: wohin? → Akkusativ)|A2|Dia meletakkan buku di atas meja.
Ich denke oft an [meine Familie].|A|Setelah preposisi an (denken an + Akkusativ)|A2|Aku sering memikirkan keluargaku.
Wir freuen uns auf [das Wochenende].|A|Setelah preposisi auf (sich freuen auf + Akkusativ)|A2|Kami menantikan akhir pekan.
Er erinnert sich an [den Urlaub].|A|Setelah preposisi an (sich erinnern an + Akkusativ)|B1|Dia teringat liburan itu.
Ich helfe [meinem Vater] im Garten.|D|Objek (helfen + Dativ)|A2|Aku membantu ayahku di kebun.
Das Buch gehört [dem Lehrer].|D|Objek (gehören + Dativ)|A2|Buku itu milik guru.
Ich danke [der Frau] für die Hilfe.|D|Objek (danken + Dativ)|A2|Aku berterima kasih kepada ibu itu atas bantuannya.
Er gibt [dem Kind] einen Apfel.|D|Objek tak langsung (penerima)|A1|Dia memberi anak itu sebuah apel.
Ich schenke [meiner Mutter] Blumen.|D|Objek tak langsung (penerima)|A1|Aku memberi ibuku bunga.
Der Lehrer erklärt [den Schülern] die Regel.|D|Objek tak langsung (penerima)|A2|Guru menjelaskan aturan itu kepada para murid.
Sie zeigt [ihrem Freund] das Foto.|D|Objek tak langsung (penerima)|A2|Dia menunjukkan foto itu kepada temannya.
Er antwortet [dem Chef] sofort.|D|Objek (antworten + Dativ)|A2|Dia langsung menjawab atasannya.
Die Jacke gefällt [meiner Schwester].|D|Objek (gefallen + Dativ)|A2|Jaket itu disukai saudariku.
Der Film hat [den Kindern] gut gefallen.|D|Objek (gefallen + Dativ)|B1|Film itu disukai anak-anak.
Ich vertraue [dir].|D|Objek (vertrauen + Dativ)|B1|Aku percaya padamu.
Ich folge [dem Weg].|D|Objek (folgen + Dativ)|B1|Aku mengikuti jalan itu.
Wir fahren mit [dem Zug].|D|Setelah preposisi mit|A1|Kami naik kereta.
Sie wohnt bei [ihren Eltern].|D|Setelah preposisi bei|A1|Dia tinggal bersama orang tuanya.
Nach [dem Essen] gehen wir spazieren.|D|Setelah preposisi nach|A1|Setelah makan kami jalan-jalan.
Er kommt aus [der Schweiz].|D|Setelah preposisi aus|A1|Dia berasal dari Swiss.
Ich gehe zu [meinem Arzt].|D|Setelah preposisi zu|A1|Aku pergi ke dokterku.
Das Kind spielt mit [dem Ball].|D|Setelah preposisi mit|A1|Anak itu bermain bola.
Seit [einem Jahr] lerne ich Deutsch.|D|Setelah preposisi seit|A2|Sejak setahun aku belajar bahasa Jerman.
Die Katze schläft auf [dem Sofa].|D|Setelah preposisi auf (lokasi: wo? → Dativ)|A2|Kucing tidur di atas sofa.
Wir sitzen in [der Küche].|D|Setelah preposisi in (lokasi: wo? → Dativ)|A2|Kami duduk di dapur.
Das Haus liegt gegenüber [dem Bahnhof].|D|Setelah preposisi gegenüber|B1|Rumah itu berseberangan dengan stasiun.
Er träumt von [einem neuen Auto].|D|Setelah preposisi von (träumen von + Dativ)|B1|Dia bermimpi tentang mobil baru.
Das ist das Auto [meines Vaters].|G|Atribut kepemilikan (genitif)|A2|Itu mobil ayahku.
Die Tasche [der Lehrerin] liegt hier.|G|Atribut kepemilikan (genitif)|A2|Tas guru perempuan itu ada di sini.
Der Name [des Mädchens] ist Anna.|G|Atribut kepemilikan (genitif)|B1|Nama gadis itu Anna.
Das ist der Hund [meiner Nachbarn].|G|Atribut kepemilikan (genitif)|B1|Itu anjing para tetanggaku.
Die Farbe [des Hauses] ist weiß.|G|Atribut kepemilikan (genitif)|B1|Warna rumah itu putih.
Am Ende [des Films] weinen alle.|G|Atribut kepemilikan (genitif)|B1|Di akhir film semua menangis.
Wegen [des Wetters] bleiben wir zu Hause.|G|Setelah preposisi wegen|B1|Karena cuaca kami tinggal di rumah.
Trotz [des Regens] gehen wir spazieren.|G|Setelah preposisi trotz|B1|Meskipun hujan kami jalan-jalan.
Während [der Ferien] fahren wir ans Meer.|G|Setelah preposisi während|B1|Selama liburan kami pergi ke laut.
Statt [eines Autos] kauft er ein Fahrrad.|G|Setelah preposisi statt|B1|Alih-alih mobil, dia membeli sepeda.
Außerhalb [der Stadt] gibt es viele Felder.|G|Setelah preposisi außerhalb|B2|Di luar kota ada banyak ladang.
[Der Lehrer] erklärt die Aufgabe.|N|Subjek|A1|Guru menjelaskan tugas itu.
Gestern hat [meine Mutter] Kuchen gebacken.|N|Subjek|A1|Kemarin ibuku membuat kue.
Er wird [Lehrer].|N|Pelengkap subjek (setelah werden)|B1|Dia menjadi guru.
Ich suche [meinen Schlüssel].|A|Objek langsung|A1|Aku mencari kunciku.
Sie trägt [einen roten Mantel].|A|Objek langsung|A2|Dia memakai mantel merah.
Wir besuchen [die Ausstellung] am Samstag.|A|Objek langsung|A2|Kami mengunjungi pameran itu hari Sabtu.
Wir gehen ohne [unseren Hund] spazieren.|A|Setelah preposisi ohne|A2|Kami jalan-jalan tanpa anjing kami.
Sie stellt die Vase auf [den Tisch].|A|Setelah preposisi auf (arah: wohin? → Akkusativ)|A2|Dia menaruh vas di atas meja.
Er schreibt [seiner Tante] eine Karte.|D|Objek tak langsung (penerima)|A2|Dia menulis kartu untuk bibinya.
Der Arzt hilft [dem Patienten].|D|Objek (helfen + Dativ)|A2|Dokter menolong pasien itu.
Ich wohne bei [meinem Onkel].|D|Setelah preposisi bei|A1|Aku tinggal bersama pamanku.
Sie kommt von [der Arbeit].|D|Setelah preposisi von|A1|Dia datang dari kerja.
Das Kind spielt hinter [dem Haus].|D|Setelah preposisi hinter (lokasi: wo? → Dativ)|A2|Anak itu bermain di belakang rumah.
Das ist die Meinung [des Chefs].|G|Atribut kepemilikan (genitif)|B1|Itu pendapat atasan.
Der Anfang [der Geschichte] ist spannend.|G|Atribut kepemilikan (genitif)|B1|Awal ceritanya menegangkan.
Innerhalb [einer Woche] ist alles fertig.|G|Setelah preposisi innerhalb|B2|Dalam seminggu semuanya beres.`;
/* verba → kasus objek: verba|kasus|level|contoh|arti */
const KSV=`kaufen|A|A1|Ich kaufe einen Apfel.|Aku membeli sebuah apel.
besuchen|A|A1|Wir besuchen unsere Oma.|Kami mengunjungi nenek kami.
brauchen|A|A1|Ich brauche einen Stift.|Aku butuh sebuah pena.
fragen|A|A2|Er fragt den Lehrer.|Dia bertanya kepada guru.
anrufen|A|A2|Ich rufe meinen Freund an.|Aku menelepon temanku.
treffen|A|A2|Wir treffen den Chef.|Kami bertemu atasan.
loben|A|A2|Sie lobt den Schüler.|Dia memuji murid itu.
vermissen|A|B1|Ich vermisse meine Familie.|Aku merindukan keluargaku.
unterstützen|A|B1|Wir unterstützen das Projekt.|Kami mendukung proyek itu.
helfen|D|A2|Ich helfe meiner Mutter.|Aku membantu ibuku.
danken|D|A2|Er dankt dem Arzt.|Dia berterima kasih kepada dokter.
gefallen|D|A2|Das Kleid gefällt mir.|Gaun itu kusukai.
gehören|D|A2|Das Auto gehört meinem Vater.|Mobil itu milik ayahku.
antworten|D|A2|Sie antwortet dem Kunden.|Dia menjawab pelanggan.
gratulieren|D|A2|Wir gratulieren dir.|Kami mengucapkan selamat padamu.
passen|D|A2|Die Hose passt ihm.|Celana itu cocok untuknya.
schmecken|D|A2|Die Suppe schmeckt mir.|Sup itu enak bagiku.
fehlen|D|A2|Du fehlst mir.|Aku merindukanmu.
zuhören|D|A2|Hör mir bitte zu.|Tolong dengarkan aku.
leidtun|D|A2|Es tut mir leid.|Aku menyesal.
folgen|D|B1|Der Hund folgt dem Kind.|Anjing itu mengikuti anak itu.
glauben|D|B1|Ich glaube dir.|Aku percaya padamu.
vertrauen|D|B1|Sie vertraut ihrem Freund.|Dia percaya pada temannya.
begegnen|D|B1|Ich begegne dem Nachbarn.|Aku berpapasan dengan tetangga.
raten|D|B1|Ich rate dir zu warten.|Aku menyarankanmu menunggu.
widersprechen|D|B1|Er widerspricht dem Chef.|Dia membantah atasan.
zustimmen|D|B1|Ich stimme dir zu.|Aku setuju denganmu.
schaden|D|B1|Rauchen schadet der Gesundheit.|Merokok merusak kesehatan.
nützen|D|B1|Das nützt mir nichts.|Itu tidak berguna bagiku.
gelingen|D|B2|Das Experiment gelingt ihm.|Eksperimen itu berhasil baginya.
einfallen|D|B2|Mir fällt nichts ein.|Aku tak punya ide.
gehorchen|D|B2|Der Hund gehorcht seinem Herrn.|Anjing itu menurut pada tuannya.
imponieren|D|B2|Sein Mut imponiert mir.|Keberaniannya mengesankanku.
geben|AD|A1|Ich gebe dem Kind einen Ball.|Aku memberi anak itu bola.
zeigen|AD|A1|Sie zeigt mir das Zimmer.|Dia menunjukkan kamar itu kepadaku.
schenken|AD|A1|Wir schenken ihr Blumen.|Kami memberinya bunga.
schicken|AD|A2|Er schickt mir eine Nachricht.|Dia mengirimiku pesan.
erklären|AD|A2|Der Lehrer erklärt uns die Regel.|Guru menjelaskan aturan itu kepada kami.
empfehlen|AD|A2|Ich empfehle dir diesen Film.|Aku merekomendasikan film ini padamu.
bringen|AD|A2|Der Kellner bringt uns das Essen.|Pelayan membawakan kami makanan.
schreiben|AD|A2|Ich schreibe dir einen Brief.|Aku menulis surat untukmu.
verkaufen|AD|A2|Er verkauft mir sein Auto.|Dia menjual mobilnya kepadaku.
erzählen|AD|A2|Oma erzählt den Kindern eine Geschichte.|Nenek menceritakan dongeng kepada anak-anak.
leihen|AD|B1|Kannst du mir 10 Euro leihen?|Bisakah kamu meminjamiku 10 euro?
anbieten|AD|B1|Sie bietet uns Tee an.|Dia menawari kami teh.
gedenken|G|C1|Wir gedenken der Opfer.|Kami mengenang para korban.
bedürfen|G|C1|Das bedarf keiner Erklärung.|Itu tak perlu penjelasan.
sich bedienen|G|C2|Er bediente sich eines Tricks.|Dia menggunakan sebuah trik.
anklagen|AG|C1|Man klagt ihn des Diebstahls an.|Dia didakwa mencuri.
beschuldigen|AG|C1|Sie beschuldigen ihn des Betrugs.|Mereka menuduhnya menipu.
verdächtigen|AG|C1|Man verdächtigt ihn des Mordes.|Dia dicurigai melakukan pembunuhan.
lesen|A|A1|Ich lese ein Buch.|Aku membaca buku.
trinken|A|A1|Er trinkt einen Tee.|Dia minum teh.
essen|A|A1|Wir essen einen Kuchen.|Kami makan kue.
öffnen|A|A1|Sie öffnet die Tür.|Dia membuka pintu.
lernen|A|A1|Ich lerne Deutsch.|Aku belajar bahasa Jerman.
einladen|A|A2|Wir laden dich ein.|Kami mengundangmu.
bestellen|A|A2|Er bestellt einen Salat.|Dia memesan salad.
überzeugen|A|B1|Sie überzeugt den Chef.|Dia meyakinkan atasan.
erreichen|A|B1|Wir erreichen den Zug.|Kami sampai/menyusul kereta.
begleiten|A|B1|Ich begleite dich.|Aku menemanimu.
verzeihen|D|B2|Ich verzeihe dir.|Aku memaafkanmu.
sich nähern|D|B2|Der Zug nähert sich dem Bahnhof.|Kereta mendekati stasiun.
ausweichen|D|C1|Er weicht dem Auto aus.|Dia menghindari mobil itu.
entsprechen|D|B2|Das entspricht meinen Wünschen.|Itu sesuai keinginanku.
weh tun|D|A2|Der Kopf tut mir weh.|Kepalaku sakit.
verbieten|AD|B1|Er verbietet den Kindern das Spielen.|Dia melarang anak-anak bermain.
erlauben|AD|B1|Sie erlaubt mir den Besuch.|Dia mengizinkanku berkunjung.
versprechen|AD|B1|Ich verspreche dir meine Hilfe.|Aku berjanji membantumu.
wünschen|AD|A2|Wir wünschen dir viel Glück.|Kami mendoakan kamu beruntung.
vorlesen|AD|B1|Papa liest den Kindern eine Geschichte vor.|Ayah membacakan cerita kepada anak-anak.
mitteilen|AD|B2|Er teilt mir die Nachricht mit.|Dia memberitahuku kabar itu.
sehen|A|A1|Ich sehe einen Vogel.|Aku melihat seekor burung.
hören|A|A1|Wir hören Musik.|Kami mendengar musik.
mögen|A|A1|Ich mag diesen Film.|Aku suka film ini.
nehmen|A|A1|Sie nimmt den Bus.|Dia naik bus.
suchen|A|A1|Er sucht seine Brille.|Dia mencari kacamatanya.
verstehen|A|A2|Ich verstehe dich nicht.|Aku tidak mengerti kamu.
sagen|AD|A1|Ich sage dir die Wahrheit.|Aku mengatakan kebenaran padamu.
dienen|D|B2|Das dient dem Zweck.|Itu melayani tujuan itu.
beistehen|D|B2|Sie steht ihm bei.|Dia mendampinginya.
drohen|D|B2|Er droht dem Nachbarn.|Dia mengancam tetangga itu.
angehören|D|C1|Er gehört einer Partei an.|Dia anggota sebuah partai.`;
/* verba + preposisi: kalimat dgn {prep}|arti|verba+prep|kasus|level */
const KSB=`Ich warte {auf} den Bus.|Aku menunggu bus.|warten auf|A|A2
Er denkt oft {an} seine Familie.|Dia sering memikirkan keluarganya.|denken an|A|A2
Wir freuen uns {auf} die Ferien.|Kami menantikan liburan.|sich freuen auf|A|A2
Ich freue mich {über} das Geschenk.|Aku senang dengan hadiah itu.|sich freuen über|A|A2
Sie interessiert sich {für} Kunst.|Dia tertarik pada seni.|sich interessieren für|A|A2
Wir sprechen {über} das Wetter.|Kami membicarakan cuaca.|sprechen über|A|A2
Sie spricht {mit} ihrer Freundin.|Dia berbicara dengan temannya.|sprechen mit|D|A2
Das Kind hat Angst {vor} dem Hund.|Anak itu takut pada anjing.|Angst haben vor|D|A2
Sie fragt {nach} dem Weg.|Dia menanyakan jalan.|fragen nach|D|A2
Er erzählt {von} seiner Reise.|Dia bercerita tentang perjalanannya.|erzählen von|D|A2
Wir gratulieren dir {zu} deinem Geburtstag.|Kami mengucapkan selamat ulang tahun padamu.|gratulieren zu|D|A2
Das passt {zu} deiner Jacke.|Itu cocok dengan jaketmu.|passen zu|D|A2
Sie unterhält sich {mit} dem Nachbarn.|Dia mengobrol dengan tetangga.|sich unterhalten mit|D|A2
Er ärgert sich {über} den Lärm.|Dia kesal karena kebisingan.|sich ärgern über|A|B1
Er träumt {von} einem neuen Auto.|Dia bermimpi tentang mobil baru.|träumen von|D|B1
Ich nehme {an} dem Kurs teil.|Aku mengikuti kursus itu.|teilnehmen an|D|B1
Ich glaube {an} die Liebe.|Aku percaya pada cinta.|glauben an|A|B1
Wir hoffen {auf} gutes Wetter.|Kami berharap cuaca bagus.|hoffen auf|A|B1
Sie bittet ihn {um} Hilfe.|Dia meminta bantuan darinya.|bitten um|A|B1
Er bewirbt sich {um} eine Stelle.|Dia melamar sebuah posisi.|sich bewerben um|A|B1
Du kannst dich {auf} mich verlassen.|Kamu bisa mengandalkanku.|sich verlassen auf|A|B1
Ich gewöhne mich {an} das Klima.|Aku membiasakan diri dengan iklim.|sich gewöhnen an|A|B1
Er beschäftigt sich {mit} Geschichte.|Dia menekuni sejarah.|sich beschäftigen mit|D|B1
Das hängt {von} dem Wetter ab.|Itu tergantung cuaca.|abhängen von|D|B1
Das Frühstück besteht {aus} Brot und Käse.|Sarapannya terdiri dari roti dan keju.|bestehen aus|D|B1
Wir suchen {nach} einer Lösung.|Kami mencari solusi.|suchen nach|D|B1
Es riecht {nach} frischem Brot.|Baunya seperti roti segar.|riechen nach|D|B1
Sie warnt ihn {vor} dem Hund.|Dia memperingatkannya soal anjing.|warnen vor|D|B1
Ich entschuldige mich {für} den Fehler.|Aku minta maaf atas kesalahan itu.|sich entschuldigen für|A|B1
Sie beschwert sich {über} den Service.|Dia mengeluh soal pelayanan.|sich beschweren über|A|B1
Er erinnert sich {an} seine Kindheit.|Dia mengingat masa kecilnya.|sich erinnern an|A|B1
Ich konzentriere mich {auf} die Arbeit.|Aku berkonsentrasi pada pekerjaan.|sich konzentrieren auf|A|B1
Bitte achte {auf} die Kinder.|Tolong perhatikan anak-anak.|achten auf|A|B1
Er verliebt sich {in} eine Kollegin.|Dia jatuh cinta pada rekan kerja.|sich verlieben in|A|B1
Ich lade dich {zu} meiner Party ein.|Aku mengundangmu ke pestaku.|einladen zu|D|B1
Ich bereite mich {auf} die Prüfung vor.|Aku mempersiapkan ujian.|sich vorbereiten auf|A|B1
Wir diskutieren {über} das Thema.|Kami mendiskusikan topik itu.|diskutieren über|A|B1
Ich bedanke mich {für} die Einladung.|Aku berterima kasih atas undangan itu.|sich bedanken für|A|B1
Er gehört {zu} den besten Spielern.|Dia termasuk pemain terbaik.|gehören zu|D|B1
Es geht {um} die Zukunft.|Ini soal masa depan.|gehen um|A|B1
Er leidet {an} einer Krankheit.|Dia menderita suatu penyakit.|leiden an|D|B2
Er leidet {unter} dem Lärm.|Dia terganggu oleh kebisingan.|leiden unter|D|B2
Sie kämpft {für} ihre Rechte.|Dia memperjuangkan haknya.|kämpfen für|A|B2
Wir kämpfen {gegen} den Klimawandel.|Kami melawan perubahan iklim.|kämpfen gegen|A|B2
Das Buch handelt {von} einem Jungen.|Buku itu bercerita tentang seorang anak.|handeln von|D|B2
Sie sorgt sich {um} ihre Mutter.|Dia mengkhawatirkan ibunya.|sich sorgen um|A|B2
Ich verzichte {auf} Zucker.|Aku berpantang gula.|verzichten auf|A|B2
Er hält nichts {von} dieser Idee.|Dia tak setuju dengan ide ini.|halten von|D|B2
Ich rechne {mit} deiner Hilfe.|Aku mengandalkan bantuanmu.|rechnen mit|D|B2
Er schützt sich {vor} der Sonne.|Dia melindungi diri dari matahari.|sich schützen vor|D|B2
Wir bestehen {auf} einer Antwort.|Kami berkeras meminta jawaban.|bestehen auf|D|C1
Ich schreibe {an} meinen Freund.|Aku menulis kepada temanku.|schreiben an|A|A2
Sie lacht {über} den Witz.|Dia menertawakan lelucon itu.|lachen über|A|B1
Er telefoniert {mit} seiner Mutter.|Dia menelepon ibunya.|telefonieren mit|D|A2
Er verabredet sich {mit} einem Freund.|Dia janjian dengan seorang teman.|sich verabreden mit|D|A2
Wir reden {über} Politik.|Kami berbicara soal politik.|reden über|A|A2
Wir danken euch {für} die Hilfe.|Kami berterima kasih atas bantuan kalian.|danken für|A|A2
Er hört {auf} seine Eltern.|Dia menurut pada orang tuanya.|hören auf|A|B1
Er spart {für} ein Auto.|Dia menabung untuk mobil.|sparen für|A|B1
Das Kind fürchtet sich {vor} dem Gewitter.|Anak itu takut petir.|sich fürchten vor|D|B1
Er erkundigt sich {nach} dem Preis.|Dia menanyakan harga.|sich erkundigen nach|D|B1
Sie schwärmt {von} ihrem Urlaub.|Dia memuji-muji liburannya.|schwärmen von|D|B2
Er trinkt {auf} dein Wohl.|Dia bersulang untuk kesehatanmu.|trinken auf|A|B2
Sie zweifelt {an} seiner Ehrlichkeit.|Dia meragukan kejujurannya.|zweifeln an|D|B2`;
/* Wechselpräposition: prep|kalimat Wo (~ = artikel+nomina)|kalimat Wohin|nomina|level */
const KSN={tisch:['Tisch','m'],regal:['Regal','n'],bett:['Bett','n'],sofa:['Sofa','n'],stuhl:['Stuhl','m'],schrank:['Schrank','m'],wand:['Wand','f'],tür:['Tür','f'],fenster:['Fenster','n'],küche:['Küche','f'],garten:['Garten','m'],haus:['Haus','n'],kino:['Kino','n'],schule:['Schule','f'],park:['Park','m'],stadt:['Stadt','f'],bank:['Bank','f'],auto:['Auto','n'],balkon:['Balkon','m'],straße:['Straße','f'],brücke:['Brücke','f'],see:['See','m'],berg:['Berg','m'],baum:['Baum','m'],tasche:['Tasche','f'],kühlschrank:['Kühlschrank','m'],zimmer:['Zimmer','n'],lampe:['Lampe','f'],buch:['Buch','n'],mantel:['Mantel','m'],fahrrad:['Fahrrad','n'],keller:['Keller','m'],dach:['Dach','n'],boden:['Boden','m'],decke:['Decke','f'],ecke:['Ecke','f'],mauer:['Mauer','f'],bus:['Bus','m'],zug:['Zug','m'],platz:['Platz','m'],kirche:['Kirche','f'],hotel:['Hotel','n'],flur:['Flur','m'],bad:['Bad','n'],hof:['Hof','m'],treppe:['Treppe','f'],sessel:['Sessel','m']};
const KSW=`auf|Das Buch liegt auf ~.|Ich lege das Buch auf ~.|tisch,regal,bett,sofa,stuhl|A2
auf|Die Tasse steht auf ~.|Ich stelle die Tasse auf ~.|tisch,regal,schrank|A2
auf|Wir sitzen auf ~.|Wir setzen uns auf ~.|bank,sofa,stuhl,balkon|A2
auf|Der Hund ist auf ~.|Der Hund läuft auf ~.|straße,balkon,berg,brücke|A2
an|Das Bild hängt an ~.|Ich hänge das Bild an ~.|wand,tür,fenster|A2
an|Das Fahrrad lehnt an ~.|Ich lehne das Fahrrad an ~.|wand,tür,baum,haus|A2
an|Er steht an ~.|Er geht an ~.|tür,fenster,see,wand|A2
in|Die Milch steht in ~.|Ich stelle die Milch in ~.|kühlschrank,schrank|A1
in|Wir sind in ~.|Wir gehen in ~.|kino,schule,stadt,park,garten,haus,küche|A1
in|Mein Handy ist in ~.|Ich stecke mein Handy in ~.|tasche,schrank,auto|A2
in|Der Schlüssel liegt in ~.|Ich lege den Schlüssel in ~.|tasche,schrank,auto|A2
unter|Die Schuhe stehen unter ~.|Ich stelle die Schuhe unter ~.|bett,tisch,sofa,stuhl|A2
unter|Die Katze sitzt unter ~.|Die Katze läuft unter ~.|tisch,bett,stuhl,baum,brücke|A2
über|Die Lampe hängt über ~.|Ich hänge die Lampe über ~.|tisch,bett,sofa|A2
vor|Das Auto steht vor ~.|Ich fahre das Auto vor ~.|haus,schule,kino,tür|A2
vor|Das Kind steht vor ~.|Das Kind läuft vor ~.|tür,haus,auto,schule,baum|A2
hinter|Der Ball liegt hinter ~.|Er wirft den Ball hinter ~.|haus,schrank,sofa,tür,baum|A2
neben|Die Tasche steht neben ~.|Ich stelle die Tasche neben ~.|tisch,sofa,bett,stuhl,schrank,tür|A2
neben|Wir wohnen neben ~.|Wir ziehen neben ~.|schule,kino,park,haus,see|B1
zwischen|Der Tisch steht zwischen ~ und dem Fenster.|Ich stelle den Tisch zwischen ~ und das Fenster.|sofa,bett,schrank|B1
auf|Die Lampe steht auf ~.|Ich stelle die Lampe auf ~.|tisch,regal,schrank|A2
auf|Das Handy liegt auf ~.|Ich lege das Handy auf ~.|tisch,sofa,bett,stuhl|A2
auf|Der Mantel liegt auf ~.|Ich lege den Mantel auf ~.|bett,sofa,stuhl|A2
an|Das Poster hängt an ~.|Ich hänge das Poster an ~.|wand,tür|A2
in|Das Buch steht in ~.|Ich stelle das Buch in ~.|regal,schrank|A1
in|Die Kinder spielen in ~.|Die Kinder laufen in ~.|garten,park,küche,zimmer,haus|A1
über|Die Decke liegt über ~.|Ich lege die Decke über ~.|bett,sofa,stuhl|B1
vor|Der Stuhl steht vor ~.|Ich stelle den Stuhl vor ~.|tisch,schrank,fenster,tür|A2
hinter|Das Fahrrad steht hinter ~.|Ich stelle das Fahrrad hinter ~.|haus,auto,schule|A2
unter|Der Ball liegt unter ~.|Ich werfe den Ball unter ~.|sofa,bett,auto|A2
neben|Der Papierkorb steht neben ~.|Ich stelle den Papierkorb neben ~.|tisch,schrank,sofa,tür|A2
zwischen|Die Katze sitzt zwischen ~ und dem Sofa.|Die Katze springt zwischen ~ und das Sofa.|stuhl,tisch,schrank|B1`;
const ksSp=(t)=>t.split('\n').map(l=>l.split('|'));
const KS={P:ksSp(KSP).map(a=>({id:a[0],p:a[0],c:a[1],lv:a[2],ex:a[3],tr:a[4]})),
 I:ksSp(KSI).map((a,i)=>{const m=a[0].match(/\[([^\]]+)\]/);return{id:'i'+i,s:a[0],ph:m[1],c:a[1],role:a[2],lv:a[3],tr:a[4],pre:/^Setelah preposisi/.test(a[2])}}),
 V:ksSp(KSV).map(a=>({id:a[0],v:a[0],c:a[1],lv:a[2],ex:a[3],tr:a[4]})),
 B:ksSp(KSB).map((a,i)=>{const m=a[0].match(/\{([^}]+)\}/);return{id:a[2].replace(/ /g,'_'),s:a[0],p:m[1],tr:a[1],vp:a[2],c:a[3],lv:a[4]}}),
 W:ksSp(KSW).map((a,i)=>({id:'w'+i,p:a[0],wo:a[1],wh:a[2],ns:a[3].split(','),lv:a[4]}))};
const KSLV=['A1','A2','B1','B2','C1'];
const KSPLUS=['auf','an','für','über','mit','von','um','vor','nach','zu','in','aus','gegen','bei','unter'];
const ksSh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KSNK=Object.keys(KSN),KSPN=x=>{let h=0;for(const ch of x.p)h=(h*31+ch.charCodeAt(0))%997;const a=[];for(let i=0;i<8;i++)a.push(KSNK[(h+i*5)%KSNK.length]);return[...new Set(a)]};
const KSA={N:{m:'der',f:'die',n:'das'},A:{m:'den',f:'die',n:'das'},D:{m:'dem',f:'der',n:'dem'}},KSG={m:'Maskulin',f:'Feminin',n:'Neutrum'};
function ksArtOpts(ok){const all=['der','die','das','den','dem'].filter(z=>z!=ok);return ksSh([ok].concat(ksSh(all).slice(0,3)))}
function ksCells(o){const c=[],M=o.modes||[];
 const add=(m,arr,f)=>{if(M.includes(m))for(const x of arr)c.push({k:'ks|'+m+'|'+x.id+(f?'|'+f(x):''),m,x,lv:x.lv})};
 add('pr',KS.P);add('id',KS.I);add('qw',KS.I.filter(x=>!x.pre));add('vb',KS.V);add('vp',KS.B);add('vc',KS.B);
 if(M.includes('pa'))for(const x of KS.P.filter(z=>z.c=='A'||z.c=='D'))for(const id of KSPN(x))c.push({k:'ks|pa|'+x.id+'|'+id,m:'pa',x,nid:id,lv:x.lv});
 if(M.includes('ar'))for(const id of Object.keys(KSN))for(const cs of['N','A','D'])c.push({k:'ks|ar|'+id+'|'+cs,m:'ar',nid:id,cs,lv:'A1'});
 if(M.includes('wp'))for(const x of KS.W)for(const d of ['wo','wh'])c.push({k:'ks|wp|'+x.id+'|'+d,m:'wp',x,d,lv:x.lv});return c}
function ksMake(cell){const m=cell.m,x=cell.x,base={g:'kas',k:cell.k,L:'de'};
 const optC=(codes,ok)=>({lab:'Kasus',opts:codes.map(z=>KSC[z]),ok:[KSC[ok]],soft:[]});
 if(m=='pr'){const cs=['A','D','G','W'];return Object.assign(base,{cell:'Kasus · preposisi → kasus',blanks:[optC(cs,x.c)],parts:[`“${x.p}” + … `,0],tr:'',expl:`<b>${esc(x.p)}</b> + <b>${KSC[x.c]}</b>${x.c=='W'?' — Dativ untuk lokasi (wo?), Akkusativ untuk arah (wohin?)':''}.<br>${esc(x.ex)} — ${esc(x.tr)}`,fullTxt:x.ex,say:()=>x.ex})}
 if(m=='id'||m=='qw'){const cs=['N','A','D','G'],s=x.s.replace(/\[|\]/g,''),mk=x.s.replace('[','⟦').replace(']','⟧');
  if(m=='id')return Object.assign(base,{cell:'Kasus · frasa bergaris',blanks:[optC(cs,x.c)],parts:[mk+'   →  ',0],tr:x.tr,expl:`<b>${esc(x.ph)}</b> = ${KSC[x.c]} — ${esc(x.role)}.<br>${esc(s)}`,fullTxt:s,say:()=>s});
  return Object.assign(base,{cell:'Kasus · kata tanya',blanks:[{lab:'Kata tanya',opts:cs.map(z=>KSQ[z]),ok:[KSQ[x.c]],soft:[]}],parts:[mk+'   →  ',0],tr:x.tr,expl:`<b>${esc(x.ph)}</b> menjawab <b>${KSQ[x.c]}</b> (${KSC[x.c]} — ${esc(x.role)}).<br>${esc(s)}`,fullTxt:s,say:()=>s})}
 if(m=='vb'){const cc=x.c=='G'||x.c=='AG'?['A','D','AD','G','AG']:['A','D','AD','G'];return Object.assign(base,{cell:'Kasus · verba → objek',blanks:[optC(cc,x.c)],parts:[`${x.v} + … `,0],tr:'',expl:`<b>${esc(x.v)}</b> + ${KSC[x.c]}.<br>${esc(x.ex)} — ${esc(x.tr)}`,fullTxt:x.ex,say:()=>x.ex})}
 if(m=='vp'||m=='vc'){const full=x.s.replace(/[{}]/g,''),bl=x.s.split(/\{[^}]+\}/);
  if(m=='vc')return Object.assign(base,{cell:'Kasus · setelah verba + preposisi',blanks:[optC(['A','D','G'],x.c)],parts:[`${x.vp} + … `,0],tr:'',expl:`<b>${esc(x.vp)}</b> + ${KSC[x.c]}.<br>${esc(full)} — ${esc(x.tr)}`,fullTxt:full,say:()=>full});
  const bv=z=>z.replace(/^sich /,'').split(' ')[0],okp=new Set(KS.B.filter(z=>bv(z.vp)==bv(x.vp)).map(z=>z.p)),dis=ksSh(KSPLUS.filter(z=>!okp.has(z)&&z!=x.p)).slice(0,4);
  return Object.assign(base,{cell:'Kasus · verba + preposisi',blanks:[{lab:'Preposisi',opts:ksSh([x.p].concat(dis)),ok:[x.p],soft:[]}],parts:[bl[0],0,bl[1]||''],tr:x.tr,expl:`<b>${esc(x.vp)}</b> + ${KSC[x.c]}.<br>${esc(full)}`,fullTxt:full,say:()=>full})}
 if(m=='pa'){const [nm,gd]=KSN[cell.nid],ok=KSA[x.c][gd],full=`${x.p} ${ok} ${nm}`;return Object.assign(base,{cell:'Kasus · preposisi + artikel',blanks:[{lab:'Artikel',opts:ksArtOpts(ok),ok:[ok],soft:[]}],parts:[x.p+' ',0,` ${nm}  (${KSG[gd]})`],tr:'',expl:`<b>${esc(x.p)}</b> + <b>${KSC[x.c]}</b> → <b>${ok}</b> ${esc(nm)} (${KSG[gd].toLowerCase()}).<br>${esc(x.ex)} — ${esc(x.tr)}`,fullTxt:full,say:()=>full})}
 if(m=='ar'){const [nm,gd]=KSN[cell.nid],ok=KSA[cell.cs][gd],full=`${ok} ${nm}`;return Object.assign(base,{cell:'Kasus · artikel menurut kasus',blanks:[{lab:'Artikel',opts:ksArtOpts(ok),ok:[ok],soft:[]}],parts:[KSC[cell.cs]+':  ',0,` ${nm}  (${KSG[gd]})`],tr:'',expl:`${KSC[cell.cs]} ${KSG[gd].toLowerCase()}: <b>${ok}</b> ${esc(nm)}.`,fullTxt:full,say:()=>full})}
 if(m=='wp'){const id=x.ns[Math.random()*x.ns.length|0],[nm,gd]=KSN[id],dir=cell.d,T=dir=='wo'?x.wo:x.wh,sp=T.split('~'),Z={wo:{m:'dem',f:'der',n:'dem'},wh:{m:'den',f:'die',n:'das'}},ok=Z[dir][gd],oth=Object.keys(Z).filter(z=>z!=dir)[0],bad=Z[oth][gd],ex=['der','die','das','dem','den'].filter(z=>z!=ok&&z!=bad&&z!=Z.wo[gd]&&z!=Z.wh[gd]),opts=ksSh([ok,bad].concat(ksSh(ex).slice(0,2)));
  const full=sp[0]+ok+' '+nm+sp[1];return Object.assign(base,{cell:'Kasus · Wechselpräposition',blanks:[{lab:'Artikel',opts,ok:[ok],soft:[]}],parts:[sp[0],0,' '+nm+sp[1]],tr:'',expl:`<b>${esc(x.p)}</b> = Wechselpräposition. ${dir=='wo'?'Lokasi (<b>wo?</b>) → <b>Dativ</b>':'Arah/gerak (<b>wohin?</b>) → <b>Akkusativ</b>'}: ${esc(ok)} ${esc(nm)} (${gd}).<br>${esc(full)}`,fullTxt:full,say:()=>full})}
 return null}
GXX.kas={pre:'ks|',lvl:KSLV,modes:KSM,def:{n:8,r:200,modes:['pr','id','qw','vb','vp','vc','wp','pa','ar']},cells:ksCells,make:ksMake,
 note:'<small>Kasus Jerman: preposisi, frasa dalam kalimat, kata tanya, verba + objek, verba + preposisi, dan Wechselpräposition. Level kosong = semua level.</small>'};
GXL.push({id:'kas',ic:'Kasus',t:'Kasus Jerman',d:'Nominativ · Akkusativ · Dativ · Genitiv: preposisi, verba + objek, verba + preposisi, Wechselpräposition (wo?/wohin?), dan kata tanya. Level A1–C1.',tag:'DE',lg:'de'});
;
/* ===== gamedata10.js ===== */
/* ===== Game Speaking Cloze (scl_<lang>) v7.79 — mesin VG (games3.js) =====
   Terjemahkan kalimat Indonesia ke bahasa target secara LISAN dengan kerangka kalimat bersegmen.
   Pengaturan (semua independen): vp % clue kosakata ('one' = satu saja) · vpl penempatan in/se/mx · vin % inline (mixed) · gh grammar hint 1/0 ·
   shp % segmen yang diberi label struktur (struktur selalu aktif, minimal 1 label) · thr ambang lulus · level (o.lvs).
   Penilaian: kosakata 30 · grammar 25 · struktur 25 · kelengkapan 20 (grammar diabaikan & bobot dibagi ulang bila tak bisa dicek). TIDAK menilai pelafalan.
   Data: 'lv|arti Indonesia|segmen~peran¦…|kosakata kata=arti@segmen:bentuk~bentuk,…|grammar label=penjelasan=cek~cek;…|alternatif¦…'.
   Catatan kinerja terpisah dari SRS utama: S.scs[lang] (ringkasan) dan S.scv['kata@lang'] (produksi per kata). */
const SCROLE={s:'Subjek',p:'Predikat',o:'Objek',so:'Subjek + predikat',po:'Predikat + objek',w:'Keterangan waktu',t:'Keterangan tempat',tp:'Tujuan / arah',c:'Alat / cara',r:'Klausa sebab',k:'Klausa syarat',n:'Klausa konsesif',z:'Klausa tujuan',q:'Klausa kutipan',rl:'Klausa relatif',m:'Pembanding',a:'Keterangan',b:'Pelengkap',ac:'Teman bersama',mo:'Modal + subjek',ob:'Objek + predikat',pp:'Predikat + pelengkap',tpp:'Tujuan + predikat',x:'Bagian kalimat',top:'Topik',adj:'Sifat / keadaan',ng:'Negasi + predikat',asp:'Aspek / predikat',cl:'Klausa lanjutan'};
const SCM={a:'Pendek (2–3 segmen)',b:'Sedang (4 segmen)',c:'Panjang (5+ segmen)'};
const SCD={
ja:`N4|Meskipun hujan turun, saya tetap pergi ke universitas.|雨が降っても、~n¦私は~s¦大学に行きます。~tpp|雨=hujan@1:雨~あめ,降る=turun@1:降~ふ,私=saya@2:私~わたし,大学=universitas@3:大学~だいがく,行く=pergi@3:行~い|～ても=menyatakan "meskipun" (V-て + も)=ても~でも;～ます=bentuk sopan=ます;に=penanda tujuan=に|
N5|Setiap pagi saya minum kopi di rumah.|毎朝、~w¦私は~s¦家で~t¦コーヒーを飲みます。~ob|毎朝=setiap pagi@1:毎朝~まいあさ,家=rumah@3:家~いえ~うち,コーヒー=kopi@4:コーヒー,飲む=minum@4:飲~の|で=penanda tempat kegiatan=で;を=penanda objek=を;ます=bentuk sopan=ます|私は毎朝家でコーヒーを飲みます。
N5|Kemarin saya makan sushi bersama teman.|昨日、~w¦友達と~ac¦寿司を~o¦食べました。~p|昨日=kemarin@1:昨日~きのう,友達=teman@2:友達~ともだち,寿司=sushi@3:寿司~すし,食べる=makan@4:食べ~た|と=penanda "bersama"=と;ました=lampau sopan=ました;を=penanda objek=を|友達と昨日寿司を食べました。
N5|Besok saya akan pergi ke Tokyo naik kereta.|明日、~w¦電車で~c¦東京へ~tp¦行きます。~p|明日=besok@1:明日~あした,電車=kereta@2:電車~でんしゃ,東京=Tokyo@3:東京~とうきょう,行く=pergi@4:行~い|で=penanda alat transportasi=で;へ=penanda arah=へ~に|
N4|Karena sakit, hari ini saya tidak masuk sekolah.|病気なので、~r¦今日は~w¦学校に~tp¦行きませんでした。~p|病気=sakit@1:病気~びょうき,今日=hari ini@2:今日~きょう,学校=sekolah@3:学校~がっこう,行く=pergi@4:行~い|～ので=karena (alasan objektif)=ので;～ませんでした=negatif lampau sopan=ませんでした|
N4|Kalau ada waktu, mari kita menonton film bersama.|時間があれば、~k¦一緒に~a¦映画を見ましょう。~ob|時間=waktu@1:時間~じかん,一緒に=bersama@2:一緒~いっしょ,映画=film@3:映画~えいが,見る=melihat@3:見~み|～ば=kondisional "kalau"=ば;～ましょう=ajakan "mari"=ましょう|
N4|Saya belajar bahasa Jepang agar bisa bekerja di Jepang.|日本で働くために、~z¦私は~s¦日本語を~o¦勉強しています。~p|日本=Jepang@1:日本~にほん,働く=bekerja@1:働~はたら,日本語=bahasa Jepang@3:日本語~にほんご,勉強=belajar@4:勉強~べんきょう|～ために=tujuan "agar"=ために;～ています=sedang / terus-menerus=ています~ている|
N4|Buku yang saya beli kemarin sangat menarik.|昨日買った本は、~rl¦とても~a¦面白いです。~adj|昨日=kemarin@1:昨日~きのう,買う=membeli@1:買~か,本=buku@1:本~ほん,とても=sangat@2:とても,面白い=menarik@3:面白~おもしろ|買った本=klausa relatif (bentuk biasa + kata benda)=買った~かった;は=penanda topik=は|
N4|Setelah makan malam, saya biasanya menonton televisi.|晩ご飯を食べた後で、~w¦私は~s¦たいていテレビを見ます。~ob|晩ご飯=makan malam@1:晩ご飯~ばんごはん,後=setelah@1:後~あと,たいてい=biasanya@3:たいてい,テレビ=televisi@3:テレビ,見る=melihat@3:見~み|～た後で=setelah melakukan=あとで~後で;を=penanda objek=を|
N3|Meskipun lelah, dia bekerja sampai larut malam.|疲れていても、~n¦彼は~s¦夜遅くまで~w¦働きました。~p|疲れる=lelah@1:疲~つか,彼=dia (lk)@2:彼~かれ,夜遅く=larut malam@3:夜遅~よるおそ,働く=bekerja@4:働~はたら|～ていても=meskipun dalam keadaan itu=ても~でも;まで=sampai (batas waktu)=まで|
N3|Dia mengatakan bahwa besok tidak akan datang.|彼は~s¦明日は~w¦来ないと~q¦言っていました。~p|彼=dia (lk)@1:彼~かれ,明日=besok@2:明日~あした,来る=datang@3:来~こ,言う=berkata@4:言~い|～ないと言う=kutipan: bentuk biasa + と + 言う=と言~といっ~といい;～ない=negatif bentuk biasa=ない|
N5|Saya suka musik, tetapi tidak suka olahraga.|私は~top¦音楽が好きですが、~cl¦スポーツは~top¦好きじゃありません。~ng|音楽=musik@2:音楽~おんがく,好き=suka@2:好き~すき,スポーツ=olahraga@3:スポーツ|が (objek perasaan)=好き memakai が=が;が (tetapi)=ですが=ですが~が;じゃありません=negatif sopan=じゃありません~ではありません|
N5|Perpustakaan ada di dekat stasiun.|図書館は~top¦駅の~t¦近くに~t¦あります。~p|図書館=perpustakaan@1:図書館~としょかん,駅=stasiun@2:駅~えき,近く=dekat@3:近~ちか,ある=ada@4:あ|の=penghubung nomina=の;にあります=keberadaan benda mati=にあります~にあり|
N4|Di masa depan saya ingin menjadi dokter.|将来、~w¦私は~s¦医者に~b¦なりたいです。~p|将来=masa depan@1:将来~しょうらい,医者=dokter@3:医者~いしゃ,なる=menjadi@4:なり~な|～たい=ingin melakukan=たい;になる=menjadi=になり~になる~に|
N3|Karena kereta terlambat, saya terlambat ke kantor.|電車が遅れたので、~r¦会社に~tp¦遅刻しました。~p|電車=kereta@1:電車~でんしゃ,遅れる=terlambat@1:遅~おく,会社=kantor@2:会社~かいしゃ,遅刻=terlambat@3:遅刻~ちこく|～ので=karena=ので;が=penanda subjek=が|
N3|Guru menyuruh murid-murid membaca buku.|先生は~s¦学生に~o¦本を~o¦読ませました。~p|先生=guru@1:先生~せんせい,学生=murid@2:学生~がくせい,本=buku@3:本~ほん,読む=membaca@4:読~よ|～させる=kausatif "menyuruh"=ませ~させ~せました|
N5|Ayah saya bekerja di rumah sakit.|父は~top¦病院で~t¦働いています。~p|父=ayah saya@1:父~ちち,病院=rumah sakit@2:病院~びょういん,働く=bekerja@3:働~はたら|で=penanda tempat kegiatan=で;～ています=keadaan berlangsung=ています~ている|
N5|Bulan depan kami akan berlibur ke pantai.|来月、~w¦私たちは~s¦海へ~tp¦遊びに行きます。~p|来月=bulan depan@1:来月~らいげつ,私たち=kami@2:私たち~わたしたち,海=pantai@3:海~うみ,遊ぶ=bermain@4:遊~あそ|～に行く=pergi untuk melakukan=にいき~に行~にいく|
N5|Dia membeli roti di toko dekat rumah.|彼女は~s¦家の近くの店で~t¦パンを~o¦買いました。~p|彼女=dia (pr)@1:彼女~かのじょ,近く=dekat@2:近~ちか,店=toko@2:店~みせ,パン=roti@3:パン,買う=membeli@4:買~か|で=tempat kegiatan=で;を=objek=を|
N4|Tolong buka jendelanya karena di sini panas.|ここは暑いので、~r¦窓を~o¦開けてください。~p|暑い=panas@1:暑~あつ,窓=jendela@2:窓~まど,開ける=membuka@3:開~あ|～ので=karena=ので;～てください=permintaan "tolong"=てください~て下さい|
N4|Saya belum makan karena belum lapar.|お腹がすいていないので、~r¦まだ~a¦食べていません。~ng|お腹=perut@1:お腹~なか,すく=lapar@1:すい~すく,まだ=belum@2:まだ,食べる=makan@3:食べ~た|まだ～ていません=belum melakukan=ていません~ていない|
N4|Setelah bekerja, dia pergi berenang bersama teman-temannya.|仕事の後で、~w¦彼は~s¦友達と~ac¦泳ぎに行きました。~p|仕事=pekerjaan@1:仕事~しごと,後=setelah@1:後~あと,彼=dia@2:彼~かれ,友達=teman@3:友達~ともだち,泳ぐ=berenang@4:泳~およ|～の後で=setelah (nomina)=あとで~後で;～に行く=pergi untuk=に行~にいき|
N5|Saya tinggal di kota kecil bersama keluarga.|私は~s¦家族と~ac¦小さい町に~t¦住んでいます。~p|家族=keluarga@2:家族~かぞく,小さい=kecil@3:小さい~ちいさい,町=kota@3:町~まち,住む=tinggal@4:住んで~住む|と=bersama=と;に=penanda tempat tinggal=に;ています=keadaan berlanjut=でいます~ています|
N5|Dia sedang membaca buku di perpustakaan.|彼女は~s¦図書館で~t¦本を~o¦読んでいます。~p|図書館=perpustakaan@2:図書館~としょかん,本=buku@3:本~ほん,読む=membaca@4:読んで~読む|で=tempat kegiatan=で;を=objek=を;ています=sedang melakukan=でいます~ています|
N5|Malam ini kami makan malam pukul tujuh.|今夜、~w¦七時に~w¦晩ご飯を~o¦食べます。~p|今夜=malam ini@1:今夜,七時=pukul tujuh@2:七時,晩ご飯=makan malam@3:晩ご飯,食べる=makan@4:食べ|に=penanda waktu tepat=に;を=objek=を|
N5|Cuaca hari ini bagus, jadi kami berjalan-jalan di taman.|今日は天気がいいので、~r¦公園を~t¦散歩します。~p|天気=cuaca@1:天気~てんき,いい=bagus@1:いい~よい,公園=taman@2:公園~こうえん,散歩=jalan-jalan@3:散歩~さんぽ|ので=karena (jadi)=ので;を=area gerak pada 散歩=公園を|
N5|Setiap hari saya naik bus ke kantor.|毎日、~w¦バスで~c¦会社へ~tp¦行きます。~p|毎日=setiap hari@1:毎日,バス=bus@2:バス,会社=kantor@3:会社,行く=pergi@4:行き|で=alat=で;へ=arah=へ~に|
N4|Tadi malam saya tidur larut karena menonton pertandingan sepak bola.|昨夜は~w¦サッカーの試合を~o¦見ていて、~r¦遅く寝ました。~p|昨夜=tadi malam@1:昨夜,サッカー=sepak bola@2:サッカー,試合=pertandingan@2:試合,見る=menonton@3:見て,遅い=larut@4:遅く,寝る=tidur@4:寝|て-bentuk=sebab/berurutan=見ていて;く-bentuk=adjektiva jadi keterangan=遅く|
N4|Tahukah kamu di mana toko buku itu?|本屋は~top¦どこにあるか~q¦知っていますか。~p|本屋=toko buku@1:本屋,どこ=di mana@2:どこ,知る=tahu@3:知って~知る,ある=ada@2:ある|か=pertanyaan tak langsung=あるか;ています=tahu (keadaan)=知っています|
N4|Tahun depan dia ingin belajar di luar negeri.|来年、~w¦彼は~s¦外国で~t¦勉強したいです。~p|来年=tahun depan@1:来年,彼=dia@2:彼,外国=luar negeri@3:外国,勉強=belajar@4:勉強|たい=ingin melakukan=したい;で=tempat kegiatan=で|
N4|Saya lebih suka teh daripada kopi.|コーヒーより~m¦お茶のほうが~s¦好きです。~adj|コーヒー=kopi@1:コーヒー,お茶=teh@2:お茶,好き=suka@3:好き|より=daripada=より;のほうが=lebih (pilihan)=のほうが|
N4|Kami menunggu bus selama dua puluh menit.|私たちは~s¦二十分~w¦バスを~o¦待ちました。~p|二十分=dua puluh menit@2:二十分,バス=bus@3:バス,待つ=menunggu@4:待ち~待つ|を=objek=を;ました=lampau sopan=ました|
N3|Saya disuruh dokter minum banyak air.|医者に~so¦水をたくさん~o¦飲むように~z¦言われました。~p|医者=dokter@1:医者,水=air@2:水,たくさん=banyak@2:たくさん,飲む=minum@3:飲む,言う=bilang@4:言われ|ように言う=menyuruh agar=ように;受身=pasif=言われ|
N5|Bolehkah saya bertanya sesuatu?|ちょっと~a¦質問しても~mo¦いいですか。~po|質問=pertanyaan@2:質問,いい=boleh@3:いい,ちょっと=sebentar@1:ちょっと|てもいいですか=meminta izin=てもいい|
N4|Begitu sampai rumah, saya akan menelepon kamu.|家に着いたらすぐ、~r¦あなたに~a¦電話します。~p|家=rumah@1:家,着く=tiba@1:着い,すぐ=segera@1:すぐ,電話=telepon@3:電話|たら=begitu/jika=たら;に=penerima=に|
N4|Dia sudah tinggal di sini selama sepuluh tahun.|彼は~s¦ここに~t¦十年~w¦住んでいます。~p|彼=dia@1:彼,ここ=sini@2:ここ,十年=sepuluh tahun@3:十年,住む=tinggal@4:住んで|ている=keadaan berlanjut=住んでいます;durasi=tanpa partikel=十年|
N4|Film yang kami tonton kemarin sangat bagus.|昨日見た~rl¦映画は~top¦とても~a¦よかったです。~adj|映画=film@2:映画,昨日=kemarin@1:昨日,見る=menonton@1:見た,とても=sangat@3:とても,いい=bagus@4:よかった|klausa relatif=tanpa kata ganti=昨日見た映画;いい=bentuk lampau=よかった|
N4|Kalau butuh bantuan, tolong beri tahu saya.|助けが必要なら、~k¦私に~a¦言ってください。~po|助け=bantuan@1:助け,必要=perlu@1:必要,言う=bilang@3:言って|なら=kalau=なら;てください=tolong=てください|
N4|Karena akhir pekan ini bisa beristirahat, saya senang.|今週末は~w¦休めるので、~r¦うれしいです。~adj|週末=akhir pekan@1:週末,休む=istirahat@2:休め,うれしい=senang@3:うれしい|可能形=bisa melakukan=休め;ので=karena=ので|
N3|Dia tidak hanya pandai memasak, tetapi juga pandai bernyanyi.|彼女は~s¦料理が上手なだけでなく、~x¦歌も上手です。~adj|彼女=dia@1:彼女,料理=masakan@2:料理,歌=lagu@3:歌,上手=pandai@2:上手|だけでなく~も=bukan hanya ... tetapi juga=だけでなく~も;が上手=pandai dalam=が上手|
N2|Kalau saja saya tahu lebih awal, saya pasti sudah memberitahumu.|もっと早く知っていれば、~k¦あなたに~a¦教えたのに。~p|早い=awal@1:早く,知る=tahu@1:知って,教える=memberi tahu@3:教えた|ば~のに=andai saja (penyesalan)=ば~のに;もっと=lebih=もっと|
N3|Rapat ditunda karena banyak orang sakit.|病気の人が多いので、~r¦会議は~top¦延期されました。~p|病気=sakit@1:病気,人=orang@1:人,会議=rapat@2:会議,延期=menunda@3:延期|受身=pasif=されました;ので=karena=ので|`,
zh:`HSK 1|Saya makan nasi di rumah.|我~s¦在家~t¦吃饭。~po|我=saya@1:我,家=rumah@2:家,吃饭=makan@3:吃饭~吃|在=penanda lokasi sebelum verba=在|
HSK 1|Besok kami pergi ke sekolah.|明天~w¦我们~s¦去~p¦学校。~tp|明天=besok@1:明天,我们=kami@2:我们,去=pergi@3:去,学校=sekolah@4:学校|去 + tempat tanpa preposisi=去|
HSK 2|Dia lebih tinggi daripada saya.|他~s¦比我~m¦高。~adj|他=dia@1:他,我=saya@2:我,高=tinggi@3:高|比=perbandingan "daripada" (sebelum adjektiva)=比|
HSK 2|Saya sudah selesai mengerjakan PR.|我~s¦已经~a¦做完~p¦作业了。~o|已经=sudah@2:已经,做=mengerjakan@3:做,完=selesai@3:完,作业=PR@4:作业|了=penanda aspek selesai=了;结果补语 完=hasil "selesai"=完|
HSK 2|Kamu mau minum teh atau kopi?|你~s¦想喝~p¦茶~o¦还是~a¦咖啡？~o|想=ingin@2:想,喝=minum@2:喝,茶=teh@3:茶,还是=atau (pertanyaan)@4:还是,咖啡=kopi@5:咖啡|还是=atau dalam pertanyaan=还是;想 + verba=ingin=想|
HSK 3|Meskipun hujan, kami tetap pergi ke taman.|虽然下雨，~n¦我们~s¦还是~a¦去公园。~tpp|虽然=meskipun@1:虽然,下雨=hujan@1:下雨,我们=kami@2:我们,还是=tetap@3:还是,公园=taman@4:公园|虽然…还是=meskipun…tetap=虽然~还是|
HSK 3|Saya sudah belajar bahasa Mandarin dua tahun.|我~s¦学了~p¦两年~a¦汉语。~o|学=belajar@2:学,两年=dua tahun@3:两年,汉语=bahasa Mandarin@4:汉语~中文|durasi sebelum objek=两年 sebelum 汉语=两年;了=aspek selesai=了|我学汉语学了两年了。
HSK 3|Tolong tutup pintunya.|请~a¦把门~o¦关上。~pp|请=tolong@1:请,门=pintu@2:门,关=menutup@3:关|把字句=objek dipindah ke depan verba=把;关上=hasil "tertutup"=关上~关好|
HSK 3|Dia dimarahi oleh gurunya.|他~s¦被老师~c¦批评了。~p|他=dia@1:他,老师=guru@2:老师,批评=memarahi@3:批评|被=penanda pasif=被;了=aspek selesai=了|
HSK 3|Kalau besok tidak hujan, kita pergi mendaki gunung.|如果~k¦明天不下雨，~k¦我们~s¦就去爬山。~tpp|如果=kalau@1:如果,明天=besok@2:明天,下雨=hujan@2:下雨,我们=kita@3:我们,爬山=mendaki@4:爬山|如果…就=jika…maka=如果~就|
HSK 3|Saya belum pernah ke Beijing.|我~s¦没~ng¦去过~p¦北京。~tp|去=pergi@3:去,北京=Beijing@4:北京|没 + verba + 过=belum pernah=没~过|
HSK 4|Walaupun sibuk, dia selalu meluangkan waktu untuk menemani keluarga.|尽管很忙，~n¦他~s¦总是~a¦抽时间~p¦陪家人。~o|忙=sibuk@1:忙,他=dia@2:他,总是=selalu@3:总是,抽时间=meluangkan waktu@4:抽时间~抽空,陪=menemani@5:陪,家人=keluarga@5:家人|尽管=walaupun (formal)=尽管|
HSK 2|Anak itu sedang menggambar di kamar.|那个孩子~s¦正在~a¦房间里~t¦画画。~p|孩子=anak@1:孩子,正在=sedang@2:正在~在,房间=kamar@3:房间,画画=menggambar@4:画画~画|正在=penanda sedang berlangsung=正在~在|
HSK 3|Dia berbicara bahasa Mandarin dengan sangat lancar.|他~s¦汉语~o¦说得~p¦很流利。~adj|汉语=bahasa Mandarin@2:汉语~中文,说=berbicara@3:说,流利=lancar@4:流利|得 补语=verba + 得 + deskripsi=得|
HSK 4|Karena macet, kami terlambat setengah jam.|因为堵车，~r¦我们~s¦迟到了~p¦半个小时。~a|堵车=macet@1:堵车,我们=kami@2:我们,迟到=terlambat@3:迟到,半个小时=setengah jam@4:半个小时~半小时|因为=karena=因为|
HSK 1|Saya punya dua kakak laki-laki.|我~s¦有~p¦两个~a¦哥哥。~o|有=punya@2:有,两=dua@3:两,哥哥=kakak lk@4:哥哥|量词 个=penggolong bilangan=个|
HSK 1|Ayah saya bekerja di rumah sakit.|我爸爸~s¦在医院~t¦工作。~p|爸爸=ayah@1:爸爸,医院=rumah sakit@2:医院,工作=bekerja@3:工作|在=penanda lokasi=在|
HSK 2|Bulan depan kami akan berlibur ke pantai.|下个月，~w¦我们~s¦去海边~tp¦度假。~p|下个月=bulan depan@1:下个月,我们=kami@2:我们,海边=pantai@3:海边,度假=berlibur@4:度假|去 + tempat=去|
HSK 2|Dia membeli roti di toko dekat rumah.|他~s¦在家附近的店~t¦买了面包。~po|他=dia@1:他,附近=dekat@2:附近,店=toko@2:店,买=membeli@3:买,面包=roti@3:面包|在=penanda lokasi=在;了=aspek selesai=了|
HSK 3|Tolong buka jendelanya karena di sini panas.|这里很热，~r¦请~a¦把窗户~o¦打开。~p|这里=di sini@1:这里~这儿,热=panas@1:热,窗户=jendela@3:窗户,打开=membuka@4:打开|把字句=把;请=permintaan=请|
HSK 3|Saya belum makan karena belum lapar.|我~s¦还没~ng¦吃饭，~p¦因为不饿。~r|吃饭=makan@3:吃饭~吃,饿=lapar@4:饿|还没=belum=还没~没;因为=karena=因为|
HSK 3|Setelah pulang kerja, dia pergi berenang dengan teman-temannya.|下班以后，~w¦他~s¦和朋友们~ac¦去游泳了。~p|下班=pulang kerja@1:下班,他=dia@2:他,朋友=teman@3:朋友,游泳=berenang@4:游泳|和=bersama=和;以后=setelah=以后;了=了|
HSK 1|Saya tinggal di kota kecil bersama keluarga.|我和家人~ac¦住在小城市。~tp|家人=keluarga@1:家人,住=tinggal@2:住,城市=kota@2:城市,小=kecil@2:小|和=bersama=和;在 setelah verba=lokasi tinggal=住在|
HSK 1|Dia sedang membaca buku di perpustakaan.|她~s¦在图书馆~t¦看书。~po|图书馆=perpustakaan@2:图书馆,看书=membaca@3:看书~看,她=dia@1:她|在 + tempat=sebelum verba=在图书馆|
HSK 1|Malam ini kami makan malam pukul tujuh.|今天晚上，~w¦我们七点~w¦吃晚饭。~po|今天=hari ini@1:今天,晚上=malam@1:晚上,七点=pukul tujuh@2:七点,晚饭=makan malam@3:晚饭|keterangan waktu=sebelum verba=七点;吃晚饭=makan malam=吃晚饭|
HSK 2|Cuaca hari ini bagus, jadi kami pergi jalan-jalan di taman.|今天天气很好，~x¦所以我们~s¦去公园~tp¦散步。~p|天气=cuaca@1:天气,好=bagus@1:好,公园=taman@3:公园,散步=jalan-jalan@4:散步,所以=jadi@2:所以|所以=jadi=所以;很 + adjektiva=很好|
HSK 2|Setiap hari saya naik bis ke kantor.|每天~w¦我坐公共汽车~c¦去办公室。~tp|每天=setiap hari@1:每天,坐=naik@2:坐,公共汽车=bis@2:公共汽车,办公室=kantor@3:办公室|坐 + kendaraan=naik kendaraan=坐公共汽车;去 + tempat=pergi ke=去办公室|
HSK 3|Tadi malam saya tidur terlambat karena menonton pertandingan sepak bola.|昨天晚上~w¦因为我看了足球比赛，~r¦所以睡得很晚。~r|昨天=kemarin@1:昨天,晚上=malam@1:晚上,足球=sepak bola@2:足球,比赛=pertandingan@2:比赛,睡=tidur@3:睡|因为...所以=karena ... maka=因为~所以;得=komplemen derajat=睡得很晚~睡得;了=aspek selesai=看了|
HSK 3|Tahukah kamu di mana toko buku itu?|你知道~p¦书店在哪儿吗？~q|知道=tahu@1:知道,书店=toko buku@2:书店,哪儿=di mana@2:哪儿|在哪儿=di mana=在哪儿;吗=partikel tanya=吗|
HSK 3|Tahun depan dia ingin kuliah di luar negeri.|明年~w¦她想~mo¦去国外~tp¦留学。~p|明年=tahun depan@1:明年,想=ingin@2:想,国外=luar negeri@3:国外,留学=belajar di luar negeri@4:留学|想 + verba=ingin melakukan=想去;keterangan waktu=sebelum subjek/verba=明年|
HSK 2|Saya lebih suka teh daripada kopi.|比起咖啡，~m¦我更喜欢茶。~so|咖啡=kopi@1:咖啡,茶=teh@2:茶,喜欢=suka@2:喜欢,更=lebih@2:更|比起=dibandingkan=比起;更 + verba=lebih=更喜欢|
HSK 3|Kami menunggu bus selama dua puluh menit.|我们~s¦等了~p¦二十分钟~w¦公共汽车。~o|等=menunggu@2:等,二十分钟=dua puluh menit@3:二十分钟,公共汽车=bus@4:公共汽车|durasi=sesudah verba=等了二十分钟;了=aspek selesai=了|
HSK 3|Dokter menyuruh saya banyak minum air.|医生~s¦让我~a¦多喝~p¦水。~o|医生=dokter@1:医生,让=menyuruh@2:让,喝=minum@3:喝,水=air@4:水,多=banyak@3:多|让 + orang + verba=menyuruh=让我;多 + verba=banyak melakukan=多喝|
HSK 2|Bolehkah saya mengajukan satu pertanyaan?|我可以~mo¦问你~po¦一个问题吗？~o|可以=boleh@1:可以,问=bertanya@2:问,问题=pertanyaan@3:问题|可以 + verba=boleh=可以;吗=partikel tanya=吗|
HSK 3|Begitu sampai rumah, saya akan menelepon kamu.|我一到家，~r¦就给你打电话。~po|到=tiba@1:到,家=rumah@1:家,打电话=menelepon@2:打电话,给=kepada@2:给|一...就...=begitu ... langsung=一~就;给 + orang + verba=给你打电话|
HSK 3|Dia sudah tinggal di sini sepuluh tahun.|他在这里~t¦住了~p¦十年了。~w|这里=sini@1:这里,住=tinggal@2:住,十年=sepuluh tahun@3:十年|...了...了=berlangsung sampai sekarang=住了~十年了;在 + tempat=在这里|
HSK 3|Film yang kami tonton semalam sangat bagus.|我们昨天晚上看的~rl¦那部电影~s¦非常好。~pp|电影=film@2:电影,看=menonton@1:看,昨天=kemarin@1:昨天,好=bagus@3:好,非常=sangat@3:非常|的=klausa relatif sebelum nomina=看的那部;部=penggolong film=那部|
HSK 3|Kalau butuh bantuan, kabari saja saya.|如果你需要帮助，~k¦就告诉我吧。~po|需要=butuh@1:需要,帮助=bantuan@1:帮助,告诉=memberi tahu@2:告诉|如果...就...=jika ... maka=如果~就;吧=saran lembut=吧|
HSK 4|Saya senang karena akhir pekan ini kami bisa beristirahat.|我很高兴，~so¦因为这个周末~r¦我们可以休息。~r|高兴=senang@1:高兴,周末=akhir pekan@2:周末,休息=beristirahat@3:休息,可以=bisa@3:可以|因为=karena=因为;很 + adjektiva=sangat=很高兴|
HSK 4|Dia bukan hanya pandai memasak, tetapi juga pandai bernyanyi.|她不但做饭做得好，~x¦而且唱歌也唱得好。~cl|做饭=memasak@1:做饭,唱歌=bernyanyi@2:唱歌,好=bagus@1:好|不但...而且...=bukan hanya ... tetapi juga=不但~而且;得=komplemen derajat=做得好~唱得好|
HSK 5|Kalau saja saya tahu lebih awal, saya pasti sudah memberitahumu.|如果我早点儿知道，~k¦我一定早就告诉你了。~po|知道=tahu@1:知道,早=awal@1:早,告诉=memberi tahu@2:告诉,一定=pasti@2:一定|如果=andai/jika=如果;早就...了=sudah sejak awal=早就~了|
HSK 4|Rapat ditunda karena banyak orang sakit.|因为很多人生病了，~r¦会议被推迟了。~so|会议=rapat@2:会议,推迟=menunda@2:推迟,很多=banyak@1:很多,生病=sakit@1:生病|因为=karena=因为;被=penanda pasif=被推迟|`,
de:`A2|Meskipun hujan, saya tetap pergi ke universitas.|Obwohl es regnet,~n¦gehe ich~so¦zur Universität.~tp|regnen=hujan@1:regnet~regnen~regn,gehen=pergi@2:gehe~gehen~geh~ging,Universität=universitas@3:universität~uni|obwohl=konjungsi konsesif: verba di akhir klausa=obwohl;inversi setelah anak kalimat=gehe ich;zu + Dativ=zur~zu der~zum|
A1|Setiap pagi saya minum kopi.|Ich trinke~so¦jeden Morgen~w¦Kaffee.~o|trinken=minum@1:trinke~trinken~trink,Morgen=pagi@2:morgen,Kaffee=kopi@3:kaffee|keterangan waktu Akkusativ=jeden Morgen=jeden morgen|Jeden Morgen trinke ich Kaffee.
A1|Kemarin saya menonton sebuah film.|Gestern~w¦habe ich~mo¦einen Film~o¦gesehen.~p|gestern=kemarin@1:gestern,sehen=melihat@4:gesehen~sehe~sah,Film=film@3:film~filme|Perfekt: haben + Partizip II=habe~gesehen;Akkusativ maskulin=einen=einen|
A2|Saya mau minum kopi karena saya lelah.|Ich möchte~mo¦einen Kaffee trinken,~po¦weil ich müde bin.~r|möchten=ingin@1:möchte~möchten~will~wollte,Kaffee=kopi@2:kaffee,trinken=minum@2:trinken,müde=lelah@3:müde|weil: verba di akhir klausa=bin;möchte + Infinitiv di akhir=trinken|
A1|Besok kami naik kereta ke Berlin.|Wir fahren~so¦morgen~w¦mit dem Zug~c¦nach Berlin.~tp|fahren=bepergian@1:fahren~fahr~fuhr,morgen=besok@2:morgen,Zug=kereta@3:zug|mit + Dativ=mit dem~mit;nach + kota=nach|
A2|Bisakah kamu membantuku?|Kannst du~mo¦mir~o¦bitte~a¦helfen?~p|können=bisa@1:kannst~kann~können,bitte=tolong@3:bitte,helfen=membantu@4:helfen~hilf|helfen + Dativ=mir|
A2|Kemarin saya mengunjungi nenekku karena dia berulang tahun.|Ich habe~so¦gestern~w¦meine Oma besucht,~o¦weil sie Geburtstag hatte.~r|Oma=nenek@3:oma,besuchen=mengunjungi@3:besucht~besuch,gestern=kemarin@2:gestern,Geburtstag=ulang tahun@4:geburtstag|weil: verba di akhir=hatte;Perfekt=habe~besucht|
A1|Anak itu bermain bola di kebun.|Das Kind~s¦spielt~p¦im Garten~t¦mit dem Ball.~c|Kind=anak@1:kind,spielen=bermain@2:spielt~spiel,Garten=kebun@3:garten,Ball=bola@4:ball|in + Dativ lokasi=im~in dem;mit + Dativ=mit dem|
B1|Kalau saya punya lebih banyak waktu, saya akan lebih sering berolahraga.|Wenn ich mehr Zeit hätte,~k¦würde ich~mo¦öfter~a¦Sport machen.~po|Zeit=waktu@1:zeit,öfter=lebih sering@3:öfter~öfters,Sport=olahraga@4:sport|Konjunktiv II=hätte;würde + Infinitiv=würde|
A2|Dia lupa mengunci pintu.|Er hat vergessen,~p¦die Tür~o¦abzuschließen.~p|vergessen=lupa@1:vergessen~vergisst,Tür=pintu@2:tür,abschließen=mengunci@3:abzuschließen~abschließen~abzuschliessen|zu-Infinitiv verba terpisah: ab + zu + schließen=abzuschließen~abzuschliessen|
B1|Buku yang kubeli kemarin sangat menegangkan.|Das Buch,~s¦das ich gestern gekauft habe,~rl¦ist sehr spannend.~adj|Buch=buku@1:buch,kaufen=membeli@2:gekauft~kaufe,spannend=menegangkan@3:spannend|Relativsatz: das + verba di akhir=das;Perfekt=gekauft|
A2|Saya tertarik pada musik dan bermain gitar.|Ich interessiere mich~so¦für Musik~b¦und spiele Gitarre.~po|interessieren=tertarik@1:interessiere~interessieren,Musik=musik@2:musik,Gitarre=gitar@3:gitarre,spielen=bermain@3:spiele~spielen|sich interessieren für + Akkusativ=für;kata ganti refleksif=mich|
A1|Stasiun ada di samping kantor pos.|Der Bahnhof~s¦ist~p¦neben der Post.~t|Bahnhof=stasiun@1:bahnhof,neben=di samping@3:neben,Post=kantor pos@3:post|neben + Dativ feminin=neben der|
A2|Malam ini saya harus tidur lebih awal.|Ich muss~mo¦heute Abend~w¦früh~a¦ins Bett gehen.~tpp|müssen=harus@1:muss~müssen,Abend=malam@2:abend,früh=awal@3:früh,Bett=tempat tidur@4:bett,gehen=pergi@4:gehen|ins = in das (arah, Akkusativ)=ins~in das;modal + Infinitiv di akhir=gehen|
B1|Dia bilang bahwa besok dia tidak punya waktu.|Er sagt,~so¦dass er morgen~q¦keine Zeit hat.~q|sagen=berkata@1:sagt~sagen,morgen=besok@2:morgen,Zeit=waktu@3:zeit|dass: verba di akhir=hat;keine = negasi kein=keine|
A2|Saudariku lebih tinggi daripada aku.|Meine Schwester~s¦ist~p¦größer~adj¦als ich.~m|Schwester=saudari@1:schwester,groß=tinggi@3:größer~gross~grösser|Komparativ -er + als=größer~als|
A1|Ayah saya bekerja di rumah sakit.|Mein Vater~s¦arbeitet~p¦im Krankenhaus.~t|Vater=ayah@1:vater,arbeiten=bekerja@2:arbeitet~arbeiten~arbeite,Krankenhaus=rumah sakit@3:krankenhaus|in + Dativ lokasi=im~in dem|
A2|Bulan depan kami pergi ke pantai.|Nächsten Monat~w¦fahren wir~so¦an den Strand.~tp|Monat=bulan@1:monat,fahren=pergi@2:fahren~fahr,Strand=pantai@3:strand|an + Akkusativ (arah)=an den|
A2|Dia membeli roti di toko dekat rumah.|Sie hat~so¦in dem Laden neben dem Haus~t¦Brot gekauft.~po|Laden=toko@2:laden~geschäft,Haus=rumah@2:haus,Brot=roti@3:brot,kaufen=membeli@3:gekauft~kaufe|Perfekt=hat~gekauft;neben + Dativ=neben dem|
A2|Tolong buka jendelanya karena di sini panas.|Mach bitte das Fenster auf,~po¦weil es hier heiß ist.~r|Fenster=jendela@1:fenster,aufmachen=membuka@1:auf~aufmachen~öffnen,heiß=panas@2:heiß~heiss|weil: verba di akhir=ist;perintah verba terpisah (mach … auf)=auf|
A2|Saya belum makan karena tidak lapar.|Ich habe noch nicht gegessen,~po¦weil ich keinen Hunger habe.~r|essen=makan@1:gegessen~essen,Hunger=lapar@2:hunger|noch nicht=belum=noch nicht;keinen=negasi kein (Akkusativ)=keinen|
B1|Setelah bekerja, dia pergi berenang bersama teman-temannya.|Nach der Arbeit~w¦geht er~so¦mit seinen Freunden~ac¦schwimmen.~p|Arbeit=pekerjaan@1:arbeit,gehen=pergi@2:geht~gehen,Freund=teman@3:freunden~freund,schwimmen=berenang@4:schwimmen|nach + Dativ=nach der;mit + Dativ jamak (-n)=freunden|
A1|Saya tinggal di kota kecil bersama keluarga saya.|Ich wohne~so¦in einer kleinen Stadt~t¦mit meiner Familie.~ac|wohnen=tinggal@1:wohne~wohnen,Stadt=kota@2:stadt,klein=kecil@2:kleinen~klein,Familie=keluarga@3:familie|in + Dativ=lokasi (wo?) memakai Dativ=in einer~in der;mit + Dativ=bersama + Dativ=mit meiner~mit der|
A1|Dia sedang membaca buku di perpustakaan.|Sie liest~so¦ein Buch~o¦in der Bibliothek.~t|lesen=membaca@1:liest~lesen,Buch=buku@2:buch,Bibliothek=perpustakaan@3:bibliothek|lesen=vokal berubah e→ie pada er/sie=liest;in + Dativ=lokasi memakai Dativ=in der|Sie liest in der Bibliothek ein Buch.
A1|Malam ini kami makan malam pukul tujuh.|Heute Abend~w¦essen wir~so¦um sieben Uhr~w¦zu Abend.~a|essen=makan@2:essen,Abend=malam@1:abend,sieben=tujuh@3:sieben|inversi=verba di posisi 2 setelah keterangan waktu=essen wir;zu Abend essen=makan malam=zu abend|
A1|Cuaca hari ini bagus, jadi kami jalan-jalan di taman.|Das Wetter ist heute schön,~x¦deshalb gehen wir~so¦im Park~t¦spazieren.~p|Wetter=cuaca@1:wetter,schön=bagus@1:schön,gehen=pergi@2:gehen,Park=taman@3:park,spazieren=jalan-jalan@4:spazieren|deshalb=inversi: verba tepat setelah deshalb=deshalb gehen wir;im=in + dem (lokasi)=im park~im|
A2|Setiap hari saya naik bus ke kantor.|Jeden Tag~w¦fahre ich~so¦mit dem Bus~c¦ins Büro.~tp|Tag=hari@1:tag,fahren=berkendara@2:fahre~fahren,Bus=bus@3:bus,Büro=kantor@4:büro|inversi=verba di posisi 2=fahre ich;mit + Dativ=alat transportasi=mit dem;in + Akkusativ=arah=ins~in das|
A2|Tadi malam saya tidur terlambat karena menonton pertandingan sepak bola.|Gestern Abend bin ich spät eingeschlafen,~w¦weil ich ein Fußballspiel~r¦geschaut habe.~p|Abend=malam@1:abend,einschlafen=tertidur@1:eingeschlafen,spät=terlambat@1:spät,Fußballspiel=pertandingan sepak bola@2:fußballspiel,schauen=menonton@3:geschaut|Perfekt dengan sein=einschlafen memakai sein=bin ich~eingeschlafen;weil=verba di akhir anak kalimat=geschaut habe|
A2|Tahukah kamu di mana toko buku itu?|Weißt du,~x¦wo die Buchhandlung~s¦ist?~p|wissen=tahu@1:weißt~wissen,Buchhandlung=toko buku@2:buchhandlung,wo=di mana@2:wo|wissen=du weißt (tanpa umlaut)=weißt du;wo=verba di akhir anak kalimat=die buchhandlung ist|
A2|Tahun depan dia ingin belajar di luar negeri.|Nächstes Jahr~w¦möchte sie~mo¦im Ausland~t¦studieren.~p|Jahr=tahun@1:jahr,möchten=ingin@2:möchte~möchten,Ausland=luar negeri@3:ausland,studieren=belajar kuliah@4:studieren|inversi=verba di posisi 2=möchte sie;modal=infinitif di akhir=studieren|
A2|Saya lebih suka teh daripada kopi.|Ich trinke~so¦lieber Tee~o¦als Kaffee.~m|trinken=minum@1:trinke~trinken,Tee=teh@2:tee,Kaffee=kopi@3:kaffee,lieber=lebih suka@2:lieber|lieber=komparatif dari gern=lieber;als=daripada=als kaffee~als|
A2|Kami menunggu bus selama dua puluh menit.|Wir haben~so¦zwanzig Minuten~w¦auf den Bus~o¦gewartet.~p|warten=menunggu@4:gewartet,Minute=menit@2:minuten,zwanzig=dua puluh@2:zwanzig,Bus=bus@3:bus|warten auf + Akkusativ=menunggu sesuatu=auf den;Perfekt=haben + Partizip II=haben~gewartet|
A2|Dokter menyuruh saya minum banyak air.|Der Arzt sagt mir,~so¦dass ich viel Wasser~r¦trinken soll.~p|Arzt=dokter@1:arzt,Wasser=air@2:wasser,viel=banyak@2:viel,trinken=minum@3:trinken|dass=verba di akhir anak kalimat=trinken soll;sollen=harus/disuruh=soll|
A2|Bolehkah saya bertanya sesuatu?|Darf ich~mo¦etwas fragen?~po|dürfen=boleh@1:darf~dürfen,etwas=sesuatu@2:etwas,fragen=bertanya@2:fragen|inversi=pertanyaan ya/tidak: verba di awal=darf ich;modal=infinitif di akhir=fragen|
B1|Saya akan meneleponmu begitu saya sampai di rumah.|Ich rufe dich an,~so¦sobald ich~r¦zu Hause ankomme.~p|anrufen=menelepon@1:rufe~anrufen,sobald=begitu@2:sobald,Hause=rumah@3:hause,ankommen=sampai@3:ankomme~ankommen|verba terpisah=prefiks an di akhir=rufe dich an;sobald=verba di akhir anak kalimat=ankomme|
B1|Dia sudah tinggal di sini selama sepuluh tahun.|Er wohnt~so¦schon seit zehn Jahren~w¦hier.~t|wohnen=tinggal@1:wohnt~wohnen,Jahr=tahun@2:jahren~jahr,zehn=sepuluh@2:zehn,hier=di sini@3:hier|seit + Dativ=durasi sampai sekarang + presens=seit zehn jahren;jamak Dativ=akhiran -n=jahren|
B1|Film yang kami tonton semalam sangat bagus.|Der Film,~s¦den wir gestern gesehen haben,~rl¦war sehr gut.~pp|Film=film@1:film,sehen=menonton@2:gesehen,gestern=kemarin@2:gestern,gut=bagus@3:gut|pronomina relatif=Akkusativ maskulin = den=den wir;anak kalimat relatif=verba di akhir=gesehen haben|
B1|Jika kamu butuh bantuan, kabari saja saya.|Wenn du Hilfe brauchst,~k¦sag mir einfach Bescheid.~po|Hilfe=bantuan@1:hilfe,brauchen=butuh@1:brauchst~brauchen,Bescheid=kabar@2:bescheid,einfach=saja@2:einfach|wenn=verba di akhir anak kalimat=hilfe brauchst;imperatif=sag mir=sag mir|
B1|Saya senang bahwa kami bisa beristirahat di akhir pekan.|Ich freue mich,~so¦dass wir am Wochenende~r¦uns ausruhen können.~p|freuen=senang@1:freue~freuen,Wochenende=akhir pekan@2:wochenende,ausruhen=beristirahat@3:ausruhen,können=bisa@3:können|refleksif=sich freuen: freue mich=freue mich;dass=verba di akhir=ausruhen können|
B1|Dia tidak hanya pandai memasak, tetapi juga pandai menyanyi.|Sie kann nicht nur gut kochen,~mo¦sondern auch gut singen.~cl|kochen=memasak@1:kochen,singen=menyanyi@2:singen,gut=baik pandai@1:gut|nicht nur ... sondern auch=tidak hanya ... tetapi juga=nicht nur~sondern auch;modal=infinitif di akhir=kann nicht nur gut kochen~kochen|
B2|Kalau saja saya tahu itu lebih awal, saya sudah memberitahumu.|Wenn ich das früher gewusst hätte,~k¦hätte ich es dir gesagt.~po|früher=lebih awal@1:früher,wissen=tahu@1:gewusst,sagen=mengatakan@2:gesagt|Konjunktiv II lampau=hätte + Partizip II=gewusst hätte;inversi di klausa utama=hätte ich es dir gesagt=hätte ich|
B1|Pertemuan itu ditunda karena banyak rekan kerja sakit.|Die Besprechung wurde verschoben,~so¦weil viele Kollegen~r¦krank sind.~r|Besprechung=pertemuan@1:besprechung,verschieben=menunda@1:verschoben,Kollege=rekan kerja@2:kollegen~kollege,krank=sakit@3:krank|Passiv lampau=wurde + Partizip II=wurde die~wurde verschoben;weil=verba di akhir=krank sind|`,
nl:`A2|Meskipun hujan, saya tetap pergi ke universitas.|Hoewel het regent,~n¦ga ik~so¦naar de universiteit.~tp|regenen=hujan@1:regent~regenen~regen,gaan=pergi@2:ga~gaan~gaat,universiteit=universitas@3:universiteit|hoewel: verba di akhir=regent;inversi: ga ik=ga ik|
A1|Setiap pagi saya minum kopi.|Ik drink~so¦elke ochtend~w¦koffie.~o|drinken=minum@1:drink~drinken,ochtend=pagi@2:ochtend~morgen,koffie=kopi@3:koffie|keterangan waktu=elke ochtend~elke morgen|Elke ochtend drink ik koffie.
A2|Kemarin saya menonton sebuah film.|Gisteren~w¦heb ik~so¦een film~o¦gezien.~p|gisteren=kemarin@1:gisteren,film=film@3:film,zien=melihat@4:gezien~zie~zag|voltooid tegenwoordige tijd: hebben + ge-…=heb~gezien|
A2|Saya mau minum kopi karena saya lelah.|Ik wil~mo¦een kopje koffie drinken,~po¦omdat ik moe ben.~r|willen=ingin@1:wil~willen,kopje=cangkir@2:kopje,koffie=kopi@2:koffie,moe=lelah@3:moe|omdat: verba di akhir=ben|
A1|Besok kami naik kereta ke Amsterdam.|We gaan~so¦morgen~w¦met de trein~c¦naar Amsterdam.~tp|gaan=pergi@1:gaan~gaat,morgen=besok@2:morgen,trein=kereta@3:trein|met = dengan / naik=met;naar + kota=naar|
A2|Bisakah kamu membantuku?|Kun je~mo¦me~o¦alsjeblieft~a¦helpen?~p|kunnen=bisa@1:kun~kan~kunt,alsjeblieft=tolong@3:alsjeblieft~alstublieft,helpen=membantu@4:helpen~help|infinitief di akhir=helpen|
A1|Anak itu bermain bola di kebun.|Het kind~s¦speelt~p¦in de tuin~t¦met de bal.~c|kind=anak@1:kind,spelen=bermain@2:speelt~spelen~speel,tuin=kebun@3:tuin,bal=bola@4:bal|met = dengan=met|
B1|Kalau saya punya lebih banyak waktu, saya akan lebih sering berolahraga.|Als ik meer tijd had,~k¦zou ik~mo¦vaker~a¦sporten.~p|tijd=waktu@1:tijd,vaker=lebih sering@3:vaker,sporten=berolahraga@4:sporten~sport|onvoltooid verleden voor pengandaian=had;zou + infinitief=zou|
A2|Saudariku lebih tinggi daripada aku.|Mijn zus~s¦is~p¦groter~adj¦dan ik.~m|zus=saudari@1:zus,groot=tinggi@3:groter~groot|vergrotende trap -er + dan=groter~dan|
B1|Dia bilang bahwa besok dia tidak punya waktu.|Hij zegt~so¦dat hij morgen~q¦geen tijd heeft.~q|zeggen=berkata@1:zegt~zeggen~zei,morgen=besok@2:morgen,tijd=waktu@3:tijd|dat: verba di akhir=heeft;geen = negasi=geen|
A2|Malam ini saya harus tidur lebih awal.|Ik moet~mo¦vanavond~w¦vroeg~a¦naar bed gaan.~tpp|moeten=harus@1:moet~moeten,vanavond=malam ini@2:vanavond,vroeg=awal@3:vroeg,bed=tempat tidur@4:bed,gaan=pergi@4:gaan|modal + infinitief di akhir=gaan|
A1|Stasiun ada di samping kantor pos.|Het station~s¦is~p¦naast het postkantoor.~t|station=stasiun@1:station,naast=di samping@3:naast,postkantoor=kantor pos@3:postkantoor|naast + objek = di samping=naast|
A2|Kemarin saya mengunjungi nenekku karena dia berulang tahun.|Ik heb~so¦gisteren~w¦mijn oma bezocht,~o¦want ze was jarig.~r|oma=nenek@3:oma,bezoeken=mengunjungi@3:bezocht~bezoek,jarig=berulang tahun@4:jarig|want = karena (urutan kata tidak berubah)=want;voltooid tegenwoordige tijd=heb~bezocht|
B1|Buku yang kubeli kemarin sangat menegangkan.|Het boek,~s¦dat ik gisteren heb gekocht,~rl¦is heel spannend.~adj|boek=buku@1:boek,kopen=membeli@2:gekocht~koop,spannend=menegangkan@3:spannend|betrekkelijke bijzin: dat + werkwoord achteraan=dat;voltooid deelwoord=gekocht|
A2|Dia lupa mengunci pintu.|Ze is vergeten~p¦de deur~o¦af te sluiten.~p|vergeten=lupa@1:vergeten~vergat,deur=pintu@2:deur,afsluiten=mengunci@3:afsluiten~af te sluiten|te + scheidbaar werkwoord: af te sluiten=af te sluiten|
A1|Saya suka musik dan bermain gitar.|Ik hou van muziek~po¦en speel gitaar.~po|houden=suka@1:hou~houd~houden,muziek=musik@1:muziek,gitaar=gitar@2:gitaar,spelen=bermain@2:speel~spelen|houden van + objek=hou van|
A1|Ayah saya bekerja di rumah sakit.|Mijn vader~s¦werkt~p¦in het ziekenhuis.~t|vader=ayah@1:vader,werken=bekerja@2:werkt~werken,ziekenhuis=rumah sakit@3:ziekenhuis|in = di (lokasi)=in het~in|
A2|Bulan depan kami pergi ke pantai.|Volgende maand~w¦gaan we~so¦naar het strand.~tp|maand=bulan@1:maand,gaan=pergi@2:gaan,strand=pantai@3:strand|naar = ke=naar|
A2|Dia membeli roti di toko dekat rumah.|Ze heeft~so¦in de winkel bij het huis~t¦brood gekocht.~po|winkel=toko@2:winkel,huis=rumah@2:huis,brood=roti@3:brood,kopen=membeli@3:gekocht~koop|voltooid tegenwoordige tijd=heeft~gekocht|
A2|Tolong buka jendelanya karena di sini panas.|Doe alsjeblieft het raam open,~po¦omdat het hier warm is.~r|raam=jendela@1:raam,openen=membuka@1:open~openen,warm=panas@2:warm|omdat: verba di akhir=is;scheidbaar werkwoord: doe … open=open|
A2|Saya belum makan karena tidak lapar.|Ik heb nog niet gegeten,~po¦omdat ik geen honger heb.~r|eten=makan@1:gegeten~eten,honger=lapar@2:honger|nog niet=belum=nog niet;geen=negasi=geen|
B1|Setelah bekerja, dia pergi berenang bersama teman-temannya.|Na het werk~w¦gaat hij~so¦met zijn vrienden~ac¦zwemmen.~p|werk=pekerjaan@1:werk,gaan=pergi@2:gaat,vriend=teman@3:vrienden~vriend,zwemmen=berenang@4:zwemmen|na = setelah=na;met = bersama=met|
A1|Saya tinggal di kota kecil bersama keluarga saya.|Ik woon~so¦in een kleine stad~t¦met mijn gezin.~ac|wonen=tinggal@1:woon~wonen,stad=kota@2:stad,klein=kecil@2:kleine~klein,gezin=keluarga@3:gezin|in=di (lokasi)=in een;bijvoeglijk naamwoord=klein + e di depan de-woord=kleine|
A1|Dia sedang membaca buku di perpustakaan.|Zij leest~so¦een boek~o¦in de bibliotheek.~t|lezen=membaca@1:leest~lezen,boek=buku@2:boek,bibliotheek=perpustakaan@3:bibliotheek|lezen=orang ketiga tunggal + t=leest;in de=di (lokasi)=in de|
A2|Malam ini kami makan malam pukul tujuh.|Vanavond~w¦dineren wij~so¦om zeven uur.~w|vanavond=malam ini@1:vanavond,dineren=makan malam@2:dineren,zeven=tujuh@3:zeven|inversi=verba di posisi 2=dineren wij;om + jam=pada pukul=om zeven uur|
A1|Cuaca hari ini bagus, jadi kami jalan-jalan di taman.|Het weer is vandaag mooi,~x¦daarom gaan we~so¦in het park wandelen.~tp|weer=cuaca@1:weer,mooi=bagus@1:mooi,park=taman@3:park,wandelen=jalan-jalan@3:wandelen|daarom=inversi: verba tepat setelah daarom=daarom gaan we;gaan + infinitif=pergi melakukan=wandelen|
A2|Setiap hari saya naik bus ke kantor.|Elke dag~w¦ga ik~so¦met de bus~c¦naar kantoor.~tp|dag=hari@1:dag,gaan=pergi@2:ga~gaan,bus=bus@3:bus,kantoor=kantor@4:kantoor|inversi=verba di posisi 2=ga ik;met=alat transportasi=met de bus|
A2|Tadi malam saya tidur terlambat karena menonton pertandingan sepak bola.|Gisteravond ben ik laat gaan slapen,~w¦omdat ik naar een voetbalwedstrijd~r¦heb gekeken.~p|gisteravond=tadi malam@1:gisteravond,laat=terlambat@1:laat,voetbalwedstrijd=pertandingan sepak bola@2:voetbalwedstrijd,kijken=menonton@3:gekeken|omdat=verba di akhir anak kalimat=heb gekeken;kijken naar=menonton sesuatu=naar een|
A2|Tahukah kamu di mana toko buku itu?|Weet je,~x¦waar de boekwinkel~s¦is?~p|weten=tahu@1:weet,boekwinkel=toko buku@2:boekwinkel,waar=di mana@2:waar|weten=weet je (tanpa t setelah inversi)=weet je;waar=verba di akhir anak kalimat=boekwinkel is|
A2|Tahun depan dia ingin belajar di luar negeri.|Volgend jaar~w¦wil zij~mo¦in het buitenland~t¦studeren.~p|jaar=tahun@1:jaar,willen=ingin@2:wil~willen,buitenland=luar negeri@3:buitenland,studeren=belajar kuliah@4:studeren|inversi=verba di posisi 2=wil zij;modal=infinitif di akhir=studeren|
A2|Saya lebih suka teh daripada kopi.|Ik drink~so¦liever thee~o¦dan koffie.~m|drinken=minum@1:drink~drinken,thee=teh@2:thee,koffie=kopi@3:koffie,liever=lebih suka@2:liever|liever=komparatif dari graag=liever;dan=daripada (perbandingan)=dan koffie|
A2|Kami menunggu bus selama dua puluh menit.|Wij hebben~so¦twintig minuten~w¦op de bus~o¦gewacht.~p|wachten=menunggu@4:gewacht,minuut=menit@2:minuten,twintig=dua puluh@2:twintig,bus=bus@3:bus|wachten op=menunggu sesuatu=op de;perfectum=hebben + voltooid deelwoord=gewacht|
A2|Dokter menyuruh saya minum banyak air.|De dokter zegt~so¦dat ik veel water~o¦moet drinken.~p|dokter=dokter@1:dokter,water=air@2:water,veel=banyak@2:veel,drinken=minum@3:drinken|dat=verba di akhir anak kalimat=moet drinken;moeten=harus/disuruh=moet|
A2|Bolehkah saya bertanya sesuatu?|Mag ik~mo¦iets vragen?~po|mogen=boleh@1:mag~mogen,iets=sesuatu@2:iets,vragen=bertanya@2:vragen|inversi=pertanyaan ya/tidak: verba di awal=mag ik;modal=infinitif di akhir=vragen|
B1|Saya akan meneleponmu begitu saya sampai di rumah.|Ik bel je op,~so¦zodra ik~r¦thuis aankom.~p|opbellen=menelepon@1:bel~opbellen,zodra=begitu@2:zodra,thuis=di rumah@3:thuis,aankomen=sampai@3:aankom~aankomen|scheidbaar=prefiks op di akhir=bel je op;zodra=verba di akhir anak kalimat=thuis aankom|
B1|Dia sudah tinggal di sini selama sepuluh tahun.|Hij woont~so¦al tien jaar~w¦hier.~t|wonen=tinggal@1:woont~wonen,jaar=tahun@2:jaar,tien=sepuluh@2:tien,hier=di sini@3:hier|al ... jaar + presens=durasi sampai sekarang=al tien jaar;wonen=orang ketiga + t=woont|
B1|Film yang kami tonton semalam sangat bagus.|De film,~s¦die wij gisteren hebben gezien,~rl¦was erg goed.~pp|film=film@1:film,zien=menonton@2:gezien,gisteren=kemarin@2:gisteren,goed=bagus@3:goed|die=pronomina relatif untuk de-woord=die wij;anak kalimat relatif=verba di akhir=hebben gezien|
B1|Jika kamu butuh bantuan, kabari saja saya.|Als je hulp nodig hebt,~k¦laat het me maar weten.~po|hulp=bantuan@1:hulp,nodig=perlu@1:nodig,weten=tahu@2:weten,maar=saja@2:maar|als=verba di akhir anak kalimat=nodig hebt;laten weten=memberi kabar=laat het me maar weten~laat|
B1|Saya senang bahwa kami bisa beristirahat di akhir pekan.|Ik ben blij,~so¦dat we in het weekend~r¦kunnen uitrusten.~p|blij=senang@1:blij,weekend=akhir pekan@2:weekend,uitrusten=beristirahat@3:uitrusten,kunnen=bisa@3:kunnen|dat=verba di akhir anak kalimat=kunnen uitrusten;in het weekend=pada akhir pekan=in het weekend|
B1|Dia tidak hanya pandai memasak, tetapi juga pandai menyanyi.|Zij kan niet alleen goed koken,~mo¦maar ook goed zingen.~cl|koken=memasak@1:koken,zingen=menyanyi@2:zingen,goed=pandai@1:goed|niet alleen ... maar ook=tidak hanya ... tetapi juga=niet alleen~maar ook;modal=infinitif di akhir=kan niet alleen goed koken~koken|
B2|Kalau saja saya tahu itu lebih awal, saya sudah memberitahumu.|Als ik dat eerder had geweten,~k¦had ik het je verteld.~po|eerder=lebih awal@1:eerder,weten=tahu@1:geweten,vertellen=memberitahu@2:verteld|pengandaian lampau=had + voltooid deelwoord=had geweten;inversi di klausa utama=had ik het je verteld=had ik|
B1|Rapat ditunda karena banyak orang sakit.|De vergadering is uitgesteld,~so¦omdat veel mensen~r¦ziek zijn.~r|vergadering=rapat@1:vergadering,uitstellen=menunda@1:uitgesteld,mensen=orang@2:mensen,ziek=sakit@3:ziek|pasif=zijn + voltooid deelwoord=is uitgesteld;omdat=verba di akhir=ziek zijn|`,
en:`A2|Although it was raining, I still went to the university.|Although it was raining,~n¦I still went~so¦to the university.~tp|rain=hujan@1:raining~rain~rained,go=pergi@2:went~go~goes,university=universitas@3:university,still=tetap@2:still|although = meskipun (tanpa "but")=although;past continuous: was raining=was raining~was rain|
A1|I drink coffee every morning.|I drink coffee~po¦every morning.~w|drink=minum@1:drink~drinks,coffee=kopi@1:coffee,morning=pagi@2:morning|every + singular noun=every morning|Every morning I drink coffee.
A1|Yesterday I watched a movie with my friends.|Yesterday~w¦I watched~so¦a movie~o¦with my friends.~ac|yesterday=kemarin@1:yesterday,watch=menonton@2:watched~watch,movie=film@3:movie~film,friend=teman@4:friends~friend|simple past -ed=watched;with = bersama=with|
A2|I want to drink coffee because I am tired.|I want to drink coffee~po¦because I am tired.~r|want=ingin@1:want~wants,coffee=kopi@1:coffee,tired=lelah@2:tired|want to + verb=want to;because + klausa=because|
A1|We are going to Amsterdam by train tomorrow.|We are going~so¦to Amsterdam~tp¦by train~c¦tomorrow.~w|train=kereta@3:train,tomorrow=besok@4:tomorrow,go=pergi@1:going~go|present continuous untuk rencana=are going;by + alat transportasi=by train|We are going to Amsterdam tomorrow by train.
A2|Could you help me, please?|Could you~mo¦help me,~po¦please?~a|help=membantu@2:help,please=tolong@3:please|could = permintaan sopan=could|
B1|If I had more time, I would exercise more often.|If I had more time,~k¦I would exercise~po¦more often.~a|time=waktu@1:time,exercise=berolahraga@2:exercise~work out,often=sering@3:often|second conditional: had + would=had~would|
A2|My sister is taller than me.|My sister~s¦is taller~adj¦than me.~m|sister=saudari@1:sister,tall=tinggi@2:taller~tall|comparative -er + than=taller~than|
B1|He says that he doesn't have time tomorrow.|He says~so¦that he doesn't have time~q¦tomorrow.~w|say=berkata@1:says~said~say,time=waktu@2:time,tomorrow=besok@3:tomorrow|negatif: doesn't + base verb=doesn't have~does not have|
A2|I have to go to bed early tonight.|I have to~mo¦go to bed~tpp¦early~a¦tonight.~w|bed=tempat tidur@2:bed,early=awal@3:early,tonight=malam ini@4:tonight|have to = keharusan=have to~must|
A1|The station is next to the post office.|The station~s¦is~p¦next to the post office.~t|station=stasiun@1:station,next to=di samping@3:next to,post office=kantor pos@3:post office|next to = di samping=next to|
A2|I visited my grandmother yesterday because it was her birthday.|I visited~so¦my grandmother~o¦yesterday~w¦because it was her birthday.~r|visit=mengunjungi@1:visited~visit,grandmother=nenek@2:grandmother~grandma,birthday=ulang tahun@4:birthday|simple past=visited;because + klausa=because|
B1|The book that I bought yesterday is very exciting.|The book~s¦that I bought yesterday~rl¦is very exciting.~adj|book=buku@1:book,buy=membeli@2:bought~buy,exciting=menegangkan@3:exciting~interesting|relative clause: that=that|
A2|She forgot to lock the door.|She forgot~so¦to lock~p¦the door.~o|forget=lupa@1:forgot~forget,lock=mengunci@2:lock,door=pintu@3:door|forget + to-infinitive=to lock|
A1|The child is playing in the garden with a ball.|The child~s¦is playing~p¦in the garden~t¦with a ball.~c|child=anak@1:child~kid,play=bermain@2:playing~plays~play,garden=kebun@3:garden,ball=bola@4:ball|present continuous=is playing|
A2|I have been learning English for two years.|I have been learning~so¦English~o¦for two years.~a|learn=belajar@1:learning~learn~learned,English=bahasa Inggris@2:english,year=tahun@3:years~year|present perfect continuous=have been learning~have been;for + durasi=for two years~for|
A1|Ayah saya bekerja di rumah sakit.|My father~s¦works~p¦at a hospital.~t|father=ayah@1:father,work=bekerja@2:works~work,hospital=rumah sakit@3:hospital|at + tempat kerja=at a hospital~at|
A2|Bulan depan kami akan pergi ke pantai.|Next month~w¦we are going~so¦to the beach.~tp|month=bulan@1:month,go=pergi@2:going~go,beach=pantai@3:beach|present continuous untuk rencana=are going|
A2|Dia membeli roti di toko dekat rumah.|She bought bread~po¦at the shop~t¦near her house.~t|buy=membeli@1:bought~buy,bread=roti@1:bread,shop=toko@2:shop~store,house=rumah@3:house~home|simple past=bought|
A2|Tolong buka jendelanya karena di sini panas.|Please open the window,~po¦because it is hot here.~r|open=membuka@1:open,window=jendela@1:window,hot=panas@2:hot|because + klausa=because;imperatif dengan please=please open|
A2|Saya belum makan karena tidak lapar.|I haven't eaten yet,~po¦because I am not hungry.~r|eat=makan@1:eaten~eat,hungry=lapar@2:hungry|present perfect + yet=haven't eaten~have not eaten;negasi be=am not hungry|
B1|Setelah bekerja, dia pergi berenang bersama teman-temannya.|After work,~w¦he goes swimming~po¦with his friends.~ac|work=pekerjaan@1:work,swim=berenang@2:swimming~swim,friend=teman@3:friends~friend|after + noun=after work;go + V-ing=goes swimming|
A1|Saya tinggal di kota kecil bersama keluarga saya.|I live~so¦in a small town~t¦with my family.~ac|live=tinggal@1:live,town=kota@2:town,small=kecil@2:small,family=keluarga@3:family|in + tempat=di (kota)=in a;with=bersama=with my|
A1|Dia sedang membaca buku di perpustakaan.|She is reading~so¦a book~o¦in the library.~t|read=membaca@1:reading~read,book=buku@2:book,library=perpustakaan@3:library|present continuous=is + V-ing=is reading;in the=di=in the|
A1|Malam ini kami makan malam pukul tujuh.|We have dinner~po¦at seven~w¦tonight.~w|dinner=makan malam@1:dinner,seven=tujuh@2:seven,tonight=malam ini@3:tonight|have dinner=bukan eat dinner=have dinner;at + jam=pukul=at seven|
A1|Cuaca hari ini bagus, jadi kami jalan-jalan di taman.|The weather is nice today,~x¦so we go for a walk~po¦in the park.~t|weather=cuaca@1:weather,nice=bagus@1:nice,walk=jalan-jalan@2:walk,park=taman@3:park|so=jadi (akibat)=so we;go for a walk=jalan-jalan=for a walk|
A2|Setiap hari saya naik bus ke kantor.|Every day~w¦I take the bus~po¦to the office.~tp|day=hari@1:day,take=naik@2:take,bus=bus@2:bus,office=kantor@3:office|take the bus=naik bus=take the bus;to=ke=to the|
A2|Tadi malam saya tidur terlambat karena menonton pertandingan sepak bola.|Last night I went to bed late~w¦because I was watching~r¦a football match.~o|night=malam@1:night,late=terlambat@1:late,watch=menonton@2:watching~watch,football=sepak bola@3:football,match=pertandingan@3:match|past simple=go → went=went to bed;past continuous=was + V-ing=was watching|
A2|Tahukah kamu di mana toko buku itu?|Do you know~x¦where the bookstore is?~q|know=tahu@1:know,where=di mana@2:where,bookstore=toko buku@2:bookstore|pertanyaan tak langsung=urutan kata biasa=where the bookstore is;do-support=do you know|
A2|Tahun depan dia ingin belajar di luar negeri.|Next year~w¦she wants~so¦to study~p¦abroad.~t|year=tahun@1:year,want=ingin@2:wants~want,study=belajar@3:study,abroad=luar negeri@4:abroad|want to=want + to + V dasar=to study;orang ketiga tunggal=akhiran -s=wants|
A2|Saya lebih suka teh daripada kopi.|I prefer tea~so¦to coffee.~m|prefer=lebih suka@1:prefer,tea=teh@1:tea,coffee=kopi@2:coffee|prefer A to B=lebih suka A daripada B=to coffee|
A2|Kami menunggu bus selama dua puluh menit.|We waited~so¦for the bus~o¦for twenty minutes.~w|wait=menunggu@1:waited~wait,bus=bus@2:bus,twenty=dua puluh@3:twenty,minute=menit@3:minutes~minute|wait for=menunggu sesuatu=for the;for + durasi=selama=for twenty|
A2|Dokter menyuruh saya minum banyak air.|The doctor told me~so¦to drink~po¦a lot of water.~o|doctor=dokter@1:doctor,tell=menyuruh@1:told,drink=minum@2:drink,water=air@3:water|tell someone to + V=menyuruh seseorang=told me to~to drink;a lot of=banyak=a lot of|
A2|Bolehkah saya bertanya sesuatu?|May I~mo¦ask you something?~po|may=boleh@1:may,ask=bertanya@2:ask,something=sesuatu@2:something|may I=permintaan izin sopan=may i;ask + orang=bertanya kepada=ask you|
B1|Saya akan meneleponmu begitu saya sampai di rumah.|I will call you~so¦as soon as~r¦I get home.~r|call=menelepon@1:call,soon=segera@2:soon,home=rumah@3:home,get=sampai@3:get|as soon as + presens=bukan will=as soon as i get~i get;will + V dasar=masa depan=will call|
B1|Dia sudah tinggal di sini selama sepuluh tahun.|He has lived here~so¦for ten years.~w|live=tinggal@1:lived,here=di sini@1:here,year=tahun@2:years~year,ten=sepuluh@2:ten|present perfect=has + past participle=has lived;for + durasi=selama=for ten|
B1|Film yang kami tonton semalam sangat bagus.|The movie~s¦that we watched last night~rl¦was really good.~pp|movie=film@1:movie,watch=menonton@2:watched,night=malam@2:night,good=bagus@3:good|that=pronomina relatif=that we;past simple=V-ed=watched|
B1|Jika kamu butuh bantuan, kabari saja saya.|If you need help,~k¦just let me know.~po|help=bantuan@1:help,need=butuh@1:need,know=tahu@2:know,just=saja@2:just|if + present simple=kondisi nyata=if you need;let me know=beri tahu saya=let me know|
B1|Saya senang bahwa kami bisa beristirahat akhir pekan ini.|I am happy~so¦that we can rest~r¦this weekend.~w|happy=senang@1:happy,rest=beristirahat@2:rest,weekend=akhir pekan@3:weekend,can=bisa@2:can|that-clause=that + subjek + verba=that we;can + V dasar=tanpa to=can rest|
B1|Dia tidak hanya pandai memasak, tetapi juga pandai menyanyi.|She can not only cook well,~so¦but also sing well.~cl|cook=memasak@1:cook,sing=menyanyi@2:sing,well=baik@1:well|not only ... but also=tidak hanya ... tetapi juga=not only~but also;can + V dasar=can not only cook~can|
B2|Kalau saja saya tahu itu lebih awal, saya sudah memberitahumu.|If I had known earlier,~k¦I would have told you.~po|know=tahu@1:known,early=awal@1:earlier,tell=memberitahu@2:told|conditional tipe 3=if + had + past participle=had known;would have + past participle=would have told|
B1|Rapat ditunda karena banyak orang sakit.|The meeting was postponed~so¦because many people~r¦are sick.~r|meeting=rapat@1:meeting,postpone=menunda@1:postponed,people=orang@2:people,sick=sakit@3:sick|passive past=was + past participle=was postponed;many + jamak=many people|`,
eo:`A2|Meskipun hujan, saya tetap pergi ke universitas.|Kvankam pluvas,~n¦mi tamen iras~so¦al la universitato.~tp|pluvi=hujan@1:pluvas~pluvi,iri=pergi@2:iras~iri,tamen=tetap@2:tamen,universitato=universitas@3:universitato|kvankam = meskipun=kvankam;akhiran -as = kala kini=pluvas~iras;al = ke (tanpa -n)=al|
A1|Setiap pagi saya minum kopi.|Mi trinkas~so¦kafon~o¦ĉiumatene.~w|trinki=minum@1:trinkas~trinki,kafo=kopi@2:kafon~kafo,mateno=pagi@3:ĉiumatene~matene|akusativo -n pada objek=kafon|
A1|Kemarin saya menonton film bersama teman-temanku.|Hieraŭ~w¦mi spektis~so¦filmon~o¦kun miaj amikoj.~ac|hieraŭ=kemarin@1:hieraŭ,spekti=menonton@2:spektis~spekti,filmo=film@3:filmon~filmo,amiko=teman@4:amikoj~amiko|akhiran -is = kala lampau=spektis;kun = bersama=kun;jamak -j=miaj amikoj|
A2|Saya mau minum kopi karena saya lelah.|Mi volas trinki kafon,~po¦ĉar mi estas laca.~r|voli=ingin@1:volas~voli,trinki=minum@1:trinki,kafo=kopi@1:kafon~kafo,laca=lelah@2:laca|ĉar = karena=ĉar;voli + infinitivo -i=trinki|
A1|Besok kami naik kereta ke Amsterdam.|Ni veturas~so¦morgaŭ~w¦per trajno~c¦al Amsterdamo.~tp|veturi=bepergian@1:veturas~veturi,morgaŭ=besok@2:morgaŭ,trajno=kereta@3:trajno|per = dengan (alat)=per;al = ke=al|
A2|Bisakah kamu membantuku?|Ĉu vi povas~mo¦helpi min,~po¦mi petas?~a|povi=bisa@1:povas~povi,helpi=membantu@2:helpi,peti=meminta@3:petas~peti|ĉu = partikel pertanyaan ya/tidak=ĉu;min = akusativo=min|
B1|Kalau saya punya lebih banyak waktu, saya akan lebih sering berolahraga.|Se mi havus pli da tempo,~k¦mi farus~so¦pli ofte~a¦sporton.~o|havi=punya@1:havus~havi,tempo=waktu@1:tempo,fari=melakukan@2:farus~fari,ofte=sering@3:ofte,sporto=olahraga@4:sporton~sporto|-us = kondisional=havus~farus;pli da = lebih banyak=pli da|
A2|Saudariku lebih tinggi daripada aku.|Mia fratino~s¦estas~p¦pli alta~adj¦ol mi.~m|fratino=saudari@1:fratino,alta=tinggi@3:alta|pli … ol = lebih … daripada=pli~ol|
B1|Dia bilang bahwa besok dia tidak punya waktu.|Li diras,~so¦ke li ne havas tempon~q¦morgaŭ.~w|diri=berkata@1:diras~diri,havi=punya@2:havas~havi,tempo=waktu@2:tempon~tempo,morgaŭ=besok@3:morgaŭ|ke = bahwa=ke;akusativo -n=tempon|
A2|Malam ini saya harus tidur lebih awal.|Mi devas~mo¦enlitiĝi~p¦frue~a¦ĉi-vespere.~w|devi=harus@1:devas~devi,frue=awal@3:frue,vespero=malam@4:vespere~ĉi-vespere|devi + infinitivo=enlitiĝi|
A1|Stasiun ada di samping kantor pos.|La stacidomo~s¦estas~p¦apud la poŝtoficejo.~t|stacidomo=stasiun@1:stacidomo,apud=di samping@3:apud,poŝtoficejo=kantor pos@3:poŝtoficejo|apud = di samping (tanpa -n)=apud|
A2|Kemarin saya mengunjungi nenekku karena dia berulang tahun.|Hieraŭ~w¦mi vizitis~so¦mian avinon,~o¦ĉar ŝi havis naskiĝtagon.~r|viziti=mengunjungi@2:vizitis~viziti,avino=nenek@3:avinon~avino,naskiĝtago=ulang tahun@4:naskiĝtagon~naskiĝtago|akusativo -n=avinon~naskiĝtagon;mian = posesif akusativo=mian|
B1|Buku yang kubeli kemarin sangat menarik.|La libro,~s¦kiun mi aĉetis hieraŭ,~rl¦estas tre interesa.~adj|libro=buku@1:libro,aĉeti=membeli@2:aĉetis~aĉeti,interesa=menarik@3:interesa|kiun = relatif akusativo=kiun|
A2|Dia lupa mengunci pintu.|Ŝi forgesis~so¦ŝlosi~p¦la pordon.~o|forgesi=lupa@1:forgesis~forgesi,ŝlosi=mengunci@2:ŝlosi,pordo=pintu@3:pordon~pordo|akusativo -n=pordon|
A1|Anak itu bermain bola di kebun.|La infano~s¦ludas~p¦en la ĝardeno~t¦per pilko.~c|infano=anak@1:infano,ludi=bermain@2:ludas~ludi,ĝardeno=kebun@3:ĝardeno,pilko=bola@4:pilko|en + lokasi tanpa -n=en la ĝardeno|
A2|Saya sudah belajar bahasa Esperanto dua tahun.|Mi lernas~so¦Esperanton~o¦jam du jarojn.~w|lerni=belajar@1:lernas~lerni,Esperanto=Esperanto@2:esperanton~esperanto,jaro=tahun@3:jarojn~jaro|akusativo -n=Esperanton~jarojn|
A1|Ayah saya bekerja di rumah sakit.|Mia patro~s¦laboras~p¦en hospitalo.~t|patro=ayah@1:patro,labori=bekerja@2:laboras~labori,hospitalo=rumah sakit@3:hospitalo|en + lokasi tanpa -n=en hospitalo~en
A2|Bulan depan kami akan pergi ke pantai.|Venontmonate~w¦ni iros~so¦al la plaĝo.~tp|monato=bulan@1:venontmonate~monate,iri=pergi@2:iros~iri,plaĝo=pantai@3:plaĝo|-os = kala depan=iros;al = ke=al|
A2|Dia membeli roti di toko dekat rumah.|Ŝi aĉetis panon~po¦en la vendejo~t¦proksime de la domo.~t|aĉeti=membeli@1:aĉetis~aĉeti,pano=roti@1:panon~pano,vendejo=toko@2:vendejo,domo=rumah@3:domo,proksime=dekat@3:proksime|-n akusativo=panon|
A2|Tolong buka jendelanya karena di sini panas.|Bonvolu malfermi la fenestron,~po¦ĉar ĉi tie estas varme.~r|malfermi=membuka@1:malfermi,fenestro=jendela@1:fenestron~fenestro,varma=panas@2:varme~varma|ĉar=karena=ĉar;-n akusativo=fenestron|
A2|Saya belum makan karena tidak lapar.|Mi ankoraŭ ne manĝis,~po¦ĉar mi ne malsatas.~r|manĝi=makan@1:manĝis~manĝi,malsati=lapar@2:malsatas~malsati|ankoraŭ ne=belum=ankoraŭ ne|
B1|Setelah bekerja, dia pergi berenang bersama teman-temannya.|Post la laboro~w¦li iras~so¦naĝi~p¦kun siaj amikoj.~ac|laboro=pekerjaan@1:laboro,iri=pergi@2:iras~iri,naĝi=berenang@3:naĝi,amiko=teman@4:amikoj~amiko|post = setelah=post;sia = posesif refleksif=siaj|
A1|Saya tinggal di kota kecil bersama keluarga saya.|Mi loĝas~so¦en malgranda urbo~t¦kun mia familio.~ac|loĝi=tinggal@1:loĝas~loĝi,urbo=kota@2:urbo,malgranda=kecil@2:malgranda,familio=keluarga@3:familio|en=di (lokasi tanpa -n)=en malgranda urbo~en;kun=bersama=kun mia|
A1|Dia sedang membaca buku di perpustakaan.|Ŝi legas~so¦libron~o¦en la biblioteko.~t|legi=membaca@1:legas~legi,libro=buku@2:libron~libro,biblioteko=perpustakaan@3:biblioteko|akuzativo=objek langsung berakhiran -n=libron;presens=akhiran -as=legas|
A1|Malam ini kami makan malam pukul tujuh.|Hodiaŭ vespere~w¦ni vespermanĝos~so¦je la sepa.~w|vespermanĝi=makan malam@2:vespermanĝos~vespermanĝi,vespero=malam@1:vespere,sepa=ketujuh@3:sepa|futuro=akhiran -os=vespermanĝos;je=pada (waktu)=je la sepa|
A1|Cuaca hari ini bagus, jadi kami jalan-jalan di taman.|La vetero hodiaŭ estas bela,~x¦tial ni promenas~so¦en la parko.~t|vetero=cuaca@1:vetero,bela=bagus@1:bela,promeni=jalan-jalan@2:promenas~promeni,parko=taman@3:parko|tial=jadi/karena itu=tial;presens=akhiran -as=promenas|
A2|Setiap hari saya naik bus ke kantor.|Ĉiutage~w¦mi veturas~so¦per buso~c¦al la oficejo.~tp|ĉiutage=setiap hari@1:ĉiutage,veturi=berkendara@2:veturas~veturi,buso=bus@3:buso,oficejo=kantor@4:oficejo|per=dengan (alat)=per buso;al=ke (tanpa -n)=al la oficejo|
A2|Tadi malam saya tidur terlambat karena menonton pertandingan sepak bola.|Hieraŭ vespere mi enlitiĝis malfrue,~w¦ĉar mi spektis~r¦futbalan matĉon.~o|hieraŭ=kemarin@1:hieraŭ,malfrue=terlambat@1:malfrue,spekti=menonton@2:spektis~spekti,futbala=sepak bola@3:futbalan~futbala,matĉo=pertandingan@3:matĉon~matĉo|preterito=akhiran -is=spektis;akuzativo=sifat dan nomina objek berakhiran -n=futbalan matĉon|
A2|Tahukah kamu di mana toko buku itu?|Ĉu vi scias,~x¦kie estas~p¦la librovendejo?~s|scii=tahu@1:scias~scii,kie=di mana@2:kie,librovendejo=toko buku@3:librovendejo|ĉu=partikel pertanyaan ya/tidak=ĉu;kie=di mana (lokasi tanpa -n)=kie estas|
A2|Tahun depan dia ingin belajar di luar negeri.|Venontjare~w¦ŝi volas~so¦studi~p¦eksterlande.~t|jaro=tahun@1:venontjare,voli=ingin@2:volas~voli,studi=belajar@3:studi,eksterlando=luar negeri@4:eksterlande|voli + infinitivo=infinitif berakhiran -i=volas studi;adverbo=akhiran -e=eksterlande~venontjare|
A2|Saya lebih suka teh daripada kopi.|Mi pli ŝatas~so¦teon~o¦ol kafon.~m|ŝati=suka@1:ŝatas~ŝati,teo=teh@2:teon~teo,kafo=kopi@3:kafon~kafo|pli ... ol=lebih ... daripada=pli ŝatas~ol;akuzativo=objek berakhiran -n=teon~kafon|
A2|Kami menunggu bus selama dua puluh menit.|Ni atendis~so¦la buson~o¦dum dudek minutoj.~w|atendi=menunggu@1:atendis~atendi,buso=bus@2:buson~buso,minuto=menit@3:minutoj~minuto,dudek=dua puluh@3:dudek|preterito=akhiran -is=atendis;dum=selama=dum dudek|
A2|Dokter menyuruh saya minum banyak air.|La kuracisto diris al mi,~so¦ke mi trinku~po¦multe da akvo.~o|kuracisto=dokter@1:kuracisto,trinki=minum@2:trinku~trinki,akvo=air@3:akvo,multe=banyak@3:multe|volitivo=ke + akhiran -u untuk perintah=ke mi trinku;multe da=banyak=multe da|
A2|Bolehkah saya bertanya sesuatu?|Ĉu mi rajtas~mo¦demandi ion?~po|rajti=boleh@1:rajtas~rajti,demandi=bertanya@2:demandi,io=sesuatu@2:ion~io|ĉu=partikel pertanyaan=ĉu mi;akuzativo=io menjadi ion=ion|
B1|Saya akan meneleponmu begitu saya sampai di rumah.|Mi telefonos al vi,~so¦tuj kiam mi~r¦alvenos hejmen.~p|telefoni=menelepon@1:telefonos~telefoni,tuj kiam=begitu@2:tuj kiam,hejmo=rumah@3:hejmen~hejmo,alveni=sampai@3:alvenos~alveni|futuro=akhiran -os=telefonos~alvenos;-n arah=hejmen tanpa preposisi=hejmen|
B1|Dia sudah tinggal di sini selama sepuluh tahun.|Li loĝas ĉi tie~so¦de dek jaroj.~w|loĝi=tinggal@1:loĝas~loĝi,ĉi tie=di sini@1:ĉi tie,jaro=tahun@2:jaroj~jaro,dek=sepuluh@2:dek|de + durasi=sejak/selama + presens=de dek jaroj;jamak=akhiran -j=jaroj|
B1|Film yang kami tonton semalam sangat bagus.|La filmo,~s¦kiun ni spektis hieraŭ,~rl¦estis tre bona.~pp|filmo=film@1:filmo,spekti=menonton@2:spektis,hieraŭ=kemarin@2:hieraŭ,bona=bagus@3:bona|kiun=pronomina relatif akuzativ=kiun ni;preterito=estis=estis|
B1|Jika kamu butuh bantuan, kabari saja saya.|Se vi bezonas helpon,~k¦simple sciigu min.~po|helpo=bantuan@1:helpon~helpo,bezoni=butuh@1:bezonas~bezoni,sciigi=memberi kabar@2:sciigu~sciigi,simple=saja@2:simple|se=jika=se vi;imperativo=akhiran -u=sciigu|
B1|Saya senang bahwa kami bisa beristirahat di akhir pekan.|Mi ĝojas,~so¦ke ni povas~r¦ripozi dum la semajnfino.~w|ĝoji=senang@1:ĝojas~ĝoji,povi=bisa@2:povas~povi,ripozi=beristirahat@3:ripozi,semajnfino=akhir pekan@3:semajnfino|ke=bahwa=ke ni;povi + infinitivo=povas ripozi|
B1|Dia tidak hanya pandai memasak, tetapi juga pandai menyanyi.|Ŝi povas ne nur bone kuiri,~mo¦sed ankaŭ bone kanti.~cl|kuiri=memasak@1:kuiri,kanti=menyanyi@2:kanti,bone=baik@1:bone|ne nur ... sed ankaŭ=tidak hanya ... tetapi juga=ne nur~sed ankaŭ;povi + infinitivo=bisa=povas|
B2|Kalau saja saya tahu itu lebih awal, saya sudah memberitahumu.|Se mi estus sciinta tion pli frue,~k¦mi estus dirinta ĝin al vi.~po|scii=tahu@1:sciinta,pli frue=lebih awal@1:pli frue,diri=mengatakan@2:dirinta|kondicionalo=akhiran -us=estus;participo aktiva lampau=akhiran -inta=sciinta~dirinta|
B1|Rapat ditunda karena banyak orang sakit.|La kunveno estis prokrastita,~so¦ĉar multaj homoj~r¦estas malsanaj.~r|kunveno=rapat@1:kunveno,prokrasti=menunda@1:prokrastita,homo=orang@2:homoj,malsana=sakit@3:malsanaj|pasiva participo=akhiran -ita=prokrastita;jamak=akhiran -j=multaj homoj~malsanaj|`};
/* ---- parser ---- */
const SCLV={zh:['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6'],ja:['N5','N4','N3','N2'],def:['A1','A2','B1','B2']};
const scSp=(l)=>l=='zh'||l=='ja';
const SCP={};
function scParse(l){if(SCP[l])return SCP[l];const out=[],join=scSp(l)?'':' ';
 (SCD[l]||'').split('\n').forEach((ln,i)=>{ln=ln.trim();if(!ln)return;const f=ln.split('|');if(f.length<5)return;
  const segs=f[2].split('¦').map(z=>{const a=z.split('~');return{t:a[0],r:SCROLE[a[1]]||a[1]||''}}),
   voc=(f[3]||'').split(',').filter(Boolean).map(z=>{const m=z.match(/^(.+?)=(.+?)@(\d+)(?::(.*))?$/);return m?{w:m[1],g:m[2],s:+m[3]-1,acc:(m[4]||m[1]).split('~').filter(Boolean)}:null}).filter(Boolean),
   gr=(f[4]||'').split(';').filter(Boolean).map(z=>{const a=z.split('=');return{lab:a[0],ex:a[1]||'',acc:(a[2]||'').split('~').filter(Boolean)}}),
   alt=(f[5]||'').split('¦').filter(Boolean),full=segs.map(s=>s.t).join(join);
  out.push({k:'sc|'+l+'|'+i,l,lv:f[0],tr:f[1],segs,voc,gr,alt,full,n:segs.length,md:segs.length<=3?'a':segs.length==4?'b':'c'})});
 return SCP[l]=out}
/* ---- statistik performa (terpisah dari SRS utama) ---- */
const scStat=l=>{if(!S.scs)S.scs={};return S.scs[l]||(S.scs[l]={n:0,ok:0,v:0,g:0,s:0,c:0,h:{v:0,g:0,s:0,a:0}})};
const scVoc=()=>S.scv||(S.scv={});
const scWeak=(l,w)=>{const z=scVoc()[w+'@'+l];return z&&z.a?1-z.o/z.a:.5};
/* ---- pengaturan -> pilihan clue ---- */
const scClamp=(v,a,b)=>Math.max(a,Math.min(b,isFinite(+v)?+v:0));
const scK=(N,vp)=>vp=='one'?Math.min(1,N):Math.round(N*scClamp(vp,0,100)/100);
function scPlan(it,o,sh){const N=it.voc.length,k=scK(N,o.vp),idx=it.voc.map((_,i)=>i);
 const ord=idx.map(i=>({i,r:scWeak(it.l,it.voc[i].w)+Math.random()*.6})).sort((a,b)=>b.r-a.r).map(z=>z.i),pick=ord.slice(0,k);
 let nin=0;if(k){nin=o.vpl=='in'?k:o.vpl=='se'?0:Math.round(k*scClamp(o.vin,0,100)/100)}
 const sp=sh(pick.slice()),inl=new Set(sp.slice(0,nin)),sep=sp.slice(nin);
 const ns=it.segs.length,ks=Math.max(1,Math.min(ns,Math.round(ns*scClamp(o.shp==null?100:o.shp,1,100)/100))),lab=new Set(sh(it.segs.map((_,i)=>i)).slice(0,ks));
 return{inl,sep:sh(sep),extra:ord.filter(i=>!pick.includes(i)),lab}}
/* ---- penilaian ---- */
const scNorm=(s,l)=>scSp(l)?srShNorm(s,l):' '+srShNorm(s,l)+' ';
function scHas(tr,acc,l){const a=srShNorm(acc,l);if(!a)return false;if(scSp(l))return tr.includes(a);
 const T=tr.trim().split(' '),A=a.split(' ');if(A.length>1)return(' '+T.join(' ')+' ').includes(' '+a+' ');
 return T.some(w=>{const e=srShEq(w,a,l);return e>=.5||(a.length>=5&&w.length>=a.length-1&&w.startsWith(a.slice(0,Math.max(4,a.length-2))))})}
function scJudge(it,alts,o){const l=it.l,thr=+o.thr||75;let best={sim:0,alt:'',ref:it.full,main:true};
 for(const a of alts){for(const r of[it.full].concat(it.alt)){const s=srSim(r,a,l);if(s>best.sim)best={sim:s,alt:a,ref:r,main:r===it.full}}}
 const heard=best.alt||alts[0]||'',tr=srShNorm(heard,l);
 const vf=it.voc.map(v=>({v,ok:v.acc.some(a=>scHas(tr,a,l))}));
 const gc=it.gr.filter(g=>g.acc.length).map(g=>({g,ok:g.acc.some(a=>scHas(tr,a,l))}));
 const d=srDiff(it.full,heard,l),cj=scSp(l);let pos=0;const sc=it.segs.map(s=>{const n=cj?Array.from(s.t).length:s.t.split(/\s+/).filter(Boolean).length,ps=d.parts.slice(pos,pos+n);pos+=n;
  const m=ps.filter(p=>p.s==1).length,den=ps.filter(p=>p.s!=2).length;return{s,cov:den?m/den:1}});
 const cov=sc.reduce((a,z)=>a+z.cov,0)/sc.length*100,st=best.main?cov:Math.max(cov,best.sim*.95),vo=vf.length?vf.filter(z=>z.ok).length/vf.length*100:100,gr=gc.length?gc.filter(z=>z.ok).length/gc.length*100:null,cm=best.sim;
 const W={v:30,g:gr==null?0:25,s:25,c:20},tw=W.v+W.g+W.s+W.c,tot=Math.round((vo*W.v+(gr||0)*W.g+st*W.s+cm*W.c)/tw);
 return{heard,tot,vo:Math.round(vo),gr:gr==null?null:Math.round(gr),st:Math.round(st),cm:Math.round(cm),vf,gc,sc,thr,ok:tot>=thr&&cm>=50,main:best.main}}
function scLog(it,r,q){if(gxFree)return;const st=scStat(it.l);st.n++;if(r.ok)st.ok++;st.v+=r.vo;st.g+=r.gr==null?0:r.gr;st.s+=r.st;st.c+=r.cm;
 const h=q.help;st.h.v+=h.v?1:0;st.h.g+=h.g?1:0;st.h.s+=h.s?1:0;st.h.a+=h.a?1:0;
 for(const z of r.vf){const e=scVoc()[z.v.w+'@'+it.l]||(scVoc()[z.v.w+'@'+it.l]={a:0,o:0});e.a++;if(z.ok)e.o++}}
/* ---- tampilan kerangka ---- */
const scPunc=t=>(t.match(/[、。，．,.?!？！…]+$/)||[''])[0];
/* v7.102.0: kelas kata kosakata dari kamus (D.C): V=verba (garis MERAH), N=nomina (garis KUNING), lainnya netral */
const SCPOS={};
function scPos(l,w){let m=SCPOS[l];if(!m){m=SCPOS[l]=new Map();const rx=/^(?:der|die|das|ein|eine|de|het|een|the|a|an|to|sich)\s+/i;
 for(const pass of[0,1])for(const c of D.C){const a=c[3]&&c[3][l];if(!a)continue;const t=c[1],vn=t=='V'||t=='N';if(vn==!!pass)continue;for(const z of a){const k=String(z[0]).replace(rx,'').toLowerCase();if(k&&!m.has(k))m.set(k,vn?t:'O')}}}
 const k=String(w).toLowerCase(),r=m.get(k);if(r)return r;if(l=='eo'){if(/i$/.test(k))return'V';if(/o$/.test(k))return'N'}return'X'}
const scPc=p=>p=='V'?'v':p=='N'?'n':'x';
const scChip=(v,l)=>`<span class="scv scp-${scPc(l?scPos(l,v.w):'X')}">${esc(v.w)}<small>${esc(v.g)}</small></span>`;
/* token tiap segmen: SATU token = SATU kosakata (garis). Kosakata yang dikenali dicari di teks segmen (bentuk terkonjugasi/acc); sisa teks = token fungsi (garis netral) */
function scToks(it,i){const l=it.l,cj=scSp(l),s=it.segs[i].t,pn=scPunc(s),body=pn?s.slice(0,s.length-pn.length):s,low=body.toLowerCase(),L=/\p{L}/u,sp0=[];
 const vs=it.voc.map((v,j)=>({v,j})).filter(z=>z.v.s==i);
 for(const z of vs){const fs=z.v.acc.concat([z.v.w]).filter(Boolean).map(f=>f.toLowerCase()).sort((a,b)=>b.length-a.length);let hit=null;
  for(const f of fs){let p=0,ix;while(!hit&&(ix=low.indexOf(f,p))>=0){const e=ix+f.length;p=ix+1;
    if(!cj&&((ix>0&&L.test(low[ix-1]))||(e<low.length&&L.test(low[e]))))continue;
    if(sp0.some(x=>ix<x.e&&e>x.a))continue;hit={a:ix,e,j:z.j}}if(hit)break}
  if(hit)sp0.push(hit)}
 sp0.sort((x,y)=>x.a-y.a);const out=[];let pos=0;
 const gap=t=>{if(!cj)t.split(/\s+/).forEach(w=>{w=w.replace(/^[、。，．,.?!？！…;:]+|[、。，．,.?!？！…;:]+$/g,'');if(w)out.push({j:-1,t:w})});else{const w=t.replace(/[、。，．,.?!？！…\s]+/g,'');if(w)out.push({j:-1,t:w})}};
 for(const x of sp0){gap(body.slice(pos,x.a));out.push({j:x.j,t:body.slice(x.a,x.e)});pos=x.e}
 gap(body.slice(pos));
 for(const z of vs)if(!sp0.some(x=>x.j==z.j))out.push({j:z.j,t:z.v.w});/* kosakata yang bentuknya tak ketemu di teks: tetap satu garis */
 if(!out.length)out.push({j:-1,t:body});
 return{toks:out,pn}}
function scFrame(q){const it=q.it,l=it.l,nat=`<div class=scn>${esc(q.it.tr)}</div>`,P=q.plan,H=q.help,ex=H.v|0,vis=new Set(P.inl);for(let i=0;i<ex;i++)if(P.extra[i]!=null){if(!(q.o.vpl=='se'))vis.add(P.extra[i]);}
 const bank=P.sep.slice();if(q.o.vpl=='se'||q.o.vpl=='mx')for(let i=0;i<ex;i++)if(P.extra[i]!=null&&q.o.vpl=='se')bank.push(P.extra[i]);
 const sg=it.segs.map((s,i)=>{const T=scToks(it,i),w=T.toks.map(t=>{const v=t.j>=0?it.voc[t.j]:null,c=v?scPc(scPos(l,v.w)):'x';
   return v&&vis.has(t.j)?`<span class="scw scp-${c}" data-w="${esc(v.w)}">${esc(v.w)}<small>${esc(v.g)}</small></span>`:`<span class="scw scln scp-${c}"${v?' data-h=1':''}>＿＿＿</span>`}).join('');
  return `<span class=scs><b class=scnum>${i+1}</b>${w}${T.pn?`<span class=scpn>${esc(T.pn)}</span>`:''}</span>`}).join('');
 const key=it.segs.map((s,i)=>{const lb=P.lab.has(i)||H.s?esc(s.r):'';return lb?`<li><b>${i+1}.</b> <span class=sckl>${lb}</span></li>`:''}).join('');
 let h=nat+`<div class=scf>${sg}</div>`+(key?`<ol class=sck>${key}</ol>`:'')+`<div class=sclg><small>1 garis = 1 kosakata · <i class="scsw scp-v"></i> verba · <i class="scsw scp-n"></i> nomina</small></div>`;
 if(bank.length)h+=`<div class=scbank><small>Bank kosakata (posisi tidak ditunjukkan)</small><div>${bank.map(j=>scChip(it.voc[j],l)).join('')}</div></div>`;
 if(q.o.gh!='0'||H.g)h+=`<div class=scg><small>Petunjuk grammar</small><ul>${it.gr.map(g=>`<li><b>${esc(g.lab)}</b>${g.ex?' — '+esc(g.ex):''}</li>`).join('')||'<li>—</li>'}</ul></div>`;
 if(H.a)h+=`<div class=scans><small>Contoh jawaban</small><div>${esc(it.full)}</div>${it.alt.map(a=>`<div>${esc(a)}</div>`).join('')}</div>`;
 const nx=P.extra.length-ex;
 h+=`<div class=scrow>${nx>0&&q.o.vp!=100?`<button class=chip data-a=ggxvhv>🔤 +Kosakata (${nx})</button>`:''}${q.o.gh=='0'&&!H.g?`<button class=chip data-a=ggxvhg>📘 Grammar</button>`:''}${!H.s&&P.lab.size<it.segs.length?`<button class=chip data-a=ggxvhs>🧩 Semua label struktur</button>`:''}${!H.a?`<button class=chip data-a=ggxvha>👁 Contoh jawaban</button>`:''}</div>`;
 return h}
function scMake(c){const l=c.l,o=GXO('scl_'+l),it=scParse(l).find(z=>z.k==c.k.replace(/^sc\|/,'sc|'));if(!it)return null;
 const q={L:l,dir:'B',kind:'sc',noBig:true,cell:'Speaking Cloze · '+it.lv,show:it.tr,say:it.full,words:it.full,it,o,plan:scPlan(it,o,gxShuf),help:{v:0,g:0,s:0,a:0},ph:'Ketik kalimat lengkap dalam bahasa target',
  key:{main:it.full,sub:it.tr,tip:'Kerangka dibuat dari segmen linguistik bahasa target, bukan dari jumlah kata.'}};
 Object.defineProperty(q,'html',{get(){return scFrame(q)}});
 q.act=(a)=>{if(gxRes)return false;const H=q.help;if(a=='ggxvhv'){H.v=(H.v|0)+1;return true}if(a=='ggxvhg'){H.g=1;return true}if(a=='ggxvhs'){H.s=1;return true}if(a=='ggxvha'){H.a=1;return true}return false};
 q.judge=(al,h)=>{if(h=='self')return{ok:al[0]=='ok',got:{self:1}};const r=scJudge(it,al,o);r.ok=r.ok&&!q.help.a;r.help=Object.assign({},q.help);scLog(it,r,q);return{ok:r.ok,got:r}};
 q.resHtml=r=>{const g=r.got;if(!g||g.self)return `<div class=btns><button class=chip data-a=ggxvagain>🔁 Coba lagi (latihan bebas)</button></div>`;
  const bar=(n,v)=>v==null?`<div class=scbr><span>${n}</span><em>tidak dapat dicek otomatis</em></div>`:`<div class=scbr><span>${n}</span><i style="--w:${v}%"></i><b>${v}</b></div>`;
  let h=`<div class=scres><div class=scsum>Skor <b>${g.tot}</b>/100 <small>(lulus ≥ ${g.thr})</small>${q.help.a?' · contoh jawaban dibuka → dihitung belum lulus':''}</div>${bar('Kosakata',g.vo)}${bar('Grammar',g.gr)}${bar('Struktur kalimat',g.st)}${bar('Kelengkapan makna',g.cm)}`;
  h+=`<div class=scseg>${g.sc.map(z=>`<span class="${z.cov>=.8?'shk':'shm'}">${esc(z.s.t)}</span>`).join(scSp(q.L)?'':' ')}</div>`;
  const mv=g.vf.filter(z=>!z.ok).map(z=>`${z.v.w} (${z.v.g})`),mg=g.gc.filter(z=>!z.ok);
  if(mv.length)h+=`<div class=scmis><b>Kosakata terlewat / belum terdengar:</b> ${esc(mv.join(', '))}</div>`;
  if(mg.length)h+=`<div class=scmis><b>Grammar yang perlu diperbaiki:</b><ul>${mg.map(z=>`<li>${esc(z.g.lab)}${z.g.ex?' — '+esc(z.g.ex):''}</li>`).join('')}</ul></div>`;
  const bs=g.sc.filter(z=>z.cov<.6);if(bs.length)h+=`<div class=scmis><b>Susunan / bagian kalimat:</b> ${bs.map(z=>esc((z.s.r||'bagian')+': '+z.s.t)).join(' · ')}</div>`;
  h+=`<div class=scmis><b>Contoh jawaban:</b> ${esc(q.it.full)}${q.it.alt.map(a=>'<br>'+esc(a)).join('')}</div><small>Transkrip berasal dari pengenal suara; ini bukan penilaian pelafalan, dan variasi kalimat yang benar tetapi tak terdaftar mungkin belum dikenali.</small></div><div class=btns><button class=chip data-a=ggxvagain>🔁 Coba lagi (latihan bebas)</button></div>`;
  return h};
 return q}
/* ---- pengaturan & preset ---- */
const SCPRE={mudah:{vp:100,vpl:'in',vin:100,gh:'1',shp:100},menengah:{vp:50,vpl:'mx',vin:50,gh:'1',shp:75},sulit:{vp:'one',vpl:'se',vin:0,gh:'0',shp:50},expert:{vp:0,vpl:'se',vin:0,gh:'0',shp:25}};
function scExtra(g,o){const ch=(f,lab,list)=>`<small>${lab}</small><div class=chips>${list.map(z=>`<button class="chip${String(o[f])==String(z[0])?' on':''}" data-a=ggxvset data-v=${f} data-k="${esc(z[0])}">${z[1]}</button>`).join('')}</div>`,
  num=(f,lab,min)=>`<label class=fcl><span>${lab}</span><input type=number inputmode=numeric data-i=gg_x:${g}:${f} value="${o[f]=='one'?'':o[f]}" min=${min} max=100></label>`;
 return `<small>Preset kesulitan (tiap nilai tetap bisa diubah manual)</small><div class=chips>${[['mudah','Mudah'],['menengah','Menengah'],['sulit','Sulit'],['expert','Expert']].map(z=>`<button class=chip data-a=ggxvpre data-v=${z[0]}>${z[1]}</button>`).join('')}</div>`+
  ch('vp','Jumlah petunjuk kosakata',[[0,'Tanpa clue'],['one','Satu saja'],[25,'25%'],[50,'50%'],[75,'75%'],[100,'Semua']])+num('vp','…atau persentase bebas (0–100)',0)+
  ch('vpl','Penempatan petunjuk kosakata',[['in','Inline'],['se','Separate'],['mx','Mixed']])+(o.vpl=='mx'?ch('vin','Proporsi inline (mixed)',[[25,'25%'],[50,'50%'],[75,'75%'],[100,'100%']])+num('vin','…atau persentase inline bebas',0):'')+
  ch('gh','Petunjuk grammar',[['1','Aktif'],['0','Nonaktif']])+
  ch('shp','Petunjuk struktur kalimat (selalu aktif; persentase segmen berlabel)',[[25,'25%'],[50,'50%'],[75,'75%'],[100,'100%']])+num('shp','…atau persentase bebas (1–100)',1)+
  ch('thr','Ambang lulus',[[65,'Longgar'],[75,'Sedang'],[85,'Ketat']])+
  `<small>Jumlah clue dipilih dulu (utamakan kosakata yang lemah), baru dibagi inline/separate. Bantuan yang dipakai dicatat di statistik.</small>`}
const scLvOf=c=>c.lv;
VGLG.forEach(l=>{VG['scl_'+l]={lg:l,pre:'sc|'+l+'|',modes:SCM,noDir:true,extra:scExtra,lvl:(SCLV[l]||SCLV.def).filter(z=>scParse(l).some(x=>x.lv==z)),
 def:{n:6,r:200,modes:['a','b','c'],dir:'B',inp:'v',vp:50,vpl:'mx',vin:50,gh:'1',shp:100,thr:75},
 empty:()=>'Tidak ada kalimat untuk pilihan ini. Ubah level atau panjang kalimat.',
 preset:(g,id)=>{const o=GXO(g);Object.assign(o,SCPRE[id]||{})},
 cells:o=>scParse(l).filter(z=>(o.modes||[]).includes(z.md)).map(z=>({k:z.k,l,lv:z.lv})),make:c=>scMake(c)};
 GXL.push({id:'scl_'+l,ic:'💬',t:'Speaking Cloze — '+VGLN[l],d:'Terjemahkan kalimat Indonesia ke '+VGLN[l]+' secara lisan dengan kerangka segmen. Clue kosakata & struktur berpersen, petunjuk grammar, bantuan bertahap. Skor kosakata · grammar · struktur · kelengkapan (bukan pelafalan).',tag:l.toUpperCase(),lg:l})});
;
/* ===== gamedata11.js ===== */
/* Korpus Shadowing bawaan (v7.79.2): 'level|kalimat|arti Indonesia' per bahasa. Sumber 'b' (Bawaan) di game shd_<lang>; digabung di shPool (gamedata8.js). */
const SHB={
ja:`N5|おはようございます。今日はいい天気ですね。|Selamat pagi. Cuacanya bagus ya hari ini.
N5|私の名前はたなかです。よろしくお願いします。|Nama saya Tanaka. Mohon bantuannya.
N5|毎日七時に起きて、朝ごはんを食べます。|Setiap hari saya bangun jam tujuh lalu sarapan.
N5|これはいくらですか。|Ini harganya berapa?
N5|駅はどこにありますか。|Stasiun ada di mana?
N5|昨日、友達と映画を見ました。|Kemarin saya menonton film dengan teman.
N5|私は日本語を勉強しています。|Saya sedang belajar bahasa Jepang.
N5|すみません、水をください。|Permisi, tolong beri saya air.
N5|土曜日に家族と買い物に行きます。|Hari Sabtu saya pergi belanja bersama keluarga.
N5|この店のラーメンはとてもおいしいです。|Ramen di toko ini sangat enak.
N5|電車で会社に行きます。|Saya pergi ke kantor naik kereta.
N5|あしたは雨が降るでしょう。|Besok mungkin akan hujan.
N5|私は犬と猫が好きです。|Saya suka anjing dan kucing.
N5|もう一度言ってください。|Tolong katakan sekali lagi.
N5|トイレはあちらです。|Toilet ada di sebelah sana.
N4|時間があれば、一緒に食事をしませんか。|Kalau ada waktu, maukah makan bersama?
N4|日本に行ったことがありますか。|Pernahkah Anda pergi ke Jepang?
N4|疲れたので、早く寝ます。|Karena lelah, saya akan tidur lebih awal.
N4|この本は友達に借りたものです。|Buku ini saya pinjam dari teman.
N4|窓を開けてもいいですか。|Bolehkah saya membuka jendela?
N4|電話をかける前に、住所を確認してください。|Sebelum menelepon, tolong periksa alamatnya.
N4|彼は毎朝ジョギングをするそうです。|Katanya dia joging setiap pagi.
N4|雨が降りそうですから、傘を持って行きましょう。|Sepertinya akan hujan, ayo bawa payung.
N4|日本語で手紙を書けるようになりたいです。|Saya ingin bisa menulis surat dalam bahasa Jepang.
N4|先生に質問されて、少し緊張しました。|Ditanya guru, saya jadi sedikit gugup.
N4|子供のころ、よく川で遊びました。|Waktu kecil, saya sering bermain di sungai.
N4|この薬は食事の後で飲んでください。|Minumlah obat ini setelah makan.
N4|電車が遅れたせいで、会議に間に合いませんでした。|Gara-gara kereta terlambat, saya tidak sempat ke rapat.
N4|兄は車を運転することができます。|Kakak saya bisa mengemudikan mobil.
N3|もし時間があったら、京都に行ってみたいです。|Kalau ada waktu, saya ingin mencoba pergi ke Kyoto.
N3|彼が来るかどうか、まだわかりません。|Belum tahu apakah dia akan datang atau tidak.
N3|この問題は思ったより難しかったです。|Soal ini lebih sulit dari yang saya kira.
N3|忙しいにもかかわらず、手伝ってくれました。|Meskipun sibuk, dia tetap membantu saya.
N3|健康のために、毎日歩くようにしています。|Demi kesehatan, saya berusaha berjalan setiap hari.
N3|友達に宿題を手伝ってもらいました。|Saya dibantu teman mengerjakan PR.
N3|説明を聞いても、よく理解できませんでした。|Meski sudah mendengar penjelasan, saya tidak begitu paham.
N3|あの店は安いうえに、サービスもいいです。|Toko itu murah, dan pelayanannya juga bagus.
N3|試験に合格するために、毎晩勉強しています。|Agar lulus ujian, saya belajar setiap malam.
N2|この計画を実行に移すには、もう少し時間が必要です。|Untuk melaksanakan rencana ini, diperlukan sedikit lebih banyak waktu.
N5|私には姉が二人います。|Saya punya dua saudara perempuan.
N5|お仕事は何ですか。|Apa pekerjaanmu?
N5|私たちは大きい町に住んでいます。|Kami tinggal di kota besar.
N5|もう少しゆっくり話していただけませんか。|Bisakah Anda berbicara lebih pelan?
N5|お茶を一杯お願いします。|Saya mau secangkir teh, tolong.
N5|お手洗いはどこですか。|Di mana kamar mandinya?
N5|今日は月曜日です。|Hari ini hari Senin.
N5|子どもたちは公園で遊んでいます。|Anak-anak bermain di taman.
N5|わかりません。|Saya tidak mengerti.
N5|また明日。|Sampai jumpa besok!
N5|私はたいてい自転車で学校に行きます。|Saya biasanya naik sepeda ke sekolah.
N5|このかばんを運ぶのを手伝ってくれませんか。|Bisakah kamu membantuku membawa tas ini?
N5|昨日、かさを持ってくるのを忘れました。|Kemarin saya lupa membawa payung.
N5|来月、私たちは休暇に出かけます。|Kami akan pergi berlibur bulan depan.
N5|そのレストランは夜中まで開いています。|Restoran itu buka sampai tengah malam.
N5|母へのプレゼントを探しています。|Saya sedang mencari hadiah untuk ibuku.
N5|彼は病気なので、家にいます。|Dia sakit, jadi dia tinggal di rumah.
N5|空港までどのくらいかかりますか。|Berapa lama perjalanan ke bandara?
N4|冬より夏のほうが好きです。|Saya lebih suka musim panas daripada musim dingin.
N4|ここに住所を書いてください。|Tolong tulis alamat Anda di sini.
N4|明日は早く起きなければなりません。|Besok kita harus bangun pagi.
N4|映画は夜八時に始まります。|Film itu dimulai pukul delapan malam.
N4|彼女は二年前から英語を勉強しています。|Dia sudah dua tahun belajar bahasa Inggris.
N4|気をつけて、床がすべりますよ。|Hati-hati, lantainya licin!
N4|車を買うお金が足りません。|Saya tidak punya cukup uang untuk membeli mobil.
N4|長い間会っていませんね。|Sudah lama kita tidak bertemu.
N4|天気がよければ、外で食べましょう。|Kalau cuacanya bagus, kami makan di luar.
N4|彼は、もう医者に電話したと言っています。|Dia bilang bahwa dia sudah menelepon dokter.
N4|このチームで働けてうれしいです。|Saya senang bisa bekerja sama dengan tim ini.
N4|疲れていたのに、彼女はゴールまで走り続けました。|Meskipun lelah, dia terus berlari sampai garis akhir.
N3|私たちが買った家は川の近くにあります。|Rumah yang kami beli letaknya dekat sungai.
N3|次の電車がいつ出るか知りたいのですが。|Saya ingin tahu kapan kereta berikutnya berangkat.
N3|彼は問題をとてもわかりやすく説明しました。|Dia menjelaskan masalahnya dengan sangat jelas.
N3|もっと時間があれば、ピアノを習うのに。|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
N3|仕事を探すために、多くの人が町に引っ越します。|Banyak orang pindah ke kota untuk mencari pekerjaan.
N3|寝る前に、たいていしばらく本を読みます。|Sebelum tidur, saya biasanya membaca buku sebentar.
N3|出かける前に、電気を消すのを忘れないでください。|Jangan lupa mematikan lampu sebelum pergi.
N3|天気が悪かったので、会議は中止になりました。|Pertemuan itu dibatalkan karena cuaca buruk.
N3|彼はとても早く起きることに慣れています。|Dia terbiasa bangun pagi-pagi sekali.
N3|私たちは一晩中、休暇の計画について話し合いました。|Kami membahas rencana liburan sepanjang malam.
N2|もっと早く来ていれば、電車に乗り遅れなかったのに。|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
N2|値段が上がっているにもかかわらず、その商品の需要は増え続けています。|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
N2|科学者たちは、気温が上がり続けると警告しています。|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
N2|彼は株主に重要な情報を隠したとして訴えられています。|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
N2|よい教育は、人生でより多くのチャンスを与えてくれます。|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
N2|一生懸命働いてこそ、その目標を達成できます。|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
N5|私は週末に本を読むのが好きです。|Saya suka membaca buku di akhir pekan.
N5|弟は毎日午後にサッカーをします。|Adik saya bermain sepak bola setiap sore.
N4|少し待ってください、すぐ戻ります。|Tolong tunggu sebentar, saya segera kembali.
N4|四人分のテーブルをもう予約しました。|Kami sudah memesan meja untuk empat orang.
N3|彼は今夜電話すると約束しました。|Dia berjanji akan menelepon saya malam ini.
N4|この町の物価はかなり高いです。|Harga barang di kota ini cukup mahal.`,
zh:`HSK 1|你好，我叫小明。|Halo, namaku Xiaoming.
HSK 1|今天天气很好。|Cuaca hari ini bagus.
HSK 1|我想喝一杯水。|Saya mau minum segelas air.
HSK 1|这个多少钱？|Ini berapa harganya?
HSK 1|我爸爸在医院工作。|Ayah saya bekerja di rumah sakit.
HSK 1|明天你有空吗？|Besok kamu ada waktu?
HSK 1|我喜欢吃米饭和蔬菜。|Saya suka makan nasi dan sayur.
HSK 1|请问，洗手间在哪里？|Permisi, toilet di mana?
HSK 1|她会说汉语和英语。|Dia bisa bahasa Mandarin dan Inggris.
HSK 1|现在几点了？|Sekarang jam berapa?
HSK 2|我每天早上七点起床。|Setiap pagi saya bangun jam tujuh.
HSK 2|你可以帮我一下吗？|Bisakah kamu membantu saya sebentar?
HSK 2|昨天我和朋友去看电影了。|Kemarin saya menonton film dengan teman.
HSK 2|这件衣服太贵了，能便宜一点吗？|Baju ini terlalu mahal, bisa lebih murah?
HSK 2|他比我高，也比我跑得快。|Dia lebih tinggi dan lari lebih cepat dari saya.
HSK 2|我们一边喝茶，一边聊天。|Kami mengobrol sambil minum teh.
HSK 2|火车站离这儿不太远。|Stasiun kereta tidak terlalu jauh dari sini.
HSK 2|你为什么没去上课？|Kenapa kamu tidak masuk kelas?
HSK 3|虽然很累，但是我很高兴。|Meski capek, saya senang.
HSK 3|请把窗户关上，外面太吵了。|Tolong tutup jendelanya, di luar terlalu bising.
HSK 3|我已经学了两年汉语了。|Saya sudah belajar bahasa Mandarin dua tahun.
HSK 3|如果明天下雨，我们就不去了。|Kalau besok hujan, kita tidak pergi.
HSK 3|他被老师叫到办公室去了。|Dia dipanggil guru ke kantor.
HSK 3|我从来没有去过中国。|Saya belum pernah ke Tiongkok.
HSK 3|你会不会用这个机器？|Apakah kamu bisa memakai mesin ini?
HSK 3|这家餐厅的菜又好吃又便宜。|Hidangan restoran ini enak dan murah.
HSK 3|他一回家就开始看电视。|Begitu pulang, dia langsung menonton TV.
HSK 4|只要你努力，就一定能成功。|Asal kamu berusaha, pasti bisa berhasil.
HSK 4|我对中国文化越来越感兴趣。|Saya makin tertarik pada budaya Tiongkok.
HSK 4|由于堵车，我们迟到了半个小时。|Karena macet, kami terlambat setengah jam.
HSK 4|无论天气怎么样，他都坚持跑步。|Bagaimanapun cuacanya, dia tetap berlari.
HSK 4|这本书不但有趣，而且很有用。|Buku ini tidak hanya menarik, tetapi juga berguna.
HSK 4|请你把这份文件发给我。|Tolong kirimkan dokumen ini kepada saya.
HSK 4|他一边工作一边照顾孩子。|Dia bekerja sambil mengurus anak.
HSK 1|我有两个姐姐。|Saya punya dua saudara perempuan.
HSK 1|你做什么工作？|Apa pekerjaanmu?
HSK 1|我们住在一个大城市。|Kami tinggal di kota besar.
HSK 1|请您说慢一点，好吗？|Bisakah Anda berbicara lebih pelan?
HSK 1|请给我一杯茶。|Saya mau secangkir teh, tolong.
HSK 1|洗手间在哪里？|Di mana kamar mandinya?
HSK 1|今天是星期一。|Hari ini hari Senin.
HSK 1|孩子们在公园里玩。|Anak-anak bermain di taman.
HSK 1|我不明白。|Saya tidak mengerti.
HSK 1|明天见！|Sampai jumpa besok!
HSK 2|我平时骑自行车去学校。|Saya biasanya naik sepeda ke sekolah.
HSK 2|你能帮我拿这个包吗？|Bisakah kamu membantuku membawa tas ini?
HSK 2|昨天我忘了带伞。|Kemarin saya lupa membawa payung.
HSK 2|下个月我们要去度假。|Kami akan pergi berlibur bulan depan.
HSK 2|那家餐厅营业到半夜。|Restoran itu buka sampai tengah malam.
HSK 2|我在给妈妈找礼物。|Saya sedang mencari hadiah untuk ibuku.
HSK 2|他生病了，所以待在家里。|Dia sakit, jadi dia tinggal di rumah.
HSK 2|去机场要多长时间？|Berapa lama perjalanan ke bandara?
HSK 2|比起冬天，我更喜欢夏天。|Saya lebih suka musim panas daripada musim dingin.
HSK 2|请把您的地址写在这里。|Tolong tulis alamat Anda di sini.
HSK 3|明天我们得早点起床。|Besok kita harus bangun pagi.
HSK 3|电影晚上八点开始。|Film itu dimulai pukul delapan malam.
HSK 3|她学英语已经两年了。|Dia sudah dua tahun belajar bahasa Inggris.
HSK 3|小心，地很滑！|Hati-hati, lantainya licin!
HSK 3|我的钱不够买一辆车。|Saya tidak punya cukup uang untuk membeli mobil.
HSK 3|我们好久没见面了。|Sudah lama kita tidak bertemu.
HSK 3|如果天气好，我们就在外面吃饭。|Kalau cuacanya bagus, kami makan di luar.
HSK 3|他说他已经给医生打过电话了。|Dia bilang bahwa dia sudah menelepon dokter.
HSK 3|我很高兴能和这个团队一起工作。|Saya senang bisa bekerja sama dengan tim ini.
HSK 3|虽然很累，她还是一直跑到终点。|Meskipun lelah, dia terus berlari sampai garis akhir.
HSK 3|我们买的那座房子离河很近。|Rumah yang kami beli letaknya dekat sungai.
HSK 3|我想知道下一班火车什么时候出发。|Saya ingin tahu kapan kereta berikutnya berangkat.
HSK 3|他把问题解释得非常清楚。|Dia menjelaskan masalahnya dengan sangat jelas.
HSK 3|要是我有更多时间，我就去学钢琴。|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
HSK 4|很多人搬到城市里去找工作。|Banyak orang pindah ke kota untuk mencari pekerjaan.
HSK 4|睡觉以前，我通常看一会儿书。|Sebelum tidur, saya biasanya membaca buku sebentar.
HSK 4|走之前别忘了关灯。|Jangan lupa mematikan lampu sebelum pergi.
HSK 4|因为天气不好，会议取消了。|Pertemuan itu dibatalkan karena cuaca buruk.
HSK 4|他习惯了很早起床。|Dia terbiasa bangun pagi-pagi sekali.
HSK 4|我们整个晚上都在讨论假期的计划。|Kami membahas rencana liburan sepanjang malam.
HSK 4|如果他早点到，我们就不会错过那班火车。|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
HSK 4|尽管价格在上涨，这种产品的需求还是不断增加。|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
HSK 5|科学家警告说，气温还会继续上升。|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
HSK 5|他被指控向股东隐瞒了重要信息。|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
HSK 5|良好的教育能给人们带来更多的人生机会。|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
HSK 5|只有努力工作，我们才能实现那个目标。|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
HSK 1|我喜欢在周末看书。|Saya suka membaca buku di akhir pekan.
HSK 1|我弟弟每天下午都踢足球。|Adik saya bermain sepak bola setiap sore.
HSK 2|请等一下，我马上回来。|Tolong tunggu sebentar, saya segera kembali.
HSK 3|我们已经订了一张四个人的桌子。|Kami sudah memesan meja untuk empat orang.
HSK 3|他答应今晚给我打电话。|Dia berjanji akan menelepon saya malam ini.
HSK 3|这个城市的东西价格很高。|Harga barang di kota ini cukup mahal.`,
de:`A1|Guten Morgen! Wie geht es Ihnen?|Selamat pagi! Apa kabar?
A1|Ich heiße Anna und komme aus Indonesien.|Nama saya Anna dan saya berasal dari Indonesia.
A1|Ich möchte einen Kaffee, bitte.|Saya mau satu kopi, tolong.
A1|Wo ist der Bahnhof?|Di mana stasiunnya?
A1|Das Wetter ist heute sehr schön.|Cuaca hari ini sangat bagus.
A1|Ich habe zwei Brüder und eine Schwester.|Saya punya dua kakak/adik laki-laki dan satu perempuan.
A1|Wie viel kostet das Brot?|Berapa harga roti ini?
A1|Wir essen jeden Abend zusammen.|Kami makan bersama setiap malam.
A1|Ich lerne seit einem Jahr Deutsch.|Saya belajar bahasa Jerman sejak setahun.
A1|Kannst du bitte langsamer sprechen?|Bisakah kamu bicara lebih pelan?
A1|Am Wochenende besuche ich meine Oma.|Akhir pekan saya mengunjungi nenek.
A1|Der Zug fährt um acht Uhr ab.|Kereta berangkat jam delapan.
A2|Ich habe gestern einen langen Spaziergang gemacht.|Kemarin saya berjalan-jalan cukup lama.
A2|Wenn es morgen regnet, bleiben wir zu Hause.|Kalau besok hujan, kami tinggal di rumah.
A2|Entschuldigung, können Sie mir bitte helfen?|Permisi, bisakah Anda membantu saya?
A2|Ich muss heute früh ins Bett gehen, weil ich müde bin.|Saya harus tidur lebih awal karena lelah.
A2|Mein Bruder wohnt in Berlin und arbeitet bei einer Bank.|Saudara saya tinggal di Berlin dan bekerja di bank.
A2|Hast du Lust, heute Abend ins Kino zu gehen?|Maukah kamu pergi ke bioskop malam ini?
A2|Der Film hat mir sehr gut gefallen.|Saya sangat suka filmnya.
A2|Ich habe meinen Schlüssel zu Hause vergessen.|Kunci saya tertinggal di rumah.
A2|Sie ist größer als ihre Mutter.|Dia lebih tinggi daripada ibunya.
A2|Nach dem Essen trinken wir einen Tee.|Setelah makan kami minum teh.
A2|Ich interessiere mich für Geschichte und Musik.|Saya tertarik pada sejarah dan musik.
A2|Wir fahren im Sommer mit dem Auto nach Italien.|Musim panas kami pergi ke Italia naik mobil.
B1|Obwohl es spät war, hat er noch weitergearbeitet.|Walau sudah larut, dia masih terus bekerja.
B1|Ich würde gern mehr reisen, wenn ich mehr Zeit hätte.|Saya ingin lebih banyak bepergian kalau punya lebih banyak waktu.
B1|Das ist der Mann, dessen Auto gestern gestohlen wurde.|Itu pria yang mobilnya dicuri kemarin.
B1|Er hat mir erzählt, dass er nächstes Jahr umziehen will.|Dia bilang tahun depan ingin pindah.
B1|Je mehr ich übe, desto besser spreche ich.|Semakin banyak berlatih, semakin baik bicara saya.
B1|Wegen des schlechten Wetters wurde das Fest abgesagt.|Karena cuaca buruk, pestanya dibatalkan.
B1|Es ist wichtig, regelmäßig Sport zu treiben.|Penting untuk rutin berolahraga.
B1|Ich habe mich daran gewöhnt, früh aufzustehen.|Saya sudah terbiasa bangun pagi.
B1|Sie hat sich entschieden, im Ausland zu studieren.|Dia memutuskan kuliah di luar negeri.
B1|Nachdem wir gegessen hatten, gingen wir spazieren.|Setelah kami makan, kami jalan-jalan.
A1|Ich habe zwei Schwestern.|Saya punya dua saudara perempuan.
A1|Was sind Sie von Beruf?|Apa pekerjaanmu?
A1|Wir wohnen in einer großen Stadt.|Kami tinggal di kota besar.
A1|Können Sie bitte langsamer sprechen?|Bisakah Anda berbicara lebih pelan?
A1|Ich möchte bitte eine Tasse Tee.|Saya mau secangkir teh, tolong.
A1|Wo ist die Toilette?|Di mana kamar mandinya?
A1|Heute ist Montag.|Hari ini hari Senin.
A1|Die Kinder spielen im Park.|Anak-anak bermain di taman.
A1|Ich verstehe das nicht.|Saya tidak mengerti.
A1|Bis morgen!|Sampai jumpa besok!
A2|Ich fahre normalerweise mit dem Fahrrad zur Schule.|Saya biasanya naik sepeda ke sekolah.
A2|Kannst du mir helfen, diese Tasche zu tragen?|Bisakah kamu membantuku membawa tas ini?
A2|Gestern habe ich meinen Regenschirm vergessen.|Kemarin saya lupa membawa payung.
A2|Nächsten Monat fahren wir in den Urlaub.|Kami akan pergi berlibur bulan depan.
A2|Das Restaurant ist bis Mitternacht geöffnet.|Restoran itu buka sampai tengah malam.
A2|Ich suche ein Geschenk für meine Mutter.|Saya sedang mencari hadiah untuk ibuku.
A2|Er ist krank, deshalb bleibt er zu Hause.|Dia sakit, jadi dia tinggal di rumah.
A2|Wie lange dauert die Fahrt zum Flughafen?|Berapa lama perjalanan ke bandara?
A2|Ich mag den Sommer lieber als den Winter.|Saya lebih suka musim panas daripada musim dingin.
A2|Bitte schreiben Sie Ihre Adresse hier auf.|Tolong tulis alamat Anda di sini.
A2|Morgen müssen wir früh aufstehen.|Besok kita harus bangun pagi.
A2|Der Film beginnt um acht Uhr abends.|Film itu dimulai pukul delapan malam.
A2|Sie lernt seit zwei Jahren Englisch.|Dia sudah dua tahun belajar bahasa Inggris.
A2|Vorsicht, der Boden ist rutschig!|Hati-hati, lantainya licin!
A2|Ich habe nicht genug Geld, um ein Auto zu kaufen.|Saya tidak punya cukup uang untuk membeli mobil.
A2|Wir haben uns lange nicht gesehen.|Sudah lama kita tidak bertemu.
B1|Wenn das Wetter schön ist, essen wir draußen.|Kalau cuacanya bagus, kami makan di luar.
B1|Er sagt, dass er den Arzt schon angerufen hat.|Dia bilang bahwa dia sudah menelepon dokter.
B1|Ich freue mich, mit diesem Team zu arbeiten.|Saya senang bisa bekerja sama dengan tim ini.
B1|Obwohl sie müde war, lief sie bis ins Ziel.|Meskipun lelah, dia terus berlari sampai garis akhir.
B1|Das Haus, das wir gekauft haben, liegt in der Nähe des Flusses.|Rumah yang kami beli letaknya dekat sungai.
B1|Ich möchte wissen, wann der nächste Zug abfährt.|Saya ingin tahu kapan kereta berikutnya berangkat.
B1|Er hat das Problem sehr klar erklärt.|Dia menjelaskan masalahnya dengan sangat jelas.
B1|Wenn ich mehr Zeit hätte, würde ich Klavier lernen.|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
B1|Viele Menschen ziehen in die Stadt, um Arbeit zu finden.|Banyak orang pindah ke kota untuk mencari pekerjaan.
B1|Vor dem Schlafen lese ich meistens kurz ein Buch.|Sebelum tidur, saya biasanya membaca buku sebentar.
B1|Vergiss nicht, das Licht auszumachen, bevor du gehst.|Jangan lupa mematikan lampu sebelum pergi.
B1|Die Besprechung wurde wegen des schlechten Wetters abgesagt.|Pertemuan itu dibatalkan karena cuaca buruk.
B1|Er ist es gewohnt, sehr früh aufzustehen.|Dia terbiasa bangun pagi-pagi sekali.
B1|Wir haben die ganze Nacht über die Urlaubspläne gesprochen.|Kami membahas rencana liburan sepanjang malam.
B2|Wenn er früher gekommen wäre, hätten wir den Zug nicht verpasst.|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
B2|Obwohl die Preise steigen, wächst die Nachfrage nach dem Produkt weiter.|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
B2|Wissenschaftler warnen, dass die Temperaturen weiter steigen werden.|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
B2|Man wirft ihm vor, wichtige Informationen vor den Aktionären verschwiegen zu haben.|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
B2|Eine gute Bildung eröffnet den Menschen mehr Chancen im Leben.|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
B2|Nur durch harte Arbeit können wir dieses Ziel erreichen.|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
A1|Ich lese am Wochenende gern Bücher.|Saya suka membaca buku di akhir pekan.
A1|Mein kleiner Bruder spielt jeden Nachmittag Fußball.|Adik saya bermain sepak bola setiap sore.
A2|Bitte warten Sie einen Moment, ich komme gleich zurück.|Tolong tunggu sebentar, saya segera kembali.
A2|Wir haben einen Tisch für vier Personen reserviert.|Kami sudah memesan meja untuk empat orang.
B1|Er hat versprochen, mich heute Abend anzurufen.|Dia berjanji akan menelepon saya malam ini.
A2|Die Preise in dieser Stadt sind ziemlich hoch.|Harga barang di kota ini cukup mahal.`,
nl:`A1|Goedemorgen! Hoe gaat het met u?|Selamat pagi! Apa kabar?
A1|Ik heet Anna en ik kom uit Indonesië.|Nama saya Anna dan saya dari Indonesia.
A1|Ik wil graag een kopje koffie.|Saya mau secangkir kopi.
A1|Waar is het station?|Di mana stasiunnya?
A1|Het is vandaag mooi weer.|Hari ini cuacanya bagus.
A1|Ik heb twee broers en een zus.|Saya punya dua saudara laki-laki dan satu saudari.
A1|Hoeveel kost dit brood?|Berapa harga roti ini?
A1|We eten elke avond samen.|Kami makan bersama tiap malam.
A1|Ik leer al een jaar Nederlands.|Saya sudah setahun belajar bahasa Belanda.
A1|Kunt u wat langzamer praten?|Bisakah Anda bicara lebih pelan?
A1|In het weekend bezoek ik mijn oma.|Akhir pekan saya mengunjungi nenek.
A1|De trein vertrekt om acht uur.|Kereta berangkat jam delapan.
A2|Gisteren heb ik een lange wandeling gemaakt.|Kemarin saya berjalan-jalan cukup lama.
A2|Als het morgen regent, blijven we thuis.|Kalau besok hujan, kami di rumah.
A2|Pardon, kunt u mij alstublieft helpen?|Permisi, bisakah Anda membantu saya?
A2|Ik moet vroeg naar bed omdat ik moe ben.|Saya harus tidur awal karena lelah.
A2|Mijn broer woont in Utrecht en werkt bij een bank.|Saudara saya tinggal di Utrecht dan bekerja di bank.
A2|Heb je zin om vanavond naar de film te gaan?|Maukah kamu menonton film malam ini?
A2|De film vond ik erg goed.|Saya sangat suka filmnya.
A2|Ik heb mijn sleutel thuis laten liggen.|Kunci saya tertinggal di rumah.
A2|Zij is groter dan haar moeder.|Dia lebih tinggi daripada ibunya.
A2|Na het eten drinken we thee.|Setelah makan kami minum teh.
A2|Ik ben geïnteresseerd in geschiedenis en muziek.|Saya tertarik pada sejarah dan musik.
A2|In de zomer gaan we met de auto naar Italië.|Musim panas kami ke Italia naik mobil.
B1|Hoewel het laat was, werkte hij nog door.|Walau sudah larut, dia masih terus bekerja.
B1|Ik zou graag meer reizen als ik meer tijd had.|Saya ingin lebih banyak bepergian kalau punya waktu.
B1|Dat is de man wiens auto gisteren is gestolen.|Itu pria yang mobilnya dicuri kemarin.
B1|Hij vertelde me dat hij volgend jaar wil verhuizen.|Dia bilang tahun depan ingin pindah.
B1|Hoe meer ik oefen, hoe beter ik spreek.|Semakin banyak berlatih, semakin baik bicara saya.
B1|Vanwege het slechte weer is het feest afgelast.|Karena cuaca buruk, pestanya dibatalkan.
B1|Het is belangrijk om regelmatig te sporten.|Penting untuk rutin berolahraga.
B1|Ik ben eraan gewend om vroeg op te staan.|Saya sudah terbiasa bangun pagi.
B1|Zij heeft besloten om in het buitenland te studeren.|Dia memutuskan kuliah di luar negeri.
B1|Nadat we gegeten hadden, gingen we wandelen.|Setelah kami makan, kami jalan-jalan.
A1|Ik heb twee zussen.|Saya punya dua saudara perempuan.
A1|Wat is uw beroep?|Apa pekerjaanmu?
A1|Wij wonen in een grote stad.|Kami tinggal di kota besar.
A1|Kunt u alstublieft langzamer praten?|Bisakah Anda berbicara lebih pelan?
A1|Ik wil graag een kopje thee.|Saya mau secangkir teh, tolong.
A1|Waar is het toilet?|Di mana kamar mandinya?
A1|Vandaag is het maandag.|Hari ini hari Senin.
A1|De kinderen spelen in het park.|Anak-anak bermain di taman.
A1|Ik begrijp het niet.|Saya tidak mengerti.
A1|Tot morgen!|Sampai jumpa besok!
A2|Ik ga meestal met de fiets naar school.|Saya biasanya naik sepeda ke sekolah.
A2|Kun je me helpen deze tas te dragen?|Bisakah kamu membantuku membawa tas ini?
A2|Gisteren ben ik mijn paraplu vergeten.|Kemarin saya lupa membawa payung.
A2|Volgende maand gaan we op vakantie.|Kami akan pergi berlibur bulan depan.
A2|Het restaurant is open tot middernacht.|Restoran itu buka sampai tengah malam.
A2|Ik zoek een cadeau voor mijn moeder.|Saya sedang mencari hadiah untuk ibuku.
A2|Hij is ziek, dus hij blijft thuis.|Dia sakit, jadi dia tinggal di rumah.
A2|Hoe lang duurt de reis naar het vliegveld?|Berapa lama perjalanan ke bandara?
A2|Ik hou meer van de zomer dan van de winter.|Saya lebih suka musim panas daripada musim dingin.
A2|Schrijf hier alstublieft uw adres op.|Tolong tulis alamat Anda di sini.
A2|Morgen moeten we vroeg opstaan.|Besok kita harus bangun pagi.
A2|De film begint om acht uur 's avonds.|Film itu dimulai pukul delapan malam.
A2|Zij leert al twee jaar Engels.|Dia sudah dua tahun belajar bahasa Inggris.
A2|Pas op, de vloer is glad!|Hati-hati, lantainya licin!
A2|Ik heb niet genoeg geld om een auto te kopen.|Saya tidak punya cukup uang untuk membeli mobil.
A2|We hebben elkaar lang niet gezien.|Sudah lama kita tidak bertemu.
B1|Als het mooi weer is, eten we buiten.|Kalau cuacanya bagus, kami makan di luar.
B1|Hij zegt dat hij de dokter al gebeld heeft.|Dia bilang bahwa dia sudah menelepon dokter.
B1|Ik ben blij dat ik met dit team mag werken.|Saya senang bisa bekerja sama dengan tim ini.
B1|Hoewel ze moe was, rende ze door tot de finish.|Meskipun lelah, dia terus berlari sampai garis akhir.
B1|Het huis dat we gekocht hebben, ligt dicht bij de rivier.|Rumah yang kami beli letaknya dekat sungai.
B1|Ik wil weten wanneer de volgende trein vertrekt.|Saya ingin tahu kapan kereta berikutnya berangkat.
B1|Hij legde het probleem heel duidelijk uit.|Dia menjelaskan masalahnya dengan sangat jelas.
B1|Als ik meer tijd had, zou ik piano leren spelen.|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
B1|Veel mensen verhuizen naar de stad om werk te vinden.|Banyak orang pindah ke kota untuk mencari pekerjaan.
B1|Voor het slapengaan lees ik meestal even een boek.|Sebelum tidur, saya biasanya membaca buku sebentar.
B1|Vergeet niet het licht uit te doen voordat je weggaat.|Jangan lupa mematikan lampu sebelum pergi.
B1|De vergadering is afgelast vanwege het slechte weer.|Pertemuan itu dibatalkan karena cuaca buruk.
B1|Hij is eraan gewend om heel vroeg op te staan.|Dia terbiasa bangun pagi-pagi sekali.
B1|We hebben de hele avond over de vakantieplannen gepraat.|Kami membahas rencana liburan sepanjang malam.
B2|Als hij eerder was gekomen, hadden we de trein niet gemist.|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
B2|Hoewel de prijzen stijgen, blijft de vraag naar het product groeien.|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
B2|Wetenschappers waarschuwen dat de temperatuur blijft stijgen.|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
B2|Hij wordt ervan beschuldigd belangrijke informatie voor de aandeelhouders te hebben verzwegen.|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
B2|Goed onderwijs geeft mensen meer kansen in het leven.|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
B2|Alleen door hard te werken kunnen we dat doel bereiken.|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
A1|Ik lees in het weekend graag boeken.|Saya suka membaca buku di akhir pekan.
A1|Mijn kleine broer voetbalt elke middag.|Adik saya bermain sepak bola setiap sore.
A2|Wacht even alstublieft, ik kom zo terug.|Tolong tunggu sebentar, saya segera kembali.
A2|We hebben een tafel voor vier personen gereserveerd.|Kami sudah memesan meja untuk empat orang.
B1|Hij heeft beloofd me vanavond te bellen.|Dia berjanji akan menelepon saya malam ini.
A2|De prijzen in deze stad zijn vrij hoog.|Harga barang di kota ini cukup mahal.`,
en:`A1|Good morning! How are you today?|Selamat pagi! Apa kabar hari ini?
A1|My name is Anna and I come from Indonesia.|Nama saya Anna dan saya dari Indonesia.
A1|I would like a cup of coffee, please.|Saya mau secangkir kopi.
A1|Where is the train station?|Di mana stasiun kereta?
A1|The weather is lovely today.|Cuaca hari ini indah.
A1|I have two brothers and one sister.|Saya punya dua saudara laki-laki dan satu saudari.
A1|How much does this bread cost?|Berapa harga roti ini?
A1|We have dinner together every evening.|Kami makan malam bersama tiap malam.
A1|I have been learning English for a year.|Saya sudah belajar bahasa Inggris setahun.
A1|Could you speak more slowly, please?|Bisakah Anda bicara lebih pelan?
A1|On weekends I visit my grandmother.|Akhir pekan saya mengunjungi nenek.
A1|The train leaves at eight o'clock.|Kereta berangkat jam delapan.
A2|Yesterday I went for a long walk in the park.|Kemarin saya berjalan jauh di taman.
A2|If it rains tomorrow, we will stay at home.|Kalau besok hujan, kami di rumah.
A2|Excuse me, could you help me, please?|Permisi, bisakah Anda membantu saya?
A2|I have to go to bed early because I am tired.|Saya harus tidur awal karena lelah.
A2|My brother lives in London and works at a bank.|Saudara saya tinggal di London dan bekerja di bank.
A2|Would you like to go to the cinema tonight?|Maukah kamu ke bioskop malam ini?
A2|I really enjoyed the film.|Saya sangat menikmati filmnya.
A2|I forgot my keys at home this morning.|Pagi ini kunci saya tertinggal di rumah.
A2|She is taller than her mother.|Dia lebih tinggi daripada ibunya.
A2|After dinner we usually drink some tea.|Setelah makan malam kami biasanya minum teh.
A2|I am interested in history and music.|Saya tertarik pada sejarah dan musik.
A2|We are going to Italy by car this summer.|Musim panas ini kami ke Italia naik mobil.
B1|Although it was late, he kept on working.|Walau sudah larut, dia terus bekerja.
B1|I would travel more if I had more time.|Saya akan lebih banyak bepergian kalau punya waktu.
B1|That is the man whose car was stolen yesterday.|Itu pria yang mobilnya dicuri kemarin.
B1|He told me that he wants to move next year.|Dia bilang tahun depan ingin pindah.
B1|The more I practise, the better I speak.|Semakin banyak berlatih, semakin baik bicara saya.
B1|The party was cancelled because of the bad weather.|Pestanya dibatalkan karena cuaca buruk.
B1|It is important to exercise regularly.|Penting untuk rutin berolahraga.
B1|I have got used to getting up early.|Saya sudah terbiasa bangun pagi.
B1|She decided to study abroad after finishing school.|Dia memutuskan kuliah di luar negeri setelah lulus sekolah.
B1|After we had eaten, we went for a walk.|Setelah kami makan, kami jalan-jalan.
A1|I have two sisters.|Saya punya dua saudara perempuan.
A1|What do you do for a living?|Apa pekerjaanmu?
A1|We live in a big city.|Kami tinggal di kota besar.
A1|Could you speak more slowly, please?|Bisakah Anda berbicara lebih pelan?
A1|I would like a cup of tea, please.|Saya mau secangkir teh, tolong.
A1|Where is the bathroom?|Di mana kamar mandinya?
A1|Today is Monday.|Hari ini hari Senin.
A1|The children are playing in the park.|Anak-anak bermain di taman.
A1|I don't understand.|Saya tidak mengerti.
A1|See you tomorrow!|Sampai jumpa besok!
A2|I usually ride my bike to school.|Saya biasanya naik sepeda ke sekolah.
A2|Can you help me carry this bag?|Bisakah kamu membantuku membawa tas ini?
A2|Yesterday I forgot to bring my umbrella.|Kemarin saya lupa membawa payung.
A2|We are going on holiday next month.|Kami akan pergi berlibur bulan depan.
A2|The restaurant is open until midnight.|Restoran itu buka sampai tengah malam.
A2|I'm looking for a present for my mother.|Saya sedang mencari hadiah untuk ibuku.
A2|He is sick, so he is staying at home.|Dia sakit, jadi dia tinggal di rumah.
A2|How long does it take to get to the airport?|Berapa lama perjalanan ke bandara?
A2|I like summer better than winter.|Saya lebih suka musim panas daripada musim dingin.
A2|Please write your address here.|Tolong tulis alamat Anda di sini.
A2|We have to get up early tomorrow.|Besok kita harus bangun pagi.
A2|The movie starts at eight in the evening.|Film itu dimulai pukul delapan malam.
A2|She has been learning English for two years.|Dia sudah dua tahun belajar bahasa Inggris.
A2|Be careful, the floor is slippery!|Hati-hati, lantainya licin!
A2|I don't have enough money to buy a car.|Saya tidak punya cukup uang untuk membeli mobil.
A2|We haven't seen each other for a long time.|Sudah lama kita tidak bertemu.
B1|If the weather is nice, we will eat outside.|Kalau cuacanya bagus, kami makan di luar.
B1|He says that he has already called the doctor.|Dia bilang bahwa dia sudah menelepon dokter.
B1|I'm happy to be working with this team.|Saya senang bisa bekerja sama dengan tim ini.
B1|Although she was tired, she kept running to the finish line.|Meskipun lelah, dia terus berlari sampai garis akhir.
B1|The house that we bought is close to the river.|Rumah yang kami beli letaknya dekat sungai.
B1|I would like to know when the next train leaves.|Saya ingin tahu kapan kereta berikutnya berangkat.
B1|He explained the problem very clearly.|Dia menjelaskan masalahnya dengan sangat jelas.
B1|If I had more time, I would learn to play the piano.|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
B1|Many people move to the city to find work.|Banyak orang pindah ke kota untuk mencari pekerjaan.
B1|Before going to sleep, I usually read a book for a while.|Sebelum tidur, saya biasanya membaca buku sebentar.
B1|Don't forget to turn off the light before you leave.|Jangan lupa mematikan lampu sebelum pergi.
B1|The meeting was cancelled because of the bad weather.|Pertemuan itu dibatalkan karena cuaca buruk.
B1|He is used to getting up very early.|Dia terbiasa bangun pagi-pagi sekali.
B1|We discussed our holiday plans all night long.|Kami membahas rencana liburan sepanjang malam.
B2|If he had arrived earlier, we wouldn't have missed the train.|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
B2|Although prices are rising, demand for the product keeps growing.|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
B2|Scientists warn that temperatures will continue to rise.|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
B2|He is accused of hiding important information from the shareholders.|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
B2|A good education gives people more opportunities in life.|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
B2|Only through hard work can we achieve that goal.|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
A1|I like reading books on the weekend.|Saya suka membaca buku di akhir pekan.
A1|My little brother plays football every afternoon.|Adik saya bermain sepak bola setiap sore.
A2|Please wait a moment, I'll be right back.|Tolong tunggu sebentar, saya segera kembali.
A2|We have booked a table for four people.|Kami sudah memesan meja untuk empat orang.
B1|He promised to call me tonight.|Dia berjanji akan menelepon saya malam ini.
A2|Prices in this city are quite high.|Harga barang di kota ini cukup mahal.`,
eo:`A1|Bonan matenon! Kiel vi fartas?|Selamat pagi! Apa kabar?
A1|Mia nomo estas Anna kaj mi venas el Indonezio.|Nama saya Anna dan saya dari Indonesia.
A1|Mi volas tason da kafo, mi petas.|Saya mau secangkir kopi.
A1|Kie estas la stacidomo?|Di mana stasiunnya?
A1|Hodiaŭ la vetero estas bela.|Hari ini cuacanya indah.
A1|Mi havas du fratojn kaj unu fratinon.|Saya punya dua saudara laki-laki dan satu saudari.
A1|Kiom kostas ĉi tiu pano?|Berapa harga roti ini?
A1|Ni manĝas kune ĉiuvespere.|Kami makan bersama tiap malam.
A1|Mi lernas Esperanton jam unu jaron.|Saya sudah setahun belajar Esperanto.
A1|Bonvolu paroli pli malrapide.|Tolong bicara lebih pelan.
A1|Semajnfine mi vizitas mian avinon.|Akhir pekan saya mengunjungi nenek.
A1|La trajno foriras je la oka horo.|Kereta berangkat jam delapan.
A2|Hieraŭ mi faris longan promenon en la parko.|Kemarin saya berjalan jauh di taman.
A2|Se pluvos morgaŭ, ni restos hejme.|Kalau besok hujan, kami di rumah.
A2|Pardonu, ĉu vi povas helpi min?|Permisi, bisakah Anda membantu saya?
A2|Mi devas enlitiĝi frue, ĉar mi estas laca.|Saya harus tidur awal karena lelah.
A2|Mia frato loĝas en Londono kaj laboras en banko.|Saudara saya tinggal di London dan bekerja di bank.
A2|Ĉu vi volas iri al la kinejo ĉi-vespere?|Maukah kamu ke bioskop malam ini?
A2|La filmo tre plaĉis al mi.|Saya sangat suka filmnya.
A2|Mi forgesis miajn ŝlosilojn hejme.|Kunci saya tertinggal di rumah.
A2|Ŝi estas pli alta ol ŝia patrino.|Dia lebih tinggi daripada ibunya.
A2|Post la vespermanĝo ni trinkas teon.|Setelah makan malam kami minum teh.
A2|Mi interesiĝas pri historio kaj muziko.|Saya tertarik pada sejarah dan musik.
A2|Somere ni veturos al Italio per aŭto.|Musim panas kami ke Italia naik mobil.
B1|Kvankam jam estis malfrue, li daŭre laboris.|Walau sudah larut, dia terus bekerja.
B1|Mi vojaĝus pli, se mi havus pli da tempo.|Saya akan lebih banyak bepergian kalau punya waktu.
B1|Tio estas la viro, kies aŭton oni ŝtelis hieraŭ.|Itu pria yang mobilnya dicuri kemarin.
B1|Li diris al mi, ke li volas translokiĝi venontjare.|Dia bilang tahun depan ingin pindah.
B1|Ju pli mi ekzercas, des pli bone mi parolas.|Semakin banyak berlatih, semakin baik bicara saya.
B1|Pro la malbona vetero la festo estis nuligita.|Karena cuaca buruk, pestanya dibatalkan.
B1|Gravas regule ekzerci sin.|Penting untuk rutin berolahraga.
B1|Mi alkutimiĝis ellitiĝi frue.|Saya sudah terbiasa bangun pagi.
B1|Ŝi decidis studi eksterlande post la fino de la lernejo.|Dia memutuskan kuliah di luar negeri setelah lulus sekolah.
B1|Post kiam ni manĝis, ni iris promeni.|Setelah kami makan, kami jalan-jalan.
A1|Mi havas du fratinojn.|Saya punya dua saudara perempuan.
A1|Kio estas via profesio?|Apa pekerjaanmu?
A1|Ni loĝas en granda urbo.|Kami tinggal di kota besar.
A1|Ĉu vi bonvolus paroli pli malrapide?|Bisakah Anda berbicara lebih pelan?
A1|Mi volas tason da teo, mi petas.|Saya mau secangkir teh, tolong.
A1|Kie estas la necesejo?|Di mana kamar mandinya?
A1|Hodiaŭ estas lundo.|Hari ini hari Senin.
A1|La infanoj ludas en la parko.|Anak-anak bermain di taman.
A1|Mi ne komprenas.|Saya tidak mengerti.
A1|Ĝis morgaŭ!|Sampai jumpa besok!
A2|Mi kutime biciklas al la lernejo.|Saya biasanya naik sepeda ke sekolah.
A2|Ĉu vi povas helpi min porti ĉi tiun sakon?|Bisakah kamu membantuku membawa tas ini?
A2|Hieraŭ mi forgesis preni mian pluvombrelon.|Kemarin saya lupa membawa payung.
A2|Venontmonate ni ekveturos por ferioj.|Kami akan pergi berlibur bulan depan.
A2|La restoracio malfermas ĝis noktomezo.|Restoran itu buka sampai tengah malam.
A2|Mi serĉas donacon por mia patrino.|Saya sedang mencari hadiah untuk ibuku.
A2|Li malsanas, tial li restas hejme.|Dia sakit, jadi dia tinggal di rumah.
A2|Kiom longe daŭras la vojaĝo al la flughaveno?|Berapa lama perjalanan ke bandara?
A2|Mi pli ŝatas la someron ol la vintron.|Saya lebih suka musim panas daripada musim dingin.
A2|Bonvolu skribi vian adreson ĉi tie.|Tolong tulis alamat Anda di sini.
A2|Morgaŭ ni devas ellitiĝi frue.|Besok kita harus bangun pagi.
A2|La filmo komenciĝas je la oka vespere.|Film itu dimulai pukul delapan malam.
A2|Ŝi lernas la anglan jam du jarojn.|Dia sudah dua tahun belajar bahasa Inggris.
A2|Atentu, la planko estas gliteca!|Hati-hati, lantainya licin!
A2|Mi ne havas sufiĉe da mono por aĉeti aŭton.|Saya tidak punya cukup uang untuk membeli mobil.
A2|Ni delonge ne vidis unu la alian.|Sudah lama kita tidak bertemu.
B1|Se la vetero estas bela, ni manĝos ekstere.|Kalau cuacanya bagus, kami makan di luar.
B1|Li diras, ke li jam telefonis al la kuracisto.|Dia bilang bahwa dia sudah menelepon dokter.
B1|Mi ĝojas labori kun ĉi tiu teamo.|Saya senang bisa bekerja sama dengan tim ini.
B1|Kvankam ŝi estis laca, ŝi kuris ĝis la celo.|Meskipun lelah, dia terus berlari sampai garis akhir.
B1|La domo, kiun ni aĉetis, situas proksime de la rivero.|Rumah yang kami beli letaknya dekat sungai.
B1|Mi volas scii, kiam foriros la sekva trajno.|Saya ingin tahu kapan kereta berikutnya berangkat.
B1|Li klarigis la problemon tre klare.|Dia menjelaskan masalahnya dengan sangat jelas.
B1|Se mi havus pli da tempo, mi lernus ludi pianon.|Seandainya saya punya lebih banyak waktu, saya akan belajar piano.
B1|Multaj homoj translokiĝas al la urbo por trovi laboron.|Banyak orang pindah ke kota untuk mencari pekerjaan.
B1|Antaŭ ol enlitiĝi, mi kutime legas libron dum momento.|Sebelum tidur, saya biasanya membaca buku sebentar.
B1|Ne forgesu estingi la lumon antaŭ ol foriri.|Jangan lupa mematikan lampu sebelum pergi.
B1|La kunveno estis nuligita pro la malbona vetero.|Pertemuan itu dibatalkan karena cuaca buruk.
B1|Li kutimas ellitiĝi tre frue.|Dia terbiasa bangun pagi-pagi sekali.
B1|Ni diskutis la ferian planon dum la tuta nokto.|Kami membahas rencana liburan sepanjang malam.
B2|Se li alvenus pli frue, ni ne maltrafus la trajnon.|Seandainya dia datang lebih awal, kita tidak akan ketinggalan kereta.
B2|Kvankam la prezoj altiĝas, la postulo je la produkto daŭre kreskas.|Meskipun harganya naik, permintaan terhadap produk itu terus bertambah.
B2|Sciencistoj avertas, ke la temperaturoj daŭre altiĝos.|Para ilmuwan memperingatkan bahwa suhu bumi akan terus naik.
B2|Oni akuzas lin pri kaŝado de grava informo for de la akciuloj.|Dia dituduh menyembunyikan informasi penting dari para pemegang saham.
B2|Bona edukado donas al homoj pli da ŝancoj en la vivo.|Pendidikan yang baik memberi orang lebih banyak kesempatan dalam hidup.
B2|Nur per forta laboro ni povos atingi tiun celon.|Hanya dengan kerja keras kita bisa mencapai tujuan itu.
A1|Mi ŝatas legi librojn dum la semajnfino.|Saya suka membaca buku di akhir pekan.
A1|Mia frato ludas futbalon ĉiun posttagmezon.|Adik saya bermain sepak bola setiap sore.
A2|Bonvolu atendi momenton, mi tuj revenos.|Tolong tunggu sebentar, saya segera kembali.
A2|Ni jam rezervis tablon por kvar personoj.|Kami sudah memesan meja untuk empat orang.
B1|Li promesis telefoni al mi ĉi-vespere.|Dia berjanji akan menelepon saya malam ini.
A2|La prezoj en ĉi tiu urbo estas sufiĉe altaj.|Harga barang di kota ini cukup mahal.`};
;
/* ===== gamedata12.js ===== */
/* ===== Game Trennbar & Untrennbar Belanda (dtn) v7.80 — mesin GXX (games2.js) =====
   Scheidbare & onscheidbare werkwoorden dalam satu game (A2–B2). Jenis soal:
   pf pilih prefiks (blank inline) · pp voltooid deelwoord (heeft/is + pp) · te te-infinitief (op te bellen vs te bezoeken) · ty scheidbaar/onscheidbaar · ar arti → verba.
   Data per verba: 'inf|prefiks|arti|perfectum|te-infinitief|kalimat {prefiks}|arti|kalimat 2|arti 2|level' (level = kolom tambahan).
   Onscheidbaar = prefiks be-/ge-/her-/ont-/ver- (voltooid deelwoord tanpa ge-). Pengecoh prefiks tidak boleh membentuk verba nyata:
   dikecualikan prefiks+stem yang ada di data (DNL) dan daftar verba nyata tambahan DNX (kurasi; tambahkan bila ada pengecoh yang ternyata verba nyata).
   SRS: kunci 'dn|<mode>|<inf>[|1/2]'. */
const DNM={pf:'Pilih prefiks (blank di kalimat)',pp:'Voltooid deelwoord (heeft/is + pp)',te:'Te-infinitief (op te bellen / te bezoeken)',ty:'Scheidbaar atau onscheidbaar?',ar:'Arti → verba'};
const DNON=['be','ge','her','ont','ver'];
const DNL=`opbellen|op|menelepon|heeft opgebeld|op te bellen|Ik bel mijn vriend {op}.|Aku menelepon temanku.|Gisteren heeft hij mij {op}gebeld.|Kemarin dia menelepon aku.|A2
aankomen|aan|tiba|is aangekomen|aan te komen|De trein komt om tien uur {aan}.|Kereta tiba pukul sepuluh.|Wij zijn gisteren in Utrecht {aan}gekomen.|Kemarin kami tiba di Utrecht.|A2
opstaan|op|bangun|is opgestaan|op te staan|Ik sta elke dag om zeven uur {op}.|Aku bangun setiap hari pukul tujuh.|Hij is vanmorgen vroeg {op}gestaan.|Dia bangun pagi-pagi tadi.|A2
uitgaan|uit|pergi keluar (bersenang-senang)|is uitgegaan|uit te gaan|Wij gaan zaterdagavond {uit}.|Kami pergi keluar Sabtu malam.|Zij is gisteren met vrienden {uit}gegaan.|Dia kemarin keluar bersama teman-teman.|A2
meenemen|mee|membawa (pergi)|heeft meegenomen|mee te nemen|Ik neem mijn laptop {mee}.|Aku membawa laptopku.|Heb je een paraplu {mee}genomen?|Apakah kamu membawa payung?|A2
afspreken|af|membuat janji|heeft afgesproken|af te spreken|Wij spreken morgen om drie uur {af}.|Kita janjian besok pukul tiga.|Wij hebben bij het station {af}gesproken.|Kami janjian di stasiun.|A2
uitnodigen|uit|mengundang|heeft uitgenodigd|uit te nodigen|Zij nodigt ons voor het feest {uit}.|Dia mengundang kami ke pesta.|Ik ben vergeten hem {uit} te nodigen.|Aku lupa mengundangnya.|A2
instappen|in|naik (ke kendaraan)|is ingestapt|in te stappen|Wij stappen bij het station {in}.|Kami naik di stasiun.|Zij zijn net in de bus {in}gestapt.|Mereka baru saja naik bus.|A2
overstappen|over|pindah kereta (transit)|is overgestapt|over te stappen|In Utrecht moet je {over}stappen.|Di Utrecht kamu harus pindah kereta.|Ik ben in Amsterdam {over}gestapt.|Aku pindah kereta di Amsterdam.|B1
aanzetten|aan|menyalakan|heeft aangezet|aan te zetten|Hij zet de televisie {aan}.|Dia menyalakan televisi.|Ik heb het licht {aan}gezet.|Aku menyalakan lampu.|A2
nadenken|na|berpikir|heeft nagedacht|na te denken|Ik denk er nog even over {na}.|Aku masih memikirkannya sebentar.|Hij heeft lang over zijn keuze {na}gedacht.|Dia lama memikirkan pilihannya.|B1
voorstellen|voor|memperkenalkan|heeft voorgesteld|voor te stellen|Hij stelt zijn vriendin aan ons {voor}.|Dia memperkenalkan pacarnya kepada kami.|Mag ik mijn collega aan je {voor}stellen?|Boleh aku memperkenalkan rekan kerjaku padamu?|B1
doorgaan|door|berlanjut; melanjutkan|is doorgegaan|door te gaan|De les gaat morgen gewoon {door}.|Pelajaran besok tetap berlangsung.|Het feest is ondanks de regen {door}gegaan.|Pesta tetap berlangsung meski hujan.|B1
inpakken|in|mengemas; membungkus|heeft ingepakt|in te pakken|Ik pak mijn koffer {in}.|Aku mengemas kopernya.|Zij heeft het cadeau mooi {in}gepakt.|Dia membungkus hadiah itu dengan indah.|A2
invullen|in|mengisi (formulir)|heeft ingevuld|in te vullen|Ik vul het formulier {in}.|Aku mengisi formulir.|Je moet alle vragen {in}vullen.|Kamu harus mengisi semua pertanyaan.|A2
oppassen|op|berhati-hati; menjaga|heeft opgepast|op te passen|Zij moet goed {op}passen.|Dia harus berhati-hati.|Gelukkig heeft hij goed {op}gepast.|Untung dia berhati-hati.|B1
uitstappen|uit|turun (dari kendaraan)|is uitgestapt|uit te stappen|Wij stappen bij de volgende halte {uit}.|Kami turun di halte berikutnya.|Ze zijn te vroeg {uit}gestapt.|Mereka turun terlalu cepat.|A2
terugkomen|terug|kembali|is teruggekomen|terug te komen|Hij komt morgen {terug}.|Dia kembali besok.|Zij is net {terug}gekomen.|Dia baru saja kembali.|A2
opruimen|op|membereskan|heeft opgeruimd|op te ruimen|Ik ruim mijn kamer {op}.|Aku membereskan kamarku.|Heb je al {op}geruimd?|Apakah kamu sudah membereskan?|A2
uitzetten|uit|mematikan|heeft uitgezet|uit te zetten|Zet je de muziek {uit}?|Maukah kamu mematikan musik?|Ik heb de computer {uit}gezet.|Aku mematikan komputer.|A2
afwassen|af|mencuci piring|heeft afgewassen|af te wassen|Wij wassen na het eten {af}.|Kami mencuci piring setelah makan.|Hij heeft de borden {af}gewassen.|Dia mencuci piring-piring.|A2
binnenkomen|binnen|masuk|is binnengekomen|binnen te komen|Kom maar {binnen}!|Silakan masuk!|De gasten zijn net {binnen}gekomen.|Para tamu baru saja masuk.|A2
meedoen|mee|ikut serta|heeft meegedaan|mee te doen|Doe je ook {mee}?|Kamu ikut juga?|Ik heb aan de wedstrijd {mee}gedaan.|Aku ikut dalam pertandingan.|A2
opschrijven|op|menuliskan|heeft opgeschreven|op te schrijven|Ik schrijf je adres {op}.|Aku menuliskan alamatmu.|Zij heeft alles in een schrift {op}geschreven.|Dia menuliskan semuanya di buku tulis.|A2
aanbieden|aan|menawarkan|heeft aangeboden|aan te bieden|De ober biedt ons koffie {aan}.|Pelayan menawari kami kopi.|Hij heeft mij een baan {aan}geboden.|Dia menawariku pekerjaan.|B1
afhalen|af|menjemput; mengambil (barang)|heeft afgehaald|af te halen|Ik haal het pakket morgen {af}.|Aku mengambil paket besok.|Wij hebben haar van het station {af}gehaald.|Kami menjemputnya dari stasiun.|B1
uitleggen|uit|menjelaskan|heeft uitgelegd|uit te leggen|De leraar legt de regel {uit}.|Guru menjelaskan aturan itu.|Kun je dat nog een keer {uit}leggen?|Bisakah kamu menjelaskannya sekali lagi?|A2
meebrengen|mee|membawakan|heeft meegebracht|mee te brengen|Ik breng een taart {mee}.|Aku membawakan kue tart.|Zij heeft cadeaus voor iedereen {mee}gebracht.|Dia membawakan hadiah untuk semua orang.|A2
inschrijven|in|mendaftar|heeft ingeschreven|in te schrijven|Ik schrijf mij voor de cursus {in}.|Aku mendaftar untuk kursus.|Hij heeft zich al {in}geschreven.|Dia sudah mendaftar.|B1
terugbellen|terug|menelepon kembali|heeft teruggebeld|terug te bellen|Ik bel je morgen {terug}.|Aku menelepon kamu kembali besok.|Zij heeft mij nog niet {terug}gebeld.|Dia belum menelepon aku kembali.|A2
opnemen|op|merekam; mengangkat (telepon)|heeft opgenomen|op te nemen|Hij neemt het gesprek {op}.|Dia merekam percakapan itu.|Heb je de telefoon {op}genomen?|Apakah kamu mengangkat telepon?|B1
weggaan|weg|pergi (meninggalkan tempat)|is weggegaan|weg te gaan|Ga niet {weg}!|Jangan pergi!|Zij is zonder iets te zeggen {weg}gegaan.|Dia pergi tanpa mengatakan apa-apa.|A2
wegbrengen|weg|mengantarkan (ke suatu tempat)|heeft weggebracht|weg te brengen|Ik breng de boeken morgen {weg}.|Aku mengantarkan buku-buku besok.|Hij heeft het pakket naar de post {weg}gebracht.|Dia mengantarkan paket ke kantor pos.|B1
aanpassen|aan|menyesuaikan|heeft aangepast|aan te passen|Ik pas het plan {aan}.|Aku menyesuaikan rencana itu.|Zij heeft haar planning {aan}gepast.|Dia menyesuaikan jadwalnya.|B1
uitzoeken|uit|memilih; menyelidiki|heeft uitgezocht|uit te zoeken|Wij zoeken een cadeau {uit}.|Kami memilih sebuah hadiah.|Hij heeft het probleem {uit}gezocht.|Dia menyelidiki masalah itu.|B1
inleveren|in|menyerahkan (tugas)|heeft ingeleverd|in te leveren|Wij leveren het werk morgen {in}.|Kami menyerahkan tugas besok.|Ik heb mijn opdracht al {in}geleverd.|Aku sudah menyerahkan tugasku.|B1
opeten|op|menghabiskan (makanan)|heeft opgegeten|op te eten|Hij eet zijn bord {op}.|Dia menghabiskan makanannya.|Wie heeft de koekjes {op}gegeten?|Siapa yang menghabiskan kue-kue itu?|B1
meespelen|mee|ikut bermain|heeft meegespeeld|mee te spelen|Speel je ook {mee}?|Kamu ikut bermain juga?|Hij heeft in het toneelstuk {mee}gespeeld.|Dia ikut main dalam drama itu.|B1
aanvragen|aan|mengajukan (permohonan)|heeft aangevraagd|aan te vragen|Ik vraag een visum {aan}.|Aku mengajukan visa.|Zij heeft een beurs {aan}gevraagd.|Dia mengajukan beasiswa.|B1
neerleggen|neer|meletakkan|heeft neergelegd|neer te leggen|Leg je telefoon even {neer}.|Letakkan ponselmu sebentar.|Hij heeft het boek op tafel {neer}gelegd.|Dia meletakkan buku di meja.|B1
uitzien|uit|tampak|heeft uitgezien|uit te zien|Je ziet er moe {uit}.|Kamu tampak lelah.|Het huis heeft er altijd mooi {uit}gezien.|Rumah itu selalu tampak bagus.|B1
rondkijken|rond|melihat-lihat|heeft rondgekeken|rond te kijken|Wij kijken even in de stad {rond}.|Kami melihat-lihat kota sebentar.|Zij hebben in het museum {rond}gekeken.|Mereka melihat-lihat di museum.|B1
meewerken|mee|ikut bekerja; bekerja sama|heeft meegewerkt|mee te werken|Iedereen werkt aan het project {mee}.|Semua orang ikut mengerjakan proyek itu.|Zij heeft goed {mee}gewerkt.|Dia bekerja sama dengan baik.|B1
afmaken|af|menyelesaikan|heeft afgemaakt|af te maken|Ik maak mijn werk vandaag {af}.|Aku menyelesaikan pekerjaanku hari ini.|Hij heeft zijn huiswerk nog niet {af}gemaakt.|Dia belum menyelesaikan PR-nya.|A2
uitrusten|uit|beristirahat|heeft uitgerust|uit te rusten|Na het werk rust ik {uit}.|Sepulang kerja aku beristirahat.|Wij hebben op het strand {uit}gerust.|Kami beristirahat di pantai.|B1
opgeven|op|menyerah; berhenti (kebiasaan)|heeft opgegeven|op te geven|Ik geef nooit {op}.|Aku tidak pernah menyerah.|Hij heeft het roken {op}gegeven.|Dia berhenti merokok.|B1
opladen|op|mengisi daya|heeft opgeladen|op te laden|Ik laad mijn telefoon {op}.|Aku mengisi daya ponselku.|Heb je de batterij al {op}geladen?|Apakah kamu sudah mengisi baterai?|B1
afsluiten|af|menutup; mengunci|heeft afgesloten|af te sluiten|Ik sluit de deur {af}.|Aku mengunci pintu.|Hij heeft zijn rekening {af}gesloten.|Dia menutup rekeningnya.|B1
terugsturen|terug|mengirim kembali|heeft teruggestuurd|terug te sturen|Ik stuur het pakket {terug}.|Aku mengirim paket itu kembali.|Zij heeft de brief {terug}gestuurd.|Dia mengirim surat itu kembali.|B1
opbouwen|op|membangun|heeft opgebouwd|op te bouwen|Zij bouwen een bedrijf {op}.|Mereka membangun sebuah perusahaan.|Hij heeft een goede naam {op}gebouwd.|Dia membangun nama baik.|B2
uitkijken|uit|waspada; menantikan|heeft uitgekeken|uit te kijken|Kijk {uit}, het is glad!|Awas, licin!|Hij heeft naar de vakantie {uit}gekeken.|Dia menantikan liburan.|B2
inschakelen|in|menyalakan; melibatkan|heeft ingeschakeld|in te schakelen|Ik schakel de computer {in}.|Aku menyalakan komputer.|Zij hebben een expert {in}geschakeld.|Mereka melibatkan seorang ahli.|B2
uitdelen|uit|membagikan|heeft uitgedeeld|uit te delen|De leraar deelt de boeken {uit}.|Guru membagikan buku-buku.|Zij heeft cadeaus {uit}gedeeld.|Dia membagikan hadiah.|B1
aantrekken|aan|memakai (pakaian)|heeft aangetrokken|aan te trekken|Ik trek mijn jas {aan}.|Aku memakai jaketku.|Hij heeft schone kleren {aan}getrokken.|Dia memakai pakaian bersih.|A2
uittrekken|uit|melepas (pakaian)|heeft uitgetrokken|uit te trekken|Zij trekt haar schoenen {uit}.|Dia melepas sepatunya.|Ik heb mijn jas {uit}getrokken.|Aku melepas jaketku.|A2
doorsturen|door|meneruskan|heeft doorgestuurd|door te sturen|Ik stuur de e-mail {door}.|Aku meneruskan email itu.|Zij heeft het bericht {door}gestuurd.|Dia meneruskan pesan itu.|B1
ophangen|op|menggantung; menutup telepon|heeft opgehangen|op te hangen|Hij hangt zijn jas {op}.|Dia menggantung jaketnya.|Zij heeft de telefoon {op}gehangen.|Dia menutup telepon.|B1
aanraden|aan|menyarankan|heeft aangeraden|aan te raden|Ik raad je dit boek {aan}.|Aku menyarankan buku ini padamu.|De dokter heeft rust {aan}geraden.|Dokter menyarankan istirahat.|B2
uitbreiden|uit|memperluas|heeft uitgebreid|uit te breiden|Wij breiden het huis {uit}.|Kami memperluas rumah itu.|Het bedrijf heeft zijn team {uit}gebreid.|Perusahaan memperluas timnya.|B2
opzoeken|op|mencari (di kamus); mengunjungi|heeft opgezocht|op te zoeken|Ik zoek het woord {op}.|Aku mencari kata itu di kamus.|Zij hebben hun oma {op}gezocht.|Mereka mengunjungi nenek mereka.|B1
bezoeken|be|mengunjungi|heeft bezocht|te bezoeken|Ik {be}zoek mijn oma elke zondag.|Aku mengunjungi nenekku tiap Minggu.|Wij hebben het museum {be}zocht.|Kami mengunjungi museum itu.|A2
betalen|be|membayar|heeft betaald|te betalen|Ik {be}taal de rekening.|Aku membayar tagihan.|Heb je al {be}taald?|Apakah kamu sudah membayar?|A2
begrijpen|be|mengerti|heeft begrepen|te begrijpen|Ik {be}grijp het niet.|Aku tidak mengerti.|Hij heeft de vraag niet {be}grepen.|Dia tidak mengerti pertanyaan itu.|A2
gebruiken|ge|menggunakan|heeft gebruikt|te gebruiken|Ik {ge}bruik een woordenboek.|Aku menggunakan kamus.|Zij heeft mijn pen {ge}bruikt.|Dia memakai penaku.|A2
herhalen|her|mengulang|heeft herhaald|te herhalen|Kunt u dat {her}halen?|Bisakah Anda mengulanginya?|Hij heeft zijn vraag {her}haald.|Dia mengulang pertanyaannya.|A2
ontmoeten|ont|bertemu (pertama kali)|heeft ontmoet|te ontmoeten|Wij {ont}moeten elkaar bij het station.|Kami bertemu di stasiun.|Ik heb haar gisteren {ont}moet.|Aku bertemu dengannya kemarin.|A2
ontbijten|ont|sarapan|heeft ontbeten|te ontbijten|Wij {ont}bijten om acht uur.|Kami sarapan pukul delapan.|Hij heeft niet {ont}beten.|Dia tidak sarapan.|A2
vergeten|ver|lupa|heeft vergeten|te vergeten|Ik {ver}geet altijd mijn sleutels.|Aku selalu lupa kunciku.|Zij heeft de afspraak {ver}geten.|Dia lupa janjinya.|A2
vertellen|ver|menceritakan|heeft verteld|te vertellen|Hij {ver}telt een mooi verhaal.|Dia menceritakan kisah yang indah.|Zij heeft mij alles {ver}teld.|Dia menceritakan semuanya padaku.|A2
verhuizen|ver|pindah rumah|is verhuisd|te verhuizen|Wij {ver}huizen volgende maand.|Kami pindah rumah bulan depan.|Ze zijn vorig jaar naar Rotterdam {ver}huisd.|Mereka pindah ke Rotterdam tahun lalu.|A2
vertrekken|ver|berangkat|is vertrokken|te vertrekken|De bus {ver}trekt over tien minuten.|Bus berangkat sepuluh menit lagi.|De trein is net {ver}trokken.|Kereta baru saja berangkat.|A2
beginnen|be|mulai|is begonnen|te beginnen|De les {be}gint om negen uur.|Pelajaran mulai pukul sembilan.|De film is al {be}gonnen.|Film itu sudah mulai.|A2
bestellen|be|memesan|heeft besteld|te bestellen|Wij {be}stellen twee koffie.|Kami memesan dua kopi.|Ik heb een pizza {be}steld.|Aku memesan pizza.|A2
beloven|be|berjanji|heeft beloofd|te beloven|Ik {be}loof dat ik kom.|Aku berjanji akan datang.|Hij heeft het mij {be}loofd.|Dia berjanji padaku.|B1
ontvangen|ont|menerima|heeft ontvangen|te ontvangen|Wij {ont}vangen veel post.|Kami menerima banyak surat.|Ik heb je bericht {ont}vangen.|Aku sudah menerima pesanmu.|B1
ontdekken|ont|menemukan|heeft ontdekt|te ontdekken|Zij {ont}dekt een nieuw café.|Dia menemukan kafe baru.|Wij hebben het strand {ont}dekt.|Kami menemukan pantai itu.|B1
verkopen|ver|menjual|heeft verkocht|te verkopen|Hij {ver}koopt zijn fiets.|Dia menjual sepedanya.|Ik heb mijn oude auto {ver}kocht.|Aku menjual mobil lamaku.|A2
verwachten|ver|mengharapkan; menduga|heeft verwacht|te verwachten|Wij {ver}wachten veel bezoekers.|Kami mengharapkan banyak pengunjung.|Ik heb dit niet {ver}wacht.|Aku tidak menduga ini.|B1
verzamelen|ver|mengumpulkan|heeft verzameld|te verzamelen|Hij {ver}zamelt oude munten.|Dia mengumpulkan koin lama.|Zij hebben geld {ver}zameld.|Mereka mengumpulkan uang.|B1
beantwoorden|be|menjawab|heeft beantwoord|te beantwoorden|Zij {be}antwoordt de vraag.|Dia menjawab pertanyaan itu.|Heb je mijn e-mail al {be}antwoord?|Apakah kamu sudah menjawab emailku?|B1
bedanken|be|berterima kasih|heeft bedankt|te bedanken|Ik {be}dank je voor de hulp.|Aku berterima kasih atas bantuanmu.|Hij heeft iedereen {be}dankt.|Dia berterima kasih kepada semua orang.|B1
behandelen|be|merawat; memperlakukan|heeft behandeld|te behandelen|De arts {be}handelt de patiënt.|Dokter merawat pasien itu.|Zij hebben ons goed {be}handeld.|Mereka memperlakukan kami dengan baik.|B2
herkennen|her|mengenali|heeft herkend|te herkennen|Ik {her}ken hem meteen.|Aku langsung mengenalinya.|Hij heeft mij niet {her}kend.|Dia tidak mengenaliku.|B1
gebeuren|ge|terjadi|is gebeurd|te gebeuren|Wat {ge}beurt er?|Apa yang terjadi?|Het ongeluk is gisteren {ge}beurd.|Kecelakaan itu terjadi kemarin.|B1
geloven|ge|percaya|heeft geloofd|te geloven|Ik {ge}loof je.|Aku percaya padamu.|Zij heeft hem nooit {ge}loofd.|Dia tidak pernah mempercayainya.|B1
genieten|ge|menikmati|heeft genoten|te genieten|Wij {ge}nieten van de zon.|Kami menikmati sinar matahari.|Ze hebben van de vakantie {ge}noten.|Mereka menikmati liburan.|B1
verdienen|ver|menghasilkan; pantas mendapat|heeft verdiend|te verdienen|Zij {ver}dient veel geld.|Dia menghasilkan banyak uang.|Hij heeft die prijs {ver}diend.|Dia pantas mendapat hadiah itu.|B1
verbieden|ver|melarang|heeft verboden|te verbieden|Mijn ouders {ver}bieden het.|Orang tuaku melarangnya.|Zij hebben roken {ver}boden.|Mereka melarang merokok.|B2
vergelijken|ver|membandingkan|heeft vergeleken|te vergelijken|Wij {ver}gelijken de prijzen.|Kami membandingkan harga.|Zij heeft de twee telefoons {ver}geleken.|Dia membandingkan kedua ponsel itu.|B2
beslissen|be|memutuskan|heeft besloten|te beslissen|Ik {be}slis morgen.|Aku memutuskan besok.|Wij hebben {be}sloten naar huis te gaan.|Kami memutuskan untuk pulang.|B2
bereiken|be|mencapai|heeft bereikt|te bereiken|Wij {be}reiken de top.|Kami mencapai puncak.|Hij heeft zijn doel {be}reikt.|Dia mencapai tujuannya.|B2
bekijken|be|melihat; memeriksa|heeft bekeken|te bekijken|Ik {be}kijk de foto's.|Aku melihat foto-foto itu.|Zij hebben het huis {be}keken.|Mereka melihat rumah itu.|B1
beschrijven|be|menggambarkan|heeft beschreven|te beschrijven|Kun je de man {be}schrijven?|Bisakah kamu menggambarkan pria itu?|Zij heeft de situatie goed {be}schreven.|Dia menggambarkan situasi itu dengan baik.|B2
herinneren|her|mengingatkan|heeft herinnerd|te herinneren|Ik {her}inner je aan de afspraak.|Aku mengingatkanmu pada janji itu.|Hij heeft mij aan mijn belofte {her}innerd.|Dia mengingatkanku pada janjiku.|B2
verliezen|ver|kehilangan; kalah|heeft verloren|te verliezen|Ik {ver}lies mijn sleutels vaak.|Aku sering kehilangan kunciku.|Zij hebben de wedstrijd {ver}loren.|Mereka kalah dalam pertandingan.|B1
vertalen|ver|menerjemahkan|heeft vertaald|te vertalen|Zij {ver}taalt de tekst.|Dia menerjemahkan teks itu.|Ik heb het boek {ver}taald.|Aku menerjemahkan buku itu.|B1
ontwikkelen|ont|mengembangkan|heeft ontwikkeld|te ontwikkelen|Zij {ont}wikkelen een nieuwe app.|Mereka mengembangkan aplikasi baru.|Het bedrijf heeft een product {ont}wikkeld.|Perusahaan mengembangkan sebuah produk.|B2
bevestigen|be|menegaskan; mengonfirmasi|heeft bevestigd|te bevestigen|Ik {be}vestig mijn reservering.|Aku mengonfirmasi reservasiku.|Hij heeft zijn komst {be}vestigd.|Dia mengonfirmasi kedatangannya.|B2
beschermen|be|melindungi|heeft beschermd|te beschermen|De muur {be}schermt ons tegen de wind.|Dinding itu melindungi kami dari angin.|Zij hebben de natuur {be}schermd.|Mereka melindungi alam.|B2
herstellen|her|memperbaiki|heeft hersteld|te herstellen|De monteur {her}stelt de fiets.|Montir memperbaiki sepeda itu.|Hij heeft de fout {her}steld.|Dia memperbaiki kesalahan itu.|B2`;
/* verba nyata tambahan (prefiks+stem) yang tidak ada di DNL — tidak boleh muncul sebagai pengecoh. Kurasi: stem|prefiks… */
const DNXS=`bellen|af door aan na op terug uit in her
komen|be ont aan op uit mee in door over na voor terug weg om neer toe bij rond los onder achter binnen af langs
staan|be ont ver op aan uit mee af in door over na voor terug weg om neer toe bij rond los onder achter langs
gaan|be ont ver op aan uit mee af in door over na voor terug weg om neer toe bij rond los onder achter langs
nemen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
spreken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter tegen
nodigen|be
stappen|op af aan in uit over door na voor terug weg om neer toe bij rond onder achter be ont ver
zetten|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond los onder achter
denken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
stellen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
pakken|be ont ver op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
vullen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
passen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij rond onder achter
ruimen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
wassen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
doen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
schrijven|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
bieden|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
halen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter langs
leggen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
brengen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter langs
zoeken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
leveren|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
eten|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
spelen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
vragen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
kijken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter langs
werken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
maken|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
rusten|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
geven|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
zien|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
zoeken|ver
kennen|be ont ver er
huizen|be
bruiken|ver
dienen|be
vangen|be ver
wachten|be
halen|ver
antwoorden|ver
trekken|be ont
beuren|ver
loven|ver
nieten|ver
dekken|be ver
bijten|ver
grijpen|ver
kopen|be
stellen|ver ont
laden|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
sluiten|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
sturen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
bouwen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
schakelen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
delen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
hangen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
raden|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
breiden|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
wikkelen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
vestigen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
schermen|be ont ver her op aan uit mee af in door over na voor terug weg om neer toe bij onder achter
trekken|aan op uit mee af in door over na voor terug weg om neer toe bij onder achter ver her`;
const DNP=DNL.split('\n').map(l=>{const a=l.split('|');return{inf:a[0],p:a[1],tr:a[2],perf:a[3],te:a[4],s:[a[5],a[7]],t:[a[6],a[8]],lv:a[9],aux:a[3].split(' ')[0],pp:a[3].split(' ')[1],stem:a[0].slice(a[1].length),sc:!DNON.includes(a[1])}});
const DNX={};for(const l of DNXS.split('\n')){const [s,p]=l.split('|');(DNX[s]=DNX[s]||new Set());for(const z of p.split(' '))DNX[s].add(z)}
const DNINF=new Set(DNP.map(x=>x.inf));
const DNSC=['op','aan','uit','mee','af','in','door','over','na','voor','terug','weg','om','neer','toe','bij','rond','los','onder','achter'],DNNZ=['er'];
const dnSh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* apakah prefiks+stem adalah verba nyata (di data atau DNX)? */
const dnReal=(p,stem)=>DNINF.has(p+stem)||!!(DNX[stem]&&DNX[stem].has(p));
function dnPrefOpts(x){const pool=DNON.concat(DNNZ,x.sc?DNSC:[]),ok=pool.filter(p=>p!=x.p&&!dnReal(p,x.stem)),pri=x.sc?ok.filter(p=>DNSC.includes(p)):ok.filter(p=>DNON.includes(p)),rest=ok.filter(p=>!pri.includes(p)),d=dnSh(pri).slice(0,4);
 for(const p of dnSh(rest)){if(d.length>=5)break;d.push(p)}
 for(const p of dnSh(DNSC)){if(d.length>=3)break;if(p!=x.p&&!d.includes(p)&&!dnReal(p,x.stem))d.push(p)}return dnSh([x.p].concat(d))}
function dnPpOpts(x){const a=x.aux,b=a=='heeft'?'is':'heeft',pp=x.pp,u=new Set();
 if(x.sc){const core=pp.slice(x.p.length);u.add(a+' ge'+pp);u.add(a+' '+x.p+core.replace(/^ge/,''));u.add(b+' '+pp);u.add(a+' '+core+' '+x.p);u.add(a+' ge'+x.inf)}
 else{u.add(a+' ge'+pp);u.add(a+' '+x.p+'ge'+pp.slice(x.p.length));u.add(b+' '+pp);u.add(a+' ge'+x.inf);u.add(a+' '+x.p+' '+pp.slice(x.p.length))}
 u.delete(x.perf);return dnSh([x.perf].concat(dnSh([...u]).slice(0,4)))}
function dnTeOpts(x){const u=new Set();
 if(x.sc){u.add('te '+x.inf);u.add(x.p+'te '+x.stem);u.add(x.inf+' te');u.add('te '+x.p+' '+x.stem)}
 else{u.add(x.p+' te '+x.stem);u.add(x.inf+' te');u.add('te '+x.p+' '+x.stem);u.add('te ge'+x.inf)}
 u.delete(x.te);return dnSh([x.te].concat(dnSh([...u]).slice(0,4)))}
const dnKeys=s=>new Set(s.split(/;|\//).map(z=>z.replace(/\(.*?\)/g,'').trim().split(' ')[0].toLowerCase().slice(0,5)).filter(Boolean));
function dnArOpts(x){const kx=dnKeys(x.tr),cand=dnSh(DNP.filter(y=>y!==x&&![...dnKeys(y.tr)].some(k=>kx.has(k)))).sort((a,b)=>((b.stem==x.stem||b.p==x.p)?1:0)-((a.stem==x.stem||a.p==x.p)?1:0)||0),out=[x],used=new Set(kx);
 for(const y of cand){if(out.length>=5)break;const ky=dnKeys(y.tr);if([...ky].some(k=>used.has(k)))continue;ky.forEach(k=>used.add(k));out.push(y)}
 return dnSh(out.map(y=>y.inf))}
function dnCells(o){const c=[],M=o.modes||[];
 for(const x of DNP){
  if(M.includes('pf'))for(const n of [0,1])c.push({k:'dn|pf|'+x.inf+'|'+(n+1),m:'pf',x,n,lv:x.lv});
  for(const m of ['pp','te','ty','ar'])if(M.includes(m))c.push({k:'dn|'+m+'|'+x.inf,m,x,lv:x.lv})}
 return c}
function dnMake(cell){const m=cell.m,x=cell.x,base={g:'dtn',k:cell.k,L:'nl'},typ=x.sc?'scheidbaar (prefiks terpisah dari verba)':'onscheidbaar (prefiks melekat)';
 if(m=='pf'){const s=x.s[cell.n],full=s.replace(/[{}]/g,''),bl=s.split(/\{[^}]+\}/);
  return Object.assign(base,{cell:'Trennbar NL · pilih prefiks',blanks:[{lab:'Prefiks',opts:dnPrefOpts(x),ok:[x.p],soft:[]}],parts:[bl[0],0,bl[1]||''],tr:x.t[cell.n],expl:`<b>${esc(x.inf)}</b> (${esc(x.tr)}) — ${typ}.<br>${esc(full)}<br><small>Perfectum: ${esc(x.perf)} · te-infinitief: ${esc(x.te)}</small>`,fullTxt:full,say:()=>full})}
 if(m=='pp')return Object.assign(base,{cell:'Trennbar NL · voltooid deelwoord',blanks:[{lab:'Perfectum',opts:dnPpOpts(x),ok:[x.perf],soft:[]}],parts:[`${x.inf}  (${x.tr})  →  `,0],tr:'',expl:`<b>${esc(x.inf)}</b> — ${typ}: <b>${esc(x.perf)}</b>${x.sc?' (ge- di antara prefiks dan stem)':' (tanpa ge-)'}.<br>${esc(x.s[1].replace(/[{}]/g,''))} — ${esc(x.t[1])}`,fullTxt:x.perf,say:()=>x.perf});
 if(m=='te')return Object.assign(base,{cell:'Trennbar NL · te-infinitief',blanks:[{lab:'Te-infinitief',opts:dnTeOpts(x),ok:[x.te],soft:[]}],parts:[`${x.inf}  (${x.tr})  →  `,0],tr:'',expl:`<b>${esc(x.inf)}</b> — ${typ}: <b>${esc(x.te)}</b>${x.sc?' (te di antara prefiks dan stem)':' (te di depan verba)'}.`,fullTxt:x.te,say:()=>x.te});
 if(m=='ty'){const A='Scheidbaar (terpisah)',B='Onscheidbaar (melekat)';return Object.assign(base,{cell:'Trennbar NL · scheidbaar atau onscheidbaar',blanks:[{lab:'Jenis',opts:[A,B],ok:[x.sc?A:B],soft:[]}],parts:[`${x.inf}  (${x.tr})  →  `,0],tr:'',expl:`<b>${esc(x.inf)}</b> — ${typ}.${x.sc?' Prefiks op/aan/uit/mee/af/in … ditekankan dan dilepas: '+esc(x.s[0].replace(/[{}]/g,'')):' Prefiks be-/ge-/her-/ont-/ver- tidak ditekankan dan tak pernah dilepas: '+esc(x.s[0].replace(/[{}]/g,''))}`,fullTxt:x.inf,say:()=>x.inf})}
 if(m=='ar')return Object.assign(base,{cell:'Trennbar NL · arti → verba',blanks:[{lab:'Verba',opts:dnArOpts(x),ok:[x.inf],soft:[]}],parts:[`“${x.tr}”  →  `,0],tr:'',expl:`<b>${esc(x.inf)}</b> = ${esc(x.tr)} — ${typ}.<br>${esc(x.s[0].replace(/[{}]/g,''))} — ${esc(x.t[0])}`,fullTxt:x.inf,say:()=>x.inf});
 return null}
GXX.dtn={pre:'dn|',lvl:['A2','B1','B2'],modes:DNM,def:{n:8,r:200,modes:['pf','pp','te','ty','ar']},cells:dnCells,make:dnMake,
 note:'<small>Scheidbare werkwoorden (opbellen, aankomen …) dan onscheidbare (bezoeken, betalen …). Level kosong = semua level.</small>'};
GXL.push({id:'dtn',ic:'op',t:'Trennbar & Untrennbar Belanda',d:'Scheidbaar & onscheidbaar dalam satu game: opbellen (heeft opgebeld, op te bellen) vs bezoeken (heeft bezocht, te bezoeken). Pilih prefiks, voltooid deelwoord, te-infinitief, jenis, atau arti → verba.',tag:'NL',lg:'nl'});
;
/* ===== gamedata13.js ===== */
/* ===== Game Preposisi Verba & Adjektiva (pve Inggris · pvd Jerman · pvn Belanda) v7.80 — mesin GXX (games2.js) =====
   Kalimat dengan blank preposisi + terjemah Indonesia; 6 pilihan. Jenis soal: v = verba + preposisi · a = adjektiva + preposisi. Level A1–B2.
   Data per baris: 'kata|preposisi(~alternatif valid)|kalimat dengan ~ sebagai blank|arti|level|v atau a[|preposisi terlarang sbg pengecoh (~)]'.
   Satu kata boleh punya beberapa baris (mis. sprechen über / sprechen mit). Pengecoh diambil dari pool preposisi bahasa itu dan TIDAK
   boleh sama dengan preposisi valid mana pun (baris mana pun + alternatif) untuk kata yang sama, ataupun preposisi terlarang kolom ke-7.
   Bila ada alternatif valid, soal hanya menampilkan satu preposisi valid sebagai jawaban dan membuang yang lain dari pilihan.
   SRS: kunci '<id>|<mode>|<kata>|<preposisi>'. */
const PVM={v:'Verba + preposisi',a:'Adjektiva + preposisi'};
const PVEN=`listen|to|She likes to listen ~ music.|Dia suka mendengarkan musik.|A1|v
wait|for|We are waiting ~ the bus.|Kami menunggu bus.|A1|v|on
look|at|Look ~ this picture!|Lihat gambar ini!|A1|v
look|for|I am looking ~ my keys.|Aku sedang mencari kunciku.|A2|v
look|after|She looks ~ her little brother.|Dia menjaga adik kecilnya.|B1|v
talk|to~with|I want to talk ~ my teacher.|Aku ingin berbicara dengan guruku.|A1|v
arrive|at|The train arrives ~ the station at six.|Kereta tiba di stasiun pukul enam.|A2|v
belong|to|This book belongs ~ my sister.|Buku ini milik adikku.|A2|v
think|about~of|I am thinking ~ my holiday.|Aku sedang memikirkan liburanku.|A2|v
ask|for|He asked ~ a glass of water.|Dia meminta segelas air.|A2|v
pay|for|Who is paying ~ the dinner?|Siapa yang membayar makan malam?|A2|v
laugh|at|Don't laugh ~ me!|Jangan menertawakanku!|A2|v
agree|with|I agree ~ you.|Aku setuju denganmu.|A2|v
worry|about|Don't worry ~ the exam.|Jangan khawatir soal ujian.|A2|v
reply|to|He replied ~ my email yesterday.|Dia membalas emailku kemarin.|B1|v
thank|for|Thank you ~ your help.|Terima kasih atas bantuanmu.|A2|v
invite|to|She invited us ~ her birthday party.|Dia mengundang kami ke pesta ulang tahunnya.|A2|v
hope|for|We are hoping ~ good weather.|Kami berharap cuaca bagus.|B1|v
dream|of~about|He dreams ~ a big house.|Dia memimpikan rumah besar.|B1|v
search|for|They are searching ~ the lost child.|Mereka mencari anak yang hilang.|B1|v
depend|on|It depends ~ the weather.|Itu tergantung cuaca.|B1|v
succeed|in|She succeeded ~ passing the exam.|Dia berhasil lulus ujian.|B1|v
apologize|for|He apologized ~ being late.|Dia minta maaf karena terlambat.|B1|v
complain|about~of|She complained ~ the noise.|Dia mengeluh soal kebisingan.|B1|v
believe|in|Do you believe ~ ghosts?|Apakah kamu percaya hantu?|B1|v
rely|on|You can rely ~ me.|Kamu bisa mengandalkanku.|B1|v
focus|on|I need to focus ~ my work.|Aku perlu berfokus pada pekerjaanku.|B1|v
concentrate|on|Please concentrate ~ the lesson.|Tolong berkonsentrasilah pada pelajaran.|B1|v
apply|for|She applied ~ a new job.|Dia melamar pekerjaan baru.|B1|v
spend|on|She spends a lot of money ~ clothes.|Dia menghabiskan banyak uang untuk pakaian.|B1|v
consist|of|The team consists ~ ten players.|Tim itu terdiri dari sepuluh pemain.|B1|v
lead|to|This road leads ~ the beach.|Jalan ini menuju pantai.|B1|v
insist|on|He insisted ~ paying the bill.|Dia berkeras membayar tagihan.|B2|v
participate|in|Everyone participated ~ the discussion.|Semua orang ikut serta dalam diskusi.|B2|v
suffer|from|He suffers ~ headaches.|Dia menderita sakit kepala.|B2|v
prevent|from|The rain prevented us ~ going out.|Hujan mencegah kami keluar.|B2|v
accuse|of|They accused him ~ stealing.|Mereka menuduhnya mencuri.|B2|v
benefit|from|Many people benefit ~ this program.|Banyak orang mendapat manfaat dari program ini.|B2|v
contribute|to|Everyone contributed ~ the project.|Semua orang berkontribusi pada proyek itu.|B2|v
recover|from|She is recovering ~ a serious illness.|Dia pulih dari penyakit serius.|B2|v
afraid|of|I am afraid ~ spiders.|Aku takut pada laba-laba.|A1|a
good|at|She is good ~ drawing.|Dia pandai menggambar.|A1|a
interested|in|He is interested ~ history.|Dia tertarik pada sejarah.|A2|a
proud|of|We are proud ~ our team.|Kami bangga akan tim kami.|A2|a
married|to|She is married ~ a doctor.|Dia menikah dengan seorang dokter.|A2|a
different|from~to|This city is very different ~ my hometown.|Kota ini sangat berbeda dari kampung halamanku.|A2|a
angry|with~at|She was angry ~ her brother.|Dia marah pada adiknya.|A2|a|about
excited|about|The children are excited ~ the trip.|Anak-anak antusias soal perjalanan itu.|A2|a|by
worried|about|He is worried ~ his exam.|Dia khawatir soal ujiannya.|A2|a|over
famous|for|Paris is famous ~ its museums.|Paris terkenal karena museum-museumnya.|A2|a
keen|on|He is keen ~ football.|Dia sangat suka sepak bola.|B1|a
tired|of|I am tired ~ waiting.|Aku bosan menunggu.|B1|a|from
responsible|for|Who is responsible ~ this mistake?|Siapa yang bertanggung jawab atas kesalahan ini?|B1|a|to
jealous|of|He is jealous ~ his brother.|Dia iri pada kakaknya.|B1|a
similar|to|Your phone is similar ~ mine.|Ponselmu mirip milikku.|B1|a|with
satisfied|with|Are you satisfied ~ the result?|Apakah kamu puas dengan hasilnya?|B1|a|by
surprised|at~by|I was surprised ~ the news.|Aku terkejut oleh kabar itu.|B1|a|about
crazy|about|She is crazy ~ chocolate.|Dia tergila-gila pada cokelat.|B1|a
fond|of|She is fond ~ her grandmother.|Dia sayang pada neneknya.|B1|a
allergic|to|He is allergic ~ peanuts.|Dia alergi kacang.|B1|a
capable|of|She is capable ~ running a company.|Dia mampu menjalankan perusahaan.|B2|a
dependent|on|The child is still dependent ~ his parents.|Anak itu masih bergantung pada orang tuanya.|B2|a
guilty|of|He was found guilty ~ the crime.|Dia dinyatakan bersalah atas kejahatan itu.|B2|a|about
stare|at|He stared ~ the strange painting.|Dia menatap lukisan aneh itu.|B1|v
shout|at|Don't shout ~ the children.|Jangan membentak anak-anak.|B1|v
shout|to|She shouted ~ me from across the street.|Dia berteriak kepadaku dari seberang jalan.|B1|v
deal|with|We must deal ~ this problem.|Kita harus menangani masalah ini.|B1|v
cope|with|She copes ~ stress very well.|Dia mengatasi stres dengan sangat baik.|B2|v
vote|for|Who did you vote ~?|Kamu memilih siapa?|B1|v
happen|to|What happened ~ your car?|Apa yang terjadi pada mobilmu?|A2|v
speak|to~with|Can I speak ~ the manager?|Bolehkah saya berbicara dengan manajernya?|A2|v
differ|from|Her opinion differs ~ mine.|Pendapatnya berbeda dari pendapatku.|B2|v
refer|to|He referred ~ my report in the meeting.|Dia merujuk laporanku dalam rapat.|B2|v
object|to|I object ~ this decision.|Aku keberatan pada keputusan ini.|B2|v
adapt|to|It takes time to adapt ~ a new city.|Butuh waktu untuk menyesuaikan diri dengan kota baru.|B2|v
fight|against|They fight ~ poverty.|Mereka melawan kemiskinan.|B2|v|for
fight|for|They fight ~ equal rights.|Mereka memperjuangkan hak yang setara.|B2|v
result|in|Heavy rain resulted ~ floods.|Hujan deras mengakibatkan banjir.|B2|v
result|from|The floods resulted ~ heavy rain.|Banjir itu diakibatkan hujan deras.|B2|v
late|for|He was late ~ work.|Dia terlambat ke kantor.|A2|a
ready|for|Are you ready ~ the test?|Apakah kamu siap menghadapi ujian?|A2|a
bad|at|I am bad ~ cooking.|Aku payah memasak.|A2|a
sorry|about~for|I'm sorry ~ the mess.|Aku minta maaf soal kekacauan ini.|A2|a
kind|to|She is kind ~ animals.|Dia baik kepada binatang.|A2|a
close|to|The hotel is close ~ the beach.|Hotel itu dekat dengan pantai.|A2|a
polite|to|Be polite ~ the guests.|Bersikaplah sopan kepada para tamu.|B1|a
nervous|about|He is nervous ~ the interview.|Dia gugup soal wawancara itu.|B1|a|of
annoyed|with~at|She was annoyed ~ him.|Dia kesal padanya.|B1|a
bored|with~of|I am bored ~ this game.|Aku bosan dengan permainan ini.|B1|a
disappointed|with~in|We were disappointed ~ the service.|Kami kecewa dengan layanannya.|B1|a
grateful|for|I am grateful ~ your support.|Aku berterima kasih atas dukunganmu.|B1|a
typical|of|That is typical ~ him.|Itu khas dirinya.|B2|a
aware|of|Are you aware ~ the risks?|Apakah kamu sadar akan risikonya?|B2|a
ashamed|of|He is ashamed ~ his behaviour.|Dia malu akan perilakunya.|B2|a
short|of|We are short ~ money this month.|Kami kekurangan uang bulan ini.|B2|a`;
const PVDE=`warten|auf|Ich warte ~ den Bus.|Aku menunggu bus.|A1|v
sich freuen|auf|Wir freuen uns ~ die Ferien.|Kami menantikan liburan.|A2|v
sich freuen|über|Ich freue mich ~ das Geschenk.|Aku senang dengan hadiah itu.|A2|v
denken|an|Er denkt oft ~ seine Familie.|Dia sering memikirkan keluarganya.|A2|v
sich interessieren|für|Ich interessiere mich ~ Musik.|Aku tertarik pada musik.|A2|v
sprechen|über|Wir sprechen ~ das Wetter.|Kami membicarakan cuaca.|A2|v
sprechen|mit|Sie spricht ~ ihrer Lehrerin.|Dia berbicara dengan gurunya.|A2|v
fragen|nach|Ich frage ~ dem Weg.|Aku menanyakan jalan.|A2|v
sich kümmern|um|Sie kümmert sich ~ die Kinder.|Dia mengurus anak-anak.|A2|v
Angst haben|vor|Das Kind hat Angst ~ dem Hund.|Anak itu takut pada anjing.|A2|v
erzählen|von|Er erzählt ~ seiner Reise.|Dia bercerita tentang perjalanannya.|A2|v
sich erinnern|an|Sie erinnert sich gern ~ den Urlaub.|Dia senang mengingat liburan itu.|B1|v
träumen|von|Er träumt ~ einem neuen Auto.|Dia bermimpi tentang mobil baru.|B1|v
teilnehmen|an|Alle nehmen ~ dem Kurs teil.|Semua mengikuti kursus itu.|B1|v
glauben|an|Ich glaube ~ die Liebe.|Aku percaya pada cinta.|B1|v
hoffen|auf|Wir hoffen ~ gutes Wetter.|Kami berharap cuaca bagus.|B1|v
bitten|um|Sie bittet ihn ~ Hilfe.|Dia meminta bantuan darinya.|B1|v
sich bewerben|um|Er bewirbt sich ~ eine Stelle.|Dia melamar sebuah posisi.|B1|v
sich verlassen|auf|Du kannst dich ~ mich verlassen.|Kamu bisa mengandalkanku.|B1|v
sich gewöhnen|an|Ich gewöhne mich ~ das Klima.|Aku membiasakan diri dengan iklim.|B1|v
sich beschäftigen|mit|Er beschäftigt sich ~ Geschichte.|Dia menekuni sejarah.|B1|v
abhängen|von|Das hängt ~ dem Wetter ab.|Itu tergantung cuaca.|B1|v
bestehen|aus|Das Frühstück besteht ~ Brot und Käse.|Sarapan terdiri dari roti dan keju.|B1|v
suchen|nach|Wir suchen ~ einer Lösung.|Kami mencari solusi.|B1|v
riechen|nach|Es riecht ~ frischem Brot.|Baunya seperti roti segar.|B1|v
warnen|vor|Sie warnt ihn ~ dem Hund.|Dia memperingatkannya tentang anjing itu.|B1|v
sich entschuldigen|für|Ich entschuldige mich ~ den Fehler.|Aku minta maaf atas kesalahan itu.|B1|v
sich beschweren|über|Sie beschwert sich ~ den Service.|Dia mengeluh soal layanan.|B1|v
sich konzentrieren|auf|Ich konzentriere mich ~ die Arbeit.|Aku berkonsentrasi pada pekerjaan.|B1|v
achten|auf|Bitte achte ~ die Kinder.|Tolong perhatikan anak-anak.|B1|v
sich verlieben|in|Er verliebt sich ~ eine Kollegin.|Dia jatuh cinta pada rekan kerja.|B1|v
einladen|zu|Ich lade dich ~ meiner Party ein.|Aku mengundangmu ke pestaku.|B1|v
sich vorbereiten|auf|Ich bereite mich ~ die Prüfung vor.|Aku mempersiapkan ujian.|B1|v
diskutieren|über|Wir diskutieren ~ das Thema.|Kami mendiskusikan topik itu.|B1|v
sich bedanken|für|Ich bedanke mich ~ die Einladung.|Aku berterima kasih atas undangan itu.|B1|v
gehören|zu|Er gehört ~ den besten Spielern.|Dia termasuk pemain terbaik.|B1|v
sich ärgern|über|Er ärgert sich ~ den Lärm.|Dia kesal karena kebisingan.|B1|v
leiden|an|Er leidet ~ einer Krankheit.|Dia menderita suatu penyakit.|B2|v
leiden|unter|Er leidet ~ dem Lärm.|Dia terganggu oleh kebisingan.|B2|v
kämpfen|für|Sie kämpft ~ ihre Rechte.|Dia memperjuangkan haknya.|B2|v
kämpfen|gegen|Wir kämpfen ~ den Klimawandel.|Kami melawan perubahan iklim.|B2|v
sich sorgen|um|Sie sorgt sich ~ ihre Mutter.|Dia mengkhawatirkan ibunya.|B2|v
verzichten|auf|Ich verzichte ~ Zucker.|Aku berpantang gula.|B2|v
gut|in|Sie ist ~ Mathe gut.|Dia pandai matematika.|A1|a
schlecht|in|Er ist ~ Sport schlecht.|Dia payah olahraga.|A2|a
stolz|auf|Sie ist stolz ~ ihren Sohn.|Dia bangga pada putranya.|A2|a
zufrieden|mit|Ich bin zufrieden ~ dem Ergebnis.|Aku puas dengan hasilnya.|A2|a
verliebt|in|Er ist ~ seine Nachbarin verliebt.|Dia jatuh cinta pada tetangganya.|A2|a
fertig|mit|Bist du schon ~ deinen Hausaufgaben fertig?|Apakah kamu sudah selesai dengan PR-mu?|A2|a
verheiratet|mit|Sie ist seit zehn Jahren ~ ihm verheiratet.|Dia sudah sepuluh tahun menikah dengannya.|A2|a
freundlich|zu|Er ist immer ~ allen freundlich.|Dia selalu ramah kepada semua orang.|A2|a
müde|von|Ich bin ~ der Arbeit müde.|Aku lelah karena pekerjaan.|A2|a
abhängig|von|Das Kind ist noch ~ den Eltern abhängig.|Anak itu masih bergantung pada orang tuanya.|B1|a
begeistert|von|Wir sind ~ dem Konzert begeistert.|Kami terpukau oleh konser itu.|B1|a
glücklich|über|Sie ist ~ die gute Nachricht glücklich.|Dia bahagia atas kabar baik itu.|B1|a
interessiert|an|Er ist ~ dem Job interessiert.|Dia berminat pada pekerjaan itu.|B1|a
neugierig|auf|Ich bin ~ das Ergebnis neugierig.|Aku penasaran akan hasilnya.|B1|a
verantwortlich|für|Wer ist ~ den Fehler verantwortlich?|Siapa yang bertanggung jawab atas kesalahan itu?|B1|a
typisch|für|Das ist ~ ihn typisch.|Itu khas dirinya.|B1|a
böse|auf|Sie ist ~ ihren Bruder böse.|Dia marah pada adiknya.|B1|a
bekannt|für|Die Stadt ist ~ ihren Käse bekannt.|Kota itu terkenal karena kejunya.|B1|a
reich|an|Obst ist ~ Vitaminen reich.|Buah kaya akan vitamin.|B1|a
traurig|über|Er ist ~ den Verlust traurig.|Dia sedih karena kehilangan itu.|B1|a
eifersüchtig|auf|Er ist ~ seinen Bruder eifersüchtig.|Dia cemburu pada kakaknya.|B1|a
allergisch|gegen|Sie ist ~ Nüsse allergisch.|Dia alergi kacang.|B1|a
zuständig|für|Wer ist ~ diese Abteilung zuständig?|Siapa yang bertanggung jawab atas bagian ini?|B2|a
überzeugt|von|Ich bin ~ seiner Idee überzeugt.|Aku yakin akan idenya.|B2|a
schreiben|an|Ich schreibe ~ meinen Freund.|Aku menulis kepada temanku.|A2|v
lachen|über|Sie lacht ~ den Witz.|Dia menertawakan lelucon itu.|B1|v
telefonieren|mit|Er telefoniert ~ seiner Mutter.|Dia menelepon ibunya.|A2|v
sich verabreden|mit|Er verabredet sich ~ einem Freund.|Dia janjian dengan seorang teman.|A2|v
sich unterhalten|mit|Sie unterhält sich ~ dem Nachbarn.|Dia mengobrol dengan tetangga.|A2|v
gratulieren|zu|Wir gratulieren dir ~ deinem Geburtstag.|Kami mengucapkan selamat ulang tahun padamu.|A2|v
passen|zu|Das passt ~ deiner Jacke.|Itu cocok dengan jaketmu.|A2|v
danken|für|Wir danken euch ~ die Hilfe.|Kami berterima kasih atas bantuan kalian.|A2|v
hören|auf|Er hört ~ seine Eltern.|Dia menurut pada orang tuanya.|B1|v
sparen|für|Er spart ~ ein Auto.|Dia menabung untuk mobil.|B1|v
sich fürchten|vor|Das Kind fürchtet sich ~ dem Gewitter.|Anak itu takut petir.|B1|v
sich erkundigen|nach|Er erkundigt sich ~ dem Preis.|Dia menanyakan harga.|B1|v
sich entscheiden|für|Ich entscheide mich ~ das blaue Kleid.|Aku memilih gaun biru.|B1|v
gehen|um|Es geht ~ die Zukunft.|Ini soal masa depan.|B1|v
schwärmen|von|Sie schwärmt ~ ihrem Urlaub.|Dia memuji-muji liburannya.|B2|v
trinken|auf|Er trinkt ~ dein Wohl.|Dia bersulang untuk kesehatanmu.|B2|v
zweifeln|an|Sie zweifelt ~ seiner Ehrlichkeit.|Dia meragukan kejujurannya.|B2|v
halten|von|Ich halte nichts ~ dieser Idee.|Aku tidak setuju dengan ide ini.|B2|v
rechnen|mit|Ich rechne ~ deiner Hilfe.|Aku mengandalkan bantuanmu.|B2|v
schützen|vor|Er schützt sich ~ der Sonne.|Dia melindungi diri dari matahari.|B2|v
bestehen|auf|Wir bestehen ~ einer Antwort.|Kami berkeras meminta jawaban.|B2|v
sich handeln|um|Es handelt sich ~ ein Missverständnis.|Ini soal sebuah kesalahpahaman.|B2|v
nett|zu|Er ist immer ~ allen nett.|Dia selalu baik kepada semua orang.|A2|a
gespannt|auf|Ich bin ~ die Antwort gespannt.|Aku penasaran akan jawabannya.|B1|a
voll|von|Der Raum ist ~ Menschen voll.|Ruangan itu penuh orang.|B1|a
beliebt|bei|Der Sänger ist ~ jungen Leuten beliebt.|Penyanyi itu disukai anak muda.|B2|a
gewöhnt|an|Ich bin ~ die Kälte gewöhnt.|Aku terbiasa dengan dingin.|B2|a
schuld|an|Wer ist ~ dem Unfall schuld?|Siapa yang bersalah atas kecelakaan itu?|B2|a
arm|an|Das Land ist ~ Rohstoffen arm.|Negara itu miskin sumber daya.|B2|a
enttäuscht|von|Sie ist ~ dem Film enttäuscht.|Dia kecewa pada film itu.|B2|a`;
const PVNL=`wachten|op|Wij wachten ~ de bus.|Kami menunggu bus.|A1|v
kijken|naar|Ik kijk ~ een film.|Aku menonton film.|A1|v
luisteren|naar|Zij luistert ~ muziek.|Dia mendengarkan musik.|A1|v
houden|van|Ik houd ~ chocolade.|Aku suka cokelat.|A1|v
praten|met|Ik praat ~ mijn buurman.|Aku berbicara dengan tetanggaku.|A1|v
denken|aan|Ik denk vaak ~ mijn familie.|Aku sering memikirkan keluargaku.|A2|v
denken|over|Wat denk je ~ dit plan?|Bagaimana pendapatmu tentang rencana ini?|A2|v
zoeken|naar|Wij zoeken ~ een oplossing.|Kami mencari solusi.|A2|v
vragen|om|Hij vraagt ~ hulp.|Dia meminta bantuan.|A2|v
vragen|naar|Zij vraagt ~ de weg.|Dia menanyakan jalan.|A2|v
praten|over|Wij praten ~ het weer.|Kami membicarakan cuaca.|A2|v
lachen|om|Zij lacht ~ de grap.|Dia menertawakan lelucon itu.|A2|v
bellen|met|Ik bel ~ mijn moeder.|Aku menelepon ibuku.|A2|v
beginnen|met|Wij beginnen ~ de les.|Kami memulai pelajaran.|A2|v
zich verheugen|op|Wij verheugen ons ~ de vakantie.|Kami menantikan liburan.|B1|v
zich ergeren|aan|Hij ergert zich ~ het lawaai.|Dia kesal pada kebisingan.|B1|v
geloven|in|Geloof jij ~ spoken?|Apakah kamu percaya hantu?|B1|v
afhangen|van|Dat hangt ~ het weer af.|Itu tergantung cuaca.|B1|v
bestaan|uit|De groep bestaat ~ tien mensen.|Kelompok itu terdiri dari sepuluh orang.|B1|v
deelnemen|aan|Wij nemen ~ de wedstrijd deel.|Kami ikut serta dalam pertandingan.|B1|v
solliciteren|naar|Zij solliciteert ~ een baan.|Dia melamar pekerjaan.|B1|v
slagen|voor|Hij is ~ zijn examen geslaagd.|Dia lulus ujiannya.|B1|v
zorgen|voor|Zij zorgt ~ haar oma.|Dia merawat neneknya.|B1|v
wennen|aan|Ik moet ~ het klimaat wennen.|Aku harus membiasakan diri dengan iklim.|B1|v
stoppen|met|Hij stopt ~ roken.|Dia berhenti merokok.|B1|v
trouwen|met|Zij trouwt ~ een arts.|Dia menikah dengan seorang dokter.|B1|v
rekenen|op|Je kunt ~ mij rekenen.|Kamu bisa mengandalkanku.|B1|v
twijfelen|aan|Ik twijfel ~ zijn woorden.|Aku meragukan kata-katanya.|B2|v
bang|voor|Ik ben bang ~ spinnen.|Aku takut laba-laba.|A1|a
goed|in|Zij is goed ~ tekenen.|Dia pandai menggambar.|A1|a
trots|op|Wij zijn trots ~ ons team.|Kami bangga pada tim kami.|A2|a
blij|met|Ik ben blij ~ het cadeau.|Aku senang dengan hadiah itu.|A2|a
boos|op|Zij is boos ~ haar broer.|Dia marah pada adiknya.|A2|a
verliefd|op|Zij is verliefd ~ een collega.|Dia jatuh cinta pada rekan kerja.|A2|a
geïnteresseerd|in|Zij is geïnteresseerd ~ kunst.|Dia tertarik pada seni.|A2|a
slecht|in|Hij is slecht ~ wiskunde.|Dia payah matematika.|A2|a
aardig|voor~tegen|Zij is erg aardig ~ iedereen.|Dia sangat baik kepada semua orang.|A2|a
getrouwd|met|Zij is al tien jaar ~ hem getrouwd.|Dia sudah sepuluh tahun menikah dengannya.|A2|a
dol|op|Hij is dol ~ voetbal.|Dia gemar sekali sepak bola.|B1|a
jaloers|op|Hij is jaloers ~ zijn broer.|Dia iri pada kakaknya.|B1|a
tevreden|met|Ben je tevreden ~ het resultaat?|Apakah kamu puas dengan hasilnya?|B1|a
gewend|aan|Ik ben ~ de kou gewend.|Aku sudah terbiasa dengan dingin.|B1|a
afhankelijk|van|Het kind is nog ~ zijn ouders afhankelijk.|Anak itu masih bergantung pada orang tuanya.|B1|a
verantwoordelijk|voor|Wie is ~ deze fout verantwoordelijk?|Siapa yang bertanggung jawab atas kesalahan ini?|B1|a
moe|van|Ik ben moe ~ het wachten.|Aku lelah menunggu.|B1|a
verbaasd|over|Zij is verbaasd ~ het nieuws.|Dia terkejut oleh kabar itu.|B1|a
nieuwsgierig|naar|Ik ben ~ de uitslag nieuwsgierig.|Aku penasaran soal hasilnya.|B1|a
allergisch|voor|Hij is ~ noten allergisch.|Dia alergi kacang.|B1|a
bekend|om|Amsterdam is bekend ~ zijn grachten.|Amsterdam terkenal karena kanal-kanalnya.|B1|a
bekend|met|Ik ben goed ~ de stad bekend.|Aku mengenal baik kota ini.|B1|a
teleurgesteld|in|Hij is teleurgesteld ~ zijn vriend.|Dia kecewa pada temannya.|B2|a
schrijven|over|Hij schrijft ~ zijn reis.|Dia menulis tentang perjalanannya.|A2|v
vertellen|over|Zij vertelt ~ haar vakantie.|Dia bercerita tentang liburannya.|A2|v
spreken|met|Kan ik ~ de directeur spreken?|Bolehkah saya berbicara dengan direktur?|A2|v
spreken|over|Wij spreken ~ politiek.|Kami berbicara soal politik.|A2|v
antwoorden|op|Zij antwoordt ~ de vraag.|Dia menjawab pertanyaan itu.|A2|v
uitnodigen|voor|Zij nodigt ons ~ het feest uit.|Dia mengundang kami ke pesta.|A2|v
werken|aan|Wij werken ~ een project.|Kami mengerjakan sebuah proyek.|A2|v
meedoen|aan|Doe je ~ de wedstrijd mee?|Apakah kamu ikut pertandingan?|A2|v
genieten|van|Wij genieten ~ de zon.|Kami menikmati matahari.|A2|v
nadenken|over|Ik denk ~ het probleem na.|Aku memikirkan masalah itu.|B1|v
klagen|over|Hij klaagt ~ het eten.|Dia mengeluh soal makanan.|B1|v
reageren|op|Hij reageert ~ mijn e-mail.|Dia menanggapi emailku.|B1|v
letten|op|Let ~ de kinderen.|Perhatikan anak-anak.|B1|v
passen|bij|Die jas past ~ jouw broek.|Jaket itu cocok dengan celanamu.|B1|v
bedanken|voor|Ik bedank je ~ je hulp.|Aku berterima kasih atas bantuanmu.|B1|v
sparen|voor|Hij spaart ~ een auto.|Dia menabung untuk mobil.|B1|v
droomen|van|Hij droomt ~ een groot huis.|Dia memimpikan rumah besar.|B1|v
ruiken|naar|Het ruikt ~ vers brood.|Baunya seperti roti segar.|B1|v
smaken|naar|De soep smaakt ~ knoflook.|Sup itu terasa bawang putih.|B1|v
waarschuwen|voor|Ik waarschuw je ~ de hond.|Aku memperingatkanmu tentang anjing itu.|B1|v
zich concentreren|op|Ik concentreer me ~ mijn werk.|Aku berkonsentrasi pada pekerjaanku.|B1|v
zich voorbereiden|op|Zij bereiden zich ~ het examen voor.|Mereka mempersiapkan ujian.|B1|v
lijden|aan|Hij lijdt ~ een ziekte.|Dia menderita suatu penyakit.|B2|v
lijden|onder|Zij lijdt ~ de hitte.|Dia menderita karena panas.|B2|v
vechten|tegen|Zij vechten ~ armoede.|Mereka melawan kemiskinan.|B2|v|voor
protesteren|tegen|Mensen protesteren ~ de maatregel.|Orang-orang memprotes aturan itu.|B2|v
profiteren|van|Veel mensen profiteren ~ deze regeling.|Banyak orang mendapat manfaat dari aturan ini.|B2|v
zich schamen|voor|Hij schaamt zich ~ zijn gedrag.|Dia malu akan perilakunya.|B2|v
zich interesseren|voor|Ik interesseer me ~ geschiedenis.|Aku tertarik pada sejarah.|B2|v
klaar|met|Ben je al ~ je huiswerk klaar?|Apakah kamu sudah selesai dengan PR-mu?|A2|a
bezig|met|Zij is ~ haar werk bezig.|Dia sedang sibuk dengan pekerjaannya.|A2|a
klaar|voor|Zijn jullie ~ het examen klaar?|Apakah kalian siap untuk ujian?|B1|a
vol|van~met|De kamer is ~ mensen vol.|Ruangan itu penuh orang.|B1|a
dankbaar|voor|Ik ben ~ je hulp dankbaar.|Aku berterima kasih atas bantuanmu.|B1|a
ongerust|over|Zij is ~ haar zoon ongerust.|Dia mengkhawatirkan putranya.|B1|a
blij|over|Ik ben ~ het goede nieuws blij.|Aku senang dengan kabar baik itu.|B1|a
gelukkig|met|Ik ben ~ mijn baan gelukkig.|Aku bahagia dengan pekerjaanku.|B1|a
typisch|voor|Dat is ~ hem typisch.|Itu khas dirinya.|B1|a
gezond|voor|Groente is gezond ~ iedereen.|Sayur sehat untuk semua orang.|B1|a
gevoelig|voor|Hij is ~ kou gevoelig.|Dia peka terhadap dingin.|B2|a
rijk|aan|Fruit is ~ vitamines rijk.|Buah kaya akan vitamin.|B2|a
arm|aan|Dit gebied is ~ water arm.|Daerah ini miskin air.|B2|a
bevriend|met|Zij is ~ hem bevriend.|Dia berteman dengannya.|B2|a`;
const PVPOOL={en:['of','to','for','on','in','at','with','from','about','by','into','over','after','against','under'],de:['auf','an','für','über','mit','von','um','vor','nach','zu','in','aus','gegen','bei','unter'],nl:['op','aan','voor','over','met','van','om','naar','in','uit','tegen','bij','door','onder']};
const pvSp=t=>t.split('\n').map(l=>{const a=l.split('|'),al=a[1].split('~');return{k:a[0],p:al[0],alts:al,s:a[2],tr:a[3],lv:a[4],t:a[5],ban:a[6]?a[6].split('~'):[]}});
const PV={en:pvSp(PVEN),de:pvSp(PVDE),nl:pvSp(PVNL)};
const PVID={pve:'en',pvd:'de',pvn:'nl'};
const pvSh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* semua preposisi valid untuk satu kata (seluruh baris + alternatif) */
const pvValid=(L,k)=>{const s=new Set();for(const x of PV[L])if(x.k==k)x.alts.forEach(p=>s.add(p));return s};
function pvOpts(L,x,ok){const val=pvValid(L,x.k),ban=new Set(x.ban);for(const y of PV[L])if(y.k==x.k)y.ban.forEach(b=>ban.add(b));
 const d=pvSh(PVPOOL[L].filter(p=>!val.has(p)&&!ban.has(p))).slice(0,5);return pvSh([ok].concat(d))}
function pvCells(L,pre){return o=>{const c=[],M=o.modes||[];for(const x of PV[L])if(M.includes(x.t))c.push({k:pre+x.t+'|'+x.k+'|'+x.p,m:x.t,x,lv:x.lv});return c}}
function pvMake(L,g){return cell=>{const x=cell.x,ok=x.alts[Math.random()*x.alts.length|0],sp=x.s.split('~'),full=sp[0]+ok+sp[1],all=[...pvValid(L,x.k)];
 const others=PV[L].filter(y=>y.k==x.k&&y!==x).map(y=>`${esc(y.k)} + <b>${esc(y.alts.join(' / '))}</b>: ${esc(y.s.replace('~',y.p))}`);
 return{g,k:cell.k,L,cell:(cell.m=='v'?'Preposisi · verba':'Preposisi · adjektiva')+' · '+x.lv,blanks:[{lab:'Preposisi',opts:pvOpts(L,x,ok),ok:[ok],soft:[]}],parts:[sp[0],0,sp[1]],tr:x.tr,
  expl:`<b>${esc(x.k)}</b> + <b>${esc(x.alts.join(' / '))}</b> (${cell.m=='v'?'verba':'adjektiva'}).<br>${esc(full)}${others.length?'<br><small>Pola lain untuk kata ini: '+others.join(' · ')+'</small>':''}`,fullTxt:full,say:()=>full}}}
const PVT={pve:['Preposisi Verba & Adjektiva Inggris','listen to, wait for, depend on, succeed in · afraid of, good at, proud of, married to … Pilih preposisi yang tepat untuk blank.','EN','en'],pvd:['Preposisi Verba & Adjektiva Jerman','warten auf, sich freuen über, kämpfen gegen · stolz auf, zufrieden mit, verliebt in … Pilih preposisi yang tepat untuk blank.','DE','de'],pvn:['Preposisi Verba & Adjektiva Belanda','wachten op, kijken naar, houden van · bang voor, trots op, blij met … Pilih preposisi yang tepat untuk blank.','NL','nl']};
for(const g of Object.keys(PVID)){const L=PVID[g],pre=g+'|';
 GXX[g]={pre,lvl:['A1','A2','B1','B2'],modes:PVM,def:{n:8,r:200,modes:['v','a']},cells:pvCells(L,pre),make:pvMake(L,g),
  note:'<small>Verba + preposisi (v) dan adjektiva + preposisi (a). Satu kata bisa punya beberapa pola (mis. denken aan / denken over). Level kosong = semua level.</small>'};
 GXL.push({id:g,ic:PVT[g][2]=='EN'?'of':PVT[g][2]=='DE'?'auf':'op',t:PVT[g][0],d:PVT[g][1],tag:PVT[g][2],lg:PVT[g][3]})}
;
/* ===== gamedata14.js ===== */
/* ===== Game Grammar Cloze (gcl_zh · gcl_ja · gcl_de · gcl_nl · gcl_en · gcl_eo) v7.88 — mesin GXX (games2.js) =====
   Satu sel = satu kartu grammar (D.G) × satu soal. Kunci SRS stabil: 'gc|<id kartu>|<n>' (id kartu = g[0], mis. 'g|zh|HSK 1|Judul').
   TIDAK memakai Pustaka: soal berasal dari bank GCX (berkas gamedata15.js dst., dibuat oleh tools/gcl_build.py dari tools/gcl_src/*.txt).
   GCX = {idKartu: [soal, …]}; soal = [kalimat dengan ___, jawaban, terjemah Indonesia, petunjuk, romanisasi, pengecoh terlarang]
     · satu celah : jawaban = [utama, ...alternatif sah]
     · dua+ celah : jawaban = [celah1, celah2, …] dan tiap celah = 'teks' atau [utama, ...alternatif]
     · romanisasi (zh/ja) = kalimat penuh dengan jawaban utama; pengecoh terlarang = array jawaban yang tidak boleh jadi pilihan (ambigu).
   Mode: c = pilih jawaban (6 opsi, pengecoh otomatis dari jawaban kartu lain di bahasa/level yang sama) · t = ketik jawaban.
   Laporan pribadi (🚩) tersimpan di GXO(g).ov[kunci] = {add:['celah:jawaban'], rej:[…], skip:1}. */
const GCX={};
const GCLG=['zh','ja','de','nl','en','eo'];
const GCN={zh:'Mandarin',ja:'Jepang',de:'Jerman',nl:'Belanda',en:'Inggris',eo:'Esperanto'};
const GCV={zh:['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5'],ja:['N5','N4','N3','N2','N1'],de:['A1','A2','B1','B2','C1'],nl:['A1','A2','B1','B2','C1','C2'],en:['A1','A2','B1','B2','C1','C2'],eo:['A1','A2','B1','B2','C1','C2']};
const GCM={c:'Pilih jawaban',t:'Ketik jawaban'};
/* panjang kalimat (v7.91): satuan = aksara (zh/ja, tanpa spasi & tanda baca; celah dihitung 1 per jawaban utama) atau kata (bahasa lain); ambang [maks pendek, maks sedang] per bahasa */
const GCLN={s:'Pendek',m:'Sedang',l:'Panjang'},GCLT={zh:[6,8],ja:[9,15],de:[4,6],def:[5,8]};
function gcLen(q,L){const t=String(q[0]).replace(/___/g,' X '),n=(L=='zh'||L=='ja')?t.replace(/[\s　。，！？、…・,.!?;；:：“”"'‘’「」『』（）()—-]/g,'').length:t.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length,th=GCLT[L]||GCLT.def;return n<=th[0]?'s':n<=th[1]?'m':'l'}
let GCI=null;
function gcCards(){if(!GCI){GCI={};for(const g of D.G){(GCI[g[1]]||(GCI[g[1]]=[])).push(g)}}return GCI}
const gcLv=g=>String(g[2]);
function gcLvCount(L){const uq=gcUq(L),n={};GCV[L].forEach(v=>n[v]=0);for(const c of(gcCards()[L]||[])){const v=gcLv(c);if(v in n)n[v]+=((GCX[c[0]]||[]).length)+((uq[c[0]]||[]).length)}return GCV[L].map(v=>v+' '+n[v]).join(' · ')}
const gcNGap=s=>(String(s).match(/___/g)||[]).length;
/* jawaban per celah: array (celah) of array (alternatif); alternatif pertama = utama */
function gcGaps(q){const a=q[1],n=gcNGap(q[0]);return n<2?[a.map(String)]:a.map(z=>Array.isArray(z)?z.map(String):[String(z)])}
const gcOvOf=(o,k)=>{const e=(o.ov||{})[k]||{};return{add:e.add||[],rej:e.rej||[],skip:!!e.skip}};
/* jawaban sah setelah laporan pribadi: tolak (rej) dibuang bila masih ada sisa, tambah (add) dimasukkan */
function gcValid(o,k,gaps){const e=gcOvOf(o,k);return gaps.map((a,i)=>{let v=a.filter(z=>!e.rej.includes(i+':'+z));if(!v.length)v=a.slice();for(const z of e.add){const p=z.indexOf(':');if(+z.slice(0,p)===i&&!v.includes(z.slice(p+1)))v.push(z.slice(p+1))}return v})}
/* normalisasi jawaban ketikan */
const GCDE={'ä':'ae','ö':'oe','ü':'ue','ß':'ss'},GCEO={cx:'ĉ',gx:'ĝ',hx:'ĥ',jx:'ĵ',sx:'ŝ',ux:'ŭ'};
function gcNorm(s,L){s=String(s==null?'':s).normalize('NFC').toLowerCase().replace(/[’‘`´]/g,"'");
 s=s.replace(/[\s　]+/g,L=='zh'||L=='ja'?'':' ').replace(/^[\s.,!?;:。，！？、…]+|[\s.,!?;:。，！？、…]+$/g,'').trim();
 if(L=='de')s=s.replace(/[äöüß]/g,c=>GCDE[c]);
 if(L=='eo')s=s.replace(/[cghjsu]x/g,c=>GCEO[c]);
 return s}
/* semua jawaban utama per bahasa (kumpulan pengecoh), dihitung sekali */
let GCP={};
/* soal tambahan pengguna (Kelas AI · Cloze, ai-cloze.js): GXO('gcl_<L>').uq = {idKartu:[soal+uid]}; uid di indeks 6 → kunci SRS 'gc|id|u<uid>' */
const gcUq=L=>{try{const o=GXO('gcl_'+L);return o&&o.uq&&typeof o.uq=='object'?o.uq:{}}catch(e){return{}}};
function gcPool(L){if(GCP[L])return GCP[L];const m=new Map();
 const uq=gcUq(L);for(const g of (gcCards()[L]||[])){const b=(GCX[g[0]]||[]).concat(uq[g[0]]||[]);for(const q of b)for(const a of gcGaps(q)){const v=a[0];if(!v||m.has(v))continue;m.set(v,gcLv(g))}}
 return GCP[L]=[...m].map(([v,lv])=>({v,lv}))}
const gcCjk=s=>/[぀-ヿ㐀-鿿]/.test(s);
/* kelompok sinonim (sering sama-sama sah): anggota kelompok jawaban tidak pernah dijadikan pengecoh. Tambahkan per bahasa bila ada pasangan ambigu. */
const GCS={zh:[['很','非常','真'],['常','常常'],['哪儿','哪里'],['这儿','这里'],['那儿','那里'],['和','跟'],['一起','一块儿'],['在','正在'],['块','元'],['个','口','间','家']],ja:[['とても','すごく','非常に','大変','本当に','かなり'],['どうして','なぜ','なんで'],['どんな','どういう'],['どうやって','どう','どのように'],['そして','それに'],['しかし','でも'],['から','ので'],['けど','けれど','けれども'],['一番','いちばん'],['ほう','方'],['だろう','でしょう'],['つもり','予定'],['ほしい','欲しい'],['とき','時'],['前に','まえに'],['一緒に','いっしょに'],['のです','んです'],['の','こと'],['上手','うまい'],['ちゃ','ては'],['ないと','なくては','なければ','なくちゃ','なきゃ'],['いけません','いけない','なりません','ならない'],['あります','ある'],['います','いる'],['なります','なる'],['ていません','てません','ていない'],['ています','ている'],['急に','突然'],['やっと','ようやく'],['全然','ぜんぜん'],['あまり','あんまり'],['ごろ','頃'],['場合','とき','時'],['間','あいだ'],['おきに','ごとに'],['という','っていう','って'],['はず','わけ'],['かしら','かな'],['ではないか','じゃないか'],['らしい','ようだ','みたいだ','そうだ'],['ければ','くては'],['たら','ば'],['てやった','てあげた'],['ばかり','ところ'],['ていただけませんか','てもらえませんか','てくれませんか','てくださいませんか']]};
/* pengecoh: bukan jawaban sah, bukan kata di kalimat, bukan yang terlarang; dekat panjang & level & jenis aksara */
/* kelas kata: pengecoh diutamakan dari kelas yang sama dengan jawaban (hanya bila jawaban termasuk satu kelas) */
const GCK={nl:[['in','op','naar','uit','van','met','zonder','bij','voor','om','aan','over','tot','na'],['de','het','een','geen'],['deze','die','dit','dat'],['ik','jij','je','u','hij','zij','ze','het','wij','we','jullie','me','mij','jou','hem','haar','ons','hen','hun'],['mijn','jouw','uw','zijn','haar','ons','onze','hun','jullie'],['ben','bent','is','zijn','heb','hebt','heeft','hebben','ga','gaat','gaan','kan','kunt','wil','wilt','moet','mag','zal','zult','zullen'],['wat','wie','waar','wanneer','waarom','hoe','hoeveel'],['ja','nee','jawel']],en:[['a','an','the'],['in','on','at','under','next to','between','from','to','with','for','of','beneath','by'],['me','you','him','her','it','us','them','I','he','she','we','they'],['my','your','his','her','its','our','their'],['this','that','these','those'],['am','is','are','was','were','do','does','did','have','has','can','could','may'],['and','but','or'],['where','when','why','how','whose','who','what','which'],['some','any']],de:[['an','auf','aus','bei','beim','bis','durch','für','gegen','in','im','mit','nach','neben','über','um','unter','von','vor','zu','zum','zur','zwischen','hinter','seit','ab','am','vom','außer','ohne','pro','ob'],['der','die','das','den','dem','ein','eine','einen','einem','einer','kein','keine','keinen','keinem','keiner'],['mich','dich','ihn','sie','es','uns','euch','ihnen'],['was','wer','wo','woher','wohin','wie','wann','wie viel','wie viele'],['ja','nein','doch'],['und','aber','denn','oder','sondern','weil','dass','wenn'],['mir','dir','ihm','ihr','uns','euch','ihnen'],['mich','dich','sich','uns','euch','mir','dir'],['habe','hast','hat','haben','habt','bin','bist','ist','sind','seid','war','waren','hatte','hatten']]};
function gcOpts(L,lv,sent,valid,ban,n){const vs=new Set(valid.map(z=>gcNorm(z,L))),bs=new Set((ban||[]).map(z=>gcNorm(z,L)));for(const gr of (GCS[L]||[]))if(gr.some(z=>vs.has(gcNorm(z,L))))gr.forEach(z=>bs.add(gcNorm(z,L)));
 const sn=gcNorm(sent.replace(/___/g,' '),L),ok=valid[0];
 const kg=((GCK[L]||[]).find(gr=>gr.includes(gcNorm(ok,L))))||null;
 const c=gcPool(L).filter(p=>{const z=gcNorm(p.v,L);return z&&!vs.has(z)&&!bs.has(z)&&!(z.length>0&&sn.includes(z)&&(L=='zh'||L=='ja'||(' '+sn+' ').includes(' '+z+' ')))}).map(p=>({v:p.v,s:Math.abs(p.v.length-ok.length)*3+(p.lv==lv?0:2)+(gcCjk(p.v)==gcCjk(ok)?0:4)+Math.random()*2.5-(kg&&kg.includes(gcNorm(p.v,L))?14:0)}));
 c.sort((a,b)=>a.s-b.s);return gxShuf([ok].concat(c.slice(0,n||5).map(z=>z.v)))}
function gcCells(L){const pre='gc|';return o=>{const cs=[],ln=Array.isArray(o.len)?o.len:[];const uq=gcUq(L);for(const g of (gcCards()[L]||[])){const b=GCX[g[0]];if(b)b.forEach((q,n)=>{const k=pre+g[0]+'|'+n;if(gcOvOf(o,k).skip)return;if(ln.length&&!ln.includes(gcLen(q,L)))return;cs.push({k,x:{id:g[0],n,q,g},lv:gcLv(g)})});(uq[g[0]]||[]).forEach(q=>{const k=pre+g[0]+'|u'+q[6];if(gcOvOf(o,k).skip)return;if(ln.length&&!ln.includes(gcLen(q,L)))return;cs.push({k,x:{id:g[0],n:'u'+q[6],q,g,u:1},lv:gcLv(g)})})}return cs}}
function gcMake(L,gid){return cell=>{const {q,g}=cell.x,o=GXO(gid),gaps=gcGaps(q),val=gcValid(o,cell.k,gaps),parts=[],sp=q[0].split('___'),ban=Array.isArray(q[5])?q[5]:[];
 const typ=o.modes.includes('t')&&(!o.modes.includes('c')||Math.random()<.5);
 sp.forEach((s,i)=>{if(s)parts.push(s);if(i<val.length)parts.push(i)});
 const blanks=val.map((v,i)=>({lab:val.length>1?'Celah '+(i+1):'',ok:[v[0]],alts:v,opts:typ?[]:gcOpts(L,gcLv(g),q[0],v,ban,5),soft:[]}));
 const full=sp.map((s,i)=>s+(i<val.length?val[i][0]:'')).join(''),alts=val.map((v,i)=>v.length>1?(val.length>1?'celah '+(i+1)+': ':'')+v.slice(1).join(' / '):'').filter(Boolean);
 const R={g:gid,k:cell.k,L,cell:'Cloze grammar · '+gcLv(g),blanks,parts,tr:q[2],hint:q[3]||'',typ,fullTxt:full,rom:q[4]||'',say:()=>full,card:g,cx:cell,
  expl:`Kartu: <b>${esc(g[4])}</b>${g[6]?' — pola <b>'+esc(String(g[6]).split('\n')[0])+'</b>':''}${g[5]&&g[5]!=g[4]?'<br><small>'+esc(g[5])+'</small>':''}${alts.length?'<br><small>Jawaban lain yang juga sah: '+esc(alts.join(' · '))+'</small>':''}`,
  resHtml:()=>gcRes(R,gid)};
 R.judge=vals=>{const ok=[];R.typed=vals.slice();blanks.forEach((b,i)=>{const hit=b.alts.some(a=>gcNorm(a,L)===gcNorm(vals[i],L));ok.push(hit);R.sel[i]=new Set([hit?b.ok[0]:String(vals[i]||'—').trim()||'—'])});return ok};
 return R}}
/* kotak hasil: romanisasi, ketikanmu, dan tombol 🚩 */
function gcRes(q,g){const o=GXO(g),k=q.k,e=gcOvOf(o,k),L=q.L;let h='';
 if(q.rom)h+=`<div class=gxpy>${esc(q.rom)}</div>`;
 if(q.typ&&q.typed)h+=`<div class=gxnote>Jawabanmu: <b>${esc(q.typed.map(z=>z||'—').join(' · '))}</b></div>`;
 const wrong=[];q.blanks.forEach((b,i)=>{const s=[...(q.sel[i]||[])][0];if(s!=null&&s!='—'&&!b.alts.includes(s)&&!e.add.includes(i+':'+s))wrong.push([i,s])});
 const B=(v,kk,t)=>`<button class=zcfl data-a=ggxgcf data-v=${v} data-k="${esc(kk)}">${t}</button>`;let fb='';
 for(const [i,s] of wrong)fb+=B('add',i+':'+s,`🚩 “${esc(s)}” juga benar, terima`);
 for(const z of e.add)fb+=B('clr',z,`↺ Batalkan tambahan “${esc(z.slice(z.indexOf(':')+1))}”`);
 for(const z of e.rej)fb+=B('clr',z,`↺ Batalkan penolakan “${esc(z.slice(z.indexOf(':')+1))}”`);
 q.blanks.forEach((b,i)=>{if(b.alts.length>1)for(const a of b.alts)if(!e.rej.includes(i+':'+a))fb+=B('rej',i+':'+a,`🚩 Tolak “${esc(a)}”`)});
 fb+=B('skip','',e.skip?'↺ Soal ini dimunculkan lagi':'🚩 Kunci/soal salah — sembunyikan soal ini');
 return h+`<div class=zcfb><small>Tidak setuju dengan kunci? Laporanmu hanya tersimpan di perangkat ini.</small>${fb}</div>`}
/* aksi ggxgct (kirim ketikan) & ggxgcf (laporan) — dipanggil dari gxAct (games2.js) */
function gcAct(a,x,k){const q=gxQ,g=gxCur;
 if(a=='ggxgct'){if(!q||gxRes||!q.typ)return;const v=q.blanks.map((b,i)=>{const el=document.getElementById('gcin'+i);return el?el.value:''});
  if(x=='skip'){q.blanks.forEach((b,i)=>{v[i]=''});}else if(v.some(z=>!String(z).trim())){if(typeof toast=='function')toast('Isi semua celah dulu, atau pilih “Tidak tahu”.');return}
  q.judge(v);gxFinish();return}
 if(a=='ggxgcf'){const o=GXO(g);if(!o.ov)o.ov={};const id=q?q.k:null;if(!id)return;const e=o.ov[id]||(o.ov[id]={add:[],rej:[],skip:0});e.add=e.add||[];e.rej=e.rej||[];
  const dl=(ar,c)=>{const i=ar.indexOf(c);if(i>=0)ar.splice(i,1)};
  if(x=='skip')e.skip=e.skip?0:1;else if(x=='add'){if(!e.add.includes(k))e.add.push(k);dl(e.rej,k)}else if(x=='rej'){if(!e.rej.includes(k))e.rej.push(k);dl(e.add,k)}else{dl(e.add,k);dl(e.rej,k)}
  if(!e.add.length&&!e.rej.length&&!e.skip)delete o.ov[id];return}
 if(a=='ggxgcf0'){const o=GXO(g);if(typeof confirm=='function'&&!confirm('Hapus semua laporan pribadi game ini?'))return;o.ov={};gxQ=null;gxRes=null}}
function gcStat(L){let kartu=0,soal=0,uk=0,us=0;const uq=gcUq(L);for(const g of (gcCards()[L]||[])){const b=GCX[g[0]];if(b){kartu++;soal+=b.length}const u=uq[g[0]];if(u&&u.length){uk++;us+=u.length}}return{kartu,soal,total:(gcCards()[L]||[]).length,uk,us}}
const GCT={zh:'汉',ja:'文',de:'Satz',nl:'zin',en:'The',eo:'frazo'};
for(const L of GCLG){const g='gcl_'+L;
 GXX[g]={pre:'gc|g|'+L+'|',modes:GCM,def:{n:8,r:200,modes:['c'],len:[],ov:{}},cells:o=>gcCells(L)(o),make:gcMake(L,g),
  get lvl(){return GCV[L]},
  get note(){const o=GXO(g),n=Object.keys(o.ov||{}).length,s=gcStat(L),ls=Array.isArray(o.len)?o.len:[];return `<small>Panjang kalimat (kosong = semua)</small><div class=chips>${Object.keys(GCLN).map(v=>`<button class="chip${ls.includes(v)?' on':''}" data-a=ggxtg data-v="len:${v}">${GCLN[v]}</button>`).join('')}</div><small>Satu soal = satu poin grammar. Bank soal: ${s.soal} soal untuk ${s.kartu} dari ${s.total} kartu grammar ${GCN[L]}. Pilih jawaban atau ketik; pengecoh diambil otomatis dari kartu grammar lain. Level kosong = semua level. Soal per level: ${gcLvCount(L)}.${s.us?` Soal tambahan (➕ Soal AI): ${s.us} soal untuk ${s.uk} kartu.`:''} ${aqBtn(g)}${n?` Laporan pribadi: ${n} soal. <button class=chip data-a=ggxgcf0>Hapus semua</button>`:''}</small>`},
  empty:'Tidak ada soal untuk filter ini: bank soal bahasa/level ini belum diisi (dikerjakan bertahap) atau panjang kalimat yang dipilih tidak ada. Ubah level/panjang, atau tambah soal lewat tombol «🧩 Tambah soal via Kelas AI» di pengaturan.'};
 GXL.push({id:g,ic:GCT[L],t:'Grammar Cloze — '+GCN[L],d:'Soal rumpang untuk setiap poin grammar kartu: partikel, pola tetap, akhiran, bentuk kata kerja, preposisi. Pilih atau ketik jawaban.',tag:'GC '+L.toUpperCase(),lg:L})}
if(typeof document!='undefined'&&document&&typeof document.addEventListener=='function')document.addEventListener('keydown',e=>{const t=e.target;if(e.key=='Enter'&&t&&typeof t.id=='string'&&/^gcin\d$/.test(t.id)){e.preventDefault();const b=document.querySelector('[data-a=ggxgct]');if(b)b.click()}});
;
