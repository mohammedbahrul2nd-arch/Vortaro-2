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
ZCG.push(['斤','公斤','克','升','毫升','米','公里'],['块','元','角','毛']);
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
/* ===== gamedata9.js ===== */
/* ===== Game Kasus Jerman (ks) v7.79 — mesin GXX (games2.js) =====
   Jenis soal: pr Präposition→kasus · id kasus frasa bergaris · qw kata tanya · vb verba→kasus objek · vp verba+preposisi · vc kasus setelah verba+preposisi · wp Wechselpräposition (Wo?/Wohin?)
   Level A1–C1 (o.lvs). SRS: kunci 'ks|<mode>|<id>'. */
const KSM={pr:'Preposisi → kasus',id:'Kasus frasa bergaris',qw:'Kata tanya (wer/wen/wem/wessen)',vb:'Verba → kasus objek',vp:'Verba + preposisi',vc:'Kasus setelah verba + preposisi',wp:'Wechselpräposition (Wo? / Wohin?)',pa:'Preposisi + artikel',ar:'Artikel menurut kasus'};
const KSC={N:'Nominativ',A:'Akkusativ',D:'Dativ',G:'Genitiv',W:'Wechsel (Akk. / Dat.)',AD:'Akkusativ + Dativ',AG:'Akkusativ + Genitiv'};
const KSQ={N:'Wer? / Was?',A:'Wen? / Was?',D:'Wem?',G:'Wessen?'};
/* preposisi: prep|kasus|level|contoh|arti */
/* frasa bergaris: kalimat dgn [frasa]|kasus|peran|level|arti */
/* verba → kasus objek: verba|kasus|level|contoh|arti */
/* verba + preposisi: kalimat dgn {prep}|arti|verba+prep|kasus|level */
/* Wechselpräposition: prep|kalimat Wo (~ = artikel+nomina)|kalimat Wohin|nomina|level */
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
/* ===== gamedata11.js ===== */
/* Korpus Shadowing bawaan (v7.79.2): 'level|kalimat|arti Indonesia' per bahasa. Sumber 'b' (Bawaan) di game shd_<lang>; digabung di shPool (gamedata8.js). */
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
/* verba nyata tambahan (prefiks+stem) yang tidak ada di DNL — tidak boleh muncul sebagai pengecoh. Kurasi: stem|prefiks… */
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
/* ===== gamedata13.js ===== */
/* ===== Game Preposisi Verba & Adjektiva (pve Inggris · pvd Jerman · pvn Belanda) v7.80 — mesin GXX (games2.js) =====
   Kalimat dengan blank preposisi + terjemah Indonesia; 6 pilihan. Jenis soal: v = verba + preposisi · a = adjektiva + preposisi. Level A1–B2.
   Data per baris: 'kata|preposisi(~alternatif valid)|kalimat dengan ~ sebagai blank|arti|level|v atau a[|preposisi terlarang sbg pengecoh (~)]'.
   Satu kata boleh punya beberapa baris (mis. sprechen über / sprechen mit). Pengecoh diambil dari pool preposisi bahasa itu dan TIDAK
   boleh sama dengan preposisi valid mana pun (baris mana pun + alternatif) untuk kata yang sama, ataupun preposisi terlarang kolom ke-7.
   Bila ada alternatif valid, soal hanya menampilkan satu preposisi valid sebagai jawaban dan membuang yang lain dari pilihan.
   SRS: kunci '<id>|<mode>|<kata>|<preposisi>'. */
const PVM={v:'Verba + preposisi',a:'Adjektiva + preposisi'};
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
/* ===== gamedata14.js ===== */
/* ===== Game Grammar Cloze (gcl_zh · gcl_ja · gcl_de · gcl_nl · gcl_en · gcl_eo) v7.88 — mesin GXX (games2.js) =====
   Satu sel = satu kartu grammar (D.G) × satu soal. Kunci SRS stabil: 'gc|<id kartu>|<n>' (id kartu = g[0], mis. 'g|zh|HSK 1|Judul').
   TIDAK memakai Pustaka: soal berasal dari bank GCX (docs/database/game/soal_grammar.json, dipasang tools/gcl_build.py).
   GCX = {idKartu: [soal, …]}; soal = [kalimat dengan ___, jawaban, terjemah Indonesia, petunjuk, romanisasi, pengecoh terlarang]
     · satu celah : jawaban = [utama, ...alternatif sah]
     · dua+ celah : jawaban = [celah1, celah2, …] dan tiap celah = 'teks' atau [utama, ...alternatif]
     · romanisasi (zh/ja) = kalimat penuh dengan jawaban utama; pengecoh terlarang = array jawaban yang tidak boleh jadi pilihan (ambigu).
   Mode: c = pilih jawaban (6 opsi, pengecoh otomatis dari jawaban kartu lain di bahasa/level yang sama) · t = ketik jawaban.
   Laporan pribadi (🚩) tersimpan di GXO(g).ov[kunci] = {add:['celah:jawaban'], rej:[…], skip:1}. */
const GCLG=['zh','ja','de','nl','en','eo'];
const GCN={zh:'Mandarin',ja:'Jepang',de:'Jerman',nl:'Belanda',en:'Inggris',eo:'Esperanto'};
const GCV={zh:['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5'],ja:['N5','N4','N3','N2','N1'],de:['A1','A2','B1','B2','C1'],nl:['A1','A2','B1','B2','C1','C2'],en:['A1','A2','B1','B2','C1','C2'],eo:['A1','A2','B1','B2','C1','C2']};
const GCM={c:'Pilih jawaban',t:'Ketik jawaban'};
/* panjang kalimat (v7.91): satuan = aksara (zh/ja, tanpa spasi & tanda baca; celah dihitung 1 per jawaban utama) atau kata (bahasa lain); ambang [maks pendek, maks sedang] per bahasa */
const GCLN={s:'Pendek',m:'Sedang',l:'Panjang'},GCLT={zh:[6,8],ja:[9,15],de:[4,6],def:[5,8]};
function gcLen(q,L){const t=String(q[0]).replace(/___/g,' X '),n=(L=='zh'||L=='ja')?t.replace(/[\s　。，！？、…・,.!?;；:：“”"'‘’「」『』（）()—-]/g,'').length:t.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length,th=GCLT[L]||GCLT.def;return n<=th[0]?'s':n<=th[1]?'m':'l'}
let GCI=null;
function gcCards(){if(!GCI){GCI={};for(const g of D.G){(GCI[g[1]]||(GCI[g[1]]=[])).push(g)}}return GCI}
const gcLv=g=>g[2]=='A0'?(GCV[g[1]]||['A1'])[0]:String(g[2]);/* soal kartu bunyi (A0) tetap ikut level pertama */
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
/* pengecoh: bukan jawaban sah, bukan kata di kalimat, bukan yang terlarang; dekat panjang & level & jenis aksara */
/* kelas kata: pengecoh diutamakan dari kelas yang sama dengan jawaban (hanya bila jawaban termasuk satu kelas) */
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
