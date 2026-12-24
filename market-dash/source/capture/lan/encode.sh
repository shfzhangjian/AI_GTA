#!/bin/zsh
set -eu
cd "${0:A:h}"
key=${1:-frames}
quality=16
[[ "$key" != preview ]] || quality=25
[[ "$key" != preview || "$(ls -1 preview/*.jpg|wc -l)" -eq 360 ]]
[[ "$key" != frames || "$(ls -1 frames/*.jpg|wc -l)" -eq 1350 ]]
python3 ../sequence.py --dir "$key" --pattern '%04d.jpg' --start-number 0 --fps 30 --quality "$quality" --preset medium -o "work/$key.mp4" --dry-run --json >"work/$key-plan.json"
python3 ../sequence.py --dir "$key" --pattern '%04d.jpg' --start-number 0 --fps 30 --quality "$quality" --preset medium -o "work/$key.mp4" --json >"work/$key-encode.json"
python3 "${FFMPEG_SKILL_DIR:-$HOME/.codex/skills/ffmpeg-skill}/scripts/probe.py" "work/$key.mp4" --json > "work/$key-probe.json"
head -c 400 "work/$key-probe.json"
