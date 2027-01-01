/* Harness bersama: memuat aplikasi di vm tanpa DOM; module.exports=X */
const fs=require('fs'),vm=require('vm'),path=require('path');
const J=f=>fs.readFileSync(path.join(__dirname,'..','docs','js',f),'utf8')+require('./prompt_parts.js')(f);
const noop=()=>{};let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('GAGAL:',m)}};
const PRE=String.raw`const K={};D.C.forEach(c=>K[c[0]]=c);const GK={};D.G.forEach(g=>GK[g[0]]=g);const LN={};D.L.forEach(l=>LN[l[0]]=l[1]);const SEP='@',base=k=>{const i=String(k).indexOf(SEP);return i<0?k:k.slice(0,i)},lang=k=>{const i=String(k).indexOf(SEP);return i<0?'':k.slice(i+1).replace(/~\d+$/,'')},ent=k=>{const m=/~(\d+)$/.exec(String(k));return m?+m[1]:0};const ik=(k,l)=>k+SEP+l;`;
const STUB="const aiRem=()=>false;function phAll(){return[]}const stx={merge(){}};const migKeys=()=>0,edApplyAll=()=>{},sMig=()=>{},ggSd=()=>({}),ddMig=()=>{};let fcQV=0,fcCur=null;";
const src=['DATA','pustaka.js','gram.js','teks.js','kosabaru.js','adapt.js'].map(f=>f=='DATA'?require('./sumber.js'):J(f));
const S={lt:{h:[],g:{},d:{}},o:{},lib:[],sl:[],g:{},srs:{},p:{},s:{},lg:{},lgl:{},bx:{},nw:{},rd:{},ed:{g:{},v:{}},gg:{},sd:{d:-1,n:0,r:0,x:0,y:0},ses:{},f:[],gf:[],xc:[]};
const els={};const mkEl=()=>({innerHTML:'',value:'',classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},remove:noop,setAttribute:noop,click:noop,style:{},querySelectorAll:()=>[],scrollTop:0});
const ctx={confirm:()=>true,alert:noop,toast:noop,libOpenId:'',console,Math,Date,JSON,Set,Map,Object,Array,String,Number,RegExp,parseInt,isFinite,CSS:{escape:s=>s},S,esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),spk:()=>'',dtag:()=>'',
 URL:{createObjectURL:()=>'',revokeObjectURL:noop},Blob:class{},
 document:{addEventListener:noop,getElementById:i=>els[i]||null,createElement:()=>mkEl(),querySelector:()=>null,querySelectorAll:()=>[],body:Object.assign(mkEl(),{contains:()=>true,appendChild:noop})},window:{addEventListener:noop},navigator:{},localStorage:{getItem:()=>null,setItem:noop},setTimeout:noop,clearTimeout:noop,performance,
 save:noop,render:noop,lpOpen:noop,tab:'lib',VRS:{backup:noop}};
vm.createContext(ctx);
try{vm.runInContext(src[0]+'\n'+PRE+'\n'+STUB+'\n'+src[1]+'\n'+src[2]+'\n'+src[3]+'\n'+src[4]+'\n'+src[5]+'\n;this.X={adGTok,adGDelta,adGpAll,adGAuto,AD_GP,adGEq,adGEqTxt,adGLadder,adGramLow,adGLink,adGMap,adPrompt,adFixPrompt,xcP1,libMeta,libLvNorm,libEstLv,libLvOf,libFolderHtml,libFoSet,adSize,adLen,adSizeLine,adSizeHtml,vtHtml,vtGap,vtTokens,vtFWGet,vtOMean,vtOPopHtml,adTx,adBandCore,adGEqFn,adTxSim,AD_TXG,adGIdx,adGScore,adGMatch,adGCards,AD_GFPG,adFeat,adGmEqLine,adUpGram,adGmEqHtml,adGSim,libParse,adSentsOf,adClean,adMini,vtAnn,vtIndex,libForms,xcCommit,vtAnn,libForms,adSepNorm,libPfx,xcCommit,adGram,adParts,adSetParts,adMulti,adCur,adDraftSave,adDraftLoad,adMergeParts,adHtmlIn,adIsName,AD_FW,adBad,adBuild,adLab,adFixPrompt,adParseFix,adMergeFix,adApplyFix,adHtmlOut,adMaxLen,adExamples,adEquiv,adStem,adBases,adHtmlRes,adHtmlIn,D,AD,adLvIdx,adSplit,adCover,adPrompt,adParseVocab,adSplitOut,adCheck,adSave,adMore,adRun,adKeep,xcFind,xcLevels,S};',ctx,{filename:'t.js'})}
catch(e){console.log('MUAT GAGAL:',String(e.stack).split('\n').slice(0,6).join(' | '));throw e}

module.exports={X:ctx.X,S,els,ok:null};
