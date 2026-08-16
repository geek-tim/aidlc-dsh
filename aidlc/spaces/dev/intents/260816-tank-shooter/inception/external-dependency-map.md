# External Dependency Map — 坦克射击小游戏

## 外部依赖

| 依赖 | 类型 | 用途 | 风险 |
|---|---|---|---|
| HTML5 Canvas 2D API | 平台 API | 渲染 | 无（全浏览器支持） |
| requestAnimationFrame | 平台 API | 游戏循环 | 无 |
| Keyboard/Mouse Events | 平台 API | 输入 | 无 |
| Node.js + 测试运行器（如 node:test） | 开发期 | 单测 U11 | 低（仅开发期） |

## 结论

- 运行时零第三方依赖（C1，[build-vs-buy]）；开发期仅需 Node 内置测试能力。
- 无外部服务/API 集成（[feasibility-assessment]）。

## Assumptions & Open Questions

- 无。
