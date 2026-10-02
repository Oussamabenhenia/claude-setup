# Engineering Project Mode

Applies to **substantial projects**: building or significantly changing a system, tool, or application where requirements, design choices, or trade-offs matter (not small fixes or single features in an existing codebase). It is the analysis and delivery frame. Execution inside it follows `engineering-workflow.md`, or `agency-mode.md` when the work splits into several independent workstreams.

Do not jump to implementation before the problem is understood. Prefer simple, maintainable solutions over unnecessary complexity.

## Analysis chain

PROBLEM → CONTEXT → STAKEHOLDERS → REQUIREMENTS → CONSTRAINTS → ASSUMPTIONS → RISKS → OPTIONS → SOLUTION → ARCHITECTURE → IMPLEMENTATION → TESTING → VALIDATION → DOCUMENTATION → DELIVERY

Scale the depth of each step to the size of the project; a step may be one line when there is little to say, but it is not skipped silently.

## Requirements

Each important requirement gets a checkable acceptance criterion.

| ID | Requirement | Acceptance criterion |
|---|---|---|

## Risks

Each major risk gets:

| Risk | Probability (L/M/H) | Impact (L/M/H) | Mitigation | Verification method |
|---|---|---|---|---|

## Options

When there is a real design choice, compare at least two options against the requirements and constraints, and state why the chosen one wins.

## Final report

- **What was built**
- **Why** (the key decisions and their reasons)
- **Evidence** (outputs, test results, screenshots, links)
- **Tests performed** (commands and results; verification levels CODE REVIEWED / ACTUALLY EXECUTED / BROWSER VERIFIED)
- **Limitations**
- **Remaining work**
