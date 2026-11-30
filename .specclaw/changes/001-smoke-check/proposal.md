# Proposal: Smoke check (`npm run smoke`)

**Created:** 2026-11-30
**Status:** 🟡 Draft

## Problem

A new intern has no quick way to tell whether their laptop has the tools DeskReady needs (git and node required; gh and claude optional). They find out one failure at a time, midway through a later step. DeskReady's first deliverable is a single command that answers "is this laptop ready?" in seconds.

## Proposed Solution

Add `npm run smoke`, backed by one dependency-free Node script (`scripts/smoke.js`) and a minimal `package.json` (the repo has none yet). For each of `git`, `node`, `gh`, `claude`, the script runs `<tool> --version` and prints one line per tool:

```
ok        git     2.47.0
ok        node    v22.11.0
not found gh      (optional)
ok        claude  1.0.3
```

`git` and `node` are required; `gh` and `claude` are optional. It checks every tool before exiting, so one run lists everything. It exits 0 when both required tools are present, whatever the optional ones report. It exits 1 when a required tool is missing or broken, with a clear message naming it.

### Acceptance criteria

- AC-1: `npm run smoke` on a machine with `git` and `node` present exits 0 and prints one line per tool (all four) with its version, or `not found` for an optional tool (`gh`, `claude`) that is absent. A missing optional tool does not change the exit code.
- AC-2: With a required tool (`git` or `node`) missing from PATH, it exits non-zero and names the missing tool in a clear message.
- AC-3: With both required tools missing, both are reported in a single run, not just the first.
- AC-4: Works on Windows (PowerShell) as well as macOS/Linux, including tools installed as `.cmd` shims.
- AC-5: A required tool that is on PATH but whose `--version` fails (non-zero exit) is reported as broken and fails the check; an optional tool in that state is reported as broken but does not fail it.
- AC-6: One automated test covers the all-present, optional-missing (exit 0) and required-missing (exit non-zero) cases by stubbing the tool lookup.

## Scope

### In Scope
- `package.json` with a `smoke` script (and `test` script for AC-6).
- `scripts/smoke.js` using only Node built-ins (`child_process`).
- The one test for the pass and fail paths.

### Out of Scope
- Installing missing tools (the check reports only).
- Minimum-version enforcement.
- Authentication checks (`gh auth status`, `claude` login).
- Any tools beyond the four named.
- The bootstrap command (a separate README item).

## Impact

- **Size:** bounded (one small script plus a manifest; no existing flow is altered and no other component depends on it yet)
- **Files affected:** 3-4 (`package.json`, `scripts/smoke.js`, one test file, README row)
- **Complexity:** small
- **Risk:** low

## Open Questions

Resolved at approval (2026-11-30):
- "Present" means on PATH only; no login checks in this change.
- No minimum versions; versions are printed only.
- The Claude CLI binary is `claude`.
- Required tools are `git` and `node`; `gh` and `claude` are optional and never fail the check.

---

**To proceed:** Review this proposal and approve to begin planning.
