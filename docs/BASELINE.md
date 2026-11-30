# Regression Proof: Week 1 baseline

There is nothing to regress yet. This is the baseline every later week runs against.

## The command

```
npm run bootstrap
```

It runs `npm test && npm run smoke`. DeskReady has no dependencies, so there is no install step; the known-good state is "tests pass and the required tools are present".

To prove it on a clean clone, away from the working copy:

```
npm run fresh-clone -- https://github.com/ryanmariofdo/deskready.git
```

## The smoke check and its expected output

Command: `npm run smoke` (`node scripts/smoke.js`). Exit code: **0**. Version text differs by machine; the shape does not:

```
ok        git    git version <version>
ok        node   v<version>
ok        gh     gh version <version>        (or: not found gh (optional))
ok        claude <version> (Claude Code)     (or: not found claude (optional))
```

It exits 1 and prints `smoke check failed: required tool(s) missing or broken: ...` to stderr when git or node is missing or broken. A missing `gh` or `claude` does not change the exit code.

## What "still works" means

On a fresh clone of `main`, with git and node 20 or newer on the PATH:

1. `npm run bootstrap` exits 0.
2. All tests pass: 15 at the Week 1 baseline. The count may grow in later weeks; failures and skips may not.
3. The smoke output shows `ok` for `git` and `node`.
4. `npm run fresh-clone -- <repo-url>` ends with the line `bootstrap + smoke exit: 0`.

In Week 2, run the same fresh-clone command and expect the same answer.

## Tool versions at baseline

Recorded in `docs/evidence/fresh-clone-transcript.txt` (git, node, npm, and the version of every smoke-checked tool). Minimum required: node 20 (`engines` in `package.json`); git any recent version. Not verified on macOS or Linux.
