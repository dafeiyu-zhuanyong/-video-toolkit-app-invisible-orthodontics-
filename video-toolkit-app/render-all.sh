#!/bin/bash
# Render all 8 segments (skipping ones already rendered OK), then stitch.
cd ~/workspace/video-toolkit/app || exit 1
LOG=out/render.log
for i in 1 2 3 4 5 6 7 8; do
  if [ -f "out/seg$i.mp4" ] && ffprobe -v error -show_entries format=duration -of csv=p=0 "out/seg$i.mp4" 2>/dev/null | grep -qE '^[0-9]'; then
    echo "=== Seg$i skipped (already rendered) $(date +%H:%M:%S) ===" >> "$LOG"
    continue
  fi
  echo "=== Seg$i start $(date +%H:%M:%S) ===" >> "$LOG"
  npx remotion render src/index.ts Seg$i out/seg$i.mp4 --concurrency=2 >> "$LOG" 2>&1
  echo "=== Seg$i done rc=$? $(date +%H:%M:%S) ===" >> "$LOG"
done
PROJ=~/workspace/video-toolkit/projects/invisible-orthodontics
printf "file '%s'\n" "$PWD/out/seg1.mp4" "$PWD/out/seg2.mp4" "$PWD/out/seg3.mp4" "$PWD/out/seg4.mp4" "$PWD/out/seg5.mp4" "$PWD/out/seg6.mp4" "$PWD/out/seg7.mp4" "$PWD/out/seg8.mp4" > out/concat.txt
ffmpeg -y -f concat -safe 0 -i out/concat.txt -c copy "$PROJ/final-v1.mp4" >> "$LOG" 2>&1
echo "=== concat done rc=$? $(date +%H:%M:%S) ===" >> "$LOG"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_type,width,height -of default=noprint_wrappers=1 "$PROJ/final-v1.mp4" >> "$LOG" 2>&1
echo "ALL_DONE" >> "$LOG"
