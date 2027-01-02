# Mesin suara: bahan dan pengujian
Alamat di dalam skrip menunjuk folder sementara `/tmp/st`; siapkan lagi bila perlu.
1. `npm pack @3sln/donki-lle-voice-multi{,-2,-3}@0.1.1 @3sln/donki-lle-voice-zh@0.1.1 onnxruntime-web@1.31.1`, buka di `/tmp/st/x/`. Isi `c/*.js` = base64; gabungkan per `voice.js` ke `/tmp/st/m/`.
2. `tts.py`: mesin yang sama dalam Python, untuk memeriksa mutu. `uji_suara.py` dan `uji_mesin.py`: memasang dan membunyikan di peramban dengan unduhan tiruan.
Ketepatan (didengarkan balik dengan Whisper small, salah huruf, 8 langkah): ar 3%, tl 5%, ja 3%, zh 10% (nilai tengah 0), lainnya 0-5%.
