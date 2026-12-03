# Local patches (not upstream)

2026-10-18: added `disable-model-invocation: true` to the frontmatter. Claude no longer loads this skill on its own; invoke it explicitly with `/fix-security-vulnerabilities-with-strix`.

Why: the user's CLAUDE.md makes ECC `security-review` the authoritative security reviewer and says overlapping tools must not run automatically. Strix skills also lead to paid cloud scans or to the Strix engine, which is not installed (Docker missing), and any test needs explicit authorization for the target.

Original: `~/.claude/backups/2026-10-18-creative-toolkit/strix-skills-orig/fix-security-vulnerabilities-with-strix.SKILL.md`. `npx skills update -g` restores the upstream file; re-apply after an update.
