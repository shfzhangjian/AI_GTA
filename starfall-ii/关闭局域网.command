#!/bin/zsh
cd -- "${0:A:h}" || exit 1
if [[ ! -f .starfall-server.pid ]]; then echo '没有运行中的联机服务。'; exit 0; fi
pid=$(cat .starfall-server.pid)
if [[ "$pid" == <-> && "$pid" -gt 1 ]]; then
 cmd=$(ps -p "$pid" -o command=)
 if [[ "$cmd" == *"node $PWD/lan.cjs" || "$cmd" == *"node $PWD/lan.cjs --open" ]]; then
  kill -TERM "$pid" && echo '已通知服务停止。'
 else
  echo '进程与本目录的服务不一致，未执行关闭操作。'
 fi
fi
