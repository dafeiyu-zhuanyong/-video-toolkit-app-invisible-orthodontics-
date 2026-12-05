#!/bin/bash
# v4 mux: picture + post mix + SOFT subtitle track (mov_text) — never burned.
# The same .srt also stays next to the .mp4 as a sidecar file.
set -e
APP=~/workspace/video-toolkit/app
PROJ=~/workspace/video-toolkit/projects/invisible-orthodontics
ffmpeg -y -v error -i "$APP/out4/picture-A.mp4" -i "$APP/out4/mix-style01.wav" -i "$PROJ/final-v4-style01-handdrawn.srt" \
  -map 0:v -map 1:a -map 2:s -c:v copy -c:a aac -b:a 192k -ar 48000 -c:s mov_text \
  -metadata:s:s:0 language=zho -metadata:s:s:0 title="中文（软字幕）" \
  -movflags +faststart "$PROJ/final-v4-style01-handdrawn.mp4"
ffmpeg -y -v error -i "$APP/out4/picture-B.mp4" -i "$APP/out4/mix-style09.wav" -i "$PROJ/final-v4-style09-collage.srt" \
  -map 0:v -map 1:a -map 2:s -c:v copy -c:a aac -b:a 192k -ar 48000 -c:s mov_text \
  -metadata:s:s:0 language=zho -metadata:s:s:0 title="中文（软字幕）" \
  -movflags +faststart "$PROJ/final-v4-style09-collage.mp4"
echo MUX_DONE
for f in "$PROJ/final-v4-style01-handdrawn.mp4" "$PROJ/final-v4-style09-collage.mp4"; do
  echo "--- $f"
  ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_type,codec_name,width,height -of default=noprint_wrappers=1 "$f"
done
