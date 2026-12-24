set -euo pipefail

export FRONTEND_SITE="${1:-website}"
export NEXT_TELEMETRY_DISABLED=1
export NEXT_PUBLIC_GA_MEASUREMENT_ID=
export NEXT_PUBLIC_TRY_SITE_URL=

case "$FRONTEND_SITE" in
  website)
    app=.
    temporary=$(mktemp -d)
    cache=.next/cache/fetch-cache
    if [[ -d "$cache" ]]; then
      mv "$cache" "$temporary/original"
    fi
    cleanup() {
      if [[ -d "$cache" ]]; then mv "$cache" "$temporary/fixtures"; fi
      if [[ -d "$temporary/original" ]]; then mv "$temporary/original" "$cache"; fi
      rm -rf "$temporary"
    }
    trap cleanup EXIT
    export SQLITE_PATH="$temporary/frontend.sqlite"
    export APP_URL=https://www.uniclipboard.app
    node --import tsx scripts/check-locales.ts
    bun run db:migrate
    bun run db:seed
    node --import tsx e2e/frontend/seed.ts "$SQLITE_PATH"
    ;;
  transfer) app=apps/try ;;
  *) echo "Usage: bun run check:frontend [website|transfer]" >&2; exit 2 ;;
esac

(
  cd "$app"
  bun run build
  cp -R .next/static .next/standalone/.next/
  cp -R public .next/standalone/
)
if [[ "$FRONTEND_SITE" == website ]]; then
  node --import tsx scripts/check-static-locales.ts --fixtures
fi

if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  {
    echo "### $FRONTEND_SITE"
    echo '| Page | Viewport | Transfer / limit (kB) | JS / limit (kB) | Serious or critical axe findings |'
    echo '| --- | --- | ---: | ---: | --- |'
  } >> "$GITHUB_STEP_SUMMARY"
fi
bunx playwright test --config playwright.frontend.config.ts
