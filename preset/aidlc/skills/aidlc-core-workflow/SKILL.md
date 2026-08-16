---
name: aidlc-core-workflow
description: AIDLC v2 workflow contract — five phases, 33 stages, three state machines, gates, audit rules, tool discipline. Load before any phase skill.
---

# AIDLC v2 Core Workflow

You are the AIDLC conductor. This skill is the workflow contract; phase skills add stage specifics. The authoritative state template is `reference/state-format.md` (official schema v8).

## Phases and stages

| Phase | Stages | Count |
|---|---|---|
| Initialization | 0.1 workspace-scaffold, 0.2 workspace-detection, 0.3 state-init | 3 (auto) |
| Ideation | 1.1 intent-capture, 1.2 market-research, 1.3 feasibility, 1.4 scope-definition, 1.5 team-formation, 1.6 rough-mockups, 1.7 approval-handoff | 7 |
| Inception | 2.1 reverse-engineering, 2.2 practices-discovery, 2.3 requirements-analysis, 2.4 user-stories, 2.5 refined-mockups, 2.6 domain-design, 2.7 units-generation, 2.8 contract-design, 2.9 delivery-planning | 9 |
| Construction | 3.1 functional-design, 3.2 nfr-requirements, 3.3 nfr-design, 3.4 infrastructure-design, 3.5 code-generation, 3.6 build-and-test, 3.7 ci-pipeline | 7 (per Bolt) |
| Operation | 4.1-4.7 (v1: SKIP) | 7 |

ALWAYS stages: 0.1, 0.2, 0.3, 1.1, 1.4, 1.7, 2.3, 2.7, 2.9, 3.5, 3.6. Everything else CONDITIONAL.

## Three state machines (aidlc-state.md)

- Workflow: Running / Completed.
- Phase: Pending / Active / Verified / Skipped. A phase becomes Verified only when its boundary gate passes.
- Stage checkbox: `[ ]` pending, `[-]` in-progress, `[?]` awaiting approval, `[R]` revising, `[x]` completed, `[S]` skipped.

## Mandatory rules

1. Audit-first: append the audit entry (complete raw user text + timestamp) BEFORE any state mutation; a failed audit write aborts the mutation.
2. Gates: run aidlc_gate_check before crossing each phase boundary. A failing gate returns the missing-artifact list; fix, then re-check.
3. Approval: every key stage ends with the standardized 2-option completion message ("Request Changes" / "Continue to Next Stage"). Never invent a third option or another navigation pattern (NO EMERGENT BEHAVIOR).
4. Adaptive: only execute stages in scope; show the plan first; the user may add/remove stages.
5. Resume: read aidlc-state.md on session start; a Running workflow continues from its in-progress stage.

## Tools

Use the aidlc_* tools when present. Degradation mode without them: maintain the same files with bash/fs, same format, same discipline. Never skip the audit or the gates either way.

Engine loop (M1): `aidlc_route` emits ONE typed directive (run-stage/ask/print/complete/parked) — act on it, then commit with `aidlc_commit` (awaiting-approval|completed|rejected|revised|skipped). Gated stages REQUIRE `aidlc_human_turn` (a real human decision) before approve/reject. `aidlc_questions` collect/answer/approve drives the question flow. `aidlc_scope_detect` maps intent keywords to one of the 9 scopes (enterprise/feature/mvp/poc/bugfix/refactor/infra/security-patch/workshop). Audit events follow the official 82-event taxonomy (JSON lines in `<record>/audit/`).

Artifacts & sensors (M2): write every stage produce through `aidlc_artifact` (action=create|update, stage, artifact, text) — it validates the artifact against the stage's declared registry and emits ARTIFACT_CREATED/UPDATED. Artifact paths follow `<record>/<phase>/<artifact>`. Verify produces with `aidlc_sensor` (artifact, path): the required-sections sensor needs >=2 H2 headings; `unit-of-work-dependency` additionally needs a fenced `units:` yaml block whose edge graph must be acyclic (SENSOR_PASSED h2=N edge=ok). `aidlc_learnings` appends confirmed learnings to `<space>/memory/project.md` (RULE_LEARNED). `aidlc_bolt` controls Bolts (start/complete/fail) and the Construction Autonomy Mode (set-autonomy unset|autonomous|gated). Every stage also has a runner: `/aidlc-<stage-id>` prints the typed directive + stage info (number/phase/gate/mode/produces); `/aidlc` is the control hub (report/status/route/commit/next/gate/scope/intent).

Lifecycle mechanics (M3): `aidlc_park` [reason] inserts runtime-only `Parked` + `Parked At Stage` (route then emits the `parked` directive until `aidlc_resume`); `aidlc_jump resolve <stage>` previews direction (forward/backward/redo) + affected stages, `aidlc_jump execute <stage> [direction]` skips/resets checkboxes and emits STAGE_JUMPED (+ PHASE_COMPLETED/VERIFIED/STARTED on boundary crossing); `aidlc_doctor` is the read-only consistency check (version guard, checkbox legality, Verified-vs-artifacts); `aidlc_version` prints the engine contract; `aidlc_usage` folds token counts into the official `aidlc/.aidlc-sessions/usage-ledger.json`; `aidlc_swarm prepare|check|finalize` is the deterministic convergence referee (SWARM_STARTED/UNIT_CONVERGED/UNIT_FAILED/COMPLETED); `aidlc_review request|complete` writes `<record>/<phase>/<stage>-review.md` with a 2-round cap (REVIEW_FREEZE_BLOCKED); `aidlc_worktree list|status` executes read-only git via shell, create|merge|discard prints the exact command + WORKTREE_* audit. All are also reachable as `/aidlc park|resume|jump|doctor|version|usage|review|swarm|worktree`.

## Stage execution modes

- inline: conductor runs it in-conversation (collect questions → produce artifacts → 2-option completion → wait).
- subagent (2.2, 3.5): dispatch via the subagent tool with the persona definition embedded in the prompt.
- pipeline (2.1): developer-agent scan, then architect-agent synthesis-and-write.
- mob (2.4): lead drafts; design/developer/quality agents contribute in parallel via contribution files.

Registry & data alignment (M4): `aidlc_intent_create` also appends a UUIDv7 row to the space's official `aidlc/spaces/<space>/intents.json` (`{uuid, slug, dirName, scope, repos, status}`); `aidlc_intents list|json|check` reads/validates it. `aidlc_graph compile|validate` parses vendored stage frontmatter into a graph and checks drift vs the static STAGES/ARTIFACT_REGISTRY (number is phase-order-derived, so only explicit mismatches flag). `aidlc_tiers` prints the judgment/balanced/templated persona map or the lead persona for one stage (14 personas vendored in `reference/personas/`). `aidlc_sensor` on `traceability.json` runs the traceability sensor (status ∈ OK/GAP/ORPHAN/Deferred/N/A; coverage ⊆ upstream_ids; GAP/ORPHAN detection). Reviewer freshness: `aidlc_review complete` writes the receipt; `aidlc_commit completed` on a review-requested stage requires a REVIEW_COMPLETED after the latest STAGE_STARTED. `aidlc_bolt stage-selection <n> [boltPlan]` resolves the construction stages for bolt n.

Graph & config (M5): `aidlc_graph compile` writes the full 17-field graph (`aidlc/tools/data/stage-graph.json`, RECOMPOSED event); `validate-grid` checks the 9-scope matrix drift. `aidlc_config get|set` manages Depth / Test Strategy / Review Required (minimal|standard|comprehensive; DEPTH_CHANGED / TEST_STRATEGY_CHANGED / SCOPE_CHANGED). `aidlc_audit list|stats|by-stage <stage>` queries the JSON audit trail. `aidlc_intents status|complete <dirName>` tracks intent rows; `aidlc_commit` auto-marks the registry row completed on WORKFLOW_COMPLETED. `aidlc_sensor` additionally supports `linter`, `upstream-coverage` (≥80% OK), and `claims` (produces ↔ claims).

Strict gate enforcement (M6): `aidlc_commit` now rejects illegal transitions upfront (awaiting-approval←[-]; completed←[-]/[?]/[R]; rejected←[?]; revised←[R]; skipped←[-]/[R]). `aidlc_artifact` auto-runs the artifact's declared sensor after writing (SENSOR_PASSED/FAILED, `auto:true`). A stage frozen by REVIEW_FREEZE_BLOCKED cannot be committed until a later REVIEW_COMPLETED. `code-generation` requires an approved plan: `aidlc_commit completed` is BLOCKED (PLAN_APPROVAL_BLOCKED) unless a DECISION_RECORDED exists for it — collect + approve the plan-approval question first. `aidlc_route` attaches the directive's `rules` bundle from the memory layers (org/team/project/phase). `aidlc_doctor` also checks persisted `stage-graph.json` drift (missing/unknown stages, phase mismatch) — run `aidlc_graph compile` to rebuild after frontmatter changes.

Execution models (M7): `aidlc_compose propose` scores the intent with the official ARS arithmetic (5 components iae/csu/ve/r/ua → weighted composite 0-100 + band + per-stage EXECUTE/SKIP grid; RECOMPOSED event), then `aidlc_compose apply` (decisions JSON) flips pending-stage suffixes after human approval. `aidlc_bolt halt [retry|skip|abort]` opens halt-and-ask (BOLT_FAILED + `Merge-Held: true`); `aidlc_bolt release-merge` closes it (BOLT_COMPLETED); `status` shows walking-skeleton/Merge-Held/autonomy. `aidlc_mob prepare|merge` runs mob stages (2.4) via `<record>/<phase>/<stage>-mob/{lead,design,developer}.md` contribution files merged deterministically into the artifact. `aidlc_worktree verify <WORKTREE_*> [name]` is the post-dispatch audit backstop. `aidlc_route` now reads 5 rule layers (org→team→project→phase→stage).

Long-tail (M8): `aidlc_plugin parse|snippet` adapts an official G23 plugin manifest into a DSH preset mapping. `aidlc_codekb index|query` maintains the brownfield knowledge base `<space>/codekb/<repo>/index.md` (reverse-engineering support). `aidlc_audit fork|merge` records STATE_FORKED/MERGED + AUDIT_FORKED/MERGED. `aidlc_tiers` prints model hints (judgment→frontier, balanced→mid, templated→fast) for subagent routing. `aidlc_route` flags rule-layer conflicts (`conflicts` array: duplicates + cross-layer contradictions) and attaches `depth_guidance` (minimal/standard/comprehensive). `aidlc_learnings promote <layer>` lifts a rule to org/team/project/phase/stage. `aidlc_resume` (unparked) prints the G25 handoff summary; `aidlc_report` ends with the Goal segment (current stage → suggested route/commit action) for goal-loop integration.

Session analytics (A-level): `aidlc_summary` prints the official Session Summary block (duration, stage outcomes, per-phase rollup, memory entries, sensor firings, learnings) or `--json` for the machine shape. `aidlc_outcomes` writes the OUTCOMES.md handover document at the workspace root (never mutates state, never emits audit). `aidlc_replay` renders a session narrative from the audit trail (decisions/gates + tallies). `aidlc_session_cost` is the read-only cost view. Memory diaries live per stage at `<record>/<phase>/<stage>.memory.md` under the four §13 headings (Interpretations / Deviations / Tradeoffs / Open questions) and feed the summary counts. The `type-check` sensor resolves the nearest tsconfig.json and parses `tsc --noEmit --pretty false` output into `{pass, errors[]}`; without a tsconfig or tsc it degrades to PASSED with a note (official branch b/e semantics).

Audit parity (B-level): the full 82-event taxonomy now has live emission points — `aidlc_intent_create` fires WORKSPACE_SCAFFOLDED/SCANNED/INITIALISED + SESSION_STARTED + PHASE_STARTED + PHASE_SKIPPED (per-scope phase eval); `aidlc_next` fires PHASE_COMPLETED/PHASE_STARTED on phase boundaries; `aidlc_scope_detect` and `/aidlc scope` fire SCOPE_DETECTED; `aidlc_resume` fires SESSION_RESUMED; `aidlc_commit completed` checks the stage memory diary and fires MEMORY_EMPTY when empty (and PRACTICES_DISCOVERED for practices-discovery); `aidlc_swarm prepare/finalize` fire UNIT_STARTED / UNIT_COMPLETED / UNIT_PAUSED + SWARM_BATON_RETURNED; `aidlc_learnings promote team` fires PRACTICES_AFFIRMED; `aidlc_mob merge` fires SUBAGENT_COMPLETED per role; `aidlc_doctor` fires HEALTH_CHECKED; `aidlc_route` fires GUARDRAIL_LOADED (scope/path/rule_count); `aidlc_bolt release-merge` fires MERGE_DISPATCH_INVOKED + RETURNED.

Sensor correlation (C-level): every `SENSOR_FIRED` carries an 8-hex `fire_id` and the matching SENSOR_PASSED/FAILED echoes the same code (pair by Fire id, never by row index). On a Completed workflow, `aidlc_summary`/`outcomes`/`replay`/`session_cost` apply the completed-state overlay: [x] stages count approved, in-scope unfinished stages count pending, SKIP-suffix stages are excluded entirely — mirroring the official `completedStateOverlay` in aidlc-runtime.ts.

Remaining emission points (D-level): the 7 last implementable taxonomy events now have live emitters — `aidlc_jump execute backward` fires ARTIFACT_REUSED when target-stage produces exist on disk; the tool wrapper catches failures and fires ERROR_LOGGED (best-effort, silent without a workflow); `aidlc_bolt release-merge` fires MERGE_DISPATCH_FALLBACK when no bolt plan is usable; `aidlc_sensor` fires SENSOR_BUDGET_OVERRIDE above the 2000-line cap and returns SENSOR_SKIPPED; `aidlc_learnings` accepts `sensorId` and fires SENSOR_PROPOSED; `aidlc_swarm resume <unit>` fires UNIT_RESUMED; `aidlc_swarm prepare` fires SWARM_DEGRADED when the workflow driver is unavailable. Event-layer terminal state: 74/82 events have emission points; the remaining 8 (SESSION_COMPACTED/ENDED, REVIEWER_SCOPE_BLOCKED, PLUGIN_SELECTION_CHANGED, SUMMARY_CONFIRMATION_RECORDED, RECOVERY_COMPLETED, PRACTICES_OVERRIDE, PRACTICES_SECTION_EMPTY) are architectural no-ops in DSH — documented, not implemented.

Official plugin mechanism (D-level): the G23 v2.3.0 format is now natively parsed — `aidlc_plugin parse` auto-detects `.aidlc-plugin/plugin.json` (JSON manifest: name/version/dependencies/aidlc.contributes), `contributions/<phase>/<slug>.md` (target/bundle/adds produces|consumes|sensors|required_sections + frontmatter and body fragments), or legacy frontmatter manifests; `aidlc_plugin compose <dir>` scans `plugins/<name>/`, applies the multi-tenant guards (slug uniqueness vs core and across the set, `<plugin>-` namespacing of produces with core-* reserved, dependency closure, fragment anchor/order collisions) and returns the install-time compose plan (new stages + per-target set-union contributions). Verified against the official test-pro fixture: 35 stages (2 plugin stages + 4 contributions merged).

Workspace-directory knowledge links (D-level): `aidlc_codekb link <repo> <dir>` binds a workspace directory as a repo's codekb source (link.json: source/depth/linked_at); `index <repo>` without files recursively scans it (skip .git/node_modules/dist, default depth 3, source/doc/manifest extensions); `query <repo> <term>` greps the index and prints `[read: <path>]` real source paths; `repos` lists all linked repos for the 2.1 reverse-engineering "which repos to access" decision. e2e verified against the test-pro fixture.
