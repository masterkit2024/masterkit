#!/bin/bash
# Три файла:
#  1) shestoy2_ruka.mp4        — вариант 1: робо-рука «Верификатор» внизу слева (субтитры приподняты под неё)
#  2) shestoy2_banner.mp4      — вариант 2: в середине всё замирает, по центру вылетает баннер SMENADAST (7 с, свой звук), потом ролик продолжается
#  3) shestoy2_bez_reklamy.mp4 — без внешней рекламы (плашка Dark Vision с промокодом есть во всех)
# Нужно: out/segs.txt (NOAD=1, полный рендер), out/adsegs.txt (RANGE=$A,$B PREFIX=adseg без NOAD), out/mix.wav
set -e; cd "$(dirname "$0")/out"
eval "$(python3 - <<'P'
import json; d = json.load(open('../media/timeline.json')); sp = d['speak']
adv = round((sp['G1'][0] - .35) * 1000) / 1000
fz = round((sp['K1'][1] + .25) * 60) / 60
print(f"DUR={d['duration']}; AD_AT={adv}; FZ={fz:.4f}; FZF={fz - 1/60:.4f}")
P
)"
A=22.7; B=34.8; AD_S=0.58
BIN=0.10; BLEN=7.00; TAIL=0.50; HOLD=$(python3 -c "print($BIN+$BLEN+$TAIL)"); OUT=$(python3 -c "print($BIN+$BLEN+0.04)")
ENC="-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 60 -profile:v high -movflags +faststart -c:a aac -b:a 256k -ar 48000"
echo "DUR=$DUR AD_AT=$AD_AT FZ=$FZ HOLD=$HOLD"
[ -f video_only.mp4 ] || ffmpeg -v error -y -f concat -safe 0 -i segs.txt -c copy video_only.mp4
# 3) без рекламы
ffmpeg -v error -y -i video_only.mp4 -i mix.wav -map 0:v -map 1:a $ENC -t "$DUR" shestoy2_bez_reklamy.mp4
# 1) робо-рука
ffmpeg -v error -y -f concat -safe 0 -i adsegs.txt -c copy video_adpart.mp4
ffmpeg -v error -y -t $A -i video_only.mp4 -i video_adpart.mp4 -ss $B -i video_only.mp4 -itsoffset $AD_AT -framerate 30000/1001 -i ../media/ad_rgba/a%04d.png -i mix.wav -i ../media/ad.wav -filter_complex "\
[0:v]setpts=PTS-STARTPTS[v1];[2:v]setpts=PTS-STARTPTS[v3];[v1][1:v][v3]concat=n=3:v=1:a=0,fps=60[base];\
[3:v]scale=iw*$AD_S:-1:flags=lanczos,format=rgba[ad];[base][ad]overlay=x=0:y=H-h:eof_action=pass,format=yuv420p[v];\
[5:a]adelay=$(python3 -c "print(int($AD_AT*1000))")|$(python3 -c "print(int($AD_AT*1000))"),volume=1.6[ada];[4:a][ada]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
  -map "[v]" -map "[a]" $ENC -t "$DUR" shestoy2_ruka.mp4
# 2) баннер со стоп-кадром
ffmpeg -v error -y -ss $FZF -i video_only.mp4 -frames:v 1 freeze.png
python3 -I ../banner_audio.py . $FZ $HOLD $BIN $OUT
ffmpeg -v error -y -t $FZ -i video_only.mp4 -loop 1 -framerate 60 -t $HOLD -i freeze.png -i ../media/banner2.mp4 -ss $FZ -i video_only.mp4 -i mix_banner.wav -filter_complex "\
[1:v]format=rgba,split=2[fa][fb];[fb]gblur=sigma=9,eq=brightness=-0.10:saturation=0.75,fade=t=in:st=0:d=0.25:alpha=1,fade=t=out:st=$(python3 -c "print($HOLD-0.28)"):d=0.28:alpha=1[blr];\
[fa][blr]overlay=format=auto,format=yuv420p[frz0];\
[2:v]chromakey=0x47DD00:0.16:0.07,despill=type=green,scale=1080:1920:flags=lanczos,format=rgba,tpad=stop_mode=clone:stop_duration=$TAIL,setpts=PTS-STARTPTS+$BIN/TB[bn];\
[frz0][bn]overlay=eval=frame:x='1300*pow(1-clip((t-$BIN)/0.38,0,1),3)-1300*pow(clip((t-$OUT)/0.36,0,1),3)':y=274:eof_action=pass,trim=duration=$HOLD,fps=60,setpts=PTS-STARTPTS[frz];\
[0:v]setpts=PTS-STARTPTS[v1];[3:v]setpts=PTS-STARTPTS[v3];[v1][frz][v3]concat=n=3:v=1:a=0,fps=60,format=yuv420p[v]" \
  -map "[v]" -map 4:a $ENC -t $(python3 -c "print($DUR+$HOLD)") shestoy2_banner.mp4
for f in shestoy2_ruka.mp4 shestoy2_banner.mp4 shestoy2_bez_reklamy.mp4; do ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,nb_frames -of compact $f; done
