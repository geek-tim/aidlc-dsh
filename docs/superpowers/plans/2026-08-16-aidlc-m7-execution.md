# M7 — 执行模型完备（compose ARS / Bolt 状态机 / mob 并行 / steering / statusline / worktree verify）

依据：`docs/ROADMAP-NEXT.md` M7（M7a compose、M7b Bolt 完整状态机、M7c mob/pipeline 真实并行、M7d steering、M7e statusline 深化、M7f worktree 完备）
官方源：`/tmp/aidlc-workflows/core/tools/aidlc-graph.ts`（`computeArs` + `tools/data/ars-priors.json`）、`aidlc-bolt.ts`（hold-merge/release-merge、walking-skeleton）、`aidlc-worktree.ts`（verify）、`aidlc-steering.ts`（5 层规则束）

## 工作分解

| # | 交付 | 引擎纯函数（scripts/aidlc-state.mjs） | host 落地（plugin/host.js） | 验收 |
|---|---|---|---|---|
| M7a | compose ARS | `ARS_PRIORS`（33 阶段 targets/cost/role/projectTypes + weights + bands + evThresholds）、`arsBand`、`computeArs(scores, {completed, projectType})`（复合分+band、EV 筛选、phase-gate 折叠、COMPLETED 优先）、`recomposeText(text, parsed, decisions)`（pending 后缀翻转 EXECUTE/SKIP） | `aidlc_compose` 工具：`propose`（读 5 组件分数 → 网格+RECOMPOSED 事件）`apply`（写后缀）；`/aidlc compose` | 建议网格 + 审批 + 后缀生效 |
| M7b | Bolt 状态机 | `boltHoldPatch`（Merge-Held:true 插入 Runtime State）、`boltReleasePatch`（清除）、`boltStatus`（walking-skeleton/ladder/held 摘要） | `aidlc_bolt` 扩展：`halt [retry|skip|abort]`（BOLT_FAILED + Merge-Held）、`release-merge`（清 held + BOLT_COMPLETED）、`set walking-skeleton` | halt → Merge-Held → release-merge |
| M7c | mob 并行 | `mobContributionPath(record, stage, role)`、`mobMergeContributions(contributions)` | `aidlc_mob prepare|merge` 工具（3 角色贡献文件 + 汇合写产物）；子代理派发由 conductor（文档） | 3 角色贡献 → 汇合 |
| M7d | steering 5 层 | `rulesForStage` 扩展 stage 层（org→team→project→phase→stage） | `aidlc_route` 读 stage 层 `memory/stages/<stage>.md` | route rules 含 stage 层 |
| M7e | statusline 深化 | （host 侧） | client ProgressBar：门禁徽标 + usage 段（RPC get-state 附加 gate/usage 字段） | UI 三要素 |
| M7f | worktree verify | `worktreeVerify(auditLines, event, slug, maxAgeSeconds)`（最新匹配 + 年龄） | `aidlc_worktree verify <event> [name]` | verify 通过/absent/stale |

## 事件
- RECOMPOSED（官方：compose 重绘 pending 后缀）——已含，compose propose 时发射
- BOLT_FAILED（halt/abort）、BOLT_COMPLETED（release-merge）——已含
- 无新审计事件（Merge-Held 为内部协调状态，官方不发射审计）

## 测试
- computeArs：全 LOW→Near-direct + core EXECUTE/structural SKIP；iae=0.9→market-research EXECUTE；两位小数校验；phase-gate 折叠（全 SKIP→SKIP；有执行→EXECUTE）；completed 优先；greenfield→RE SKIP
- recomposeText：pending 翻转 EXECUTE/SKIP，已 x/S 不动
- boltHoldPatch/Release：字段插/清幂等
- mob 路径与汇合
- worktreeVerify：absent / 匹配 / stale

## e2e（aidlc-e2e-m7 沙箱）
1. `aidlc_compose propose`（iae=0.8 等分数）→ RECOMPOSED + 网格；`apply` → 状态后缀翻转
2. `aidlc_bolt halt` → Merge-Held:true + BOLT_FAILED；`release-merge` → 清 held + BOLT_COMPLETED
3. `aidlc_mob prepare`（3 角色文件）→ merge → 产物含三段
4. `aidlc_route` → rules 含 stage 层
5. UI：get-state 含 gate/usage 字段
6. `aidlc_worktree verify WORKTREE_CREATED` → 匹配；`verify WORKTREE_MERGED` → absent

## 风险
- ARS priors 全量 33 阶段内联（数据量 ~3KB，照抄官方）
- 两位小数校验可能过严——保留（官方同款），工具端提示
