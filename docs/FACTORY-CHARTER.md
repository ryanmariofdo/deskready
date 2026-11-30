# Factory Charter: DeskReady

Written in Week 1 and revised at every gate. It is the contract the factory is judged against.

Owner: Ryan Fernando · Version: 1.0 · Date: 2026-11-30

## 1. Product line

**Output:** Small, zero-dependency Node command-line checks, each with automated tests, that report whether a laptop has what a named task needs (first one: `npm run smoke`, which checks git, node, gh and claude).
**Consumer:** New BISTEC interns, who run one command and read a pass/fail list; the onboarding owner, who reads the same output when helping them.
**Not in scope:** installing or updating software; login or credential checks; checking servers, cloud accounts or networks; graphical interfaces; anything that needs a dependency.

## 2. Intake

**Source:** a one-sentence request typed to `/specclaw:propose` in this repository; it becomes a numbered change directory under `.specclaw/changes/`.
**Minimum request:** names what to check, which items are required versus optional, and the exit rule (for example "exit 0 only when git and node are present").
**Who may submit:** the owner only, for now.

## 3. Definition of done

A change is done only when all of these are true.

- [ ] `npm test` exits 0 with the committed test files.
- [ ] `npm run bootstrap` exits 0 on a fresh clone, run by `npm run fresh-clone -- <repo-url>`; the transcript is in `docs/evidence/`.
- [ ] `.specclaw/changes/<NNN>-<slug>/verify-report.md` exists, and its verdict is PASS with one pass line per acceptance criterion.
- [ ] The local review ends CLEAN, recorded in the verify report.
- [ ] A pull request into `main` exists with the verify report in its body; its URL is in the change's `state.json`.
- [ ] `git ls-files` shows no `node_modules/`, `dist/`, `.env*` or file over 1 MB.
- [ ] Reviewer decision: the owner confirms every acceptance criterion in `spec.md` is covered by a test or a named manual check.

## 4. Human gates

| Gate | Who approves | What they check | Why a machine can't |
|---|---|---|---|
| Proposal approval | Owner | The request is worth building now; the open questions have answers | Priority and scope are judgements about value; a script can only check the proposal has the right headings |
| PR merge | Owner | Verify report read, diff matches the declared scope, no surprise files | The verifier today is the same model session that built the change, so a person is the only independent check on whether the criteria were the right ones |

## 5. Success measures

| Measure | How it is measured | Week-1 baseline | Target by Week 22 |
|---|---|---|---|
| Lead time, proposal approved → PR raised | Timestamps in the change's `state.json` | 36 min (001-smoke-check) | ≤ 30 min for a small change |
| Review rounds to CLEAN | Count of `review/round-*.json` in the change directory | 6 | ≤ 3 |
| Acceptance criteria passing at first verify | Pass lines in `verify-report.md` | 6 of 6 | 100% |
| Fresh-clone bootstrap | Exit code of `npm run fresh-clone -- <repo-url>` | exit 0 (see `docs/evidence/fresh-clone-transcript.txt`) | exit 0 every week |

## 6. First change

**Change:** `001-smoke-check`: added `npm run smoke`, which prints a version line per tool and exits 0 only when git and node are present. PR: https://github.com/ryanmariofdo/deskready/pull/1.
**What surprised me:** *[Ryan: replace this line with what surprised you. One true candidate: SpecClaw's init picked the "lean" flow, which would not have produced the spec, design and tasks files this challenge asks for, and I only caught it by reading `config.yaml`.]*
**Where SpecClaw stopped me:** see `docs/evidence/refusal-log.md`.

## Revision log

| Version | Date | Gate | What changed and why |
|---|---|---|---|
| 1.0 | 2026-11-30 | — | Initial charter |
