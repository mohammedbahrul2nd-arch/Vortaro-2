/* Vortaro — bentuk kata bahasa baru (ko ru tr tl pt ar) untuk Pustaka: dari kata kamus ke semua bentuk yang lazim muncul di teks.
   Dipakai libForms (pustaka.js) dan indeks garis bawah (teks.js). Bentuk yang tidak nyata boleh ikut terbentuk (tidak akan muncul di teks);
   yang penting bentuk nyata tidak terlewat dan tidak bertabrakan dengan kata lain. Ukur dengan: python3 tools/cek_bentuk.py. BTL, btNorm, btW ada di awal pustaka.js. */
/* ---------- Korea ---------- */
const BTKO_P='도 만 의 에 에서 에게 한테 께 께서 하고 부터 까지 보다 처럼 마다 들 들이 들은 들을 들의 들도 들과 들에게 에는 에도 에서는 에서도 에게서 한테서 요 입니다 입니까 입니다만'.split(' '),BTKO_C='이 은 을 과 으로 이에요 이었어요 이고 이나 이라서 이지만 이라고'.split(' '),BTKO_V='가 는 를 와 로 예요 였어요 고 나 라서 지만 라고'.split(' ');
const BTKO_O={살:'살이에요 살입니다 살이',시:'시예요 시입니다 시에 시까지 시부터',명:'명이에요 명이 명입니다',얼마:'얼마예요 얼마입니까',아니다:'아니에요 아니요 아닙니다 아니라',저:'제 제가 저는 저를 저도 저에게 저한테 저의 저와 저하고 저만',나:'내 내가 나는 난 나를 날 나도 나에게 나한테 나의 나와 나만',너:'네 네가 너는 넌 너를 널 너도 너에게 너한테 너의 너와',누구:'누가',이것:'이게 이건 이걸 이거 이거는 이거를 이거예요',그것:'그게 그건 그걸 그거',저것:'저게 저건 저걸 저거',무엇:'뭐 뭘 뭐예요 무엇을 무엇이',뭐:'뭘 뭐예요 뭐가 뭐를',여기:'여긴',우리:'우린',저희:''};
function btKoN(w){const o=[w],j=typeof kjKD=='function'&&kjKD(w.slice(-1));for(const p of BTKO_P)o.push(w+p);if(!j)return o;const f=j[2];for(const p of f?BTKO_C:BTKO_V)o.push(w+p);if(f==8)o.push(w+'로');if(!f)o.push(w.slice(0,-1)+kjKC(j[0],j[1],4),w.slice(0,-1)+kjKC(j[0],j[1],8));return o}
function btKoV(w){const t=kjKo(w),s=w.slice(0,-1),o=[w];if(!t)return o;const g=n=>(t.r.find(x=>x[0]==n)||[])[1]||'',inf=g('kini').slice(0,-1),lp=g('lampau').slice(0,-2),hn=t.r[0][2],fut=g('akan').split(' ')[0];
 for(const x of ['','요','서','도','야','야지','주세요','보세요','봐요','줘요'])o.push(inf+x);for(const x of ['어요','습니다','습니까','어','고','지만','는데','을','던','으면','다','어서','으니까','네요'])o.push(lp+x);
 for(const x of ['고','고요','지','지요','죠','지만','는','는데','는데요','네요','기','기가','기는','기를','기도','게','거나','자','던','다가','도록','잖아요'])o.push(s+x);
 const h=hn.replace(/니다$/,'');o.push(hn,h+'니까',h+'시다',fut);
 /* bentuk (으): 먹으면, 가면, 먹은, 간 */
 const j=kjKD(s.slice(-1));let q;if(j[2]==0||j[2]==8)q=j[2]==8?s:s;else{q=fut.replace(/을$/,'으');const k=kjKD(q.slice(-1));if(k&&k[2]==8)q=q.slice(0,-1)+kjKC(k[0],k[1],0)}
 const r=j[2]==8?s.slice(0,-1)+kjKC(j[0],j[1],0):q;for(const x of ['면','면서','러','려고'])o.push(q+x);for(const x of ['니까','니','세요','십시오','시고','셨어요','셔서','신','시는','십니다','시면'])o.push(r+x);
 const k=kjKD(r.slice(-1));if(k&&k[2]==0)o.push(r.slice(0,-1)+kjKC(k[0],k[1],4),r.slice(0,-1)+kjKC(k[0],k[1],4)+'데');return o}
/* ---------- Turki ---------- */
const btTrV=c=>'aeıioöuü'.includes(c);
function btTrSuf(b,suf){/* A = a/e, I = ı/i/u/ü, D = d/t, (x) = penghubung */
 let s=b;for(let i=0;i<suf.length;i++){let c=suf[i];
  if(c=='('){const e=suf.indexOf(')',i),x=suf.slice(i+1,e),v=btTrV(s.slice(-1));if(x=='I'?!v:v)s+=x=='I'?kjTr4(kjTrL(s)||'e'):x;i=e;continue}
  if(c=='A')c=kjTr2(kjTrL(s)||'e');else if(c=='I')c=kjTr4(kjTrL(s)||'e');else if(c=='D')c=/[fstkçşhp]$/.test(s)?'t':'d';s+=c}return s}
const BTTR_K=['','(y)I','(y)A','DA','DAn','(n)In','(y)lA','DIr'],BTTR_KP=['','nI','nA','nDA','nDAn','nIn','ylA','DIr'];
function btTrN(w,A){const o=new Set([w]),st=new Set([w]);if(/[pçtk]$/.test(w)&&/[aeıioöuü].*[aeıioöuü]/.test(w))st.add(w.slice(0,-1)+{p:'b',ç:'c',t:'d',k:w.slice(-2,-1)=='n'?'g':'ğ'}[w.slice(-1)]);
 /* vokal kedua yang hilang: şehir → şehri */
 if(/^[^aeıioöuü]*[aeıioöuü][^aeıioöuü][ıiuü][^aeıioöuü]$/.test(w))st.add(w.slice(0,-2)+w.slice(-1));
 for(const b of st){for(const k of BTTR_K)o.add(btTrSuf(b,k));for(const p of ['(y)Im','sIn','(y)Iz','sInIz','lI','sIz','CI'.replace('C','c'),'DI'.replace('D','(y)D'),'DAki'])o.add(btTrSuf(b,p));if(A){o.add(btTrSuf(b,'CA'.replace('C','c')));o.add(btTrSuf(b,'(y)DIm'))}
  for(const p of ['(I)m','(I)n','(I)mIz','(I)nIz']){const q=btTrSuf(b,p);for(const k of BTTR_K)o.add(btTrSuf(q,k))}
  {const q=btTrSuf(b,btTrV(b.slice(-1))?'sI':'I');for(const k of BTTR_KP)o.add(btTrSuf(q,k))}}
 const l=btTrSuf(w,'lAr');for(const k of BTTR_K)o.add(btTrSuf(l,k));for(const p of ['Im','In','ImIz','InIz']){const q=btTrSuf(l,p);for(const k of BTTR_K)o.add(btTrSuf(q,k))}{const q=btTrSuf(l,'I');for(const k of BTTR_KP)o.add(btTrSuf(q,k))}return[...o]}
function btTrVb(w){const o=[w],t=kjTr(w);if(!t)return o;t.r.forEach(r=>o.push(...r.slice(1)));const s=w.slice(0,-3),pr=t.r[2][1],F=t.r[2][3],fs=/[aeıioöuü]$/.test(s)?(s=='ye'?'yi':s=='de'?'di':s):F.replace(/[ae]c[ae]k$/,''),n=btTrSuf(s,'mA');
 const add=(b,l)=>l.forEach(x=>o.push(btTrSuf(b,x))),P=['','(y)Im','sIn','(y)Iz','sInIz','lAr'],D=['DI','DIm','DIn','DIk','DInIz','DIlAr'];
 add(s,['','mAk'.replace('mAk','mA'),'mAyI','mAyA','mAsI','mAk','mAktA','mAktAn','mAdAn','mAlI','mAlIyIm','mAlIsIn','mAlIyIz','mAlIsInIz','DIktAn','DIk','DIğI','DIğIm','DIğIndA','sA','sAm','sAn','sAk','mIş']);add(pr,['du','dum','dun','duk','dunuz','lardı']);
 add(fs,['(y)In','(y)InIz','(y)AyIm','(y)AlIm','(y)An','(y)Ip','(y)ArAk','(y)IncA','(y)AbIlIr','(y)AbIlIrIm','(y)AbIlIrsIn','(y)AbIlIrIz','(y)AbIlIrsInIz','(y)AbIlIyor','(y)AbIlIyorum','(y)AmAm','(y)AmAz','(y)AmIyorum','(y)AmIyor','(y)AcAğI']);
 const a=[/[aeıioöuü]$/.test(s)?s+'r':btTrSuf(fs,'Ar'),/[aeıioöuü]$/.test(s)?s+'r':btTrSuf(fs,'Ir')];for(const x of a){add(x,P);add(x,['DI','DIm'])}
 add(n,D);add(n,['','z','m','yIz','zsIn','zsInIz','zlAr','yIn','yAlIm','yAyIm','yAcAk','yAcAğIm','yAcAğIz','yAcAksIn','yAcAksInIz','yAcAklAr']);const m=btTrSuf(s,'mI')+'yor';o.push(m,m+'um',m+'sun',m+'uz',m+'sunuz',m+'lar',m+'du');return o}
const BTTR_O={ben:'beni bana bende benden benim benimle',sen:'seni sana sende senden senin seninle',o:'onu ona onda ondan onun onunla',biz:'bizi bize bizde bizden bizim bizimle',siz:'sizi size sizde sizden sizin sizinle',onlar:'onları onlara onlarda onlardan onların onlarla',bu:'bunu buna bunda bundan bunun bununla bunlar',şu:'şunu şuna şunda şundan şunun şunlar',ne:'neyi neye neyle neler neden',kim:'kimi kime kimde kimden kimin kiminle',nere:'nerede nereye nereden neresi',su:'suyu suyun suyum suya'};
/* ---------- Rusia ---------- */
const BTRU_E=' а я у ю ом ем ой ей ою е и ы о ь ью ам ям ами ями ах ях ов ев ий'.split(' '),BTRU_A='ый ий ой ая яя ое ее ые ие ого его ому ему ую юю ым им ом ем ых их ыми ими ей а о ы и е'.split(' ');
const BTRU_O={занятый:'занят занята занято заняты',болеть:'болит болят болел болела болело',мать:'мама мамы маме маму мамой матери',интересный:'интересная интересное интересные интересно',я:'меня мне мной',ты:'тебя тебе тобой',он:'его ему им нем него нему ним',она:'ее ей неe ней неё нее',оно:'',мы:'нас нам нами',вы:'вас вам вами',они:'их им ими них ним ними',что:'чего чему чем',кто:'кого кому кем',этот:'эта это эти этого этой этому этим этом эту этих этими',тот:'та то те того той тому тем том ту тех теми',весь:'вся все всего всей всему всем всю всех всеми',мой:'моя мое мои моего моей моему моим моем мою моих моими',твой:'твоя твое твои твоего твоей твоему твоим твоем твою твоих твоими',наш:'наша наше наши нашего нашей нашему нашим нашем нашу наших нашими',ваш:'ваша ваше ваши вашего вашей вашему вашим вашем вашу ваших вашими',свой:'своя свое свои своего своей своему своим своем свою своих своими',один:'одна одно одни одного одной одному одним одном одну',два:'две двух двум',три:'трех трем',четыре:'четырех',какой:'какая какое какие какого какой какую каком каким'};
function btRuN(w,f){const st=new Set(),o=[w],x=String(f||'');const ptg=s=>s.replace(/[аяоеьйыиую]$/,'');st.add(ptg(w));const g=/genitif (\p{L}+)/u.exec(x),j=/jamak (\p{L}+)/u.exec(x);if(g)st.add(ptg(g[1])),o.push(g[1]);if(j&&!/tanpa/.test(x.slice(0,j.index+1).slice(-8)))st.add(ptg(j[1])),o.push(j[1]);
 for(const s of st)if(s.length>1)for(const e of BTRU_E)o.push(s+e);
 if(/[ое]$/.test(w)&&!/^(?:кофе|метро|пальто|кино|радио|кафе|такси)$/.test(w)||/а$/.test(w)){const s=w.slice(0,-1),m=/^(.*[^аеиоуыэюя])([^аеиоуыэюяьй])$/.exec(s);if(m)o.push(m[1]+'о'+m[2],m[1]+'е'+m[2])}
 if(/^(?:кофе|метро|пальто|кино|радио|кафе|такси)$/.test(w))return[w];return o}
const btRuA=w=>{const s=w.replace(/(?:ый|ий|ой)$/,'');return s==w?[w]:[w,...BTRU_A.map(e=>s+e)]};
function btRuV(w,f){const o=[w],t=f&&kjRu(w,f);if(!t)return o;t.r.forEach(r=>o.push(...btW(r[1],'ru')));t.x.forEach(x=>{if(x[0]!='aspek')btW(x[1],'ru').forEach(y=>{if(!/^(?:он|она|они|оно)$/.test(y)){o.push(y);if(x[0]=='lampau'){if(/ла$/.test(y))o.push(y.slice(0,-1)+'о');if(/лась$/.test(y))o.push(y.slice(0,-3)+'ось')}if(x[0]=='perintah'&&!/те(?:сь)?$/.test(y))o.push(/с[яь]$/.test(y)?y.slice(0,-2)+'тесь':y+'те')}})});return o}
/* ---------- Portugis ---------- */
const btPtPl=w=>/[aeiouãéêóôáâíú]$/.test(w)?[w+'s'].concat(/ão$/.test(w)?[w.slice(0,-2)+'ões',w.slice(0,-2)+'ães']:[]):/m$/.test(w)?[w.slice(0,-1)+'ns']:/[aeou]l$/.test(w)?[w.slice(0,-1)+'is',w.slice(0,-2)+{a:'á',e:'é',o:'ó',u:'u'}[w.slice(-2,-1)]+'is']:/il$/.test(w)?[w.slice(0,-2)+'is',w.slice(0,-2)+'eis']:/[rz]$/.test(w)?[w+'es']:/ês$/.test(w)?[w.slice(0,-2)+'eses',w.slice(0,-2)+'esa',w.slice(0,-2)+'esas']:[];
const btPtA=w=>{const o=[w,...btPtPl(w)];if(/o$/.test(w))o.push(w.slice(0,-1)+'a',w.slice(0,-1)+'as');if(/ão$/.test(w))o.push(w.slice(0,-1),w.slice(0,-1)+'s');if(/(?:or|ês)$/.test(w))o.push(w.replace(/ês$/,'es')+'a',w.replace(/ês$/,'es')+'as');if(w=='bom')o.push('boa','bons','boas');if(w=='mau')o.push('má','maus','más');return o};
function btPtV(w){const o=[w],t=kjPt(w);if(!t)return o;t.r.forEach(r=>r.slice(1).forEach(x=>o.push(btW(x.replace(/^(?:me|se|nos) /,''),'pt')[0]||'')));t.x.forEach(x=>{if(x[0]!='futuro')o.push(btW(x[1].replace(/^(?:me|se|nos) /,''),'pt')[0]||'')});
 const m=/^(.+)(ar|er|ir)$/.exec(w);if(m&&w!='ser'&&w!='ter'&&w!='vir')for(const e of m[2]=='ar'?['ava','ávamos','avam','e','em','emos','ada','ados','adas']:['ia','íamos','iam','a','am','amos','ida','idos','idas'])o.push(m[1]+e);
 o.push(...({ser:'era éramos eram seria seja sejam',ter:'tinha tínhamos tinham teria tenham',vir:'vinha vinham',estar:'estou está estamos estão estava estavam esteve estive estiveram esteja'}[w]||'').split(' '),w+'em',w+'mos');return o}
/* ---------- Tagalog ---------- */
const btTlG=w=>/[aeiou]$/.test(w)?[w,w+'ng']:/n$/.test(w)?[w,w+'g']:[w];
function btTlV(w,f){const o=[w];if(f)for(const m of String(f).matchAll(/(?:selesai|berlangsung|akan) ([\p{L}\- \/]+)/gu))for(const x of m[1].split(/\s*\/\s*/)){const p=x.trim().toLowerCase().split('-');if(p.length==1)o.push(p[0]);else if(p[1]&&p[1].length>=4)o.push(p[1])}return o.flatMap(btTlG)}
/* ---------- Arab ---------- */
const BTAR_S=['','ا','ي','ك','ه','ها','نا','هم','كم'];
function btArN(w,f){const o=new Set(),st=[w];for(const m of String(f||'').matchAll(/(?:jamak \(3\+\)|dua): ([^·]+)/g))btW(m[1],'ar').forEach(x=>st.push(x));if(/ة$/.test(w))st.push(w.slice(0,-1)+'تين');else st.push(w+'ين');
 for(const b of st){for(const p of ['ال','وال','بال','لل','فال','كال'])o.add(p+b);const t=/ة$/.test(b)?b.slice(0,-1)+'ت':b;for(const p of ['','و','ب','ل'])for(const s of BTAR_S)o.add(p+(s&&s!='ا'?t:b)+s)}return[...o]}
const btArA=w=>{const f=/ة$/.test(w)?w:w+'ة',o=[];for(const b of [w,f,w+'ا',w+'ون',w+'ين',w+'ات'])for(const p of ['','ال','وال','و'])o.push(p+b);return o};
function btArV(w,f){const o=[w],t=f&&kjAr(w,f);if(t)t.r.forEach(r=>r.slice(1).forEach(x=>{const y=btW(x,'ar')[0];if(y)o.push(y)}));const z=[];for(const x of new Set(o)){z.push(x,'و'+x,'ف'+x);if(/^[ايتن]/.test(x))z.push('س'+x);for(const s of ['ه','ها','ني','ك'])z.push(x+s)}return z}
/* ---------- pintu masuk: [Set bentuk per kata]; sama bentuknya dengan libRoSets ---------- */
/* bentuk kata tertutup yang tidak mengikuti pola umum */
const BTPT_O={este:'esta estes estas',esse:'essa esses essas',meu:'minha meus minhas',seu:'sua seus suas',nosso:'nossa nossos nossas',dois:'duas',todo:'toda todos todas',médico:'médica médicos médicas'};
const BTAR_O={'عند':'عندي عندك عندنا عنده عندها عندكم عندهم','ل':'لي لك لنا له لها لكم لهم','سبعة':'سبع','ثلاثة':'ثلاث','خمسة':'خمس','أربعة':'أربع','ستة':'ست','تسعة':'تسع','عشرة':'عشر','كثير':'كثيرة','قريب':'قريبة','طبيب':'طبيبة','ثان':'ثاني الثاني ثانية الثانية'};
const BTX={ko:()=>null,tr:()=>null,ru:()=>typeof DXR!='undefined'?DXR:null,pt:()=>typeof DXP!='undefined'?DXP:null,tl:()=>typeof DXL!='undefined'?DXL:null,ar:()=>typeof DXA!='undefined'?DXA:null};
function btSets(raw,pos,L){const X=BTX[L](),k={N:'n',V:'v',A:'a'}[pos],f=X&&k&&X[k]&&X[k][raw]||'',alt=String(raw).replace(/\([^)]*\)|（[^）]*）/g,' ').replace(/[~〜～…]/g,' ').split(/\s*[\/,،]\s*/).map(s=>s.trim()).filter(Boolean),R=[];
 for(let a of alt.slice(0,3)){if(L=='pt'&&pos=='N')a=a.replace(/^(?:os|as|o|a|um|uma) /i,'');if(L=='tr'&&a=='yemek yemek')a='yemek';if(L=='pt'&&pos=='V')a=a.replace(/(r)-se\b/,'$1');
  const ws=btNorm(a,L).replace(/[^\p{L}\s'’-]/gu,' ').split(/\s+/).filter(Boolean);if(!ws.length)continue;const n=ws.length-1,f1=n?'':btNorm(f,L);
  const infl=(w,i)=>{const z=i==n,v=pos=='V',O=(({ko:BTKO_O,tr:BTTR_O,ru:BTRU_O,pt:BTPT_O,ar:BTAR_O}[L]||{})[w]||'');let o;
   if(L=='ko')o=z&&/다$/.test(w)&&(v||pos=='A'||pos=='O'&&(w.length>2||/^(?:많다|없다|늦다)$/.test(w)))?btKoV(w):pos=='N'||(BTKO_O[w]!==undefined)||/^(?:여기|거기|저기|어디|언제|우리|누구|오늘|내일|어제|지금|모두|그들)$/.test(w)?(BTKO_O[w]&&w.length==1?[w]:btKoN(w)):[w];
   else if(L=='tr')o=z&&(v||pos=='A'&&/m[ae]k$/.test(w))?btTrVb(w):pos=='N'||pos=='A'?(z?btTrN(w,pos=='A'):[w]):/^(?:bura|ora|şura|nere)/.test(w)?btTrN(w):[w];
   else if(L=='ru')o=v?(n&&i?[w]:btRuV(w,n?'':f)):pos=='N'?(/(?:ый|ий|ая|ой|ое|ые)$/.test(w)&&n?btRuA(w):btRuN(w,f1)):pos=='A'?btRuA(w):/(?:ый|ий)$/.test(w)?btRuA(w):[w];
   else if(L=='pt'){const x=btW(w,'pt').join('');o=v&&i==0?btPtV(x):pos=='N'?[x,...btPtPl(x),...btW(f1.replace(/^[mf]\. · /,''),'pt').filter(y=>y.length>3&&y.slice(0,2)==x.slice(0,2))]:pos=='A'?btPtA(x):[x,...(/o$/.test(x)&&/^(?:muito|quanto|outro|todo|esse|este|meu|seu|nosso|primeiro|segundo)$/.test(x)?btPtA(x):[])]}
   else if(L=='tl'){const p=w.split('-');w=p.length>1&&p[1].length>=4?p[1]:p.join('');o=v?btTlV(w,f):btTlG(w)}
   else o=v&&i==0?btArV(w,n?'':f):pos=='N'?btArN(w,n?'':f):pos=='A'?btArA(w):[w,'و'+w];
   return new Set(o.concat(O.split(' ')).map(x=>btNorm(x,L)).filter(Boolean))};
  R.push(ws.map(infl))}
 if(!R.length)return[new Set()];const tg=R.filter(r=>r.length==1);if(tg.length==R.length){const s=new Set();tg.forEach(r=>r[0].forEach(x=>s.add(x)));return[s]}return R[0]}
