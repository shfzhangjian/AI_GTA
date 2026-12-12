#!/bin/zsh
cd -- "${0:A:h}" || exit 1
if [[ -d "/Applications/Google Chrome.app" ]]; then
  open -a "Google Chrome" "$PWD/index.html"
else
  open "$PWD/index.html"
fi
