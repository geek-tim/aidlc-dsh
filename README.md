# AIDLC v2 × DeepSeek Harness

把 AWS [aidlc-workflows](https://github.com/awslabs/aidlc-workflows) v2（v2.3.0，MIT-0）自适应交付工作流**完整移植**进 [DeepSeek Harness](https://github.com/deepseek-ai)：从一句用户意图出发，conductor 代理按 **5 阶段 / 33 阶段 / 9 scope** 推进，门禁强制、审计完整、状态文件与官方 shell 逐字互通。

## 功能特性

- **5 阶段完整覆盖**：Initialization → Ideation → Inception → Construction → Operation（33 阶段、9 scope 矩阵，官方阶段数逐一对齐）。
- **37 个模型工具**：`aidlc_intent_create` / `aidlc_route` / `aidlc_commit` / `aidlc_next` / `aidlc_gate_check` / `aidlc_bolt` / `aidlc_compose` / `aidlc_swarm` / `aidlc_mob` / `aidlc_review` / `aidlc_sensor`（6 传感器）/ `aidlc_audit`（82 事件分类学）/ `aidlc_plugin`（官方 G23 插件格式）/ `aidlc_codekb` / `aidlc_mcp`（零依赖 MCP 桥）等。
- **33 个斜杠命令** `/aidlc-<stage>` + **9 个 scope 入口** `/aidlc-<scope>` + 主命令 `/aidlc`。
- **15 个 persona**（judgment/balanced/templated tier 路由）+ 阶段自动委派。
- **严格门禁**：相位边界 Verified 校验、gated 阶段人工 HUMAN_TURN 前置、review 2 轮上限。
- **audit-first 原子性**：82 事件审计，状态变更先行审计，失败即拒。
- **官方互操作**：`aidlc-state.md`（schema v8）、`intents.json`（UUIDv7）、`usage-ledger.json`、`runtime-graph.json`、memory 日记——官方 Claude Code / shell 可直接读取。
- **自带 UI**：侧栏状态面板（可拖拽）+ 底部进度条 + 门禁徽章 + usage 段。
- **跨平台**：无 shell 硬编码、preset 按平台分流（Windows 自动 PowerShell）、纯 UTF-8 文本状态（详见 [Windows 兼容性说明](docs/USAGE-GUIDE.md#7-平台兼容性windows)）。

## 架构一览

```
preset/aidlc/                          conductor preset（persona + skills + vendored 官方 reference）
packages/aidlc-core-plugin/            @aidlc-dsh/core-plugin：host.js（37 工具，引擎内联）+ client.js（UI）
packages/aidlc-mcp-bridge/             @aidlc-dsh/mcp-bridge：MCP 桥独立插件载荷 host.js
scripts/aidlc-state.mjs               引擎纯函数层（323 断言单测）
docs/DESIGN.md                        架构设计文档（分层 / 状态模型 / 核心机制 / ADR）
```

包版本用 pnpm workspace + Changesets 管理（每个插件一个目录，见 [.changeset/README.md](.changeset/README.md)）。

详见 [docs/DESIGN.md](docs/DESIGN.md)。

## 快速开始

1. **安装 preset**：复制 `preset/aidlc/` 到 `~/.dsh/.agent-presets/aidlc/`，新会话选择 **"AIDLC Conductor"** 预设。
2. **加载插件**：按 [docs/USAGE-GUIDE.md §1.2](docs/USAGE-GUIDE.md) 用 `packages/aidlc-core-plugin/host.js` + `client.js` 重建动态插件（`cordis_define` + `cordis_run`）。
3. **启动工作流**：`/aidlc intent dev my-project feature` 或模型工具 `aidlc_intent_create`。
4. **推进**：`/aidlc route` → 执行 → `/aidlc commit <stage> <result>`（详见 [操作指南 §1.4](docs/USAGE-GUIDE.md)）。

## 文档导航

| 文档 | 内容 |
|---|---|
| [packages/aidlc-core-plugin/README.md](packages/aidlc-core-plugin/README.md) | **主插件使用文档**：加载方法、37 工具、斜杠命令、UI、常见问题、重建流程 |
| [packages/aidlc-mcp-bridge/README.md](packages/aidlc-mcp-bridge/README.md) | **MCP 桥插件文档**：aidlc/mcp.json 配置、connect/call/status/disconnect 全流程示例 |
| [docs/DESIGN.md](docs/DESIGN.md) | 架构分层、状态模型、核心机制、平台兼容性设计、ADR |
| [docs/USAGE-GUIDE.md](docs/USAGE-GUIDE.md) | 安装/启动、37 工具参考、斜杠命令、文件布局、流程示例、故障排查、Windows 验证清单 |
| [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) | 与官方 v2.3.0 的对齐矩阵（67 条 + 事件层终态）与升级路径 |
| [docs/ACCEPTANCE-REPORT.md](docs/ACCEPTANCE-REPORT.md) | 验收报告（方案 C/D 双通道） |
| [docs/VERIFICATION.md](docs/VERIFICATION.md) | 验证清单 |

## 开发与测试

```bash
node scripts/aidlc-state.test.mjs    # 323 断言
```

引擎为纯函数，修改后按标记内联进 `packages/aidlc-core-plugin/host.js`（见 [DESIGN §2](docs/DESIGN.md)）。

## 兼容性与版本

- 对齐目标：官方 aidlc-workflows **v2.3.0** 标签。
- 官方 vendored 内容（stages/personas/knowledge/state-format）位于 `preset/aidlc/reference/`。
- 事件层：82 事件中 74 个有发射点，剩余 8 个为 DSH 架构性不可行（已文档化）。

## 许可

本仓库代码遵循 [MIT-0](LICENSE)（MIT No Attribution）。vendored 官方内容（`preset/aidlc/reference/`）来自 [awslabs/aidlc-workflows](https://github.com/awslabs/aidlc-workflows)，同样为 MIT-0。

**致谢**：AWS AI-DLC 团队（[aidlc-workflows](https://github.com/awslabs/aidlc-workflows)）。
