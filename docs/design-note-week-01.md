# Design Note: Week 1, L1 Intent and Specification

Learner: Ryan Fernando · Factory: DeskReady · Date: 2026-11-30

## 1. The design question

How does a request for a laptop-readiness check become input the factory can act on, and be traced from the request to the code that answers it?

## 2. Three answers

| System | Their answer | Where you looked | Why it fits their scale |
|---|---|---|---|
| SpecClaw | Each request becomes a numbered change directory (001, 002, …); the number is worked out from the directory listing, so no counter can drift. Intent passes through templated artefacts (proposal, spec, tasks), and a one-way size ratchet (spike, bounded, architectural) decides which artefacts a change needs. | `plugins/specclaw/bin/specclaw-next-change-number`, `plugins/specclaw/templates/proposal.md`, `plugins/specclaw/bin/specclaw-set-size` (SpecClaw at 6b78134) | One repository and one reviewer can afford rich markdown specs, because a person reads every one before it becomes work. |
| MCD | No spec format of its own. Each project keeps a `GOALS.md` of proposals, a clarity scorer marks down vague ones before an agent picks them up, and a project already running SpecClaw has its SpecClaw state read as the backlog. | `src/goals-processor.ts`, `src/spec-clarity.ts`, `src/specclaw-status.ts` (MCD at bb437eb) | A fleet operator can't read every proposal, so a cheap mechanical check stands in for human review. |
| Agent Nexus | A schema-validated, versioned agent DSL is the unit of intent. It arrives by direct push (idempotent on tenant, agent name and DSL hash) or from a guided AI builder, and the Registry snapshots it as a Draft. | "Agent Forging in Nexus: Overview" (docs), "The two entry points"; "Agent Nexus: Complete Design & Engineering Plan" (docs), §4.2 Registry | With many tenants and services reading the same intent, only a validated schema can be trusted downstream. |

## 3. Your decision

**What I chose:** Requests enter as one sentence typed to `/specclaw:propose`. The minimum request names what to check, which items are required versus optional, and the exit rule. The proposal, spec and tasks that SpecClaw writes are the traceable record.
**Closest to:** SpecClaw, a line.
**Why, for your factory:** DeskReady has one operator, one repository and no tenants, so I read every proposal myself before it becomes work. That is the situation SpecClaw's rich prose specs are built for, and a clarity scorer or a schema would be machinery with no second reader to serve. The first change confirmed it: the proposal's open questions (PATH only? minimum versions?) were answered in one reply and shaped the acceptance criteria.
**What you gave up:** The mechanical clarity check MCD uses, so a vague request is caught only by my own reading, which is SpecClaw's main risk (a vague spec built confidently). Also any intake from teammates, and any schema that another service could read.

## 4. ADR

See [ADR-001: Product line and intake channel](adr/ADR-001-product-line-and-intake.md).
