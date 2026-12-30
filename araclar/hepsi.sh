#!/bin/sh
# bütün karakterleri yeniden yontar: sh hepsi.sh <çıktı klasörü>
cd "$(dirname "$0")"; for g in "y0 kahraman yo2" "y1 y2 y3 k0 k1" "sisko ziplayan zirhli kalkanli" "tukuren ciglikci surungen kasap yo0 yo1"; do node yont.mjs "$1" $g & done; wait
