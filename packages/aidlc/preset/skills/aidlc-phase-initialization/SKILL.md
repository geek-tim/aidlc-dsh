---
name: aidlc-phase-initialization
description: AIDLC Initialization phase (0.1-0.3) — workspace scaffold, detection, state init. Runs automatically, no approval gates.
---

# Initialization Phase (0.1-0.3)

Purpose: bootstrap the workspace. All three stages run inline and automatically; no approval gates.

## 0.1 Workspace Scaffold
- Create/verify the intent record dir: `aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`.
- Use the `aidlc_intent_create` tool (args: space, label, project, scope, userInput). It writes aidlc-state.md, the audit shard, and detects the project type.
- If aidlc-state.md already exists: DO NOT recreate. Report the existing state and resume (read it, then proceed to the in-progress stage).

## 0.2 Workspace Detection
- Greenfield: no existing code/config manifests. Brownfield: code files or package manifests present.
- Record Languages / Frameworks / Build System under ## Workspace State in aidlc-state.md.

## 0.3 State Initialization
- Verify aidlc-state.md fields: State Version 8, Workflow Status Running, phases Initialization=Active, current stage workspace-scaffold.
- Log the original user request verbatim into the audit shard before any state write.

## Completion
- Initialization completes automatically when the intent is born. The workflow auto-proceeds to Ideation 1.1 — no user approval needed at this boundary.
