#!/bin/zsh
set -eu
cd "$(dirname "$0")"/..
BLENDER="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
"$BLENDER" -b --factory-startup --disable-autoexec blender/AstralPinball.blend --python-exit-code 1 -P blender/restore.py
node tools/inlay.mjs
"$BLENDER" -b -t 12 -noaudio --factory-startup --python-exit-code 1 --python blender/build.py -- "${1:-all}"
if [[ "${1:-all}" == all ]]; then
    node tools/build.mjs --refresh
fi
