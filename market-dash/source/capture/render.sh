#!/bin/zsh
set -eu
cd "$(dirname "$0")"
tools="${FFMPEG_SKILL_DIR:-$HOME/.codex/skills/ffmpeg-skill}/scripts"
for f in picture.mp4 promo.mp4 mix.wav promo-mix.wav; do python3 "$tools/probe.py" "$f" --json >"$f.json"; done
for proj in project45 project; do
 python3 "$tools/render.py" "$proj.json" --dry-run --json > "$proj-dry.json"
 python3 "$tools/render.py" "$proj.json" --json > "$proj-report.json" || { tail -c 900 "$proj-report.json"; exit 1; }
done
