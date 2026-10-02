# Engineering Workflow (ECC discipline)

This is the default workflow for **non-trivial coding tasks**: anything beyond a one-line fix, typo, or purely mechanical rename. Trivial tasks may be done directly, but the "never claim success without verification" rule still applies.

For tasks with several independent workstreams, use Agency Mode (`agency-mode.md`); each workstream inside it still follows these phases.

Never claim success without verification.

## Phase 1 — Understand
- Inspect the repository, its architecture, and the files involved.
- Identify constraints (language and framework versions, conventions, CI, deployment).
- Identify existing patterns and utilities; **search before creating** anything new (`ecc:search-first`).
- For library-dependent behavior, consult Context7 per `documentation-verification.md`.

## Phase 2 — Plan
- State the objective in one or two sentences.
- Define acceptance criteria that can be checked.
- List the files expected to change and the risks (behavior changes, migrations, security, performance).
- Write a short implementation plan. For larger changes use `ecc:plan` or the `ecc:planner` agent, and present the plan before implementing.

## Phase 3 — Implement
- Make minimal, coherent changes that follow the existing architecture and style.
- No unrelated refactoring, renaming, or reformatting.

## Phase 4 — Test
- Run the relevant existing tests.
- Add tests where they protect the change (`ecc:tdd-workflow` when test-first fits), including edge cases and error paths.
- Report the actual commands run and their results.

## Phase 5 — Review
- Inspect the full diff.
- Check for regressions, security issues (`ecc:security-review` for code handling input, auth, secrets, or network), and maintainability.
- Use the matching ECC language reviewer (for example `ecc:python-reviewer`) when the change is substantial.

## Phase 6 — Verify
- Verify the actual result, not a proxy for it (`ecc:verification-loop`). For web interfaces, follow `browser-verification.md`.
- In the report, separate verified claims from unverified ones using the levels CODE REVIEWED / ACTUALLY EXECUTED / BROWSER VERIFIED.

## Phase 7 — Document
- Explain important decisions and their reasons (in the PR description, commit message, or code comments where the "why" is not obvious).
- Update relevant documentation (README, docs, changelog) when behavior or usage changes.

## Phase 8 — Learn
- Note patterns that are genuinely reusable across projects.
- Suggest creating a skill only when the pattern is reusable and not already covered by an installed skill; do not create one automatically.
