#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH:$HOME/.hermes/node/bin:/Applications/ChatGPT.app/Contents/Resources:/Applications/Codex.app/Contents/Resources"
for node_bin in "${(@f)$(which -a node 2>/dev/null)}" "$HOME"/.nvm/versions/node/*/bin/node(NOn); do
  if [[ -x "$node_bin" ]] && "$node_bin" -e 'process.exit(Number(process.versions.node.split(".")[0])<18 ? 1 : 0)' 2>/dev/null; then
    "$node_bin" server.cjs --open && exit 0
    read -r '?启动失败，按回车键退出。'
    exit 1
  fi
done
echo '联机需要 Node.js 18 或更新版本。可在 https://nodejs.org/ 安装后重试。'
echo '也可以直接打开 index.html 体验单人和本地双人模式。'
read -r '?按回车键退出。'
exit 1
