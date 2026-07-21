#!/usr/bin/env node
// Read/write the azure-devops-context config, and parse org+project from a URL.
// Usage:
//   node ado-config.mjs get <key>     -> prints config[key] (org|project), empty if unset
//   node ado-config.mjs set <url>     -> parses org+project from an Azure DevOps URL, saves
//   node ado-config.mjs path          -> prints the config file path
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname } from 'node:path';

const CONFIG =
  process.env.AZURE_DEVOPS_CONTEXT_CONFIG ||
  `${homedir()}/.config/azure-devops-context.json`;

function load() {
  try { return JSON.parse(readFileSync(CONFIG, 'utf8')); } catch { return {}; }
}
function save(obj) {
  mkdirSync(dirname(CONFIG), { recursive: true });
  writeFileSync(CONFIG, JSON.stringify(obj, null, 2) + '\n');
}
function dec(s) { try { return decodeURIComponent(s); } catch { return s; } }
function cleanProject(s) { s = dec(s); return s.startsWith('_') ? '' : s; }

// Handles new (dev.azure.com/<org>/<project>) and old (<org>.visualstudio.com/<project>) forms.
function parse(url) {
  let m;
  if ((m = url.match(/dev\.azure\.com\/([^/?#]+)\/([^/?#]+)/i)))
    return { org: dec(m[1]), project: cleanProject(m[2]) };
  if ((m = url.match(/https?:\/\/([^.]+)\.visualstudio\.com\/([^/?#]+)/i)))
    return { org: dec(m[1]), project: cleanProject(m[2]) };
  if ((m = url.match(/dev\.azure\.com\/([^/?#]+)/i)))
    return { org: dec(m[1]), project: '' };
  if ((m = url.match(/https?:\/\/([^.]+)\.visualstudio\.com/i)))
    return { org: dec(m[1]), project: '' };
  return null;
}

const [cmd, arg] = process.argv.slice(2);

if (cmd === 'get') {
  process.stdout.write(String(load()[arg] || ''));
} else if (cmd === 'set') {
  const p = parse(arg || '');
  if (!p || !p.org) {
    console.error('Could not parse an org from URL: ' + arg);
    console.error('Expected something like https://dev.azure.com/<org>/<project>/_workitems/edit/123');
    process.exit(1);
  }
  const c = load();
  c.org = p.org;
  if (p.project) c.project = p.project;
  save(c);
  console.log(`Saved org=${c.org}${c.project ? `, project=${c.project}` : ''}`);
  console.log(`Config: ${CONFIG}`);
} else if (cmd === 'path') {
  process.stdout.write(CONFIG);
} else {
  console.error('usage: ado-config.mjs get <key> | set <url> | path');
  process.exit(1);
}
