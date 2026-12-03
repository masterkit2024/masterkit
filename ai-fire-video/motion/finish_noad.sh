#!/usr/bin/env bash
# Version without the ad: concat segments rendered with NOAD=1 and mux the ad-free mix.
set -euo pipefail
cd "$(dirname "$0")/out"
DUR=$(python3 -c "import json;print(json.load(open('../media/timeline.json'))['duration'])")
ffmpeg -v error -y -f concat -safe 0 -i segs.txt -c copy video_noad.mp4
ffmpeg -v error -y -i video_noad.mp4 -i mix_noad.wav -map 0:v:0 -map 1:a:0 -t "$DUR" -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart pozhar_bez_reklamy.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration -of compact pozhar_bez_reklamy.mp4
