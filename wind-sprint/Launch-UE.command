#!/bin/zsh
# Run locally with an installed Epic Games build of UE 5.8.
set -eu
root="${0:A:h}"
engine="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.8}"
project="$root/WindSprint.uproject"
builder="$engine/Engine/Build/BatchFiles/Mac/Build.sh"
editor="$engine/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
if [[ ! -f "$builder" || ! -x "$editor" ]]; then
  print -u2 "没有在 $engine 找到 UE 5.8。安装引擎后可重试，或设置 UE_ROOT 指向引擎根目录。"
  print -u2 "现在可以直接打开 $root/index.html 试玩。"
  exit 1
fi
if [[ -z "${DEVELOPER_DIR:-}" && ! -d "$(xcode-select -p)/Platforms/MacOSX.platform" ]]; then
  for app in /Applications/Xcode.app /Applications/Xcode*.app(N); do
    if [[ -d "$app/Contents/Developer/Platforms/MacOSX.platform" ]]; then
      export DEVELOPER_DIR="$app/Contents/Developer"
      break
    fi
  done
fi
xcodebuild -version
xcrun metal -v
/bin/bash "$builder" WindSprintEditor Mac Development -Project="$project" -WaitMutex
exec "$editor" "$project" -game -windowed -ResX=1440 -ResY=900
