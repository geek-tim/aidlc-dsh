# AIDLC v2 × DSH 插件 — 设计文档

> 版本：v2.3.0 对齐基线（2026-08）
> 上游：AWS [aidlc-workflows](https://github.com/awslabs/aidlc-workflows)（MIT-0）v2 分支 v2.3.0 标签

---

## 1. 概述与目标

把 AWS AI-DLC（AI-Driven Development Life Cycle）v2 自适应工作流完整移植进 DeepSeek Harness：从一句用户意图出发，由 conductor 代理按 5 阶段 / 33 阶段推进交付，全程门禁强制、审计完整、状态文件与官方 shell 逐字互通。

**对齐基线**（截至 D4）：

| 维度 | 数量 | 说明 |
|---|---|---|
| 阶段 | 5 相位 / 33 阶段 | Initialization → Ideation → Inception → Construction → Operation |
| Scope | 9 | bugfix / feature / mvp / poc / refactor / security-patch / infra / workshop / enterprise |
| Persona | 15 | 官方 14 + orchestrator（tier: judgment/balanced/templated） |
| 审计事件 | 82（74 发射点） | 剩余 8 个为 DSH 架构性不可行，文档化不实现 |
| 传感器 | 6 | required-sections / traceability / linter / upstream-coverage / claims / type-check |
| 模型工具 | 37 | 36 个 `aidlc_*` + `aidlc_mcp`（D4） |
| 斜杠命令 | 33 阶段 + 9 scope + 主命令 | `/aidlc-<stage>`、`/aidlc-<scope>`、`/aidlc` |
| 引擎单测 | 323 断言 | `node scripts/aidlc-state.test.mjs` |

**设计原则**：

1. **官方逐字兼容**：`aidlc-state.md` 为官方 schema v8；`intents.json`（UUIDv7）、`usage-ledger.json`（schemaVersion 1）、`runtime-graph.json`、`audit/` JSON 行、memory 日记（§13 四标题）均按官方布局。
2. **自包含 vendored**：官方阶段定义 / persona / knowledge / state-format 全部 vendored 于 `packages/aidlc/preset/reference/`，不依赖网络。
3. **audit-first 原子性**：任何状态变更先写审计，审计失败则拒绝变更。
4. **严格门禁**：相位边界 `aidlc_gate_check` 未 Verified 时 `aidlc_next` 拒绝推进；gated 阶段 commit 前必须有人工 HUMAN_TURN。
5. **会话级隔离**：动态工具经 `harness.defineTool` + `ctx.tools.register` 注册到**调用方会话作用域**，其他会话不可见。
6. **纯函数引擎**：全部状态逻辑在引擎纯函数层，可无宿主单测；插件层仅做 IO 与工具注册。

---

## 2. 架构分层

```
┌─────────────────────────────────────────────────────────────┐
│ L3 preset 层  packages/aidlc/preset/                        │
│  agent.cordis.yml  conductor persona + 平台分流(bash/pwsh)    │
│  skills/           5 个执行技能（core-workflow + 4 相位）      │
│  reference/        vendored 官方内容（stages/personas/...）    │
├─────────────────────────────────────────────────────────────┤
│ L2 插件层  packages/aidlc/（host.js + client.js）      │
│  37 个 aidlc_* 工具注册（harness.defineTool → ctx.tools.register）│
│  33 个 /aidlc-<stage> + 9 个 /aidlc-<scope> + /aidlc 主命令    │
│  3 个 client RPC（状态面板 / 进度条 / 门禁徽章）                │
├─────────────────────────────────────────────────────────────┤
│ L1 引擎层  scripts/aidlc-state.mjs（纯函数，无副作用）          │
│  状态解析/变更/校验、scope 网格、门禁、审计分类、传感器、        │
│  Bolt/ARS/swarm/mob/worktree/review、G23 插件组合、            │
│  codekb、MCP 帧协议（D4）                                     │
├─────────────────────────────────────────────────────────────┤
│ L0 DSH 宿主服务                                              │
│  fs（resolve/readText/writeText/stat/listDir/processPath）     │
│  subprocess（spawn 双工通道 argv/cwd/stdio/env/terminate）     │
│  tools（注册表，作用域感知）、web、shell                       │
└─────────────────────────────────────────────────────────────┘
```

**数据流（一次 route → act → commit 循环）**：

```
agent ──调用──▶ aidlc_route 工具 ──▶ host.js 执行器
    ──▶ 引擎 route() 纯函数 ──▶ 读 aidlc-state.md（fs）
    ──▶ 返回 typed directive（run-stage/ask/print/complete/parked）
agent 执行阶段 ──▶ aidlc_artifact 写产物（注册表校验）
    ──▶ aidlc_commit ──▶ 审计事件先行（audit-first）──▶ 原子改写状态文件
    ──▶ 可选：aidlc_gate_check（相位验证，Verified 标记）
```

**关键机制：引擎内联**。`scripts/aidlc-state.mjs` 是唯一引擎源码；插件构建时将其剥离 `export` 后按标记 `// ==== stateEngine begin/end ====` 内联进 `packages/aidlc/host.js`（同源保证）。修改引擎后需重新内联 + `node scripts/aidlc-state.test.mjs`（323 断言）+ `pnpm check`。

**关键机制：单一源码 + 双形态**。`packages/aidlc/host.js` 是唯一插件源码（**标准 Cordis 插件 ESM 形态**，`dsh plugin add` 发布用）。`scripts/build-dynamic.mjs` 把它机械转换成 `host.dynamic.js`（**动态插件函数体形态**，开发期 `cordis_define` 加载用），避免两份代码漂移：

```
packages/aidlc/host.js        ← 唯一真相（标准 ESM：import/export + ctx.tools.register）
        │  pnpm build:dynamic
        ▼
packages/aidlc/host.dynamic.js ← 生成产物（动态函数体：return {...} + harness.*）
        │  bootstrap.host.js 读它并 apply（开发期秒级迭代，不转录 240KB）
        ▼
cordis_define 加载（调试）      │    dsh plugin add 安装（发布，重启持久）
```

转换规则（ESM → 动态）：去 import/export 壳 → `defineTool`→`harness.defineTool` → `ctx.tools.register(`→`harness.registerTool(ctx, ` → `return { inject, apply }` 包装。`ctx.get('fs')` 等在两形态通用，无需转换。

---

## 3. 状态模型

### 3.1 aidlc-state.md（官方 schema v8）

- `## Project Information`：project/type/scope/start date/state version/active agent/bolt refs/practices。
- `## Scope Configuration`：**Stages to Execute**（9 scope 矩阵裁剪结果）、**Stages to Skip**（逐阶段原因）、Depth、Test Strategy。
- `## Workspace State`：project root、语言/框架/构建探测。
- `## Execution Plan Summary`：总阶段数、完成数、当前阶段。
- `## Stage States`：阶段表，每行 `[x]`(completed/approved) `[-]`(working) `[?]`(awaiting-approval) `[R]`(revised) `[S]`(skipped) + Revision Count + 描述。
- `## Runtime State`：Running Workflow / Current Stage / Parked（DSH 扩展字段，官方读取时忽略）。

### 3.2 记录布局

```
<workspace>/
├── aidlc-state.md
├── aidlc/
│   ├── spaces/<space>/
│   │   ├── intents.json                  # 意图注册表（UUIDv7 行）
│   │   ├── intents/<YYMMDD>-<label>/
│   │   │   ├── <phase>/<artifact>        # 阶段产物（注册表校验）
│   │   │   ├── <phase>/<stage>-questions.md
│   │   │   ├── <phase>/<stage>-review.md
│   │   │   ├── <phase>/<stage>-mob/{lead,design,developer}.md
│   │   │   ├── <phase>/<stage>.memory.md # §13 日记（独立文件，按阶段）
│   │   │   ├── audit/<host>-<clone>.md   # JSON 行审计分片
│   │   │   └── runtime-graph.json        # 执行真值镜像（RuntimeStage 形状）
│   │   ├── codekb/<repo>/                # D3：link.json + index.md
│   │   └── memory/ knowledge/            # 规则层 / 团队知识
│   ├── .aidlc-sessions/usage-ledger.json # 用量账本（schemaVersion 1）
│   └── mcp.json                          # D4：MCP 服务器清单
├── audit/                                # 会话级审计（旧布局，兼容）
└── OUTCOMES.md                           # 交接文档（aidlc_outcomes 生成）
```

### 3.3 执行真值镜像

`runtime-graph.json` 记录官方 RuntimeStage 形状：`stage_slug/started_at/completed_at/agent/memory_path/memory_entries/memory_breakdown/sensor_firings/outcome(approved|failed|pending)/learnings_captured`。每次 commit/传感器触发增量更新；完成态 overlay（`completedStateOverlay`）让 summary/outcomes/replay 在 Status=Completed 时把 `[x]` 计为 approved、未开始 EXECUTE 计为 pending、SKIP 排除。

---

## 4. 核心机制

### 4.1 引擎循环与指令

`aidlc_route` 是只读路由：读状态 + 规则束（5 层 memory）+ 阶段图 → 发**单一 typed directive**（run-stage / ask / print / complete / parked），附 `rules`、`conflicts`（跨层矛盾检测）、`depth_guidance`（minimal/standard/comprehensive）、`goalDirective`（goal 循环建议）。conductor 执行后 `aidlc_commit` 提交（结果枚举：awaiting-approval / completed / rejected / revised / skipped，附严格迁移表校验）。

### 4.2 门禁与相位验证

- `aidlc_gate_check phase=X`：按该相位 Verified 要求检查产物存在性 + traceability；通过则标记相位 **Verified**（audit-first）。
- `aidlc_next target`：严格校验（合法相邻目标 + 未验证相位边界拒绝 + 未完成门禁拒绝）。
- gated 阶段 commit completed/awaiting-approval 前须有 `HUMAN_TURN`（防自动批准）；review-requested 阶段须有新鲜 `REVIEW_COMPLETED`（2 轮上限 → REVIEW_FREEZE_BLOCKED）。

### 4.3 审计系统

- 82 事件官方分类学；`aidlc_audit` 拒绝未知名。
- **audit-first**：状态变更前先追加审计行；写入失败则抛错不回改状态。
- 关联码：传感器 `SENSOR_FIRED` 生成 8-hex `fire_id`，PASSED/FAILED 回显同码（按 Fire id 配对）。
- 事件类别（发射点来源）：初始化链（WORKSPACE_SCAFFOLDED/SCANNED/INITIALISED、SESSION_STARTED、PHASE_STARTED/SKIPPED）、相位边界（PHASE_COMPLETED/VERIFIED）、会话（SESSION_RESUMED）、生命周期（UNIT_*、SUBAGENT_COMPLETED、SWARM_*、PRACTICES_*、HEALTH_CHECKED、GUARDRAIL_LOADED、MERGE_DISPATCH_*）、容错（ERROR_LOGGED、MERGE_DISPATCH_FALLBACK、SENSOR_BUDGET_OVERRIDE、SWARM_DEGRADED、ARTIFACT_REUSED、MEMORY_EMPTY）。

### 4.4 传感器（6 个）

| 传感器 | 逻辑 |
|---|---|
| required-sections | ≥2 H2；`unit-of-work-dependency` 额外要求无环 `units:` yaml |
| traceability | 状态枚举 / coverage ⊆ upstream / GAP / ORPHAN |
| linter | 标题层级 / kebab-case / 尾部空白 |
| upstream-coverage | 上游产物 OK 率 ≥80% |
| claims | 声明 produces ↔ 实际产物 |
| type-check | tsconfig 向上探测 + `tsc --noEmit --pretty false` 输出解析（官方锁定形状；无 tsconfig/tsc 降级 PASSED） |

`aidlc_artifact` 写产物后自动跑产物声明的传感器（`auto:true`）。>2000 行输入触发 SENSOR_BUDGET_OVERRIDE → SENSOR_SKIPPED。

### 4.5 阶段图与 scope 网格

- vendored 33 阶段 frontmatter（number/phase/gate/mode/produces/requires）由 `aidlc_graph compile` 编译为 `aidlc/tools/data/stage-graph.json`（RECOMPOSED 事件）；`validate-grid` 校验 9 scope 矩阵漂移。
- scope 阶段数：bugfix 7 / poc 8 / refactor 8 / security-patch 10 / infra 13 / mvp 23 / workshop 26 / feature·enterprise 33。

### 4.6 执行模型

- **Bolt**（Construction）：`aidlc_bolt start/complete/fail/set-autonomy/stage-selection`；walking-skeleton 总是 gated；`halt [retry|skip|abort]` → BOLT_FAILED + Merge-Held；`release-merge` → BOLT_COMPLETED（无可用 bolt plan 时 MERGE_DISPATCH_FALLBACK）。
- **ARS composer**：`aidlc_compose propose` 按官方权重（iae .2 / csu .3 / ve .25 / r .15 / ua .1）算加权复合分 + band + 每阶段 EXECUTE/SKIP 网格；`apply` 翻 pending 阶段后缀。
- **Mob**（2.4）：lead/design/developer 三份贡献文件确定性合并进产物。
- **Swarm**（单元收敛）：prepare（批量 + UNIT_STARTED）→ check（单单元裁决）→ resume（UNIT_RESUMED）→ finalize（复核 + 合并 + SWARM_* 链）。
- **Review**：request → complete（approved|changes，2 轮上限）→ 影响 commit 门禁。
- **Worktree**：list/status 只读经沙箱执行；create/merge/discard 输出精确 git 命令 + WORKTREE_* 审计 + verify 回查。

### 4.7 会话级工具注册契约

DSH 动态工具注册**必须**使用 `harness.defineTool(...)` 返回的标记工具，否则 `ctx.tools.register` 拒绝（"dynamic tool registration must use a tool returned by harness.defineTool(...)"）。插件统一模式：

```js
const tool = (name, description, parameters, execute) => harness.defineTool({...})
harness.registerTool(ctx, tool('aidlc_route', ...))
```

`ctx.tools.register` 作用域感知：注册进**调用方 agent 的会话作用域**，天然多会话隔离。D4 的 MCP 远端工具（`aidlc_mcp_<server>_<tool>`）同样经此契约注册/注销。

### 4.8 MCP 桥接（D4）

零依赖 stdio 客户端，不引入任何 npm 依赖：

- `configure`：读 `aidlc/mcp.json` 清单（`{"servers":[{name,command,args,env}]}`），kebab-case 校验 + 重名拒绝。
- `connect`：经 `ctx.subprocess.spawn({argv, cwd, stdio:{stdin:'pipe',stdout:'pipe',stderr:'pipe'}, graceMs, env})` 双工通道启动每台服务器；JSON-RPC 2.0 单行分帧（`\n`）；握手 initialize（protocolVersion 2024-11-05）→ notifications/initialized → tools/list；每个远端工具注册为 `aidlc_mcp_<server>_<tool>`（会话作用域）。
- `call <server> <tool> <json-args>`：tools/call 参数透传（inputSchema → 工具参数映射）。
- `status` / `disconnect`：断开终止子进程 + 注销全部桥工具（已验证注销后调用报 unknown tool）。

引擎侧配套 7 个纯函数（mcpConfigPath/parseMcpConfig/mcpNextId/mcpRequest/mcpNotify/mcpParseLine/mcpToolParams）+ 9 测试。

### 4.9 G23 插件机制（D2）

官方 v2.3.0 插件格式原生支持：

- `.aidlc-plugin/plugin.json`（JSON manifest：name/version semver/dependencies/aidlc.contributes）。
- `contributions/<phase>/<slug>.md`（target/bundle/adds produces|consumes|sensors|required_sections|scopes|requires_stage + body `## fragment:` 块）。
- `aidlc_plugin parse` 自动检测 JSON manifest / 贡献文件 / 旧式 frontmatter；`compose <dir>` 实现安装时 N 路组合（slug 唯一 vs core + 跨插件、依赖闭包、bundle 匹配、fragment anchor/order 冲突、确定性排序）+ 多租户命名空间守卫（`<plugin>-` 前缀、core-* 保留）。
- e2e 用官方 test-pro 插件验证：COMPOSE_OK 35 阶段。

### 4.10 其他对齐能力

- `aidlc_codekb link|index|query|unlink|repos`（D3）：工作区目录 → 知识库源（link.json + 递归扫描 + 真实源路径查询）。
- `aidlc_summary/outcomes/replay/session_cost`（A1）：官方 runtime summary 三件套 + 成本视图。
- `aidlc_tiers`（M8e）：persona tier → 模型路由提示（judgment→frontier / balanced→mid / templated→fast）。
- `aidlc_learnings promote <layer>`：规则提升（org/team/project/phase/stage，practices-promote）。
- `aidlc_resume`（G25）：parked 恢复 + 非 parked 时输出续接摘要。

---

## 5. 平台兼容性设计

| 风险点 | 处理 |
|---|---|
| shell 依赖 | 全插件无 `bash`/`/bin/sh`/`shell:true` 硬编码；唯一 spawn 走 DSH 宿主 `subprocess.spawn` argv 数组 |
| 路径分隔符 | 全部路径操作经 DSH `fs` 服务（resolve/processPath/readText/stat）；引擎不自行拼接（唯一例外：findTsconfig 的 `/` 拼接依赖宿主规范化路径，Windows 下 Node/Windows API 均可接受混合分隔符） |
| 平台分流 | preset `agent.cordis.yml`：`tool-bash` 在 win32 禁用、`tool-pwsh` 仅 win32 启用——Windows 下模型工具自动切换 PowerShell |
| 外部命令 | git（worktree 命令字符串，跨平台）；tsc（type-check sensor，需 Node 环境安装 TypeScript）；node（引擎测试 / MCP 服务器，跨平台） |
| MCP（Windows） | `mcp.json` 的 `command` 直接 spawn：`.exe` 可解析；**`.cmd`/`.bat` 包装器（如 `npx.cmd`）需改为 node 直接路径或 .exe**——文档化注意事项 |
| 浏览器 | client.js 仅用标准浏览器 API（fetch/EventSource/DOM），无平台差异 |
| 文件编码 | 全部 UTF-8 文本（状态/审计/产物），无 BOM 依赖 |

Windows 验证清单见 `docs/USAGE-GUIDE.md` §7。

---

## 6. 关键设计决策（ADR）

| # | 决策 | 理由 |
|---|---|---|
| DR1 | 引擎纯函数 + 插件内联同源 | 可无宿主单测（323 断言）；插件载荷永远与引擎一致 |
| DR2 | D4 MCP 独立插件交付 | 主插件载荷 240KB 手工转录不可靠（两次 SyntaxError）；独立 11KB 载荷可靠且验证充分；磁盘 host.js 仍含 D4 供重建 |
| DR3 | 工具注册强制 `harness.defineTool` 标记 + 会话作用域 | DSH 契约要求；会话级隔离防跨会话污染 |
| DR4 | 状态文件官方逐字兼容 + DSH 扩展字段豁免 | 官方 shell/Claude Code/Kiro 可直接读取；扩展字段（Active Space/Intent Label）官方忽略 |
| DR5 | 8 个事件不实现（74/82） | SESSION_COMPACTED/ENDED、REVIEWER_SCOPE_BLOCKED、PLUGIN_SELECTION_CHANGED、SUMMARY_CONFIRMATION_RECORDED、RECOVERY_COMPLETED、PRACTICES_OVERRIDE/SECTION_EMPTY——DSH 无对应钩子/机制，文档化 |
| DR6 | 传感器输入预算单层 2000 行 | 官方三层预算简化单层，行为等价（超限 SKIP） |

---

## 7. 测试策略

1. **引擎单测**：`node scripts/aidlc-state.test.mjs` — 323 断言（状态迁移、scope 网格、事件、传感器、G23 组合、codekb、MCP 帧协议）。
2. **载荷门禁**：`new Function(readFileSync('packages/aidlc/host.js','utf8'))` 语法校验 + host==disk 一致性。
3. **e2e 沙箱**：`aidlc-e2e-*` 独立工作区全链路（intent → 阶段推进 → 门禁 → 审计核对）；D2 用官方 test-pro 插件、D3 用 codekb 夹具、D4 用 echo MCP 服务器。
4. **验收文档**：`docs/VERIFICATION.md`、`docs/ACCEPTANCE-REPORT.md`。

---

## 8. 版本与演进

- 对齐目标：官方 v2.3.0 标签。
- 升级路径（详见 `docs/COMPATIBILITY.md` §5）：官方 `CURRENT_STATE_VERSION` 变更 → 同步 `STATE_VERSION` + `state-format.md` + 插件内联段；vendored 内容重新 cp 后跑全部测试。
- 已对齐偏差逐条记录于 `docs/COMPATIBILITY.md`（67 条 + 事件层终态）。
