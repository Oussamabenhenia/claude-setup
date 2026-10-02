# Browser Verification Layer

Playwright (the `playwright@claude-plugins-official` plugin, tools `mcp__plugin_playwright_playwright__*`) is the browser verification layer. Do not use other browser tools (ECC chrome-devtools, The Agency's browse / agent-browser / lightpanda skills) for this purpose.

## When to use it

Use Playwright whenever a task involves a web application, UI behavior, browser workflows, forms, navigation, authentication flows, responsive behavior, or end-to-end testing.

## Workflow

IMPLEMENT → RUN → OPEN IN BROWSER → TEST THE REAL USER FLOW → IDENTIFY FAILURES → FIX → RETEST → REPORT

1. **Run** the app locally (dev server or build) and confirm it starts without errors.
2. **Open** the page with `browser_navigate`; read the page with `browser_snapshot` (accessibility tree) before interacting.
3. **Exercise the real flow** a user would follow, not only the page that was edited.
4. **Fix and retest** until the flow passes; retest the whole flow, not only the fixed step.

Never claim a web interface works because the code compiles, type-checks, or passes unit tests.

## What to verify (as relevant to the change)

| Check | Tools |
|---|---|
| Page loads, correct title and content | `browser_navigate`, `browser_snapshot` |
| Navigation and links | `browser_click`, `browser_navigate_back`, `browser_tabs` |
| Buttons and interactive elements | `browser_click`, `browser_hover`, `browser_press_key` |
| Forms and validation (valid and invalid input) | `browser_fill_form`, `browser_type`, `browser_select_option` |
| Error states and empty states | trigger them deliberately, then `browser_snapshot` |
| Authentication flows (login, logout, protected routes) | full sequence, including a failed login |
| Responsive behavior (e.g. 375, 768, 1280 px widths) | `browser_resize`, `browser_take_screenshot` |
| Console errors and warnings | `browser_console_messages` |
| Failed or unexpected network requests | `browser_network_requests` |

Close the browser with `browser_close` when finished. Playwright writes snapshots to a `.playwright-mcp/` folder in the working directory; do not commit it (add it to `.gitignore` or delete it after testing).

## Reporting levels

Every report on a web change states which level each claim reached:

- **CODE REVIEWED** — the code was read and reasoned about; nothing was run.
- **ACTUALLY EXECUTED** — the code or tests were run and their output checked, but not in a browser.
- **BROWSER VERIFIED** — the behavior was observed in a real browser through Playwright, with the flow and checks listed.

If a level could not be reached (for example the app would not start, or a flow needs credentials), say so and state what remains unverified.
