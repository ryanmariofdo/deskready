# Tasks: Smoke check (`npm run smoke`)

**Change:** 001-smoke-check
**Created:** 2026-11-30
**Total Tasks:** 2

## Summary

Two tasks: the script with its manifest, then the test and README row. Not UI work, so no Mario.

## Tasks

### Wave 1 — The script

- [ ] `T1` — Add `package.json` and `scripts/smoke.js` (AC-1, AC-2, AC-3, AC-4, AC-5)
  - Files: package.json, scripts/smoke.js
  - Estimate: small
  - Kind: impl
  - Notes: export `check(tools, probe)` (pure: returns `{lines, failures, code}`) and run `main` only when executed directly. `probe` uses `where`/`which` then `<name> --version` with `shell: true`, 10 s timeout. `package.json` has `"type": "module"`, scripts `smoke` and `test`, no dependencies. Run `npm run smoke` on this laptop to confirm AC-1 and AC-4.

### Wave 2 — Test and docs

- [ ] `T2` — Add the test and fill the README row (AC-6)
  - Files: test/smoke.test.js, README.md
  - Estimate: small
  - Kind: test
  - Depends: T1
  - Notes: `node:test` cases using a fake `probe`: all present (code 0), only optional missing (code 0), required missing (non-zero, named), both required missing (both named), required broken. Replace the README "Smoke check command" TODO with `npm run smoke`.

---

## Legend

- `[ ]` Pending
- `[~]` In Progress
- `[x]` Complete
- `[!]` Failed
- `[>]` Deferred
