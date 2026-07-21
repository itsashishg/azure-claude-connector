---
name: azure-devops-context
description: Use when the user wants context on their Azure DevOps work — "what's on my plate", "pull my work items", a work item ID or dev.azure.com URL, "this sprint", their PRs/repos/pipelines. Pulls the item(s) via the `ado` MCP server and turns them into an actionable work brief instead of raw JSON.
---

# Azure DevOps Context

Pull work from Azure DevOps and present it as an actionable brief.

## Configuration (nothing hardcoded)

Org and project live in a config file, written once by `/ado-setup`. Read them at the
start of a request (respect the `$AZURE_DEVOPS_CONTEXT_CONFIG` override; default path
`~/.config/azure-devops-context.json`):

```bash
cat "${AZURE_DEVOPS_CONTEXT_CONFIG:-$HOME/.config/azure-devops-context.json}" 2>/dev/null
```

- **Org:** the `ado` MCP server was already launched with it — you don't pass it per call.
- **Project:** use `project` from the config as the default. If a request names another project or pastes a URL, use that instead. If config has no project, ask once, then save it with `node "${CLAUDE_PLUGIN_ROOT:-.}/bin/ado-config.mjs" set "<url-or-just-run-setup>"`.
- **If `mcp__ado__*` tools are missing:** the server isn't connected. Almost always means no org configured yet, or config was written but Claude wasn't restarted. Tell the user to run `/ado-setup` (paste a work-item URL) and restart Claude once.

## Discover tools first

Do NOT assume tool names. List the available `mcp__ado__*` tools and pick the right one for the request (work-item read, WIQL query, PR list, repo browse, pipeline status). Tool names vary by server version. Many servers expose a "list projects" tool — use it to confirm the project name if unsure.

## Intent → action

| User says | Do this |
|---|---|
| "what's on my plate", "my work items", "my tasks" | WIQL query: items assigned to `@Me`, state not Closed/Done, in current iteration. Group by state. |
| A work item ID (e.g. `217493`) or a `dev.azure.com/<org>/<project>/_workitems/edit/<id>` URL | Parse org/project/id from the URL if given. Fetch that item full: all fields, description, acceptance criteria, comments, and linked/child items. Produce a **work brief**. |
| "this sprint", "the board", "current iteration" | List items in the current iteration for the active project, grouped by state and assignee. |
| "my PRs", a repo name, "pipeline status" | List the user's active pull requests / browse the repo / report pipeline runs. |

### WIQL for "my work items"
Substitute `<PROJECT>` with the active project:
```
SELECT [System.Id], [System.Title], [System.State], [System.WorkItemType]
FROM WorkItems
WHERE [System.TeamProject] = '<PROJECT>'
  AND [System.AssignedTo] = @Me
  AND [System.State] NOT IN ('Closed','Done','Removed')
  AND [System.IterationPath] = @CurrentIteration
ORDER BY [System.ChangedDate] DESC
```
Adjust field/state names to what the project actually uses if the query returns nothing.

## Work brief output format

When presenting a single work item, use this — not raw JSON:

```
#<id> <Title>   [<Type> · <State> · assigned <name>]

Goal
  <1–2 line plain-language summary of what needs doing>

Details
  <key points from description>

Acceptance criteria
  - <each criterion, or "none stated">

Links
  - Parent/children/related: #<id> <title>
  - PRs/branches if present

Recent activity
  - <latest 1–3 comments, who + gist>

Suggested next steps
  - <concrete, based on the above>
```

For lists (sprint, my items), a compact table: ID · Title · Type · State, grouped by state.

## Rules

- Read-only by default. Do NOT create, edit, comment on, or transition work items unless the user explicitly asks — then confirm the exact change first.
- Never print the PAT or any token.
- If a query returns empty, say so and check whether project/field/state/iteration names match before guessing.
