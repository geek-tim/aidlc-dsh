# AIDLC v2 × DSH — M5（协议完备）实现计划

日期：2026-08-16
依据：`docs/ROADMAP-NEXT.md` M5（G26 全量、depth/config、4 传感器、audit 查询、usage 自动折叠、intents 状态）
目标：补齐协议面——完整 frontmatter 管线落盘、config 三键、传感器扩展、审计查询、自动用量、注册表状态。

## 子里程碑（TDD：引擎纯函数先行）

| # | 内容 | 状态引擎（纯函数） | 插件工具 |
|---|---|---|---|
| M5a | 完整 frontmatter 管线 | `compileStageGraph` 扩展 consumes/requires_stage/lead_agent/sensors/scopes 全字段；`graphJsonPath()`；`validateGrid(graph)`（scope-grid 漂移） | `aidlc_graph compile` 落盘 `aidlc/tools/data/stage-graph.json`；`validate-grid` |
| M5b | depth config | `depthValid(d)`（minimal/standard/comprehensive）；`configValid(key, value)` | `aidlc_config get\|set`（depth/test-strategy/review）写状态文件 |
| M5c | review override | — | config review=true/false → review 守卫开关 |
| M5d | 4 传感器 | `lintCheck(text)`（H2 节/规范）；`upstreamCoverageCheck(traceability)`（upstream 引用率）；`claimsCheck(claims, produces)`（声明 vs 产物）；type-check 经 shell | `aidlc_sensor` artifact 路由扩展 |
| M5e | audit 查询 | `auditStats(lines)`（按事件/阶段计数） | `aidlc_audit list\|stats\|by-stage` |
| M5f | usage 自动折叠 | — | 工具执行后 tokenMeter 折叠（Host 守护） |
| M5g | intents 状态 | `markIntentCompleted(list, dirName)` | workflow Completed 时自动标；`aidlc_intents status <dirName>` |

## 验证

- 单测：151 → ~190
- e2e：aidlc-e2e-m5 沙箱（graph 落盘 + config 往返 + 4 sensor 正/负例 + audit stats + intents 状态）
- 插件 pkg-32 双半，update 激活
