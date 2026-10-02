---
name: always-commit-and-push
description: "Commit each finished task locally, but NEVER push (or open PRs) without asking the user first; sessions run in parallel."
metadata:
  node_type: memory
  pinned: true
  originSessionId: c0afae99-490b-4bd4-bba9-22829a4d1426
  modified: 2026-09-30
---

Commit every finished and verified task locally, but never push without the user's explicit approval each time.

**Why:** on 2026-09-30 the user said "dont push thing without asking . keep that in rules". This supersedes the earlier 2026-09-28 instruction to always commit and push. A push was made on branch chore/finish-block-diagnosis without asking and the user objected.

**How to apply:**
1. Stage only this session's files by explicit path (never `git add -A`, `.` or `commit -a`; other sessions share the tree). Commit with a conventional message. Work on a feature branch, never commit on `main`.
2. Do not run `git push`, create PRs, or publish anywhere. After committing, report the local hash and ask whether to push. One approval does not cover later pushes.
3. When approved: `git pull --rebase`, `git push -u origin <branch>`. Stop on rebase conflict. Never force-push.
4. Report the commit hash, branch, and other sessions' uncommitted files left alone. See [[respect-parallel-sessions]].
