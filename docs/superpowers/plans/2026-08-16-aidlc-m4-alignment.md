# AIDLC v2 × DSH — M4（P3 对齐）实现计划

日期：2026-08-16
依据：`docs/GAP-ANALYSIS.md` §3 P3（G23–G28）+ COMPATIBILITY.md M4 遗留（traceability sensor、Bolt 选阶段、reviewer 新鲜性）
目标：补齐官方 CLI 的注册表/编译/角色面，达"官方 shell 可互读"的完整度。

## 官方语义锚点（vendored 源码核对）

| # | 机制 | 官方行为（源码） | DSH 落地 |
|---|---|---|---|
| G24 | intents.json 注册表 | `<workspace>/aidlc/spaces/<space>/intents.json`；每行 `{uuid, slug, dirName, scope, repos, status}`；`uuidv7()`（48-bit Unix-ms 前缀 + v7 版本位 + 随机尾）、`slugify(text)`（kebab、首字母、≤48）、`idSuffix(uuid, 8)`；status 含 running/completed 等 | `aidlc_intent_create` 追加注册表行；`aidlc_intents`（list + 注册表校验）；引擎 `uuidv7()/slugify()/idSuffix()` |
| G25 | fresh-session handoff | 新会话启动读注册表 + 状态文件续接（resume-rebind） | `aidlc_intents --active` 输出当前空间/活动意图；`aidlc_report` 已是续接入口；session-start 提示（文档） |
| G26 | 阶段 frontmatter 编译（Variant A3 精简） | 33 个 `stages/<phase>/<slug>.md`（YAML frontmatter：slug/phase/execution/lead_agent/mode/produces/consumes/requires_stage/sensors/scopes）→ `stage-graph.json`（33 条） | `aidlc_graph compile`：解析 vendored frontmatter → 校验静态表一致性（slug/phase/number/produces/scopes 对齐）；`validate` 报告漂移 |
| G27 | tiers | persona frontmatter `tier: judgment\|balanced\|templated`（14 个 agent 文件核对完毕） | 引擎 `PERSONAS` 表（14 人 + tier + 域）；`aidlc_tiers` 工具输出 tier→persona 映射（模型路由选择建议） |
| G28 | 3 persona vendored | `core/agents/aidlc-operations-agent.md`（91 行）/ `aidlc-composer-agent.md`（800 行）/ `aidlc-architecture-reviewer-agent.md`（78 行） | 复制到 preset `reference/personas/` + 技能引用；COMPATIBILITY 更新 |
| G23 | 插件格式映射 | manifest + additive seam | 文档映射：官方 plugin 目录 ↔ DSH preset/动态插件（不实现适配器——P3 文档级） |
| — | traceability sensor | `aidlc-sensor-traceability.ts`：`traceability.json` = `{stage, unit, upstream_ids[], coverage[{id,status,target?}], reverse[]}`；status ∈ {OK,GAP,ORPHAN,Deferred,N/A}；校验 coverage 非空、entry 状态合法、coverage id ⊆ upstream_ids、upstream_ids 无孤儿、ID 模式（FR/NFR/US/AC/BR）；pass = 无 gap/orphan/missing/invalid | 引擎 `traceabilityCheck(jsonText)`（精简：结构 + 状态枚举 + coverage⊆upstream + ID 模式 + 孤儿）；`aidlc_sensor --artifact traceability.json` 走该分支 |
| — | reviewer 新鲜性 | `aidlc-state.ts`：REVIEW_COMPLETED 须在最新 STAGE_STARTED 之后（state-transition-guard） | 引擎 `hasFreshReview(auditLines, stage)`；`aidlc_review complete` 校验（无新鲜 receipt → BLOCKED） |
| — | Construction 按 Bolt 选阶段 | bolt-plan → 3.1-3.7 每 Bolt 重跑（walking skeleton） | 引擎 `boltStages(boltPlanText, boltNo)`：解析 bolt-plan 的 bolt 划分 → 返回该 Bolt 的 construction stage 子集；`aidlc_bolt --stage-selection <bolt-no>` |

## 子里程碑（TDD：引擎纯函数先行）

| # | 内容 | 状态引擎（纯函数） | 插件工具 |
|---|---|---|---|
| M4a | intents 注册表 | `uuidv7()/slugify()/idSuffix()`；`intentsRegistryPath(space)`；`appendIntentEntry(list, {slug, scope, label})`；`intentsList(text)` | `aidlc_intent_create` 写注册表；`aidlc_intents`（list/json/check） |
| M4b | frontmatter 编译 | `parseStageFrontmatter(md)`；`compileStageGraph(mds)`；`validateGraphAgainstStatic(graph)`（slug/phase/number/produces/scopes 漂移报告） | `aidlc_graph compile|validate`（vendored 文件经 fs 读取） |
| M4c | tiers | `PERSONAS`（14 条目：id/name/tier/domain）；`personaForStage(stageId)`（lead_agent 映射） | `aidlc_tiers` |
| M4d | traceability sensor | `traceabilityCheck(jsonText)` → `{pass, gaps, orphans, invalid, missing}` | `aidlc_sensor` traceability.json 分支 |
| M4e | reviewer 新鲜性 | `hasFreshReview(auditLines, stage)`（最新 STAGE_STARTED 后有 REVIEW_COMPLETED） | `aidlc_review complete` 守卫 |
| M4f | Bolt 选阶段 | `boltStages(boltPlanText, boltNo)`（bolt-plan 的 construction 阶段划分） | `aidlc_bolt --stage-selection` |

## 验证

- `node scripts/aidlc-state.test.mjs` 全绿（118 + M4 ~30 断言）
- 集成：aidlc-e2e-m4 沙箱：intent_create → intents.json 行存在 → aidlc_graph validate 漂移=0 → traceability.json 正/反例 sensor → reviewer 新鲜性守卫 → bolt stage-selection
- 兼容：intents.json 与官方 layout 一致（array of entries）；traceability sensor 结果字段与官方同名
- 插件：pkg-29 单包双半，update 激活
