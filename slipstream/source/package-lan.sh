#!/bin/sh
set -eu
cd "$(dirname "$0")"
test -f dist/index.html
test -f node_modules/ws/package.json
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
bundle="$tmp/Slipstream"
mkdir -p "$bundle/node_modules"
cp -R dist licenses server.mjs package.json package-lock.json 启动逐风.command 停止逐风.command "$bundle/"
cp -R node_modules/ws "$bundle/node_modules/"
cat > "$bundle/使用说明.txt" <<'TEXT'
逐风 FPV 局域网联机包

请完整解压。房主电脑需要安装 Node.js 22 或更高版本。
Mac 运行「启动逐风.command」。其他系统在本目录运行 node server.mjs --production。
打开 http://127.0.0.1:5188/，选择飞行场景与模式，然后点「多人联机」创建房间。
2–6 人可在同一局域网内同飞。好友扫描房间里的二维码，或在同一服务器输入六位房间码。
保持服务窗口打开。结束后按 Control+C，或在 Mac 双击「停止逐风.command」。
完整操作说明 https://github.com/shfzhangjian/AI_GTA/tree/main/slipstream
TEXT
(cd "$tmp" && zip -q -r slipstream-lan.zip Slipstream -x '*/.DS_Store')
mv "$tmp/slipstream-lan.zip" ./slipstream-lan.zip
