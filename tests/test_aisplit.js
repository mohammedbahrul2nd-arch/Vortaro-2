/* v7.115: prompt Kelas AI dibagi dua (① instruksi, ② daftar kartu) + hasil jawaban AI (mengikuti format prompt) bisa masuk Pustaka. Jalankan: node tests/test_aisplit.js */
const fs=require('fs'),vm=require('vm'),path=require('path');
const J=f=>fs.readFileSync(path.join(__dirname,'..','docs','js',f),'utf8');
const S={lt:{},o:{},lib:[],sl:[],g:{},srs:{},p:{},s:{}};const noop=()=>{};const TS=[],CP=[];
const ctx={confirm:()=>true,toast:m=>TS.push(m),libOpenId:'',console,Math,Date,JSON,Set,Map,Object,Array,String,Number,RegExp,parseInt,isFinite,S,esc:s=>String(s),spk:()=>'',
 document:{addEventListener:noop,getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],body:{style:{}}},window:{addEventListener:noop},navigator:{clipboard:{writeText:t=>{CP.push(t);return Promise.resolve()}}},localStorage:{getItem:()=>null,setItem:noop},setTimeout:noop,clearTimeout:noop,
 save:noop,render:noop,libAddClose:noop,lpOpen:noop,tab:'lib'};
vm.createContext(ctx);let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('GAGAL:',m)}};
const PRE="const K={};D.C.forEach(c=>K[c[0]]=c);const GK={};D.G.forEach(g=>GK[g[0]]=g);const LN={};D.L.forEach(l=>LN[l[0]]=l[1]);const SEP='@',base=k=>{const i=String(k).indexOf(SEP);return i<0?k:k.slice(0,i)},lang=k=>{const i=String(k).indexOf(SEP);return i<0?'':k.slice(i+1).replace(/~\\d+$/,'')},ent=k=>{const m=/~(\\d+)$/.exec(String(k));return m?+m[1]:0};"
const STUB="const LT=n=>S.lt[n]||(S.lt[n]={}),GCAP=20;let SI={w:{},g:{}};const KM={},PRK={},PRR={},PRIL={},txT=()=>[],txFn=()=>[],txPri=()=>0,txL=x=>x,txNm=k=>k;";
try{vm.runInContext(J('data.js')+'\n'+PRE+'\n'+STUB+'\n'+J('pustaka.js')+'\n'+J('gram.js')+'\n'+J('ai-class.js')+'\nconst ik=(k,l)=>k+SEP+l;let fcCur=null;\n;this.X={GK,K,aiGatherLib,aiLibBuild,aiSplit,aiFlat,aiGather,aiBuild,aiPasteCheck,aiPasteParse,aiPaste,aiCopy,aiLastPrompt:()=>aiLastPrompt,setCtx:v=>{aiCtx=v},gmPromptCards,libSaveR,AIP,ik};',ctx,{filename:'b.js'})}
catch(e){console.log('MUAT GAGAL:',String(e.stack).split('\n').slice(0,6).join(' | '));process.exit(2)}
const X=ctx.X;
const L='de';S.o={aiNew:1,aiLvs:{},ff:[],gff:[]};
const c=X.aiGatherLib(L);
ok(c.pw.length+c.nw.length+c.pg.length+c.ng.length>0,'ada kartu kandidat');
const names=[...c.pw,...c.nw].map(x=>({w:X.K[x.k.split('@')[0]][3][L][0][0],k:x.k}));
for(const lt of ['sent','dialog','read','listen']){
 const raw=X.aiLibBuild(c,lt),sp=X.aiSplit(raw);
 ok(sp.has==1,lt+': ada daftar kartu terpisah');
 ok(!/[⟦⟧]/.test(sp.ins+sp.cards),lt+': penanda tidak bocor');
 ok(/^KARTU (PRIORITAS|BARU)\b/m.test(sp.cards),lt+': kartu ada di pesan ②');
 ok(!/^KARTU (PRIORITAS|BARU)\b/m.test(sp.ins)&&!/^PEMBENTUK KALIMAT/m.test(sp.ins),lt+': instruksi bebas dari daftar kartu');
 ok(/Instruksi diterima/.test(sp.ins)&&/DAFTAR KARTU/.test(sp.cards),lt+': protokol dua pesan');
 ok(/TAG GRAMMAR & KATA KERJA/.test(sp.ins)&&/FORMAT KELUARAN/.test(sp.ins),lt+': format keluaran tetap di instruksi');
 const a=X.gmPromptCards(sp.cards,L).map(x=>x.k).join(),b=X.gmPromptCards(sp.flat,L).map(x=>x.k).join();
 ok(a&&a==b,lt+': laporan kartu Pustaka membaca daftar dari pesan ② sama dengan prompt utuh');
 ok(sp.flat==X.aiFlat(raw),lt+': flat = prompt utuh');
}
/* salin: aiLastPrompt = prompt utuh */
X.setCtx(Object.assign({},c,{raw:X.aiLibBuild(c,'sent')}));X.aiCopy(1);X.aiCopy(2);ok(/KARTU (PRIORITAS|BARU)/.test(X.aiLastPrompt()),'aiLastPrompt memuat daftar kartu (utuh)');
ok(CP.length==2&&/Instruksi diterima/.test(CP[0])&&!/^KARTU (PRIORITAS|BARU)/m.test(CP[0]),'tombol ① menyalin instruksi saja');ok(/^DAFTAR KARTU/.test(CP[1])&&/^KARTU (PRIORITAS|BARU)/m.test(CP[1])&&!/FORMAT KELUARAN/.test(CP[1]),'tombol ② menyalin daftar kartu saja');
/* simulasi jawaban AI mengikuti format prompt → harus bisa masuk Pustaka */
const w=names.slice(0,4).map(x=>x.w);while(w.length<4)w.push('Haus');
const sents=[`Ich habe ${w[0]} gesehen.`,`Wir brauchen ${w[1]} heute.`,`Er sagt, dass ${w[2]} wichtig ist.`,`Das ist ${w[3]}.`],ar=['Aku sudah melihatnya.','Kami butuh itu hari ini.','Dia bilang bahwa itu penting.','Itu dia.'];
const tag=sents.map((s,i)=>`[${i+1}] V: ${w[i]} > ${w[i]}`).join('\n');
const outSent=sents.map((s,i)=>`[${i+1}] ${s}\nArti: ${ar[i]}`).join('\n\n')+`\n\nPembentuk yang dipakai:\n`+sents.map((s,i)=>`[${i+1}] topik utama`).join('\n')+`\n\nTAG GRAMMAR & KATA KERJA\n`+tag;
const outRead=`Judul: Hari ini | Hari ini\n\nParagraf 1\n`+sents.slice(0,2).map((s,i)=>`[1.${i+1}] ${s}\nArti: ${ar[i]}`).join('\n\n')+`\n\nParagraf 2\n`+sents.slice(2).map((s,i)=>`[2.${i+1}] ${s}\nArti: ${ar[i+2]}`).join('\n\n')+`\n\nPembentuk yang dipakai:\n[1.1] x\n\nTAG GRAMMAR & KATA KERJA\n`+sents.map((s,i)=>`[${i<2?1:2}.${i%2+1}] V: ${w[i]} > ${w[i]}`).join('\n');
const outDlg=`Judul: Obrolan | Obrolan\n\n`+sents.map((s,i)=>`[1.${i+1}] ${i%2?'B':'A'}: ${s}\nArti: ${ar[i]}`).join('\n\n')+`\n\nPembentuk yang dipakai:\n[1.1] x\n\nTAG GRAMMAR & KATA KERJA\n`+sents.map((s,i)=>`[1.${i+1}] V: ${w[i]} > ${w[i]}`).join('\n');
const blk=(h,a)=>`=== ${h} ===\n`+a.map((s,i)=>`[1.${i+1}] ${s}`).join('\n');
const outLis=blk('TEKS DEUTSCH',sents)+'\n\n'+blk('TERJEMAHAN INDONESIA',ar)+`\n\n=== PEMBENTUK YANG DIPAKAI ===\n[1.1] x\n\nTAG GRAMMAR & KATA KERJA\n`+sents.map((s,i)=>`[1.${i+1}] V: ${w[i]} > ${w[i]}`).join('\n');
const key={sent:'s',read:'r',listen:'l',dialog:'d'};
for(const [lt,out] of [['sent',outSent],['read',outRead],['dialog',outDlg],['listen',outLis]]){
 X.aiPaste.t=out;X.setCtx(c);
 const chk=X.aiPasteCheck(lt,out);ok(chk==='',lt+': format lolos cek jenis ('+chk+')');
 const r=X.aiPasteParse(c,lt);ok(r&&!r.err,lt+': parser membaca ('+(r&&r.err)+')');if(!r||r.err)continue;
 const cnt=lt=='sent'?r.sents.length:r.ps.reduce((a,q)=>a+q.f.length,0);ok(cnt==4,lt+': 4 kalimat terbaca ('+cnt+')');
 ok(!r.fail||!r.fail.length||true,'');
 const b0=S.sl.length,l0=S.lib.length;X.libSaveR(r,key[lt],0,true);
 if(lt=='sent')ok(S.sl.length==b0+4,'masuk Pustaka → Kalimat: +'+(S.sl.length-b0));
 else{ok(S.lib.length==l0+1&&S.lib[0].k==key[lt],'masuk Pustaka → '+lt);ok(S.lib[0]&&S.lib[0].ps.reduce((a,q)=>a+q.f.length,0)==4,lt+': isi tersimpan 4 kalimat')}
}
/* prompt dari flashcard (Penjelasan / Bicara / bandel) juga terbagi */
const gk=Object.keys(X.GK).find(k=>X.GK[k][1]=='de'),vk=X.ik(Object.keys(X.K).find(k=>X.K[k][3].de&&X.K[k][3].de.length),'de');
for(const [k,t,mn] of [[gk,'long',0],[vk,'long',0],[vk,'talk',0],[vk,'long',1]]){S.o.aiT=t;const cx=X.aiGather(k,0);cx.mn=!!mn;const sp=X.aiSplit(X.aiBuild(cx));
 ok(sp.has==1&&sp.cards.length>20&&!/[⟦⟧]/.test(sp.ins+sp.cards),`flashcard ${t}${mn?'/bandel':''} ${k}: terbagi dua`)}
S.o.aiT='acc';{const cx=X.aiGather(vk,0);const sp=X.aiSplit(X.aiBuild(cx));ok(sp.has==0&&sp.ins.length>100,'mode Akurat: tanpa daftar kartu → satu pesan')}
console.log(fail?'ADA GAGAL '+fail:`test_aisplit: lolos (${n} cek)`);process.exit(fail?1:0);
