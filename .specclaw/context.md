# Project Context

_Last updated: 2026-11-30 — after change 001-smoke-check._

## Architecture Overview

DeskReady is a factory that produces laptop-readiness checks for new BISTEC interns. So far it has one check, the smoke check: `npm run smoke` runs `scripts/smoke.js`, which verifies that `git` and `node` (required) and `gh` and `claude` (optional) are on PATH and prints each tool's version. Exit 0 when both required tools are fine, exit 1 otherwise.

## Coding Style & Conventions

- Plain ESM JavaScript (`"type": "module"`, Node >= 20), Node built-ins only, no dependencies.
- Tests use `node:test` (`npm test` = `node --test`), in `test/`.
- Write files as UTF-8 without a BOM.

## Key Patterns

- Pure decision function plus an injected probe: `check(tools, probe)` decides statuses, lines and exit code; the real `probe` does the I/O. Tests pass a fake probe.
- Tools are data (`TOOLS` with a `required` flag); adding a check is a one-line change.
- Fail closed: anything that cannot be confirmed (lookup error, non-1 lookup exit, timeout) is `broken`, never "not found" or ok. Only exit status 1 from `where`/`which` means "not on PATH".

## Technology Decisions

- The `node` preset's TypeScript/Zod/Vitest stack is deliberately not used for the smoke script: one small script does not justify a toolchain. Revisit if more checks are added.
- Windows `.cmd` shims are supported by running `<tool> --version` with `shell: true`; tool names are validated against `^\w[\w.-]*$` first.

## Constraints

- No login or auth checks and no minimum versions in the smoke check (out of scope for 001).
- macOS and Linux have not been run; Windows 11 / PowerShell is the verified platform.
- Entry points that must run `main` compare real paths (`realpathSync.native`), never `import.meta.url` against `argv[1]` as typed.

## Recent Decisions

- 001-smoke-check: `gh` and `claude` are optional; they are reported but never fail the check.
- 001-smoke-check: size raised from bounded to architectural so the change carries a `design.md` for the Week 1 checklist.
- 001-smoke-check: local review loop (specclaw-review) is run to a CLEAN final pass before pushing; `pr.test_policy` is `unit`.
