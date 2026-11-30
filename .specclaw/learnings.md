# Learnings: 001-smoke-check

Build learnings, spec gaps, and patterns discovered.

**Categories:** spec_gap | design_gap | pattern | best_practice | agent_issue

---

## [L1] best_practice — build.test_command is empty in config.yaml, so finalize r...

**When:** 2026-11-30 11:50 UTC
**Category:** best_practice
**Priority:** low
**Status:** pending

### Detail
build.test_command is empty in config.yaml, so finalize reported tests_passed without running any tests; npm test was run by hand per task

### Action
Set build.test_command to npm test

---
