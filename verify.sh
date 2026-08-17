#!/usr/bin/env bash
# verify.sh — cumulative gate for valoric-svelte
# Exits non-zero on first failure. Prints what it did not prove.

set -euo pipefail

echo "=== valoric-svelte verify ==="

echo "[1/4] svelte-check + tsc --noEmit"
npx svelte-check --no-tsconfig --ignore "references,node_modules,dist" 2>&1 | tail -5
npx tsc -p tsconfig.node.json 2>&1 | tail -5

echo "[2/4] vitest run"
npx vitest run 2>&1 | tail -15

echo "[3/4] build"
npx vite build 2>&1 | tail -5

echo "[4/4] NOT PROVEN"
echo "  - visual quality (Face Law §9): serve and review"
echo "  - browser interaction: manual Playwright"
echo "  - real model provider: key not provisioned"

echo "=== verify complete ==="
