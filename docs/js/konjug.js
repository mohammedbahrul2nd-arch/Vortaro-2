/* Konjugasi Jerman & Belanda dari tiga bentuk pokok di DX.v / DXN.v ('er · lampau · hat/heeft …').
   Bentuk teratur diturunkan dengan aturan; yang tak teratur ada di daftar pengecualian di bawah.
   Mengembalikan {p:[orang], c:[[kala,[6 bentuk]]], pf:'…'} atau null (tampilkan teks asli). */
const KJ_DE={p:['ich','du','er/sie','wir','ihr','sie/Sie'],r:['mich','dich','sich','uns','euch','sich']};
const KJ_NL={p:['ik','jij','hij/zij','wij','jullie','zij'],r:['me','je','zich','ons','je','zich']};
/* Belanda: lampau jamak verba kuat (akar tunggal:jamak); kata majemuk dicocokkan dari akhirannya */
const KJ_NLK=Object.fromEntries(('sprong:sprongen zong:zongen at:aten ging:gingen kwam:kwamen deed:deden sloeg:sloegen woog:wogen las:lazen vloog:vlogen nam:namen dreef:dreven gaf:gaven sloot:sloten dronk:dronken bracht:brachten kon:konden keek:keken zag:zagen kocht:kochten stond:stonden sliep:sliepen sprak:spraken gat:gaten vroeg:vroegen schreef:schreven had:hadden zocht:zochten vond:vonden wist:wisten bleef:bleven liep:liepen zat:zaten moest:moesten werd:werden riep:riepen trok:trokken scheen:schenen blies:bliezen droeg:droegen viel:vielen goot:goten kreeg:kregen stak:staken hief:hieven liet:lieten ving:vingen hield:hielden stierf:stierven wierf:wierven wierp:wierpen zwierf:zwierven koos:kozen drong:drongen borg:borgen leek:leken zond:zonden schiep:schiepen voer:voeren hielp:hielpen brak:braken won:wonnen greep:grepen zei:zeiden trad:traden loor:loren gold:golden zwom:zwommen wees:wezen mat:maten zonk:zonken schrok:schrokken streed:streden bond:bonden bood:boden sneed:sneden wreef:wreven dacht:dachten schreed:schreden vroor:vroren dook:doken week:weken weet:weten mocht:mochten droog:drogen dwong:dwongen leed:leden schoot:schoten stal:stalen schond:schonden noot:noten beet:beten zweeg:zwegen vocht:vochten spleet:spleten dolf:dolven trof:troffen zwolg:zwolgen groef:groeven look:loken bad:baden klonk:klonken gon:gonnen nas:nazen gleed:gleden schonk:schonken beval:bevalen schoof:schoven schoor:schoren smolt:smolten lag:lagen loog:logen rook:roken klom:klommen ried:rieden dween:dwenen sleep:slepen joeg:joegen kromp:krompen blonk:blonken sloop:slopen meed:meden prees:prezen kneep:knepen zwoer:zwoeren floot:floten boog:bogen snoot:snoten zwol:zwollen schold:scholden wond:wonden zon:zonnen kroop:kropen dierf:dierven dong:dongen stonk:stonken groef:groeven vlocht:vlochten school:scholen streek:streken zweek:zweken was:waren zou:zouden steeg:stegen hing:hingen reed:reden').split(' ').map(x=>x.split(':')));
const KJ_NLI={zijn:['ben','bent','is'],hebben:['heb','hebt','heeft'],kunnen:['kan','kunt','kan'],zullen:['zal','zult','zal'],mogen:['mag','mag','mag'],willen:['wil','wilt','wil']};
/* pisah 'finit [sich] [partikel…]' dan cari infinitif dasarnya */
const KJ_PREP=/ (auf|an|mit|in|nach|zu|von|über|für|gegen|aus|um|durch|unter|bei|als|tot|aan|op|over|uit|voor|naar|met|van|om|tegen|bij)$/;
function kjPisah(inf,form,refl){const t=String(form).trim().split(/\s+/),fin=t.shift(),r=t.includes(refl);let part=t.filter(x=>x!==refl);
 let b=inf.replace(/^mededelen$/,'meedelen').replace(/\s*\([^)]*\)/g,'').replace(/\s*\+.*$/,'').replace(/ \S+\/\S+$/,'').replace(/(^| )(etw\.|jdm\.|jdn\.)( \/ (etw\.|jdm\.|jdn\.))?/g,'').replace(new RegExp('(^| )'+refl+'(?= )','g'),'').trim();
 const m=b.match(KJ_PREP);if(m){b=b.slice(0,m.index);if(part[part.length-1]===m[1])part.pop()}
 for(const p of part){if(b.toLowerCase().startsWith(p.toLowerCase()))b=b.slice(p.length).trim();else return null}
 return b&&!b.includes(' ')?{fin,r,part,b}:null}
const kjRakit=(f,i,x,refl)=>[f,x.r?refl[i]:'',...x.part].filter(Boolean).join(' ');
function kjDe(inf,s){const a=s.split(' · ');if(/^die /.test(inf)||a.length!=3||/[\/;,(]/.test(a[0]+a[1]))return null;
 const x=kjPisah(inf,a[0],'sich'),y=kjPisah(inf,a[1],'sich');if(!x||!y||x.b!=y.b)return null;
 const b=x.b,er=x.fin,P=y.fin;let pres;
 if(b=='sein')pres=['bin','bist','ist','sind','seid','sind'];
 else if(b=='haben')pres=['habe','hast','hat','haben','habt','haben'];
 else if(b=='werden')pres=['werde','wirst','wird','werden','werdet','werden'];
 else if(b=='möchten')pres=['möchte','möchtest','möchte','möchten','möchtet','möchten'];
 else{const st=/(eln|ern)$/.test(b)?b.slice(0,-1):b.replace(/e?n$/,''),dt=/[dt]$|[^aeiouäöülrmnh][mn]$|chn$|chm$/.test(st);
  const modal=['kann','muss','darf','mag','will','soll','weiß'].includes(er)||er=='bedarf';
  const ich=modal?er:/eln$/.test(b)?b.slice(0,-3)+'le':st+'e';
  let du;
  if(modal)du={kann:'kannst',muss:'musst',darf:'darfst',mag:'magst',will:'willst',soll:'sollst','weiß':'weißt',bedarf:'bedarfst'}[er];
  else if(er==st+'t'||er==st+'et'){du=st+(dt?'est':/[sßzx]$/.test(st)?'t':'st')}
  else if(/[dt]$/.test(st)&&/[dt]$/.test(er))du=(/dt$/.test(er)?er.slice(0,-1):er)+'st'; /* hält→hältst, lädt→lädst */
  else du=/[sßzx]t$/.test(er)?er:er.replace(/t$/,'')+'st';
  const ihr=st+(dt?'et':'t'),pl=b;
  pres=[ich,du,er,pl,ihr,pl]}
 let past;
 if(/te$/.test(P)&&!/^(bat|trat|riet|hielt)e$/.test(P))past=[P,P+'st',P,P+'n',P+'t',P+'n'];
 else{const dt=/[dt]$/.test(P),sib=/[sßzx]$/.test(P),pl=/e$/.test(P)?P+'n':P+'en';
  past=[P,P+(dt||sib?'est':'st'),P,pl,P+(dt?'et':'t'),pl]}
 const pf=a[2].trim();
 const c=[['Präsens',pres.map((f,i)=>kjRakit(f,i,x,KJ_DE.r))],['Präteritum',past.map((f,i)=>kjRakit(f,i,y,KJ_DE.r))]];
 const K=KJ_K2[b];if(K)c.push(['Konj. II',[K,K+(b=='sein'?'st':'st'),K,K+'n',K+'t',K+'n'].map((f,i)=>kjRakit(f,i,x,KJ_DE.r))]);
 return{p:KJ_DE.p,c,pf:['Perfekt',pf],im:kjDeImp(b,pres,x)}}
const KJ_K2={sein:'wäre',haben:'hätte',werden:'würde','können':'könnte','müssen':'müsste','dürfen':'dürfte','mögen':'möchte',wollen:'wollte',sollen:'sollte'};
/* kata kerja tanpa bentuk perintah (modal, impersonal) */
const KJ_NOIMP=/^(können|müssen|dürfen|mögen|wollen|sollen|möchten|regnen|schneien|hageln|donnern|blitzen|gelingen|misslingen|geschehen|passieren|gefallen|fehlen|kosten|gehören|stattfinden|vorkommen|grauen|bedeuten)$/;
function kjDeImp(b,pres,x){if(KJ_NOIMP.test(b))return null;
 const st=/(eln|ern)$/.test(b)?b.slice(0,-1):b.replace(/e?n$/,''),du0=pres[1],er=pres[2];let du,ihr=pres[4],sie=pres[5];
 const n=s=>s.split(/i/).length;
 if(b=='sein'){du='sei';ihr='seid';sie='seien'}
 else if(b=='haben')du='hab';else if(b=='werden')du='werde';else if(b=='wissen')du='wisse';else if(b=='tun')du='tu';
 else if(n(er)>n(st))du=/[sßz]t?$/.test(er)&&du0==er?er.replace(/t$/,''):du0.replace(/st$/,'');
 else if(/eln$/.test(b))du=b.slice(0,-3)+'le';
 else if(/ern$/.test(b)||/ig$/.test(st)||/[dt]$|[^aeiouäöülrmnh][mn]$|chn$|chm$/.test(st))du=st+'e';
 else du=st;
 const R=['','dich','','','euch','sich'],T=(f,i,s)=>[f,s,x.r?R[i]:'',...x.part].filter(Boolean).join(' ')+'!';
 return['Imperativ',`du: ${T(du,1,'')} · ihr: ${T(ihr,4,'')} · Sie: ${T(sie,5,'Sie')}`]}
function kjNlPast(P){if(/(te|de)$/.test(P))return P+'n';
 for(let i=0;i<P.length-1;i++){const k=P.slice(i);if(KJ_NLK[k])return P.slice(0,i)+KJ_NLK[k]}return null}
function kjNl(inf,s){const a=s.split(' · ');if(a.length<2||/[\/;,]/.test(a[0]+a[1]))return null;
 const x=kjPisah(inf,a[0],'zich'),y=kjPisah(inf,a[1],'zich');if(!x||!y||x.b!=y.b)return null;
 const b=x.b,h=x.fin,pl=kjNlPast(y.fin);if(!pl)return null;
 let ik,jij,hij;
 if(KJ_NLI[b])[ik,jij,hij]=KJ_NLI[b];
 else if(b=='updaten'){ik='update';jij=hij=h}
 else{hij=h;ik=/t$/.test(h)&&!/tt?en$/.test(b)?h.slice(0,-1):h;if(/aan$/.test(b))ik=ik.replace(/aa$/,'a');jij=h}
 const pres=[ik,jij,hij,b,b,b],past=[y.fin,y.fin,y.fin,pl,pl,pl];
 return{p:KJ_NL.p,c:[['presens',pres.map((f,i)=>kjRakit(f,i,x,KJ_NL.r))],['verleden',past.map((f,i)=>kjRakit(f,i,y,KJ_NL.r))]],pf:a[2]?['voltooid',a[2].trim()]:null}}
/* ---------- Rusia: dari teks DXR (я, ты, они); он/мы/вы diturunkan dari bentuk ты ---------- */
function kjRu(w,s){const a=s.split(' · ');let m,p=-1;a.forEach((x,i)=>{const r=x.match(/^(futur )?я (.+), ты (.+), они (.+)$/);if(r){m=r;p=i}});if(!m)return null;
 const ya=m[2],ty=m[3],oni=m[4];let on,my,vy;
 const d=ty.split(' '),k=d.findIndex(x=>/шь(ся)?$/.test(x));if(k<0)return null;const v=d[k],g=(x)=>d.map((y,i)=>i==k?x:y).join(' ');
 let r;
 if(r=v.match(/^(съ|по|на)?е́?шь$/)){const q=r[1]||'';on=g(q+'ест');my=g(q+'еди́м');vy=g(q+'еди́те')}
 else if(r=v.match(/^(с|про|пере|по|от|за|из)?да́?шь$/)){const q=r[1]||'';on=g(q+'даст');my=g(q+'дади́м');vy=g(q+'дади́те')}
 else if(/^(за)?хо́чешь(ся)?$/.test(v)){const q=v.startsWith('за')?'за':'';on=g(q+'хо́чет');my=g(q+'хоти́м');vy=g(q+'хоти́те')}
 else{const rf=v.endsWith('ся'),b=v.replace(/шь(ся)?$/,'');on=g(b+'т'+(rf?'ся':''));my=g(b+'м'+(rf?'ся':''));vy=g(b+'те'+(rf?'сь':''))}
 const x=[['aspek',a[0]]];
 for(const y of a.slice(1)){let q;if(q=y.match(/^lampau (.+), (.+), (.+)$/))x.push(['lampau',`он ${q[1]} · она́ ${q[2]} · они́ ${q[3]}`]);else if(q=y.match(/^perintah (.+)$/))x.push(['perintah',q[1]])}
 return{h:[m[1]?'akan':'kini'],r:[['я',ya],['ты',ty],['он/она',on],['мы',my],['вы',vy],['они',oni]],x}}
/* ---------- Tagalog: aspek ---------- */
function kjTl(w,s){const g={};for(const x of s.split(' · ')){const i=x.indexOf(' ');g[x.slice(0,i)]=x.slice(i+1)}
 if(!g.selesai||!g.berlangsung||!g.akan)return null;
 return{h:['bentuk'],r:[['dasar',w],['selesai',g.selesai],['sedang',g.berlangsung],['akan',g.akan]],x:[['akar',g.akar],['fokus',g.fokus]].filter(y=>y[1])}}
/* ---------- Turki: -iyor, -di, -ecek ---------- */
const KJ_TRV='aeıioöuü',kjTr4=v=>'aı'.includes(v)?'ı':'ei'.includes(v)?'i':'ou'.includes(v)?'u':'ü',kjTr2=v=>'aıou'.includes(v)?'a':'e';
const kjTrL=s=>[...s].reverse().find(c=>KJ_TRV.includes(c));
/* benda milik ikut berubah menurut orang */
const KJ_TRP={'saçını':'saçımı saçını saçını saçımızı saçınızı saçlarını','üstünü':'üstümü üstünü üstünü üstümüzü üstünüzü üstlerini','dişlerini':'dişlerimi dişlerini dişlerini dişlerimizi dişlerinizi dişlerini'};
function kjTr(w){const d=w.split(' '),l=d.pop();if(w[0]=='-'||/^(ait|aynı fikirde) olmak$|^kar yağmak$/.test(w)||!/(mak|mek)$/.test(l))return null;
 let s=l.slice(0,-3);const pre=d.length?d.join(' ')+' ':'';if(!s)return null;
 const soft=/^(git|et|tat|güt)$/.test(s)||/(seyret|hisset|affet|kaybet|bahset|reddet|kaydet|keşfet|fethet|hükmet)$/.test(s);
 const last=s.slice(-1);let pr;
 if('ae'.includes(last)){const b=s.slice(0,-1),pv=kjTrL(b)||(last=='a'?'ı':'i');pr=b+kjTr4(pv)+'yor'}
 else if(KJ_TRV.includes(last))pr=s+'yor';
 else pr=(soft?s.slice(0,-1)+'d':s)+kjTr4(kjTrL(s))+'yor';
 const v=kjTrL(s),I=kjTr4(v),D=/[fstkçşhp]$/.test(s)?'t':'d',P=s+D+I,I2=kjTr4(I);
 let fs=s;if(s=='ye')fs='yi';else if(s=='de')fs='di';else if(soft)fs=s.slice(0,-1)+'d';
 const A=kjTr2(v),F=fs+(KJ_TRV.includes(last)?'y':'')+A+'c'+A,I3=kjTr4(A);
 const c=[[pr+'um',P+'m',F.slice(0,-1)+A+'ğ'+I3+'m'],[pr+'sun',P+'n',F+'k'+'s'+I3+'n'],[pr,P,F+'k'],[pr+'uz',P+'k',F.slice(0,-1)+A+'ğ'+I3+'z'],[pr+'sunuz',P+'n'+I2+'z',F+'ks'+I3+'n'+I3+'z'],[pr+'lar',P+'l'+kjTr2(I)+'r',F+'kl'+A+'r']];
 return{h:['kini','lampau','akan'],r:['ben','sen','o','biz','siz','onlar'].map((p,i)=>[p,...c[i].map(y=>(KJ_TRP[pre.trim()]?KJ_TRP[pre.trim()].split(' ')[i]+' ':pre)+y)]),x:[]}}
/* ---------- Jepang: biasa & sopan ---------- */
const KJ_JG={'う':'わいって','く':'かきいて','ぐ':'がぎいで','す':'さしして','つ':'たちって','ぬ':'なにんで','ぶ':'ばびんで','む':'まみんで','る':'らりって'};
const KJ_J5=/(帰る|返る|反る|入る|はいる|走る|知る|切る|要る|喋る|しゃべる|滑る|すべる|減る|焦る|限る|握る|蹴る|照る|練る|参る|千切る|散る|茂る|覆る|翻る|蘇る|罵る|遮る|詰る|齧る|かじる|湿る|耽る|混じる|まじる|^かえる|にぎる|ひねる|しゃぶる|弄る|捻る)$/;
let KJ_JR;
function kjJaR(w){if(!KJ_JR){KJ_JR={};for(const c of D.C)for(const e of c[3].ja||[])KJ_JR[e[0]]=(e[1]||'').toLowerCase()}return KJ_JR[w]||''}
function kjJa(w,rm){if(/[\/()（）\s]/.test(w))return null;rm=(rm||kjJaR(w)).toLowerCase().trim();let m,neg,te,ta,i;
 const last=w.slice(-1),st=w.slice(0,-1);
 if(/する$/.test(w)){const b=w.slice(0,-2);i=b+'し';neg=b+'しない';te=b+'して';ta=b+'した'}
 else if(/ずる$/.test(w)){const b=w.slice(0,-2);i=b+'じ';neg=i+'ない';te=i+'て';ta=i+'た'}
 else if(/来る$/.test(w)){i=st;neg=st+'ない';te=st+'て';ta=st+'た'}
 else if(/(^|て|で)くる$/.test(w)){const b=w.slice(0,-2);i=b+'き';neg=b+'こない';te=b+'きて';ta=b+'きた'}
 else if(last=='る'&&/[ei]ru$/.test(rm)&&!KJ_J5.test(w)){i=st;neg=st+'ない';te=st+'て';ta=st+'た'}
 else if(KJ_JG[last]){const [a,b,c,d]=KJ_JG[last];
  i=st+b;neg=st+a+'ない';
  const t=last=='す'?'し':c;te=st+t+d;ta=st+t+(d=='で'?'だ':'た');
  if(/(行く|いく|ゆく)$/.test(w)){te=st+'って';ta=st+'った'}
  if(/(いらっしゃる|おっしゃる|仰る|くださる|なさる|ござる)$/.test(w))i=st+'い';
  if(w=='ある')neg='ない'}
 else return null;
 return{h:['biasa','sopan'],r:[['kini',w,i+'ます'],['negatif',neg,i+'ません'],['lampau',ta,i+'ました'],['lampau neg.',neg.replace(/い$/,'かった'),i+'ませんでした'],['bentuk て',te,'']],x:[]}}
/* ---------- Korea: sopan 해요 & 합니다 ---------- */
const kjKD=c=>{const n=c.charCodeAt(0)-44032;return n<0||n>11171?null:[n/588|0,(n%588)/28|0,n%28]},kjKC=(a,b,c)=>String.fromCharCode(44032+a*588+b*28+c);
/* kata sifat Korea tidak punya bentuk perintah: kunci A: atau daftar pendek */
let KJ_KOA;
function kjSifat(w){if(!KJ_KOA){KJ_KOA=new Set('싫다 부럽다 재미없다 익숙하다 필요하다'.split(' '));if(typeof D!='undefined')for(const c of D.C)if(c[0][0]=='A')for(const e of c[3].ko||[])KJ_KOA.add(e[0])}return KJ_KOA.has(w)}
function kjKo(w){if(!/다$/.test(w)||/[\/()]|라고|(^| )이다$|^이다$|죄송합니다/.test(w))return null;
 if(/적이다$|^디지털이다$/.test(w)){const b=w.slice(0,-2);return{h:['해요','합니다'],r:[['kini',b+'이에요',b+'입니다'],['lampau',b+'이었어요',b+'이었습니다'],['akan',b+'일 거예요',b+'일 겁니다'],['negatif',b+'이지 않아요',b+'이지 않습니다']],x:[]}}/* 실용적이다: kopula 이다, bukan verba berakhiran -이다 */
 const s=w.slice(0,-1),h=s.slice(0,-1),l=s.slice(-1),j=kjKD(l);if(!j)return null;const[c,v,f]=j,kata=s.split(' ').pop();
 const yang=x=>x==0||x==8||x==2;let inf,fut;
 const bIrr=f==17&&!/(입|잡|씹|좁|뽑|업|접|집|넓|꼽|뵙)$/.test(kata),dIrr=f==7&&/(듣|걷|묻|싣|깨닫)$/.test(kata),sIrr=f==19&&/(짓|낫|잇|긋|붓|젓)$/.test(kata);
 const hIrr=f==27&&/(얗|갛|렇|랗|맣|떻|멓)$/.test(kata);
 const KX={갖:['가져','가질','가지'],푸르:['푸르러'],푸:['퍼'],서툴:['서툴러'],머물:['머물러'],뵙:['봬','뵐','뵈']},kx=Object.keys(KX).filter(k=>k=='뵙'?kata.endsWith(k):kata==k).map(k=>KX[k].map(y=>s.slice(0,s.length-k.length)+y))[0]||[];/* bentuk khusus satu kata */
 if(kx[0])inf=kx[0];
 else if(l=='하')inf=h+'해';
 else if(hIrr)inf=h+kjKC(c,l=='얗'?3:1,0);
 else if(l=='르'&&!/(따르|치르)$/.test(kata)&&h&&kjKD(h.slice(-1))){const p=kjKD(h.slice(-1));inf=h.slice(0,-1)+kjKC(p[0],p[1],8)+(yang(p[1])?'라':'러')}
 else if(bIrr)inf=h+kjKC(c,v,0)+(/(돕|곱)$/.test(kata)?'와':'워');
 else if(dIrr)inf=h+kjKC(c,v,8)+(yang(v)?'아':'어');
 else if(sIrr)inf=h+kjKC(c,v,0)+(yang(v)?'아':'어');
 else if(f)inf=s+(yang(v)?'아':'어');
 else if([0,4,1,5,6].includes(v))inf=s;
 else if(v==8)inf=h+kjKC(c,9,0);
 else if(v==13)inf=h+kjKC(c,14,0);
 else if(v==20&&/^(피|비)$/.test(kata))inf=s+'어';
 else if(v==20)inf=h+kjKC(c,6,0);
 else if(v==11)inf=h+kjKC(c,10,0);
 else if(v==18){const p=h&&kjKD(h.slice(-1));inf=h+kjKC(c,p&&yang(p[1])&&l!='쓰'?0:4,0)}
 else inf=s+'어';
 const x=kjKD(inf.slice(-1)),lp=inf.slice(0,-1)+kjKC(x[0],x[1],20);
 const hn=f==0||f==8?h+kjKC(c,v,17)+'니다':s+'습니다';
 fut=f==0?h+kjKC(c,v,8):f==8?s:bIrr?h+kjKC(c,v,0)+'울':dIrr?h+kjKC(c,v,8)+'을':sIrr?h+kjKC(c,v,0)+'을':hIrr?h+kjKC(c,v,8):s+'을';
 if(kx[1])fut=kx[1];
 let imp=null;
 if(!kjSifat(w)&&!/(싶다|재미있다|필요하다|수 있다|값이 나가다|비가 오다|위치하다|살아 있다|빛나다|좋다|알게 되다)$/.test(w)){
  const hm=/(^|을 |를 )(먹다|마시다)$/.test(w)?'드':w=='자다'?'주무':w=='있다'?'계':'';
  if(hm){const p=w.replace(/(먹다|마시다|자다|있다)$/,'');imp=[p+hm+'세요',p+hm+(hm=='드'?'십시오':'십시오')]}
  else{const q=kx[2]||(f==0?s:f==8?h+kjKC(c,v,0):bIrr?h+kjKC(c,v,0)+'우':dIrr?h+kjKC(c,v,8)+'으':sIrr?h+kjKC(c,v,0)+'으':s+'으');imp=[q+'세요',q+'십시오']}}
 let n1=s+'지 않아요',n2=s+'지 않습니다';
 if(/^(있|재미있|맛있|멋있|수 있|인기 있)$/.test(s)){n1=s.slice(0,-1)+'없어요';n2=s.slice(0,-1)+'없습니다'}
 if(w=='알다'){n1='몰라요';n2='모릅니다'}
 return{h:['해요','합니다'],r:[['kini',/(잘|못)생기다$/.test(w)?lp+'어요':inf+'요',/(잘|못)생기다$/.test(w)?lp+'습니다':hn],['lampau',lp+'어요',lp+'습니다'],['akan',fut+' 거예요',fut+' 겁니다'],['negatif',n1,n2],...(imp?[['perintah',...imp]]:[])],x:[]}}
/* ---------- Spanyol: imperatif afirmatif tú & usted, dari bentuk presente di DXS ---------- */
const KJ_ESTU={decir:'di',hacer:'haz',ir:'ve',poner:'pon',salir:'sal',ser:'sé',tener:'ten',venir:'ven'},KJ_ESUD={ser:'sea',estar:'esté',ir:'vaya',dar:'dé',saber:'sepa',haber:'haya'};
/* tekanan pada suku kedua dari belakang perlu ditulis bila ditambah kata ganti (levanta+te → levántate) */
function kjEsAks(w){if(/[áéíóú]/.test(w))return w;const q=w.replace(/([qg])u([ei])/g,'$1_$2'),n=[...q.matchAll(/[aeiouü]+/g)];const syl=[];
 for(const m of n){let a=m.index;const g=m[0];for(let i=0;i<g.length;i++){if(i&&/[aeo]/.test(g[i])&&/[aeo]/.test(g[i-1])){syl.push([a,a+i]);a=m.index+i}}syl.push([a,m.index+g.length])}
 if(syl.length<2)return w;const[a,b]=syl[syl.length-2];let k=a;for(let i=a;i<b;i++)if(/[aeo]/.test(q[i]))k=i;if(!/[aeo]/.test(q[k]))k=b-1;
 return w.slice(0,k)+({a:'á',e:'é',i:'í',o:'ó',u:'ú'}[w[k]]||w[k])+w.slice(k+1)}
function kjEs(w,s){if(/^(poder|haber|soler|llover|nevar|gustar|encantar|costar|doler|faltar|ocurrir|mucho)/.test(w))return null;
 const m=String(s).match(/presente: ([^·]+)/);if(!m)return null;const p=m[1].split(';').map(x=>x.trim().split(' ').slice(1).join(' '));if(p.length<3)return null;
 const d=w.split(' '),refl=/se$/.test(d[0]),inf=d[0].replace(/se$/,''),ekor=d.slice(1);
 const v=x=>x.replace(/^(me|te|se) /,'').split(' ')[0],yo=v(p[0]),el=v(p[2]);if(!yo||!el)return null;
 const cmp=(T,f)=>{for(const k in T)if(inf.endsWith(k)&&k!='ser'&&k!='ir')return inf.slice(0,-k.length)+T[k];return null};
 let tu=KJ_ESTU[inf]||cmp(KJ_ESTU)||el,ud=KJ_ESUD[inf];
 if(!ud){if(!/o$/.test(yo))return null;let st=yo.slice(0,-1);
  if(/ar$/.test(inf)){if(/car$/.test(inf))st=st.replace(/c$/,'qu');else if(/guar$/.test(inf))st=st.replace(/gu$/,'gü');else if(/gar$/.test(inf))st+='u';else if(/zar$/.test(inf))st=st.replace(/z$/,'c');ud=st+'e'}else ud=st+'a'}
 if(refl){tu=kjEsAks(tu)+'te';ud=kjEsAks(ud)+'se'}
 const g=(f,r)=>[f,...ekor].join(' ').replace(/ (me|te|se)( |$)/,' '+r+'$2');
 return`tú: ¡${g(tu,'te')}! · usted: ¡${g(ud,'se')}!`}
/* ---------- tampilan ---------- */
const KJ_L=['de','nl','ru','tl','tr','ja','ko'];
function kjTbl(L,inf,s,rm){let k=null;try{
 if(L=='de'||L=='nl'){const o=L=='de'?kjDe(inf,s):kjNl(inf,s);if(o)k={h:o.c.map(c=>c[0]),r:o.p.map((p,i)=>[p,...o.c.map(c=>c[1][i])]),x:[o.pf,o.im].filter(Boolean)}}
 else k=L=='ru'?kjRu(inf,s):L=='tl'?kjTl(inf,s):L=='tr'?kjTr(inf):L=='ja'?kjJa(inf,rm):L=='ko'?kjKo(inf):L=='pt'?kjPt(inf):L=='ar'?kjAr(inf,s):null}catch(e){}
 if(!k)return'';
 return`<table class="gtb vbt${L=='ar'?' vbar':''}"><tr><th></th>${k.h.map(c=>`<th>${c}</th>`).join('')}</tr>${k.r.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`+k.x.map(x=>`<div class=vbl><small>${x[0]}</small> ${esc(x[1])}</div>`).join('')}
/* Portugis (Brasil): presente, pretérito perfeito, imperatif você; yang tak teratur ada di KJ_PT */
const KJ_PT={poluir:'poluo polui poluímos poluem|poluí poluiu poluímos poluíram|poluído|poluindo|polua',excluir:'excluo exclui excluímos excluem|excluí excluiu excluímos excluíram|excluído|excluindo|exclua',supor:'suponho supõe supomos supõem|supus supôs supusemos supuseram|suposto|supondo|suponha',substituir:'substituo substitui substituímos substituem|substituí substituiu substituímos substituíram|substituído|substituindo|substitua',distribuir:'distribuo distribui distribuímos distribuem|distribuí distribuiu distribuímos distribuíram|distribuído|distribuindo|distribua',contribuir:'contribuo contribui contribuímos contribuem|contribuí contribuiu contribuímos contribuíram|contribuído|contribuindo|contribua',prever:'prevejo prevê prevemos preveem|previ previu previmos previram|previsto|prevendo|preveja',manter:'mantenho mantém mantemos mantêm|mantive manteve mantivemos mantiveram|mantido|mantendo|mantenha',conter:'contenho contém contemos contêm|contive conteve contivemos contiveram|contido|contendo|contenha',possuir:'possuo possui possuímos possuem|possuí possuiu possuímos possuíram|possuído|possuindo|possua',fluir:'fluo flui fluímos fluem|fluí fluiu fluímos fluíram|fluído|fluindo|flua',concluir:'concluo conclui concluímos concluem|concluí concluiu concluímos concluíram|concluído|concluindo|conclua',consumir:'consumo consome consumimos consomem|consumi consumiu consumimos consumiram|consumido|consumindo|consuma',destruir:'destruo destrói destruímos destroem|destruí destruiu destruímos destruíram|destruído|destruindo|destrua',satisfazer:'satisfaço satisfaz satisfazemos satisfazem|satisfiz satisfez satisfizemos satisfizeram|satisfeito|satisfazendo|satisfaça',proibir:'proíbo proíbe proibimos proíbem|proibi proibiu proibimos proibiram|proibido|proibindo|proíba',reunir:'reúno reúne reunimos reúnem|reuni reuniu reunimos reuniram|reunido|reunindo|reúna',distinguir:'distingo distingue distinguimos distinguem|distingui distinguiu distinguimos distinguiram|distinguido|distinguindo|distinga',obter:'obtenho obtém obtemos obtêm|obtive obteve obtivemos obtiveram|obtido|obtendo|obtenha',incluir:'incluo inclui incluímos incluem|incluí incluiu incluímos incluíram|incluído|incluindo|inclua',opor:'oponho opõe opomos opõem|opus opôs opusemos opuseram|oposto|opondo|oponha',propor:'proponho propõe propomos propõem|propus propôs propusemos propuseram|proposto|propondo|proponha',cair:'caio cai caímos caem|caí caiu caímos caíram|caído|caindo|caia',construir:'construo constrói construímos constroem|construí construiu construímos construíram|construído|construindo|construa',acontecer:'- acontece - acontecem|- aconteceu - aconteceram|acontecido|acontecendo|-',ser:'sou é somos são|fui foi fomos foram|sido|sendo|seja',ter:'tenho tem temos têm|tive teve tivemos tiveram|tido|tendo|tenha',ir:'vou vai vamos vão|fui foi fomos foram|ido|indo|vá',vir:'venho vem vimos vêm|vim veio viemos vieram|vindo|vindo|venha',ver:'vejo vê vemos veem|vi viu vimos viram|visto|vendo|veja',fazer:'faço faz fazemos fazem|fiz fez fizemos fizeram|feito|fazendo|faça',dizer:'digo diz dizemos dizem|disse disse dissemos disseram|dito|dizendo|diga',poder:'posso pode podemos podem|pude pôde pudemos puderam|podido|podendo|-',querer:'quero quer queremos querem|quis quis quisemos quiseram|querido|querendo|queira',saber:'sei sabe sabemos sabem|soube soube soubemos souberam|sabido|sabendo|saiba',dar:'dou dá damos dão|dei deu demos deram|dado|dando|dê',ler:'leio lê lemos leem|li leu lemos leram|lido|lendo|leia',rir:'rio ri rimos riem|ri riu rimos riram|rido|rindo|ria',sair:'saio sai saímos saem|saí saiu saímos saíram|saído|saindo|saia',subir:'subo sobe subimos sobem|subi subiu subimos subiram|subido|subindo|suba',doer:'- dói - doem|- doeu - doeram|doído|doendo|-',nevar:'- neva - -|- nevou - -|nevado|nevando|-',chover:'- chove - -|- choveu - -|chovido|chovendo|-'};
const KJ_PT1={competir:'compito',investir:'invisto',engolir:'engulo',inserir:'insiro',sugerir:'sugiro',cobrir:'cubro',perseguir:'persigo',servir:'sirvo',transferir:'transfiro',medir:'meço',impedir:'impeço',divertir:'divirto',mentir:'minto',sentir:'sinto',conseguir:'consigo',pedir:'peço',ouvir:'ouço',perder:'perco',dormir:'durmo',preferir:'prefiro',vestir:'visto',repetir:'repito',refletir:'reflito',seguir:'sigo'},KJ_PTP={cobrir:'coberto',inscrever:'inscrito',descrever:'descrito',ganhar:'ganho',entregar:'entregue',escrever:'escrito',abrir:'aberto',pagar:'pago',aceitar:'aceito'};
function kjPt(w){const d=w.replace(/\s*\([^)]*\)/g,'').split(' '),refl=/-se$/.test(d[0]),inf=d[0].replace(/-se$/,''),ekor=d.slice(1).join(' ');
 const m=inf.match(/^(.+)(ar|er|ir)$/),irr=KJ_PT[inf];if(!irr&&!m)return null;let p,q,pp,ger,im;
 if(irr){const a=irr.split('|');p=a[0].split(' ');q=a[1].split(' ');pp=a[2];ger=a[3];im=a[4]}
 else{const[,st,t]=m,ear=t=='ar'&&/e$/.test(st),odi=inf=='odiar',s2=ear||odi?(odi?'odei':st+'i'):st;
  let yo=KJ_PT1[inf]||s2+'o';if(!KJ_PT1[inf]&&t!='ar')yo=/c$/.test(st)&&t=='er'?st.slice(0,-1)+'ço':/g$/.test(st)?st.slice(0,-1)+'jo':yo;
  p=[yo,s2+(t=='ar'?'a':/uz$/.test(st)&&t=='ir'?'':'e'),st+(t=='ar'?'amos':t=='er'?'emos':'imos'),s2+(t=='ar'?'am':'em')];
  const eu=t!='ar'?st+'i':/c$/.test(st)?st.slice(0,-1)+'quei':/g$/.test(st)?st+'uei':/ç$/.test(st)?st.slice(0,-1)+'cei':st+'ei';
  q=[eu,st+{ar:'ou',er:'eu',ir:'iu'}[t],st+{ar:'amos',er:'emos',ir:'imos'}[t],st+{ar:'aram',er:'eram',ir:'iram'}[t]];
  pp=KJ_PTP[inf]||st+(t=='ar'?'ado':'ido');ger=st+{ar:'ando',er:'endo',ir:'indo'}[t];
  im=t=='ar'?(ear||odi?s2+'e':/c$/.test(st)?st.slice(0,-1)+'que':/g$/.test(st)?st+'ue':/ç$/.test(st)?st.slice(0,-1)+'ce':st+'e'):yo.slice(0,-1)+'a'}
 const R=['me ','se ','nos ','se '],f=(x,i)=>x=='-'?'—':(refl?R[i]:'')+x+(ekor?' '+ekor:'');
 const x=[['gerúndio',ger],['particípio',pp]];if(im!='-')x.push(['imperativo (você)',f(im,1).replace(/^se (\S+)/,'$1-se')]);
 x.push(['futuro',refl?'vou me / vai se / vamos nos / vão se + '+inf+(ekor?' '+ekor:''):'vou / vai / vamos / vão + '+w.replace(/\s*\([^)]*\)/g,'')]);
 return{h:['presente','pretérito'],r:['eu','você / ele','nós','vocês / eles'].map((o,i)=>[o,f(p[i],i),f(q[i],i)]),x}}
/* Arab fusha. s = 'muḍāriʿ|amr|akar lampau|هي|هم|amr أنتِ|amr أنتم' (kolom kosong diturunkan) */
const KJA_H=/[\u064b-\u0650\u0652]+$/,kjaN=x=>x.normalize('NFC'),kjaB=x=>x.replace(/[\u064b-\u0650\u0652](?=\u0651?$)/,'');
function kjAr(w,s){if(!s)return null;let[pres,amr,akar,hiya,hum,af,am,ap]=kjaN(s).split('|');
 const d=kjaN(w).split(' '),mad=d[0],ekor=d.slice(1).join(' '),t=x=>x?(/^ا/.test(ekor)?kjaN(x).replace(/ت\u064fم\u0652$/,'ت\u064fم\u064f').replace(/ت\u064f\u0651م\u0652$/,'ت\u064f\u0651م\u064f').replace(/\u0652$/,'\u0650'):kjaN(x))+(ekor?' '+ekor:''):'—';
 const def=/[\u0649\u0627]$/.test(mad);akar=akar||kjaB(mad)+'\u0652';
 const suf=(x)=>{if(x[0]=='ت'&&/ت\u0652$/.test(akar))return akar.slice(0,-1)+'\u0651'+x.slice(1);if(x[0]=='ن'&&/ن\u0652$/.test(akar))return akar.slice(0,-1)+'\u0651'+x.slice(1);return akar+x};
 hiya=hiya||mad+'ت\u0652';hum=hum||kjaB(mad)+'\u064fوا';
 let huma=def?(/\u0649$/.test(mad)?mad.slice(0,-1)+'يَا':mad.slice(0,-1)+'وَا'):mad+'ا';
 if(/نَسِيَ/.test(mad)||/\u0650ي\u064e$/.test(mad))huma=mad+'ا';
 huma=huma.replace(/أَا$/,'آ');
 const v=pres[1],body=pres.slice(2),A=(v=='\u064f'?'أُ':'أَ'),T='ت'+v,N='ن'+v,Y='ي'+v;
 let st,one,fs,mp,du;
 if(/\u0650\u0651?ي$/.test(body)){st=kjaB(body.slice(0,-1));one=body;fs=st+'\u0650ينَ';mp=st+'\u064fونَ';du=body+'\u064eانِ'}
 else if(/\u064e\u0651?ى$/.test(body)){st=body.replace(/\u064e(\u0651?)ى$/,'$1');one=body;fs=st+'\u064eيْنَ';mp=st+'\u064eوْنَ';du=st+'\u064eيَانِ'}
 else if(/\u064fو$/.test(body)){st=body.slice(0,-2);one=body;fs=st+'\u0650ينَ';mp=st+'\u064fونَ';du=body+'\u064eانِ'}
 else{st=kjaB(body);one=st+'\u064f';fs=st+'\u0650ينَ';mp=st+'\u064fونَ';du=st+'\u064eانِ';
  if(/أ$/.test(st)){fs=st.slice(0,-1)+'ئ\u0650ينَ';mp=st.slice(0,-1)+'ؤ\u064fونَ';du=st.slice(0,-1)+'آنِ'}
  if(/ي\u0621$/.test(st)){fs=st.slice(0,-1)+'ئ\u0650ينَ';mp=st.slice(0,-1)+'ئ\u064fونَ';du=st.slice(0,-1)+'ئ\u064eانِ'}}
 let imf='',imm='',imd='';
 if(amr&&amr!='-'){if(/\u0650\u0651?ي$/.test(body)){imf=af||amr+'ي';imm=am||kjaB(amr)+'\u064fوا'}
  else if(/\u064e\u0651?ى$/.test(body)){imf=af||amr+'يْ';imm=am||amr+'وْا'}
  else{const b=kjaB(amr);imf=af||b+'\u0650ي';imm=am||b+'\u064fوا'}
  if(/\u064e\u0651?ى$/.test(body))imd=amr+'يَا';else if(/\u0650\u0651?ي$/.test(body))imd=amr+'يَا';else if(/\u064fو$/.test(body))imd=amr+'وَا';else imd=imm.replace(/ؤ\u064fوا$/,'آ').replace(/\u064fوا$/,'\u064eا')}
 /* jamak feminin: akar ganda dipecah (يَعُدُّ → يَعْدُدْنَ), vokal panjang akar berongga dipendekkan (يَقُولُ → يَقُلْنَ) */
 let pf,jus;
 if(/\u0650\u0651?ي$/.test(body)){pf=body+'نَ';jus=body.slice(0,-1)}
 else if(/\u064e\u0651?ى$/.test(body)){pf=st+'\u064eيْنَ';jus=body.slice(0,-1)}
 else if(/\u064fو$/.test(body)){pf=body+'نَ';jus=body.slice(0,-1)}
 else if(/\u0651$/.test(st)){pf=(/\u0652.\u064e.\u0651$/.test(st)?st.replace(/(.)\u0651$/,'$1\u0650$1'):st.replace(/(.)([\u064e\u064f\u0650])(.)\u0651$/,'$1\u0652$3$2$3'))+'\u0652نَ';jus=st+'\u064e'}
 else{const pd=st.replace(/(\u064eا|\u064fو|\u0650ي)(.)$/,(m,l,c)=>l[0]+c).replace(/\u0650\u0621$/,'\u0650ئ');pf=pd+'\u0652نَ';jus=pd+'\u0652'}
 let imp='';
 if(amr&&amr!='-')imp=ap||(/\u0650\u0651?ي$/.test(body)?amr+'ينَ':/\u064e\u0651?ى$/.test(body)?amr+'يْنَ':/\u064fو$/.test(body)?amr+'ونَ':kjaB(amr)+'\u0652نَ');
 pf=kjaN(pf).replace(/ن\u0652نَ$/,'نَّ');imp=kjaN(imp).replace(/ن\u0652نَ$/,'نَّ');
 const hiyaD=hiya.replace(/\u0652$/,'\u064eا');
 const r=[['أَنَا',suf('ت\u064f'),A+one,''],['نَحْنُ',suf('ن\u064eا'),N+one,''],
  ['أَنْتَ',suf('ت\u064e'),T+one,amr=='-'?'':amr],['أَنْتِ',suf('ت\u0650'),T+fs,imf],['أَنْتُمَا (2)',suf('ت\u064fم\u064eا'),T+du,imd],['أَنْتُمْ',suf('ت\u064fمْ'),T+mp,imm],['أَنْتُنَّ (pr)',suf('ت\u064fن\u0651\u064e'),T+pf,imp],
  ['هُوَ',mad,Y+one,''],['هِيَ',hiya,T+one,''],['هُمَا (2)',huma,Y+du,''],['هُمَا (2 pr)',hiyaD,T+du,''],['هُمْ',hum,Y+mp,''],['هُنَّ (pr)',suf('ن\u064e'),Y+pf,'']];
 if(mad=='يَجِبُ')return null;
 /* kata ganti pemilik di ekor ikut orangnya: خَلَعَ ثِيَابَهُ → خَلَعْتُ ثِيَابِي */
 const KG=['ِي','نَا','كَ','كِ','كُمَا','كُمْ','كُنَّ','هُ','هَا','هُمَا','هُمَا','هُمْ','هُنَّ'],G=(y,i)=>!ekor?y:y.replace(ekor,ekor.replace(/([\u064e\u0650])ه[\u064f\u0650](?= |$)/,(m,v)=>!i?KG[0]:v+(v=='\u0650'?KG[i].replace(/^ه\u064f/,'ه\u0650'):KG[i])));
 return{h:['الماضي<br><small>lampau</small>','المضارع<br><small>kini</small>','الأمر<br><small>perintah</small>'],r:r.map((x,i)=>[x[0],...x.slice(1).map(y=>G(t(y),i))]),x:[['akan','سَـ / سَوْفَ + '+t(Y+one)],...(amr&&amr!='-'?[['larangan (أنتَ)',G('لَا '+t(T+jus),2)]]:[]),['ket.','(2) = dua orang · (pr) = perempuan']]}}
