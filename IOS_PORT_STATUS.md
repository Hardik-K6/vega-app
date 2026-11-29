> New playback implementation: see `IOS_PLAYBACK_FIX.md` for the AetherEngine integration, native HDR/Dolby Vision scope, limitations and pending device checks. The build-7 results below describe the previous player.

# Vega iOS port — implementation candidate

**An unsigned iPhone IPA has been archived successfully. It is not a signed, device-tested or feature-complete release.**
It was prepared from the supplied `vega-app-main.zip` (package version 5.5.2). The original app and provider architecture are retained. No upstream repository was changed or release published.

The requirement “every button works on iOS” is **not yet met**. Signing, device testing, and the missing engines below are release blockers. A hidden Android option is a disclosed gap, not a completed feature.

## Implemented in source

| Area | Implementation | Evidence / remaining validation |
| --- | --- | --- |
| Navigation, browse, search, details, episodes, collections, watch history | Existing React Native screens retained; Android-only Compose controls replaced with iOS variants | Source graph checked; taps and layouts not device-tested |
| Buttons, search field, dropdowns, dialogs, sliders, switches, loading indicators, feedback | React Native controls and native iOS toast; accessibility roles and touch targets | Dependency scan passes; TSX and VoiceOver need device checks |
| Provider fetching | Isolated URLSession requests, manual redirects, cancellation, binary responses, cookie handoff to existing JS sandbox | Native module compiled; real providers and WKWebView sandbox untested |
| Video playback | Existing react-native-video iOS backend; silent-switch handling, background audio, PiP configuration, rotation integration | Native build passed; device verification required; AVPlayer codec/container limitations remain |
| Direct HTTP downloads | Expo background download session, pause-state persistence, resume identity checks, cancellation, staging/finalization | Mocked adapter tests pass; network loss, force quit, background completion require device testing |
| Offline HLS | AVAssetDownloadURLSession adapter, pause/resume/cancel, persisted native job metadata | Swift compiled; offline packages, variant selection and protected streams unverified |
| Download locations and local media | Documents default, Files folder picker, security-scoped bookmarks, path restoration, import/share | JS finalization tests pass; cloud/USB document providers require device testing |
| Backups | Files export of backup JSON; existing document-picker import | Native paths written; backup round trip untested on device |
| Folder sync | File-based manifest lookup, conflict checks, native coordinated atomic writes | Mocked manifest tests pass; real file-provider coordination untested |
| External apps | VLC/Infuse URL schemes, browser and native share sheet, meaningful errors for header-dependent links | URL/cancel/error adapter tests pass; installed app integration untested |
| Notifications | iOS permission flow, categories, completion and episode notifications; no per-tick progress spam | Native delivery/actions/launch routing untested |
| Seek/download thumbnails | Expo thumbnail extraction with headers | Device verification required; Android crop/resizing/cache optimizations not ported |
| Logs and diagnostics | Bounded file-backed JS logs, export and clear | Native implementation compiled; does not capture a complete native crash log |
| Casting | AirPlay route picker; existing Google Cast integration retained | Actual receivers untested; proxy-dependent streams still unsupported |
| Episode checks | Manual and existing foreground checks; iOS wording explains limitations | Provider execution untested; Android background scheduler unavailable |
| Builds | Expo config plugin, local Swift pod, iOS TypeScript config, macOS CI and unsigned-IPA packaging | [Build 7 succeeded](https://github.com/Hardik-K6/vega-app/actions/runs/46247215810); artifact checks passed |

## Missing or different features

- **Torrent streaming/downloads:** Android libtorrent module has no iOS engine. Requests fail explicitly. A native iOS libtorrent integration and lifecycle handling are still needed.
- **DLNA, media remuxing and local proxy server:** Android FFmpeg/server modules have no replacements. This affects Cast/Vega Cast links that need remuxing, headers or local-file serving. Direct casting is also unverified.
- **WARP, ByeDPI and app-managed DoH:** Android binaries/services are not included. The app uses the system network configuration. Their settings are replaced with an explanatory iOS settings row.
- **Codec/container parity:** AVPlayer is not an ExoPlayer/FFmpeg replacement for every format. MKV, DASH and unsupported audio codecs are not guaranteed to play. External-player header transfer is deliberately rejected when it cannot be preserved.
- **Background episode schedules and Wi-Fi-only scheduled checks:** unavailable; foreground/manual checks remain. No scheduled background checking claim is made.
- **Android parallel range downloader, connection inspector, volume boost, ambient video effects, dynamic launcher icons, APK updates:** Android-specific functions are absent or hidden on iOS. iOS has native transfer handling and signed-app updates instead.
- **HLS downloads:** system-managed offline packages stay in AVFoundation's location; they are not exported as an MP4 into the chosen Files folder. This port does not add DRM license handling.
- **Background transfers after termination:** not verified. HTTP pause snapshots persist, but complete process-death reconciliation and OS relaunch behavior need integration tests. Do not rely on unattended downloads yet.
- **All buttons, every provider and all screen layouts:** not verified. See `IOS_TEST_PLAN.md`.

## Checks actually run

`npm run ios:check` passed: 18 adapter tests, parsing of 253 `.ts` source files, iOS resolution audit of 432 reachable source files, and configuration-mod fixtures. No runtime Jetpack Compose import was found in the scanned iOS graph. See `verification/ios-check.txt` for the captured output.

The adapter tests mock Expo/native boundaries. Separately, the macOS CI run passed full iOS TypeScript checking, Metro export, Expo project generation, CocoaPods installation and the Xcode arm64 Release archive. Six Python artifact fixtures and checks of the actual packaged IPA passed. None of these checks tests UIKit interactions, live providers or iPhone playback/download behavior.

Build evidence: commit `d99f0e4f597413d9630b8ef63f6a220d9e541ceb`, version **5.5.2 (7)**, bundle `org.vega.ios`, minimum iOS **16.4**. The unsigned IPA is 24,412,475 bytes; SHA-256 `ca89533c7f493a690294a9361892997f6906c2c6cc46e4dec459dec9235092e2`. The downloaded GitHub artifact hash matched the Actions metadata, the ZIP integrity check passed, and the packaged app has an arm64 Mach-O executable. It has no provisioning profile. Signing and simulator/physical-device execution were not performed. See `verification/ios-build-7.json`.

## Implementation references

- [Expo iOS delegate integration](https://docs.expo.dev/modules/appdelegate-subscribers/)
- [Orientation locker native setup](https://github.com/wonday/react-native-orientation-locker#configuration)
- [Expo legacy filesystem](https://docs.expo.dev/versions/latest/sdk/filesystem-legacy/)
- [Apple AVAssetDownloadURLSession](https://developer.apple.com/documentation/avfoundation/avassetdownloadurlsession)
- [React Native Video v6](https://docs.thewidlarzgroup.com/react-native-video/docs/v6/intro/)

## Completion gates

1. Keep the macOS build and packaged-artifact checks passing as implementation changes.
2. Implement the missing native engines for full parity, or explicitly agree on a reduced feature set.
3. Sign the build and execute the device test plan across supported iPhones/iPads and real providers.
4. Release only after those results establish the intended scope. Preserve `LICENSE` and `NOTICE`; the upstream project is PolyForm Noncommercial.
