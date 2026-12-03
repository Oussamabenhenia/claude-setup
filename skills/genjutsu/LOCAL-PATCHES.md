# Local patches (not upstream)

2026-10-18, Windows path portability: in `_jutsu/design-audit/scripts/audit.py`, the seven calls `str(f.relative_to(base))` became `f.relative_to(base).as_posix()`.

Why: on Windows the audit printed finding locations as `src\a.css:1`, while the documentation, the upstream tests and the examples use `src/a.css:1`. Detection itself was correct; skip-directory logic uses `Path.parts` and was already portable. After the change the bundled test suite passes 61 of 61 on Windows (it passed 51 of 61 before). The tests were not modified.

Original file and diff: `~/.claude/backups/2026-10-18-creative-toolkit/genjutsu-audit.py.orig` and `genjutsu-audit-posix-paths.patch`. `npx skills update -g` restores the upstream file, so re-apply the patch after an update unless upstream has fixed it. Not reported upstream (user decision).
