# Market Trends — 坦克射击小游戏

## 技术趋势（浏览器游戏 2025-2026）

- **Web 游戏主流仍在 HTML5 Canvas / WebGL**：无需安装、链接即玩，适合轻量休闲游戏。
- **零依赖/低依赖趋势**：小型项目倾向极简技术栈；[js-game-rendering-benchmark](https://github.com/Shirajuki/js-game-rendering-benchmark) 显示原生 Canvas API 在 2D 实体数量适中的场景性能足够。
- **游戏循环与 ECS 实践普及**：requestAnimationFrame 驱动、固定时间步、组件化实体是通用最佳实践，值得在练习项目中采用。

## 对项目的影响

- 趋势支持"纯 Canvas + 原生 JS"路线（Build 结论一致，[build-vs-buy]）。
- 采用 requestAnimationFrame + 固定时间步的游戏循环，为后续扩展留口。
- 本项目无市场变现诉求（[Q1]），趋势仅影响技术选型，不影响市场定位。

## Assumptions & Open Questions

- 无。趋势判断仅作为技术选型佐证 [assumption]。
