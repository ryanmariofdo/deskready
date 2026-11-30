# ADR-001: Product line and intake channel

Status: Accepted · Date: 2026-11-30 · Owner: Ryan Fernando

## Context

The factory needs one narrow product line and one way for work to enter, so that every later week has something specific to design against. I work alone in one repository, and SpecClaw is the factory I already operate.

## Decision

1. **Product line:** small, zero-dependency Node command-line checks with tests, that tell a new BISTEC intern whether their laptop has what a task needs.
2. **Intake:** a one-sentence request to `/specclaw:propose`, naming what to check, required versus optional, and the exit rule. The owner is the only submitter.

## Why

- Every "done" item for this product line can be a command or a file that exists (`npm test`, `npm run bootstrap`, a verify report), so the charter can be checked, not just read.
- A check tool is small enough to finish a whole lifecycle in one wave of tasks, which Week 1 requires.
- Reusing SpecClaw's intake costs nothing to build and matches a one-operator factory (see the Design Note, SpecClaw answer).

## Alternatives considered

- **Other product lines** (small CLI tools with a man page, internal API client libraries, documentation pages): CLI tools were nearly the same but less tied to a real consumer; documentation pages have "done" items that are mostly judgement, not commands.
- **A clarity check before proposals (MCD's answer):** rejected for now, because I read every proposal myself.
- **A schema for requests (Nexus's answer):** rejected; no second service reads the request.

## Consequences

- **Gained:** checkable definition of done, a first change small enough to finish, no intake code to maintain.
- **Gave up:** no automatic catch for a vague request; no way for anyone but me to submit; a narrow line that excludes installers, credential checks and anything with dependencies. Widening the line is a charter revision at a gate.
- **Revisit when:** a second person submits requests, or a vague request produces a wrong build.
