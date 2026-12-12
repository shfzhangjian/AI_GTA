#!/bin/zsh
# Opens a new Blender instance and runs the game's bundled text block.
set -eu
cd "$(dirname "$0")"
BLENDER="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
if [[ ! -x "$BLENDER" ]]; then
  print "没有在「应用程序」中找到 Blender。可以用浏览器打开 index.html 直接玩。"
  exit 1
fi
exec "$BLENDER" --disable-autoexec "$PWD/blender/AstralPinball.blend" --python-text PLAY.py
