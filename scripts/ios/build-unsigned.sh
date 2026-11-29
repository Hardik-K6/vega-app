#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
if [[ "$(uname -s)" != Darwin ]]; then
  echo 'This build requires macOS and Xcode. Use the manual iOS port build GitHub workflow.' >&2
  exit 1
fi
command -v xcodebuild >/dev/null
command -v pod >/dev/null
npm run ios:check
npm run build:sandbox
npx tsc --project tsconfig.ios.json
mkdir -p artifacts/ios
cp assets/bootsplash/logo@3x.png artifacts/ios/splash-source.png
npx react-native-bootsplash generate artifacts/ios/splash-source.png --project-type=expo --platforms=ios --background=000000 --logo-width=200 --assets-output=assets/bootsplash
test -d assets/bootsplash/ios
npx expo export --platform ios --output-dir dist-ios
npx expo prebuild --platform ios --clean --no-install
test -f ios/Podfile
(cd ios && pod install)
mkdir -p artifacts/ios
workspace=$(find ios -maxdepth 1 -name '*.xcworkspace' -print -quit)
if [[ -z "$workspace" ]]; then echo 'The iOS workspace was not generated.' >&2; exit 1; fi
scheme=${IOS_SCHEME:-Vega}
xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' \
  -archivePath "$PWD/artifacts/ios/Vega.xcarchive" \
  -resultBundlePath "$PWD/artifacts/ios/archive.xcresult" \
  archive CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  | tee artifacts/ios/xcodebuild.log
app=$(find artifacts/ios/Vega.xcarchive/Products/Applications -maxdepth 1 -name '*.app' -print -quit)
if [[ -z "$app" ]]; then echo 'Archive contains no application.' >&2; exit 1; fi
package_dir=$(mktemp -d)
trap 'rm -rf "$package_dir"' EXIT
mkdir -p "$package_dir/Payload"
cp -R "$app" "$package_dir/Payload/"
ditto -c -k --sequesterRsrc --keepParent "$package_dir/Payload" artifacts/ios/Vega-iOS-unsigned.ipa
shasum -a 256 artifacts/ios/Vega-iOS-unsigned.ipa > artifacts/ios/SHA256SUMS.txt
echo 'Created artifacts/ios/Vega-iOS-unsigned.ipa. Sign it before installation.'
