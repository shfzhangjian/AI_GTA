#!/bin/zsh
set -eu
cd "${0:A:h}"
tools="${FFMPEG_SKILL_DIR:-$HOME/.codex/skills/ffmpeg-skill}/scripts"
mkdir -p ../../checks ../../dist
video='../../dist/超市大作战-局域网联机45秒宣传片.mp4'
if [[ ! -f work/frames.mp4 ]];then zsh encode.sh frames;fi
python3 "$tools/probe.py" work/mix.wav --json > work/mix-probe.json
python3 "$tools/render.py" project.json --dry-run --json > work/render-plan.json
python3 "$tools/render.py" project.json --json > work/render-log.json
python3 "$tools/caption.py" work/master.mp4 --mode mux --srt broadcast.srt:zho -o "$video" --dry-run --json > work/subs-plan.json
python3 "$tools/caption.py" work/master.mp4 --mode mux --srt broadcast.srt:zho -o "$video" --json > work/subs.json
python3 "$tools/probe.py" "$video" --json > work/final-probe.json
python3 "$tools/check.py" "$video" --platform youtube --content --json > work/final-check.json
python3 "$tools/look.py" "$video" --no-timecode --tiles 4x3 --width 1568 -o ../../checks/联机宣传片画面核对.png
