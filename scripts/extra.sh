#!/usr/bin/env bash
# Widescreen projects that sit after the first sixteen in PROJECTS. Makes the web version, the poster,
# and the small looping previews shown on the wall (extra.mp4: one 9:16 cell each, in PROJECTS order).
# Usage: scripts/extra.sh <folder with the 4K renders>
set -euo pipefail
R="$1"; cd "$(dirname "$0")/../public/media"
# id, file, preview start in seconds
LIST=("estakd-ribbon StakD_26Dec_Script01_4K_v003_ref-music.mp4 9.4" "estakd-rules StakD_28Dec_Script02_4K_v003_ref-music.mp4 7.9")
IN=(); F=""; S=""; n=0
for l in "${LIST[@]}"; do read -r id f t <<<"$l"
  [ -s work/$id.mp4 ] || ffmpeg -v error -y -i "$R/$f" -map 0:v:0 -map 0:a:0 -vf "scale=1280:-2:flags=lanczos,setsar=1" -c:v libx264 -preset medium -crf 25 -maxrate 2600k -bufsize 5200k -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k work/$id.mp4
  ffmpeg -v error -y -ss "$t" -i work/$id.mp4 -frames:v 1 -quality 74 work/$id-wide.webp
  ffmpeg -v error -y -ss "$t" -i work/$id.mp4 -frames:v 1 -vf "crop=ih*9/16:ih,scale=480:-2" -quality 72 work/$id.webp
  IN+=(-ss "$t" -t 4 -i work/$id.mp4); F+="[$n:v]crop=ih*9/16:ih,scale=256:454,setsar=1,fps=24[v$n];"; S+="[v$n]"; n=$((n+1))
done
ffmpeg -v error -y "${IN[@]}" -filter_complex "${F}${S}hstack=inputs=$n" -an -c:v libx264 -preset slow -crf 26 -g 24 -pix_fmt yuv420p -movflags +faststart extra.mp4
ffmpeg -v error -y -i extra.mp4 -frames:v 1 -quality 74 extra.webp
