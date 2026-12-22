#!/bin/bash
# usage: stills.sh <bundle> <outdir> frames...
B=$1; O=$2; shift 2
cd ~/.claude/skills/ricks-clips/code
run() { npx remotion still $B Video $O/f$1.jpg --frame=$1 --scale=0.5 --gl=swangle --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --timeout=600000 --log=error --props='{"voice":false}' > /dev/null 2>&1 || echo "fail $1"; }
export -f run; export B O
printf "%s\n" "$@" | xargs -P 3 -I{} bash -c 'run {}'
