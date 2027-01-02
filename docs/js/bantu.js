/* Vortaro — BANTUAN (9.1.0): "Saya ingin…" dengan kata sehari-hari; tiap jawaban punya tombol yang langsung membuka tempatnya.
   Memakai lembar dari nyaman.js. Tidak menyimpan apa pun. */
const BTU=[
 ['Mulai belajar','Tekan Mulai belajar. Lihat kartunya, coba ingat artinya, lalu tekan Tampilkan jawaban. Terakhir, pilih seberapa ingat kamu.','Mulai belajar',()=>vrTab('fc')],
 ['Tahu arti tombol Lagi, Sulit, Baik, Mudah','Lagi: kamu lupa. Sulit: ingat, tapi susah. Baik: ingat. Mudah: langsung ingat. Tidak ada jawaban yang salah; aplikasi hanya memakai pilihanmu untuk menentukan kapan kartu muncul lagi.','Baca cara pakai',()=>hiKe('set',null,'Cara pakai')],
 ['Membetulkan tombol yang salah tekan','Tekan panah melengkung di atas kartu. Kartu tadi kembali dan kamu bisa memilih lagi.'],
 ['Belajar huruf dan cara bacanya','Semua bahasa punya level A0: huruf, bunyi, dan aturan baca. Untuk Jepang, Mandarin, Korea, Rusia, dan Arab ada juga latihan menulis dengan jari di layar.','Buka Pelajaran A0',()=>a0Pilih()],
 ['Menampilkan atau menghilangkan cara baca (furigana, pinyin, IPA, Latin, harakat)','Cara baca kecil di atas huruf bisa dinyalakan atau dimatikan per bahasa, atau hanya untuk kata yang belum hafal. Untuk Arab: harakat ditampilkan atau disembunyikan.','Atur cara baca',()=>hiKe('set',null,'Cara baca'),()=>KKL.some(kkAktif)],
 ['Mengganti atau menambah bahasa','Bahasa yang kamu lepas tidak dihapus. Kemajuanmu di sana tetap tersimpan.','Pilih bahasa',()=>vrobBuka('ubah')],
 ['Membesarkan tulisan','Ada empat ukuran, dan langsung terlihat hasilnya.','Atur tulisan',()=>nyBuka()],
 ['Mendapat kartu lebih sedikit atau lebih banyak','Ubah angka Kartu baru per hari. Untuk pemula, 5 sampai 10 sudah cukup.','Buka pengaturan kartu',()=>hiKe('set',null,'Pengaturan flashcard')],
 ['Mengatur bahasa mana yang lebih sering muncul, dan kapan berganti','Pilih porsi tiap bahasa: Sedikit, Biasa, atau Banyak. Bahasa bisa campur, bergiliran setiap beberapa kartu, atau dihabiskan satu per satu.','Atur porsi dan giliran',()=>bpBuka(),()=>bpBisa()],
 ['Mencari sebuah kata','Ketik kata Indonesia atau kata asingnya.','Cari kata',()=>{const b=document.querySelector('[data-hi=cari]');if(b)b.click();else{vrTab('hm');setTimeout(()=>{const c=document.querySelector('[data-hi=cari]');c&&c.click()},150)}}],
 ['Memunculkan suara yang tidak keluar','Naikkan volume media di HP. Kalau tetap diam, HP-mu belum punya suara untuk bahasa itu. Di Android, buka Setelan HP, cari Text-to-speech, lalu pasang suara bahasanya.','Atur suara',()=>hiKe('set',null,'Tema, suara')],
 ['Membuat bacaan dengan bantuan AI','Pilih bahasa dan jenis bacaan. Tekan Salin, buka ChatGPT, Claude, atau Gemini, lalu tempel dan kirim. Salin seluruh jawabannya, kembali ke sini, lalu tempel di langkah 3.','Buka Kelas AI',()=>hiKe('lib','[data-a=libai]')],
 ['Membuat teks sulit jadi lebih mudah','Tempel teksnya dan pilih levelmu. Aplikasi menyiapkan perintah untuk AI, lalu kamu tempel jawabannya kembali.','Buka Adaptasi',()=>hiKe('lib','[data-ad=open]')],
 ['Pindah HP tanpa kehilangan kemajuan','Simpan berkas cadangannya (atau pilih folder penyimpanan), kirim berkas itu ke HP baru, lalu pilih Saya sudah punya berkasnya di sana.','Buka cadangan',()=>hiKe('set',null,'Cadangan')]];
const btIsi=()=>`<div class=nyh><h2 id=nyj>Saya ingin…</h2><button type=button data-ny=tutup aria-label="Tutup bantuan"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class=btl>${BTU.map((x,i)=>x[4]&&!x[4]()?'':`<details name=btu><summary>${x[0]}</summary><p>${x[1]}</p>${x[2]?`<button type=button class=pri data-bt=${i}>${x[2]}</button>`:''}</details>`).join('')}</div>`;
const btBuka=()=>nyBuka(btIsi());
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bt]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.bt=='buka')return btBuka();const f=BTU[+b.dataset.bt];nyTutup();if(f&&f[3])try{f[3]()}catch(x){}},true);
