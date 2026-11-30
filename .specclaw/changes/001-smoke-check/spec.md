# Spec: Smoke check (`npm run smoke`)

**Change:** 001-smoke-check
**Created:** 2026-11-30
**Status:** 🟡 Draft

## Overview

One command, `npm run smoke`, tells a new intern whether their laptop has the tools DeskReady needs. `git` and `node` are required; `gh` and `claude` are optional and only reported.

## Approach

One design decision: a pure `check(tools, probe)` function does the logic (statuses, lines, exit code), and a thin `main` wires in a real `probe` and calls `process.exit`. The test passes a fake `probe`, so no real tools are needed.

- `probe(name)` = look the tool up with `where` (win32) or `which` (elsewhere), no shell. If found, run `<name> --version` with `shell: true` so Windows `.cmd` shims work. Return `{found, ok, version}`.
- Plain ESM JavaScript, Node built-ins only, tests with `node:test` (`node --test`). No dependencies, so the `node` preset's TypeScript/Vitest stack is deliberately not used for this one script.
- File map: `package.json` (new), `scripts/smoke.js` (new), `test/smoke.test.js` (new), `README.md` (fill the "Smoke check command" row).

## Requirements

### Functional Requirements

- FR-1: Check `git` and `node` (required) and `gh` and `claude` (optional), in that order.
- FR-2: Print one line per tool: status (`ok`, `not found` or `broken`), tool name, and its version (first line of `--version` output) when available.
- FR-3: Check every tool before exiting; never stop at the first failure.
- FR-4: Exit 0 when both required tools are `ok`. Exit 1 when any required tool is `not found` or `broken`, and print to stderr a message naming each failing required tool.
- FR-5: Optional tools never affect the exit code.
- FR-6: `package.json` provides `smoke` (`node scripts/smoke.js`) and `test` (`node --test`).

### Non-Functional Requirements

- NFR-1: No runtime or dev dependencies.
- NFR-2: Runs in under a few seconds on a normal laptop.
- NFR-3: Works in Windows PowerShell and on macOS/Linux shells.

## Acceptance Criteria

Each criterion must pass for the change to be considered complete.

- AC-1: `npm run smoke` on a machine with `git` and `node` present exits 0 and prints one line per tool (all four) with its version, or `not found` for an optional tool (`gh`, `claude`) that is absent. A missing optional tool does not change the exit code.
- AC-2: With a required tool (`git` or `node`) missing from PATH, it exits non-zero and names the missing tool in a clear message.
- AC-3: With both required tools missing, both are reported in a single run, not just the first.
- AC-4: Works on Windows (PowerShell) as well as macOS/Linux, including tools installed as `.cmd` shims.
- AC-5: A required tool that is on PATH but whose `--version` fails (non-zero exit) is reported as broken and fails the check; an optional tool in that state is reported as broken but does not fail it.
- AC-6: One automated test covers the all-present, optional-missing (exit 0) and required-missing (exit non-zero) cases by stubbing the tool lookup.

## Edge Cases

- `--version` prints to stderr (some tools do) or prints several lines: use stdout, falling back to stderr, and show the first non-empty line.
- A tool that hangs: `--version` runs with a 10 s timeout and counts as `broken`.
- `claude` or `gh` installed as `.cmd`/`.ps1` shims on Windows: covered by the `where` lookup plus `shell: true`.
- Verification limit: AC-4 is checked by running the command on this Windows laptop; the automated test cannot exercise real Windows shims or macOS/Linux.

## Dependencies

None. Requires `node` and `npm` to already be on the machine (if `node` is missing, `npm run smoke` itself cannot start; that case is outside what this script can report).

## Notes

- Out of scope (per proposal): installing tools, minimum versions, login checks, other tools, the bootstrap command.
