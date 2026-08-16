# AIDLC v2 × DeepSeek Harness 集成插件设计

日期：2026-08-16
状态：已获用户设计评审通过（2026-08-16）
作者：会话设计（用户 + DSH Agent 协作）

## 1. 背景与目标

AWS AIDLC（AI-Driven Development Life Cycle）2.0 是 [awslabs/aidlc-workflows](https://github.com/awslabs/aidlc-workflows) v2 分支发布的自适应工作流转向框架：5 个阶段、33 个 stage、14 个 agent persona，把 AI 编码代理变成"可验证、自纠错"的工程工作流。

本设计目标：把 AIDLC v2 这套机制完整移植进 DeepSeek Harness（DSH），使 DSH 会话能作为 AIDLC "conductor" 运行三阶段（实为五阶段）工作流，与官方 shell（Claude Code / Kiro / Cursor / Codex）在**同一项目、同一状态文件**上完全互通。

### 1.1 范围（首版 v1）

- **阶段**：Initialization（0.1–0.3）→ Ideation（1.1–1.7）→ Inception（2.1–2.9）→ Construction（3.1–3.7）全部 stage；**Operation（4.1–4.7）后补**。
- **Persona**：前 4 阶段涉及的 11 个——product、architect、design、developer、quality、delivery、pipeline-deploy、aws-platform、devsecops、compliance、product-lead；operations、composer、architecture-reviewer 后补。
- **不包含**：官方 MCP 服务器、hooks 适配器（Claude/Cursor 专属）、sensors 的完整 TypeScript 实现、CI 集成。
- **明确排除**：修改部署自带的 shipped preset（`agent-presets` 目录）与 host 组合；本设计只新增用户根下的 preset 与本会话的动态插件。

## 2. 已验证的技术事实（设计依据）

| 事实 | 来源 | 影响 |
|---|---|---|
| AIDLC v2 为 5 阶段 / 33 stage / 14 persona；2.6.1 起由 32 stage 增至 33（新增 2.8 Contract Design） | v2 分支 `docs/guide/04-phases-and-stages.md`、`CHANGELOG.md` | 状态图、工具、UI 均按 5+33 建模 |
| 官方状态记录：`aidlc-state.md`（schema v8）+ `audit/` 分片 + `aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`；三态机 workflow（Running/Completed）、phase（Pending/Active/Verified/Skipped）、stage（working/waiting/revised/complete） | `docs/reference/12-state-machine.md`、`core/tools/aidlc-state.ts` | 数据模型必须逐字兼容 |
| audit-first 原子性：工具先写 audit 再改状态；审计失败则抛错、不推进 | `docs/reference/12-state-machine.md` | 工具实现铁律 |
| 阶段边界有验证门禁（产物存在性 + traceability 链接 + 一致性） | `docs/guide/04-phases-and-stages.md` | `aidlc_gate_check` 工具 |
| Construction 按 Bolt 执行：步行骨架 + 梯子提示（autonomous/gated）+ 每 Bolt 3.1–3.5 + 末尾 3.6/3.7 | 同上 | 状态须记录 Construction Autonomy Mode |
| 执行拓扑：29 inline / 2 subagent（2.2, 3.5）/ 1 pipeline（2.1）/ 1 mob（2.4） | 同上 | conductor 派发策略 |
| DSH preset = `~/.dsh/.agent-presets/<id>/agent.cordis.yml` + `preset.yml` + 技能目录；persona 提示词写在 `@deepseek-ai/dsh-persona` 的 `text` 配置 | `editing-cordis-compositions` 技能、shipped `standard/cordis` preset | preset 组成方式 |
| DSH subagent 工具（spawn/fork）**无 per-call preset 选择参数**；spawn 后端配置仅 `providerName` | 本会话 `Tool.listTools`；`dsh-subagent-spawn-in-process` 类型声明 | persona 派发必须走"prompt 内嵌 persona 定义" |
| 可用 UI 插槽：`sidebar.footer.action`（list，root）、`shell.overlay`（list，root，可拖拽浮层）、`conversation.composer.dock`（list，session，底部读数条）；`tool.view.cordis`（keyed，`self`） | `Slots.listSubTree` 实时查询 | Client 半的落点 |
| 会话工作区 = `/Users/yutianguo/Documents/working/deepseek-harness`（空目录，非 git 仓库） | 文件系统探查 | 设计文档先 git init 再提交 |
| 官方 v2 内容（core/agents、knowledge、阶段规则）可 vendored 自浅克隆的 `/tmp/aidlc-workflows`（v2 分支） | 实际克隆 | 自包含 preset 的内容来源 |

## 3. 交付物与总体架构

三个交付物协同工作：

| # | 交付物 | 形态 | 职责 |
|---|---|---|---|
| A | **Conductor preset** | `~/.dsh/.agent-presets/aidlc/`（自包含） | 会话 Agent 成为 AIDLC conductor：转向规则、persona 派发、阶段执行纪律 |
| B | **Persona 预设** | `~/.dsh/.agent-presets/aidlc-<persona>/`（可选，v1 不建） | 供人工单独开启 persona 会话；工作流内派发走 prompt 内嵌（见 §3.3） |
| C | **动态 Cordis 插件** | 本会话 `cordis_define` + `cordis_run`（Host + Client） | Host：AIDLC 工具 + 状态引擎 + 门禁；Client：侧边栏按钮 + 可拖拽面板 + 底部进度条 |

### 3.1 运行模型

与官方一致：**会话 Agent 即 conductor**（对应官方 `/aidlc` 会话）。conductor 按当前 stage 的规则文件执行：

- inline stage：conductor 自己在会话里做（收集问题 → 生成产物 → 2-option 完成消息 → 等用户批准）；
- subagent stage（2.2 Practices Discovery、3.5 Code Generation）：通过 `subagent` 工具派发；
- pipeline stage（2.1 Reverse Engineering）：开发者扫描 → 架构师综合两步链；
- mob stage（2.4 User Stories）：lead 起草 + design/developer/quality 并行贡献。

### 3.2 为什么 persona 走 prompt 内嵌而非独立 preset

已验证：DSH 的 `subagent`/`subagent_fork` 工具面没有 per-call 的 preset 选择参数，spawn 后端的配置只有 `providerName`。因此：

- **工作流内的 persona 派发**：conductor 读取 vendored 的 `reference/personas/<name>.md`（官方 `core/agents/*.md` 原文）+ 相关知识库节选，作为 subagent prompt 的组成部分注入；subagent 的会话 persona 行描述"你是 <persona>，执行 <stage> 的 <persona> 职责"。
- **Persona 预设（B）**：v1 不创建；若用户后续想直接开一个"只当架构师"的独立会话，再按同一份 persona 定义生成 `aidlc-architect-agent` 等预设。设计保留此扩展点。

### 3.3 动态插件与 preset 的关系

动态插件是本会话的运行时能力（工具 + UI）；conductor preset 是可复用、跨会话的规则载体。两者通过**工具名约定**衔接：conductor 的 persona 提示词声明"本会话若存在 `aidlc_*` 工具则必须使用它们管理状态；若不存在（例如其他会话未装插件），则按规则用 `bash`/`fs` 直接读写 `aidlc-state.md` 与 `audit/`，格式完全一致"。这一降级路径保证 preset 在没有插件时依然可用（纯文件模式），插件存在时获得工具与 UI 的增强。

## 4. Conductor preset（交付物 A）组成

```
~/.dsh/.agent-presets/aidlc/
├── agent.cordis.yml
├── preset.yml                      # name/description（roster 显示）
├── skills/
│   ├── aidlc-core-workflow/SKILL.md     # 工作流总纲：三态机、门禁、audit-first、2-option 纪律
│   ├── aidlc-phase-initialization/SKILL.md
│   ├── aidlc-phase-ideation/SKILL.md
│   ├── aidlc-phase-inception/SKILL.md
│   └── aidlc-phase-construction/SKILL.md
└── reference/
    ├── personas/                   # 11 个 persona 定义（vendored，v1）
    ├── knowledge/                  # 知识库节选（vendored，按 persona 归组）
    ├── stages/                     # 阶段规则与产物清单（vendored 精简版）
    └── state-format.md             # aidlc-state.md / audit / traceability 格式说明
```

### 4.1 agent.cordis.yml 行构成

- `persona`（`@deepseek-ai/dsh-persona`）：conductor 身份 + AIDLC 铁律摘要（见 §4.2）+ 技能指引 + 降级模式说明；
- `agent-instructions`（maxBytes 65536）；
- `tool-bash` / `tool-pwsh` / `tool-fs` / `tool-fs-search` / `tool-jobs` / `tool-goal` / `tool-skill` / `tool-ask-user` / `tool-todo` / `tool-web`：从 shipped `standard` 复制（只读参考，不改 shipped 文件）；
- `planning` 组（planMode isolate，从 standard 复制）；
- `delegation` 组（workflowEngine isolate）：`tool-subagent`（spawn，continuable）+ `tool-subagent-fork`（fork，one-shot）+ `tool-subagent-control` + `tool-subagent-list-agents`；codex/claude-code 产品提供器保持 disabled；
- `compaction` 组（compaction/toolResultPruner isolate，从 standard 复制）；
- `skill-filesystem` + `tool-skill`：使技能目录可见。

### 4.2 persona 提示词要点（AIDLC 铁律）

1. 你（会话 Agent）是 AIDLC conductor，执行 5 阶段 33 stage 自适应工作流；
2. 每个关键阶段**必须等待用户明确批准**才能继续；使用标准 2-option 完成消息（"Request Changes" / "Continue to Next Stage"），**禁止自发创造 3-option 或其他导航模式**（NO EMERGENT BEHAVIOR）；
3. 所有用户输入**完整原文 + 时间戳**记入 `audit/`，不总结、不改写；
4. 状态推进遵守 audit-first：先写审计，后改状态；
5. 阶段边界必须通过 `aidlc_gate_check`（或文件模式下的等价手工检查）才能 `aidlc_next`；
6. 自适应：只执行对当前任务有价值的 stage（scope 决定），执行前先展示计划，用户可要求增删；
7. 进度写入 `aidlc-state.md`；会话中断后读状态断点续传；
8. 存在 `aidlc_*` 工具时使用之；否则以 `bash`/`fs` 直接维护同一格式的状态文件（降级模式）。

## 5. 动态插件（交付物 C）— Host 半

插件 id 前缀建议：`aidc`（3–4 个小写字母语义前缀，Host 分配最终 id）。Host 半提供：

### 5.1 工具集（严格模式）

| 工具 | 行为 | 输入要点 |
|---|---|---|
| `aidlc_intent_create` | 自动执行 0.1–0.3：工作区脚手架、检测（greenfield/brownfield）、状态初始化；创建 record 目录；写入 workflow=Running | `space`、`label`、`userInput`（原文入 audit） |
| `aidlc_gate_check` | 阶段边界验证：产物存在性 + traceability 链接 + 一致性；返回 pass/fail 与缺失明细 | `phase`（ideation/inception/construction） |
| `aidlc_next` | 推进到下一 stage/阶段；**拒绝**：门禁未过、顺序错误、关键产物缺失、处于等待批准 | `stage`（目标，须为图内合法后继） |
| `aidlc_stage_status` | 查询当前 stage 三态（working/waiting/revised/complete） | 无/`stage` |
| `aidlc_report` | 全量报告：workflow/phase/stage 三态 + scope/depth + Construction Autonomy Mode + 产物清单 | 无 |
| `aidlc_audit` | 追加审计条目（原文 + 时间戳），供 conductor 记录非工具事件 | `text` |

实现铁律：

- **audit-first 原子性**：任何工具在改状态前先写 audit；审计写失败则抛错，状态不变；
- 严格校验：非法推进直接拒绝（返回原因，不改任何文件）；
- 所有读写走官方兼容格式（§7）；
- 状态变更后通知 Client（见 §6.3）。

### 5.2 状态引擎

- 读取/解析 `aidlc-state.md`（schema v8 对齐：workflow/phase/stage 三态机字段 + scope + depth + autonomy mode）；
- 维护 record 目录路径解析（`aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`）；
- 提供 RPC：`get-state`、`get-artifacts`、`get-audit-tail`（供 Client 面板轮询拉取，见 §6.2）。

### 5.3 依赖服务

实现前必须通过 `cordis_inspect_query`（Host `Service.listService`）确认：`fs`（文件读写与策略）、`timer`（如需）、`harness`（工具注册 API 的精确签名）。不猜测 API。

## 6. 动态插件（交付物 C）— Client 半

### 6.1 UI 落点（已查询确认）

| 插槽 | 内容 |
|---|---|
| `sidebar.footer.action` | AIDLC 图标按钮（切换面板开合） |
| `shell.overlay` | 可拖拽面板：5 阶段/33 stage 进度总览、当前 stage、产物清单（✓/✗）、门禁状态（红/绿）、persona 派发日志、audit 尾部 |
| `conversation.composer.dock` | 紧凑进度读数条（如 `🔵 Inception 2.3/9 · 等待批准` + 细进度条） |

### 6.2 数据流

- 动态插件 RPC 方向为 Client→Host：Client 通过 `host.call` 调用 Host RPC（`get-state` / `get-artifacts` / `get-audit-tail`）拉取面板数据；
- 刷新时机：面板打开时拉取一次；conductor 每次工具调用（`aidlc_*`）返回后、以及用户手动刷新时重新拉取；不依赖不存在的 Host→Client 推送通道；
- 只传 JSON 叶子数据（阶段名、stage 号、状态枚举、产物路径/存在性、门禁结果），不序列化任何 live 对象；
- 界面语言：中文；阶段/stage/产物名称保留官方英文。

### 6.3 生命周期

- 所有插槽注册、RPC 处理、事件监听归当前 Fiber（`ctx.effect` / 官方 disposer），stop/update/undefine 时全部回收；
- Client 代码纯 JS + `React.createElement`，无 JSX/TS/import。

## 7. 数据模型（与官方完全兼容）

文件布局（会话工作区内）：

```
<workspace>/
├── aidlc-state.md                        # 官方 schema v8
├── audit/                                # 审计分片
└── aidlc/spaces/<space>/intents/<YYMMDD>-<label>/
    ├── state/                            # 阶段内状态
    ├── <阶段>/                           # 各阶段产物（requirements.md、stories.md、
    │                                     #  components.md、unit-of-work.md、bolt-plan.md …）
    └── traceability.json                 # 追溯映射
```

- **workflow**：Running / Completed
- **phase**：Pending / Active / Verified / Skipped（边界经门禁后 Verified）
- **stage**：working / waiting（等待用户）/ revised（驳回修订）/ complete
- 附带字段：scope（greenfield/brownfield/poc/mvp/bugfix/refactor…）、depth（minimal/standard/comprehensive）、Construction Autonomy Mode（autonomous/gated）

兼容性验证方式（实现期）：用官方 `dist/claude` shell 在同一空项目里跑一个最小 intent，对比本插件产出的 `aidlc-state.md` 字段与格式；格式字段不一致即修复。

## 8. 门禁与错误处理

- 门禁失败：返回缺失产物/断链明细清单，conductor 据此回退修改，通过前 `aidlc_next` 一律拒绝；
- 工具异常：不推进状态（audit-first），返回可读错误；
- 会话中断：下次启动读 `aidlc-state.md` 续传（与官方一致：workflow Running 跨会话保持）；
- Construction：步行骨架门禁（始终呈现）+ 梯子提示（仅一次）→ 结果写入 autonomy mode；单 Bolt 失败 → halt-and-ask（retry/skip/abort），并行 batch 保留成功产物。

## 9. 风险与缓解

| 风险 | 缓解 |
|---|---|
| subagent 工具面无 per-call preset 选择 | persona 走 prompt 内嵌（§3.2），已从类型声明验证 |
| 官方 schema 持续演进（v8→…） | vendored 锁定 v2 分支快照；README 记录版本；升级=刷新 vendored + 状态版本守卫 |
| preset 目录在 workspace-write 策略外 | 首次写入需一次沙箱授权（`sandbox_permissions` + justification），集中批次写入 |
| 插件写工作区状态受会话沙箱约束 | 实现期用 `fs` 服务策略实测；必要时提示用户授权 |
| 规则翻译失真 | 规则原文保留英文，仅 UI 外壳中文化 |
| 面板内容膨胀 | 只展示叶子数据；不序列化 live 对象 |
| 与官方 shell 字段不一致 | 实现期做官方 shell 对照实验（§7） |

## 10. 验证清单（实现完成判定）

1. `cordis_mount`/`standingKeyFor` 挂载校验 conductor preset 通过（composition 可挂载）；
2. 动态插件 Host+Client 激活成功，`tool.view.cordis` 运行卡片无渲染错误；
3. 工具集可用：`aidlc_intent_create` 在空工作区生成官方兼容的 state/audit/record；
4. `aidlc_gate_check` 对缺失产物返回失败明细；补齐后通过；`aidlc_next` 拒绝未过门禁推进；
5. UI：侧边栏按钮开关面板、面板显示 5×33 进度、composer 底部进度条随状态更新；
6. 降级模式：无插件时按规则用文件工具可推进同一状态文件；
7. 对照实验：官方 `dist/claude` shell 能识别本插件产出的状态（或字段差异已记录为已知偏差）。

## 11. 里程碑

| 里程碑 | 内容 | 依赖 |
|---|---|---|
| M1 | 设计文档 + 实现计划（本文档 + writing-plans 输出） | — |
| M2 | Conductor preset 骨架 + 技能 + vendored 内容（前 4 阶段） | M1 |
| M3 | 动态插件 Host：状态引擎 + 6 工具 + RPC | M2（工具名约定） |
| M4 | 动态插件 Client：按钮 + 面板 + 进度条 | M3 |
| M5 | 端到端演练：空工作区跑 Initialization→Ideation→Inception→Construction 一个最小 intent | M3+M4 |
| M6 | 对照实验 + 验证清单 + README | M5 |

## 12. 后续扩展（非 v1）

- Operation 阶段（4.1–4.7）与 operations/composer/architecture-reviewer persona；
- Persona 独立预设（交付物 B 落地）；
- 官方 sensors（traceability 等）的 DSH 原生实现；
- MCP 服务器、CI 集成、`/aidlc` 命令式入口（DSH command 插件）。
