set -eu
for file in js/*.js scripts/*.js tools/*.mjs lib/*.js; do node --check "$file"; done
python tools/smoke.py
