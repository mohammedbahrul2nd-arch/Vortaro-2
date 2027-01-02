/* Menghitung keadaan isi semua bahasa dari docs/database -> prompt/STATUS.md. Dijalankan rakit.py di setiap rilis, jadi angkanya tidak pernah usang.
   node tools/status.js            tulis prompt/STATUS.md
   node tools/status.js --lihat    hanya tampilkan */
const fs=require('fs'),path=require('path'),db=require('./db.js'),R=path.join(__dirname,'..');
const B=db.baca('bahasa').baris,hit=(a,f)=>{const o={};for(const x of a){const k=f(x);o[k]=(o[k]||0)+1}return o},baris=a=>'| '+a.join(' | ')+' |',tabel=(h,r)=>[baris(h),baris(h.map(()=>'---')),...r.map(baris)].join('\n');
const gcl=new Set(db.baca('game/soal_grammar').baris.map(r=>r[0])),tk=db.baca('grammar_tertukar').baris,satu=new Set(fs.readFileSync(path.join(R,'tools/sorot_belum.txt'),'utf8').split('\n'));
const K=[],G=[],C=[],S=[];
for(const[l,nm,,lk,lg]of B){
 const kos=db.baca('kosakata/'+l).baris,n=hit(kos,r=>r[5]),g=db.baca('grammar/'+l).baris,kal=hit(db.baca('kalimat/'+l).baris,r=>r[0]);
 K.push(['`'+l+'` '+nm,kos.length,lk.filter(v=>n[v]).map(v=>v+' '+n[v]).join(' · '),lk.filter(v=>!n[v]).join(', ')||'–']);
 const tc=kos.filter(r=>!r[4]).length,ta=kos.filter(r=>r[4]&&!/[(（].*[)）]\s*$/.test(r[4])).length;C.push(['`'+l+'`',kos.filter(r=>r[6]).length+db.baca('clue_kosakata').baris.filter(r=>r[0]==l).length,tc||'–',ta||'–']);
 for(const v of lg){const a=g.filter(r=>r[1]==v);if(!a.length)continue;const A0=v=='A0',k0=a.filter(r=>!kal[r[0]]).length,k15=a.filter(r=>kal[r[0]]&&kal[r[0]]<15).length,w=a.filter(r=>satu.has(r[0])).length,q=a.filter(r=>gcl.has(r[0])).length;
  const t=tk.filter(r=>a.some(x=>x[12]==r[2])).length;G.push(['`'+l+'` '+v,a.length,A0?'tidak perlu':k0||'–',A0?'':k15||'–',A0?'':w||'–',A0?'':q+'/'+a.length,A0?'':t||'belum'])}
 const kos0=lg.filter(v=>!g.some(r=>r[1]==v));S.push(['`'+l+'`',g.length,kos0.join(', ')||'–'])}
const t=`# Keadaan isi (dibuat otomatis, jangan diedit)

Ditulis \`node tools/status.js\`, dijalankan \`rakit.py\` di setiap rilis. **Ini satu-satunya tempat angka.** Jangan menyalin angkanya ke prompt lain. Menambah isi: \`hak-cipta.md\`.

## Grammar per level
«tanpa kalimat» = belum punya kalimat latihan. «< 15» = kalimatnya kurang dari 15. «satu warna» = sorotannya belum dua warna (\`tools/sorot_belum.txt\`). «isian» = kartu yang punya soal Grammar Cloze. «tertukar» = baris di \`grammar_tertukar.json\`.

${tabel(['Level','kartu','tanpa kalimat','< 15','satu warna','isian','tertukar'],G)}

## Level grammar yang belum punya kartu
${tabel(['Bahasa','jumlah kartu','level kosong'],S)}

## Kosakata
${tabel(['Bahasa','kata','per level','level kosong'],K)}

## Kelengkapan kosakata
${tabel(['Bahasa','kata ber-clue','tanpa contoh','contoh tanpa arti Indonesia'],C)}
`;
if(process.argv[2]=='--lihat')console.log(t);else{fs.writeFileSync(path.join(R,'prompt/STATUS.md'),t);console.log('prompt/STATUS.md diperbarui')}
