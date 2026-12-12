#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo '要在这台 Mac 上开联机服务，请先安装 Node.js 22 或更高版本。'
  exit 1
fi
url="http://127.0.0.1:${PORT:-5196}/"
if /usr/bin/curl -fs --noproxy '*' --max-time 3 "$url" | /usr/bin/cmp -s - BeatShift.html; then
  echo '联机服务正在运行。同一网络中的手机可用以下地址加入。'
  node --input-type=module -e 'import {networkInterfaces} from "node:os"
  for(const info of Object.values(networkInterfaces()).flat()){
    if(!info.internal&&info.family==="IPv4")console.log("  http://"+info.address+":"+(process.env.PORT||5196)+"/")
  }'
  exec /usr/bin/open "$url"
fi
export BEATSHIFT_OPEN=1
exec node server/index.mjs
