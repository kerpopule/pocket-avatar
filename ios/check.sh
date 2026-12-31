#!/bin/bash
set -eu
cd "$(dirname "$0")"
id=${1:?Specify the booted simulator UDID}
app=me.darlow.pocketavatar
out="$PWD/Build"
xcrun simctl install "$id" "$out/Build/Products/Debug-iphonesimulator/PocketAvatar.app"
log="$out/studio-$$.log"
start=$(date +%s)
xcrun simctl launch --stdout="$log" --stderr="$out/errors.log" "$id" "$app" -inspectStudio
sleep 2
xcrun simctl io "$id" screenshot "$out/home.png"
for i in {1..45}; do if rg -qi 'Paris|Error:|Couldn’t answer' "$log"; then break; fi; sleep 2; done
cp "$log" "$out/latest.log"
data=$(xcrun simctl get_app_container "$id" "$app" data)
python3 -c 'import sys,pathlib,time,shutil;p=max(pathlib.Path(sys.argv[1]).glob("audit-*.mp4"),key=lambda p:p.stat().st_mtime);assert p.stat().st_mtime>int(sys.argv[3]);shutil.copyfile(p,sys.argv[2])' "$data/Documents" "$out/movie.mp4" "$start"
ffprobe -v error -show_entries stream=codec_name,duration "$out/movie.mp4"
xcrun simctl io "$id" screenshot "$out/spoken.png"
xcrun simctl terminate "$id" "$app" || true
rg 'Studio:|Missing asset' "$log" | tail -6
rg -qi 'Paris' "$log"
rg 'Error|failed|denied' "$out/errors.log" | cut -c1-150 | tail -4 || true
