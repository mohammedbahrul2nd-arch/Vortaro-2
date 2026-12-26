const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..','..','docs','js')+'/';
const J=f=>fs.readFileSync(R+f,'utf8');
const S={o:{},lib:[],sl:[],g:{},srs:{},p:{},s:{}};
const noop=()=>{};
const ctx={toast:m=>{},libOpenId:'',console,Math,Date,JSON,Set,Map,Object,Array,String,Number,RegExp,parseInt,isFinite,S,esc:s=>String(s),spk:()=>'',
 document:{addEventListener:noop,getElementById:()=>null,querySelector:()=>null,body:{}},window:{addEventListener:noop},navigator:{},localStorage:{getItem:()=>null,setItem:noop},setTimeout:noop,clearTimeout:noop,performance};
vm.createContext(ctx);
const PRE="const K={};D.C.forEach(c=>K[c[0]]=c);const GK={};D.G.forEach(g=>GK[g[0]]=g);const LN={};D.L.forEach(l=>LN[l[0]]=l[1]);const SEP='@',base=k=>{const i=String(k).indexOf(SEP);return i<0?k:k.slice(0,i)},lang=k=>{const i=String(k).indexOf(SEP);return i<0?'':k.slice(i+1).replace(/~\\d+$/,'')},ent=k=>{const m=/~(\\d+)$/.exec(String(k));return m?+m[1]:0};const ik=(k,l)=>k+SEP+l;";
const extra=fs.readFileSync(path.join(__dirname,'phv_stub.js'),"utf8")+"\n"+fs.readFileSync(R+"teks.js","utf8");
vm.runInContext(J('../../tools/data_src/data.js')+'\n'+PRE+'\n'+J('pustaka.js')+'\n'+J('gram.js')+'\n'+extra+'\n;this.vtAnn=vtAnn;this.vt={vtGAnn,vtGIndex,vtHtml,vtHtml0,vtO,vtGShow,vtGPopHtml};this.gm={gmLv,gmRec,gmSpec,libGKeys,libForms,gmCountL,libDoc:typeof libDoc!="undefined"?libDoc:null,libCount1,libTok};this.X={K,GK,ik,base,lang,ent,libForms,libKeys,D,S,SEP'+(extra?',VT:typeof VT!="undefined"?VT:null':'')+'};',ctx,{filename:'b.js'});
module.exports=ctx;
