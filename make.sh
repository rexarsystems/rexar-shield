#!/bin/sh
# Takes the newest EasyList and writes the rules again. Needs sadu 0.2, which comes with Sadu Code (sadulang.com).
# On Windows run it from Git Bash.
set -e
cd "$(dirname "$0")"
curl -fsS -o lists/easylist.txt https://easylist.to/easylist/easylist.txt
for program in sites addresses allowed version; do
  "${SADU:-sadu}" run "lists/$program.sadu"
done
"${SADU:-sadu}" run youtube.sadu > extension/rules.js
