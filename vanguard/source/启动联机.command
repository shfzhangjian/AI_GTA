#!/bin/zsh
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "请先安装 Node.js 18 或以上版本"
  read -k 1; exit 1
fi
export PORT=${PORT:-8717}
if [[ -f dist/server.cjs ]]; then cd dist; fi
if curl -sf --max-time 1 "http://127.0.0.1:$PORT/api/lan" | grep -q addresses; then
  open "http://localhost:$PORT/"; exit 0
fi
(sleep 1; open "http://localhost:$PORT/") &
echo "请保留本窗口。按 Control+C 关闭联机服务。"
node server.cjs
