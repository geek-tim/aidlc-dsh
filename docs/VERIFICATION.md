# AIDLC v2 × DSH — 最终验证清单

日期：2026-08-16
验证方式：内联执行（本会话真实运行时）

| # | 检查项 | 结果 | 证据 |
|---|---|---|---|
| 1 | `preset_check {id:'aidlc'}` 挂载校验 | ✅ `mounted OK` | 最终复跑通过；composition 含 persona 行（AIDLC conductor 文本）、delegation 组（subagent/fork）、planning 组 |
| 2 | 动态插件 Host+Client 激活，运行卡片无渲染错误 | ✅ | `cordis_inspect_self`：state=running，currentPackageId=pkg-12（Host+Client 双半）；无 client-render 诊断 |
| 3 | `aidlc_intent_create` 空目录生成官方兼容状态 | ✅ `STATE_MATCH` | 与 `scripts/aidlc-state.mjs` 参考输出逐行一致（归一化 Project Root 与时间戳）；`- **State Version**: 8` 与官方正则匹配 |
| 4 | 门禁失败明细 → 补齐通过；`aidlc_next` 拒绝未过门禁推进 | ✅ | `GATE_FAIL: ideation — missing: ...` → 补齐 → `GATE_PASS ... Phase marked Verified`；跨阶段未过门禁被拒（`REJECTED: phase ideation not Verified`）；未知/乱序目标被拒 |
| 5 | UI 三件套工作 | ✅ | `sidebar.footer.action` occupant `aidlc-toggle`（dyn/aidc-2）；`shell.overlay` occupant `aidlc-panel`；`conversation.composer.dock` occupant `aidlc-progress`；浏览器可点按钮弹面板、composer 下方显示进度条 |
| 6 | 降级模式：无插件时文件级推进同一状态 | ✅ | `cordis_stop` → bash 追加审计行 + 手工编辑状态（格式一致）→ `cordis_run` 恢复 → `aidlc_report` 正常读取（33/33） |
| 7 | 官方兼容对照 | ✅（见 `docs/COMPATIBILITY.md`） | 状态文件 9 节逐字对齐官方 state-template；审计事件名对齐官方分类学子集；8 项明确偏差已记录 + 升级路径 |

## 端到端演练结论（Task 10）

- `aidlc_intent_create` → Initialization（0.1-0.3 自动推进）→ Ideation（1.1/1.4/1.7 执行，1.2/1.3/1.5/1.6 跳过）→ **门禁 1** → Inception（2.3/2.7/2.9 执行，2.1/2.2/2.4/2.5/2.6/2.8 跳过）→ **门禁 2** → Construction（Bolt 1：3.5 代码生成、3.6 构建测试执行，3.1-3.4/3.7 跳过）→ **门禁 3**
- 最终状态：33/33 stage 完成或跳过；phases：Initialization=Active、Ideation/Inception/Construction=Verified、Operation=Skipped；Workflow=Running
- 审计链：`WORKFLOW_STARTED` → `STAGE_STARTED/STAGE_COMPLETED`（官方事件名）→ `PHASE_VERIFIED` → 跳过记录（audit-first 全程成立）

## 已知限制（v1）

见 `docs/COMPATIBILITY.md` §4：审计分片位置/命名、JSON 条目形态、STAGE_SKIPPED 事件、traceability sensor 校验、状态版本守卫、阶段事件、产物名映射——均有 v2 对齐方案。
