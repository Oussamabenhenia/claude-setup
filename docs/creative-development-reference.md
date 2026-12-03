# Creative Development Guide

Applies to premium websites, 3D and WebGL, animation, visual identity, motion design, and marketing visuals. Engineering discipline follows `engineering-workflow.md`; browser checks follow `browser-verification.md`. Status and commands below were verified on 2026-10-18 unless marked otherwise.

## Operational status

| Component | Status | Notes |
|---|---|---|
| GSAP skills (`gsap-*`, 8) | Working | Library verified with gsap 3.15.0 in a scratch project |
| Three.js | Working | three r186 rendered with WebGL2 in Opera GX |
| Design DNA | Working | `scripts` tests 9/9 (`npm test` in the skill's `scripts/`) |
| Motion Design | Installed | Guidance only; nothing to execute |
| Genjutsu (`cast`, `paint`, `bunshin`) | Working, locally patched | design-audit tests 61/61 after the POSIX-path patch; `bunshin` needs approval (cost) |
| No AI Slop | Installed | Guidance only |
| Playwright CLI 0.1.22 | Working (fallback) | Drives Opera GX over CDP; skill permissions narrowed |
| Strix skills (9) | Installed, manual-only | `disable-model-invocation: true`; engine not installed |
| Strix engine | Blocked | Needs Docker (missing) and a capable LLM |
| Open Generative AI skill | Installed, least privilege | `allowed-tools` reduced to `Read Glob Grep` |
| Open Generative AI app | Not installed | v2.0.0 installer is unsigned; see Generative media |
| Skill UI 0.1.0 | Working in local mode | Repo `C:\apps\skill-ui-repo`, no remote |

## Pick the smallest toolset

Load only the skills the task needs. Do not stack several design-quality skills on one task.

| Task | Use | Invoke |
|---|---|---|
| Keep or extract a visual identity from a URL, screenshot, or asset | Design DNA | `/design-dna` |
| Review UI for generic AI patterns before delivery | No AI Slop (catalog in its `TELLS.md`) | `/no-ai-slop` |
| Polish or animate existing UI | Genjutsu `cast` (default route) | `/genjutsu` + the request |
| New visual identity or full redesign of one product | Genjutsu `paint` | `/genjutsu paint ...` |
| Whole site built by a team of agents | Genjutsu `bunshin` (millions of tokens, hours) | only after the user approves cost and tier |
| Motion direction: timing, easing, choreography, reduced motion | Motion Design | `/motion-design` |
| GSAP implementation | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils` | `/gsap-<topic>` |
| Three.js, WebGL, GLSL, GLTF, React Three Fiber | Genjutsu's `threejs-r3f` module, plus Context7 `three.js` docs for API checks | `/genjutsu` |
| Static design audit of a project | Genjutsu design-audit script | see Verified commands |
| Browser check of the result | Playwright MCP plugin (authoritative); `playwright-cli` as fallback | see Browser verification |
| Security review of code | ECC `security-review` (authoritative) | Strix only on explicit request |
| AI image or video assets | `open-generative-ai` skill (guidance and read-only auditor) | `/open-generative-ai` |
| Manage the skill library | skills CLI and Skill UI (local mode) | see Skill library |

Name clashes: the older `gsap` and `three` skills are HyperFrames video adapters, not website guides. `stop-slop` is for prose, `no-ai-slop` is for UI. Genjutsu ships its own `ui-ux-pro-max` and `gsap` modules inside `_jutsu`; when Genjutsu runs, do not also load the global `ui-ux-pro-max`, `impeccable`, or `design-taste-frontend` unless Genjutsu calls for them (`bunshin` uses `impeccable` itself).

## Default pipeline for premium frontend work

Design DNA (identity) → No AI Slop (quality bar) → Genjutsu (creative and interaction direction) → Three.js / GSAP (implementation) → Motion Design (timing review) → Playwright (rendered result) → ECC `security-review`. Skip stages the task does not need, and say which stages ran.

- Preserve existing branding: extract it with Design DNA before changing an existing product, and ask before replacing it.
- Treat No AI Slop as a quality guideline, not a ban on any style the brief asks for.

## Project dependencies

- Install runtime libraries per project, never globally: `npm install three`, `npm install gsap`.
- Add `@react-three/fiber` and `@react-three/drei` only in React projects that need them.
- Do not add a dependency to a real project without the user's agreement.

## Rendering, motion, and accessibility checks

- Respect `prefers-reduced-motion` (`gsap.matchMedia()`), animate `transform` and `opacity`, and clean up (`useGSAP` or `gsap.context().revert()`; dispose Three.js geometries, materials, textures, and renderers).
- Cap Three.js `devicePixelRatio` at about 2, compress GLB assets, and avoid per-frame allocations.
- Check contrast, focus states, keyboard access, and mobile navigation; never trade accessibility for looks.

## Verified commands

```bash
# Genjutsu static audit (markdown, or --json); paths print as src/a.css:12 after the local patch
python -I -B ~/.claude/skills/genjutsu/_jutsu/design-audit/scripts/audit.py <project-root> --group tells
# Design DNA measurement scripts self-test
cd ~/.claude/skills/design-dna/scripts && npm test
# Open Generative AI read-only auditor (the skill text says .agent-skills/...; this is the installed path)
python -I -B ~/.claude/skills/open-generative-ai/scripts/audit-ogai.py --format json source --repo <checkout>
```

## Browser verification (Opera GX, never Chrome)

The Playwright MCP plugin is the authoritative browser layer. Per the governance rule in `CLAUDE.md`, `playwright-cli` is the optional fallback: use it when the plugin fails or the user asks for it. Both must drive Opera GX, not Chrome (`playwright-cli open` defaults to Chrome, so always attach):

```bash
# 1. Isolated headless Opera GX with a debugging port
"$LOCALAPPDATA/Programs/Opera GX/opera.exe" --remote-debugging-port=9339 --user-data-dir="<scratch>/opera-cdp-profile" --no-first-run --headless=new about:blank
# 2. Attach; Opera opens its GX Corner tab first, so select the page's tab
playwright-cli attach --cdp=http://127.0.0.1:9339 --session=opera
playwright-cli -s=opera goto http://127.0.0.1:5173/
playwright-cli -s=opera tab-list && playwright-cli -s=opera tab-select <n>
playwright-cli -s=opera resize 375 740 && playwright-cli -s=opera screenshot --filename=mobile.png
playwright-cli -s=opera console           # must report 0 errors
playwright-cli -s=opera detach            # then stop only the Opera process using that profile
```

Check 375, 768, and 1280 px widths, the console, and failed requests. Look at screenshots before claiming a page looks right. `playwright-cli` writes logs to `.playwright-cli/` in the working directory; keep that folder out of commits.

## Security and permissions

- Skills run with the agent's permissions. `allowed-tools` in a skill pre-approves tools while it is active; it never restricts them. Local least-privilege edits (originals in `~/.claude/backups/2026-10-18-creative-toolkit/`):
  - `open-generative-ai`: `Bash Read Write Edit Glob Grep` → `Read Glob Grep`.
  - `playwright-cli`: removed `Bash(npx playwright:*)` (could fetch packages and browsers); kept `Bash(playwright-cli:*)` and `Bash(npx --no-install playwright:*)`.
  - Nine Strix skills: `disable-model-invocation: true`, so they run only when invoked by name.
- Strix: pentest only targets the user owns or is authorized to test, after explicit approval of target, scope, and cost. The engine needs Docker plus an LLM. On this laptop (RTX 4060 Laptop, 8 GB VRAM, 16 GB RAM) local Ollama models are not adequate for real assessments: `qwen2.5:7b` produced valid tool calls at 16k context (~22 tok/s) but slowed to ~7 tok/s at 32k, `qwen2.5-coder:7b` returned tool calls as plain text, and `deepseek-r1:14b` ran out of GPU memory. Strix's own docs recommend far larger models.
- Never use paid credits (app.strix.ai, LLM keys, MuAPI) without approval.

## Generative media (Open Generative AI)

- Hosted generation needs a paid MuAPI key; local inference downloads multi-gigabyte models and an unverified sd.cpp binary at run time. Ask before credentials, downloads, or paid jobs.
- The v2.0.0 desktop installer is not installed: unsigned (`signAndEditExecutable: false`), uploaded by hand (no CI workflow, no attestation), Electron 33.4.11 (outdated), `webSecurity: false`, and runtime downloads without checksum checks. Building from source gives provenance, not safety: it is still unsigned and runs thousands of dependency install scripts. Safest route if ever needed: the web build in Docker, bound to `127.0.0.1`, after Docker is approved.

## Skill library

- List: `DISABLE_TELEMETRY=1 npx -y skills@1.7.2 ls -g -a claude-code`. Update (not yet run; review upstream diffs first): `DISABLE_TELEMETRY=1 npx -y skills@latest update -g`. Updates overwrite local patches; re-apply those listed in each skill's `LOCAL-PATCHES.md` (Genjutsu, `open-generative-ai`, `playwright-cli`, nine Strix skills).
- Playwright CLI: `npm install -g @playwright/cli@latest`, then `playwright-cli install --skills -g`, then re-apply its `LOCAL-PATCHES.md`.
- Skill UI, local mode (config `~/.skill-ui/config.json`, repo `C:\apps\skill-ui-repo`, no remote): `skill-ui validate <skill-dir>`, `skill-ui list --json`, `skill-ui read <name> --json`, `skill-ui doctor --json`, `skill-ui download <name>` (writes only to `C:\apps\skill-ui-repo\.install-sandbox`). `doctor` reports `ok: false` because the team-publishing files (marketplace manifests, trigger evals, Skills Hub catalog) do not exist; that is expected locally. `config get` and `auth status` read `gh auth token` (redacted). Never run `upload`, `update` without `--dry-run`, `mirror`, or `remote` without approval: they contact GitHub.
- Skill UI's validator is stricter than Claude Code (description ≤ 1024 characters, frontmatter required, name equals folder). On 2026-10-18 it accepted 239 of 313 folders in `~/.claude/skills`; the 74 it rejects still load in Claude Code.
