# AIDLC v2 × DSH — 官方兼容性对照

日期：2026-08-16
对照源：`awslabs/aidlc-workflows` v2 分支（vendored 快照）

## 1. 状态文件（aidlc-state.md）— 已对齐 ✅

产出格式逐字对照官方 `core/knowledge/aidlc-shared/state-template.md`（schema v8）：

| 节 | 状态 |
|---|---|
| Project Information（Project / Project Type / Scope / Start Date / **State Version**: 8 / Active Agent / Worktree Path / Bolt Refs / Practices Affirmed Timestamp） | ✅ 一致 |
| Scope Configuration（Stages to Execute / Stages to Skip / Depth / Test Strategy） | ✅ 一致 |
| Workspace State（Project Root / Languages / Frameworks / Build System） | ✅ 一致 |
| Execution Plan Summary（Total Stages / Completed / In Progress） | ✅ 一致 |
| Runtime State（Revision Count） | ✅ 一致（另有 v1 扩展字段，见偏差 1） |
| Phase Progress（Pending/Active/Verified/Skipped） | ✅ 一致 |
| Stage Progress（`- [mark] <slug> — EXECUTE|SKIP: reason`；mark 集 `[ ] [-][?][R][x][S]`） | ✅ 一致 |
| Current Status（Lifecycle Phase / Current Stage / Next Stage / Status / Construction Autonomy Mode / Last Updated） | ✅ 一致 |
| Session Resume Point（Last Completed Stage / Next Action / Pending Artifacts） | ✅ 一致 |

`- **State Version**: 8` 行与官方分类正则 `^- \*\*State Version\*\*:[ \t]*(\S+)[ \t]*$` 完全匹配（无尾随内容）。官方 `CURRENT_STATE_VERSION = "8"`（`core/tools/aidlc-lib.ts`）。

三态机字段语义一致：workflow Running/Completed；phase Pending/Active/Verified/Skipped；stage `[-]` working / `[?]` awaiting / `[R]` revising / `[x]` complete / `[S]` skipped。

## 2. 审计（audit/）— 部分对齐 ⚠️

| 项 | 官方 | v1 DSH | 状态 |
|---|---|---|---|
| 事件命名 | 82 个事件的严格分类学（WORKFLOW_STARTED / PHASE_STARTED / PHASE_COMPLETED / PHASE_VERIFIED / STAGE_STARTED / STAGE_COMPLETED / STAGE_SKIPPED …，见 `aidlc-shared/audit-format.md`） | 使用官方事件名子集：WORKFLOW_STARTED、STAGE_STARTED、STAGE_COMPLETED、PHASE_VERIFIED + 自由文本 SKIP 记录 | ⚠️ 事件名已对齐；自由文本 SKIP 未用 STAGE_SKIPPED 事件 |
| 分片命名 | `<record>/audit/<host>-<clone>.md`（按克隆分片，位于 intent 记录目录内） | `<workspace>/audit/YYYY-MM-DD.md`（按日分片，工作区根） | ⚠️ 偏差 2 |
| 条目形态 | JSON 条目（eventType + 必填字段，工具原子发射，audit-first） | 行式 `- HH:MM:SS <EVENT> <text>` | ⚠️ 偏差 3 |
| audit-first 原子性 | ✅ 强制 | ✅ 强制（appendAudit 失败则不改状态） | ✅ |

## 3. 记录目录（aidlc/spaces/.../intents/）— 部分对齐 ⚠️

- 路径结构 `<workspace>/aidlc/spaces/<space>/intents/<YYMMDD>-<label>/` ✅ 一致。
- 阶段产物目录 `<record>/<phase>/` ✅（v1 使用）。
- 产物文件名：门禁产物 `traceability.json` / `requirements` / `unit-of-work` / `bolt-plan` / `test-results` / `quality-report` / `intent-statement` / `scope-document` / `initiative-brief` — v1 curated 子集，与官方 artifact vocabulary（`docs/reference/16-artifact-vocabulary.md`）的映射需在 v2 阶段逐一核对（官方部分产物为目录或带扩展名的文件）。

## 4. 明确偏差记录

1. **v1 扩展字段**：`## Runtime State` 增加 `Active Space` / `Intent Label`（官方不写这两个字段；官方从记录目录推断）。DSH 工具用它们定位记录目录。若与官方工具混用，官方会忽略这两个字段——无冲突，但官方不会维护它们。
2. **审计分片位置/命名**：v1 用 `<workspace>/audit/YYYY-MM-DD.md`；官方用 `<record>/audit/<host>-<clone>.md`。v2 对齐方案：改为按 intent 记录目录分片，分片名 `<host>-<clone>`（DSH 会话 id 作 clone）。
3. **审计条目形态**：v1 行式文本；官方 JSON 条目（AuditEntryInput）。v2 对齐方案：改 JSON 行（`{"eventType":"...","timestamp":"...","..."}`）并实现 82 事件子集的必填字段校验。
4. **STAGE_SKIPPED 事件**：v1 跳过由 conductor 自由文本记录；官方有 STAGE_SKIPPED 事件 + `aidlc-state skip`。v2 对齐方案：`aidlc_skip` 工具（audit-first 发射 STAGE_SKIPPED + 标 [S]）。
5. **门禁实现**：v1 只做产物存在性检查；官方 gate 还做 traceability 链接完整性、孤儿产物、一致性检查（sensors）。v2 对齐方案：实现 traceability sensor 精简版（requirements→story→unit→code 映射校验）。
6. **状态版本守卫**：v1 不校验 State Version；官方 `classifyStateVersion` 拒绝 pre-v8/future。v2 对齐方案：`aidlc_report`/`aidlc_next` 读状态时校验版本。
7. **阶段状态流转**：v1 的 phase 只在 gate 通过后置 Verified；官方还有 PHASE_COMPLETED/PHASE_STARTED 事件。v2 对齐方案：边界时发射 PHASE_STARTED（跨入）/PHASE_COMPLETED（跨出）事件。
8. **产物名**：`requirements` / `unit-of-work` / `bolt-plan` 等 v1 用无扩展名文件；官方产物清单见 artifact vocabulary，部分为 `*.md`。v2 逐个核对。

## 5. 升级路径

- **状态 schema**：官方 `CURRENT_STATE_VERSION` 变更 → 同步 `scripts/aidlc-state.mjs` 的 `STATE_VERSION`、`reference/state-format.md`、插件内联段；旧状态文件按官方 `classifyStateVersion` 语义拒绝（偏差 6 落地后）。
- **vendored 内容**：`/tmp/aidlc-workflows`（v2 分支）重新 `cp` 到 `~/.dsh/.agent-presets/aidlc/reference/` 后跑 `node scripts/aidlc-state.test.mjs`（12 断言）+ Task 8/10 集成断言。
- **审计对齐**：按偏差 2/3/4 逐项落地后更新本文档状态为 ✅。
