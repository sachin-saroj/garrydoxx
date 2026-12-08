#!/usr/bin/env bash
# Encode frames + mix (+ optional work/captions.ass) -> mp4, then QA.  bash finish.sh "Title Of Short"
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"
mkdir -p out
ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 2 mix.wav
if [ -f work/words.json ] && [ ! -f work/captions.ass ] && [ -f captions.py ] && [ -z "${NO_CAPTIONS:-}" ]; then
  python3 captions.py work/words.json --out work/captions.ass
fi
VF_OPT=()
if [ -f work/captions.ass ] && [ -z "${NO_CAPTIONS:-}" ]; then
  VF_OPT=(-vf "ass=work/captions.ass")
fi
FPS_VAL="${FPS:-0}"
if [ "$FPS_VAL" -eq 0 ] && [ -f work/scene_manifest.json ]; then
  FPS_VAL="$(python3 -c "import json; print(int(json.load(open('work/scene_manifest.json')).get('fps', 30)))" 2>/dev/null || echo 30)"
fi
[ "$FPS_VAL" -eq 0 ] && FPS_VAL=30
FRAME_EXT="png"
[ -f frames/f0000.jpg ] && [ ! -f frames/f0000.png ] && FRAME_EXT="jpg"
ffmpeg -v error -y -framerate "$FPS_VAL" -i "frames/f%04d.$FRAME_EXT" -i mix.wav -map 0:v:0 -map 1:a:0 "${VF_OPT[@]}" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" | tail -3
ffmpeg -v error -y -i "$F" -vf "fps=0.7,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg; echo "$F"
