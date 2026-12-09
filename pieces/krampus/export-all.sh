#!/bin/bash
# Exports every part (frames deleted after each to save disk), then logs.
cd /home/user/kingazato/.claude/skills/animate
for p in giris kim koken gece bugun; do
  node tools/build.mjs ../../../pieces/krampus/$p >/dev/null 2>&1
  node tools/export.mjs ../../../pieces/krampus/$p --workers 4 > ../../../pieces/krampus/$p/export.log 2>&1 || echo "FAIL $p"
  rm -rf ../../../pieces/krampus/$p/frames ../../../pieces/krampus/$p/review
  echo "done $p $(date +%T)"
done
echo ALLDONE
