#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if [[ -d .island-data ]]; then
 touch .island-data/stop
 echo '本机的莓莓群岛服务将在两秒内停止，房间中的玩家会自动回到自己的岛。'
else
 echo '本目录还没有运行过联机服务。'
fi
