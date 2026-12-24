/* =====================================================================================
 * ADAPTASI LEVEL — blok khusus NAIK/TURUN level
 * Potongan teks prompt yang bergantung arah konversi: tujuan naik level, hasil pindai teks terlalu mudah, padanan grammar.
 * Fungsi di berkas ini (dipindah apa adanya dari js/adapt.js, v8.11.7; tidak ada perubahan perilaku):
 *   adUpGoal — Kalimat tujuan mode NAIK (versi lengkap).
 *   adUpGoalC — Kalimat tujuan mode NAIK (versi ringkas).
 *   adUpScan — Blok «HASIL PINDAI» untuk teks yang terlalu mudah: kosakata/pola setingkat yang boleh dipakai.
 *   adGmEqLine — Baris «Padanan pola» (grammar di atas level → padanan di level target) untuk prompt.
 * Berkas ini dimuat SETELAH js/adapt.js (fungsi global, tanpa modul).
 * ===================================================================================== */
/* langkah «arti Indonesia dulu» untuk prompt (dir 'turun' | 'naik') */
function adGmEqLine(L,gm,ti,max){try{const q=adGEqTxt(L,gm,ti,'turun',max||5);return q.length?'Padanan pola (arti Indonesia sama, level ≤ target; perkiraan, pakai hanya bila konteks kalimat cocok): '+q.join('; ')+'\n'+adGPivot('turun')+'\n':''}catch(e){return''}}

/* bagian pindai untuk prompt lengkap (mode naik) */
function adUpScan(c,L,ti){const lvs=xcLevels(L),lv=AD.lv,bl=adBandLbl(L,ti),eq=adUpEqList(c,L,ti,20),bw=adBandWords(L,ti,25,adCur()),bg=(()=>{const b=adBandGram(L,ti);try{return b.length>=5?b:b.concat(adBandCore(L,ti,Math.min(3,6-b.length),b))}catch(e){return b}})(),still=c.eff>=0&&c.eff<ti;
 const head=still?`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): teks ini LEBIH MUDAH daripada level ${lv}. Kosakata berlevelnya kebanyakan setara ${lvs[c.eff]||lvs[0]}; kata setingkat ${bl} hanya ${c.bandPct}% (${c.band} kata). Tugasmu: NAIKKAN teks ke level ${lv}.\n`
  :`HASIL PINDAI APLIKASI (teks sumber${AD.round>1?' = hasil adaptasi putaran sebelumnya':''}): ${c.pct}% kata setara ${lv} atau lebih rendah; kata setingkat ${bl} ${c.bandPct}%. Tujuan tetap MENAIKKAN teks ke level ${lv}: kalimat yang masih hanya berisi kata dan pola dasar harus dinaikkan.\n`;
 return head+(eq.length?`Kata sumber yang bisa DINAIKKAN (ganti dengan padanan setingkat ${bl} bila maknanya tetap pas; padanan di kanan →): ${eq.join(', ')}\n`:'')
  +(bw.length?`Contoh kata level ${bl} yang dianjurkan dipakai (belum ada di teks sumber; pilih yang cocok dengan isi, jangan dipaksakan): ${bw.join(', ')}\n`:'')
  +(bg.length?`Pola TATA BAHASA level ${bl} yang dianjurkan (variasikan di banyak kalimat): ${bg.map(g=>g.name+' ['+g.lv+']').join(', ')}\n`:'')
  +adUpGram(L,ti,8)}

function adUpGoal(L,ti){const lv=AD.lv,lvs=xcLevels(L),bl=adBandLbl(L,ti);
 return 'teks sumber terlalu mudah; tulis ulang agar kosakata dan tata bahasanya terasa level '+lv+': di setiap kalimat pakai kata dan/atau pola level '+bl+' (bukan hanya kata dasar), gabungkan kalimat pendek menjadi kalimat majemuk atau pakai anak kalimat/penghubung yang sesuai level, dan variasikan struktur kalimat. JANGAN melewati level '+lv+': kata/pola di atas '+lv+' hanya bila mutlak perlu (nama, istilah kunci). Isi dan fakta tetap sama. Level yang tersedia: '+lvs.join(', ')+'.'
  +(AD.round>1?' Ini putaran '+AD.round+': teks sumber adalah hasil putaran sebelumnya; NAIKKAN LAGI kalimat yang masih hanya berisi kata dan pola dasar, dan sederhanakan kata/pola yang melewati level '+lv+' (daftar di atas); jangan mengubah hal lain.':'')}

function adUpGoalC(L,ti){const lv=AD.lv,lvs=xcLevels(L),bl=adBandLbl(L,ti);
 return 'teks sumber terlalu mudah; tulis ulang agar kosakata dan tata bahasanya setara '+lv+' (tiap kalimat memuat kata/pola level '+bl+'; gabung kalimat pendek jadi majemuk), TANPA melewati level '+lv+' (level: '+lvs.join(', ')+'); isi, nama, angka, istilah kunci tetap.'
  +(AD.round>1?' Putaran '+AD.round+': naikkan lagi yang masih dasar, sederhanakan yang melewati level, jangan ubah hal lain.':'')}
