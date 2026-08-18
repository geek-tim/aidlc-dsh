# AIDLC v2 × DSH — 操作指南

日期：2026-08-17（v2.3.0 对齐基线，D4 后）
适用：DeepSeek Harness 内的 AIDLC 插件（动态插件：主插件 `aidl-2`，D4 MCP 桥 `mcpa-4`；重建后 ID 可能变化）；conductor 预设 `~/.dsh/.agent-presets/aidlc/`
状态文件：`aidlc-state.md`（官方 schema v8）；记录目录：`aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`

---

## 1. 安装与启动

### 1.1 安装 preset（一次性）

1. 把 `packages/aidlc/preset/` 复制到 `~/.dsh/.agent-presets/aidlc/`（DSH 会话外目录，需完整文件权限）。
2. 新建会话时选择 **"AIDLC Conductor"** 预设（preset_list / preset_resolve 可见 `aidlc`）。

### 1.2 加载插件（每次 DSH 重启后重建）

动态插件随 DSH 进程存活，**进程重启即丢失**（重启电脑也一样）——重启后按磁盘源码重建。**推荐引导加载**（几 KB 载荷，避免转录 240KB）：

**方式 A：引导加载（推荐）**

1. `cordis_define`：
   - `code.host` = `packages/aidlc/bootstrap.host.js` 全文（~1.2KB，运行时从磁盘读 `host.js` 并应用）
   - `code.client` = `packages/aidlc/client.js` 全文（140 行，UI 半）
2. `cordis_run` 激活（Client 半可能需 UI 批准）。

> ⚠️ `host.js`/`bootstrap.host.js` 是**函数体**（`return {...}`），若自行引导求值必须用 `new Function(content)()`，**不能**写 `new Function('return ' + content)()`——后者产生双重 `return` 的 SyntaxError，会触发 DSH `fatal load failure` 退出。

**方式 B：完整转录（备选，不推荐）**

把 `host.js`（240KB）全文填入 `code.host`。仅当引导加载不可用（如 fs 服务缺失）时使用。

**D4 MCP 桥**：`host.js` 已含 `aidlc_mcp`，主插件重建后**无需**独立插件；若运行的是旧主插件，可单独重建独立 MCP 插件（`packages/aidlc/host.js`，见 `docs/DESIGN.md` DR2）。

### 1.3 启动一个新工作流

用模型工具（conductor 自动调用）：

```
aidlc_intent_create space=dev label=my-project scope=feature userInput="构建认证服务"
```

或用斜杠命令：

```
/aidlc intent dev my-project feature
```

创建后工作流在 **Initialization 0.1 workspace-scaffold** 运行；`aidlc-state.md`、空间 memory/knowledge 目录、`intents.json` 注册表行、`runtime-graph.json` 全部就位。

### 1.4 推进工作流（核心循环）

```
/aidlc route        → 引擎发一个 typed directive（JSON）
/aidlc report       → 当前状态总览
/aidlc commit <stage> <result> [reason]
```

引擎循环（M1 契约）：**route（只读）→ 执行阶段 → commit（提交）**。directive 类型：

| directive | 含义 | 下一步 |
|---|---|---|
| `{"kind":"run-stage","stage":...,"gate":true}` | 执行某阶段（有门禁） | 产出产物 → commit completed/awaiting-approval |
| `{"kind":"ask",...}` | 等待批准 | 收集问题 → `aidlc_questions collect` → 人工回答 → commit |
| `{"kind":"print",...}` | 提示信息 | 照做 |
| `{"kind":"complete","workflow":true}` | 工作流完成 | 收尾 |
| `{"kind":"parked",...}` | 已暂停 | `/aidlc resume` |

### 1.5 UI

- 侧栏底部 **◈ AIDLC** 开关 → 打开可拖拽状态面板（5 阶段进度 + 当前/下一阶段 + 自治模式）。
- 输入框上方 **AIDLC 进度条**（阶段色块 + 完成百分比），每 5 秒刷新。
- 门禁徽章 + usage 段（会话用量）。

---

## 2. 模型工具参考（37 个）

### 2.1 初始化与路由

| 工具 | 参数 | 说明 |
|---|---|---|
| `aidlc_intent_create` | space*, label*, project, scope, userInput, cwd | 创建意图（0.1-0.3 自动）；写状态 + 注册表 + runtime-graph；发射 WORKSPACE_*/SESSION_STARTED/PHASE_* 事件链 |
| `aidlc_route` | cwd | 只读路由，发一个 typed directive（附 rules/conflicts/depth_guidance/goalDirective） |
| `aidlc_commit` | stage*, result* (awaiting-approval\|completed\|rejected\|revised\|skipped), reason, cwd | 提交阶段结果；audit-first 原子；门禁阶段须先 HUMAN_TURN；review-requested 阶段须新鲜 REVIEW_COMPLETED；completed 后查 MEMORY_EMPTY/PRACTICES_DISCOVERED |
| `aidlc_next` | target*, cwd | 顺序推进（严格校验，含未验证相位边界拒绝） |
| `aidlc_report` | cwd | 状态总览（workflow/phase/stage/autonomy/进度/resume + Goal 段） |
| `aidlc_stage_status` | stage, cwd | 单阶段状态（working/waiting/revised/complete/skipped/pending） |
| `aidlc_scope_detect` | text* | 意图文本 → 9 scope 之一 + 阶段数（SCOPE_DETECTED） |
| `aidlc_resume` | cwd | 恢复 parked（WORKFLOW_UNPARKED）；非 parked 输出 G25 续接摘要（SESSION_RESUMED） |

### 2.2 门禁、批准与问题

| 工具 | 说明 |
|---|---|
| `aidlc_gate_check` | phase* → 产物存在性检查；通过则标记该相位 **Verified**（audit-first） |
| `aidlc_questions` | action* (collect\|answer\|approve), stage*, text → `<record>/<phase>/<stage>-questions.md` 流程 |
| `aidlc_human_turn` | text* → 记录真实人工决策（门禁 approve 前置条件，防自动批准） |
| `aidlc_review` | action* (request\|complete), stage*, verdict, notes, round → receipt `<record>/<phase>/<stage>-review.md`；2 轮上限 → REVIEW_FREEZE_BLOCKED |

### 2.3 产物与传感器

| 工具 | 说明 |
|---|---|
| `aidlc_artifact` | action* (create\|update), stage*, artifact*, text* → 注册表校验后写入 + ARTIFACT_CREATED/UPDATED；写后自动跑声明传感器 |
| `aidlc_sensor` | artifact*, path*, claims → 6 传感器：required-sections（≥2 H2；unit-of-work-dependency 无环 units yaml）/ traceability / linter / upstream-coverage（≥80%）/ claims / type-check（tsc 解析）；fire_id 关联；>2000 行 → SENSOR_BUDGET_OVERRIDE + SENSOR_SKIPPED |

### 2.4 规则与学习

| 工具 | 说明 |
|---|---|
| `aidlc_learnings` | text*, layer (org\|team\|project\|phase\|stage), sensorId → 追加 `<space>/memory/project.md` + RULE_LEARNED；promote 写对应层文件（PRACTICES_AFFIRMED）；sensorId 绑定传感器（SENSOR_PROPOSED） |

### 2.5 生命周期机制

| 工具 | 说明 |
|---|---|
| `aidlc_park` / `aidlc_resume` | reason → 插/删 runtime-only `Parked` 字段；parked 时 route 发 parked directive |
| `aidlc_jump` | action* (resolve\|execute), target*, direction → 前跳标 [S]/后跳重置/重做；跨相位发 PHASE_* 事件；backward 检测可复用产物（ARTIFACT_REUSED） |
| `aidlc_doctor` | cwd → 一致性诊断（版本守卫/checkbox 合法性/Verified-vs-产物/stage-graph 漂移） |
| `aidlc_version` | cwd → 引擎契约（schema v8/33 阶段/82 事件） |
| `aidlc_usage` | stage, tokensIn, tokensOut, model → 折叠进官方 `aidlc/.aidlc-sessions/usage-ledger.json` |
| `aidlc_swarm` | action* (prepare\|check\|resume\|finalize), units, batch, claimed, results, requireReview → 确定性收敛裁判（UNIT_*/SWARM_* 审计链；prepare 无 workflow 驱动时 SWARM_DEGRADED） |
| `aidlc_worktree` | action* (list\|status\|create\|merge\|discard\|verify), name, repo → 只读经沙箱执行；写操作输出精确 git 命令 + WORKTREE_* 审计；verify 回查最近事件 |

### 2.6 数据与执行模型

| 工具 | 说明 |
|---|---|
| `aidlc_intents` | action (list\|json\|check\|status\|complete), space → `aidlc/spaces/<space>/intents.json`（UUIDv7 行） |
| `aidlc_graph` | action* (compile\|validate\|validate-grid), stageDir → vendored stage frontmatter 编译（RECOMPOSED）/漂移/scope 矩阵校验 |
| `aidlc_tiers` | stage → 15 persona 的 tier 映射或单阶段 lead persona（模型路由提示） |
| `aidlc_bolt` | action* (start\|complete\|fail\|set-autonomy\|stage-selection\|halt\|release-merge\|status), bolt, mode, boltPlan → Bolt 控制 + Merge-Held + 派发事件链 |
| `aidlc_compose` | action* (propose\|apply), iae/csu/ve/r/ua, projectType, decisions → ARS 作曲器：加权复合分 + band + EXECUTE/SKIP 网格 |
| `aidlc_mob` | action* (prepare\|merge), stage, artifact → 2.4 mob 三角色贡献合并 |
| `aidlc_config` | action (get\|set), key, value → Depth / Test Strategy / Review（DEPTH_CHANGED 等事件） |

### 2.7 审计与统计

| 工具 | 说明 |
|---|---|
| `aidlc_audit` | event*, text, stage → 追加官方 82 事件 JSON 行（audit-first）；fork/merge 记录 STATE_*/AUDIT_* 链 |
| `aidlc_summary` | json → 官方 Session Summary（stages/by_phase/memory/sensors/learnings + duration；完成态 overlay） |
| `aidlc_outcomes` | cwd → 工作区根 OUTCOMES.md 交接文档（不改状态不发射审计） |
| `aidlc_replay` | cwd → 审计叙事回放（阶段/决策叙事） |
| `aidlc_session_cost` | cwd → 只读会话成本视图 |

### 2.8 扩展与外部系统

| 工具 | 说明 |
|---|---|
| `aidlc_plugin` | action* (parse\|snippet\|compose), path → 官方 G23 插件格式：JSON manifest/贡献文件/旧式 frontmatter 解析；DSH preset 映射片段；多租户组合计划 |
| `aidlc_codekb` | action* (link\|index\|query\|unlink\|repos), repo, dir, files, term → 工作区目录 → 知识库源（link.json + 递归扫描 + 真实源路径查询） |
| `aidlc_mcp` | action* (configure\|connect\|call\|status\|disconnect), server, tool, args, cwd → MCP 桥：`aidlc/mcp.json` 清单 → stdio 服务器（JSON-RPC 2.0）→ 远端工具以 `aidlc_mcp_<server>_<tool>` 注册进本会话作用域 |

---

## 3. 斜杠命令参考（/aidlc）

**自然语言意图入口**：`/aidlc <任意描述>` —— 未匹配子命令时自动做**意图识别**（scope 检测 + 自动创建意图 + 初始化事件链）。例：`/aidlc 帮我构建一个用户认证服务` → `feature` scope、`intent-<时间戳>` 意图创建完成。

```
/aidlc report                        # 状态总览
/aidlc status [stage]                # 阶段状态
/aidlc route                         # 引擎 directive
/aidlc commit <stage> <result> [reason]
/aidlc next <stage>                  # 顺序推进
/aidlc gate <phase>                  # 门禁检查
/aidlc scope <text>                  # scope 检测
/aidlc intent <space> <label> [scope]
/aidlc park [reason]                 # 暂停
/aidlc resume                        # 恢复
/aidlc jump <resolve|execute> <stage> [direction]
/aidlc doctor                        # 一致性诊断
/aidlc version                       # 版本契约
/aidlc usage [stage]                 # 用量折叠
/aidlc review <request|complete> <stage> [verdict] [round]
/aidlc swarm <prepare|check|finalize|resume> ...
/aidlc worktree <list|status|create|merge|discard|verify> [name]
/aidlc intents [space]               # 意图注册表
/aidlc tiers [stage]                 # persona tier
/aidlc compose <iae> <csu> <ve> <r> <ua> [projectType]   # ARS 作曲器
/aidlc init <label> [scope]          # 初始化工作区（默认 feature）
```

每阶段还有运行器：`/aidlc-<stage-id>`（如 `/aidlc-requirements-analysis`）打印 directive + 阶段信息（number/phase/gate/mode/produces）。

**Scope 入口命令**（对齐官方 `aidlc-<scope>` skills，scope 固定、免检测）：`/aidlc-bugfix [label]`、`/aidlc-feature [label]`、`/aidlc-mvp [label]`、`/aidlc-security-patch [label]`、`/aidlc-poc`、`/aidlc-refactor`、`/aidlc-infra`、`/aidlc-workshop`、`/aidlc-enterprise`——无状态时以该 scope 创建意图，有状态时输出 RESUME 摘要。各 scope 阶段数与官方矩阵一致：bugfix 7 / poc 8 / refactor 8 / security-patch 10 / infra 13 / mvp 23 / workshop 26 / feature·enterprise 33。

---

## 4. 文件布局

```
<workspace>/
├── aidlc-state.md                        # 状态机（官方 schema v8，勿手改格式）
├── OUTCOMES.md                           # 交接文档（aidlc_outcomes 生成）
├── aidlc/
│   ├── spaces/
│   │   └── <space>/
│   │       ├── intents.json              # 意图注册表（UUIDv7 行）
│   │       ├── intents/
│   │       │   └── <YYMMDD>-<label>/
│   │       │       ├── <phase>/          # ideation|inception|construction|operation
│   │       │       │   ├── <artifact>    # 产物（注册表校验）
│   │       │       │   ├── <stage>-questions.md
│   │       │       │   ├── <stage>-review.md
│   │       │       │   ├── <stage>-mob/{lead,design,developer}.md
│   │       │       │   └── <stage>.memory.md   # §13 日记（Interpretations/Deviations/Tradeoffs/Open questions）
│   │       │       ├── audit/<host>-<clone>.md   # JSON 行审计分片
│   │       │       └── runtime-graph.json        # 执行真值镜像
│   │       ├── codekb/<repo>/             # D3：link.json + index.md
│   │       ├── memory/                   # 规则层（org/team/project/phases）
│   │       └── knowledge/                # Tier 2 团队知识
│   ├── .aidlc-sessions/usage-ledger.json # 用量账本
│   └── mcp.json                          # D4：MCP 服务器清单 {"servers":[{name,command,args,env}]}
└── audit/                                # 会话级审计（旧布局，兼容）
```

---

## 5. 典型流程示例

### 5.1 从意图到 Ideation 门禁

```
1. aidlc_intent_create space=dev label=auth-service scope=feature
2. aidlc_route                → {"kind":"run-stage","stage":"workspace-scaffold","gate":false}
3. aidlc_commit workspace-scaffold completed
4. aidlc_route                → {"kind":"run-stage","stage":"intent-capture","gate":true}
5. aidlc_questions collect stage=intent-capture text="范围? 用户角色?"
6. aidlc_human_turn text="用户确认了范围"
7. aidlc_commit intent-capture completed
   （产物 intent-statement 已用 aidlc_artifact 写入）
8. aidlc_gate_check phase=ideation   → 3 产物齐 → Ideation: Verified
```

### 5.2 门禁拒绝与修订

```
1. aidlc_commit scope-definition awaiting-approval   → [x]→[?]
2. aidlc_human_turn text="用户要求修改范围"
3. aidlc_commit scope-definition rejected reason="范围过大"  → [?]→[R]，Revision Count++
4. 修订后 aidlc_commit scope-definition revised       → [R]→[-]
5. aidlc_commit scope-definition completed            → [x]
```

### 5.3 暂停 / 跳转 / 重做

```
/aidlc park "等用户确认"        → route 返回 parked
/aidlc resume
/aidlc jump resolve requirements-analysis   → 预览方向 + affected
/aidlc jump execute requirements-analysis forward   → 中间 [S]、跨相位事件
/aidlc jump execute workspace-scaffold backward     → 目标及下游重置
```

### 5.4 评审与合并（Construction）

```
/aidlc review request code-generation
/aidlc review complete code-generation approved round=1
/aidlc_commit code-generation completed     # review-requested 阶段须有新鲜 REVIEW_COMPLETED
/aidlc_swarm prepare units=u1,u2,u3 batch=2
/aidlc_swarm check results='{"u1":{"green":true},"u2":{"green":false}}'
/aidlc_swarm finalize claimed=u1 results=...
```

### 5.5 MCP 接入（D4）

```
1. 在 <workspace>/aidlc/mcp.json 写服务器清单：
   {"servers":[{"name":"echo","command":"node","args":["bin/mcp-echo-server.js"],"env":{}}]}
2. aidlc_mcp configure   → 校验清单
3. aidlc_mcp connect     → MCP_CONNECTED 1/1: echo: 2 tools（远端工具已注册）
4. aidlc_mcp call echo echo '{"text":"hi"}'   → echo: hi
   （或直接调用 aidlc_mcp_echo_echo / aidlc_mcp_echo_add）
5. aidlc_mcp status      → 连接与工具数
6. aidlc_mcp disconnect  → 终止子进程 + 注销工具（再调用报 unknown tool）
```

---

## 6. 维护与故障排查

### 6.1 状态不一致

```
/aidlc doctor
```

输出 `DOCTOR_ISSUES` 列表（非法 checkbox 标记、Current Stage 漂移、Completed 但未完成、Verified 但缺产物、版本不符）。修复后重跑。

### 6.2 跨会话续接

新会话直接 `/aidlc report` 或 `/aidlc route`——引擎读 `aidlc-state.md` 自动续接 Running 工作流。`/aidlc intents` 查看空间全部意图与活动项。

### 6.3 审计核对

```
/audit 或读取 <record>/audit/<host>-<clone>.md
```

每个 JSON 行 = `{eventType, timestamp, ...fields}`；事件名必须属于 82 事件分类学（`aidlc_audit` 会拒绝未知名）。

### 6.4 插件更新 / 回滚 / 重建

- 更新：定义新 package → `cordis_run mode=update`（新 package 需 UI 批准）。
- 回滚：`cordis_run mode=run` 指定旧 packageId。
- 注意：**最终 package 必须同时带 host + client 两半**，否则 UI 消失。
- 工具重名冲突：若报 "tool ... is already registered"，先 `cordis_stop` 旧插件再 run 新版本（见 §1.2 重建流程）。
- DSH 重启：动态插件全部丢失，按 §1.2 从 `packages/aidlc/host.js`/`client.js` 重建。

### 6.5 官方互操作

- `aidlc-state.md` 格式与官方 schema v8 逐字一致，官方 shell 可直接读取。
- `intents.json` / `usage-ledger.json` / `audit/` 布局同官方。
- 已知差异：状态文件 `## Runtime State` 含 DSH 扩展字段（Active Space / Intent Label）——官方会忽略；对方自由文本 autonomy 值（如 `"autonomous (user chose...)"`）可容忍读取。

---

## 7. 平台兼容性（Windows）

插件**已按跨平台设计**，无 shell 硬编码、路径全部经 DSH fs 服务、preset 已按平台分流（Windows 下模型工具自动用 PowerShell 而非 bash）。静态核查结论：

| 项 | 结论 |
|---|---|
| 工具执行 | ✅ 37 个工具全部为文本/JSON IO + DSH 服务调用，无平台差异 |
| 状态/审计/产物 | ✅ 纯 UTF-8 文本，Windows 下正常读写 |
| 外部命令 | ✅ 仅 git（worktree）、tsc（type-check 传感器，需 Node 环境装 TypeScript）、node（引擎测试 / MCP 服务器） |
| MCP（D4） | ⚠️ `mcp.json` 的 `command` 直接 spawn：`.exe`（如 `node.exe`）可解析；**`.cmd`/`.bat` 包装器（如 `npx.cmd`）在 Windows 下无法直接 spawn**——请写 node 直接路径或 .exe |
| 引擎测试 | ✅ `node scripts/aidlc-state.test.mjs`（323 断言）在 Windows Node LTS 下应全绿（纯函数、无 fs 副作用依赖平台） |

**Windows 部署验证清单**（在 Windows 机器上按序执行）：

```
1. node -v                                   # ≥18（建议 LTS）
2. 安装 preset：复制 packages/aidlc/preset/ → %USERPROFILE%\.dsh\.agent-presets\aidlc\
3. 启动 DSH，新会话选 "AIDLC Conductor" 预设
4. node scripts/aidlc-state.test.mjs         # 期望 323 passed, 0 failed
5. 重建插件（§1.2），跑一次完整流程：
   /aidlc intent dev smoke feature
   /aidlc route → /aidlc commit workspace-scaffold completed → /aidlc report
6. MCP（可选）：写 aidlc/mcp.json 指向 node.exe 直接路径，connect 验证工具注册
7. 确认会话模型工具为 pwsh（Windows 下 bash 自动禁用）
```

> 说明：本项目在 macOS 上开发与 e2e 验证；Windows 路径尚未实机验证，按上表清单验证后如有差异请反馈（状态文件布局与官方一致，预期无平台差异）。

---

## 8. 开发与测试

```
node scripts/aidlc-state.test.mjs     # 323 断言全绿
```

引擎为纯函数（`scripts/aidlc-state.mjs`），修改后重新内联进插件：

```
node -e "...strip exports, splice between // ==== stateEngine begin/end ==== markers into packages/aidlc/host.js..."
node -e "new Function(require('fs').readFileSync('packages/aidlc/host.js','utf8'))"   # 语法门禁
```

然后按 `docs/superpowers/plans/` 各里程碑的验证清单在独立沙箱（aidlc-e2e-*）跑全链路。设计细节见 `docs/DESIGN.md`；对齐矩阵见 `docs/COMPATIBILITY.md`。
