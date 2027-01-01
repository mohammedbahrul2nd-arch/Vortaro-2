/* Menyusun soal game dan clue dari docs/database/game, clue_kosakata, dan grammar_{ciri,mirip,beda} menjadi tetapan yang dipakai mesin game.
   Dimuat tepat setelah data-rakit.js. Arti kolom: docs/database/BACA-SAYA.md; format tiap tetapan dijelaskan di gamedata-a.js / gamedata-b.js. */
/* berkas bertema memuat beberapa tabel: {tabel:{nama:{kolom,baris}}}; game/verba.json -> 'game/phrasal_verb', lencana.json -> 'lencana/trivia' */
const dbTabel={};if(globalThis.VRDB)for(const f in VRDB)if(VRDB[f].tabel)for(const n in VRDB[f].tabel)dbTabel[f.split('/')[0]+'/'+n]=VRDB[f].tabel[n];
const dbT=f=>{const t=dbTabel[f]||(globalThis.VRDB||{})[f];if(!t){globalThis.DB_OK=false;return[]}return t.baris},dbGame=f=>dbT('game/'+f);
const dbObj=(a,k,v)=>{const o={};for(const r of a)o[k(r)]=v(r);return o},dbBagi=(a,k,v)=>{const o={};for(const r of a)(o[r[k]]||(o[r[k]]=[])).push(v(r));return o};
const dbPipa=(a,n)=>a.map(r=>r.slice(n).join('|')),dbTeks=(f,l)=>dbPipa(dbGame(f).filter(r=>r[0]==l),1).join('\n'),dbLajur=f=>dbPipa(dbGame(f),0).join('\n');
/* penggolong Mandarin */
const ZCL=dbObj(dbGame('penggolong'),r=>r[0],r=>[r[1],r[2]]),ZCN=dbPipa(dbGame('penggolong_benda'),0),ZCT=dbObj(dbGame('penggolong_ragam'),r=>r[0]+':'+r[1],r=>r[2]),ZCF=dbGame('penggolong_pola'),ZCV=dbGame('penggolong_kalimat');
/* penggolong Jepang */
const JCC=dbGame('penggolong_jepang').map(r=>Object.assign({id:r[0],c:r[1],b:r[2],ty:r[3],g:r[4],lv:r[5],m:r[6],ex:r[7],nt:r[8]},r[9]||{})),JCI=dbObj(JCC,o=>o.id,o=>o);
/* kata satuan di kartu (satuan.js) */
const dbSat=l=>dbGame('kata_satuan').filter(r=>r[0]==l).map(r=>r[1]+'='+r[2].join('|')),dbSatB=l=>dbObj(dbGame('kata_satuan_baca').filter(r=>r[0]==l),r=>r[1],r=>r[2]);
const SATUAN_ZH=dbSat('zh'),SATUAN_JA=dbSat('ja'),SATUAN_KO=dbSat('ko'),SATUAN_PY=dbSatB('zh'),SATUAN_YM=dbSatB('ja'),SATUAN_KO_PY=dbSatB('ko');
/* jamak dan genitif: pola -> "kata kata kata=bentuk" */
const dbPola=(l,j)=>{const o=dbBagi(dbGame('pola_nomina').filter(r=>r[0]==l&&r[1]==j),2,r=>r[4]==null?r[3]:r[3]+'='+r[4]);for(const k in o)o[k]=o[k].join(' ');return o};
const PLDE_SRC=dbPola('de','jamak'),PLNL_SRC=dbPola('nl','jamak'),DEGSRC=dbPola('de','genitif');
const dbBingkai=l=>dbBagi(dbGame('bingkai_kalimat').filter(r=>r[0]==l),1,r=>r.slice(2).join('|')),FR_DE=dbBingkai('de'),FR_NL=dbBingkai('nl');
/* phrasal verb Inggris */
const PHV=dbGame('phrasal_verb').map(r=>{const[v,n]=r[0].split('#');return[v,r[1],r[2],r[3],r[4]].concat(n||[]).join('|')}),PHX=Object.entries(dbBagi(dbGame('phrasal_verb_kalimat'),0,r=>r[2]+'|'+r[3])).map(([v,a])=>v+'|'+a.join('|'));
/* verba berawalan Jerman dan Belanda */
const dbAwalan=(l,j)=>dbGame('verba_awalan').filter(r=>r[0]==l&&r[1]==j).map(r=>r.slice(2,7).concat(...r[7],r[8]||[]).join('|')),DTV=dbAwalan('de','terpisah'),DTU=dbAwalan('de','menyatu'),DNL=dbAwalan('nl','terpisah').join('\n');
const dbNyata=(l,j)=>dbGame('awalan_nyata').filter(r=>r[0]==l&&r[1]==j),DTR=dbObj(dbNyata('de','menyatu'),r=>r[2],r=>r[3]),DTX=dbObj(dbNyata('de','terpisah'),r=>r[2],r=>r[3]),DNXS=dbNyata('nl','semua').map(r=>r[2]+'|'+r[3].join(' ')).join('\n');
/* kasus Jerman */
const KSP=dbLajur('kasus_preposisi'),KSI=dbLajur('kasus_frasa'),KSV=dbLajur('kasus_verba'),KSB=dbLajur('kasus_verba_preposisi'),KSW=dbLajur('kasus_dua_arah'),KSN=dbObj(dbGame('kasus_benda'),r=>r[0],r=>[r[1],r[2]]);
/* preposisi, speaking cloze, shadowing */
const PVEN=dbTeks('preposisi','en'),PVDE=dbTeks('preposisi','de'),PVNL=dbTeks('preposisi','nl'),dbSuara=f=>{const o=dbBagi(dbGame(f),0,r=>r.slice(1).join('|'));for(const l in o)o[l]=o[l].join('\n');return o},SCD=dbSuara('bicara_rumpang'),SHB=dbSuara('bicara_ulang');
/* soal isian grammar: GCX[id kartu]=[[kalimat, jawaban, arti, petunjuk, baca, terlarang], …]; GCS kata yang sama-sama benar, GCK kata sekelas */
const GCX=dbKelompok({baris:dbGame('soal_grammar')},r=>r.slice(2)),GCS=dbBagi(dbGame('kata_setara').filter(r=>r[1]=='setara'),0,r=>r[2]),GCK=dbBagi(dbGame('kata_setara').filter(r=>r[1]=='sekelas'),0,r=>r[2]);
/* satuan ukur (harga & satuan) */
const PXU=dbBagi(dbGame('satuan_ukur'),0,([,id,n,al,q,sh,it,t,jc])=>{const o={id,n,al,q};if(t)o.t=t;else o.it=it;o.sh=sh;if(jc)o.jc=jc;return o});
/* game khas bahasa (games6.js) */
const KHAR=dbGame('akar_arab'),KHTL=dbGame('fokus_tagalog'),KHTR=dbGame('nomina_turki'),KHRU=dbGame('kasus_rusia');
/* clue kosakata: VCX[bahasa][id konsep][kata]; grammar Jepang: JB[id]=[ciri, kartu mirip], JBX kartu mirip tambahan, JBC["a||b"] beda keduanya */
const VCX={};for(const[l,k,w,t]of dbT('clue_kosakata')){const o=VCX[l]||(VCX[l]={});(o[k]||(o[k]={}))[w]=t}
const JB=dbObj(dbT('grammar_ciri'),r=>r[0],r=>[r[1],r[2]]),JBX=dbObj(dbT('grammar_mirip'),r=>r[0],r=>r[1]),JBC=dbObj(dbT('grammar_beda'),r=>r[0]+'||'+r[1],r=>r[2]);
/* DATA_OK dipasang di isi-rakit.js, setelah semua isi terbaca */
