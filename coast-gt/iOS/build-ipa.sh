#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
if ! xcodebuild -version >/dev/null 2>&1; then
    for coast_xcode in /Applications/Xcode*.app/Contents/Developer; do
        if [[ -x "$coast_xcode/usr/bin/xcodebuild" ]]; then
            export DEVELOPER_DIR="$coast_xcode"
            break
        fi
    done
fi

npm run build
coast_build=$(mktemp -d /tmp/coastgt-ios.XXXXXXXX)
trap 'rm -rf -- "$coast_build"' EXIT
coast_signing=(-allowProvisioningUpdates)
if [[ -n "${COASTGT_TEAM_ID:-}" ]]; then
    coast_signing+=("DEVELOPMENT_TEAM=$COASTGT_TEAM_ID")
fi
if [[ -n "${COASTGT_BUNDLE_ID:-}" ]]; then
    coast_signing+=("PRODUCT_BUNDLE_IDENTIFIER=$COASTGT_BUNDLE_ID")
fi

xcodebuild -project iOS/CoastGT.xcodeproj -scheme CoastGT -configuration Release \
    -destination 'generic/platform=iOS' -derivedDataPath "$coast_build/DerivedData" \
    "${coast_signing[@]}" build

coast_app="$coast_build/DerivedData/Build/Products/Release-iphoneos/CoastGT.app"
codesign --verify --deep --strict "$coast_app"
test -f "$coast_app/embedded.mobileprovision"
coast_version=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$coast_app/Info.plist")
mkdir -p "$coast_build/Payload" iOS/Distribution
ditto "$coast_app" "$coast_build/Payload/CoastGT.app"
ditto -c -k --norsrc --noextattr --keepParent "$coast_build/Payload" "$coast_build/CoastGT-iOS.ipa"
unzip -tq "$coast_build/CoastGT-iOS.ipa"
coast_ipa="iOS/Distribution/CoastGT-iOS-$coast_version.ipa"
mv -f "$coast_build/CoastGT-iOS.ipa" "$coast_ipa"
printf '%s\n' "$PWD/$coast_ipa"
