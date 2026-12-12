#!/bin/zsh
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node > /dev/null; then
  echo "联机版需要 Node.js 22 或更高版本。也可打开离线版 HTML 直接进行单人游戏。"
  exit 1
fi
[[ -d node_modules/ws ]] || npm ci --omit=dev || exit 1
node launch.mjs
