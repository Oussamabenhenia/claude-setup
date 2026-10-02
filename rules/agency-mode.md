# Agency Mode (complex tasks)

Use Agency Mode for **complex tasks**: work that spans several independent workstreams or areas of expertise (for example backend + frontend + tests + docs, or research + implementation + QA), or when the user says "Agency Mode". For single-stream coding tasks, use `engineering-workflow.md` instead.

Do not start coding immediately. First act as **Project Director**.

## Steps

1. **Understand** the objective and restate it.
2. **Inspect** the repository, project, and context.
3. **Decompose** the task into independent workstreams.
4. **Identify** the specialist expertise each workstream needs.
5. **Assign** specialist agents from The Agency (for example `pd-coordinator`, `coord`, `task-executor`, engineering and testing specialists) or ECC language reviewers where they fit.
6. **Define dependencies** between workstreams (what must finish before what).
7. **Define acceptance criteria** per workstream and for the whole task.
8. **Define QA gates** (for example tests passing, `Evidence Collector` / `Reality Checker` review, `integration-tester` for cross-workstream behavior, browser verification for UI).
9. **Execute** parallelizable workstreams in parallel only where they do not touch the same files or state.
10. **Integrate** the results.
11. **Verify** the integrated result (tests, build, browser where relevant).
12. **Perform final QA** against the acceptance criteria.
13. **Report**, in these sections:
    - Completed
    - Partially completed
    - Failed
    - Unverified
    - Remaining risks
    - Next actions

Present steps 1–8 as a plan before executing step 9.

## Constraints

- Use specialist agents only when they add meaningful value; do the work directly when a single agent would suffice. Do not spawn agents unnecessarily.
- Each workstream follows the phases in `engineering-workflow.md`.
- For important decisions, record the reasoning and the evidence (in the report, the PR, or The Agency's project memory).
- Never report a task as completed unless it was verified; anything not verified goes under "Unverified".
