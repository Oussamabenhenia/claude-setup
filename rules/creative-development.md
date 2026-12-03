# Creative Development (core)

Applies to premium websites, 3D and WebGL, animation, visual identity, motion design, and marketing visuals. Engineering discipline follows `engineering-workflow.md`; browser checks follow `browser-verification.md`.

**Before creative work, read the full guide `~/.claude/docs/creative-development-reference.md`** (tool status, verified commands, Opera GX steps, security and permission notes, generative media, skill library). It was moved out of this always-loaded file on 2026-11-29 to save context.

- Load the smallest skill set; never stack design-quality skills. Identity from a URL or screenshot: `/design-dna`. UI quality review: `/no-ai-slop`. Polish or animate: `/genjutsu` (cast); new identity: `/genjutsu paint`; whole site by an agent team: Genjutsu `bunshin` only after the user approves cost. Motion direction: `/motion-design`. GSAP: `/gsap-<topic>`. Three.js or R3F: Genjutsu's `threejs-r3f` module plus Context7 `three.js` docs. AI images or video: `/open-generative-ai`.
- Name clashes: `gsap` and `three` are HyperFrames video adapters; `stop-slop` is for prose, `no-ai-slop` for UI. When Genjutsu runs, do not also load `ui-ux-pro-max`, `impeccable` or `design-taste-frontend` unless it calls for them.
- Default pipeline: Design DNA, No AI Slop, Genjutsu, Three.js/GSAP, Motion Design, Playwright, ECC `security-review`; skip stages the task does not need and say which ran. Preserve existing branding; ask before replacing it.
- Install runtime libraries per project, never globally, and only with the user's agreement.
- Respect `prefers-reduced-motion`, animate `transform` and `opacity`, clean up GSAP contexts and Three.js resources, cap `devicePixelRatio` near 2; never trade accessibility for looks.
- Browser checks run in Opera GX, never Chrome: Playwright MCP plugin first, `playwright-cli` attached over CDP as fallback; check 375, 768 and 1280 px, the console and failed requests, and look at screenshots before claiming a page looks right.
- Never use paid credits (MuAPI, LLM keys, app.strix.ai), Docker, or model downloads without approval; Strix only on explicit request for targets the user owns or may test.
