# azure-devops-context

A Claude Code plugin that connects Azure DevOps to Claude and turns work items,
sprints, and pull requests into actionable **work briefs** instead of raw JSON.

Works with **any** Azure DevOps organization and project — nothing is hardcoded. You
paste one work-item URL during a one-time setup; the org and project are parsed and saved
automatically. No manual env vars, no editing config by hand.

Parts (installed together):
1. **`.mcp.json` + `bin/ado-launch.sh`** — launches Microsoft's official [`@azure-devops/mcp`](https://github.com/microsoft/azure-devops-mcp) server with your saved org.
2. **`commands/ado-setup.md`** — the `/ado-setup` command that captures org + project from a URL.
3. **`skills/azure-devops-context/`** — the skill that queries your work and formats it.

Each user signs in with their own Microsoft/Entra account in the browser — **no secret is shared or stored.**

## Requirements

- Node.js + `npx`
- A browser on the machine (for sign-in)
- An Azure DevOps account with access to your org

## Install as a plugin (works in every folder)

```
/plugin marketplace add itsashishg/azure-claude-skill
/plugin install azure-devops-context
```

Then, one time:

```
/ado-setup
```

Paste any work-item URL when asked, e.g.
`https://dev.azure.com/<org>/<project>/_workitems/edit/123`.
It parses your **org** and **project**, saves them to `~/.config/azure-devops-context.json`,
and asks you to **restart Claude once** so the `ado` server picks up the org.

After the restart everything is automatic. The first `ado` tool call opens a **browser
window** to sign in; approve once and the session is reused. You never run `/ado-setup`
again unless you switch org/project.

## Run locally (without installing)

```bash
git clone https://github.com/itsashishg/azure-claude-skill.git
cd azure-claude-skill
claude
# in the session:
/ado-setup            # paste URL, then restart claude from this same folder
```

## Use it

Just ask:

- `what's on my plate`
- `pull work item 217493`  (or paste the full `dev.azure.com/.../_workitems/edit/217493` URL)
- `show me the current sprint`
- `list my open PRs`

Change project any time: "use project X" — or rerun `/ado-setup` with a URL from that project.

## Config file

Written automatically by `/ado-setup`:

```json
{ "org": "your-org", "project": "Your Project" }
```

Default location `~/.config/azure-devops-context.json` (override with
`$AZURE_DEVOPS_CONTEXT_CONFIG`). `$AZURE_DEVOPS_ORG`, if set, overrides the saved org.

## Auth methods

Default is **Interactive** — browser login, no secret stored, no `az` CLI needed.

### Fallback: Personal Access Token (PAT)

Use only if interactive login is blocked (org conditional-access policy) or for headless use.
The launcher auto-switches to PAT when `PERSONAL_ACCESS_TOKEN` is set:

1. Azure DevOps → **User settings → Personal Access Tokens → New Token**.
   Scopes: Work Items (Read), Code (Read), Build (Read), Project and Team (Read).
2. Base64-encode `anything:<your-pat>` (email part can be any non-empty string):
   ```bash
   printf 'x:%s' "<your-pat>" | base64
   ```
3. Export it (never commit it):
   ```bash
   export PERSONAL_ACCESS_TOKEN="<base64-value>"
   ```

`.gitignore` blocks `.env`, `*.pat`, `*.token`. Never commit a PAT.

## Notes

- Read-only by default — the skill won't create/edit/transition work items unless you explicitly ask.
- Handles both `dev.azure.com/<org>` and legacy `<org>.visualstudio.com` URLs.
