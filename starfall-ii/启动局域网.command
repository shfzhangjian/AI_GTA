#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
 echo '房主电脑需要 Node.js 22。'; read -k 1; exit 1
fi
node "$PWD/lan.cjs" --open
if [[ $? -ne 0 ]]; then echo '按任意键退出'; read -k 1; fi
