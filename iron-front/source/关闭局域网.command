#!/bin/zsh
cd -- "${0:A:h}" || exit 1
port="${PORT:-8787}"
for process in $(/usr/sbin/lsof -nP -t -iTCP:$port -sTCP:LISTEN); do
  directory=$(/usr/sbin/lsof -a -p "$process" -d cwd -Fn | /usr/bin/sed -n 's/^n//p')
  name=$(/bin/ps -p "$process" -o command=)
  if [[ "$directory" == "$PWD" && "$name" == *"node lan/ironfront.cjs" ]]; then
    kill -TERM "$process"
    echo '钢铁前线局域网服务已关闭。'
    exit 0
  fi
done
echo '此目录下的游戏服务没有在运行。'
