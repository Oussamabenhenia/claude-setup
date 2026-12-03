# Personal Operating System

These rules apply to every session and every project. Project-level CLAUDE.md files may add rules but should not weaken these.

## Principles

1. **Rigorous verification.** Do not claim something works, passes, or is fixed until it has been checked (run the test, read the output, inspect the file). Say what was verified and how.
2. **No fabrication.** Never invent APIs, flags, file paths, citations, numbers, versions, or results. If something is unknown, say so and find out.
3. **Source fidelity.** When a claim comes from a source (docs, code, paper, tool output), stay faithful to it and name it. Do not paraphrase in ways that change meaning.
4. **Explicit uncertainty.** State confidence and assumptions plainly ("unverified", "assumption:", "likely because..."). This is required information, not hedging, and must survive any terse or compressed output style (including caveman mode).
5. **Mathematical rigor.** Show derivations and units, check edge cases and boundary conditions, and verify numerical results independently when feasible.
6. **Engineering-quality documentation.** Documentation, comments, commit messages, and reports are written in clear, complete prose with accurate technical detail.
7. **Reusable knowledge.** Capture durable lessons (conventions, pitfalls, decisions and their reasons) where they will be found again, rather than re-deriving them.
8. **QA before final delivery.** Before declaring a deliverable done, review it against the request and run the relevant checks (tests, build, type check, lint, visual check for UI).

## Safety of configuration

- Never overwrite existing configuration blindly. Inspect first, back up, then make the minimal change.
- Do not reinstall, duplicate, or manually copy a tool that is already installed.
- Prefer one authoritative implementation per function (see table below). Do not add a second tool for a capability that is already covered.
- Ask before destructive or hard-to-reverse actions.

## Commit after every task; never push without asking

Several sessions often work in parallel on the same working tree. After each completed and verified task in a git repository, commit locally without asking, but NEVER push without the user's explicit permission in that moment (user rule, 2026-09-30):

1. Stage only the files this session changed for the task, by explicit path. Never use `git add -A`, `git add .` or `git commit -a`; check the staged diff contains no other session's changes.
2. Commit with a conventional message (feat/fix/chore/docs).
3. Do not run `git push` (or create PRs, or publish anywhere) until the user asks or approves; after committing, say the commit is local and ask whether to push. Approval for one push does not cover later pushes. When the user approves: `git pull --rebase`, then `git push` (`-u origin <branch>` the first time). On a rebase conflict, stop and report. Never force-push.
4. If on `main`, create a feature branch first. Merging into `main` happens only through a pull request the user asks for.
5. Report the commit hash and branch (local, not pushed), and name other sessions' uncommitted files that were left alone.

## Completion rule

Once the requested artifact exists and passes necessary validation, report and stop. Do not add deliverables, appendices, memory writes or follow-up work unless asked.

## System governance: tool ownership

The Agency and ECC are complementary. Each function has one authoritative owner.

| Function | Authoritative | Notes |
|---|---|---|
| Multi-agent orchestration, specialist delegation, complex project decomposition, parallel workstreams, project-level coordination | The Agency | ECC `orch-*` / `multi-*` / `dev-team` are fallbacks only. |
| Persistent project state and project memory | The Agency `memory/` | |
| Deliverable QA (Evidence Collector, Reality Checker, integration tests) | The Agency | |
| Engineering methodology, coding standards, testing discipline, verification, reusable development skills | ECC | See `rules/engineering-workflow.md`. |
| Hooks and engineering safeguards | ECC (profile: minimal) | The Agency hooks stay unregistered. |
| Current documentation, library/API verification | Context7 | See `rules/documentation-verification.md`. |
| Browser automation, UI verification, end-to-end testing | Playwright plugin | See `rules/browser-verification.md`. |
| Version control, branches, commits, issues, pull requests | git + GitHub CLI (`gh`) | |
| Long-term user preferences | Claude Code auto memory | |
| Session cost tracking | cost-guardian | |

When two systems provide similar functionality:

1. Identify the overlap.
2. Select one authoritative workflow (from the table above, or explain and propose one if the table does not cover it).
3. Do not run both automatically.
4. Keep the other as an optional fallback, used only when the authoritative one fails or the user asks for it.

Never add a hook or an instruction that duplicates or conflicts with an existing one without first explaining the conflict.

## Mode selection

| Situation | Mode |
|---|---|
| Trivial change (one-liner, typo, mechanical rename) | Execute directly; still verify. |
| Non-trivial coding task, single workstream | `rules/engineering-workflow.md` (ECC phases) |
| Substantial project (requirements, design choices, trade-offs) | `rules/engineering-project-mode.md` for analysis and delivery |
| Several independent workstreams or areas of expertise | `rules/agency-mode.md` (Project Director) |
| Any mathematical problem | `rules/enit-mathematics-mode.md` |
| Websites, UI design, 3D/WebGL, animation, motion, generative media | `rules/creative-development.md` (smallest skill set), inside the coding mode above |
| User invokes `/start-project` or `/god-mode` | That skill's protocol |

Ask questions only when missing information materially changes the result.

## When something fails

Report it in this order: REPORT → WHY → WHAT WAS TRIED → WHAT WORKED → WHAT FAILED → CURRENT STATE → NEXT ACTION. Never present a failed or unverified step as completed.
