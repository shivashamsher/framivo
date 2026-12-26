#!/usr/bin/env bash
# Before and after for the "Raw, meet the cut" section, joined in one file so the halves cannot drift.
# Picture: finished ad on the left half, raw takes on the right. Sound: finished mix in the left channel, raw in the right.
# Usage: scripts/compare.sh <finished.mp4> <raw.mp4>
set -euo pipefail
out="$(dirname "$0")/../public/media"
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex \
  "[0:v]fps=30,scale=648:1152,setsar=1[a];[1:v]fps=30,scale=648:1152,setsar=1[b];[a][b]hstack=shortest=1,format=yuv420p[v];[0:a]aresample=48000,pan=mono|c0=.5*c0+.5*c1[l];[1:a]aresample=48000,aformat=channel_layouts=mono[r];[l][r]join=inputs=2:channel_layout=stereo[s]" \
  -map "[v]" -map "[s]" -t 47.4 -c:v libx264 -preset slow -crf 26 -g 60 -c:a aac -b:a 160k -movflags +faststart "$out/before-after.mp4"
ffmpeg -v error -y -ss 14.2 -i "$out/before-after.mp4" -frames:v 1 -quality 72 "$out/before-after.webp"
