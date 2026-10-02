---
name: respect-parallel-sessions
description: "The user often runs several Claude sessions on the same repo; deploys and migrations must not ship or touch another session's unfinished work."
metadata:
  node_type: memory
  pinned: false
  originSessionId: 3f029122-b0ec-44eb-805c-3c5a128abd0f
  modified: 2026-09-28T11:43:58.412Z
---

The user frequently runs more than one Claude Code session on the same repository at the same time (for example on the R3T app). They asked that work be done "respecting other sessions".

In practice this means: before deploying, pushing migrations, or committing, check `git status` for changes that this session did not make. Never deploy the shared working tree when it contains another session's uncommitted edits; instead deploy from a clean `git worktree` of HEAD plus only this session's files. Apply only this session's database migrations (for Supabase, push from a temporary folder that excludes the other session's migration files). Never revert, commit, or delete files another session created.

Why: a production deploy or migration from the shared tree would ship half-finished work from a parallel session, and editing its files would collide with it.
