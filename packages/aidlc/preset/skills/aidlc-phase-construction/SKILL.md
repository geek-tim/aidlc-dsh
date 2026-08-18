---
name: aidlc-phase-construction
description: AIDLC Construction phase (3.1-3.7) — Bolt-based build: functional design, NFR, infrastructure, code generation, build & test, CI. Ends at Verification Gate 3.
---

# Construction Phase (3.1-3.7)

Purpose: build in reviewable slices. Runs Bolt by Bolt. Read bolt-plan.md (2.9) and unit-of-work-dependency.md (2.7) first.

## Bolt model
- Bolt 1 = walking skeleton (stages 3.1-3.5 for the smallest end-to-end slice). Always gated.
- After the walking-skeleton gate, the LADDER PROMPT fires exactly once: "continue autonomously, or gate every Bolt?" Record the answer in aidlc-state.md `Construction Autonomy Mode` (autonomous/gated).
- Remaining Bolts (or parallel batches of dependency-independent Bolts) run 3.1-3.5 per Bolt; gates skipped in autonomous mode.
- 3.6 Build and Test and 3.7 CI Pipeline run ONCE at the end across everything.

## Per-Bolt stages
- 3.1 Functional Design (CONDITIONAL): entities.md, rules.md, functional-spec.md. Design-level only; code capped at 15-line illustrative snippets.
- 3.2 NFR Requirements (CONDITIONAL): performance/security/scalability/reliability/observability NFRs.
- 3.3 NFR Design (CONDITIONAL): NFR design specs.
- 3.4 Infrastructure Design (CONDITIONAL): infrastructure-specification.md, monitoring-design.md, cicd-pipeline.md.
- 3.5 Code Generation (ALWAYS, SUBAGENT): per-unit implementation plan (approved) + unit-test-instructions.md, then the developer-agent generates code + docs.
- Questions for 3.1-3.4 collect in ONE pass per Bolt; a single Bolt-level answers gate precedes artifact generation.

## Build and Test (3.6)
- Generate build instructions + unit/integration/performance test instructions from the units' unit-test-instructions.md; dedupe identical commands.
- Create build-and-test/ files: build-instructions.md, unit-test-instructions.md, integration-test-instructions.md, performance-test-instructions.md, build-and-test-summary.md.
- 2-option completion message; wait for approval.

## Halt-and-ask on failure
- Any Bolt failure stops Construction even in autonomous mode: offer retry (re-run that Bolt) / skip (mark [S], dependents likely fail) / abort.
- Parallel batch: wait for the whole batch; preserve successful artifacts; present the choice for the failed Bolt only.

## Verification Gate 3 (Construction → Operation)
- Run aidlc_gate_check with phase=construction. Required artifacts (relative to <record>/construction/): test-results, quality-report, traceability.
