# AIDLC v2 × DSH — 能力差距分析（Gap Analysis）

日期：2026-08-16
对照基线：`awslabs/aidlc-workflows` v2 分支（vendored 快照，2026-08-16）
对照范围：官方 Developer Reference（docs/reference/*）+ User Guide + core/ 源码

## 1. 官方能力清单（16 个能力域）

| # | 能力域 | 官方实现 |
|---|---|---|
| D1 | **编排引擎** | `aidlc-orchestrate.ts`（next/continue/report/park）+ 10 种 typed directive 契约；路由决策在确定性代码，LLM 只执行 directive |
| D2 | **阶段协议** | 三文件协议（core/recovery/governance 条件加载）；批准门禁仪式（`[-]→[?]→[x]/[R]`）；questions.md 收集→回答→批准；2-option 完成消息；子代理返回格式；深度指导；§13 学习仪式 |
| D3 | **状态机 + 审计** | workflow/phase/stage 三态机；82 事件审计分类学；工具原子发射（audit-first）；schema v8；`<record>/audit/<host>-<clone>.md` 分片 |
| D4 | **Scope 系统** | 9 个 shipped scope（enterprise/feature/mvp/poc/bugfix/refactor/infra/security-patch/workshop）+ scope-grid（Stage-by-Scope Matrix）+ 关键词→scope 检测 + compose 自适应作曲器（AR 熵评估→EXECUTE/SKIP 网格→人审批） |
| D5 | **会话/生命周期** | intent birth、resume、park/--resume、jump（前/后/重做）、fresh-session handoff、workflow 完成判定、`intents.json` 注册表（UUIDv7）、worktree |
| D6 | **钩子系统** | 17 个 hooks：record-human-turn（防自动批准）、deliver-stage-rules、plan-approval-guard、state-transition-guard、reviewer-scope、review-freeze、write-audit-log、run-sensors、sync-workflow-state、rebuild-stage-graph、fold-usage、validate-state、log-subagent、Stop 转发循环、session-start/end、statusline |
| D7 | **传感器** | 6 个 shipped sensors：required-sections、linter、traceability、type-check、upstream-coverage、claim-sources；写产物自动触发；PULL imports |
| D8 | **规则系统** | org→team→project→phase→stage 5 层继承；`memory/`（org.md/team.md/project.md/phases/*.md）；§13 学习仪式入库；conflict gate；rule-drift 检查 |
| D9 | **知识系统** | 两层：Tier 1 框架方法论（aidlc-shared + 每 persona）、Tier 2 团队知识（`aidlc/knowledge/`）；6 步加载顺序 |
| D10 | **代理系统** | 14 personas（11 domain + 2 review-only + 1 composer）；frontmatter（name/description/tools/disallowedTools:Task/tier: judgment\|balanced\|templated）；知识加载顺序 |
| D11 | **阶段定义** | Variant A3（YAML frontmatter + 三 compartment body）；编译管线 → `stage-graph.json` + `scope-grid.json`（数据驱动，无 TS 改动） |
| D12 | **产物词汇表** | 规范 kebab-case 标识符；produces/consumes 边；注册表派生（非手写）；文件路径映射 `<record>/<phase>/<stage>/...` |
| D13 | **运行时图** | `runtime-graph.json`（每意图执行真值镜像：stages/bolt_dag/sensors/内存） |
| D14 | **插件机制** | 清单 + 安装时组合 + additive contribution seam（stage/agent/scope/sensor/规则）+ 多租户守卫；host 原生插件交付 |
| D15 | **CLI 工具** | 37 个 TS 工具：aidlc（入口）、aidlc-utility（intent-create/stage-table/scope-table/doctor…）、aidlc-state（advance/gate/skip/reject/approve/practices-promote…）、aidlc-graph（compile/artifacts/validate-grid）、aidlc-jump、aidlc-bolt、aidlc-swarm、aidlc-learnings、aidlc-steering、aidlc-usage/metrics、aidlc-worktree、aidlc-workspace-*、aidlc-version、aidlc-audit、aidlc-log、aidlc-includes、sensor 工具、runner-gen、tiers、validate、directive |
| D16 | **执行模式** | 29 inline / 2 subagent（2.2, 3.5）/ 1 pipeline（2.1）/ 1 mob（2.4）；Construction Bolt 模型（walking skeleton + ladder prompt + parallel batches + halt-and-ask）；swarm referee |

## 2. 现状对照矩阵

图例：✅ 已实现 / ⚠️ 部分实现（有偏差）/ ❌ 未实现

| 能力域 | 当前 DSH 集成状态 | 差距 |
|---|---|---|
| D1 编排引擎 | ⚠️ `aidlc_next` 做简单顺序校验推进；无 typed directive 契约、无 next/report 分离、无 park/jump | 引擎是核心差距——官方"路由在确定性代码"的架构未落地 |
| D2 阶段协议 | ⚠️ 门禁（产物存在性）✅；2-option 纪律（persona 提示词层）✅；questions.md 收集流程 ❌；`[?]`/`[R]` 状态转换 ❌；子代理返回格式 ❌；深度指导 ❌；§13 学习仪式 ❌ | 协议状态层缺失 |
| D3 状态机+审计 | ⚠️ 三态机字段 ✅；audit-first ✅；事件名仅 4 个（WORKFLOW_STARTED/STAGE_STARTED/STAGE_COMPLETED/PHASE_VERIFIED）；条目行式（非 JSON）；分片在工作区根（非 record/audit/<host>-<clone>.md）；无 HUMAN_TURN | 82 事件分类学 + 分片 + 条目形态 |
| D4 Scope 系统 | ❌ 无 scope-grid；默认 mvp 写死；无关键词检测；无 compose | 9 个 scope + 矩阵 + 检测 + 作曲器 |
| D5 会话/生命周期 | ⚠️ intent_create ✅（0.1-0.3 自动）；resume（读 aidlc-state.md）✅；park/jump/workflow 完成判定/intents.json/注册表/fresh-session handoff ❌ | 生命周期命令面 |
| D6 钩子系统 | ❌ DSH 无 hook 机制；等效物：record-human-turn（可经 `conversation` 事件/命令近似）、write-audit-log（工具已内置）、Stop 转发循环（DSH 用 goal/steering 近似）、validate-state（gate_check 近似） | 17 个 hooks 的 DSH 原生替代 |
| D7 传感器 | ❌ 无 sensors；门禁 traceability 仅查文件存在 | 6 个传感器（required-sections 最易落地） |
| D8 规则系统 | ❌ 无 memory/ 目录、无 5 层继承、无学习仪式、无 conflict gate | 规则层全缺 |
| D9 知识系统 | ⚠️ Tier 1 vendored（reference/knowledge/）✅；Tier 2 团队知识目录 ❌；6 步加载顺序（persona 提示词层部分有） | Tier 2 + 加载顺序 |
| D10 代理系统 | ⚠️ 11 persona vendored ✅；派发走 prompt 内嵌（DSH 工具面限制）✅；tier 字段 ❌；composer/architecture-reviewer/product-lead 后补中 product-lead 已 vendored；operations/composer/architecture-reviewer 3 个未 vendored | 3 persona + tier 机制 |
| D11 阶段定义 | ⚠️ 33 stage 表（静态 JS）✅；无 frontmatter 驱动、无编译管线、无 scope-grid 数据文件 | 数据驱动化 |
| D12 产物词汇表 | ⚠️ 门禁产物 subset（8 个名）✅；完整 vocabulary + 路径映射 `<record>/<phase>/<stage>/` ❌ | 产物注册表 |
| D13 运行时图 | ❌ 无 runtime-graph.json | 执行真值镜像 |
| D14 插件机制 | ⚠️ DSH 侧等价：动态 Cordis 插件 + agent preset（非官方 plugin 格式）；官方 additive seam 未映射 | 官方 plugin 格式适配 |
| D15 CLI 工具 | ⚠️ 6 个模型工具 + /aidlc 命令（report/status/next/gate/intent）；缺：doctor/version/status/jump/park/graph/artifacts/learnings/usage/steering/swarm/bolt 等 | 工具面扩展 |
| D16 执行模式 | ⚠️ 33 stage 图 ✅；Bolt 模型提示词层 ✅（persona/技能）、状态层 ❌（Construction Autonomy Mode 字段有但 ladder/swarm 无）；subagent 派发 ✅（prompt 内嵌）；pipeline/mob 拓扑提示词层 ✅ | Bolt/swarm 状态机制 |

**总体评估**：当前实现是**"流程外壳"**——阶段图、状态文件、门禁、审计骨架、UI 齐备，可跑通完整流程；但官方的**确定性内核**（编排引擎 directive、82 事件审计、scope 系统、传感器、规则层、学习仪式、swarm）未落地。按官方架构哲学，"路由决策必须住在确定性代码里"，这是下一阶段的核心。

## 3. 差距明细（按优先级）

### P0 — 核心内核对齐（决定"是否真的是 AIDLC"）

| # | 差距 | 官方行为 | DSH 落地方式 |
|---|---|---|---|
| G1 | **next/report 分离 + directive 契约** | next 只读发 directive（10 kind），report 提交转换 | `aidlc_next` 拆成只读 `aidlc_route`（发 JSON directive）+ `aidlc_report`（提交 stage 结果）；/aidlc 命令改走 route→执行→report 循环 |
| G2 | **82 事件审计分类学** | 工具原子发射；JSON 条目；`<record>/audit/<host>-<clone>.md` | 审计事件表（workflow 4 + phase 4 + stage 6 + session 5 + 其余）+ JSON 行格式 + 分片移到记录目录 |
| G3 | **门禁仪式全态** | `[-]→[?]` STAGE_AWAITING_APPROVAL → approve `[x]` / reject `[R]`（带 revision count） | `aidlc_gate_open`/`aidlc_gate_approve`/`aidlc_gate_reject` 工具；阶段状态机补 `?`/`R` 转换 |
| G4 | **Scope 系统** | 9 scope + grid 矩阵 + 关键词检测 | `scopes/` 数据文件（9 个）+ `aidlc_scope_detect` 工具 + `aidlc_compose`（AR 熵简化版） |
| G5 | **questions.md 收集流程** | 每阶段问题收集→human 回答→批准 | `aidlc_questions` 工具（collect/answer/approve）+ `<record>/<phase>/<stage>-questions.md` |
| G6 | **HUMAN_TURN 防自动批准** | record-human-turn hook：门禁要求自上次决议后有人工输入 | DSH 侧：面板/命令事件或 `aidlc_report --result awaiting-approval` 时校验最近人工输入（经 sessions/事件） |

### P1 — 协议与数据对齐

| # | 差距 | DSH 落地方式 |
|---|---|---|
| G7 | 产物词汇表 + 路径映射 `<record>/<phase>/<stage>/` | 从官方 stage frontmatter 生成 produces/consumes 表（vendored JSON）；gate/工具按注册表校验 |
| G8 | runtime-graph.json | `aidlc_report`/`aidlc_route` 时物化每意图执行真值（stages 状态 + bolt_dag + sensors） |
| G9 | 传感器（required-sections 先行） | `aidlc_sensor` 工具 + 写产物后触发；required-sections（文档节检查）可确定性实现 |
| G10 | 规则系统（memory/ 5 层） | `memory/` 目录 + 加载顺序进 persona 提示词；§13 学习仪式（`aidlc_learnings` 工具 + conflict gate） |
| G11 | Tier 2 团队知识 | `aidlc/spaces/<space>/knowledge/` 目录 + 技能说明 |
| G12 | Construction Bolt 状态机制 | Construction Autonomy Mode 写入 + ladder 门禁工具 + halt-and-ask（retry/skip/abort 状态） |
| G13 | /aidlc-<stage> 每阶段运行器 | 一组 `/aidlc-<slug>` 命令（runner-gen 等价：读 stage 定义→执行→report） |
| G14 | workflow 完成判定 + WORKFLOW_COMPLETED | 最后 in-scope stage 完成后置 Completed + 事件 |

### P2 — 机制对齐（DSH 原生替代）

| # | 差距 | DSH 落地方式 |
|---|---|---|
| G15 | park/--resume | `aidlc_park`/`aidlc_resume`（Parked 标记 + 状态守卫） |
| G16 | jump（前/后/重做） | `aidlc_jump`（校验 + STAGE_JUMPED 事件） |
| G17 | doctor/version/status | `aidlc_doctor`（状态/规则漂移/传感器检查）+ `aidlc_version` |
| G18 | usage/metrics | 会话 token 计量（tokenMeter 服务）写入 usage 账本 |
| G19 | swarm（并行 Bolt） | 并行 subagent 派发 + batch gate（DSH workflow 工具可编排） |
| G20 | reviewer 机制 | reviewer frontmatter + review receipt + 2 轮上限（`aidlc_review`） |
| G21 | worktree | `aidlc_worktree`（git worktree 创建/切换） |
| G22 | statusline | composer.dock 进度条已近似；可加阶段图标/门禁徽标 |

### P3 — 完全对齐（可选/长尾）

| # | 差距 | 说明 |
|---|---|---|
| G23 | 官方 plugin 格式（manifest + additive seam） | 映射到 DSH preset/插件机制；官方 plugin 目录格式适配器 |
| G24 | intents.json 注册表（UUIDv7） | 记录目录注册表 + 规范 id |
| G25 | fresh-session handoff | 新会话自动续接（DSH 会话重启时读状态） |
| G26 | 阶段 frontmatter 编译管线（Variant A3） | vendored stage 文件解析为 graph JSON（代替静态表） |
| G27 | tiers（judgment/balanced/templated） | 映射到模型路由选择 |
| G28 | 剩余 3 persona（operations/composer/architecture-reviewer） | vendored + 技能 |

## 4. 补齐路线图

```
M1 (P0 内核)      M2 (P1 协议)       M3 (P2 机制)        M4 (P3 对齐)
┌─────────────┐  ┌──────────────┐   ┌───────────────┐   ┌───────────────┐
│ G1 route/   │  │ G7 产物注册表 │   │ G15 park/    │   │ G23 插件格式  │
│    report   │  │ G8 runtime-  │   │     resume   │   │ G24 注册表    │
│ G2 82 事件  │  │    graph     │   │ G16 jump     │   │ G25 handoff   │
│ G3 门禁仪式 │  │ G9 传感器    │   │ G17 doctor/  │   │ G26 编译管线  │
│ G4 scope    │  │ G10 规则层   │   │     version  │   │ G27 tiers     │
│ G5 questions│  │ G11 团队知识 │   │ G18 usage    │   │ G28 3 persona │
│ G6 HUMAN_   │  │ G12 Bolt 状态│   │ G19 swarm    │   │               │
│    TURN     │  │ G13 stage 运行│  │ G20 reviewer │   │               │
│             │  │ G14 完成判定 │   │ G21 worktree │   │               │
│             │  │              │   │ G22 statusline│  │               │
└─────────────┘  └──────────────┘   └───────────────┘   └───────────────┘
```

- **M1 是"是否是 AIDLC"的分水岭**：route/report 分离 + 82 事件 + 门禁仪式 + scope + questions，做完后流程语义与官方一致（状态文件可互读）。
- **M2 让产物/校验/学习与官方一致**：官方 shell 能识别我们的状态与产物，传感器/规则开始生效。
- **M3 补齐运维面**：doctor/jump/park/swarm，达到官方 CLI 的可用度。
- **M4 可选长尾**：插件格式、编译管线、tiers 是重工程，按需做。

## 5. 架构建议（DSH 原生替代原则）

1. **引擎住在确定性代码**：directive 契约（JSON）由 `aidlc_route` 工具发射，persona 只消费 directive——与官方架构哲学一致，避免把路由写进提示词。
2. **钩子的 DSH 等价物**：
   - record-human-turn → 人工输入事件监听（`conversation` 域事件）或命令执行前校验
   - write-audit-log / run-sensors → 工具内置（已是 audit-first）
   - plan-approval-guard → `aidlc_plan_approve` 门禁（代码生成前）
   - Stop 转发循环 → DSH goal/steering 机制近似（conductor 持续推进）
3. **状态文件保持官方 schema v8 不变**（互操作性红线）；扩展字段（Active Space/Intent Label）继续维护但标记为 DSH 扩展。
4. **每阶段运行器**：由 `STAGES` 表 + vendored stage 定义生成 `/aidlc-<slug>` 命令，避免手写 33 个。
5. **审计升级**：事件表 + JSON 行 + 分片迁移到 `<record>/audit/`（与官方 shell 互读）。
