# Design: Smoke check (`npm run smoke`)

**Change:** 001-smoke-check
**Created:** 2026-11-30

## Technical Approach

`npm run smoke` runs `node scripts/smoke.js`. The script splits into a pure decision function and a thin shell around it:

- `check(tools, probe)` takes the tool list and a `probe` function, calls `probe` for every tool (never stopping at the first failure), and returns `{ lines, failures, code }`. It does no I/O.
- `main()` supplies the real `probe`, prints `lines` to stdout, prints a failure summary to stderr when `code` is 1, and calls `process.exit(code)`. It runs only when the file is executed directly.
- The real `probe(name)` looks the tool up with `where` (win32) or `which` (elsewhere), with no shell. If found, it runs `<name> --version` with `shell: true` and a 10 s timeout, so Windows `.cmd` shims resolve. It returns `{ found, ok, version }`.

## Architecture

```
npm run smoke
  -> scripts/smoke.js main()
       -> check(TOOLS, probe)           pure: statuses, lines, exit code
            TOOLS = [git*, node*, gh, claude]      (* = required)
            probe(name) -> { found, ok, version }
                 where|which <name>      found?
                 <name> --version        ok? first non-empty line of stdout, else stderr
       -> stdout: one line per tool
       -> stderr: failure summary (required tools only)
       -> process.exit(0 | 1)

test/smoke.test.js (node --test)
  -> check(TOOLS, fakeProbe)             no real tools needed
```

Status per tool: `ok`, `not found` (lookup failed) or `broken` (found but `--version` exits non-zero or times out). Exit code is 1 only when a required tool (`git`, `node`) is `not found` or `broken`.

## File Changes Map

| File | Action | Description |
|------|--------|-------------|
| `package.json` | create | `"type": "module"`, scripts `smoke` and `test`, no dependencies |
| `scripts/smoke.js` | create | `check`, real `probe`, `main` guarded to run only when executed directly |
| `test/smoke.test.js` | create | `node:test` cases with a fake `probe` (AC-6) |
| `README.md` | modify | Replace the "Smoke check command" `TODO` with `npm run smoke` |

## Data Model Changes

None.

## API Changes

None. The only interface is the command line: `npm run smoke`, exit code 0 or 1, one line per tool on stdout and a failure summary on stderr.

## Key Decisions

1. **Pure `check` plus injected `probe`.** This keeps the test free of real tools and of `process.exit`. The alternative, stubbing `child_process` globally, is more brittle for the same coverage.
2. **`where`/`which` lookup, then `--version`.** `which`/`where` tell "not found" apart from "found but broken" reliably on every OS. Treating any non-zero `--version` exit as "missing" would blur AC-2 and AC-5, and relying on `ENOENT` alone misses `.cmd` shims on Windows.
3. **`shell: true` only for the `--version` call.** Windows needs it to run `.cmd` shims. The tool names are a fixed internal list, so there is no injection surface.
4. **Plain ESM JavaScript, `node:test`, no dependencies.** Deliberate deviation from the `node` preset (TypeScript, Zod, Vitest): for one script of about 60 lines, a toolchain would outweigh the code. Revisit if the project grows more checks.
5. **Required vs optional is data, not branching.** Each entry in `TOOLS` carries a `required` flag, so adding or reclassifying a tool is a one-line change. No config file or CLI flags, because nobody asked for them.

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Real Windows shims and macOS/Linux behaviour are not covered by the automated test | T1 runs `npm run smoke` on this Windows laptop (AC-4). macOS/Linux stays unverified and is named as such in the spec |
| A tool hangs on `--version` and blocks the check | 10 s timeout; a timeout counts as `broken` |
| `--version` prints to stderr or several lines | Use stdout, fall back to stderr, show the first non-empty line |
| If `node` is missing, `npm run smoke` cannot start at all | Out of scope for the script; stated in the spec's Dependencies |
| Size was raised to architectural for the Week 1 checklist, not because of complexity | Recorded with its reason in `state.json`; the design stays proportionate to a small script |

## Grounding sources

- `README.md` — the project purpose: "A factory that produces laptop-readiness checks for new BISTEC interns."
- `README.md` — the deliverable this satisfies: "| Smoke check command | TODO |" in the Submission index, which the `README.md` row in the file map fills.
- `.specclaw/changes/001-smoke-check/spec.md` — the `## Approach` section and AC-1 to AC-6, which this design implements without change.
