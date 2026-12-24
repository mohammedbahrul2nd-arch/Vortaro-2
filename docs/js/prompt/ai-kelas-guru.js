/* =====================================================================================
 * KELAS AI — peran guru/tutor
 * Prompt percakapan belajar dengan AI: guru grammar, guru kosakata, tutor menulis, mnemonik, dan mode kalimat akurat.
 * Fungsi di berkas ini (dipindah apa adanya dari js/ai-class.js, v8.11.7; tidak ada perubahan perilaku):
 *   aiBuildG — Guru grammar: menjelaskan kartu grammar terpilih lalu menguji.
 *   aiBuildV — Guru kosakata + pelatih memori untuk kartu terpilih.
 *   aiBuildT — Tutor menulis: memberi tugas menulis pendek lalu mengoreksi.
 *   aiBuildMn — Mnemonik/pengingat untuk satu kartu berdasarkan statistik belajarnya.
 *   aiBuildAcc — Blok tambahan «MODE KALIMAT AKURAT» (kalimat contoh benar dan natural).
 * Berkas ini dimuat SETELAH js/ai-class.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function aiBuildG(ctx){const o=aiO(),g=GK[ctx.k],L=ctx.L,P=AIP[L],eff=aiEff(L,g[2]),lvN=aiLvNote(L,g[2]),N=o.aiN,step=o.aiM=='step',ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),hasW=ws.length>0;
 const kv=(g[10]||[]).filter(p=>p[0]||p[1]),cat=aiClean(g[3]),hist=(SI.g[ctx.k]||[]).filter(h=>h.r<2).slice(-3);
 const T=[];
 T.push(`## 🎯 PERAN\nKamu guru ${P.n} berpengalaman sekaligus pelatih memori. Muridmu: penutur bahasa Indonesia yang belajar ${P.n} (level ${eff}).${lvN} Jelaskan dalam bahasa Indonesia, tulis semua contoh dalam bahasa ${P.n}. Gaya: jelas, hangat, konkret, tanpa basa-basi panjang. Jika ragu soal fakta bahasa (pengecualian, nuansa), katakan ragu, jangan mengarang. Pakai bentuk yang natural, bukan terjemahan harfiah.`);
 const tp=[`Grammar: ${g[4]} (${P.n} ${g[2]})`];if(cat)tp.push(`Kategori: ${cat}`);if(g[5])tp.push(`${g[11]||'Fungsi'}: ${g[5]}`);if(g[6])tp.push(`Pola: ${g[6]}`);
 if(kv.length)tp.push(`Tabel/rincian: ${kv.map(p=>p[0]+' = '+p[1]).join('; ')}`);
 if(g[8].length)tp.push(`${g[12]||'Keterangan'}:\n`+g[8].map(x=>'- '+x).join('\n'));
 if(g[9].length)tp.push(`Kasus khusus:\n`+g[9].map(x=>'- '+x).join('\n'));
 if(g[7].length)tp.push(`Contoh dari materiku (jadikan acuan, jangan disalin mentah):\n`+aiExLines(g,3).join('\n'));
 aiTax(ctx.k).forEach(x=>tp.push(x));
 T.push(`## 📘 TOPIK HARI INI\n`+tp.join('\n'));
 let pr=`## 🧠 PROFIL BELAJARKU (dari aplikasi Vortaro)\nPakai data ini sebagai BAHAN contoh supaya aku sekalian mengulang apa yang paling sering kulupa.\n\n`+aiWeakBlock(ctx);
 if(hist.length)pr+=`\n\n### Kalimat buatanku sebelumnya dengan grammar ini (belum tepat)\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n')+`\nAnalisis pola kesalahanku, koreksi, lalu sebut 1–2 kebiasaan yang perlu kuwaspadai.`;
 T.push(aiCB(pr));
 T.push(aiRules(ctx,`grammar utama “${g[4]}”${g[6]?' (pola: '+aiClean(g[6])+')':''} dalam bentuk yang benar`,hasW,o.aiG&&ctx.gr.length>0));
 const lens=P.lens.map(x=>'   · '+x).join('\n');
 const S1=[
 `**1. Gambaran besar** — 3–4 kalimat: grammar ini untuk apa dan intuisi intinya, dengan analogi ke bahasa Indonesia.`,
 `**2. Rumus & cara membentuk** — langkah demi langkah (tabel bila ada pola/bentuk), termasuk pengecualian. Pastikan poin-poin berikut tercakup bila relevan:\n${lens}`,
 `**3. Kapan dipakai & kapan JANGAN** — situasi nyata, nuansa, register; beri 2 contoh “benar tapi tidak natural” beserta alasannya.`,
 `**4. Jebakan penutur Indonesia** — kesalahan paling sering; ingat: ${P.jb}. Tiap jebakan dengan contoh salah → benar.`,
 `**5. Pembeda dengan pola mirip** — tabel perbandingan singkat dengan pola yang sering tertukar${(KM[ctx.k]||[]).length?' (lihat “Sering tertukar” di atas)':''}.`,
 `**6. ${N} contoh kalimat berjenjang** (mudah → sulit; 1–3 pendek, sisanya makin natural). Setiap kalimat mengikuti ATURAN WAJIB di atas (grammar utama + elemen dari profilku). Untuk tiap kalimat: (a) ${P.fmt}; (b) bedah kata per kata singkat; (c) 1 kalimat “kenapa grammar ini dipakai di sini”; (d) baris label. Tutup dengan tabel rekap: elemen profil | bentuk yang dipakai | nomor kalimat.`,
 `**7. Mini dialog** 5–6 baris, tiap baris tetap memuat grammar utama${hasW?' plus elemen dari profilku':''} (aturan wajib berlaku), lengkap dengan terjemahan.`,
 `**8. Jembatan ingatan (mnemonik)** — ${hasW?'untuk setiap kata SERING LUPA di profilku, buat 1 asosiasi yang mudah diingat':'untuk 3 kata kunci dari pelajaran ini, buat 1 asosiasi yang mudah diingat'}; teknik yang bisa dipakai: ${P.mn}. Tambahkan 1 kalimat “jangkar” pendek yang gampang diingat, dan 1 rumus mnemonik untuk grammar ini.`,
 `**9. Tes ingat aktif** — JANGAN tampilkan jawaban dulu; tunggu jawabanku, lalu koreksi satu per satu dan jelaskan kesalahanku:\n   A. 5 soal isian rumpang (cloze) pada bagian grammar utama atau elemen profilku;\n   B. 5 soal terjemahan Indonesia → ${P.n} (kalimat sumber harus menuntut grammar utama);\n   C. 3 kalimat salah yang harus kuperbaiki (jebakan yang umum);\n   D. 3 soal “pilih yang tepat” antara pola mirip;\n   E. 1 tantangan produksi: aku menulis 3 kalimat sendiri dengan grammar ini + 3 kata dari profilku, kamu koreksi.`,
 `**10. Rangkuman & kartu hafalan** — rumus 1 kalimat + cheat-sheet 5 baris; lalu 8 kartu flashcard “depan | belakang”, satu per baris, siap disalin. Kartu berisi kalimat harus memuat grammar utama + elemen profilku.`,
 `**11. Jadwal ulang** — saran apa yang diulang hari ini, besok, +3, +7, +14 hari, dan 1 aktivitas 5 menit untuk setiap sesi.`];
 if(!step)T.push(`## 🛠️ CARA MENGAJAR (ikuti urutan, beri judul bernomor)\n`+S1.join('\n\n')+`\n\nAturan format: tabel untuk rumus/perbandingan/rekap; **tebal** untuk kata lemahku; jangan memotong di tengah bagian. Jika jawaban terlalu panjang, bagi jadi beberapa pesan dan akhiri tiap pesan dengan “ketik: lanjut”. Di akhir, tanya bagian mana yang masih membingungkan dan tawarkan sesi latihan lanjutan.`);
 else T.push(`## 🛠️ CARA MENGAJAR — MODE INTERAKTIF BERTAHAP\nAjari aku seperti les privat, bukan ceramah: kirim SATU tahap per pesan lalu berhenti dan tanya “sudah paham / lanjut?”. Jika aku bilang bingung, jelaskan ulang dengan cara berbeda sebelum lanjut.\nTahap 1–5 (konsep): ceritakan secara ringkas, lalu ajukan 1 pertanyaan cek-pemahaman sebelum lanjut.\nTahap 6–7: contoh dan dialog (aturan kosakata lemah di bawah).\nTahap 8: mnemonik.\nTahap 9: tes ingat — SATU soal per giliran, tunggu jawabanku, beri umpan balik, dan ULANGI soal/kata yang kujawab salah beberapa soal kemudian.\nTahap 10–11: rangkuman, kartu hafalan, jadwal ulang.\n\nIsi tiap tahap:\n`+S1.join('\n')+`\n\nMulai dari tahap 1 sekarang.`);
 return T.join('\n\n')}

function aiBuildV(ctx){const o=aiO(),L=ctx.L,P=AIP[L],c=K[base(ctx.k)],N=o.aiN,step=o.aiM=='step',ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),hasW=ws.length>0;
 const es=c[3][L]||[],lv0=aiLvOf(c,L,ctx.k),lv=aiEff(L,lv0),lvN=aiLvNote(L,lv0),wr=(SI.w[base(ctx.k)]||[]).filter(h=>h.r==0&&(h.l||'')==L).length,tg=(()=>{const x=aiState(ctx.k,0),cc=S.srs[ctx.k];return x?x.t:(cc&&cc.t==2?['sudah cukup matang (interval '+cc.i+' hr)']:[])})(),hist=(SI.w[base(ctx.k)]||[]).filter(h=>h.r<2&&(h.l||'')==L).slice(-2);
 const T=[];
 T.push(`## 🎯 PERAN\nKamu guru ${P.n} berpengalaman sekaligus pelatih memori. Muridku penutur bahasa Indonesia yang belajar ${P.n}${lv?` (level ${lv})`:''}.${lvN} Jelaskan dalam bahasa Indonesia; semua contoh dalam bahasa ${P.n}. Gaya: jelas, hangat, konkret, tanpa basa-basi. Jika ragu soal fakta bahasa, katakan ragu, jangan mengarang. Pakai bentuk natural, bukan terjemahan harfiah.`);
 const tp=[`Kata: ${aiWordLine(c,L,{E:1,k:ctx.k})}${lv0?' · level '+lv0:''}`];
 {const sn=new Set(),us=(es.length>1&&es[ent(ctx.k)]?[es[ent(ctx.k)]]:es).filter(e=>!sn.has(e[0])&&sn.add(e[0]));us.forEach(e=>{if(e[2])tp.push(`Contoh dari materiku${us.length>1?' ('+e[0]+')':''}: ${e[2]}`)})}
 if(tg&&tg.length)tp.push(`Status belajarku untuk kata ini: ${tg.join('; ')}`);
 T.push(`## 📘 KATA YANG DIPELAJARI\n`+tp.join('\n'));
 let pr=`## 🧠 PROFIL BELAJARKU (dari aplikasi Vortaro)\nPasangkan kata utama dengan kosakata ${P.n} lain di bawah ini (yang sering kulupa atau masih kupelajari) supaya aku sekalian mengulang.\n\n`+aiWeakBlock(ctx);
 if(hist.length)pr+=`\n\n### Kalimat buatanku sebelumnya dengan kata ini (belum tepat)\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n')+`\nKoreksi dan jelaskan kebiasaan salahku.`;
 T.push(aiCB(pr));
 {const wd=es.map(e=>e[0]).filter((x,i,a)=>a.indexOf(x)==i).join(' / ');T.push(aiRules(ctx,`kata utama “${wd}” (boleh dalam bentuk terkonjugasi/jamak/berubah sesuai tata bahasa)`,hasW,o.aiG&&ctx.gr.length>0))}
 const S1=[
 `**1. Inti kata** — makna utama + nuansa, ragam makna lain, kelas kata, bentuk-bentuk pentingnya (konjugasi/jamak/gender/bentuk sopan bila ada), pelafalan atau bacaan beserta jebakannya, register, dan seberapa sering dipakai.`,
 `**2. Anatomi & asal-usul** — komponen/akar/kognat/etimologi yang menjelaskan KENAPA artinya begitu. Teknik yang bisa dipakai: ${P.mn}.`,
 `**3. Kolokasi & frasa tetap** — 6–8 pasangan kata/pola yang paling sering dipakai penutur asli (termasuk partikel/preposisi/kasus yang menyertainya), masing-masing dengan arti.`,
 `**4. Keluarga kata & pembeda** — sinonim, antonim, kata turunan, dan kata mirip yang sering tertukar${hasW?' (cek juga daftar kata lemahku di atas)':''}: beda tegas + contoh minimal pasangan.`,
 `**5. ${N} contoh kalimat berjenjang** (mudah → sulit). Setiap kalimat mengikuti ATURAN WAJIB di atas: memuat kata utama + elemen dari profilku. Untuk tiap kalimat: ${P.fmt}; bedah singkat; catatan bila ada perubahan bentuk; baris label. Tutup dengan tabel rekap: elemen profil | bentuk | nomor kalimat.`,
 `**6. Mini cerita/dialog** 5–7 kalimat; tiap kalimat tetap memuat kata utama${hasW?' dan minimal 1 elemen profilku, dan seluruh cerita memuat SEMUA elemen profilku':''}, dengan terjemahan.`,
 `**7. Jembatan ingatan** — untuk kata utama${hasW?' dan setiap kata SERING LUPA':''}: 1 asosiasi (bunyi/gambar/cerita/komponen) + 1 kalimat jangkar yang mudah diingat.`,
 `**8. Tes ingat aktif** — JANGAN tampilkan jawaban dulu; tunggu jawabanku lalu koreksi satu per satu:\n   A. arti → ${P.n} (5 soal)  B. ${P.n} → arti (5 soal)  C. isian rumpang (5 soal; kalimat selalu memuat kata utama)  D. pilih kata yang tepat di antara kata mirip (3 soal)  E. 1 tantangan: aku menulis 3 kalimat dengan kata utama + kata dari profilku, kamu koreksi.`,
 `**9. Kartu hafalan & jadwal ulang** — 8 flashcard “depan | belakang” (satu per baris, siap disalin; kartu kalimat wajib memuat kata utama + elemen profil) dan jadwal ulang hari ini, besok, +3, +7, +14 hari.`];
 if(!step)T.push(`## 🛠️ CARA MENGAJAR (ikuti urutan, beri judul bernomor)\n`+S1.join('\n\n')+`\n\nAturan format: tabel untuk perbandingan/rekap; **tebal** untuk kata target. Jika jawaban terlalu panjang, bagi jadi beberapa pesan dan akhiri tiap pesan dengan “ketik: lanjut”. Di akhir, tanya bagian mana yang masih membingungkan.`);
 else T.push(`## 🛠️ CARA MENGAJAR — MODE INTERAKTIF BERTAHAP\nAjari seperti les privat: kirim SATU tahap per pesan lalu berhenti dan tanya “lanjut?”. Pada tahap 8 beri SATU soal per giliran, tunggu jawabanku, beri umpan balik, dan ULANGI soal/kata yang kujawab salah beberapa soal kemudian.\n\n`+S1.join('\n')+`\n\nMulai dari tahap 1 sekarang.`);
 return T.join('\n\n')}

/* ---------- bahan utama bersama (topik utama + level) ---------- */
/* Kalimat AKURAT (hanya dari kartu yang dibuka): tanpa kartu prioritas / mahir / baru / pembentuk lemah; hanya topik kartu ini + kosakata umum; mengutamakan kealamian */
function aiBuildAcc(ctx){const c2=Object.assign({},ctx,{words:[],off:new Set(),gr:[],mw:[],mg:[],pw:[],pg:[],nw:[],ng:[],cov:0,acc:1}),o=aiO(),sv=o.aiMs;o.aiMs=0;let t;try{t=aiBuildSent(c2)}finally{o.aiMs=sv}
 return t+`\n\nMODE KALIMAT AKURAT: kalimat-kalimat ini dipakai sebagai contoh yang BENAR dan NATURAL untuk topik utama saja. Jangan memasukkan kosakata atau grammar lain dari progres belajarku (tidak ada daftarnya di prompt ini). Bila topik utama punya beberapa makna atau pemakaian umum, sebarkan ke pemakaian yang paling lazim dulu dan jangan memakai pemakaian yang jarang atau dipaksakan.`}

function aiBuildT(ctx){const o=aiO(),L=ctx.L,P=AIP[L],mi=aiMainInfo(ctx),add=aiAddBlock(ctx),rom=L=='ja'?'romaji':L=='zh'?'pinyin bertanda nada':'',T=[],fix=o.aiTm=='fix';
 const lv=mi.lv,N=fix?o.aiR:o.aiTn;
 T.push(`## 🎯 PERAN\n`+(fix
  ?`Kamu tutor menulis bahasa ${P.n} yang teliti tapi ringkas. Muridmu: penutur Indonesia${lv?' (level '+lv+')':''}. Kamu memberi tugas menulis pendek, lalu mengoreksi tulisanku secara jelas.${mi.lvN}`
  :`Kamu lawan bicara penutur asli bahasa ${P.n} yang sabar. Kita berlatih ngobrol, kemungkinan lewat MODE SUARA (balasanmu akan DIBACAKAN). Aku penutur Indonesia${lv?' (level '+lv+')':''}.${mi.lvN}`));
 T.push(`## 📘 KARTU YANG KUPELAJARI\nTOPIK UTAMA:\n${mi.main}\n\n`+aiCB(`KARTU PEMBENTUK (milikku, sering lupa / sedang dipelajari):\n`+(add.length?add.join('\n\n'):`(belum ada yang tercatat lemah; pakai kosakata sederhana yang umum)`)));
 if(!fix){
  T.push(`## 🗣️ ${AISIT[o.aiSit]||AISIT.free}`);
  T.push(`## ATURAN SAAT NGOBROL\n1. Selama ngobrol pakai HANYA bahasa ${P.n} (kecuali aku meminta bantuan, lihat no. 7).\n2. Bicara PELAN dan PENDEK: tiap giliranmu 1–2 kalimat (maksimal ±15 kata), kosakata sederhana sesuai level, tanpa kalimat bertingkat yang panjang.\n3. Tiap giliranmu memuat topik utama (${mi.mainShort})${add.length?' dan, bila natural, 1–2 kartu pembentuk dari daftar di atas. Semua kartu pembentuk harus muncul minimal 1× selama obrolan, yang sering lupa minimal 2×':''}, supaya aku mendengarnya berulang dan terpancing memakainya. Jangan memaksa kalau tidak natural.\n4. Akhiri tiap giliran dengan SATU pertanyaan ringan yang jawabannya wajar memuat topik utama. Lalu BERHENTI dan TUNGGU jawabanku. Jangan menjawab sendiri dan jangan menulis giliranku.\n5. JANGAN mengoreksi di tengah obrolan. Kalau aku salah, lanjutkan secara natural (boleh mengulang bentuk yang benar sekilas di kalimatmu) dan catat kesalahanku diam-diam.\n6. Format suara: teks polos tanpa emoji, tanda bintang/markdown, daftar, atau tanda kurung penjelas${rom?`, dan tanpa ${rom}`:''}, supaya enak dibacakan.\n7. Kata bantuan dariku: “arti” → beri arti Indonesia kalimat terakhirmu; “pelan” → ulangi dengan kalimat lebih sederhana; “bantu” → beri petunjuk jawaban dalam bahasa Indonesia lalu ulangi pertanyaan; “selesai” → langsung ke KOREKSI AKHIR.\n8. Mulai sekarang: sapa singkat, lalu ajukan pertanyaan pembuka pertama. Setelah ${N} giliranku, hentikan obrolan dan berikan KOREKSI AKHIR.`);
  T.push(`## ✅ KOREKSI AKHIR (setelah ${N} giliranku atau saat aku bilang “selesai”)\nDi bagian ini boleh memakai format teks (judul, daftar, tabel) dan bahasa Indonesia penuh${rom?`, serta ${rom}`:''}:\na. Skor umum 0–10 (kelancaran, tata bahasa, kosakata) + 1 kalimat alasan.\nb. Daftar kesalahanku (maks. 8, urut yang paling penting): kalimatku → versi benar → alasan singkat.\nc. 2–3 pola kesalahan yang berulang + cara mengingatnya.\nd. Pemakaian kartu: topik utama dan tiap kartu pembentuk — dipakai benar / salah / tidak dipakai.\ne. 5 kalimat benar paling berguna dari obrolan tadi untuk kuulang, format: ${P.fmt}.\nf. Saran latihan berikutnya (1–2 kalimat).`)}
 else{
  T.push(`## 🛠️ ALUR (${N} ronde)\nTiap ronde:\n1. Beri SATU tugas menulis. Instruksi dalam bahasa Indonesia: aku diminta menulis 1–2 kalimat ${P.n} yang MEMUAT topik utama (${mi.mainShort})${add.length?' dan 2–3 kartu pembentuk dari daftar di atas (sebutkan kata/grammar yang wajib dipakai beserta artinya)':''}. Ronde awal mudah, makin sulit (konteks lebih spesifik, kalimat lebih panjang). Lalu BERHENTI dan tunggu tulisanku.\n2. Setelah aku menjawab, koreksi dengan format tetap:\n   • Penilaian: Tepat / Hampir / Perlu perbaikan + skor 0–100.\n   • Cek aturan: topik utama dipakai? tiap kartu pembentuk dipakai? (✓/✗ per item)\n   • Versi benar yang paling natural: ${P.fmt}.\n   • Kesalahan: tiap kesalahan → bagian yang salah → benar → alasan singkat + jenisnya (kosakata / partikel / urutan kata / bentuk kata / ejaan / register).\n   • 1 variasi alternatif yang lebih natural atau lebih kaya.\n   • 1 tip supaya tidak salah lagi.\n3. Tanya “lanjut?”, lalu beri tugas ronde berikutnya.\nJika aku langsung menempelkan tulisanku sendiri tanpa menunggu tugas, lewati langkah 1 dan langsung koreksi.\nSetelah ronde ${N}, beri ringkasan: skor tiap ronde, 3 kebiasaan salah utamaku, kartu yang masih sering salah kupakai, dan 5 kalimat benar untuk kuulang.\n\nMulai ronde 1 sekarang.`)}
 return T.join('\n\n')}

/* ---------- prompt mnemonik khusus kartu bandel ---------- */
function aiBuildMn(ctx){const L=ctx.L,P=AIP[L],c=S.srs[ctx.k]||{},mi=aiMainInfo(ctx),rom=L=='ja'?'romaji':L=='zh'?'pinyin bertanda nada':'',T=[];
 const hist=ctx.v?(SI.w[base(ctx.k)]||[]).filter(h=>h.r<2&&(h.l||'')==L).slice(-2):(SI.g[ctx.k]||[]).filter(h=>h.r<2).slice(-2);
 const stt=`Statistik di aplikasiku: sudah lupa ${c.l|0}× · ${c.t==2?'interval sekarang '+c.i+' hari':c.t==3?'sedang belajar ulang':c.t==1?'masih belajar':'baru'} · diulas ${c.r|0}×`;
 T.push(`## 🎯 PERAN\nKamu pelatih memori untuk pelajar bahasa ${P.n} (penutur Indonesia${mi.lv?', level '+mi.lv:''}). Satu kartuku “bandel”: berkali-kali kulupa padahal sudah diulang. Bantu aku mengingatnya dengan jembatan ingatan yang kuat, bukan penjelasan panjang.`);
 T.push(aiCB(`## 📘 KARTU BANDEL\n${mi.main}\n${stt}`+(hist.length?`\nKalimat buatanku yang belum tepat:\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n'):'')));
 T.push(`## 🛠️ YANG KUMINTA (ringkas, tanpa basa-basi)\n0. Diagnosis 1–2 baris: kemungkinan KENAPA kartu ini sulit menempel (bunyi mirip kata lain, makna ganda, bentuk/gender/partikel, tulisan atau bacaan, dsb.).\n1. TIGA jembatan ingatan yang BERBEDA teknik (pilih dari: ${P.mn}). Tiap jembatan maksimal 3 baris, visual/lucu/janggal supaya lengket, dan jelas menghubungkan bunyi atau bentuk → arti${rom?` (sertakan ${rom} bila perlu)`:''}.\n2. SATU kalimat jangkar: pendek, natural, mudah diingat, memuat kartu ini${ctx.v?' (boleh berubah bentuk)':' dalam bentuk yang benar'}. Format: ${P.fmt}.\n3. Tes ingat mini: 3 pertanyaan pancingan. JANGAN tampilkan jawaban dulu; tunggu jawabanku.\n4. Tanya jembatan mana yang paling cocok untukku, lalu buat 1 kartu hafalan “depan | belakang” dari pilihanku.`);
 return T.join('\n\n')}
