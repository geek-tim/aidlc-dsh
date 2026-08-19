# AGENTS.md — AIDLC × DSH 插件开发经验（必读，避免重复踩坑）

> 本文件是这个仓库的开发经验沉淀。任何修改 `packages/aidlc/`、`scripts/` 的工作，先读这里。

---

## 1. 核心架构：单一源码 + 双形态

```
packages/aidlc/host.js          ← 唯一真相（标准 Cordis 插件 ESM，发布用 dsh plugin add）
packages/aidlc/client.js        ← 唯一真相（标准 CJS，发布用）
scripts/build-dynamic.mjs       ← 把 ESM 转成动态函数体（host.dynamic.js，开发期 cordis_define）
packages/aidlc/bootstrap.host.js← 引导器：读 host.dynamic.js 并 apply（免转录 240KB）
scripts/aidlc-state.mjs         ← 引擎纯函数（内联进 host.js，323 断言）
```

**两种形态**（同一份源码，转换脚本生成动态形态）：

| | 动态插件（开发调试） | 标准插件（发布） |
|---|---|---|
| 代码形态 | 函数体 `return {...}` | ESM `export { apply, inject, name }` |
| 工具注册 | `harness.defineTool` + `harness.registerTool` | `import { defineTool }` + `ctx.tools.register` |
| RPC | `harness.handle` + `host.call` | `TypertRemoteService` + `Remote()` + `ctx.remote` |
| 加载 | `cordis_define`（秒级，重启丢失） | `dsh plugin add`（重启持久） |

**改代码后**：`pnpm build:dynamic`（生成动态形态）→ `pnpm check`（323 测试 + 语法门禁）。

---

## 2. 标准插件结构（dsh plugin add 安装）

### package.json 必需字段

```jsonc
{
  "type": "module",                    // host.js 是 ESM
  "main": "host.js",                   // host 半入口（ESM）
  "exports": {
    ".": "./host.js",
    "./client": "./client.js",         // client 半入口（CJS）
    "./package.json": "./package.json",// ⚠️ 必须有！否则 client 半 404
    "./cordis.patch.yml": "./cordis.patch.yml"
  },
  "dependencies": {                    // host 半需要的包
    "@deepseek-ai/dsh-tools": "0.1.0-rc.6",
    "@deepseek-ai/dsh-typert-protocol": "0.1.0-rc.6"
  },
  "peerDependencies": {                // client 半需要的包（宿主提供）
    "react": "^18.2.0",
    "@deepseek-ai/dsh-api-remotes": "^0.1.0-rc.6",
    "@deepseek-ai/dsh-client-runtime": "^0.1.0-rc.6"
    // ... client 需要的都列这里，且要能解析
  },
  "dsh": {
    "bundle": { "patch": "./cordis.patch.yml" },   // host 半
    "client": {                                     // client 半
      "inject": ["@deepseek-ai/dsh-api-remotes", "..."],  // client 依赖包名
      "platform": "web"
    }
  }
}
```

### host 半（ESM）

```js
import { defineTool } from "@deepseek-ai/dsh-tools";
import { TypertRemoteService, Remote } from "@deepseek-ai/dsh-typert-protocol";
const name = "aidlc";
const inject = ["tools", "fs", "shell", ...];   // 服务 key（不是包名）
function apply(ctx) {
  ctx.tools.register(defineTool({ name: "...", ... }));
  // RPC service（见 §4）
}
export { apply, inject, name };
```

### client 半（CJS！不是 ESM）

```js
const React = require("react");        // ⚠️ 用 require，不是全局 React
const inject = ["slots", "timer", "remote"];   // 服务 key
function apply(ctx) {
  const slots = ctx.slots;              // inject 声明后 ctx.<name> 属性访问
  ctx.slots.inject("conversation.view", () => ctx.slots.register(...));
}
exports.apply = apply;
exports.inject = inject;                // ⚠️ CJS 导出，不是 export
```

### ⚠️ client bundle 必须用 `window.__ModuleLoader__.load` 包装

`exports["./client"]` 指向的**不是裸 CJS 源码**，而是被包装的 bundle（浏览器侧 `__ModuleLoader__` 机制）：

```js
window.__ModuleLoader__.load({
  id: "@aidlc-dsh/aidlc",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    // ... 原 client.js 的 CJS 内容（require/exports 都在 factory 作用域）...
    return module.exports;
  }
});
```

裸 CJS 直接给浏览器会报 `exports is not defined`（加载器不提供 exports 全局）。**用 `scripts/build-client-bundle.mjs` 生成 `client.bundle.js`**，`exports["./client"]` 指向它。client.js 保持 CJS 逻辑（单一源码），bundle 是构建产物。

---

## 3. 关键坑（都是真踩过的，别重复）

### 3.1 exports 缺 "./package.json" → client 半 404

`dsh-client-modules` 用 `require.resolve("包名/package.json")` 读元数据。**exports 没导出 `./package.json` 会抛 `ERR_PACKAGE_PATH_NOT_EXPORTED`**，client 半静默不注册（`/plugins/<id>/client.js` 返回 404）。

验证：`node -e "console.log(require.resolve('@aidlc-dsh/aidlc/package.json'))"`（在 profile 目录跑）。

### 3.2 client 半用 require("react")，不是全局 React

标准 client bundle 由浏览器侧 **lazy CJS 模块表**加载，`require("react")` 从模块表解析（react 由 dsh client runtime 预注册）。**不要用全局 React**（`React.useState` 会 `React is not defined`）。

### 3.3 client 依赖用 peerDependencies，不要手动装到 profile

`dsh.client.inject` 的包（api-remotes 等）+ react 用 **peerDependencies** 声明。**手动 `dsh plugin add react dsh-client-*` 会导致版本冲突**（rc.6 与 dsh-web-app 嵌套版本不一致，报 `useDismissOnOutsidePointer is not a function`）。

### 3.4 client 拿 cwd 用 sessionId 索引，不要用 s.current

```js
// ✅ 正确（slot 组件 props 有 sessionId）
const cwd = useSessions((s) => s.byId[sessionId]?.cwd);
// ❌ 错误（s.current 指向"最近选中会话"，不是"当前渲染会话"）
const cwd = useSessions((s) => s.byId[s.current]?.cwd);
```

注意：`conversation.composer.dock` 有 `sessionId` prop；`shell.overlay` **没有**（只有 useSessions/useWorkspaces）——浮动面板拿不到 sessionId，只能用 current（有误差）。

### 3.4b useSessions 等 hook 必须在组件顶层直接调用

`useSessions`/`useSession`/`useWorkspaces` 是 **React hook**，必须在组件函数体内**顶层直接调用**。**不能包在普通辅助函数里**（如 `const cwd = sessionCwd(props)` 而 sessionCwd 内部调 useSessions）——违反 hooks 规则，React 无法追踪 hook 调用顺序，**会话切换时组件不重渲染、cwd 不更新**（进度条一直显示旧会话状态）。

```js
// ✅ 正确：组件顶层直接调 hook
function ProgressBar(props) {
  const useSessions = props.useSessions
  const sessionId = props.sessionId
  const cwd = useSessions((s) => sessionId !== undefined && s.byId ? s.byId[sessionId]?.cwd : undefined)
  ...
}
// ❌ 错误：hook 包在普通函数里
const sessionCwd = (props) => useSessions((s) => ...)   // 违反 hooks 规则
```

### 3.5 bootstrap 双重 return → fatal load failure

动态函数体是 `return {...}`，求值用 `new Function(content)()`。**绝不能写 `new Function('return ' + content)()`**（变成 `return return {...}`，SyntaxError → DSH `fatal load failure` 整个进程退出）。

### 3.6 降级 DSH 要锁依赖，npx 只降主包

`npx @deepseek-ai/dsh@0.1.0-rc.6 web` 只降 dsh 主包，依赖用 `^` 范围**还是 rc.7**。要完整降级用 npm overrides（见 `~/dsh-rc6/package.json`）。

**⚠️ 必须锁 `dsh-base` 和 `dsh-web-app`**——这俩是依赖树的根，漏了它们则整个树还是 rc.7，和锁的个别 rc.6 包**混搭**，报 `useDismissOnOutsidePointer is not a function`（primitives rc.7 与 sidebar rc.6 API 不匹配）。降级后验证：`npm ls @deepseek-ai/dsh-base @deepseek-ai/dsh-web-app` 应显示 `overridden` 且版本 rc.6。

---

## 4. RPC（client → host 读数据）

标准插件的 RPC = host 提供 `TypertRemoteService` + `Remote()` 标记方法，client 用 `ctx.remote.<service>.<method>()`。

**纯 JS 手动实现 @Remote（不用 TS 装饰器）**：

```js
class AidlcStateService extends TypertRemoteService {
  constructor(ctx, helpers) { super(ctx, "aidlcState"); this.helpers = helpers; }
  async getState(args) { /* 用 this.helpers 的闭包函数 + this.ctx.get("fs") */ }
}
// apply 里实例化 + 手动标记（Remote 装饰器等价物）
const service = new AidlcStateService(ctx, { readState, recordPath, stageOf });
Remote("getState")(AidlcStateService.prototype.getState, {
  name: "getState", private: false, static: false,
  addInitializer(fn) { fn.call(service); }   // this = service 实例
});
```

验证标记成功：`remoteMethods(service).map(m => m.method)` 应返回 `["getState"]`。

---

## 5. 工作流

```bash
# 开发（改 host.js/client.js 后）
pnpm build:dynamic          # 生成 host.dynamic.js
pnpm check                  # 323 测试 + ESM import + 语法门禁
# 然后用 cordis_define(bootstrap.host.js) 秒级加载验证

# 发布（标准插件）
dsh plugin add file:$PWD/packages/aidlc   # 本地安装（file 引用，改代码重启即生效）
# 或 npm 发布后：dsh plugin add @aidlc-dsh/aidlc
```

**验证 client 半**：
```bash
curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3080/plugins/@aidlc-dsh/aidlc/client.js"  # 期望 200
# 用 cordis_inspect_query 查 Slots 确认 slot 注册（occupants 里有 aidlc-*）
```

---

## 6. 降级版 DSH 启动

当前环境因 rc.7 批准 UI bug，用完整降级版（`~/dsh-rc6/`，npm overrides 锁 rc.6）：

```bash
cd ~/dsh-rc6 && ./node_modules/.bin/dsh web
```

**不要用 `npx @deepseek-ai/dsh web`**（拉到 rc.7）。
