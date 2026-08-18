# AIDLC v2 × DSH — 统一插件包

> 包：`@aidlc-dsh/aidlc` — 一个目录包含 AIDLC 完整交付物：动态插件（工具+UI）+ MCP 桥 + conductor 预设。
> 形态：DSH 动态 Cordis 插件（会话内 `cordis_define` 定义，进程重启后需重建）。

---

## 1. 这是什么

把 AWS AIDLC v2 自适应交付工作流（5 阶段 / 33 阶段 / 9 scope）完整搬进 DeepSeek Harness。三部分：

| 部分 | 文件 | 作用 |
|---|---|---|
| **动态插件** | `host.js` + `client.js` | 37 个 `aidlc_*` 工具 + 斜杠命令 + UI（进度条/状态面板） |
| **MCP 桥** | 已内联进 `host.js`；独立形态 `mcp-bridge.host.js` | 零依赖 stdio MCP 客户端（`aidlc_mcp` 工具） |
| **conductor 预设** | `preset/` | persona + 5 个阶段技能 + vendored 官方 reference |

## 2. 怎么加载

每次 DSH 进程重启后动态插件会丢失，需重建（推荐引导加载，几 KB）：

```
1. cordis_define
   plugin: { kind: "new", idPrefix: "aidl" }
   name:  "AIDLC v2 — workflow engine plugin"
   purpose: "AWS AI-DLC v2 adaptive workflow — 37 aidlc_* tools + slash commands + UI"
   code.host:   = 本目录 bootstrap.host.js 全文   # 运行时从磁盘读 host.js
   code.client: = 本目录 client.js 全文

2. cordis_run { pluginId, packageId, mode: "run" }   # Client 半需 UI 批准（勾选 Run card）
```

> ⚠️ `host.js`/`bootstrap.host.js` 是**函数体**（`return {...}`），自行引导求值时用 `new Function(content)()`，**不能**写 `new Function('return ' + content)()`——双重 `return` 会触发 DSH `fatal load failure`。

**preset 安装**：把 `preset/` 复制到 `~/.dsh/.agent-presets/aidlc/`，新会话选 "AIDLC Conductor" 预设。

## 3. 怎么用（30 秒上手）

```
/aidlc intent dev my-project feature      # 创建意图（或 /aidlc <自然语言> 自动识别 scope）
/aidlc route                              # 引擎发 directive
/aidlc commit <stage> <result>            # 提交（awaiting-approval|completed|rejected|revised|skipped）
```

核心纪律（引擎强制）：门禁阶段须先 `aidlc_human_turn`；相位边界须 `aidlc_gate_check` 通过；状态文件 `aidlc-state.md` 与官方 shell 逐字互通。

完整参考：`docs/USAGE-GUIDE.md`。

## 4. UI 说明

| 元素 | 位置 | 内容 |
|---|---|---|
| ◈ AIDLC 开关 | 侧栏底部 | 打开/关闭状态面板 |
| 状态面板 | 可拖拽 | 5 相位状态、进度条、Current/Next/Autonomy、门禁徽章、usage |
| 进度条 | 输入框上方 | `AIDLC <相位> · <当前阶段> · done/total (pct%)`，5 秒刷新 |

> 进度条计数：`done = [x] 完成 + [S] 跳过`，`total = 阶段行数`。"30/33 (91%)" = 30 个阶段已处理（含跳过），不是 30%。

## 5. MCP 桥（D4）

`aidlc_mcp` 已内联进主插件：`configure`（读 `aidlc/mcp.json`）→ `connect`（spawn stdio 服务器 + JSON-RPC 握手 + 注册 `aidlc_mcp_<server>_<tool>` 会话级工具）→ `call` / `status` / `disconnect`。

**独立形态** `mcp-bridge.host.js`：当主插件是旧版（无 D4）时单独加载 MCP 桥，仅含 `aidlc_mcp` 工具（+ 其远端注册工具）。

## 6. 常见问题

| 现象 | 解决 |
|---|---|
| `tool "aidlc_xxx" is already registered` | 先 `cordis_stop` 旧插件再 run |
| UI 消失 | 定义时漏了 `code.client`——host + client 两半必须同时给 |
| 阶段"卡住"不推进 | 多为门禁等待：`/aidlc route` 看 directive |
| 结束一个意图 | `jump execute feedback-optimization forward` → `commit feedback-optimization completed` → `route` |
| DSH 重启后工具没了 | 动态插件不持久化——按 §2 重建（引导加载很快） |

## 7. 开发与测试

```
node scripts/aidlc-state.test.mjs          # 323 断言
# 改引擎（scripts/aidlc-state.mjs）后重新内联进 host.js
node -e "new Function(require('fs').readFileSync('packages/aidlc/host.js','utf8'))"   # 语法门禁
```

架构：`docs/DESIGN.md`；对齐矩阵：`docs/COMPATIBILITY.md`。

## 附：probe-host.js

开发期探测工具（preset_list / preset_resolve / preset_copy），**非交付物**，勿加载。
