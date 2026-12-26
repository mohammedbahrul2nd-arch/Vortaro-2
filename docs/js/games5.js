/* Vortaro — game tambahan (9.13.0). Semua soal dibuat dari data yang sudah ada (kosakata, contoh kalimat, tabel bentuk); tidak ada bank soal terpisah.
   Kerangka: games2.js; fungsi bersama: games4.js (g4Buka, g4Hash, g4Sg, g4Kata, g4Kal).
   kk_ Kata dalam kalimat : contoh kalimat kosakata dengan katanya dikosongkan      (fr es ko ru tr tl pt ar)
   pk_ Pahami kalimat     : dengar / baca kalimat → arti, arti → kalimat            (14 bahasa)
   kj_ Bentuk kata kerja  : kata kerja + pelaku + waktu → bentuknya                 (fr es ko ru tr tl pt ar)
   gd_ Tebak gender       : kata benda → maskulin / feminin (/ netral)              (fr es pt ru ar)
   jm_ Bentuk jamak       : kata benda tunggal → jamak                              (fr es pt ru ar)
   sk_ Susun kalimat      : diperluas dengan contoh kosakata; juga untuk en de nl eo */
const G5NM=Object.assign({zh:'Mandarin',ja:'Jepang',en:'Inggris',de:'Jerman',nl:'Belanda',eo:'Esperanto'},G4NM);
const g5Rapi=s=>String(s).replace(/\u0301/g,''),g5C={};
const g5Ingat=(k,f)=>g5C[k]||(g5C[k]=f());
/* pecah "kalimat (arti)" */
function g5Pecah(s){const m=/^(.+?)\s*\(([^()]+)\)\s*$/.exec(s||'');return m?[m[1].trim(),m[2].trim()]:null}
/* semua contoh kalimat kosakata satu bahasa, urut kata yang paling berguna */
function g5Contoh(L){return g5Ingat('c'+L,()=>g4Kata(L).map(x=>{const c=K[x.b],e=c[3][L][0],p=g5Pecah(e[2]);return p&&{x,f:p[0],i:p[1],r:e[5]||'',cl:e[4]||'',lv:x.lv,h:g4Hash(p[0])}}).filter(Boolean))}
const g5Lat=r=>r.r?`<span class=gxpy>${esc(r.r)}</span><br>`:'';
const g5Pilih=(L,m,f,o)=>f.filter(r=>!(o.lvs||[]).length||o.lvs.includes(r.lv));
/* urutan level bahasa → supaya soal dibuka dari level terendah */
const g5Lv=(L,rs)=>{const s=new Set(rs.map(r=>r.lv));return((D.L.find(x=>x[0]==L)||[])[4]||[]).filter(v=>s.has(v))};
const g5Urut=(L,rs)=>{const l=(D.L.find(x=>x[0]==L)||[])[4]||[],i=new Map(l.map((v,k)=>[v,k]));return rs.map((r,k)=>[i.has(r.lv)?i.get(r.lv):99,k,r]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])};
/* sel soal disimpan supaya daftar game tetap ringan */
const G5SIAP=new Set();
function g5Sel(id,o,buat,N){G5SIAP.add(id.replace(/\d+$/,''));const k=id+'|'+(o.modes||[]).join()+'|'+(o.lvs||[]).join();return g4Buka(g5Ingat('s'+k,buat),N)}
const g5Suara=L=>typeof canSay=='function'&&canSay()&&!vgNoVoice(L);
const g5Putar=(w,t)=>`<div class=vgp><button class=vgplay data-a=ggxsay data-k="${esc(w)}" aria-label="Putar ulang">🔊</button><small>${t}</small></div>`;

/* ---------- 1. Kata dalam kalimat ---------- */
const G5ART={fr:/^(le |la |les |l’)/,es:/^(el |la |los |las )/,pt:/^(o |a |os |as )/};
const g5Inti=(L,w)=>g5Rapi(G5ART[L]?w.replace(G5ART[L],''):w),g5Gen=(L,w)=>{const m=G5ART[L]&&G5ART[L].exec(w);return m?m[0].trim():''};
const g5Vok=w=>/^[aeiouyhàâéèêëîïôûùáíóúãõ]/i.test(w),g5Bat=w=>{const c=w.charCodeAt(w.length-1);return c>=0xac00&&c<=0xd7a3?(c-0xac00)%28>0:null};
const G5HUR=/[\p{L}\p{M}\p{N}]/u,G5PART=new Set(['','은','는','이','가','을','를','에','에서','도','만','의','와','과','로','으로']),G5DPN=/^(?:وَ)?(?:بِ|لِ)?(?:ال)?$/;
/* letak kata di kalimat; kata harus utuh (ko: boleh diikuti partikel, ar: boleh berawalan ال dan berakhiran vokal kasus) */
function g5Cari(L,f,w,pos){const F=f.toLowerCase(),W=w.toLowerCase();if(F.length!=f.length)return-1;for(let i=F.indexOf(W);i>=0;i=F.indexOf(W,i+1)){let a=i,b=i+W.length;while(a>0&&G5HUR.test(F[a-1]))a--;while(b<F.length&&G5HUR.test(F[b]))b++;const pre=F.slice(a,i),suf=F.slice(i+W.length,b);
  if(L=='ko'?!pre&&(pos=='N'?G5PART.has(suf):!suf):L=='ar'?G5DPN.test(pre)&&/^[\u064B-\u0650]?$/.test(suf):!pre&&!suf&&F[i-1]!='-'&&F[b]!='-')return i}return-1}
function kkRows(L){return g5Ingat('kk'+L,()=>g5Urut(L,g5Contoh(L).map(r=>{const w=g5Inti(L,r.x.w);if(!w||/[\/()…~?!]/.test(w)||w.length<2&&L!='ko')return null;const i=g5Cari(L,r.f,w,r.x.pos);
 if(i<0||r.f.replace(/[\s.!?,؟。]/g,'').length<w.length+3)return null;return Object.assign({w,g:g5Gen(L,r.x.w),i0:i,i1:i+w.length},r)}).filter(Boolean)))}
const g5Kata=s=>new Set(String(s).toLowerCase().match(/[\p{L}-]{3,}/gu)||[]);
/* akar kata Indonesia, kasar: mengubah / berubah / perubahan → ubah */
const g5Akar=z=>{const a=z.replace(/^(meng|meny|men|mem|me|ber|ter|di|peng|pen|pem|per|pe|ke|se)(?=.{3})/,'').replace(/(nya|kan|an|i)$/,'');return a.length>2?a:z};
/* pengecoh: jenis kata sama, artinya lain, dan artinya tidak muncul di terjemahan kalimat */
function kkSalah(L,r){const A=g4Kata(L),i=A.indexOf(r.x),ar=g5Kata(r.i+' '+r.x.id),ak=new Set([...ar].map(g5Akar)),cocok=(y,ketat)=>{if(y===r.x||y.pos!=r.x.pos||g4Sg(r.x.id,y.id))return false;const w=g5Inti(L,y.w);if(!w||w.toLowerCase()==r.w.toLowerCase()||/[\/()…~?!]/.test(w)||r.f.includes(w))return false;
  if([...g5Kata(y.id)].some(z=>ar.has(z)||ak.has(g5Akar(z))||[...ar].some(q=>z.length>4&&q.includes(z)||q.length>4&&z.includes(q))))return false;
  if(w.includes(' ')!=r.w.includes(' '))return false;if((L=='zh'||L=='ja')&&(w.length!=r.w.length||/\p{Script=Han}/u.test(w)!=/\p{Script=Han}/u.test(r.w)))return false;if(L=='ko'?g5Bat(w)!=g5Bat(r.w):g5Vok(w)!=g5Vok(r.w))return false;return!ketat||y.lv==r.x.lv&&g5Gen(L,y.w)==r.g},o=[];
 for(const s of[A.filter((y,j)=>Math.abs(j-i)<150&&cocok(y,1)),A.filter(y=>cocok(y,1))]){for(const y of gxShuf(s)){if(o.length>=3)break;if(!o.some(z=>z.w==y.w||g4Sg(z.id,y.id)))o.push(y)}if(o.length>=3)break}return o}
function kkMake(L){return c=>{const r=c.r,s=kkSalah(L,r);if(s.length<2)return null;const f=r.f;
 return{g:'kk_'+L,k:c.k,L,cell:r.lv+' · Kata dalam kalimat',parts:[f.slice(0,r.i0),0,f.slice(r.i1)],asing:true,tr:r.i,blanks:[{lab:'Pilih kata yang tepat',opts:gxShuf([r.w,...s.map(y=>g5Inti(L,y.w))]),ok:[r.w],asing:true}],fullTxt:f,expl:`${g5Lat(r)}<b lang=${L} dir=auto>${esc(r.x.w)}</b> = ${esc(r.x.id)}${r.cl?`<br><small>💡 ${esc(r.cl)}</small>`:''}`}}}

/* ---------- 2. Pahami kalimat ---------- */
const PKM={d:'Dengar → arti',a:'Baca → arti',w:'Arti → kalimat'};
function pkRows(L){const n=G4L.includes(L)?0:Object.keys(GSB).length;const k='pk'+L+n;return g5C[k]||(g5C[k]=(()=>{const a=[],h=new Set(),ar=new Set(),put=r=>{if(h.has(r.h)||ar.has(r.i)||r.f.length>(L=='zh'||L=='ja'||L=='ko'?32:70)||r.f.length<4)return;h.add(r.h);ar.add(r.i);a.push(r)};
 if(G4L.includes(L))g5Contoh(L).forEach(put);
 else D.G.filter(g=>g[1]==L&&GSB[g[0]]).forEach(g=>GSB[g[0]].slice(0,6).forEach(x=>x[2]&&put({f:x[0],r:x[1]||'',i:x[2],lv:g[2],h:g4Hash(x[0]),g})));return g5Urut(L,a)})())}
const g5Mirip=(a,b)=>{const A=g5Kata(a),B=g5Kata(b);let n=0;A.forEach(x=>B.has(x)&&n++);return n/Math.max(1,Math.min(A.size,B.size))};
function pkSalah(L,r){const A=pkRows(L).filter(y=>y.lv==r.lv&&y!==r),t=[];for(const y of gxShuf(A).slice(0,260)){const m=g5Mirip(r.i,y.i);if(m<.75)t.push([m-Math.abs(y.i.length-r.i.length)/40,y])}
 t.sort((x,y)=>y[0]-x[0]);const o=[];for(const[,y]of t){if(o.length>=3)break;if(!o.some(z=>g5Mirip(z.i,y.i)>=.75))o.push(y)}return o}
function pkMake(L){return c=>{const{r,m}=c,s=pkSalah(L,r);if(s.length<2)return null;const w=m=='w',d=m=='d'&&g5Suara(L),f=y=>w?y.f:y.i;
 return{g:'pk_'+L,k:c.k,L,cell:r.lv+' · '+PKM[m],parts:[d?'':w?r.i:r.f],asing:!w,tr:'',atas:d?g5Putar(r.f,'Dengarkan, lalu pilih artinya.'):'',putar:d?r.f:'',blanks:[{lab:w?'Pilih kalimat yang tepat':'Pilih artinya',opts:gxShuf([r,...s]).map(f),ok:[f(r)],asing:w}],fullTxt:r.f,expl:`${g5Lat(r)}${esc(r.i)}${r.g?`<br><small>📘 <b>${esc(r.g[4])}</b></small>`:''}`}}}

/* ---------- 3. Bentuk kata kerja ---------- */
const g5Bersih=s=>String(s).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const KJLB={'présent':'kini','futur':'nanti (futur)','presente':'kini','pretérito':'lampau','해요':'sopan (해요)','합니다':'resmi (합니다)'};
const kjLb=s=>KJLB[s]||String(s).replace('(2 pr)','(berdua, perempuan)').replace('(2)','(berdua)').replace('(pr)','(perempuan)').replace(/^[\u0600-\u06FF\u064B-\u0652 ]+ (?=[a-z])/,'');
/* bentuk yang jarang dipakai (dua orang, banyak perempuan) ditanyakan paling akhir */
const kjJarang=t=>/\((2|2 pr|pr)\)/.test(t[1])&&!/^(أَنْتِ|هِيَ)/.test(t[1]);
/* → [[keterangan, bentuk]] */
function kjSelRo(L,s){const o=[];for(const b of String(s||'').split(' · ')){const m=/^(presente|pretérito|futur): (.+)$/.exec(b);const isi=m?m[2]:/^passé composé/.test(b)||/^participio/.test(b)?'':b;if(!isi)continue;const kala=L=='fr'?(m?'futur':'présent'):m?m[1]:'';if(!kala)continue;
  for(const x of isi.split('; ')){const t=x.replace(/\s*\/[^/]*\/\s*$/,'').trim(),n=L=='fr'?/^(je |j’|tu |il |nous |vous |ils )(.+)$/.exec(t):/^(yo|tú|él\/ella|nosotros|ellos\/ustedes) (.+)$/.exec(t);if(n)o.push([kala,n[1].trim(),n[2].trim()])}}return o}
const KJTL={selesai:'sudah dilakukan',berlangsung:'sedang atau biasa',akan:'akan dilakukan'};
function kjSel(L,w){try{
 if(L=='fr'||L=='es')return kjSelRo(L,(L=='fr'?DXF:DXS).v[w]);
 if(L=='eo')return/^[\p{L}]+i$/u.test(w)?[['kini','','as'],['lampau','','is'],['nanti','','os'],['pengandaian','','us'],['perintah','','u']].map(x=>[x[0],x[1],w.slice(0,-1)+x[2]]):[];
 if(L=='en'){const e=(libEnDx('v',w)||'').split(' · ');return e.length==4&&!e.some(x=>/[\/(,]/.test(x))?[['kini','he, she, it',e[0]],['lampau','I, you, they',e[1]],['selesai','have …',e[2]],['sedang berlangsung','be …',e[3]],['dasar','to …',w]]:[]}
 if(L=='de'||L=='nl'){const o=L=='de'?kjDe(w,DX.v[w]||''):kjNl(w,DXN.v[w]||'');if(!o)return[];const T=o.c.flatMap(c=>c[1].map((v,i)=>[c[0]=='Präsens'||c[0]=='presens'?'kini':'lampau',o.p[i],v])),m=/^(hat|ist|heeft|is) (?:sich |zich )?(\S+)$/.exec(o.pf&&o.pf[1]||'');if(m&&!/^(können|müssen|wollen|sollen|dürfen|mögen|lassen|sehen|hören|kunnen|moeten|willen|mogen|laten|zien|horen|gaan|komen)$/.test(w)&&m[2]!=w){const la=T.find(t=>t[0]=='lampau'&&t[1]==o.p[2]);T.push(['lampau selesai',o.p[2],o.pf[1],[w,la&&la[2]].filter(x=>x&&!/ /.test(x)).map(x=>m[1]+' '+x)])}return T}
 if(L=='ja'){const x=g4Kata('ja').find(y=>y.w==w),t=kjJa(w,x&&x.r);return t?t.r.flatMap(r=>r.slice(1).map((v,i)=>[g5Bersih(r[0]),r[0].includes('て')?'':t.h[i],g5Bersih(v)])):[]}
 if(L=='tl')return String(DXL.v[w]||'').split(' · ').map(x=>/^(selesai|berlangsung|akan) (.+)$/.exec(x)).filter(Boolean).map(m=>[KJTL[m[1]],'',m[2]]);
 const t=L=='ru'?kjRu(w,DXR.v[w]||''):L=='tr'?kjTr(w):L=='ko'?kjKo(w):L=='pt'?kjPt(w):kjAr(w,DXA.v[w]);if(!t)return[];
 return t.r.flatMap(r=>r.slice(1).map((v,i)=>[g5Bersih(t.h[i]),g5Bersih(r[0]),g5Bersih(v)]))}catch(e){return[]}}
function kjRows(L){return g5Ingat('kj'+L,()=>{const V=g5Urut(L,g4Kata(L).filter(x=>(x.pos=='V'||L=='ko'&&x.pos=='A')&&!/^(regnen|schneien|hageln|donnern|blitzen|nieseln|regenen|sneeuwen|hagelen|onweren|waaien|motregenen|dooien|misten|vriezen)$/.test(x.w)).map(x=>{const w=g5Rapi(x.w),T=kjSel(L,L=='ru'?w:x.w).filter(t=>t[2]&&!/^[—–-]+$|[\/(]/.test(t[2])).sort((a,b)=>kjJarang(a)-kjJarang(b));return{x,T,lv:x.lv}}).filter(v=>new Set(v.T.map(t=>t[2])).size>=3)),o=[],n=Math.max(0,...V.map(v=>v.T.length));
 /* putaran: tiap kata kerja mendapat satu bentuk dulu, baru bentuk berikutnya */
 for(const lv of g5Lv(L,V))for(let p=0;p<n;p++)V.forEach((v,i)=>{if(v.lv!=lv||p>=v.T.length)return;const u=v.T.filter(t=>!kjJarang(t)).length,j=p<u?(p+i)%u:p;o.push({v,t:v.T[j],lv,h:g5Rapi(v.x.b)+'|'+v.T[j][0]+'|'+v.T[j][1]})});return o})}
function kjMake(L){return c=>{const{v,t}=c.r,ds=[...new Set((t[3]||[]).concat(gxShuf(v.T.filter(y=>y[2]!=t[2]&&(y[0]==t[0]||y[1]==t[1]))).concat(gxShuf(v.T)).map(y=>y[2])))].filter(y=>y!=t[2]).slice(0,3);if(ds.length<2)return null;
 return{g:'kj_'+L,k:c.k,L,cell:c.lv+' · Bentuk kata kerja',parts:[v.x.w],asing:true,tr:`${g4Id(v.x.id).split(' / ')[0]} → ${[t[1],t[0]].filter(Boolean).map(kjLb).join(' · ')}`,blanks:[{lab:'Pilih bentuk yang tepat',opts:gxShuf([t[2],...ds]),ok:[t[2]],asing:true}],fullTxt:t[2],expl:`${esc(v.x.w)} = ${esc(v.x.id)}<br>${v.T.filter(y=>y[0]==t[0]||'tl eo en ja'.includes(L)).map(y=>`<small><b>${esc(kjLb(y[1]||y[0]))}</b></small> <bdi lang=${L}>${esc(y[2])}</bdi>`).join(' · ')}`}}}

/* ---------- 4 & 5. Gender dan jamak ---------- */
/* kata yang bisa dua gender (orang) atau berganti arti menurut gender: tidak ditanyakan */
const G5DUA={fr:'journaliste dentiste touriste artiste élève collègue camarade enfant secrétaire adulte propriétaire locataire célibataire architecte ministre psychologue biologiste pilote guide athlète partenaire vétérinaire juge maire membre styliste comptable arbitre photographe scientifique spécialiste capitaine responsable poste tour livre mode voile manche somme mort après-midi critique linguiste philosophe économiste pianiste guitariste cycliste garagiste fleuriste interprète adolescent gens',
es:'artista periodista dentista turista estudiante cantante gerente paciente cliente agente colega joven adolescente testigo guía atleta piloto modelo habitante policía capital orden cura frente cometa mar azúcar internet futbolista taxista electricista pianista deportista asistente representante ayudante pariente bebé corte pez radio calor sartén soldado juez jefe parte comerciante',
pt:'artista jornalista dentista turista estudante cantor gerente paciente cliente agente colega jovem adolescente guia atleta piloto modelo habitante policial capital moral rádio cabeça cura grama motorista eletricista pianista taxista representante assistente parente personagem recepcionista comerciante chefe intérprete especialista cientista economista',
ru:'коллега сирота судья умница врач кофе',ar:'طَرِيق سُوق سِكِّين رُوح حَال لِسَان عُنُق سَبِيل سَمَاء ذَهَب مِلْح فَرَس سَطْح إِصْبَع'};
const g5Dua=L=>g5Ingat('dua'+L,()=>new Set(G5DUA[L].split(' ')));
function g5Nomina(L){return g5Ingat('n'+L,()=>{const X=(L=='fr'?DXF:L=='es'?DXS:L=='pt'?DXP:L=='ru'?DXR:DXA).n;return g5Urut(L,g4Kata(L).filter(x=>x.pos=='N').map(x=>{const w=g5Rapi(x.w),d=String(X[x.w]||X[w]||''),inti=g5Inti(L,x.w);if(/^(les|los|las|os|as) /.test(x.w)&&'fr es pt'.includes(L)||/[\/()]/.test(w)||g5Dua(L).has(L=='ar'?x.w:inti)||/ist[ae]$/.test(inti))return null;
 const g=/^(m\.|maskulin|muzakkar)/.test(d)?'m':/^(f\.|feminin|muannats)/.test(d)?'f':/^netral/.test(d)?'n':'';const m=L=='ru'?/jamak ([^·,\/(]+)$/.exec(d):L=='ar'?/jamak \(3\+\): ([^·،,\/(]+)$/.exec(d):/· ((?:les|los|las|os|as) [^·\/(]+)/.exec(d);
 return{x,w,inti,g,jm:m&&!/tidak lazim|tanpa/.test(m[1])?m[1].trim():'',lv:x.lv,h:g5Rapi(x.b)}}).filter(r=>r&&r.g))})}
const G5GN={fr:{m:'maskulin · le, un',f:'feminin · la, une'},es:{m:'maskulin · un',f:'feminin · una'},pt:{m:'maskulin · o, um',f:'feminin · a, uma'},ru:{m:'maskulin · он',f:'feminin · она',n:'netral · оно'},ar:{m:'maskulin · هَذَا',f:'feminin · هَذِهِ'}};
/* petunjuk akhiran; hanya dipakai bila cocok dengan kunci */
const G5AKH={fr:[[/(tion|sion|té|ette|ance|ence|ure|ie|ise|ade|elle)$/,'f'],[/(age|ment|eau|isme|oir|et|ier|al)$/,'m']],es:[[/(ción|sión|dad|tad|tud|umbre|ez|a)$/,'f'],[/(o|aje|or|ma)$/,'m']],pt:[[/(ção|são|dade|gem|ice|a)$/,'f'],[/(o|or|ma)$/,'m']],ru:[[/[ая]$/,'f'],[/(о|е|ие)$/,'n'],[/[бвгджзйклмнпрстфхцчшщ]$/,'m']],ar:[[/ة$/,'f']]};
function g5Akh(L,w,g){w=w.split(' ')[0];for(const[r,k]of G5AKH[L]){const m=r.exec(w);if(m)return k==g?`Kata berakhiran <b lang=${L}>-${esc(m[0])}</b> biasanya ${{m:'maskulin',f:'feminin',n:'netral'}[g]}.`:'Kata ini pengecualian; hafalkan gendernya.'}return L=='ar'&&g=='m'?'Kata tanpa akhiran ة biasanya maskulin.':L=='ru'?'Kata berakhiran -ь bisa maskulin atau feminin; hafalkan gendernya.':'Akhirannya tidak memberi petunjuk; hafalkan gendernya.'}
function gdMake(L){return c=>{const r=c.r,N=G5GN[L];return{g:'gd_'+L,k:c.k,L,cell:r.lv+' · Gender',parts:[L=='ru'?r.x.w:r.inti],asing:true,tr:g4Id(r.x.id),blanks:[{lab:'Pilih gendernya',opts:Object.values(N),ok:[N[r.g]]}],fullTxt:r.x.w,expl:`${esc(r.x.id)}<br><small>${g5Akh(L,r.inti,r.g)}</small>`}}}
const G5JGN={ru:new Set('год цветок лист зуб корень муж тормоз пропуск хлеб образ тон цвет сын учитель договор'.split(' ')),pt:new Set('cirurgião verão vilão anão ancião guardião corrimão aldeão charlatão ermitão'.split(' '))};
function jmSalah(L,r){const w=r.inti,p=g5Rapi(r.jm),a=p.replace(/^\S+ /,''),o=[],D1=s=>o.push(s);
 if(L=='ar'){const A=g5Nomina(L).filter(y=>y.jm&&y!==r&&y.jm!=r.jm&&!g4Sg(y.x.id,r.x.id)),k=g5ArK(r.w)[0],s=A.filter(y=>g5ArK(y.w)[0]==k);return[...new Set(gxShuf(s).concat(gxShuf(A)).map(y=>y.jm))].slice(0,3)}
 if(L=='ru'){const t=w.replace(/[аяоейьё]$/,'');['ы','и','а','я','ов','ей','ия'].forEach(e=>D1(t+e));if(/(ие|ия|ий)$/.test(w))D1(w.slice(0,-2)+'и');return[...new Set(o)].filter(x=>x!=p&&x!=w).sort((x,y)=>Math.abs(x.length-p.length)-Math.abs(y.length-p.length)).slice(0,4)}
 if(w.includes(' '))return[];const art=p.split(' ')[0]+' ';
 if(L=='fr'){D1(w+'s');D1(w+'x');D1(w);D1(w+'es');if(/al$/.test(w)){D1(w.slice(0,-1)+'ux');D1(w.slice(0,-2)+'als')}}
 if(L=='es'){D1(w+'s');D1(w+'es');D1(w);if(/z$/.test(w))D1(w.slice(0,-1)+'ces');if(/n$/.test(w)){D1(w+'s')}D1(w.replace(/[aeo]$/,'')+'is')}
 if(L=='pt'){D1(w+'s');D1(w+'es');D1(w);if(/ão$/.test(w))['ões','ãos','ães'].forEach(e=>D1(w.slice(0,-2)+e));if(/l$/.test(w))['is','les','eis'].forEach(e=>D1(w.slice(0,-1)+e));if(/m$/.test(w))D1(w.slice(0,-1)+'ns')}
 return[...new Set(o)].filter(x=>x!=a).map(x=>art+x)}
const g5ArK=w=>String(w).replace(/[\u064B-\u0652]/g,'').replace(/^ال/,'');
/* kata yang jamaknya teratur hanya dilatih di A1; level berikutnya khusus yang perlu dihafal */
const G5SUSAH={fr:/(al|ail|au|eau|eu|œu|ou|s|x|z)$/,es:/[^aeiouéáó]$/,pt:/(ão|[^aeiouáéíóúâêôã])$/};
const jmRows=L=>g5Ingat('jm'+L,()=>g5Nomina(L).filter(r=>r.jm&&!/ /.test(r.inti)&&!(L=='ru'&&g5Rapi(r.jm)==r.inti)&&!(G5JGN[L]&&G5JGN[L].has(r.inti))&&!(L=='ru'&&/(ый|ий|ой|ая|ое|ее|яя)$/.test(r.inti))&&(!G5SUSAH[L]||r.lv=='A1'||G5SUSAH[L].test(r.inti))&&(L=='ar'||jmSalah(L,r).length>=2)));
function jmMake(L){return c=>{const r=c.r,b=g5Rapi(r.jm);return{g:'jm_'+L,k:c.k,L,cell:r.lv+' · Bentuk jamak',parts:[r.x.w],asing:true,tr:g4Id(r.x.id),blanks:[{lab:'Pilih bentuk jamaknya',opts:gxShuf([b,...gxShuf(jmSalah(L,r)).slice(0,3)]),ok:[b],asing:true}],fullTxt:r.jm,expl:`${esc(r.x.w)} → <b lang=${L}>${esc(r.jm)}</b><br>${esc(r.x.id)}`}}}

/* ---------- 6. Susun kalimat: tambah contoh kosakata; en de nl eo memakai kalimat grammar ---------- */
function skRows5(L){return g5Ingat('sk'+L+Object.keys(GSB).length,()=>{const a=[],h=new Set(),put=r=>{if(!h.has(r.h)&&(r.sk=r.sk===undefined?skTok(r.f):r.sk)){h.add(r.h);a.push(r)}};
 if(G4L.includes(L)){g4Kal(L).forEach(put);g5Contoh(L).forEach(put)}else pkRows(L).forEach(put);return g5Urut(L,a)})}

/* ---------- pendaftaran ---------- */
(function(){const T={kk:['Kata dalam kalimat','Kalimat contoh dengan satu kata kosong. Pilih kata yang cocok dengan artinya.'],pk:['Pahami kalimat','Dengar atau baca satu kalimat, lalu pilih artinya. Bisa juga dari arti ke kalimat.'],kj:['Bentuk kata kerja','Pilih bentuk kata kerja yang cocok dengan pelaku dan waktunya.'],gd:['Tebak gender','Maskulin atau feminin? Ada petunjuk dari akhiran katanya.'],jm:['Bentuk jamak','Dari satu menjadi banyak: pilih bentuk jamak yang benar.'],sk:['Susun kalimat','Ketuk kata-kata sampai menjadi kalimat yang benar.']},IC={kk:'＿a',pk:'👂',kj:'V',gd:'m·f',jm:'+s',sk:'⇄'};
 const kos='Kalimat sedang dimuat. Coba buka lagi sebentar.';
 const daftar=(s,L,rows,make,modes,n,N)=>{const id=s+'_'+L,M=modes||{c:'Pilih jawaban'};GXL.push({id,ic:IC[s],t:T[s][0]+' — '+G5NM[L],d:T[s][1],tag:L.toUpperCase(),lg:L});let ukuran=-1,lv=null;
  GXX[id]={pre:s+'|'+L+'|',modes:M,def:{n,r:200,modes:Object.keys(M),lvs:[]},empty:kos,make:make(L),
   cells:o=>{const R=rows(L);return g5Sel(id+R.length,o,()=>g5Pilih(L,0,R,o).flatMap(r=>(modes?o.modes:['']).map(m=>({k:`${s}|${L}|${m?m+'|':''}${r.h}`,r,m,lv:r.lv}))),N)}};
  Object.defineProperty(GXX[id],'lvl',{get(){const R=rows(L);if(R.length!=ukuran){ukuran=R.length;lv=g5Lv(L,R)}return lv.length>1?lv:null}})};
 for(const L of G4L){daftar('kk',L,kkRows,kkMake,null,10,30);daftar('kj',L,kjRows,kjMake,null,10,30)}
 for(const L of['fr','es','pt','ru','ar']){daftar('gd',L,g5Nomina,gdMake,null,12,30);daftar('jm',L,jmRows,jmMake,null,10,30)}
 for(const L of G4L.concat('en','de','nl','eo','ja','zh'))daftar('pk',L,pkRows,pkMake,PKM,10,30);
 for(const L of['en','de','nl','eo'])daftar('sk',L,skRows5,skMake,{c:'Susun kata'},8,30);
 for(const L of G4L)GXX['sk_'+L].cells=o=>g5Sel('sk_'+L+Object.keys(GSB).length,o,()=>g5Pilih(L,0,skRows5(L),o).map(r=>({k:`sk|${L}|${r.h}`,r,lv:r.lv})),30)})();
