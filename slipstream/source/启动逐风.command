#!/bin/zsh
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT="${PORT:-5188}"
base="http://127.0.0.1:$PORT/"
check_running() {
  curl -fsS --noproxy '*' --max-time 1 "$base" 2>/dev/null | grep -q 'SLIPSTREAM · 逐风'
}
open_game() {
  if [[ "${SLIPSTREAM_NO_OPEN:-0}" != 1 ]]; then open "$base"; fi
}
if check_running; then
  echo "逐风 FPV 已在运行　$base"
  open_game
  exit 0
fi
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=22?0:1)'; then
  echo "请先安装 Node.js 22 或更高版本。"
  exit 1
fi
if [[ ! -f dist/index.html || ! -e node_modules/ws/package.json ]]; then
  npm ci
  npm run build
fi
if check_running; then open_game; exit 0; fi
lock="$PWD/.launch-$PORT"
if ! mkdir "$lock" 2>/dev/null; then
  for attempt in {1..80}; do
    if check_running; then open_game; exit 0; fi
    if mkdir "$lock" 2>/dev/null; then break; fi
    if [[ $attempt == 80 ]]; then echo "服务尚在启动，请稍后重试。"; exit 1; fi
    sleep .15
  done
fi
if check_running; then rmdir "$lock"; open_game; exit 0; fi
node "$PWD/server.mjs" --production &
child=$!
locked=yes
record="$PWD/.slipstream-$PORT.pid"
echo "$child" > "$record"
cleanup() {
  if [[ "$locked" == yes ]]; then rmdir "$lock" 2>/dev/null || true; fi
  kill "$child" 2>/dev/null || true
  if [[ -f "$record" && "$(<"$record")" == "$child" ]]; then rm -f "$record"; fi
}
trap cleanup EXIT
trap 'exit 0' INT TERM HUP
for attempt in {1..60}; do
  if check_running; then
    rmdir "$lock"
    locked=no
    echo '请保持此窗口打开。按 Control+C 可结束本次服务。'
    open_game
    wait "$child" || true
    exit 0
  fi
  if ! kill -0 "$child" 2>/dev/null; then break; fi
  sleep .15
done
echo "无法启动游戏，请检查端口 $PORT 是否被其他程序占用。"
exit 1
