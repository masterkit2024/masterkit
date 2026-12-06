#!/bin/bash
# Склейка сегментов + микс → финальный MP4
set -e; cd "$(dirname "$0")"
DUR=$(python3 -c "import json;print(json.load(open('media/timeline.json'))['duration'])")
ffmpeg -y -v error -f concat -safe 0 -i out/segs.txt -i out/mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 60 -profile:v high -movflags +faststart \
  -c:a aac -b:a 256k -ar 48000 -t "$DUR" out/shestoy_lishniy.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact out/shestoy_lishniy.mp4
