# AIDLC v2 × DSH — 验证清单（M1-M4 全程）

日期：2026-08-16
验证方式：内联执行（本会话真实运行时）+ 独立沙箱全链路（方案 C 只读 + 方案 D 独立）
最终结论：**验收通过** —— 详见 `docs/ACCEPTANCE-REPORT.md`；使用方式见 `docs/USAGE-GUIDE.md`。

## 基线验证（v1 里程碑）

| # | 检查项 | 结果 | 证据 |
|---|---|---|---|
| 1 | `preset_check {id:'aidlc'}` 挂载校验 | ✅ `mounted OK` | composition 含 persona 行（AIDLC conductor 文本）、delegation 组（subagent/fork）、planning 组 |
| 2 | 动态插件 Host+Client 激活，运行卡片无渲染错误 | ✅ | `cordis_inspect_self`：state=running；无 client-render 诊断 |
| 3 | `aidlc_intent_create` 空目录生成官方兼容状态 | ✅ `STATE_MATCH` | 与引擎参考输出逐行一致（归一化 Project Root 与时间戳）；`- **State Version**: 8` 与官方正则匹配 |
| 4 | 门禁失败明细 → 补齐通过；`aidlc_next` 拒绝未过门禁推进 | ✅ | `GATE_FAIL: ideation — missing: ...` → 补齐 → `GATE_PASS ... Phase marked Verified`；跨阶段未过门禁被拒；未知/乱序目标被拒 |
| 5 | UI 三件套工作 | ✅ | `sidebar.footer.action` occupant `aidlc-toggle`；`shell.overlay` occupant `aidlc-panel`；`conversation.composer.dock` occupant `aidlc-progress` |
| 6 | 降级模式：无插件时文件级推进同一状态 | ✅ | `cordis_stop` → 文件级维护 → `cordis_run` 恢复 → `aidlc_report` 正常读取 |
| 7 | 官方兼容对照 | ✅（见 `docs/COMPATIBILITY.md`） | 状态文件 9 节逐字对齐官方 state-template；21 条偏差逐项跟踪 |

## 端到端演练结论（Task 10 基线）

- `aidlc_intent_create` → Initialization → Ideation → **门禁 1** → Inception → **门禁 2** → Construction（Bolt）→ **门禁 3**
- 审计链：`WORKFLOW_STARTED` → `STAGE_STARTED/STAGE_COMPLETED` → `PHASE_VERIFIED` → 跳过记录（audit-first 全程成立）

## 里程碑增量验证（M1-M4）

| 里程碑 | 验证证据 | 断言 |
|---|---|---|
| M1（P0 内核） | aidlc-e2e-m1：route/report 分离、82 事件、门禁仪式、scope、questions、HUMAN_TURN | 88 审计事件 / 13 类型；workflow Completed |
| M2（P1 协议） | aidlc-e2e-m2：产物注册表、runtime-graph、sensor（正/负例）、learnings、bolt | sensor `edge=ok` 修复前后对比；usage/artifacts 落盘 |
| M3（P2 机制） | aidlc-e2e-m3：park/resume、jump（forward/backward）、doctor/version、usage ledger、swarm、review、worktree | parked directive 往返；JUMPED + PHASE_*；ledger 折叠；swarm 合并/拒绝分流；review 2 轮上限；worktree shell 输出 |
| M4（P3 对齐） | aidlc-e2e-m4：intents 注册表、graph compile、tiers、traceability sensor、review 新鲜性、bolt 选阶段 | UUIDv7 行；`GRAPH_OK: 33 stages aligned`（官方 frontmatter）；traceability PASS/FAIL；review→commit 链含 HUMAN_TURN + 新鲜性 |

## 最终状态

- 引擎单测：`node scripts/aidlc-state.test.mjs` → **151 passed, 0 failed**
- 插件：aidc-2 / pkg-31 运行中（27 模型工具 + 33 stage 运行器 + /aidlc 命令 + UI）
- 提交：34 个 commit 全合入 main

## 已知限制（终态）

见 `docs/COMPATIBILITY.md` §4（21 条）：18 条已对齐 ✅；3 条部分/文档级 ⚠️（v1 扩展字段 1、G25 handoff 20、G23 插件格式映射 21）。
