# Code Summary — Bolt 1（行走骨架）

## 交付文件

| 文件 | 职责 | 关联组件 |
|---|---|---|
| `index.html` | 页面骨架：h1、Canvas 960×540、module 入口、操作提示、深色主题 | Renderer |
| `src/main.js` | 入口：装配 InputSystem/World/Renderer/GameEngine | GameEngine |
| `src/engine.js` | GameEngine：rAF + 固定时间步 1/60s（累积器，0.25s 封顶）；状态机 START→PLAYING | GameEngine |
| `src/input.js` | InputSystem：WASD/方向键、空格/左键、鼠标瞄准、边沿检测、失焦清键 | InputSystem |
| `src/player.js` | Player：移动 120px/s（斜向归一化）、炮塔角跟鼠标、射击冷却 0.3s | Player |
| `src/projectile.js` | Projectile：直线飞行 400px/s，radius=4 | Projectile |
| `src/physics.js` | Physics：aabbOverlap、clampRect、边界约束 | Physics |
| `src/renderer.js` | Renderer：背景/坦克/炮弹/HUD/开始界面绘制 | Renderer |
| `src/world.js` | World：玩家+炮弹容器、开火、越界销毁、边界约束 | EntityManager |

## 验证

- `node --check` 8/8 通过（Node v22）。
- 无头逻辑冒烟测试 15/15 断言通过（移动/边界/炮塔/冷却/出膛/斜向归一化/炮弹飞行/越界销毁/碰撞函数）。
- 运行：`cd tank-shooter-game && python3 -m http.server 8080` → http://localhost:8080
  （ES Modules 需静态服务器，file:// 被浏览器 CORS 阻止）

## 关联

- Bolt 1 = U1+U2+U3+U4+U5（[bolt-plan]）
- 验收全部达成（[unit-of-work] U1-U5 标准）

## Assumptions & Open Questions

- 无构建工具、无 package.json（零依赖约束）；后续 Bolt 若加单测需补 `"type": "module"`。
