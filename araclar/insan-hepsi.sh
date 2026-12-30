#!/bin/bash
# insan-hepsi.sh <çalışma klasörü> : bütün karakterleri 5 parça hâlinde aynı anda üretir
cd "$1/cevir"; for s in "kahraman y0 y1 y2" "y3 k0 k1 yo0" "sisko ziplayan zirhli yo1" "kalkanli tukuren ciglikci yo2" "surungen kasap"; do BAK=$1/bak node insan.mjs ../rbx ../yeni $s | cut -c1-60 & done; wait
