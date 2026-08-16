# AIDLC v2 × DSH — 使用指南

日期：2026-08-16
适用：DeepSeek Harness 内的 AIDLC 插件（aidc-2，pkg-31）；conductor 预设 `~/.dsh/.agent-presets/aidlc/`
状态文件：`aidlc-state.md`（官方 schema v8）；记录目录：`aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`

---

## 1. 快速开始

### 1.1 启动一个新工作流

用模型工具（conductor 自动调用）：

```
aidlc_intent_create space=dev label=my-project scope=feature userInput="构建认证服务"
```

或用斜杠命令：

```
/aidlc intent dev my-project feature
```

创建后工作流在 **Initialization 0.1 workspace-scaffold** 运行；`aidlc-state.md`、空间 memory/knowledge 目录、`intents.json` 注册表行、`runtime-graph.json` 全部就位。

### 1.2 推进工作流（核心循环）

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

### 1.3 UI

- 侧栏底部 **◈ AIDLC** 开关 → 打开可拖拽状态面板（5 阶段进度 + 当前/下一阶段 + 自治模式）。
- 输入框上方 **AIDLC 进度条**（阶段色块 + 完成百分比），每 5 秒刷新。

---

## 2. 模型工具参考（27 个）

### 2.1 初始化与路由

| 工具 | 参数 | 说明 |
|---|---|---|
| `aidlc_intent_create` | space*, label*, project, scope, userInput, cwd | 创建意图（0.1-0.3 自动）；写状态 + 注册表 + runtime-graph |
| `aidlc_route` | cwd | 只读路由，发一个 typed directive |
| `aidlc_commit` | stage*, result* (awaiting-approval\|completed\|rejected\|revised\|skipped), reason, cwd | 提交阶段结果；audit-first 原子；门禁阶段须先 HUMAN_TURN；review-requested 阶段须新鲜 REVIEW_COMPLETED |
| `aidlc_next` | target*, cwd | 顺序推进（严格校验，含未验证相位边界拒绝） |
| `aidlc_report` | cwd | 状态总览（workflow/phase/stage/autonomy/进度/resume） |
| `aidlc_stage_status` | stage, cwd | 单阶段状态（working/waiting/revised/complete/skipped/pending） |
| `aidlc_scope_detect` | text* | 意图文本 → 9 scope 之一 + 阶段数 |

### 2.2 门禁、批准与问题

| 工具 | 说明 |
|---|---|
| `aidlc_gate_check` | phase* → 产物存在性检查；通过则标记该相位 **Verified**（audit-first） |
| `aidlc_questions` | action* (collect\|answer\|approve), stage*, text → `<record>/<phase>/<stage>-questions.md` 流程 |
| `aidlc_human_turn` | text* → 记录真实人工决策（门禁 approve 前置条件，防自动批准） |

### 2.3 产物与传感器

| 工具 | 说明 |
|---|---|
| `aidlc_artifact` | action* (create\|update), stage*, artifact*, text* → 注册表校验后写入 `<record>/<phase>/<artifact>` + ARTIFACT_CREATED/UPDATED |
| `aidlc_sensor` | artifact*, path* → required-sections（≥2 H2；`unit-of-work-dependency` 还需无环 `units:` yaml）；`traceability.json` 走 traceability 检查（状态枚举/coverage⊆upstream/GAP/ORPHAN） |

### 2.4 规则与学习

| 工具 | 说明 |
|---|---|
| `aidlc_learnings` | text* → 追加 `<space>/memory/project.md` + RULE_LEARNED |

### 2.5 生命周期机制（M3）

| 工具 | 说明 |
|---|---|
| `aidlc_park` / `aidlc_resume` | reason → 插/删 runtime-only `Parked` 字段；parked 时 route 发 parked directive |
| `aidlc_jump` | action* (resolve\|execute), target*, direction → 前跳标 [S]/后跳重置/重做；跨相位发 PHASE_* 事件 |
| `aidlc_doctor` | cwd → 一致性诊断（版本守卫/checkbox 合法性/Verified-vs-产物） |
| `aidlc_version` | cwd → 引擎契约（schema v8/33 阶段/82 事件） |
| `aidlc_usage` | stage, tokensIn, tokensOut, model → 折叠进官方 `aidlc/.aidlc-sessions/usage-ledger.json` |
| `aidlc_swarm` | action* (prepare\|check\|finalize), units, batch, claimed, results, requireReview → 确定性收敛裁判（SWARM_* 审计链） |
| `aidlc_review` | action* (request\|complete), stage*, verdict, notes, round → receipt `<record>/<phase>/<stage>-review.md`；2 轮上限 |
| `aidlc_worktree` | action* (list\|status\|create\|merge\|discard), name, repo → 只读经 shell 执行；写操作输出精确 git 命令 + WORKTREE_* 审计 |

### 2.6 数据对齐（M4）

| 工具 | 说明 |
|---|---|
| `aidlc_intents` | action (list\|json\|check), space → `aidlc/spaces/<space>/intents.json`（UUIDv7 行） |
| `aidlc_graph` | action* (compile\|validate), stageDir → vendored stage frontmatter 编译/漂移校验 |
| `aidlc_tiers` | stage → 15 persona 的 tier 映射或单阶段 lead persona（模型路由提示） |
| `aidlc_bolt` | action* (start\|complete\|fail\|set-autonomy\|stage-selection), bolt, mode, boltPlan → Bolt 控制 + Construction 阶段选择 |

### 2.7 审计

| 工具 | 说明 |
|---|---|
| `aidlc_audit` | event*, text, stage → 追加官方 82 事件 JSON 行（audit-first） |

---

## 3. 斜杠命令参考（/aidlc）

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
/aidlc swarm <prepare|check|finalize> ...
/aidlc worktree <list|status|create|merge|discard> [name]
/aidlc intents [space]               # 意图注册表
/aidlc tiers [stage]                 # persona tier
```

每阶段还有运行器：`/aidlc-<stage-id>`（如 `/aidlc-requirements-analysis`）打印 directive + 阶段信息（number/phase/gate/mode/produces）。

**Scope 入口命令**（对齐官方 `aidlc-<scope>` skills，scope 固定、免检测）：`/aidlc-bugfix [label]`、`/aidlc-feature [label]`、`/aidlc-mvp [label]`、`/aidlc-security-patch [label]`、`/aidlc-poc`、`/aidlc-refactor`、`/aidlc-infra`、`/aidlc-workshop`、`/aidlc-enterprise`——无状态时以该 scope 创建意图，有状态时输出 RESUME 摘要。另有两个专用入口：`/aidlc-init <label> [scope]`（初始化工作区，默认 feature）与 `/aidlc-compose <iae> <csu> <ve> <r> <ua> [projectType]`（ARS 作曲器，输出 EXECUTE/SKIP 网格）。各 scope 阶段数与官方矩阵一致：bugfix 7 / poc 8 / refactor 8 / security-patch 10 / infra 13 / mvp 23 / workshop 26 / feature·enterprise 33。

---

## 4. 文件布局

```
<workspace>/
├── aidlc-state.md                        # 状态机（官方 schema v8，勿手改格式）
├── aidlc/
│   ├── spaces/
│   │   └── <space>/
│   │       ├── intents.json              # 意图注册表（UUIDv7 行）
│   │       ├── intents/
│   │       │   └── <YYMMDD>-<label>/
│   │       │       ├── <phase>/          # ideation|inception|construction|operation
│   │       │       │   ├── <artifact>    # 产物（注册表校验）
│   │       │       │   ├── <stage>-questions.md
│   │       │       │   └── <stage>-review.md
│   │       │       ├── audit/<host>-<clone>.md   # JSON 行审计分片
│   │       │       └── runtime-graph.json        # 执行真值镜像
│   │       ├── memory/                   # 规则层（org/team/project/phases）
│   │       └── knowledge/                # Tier 2 团队知识
│   └── .aidlc-sessions/usage-ledger.json # 用量账本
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

### 6.4 插件更新 / 回滚

- 更新：定义新 package → `cordis_run mode=update`（新 package 需 UI 批准）。
- 回滚：`cordis_run mode=run` 指定旧 packageId。
- 注意：**最终 package 必须同时带 host + client 两半**，否则 UI 消失。

### 6.5 官方互操作

- `aidlc-state.md` 格式与官方 schema v8 逐字一致，官方 shell 可直接读取。
- `intents.json` / `usage-ledger.json` / `audit/` 布局同官方。
- 已知差异：状态文件 `## Runtime State` 含 DSH 扩展字段（Active Space / Intent Label）——官方会忽略；对方自由文本 autonomy 值（如 `"autonomous (user chose...)"`）可容忍读取。

---

## 7. 开发与测试

```
node scripts/aidlc-state.test.mjs     # 151 断言全绿
```

引擎为纯函数（`scripts/aidlc-state.mjs`），修改后重新内联进插件：

```
node -e "...strip exports, splice between // ==== stateEngine begin/end ==== markers into plugin/host.js..."
node -e "new Function(require('fs').readFileSync('plugin/host.js','utf8'))"   # 语法门禁
```

然后按 `docs/superpowers/plans/` 各里程碑的验证清单在独立沙箱（aidlc-e2e-*）跑全链路。
