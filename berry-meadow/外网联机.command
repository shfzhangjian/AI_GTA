#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! node --no-warnings -e 'require("node:sqlite")' 2>/dev/null; then
 echo '请安装 Node.js 22.13 或更新版本，再启动联机。'
 exit 1
fi
exec node net/launch.mjs --internet
