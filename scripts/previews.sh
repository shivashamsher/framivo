#!/usr/bin/env bash
# Small silent loops for the Featured work slider: public/media/work/<id>-loop.mp4, one per project.
# Only the one in the middle of the slider plays. Usage: scripts/previews.sh
set -euo pipefail
cd "$(dirname "$0")/../public/media/work"
# id and start in seconds
LIST=("hyrox-1 3.5" "estakd 3" "jinee 6" "irl 3" "tata 7.5" "amao 0.2" "travel 0.5" "grandpa 4" "hyrox-2 3" "chef 10.6" "forecast 7"
      "typography 0.3" "hyrox-3 3" "resort 3" "coach 3" "interior 3" "estakd-ribbon 9.4" "estakd-rules 7.9")
for l in "${LIST[@]}"; do
  while [ "$(jobs -rp | wc -l)" -ge 4 ]; do wait -n; done
  read -r id t <<<"$l"
  ffmpeg -v error -y -ss "$t" -i "$id.mp4" -t 4 -an -vf "crop=min(iw\,ih*9/16):ih,scale=360:640,fps=24,setsar=1" -c:v libx264 -preset slow -crf 28 -g 48 -pix_fmt yuv420p -movflags +faststart "$id-loop.mp4" &
done
wait
