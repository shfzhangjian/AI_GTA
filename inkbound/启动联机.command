#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "启动房间需要 Node.js 18 或更高版本。单机可直接打开 白板幸存者.html。"
  read -k 1
  exit 1
fi
exec node lan.cjs --open
