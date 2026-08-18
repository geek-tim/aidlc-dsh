# aidlc-state.md 格式契约（官方 schema v8）

来源：官方 `core/knowledge/aidlc-shared/state-template.md`。引擎写具体状态文件时按此契约；本文件不得手列 stage（以 `scripts/aidlc-state.mjs` 的 STAGES 为准）。

## 节与字段

## Project Information
- **Project** / **Project Type** (Greenfield|Brownfield) / **Scope** (slug) / **Start Date** (ISO 8601) / **State Version**: 8 / **Active Agent** / **Worktree Path** / **Bolt Refs** / **Practices Affirmed Timestamp**

## Scope Configuration
- **Stages to Execute**（逗号分隔 stage number）/ **Stages to Skip**（number: reason）/ **Depth** (Minimal|Standard|Comprehensive) / **Test Strategy**

## Workspace State
- **Project Root** / **Languages** / **Frameworks** / **Build System**

## Execution Plan Summary
- **Total Stages** / **Completed** / **In Progress**（当前 stage slug）

## Runtime State
- **Revision Count** / **Active Space** / **Intent Label**（v1 扩展字段，Task 11 对齐官方）

## Phase Progress
- **<Phase>**: Pending | Active | Verified | Skipped

## Stage Progress
- 每阶段一个 `### <PHASE> PHASE` 标题；每 stage 一行 `- [mark] <slug> — EXECUTE|SKIP: reason`
- mark: `[ ]` pending / `[-]` in-progress / `[?]` awaiting approval / `[R]` revising / `[x]` completed / `[S]` skipped

## Current Status
- **Lifecycle Phase**: READY|INITIALIZATION|IDEATION|INCEPTION|CONSTRUCTION|OPERATION / **Current Stage** / **Next Stage** / **Status**: Running|Completed / **Construction Autonomy Mode**: unset|autonomous|gated / **Last Updated**

## Session Resume Point
- **Last Completed Stage** / **Next Action** / **Pending Artifacts**

## 审计
- 目录 `audit/`，按日分片 `audit/YYYY-MM-DD.md`，行格式 `- HH:MM:SS <EVENT> <原文>`。审计先于状态变更。

## 记录目录
- `aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`；每阶段产物放在 `<record>/<phase>/` 下；门禁产物名见 `GATE_ARTIFACTS`。
