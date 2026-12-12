#!/bin/zsh
# Turn a BeatShift export into a new editable project beside the archive.
set -eu
ROOT=${0:A:h}
BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
if [[ ! -x "$BLENDER" ]]; then
  BLENDER=$(command -v blender || true)
fi
if [[ -z "$BLENDER" ]]; then
  echo '请先把 Blender 5.2 放入「应用程序」文件夹。'
  exit 1
fi
if (( $# )); then
  source_zip=${1:A}
else
  source_zip=$(/usr/bin/osascript -e 'POSIX path of (choose file with prompt "选择街舞编排或自由演奏导出的 BeatShift ZIP" of type {"zip"})') || exit 0
fi
if [[ ! -f "$source_zip" ]] || ! /usr/bin/unzip -tqq "$source_zip" motion.json loop.wav >/dev/null; then
  echo '请选择游戏「街舞编排」或「自由演奏」导出的 ZIP 文件。'
  exit 1
fi
out=$(/usr/bin/mktemp -d "${source_zip:h}/BeatShift-XXXXXX")
/usr/bin/unzip -p "$source_zip" motion.json > "$out/motion.json"
/usr/bin/unzip -p "$source_zip" loop.wav > "$out/loop.wav"
/bin/cp "$ROOT/blender/bake_show.py" "$out/bake_show.py"
hero=$(/usr/bin/plutil -extract hero raw -o - "$out/motion.json" 2>/dev/null || echo 0)
case "$hero" in
  1) model=Neko ;;
  2) model=Bass ;;
  3) model=Aero ;;
  *) model=Dancer ;;
esac
"$BLENDER" --factory-startup -b "$ROOT/blender/$model.blend" --python-exit-code 1 --python "$out/bake_show.py"
echo "已生成 $out/BeatShift.blend"
if [[ ${2:-} != '--no-open' ]]; then
  /usr/bin/open -a Blender "$out/BeatShift.blend"
fi
