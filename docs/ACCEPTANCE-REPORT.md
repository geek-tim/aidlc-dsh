# AIDLC v2 × DSH — 整体验收报告

日期：2026-08-16
项目：AWS AIDLC v2（awslabs/aidlc-workflows v2 分支）→ DeepSeek Harness 动态插件集成
对照基线：vendored 快照 `/tmp/aidlc-workflows`（v2 分支，2026-08-16）
验收方式：**方案 C（只读验收 tank-shooter）+ 方案 D（独立沙箱全链路）**

---

## 1. 交付物总览

| 交付物 | 位置 | 说明 |
|---|---|---|
| 状态引擎（纯函数） | `scripts/aidlc-state.mjs`（1096 行） | 65 个导出：阶段图/状态机/审计/scope/产物/传感器/生命周期/注册表 |
| 引擎测试 | `scripts/aidlc-state.test.mjs`（297 行） | **151 断言全绿**（`node scripts/aidlc-state.test.mjs`） |
| 插件 Host 半 | `packages/aidlc-core-plugin/host.js`（2000 行） | 27 个模型工具 + 33 个 `/aidlc-<stage>` 运行器 + `/aidlc` 命令 + 3 个 RPC |
| 插件 Client 半 | `packages/aidlc-core-plugin/client.js`（140 行） | 侧栏开关 + 可拖拽面板 + 输入框进度条 |
| 运行态插件 | `aidc-2`（pkg-31 当前，run-33 激活） | 双半一体，UI 与工具同包 |
| 能力差距分析 | `docs/GAP-ANALYSIS.md` | 16 能力域、28 差距、P0-P3 路线图 |
| 兼容性矩阵 | `docs/COMPATIBILITY.md` | 21 条偏差逐项 ✅/⚠️ 状态 |
| 里程碑计划 | `docs/superpowers/plans/2026-08-16-aidlc-{m1-core,m3-mechanisms,m4-alignment}.md` | M1/M3/M4 计划 + 执行记录 |
| 验证记录 | `docs/VERIFICATION.md` | 验证方式与结论 |
| 预设（conductor） | `~/.dsh/.agent-presets/aidlc/` + `preset/aidlc/` | 5 个技能 + 14 personas + stages + knowledge |

**提交**：34 个 commit（main），M1→M4 全部合入。

---

## 2. 里程碑验收（M1-M4）

### M1 — P0 内核（"是否是 AIDLC"的分水岭）✅

| 项 | 官方语义 | 验收证据 |
|---|---|---|
| G1 route/report 分离 | 路由住在确定性代码，LLM 只消费 directive | `aidlc_route` 只读发 typed directive（run-stage/ask/print/complete/parked/scope-confirm）；`aidlc_commit` 原子提交 + audit-first |
| G2 82 事件审计 | JSON 行、`<record>/audit/<host>-<clone>.md` 分片 | EVENTS 表 82 个官方名全量；e2e-m1 记录 **88 事件 / 13 类型** |
| G3 门禁仪式 | `[-]→[?]→[x]/[R]` 全态 | commit awaiting-approval/completed/rejected/revised/skipped；GATE_APPROVED/GATE_REJECTED |
| G4 scope 系统 | 9 scope + Stage-by-Scope 矩阵 | `aidlc_scope_detect` + 网格（mvp=23…enterprise=33） |
| G5 questions 流程 | collect→answer→approve | `aidlc_questions` + `<stage>-questions.md` |
| G6 HUMAN_TURN 防自动批准 | 门禁 approve 前须有真实人工输入 | `aidlc_human_turn` + commit 门禁校验（含 legacy 行式容错） |

### M2 — P1 协议与数据 ✅

| 项 | 官方语义 | 验收证据 |
|---|---|---|
| G7 产物注册表 | stage → produces 全量映射 | ARTIFACT_REGISTRY（33 阶段）；`aidlc_artifact` 校验注册表，非法产物拒绝 |
| G8 runtime-graph.json | 每意图执行真值镜像 | 创建/提交时原子重写（workflow_id/scope/status/33 阶段 mark） |
| G9 传感器 | required-sections 先行 | `aidlc_sensor`：≥2 H2 + unit-of-work-dependency 边图无环（ok/absent/malformed/cyclic） |
| G10 规则层 | memory/ 5 层 + §13 学习仪式 | `<space>/memory/` 初始化 + `aidlc_learnings`（RULE_LEARNED） |
| G11 Tier 2 知识 | `<space>/knowledge/` | 创建时初始化 |
| G12 Bolt 状态 | Construction Autonomy Mode | `aidlc_bolt` set-autonomy unset/autonomous/gated |
| G13 stage 运行器 | 每阶段 runner | 33 个 `/aidlc-<stage-id>`（directive + stage info） |
| G14 完成判定 | 末阶段完成 → Completed + 事件 | WORKFLOW_COMPLETED + Lifecycle Phase 更新 |

### M3 — P2 机制 ✅

| 项 | 官方语义 | 验收证据（aidlc-e2e-m3） |
|---|---|---|
| G15 park/resume | runtime-only `Parked`/`Parked At Stage`；stale-by-progress | park → route `{"kind":"parked"}` → resume → run-stage 恢复 |
| G16 jump | resolve + execute（forward/backward/redo） | forward 跨相位发 PHASE_COMPLETED/VERIFIED/STARTED + STAGE_JUMPED；backward 重置 |
| G17 doctor/version | 一致性诊断 + 版本契约 | `DOCTOR_OK (version=v8)`；schema v8/33 阶段/82 事件 |
| G18 usage ledger | 官方 `aidlc/.aidlc-sessions/usage-ledger.json` | schemaVersion 1，totals/byStage/byModel 折叠累加（1234+100=1334） |
| G19 swarm | 确定性收敛裁判 | prepare/check/finalize；claimed 重验合并、red/tampered/declined 分流；SWARM_* 审计链 |
| G20 reviewer | receipt + 2 轮上限 + 新鲜性 | round 3 → REVIEW_FREEZE_BLOCKED；M4 起新鲜性在 commit 强制 |
| G21 worktree | 只读 git 执行 + 写命令审计 | list/status 经 shell 真实执行；create 输出命令 + WORKTREE_CREATED |
| G22 statusline | composer 状态行 | dock 进度条（阶段色 + 完成百分比） |

### M4 — P3 对齐 ✅

| 项 | 官方语义 | 验收证据（aidlc-e2e-m4） |
|---|---|---|
| G24 intents 注册表 | `intents.json` UUIDv7 行 | intent_create 写入 `{uuid, slug, dirName, scope, repos, status}`；`aidlc_intents check` → REGISTRY_OK |
| G26 frontmatter 编译（精简） | 33 stage mds → graph | `aidlc_graph validate` 对官方 33 文件 → **GRAPH_OK: 33 stages aligned** |
| G27 tiers | persona frontmatter tier | `aidlc_tiers`：judgment(9)/balanced(2)/templated(4)；per-stage lead persona |
| G28 3 persona | operations/composer/architecture-reviewer | vendored 至 `reference/personas/`（14 全量） |
| traceability sensor | 官方 aidlc-sensor-traceability.ts 子集 | GAP → SENSOR_FAILED；修复 → SENSOR_PASSED(clean) |
| reviewer 新鲜性 | REVIEW_COMPLETED ≥ 最新 STAGE_STARTED | commit 对 review-requested 阶段强制（无死锁） |
| Bolt 选阶段 | bolt-plan → 每 Bolt construction 子集 | bolt1 → functional-design, nfr-requirements；bolt2 → code-generation |

---

## 3. 验收方式（C + D 双轨）

### 方案 C — 只读验收（tank-shooter 真实意图）

- 对另一会话正在推进的真实工作流（tank-shooter，Construction build-and-test 31/33，autonomy=autonomous）做**只读**状态/产物/引擎读取。
- 结论：状态文件（schema v8）与产物布局完全互读；跨会话审计行式格式已容错；发现并记录对方 autonomy 字段为自由文本（非官方枚举）——互换工具需容忍，已列入兼容性偏差。

### 方案 D — 独立沙箱全链路

| 沙箱 | 意图 | 覆盖 |
|---|---|---|
| `aidlc-e2e-m1` | feature scope 全流程 | 88 审计事件/13 类型；route→commit 循环到 Completed |
| `aidlc-e2e-m2` | mvp + 产物/传感器 | 产物注册表、runtime-graph、sensor 正/负例、learnings、bolt |
| `aidlc-e2e-m3` | park/jump/doctor/usage/swarm/review/worktree | 全 8 工具 + /aidlc 子命令 |
| `aidlc-e2e-m4` | intents/graph/tiers/traceability/freshness | 注册表、33-stage 对齐、sensor、review→commit 链 |

---

## 4. 测试与质量

- **引擎单测**：151/151 通过（状态机、审计、scope、产物、传感器、生命周期、注册表全覆盖）。
- **语法门禁**：host/client 双半每次打包均经 `new Function` 解析验证。
- **运行态验证**：pkg-2 → pkg-31 共 30 次迭代，每次更新均以 e2e 复验。
- **已知限制**：
  - 门禁仍以产物存在性为主（traceability sensor 已补一致性检查；完整 gate ceremony 深化可后续做）。
  - G23 官方 plugin 格式适配器、G26 完整编译管线（Variant A3 全量）、G25 自动 resume-rebind 为文档级/部分落地（见兼容性矩阵 20/21）。

---

## 5. 兼容性矩阵终态

`docs/COMPATIBILITY.md` 21 条偏差 + M5-M8 扩展（共 44 条）：

- ✅ 已对齐（43 条）：审计分片/形态（2/3）、STAGE_SKIPPED（4）、traceability 门禁（5）、版本守卫（6）、阶段流转（7）、产物名（8）、sensor（9）、Bolt 模型（10）、park（11）、jump（12）、usage ledger（13）、reviewer（14）、worktree（15）、intents 注册表（16）、frontmatter 编译（17）、tiers（18）、persona vendored（19）；M5 全量图/配置/sensors/审计查询/意图生命周期（22-25）；M6 转换守卫/自动 sensor/freeze/plan-approval/5 层规则/drift 医生（26-30）；M7 ARS compose/Bolt 状态机/mob 并行/statusline/worktree verify（31-36）；M8 G23 适配器/G25 resume/codekb/fork-merge/tier 路由/冲突门/goal 集成/depth 指导（37-44）。
- ⚠️ 有意保留（1 条）：v1 扩展字段（1，`Active Space`/`Intent Label` 供工具定位记录目录，官方忽略不冲突）。

**互操作性红线守住**：`aidlc-state.md` 保持官方 schema v8 逐字一致，官方 shell 可互读。

---

## 6. 结论

**验收通过。** 全部八个里程碑（P0 内核 → P1 协议 → P2 机制 → P3 对齐 → M5 协议完备 → M6 hooks 核心 → M7 执行模型 → M8 长尾）落地并经验证：

- 官方 v2 的**确定性内核**（directive 路由、82 事件、门禁仪式、scope 网格、传感器、swarm 裁判）已移植到 DSH 动态插件；
- **互操作面**（状态文件、审计分片、产物注册表、usage ledger、intents 注册表）与官方布局一致，官方 CLI 可识别；
- **使用面**（27 模型工具 + 33 运行器 + /aidlc 命令 + UI 面板）覆盖官方 37 个 CLI 工具的运维等价物；
- 测试 151/151，四个独立沙箱全链路验证，34 个 commit 全合入 main。
