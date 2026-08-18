# 萌宠插件设计 — 温柔学姐 · 会话状态伴侣

> 日期：2026-08-19
> 状态：已获用户批准（方案一）

## 目标

在 DeepSeek Harness Web GUI 里挂一个「温柔学姐」数字人萌宠（VRM 角色），监听当前会话状态，在「思考中 / 已完成(休息)」之间切换动作，并用语音（温柔学姐口吻）播报状态与下一步提示。

## 已锁定决策

| 项 | 决定 |
|---|---|
| 形象 | 温柔学姐（VRM 数字人/动漫角色，靠谱稳重、语气温柔） |
| 数量 | 单只 |
| 聪明程度 | A · 固定台词 + 规则（不读会话内容、不接 LLM） |
| 语音 | Web Speech API（`zh-CN`，免费零后端） |
| 渲染 | 方案一：three.js + `@pixiv/three-vrm`，纯客户端 |
| 监听信号 | 会话 `running` 布尔值 |

## 架构

照搬 `@aidlc-dsh/aidlc` 的「双面 Cordis 插件」结构：

```
packages/pet-plugin/
├── package.json          # dsh.bundle.patch + dsh.client.inject + platform:web
├── cordis.patch.yml      # 往 roster 插一行 (id: pet)
├── host.js               # 节点半（ESM，极简）
├── client.js             # 浏览器半（CJS 单一源码）
├── client.bundle.js      # 构建产物（window.__ModuleLoader__.load 包装）
└── assets/               # 开源 VRM 模型 + 图标
```

## 组件

| 组件 | 职责 |
|---|---|
| `PetOverlay` | 挂 `shell.overlay` 插槽的可拖动悬浮窗（含舞台/气泡/静音/隐藏） |
| `PetStage` | three.js 画布，`@pixiv/three-vrm` 渲染 VRM |
| `usePetState` | `useSessions()` → `byId[current].running` → 派生 `idle/thinking/no-session` |
| `VoiceService` | `SpeechSynthesis` 封装（speak/cancel/mute） |
| `AnimationController` | 状态 → VRM 动画剪辑（idle ↔ thinking） |

## 状态机与数据流

```
running=false ──(用户发消息)──▶ running=true（思考中）
     ▲                                │
     └────(模型完成/停止)───────────────┘
```

| 状态 | 触发 | 动画 | 语音 |
|---|---|---|---|
| `idle`(休息) | running=false | 待机/呼吸 | 完成时：「完成啦，可以继续下一步了，记得检查生成的结果哦～」 |
| `thinking`(思考中) | running=true | 思考/打字 | 进入时：「我陪你一起想，稍等一下哦～」 |
| `no-session` | 无当前会话 | 待机 | 首次欢迎一句 |

气泡始终同步文字（无声音时的兜底）。

## 语音与动画

- 语音：`SpeechSynthesis` + `zh-CN`，免费零后端零密钥。音色随 OS 变化（方案一已知取舍）。
- 动画：优先 VRM 自带 idle/talk 剪辑；缺动画时程序化呼吸/点头兜底。
- 口型：不做精准口型（方案二才做），用「说话时轻微点头」代替。

## 错误处理与测试

- VRM 加载失败 → 降级 2D 占位形象（emoji/立绘），状态监听与语音照常。
- 浏览器不支持 TTS → 静默，仅气泡文字。
- 测试：状态机纯函数单测 + `pnpm run dev:web` 手动联调（HMR）。

## 关键工程约束（来自 AGENTS.md，必守）

1. client 半是 **CJS**，用 `require("react")`（非全局 React）。
2. `exports` 必须带 `./package.json`（否则 client 半 404）。
3. client 半必须用 `window.__ModuleLoader__.load` 包装成 `client.bundle.js`，`exports["./client"]` 指向 bundle。
4. client 依赖（react、dsh-client-runtime 等）用 `peerDependencies`，不手动装进 profile。
5. `shell.overlay` 无 sessionId prop，读当前会话用 `s.current`（有误差，可接受）。
6. 用降级版 `cd ~/dsh-rc6 && ./node_modules/.bin/dsh web` 启动（勿用 npx，会拉到 rc.7）。

## 分 Bolt 实施

- **Bolt 1（走通骨架）**：包结构 + host/client 半 + 读取 `running` + 2D 占位形象 + 气泡 + TTS。先证明「加载 → 监听 → 播报」端到端。
- **Bolt 2（3D 化）**：引入 three.js + three-vrm，替换 2D 占位为 VRM 温柔学姐 + 动画切换。
- **Bolt 3（打磨）**：可拖动/静音/隐藏、设置面板（替换模型）、降级与容错。

## 待定项（不阻塞）

1. VRM 具体模型：默认选 CC0/CC-BY 的温柔学姐类 VRM 打包，支持设置里替换 URL/文件。
2. three.js 打包：Bolt 2 确定走 tsdown 打包还是 vendor 静态文件。
