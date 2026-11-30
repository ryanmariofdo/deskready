# Timeline: 001-smoke-check

**Total measured (leaf spans):** 55s  ·  **Retries:** 0

## By kind

- **phase** — 8m36s across 2 span(s)
- **task** — 55s across 2 span(s)
- **wave** — 56s across 2 span(s)

## Slowest

- `verify-1` (phase) — verify — **8m12s**
- `W2` (wave) — wave 2 — **29s**
- `T2` (task) — test and README — **28s**

## Spans

| Span | Kind | Label | Model | Attempt | Status | Duration |
|---|---|---|---|---|---|---|
| `plan` | phase | plan | - | - | ok | 24s |
| `W1` | wave | wave 1 | - | - | ok | 27s |
| `T1` | task | smoke script | sonnet-5.5 | 1 | ok | 27s |
| `W2` | wave | wave 2 | - | - | ok | 29s |
| `T2` | task | test and README | sonnet-5.5 | 1 | ok | 28s |
| `verify-1` | phase | verify | - | - | ok | 8m12s |

_No baseline: this project has no archived timelines to compare against yet._
