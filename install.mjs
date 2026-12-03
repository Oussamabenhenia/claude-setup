#!/usr/bin/env node
// Author: Oussama Ben Henia — 2026
// install.mjs: install this Claude Code setup on a new machine (Windows, macOS, Linux).
//
//   node install.mjs                 interactive install (asks about optional MCP servers)
//   node install.mjs --dry-run       show every action without changing anything
//   node install.mjs --yes           no questions: core MCP servers only
//   node install.mjs --mcp=all       also install every optional MCP server
//   node install.mjs --mcp=openscreen,codesight   core plus the named optional servers
//   node install.mjs --mcp=none      no MCP servers
//   --skip-files --skip-settings --skip-plugins --skip-mcp   skip one step
//   --no-redirect-hook               do not register hooks/redirect-new-files.mjs
//
// Target directory: CLAUDE_CONFIG_DIR if set, otherwise ~/.claude.
// Safety: every existing file that would change is first copied to
// <target>/backups/claude-setup-<timestamp>/, files you have that this repo does
// not contain are never deleted, and no secret is read from or written to the repo.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = path.dirname(fileURLToPath(import.meta.url));
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR ? path.resolve(process.env.CLAUDE_CONFIG_DIR) : path.join(os.homedir(), ".claude");
const IS_WIN = process.platform === "win32";
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || "").split("=").slice(1).join("=") || null;

if (flag("--help") || flag("-h")) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//") && !l.startsWith("// Author")).slice(0, 17).map((l) => l.slice(3)).join("\n"));
  process.exit(0);
}

const DRY = flag("--dry-run");
const YES = flag("--yes") || !process.stdin.isTTY;
const MCP_CHOICE = opt("mcp"); // all | none | core | comma list | null (ask)
const TS = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const BACKUP = path.join(CLAUDE_DIR, "backups", `claude-setup-${TS}`);
const DIRS = ["agents", "skills", "rules", "runbooks", "hooks", "core", "docs", "design-system", "scripts", "profiles"];
const FILES = ["CLAUDE.md"];
const SKIP_IN_DOCS = new Set(["docs/INVENTORY.md"]); // repo documentation, not config

const report = { ok: [], warn: [], fail: [], next: [] };
const log = (s = "") => console.log(s);
const head = (s) => log(`\n== ${s} ==`);

// ---------- helpers ----------
function which(cmd) {
  const r = spawnSync(IS_WIN ? "where" : "which", [cmd], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean) : [];
}

// Find a claude executable that can be spawned without a shell (avoids quoting
// problems with JSON arguments). On Windows prefer claude.exe over npm's claude.cmd.
function resolveClaude() {
  const found = which("claude");
  if (!IS_WIN) return found[0] ? { cmd: found[0], shell: false } : null;
  const exe = found.find((p) => p.toLowerCase().endsWith(".exe"));
  if (exe) return { cmd: exe, shell: false };
  const cmd = found.find((p) => p.toLowerCase().endsWith(".cmd"));
  return cmd ? { cmd, shell: true } : null;
}
const CLAUDE = resolveClaude();

function quoteForCmd(a) {
  return /[\s"&|<>^]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a;
}

function claude(cliArgs, { quiet = false } = {}) {
  const shown = cliArgs.map((a) => (a.length > 120 ? a.slice(0, 117) + "..." : a)).join(" ");
  if (DRY) { log(`  [dry-run] claude ${shown}`); return { status: 0, out: "" }; }
  const r = CLAUDE.shell
    ? spawnSync([quoteForCmd(CLAUDE.cmd), ...cliArgs.map(quoteForCmd)].join(" "), { encoding: "utf8", shell: true })
    : spawnSync(CLAUDE.cmd, cliArgs, { encoding: "utf8" });
  const out = `${r.stdout || ""}${r.stderr || ""}`.trim();
  if (!quiet && out) log(out.split(/\r?\n/).map((l) => "    " + l).join("\n"));
  return { status: r.status ?? 1, out };
}

let rl = null;
async function ask(q, def = "") {
  if (YES) return def;
  rl ||= readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = (await rl.question(q)).trim();
  return a || def;
}
const yesNo = async (q, def = false) => /^y(es)?$/i.test(await ask(`${q} ${def ? "[Y/n]" : "[y/N]"} `, def ? "y" : "n"));

function backupFile(target) {
  const r = path.relative(CLAUDE_DIR, target);
  const dest = path.join(BACKUP, r);
  if (DRY) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(target, dest);
}

function sameFile(a, b) {
  try {
    const sa = fs.statSync(a), sb = fs.statSync(b);
    if (sa.size !== sb.size) return false;
    return fs.readFileSync(a).equals(fs.readFileSync(b));
  } catch { return false; }
}

// ---------- step 0: prerequisites ----------
head("Prerequisites");
const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < 18) { log(`Node ${process.versions.node} found; Node 18 or newer is required.`); process.exit(1); }
log(`node     ${process.versions.node}`);
log(`target   ${CLAUDE_DIR}${process.env.CLAUDE_CONFIG_DIR ? " (from CLAUDE_CONFIG_DIR)" : ""}`);
log(`claude   ${CLAUDE ? CLAUDE.cmd : "NOT FOUND"}`);
const needClaude = !flag("--skip-plugins") || !flag("--skip-mcp");
if (!CLAUDE && needClaude) {
  log("\nClaude Code is not installed or not on PATH. Install it first: https://docs.claude.com/en/docs/claude-code/setup");
  log("Or rerun with --skip-plugins --skip-mcp to copy only the files and settings.");
  process.exit(1);
}
const tools = [
  ["git", true, "plugin marketplaces are cloned with git"],
  ["gh", false, "GitHub CLI, used by the git/PR workflow in CLAUDE.md"],
  [IS_WIN ? "python" : "python3", false, "some skills and the graphify MCP server use Python"],
  ["ffmpeg", false, "video skills and the watch plugin"],
  ["yt-dlp", false, "the watch plugin downloads videos with it"],
  ["jq", false, "used by several shell hooks"],
  ["bash", IS_WIN, "shell hooks (.sh) need bash; on Windows install Git for Windows"],
];
for (const [t, required, why] of tools) {
  const p = which(t)[0];
  log(`${t.padEnd(8)} ${p || "missing"}${p ? "" : `  (${why})`}`);
  if (!p) (required ? report.fail : report.warn).push(`${t} is missing: ${why}`);
}
if (report.fail.length) { log("\nInstall the missing required tools, then run this again."); process.exit(1); }

// ---------- step 1: files ----------
let created = 0, updated = 0, same = 0;
function installTree(from, to) {
  const st = fs.statSync(from);
  if (st.isDirectory()) {
    if (!DRY) fs.mkdirSync(to, { recursive: true });
    for (const n of fs.readdirSync(from)) installTree(path.join(from, n), path.join(to, n));
    return;
  }
  const relRepo = path.relative(REPO, from).split(path.sep).join("/");
  if (SKIP_IN_DOCS.has(relRepo)) return;
  if (fs.existsSync(to)) {
    if (sameFile(from, to)) { same++; return; }
    backupFile(to);
    updated++;
  } else created++;
  if (!DRY) fs.copyFileSync(from, to);
}
if (!flag("--skip-files")) {
  head("Files");
  if (!DRY) fs.mkdirSync(CLAUDE_DIR, { recursive: true });
  for (const d of DIRS) if (fs.existsSync(path.join(REPO, d))) installTree(path.join(REPO, d), path.join(CLAUDE_DIR, d));
  for (const f of FILES) if (fs.existsSync(path.join(REPO, f))) installTree(path.join(REPO, f), path.join(CLAUDE_DIR, f));
  log(`${created} new, ${updated} updated (old copies in backups), ${same} unchanged`);
  report.ok.push(`files: ${created} new, ${updated} updated, ${same} unchanged`);
  // node_modules are not shipped; skills that need them get an install hint.
  const dnaScripts = path.join(CLAUDE_DIR, "skills", "design-dna", "scripts");
  if (fs.existsSync(path.join(dnaScripts, "package.json")) && !fs.existsSync(path.join(dnaScripts, "node_modules"))) {
    report.next.push(`design-dna skill: run "npm install" in ${dnaScripts} before its first use`);
  }
}

// ---------- step 2: settings ----------
if (!flag("--skip-settings")) {
  head("settings.json");
  const settingsPath = path.join(CLAUDE_DIR, "settings.json");
  const nodePath = process.execPath.split(path.sep).join("/");
  const dirPath = CLAUDE_DIR.split(path.sep).join("/");
  const tplText = fs.readFileSync(path.join(REPO, "setup", "settings.template.json"), "utf8")
    .replaceAll("{{NODE}}", nodePath).replaceAll("{{CLAUDE_DIR}}", dirPath);
  const tpl = JSON.parse(tplText);
  for (const k of Object.keys(tpl)) if (k.startsWith("$")) delete tpl[k];
  if (flag("--no-redirect-hook")) {
    tpl.hooks.PreToolUse = (tpl.hooks.PreToolUse || []).filter((g) => !g.hooks.some((h) => h.command.includes("redirect-new-files")));
  }

  let cur = {};
  let parsedOk = true;
  if (fs.existsSync(settingsPath)) {
    try { cur = JSON.parse(fs.readFileSync(settingsPath, "utf8")); }
    catch (e) { parsedOk = false; report.fail.push(`settings.json is not valid JSON (${e.message}); left unchanged`); log("Your settings.json is not valid JSON; it was left unchanged."); }
  }
  if (parsedOk) {
    const added = [];
    const MAPS = new Set(["enabledPlugins", "extraKnownMarketplaces", "env", "pluginConfigs", "modelSettings"]);
    for (const [k, v] of Object.entries(tpl)) {
      if (k === "hooks") continue;
      if (MAPS.has(k)) {
        cur[k] ||= {};
        for (const [mk, mv] of Object.entries(v)) if (!(mk in cur[k])) { cur[k][mk] = mv; added.push(`${k}.${mk}`); }
      } else if (!(k in cur)) { cur[k] = v; added.push(k); }
    }
    cur.hooks ||= {};
    const existingCmds = new Set(Object.values(cur.hooks).flat().flatMap((g) => (g.hooks || []).map((h) => h.command)));
    for (const [event, groups] of Object.entries(tpl.hooks || {})) {
      for (const g of groups) {
        const fresh = g.hooks.filter((h) => !existingCmds.has(h.command));
        if (!fresh.length) continue;
        (cur.hooks[event] ||= []).push({ ...(g.matcher ? { matcher: g.matcher } : {}), hooks: fresh });
        added.push(`hooks.${event}${g.matcher ? `(${g.matcher})` : ""}`);
      }
    }
    if (!added.length) log("already up to date");
    else {
      log(`adding: ${added.join(", ")}`);
      if (!DRY) {
        if (fs.existsSync(settingsPath)) backupFile(settingsPath);
        fs.writeFileSync(settingsPath, JSON.stringify(cur, null, 2) + "\n");
      }
    }
    report.ok.push(`settings.json: ${added.length} keys/hooks added, your existing values kept`);
  }
}

// ---------- step 3: plugins ----------
if (!flag("--skip-plugins")) {
  head("Plugins");
  const pj = JSON.parse(fs.readFileSync(path.join(REPO, "setup", "plugins.json"), "utf8"));
  for (const m of pj.marketplaces) {
    log(`marketplace ${m.name}  <-  ${m.source}`);
    const r = claude(["plugin", "marketplace", "add", m.source], { quiet: true });
    if (r.status === 0 || /already/i.test(r.out)) log("  ok");
    else { log(`  failed: ${r.out.split(/\r?\n/).pop()}`); report.warn.push(`marketplace ${m.name} not added: ${r.out.split(/\r?\n/).pop()}`); }
  }
  let installed = new Set();
  if (!DRY) {
    const r = claude(["plugin", "list", "--json"], { quiet: true });
    try { installed = new Set(JSON.parse(r.out).map((p) => p.id || `${p.name}@${p.marketplace}`)); } catch { /* fall back to install attempts */ }
  }
  let nPlug = 0;
  for (const id of pj.plugins) {
    if (installed.has(id)) { log(`plugin ${id}: already installed`); nPlug++; continue; }
    log(`plugin ${id}`);
    const r = claude(["plugin", "install", id, "--scope", "user"], { quiet: true });
    if (r.status === 0 || /already/i.test(r.out)) { log("  ok"); nPlug++; }
    else {
      const last = r.out.split(/\r?\n/).filter(Boolean).pop() || `exit ${r.status}`;
      log(`  failed: ${last}`);
      report.warn.push(`plugin ${id} not installed: ${last} (inside Claude Code, run /plugin to install it by hand)`);
    }
  }
  report.ok.push(`plugins: ${nPlug}/${pj.plugins.length} installed`);
}

// ---------- step 4: MCP servers ----------
if (!flag("--skip-mcp") && MCP_CHOICE !== "none") {
  head("MCP servers");
  const { servers } = JSON.parse(fs.readFileSync(path.join(REPO, "setup", "mcp-servers.json"), "utf8"));
  const wanted = new Set((MCP_CHOICE || "").split(",").map((s) => s.trim()).filter(Boolean));
  let nMcp = 0;
  for (const s of servers) {
    let take = s.group === "core";
    if (s.group !== "core") {
      if (MCP_CHOICE === "all" || wanted.has(s.name)) take = true;
      else if (MCP_CHOICE === null) take = await yesNo(`Install optional MCP server "${s.name}"? ${s.description}${s.note ? `\n  Note: ${s.note}\n ` : ""}`);
    }
    if (!take) { log(`${s.name}: skipped`); continue; }
    if (s.requiresOnPath && !which(s.requiresOnPath).length) {
      log(`${s.name}: skipped, "${s.requiresOnPath}" is not on PATH. ${s.note || ""}`);
      report.warn.push(`${s.name} MCP skipped: ${s.requiresOnPath} not on PATH`);
      continue;
    }

    // Resolve ${VAR} placeholders from the environment or by asking.
    const vars = { PYTHON: IS_WIN ? "python" : "python3", ...process.env };
    for (const [v, question] of Object.entries(s.askFor || {})) if (!vars[v]) vars[v] = await ask(`${question}: `, "");
    let missing = [];
    const fill = (str) => str.replace(/\$\{(\w+)\}/g, (_, v) => { if (!vars[v]) missing.push(v); return vars[v] || ""; });

    const cfg = {};
    if (s.transport === "http" || s.transport === "sse") {
      cfg.type = s.transport;
      cfg.url = fill(s.url);
      for (const [h, val] of Object.entries(s.headers || {})) {
        missing = [];
        const out = fill(val);
        if (missing.length && s.optionalSecret) continue; // e.g. Context7 without a key
        (cfg.headers ||= {})[h] = out;
      }
      missing = [];
    } else {
      let command = fill(s.command);
      let cargs = (s.args || []).map(fill);
      if (IS_WIN && command === "npx") { cargs = ["/c", "npx", ...cargs]; command = "cmd"; }
      cfg.type = "stdio"; cfg.command = command; cfg.args = cargs;
    }
    if (missing.length) {
      log(`${s.name}: skipped, no value for ${missing.join(", ")}`);
      report.warn.push(`${s.name} MCP skipped: set ${missing.join(", ")} and rerun with --mcp=${s.name} --skip-files --skip-settings --skip-plugins`);
      continue;
    }

    log(`${s.name}`);
    const shownCfg = JSON.stringify(cfg).replace(/Bearer [^"]+/g, "Bearer ***");
    if (DRY) { log(`  [dry-run] claude mcp add-json --scope user ${s.name} ${shownCfg}`); nMcp++; continue; }
    const r = claude(["mcp", "add-json", "--scope", "user", s.name, JSON.stringify(cfg)], { quiet: true });
    if (r.status === 0) { log("  ok"); nMcp++; if (s.note) report.next.push(`${s.name}: ${s.note}`); }
    else if (/already exists/i.test(r.out)) { log("  already configured (left unchanged)"); nMcp++; }
    else { const last = r.out.split(/\r?\n/).filter(Boolean).pop(); log(`  failed: ${last}`); report.warn.push(`${s.name} MCP not added: ${last}`); }
  }
  report.ok.push(`MCP servers: ${nMcp} configured`);
}
rl?.close();

// ---------- summary ----------
head("Summary");
for (const s of report.ok) log(`OK    ${s}`);
for (const s of report.warn) log(`WARN  ${s}`);
for (const s of report.fail) log(`FAIL  ${s}`);
if (!DRY && fs.existsSync(BACKUP)) log(`\nBackups of changed files: ${BACKUP}`);
log("\nNext steps:");
log("  1. Restart Claude Code, then run /mcp to check the servers and sign in where asked.");
log("  2. Run /plugin to confirm the plugins are enabled.");
for (const n of [...new Set(report.next)]) log(`  - ${n}`);
if (DRY) log("\nDry run: nothing was changed.");
process.exit(report.fail.length ? 1 : 0);
