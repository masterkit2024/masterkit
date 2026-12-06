#!/bin/bash
# Две версии: с рекламной плашкой (робо-рука, внизу слева) и без.
# Нужно: out/segs.txt (полный рендер без рекламы), out/adsegs.txt (RANGE=14.5,26.5 PREFIX=adseg — субтитры подняты), out/mix.wav, media/ad_rgba, media/ad.wav
set -e; cd "$(dirname "$0")/out"
DUR=$(python3 -c "import json;print(json.load(open('../media/timeline.json'))['duration'])")
AD_AT=15.3; AD_S=0.58; A=14.5; B=26.5
ENC="-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 60 -profile:v high -movflags +faststart -c:a aac -b:a 256k -ar 48000"
[ -f video_only.mp4 ] || ffmpeg -v error -y -f concat -safe 0 -i segs.txt -c copy video_only.mp4
ffmpeg -v error -y -f concat -safe 0 -i adsegs.txt -c copy video_adpart.mp4
# без рекламы
[ -f shestoy_lishniy_bez_reklamy.mp4 ] || ffmpeg -v error -y -i video_only.mp4 -i mix.wav -map 0:v -map 1:a $ENC -t "$DUR" shestoy_lishniy_bez_reklamy.mp4
# с рекламой
ffmpeg -v error -y -t $A -i video_only.mp4 -i video_adpart.mp4 -ss $B -i video_only.mp4 -itsoffset $AD_AT -framerate 30000/1001 -i ../media/ad_rgba/a%04d.png -i mix.wav -i ../media/ad.wav -filter_complex "\
[0:v]setpts=PTS-STARTPTS[v1];[2:v]setpts=PTS-STARTPTS[v3];[v1][1:v][v3]concat=n=3:v=1:a=0,fps=60[base];\
[3:v]scale=iw*$AD_S:-1:flags=lanczos,format=rgba[ad];[base][ad]overlay=x=0:y=H-h:eof_action=pass,format=yuv420p[v];\
[5:a]adelay=$(python3 -c "print(int($AD_AT*1000))")|$(python3 -c "print(int($AD_AT*1000))"),volume=1.6[ada];[4:a][ada]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
  -map "[v]" -map "[a]" $ENC -t "$DUR" shestoy_lishniy.mp4
for f in shestoy_lishniy.mp4 shestoy_lishniy_bez_reklamy.mp4; do ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,nb_frames -of compact $f; done
