/* =====================================================================================
 * ADAPTASI LEVEL — prompt konversi teks
 * Membuat permintaan yang ditempel ke AI untuk menurunkan/menaikkan level sebuah teks (atau menulis teks baru dari topik) beserta daftar kosakata baru.
 * Fungsi di berkas ini (dipindah apa adanya dari js/adapt.js, v8.11.7; tidak ada perubahan perilaku):
 *   adPrompt — Prompt LENGKAP (bisa dibagi BAGIAN k dari N): hasil pindai, aturan level, format keluaran, kosakata baru.
 *   adPromptCompact — Prompt RINGKAS untuk paket AI gratis (batas pesan pendek).
 *   adStyle — Blok gaya bahasa: register (formal/santai) dan gender penutur, per bahasa.
 *   adMini — Contoh format keluaran mini yang disisipkan ke prompt ([1.1] kalimat / Romaji / Arti / Kata).
 * Berkas ini dimuat SETELAH js/adapt.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function adStyle(){const L=AD.L,r=AD_REG.find(x=>x[0]==AD.reg),g=AD_GEN.find(x=>x[0]==AD.gen);if(!AD.reg&&!AD.gen)return'';
 const nu=AD.reg=='formal'?(L=='ja'?' (です・ます)':L=='de'?' (Sie)':L=='fr'?' (vous)':L=='es'?' (usted)':''):AD.reg=='santai'?(L=='ja'?' (だ形)':L=='de'?' (du)':L=='fr'?' (tu)':L=='es'?' (tú)':''):'';
 return'GAYA: '+(AD.reg?'register '+r[1].toLowerCase()+nu:'')+(AD.reg&&AD.gen?'; ':'')+(AD.gen?'genre '+g[1].toLowerCase()+(AD.gen=='dialog'?' (tiap ucapan satu kalimat bernomor; tanpa nama pembicara di luar kalimat bila bisa)':''):'')+'. Sesuaikan gaya penulisan tanpa mengubah fakta.\n'}

/* prompt RINGKAS: format sama persis (parser tidak berubah), tanpa patokan 45 kata, daftar dipangkas; kerangka < 3500 karakter */
function adPromptCompact(){const L=AD.L,nm=xcLn(L),rom=(L=='ja'||L=='zh'),lvs=xcLevels(L),lv=AD.lv,c=AD.cov,src=adCur().trim(),N=adMulti()?AD.parts.length:1,k=AD.pi+1;
 const nS=Math.max(6,Math.min(60,c?c.nS:18)),ti=adLvIdx(L,lv),mx=adMaxLen(L,ti,adUpMode()),unit=(L=='zh'||L=='ja')?'karakter':'kata',nv=adNvOf();
 const nk=adUpMode()&&!!c&&!!src,nkl=nk?adUpCompact(c,L,ti):'';
 const up=c&&c.up.length?'Ganti kata di atas level: '+c.up.slice(0,12).map(x=>{const q=adEquiv(L,x,ti);return x.w+(q.length?'→'+q.slice(0,2).join('/'):'')}).join(', ')+'.\n':'';
 const gm=c&&c.gm&&c.gm.length?'Pola tata bahasa di atas level (sederhanakan): '+c.gm.slice(0,4).map(g=>g.name).join(', ')+'.\n'+adGmEqLine(L,c.gm,ti,3):'';
 const un=c&&c.un.length?'Kata belum di database (bila dipakai, masukkan ke KOSAKATA BARU): '+c.un.slice(0,12).map(x=>x.w).join(', ')+'.\n':'';
 const acc=AD.acc&&AD.acc.length?' Jangan ulangi: '+AD.acc.slice(0,25).map(x=>x.w).join(', ')+'.':'';
 return`${nk?'Naikkan level':'Adaptasi'} ${src?'teks':'topik'} ${nm} ke level ${lv} untuk penutur Indonesia, plus daftar kosakata baru untuk flashcard.
${N>1?'BAGIAN '+k+' dari '+N+': adaptasi HANYA bagian ini; penomoran mulai Paragraf 1.\n':''}${src?'TEKS:\n"""\n'+src+'\n"""':'TOPIK: '+(AD.tp||'(bebas)')}
${adCalibWarn()}${adStyle()}${adFar(c)}${up}${gm}${un}${nkl}SASARAN: ${nk?adUpGoalC(L,ti):`kosakata dan tata bahasa level ${lv} atau lebih rendah di SEMUA kalimat (level: ${lvs.join(', ')}); nama, angka, istilah kunci tetap.${AD.round>1?' Putaran '+AD.round+': sederhanakan lagi yang masih di atas level, jangan ubah hal lain.':''}`}
ATURAN:
1. Sekitar ${nS} kalimat dalam 2–4 paragraf, satu kalimat per baris${mx?', maks '+mx+' '+unit:''}. Alami, setia pada isi, tanpa fakta baru.${adRag(L)}
2. Setelah tiap kalimat: ${rom?'"Romaji:" ('+(L=='ja'?'romaji':'pinyin bernada')+'), ':''}"Arti:" (Indonesia), "Kata:" asing=indonesia; asing=indonesia (2–6 kata isi, PERSIS seperti di kalimat dan di "Arti:"; boleh dihapus).${adSepKata(L)}
3. Tanpa markdown, komentar, pembuka, atau penutup.
4. Kosakata baru: HINGGA ${nv} kata/frasa dari teksmu yang mungkin belum ada di flashcard (bukan nama, angka, kata fungsi), bentuk kamus${L=='de'||L=='nl'?', nomina dengan artikel':''}${L=='fr'?', nomina dengan artikel (le/la/l’/les)':L=='es'?', nomina dengan artikel (el/la/los/las), kosakata ragam Meksiko':adLema(L)}.${acc}${adSepRule(L)}
FORMAT (persis):
Judul: Adaptasi ${lv} · [judul ${nm}] | [arti Indonesia]
Bahasa: ${nm}
Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [...]\n':''}Arti: [...]
Kata: [asing]=[indonesia]; [asing]=[indonesia]
=== KOSAKATA BARU ===
kata | ${L=='ja'?'bacaan':L=='zh'?'pinyin':'bacaan (boleh kosong)'} | arti singkat | N/V/A/O | level kata itu sendiri (${lvs.join('/')}) | contoh ${nm} (arti)
Cek: [angka]% perkiraan (kata isi level ${lv} atau lebih rendah; hanya info)

${adMini(L,lvs,1)}`}

function adMini(L,lvs,cp){const m=AD_MINI[L];if(!m)return'';const rom=!!m.r,l0=lvs[0]||'';
 const sen=`[1.1] ${m.s[0]}\n${rom?'Romaji: '+m.r+'\n':''}Arti: ${m.s[1]}\nKata: ${m.s[2]}`;
 return`CONTOH BENTUK (hanya ilustrasi struktur; JANGAN disalin, isi dan kosakata dari teksmu sendiri):\nParagraf 1\n${sen}\n${cp?'':'\n[1.2] …\n'}=== KOSAKATA BARU ===\n${m.v.slice(0,4).join(' | ')} | ${l0} | ${m.v[4]}`}

function adPrompt(){
 if(AD.cp)return adPromptCompact();
 const L=AD.L,nm=xcLn(L),rom=(L=='ja'||L=='zh'),lvs=xcLevels(L),lv=AD.lv,c=AD.cov,src=adCur().trim(),N=adMulti()?AD.parts.length:1,k=AD.pi+1;
 const nS=Math.max(6,Math.min(60,c?c.nS:18)),ti=adLvIdx(L,lv),mx=adMaxLen(L,ti,adUpMode()),unit=(L=='zh'||L=='ja')?'karakter':'kata';
 const ex=ti>=0?adExamples(L,ti,45).map(g=>g.lv+': '+g.ws.join(', ')).join('\n'):'';
 const lst=(a,f)=>a.slice(0,40).map(f).join(', ');
 const up=adUpMode()&&!!c&&!!src,bl=ti>=0?adBandLbl(L,ti):lv;
 const scan=c?(up?adUpScan(c,L,ti):`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): ${c.pct<90?'hanya ':''}${c.pct}% kata yang dikenali berada di level ${lv} atau lebih rendah; ${c.pUp}% di atas level ${lv}; ${c.pUn}% belum ada di database aplikasi.\n`)+
  (c.up.length?`Kata di ATAS level ${lv} (ganti dengan padanan yang dianjurkan bila ada → di kanan; bila tidak ada, pakai kata level ${lv} atau lebih rendah, atau sederhanakan kalimatnya): ${c.up.slice(0,30).map(x=>{const q=adEquiv(L,x,ti,1);return x.w+' ['+x.lv+']'+(q.length?' → '+q.join(' / '):'')}).join(', ')}\n`:'')+
  (c.gm&&c.gm.length?`Pola TATA BAHASA di atas level ${lv} yang terdeteksi (perkiraan; ganti dengan struktur yang lebih sederhana): ${c.gm.slice(0,8).map(g=>g.name+' ['+g.lv+'] ×'+g.n).join(', ')}\n`+adGmEqLine(L,c.gm,ti):'')+
  (c.un.length?`Kata yang BELUM ada di database aplikasi (hindari bila ada padanan yang lebih umum; jika tetap dipakai, WAJIB masuk daftar KOSAKATA BARU): ${lst(c.un,x=>x.w+(x.maybe?' (mungkin bentuk dari '+x.maybe+')':''))}\n`:''):'';
 return `Kamu adalah penulis materi belajar ${nm} untuk penutur Indonesia. Tugasmu: ${up?'NAIKKAN LEVEL':'ADAPTASI'} ${src?'teks sumber di bawah':'topik di bawah'} ke level ${lv} (${nm}) dan sekaligus menyiapkan daftar kosakata baru untuk aplikasi flashcard.

${N>1?'BAGIAN '+k+' dari '+N+': teks sumber panjang dipotong; adaptasi HANYA bagian ini'+(k>1?', dengan gaya dan istilah yang konsisten dengan bagian sebelumnya':'')+(k<N?' (jangan menyimpulkan cerita)':'')+'. Mulai penomoran dari Paragraf 1.\n\n':''}${src?'TEKS SUMBER:\n"""\n'+src+'\n"""':'TOPIK: '+(AD.tp||'(bebas, pilih topik umum yang menarik)')}

${adCalibWarn()}${adStyle()}${adFar(c)}${scan}
${ex?'PATOKAN LEVEL (contoh kata level '+lv+' atau lebih rendah yang BOLEH dipakai bebas; kata yang jelas lebih sulit dari contoh-contoh ini anggap di atas level):\n'+ex+'\n\n':''}SASARAN: ${up?adUpGoal(L,ti):`pakai kosakata dan tata bahasa level ${lv} atau lebih rendah untuk SEMUA kalimat; kata/pola di atas level hanya bila mutlak perlu (nama, istilah kunci). Level yang tersedia: ${lvs.join(', ')}.${AD.round>1?' Ini putaran '+AD.round+': teks sumber adalah hasil putaran sebelumnya; SEDERHANAKAN LAGI kata dan pola yang masih di atas level (daftar di atas), jangan mengubah hal lain.':''}`}

ATURAN TEKS:
1. ${up?`Tulis ulang dalam ${nm} level ${lv} dengan kosakata dan tata bahasa yang LEBIH KAYA: ganti kata dasar/umum dengan padanan setingkat ${bl} (daftar di atas), pakai penghubung dan anak kalimat sesuai level, variasikan pola kalimat. Boleh menambah ungkapan atau penghubung yang wajar, tetapi TANPA fakta baru.`:`Tulis ulang dalam ${nm} level ${lv}. Pakai kosakata dan pola tata bahasa yang umum dikuasai pembelajar level ${lv}. Kata di atas level hanya bila mutlak perlu.`}
   JANGAN mengubah nama diri, angka/tanggal, dan istilah kunci topik (aplikasi tidak menghitungnya sebagai kata di atas level); tulis persis seperti di sumber.
2. Setia pada ${src?'fakta teks sumber':'topik'}; jangan menambah fakta baru. Kalimat NATURAL seperti ditulis penutur asli, bukan terjemahan kaku.${adRag(L)}
3. Panjang sekitar ${nS} kalimat (±20%), dibagi dalam 2–4 paragraf. Satu kalimat = satu baris; ${mx?'MAKSIMAL '+mx+' '+unit+' per kalimat (pecah kalimat yang lebih panjang).':'panjang kalimat bebas.'}
4. ${rom?`Setiap kalimat diberi ${L=='ja'?'romaji':'pinyin bernada'} pada baris "Romaji:".`:'Tanpa baris romanisasi.'} Setiap kalimat diberi terjemahan Indonesia yang alami pada baris "Arti:".
5. Setelah baris "Arti:", tambahkan baris "Kata:" berisi 2–6 pasangan kata isi di kalimat ${nm} dan padanannya di baris "Arti:". Format: Kata: asing=indonesia; asing=indonesia. Bagian asing PERSIS seperti di kalimat${rom?' (aksara asli, bukan romanisasi)':''}; bagian Indonesia PERSIS seperti di baris "Arti:". Lewati kata fungsi dan nama diri. Baris ini boleh dihilangkan bila kalimat terlalu pendek.${adSepKata(L)}
6. Jangan pakai markdown (tanpa **, #, tabel). Tanpa komentar, pembuka, atau penutup di luar format.
7. UJI MANDIRI: ${up?`sebelum menjawab, periksa tiap kalimat: ada sedikitnya satu kata atau pola level ${bl} (bila belum, naikkan) dan tidak ada kata/pola di atas level ${lv} (bila ada, ganti).`:`sebelum menjawab, hitung ulang berapa persen kata isi di teksmu yang masih di atas level ${lv}; ganti yang tersisa.`} Lalu tulis SATU baris terakhir persis: Cek: [angka]% perkiraan (persen kata yang setara ${lv} atau lebih rendah). Hanya informasi.

ATURAN KOSAKATA BARU:
Setelah seluruh teks, tulis satu baris persis "=== KOSAKATA BARU ===" lalu daftar HINGGA ${adNvOf()} kata/frasa (urut dari yang paling penting; jangan melebihi ${adNvOf()}) dari teks hasil adaptasimu yang kemungkinan belum ada di database flashcard. Prioritas: (a) kata dari daftar "belum ada di database" di atas yang kamu pakai; (b) kata isi lain yang berguna dan akan dijumpai lagi. Jangan masukkan nama orang/tempat, angka, atau kata fungsi.${AD.acc&&AD.acc.length?' JANGAN ulangi kata yang sudah ada di daftar sebelumnya: '+AD.acc.slice(0,40).map(x=>x.w).join(', ')+'.':''} Tulis dalam BENTUK KAMUS (kata kerja bentuk dasar${L=='de'||L=='nl'?', nomina dengan artikel der/die/das atau de/het':''}${L=='fr'?', nomina dengan artikel (le/la/l’/les)':L=='es'?', nomina dengan artikel (el/la/los/las), kosakata ragam Meksiko':adLema(L)}${L=='ja'?', tulis kanji bila lazim':''}).${adSepRule(L)}
Satu kata per baris, kolom dipisah " | " (6 kolom, kolom kosong tetap ditulis):
kata | ${L=='ja'?'bacaan/romaji':L=='zh'?'pinyin bernada':'bacaan (boleh kosong)'} | arti Indonesia singkat (1–3 kata) | jenis (N=nomina, V=verba, A=adjektiva, O=lainnya) | level kata ITU SENDIRI, bukan level target (salah satu: ${lvs.join(' / ')}) | kalimat contoh ${nm} sederhana (terjemahan Indonesia)

FORMAT KELUARAN (persis):
Judul: Adaptasi ${lv} · [judul dalam ${nm}] | [arti judul Indonesia]
Bahasa: ${nm}

Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[1.2] …

Paragraf 2
[2.1] …

=== KOSAKATA BARU ===
[baris kosakata sesuai kolom di atas]

Cek: [angka]% perkiraan

${adMini(L,lvs,0)}`}
