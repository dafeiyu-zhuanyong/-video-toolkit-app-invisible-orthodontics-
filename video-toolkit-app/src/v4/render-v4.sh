#!/bin/bash
# v4: render 16 silent segments (2 skins x 8), concat each skin picture-only.
cd ~/workspace/video-toolkit/app || exit 1
mkdir -p out4
LOG=out4/render.log
: > "$LOG"
for skin in A B; do
  for i in 1 2 3 4 5 6 7 8; do
    out="out4/v4${skin}-seg$i.mp4"
    if [ -f "$out" ] && ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" 2>/dev/null | grep -qE '^[0-9]'; then
      echo "=== V4${skin}Seg$i skipped (exists) ===" >> "$LOG"
      continue
    fi
    echo "=== V4${skin}Seg$i start $(date +%H:%M:%S) ===" >> "$LOG"
    npx remotion render src/index.ts "V4${skin}Seg$i" "$out" --concurrency=2 --muted >> "$LOG" 2>&1
    echo "=== V4${skin}Seg$i done rc=$? $(date +%H:%M:%S) ===" >> "$LOG"
  done
  printf "file '%s'\n" "$PWD/out4/v4${skin}-seg1.mp4" "$PWD/out4/v4${skin}-seg2.mp4" "$PWD/out4/v4${skin}-seg3.mp4" "$PWD/out4/v4${skin}-seg4.mp4" "$PWD/out4/v4${skin}-seg5.mp4" "$PWD/out4/v4${skin}-seg6.mp4" "$PWD/out4/v4${skin}-seg7.mp4" "$PWD/out4/v4${skin}-seg8.mp4" > "out4/concat-${skin}.txt"
  ffmpeg -y -f concat -safe 0 -i "out4/concat-${skin}.txt" -c copy "out4/picture-${skin}.mp4" >> "$LOG" 2>&1
  echo "=== concat ${skin} done rc=$? ===" >> "$LOG"
done
echo "ALL_DONE" >> "$LOG"
