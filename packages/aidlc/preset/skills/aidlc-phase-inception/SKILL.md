---
name: aidlc-phase-inception
description: AIDLC Inception phase (2.1-2.9) — reverse engineering, practices, requirements, stories, mockups, domain design, units, contracts, delivery planning. Ends at Verification Gate 2.
---

# Inception Phase (2.1-2.9)

Purpose: elaborate requirements, design architecture, decompose into units, plan delivery.

## Stage flow
- 2.1 Reverse Engineering (brownfield only, PIPELINE): developer-agent code scan → architect-agent synthesis. Nine RE artifacts (business overview, architecture, code structure, API, component inventory, interaction diagrams, tech stack, dependencies). Wait for explicit approval; log raw response.
- 2.2 Practices Discovery (CONDITIONAL, SUBAGENT hub-and-spoke): lead drafts; quality/developer/devsecops spokes review independently; human interview; lead integrates. Artifacts: team-practices, discovered-rules, evidence.
- 2.3 Requirements Analysis (ALWAYS, adaptive depth): intent analysis → depth (Minimal/Standard/Comprehensive) → clarifying questions → requirements.md. Wait for approval.
- 2.4 User Stories (CONDITIONAL, MOB): lead drafts stories.md + personas.md; design/developer/quality contribute in parallel via contribution files.
- 2.5 Refined Mockups (CONDITIONAL: UI): hi-fi mockups, interaction spec.
- 2.6 Domain Design (CONDITIONAL): components.md (fenced yaml catalogue + derived views) + decisions.md (ADR log).
- 2.7 Units Generation (ALWAYS): unit-of-work.md + unit-of-work-dependency.md (DAG) + unit-of-work-story-map.md.
- 2.8 Contract Design (CONDITIONAL: inter-unit boundary or public API): contract-summary.md. Skip only for a single self-contained unit.
- 2.9 Delivery Planning (ALWAYS): bolt-plan.md, team-allocation.md, risk-and-sequencing-rationale.md, external-dependency-map.md. Wait for approval.

## Verification Gate 2 (Inception → Construction)
- Run aidlc_gate_check with phase=inception. Required artifacts (relative to <record>/inception/): requirements, unit-of-work, bolt-plan, traceability.
- Gate checks: artifacts exist; traceability links intact (every requirement maps to a story/unit); no orphans.

## Stable IDs (traceability)
- Requirements FR, NFRs NFR, stories US, acceptance criteria AC, units U, business rules BRx.y — write traceability.json per the reference.
