#!/bin/zsh
set -eu
cd "$(dirname "$0")"
record="$PWD/.slipstream-${PORT:-5188}.pid"
if [[ -f "$record" ]]; then
  child="$(<"$record")"
  if [[ "$child" == <-> && "$(ps -p "$child" -o command=)" == *"node $PWD/server.mjs --production" ]]; then
    kill -TERM "$child"
    echo "逐风 FPV 服务已停止。"
    exit 0
  fi
fi
echo "未找到从此目录的启动脚本开启的游戏服务。"
