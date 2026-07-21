---
description: Configure Azure DevOps org + project from a work-item URL (run once)
---

Set up the Azure DevOps connection by parsing the org and project from a URL.

The URL to use is: `$ARGUMENTS`

Steps:
1. If `$ARGUMENTS` is empty, ask the user to paste any Azure DevOps work-item URL, e.g.
   `https://dev.azure.com/<org>/<project>/_workitems/edit/123`. Wait for it.
2. Run this to parse and save it (works both as an installed plugin and from a local clone):
   ```bash
   node "${CLAUDE_PLUGIN_ROOT:-.}/bin/ado-config.mjs" set "<the-url>"
   ```
3. Report the saved org and project from the command output.
4. Tell the user, clearly: **restart Claude once** so the `ado` MCP server launches with
   the org. After the restart everything is automatic — the org and project are remembered
   and you never need to run this again (rerun only to switch org/project).
