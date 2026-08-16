# AIDLC v2 × DSH 集成

把 AWS AIDLC v2（5 阶段 / 33 stage / 14 persona）移植进 DeepSeek Harness。

## 交付物
- **Conductor preset**（`preset/aidlc/`，安装于 `~/.dsh/.agent-presets/aidlc/`）：新建会话时选择 "AIDLC Conductor" 预设。
- **动态插件**（`plugin/`）：`cordis_define` 定义，提供 6 个 `aidlc_*` 工具 + UI（侧边栏按钮 / 可拖拽面板 / 底部进度条）。
- **状态引擎参考实现**（`scripts/aidlc-state.mjs`）：官方兼容 schema v8，纯函数，插件内联同源。

## 快速开始
1. 确保 preset 已安装：`preset_list` / `preset_resolve` 可见 `aidlc`。
2. 新会话选 "AIDLC Conductor" 预设（或本会话加载动态插件 + 技能）。
3. 首个任务描述即 intent；conductor 自动执行 Initialization，然后按 5 阶段推进，门禁强制、审计完整。
4. 状态文件：`<workspace>/aidlc-state.md`、`audit/`、`aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`——与官方 Claude Code / Kiro shell 互通。

## 验证
- 单测：`node scripts/aidlc-state.test.mjs`（12 断言）。
- 集成：Task 8/10 的断言命令（gate/next/report/audit 行为）。
- 兼容性：`docs/COMPATIBILITY.md` 记录 v1 偏差与升级路径。

## v1 范围
- 阶段：Initialization → Ideation → Inception → Construction（Operation 后补）。
- persona：前 4 阶段 11 个（vendored 于 `reference/personas/`）。
- 官方版本：aidlc-workflows v2 分支快照（vendored 锁定）。
