# Documentation Verification Layer

Context7 is the documentation verification layer. This file sets the policy; `context7.md` (installed by the Context7 setup tool) describes the lookup steps. Keep this file separate so re-running Context7 setup cannot overwrite it.

## When to consult Context7

Consult Context7 before implementing or explaining anything whose correctness depends on the current behavior of a library, framework, SDK, or API: function and class signatures, parameters and defaults, return types, deprecations, configuration, CLI flags, and version migrations.

Priority libraries — check current documentation **before implementation**, not after:

- Python (standard library behavior that changed between versions)
- NumPy
- SymPy
- Matplotlib
- PyTorch
- TensorFlow
- FastAPI
- GitHub APIs (REST, GraphQL, Actions); `gh api` may also be used to confirm live responses
- AI/ML frameworks (for example Hugging Face Transformers, scikit-learn, JAX, LangChain, the Anthropic and OpenAI SDKs)

Do **not** consult Context7 for stable, general programming concepts (language syntax basics, algorithms, data structures, math, design patterns) or for purely project-internal logic.

## Rules

1. **Documentation over memory.** Prefer official, current documentation over recalled knowledge. If documentation conflicts with memory, trust the documentation and say that it differed.
2. **Never invent an API.** Do not write or state a signature, parameter, flag, or return type that has not been verified. If Context7 has no coverage, say so, then fall back to the official documentation site or the installed package source (`help()`, `inspect.signature`, `python -m pydoc`), and label anything still unverified.
3. **Check the version when it matters.** When behavior is version-specific, determine the version in use first (`pip show <pkg>`, `requirements.txt`, `pyproject.toml`, `package.json`, lock files, or `python -c "import pkg; print(pkg.__version__)"`), then query the matching version-specific Context7 ID (`/org/project/version`) when one exists. If versions do not match the documentation available, state the mismatch.
4. **Report verification.** When a claim or code choice was checked against documentation, say so briefly and name the source, for example: "Verified in Context7 `/pytorch/pytorch` (v2.x): `torch.compile(mode=...)` accepts ...". Claims not verified this way are marked as unverified or from memory.
5. **Scope queries.** One concept per `query-docs` call, following the steps in `context7.md`.
