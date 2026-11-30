#!/usr/bin/env bash
# Regenerates src/generated from fern/openapi.json with Fern's open-source
# TypeScript generator in Docker. Needs Docker running; needs no Fern account.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
generated_dir="$repo_root/src/generated"

cd "$repo_root"
FERN_DISABLE_TELEMETRY=true pnpm dlx fern-api@5.230.4 generate \
  --local --group typescript --no-prompt --force

# Fern's fallback Headers class (used only where fetch has no Headers) does
# not match newer TypeScript DOM types. Skip type checking for that file.
headers_file="$generated_dir/core/fetcher/Headers.ts"
if ! head -n 1 "$headers_file" | grep -q "@ts-nocheck"; then
  { printf '// @ts-nocheck\n'; cat "$headers_file"; } > "$headers_file.tmp"
  mv "$headers_file.tmp" "$headers_file"
fi

# Fern writes docs for its own layout; README.md covers usage.
rm -f "$generated_dir/README.md" "$generated_dir/CONTRIBUTING.md"
