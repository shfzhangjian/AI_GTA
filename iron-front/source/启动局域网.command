#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT="${PORT:-8787}"
url="http://127.0.0.1:$PORT/"
if /usr/bin/curl -fsS --max-time 2 "${url}info" 2>/dev/null | /usr/bin/grep -q '"urls"'; then
  /usr/bin/open "$url"
  echo '游戏服务已在运行。'
  exit 0
fi
if ! command -v node >/dev/null || ! node -e "process.exit(Number(process.versions.node.split('.')[0])>=18?0:1)"; then
  echo '局域网房主需要 Node.js 18 或更新版本。请安装后重试。'
  exit 1
fi
echo "钢铁前线　·　局域网房主"
echo "请保持本窗口开启。结束联机时按 Control + C。"
(
  for attempt in {1..40}; do
    if /usr/bin/curl -fsS --max-time 1 "${url}info" >/dev/null 2>&1; then
      /usr/bin/open "$url"
      break
    fi
    sleep 0.2
  done
) &
exec node lan/ironfront.cjs
