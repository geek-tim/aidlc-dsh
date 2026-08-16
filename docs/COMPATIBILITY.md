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
22. **阶段图全量编译 + 配置**：✅ M5 落地——`aidlc_graph compile` 输出 17 字段完整 graph（consumes / requires_stage / sensors / reviewer / review_class 等）持久化 `aidlc/tools/data/stage-graph.json`（RECOMPOSED 事件）；`validate-grid` 校验 Stage-by-Scope 网格漂移；`aidlc_config` 读写 Depth / Test Strategy / Review Required（minimal|standard|comprehensive；DEPTH_CHANGED / TEST_STRATEGY_CHANGED / SCOPE_CHANGED）。
23. **附加 sensors**：✅ M5 落地——linter（headings / kebab-case / trailing）、upstream-coverage（≥80% OK 比率）、claim-sources（produces ↔ claims 双向核对），与官方 6 传感器集对齐（required-sections、traceability 见偏差 9/5）。
24. **审计查询层**：✅ M5 落地——`aidlc_audit list|stats|by-stage`（byEvent/byStage 计数），支持活动追踪与事件回查。
25. **intents 生命周期**：✅ M5 落地——`aidlc_intents status|complete`（状态 running→completed）；`aidlc_commit` 在 WORKFLOW_COMPLETED 时自动标记注册表行 completed（slugify(label) ↔ dirName 匹配）。
26. **state-transition-guard**：✅ M6 落地——`aidlc_commit` 前置显式转换矩阵（awaiting-approval←[-]；completed←[-]/[?]/[R]；rejected←[?]；revised←[R]；skipped←[-]/[R]），非法转换 BLOCKED（不写状态、不写事件）。
27. **run-sensors hook**：✅ M6 落地——`aidlc_artifact` 写产物后自动运行该产物声明的传感器（required-sections / traceability），发射 SENSOR_PASSED/FAILED（`auto:true`），与官方 run-sensors 一致。
28. **reviewer freeze + plan-approval guard**：✅ M6 落地——`aidlc_commit` 对 REVIEW_FREEZE_BLOCKED 后无新 REVIEW_COMPLETED 的阶段 BLOCKED；code-generation completed 必须已有 DECISION_RECORDED（否则 BLOCKED + PLAN_APPROVAL_BLOCKED），对齐官方 plan-approval-guard 的"总是要求批准"语义。
29. **deliver-stage-rules**：✅ M6 落地——`aidlc_route` 指令附带 `rules` 束（org/team/project/phase 四层 memory 文件的 bullet 规则，按层前缀），对齐官方 steering 规则分发。
30. **graph 漂移医生**：✅ M6 落地——`aidlc_doctor` 校验持久化 `stage-graph.json`（缺失/未知阶段、phase 错配），配合 `aidlc_graph compile` 修复后 DOCTOR_OK。
31. **ARS compose（自适应作曲器）**：✅ M7 落地（M7a）——官方 `ars-priors.json` 全量内联（5 组件权重、band 边界、EV 阈值、33 阶段 cost/targets/role/projectTypes）；`aidlc_compose propose` 计算加权复合 + band + 每阶段 EXECUTE/SKIP 网格（EV 筛选、phase-gate 折叠、COMPLETED 优先、greenfield 跳过 RE）并发射 RECOMPOSED；`apply` 翻转 pending 后缀（EXECUTE 保持 [ ]、SKIP 标 [S]）。
32. **Bolt 完整状态机**：✅ M7 落地（M7b）——walking-skeleton flag、halt-and-ask（`aidlc_bolt halt retry|skip|abort` → BOLT_FAILED + `Merge-Held: true` runtime 字段，skip 附加 STAGE_SKIPPED）、`release-merge`（清 held + BOLT_COMPLETED）、`status` 摘要；Merge-Held 为内部协调状态不发射审计（官方语义）。
33. **mob 并行执行**：✅ M7 落地（M7c）——`aidlc_mob prepare|merge` 读写 `<record>/<phase>/<stage>-mob/{lead,design,developer}.md` 贡献文件并确定性汇合写入阶段产物（含自动传感器）；子代理并行派发由 conductor 按 stage mode 执行。
34. **5 层规则束**：✅ M7 落地（M7d）——`aidlc_route` 规则读取扩展为 org → team → project → phase → stage 五层（strict-additive），与官方 steering 层序一致。
35. **statusline 深化**：✅ M7 落地（M7e）——client 面板新增门禁徽标（下一门禁阶段 + 缺失产物提示）与 usage 段（ledger totals），RPC get-state 附加 gate/usage 字段。
36. **worktree verify**：✅ M7 落地（M7f）——`aidlc_worktree verify <WORKTREE_*> [name]` 回查审计最近匹配事件（默认 60s 新鲜度），输出 verified/absent/stale，对齐官方 post-dispatch backstop。
37. **G23 插件格式适配器**：✅ M8 落地（M8a）——`aidlc_plugin parse|snippet` 读取插件 manifest（frontmatter id/name/version/stages/agents/scopes/sensors/rules）校验并生成 DSH preset 映射片段（阶段 runner、persona、规则贡献），additive seam 文档化。
38. **G25 自动 resume-rebind**：✅ M8 落地（M8b）——`aidlc_resume` 非 parked 时输出续接摘要（活动意图 + 当前阶段 + 建议动作：aidlc_route → act → aidlc_commit），`activeIntentSummary` 过滤 running 注册表行。
39. **codekb（brownfield 知识库）**：✅ M8 落地（M8c）——`aidlc_codekb index|query` 写 `<space>/codekb/<repo>/index.md` 条目（路径/类型/摘要/阶段引用）并 grep 查询，服务 reverse-engineering 阶段。
40. **状态 fork/merge**：✅ M8 落地（M8d）——`aidlc_audit fork|merge` 发射 STATE_FORKED/MERGED + AUDIT_FORKED/MERGED 事件链；`forkStatePatch`/`mergeStatePatch` 提供字段/checkbox 并集语义（B 胜出、A completed 保留、runtime 字段豁免）。
41. **tier → 模型路由**：✅ M8 落地（M8e）——`tierModelHint`（judgment→frontier / balanced→mid-tier / templated→fast）附加于 `aidlc_tiers` 输出，供子代理 provider/model 选择（preset 层）。
42. **5 层规则冲突门**：✅ M8 落地（M8f）——`ruleConflictCheck` 检测同层重复 + 跨层矛盾（否定/许可动词剥离 + 核心词归一排序后极性比对），`aidlc_route` 附带 `conflicts` 数组；`aidlc_learnings promote <layer>` 实现 practices-promote。
43. **goal 集成**：✅ M8 落地（M8g）——`goalDirective` 输出当前阶段/标记/下一动作建议，`aidlc_report` 附加 Goal 段，供 DSH goal 回合自动 route/commit 转发。
44. **深度指导内容**：✅ M8 落地（M8h）——`depthGuidance(depth, stage)` 按 minimal/standard/comprehensive 输出意图/产物/审查三档指导，`aidlc_route` 指令附带 `depth_guidance`。
45. **runtime-graph 深化**：✅ A 级落地（A2）——`runtimeStageRow`/`runtimeGraphFull` 输出官方 RuntimeStage 形状（stage_slug/started_at/completed_at/agent/memory_path/memory_entries/memory_breakdown/sensor_firings/outcome/learnings_captured，outcome 三态 approved/failed/pending）；memory 日记按阶段独立文件 `<record>/<phase>/<stage>.memory.md`，`parseMemoryHeadings` 按 §13 四标题计数（跳过引用/注释/围栏）；`fireId` 8-hex 关联码。
46. **runtime summary 三件套**：✅ A 级落地（A1）——`aidlc_summary`（`aidlc-runtime.ts summary --json` 等价：stages/by_phase/memory/sensors/learnings + duration_minutes，含 renderSummary 官方格式）、`aidlc_outcomes`（工作区根 OUTCOMES.md 交接文档，不改状态不发射审计）、`aidlc_replay`（审计叙事回放）、`aidlc_session_cost`（只读成本视图）——对应官方 outcomes-pack/replay/session-cost 三个 skill。
47. **type-check sensor**：✅ A 级落地（A3）——第 6 个传感器：tsconfig 向上探测（`findTsconfig`）+ `tsc --noEmit --pretty false` 输出解析（`{pass, errors[{file,line,column,message}]}` 官方锁定形状）；无 tsconfig / 工具不可用降级 PASSED（official branches b/e，note=no-tsconfig-found / tool-unavailable）。
48. **初始化事件链**：✅ B 级落地——`aidlc_intent_create` 按官方 handleInit 语义发射 WORKSPACE_SCAFFOLDED / WORKSPACE_SCANNED / WORKSPACE_INITIALISED（fire in addition to STAGE_COMPLETED）+ SESSION_STARTED（source=startup）+ PHASE_STARTED（initialization）+ PHASE_SKIPPED（per-phase scope eval：scope 无该相位任何 EXECUTE 阶段时）。
49. **相位边界事件**：✅ B 级落地——`aidlc_next` 跨相位时发射 PHASE_COMPLETED（from/to）+ PHASE_STARTED（stage_count=scope 内阶段数）；`aidlc_jump execute` 已含 PHASE_COMPLETED/PHASE_VERIFIED/PHASE_STARTED（官方 aidlc-state.ts advance/jump 语义）。
50. **会话/导航事件**：✅ B 级落地——`aidlc_scope_detect` 与 `/aidlc scope` 发射 SCOPE_DETECTED（Detected scope/Input text/Source=keyword）；`aidlc_resume` 非 parked 续接时发射 SESSION_RESUMED（source=resume）。
51. **MEMORY_EMPTY**：✅ B 级落地——`aidlc_commit` completed 后检查该阶段 memory 日记 `<rec>/<phase>/<stage>.memory.md`，§13 四标题下零条目即发射 MEMORY_EMPTY（官方 aidlc-runtime.ts compile 发射条件：approved 且 memory_entries === 0）；工具与 `/aidlc commit` 双路径一致。
52. **单元生命周期事件**：✅ B 级落地——`aidlc_swarm prepare` 对每 unit 发射 UNIT_STARTED；`finalize` merged → UNIT_COMPLETED、failed → UNIT_PAUSED（reason）+ SWARM_BATON_RETURNED（官方 swarm referee baton 行）。
53. **practices 事件**：✅ B 级落地——`aidlc_commit` 完成 practices-discovery 时发射 PRACTICES_DISCOVERED（sources_scanned/drafts_produced）；`aidlc_learnings promote team` 发射 PRACTICES_AFFIRMED（官方 practices-promote 认可门）。
54. **子代理完成事件**：✅ B 级落地——`aidlc_mob merge` 对每个角色贡献发射 SUBAGENT_COMPLETED（agent_type=role），对齐官方 hooks/aidlc-log-subagent.ts。
55. **健康/护栏/派发事件**：✅ B 级落地——`aidlc_doctor` 完成时发射 HEALTH_CHECKED（request/details）；`aidlc_route` 解析规则束时发射 GUARDRAIL_LOADED（scope/path/rule_count）；`aidlc_bolt release-merge` 发射 MERGE_DISPATCH_INVOKED + MERGE_DISPATCH_RETURNED 成对（官方 dispatch-event 括号语义）。
56. **fire_id 关联码**：✅ C 级落地（C4）——`aidlc_sensor` 与 `aidlc_artifact` 自动传感器按官方"按 Fire id 配对"语义：SENSOR_FIRED 生成 8-hex `fire_id`，SENSOR_PASSED/FAILED 回显同一码；runtime-graph sensor_firings 填充回退 `fireId()`。
57. **completed-state overlay**：✅ C 级落地（C3）——`completedStateOverlay(parsed)`（Status=Completed 时 [x]→approved、非 SKIP 标记→pending、[S]→排除）+ `runtimeSummaryWithOverlay(graph, parsed)`（覆盖单实例行 outcome + 补入从未开始的 EXECUTE 行 + duration 保持 graph 最新 completed_at）；`aidlc_summary`/`outcomes`/`replay`/`session_cost` 全部接入。`memoryEmptyStages` 提供 MEMORY_EMPTY 检查的引擎侧判定。
58. **ARTIFACT_REUSED**：✅ D 级落地（D1）——`aidlc_jump execute backward` 检测目标阶段已存在产物（`reusableArtifacts` 引擎函数：注册表 produces ∩ 磁盘文件），发射 {stage, artifacts}，对齐官方 reuse-artifact 决策。
59. **ERROR_LOGGED**：✅ D 级落地（D1）——tool() 包装器 catch 路径经 `appendAuditBestEffort`（无工作流静默）发射 {tool, error}，对齐官方 error() helper；失败不阻断原工具。
60. **MERGE_DISPATCH_FALLBACK**：✅ D 级落地（D1）——`aidlc_bolt release-merge` 无可用 bolt plan（无参数/解析空/无 bolts 标记）时发射 {bolt, reason:'bolt-plan-missing', defaults:'org defaults'} 并回退，对齐官方 dispatch-event FALLBACK。
61. **SENSOR_BUDGET_OVERRIDE**：✅ D 级落地（D1）——`aidlc_sensor` 输入 >2000 行（`sensorBudgetExceeded` 引擎函数，官方三层预算简化单层）发射 {sensor, cap, observed} 并返回 SENSOR_SKIPPED。
62. **SENSOR_PROPOSED**：✅ D 级落地（D1）——`aidlc_learnings` 可选 `sensorId` 参数绑定项目级传感器，发射 {sensor, stage}，对齐官方 learning-gate persist。
63. **UNIT_RESUMED**：✅ D 级落地（D1）——`aidlc_swarm resume <unit>` 子动作发射 {unit, stage}，对齐官方 unit resume（暂停单元显式恢复）。
64. **SWARM_DEGRADED**：✅ D 级落地（D1）——`aidlc_swarm prepare` 探测 workflow 驱动服务不可用（`ctx.get('workflow') === undefined`）发射 {requested:'workflow', fallback:'subagent'}，对齐官方 loud-degrade。
65. **G23 插件机制（官方 v2.3.0 格式）**：✅ D 级落地（D2）——`parsePluginManifestJson` 解析官方 `.aidlc-plugin/plugin.json`（name/version semver/dependencies/aidlc.contributes，kebab-case + 非 core 守卫）；`parsePluginContribution` + `parseYamlish` 解析贡献文件（target/bundle/adds: produces|consumes|sensors|required_sections|scopes|requires_stage + fragments 含正文散文块）；`composePlugins` 实现官方安装时 N 路组合（slug 唯一 vs core + 跨插件、依赖闭包、bundle 名匹配、fragment anchor/order 冲突、确定性排序）；`pluginNamespaceViolations` 多租户命名空间守卫（产物 `<plugin>-` 前缀、core-* 保留）；`aidlc_plugin parse` 自动检测 JSON manifest/贡献文件/旧式 frontmatter，`compose <dir>` 扫描插件目录返回组合计划。e2e 用官方 test-pro 插件验证：COMPOSE_OK 35 阶段（2 插件阶段 + 4 贡献合并）。

66. **codekb 工作区目录链接**：✅ D 级落地（D3）——`aidlc_codekb link <repo> <dir>` 把工作区指定目录链接为知识库源（`<space>/codekb/<repo>/link.json`：source/depth/linked_at）；`index` 无 files 时递归扫描链接目录（`codekbSkipDir` 跳过 .git/node_modules/dist 等、默认 depth 3、`codekbIndexable` 限定源码/文档/清单扩展名）；`query` 命中附 `[read: <path>]` 真实可读源路径；`unlink` 断链保留索引；`repos` 汇总全部已链接仓库（含条目数、链接日期），供 2.1 reverse-engineering 阶段"意图需要访问哪些仓库"决策。e2e 已验证：link→index（3 条目）→query（真实路径）→repos 全链路。

67. **MCP 桥接（零依赖 stdio 客户端）**：✅ D 级落地（D4）——`aidlc_mcp configure|connect|call|status|disconnect`：configure 读取 `aidlc/mcp.json` 服务器清单（`parseMcpConfig`：name/command/args/env、kebab-case 校验、重名拒绝）；connect 经 `ctx.subprocess.spawn` 双工通道（stdin Writable/stdout Readable/terminate）启动每台 stdio 服务器，JSON-RPC 2.0 单行分帧（`mcpParseLine`），握手 initialize（protocolVersion 2024-11-05）→ notifications/initialized → tools/list（`mcpNextId`/`mcpRequest`/`mcpNotify`），并将每个远端工具以 `aidlc_mcp_<server>_<tool>` 注册进本 AIDLC 会话作用域（`harness.defineTool` 标记 + `ctx.tools.register`，会话级隔离、其他会话不可见），调用即 tools/call 参数透传（`mcpToolParams` 映射 inputSchema）；status 列出连接与工具数；disconnect 终止子进程 + 注销全部桥工具。e2e 已验证全链路：configure（1 server）→ connect（MCP_CONNECTED 1/1、echo 2 tools、无 Failures）→ call echo/echo `{"text":"hi"}` → `echo: hi`、call echo/add `{"a":2,"b":3}` → `sum: 5` → 直接调用已注册工具（aidlc_mcp_echo_echo/add 生效）→ status（pid）→ disconnect（terminated，再调用报 unknown tool）。

**事件层终态**：82 事件中 74 个有发射点（A 级 3 + B 级 33 + C 级 4 + D 级 7 + M1-M8 基线 27）；剩余 8 个为架构性不可行（SESSION_COMPACTED/SESSION_ENDED 无 DSH 会话钩子、REVIEWER_SCOPE_BLOCKED 无 per-unit reviewer 域、PLUGIN_SELECTION_CHANGED 无插件选择机制、SUMMARY_CONFIRMATION_RECORDED 无 consolidated-summary、RECOVERY_COMPLETED 无 compaction 确认、PRACTICES_OVERRIDE/SECTION_EMPTY 简化 practices 无回退路径）——仅文档化不实现。

## 5. 升级路径

- **状态 schema**：官方 `CURRENT_STATE_VERSION` 变更 → 同步 `scripts/aidlc-state.mjs` 的 `STATE_VERSION`、`reference/state-format.md`、插件内联段；旧状态文件按 `classifyStateVersion` 语义拒绝（✅ 偏差 6 已落地）。
- **vendored 内容**：`/tmp/aidlc-workflows`（v2 分支）重新 `cp` 到 `~/.dsh/.agent-presets/aidlc/reference/` 后跑 `node scripts/aidlc-state.test.mjs`（151 断言）+ 各里程碑集成断言。
- **审计对齐**：按偏差 2/3/4 逐项落地后更新本文档状态为 ✅。
