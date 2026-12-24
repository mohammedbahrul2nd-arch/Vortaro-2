/* v8.11.7: fungsi prompt dipindah ke docs/js/prompt/*.js. Pemuat tes memakai J(f) = isi berkas f + bagian promptnya, jadi tes tidak perlu tahu letak baru. */
const fs=require('fs'),path=require('path');
const PM={'adapt.js':['adapt-konversi','adapt-naik-turun','adapt-perbaikan'],'ai-class.js':['ai-kelas-guru','ai-kelas-bahan','ai-kelas-format'],'ai-cloze.js':['ai-cloze'],'ai-gameq.js':['ai-soal-game'],'kosabaru.js':['kosakata-baru']};
module.exports=f=>(PM[f]||[]).map(x=>'\n'+fs.readFileSync(path.join(__dirname,'..','docs','js','prompt',x+'.js'),'utf8')).join('');
