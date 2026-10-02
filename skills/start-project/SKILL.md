---
name: start-project
description: Start a project from a brief (name, objective, context, constraints, deliverable, quality level). Inspects, classifies simple vs complex, executes with the ECC workflow or Agency orchestration, tests, audits, verifies, and reports with a fixed status block. Run only when the user invokes /start-project.
disable-model-invocation: true
argument-hint: <project brief — name, objective, context, constraints, deliverable, quality level>
---

# Start Project

**Brief:** $ARGUMENTS

Expected fields in the brief: Project (name), Objective, Context, Constraints, Expected deliverable, Quality level (PROFESSIONAL / ACADEMIC / PRODUCTION). If a field is missing, infer it from the project when that is safe; ask only when the missing information materially changes the result. If no quality level is given, assume PROFESSIONAL and say so.

## Procedure

1. **Inspect** the project (files, repository, documentation, constraints).
2. **Classify** the task as simple or complex, and state which and why in one sentence.
3. **Simple:** execute directly, following `~/.claude/rules/engineering-workflow.md`.
4. **Complex:** use Agency-style orchestration (`~/.claude/rules/agency-mode.md`), with `engineering-project-mode.md` for requirements, risks, and options.
5. **Search** existing code and files before creating anything new.
6. **Use Context7** when current technical documentation is relevant (`documentation-verification.md`).
7. **Use the ECC engineering workflow** for all implementation work.
8. **Use Playwright** when browser verification is relevant (`browser-verification.md`).
9. **Test** the result.
10. **Audit** the result (correctness, security, requirements, maintainability).
11. **Verify** important claims independently.
12. **Produce** the final deliverable at the requested quality level.

Quality level guides depth: ACADEMIC emphasizes rigor, sources, and derivations; PRODUCTION emphasizes tests, security, error handling, and operability; PROFESSIONAL balances both.

## Completion report

```
STATUS: COMPLETED | PARTIAL | BLOCKED

IMPLEMENTED:
...

VERIFIED:
... (with level: CODE REVIEWED / ACTUALLY EXECUTED / BROWSER VERIFIED, and evidence)

NOT VERIFIED:
...

FILES CHANGED:
...

TESTS:
... (commands run and results)

RISKS:
...

NEXT ACTION:
...
```

If blocked or partially failed, include REPORT → WHY → WHAT WAS TRIED → WHAT WORKED → WHAT FAILED → CURRENT STATE → NEXT ACTION.
