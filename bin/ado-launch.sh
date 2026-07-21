#!/usr/bin/env bash
# Launches the official Azure DevOps MCP server with the org from config.
# Org resolution order: $AZURE_DEVOPS_ORG env, then the saved config file.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

ORG="${AZURE_DEVOPS_ORG:-}"
if [ -z "$ORG" ]; then
  ORG="$(node "$DIR/ado-config.mjs" get org 2>/dev/null || true)"
fi

if [ -z "$ORG" ]; then
  echo "azure-devops-context: no org configured." >&2
  echo "In Claude Code run  /ado-setup  (paste any work-item URL), then restart Claude." >&2
  exit 1
fi

# PAT fallback: if PERSONAL_ACCESS_TOKEN is set, use it; otherwise default browser sign-in.
if [ -n "${PERSONAL_ACCESS_TOKEN:-}" ]; then
  exec npx -y @azure-devops/mcp "$ORG" --authentication pat
fi
exec npx -y @azure-devops/mcp "$ORG"
