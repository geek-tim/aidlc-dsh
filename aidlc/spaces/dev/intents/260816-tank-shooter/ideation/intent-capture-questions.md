# Intent Capture — Clarifying Questions

## Sources

- [desc] Initial description: "我要开发一个坦克射击小游戏"
- [scope] Workflow-selected scope: `mvp`.
- [memory:M0] `aidlc/spaces/dev/memory/project.md`: (not present — no prior guardrails)

## Q1. 业务问题与目标

这个坦克射击小游戏要解决什么"问题"或满足什么目标？（例如：自娱自乐、学习游戏开发、给孩子玩、做一个可展示的作品、验证某个技术方案）

- A. 个人娱乐 / 练习项目
- B. 学习游戏开发技术
- C. 给孩子或朋友玩
- D. 可展示的作品集项目
- E. 验证某种技术/框架方案
- X. 其他
- Not yet defined

[Answer]: A. 个人娱乐 / 练习项目

## Q2. 目标用户

谁会玩这个游戏？他们的核心诉求是什么？

- A. 只有我自己
- B. 朋友 / 家人
- C. 公开玩家（发布到网页/商店）
- D. 未来可扩展的玩家群体
- X. 其他
- Not yet defined

[Answer]: (未回答 — 按 A1 假设：本人及亲友)

## Q3. 成功标准

怎样算"做成了"？哪些指标重要？

- A. 能玩：核心玩法完整、可通关/可无限游玩
- B. 好玩：有挑战性、有反馈、有成就感
- C. 好看：画面/音效精致
- D. 能发布：打包后在浏览器/手机上可运行
- E. 代码质量：结构清晰、可扩展、有测试
- X. 其他
- Not yet defined

[Answer]: (未回答 — 按 A2 假设：以可玩/完整/可运行为准)

## Q4. 平台与技术倾向

目标运行平台？（决定技术栈）

- A. 浏览器网页（Web，如 HTML5 Canvas / Three.js）
- B. 桌面（Windows/Mac/Linux 原生）
- C. 移动端（iOS/Android）
- D. 不限，先跑起来再说
- X. 其他
- Not yet defined

[Answer]: A. 浏览器网页（Web，如 HTML5 Canvas / Three.js）

## Q5. 核心玩法范围

游戏的核心玩法定在什么程度？（mvp 边界）

- A. 单人：玩家操控坦克，射击敌军坦克/靶子，计分、多关卡
- B. 单人简单版：移动 + 射击 + 计分即可（最简 mvp）
- C. 双人对战（本地同屏）
- D. 生存模式：波次刷敌、生命值、道具
- X. 其他
- Not yet defined

[Answer]: A. 单人：玩家操控坦克，射击敌军坦克/靶子，计分、多关卡

## Q6. 美术与表现

对画面/美术的期望？

- A. 极简占位（色块/几何图形即可，重点在玩法）
- B. 像素风（retro）
- C. 简洁 2D 卡通风格
- D. 3D
- X. 其他
- Not yet defined

[Answer]: A. 极简占位（色块/几何图形即可，重点在玩法）

## Q7. Scope 确认

工作流预设了 `mvp` scope。这是否符合你想要的产品边界？（区别于自定边界）

- A. 确认：mvp（最小可玩版本）符合我的目标
- B. 我想定义不同的产品边界（请在 Other 中说明）
- C. 缩小为 poc（技术验证即可）
- D. 扩大为完整产品（多模式、存档、联网等）
- X. 其他
- Not yet defined

[Answer]: A. 确认：mvp（最小可玩版本）符合我的目标

## Q8. 干系人与沟通

这个项目的关键干系人是谁？需要向谁汇报/展示进度？

- A. 仅我自己，无汇报要求
- B. 需要定期展示给他人（如导师/同事/社区）
- C. 团队项目，需多人协作
- X. 其他
- Not yet defined

[Answer]: (未回答 — 按 A3 假设：仅本人，无外部汇报)

## Q9. 触发原因与时间

为什么现在做？有无时间约束或外部驱动？

- A. 兴趣驱动，无时间压力
- B. 有截止日期（如课程作业、比赛、演示）
- C. 跟随技术热点/学习某个新框架
- D. 想快速出一个成品
- X. 其他
- Not yet defined

[Answer]: (未回答 — 按 A4 假设：无截止日期)

## Assumption Confirmation

以下假设来自未回答的问题（Q2/Q3/Q8/Q9），现按合理默认记录。选择接受，或转为追问：

- A1. 目标用户：用户本人及亲友，非公开发布
- A2. 成功指标：以"可玩、完整、可运行"为准，不设量化指标
- A3. 干系人：仅用户本人，无外部汇报要求
- A4. 时间：无截止日期，按练习节奏推进

- A. Accept assumptions
- B. Convert to follow-up questions

[Answer]: A. Accept assumptions
