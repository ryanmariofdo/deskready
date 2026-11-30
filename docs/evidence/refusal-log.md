# SpecClaw refusal log (Week 1, change 001-smoke-check)

Every place SpecClaw stopped me, what it said, and what I changed. Entries marked "from my notes" are paraphrased; replace them with the exact message from the session transcript before submitting.

| # | Phase | What SpecClaw said | What I changed |
|---|---|---|---|
| 1 | init | Bare `specclaw-init` was not on the PATH, and the first run exited silently without creating anything (from my notes). | Ran it through Git for Windows' bash; it then created `.specclaw/`. |
| 2 | init | Not a refusal: it wrote `flow: lean` (one `change.md` per change), but the challenge needs proposal, spec, design and tasks files. The config comment says "Absent = full". | Changed `flow: lean` to `flow: full` in `.specclaw/config.yaml` before proposing anything. |
| 3 | plan | Asked whether a bounded change gets a `design.md`: no. `references/full/plan.md` says "Do not write design.md" for a bounded change; validation requires it only when size is architectural. | Raised the size to architectural with `specclaw-set-size`, with a reason, then re-ran plan to write `design.md`. |
| 4 | plan | `set-phase design done` was refused; the Design row in `status.md` still reads Pending (from my notes). | Did not force it. `design.md` exists and verify passed. |
| 5 | build | `specclaw-build finalize` reported "tests passed" although `build.test_command` was empty, so no tests ran. | Ran `npm test` by hand, then set `build.test_command: "npm test"` in `config.yaml`. |
| 6 | pr | "`pr.test_policy` in .specclaw/config.yaml is empty and specclaw-pr can't prompt from here. Which test policy should the PR enforce?" | Chose `unit` (needs unit-test evidence in the verify report and `test_command` set); it was written under `pr:` and the PR passed. |
| 7 | pr | Staged-files gate printed BLOCK for `proposal.md`, `spec.md` and `design.md` as "not committed to the branch". | False positive: those files were already on `origin/main`, identical to the branch versions. `staged_files_block` was false, so it continued. Nothing changed. |
