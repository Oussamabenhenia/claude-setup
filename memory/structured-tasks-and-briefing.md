---
name: structured-tasks-and-briefing
description: "User wants every reply to include a short briefing plus a structured, numbered task list of what they (or Claude) should do next."
metadata:
  node_type: memory
  pinned: true
  originSessionId: 5ab8c295-9885-43af-a91f-75aa973b34b8
  modified: 2026-09-28T11:32:08.523Z
---

The user asked to "give me structured tasks to do and a briefing always". Every substantive reply should therefore contain two parts:

1. **Briefing** — a short summary of the current situation: what was found, what was done, what was verified (and at which level), and what remains uncertain.
2. **Tasks** — a numbered list of concrete next steps, each with an owner (the user or Claude), the exact command or action where one exists, and how to check it is done. Mark steps that need the user's approval (secrets, deploys, destructive actions) explicitly.

Why: the user prefers to see status and actionable next steps at a glance rather than extract them from prose. This applies across projects (first stated while debugging the R3T app's OpenRouteService walking route).
