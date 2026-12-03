#!/usr/bin/env node
// Author: Oussama Ben Henia — 2026
// export.mjs: refresh this repository from the maintainer's Claude Code config.
//
// Run from the repository root:   node export.mjs [--dry-run]
//
// What it does:
//   1. Mirrors the shareable folders of the config directory (CLAUDE_CONFIG_DIR,
//      or ~/.claude) into the repository: each folder below is replaced, so a
//      skill deleted locally also disappears here. Symbolic links are followed.
//   2. Leaves out everything personal, generated or not redistributable
//      (see EXCLUDE): auto memory, history, credentials, identity hooks,
//      claude.ai-synced Anthropic skills, node_modules, trash.
//   3. Refreshes setup/plugins.json from settings.json (enabled plugins and
//      their marketplaces). The MCP list and the settings template stay
//      hand-curated, because they need secrets removed by a person.
//   4. Writes docs/INVENTORY.md (every skill, agent and rule with its summary).
//   5. Scans the exported files for secrets and personal identifiers and stops
//      with a non-zero exit code if it finds any, so nothing leaks into a commit.
//
// It never runs git. Review `git status` and commit yourself.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const REPO = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
const DRY = process.argv.includes("--dry-run");

// Folders and files copied from the config directory.
const DIRS = ["agents", "skills", "rules", "runbooks", "hooks", "core", "docs", "design-system", "scripts", "profiles"];
const FILES = ["CLAUDE.md"];

// Path fragments (relative, forward slashes) never exported.
const EXCLUDE = [
  /(^|\/)node_modules(\/|$)/,
  /(^|\/)\.trash(\/|$)/,
  /(^|\/)__pycache__(\/|$)/,
  /^skills\/synced(\/|$)/,         // Anthropic skills synced from claude.ai: proprietary licence
  /^skills\/learned(\/|$)/,        // personal learned notes
  /^hooks\/credit[^/]*$/,          // commit-credit hooks and identity file: personal
  /\.(log|bak|pyc)$/,
  /(^|\/)\.env(\..*)?$/,
  /(^|\/)\.DS_Store$/,
];

// Personal identifiers that must not appear in exported files: the git
// user.name and user.email of the maintainer, plus any words given in
// EXPORT_PERSONAL="word1,word2". Home-folder paths are checked separately
// (HOME_RE), because the bare OS user name can be an ordinary word.
const gitCfg = (k) => {
  try { return execFileSync("git", ["config", "--get", k], { encoding: "utf8" }).trim(); } catch { return ""; }
};
const PERSONAL = [
  ...gitCfg("user.name").split(/\s+/),
  gitCfg("user.email"),
  ...(process.env.EXPORT_PERSONAL || "").split(","),
].map((s) => s.trim()).filter((s) => s.length >= 4);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const HOME_RE = new RegExp(`(Users|home)[\\\\/]+${esc(os.userInfo().username)}\\b`, "i");

const SECRET_RE = /(sk-ant-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{32,}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{30,}|xox[bp]-[0-9]{6,}-|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ctx7sk[-_]?[A-Za-z0-9]{10,}|sbp_[a-f0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJhbGciOiJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{30,})/;
// Personal-provider email addresses, except obvious placeholders (user@, you@, example@...).
const EMAIL_RE = /\b(?!(?:user|you|your|name|me|example|someone|test|john|jane)@)[A-Za-z0-9._%+-]+@(gmail|outlook|hotmail|yahoo|icloud|proton)\.[a-z.]+/i;

const rel = (p, base) => path.relative(base, p).split(path.sep).join("/");
const excluded = (r) => EXCLUDE.some((re) => re.test(r));

let copied = 0;
function copyTree(from, to, base) {
  let st;
  try { st = fs.statSync(from); } catch { return; } // broken link: skip
  const r = rel(from, base);
  if (r && excluded(r)) return;
  if (st.isDirectory()) {
    if (!DRY) fs.mkdirSync(to, { recursive: true });
    for (const name of fs.readdirSync(from)) copyTree(path.join(from, name), path.join(to, name), base);
  } else if (st.isFile()) {
    if (!DRY) fs.copyFileSync(from, to);
    copied++;
  }
}

// 1. Mirror folders and files.
for (const d of DIRS) {
  const from = path.join(SRC, d);
  if (!fs.existsSync(from)) { console.log(`skip  ${d}/ (not in ${SRC})`); continue; }
  const to = path.join(REPO, d);
  if (!DRY) fs.rmSync(to, { recursive: true, force: true });
  copyTree(from, to, SRC);
  console.log(`copy  ${d}/`);
}
for (const f of FILES) {
  const from = path.join(SRC, f);
  if (fs.existsSync(from)) { if (!DRY) fs.copyFileSync(from, path.join(REPO, f)); copied++; console.log(`copy  ${f}`); }
}

// 3. Refresh setup/plugins.json from settings.json.
try {
  const s = JSON.parse(fs.readFileSync(path.join(SRC, "settings.json"), "utf8"));
  const plugins = Object.entries(s.enabledPlugins || {}).filter(([, on]) => on).map(([id]) => id);
  const mk = Object.entries(s.extraKnownMarketplaces || {}).map(([name, v]) => ({
    name,
    source: v.source?.repo || v.source?.url || v.source?.path,
  }));
  const used = new Set(plugins.map((p) => p.split("@")[1]));
  if (used.has("claude-plugins-official") && !mk.some((m) => m.name === "claude-plugins-official")) {
    mk.unshift({ name: "claude-plugins-official", source: "anthropics/claude-plugins-official" });
  }
  const out = {
    $comment: "Plugin marketplaces and plugins that install.mjs adds with the claude CLI. export.mjs refreshes this file from the maintainer's settings.json.",
    marketplaces: mk.filter((m) => used.has(m.name)),
    plugins,
  };
  if (!DRY) fs.writeFileSync(path.join(REPO, "setup", "plugins.json"), JSON.stringify(out, null, 2) + "\n");
  console.log(`write setup/plugins.json (${plugins.length} plugins)`);
} catch (e) {
  console.log(`warn  could not refresh setup/plugins.json: ${e.message}`);
}

// 4. Inventory.
function frontmatter(file) {
  try {
    const t = fs.readFileSync(file, "utf8");
    const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = m ? m[1] : "";
    const get = (k) => {
      const mm = fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"));
      if (!mm) return "";
      let v = mm[1].trim();
      if (v === ">" || v === "|" || v === ">-" || v === "|-") {
        const after = fm.slice(fm.indexOf(mm[0]) + mm[0].length).split(/\r?\n/);
        v = after.filter((l) => /^\s+\S/.test(l)).map((l) => l.trim()).join(" ");
      }
      return v.replace(/^["']|["']$/g, "");
    };
    return { name: get("name"), description: get("description") };
  } catch { return { name: "", description: "" }; }
}
const short = (s) => (s.length > 160 ? s.slice(0, 157).trimEnd() + "..." : s).replace(/\|/g, "\\|");
const lines = ["# Inventory", "", "Generated by `node export.mjs`. Do not edit by hand.", ""];
const skillsDir = path.join(REPO, "skills");
const skills = fs.existsSync(skillsDir) ? fs.readdirSync(skillsDir).filter((d) => fs.existsSync(path.join(skillsDir, d, "SKILL.md"))).sort() : [];
lines.push(`## Skills (${skills.length})`, "", "| Skill | What it does |", "|---|---|");
for (const d of skills) lines.push(`| \`${d}\` | ${short(frontmatter(path.join(skillsDir, d, "SKILL.md")).description)} |`);
const agentFiles = [];
(function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const n of fs.readdirSync(dir)) {
    const p = path.join(dir, n);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (n.endsWith(".md") && dir !== path.join(REPO, "agents")) agentFiles.push(p);
  }
})(path.join(REPO, "agents"));
agentFiles.sort();
lines.push("", `## Agents (${agentFiles.length})`, "", "| Agent | Folder | What it does |", "|---|---|---|");
for (const f of agentFiles) {
  const fm = frontmatter(f);
  lines.push(`| ${fm.name || path.basename(f, ".md")} | ${rel(path.dirname(f), path.join(REPO, "agents"))} | ${short(fm.description)} |`);
}
const rulesDir = path.join(REPO, "rules");
const rules = fs.existsSync(rulesDir) ? fs.readdirSync(rulesDir).filter((f) => f.endsWith(".md")).sort() : [];
lines.push("", `## Rules (${rules.length})`, "");
for (const f of rules) {
  const h = (fs.readFileSync(path.join(rulesDir, f), "utf8").match(/^#\s+(.+)$/m) || [, ""])[1];
  lines.push(`- \`rules/${f}\`: ${h}`);
}
if (!DRY) { fs.mkdirSync(path.join(REPO, "docs"), { recursive: true }); fs.writeFileSync(path.join(REPO, "docs", "INVENTORY.md"), lines.join("\n") + "\n"); }
console.log(`write docs/INVENTORY.md (${skills.length} skills, ${agentFiles.length} agents, ${rules.length} rules)`);

// 5. Leak scan over everything that will be committed.
const findings = [];
for (const root of [...DIRS, ...FILES, "setup"]) {
  const p = path.join(REPO, root);
  (function scan(q) {
    if (!fs.existsSync(q)) return;
    const st = fs.statSync(q);
    if (st.isDirectory()) { for (const n of fs.readdirSync(q)) scan(path.join(q, n)); return; }
    if (st.size > 2_000_000) return;
    const buf = fs.readFileSync(q);
    if (buf.includes(0)) return; // binary file
    const t = buf.toString("utf8");
    const r = rel(q, REPO);
    const sm = t.match(SECRET_RE);
    if (sm) findings.push(`${r}: possible secret "${sm[0].slice(0, 12)}..."`);
    if (EMAIL_RE.test(t)) findings.push(`${r}: personal email address`);
    if (HOME_RE.test(t)) findings.push(`${r}: contains a path inside your home folder`);
    for (const word of PERSONAL) {
      if (new RegExp(`\\b${esc(word)}\\b`, "i").test(t)) findings.push(`${r}: contains personal identifier "${word}"`);
    }
  })(p);
}

console.log(`\n${DRY ? "would copy" : "copied"} ${copied} files from ${SRC}`);
if (findings.length) {
  console.log(`\nLEAK SCAN FAILED (${findings.length}). Fix or exclude these before committing:`);
  for (const f of findings.slice(0, 100)) console.log("  " + f);
  process.exit(1);
}
console.log("Leak scan passed. Review `git status`, then commit.");
