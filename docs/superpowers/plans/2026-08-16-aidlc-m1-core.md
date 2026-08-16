# AIDLC v2 × DSH — M1（P0 内核）实现计划

日期：2026-08-16
依据：`docs/GAP-ANALYSIS.md` §3 P0（G1–G6）
目标：把官方"确定性引擎 + 协议"内核落地——路由住在确定性代码，LLM/persona 只消费 directive。

## 架构原则（对齐官方 17-skill-system.md）

- **引擎**：`aidlc_route`（只读）读状态 + scope 网格 → 发射**一个** typed directive（JSON）；`aidlc_report`（提交）原子地改状态 + 发射审计事件。二者分离，与官方 `next`/`report` 同构。
- **审计**：事件表（官方 82 事件子集，取本流程用到的 ~25 个）；JSON 行条目；分片 `<record>/audit/<host>-<clone>.md`（host=`dsh`，clone=sessionId）；audit-first 不变。
- **门禁仪式**：`[-]→[?]`（STAGE_AWAITING_APPROVAL）→ approve `[x]`（STAGE_COMPLETED）/ reject `[R]`（STAGE_REVISING, revision++）。
- **Scope**：9 个官方 scope 的 EXECUTE/SKIP 网格（数据文件）；关键词→scope 检测；compose 给候选对比。
- **HUMAN_TURN**：任何人工输入记入审计；门禁 approve 要求自上次决议后存在 HUMAN_TURN（防自动批准）。

## 子里程碑

| # | 内容 | 状态引擎（纯函数，TDD） | 插件工具 |
|---|---|---|---|
| M1a | 审计升级 | `EVENTS` 事件表；`auditJson(event, fields)`；`auditShardPath(record, host, clone)` | 全部工具改 JSON 发射 + 分片落盘 |
| M1b | route/report | `routeDirective(state, grid)`（10 种 kind 子集：run-stage/ask/print/complete/parked/scope-confirm）；`reportTransition(...)` | `aidlc_route`（只读）+ `aidlc_report`（提交）+ 命令走循环 |
| M1c | 门禁仪式 | `gateOpenPatch/gateApprovePatch/gateRejectPatch`（checkbox `?`/`R`/`x` + revision） | `aidlc_gate_open/approve/reject`；`aidlc_report` 支持结果 |
| M1d | Scope | `SCOPES` 网格（9 个）；`detectScope(text)`；`stagesForScope(scope)` | `aidlc_scope_detect`；`aidlc_compose`（候选对比） |
| M1e | Questions + HUMAN_TURN | `questionsPath(stage)`；HUMAN_TURN 校验 `hasHumanTurnSince(audit, seq)` | `aidlc_questions`（collect/answer/approve）；`aidlc_human_turn` |

## Directive 契约（JSON，M1b）

```json
{"kind":"run-stage","stage":"intent-capture","gate":true,"next_stage":"market-research"}
{"kind":"ask","stage":"scope-definition","questions":"..."}
{"kind":"print","message":"..."}
{"kind":"complete","workflow":true}
{"kind":"parked","message":"..."}
{"kind":"scope-confirm","scope":"mvp","execute":26,"gates":3}
```

## 验证

- `node scripts/aidlc-state.test.mjs`（扩展断言：事件表、JSON 格式、分片路径、gate 状态转换、scope 网格、route directive）
- 集成：M1a-M1e 每步在 `aidlc-e2e` 重跑最小 intent；最终 `/aidlc` 命令走 route→report 循环
- 兼容：`aidlc-state.md` 格式不变（schema v8）；audit 从工作区根迁移到 `<record>/audit/`（记入 COMPATIBILITY.md 偏差更新）

## 执行勘误（2026-08-16 验收记录）

1. **跨会话审计兼容**：旧会话（旧插件/降级模式）写行式文本审计到 `<workspace>/audit/`，M1 JSON 解析会跳过——`hasHumanTurnSince` 已加行式容错（识别 `- HH:MM:SS HUMAN_TURN|USER_INPUT ...` 与 `STAGE_AWAITING_APPROVAL`），旧格式下 HUMAN_TURN 门禁仍生效。
2. **Workflow 完成时 Lifecycle Phase 字段未更新**（显示 INITIALIZATION，应为 OPERATION/终态）——小瑕疵，列入 M2 修复。
3. **方案 C（tank-shooter 只读验收）结论**：状态/产物/引擎读取正常；另一个会话 autonomy 字段为自由文本 `"autonomous (user chose continue; phase-end gate only)"`（非官方枚举），互换工具需容忍。
