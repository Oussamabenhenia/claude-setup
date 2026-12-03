# Local patches (not upstream)

2026-10-18, least privilege: removed `Bash(npx playwright:*)` from `allowed-tools`. The remaining grants are `Bash(playwright-cli:*)` and `Bash(npx --no-install playwright:*)`.

Why: `npx playwright ...` can download the latest `playwright` package from npm when it is not installed locally, and `npx playwright install` downloads browsers, so neither should run without a prompt. `npx --no-install playwright` only runs a project's existing Playwright and stays pre-approved. Running `npx playwright` still works; it now asks for permission.

Remaining risk: `playwright-cli open` launches Chrome by default and `playwright-cli install-browser` downloads browsers, and both are covered by `Bash(playwright-cli:*)`. The user's rule is Opera GX only, so attach to Opera GX over CDP as described in `~/.claude/rules/creative-development.md`.

Original file: `~/.claude/backups/2026-10-18-creative-toolkit/playwright-cli.SKILL.md.orig`. `playwright-cli install --skills -g` restores the upstream file, so re-apply this change after reinstalling the skill.
