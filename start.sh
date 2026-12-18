#!/usr/bin/env bash
# Starts the GUS Gravwell redesign against YOUR Gravwell.
# usage: ./start.sh <gravwell address> [local port]
set -e
command -v node >/dev/null || { echo "Node.js 18+ is required. Get it free at https://nodejs.org"; exit 1; }
here="$(cd "$(dirname "$0")" && pwd)"
target="${1:-}"; port="${2:-8480}"
url="http://127.0.0.1:$port/"; [ -z "$target" ] && url="${url}setup"
( sleep 1; (xdg-open "$url" || open "$url") >/dev/null 2>&1 ) &
exec node "$here/app/gw-proxy.mjs" "$target" "$port"
