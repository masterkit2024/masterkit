#!/usr/bin/env bash
# Concatenate rendered segments, composite the keyed ad overlay (bottom-left), mux the mix, verify.
set -euo pipefail
cd "$(dirname "$0")/out"
DUR=$(python3 -c "import json;print(json.load(open('../media/timeline.json'))['duration'])")
AD_AT=12.9; AD_S=0.58
ffmpeg -v error -y -f concat -safe 0 -i segs.txt -c copy video_only.mp4
ffmpeg -v error -y -i video_only.mp4 -itsoffset $AD_AT -framerate 30000/1001 -i ../media/ad_rgba/a%04d.png -i mix.wav \
  -filter_complex "[1:v]scale=iw*$AD_S:-1:flags=lanczos,format=rgba[ad];[0:v][ad]overlay=x=0:y=H-h:eof_action=pass,format=yuv420p[v]" \
  -map "[v]" -map 2:a:0 -t "$DUR" -r 60 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -movflags +faststart pozhar.mp4
ffprobe -v error -show_entries stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration -of compact pozhar.mp4
