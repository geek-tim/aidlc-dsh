# 坦克射击小游戏 🎮

一款纯 Canvas + 原生 JavaScript（ES Modules）实现的网页坦克射击小游戏，**零运行时依赖、无构建工具**。从主菜单、关卡选择、三关战斗到通关/失败结算，完整可玩。

## 游戏简介

你操控一辆青色坦克，用 WASD / 方向键移动、鼠标瞄准、空格或左键开火，击毁场上全部敌军即可过关。共 3 关，难度逐级递增（敌军更多、更快、射得更频繁）。你有 3 点生命值，被敌军炮弹击中会扣血并进入 1 秒无敌帧；HP 归零则游戏结束。

## 玩法说明

| 按键 | 作用 |
| --- | --- |
| `W` `A` `S` `D` / 方向键 | 移动坦克 |
| 鼠标 | 瞄准炮塔 |
| `空格` / 鼠标左键 | 开火 |
| `Enter` | 开始游戏 / 结算后重开或返回 |
| `C` | 主菜单打开关卡选择 |
| `1` / `2` / `3` | 关卡选择中直达对应关（也可点击卡片） |
| `P` | 游戏中暂停 / 继续 |
| `Esc` | 返回主菜单（选关界面 / 暂停 / 结算界面） |

- **开局提示**：敌军开局射击带 0–0.5 秒随机延迟，不会齐射压制，给你反应窗口。
- **最高分**：本地自动保存最佳分数（localStorage），主菜单与结算界面都会显示；刷新纪录会亮出「新纪录！」。
- **计分**：每击毁 1 辆敌军 +100 分；过关分数保留，从选关进入则分数归零。

## 如何运行

本项目是纯静态页面，用任意静态文件服务器托管即可（ES Modules 需要 http 协议，直接双击 `index.html` 打开会受 CORS 限制）：

```bash
# 方式一：Python 内置服务器（推荐，零额外依赖）
cd tank-shooter-game
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080

# 方式二：Node 内置服务器
cd tank-shooter-game
npx serve .
```

## 如何测试

```bash
cd tank-shooter-game
npm test        # 运行 node:test 正式单元测试（无需安装任何依赖）
npm run check   # node --check 校验全部 src 语法
```

测试覆盖 Bolt 1–4 的核心逻辑：物理碰撞（`physics`）、玩家移动/射击冷却/无敌帧（`player`）、敌军 AI 与开局射击延迟（`enemy`）、世界交战/计分/过关/关卡加载（`world`）、引擎状态机与最高分结算（`engine`），以及最高分存储、关卡布局、爆炸特效等辅助模块。

## 技术栈

- **渲染**：HTML5 Canvas 2D（960×540）
- **语言**：原生 JavaScript，ES Modules（`<script type="module">`）
- **测试**：Node.js 内置 `node:test`（仅开发期，Node ≥ 18.13）
- **依赖**：零运行时第三方依赖；无构建工具、无打包器
- **架构**：纯逻辑与渲染分离 —— `src/` 下逻辑模块（engine/input/world/player/enemy/projectile/physics/levels/explosion/storage/levelselect）完全不接触 Canvas，渲染层（renderer.js）只读状态

## 目录结构

```
tank-shooter-game/
├── index.html          # 页面入口（Canvas + 样式 + 提示）
├── package.json        # type: module；npm test / npm run check
├── src/
│   ├── main.js         # 装配入口（InputSystem + World + Renderer + GameEngine）
│   ├── engine.js       # 主循环（固定时间步 1/60s）+ 状态机 + 最高分结算
│   ├── input.js        # 键盘/鼠标输入归一化 + 边沿检测
│   ├── world.js        # 世界容器：实体生成/销毁、交战规则、关卡加载
│   ├── player.js       # 玩家：移动/瞄准/射击冷却/生命/无敌帧
│   ├── enemy.js        # 敌军：chase/patrol AI、周期射击、开局延迟
│   ├── projectile.js   # 炮弹
│   ├── physics.js      # 纯函数：AABB 碰撞/边界约束
│   ├── levels.js       # 3 关配置（数量/速度/射速）
│   ├── explosion.js    # 极简爆炸特效（3-4 个扩散圆点）
│   ├── storage.js      # localStorage 最高分封装（Node 下静默降级）
│   ├── levelselect.js  # 关卡选择卡片布局（纯几何）
│   └── renderer.js     # 全部 Canvas 绘制（含各界面/覆盖层/特效）
└── test/               # node:test 正式单元测试
    ├── physics.test.js
    ├── player.test.js
    ├── enemy.test.js
    ├── world.test.js
    ├── engine.test.js
    ├── storage.test.js
    ├── levelselect.test.js
    └── explosion.test.js
```
