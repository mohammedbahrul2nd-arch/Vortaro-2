/* Kata satuan nomina (Mandarin 量词, Jepang 助数詞). Diisi manual, HANYA yang lazim; nomina lain sengaja kosong.
   Format tiap baris: 'satuan[/satuan lain]=nomina|nomina'. Nomina ditulis persis seperti di kartu. */
/* bacaan 1 · 2 · 3 (perubahan bunyi harus dihafal) */
/* ---------- Mandarin HSK 3 ke atas ---------- */
/* ---------- Jepang N3–N2 ---------- */
/* ---------- Korea TOPIK 1 ---------- */
const satuanPeta=a=>{const m={};for(const s of a){const[k,v]=s.split('=');for(const w of v.split('|'))if(!(w in m))m[w]=k}return m},SATUAN={zh:satuanPeta(SATUAN_ZH),ja:satuanPeta(SATUAN_JA),ko:satuanPeta(SATUAN_KO)};
function satuanTeks(L,w){const k=SATUAN[L]&&SATUAN[L][w];if(!k)return'';const a=k.split('/');
 if(L=='ko'){const n=w;return a.map(c=>`${c} ${SATUAN_KO_PY[c]||''} · ${n} 한 ${c}`).join('  /  ')}
 if(L=='zh'){const n=w.split(' / ')[0];return a.map(c=>`${c} ${SATUAN_PY[c]||''} · 一${c}${n}`).join('  /  ')}
 return a.map(c=>`${c==='つ'?'つ':'〜'+c} · ${SATUAN_YM[c]||''}`).join('  /  ')}
