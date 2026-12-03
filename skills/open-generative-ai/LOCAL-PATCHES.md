# Local patches (not upstream)

2026-10-18, least privilege: `allowed-tools` changed from `Bash Read Write Edit Glob Grep` to `Read Glob Grep`.

Why: `allowed-tools` pre-approves tools while the skill is active; it does not restrict them. The blanket grant let this skill run `npm run setup` (submodule clones plus dependency install scripts), `npm run electron:dev`, or a LAN-exposed Wan2GP server without a permission prompt. Bash, Write and Edit still work; they now go through the normal permission settings.

Note: the skill's commands use the path `.agent-skills/open-generative-ai/scripts/audit-ogai.py` from its source repository. In this install the script is `~/.claude/skills/open-generative-ai/scripts/audit-ogai.py`.

Original file: `~/.claude/backups/2026-10-18-creative-toolkit/open-generative-ai.SKILL.md.orig`. `npx skills update -g` restores the upstream file, so re-apply this change after an update.
