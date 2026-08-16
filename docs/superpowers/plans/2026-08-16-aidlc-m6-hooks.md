# AIDLC v2 × DSH — M6（hooks 的 DSH 等价物）实现计划

日期：2026-08-16
依据：`docs/ROADMAP-NEXT.md` M6（state-transition-guard、validate-state、run-sensors、reviewer-scope/freeze、plan-approval-guard、deliver-stage-rules、sync/rebuild graph）
目标：官方 17 hooks 中取 8 个核心做确定性等价物（守卫/校验/自动触发全在引擎代码，不依赖宿主 hook 机制）。

## 子里程碑（TDD：引擎纯函数先行）

| # | 官方 hook | 引擎纯函数 | 插件工具落地 |
|---|---|---|---|
| M6a | state-transition-guard | `transitionGuard(parsed, stage, action)`：awaiting-approval 须 [-]、completed 须 [-]/?/R、rejected 须 [?]、revised 须 [R]、skipped 须 [-]/[R]（与 reportTransition 同源，显式暴露） | `aidlc_commit` 前置调用，非法转换报明确原因（与报告合并） |
| M6b | validate-state | `doctorReport` 扩展：config 键合法、intents 注册表一致性（可选） | `aidlc_doctor` 已输出；补 config 校验 |
| M6c | run-sensors | `sensorForArtifact(artifact)`：requirements→required-sections；traceability.json→traceability；unit-of-work-dependency→required-sections | `aidlc_artifact` 写入后自动跑声明的 sensor（SENSOR_* 审计自动落） |
| M6e | reviewer-scope / review-freeze | `reviewFreezeCheck(auditLines, stage)`：存在 REVIEW_FREEZE_BLOCKED 且其后无 REVIEW_COMPLETED → 拒绝 commit | `aidlc_review` 加 scope 参数（写入 receipt 头部）；`aidlc_commit` 前置 freeze 检查 |
| M6f | plan-approval-guard | `planApprovalRequired(stage)`（code-generation）；`planApproved(auditLines, stage)`（PLAN_APPROVAL_BLOCKED 之后有 DECISION_RECORDED/approved） | `aidlc_commit` 对 code-generation completed 前置 PLAN_APPROVAL_BLOCKED 检查 |
| M6i | deliver-stage-rules | `rulesForStage(stage)`：从 memory/ 文件读取（org/team/project/phases） | `aidlc_route` directive 附 `rules` 数组（best-effort，文件缺失返回 []） |
| M6j | sync-workflow-state / rebuild-stage-graph | `graphDriftCheck(graphJson, parsed)`：落盘 graph 与当前阶段图/产物比对 | `aidlc_doctor` 加 graph 漂移检查；`aidlc_graph validate` 已可重建 |

## 验证

- 单测：178 → ~200
- e2e：aidlc-e2e-m6 沙箱（transitionGuard 拒绝矩阵、artifact 自动 sensor、freeze 后拒绝、plan-approval 门禁、route 附 rules、doctor graph drift）
- 插件 pkg-34 双半，update 激活
