#!/usr/bin/env bash
# Builds the hero, gallery and film media.
# Usage: scripts/media.sh <work-dir> <framivo-hero render folder>   (needs ffmpeg)
set -euo pipefail
W="$1"; FILM="$2"; OUT="$(cd "$(dirname "$0")/.." && pwd)/public/media"; B=https://www.framivo.in/Videos
mkdir -p "$W" "$OUT"
# Order matters: it matches CLIPS in src/hero/layout.ts. "file start-seconds"
CLIPS=("08_HYROX_Cut_Sunil 3.5" "04_Estakd 3" "02_Jinee3 6" "11_Public_Videos 3" "03_Marketing_Agency_Ad 7.5" "01_AMAO 0.2"
       "05_Travel_Agency_Ad 0.5" "07_The_Sign_2 4" "10_HYROX_Mumbai_Edit 3" "12_C0052 10.6" "14_Forecast 7" "16_Typography 0.3"
       "09_HYROX_Edit_Aditi 3" "06_Launching_on_19 3" "13_Coach_Videos 3" "15_Interior_Designer 3")
for i in "${!CLIPS[@]}"; do read -r f s <<<"${CLIPS[$i]}"
  [ -s "$W/c$i.mp4" ] || ffmpeg -v error -y -ss "$s" -i "$B/$f.mp4" -t 4 -an -vf "scale=720:1280,fps=30,setsar=1" -c:v libx264 -crf 15 -preset veryfast "$W/c$i.mp4" &
done
[ -s "$W/compare-src.mp4" ] || ffmpeg -v error -y -i "$B/10_HYROX_Mumbai_Edit.mp4" -t 14 -c copy "$W/compare-src.mp4" &
wait
V="-an -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -g 30 -movflags +faststart"
IN=(); for i in {0..15}; do IN+=(-i "$W/c$i.mp4"); done
grid(){ # cols count cellw cellh
  local s="" l="" k; for ((k=0;k<$2;k++)); do s+="[$k:v]scale=$3:$4[v$k];"; done
  for ((k=0;k<$2;k++)); do s+="[v$k]"; l+="$((k%$1*$3))_$((k/$1*$4))|"; done
  echo "${s}xstack=inputs=$2:layout=${l%|}:fill=black"; }
ffmpeg -v error -y "${IN[@]}" -filter_complex "$(grid 4 16 256 454)" -r 24 $V -crf 29 "$OUT/atlas.mp4" &
ffmpeg -v error -y "${IN[@]}" -filter_complex "$(grid 3 6 224 396)" -r 24 $V -crf 29 "$OUT/atlas-m.mp4" &
ffmpeg -v error -y -i "$W/c0.mp4" -vf scale=540:960 -r 24 $V -crf 28 "$OUT/lead.mp4" &
R="-c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k"
ffmpeg -v error -y -i "$FILM/FRAMIVO-hero_16x9_1080p.mp4" -vf scale=1280:-2 $R -crf 25 "$OUT/film.mp4" &
ffmpeg -v error -y -i "$FILM/FRAMIVO-hero_9x16_1080x1920.mp4" -vf scale=720:-2 $R -crf 26 "$OUT/film-m.mp4" &
# The film starts on this frame (FILM_START in src/hero/layout.ts), so the cut runs straight into it.
ffmpeg -v error -y -ss 4.3 -i "$FILM/FRAMIVO-hero_16x9_1080p.mp4" -frames:v 1 -quality 72 "$OUT/film.webp" &
ffmpeg -v error -y -ss 4.3 -i "$FILM/FRAMIVO-hero_9x16_1080x1920.mp4" -frames:v 1 -vf scale=720:-2 -quality 72 "$OUT/film-m.webp" &
wait
for f in atlas atlas-m lead; do ffmpeg -v error -y -i "$OUT/$f.mp4" -frames:v 1 -quality 62 "$OUT/$f.webp" & done; wait
