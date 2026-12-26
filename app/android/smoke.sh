#!/usr/bin/env bash
# CI のエミュレーターで Pyro.apk を開き、落ちていないことを確かめて画面を撮る
set -uo pipefail
id=io.github.kt3kstudio.pyro
adb install Pyro.apk || exit 1
adb logcat -c || true
adb shell am start -W -n "$id/.MainActivity"
sleep 30
# エミュレーターは重いと接続が切れるので、つなぎ直しながら撮る
for try in 1 2 3 4 5 6; do
  timeout 40 adb wait-for-device || { echo 'the emulator is gone'; exit 1; }
  adb exec-out screencap -p > android-title.png && [ -s android-title.png ] && break
  echo "screencap failed ($try)"; sleep 10
done
adb logcat -d > android-log.txt
grep -E "chromium|gawa|AndroidRuntime|lowmemorykiller|WebViewFactory" android-log.txt | tail -40
[ -s android-title.png ] && adb shell pidof "$id" || { echo "the app is not running"; exit 1; }
# タイトルの「はじめる」のボタンが、WebView の中に出ているか
for try in 1 2 3 4; do
  adb shell uiautomator dump /sdcard/ui.xml && adb shell cat /sdcard/ui.xml > ui.xml
  grep -oE '(text|content-desc)="[^"]+"[^>]*bounds="[^"]+"' ui.xml | sed -E 's/ resource-id.*bounds/ bounds/' | head -20
  grep -q '"Start"' ui.xml && break
  sleep 8
done
grep -q '"Start"' ui.xml || { echo "the title is not on the screen"; exit 1; }
! grep -E "FATAL EXCEPTION|Uncaught" android-log.txt
