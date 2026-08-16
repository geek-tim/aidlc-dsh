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

## 2. 审计（audit/）— 已对齐（M1a 落地）✅

| 项 | 官方 | DSH v1+M1 | 状态 |
|---|---|---|---|
| 事件命名 | 82 个事件的严格分类学（见 `aidlc-shared/audit-format.md`） | ✅ 事件表 EVENTS（82 个官方名全量收录）；流程发射子集：WORKFLOW_STARTED/COMPLETED、PHASE_STARTED/VERIFIED、STAGE_STARTED/AWAITING_APPROVAL/REVISING/COMPLETED/SKIPPED、GATE_APPROVED/REJECTED、HUMAN_TURN、QUESTION_ANSWERED、DECISION_RECORDED | ✅ |
| 分片命名 | `<record>/audit/<host>-<clone>.md`（按克隆分片，位于 intent 记录目录内） | ✅ 同布局（host=`dsh`，clone=sessionId） | ✅ |
| 条目形态 | JSON 条目（eventType + 必填字段，工具原子发射，audit-first） | ✅ `{"eventType":...,"timestamp":...,...}` JSON 行，audit-first 原子性 | ✅ |
| audit-first 原子性 | ✅ 强制 | ✅ 强制（appendAudit 失败则不改状态） | ✅ |
| HUMAN_TURN 防自动批准 | record-human-turn hook | ✅ `aidlc_human_turn` 工具 + `aidlc_commit` 门禁校验（gate 打开后必须有 HUMAN_TURN） | ✅ |

## 3. 记录目录（aidlc/spaces/.../intents/）— 已对齐（M2 落地）✅

- 路径结构 `<workspace>/aidlc/spaces/<space>/intents/<YYMMDD>-<label>/` ✅ 一致。
- 阶段产物目录 `<record>/<phase>/` ✅（M2 `aidlc_artifact` 强制）。
- 产物名：M2 落地 ARTIFACT_REGISTRY（33 阶段 → 官方 artifact vocabulary 全量映射，含门禁产物 `traceability.json` / `requirements` / `unit-of-work` / `bolt-plan` / `test-results` / `quality-report` / `intent-statement` / `scope-document` / `initiative-brief` 及阶段专属产物如 `unit-of-work-dependency` / `code-generation-plan` 等）。`aidlc_artifact` 校验产物是否属于该阶段的声明注册表，非法产物拒绝写入。
- 运行时图：`<record>/runtime-graph.json` 每次 `aidlc_commit` 后原子重写（workflow_id / scope / started_at / status / 33 阶段 mark），与官方 runtime-graph 语义一致。
- memory/knowledge：创建时初始化 `<space>/memory/README.md`（5 层规则）与 `<space>/knowledge/README.md`（Tier 2）；`aidlc_learnings` 追加 `<space>/memory/project.md`（RULE_LEARNED）。

## 4. 明确偏差记录

1. **v1 扩展字段**：`## Runtime State` 增加 `Active Space` / `Intent Label`（官方不写这两个字段；官方从记录目录推断）。DSH 工具用它们定位记录目录。若与官方工具混用，官方会忽略这两个字段——无冲突，但官方不会维护它们。
2. **审计分片位置/命名**：✅ M1a 已对齐 `<record>/audit/<host>-<clone>.md`（host=dsh，clone=sessionId）。
3. **审计条目形态**：✅ M1a 已对齐 JSON 行（eventType + timestamp + fields）。
4. **STAGE_SKIPPED 事件**：✅ M1b `aidlc_commit --result skipped` 发射 STAGE_SKIPPED + 标 [S]（audit-first）。
5. **门禁实现**：✅ M4 落地 traceability sensor 精简版——`aidlc_sensor` 对 `traceability.json` 校验 coverage 状态枚举（OK/GAP/ORPHAN/Deferred/N/A）、coverage ⊆ upstream_ids、GAP/ORPHAN 检测（与官方 aidlc-sensor-traceability.ts 结果字段同名）。
6. **状态版本守卫**：✅ M3 落地 `classifyStateVersion`——pre-v8/future 拒绝推进；`aidlc_doctor` 报告版本种类（v8/pre-v8/future/missing）。
7. **阶段状态流转**：✅ M3 落地——`aidlc_jump` 跨相位时发射 PHASE_COMPLETED（forward 源相位）+ PHASE_VERIFIED + PHASE_STARTED（目标相位），与官方 jump 一致。
8. **产物名**：✅ M2 落地——ARTIFACT_REGISTRY 按官方 artifact vocabulary 全量映射；门禁产物沿用官方无扩展名文件名。
9. **sensor**：✅ M2 落地 required-sections（≥2 H2）+ unit-of-work-dependency 边图校验（无环）；✅ M4 落地 traceability sensor（见偏差 5）。
10. **Bolt 模型**：✅ M2 落地 `aidlc_bolt`（start/complete/fail + set-autonomy）；M3 `aidlc_swarm` 落地确定性收敛裁判；✅ M4 落地 `aidlc_bolt stage-selection <n> [boltPlan]`——从 bolt-plan 解析该 Bolt 的 construction stage 子集。
11. **park/resume**：✅ M3 落地——runtime-only `Parked` / `Parked At Stage` 字段（官方 aidlc-state.ts 语义），route 的 stale-by-progress parked directive，WORKFLOW_PARKED/UNPARKED 事件。
12. **jump**：✅ M3 落地——resolve（direction + affected_stages）/ execute（forward 标 [S]、backward/redo 重置、target [-]、scope 网格校验）+ STAGE_JUMPED。
13. **usage ledger**：✅ M3 落地——官方 `aidlc/.aidlc-sessions/usage-ledger.json`（schemaVersion 1，totals + byStage + byModel，无审计事件——账本即记录）。
14. **reviewer**：✅ M3 落地——REVIEW_REQUESTED/COMPLETED/CLASS_CHANGED/FREEZE_BLOCKED；receipt `<record>/<phase>/<stage>-review.md`；2 轮上限；✅ M4 落地新鲜性校验——`aidlc_commit completed` 对 review-requested 阶段要求最新 STAGE_STARTED 后的 REVIEW_COMPLETED（守卫在 commit，不在 review complete，避免死锁）。
15. **worktree**：✅ M3 落地——list/status 经 shell 只读执行；create/merge/discard 输出精确 git 命令 + WORKTREE_* 审计（DSH 沙箱内不代跑写操作）。
16. **intents.json 注册表**：✅ M4 落地（G24）——官方 `aidlc/spaces/<space>/intents.json`；UUIDv7（48-bit 时间戳前缀 + v7 版本位）、slugify、`<YYMMDD>-<slug>` dirName、`{uuid, slug, dirName, scope, repos, status}`；`aidlc_intents list|json|check`。
17. **阶段 frontmatter 编译**：✅ M4 落地（G26 精简）——`aidlc_graph compile|validate` 解析 vendored 33 个 stage frontmatter 为 graph 并校验与静态表漂移（number 由 phase 顺序派生，仅显式不一致报警）。
18. **tiers**：✅ M4 落地（G27）——PERSONAS（15 条，tier 来自官方 agent frontmatter）+ `personaForStage`（阶段 → lead persona）；`aidlc_tiers` 输出映射（模型路由提示）。
19. **persona vendored**：✅ M4 落地（G28）——operations/composer/architecture-reviewer 补入 `reference/personas/`（14 个官方 agent 全量）。
20. **G25 fresh-session handoff**：✅ 部分落地——`aidlc_intents` 列活动意图、`aidlc_report` 续接、注册表查询；自动 resume-rebind 随 DSH 会话机制（文档级）。
21. **G23 插件格式映射**：文档级（P3 长尾）——官方 plugin 目录格式 ↔ DSH preset/动态插件映射，未实现官方格式适配器。

## 5. 升级路径

- **状态 schema**：官方 `CURRENT_STATE_VERSION` 变更 → 同步 `scripts/aidlc-state.mjs` 的 `STATE_VERSION`、`reference/state-format.md`、插件内联段；旧状态文件按 `classifyStateVersion` 语义拒绝（✅ 偏差 6 已落地）。
- **vendored 内容**：`/tmp/aidlc-workflows`（v2 分支）重新 `cp` 到 `~/.dsh/.agent-presets/aidlc/reference/` 后跑 `node scripts/aidlc-state.test.mjs`（151 断言）+ 各里程碑集成断言。
- **审计对齐**：按偏差 2/3/4 逐项落地后更新本文档状态为 ✅。
