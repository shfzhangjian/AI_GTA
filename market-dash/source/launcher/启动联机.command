#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT=${PORT:-5417}
url="http://127.0.0.1:$PORT"
function market_ready() {
  [[ "$(/usr/bin/curl --noproxy '*' -fs --max-time 1 "$url/market-health")" == 'market-day-lan-v1' ]]
}
function market_open() {
  if [[ -d "/Applications/Google Chrome.app" ]]; then
    /usr/bin/open -a "Google Chrome" "$url/#host"
  else
    /usr/bin/open "$url/#host"
  fi
}
if market_ready; then
  market_open
  echo "联机服务已运行。已打开新的房主页面。"
  exit 0
fi
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])<18?1:0)'; then
  echo "房主电脑需要 Node.js 18 或更高版本。"
  read -r 'reply?按回车键退出'
  exit 1
fi
(
  for i in {1..45}; do
    if market_ready; then market_open; exit 0; fi
    sleep 0.2
  done
) &
exec node server.cjs
