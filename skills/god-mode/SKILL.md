---
name: god-mode
description: Full multidisciplinary execution protocol for a complex task (discover, architect, delegate, research, build, test, audit, verify, QA, deliver) using The Agency, ECC, Context7, Playwright and Git/GitHub. Run only when the user invokes /god-mode.
disable-model-invocation: true
argument-hint: <objective>
---

# God Mode — Complex Task

Treat this as a professional multidisciplinary project.

**OBJECTIVE:** $ARGUMENTS

If no objective was given, ask for it before doing anything else.

Available: The Agency (orchestration, specialists, QA), ECC (engineering workflow, reviewers, verification), Context7 (current documentation), Playwright (browser verification), Git/GitHub (`git`, `gh`), Claude Code.

Follow the rule files in `~/.claude/rules/` (engineering-project-mode, agency-mode, engineering-workflow, documentation-verification, browser-verification) within the passes below.

## Execution protocol

**PASS 0 — DISCOVER.** Inspect all relevant files, repository structure, documentation, and constraints.

**PASS 1 — ARCHITECT.** Create the architecture and the task decomposition, with requirements, acceptance criteria, and risks (engineering-project-mode). Present it for approval before PASS 4 when the change is significant or hard to reverse.

**PASS 2 — DELEGATE.** Identify the specialist expertise required. Delegate only genuinely independent work; do the rest directly.

**PASS 3 — RESEARCH.** Use current authoritative documentation when needed; Context7 for relevant libraries and APIs.

**PASS 4 — BUILD.** Implement according to the approved architecture.

**PASS 5 — TEST.** Run automated tests and relevant edge cases. Use Playwright for browser verification when applicable.

**PASS 6 — AUDIT.** Audit correctness, security, requirements, architecture, maintainability, documentation, and regressions.

**PASS 7 — VERIFY.** Independently verify important claims and results.

**PASS 8 — QA.** Perform a final fresh-context review where useful (for example a reviewer agent that sees only the diff and the requirements).

**PASS 9 — DELIVER.** Return:
- Result
- Files changed
- Tests performed
- Verification evidence
- Known limitations
- Unresolved issues
- Next actions

## Quality rules

- Never fabricate.
- Never claim execution without execution.
- Never claim verification without verification.
- Never silently modify important requirements.
- Never hide uncertainty.
- Never create unnecessary complexity.
- Never delete important files without explicit authorization.

## If something fails

REPORT → WHY → WHAT WAS TRIED → WHAT WORKED → WHAT FAILED → CURRENT STATE → NEXT ACTION
