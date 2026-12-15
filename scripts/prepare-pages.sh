#!/usr/bin/env bash
# Prepares a CI checkout for the static GitHub Pages build (run only in the Pages workflow).
# A static export has no server, so routes that need one are removed from this copy.
set -euo pipefail
rm -f src/app/robots.ts src/app/sitemap.ts src/app/opengraph-image.tsx
sed -i '/^export const instant = false;$/d' "src/app/work/[slug]/page.tsx"
