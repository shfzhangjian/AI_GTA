#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  print -r -- '请先安装 Node.js 22 或更新版本，然后重新打开本文件。'
  read -r '?按回车退出…'
  exit 1
fi
exec node launcher.mjs
