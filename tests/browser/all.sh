#!/usr/bin/env bash
# Runs inside the Playwright container; see tests/run-browser.sh. One browser at a time.
npm install --prefix /tmp/pw --silent --no-audit --no-fund playwright-core@1.56.1 >/dev/null || exit 2
code=0; mkdir -p /out/screenshots
for e in $ENGINES; do
  for t in ${SUITES:-release site followup stability reading package festina public editorial discovery language}; do
    [ $t = festina ] && [ $e != chromium ] && continue            # this one is for Chromium
    case $t in public|editorial|discovery|language) base=$SITE ;; *) base=$SOURCES ;; esac
    [ $t = release ] && [ "${ONLY:-}" = pages ] && base=$SITE
    ENGINE=$e BASE=$base node /repo/tests/browser/$t.test.js || code=1
  done
done
exit $code
