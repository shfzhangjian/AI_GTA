#!/bin/zsh
# ./build.zsh                 -> development-signed IPA
# ./build.zsh --device UDID   -> package, install and launch on the named device
set -euo pipefail
cd "${0:A:h}"
if (( $# != 0 )) && [[ $# != 2 || "${1:-}" != '--device' || -z "${2:-}" ]]; then
  echo 'Usage: ./build.zsh [--device UDID]' >&2
  exit 2
fi
if [[ -z "${DEVELOPER_DIR:-}" && ! -x "$(xcode-select -p)/usr/bin/xcodebuild" ]]; then
  candidates=(/Applications/Xcode*.app/Contents/Developer(N))
  if (( ${#candidates} == 1 )); then export DEVELOPER_DIR="$candidates[1]"; fi
fi
[[ -s ../BeatShift.html ]] || { echo '请在 beat-shift 目录执行 npm ci 和 npm run build'; exit 1; }
cache="${BS_DERIVED_DATA:-$HOME/Library/Developer/Xcode/DerivedData/BeatShift-Local}"
xcodebuild -project BeatShift.xcodeproj -scheme BeatShift -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath "$cache" -allowProvisioningUpdates -quiet build
app="$cache/Build/Products/Release-iphoneos/BeatShift.app"
cmp "$app/BeatShift.html" ../BeatShift.html
codesign --verify --deep --strict "$app"
bundle=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")
version=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Info.plist")
out="$PWD/../../BeatShift-iOS-$version.ipa"
python3 - "$app" "$out" "${2:-}" <<'PY'
from pathlib import Path
import sys, zipfile, plistlib, subprocess, datetime, tempfile
root, ipa = map(Path,sys.argv[1:3])
profile = plistlib.loads(subprocess.check_output(['security','cms','-D','-i',str(root/'embedded.mobileprovision')]))
expiration = profile['ExpirationDate'].replace(tzinfo=datetime.timezone.utc)
if expiration <= datetime.datetime.now(datetime.timezone.utc):
    raise SystemExit('描述文件已到期，请在 Xcode 中更新签名。')
with tempfile.TemporaryDirectory(dir=ipa.parent) as d:
    tmp=Path(d)/'build.ipa'
    with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for entry in sorted(root.rglob('*')):
            if entry.is_file(): z.write(entry,'Payload/'+str(entry.relative_to(root.parent)))
    with zipfile.ZipFile(tmp) as z:
        if z.testzip() is not None or not (z.getinfo('Payload/BeatShift.app/BeatShift').external_attr >> 16 & 0o111):
            raise SystemExit('IPA 校验失败。')
    tmp.replace(ipa)
print(ipa.resolve())
print('签名有效期至',expiration.astimezone().isoformat(timespec='seconds'))
if sys.argv[3] and sys.argv[3] not in profile.get('ProvisionedDevices',[]):
    raise SystemExit('目标设备不在描述文件中，请用 Xcode 将设备加入当前开发团队。')
PY
if (( $# )); then
  xcrun devicectl device install app --timeout 90 --device "$2" "$app"
  xcrun devicectl device info apps --timeout 20 --device "$2" --bundle-id "$bundle"
  xcrun devicectl device process launch --timeout 30 --device "$2" "$bundle"
fi
