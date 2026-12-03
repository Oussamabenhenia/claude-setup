# claude-setup

A complete, shareable Claude Code setup: operating rules, 315 skills, 82 agents (The Agency), runbooks, hooks, 8 plugins and a set of MCP servers, with a cross-platform installer. Clone it, run one command, and your Claude Code works the same way as the rest of the team.

The full list of skills, agents and rules is in [docs/INVENTORY.md](docs/INVENTORY.md).

## What gets installed

| Part | Where it goes | What it does |
|---|---|---|
| `CLAUDE.md` | `~/.claude/CLAUDE.md` | The operating rules loaded in every session: verification, no fabrication, git discipline, which tool owns which job, which mode to use for which task. |
| `rules/` (8) | `~/.claude/rules/` | The modes `CLAUDE.md` points to: engineering workflow, engineering project mode, Agency mode, browser verification, documentation verification (Context7), creative development, mathematics mode. |
| `skills/` (315) | `~/.claude/skills/` | Slash-command skills: GSAP, Three.js, HyperFrames video, design (Impeccable, design-dna, no-ai-slop), security testing, documents, Cloudflare, Supabase and many more. |
| `agents/` (82), `core/`, `runbooks/` | `~/.claude/...` | The Agency: Project Director, Coord and Executor agents plus specialists (engineering, testing, design, marketing...) and the protocols they follow. |
| `hooks/` | `~/.claude/hooks/` | Hook scripts. Only two are registered by default (see [Hooks](#hooks)); the others are available but off, as `CLAUDE.md` requires. |
| `docs/`, `design-system/`, `scripts/`, `profiles/` | `~/.claude/...` | Creative-development reference, brand token system, Agency memory tools, and two settings profiles. |
| Plugins (8) | installed with `claude plugin install` | ECC (engineering methodology), Playwright (browser testing), context-mode (keeps large output out of context), caveman (terse replies), cost-guardian (cost tracking), security-sweep, watch (watch videos), brag. |
| MCP servers | added with `claude mcp add-json --scope user` | Context7 always; openscreen, higgsfield, codesight, graphify, whatsapp and motionsites if you choose them. |
| `setup/settings.template.json` | merged into `~/.claude/settings.json` | Model and effort defaults, plugin list, ECC hook profile, hook registrations. |

## Prerequisites

Required:

- [Claude Code](https://docs.claude.com/en/docs/claude-code/setup), signed in.
- Node.js 18 or newer.
- Git.
- Windows only: Git for Windows, so that `bash` exists for the shell hooks.

Recommended: GitHub CLI (`gh`), Python 3, `ffmpeg`, `yt-dlp` and `jq`. The installer lists what is missing and what needs it.

## Install

```bash
git clone https://github.com/Oussamabenhenia/claude-setup.git
cd claude-setup
node install.mjs --dry-run   # optional: see every action first, nothing changes
node install.mjs             # install; asks about each optional MCP server
```

Then restart Claude Code and run `/mcp` and `/plugin` to check that everything is connected.

### Installer options

| Option | Effect |
|---|---|
| `--dry-run` | Print every action without changing anything. |
| `--yes` | No questions. Installs the core MCP server (Context7) only. |
| `--mcp=all` | Also install every optional MCP server. |
| `--mcp=openscreen,codesight` | Core plus the named optional servers. |
| `--mcp=none` | No MCP servers. |
| `--skip-files`, `--skip-settings`, `--skip-plugins`, `--skip-mcp` | Skip one step, for example to add one MCP server later. |
| `--no-redirect-hook` | Do not register the file-redirect hook (see [Hooks](#hooks)). |

To install into a different config directory, set `CLAUDE_CONFIG_DIR` first. Claude Code reads the same variable.

### What the installer does to your existing setup

- It copies every file of this repository into your config directory. Files you have that the repository does not contain are left alone.
- Before it overwrites a file that differs, it copies the old version to `~/.claude/backups/claude-setup-<timestamp>/`. To undo, copy the files back from there.
- It merges `settings.json` instead of replacing it. Values you already set (for example your model) are kept. Missing keys, plugins and hooks are added.
- It never adds a server whose name you already use, and never changes one.
- It runs again safely: a second run reports everything as unchanged or already installed.

### Secrets and sign-ins

No key or token is stored in this repository. Each person uses their own accounts:

| Server | What you need |
|---|---|
| Context7 | Nothing (rate-limited by IP). For a higher limit, create a key at [context7.com](https://context7.com) and run `CONTEXT7_API_KEY=<key> node install.mjs` (PowerShell: `$env:CONTEXT7_API_KEY="<key>"; node install.mjs`). |
| higgsfield | Run `/mcp` in Claude Code and sign in with your own Higgsfield account. Generation can use paid credits. |
| openscreen | The OpenScreen desktop app, with `openscreen` on PATH. The installer skips the server otherwise. |
| graphify | `python -m pip install graphifyy`, and a `graph.json` built with the `/graphify` skill. The installer asks for its path (or reads `GRAPHIFY_GRAPH`). |
| whatsapp | Scan the QR code it shows on first use with your own phone. It can read your chats, so install it only if you want that. |
| codesight, motionsites | Nothing. |

Claude Docs and other claude.ai connectors come with your own claude.ai account, not from this repository.

## How it works

`CLAUDE.md` is the entry point. It sets eight principles (verify before claiming, never invent APIs or results, state uncertainty, and so on) and a mode table that tells Claude which rule file to follow:

| Situation | Mode |
|---|---|
| Trivial change | Do it directly, still verify. |
| Non-trivial coding task | `rules/engineering-workflow.md`: understand, plan, implement, test, review, verify, document, learn. |
| Substantial project | `rules/engineering-project-mode.md`: requirements, risks and options before building. |
| Several independent workstreams | `rules/agency-mode.md`: Claude acts as Project Director and delegates to Agency agents. |
| Any mathematics | `rules/enit-mathematics-mode.md`: rigorous, step-by-step proofs with a verification audit. |
| Websites, 3D, animation, media | `rules/creative-development.md`, with `docs/creative-development-reference.md`. |

Each job has one owner, so two tools never fight over it: The Agency for orchestration and QA, ECC for engineering discipline and hooks, Context7 for documentation, Playwright for browser checks, git and `gh` for version control, cost-guardian for cost tracking.

Git rules from `CLAUDE.md`: Claude commits locally after each verified task, stages files by explicit path, works on a feature branch, and never pushes or opens a pull request without asking you first.

### Hooks

Two hooks are registered in `settings.json`:

- `context-mode-cache-heal.mjs` (SessionStart) repairs the context-mode plugin's cache paths after a Claude Code auto-update breaks them.
- `redirect-new-files.mjs` (PreToolUse on Write) puts new files that belong to no project into `~/Desktop/Claude_Files/`, so stray files do not land on the Desktop or in the home folder. Files inside a git repository or an existing project folder stay where they are. Install with `--no-redirect-hook` if you do not want this, or delete its entry from `settings.json` later.

ECC registers its own hooks through its plugin, with the `minimal` profile.

### Things to know

- **Terse replies.** The caveman plugin makes Claude answer tersely. Say "normal mode" or "stop caveman" to turn it off for a session.
- **Browser checks use Opera GX.** `rules/creative-development.md` says to run browser checks in Opera GX, not Chrome. If you do not use Opera GX, edit that line in `~/.claude/rules/creative-development.md`.
- **Model.** The default model is `opus` with high effort. A model you already set is kept.
- **Paid tools.** The rules forbid spending paid credits (higgsfield, MuAPI and similar) without your approval.

## Update

```bash
cd claude-setup
git pull
node install.mjs
```

Your changed files are backed up before they are replaced.

## For the maintainer: refresh this repository

```bash
node export.mjs --dry-run   # list what would be copied
node export.mjs             # mirror ~/.claude into the repository
git status                  # review, then commit
```

`export.mjs` mirrors the shareable folders, refreshes `setup/plugins.json` from your `settings.json`, regenerates `docs/INVENTORY.md`, and scans the result. It stops with an error if it finds a key, a personal email address, a path inside your home folder, or your git name or email. Set `EXPORT_PERSONAL="word1,word2"` to add more words to the scan. The MCP list (`setup/mcp-servers.json`) and the settings template are kept by hand, because a person must strip secrets from them.

### Deliberately not included

| Left out | Why |
|---|---|
| Auto memory, `projects/`, history, sessions, credentials | Personal and private. |
| `hooks/credit-*` and `credit.conf` | They sign commits and new files with the maintainer's name. |
| `skills/synced/` | Anthropic skills synced from claude.ai (docx, pdf, pptx, xlsx...). Their licence does not allow redistribution, and everyone with a claude.ai account gets them automatically. |
| `node_modules/` | Installed per machine (see the design-dna hint the installer prints). |
| Project-scoped MCP servers | They belong to one project and its credentials. |

## Licences

Plugins are installed from their own upstream repositories. Third-party skills in `skills/` keep the licence their authors gave them (MIT, Apache-2.0, MPL-2.0 and others, stated in each skill's `SKILL.md` or licence file); check it before reusing a skill outside Claude Code.
