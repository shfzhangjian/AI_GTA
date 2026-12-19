#!/bin/sh
set -e
cd "$(dirname "$0")/.."
./model/run.sh
/Applications/Blender.app/Contents/MacOS/Blender -b model/Kai.blend -t 6 --python-exit-code 1 --python model/preview.py
