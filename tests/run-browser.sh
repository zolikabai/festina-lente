#!/usr/bin/env bash
# Runs the browser tests in the official Playwright image, one engine after the other. Start both servers first:
#   node tools/serve.js 8480   ·   node tools/build-public.js out/site && node tools/serve.js 8481 127.0.0.1 out/site
# Usage: tests/run-browser.sh <out-dir>      ENGINES="chromium" limits the engines, SUITES="release public" the files.
set -euo pipefail
OUT=$(mkdir -p "${1:?out dir}" && cd "$1" && pwd); REPO=$(cd "$(dirname "$0")/.." && pwd)
docker run --rm --network host --ipc=host -v "$REPO:/repo:ro" -v "$OUT:/out" -e OUT=/out -e REPO=/repo -e ONLY="${ONLY:-}" -e ENGINES="${ENGINES:-chromium firefox webkit}" \
  -e SUITES="${SUITES:-}" -e SOURCES="${SOURCES:-http://127.0.0.1:8480}" -e SITE="${SITE:-http://127.0.0.1:8481}" -e PW=/tmp/pw/node_modules/playwright-core \
  mcr.microsoft.com/playwright:v1.56.1-noble bash /repo/tests/browser/all.sh
