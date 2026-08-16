# Scope Definition — Questions & Answers

## Sources

- [desc] Initial description: "我要开发一个坦克射击小游戏"
- [scope] Workflow-selected scope: `mvp`.
- [Q5] 单人完整版：移动+射击+计分+生命值+多关卡
- [Q7] 确认 mvp
- [feasibility-assessment] 技术可行，无阻塞

## Q1. 最小可行范围

最小可行范围是什么？

- A. 单人完整版（移动+射击+计分+生命值+多关卡）✅
- B. 最简版（仅移动+射击+计分）
- C. 含扩展（道具/存档）
- X. 其他
- Not yet defined

[Answer]: A. 单人完整版 — 与 Q5 一致

## Q2. Must-have vs Nice-to-have

哪些能力是必须 vs 可选？

- A. Must：移动/射击/敌军/碰撞/计分/生命/多关卡；可选：音效/道具/存档 ✅
- B. 自定义
- X. 其他
- Not yet defined

[Answer]: A. 同 scope-document IN/OUT 清单

## Q3. 能力依赖

能力间依赖？

- A. 依赖优先排序：循环→移动→射击→敌军→碰撞→计分→生命→关卡 ✅
- B. 自定义
- X. 其他
- Not yet defined

[Answer]: A. 见 intent-backlog 排序

## Q4. 排序偏好

排序策略（风险优先/价值优先/依赖优先）？

- A. 依赖优先（dependency-first）✅
- B. 价值优先
- C. 风险优先
- X. 其他
- Not yet defined

[Answer]: A. 依赖优先 — 垂直切片交付

## Q5. 硬性期限

是否有能力相关的硬性期限？

- A. 无 ✅
- B. 有（请说明）
- X. 其他
- Not yet defined

[Answer]: A. 无 — 依 A4 假设

## Assumptions & Open Questions

- 无。
