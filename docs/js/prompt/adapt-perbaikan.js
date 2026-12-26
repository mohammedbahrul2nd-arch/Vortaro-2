/* =====================================================================================
 * ADAPTASI LEVEL — prompt PERBAIKAN
 * Prompt putaran perbaikan: kalimat hasil AI yang masih memuat kata/pola di atas level, dengan padanan yang disarankan.
 * Fungsi di berkas ini (dipindah apa adanya dari js/adapt.js, v8.11.7; tidak ada perubahan perilaku):
 *   adFixPrompt — Susun daftar kalimat bermasalah (+ kata terlarang dan padanannya) agar AI memperbaikinya.
 * Berkas ini dimuat SETELAH js/adapt.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function adFixPrompt(){const R=AD.res;if(!R||R.err||!R.bad||!R.bad.length)return'';const L=AD.L,nm=xcLn(L),lv=AD.lv,ti=adLvIdx(L,lv),rom=L=='ja'||L=='zh',mx=adMaxLen(L,ti,adUpMode()),unit=rom?'karakter':'kata',bad=R.bad.slice(0,15),bl=adBandLbl(L,ti),bg=adBandGram(L,ti),hasU=bad.some(x=>!x.lo),hasL=bad.some(x=>x.lo);let bwL=[];try{bwL=hasL?adBandWords(L,ti,12,bad.map(x=>x.f).join(' ')):[]}catch(e){}
 const it=bad.map(x=>{const q=R.r.ps[x.p],ar=(q.i&&q.i[x.j])||'';return`[${x.lab}] ${x.f}\n   Arti saat ini: ${ar||'-'}\n   ${x.up.length?'Kata terlarang: '+x.up.map(u=>{const e=adEquiv(L,u,ti,1);return u.w+' ['+u.lv+']'+(e.length?' → '+e.join(' / '):'')}).join(', '):''}${x.gm&&x.gm.length?(x.up.length?'\n   ':'')+'Pola tata bahasa di atas level (ganti dengan struktur lebih sederhana): '+x.gm.map(g=>g.name+' ['+g.lv+']').join(', ')+(adGEqTxt(L,x.gm,ti,'turun',2).length?' → padanan: '+adGEqTxt(L,x.gm,ti,'turun',2).map(t=>t.replace(/^.*? → /,'')).join(' | '):''):''}${x.lo?'Terlalu mudah untuk level '+lv+' (hanya kata/pola dasar): naikkan ke level '+bl+(x.hint&&x.hint.length?'; saran kata: '+x.hint.join(', '):'')+(bg.length?'; pola yang bisa dipakai: '+bg.slice(0,2).map(g=>g.name).join(' / '):''):''}`}).join('\n');
 return`Perbaiki HANYA kalimat ${nm} di bawah ini. ${!hasL?`Tiap kalimat masih memuat kata atau pola tata bahasa di atas level ${lv}. Tulis ulang kalimat itu memakai kata dan struktur level ${lv} atau lebih rendah (padanan yang dianjurkan ada setelah tanda →), dengan makna yang sama.`:hasU?`Kalimat bermasalah dua jenis (tertera di bawah tiap kalimat): (a) memuat kata atau pola di atas level ${lv} → sederhanakan ke level ${lv} atau lebih rendah (padanan setelah tanda →); (b) terlalu mudah → naikkan ke level ${bl}. Jangan melewati level ${lv}. Makna tetap sama.`:`Tiap kalimat masih TERLALU MUDAH untuk level ${lv}. Tulis ulang memakai kosakata dan struktur setingkat ${bl} (saran di bawah tiap kalimat), JANGAN melewati level ${lv}, dengan makna yang sama.`} Nama diri, angka, dan istilah kunci tetap.

KALIMAT:
${it}${R.bad.length>bad.length?'\n(masih ada '+(R.bad.length-bad.length)+' kalimat lain; perbaiki dulu yang ini)':''}${hasL&&bwL.length?'\n\nContoh kata level '+bl+' yang boleh dipakai (pilih yang cocok dengan makna): '+bwL.join(', '):''}

ATURAN:
1. Satu jawaban per kalimat dengan NOMOR YANG SAMA persis seperti di atas, urutan bebas. Jangan menambah, menghapus, atau menggabung nomor.
2. ${mx?'Maksimal '+mx+' '+unit+' per kalimat.':'Panjang kalimat bebas.'} Kalimat natural, seperti ditulis penutur asli.${adRag(L)}
3. Jangan pakai markdown, komentar, pembuka, atau penutup.

FORMAT (persis):
[${bad[0].lab}] [kalimat ${nm} baru]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[nomor berikutnya] …`}
