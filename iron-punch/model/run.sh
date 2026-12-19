#!/bin/sh
set -e
cd "$(dirname "$0")/.."
/Applications/Blender.app/Contents/MacOS/Blender -b -t 5 --factory-startup --python-exit-code 1 --python model/build.py
