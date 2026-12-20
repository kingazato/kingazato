#!/bin/sh
# Bulut (Claude Code web) ortamı için: hazır Chromium'u root altında --no-sandbox ile açar.
exec /opt/pw-browsers/chromium --no-sandbox "$@"
