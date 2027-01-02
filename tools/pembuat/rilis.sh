#!/bin/bash
# Rilis sekali jalan, ±25–35 menit. Jalankan di latar belakang dan JANGAN mengubah proyek sampai «RAKIT-SELESAI 0» muncul:
#   nohup bash tools/pembuat/rilis.sh "ringkasan" 9.60.0 > /tmp/rilis.txt 2>&1 </dev/null &
# Sebelum menjalankan: tambah satu kalimat di GM_NEWS (docs/js/gram.js). Butuh: pip install --break-system-packages sudachipy sudachidict_core hanja opencc espeakng-loader phonemizer pymorphy3
cd "$(dirname "$0")/../.."; export PYTHONDONTWRITEBYTECODE=1
for s in padan bacaan poliglot; do python3 tools/${s}_buat.py > /tmp/r_$s.txt 2>&1; echo $s $?; done
find . -name __pycache__ -exec rm -rf {} + 2>/dev/null
python3 tools/rakit.py "$1" $2 > /tmp/rakit.txt 2>&1; echo RAKIT-SELESAI $?
