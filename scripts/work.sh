#!/usr/bin/env bash
# Compresses every project video, with sound, plus a poster. Usage: scripts/work.sh
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p public/media/work
one(){ read -r id f t <<<"$1"; o=public/media/work/$id; u=https://www.framivo.in/Videos/$f.mp4
  [ -s $o.webp ] || ffmpeg -v error -y -ss "$t" -i "$u" -frames:v 1 -vf scale=480:-2 -quality 70 $o.webp
  [ -s $o.mp4 ] || { ffmpeg -v error -y -i "$u" -map 0:v:0 -map 0:a:0 -vf "scale=720:-2,setsar=1" -c:v libx264 -preset medium -crf 27 -maxrate 1800k -bufsize 3600k -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 112k $o.part.mp4; mv $o.part.mp4 $o.mp4; }
  echo "$id done"; }
export -f one
printf '%s\0' "hyrox-1 08_HYROX_Cut_Sunil 4" "estakd 04_Estakd 4" "jinee 02_Jinee3 8" "irl 11_Public_Videos 4" "tata 03_Marketing_Agency_Ad 8" "amao 01_AMAO 1" \
 "travel 05_Travel_Agency_Ad 1" "grandpa 07_The_Sign_2 4" "hyrox-2 10_HYROX_Mumbai_Edit 12" "chef 12_C0052 13" "forecast 14_Forecast 8" "typography 16_Typography 1" \
 "hyrox-3 09_HYROX_Edit_Aditi 4" "resort 06_Launching_on_19 4.6" "coach 13_Coach_Videos 4" "interior 15_Interior_Designer 4" | xargs -0 -P 4 -I{} bash -c 'one "$1"' _ {}
