# Pocket Avatar for iPhone

The iOS 26 target runs the studio in WKWebView with its own loopback-only asset server. It ships the small model, CPU and GPU inference files, voices and people. No website or separate model installation is required at launch. The app uses the iOS share sheet for MP4 exports.

From the repository root on macOS with Xcode 26, XcodeGen, Node, Python 3 and curl installed:

```sh
npm ci
npm run check
bash ios/prepare.sh
open ios/PocketAvatar.xcodeproj
```

Preparation downloads model files. Set REFRESH=1 to refresh the asset pack. Choose your own team and unique bundle identifier in project.yml before generating if signing independently. Generated resources and builds are not in Git. Review the model licenses before distribution.

For the smoke test, build the Debug simulator scheme with `-derivedDataPath ios/Build` from the repository root. Run `bash ios/check.sh DEVICE_UDID` on a dedicated booted simulator with ripgrep and ffprobe installed. The test generates speech, exports a new MP4 and asks the local model a factual question. Test microphone, camera, sharing, offline relaunch and sustained conversations on hardware separately.
