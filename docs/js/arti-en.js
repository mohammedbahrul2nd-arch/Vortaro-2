/* Proyek A: arti Indonesia untuk contoh kalimat Inggris. Kunci: [id kartu, kalimat asli, arti]; ID kartu tidak diubah.
   Hanya menambah bila contoh masih persis kalimat asli, jadi aman dijalankan berulang. */
(function(){[
['O:delapan','I wake up at eight.','Saya bangun pukul delapan.'],['N:ayah','My father works.','Ayah saya bekerja.'],
['A:putih','The wall is white.','Dinding itu putih.'],['O:seratus','One hundred people came.','Seratus orang datang.'],
['N:kelas','My class is big.','Kelas saya besar.'],['V:membantu','Can you help me?','Bisakah kamu membantu saya?'],
['N:tas','My bag is heavy.','Tas saya berat.'],['A:salah','That is wrong.','Itu salah.'],
['O:tidak','No, thank you.','Tidak, terima kasih.'],['O:tidak','I am not tired.','Saya tidak lelah.'],
['N:teh','I like hot tea.','Saya suka teh panas.'],['O:sering','I often walk to school.','Saya sering berjalan kaki ke sekolah.'],
['V:makan','I eat rice.','Saya makan nasi.'],['O:dari','I am from Indonesia.','Saya berasal dari Indonesia.'],
['O:dari','A cup of tea.','Secangkir teh.'],['V:membuka','Open the door.','Bukalah pintunya.'],
['A:besar','It is a big house.','Itu rumah yang besar.'],['V:menunggu','Wait here.','Tunggu di sini.'],
['N:telepon','My phone is new.','Telepon saya baru.'],['N:komputer','I use a computer.','Saya memakai komputer.'],
['N:televisi','I watch TV.','Saya menonton TV.'],['O:semua','All students are here.','Semua murid ada di sini.'],
['V:membaca','I read a book.','Saya membaca buku.'],['A:benar','That is right.','Itu benar.'],
['A:lapar','I am hungry.','Saya lapar.'],['N:anak laki-laki','The boy is six.','Anak laki-laki itu berumur enam tahun.'],
['N:anak laki-laki','He has one son.','Dia punya satu anak laki-laki.'],['O:dua','I have two pens.','Saya punya dua pulpen.'],
['N:nasi','I eat rice.','Saya makan nasi.'],['N:restoran','The restaurant is full.','Restoran itu penuh.'],
['N:kamar','My room is clean.','Kamar saya bersih.'],['N:rumah','My house is small.','Rumah saya kecil.'],
['N:rumah','I am at home.','Saya ada di rumah.'],['O:sangat','It is very hot.','Panas sekali.'],
['N:menit','Wait a minute.','Tunggu sebentar.'],['N:angin','The wind is strong.','Anginnya kencang.'],
['V:melakukan','I do my homework.','Saya mengerjakan PR saya.'],['A:tinggi','She is tall.','Dia tinggi.'],
['A:tinggi','The wall is high.','Dinding itu tinggi.'],['V:memberi','Give me the book.','Berikan buku itu kepada saya.'],
['O:dengan','I live with my parents.','Saya tinggal bersama orang tua saya.'],['V:menutup','Close the window.','Tutuplah jendelanya.'],
['A:mahal','The car is expensive.','Mobil itu mahal.'],['N:negara','Indonesia is a country.','Indonesia adalah sebuah negara.'],
['N:anak','The child is asleep.','Anak itu sedang tidur.'],['A:baik','This is a good book.','Ini buku yang bagus.'],
['N:nomor','What is your number?','Berapa nomormu?'],['V:minum','I drink water.','Saya minum air.'],
['O:dan','Tom and Ann are here.','Tom dan Ann ada di sini.'],['N:bunga','The flower is pretty.','Bunga itu cantik.']
].forEach(function(x){var c=D.C.find(function(k){return k[0]===x[0]});if(c)(c[3].en||[]).forEach(function(e){if(e[2]===x[1])e[2]=x[1]+' ('+x[2]+')'})})})();
