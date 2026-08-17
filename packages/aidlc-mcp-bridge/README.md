# MCP 桥插件（D4）— 使用文档

> 形态一（推荐）：已内联进主插件 `packages/aidlc-core-plugin/host.js`（`aidlc_mcp` 工具，随主插件加载）。
> 形态二（独立）：独立动态插件（如 `mcpa-4`），当主插件是旧版本（无 D4）时使用。
> 用途：在 AIDLC 会话里直接接入 MCP 服务器（stdio），把远端工具变成可调用的 `aidlc_mcp_<server>_<tool>`。

---

## 1. 配置服务器清单

在工作区创建 `aidlc/mcp.json`：

```json
{
  "servers": [
    {
      "name": "echo",
      "command": "node",
      "args": ["bin/mcp-echo-server.js"],
      "env": {}
    }
  ]
}
```

字段：`name`（kebab-case，唯一）、`command`（可执行文件）、`args`（参数数组）、`env`（可选环境变量）。
校验规则：名字须 kebab-case；重名拒绝；command 必填。

> Windows 注意：`command` 直接 spawn，`.exe`（如 `node.exe`）可解析；**`.cmd`/`.bat` 包装器无法直接 spawn**——写 node 直接路径或 .exe。

## 2. 工具动作

| 动作 | 命令示例 | 效果 |
|---|---|---|
| configure | `aidlc_mcp action=configure cwd=<工作区>` | 读取并校验 `aidlc/mcp.json`，列出服务器 |
| connect | `aidlc_mcp action=connect cwd=<工作区>` | 启动每台 stdio 服务器：JSON-RPC 握手（initialize → initialized → tools/list），每个远端工具注册为 `aidlc_mcp_<server>_<tool>`（**本会话作用域**，其他会话不可见） |
| call | `aidlc_mcp action=call server=echo tool=echo args={"text":"hi"}` | 调用远端工具（tools/call，参数透传） |
| status | `aidlc_mcp action=status` | 列出已连接服务器、工具数、pid |
| disconnect | `aidlc_mcp action=disconnect` | 终止子进程 + 注销全部桥工具 |

**连接后也可以直接调用注册的工具**（无需经过桥）：`aidlc_mcp_echo_echo text=hi`、`aidlc_mcp_echo_add a=2 b=3`。

## 3. 完整示例（echo 服务器）

先建 `aidlc-e2e-c/bin/mcp-echo-server.js`（零依赖 MCP 服务器，提供 `echo` 和 `add` 两个工具），然后：

```
1. aidlc_mcp configure
   → MCP_CONFIG (1 servers): echo: node bin/mcp-echo-server.js

2. aidlc_mcp connect
   → MCP_CONNECTED (1/1): echo: 2 tools     # 无 Failures

3. aidlc_mcp call echo echo '{"text":"hi"}'
   → MCP_CALL echo/echo: echo: hi
   aidlc_mcp call echo add '{"a":2,"b":3}'
   → MCP_CALL echo/add: sum: 5

4. 直接调用：aidlc_mcp_echo_echo text=direct-tool-check → echo: direct-tool-check

5. aidlc_mcp status    → MCP_STATUS (1 connected): echo: 2 tools, pid 32899

6. aidlc_mcp disconnect → MCP_DISCONNECTED: 1 servers terminated, tools unregistered
   （之后调用 aidlc_mcp_echo_echo 报 unknown tool —— 注销验证）
```

## 4. 协议说明

- JSON-RPC 2.0，`\n` 单行分帧；握手 `initialize`（protocolVersion `2024-11-05`）→ `notifications/initialized` → `tools/list`。
- 每次调用 = `tools/call`（name + arguments 透传），返回 `content[].text` 拼接。
- 引擎纯函数（mcpConfigPath/parseMcpConfig/mcpNextId/mcpRequest/mcpNotify/mcpParseLine/mcpToolParams）在 `scripts/aidlc-state.mjs`，9 个单测覆盖。

## 5. 故障排查

| 现象 | 解决 |
|---|---|
| `NO_MCP_CONFIG` | 工作区没有 `aidlc/mcp.json`，按 §1 创建 |
| `MCP_BRIDGE_UNAVAILABLE` | 宿主无 `subprocess` 服务（罕见） |
| connect 有 Failures | 看 Failures 行：command 不存在 / 端口占用的服务器进程报错 / JSON 帧解析失败 |
| `tool "aidlc_mcp" is already registered` | 主插件与独立插件同时带 aidlc_mcp——停掉其中一个（`cordis_stop`） |
| Windows 下 connect 失败 | command 是 `.cmd`/`.bat`——换成 node.exe 直接路径 |
