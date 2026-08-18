# AIDLC Conductor（agent preset）

AWS AI-DLC v2 工作流转向预设。本目录由实现计划 Task 3–6 生成，`agent.cordis.yml` 承载 conductor persona 与工具行，`skills/` 承载分阶段执行技能，`reference/` 承载 vendored 官方内容（personas / knowledge / stages / state-format）。

- 更新官方内容：重新 vendored `/tmp/aidlc-workflows`（v2 分支）对应目录，再跑 `node scripts/aidlc-state.test.mjs` 与 Task 8/10 断言。
- 升级状态 schema：官方 `CURRENT_STATE_VERSION` 变更时，同步 `STATE_VERSION` 与 `state-format.md`，并记录到 `docs/COMPATIBILITY.md`。

## 运行模式
- 完整模式：会话加载 `aidlc-*` 动态插件（工具 + UI），conductor 用 `aidlc_*` 工具管理状态。
- 降级模式：无插件时按 persona 规则用 bash/fs 直接维护 `aidlc-state.md` / `audit/`，格式一致、纪律一致（audit-first、门禁强制）。
