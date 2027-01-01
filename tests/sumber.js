/* Teks JS berisi D (kosakata + grammar), DX*, TX, GHL seperti di aplikasi, dibangun dari docs/database.
   require('./sumber.js')        enam bahasa lama (zh ja de eo nl en)
   require('./sumber.js').semua  14 bahasa.   Kalimat grammar: require('../tools/db.js').kal('<kode>') */
const db=require('../tools/db.js');
const s=new String(db.kode(true));Object.defineProperty(s,'semua',{get:()=>db.kode()});
module.exports=s;
