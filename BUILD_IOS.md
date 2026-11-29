> Playback update: see `IOS_PLAYBACK_FIX.md`. The bundled media frameworks require iOS 26; builds use Xcode 27.

# Building the Vega iOS port

Read `IOS_PORT_STATUS.md` first. This is an iOS port candidate. A successful archive is not proof of working playback or complete Android feature parity. See the linked build evidence in `IOS_PORT_STATUS.md`.

## With a Mac

Install Node 24, Xcode with its iOS SDK/command-line tools, and CocoaPods. In the extracted project:

```sh
npm ci
npm run ios:check
npm run ios:unsigned
```

If the upstream public GitHub dependency requests SSH credentials, use HTTPS for that command only:

```sh
GIT_CONFIG_COUNT=1 \
GIT_CONFIG_KEY_0='url.https://github.com/.insteadOf' \
GIT_CONFIG_VALUE_0='ssh://git@github.com/' \
npm ci
```

`ios:unsigned` runs the dependency-free checks, builds the provider sandbox, generates iOS splash assets, type-checks the iOS application, exports its JS bundle, generates a clean iOS project, installs pods, and archives for iPhone. It stops on failure. The generated `ios/` directory is disposable; edit `native-src/ios` and the config plugin instead. Back up any manual changes in `ios/` before running this command because prebuild uses `--clean`.

If successful, the output is `artifacts/ios/Vega-iOS-unsigned.ipa`. It **cannot be installed until signed**. `IOS_BUNDLE_IDENTIFIER`, `IOS_BUILD_NUMBER` and `IOS_SCHEME` can override the defaults. The expected generated scheme is `Vega`.

For development/device signing, run `bash scripts/ios/build-unsigned.sh prepare`, then `(cd ios && pod install)`, open `ios/Vega.xcworkspace` in Xcode, select your team and a unique bundle identifier, and build to your device. A simulator build can test the UI, but downloads, PiP, casting and background behavior still require a real device.

## Without a Mac

The included `.github/workflows/ios-port.yml` runs on a GitHub-hosted Mac. You can trigger it from GitHub on an iPhone after the source has been committed to a repository you control.

1. Put the **extracted files** in your own repository. Uploading this ZIP as one file does not install its workflow. A Git client or a Codespaces terminal can extract and commit it.
2. The source includes upstream Android/release workflows. Disable those in your repository if you only want this manual iOS build; do not enable upstream release schedules accidentally.
3. Open **Actions → iOS port build → Run workflow**. Supply your signing bundle identifier.
4. On success, download the `Vega-iOS-build-…` artifact. On failure, read the failed step and attached Xcode logs. Fix the errors before treating the build as usable.
5. Sign the resulting IPA using your own Apple signing setup. This package does not contain certificates, provisioning profiles, an Apple account, or an already-signed IPA.

The port is on the `ios-port` branch in `Hardik-K6/vega-app`. Pushing that branch starts the iOS workflow automatically. The workflow has read-only repository permissions and does not publish releases. It requires a nonempty IPA and passes the packaged artifact checks before reporting success.

## Optional configuration

- `TMDB_API_KEY` / `EXPO_PUBLIC_TMDB_API_KEY`: use your own metadata API key if needed by your chosen setup.
- `PROXY_API_URL` / `EXPO_PUBLIC_PROXY_API_URL`: your metadata proxy, if used. These are build-time settings, not secure secret storage in a distributed application.
- Provider repositories/extensions are managed by the existing app UI. No working third-party source list or provider credentials are supplied or validated here.
- Firebase is excluded from iOS autolinking in `package.json`. To opt in, supply your own `GoogleService-Info.plist`, remove the Firebase entries from `expo.autolinking.ios.exclude`, and verify the generated static-framework configuration. Android configuration is separate.
- For EAS, initialize your own EAS project and set `EAS_PROJECT_ID`. The `ios-preview` and `ios-simulator` profiles are included; EAS builds were not run here. Never use the upstream owner's project identifier/signing identity.

## Useful commands

```sh
npm run ios:check                         # Runs here without npm dependencies
npx tsc --project tsconfig.ios.json       # Requires installed dependencies
npm run ios:export                       # Verifies Metro iOS bundle
bash scripts/ios/build-unsigned.sh prepare # Checks JS and regenerates iOS project
npm run ios                             # Local simulator/device development build
```

The iOS minimum deployment target is 26.0. GitHub Actions build 7 completed its Xcode archive and packaged-artifact checks; real device compatibility remains untested. `react-native-video` and other upstream patches remain in place, so the original lockfile and postinstall patches are required.
