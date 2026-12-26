#!/bin/zsh
cd "${0:A:h}"
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 5 --python-exit-code 1 --python generate.py -- "$@"
