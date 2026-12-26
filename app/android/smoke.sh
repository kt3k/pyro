#!/usr/bin/env bash
# CI のエミュレーターで Pyro.apk を開き、落ちていないことを確かめて画面を撮る
set -euo pipefail
id=io.github.kt3kstudio.pyro
adb install Pyro.apk
adb logcat -c
adb shell am start -W -n "$id/.MainActivity"
sleep 25
adb exec-out screencap -p > android-title.png
adb shell pidof "$id"
if adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught|chromium.*ERROR:CONSOLE"; then exit 1; fi
