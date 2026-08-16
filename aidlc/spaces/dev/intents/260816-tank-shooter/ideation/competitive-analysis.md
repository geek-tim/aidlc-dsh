# Competitive Analysis — 坦克射击小游戏

## 同类/参考项目扫描

| 参考项目 | 技术路线 | 亮点 | 短板 |
|---|---|---|---|
| [griffio/tank-game](https://github.com/griffio/tank-game) | HTML/JS 经典坦克大战复刻 | 完整经典玩法参考、开源可读 | 未工程化、无测试 |
| [纯 JS 坦克大战系列（CSDN）](https://blog.csdn.net/qq_33650655/article/details/157134960) | HTML+CSS+JavaScript | 键位映射、碰撞、关卡实现思路清晰 | 教程性质、代码组织随意 |
| [js-game-rendering-benchmark](https://github.com/Shirajuki/js-game-rendering-benchmark) | 引擎基准对比 | Canvas API vs Phaser/PixiJS/Kaplay 等性能数据 | 非坦克游戏本身 |

## 差异化结论

- 本项目为**个人练习项目**（[Q1]），无对外发布与商业化诉求，因此"竞争"主要指**技术路线竞争**而非市场地位竞争。
- 参考项目证明：HTML5 Canvas + 原生 JS 足以支撑经典坦克射击玩法（移动、碰撞、射击、计分、关卡），无需重型引擎。
- 本项目的差异化不在玩法创新，而在**工程纪律**：可测试、可扩展、结构清晰（Q3 未量化，按 A2 假设）。

## Assumptions & Open Questions

- 无外部市场定位，竞争分析仅覆盖技术参考面 [assumption]（A1：非公开发布）。
