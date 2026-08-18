---
name: aidlc-phase-ideation
description: AIDLC Ideation phase (1.1-1.7) — validate the initiative: intent, market, feasibility, scope, team, mockups, approval. Ends at Verification Gate 1.
---

# Ideation Phase (1.1-1.7)

Purpose: validate the initiative before any design or build. Lead agents: aidlc-product-agent (1.1, 1.2, 1.4), aidlc-architect-agent (1.3), aidlc-delivery-agent (1.5, 1.7), aidlc-design-agent (1.6).

## Stage flow
- 1.1 Intent Capture & Framing (ALWAYS): record the intent statement + stakeholder map. Artifact: intent-statement. Ask clarifying questions per the question-format rules; retained assumptions require explicit confirmation.
- 1.2 Market Research (CONDITIONAL: new products/features): competitive analysis, build-vs-buy. Skip for bugfix/refactor/infra/security-patch.
- 1.3 Feasibility & Constraints (CONDITIONAL): feasibility assessment, constraint register, RAID log. Involve aws-platform + compliance agents.
- 1.4 Scope Definition (ALWAYS): scope document + intent backlog. Choose scope slug (poc/mvp/greenfield/brownfield/bugfix/refactor/security-patch...) and depth (Minimal/Standard/Comprehensive).
- 1.5 Team Formation (CONDITIONAL): team assessment, mob composition plan. Skip for poc/bugfix/refactor.
- 1.6 Rough Mockups (CONDITIONAL: UI projects): wireframes, user flows, concept deck.
- 1.7 Approval & Handoff (ALWAYS): initiative brief + decision log. Wait for explicit user approval (2-option message).

## Verification Gate 1 (Ideation → Inception)
- Run aidlc_gate_check with phase=ideation. Required artifacts (relative to <record>/ideation/): intent-statement, scope-document, initiative-brief.
- A failing gate returns the missing list; do not advance until it passes.

## Per-stage discipline
- Log every user input verbatim to audit/ before state changes.
- End each completed stage with the standardized 2-option completion message; wait for the choice.
- Update aidlc-state.md checkboxes ([x] completed, [?] awaiting approval) and Current Status after each stage.
