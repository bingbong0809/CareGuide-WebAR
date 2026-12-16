#!/bin/bash
# CareGuide local web server for Mac
cd "$(dirname "$0")"
PORT=8080
echo ""
echo "  CareGuide is running at http://localhost:$PORT/"
echo "  Keep this window open during the demo. Close it to stop CareGuide."
echo ""
(sleep 1; open "http://localhost:$PORT/") &
if command -v python3 >/dev/null 2>&1; then python3 -m http.server $PORT --bind 127.0.0.1
elif command -v ruby >/dev/null 2>&1; then ruby -run -e httpd . -p $PORT -b 127.0.0.1
elif command -v php >/dev/null 2>&1; then php -S 127.0.0.1:$PORT
else echo "Could not find Python. Install it from https://www.python.org and try again."; read -n 1; fi
