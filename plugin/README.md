# AIDLC v2 × DSH — 主插件文档

> 文件：`plugin/host.js`（宿主半）+ `plugin/client.js`（UI 半）
> 形态：DSH 动态 Cordis 插件（会话内 `cordis_define` 定义，进程重启后需重建）

---

## 1. 这个插件是什么

把 AWS AIDLC v2 自适应交付工作流（5 阶段 / 33 阶段 / 9 scope）搬进 DeepSeek Harness 的**执行引擎插件**：

- **37 个 `aidlc_*` 模型工具**：`aidlc_intent_create`、`aidlc_route`、`aidlc_commit`、`aidlc_next`、`aidlc_gate_check`、`aidlc_sensor`、`aidlc_audit`、`aidlc_bolt`、`aidlc_compose`、`aidlc_swarm`、`aidlc_mob`、`aidlc_review`、`aidlc_plugin`（G23 官方格式）、`aidlc_codekb`、`aidlc_mcp`（MCP 桥）等——conductor 代理会自动调用，你也可以直接调用。
- **33 个斜杠命令** `/aidlc-<stage>`：每阶段一个运行器。
- **9 个 scope 入口** `/aidlc-<scope>`（bugfix/feature/mvp/poc/refactor/security-patch/infra/workshop/enterprise）。
- **主命令 `/aidlc`**：report / route / commit / next / gate / intent / park / resume / jump / doctor / version / usage / review / swarm / worktree / intents / tiers / config / audit / compose / init。
- **UI**：侧栏 ◈ AIDLC 开关（状态面板）+ 输入框底部进度条 + 门禁徽章 + usage 段。

## 2. 怎么加载

每次 DSH 进程重启后动态插件会丢失，需重建（约 1 分钟）：

```
1. cordis_define
   plugin: { kind: "new", idPrefix: "aidl" }      # 或 kind: "existing" 追加版本
   name:  "AIDLC v2 — workflow engine plugin"
   purpose: "AWS AI-DLC v2 adaptive workflow (5 phases/33 stages/9 scopes) — 37 aidlc_* tools + slash commands + status panel UI"
   code.host:   = plugin/host.js 全文
   code.client: = plugin/client.js 全文

2. cordis_run { pluginId, packageId, mode: "run" }   # Client 半可能需 UI 批准
```

> 磁盘源码 `plugin/host.js` / `plugin/client.js` 是唯一真相；引擎已内联（修改引擎后需重新内联，见 §6）。

## 3. 怎么用（30 秒上手）

```
/aidlc intent dev my-project feature      # 1. 创建意图（或让 conductor 调 aidlc_intent_create）
/aidlc route                              # 2. 引擎发 directive（run-stage / ask / print / complete）
# 3. 执行阶段：产出产物（aidlc_artifact）、收集问题（aidlc_questions）
/aidlc commit <stage> <result>            # 4. 提交（awaiting-approval|completed|rejected|revised|skipped）
```

核心纪律（引擎强制）：
- **门禁阶段**提交前必须有人工记录（`aidlc_human_turn`）；**code-generation** 还须先批准计划（`aidlc_questions` → approve）。
- **相位边界**（Ideation→Inception→Construction）须 `aidlc_gate_check` 通过（Verified）才能 `aidlc_next`。
- 状态文件 `aidlc-state.md` 与官方 shell 逐字互通，可跨会话续接（新会话 `/aidlc report` 自动恢复）。

完整工具/命令参考：`docs/USAGE-GUIDE.md`。

## 4. UI 说明

| 元素 | 位置 | 内容 |
|---|---|---|
| ◈ AIDLC 开关 | 侧栏底部 | 打开/关闭状态面板 |
| 状态面板 | 可拖拽 | 5 相位状态、进度条、Current/Next/Autonomy、门禁徽章、usage |
| 进度条 | 输入框上方 | `AIDLC <相位> · <当前阶段> · done/total (pct%)`，每 5 秒刷新 |

> 进度条计数规则：`done = [x] 完成数 + [S] 跳过数`，`total = 状态文件阶段行数`（feature=33）。"30/33 (91%)" 表示 30 个阶段已处理（含跳过），不是 30%。

## 5. 常见问题

| 现象 | 原因与解决 |
|---|---|
| `tool "aidlc_xxx" is already registered` | 旧版本插件未停。先 `cordis_stop <旧pluginId>` 再 run 新版本 |
| 定义报 `SyntaxError: Unexpected token ')'` | 转录载荷时括号错位。以磁盘 `plugin/host.js` 为准逐字复制；或 `node --check` 先验证 |
| UI 消失（进度条/面板不见） | 定义时漏了 `code.client`——**host + client 两半必须同时给** |
| 阶段"卡住"不推进 | 多为门禁等待：`/aidlc route` 看 directive，`/aidlc doctor` 查一致性 |
| 想结束一个意图 | `jump execute feedback-optimization forward` → `commit feedback-optimization completed` → `route` → `intents complete <dirName>` |
| DSH 重启后全部工具没了 | 动态插件不持久化——按 §2 重建 |

## 6. 开发与测试

```
node scripts/aidlc-state.test.mjs          # 323 断言
# 修改 scripts/aidlc-state.mjs（引擎）后重新内联进 host.js：
#   strip exports → 替换 // ==== stateEngine begin/end ==== 之间内容
node -e "new Function(require('fs').readFileSync('plugin/host.js','utf8'))"   # 语法门禁
```

架构与设计：`docs/DESIGN.md`；对齐矩阵：`docs/COMPATIBILITY.md`。

---

## 附：MCP 桥（D4，已内联进本插件）

本插件包含 `aidlc_mcp` 工具（零依赖 stdio MCP 客户端）：configure → connect → call → status → disconnect，远端工具以 `aidlc_mcp_<server>_<tool>` 注册进本会话。配置与示例见 [mcp-bridge.md](mcp-bridge.md)；也提供独立插件形态（`mcpa-*`，见 DR2）。

## 附：probe-host.js

开发期探测工具（preset_list / preset_resolve / preset_copy），**非交付物**，勿加载。
