#!/bin/bash
# Presses Stream Deck keys through the app's test hook and prints where the highlight is after each press
# (from a uiautomator dump). On the Fire TV home screen the arrows move accessibility focus, which a dump does not
# show, so there it prints the app's own log line for the move or click instead. Usage: nav-test.sh <adb> <serial> key1 key2 ...
ADB=$1; SER=$2; shift 2
where() {
  MSYS_NO_PATHCONV=1 "$ADB" -s "$SER" shell 'uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; cat /sdcard/ui.xml' \
    | grep -o '<node [^>]*focused="true"[^>]*>' | grep -v 'bounds="\[0,0\]\[1920,1080\]"' | tail -1 \
    | sed -E 's/.*content-desc="([^"]{0,40})[^"]*".*bounds="([^"]*)".*/\2 \1/'
}
# The app's last home-screen move or click since device time $1 (empty when the press was not on the home screen).
home() {
  MSYS_NO_PATHCONV=1 "$ADB" -s "$SER" shell "logcat -d -v brief -T '$1' -s DeckRemote:I" | tr -d '\r' \
    | grep -oE 'a11y (move|click).*' | tail -1 | sed -E 's/^a11y move .* to (.*) ok=/home screen: \1 ok=/; s/^a11y click/home screen: click/'
}
echo "start: $(where)"
for k in "$@"; do
  since=$("$ADB" -s "$SER" shell "date '+%m-%d %H:%M:%S.000'" | tr -d '\r')
  MSYS_NO_PATHCONV=1 "$ADB" -s "$SER" shell am broadcast -a com.altbryson.deckremote.PRESS --es key "$k" -n com.altbryson.deckremote/.TestReceiver >/dev/null
  sleep 1.2
  at=$(home "$since")
  echo "$k -> ${at:-$(where)}"
done
