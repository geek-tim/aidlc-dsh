# AIDLC v2 × DSH — 下一阶段完整对齐规划（M5-M8）

日期：2026-08-16
依据：`docs/GAP-ANALYSIS.md`（16 能力域 / 28 差距）+ `docs/ACCEPTANCE-REPORT.md`（M1-M4 验收通过）
原则：互操作红线不变（`aidlc-state.md` schema v8 逐字兼容）；引擎住在确定性代码；DSH 原生替代优先于官方格式移植。

## 现状速览

- ✅ M1-M4 已交付：27 工具 + 33 运行器 + /aidlc + UI；151/151 测试；21 条兼容偏差 18 ✅。
- ⚠️ 剩余：G23（插件格式适配器，文档级）、G25（自动 resume-rebind，部分）、G26（完整 frontmatter 管线，精简版）。
- 未覆盖官方面：6 sensors 中缺 4（linter/type-check/upstream-coverage/claim-sources）；17 hooks 全部未做 DSH 等价物；depth config（minimal/standard/comprehensive）；Bolt 完整状态机（walking-skeleton/halt-and-ask/Merge-Held/release-merge）；compose（AR 熵评估）；steering；codekb（brownfield 知识库）；audit 查询/分类；状态 fork/merge。

---

## M5 — 协议完备（P1 级，浅层但高价值）

| # | 差距 | 官方行为 | DSH 落地 | 验收 |
|---|---|---|---|---|
| M5a | **完整 frontmatter 管线（G26 全量）** | `aidlc-graph compile` 产出 `stage-graph.json`（33 条含 consumes/requires_stage/lead_agent/sensors/scopes） | `aidlc_graph compile` 落盘 `<workspace>/aidlc/tools/data/stage-graph.json`；`validate-grid` 校验 scope-grid 漂移 | 官方 33 文件 → graph JSON 与 dist 快照 diff=0 |
| M5b | **depth config** | `aidlc config set depth minimal\|standard\|comprehensive`；影响阶段执行深度 | `aidlc_config` 工具（get/set）+ 状态文件 `Depth` 字段已存在 → 接入 `defaultState` 与 runner 提示 | config 往返 + stageRunnerInfo 输出 depth |
| M5c | **test-strategy / review override** | `config set test-strategy minimal`、`review true\|false` | 同 M5b（`Test Strategy` 字段已有）+ review override 接 review 守卫 | config get 显示三键 |
| M5d | **sensor 扩展（4 个）** | linter（文件结构/规范）、type-check（编译）、upstream-coverage（upstream 引用覆盖）、claim-sources（子代理声明 vs 产物） | 引擎纯函数：`lintCheck`（kebab 命名/目录节）、`coverageCheck`（traceability 上游引用率）、`claimsCheck`（subagent 报告声明）；type-check 经 shell（只读） | 正/负例单测 + e2e |
| M5e | **audit 查询层** | `aidlc-audit` 查询/统计（按事件、按阶段、分类） | `aidlc_audit list\|stats\|by-stage` 子动作 + RPC 扩展 | e2e：事件分类统计 |
| M5f | **usage/metrics 自动折叠** | fold-usage hook：每次 llm 调用后折叠，幂等游标 | Host 侧在工具执行后经 `tokenMeter` 折叠进 ledger（`ctx.interval` 守护）；`aidlc_metrics` 输出 totals/byModel/byStage | 会话运行后 ledger 自动增长 |
| M5g | **intents 注册表完备** | status 更新（running→completed）、repos、`updateIntentStatus`、注册表↔目录一致性检查 | `aidlc_intents` 加 `status` 子动作（workflow Completed 时自动标 completed）+ `check` 增强（dirName 匹配） | 完成工作流后 status=completed |

## M6 — 机制完备（P2 级，hooks 的 DSH 等价物）

| # | 差距 | 官方 hook | DSH 落地 | 验收 |
|---|---|---|---|---|
| M6a | **state-transition-guard** | advance/gate/skip/reject 前的合法转换校验 | 引擎 `transitionGuard(parsed, from, to, action)` 纯函数；`aidlc_commit`/`aidlc_next` 调用 | 非法转换全拒绝单测 |
| M6b | **validate-state + doctor 扩展** | validate-state hook（状态合法 + 传感器） | `aidlc_doctor` 加传感器抽检 + 注册表/usage 一致性 | doctor 检出注入损坏 |
| M6c | **run-sensors 自动触发** | 写产物后自动跑 sensors | `aidlc_artifact` 写入后自动跑该产物声明的 sensor（required-sections/traceability） | 写产物 → 自动 SENSOR_* 审计 |
| M6d | **record-human-turn 强化** | 任何人工输入入审计 | 已有 `aidlc_human_turn`；补 UI/命令输入事件监听（conversation 域事件 → HUMAN_TURN） | 面板输入 → 审计 |
| M6e | **reviewer-scope + review-freeze** | 评审者作用域限定；freeze 后不可改 | `aidlc_review` 加 scope 参数（评审人域）；freeze 后 `aidlc_commit` 拒绝 | 越权评审拒绝 |
| M6f | **plan-approval-guard** | 代码生成前计划批准门禁 | `aidlc_commit` 对 code-generation 前置 `aidlc_plan_approve`（PLAN_APPROVAL_BLOCKED） | 未批准 → BLOCKED |
| M6g | **session-start/end 事件** | SESSION_STARTED/SESSION_RESUMED/SESSION_ENDED | Host apply 时 + 会话结束钩子发射 | 审计含 session 事件 |
| M6h | **log-subagent** | 子代理派发/返回入审计 | SUBAGENT_COMPLETED 事件（子代理返回后自动） | 派发 → 审计 |
| M6i | **deliver-stage-rules** | 阶段规则随 directive 交付 | `aidlc_route` directive 附 `rules`（memory 层） | directive 含规则 |
| M6j | **sync-workflow-state / rebuild-stage-graph** | 状态↔图同步；重建 | `aidlc_graph validate` 落盘 + `aidlc_doctor` 检查 graph 漂移 | 手工改状态 → doctor 报漂移 |

## M7 — 执行模型完备（P3 级，深度对齐）

| # | 差距 | 官方行为 | DSH 落地 | 验收 |
|---|---|---|---|---|
| M7a | **compose（自适应作曲器）** | AR 熵评估 → EXECUTE/SKIP 网格 → 人审批 → 落 EXECUTE/SKIP 后缀 | `aidlc_compose` 工具：读阶段依赖图 + 意图复杂度 → 候选网格 + `RECOMPOSED` 事件；审批后写 `Stages to Execute/Skip` 后缀 | compose 建议 + 审批 + 后缀生效 |
| M7b | **Bolt 完整状态机** | walking-skeleton flag、ladder prompt、halt-and-ask（retry/skip/abort）、Merge-Held、release-merge | `aidlc_bolt` 扩展：`--walking-skeleton`、halt（写 `Merge-Held` 到状态）、`release-merge`；audit BOLT_HALTED 类事件 | halt → Merge-Held → release-merge |
| M7c | **mob/pipeline 真实并行** | mob（2.4）多角色贡献文件；pipeline（2.1）双代理 | 子代理并行派发 + 贡献文件汇合（DSH subagents + fs） | e2e：3 角色贡献 → 汇合 |
| M7d | **steering（负载定向）** | 规则随子代理 brief 附带，engine↔worker 一致 | `aidlc_route` directive 扩展 `rules_bundle`；子代理 prompt 注入 | worker brief 含规则 |
| M7e | **statusline 深化** | 阶段图标 + 门禁徽标 + 用量段 | client ProgressBar 加：门禁徽标（下一门禁产物缺失提示）、usage 段（ledger 读取） | UI 三要素 |
| M7f | **worktree 完备** | verify 子命令（审计落盘确认）、sibling-worktree 拒绝 | `aidlc_worktree verify`（查 WORKTREE_* 审计）+ 非 main worktree 拒绝 | verify 通过/拒绝 |

## M8 — 长尾完全对齐（P4 级，重工程）

| # | 差距 | 官方行为 | DSH 落地 | 说明 |
|---|---|---|---|---|
| M8a | **G23 插件格式适配器** | manifest + additive seam（stage/agent/scope/sensor/规则贡献） | 官方 plugin 目录 → DSH preset/插件映射器（读 manifest → 生成 preset 片段） | 纯移植工具，工作量最大 |
| M8b | **G25 自动 resume-rebind** | 新会话自动续接（读注册表 + 状态） | session-start 钩子：`aidlc_intents` 活动项 + `aidlc_report` 自动输出续接提示 | 与 M6g 合并 |
| M8c | **codekb（brownfield 知识库）** | `codekb-path`、仓库索引、RE 产物引用 | `aidlc_codekb` 工具：`<space>/codekb/<repo>/` 索引 + 查询 | 2.1 RE 阶段前置 |
| M8d | **状态 fork/merge** | STATE_FORKED/MERGED、AUDIT_FORKED/MERGED（会话 fork 语义） | DSH `sessions.fork` 事件 → 审计；`aidlc_audit` fork/merge 动作 | fork 会话审计链 |
| M8e | **tier → 模型路由** | judgment/balanced/templated 路由 | `aidlc_tiers` 输出 → `agentDefaultModel`/subagent provider model 选择（preset 层） | 子代理按 tier 选模型 |
| M8f | **阶段规则 5 层继承** | org→team→project→phases→stage conflict gate + rule-drift | memory/ 5 层读取 + `aidlc_learnings` 提升（practices-promote）+ conflict gate | 规则冲突拒绝 |
| M8g | **goal 集成（Stop 转发循环）** | Stop hook 转发 conductor 推进 | DSH goal 服务 ↔ AIDLC route（goal 回合自动 route/commit） | 自动续推 |
| M8h | **深度指导内容** | Minimal/Standard/Comprehensive 阶段指导 | 阶段技能按 depth 分支提示（vendored stage 文件已含） | 提示词层 |

---

## 依赖与顺序

```
M5（协议完备）──┬── M6a-e（hooks 核心）── M7a（compose）
               ├── M6f-i（guard/事件）── M7b（Bolt 状态机）
               └── M5d（sensors）────── M7c（并行执行）── M8c（codekb）
M6 ──────────── M7d（steering）── M8e（tier 路由）
M5g ─────────── M8b（自动 resume）── M8d（fork/merge）
M8a（插件适配器）独立可并行；M8f/g/h 依赖 M6i（deliver-stage-rules）
```

## 每里程碑验收口径

- **单测**：每里程碑新增断言（当前 151 → M5 ≈190 → M6 ≈230 → M7 ≈260 → M8 ≈300）。
- **e2e**：每里程碑一个独立沙箱（aidlc-e2e-m5 … m8），全链路脚本化复验。
- **兼容性矩阵**：每里程碑末更新 `docs/COMPATIBILITY.md`（偏差 20/21 及新增项）。
- **互操作红线**：状态文件 schema v8 不变；审计/注册表/产物布局同官方；官方 shell 可读。

## 人力/范围建议

- M5+M6 为一个 sprint（协议 + hooks，价值密度最高，工具面 +5~8 个）。
- M7 为一个 sprint（执行模型，涉及并行派发与 UI）。
- M8 长尾按需（插件适配器/codekb/模型路由为独立工作包，可裁剪）。
- 每 sprint 结束时交付：引擎函数 + 测试 + 插件包更新 + 计划/兼容文档更新。
