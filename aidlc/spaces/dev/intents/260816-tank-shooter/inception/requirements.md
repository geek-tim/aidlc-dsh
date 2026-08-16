# Requirements — 坦克射击小游戏

## Intent Analysis

用户目标是完成一个**可玩的单人坦克射击游戏**作为个人练习项目（[Q1]），在浏览器中零安装运行（[Q4]），获得从游戏循环、碰撞检测到关卡设计的完整开发经验（[intent-statement]）。成功标准以"可玩、完整、可运行"为准（A2）。

## Functional Requirements

### FR1 游戏启动与状态管理
- FR1.1 提供开始界面，按 Enter 开始游戏（[wireframes]）
- FR1.2 提供关卡选择（数字键 1/2/3）（[wireframes]）
- FR1.3 游戏状态机：START → PLAYING → LEVEL_COMPLETE | GAME_OVER → START/RETRY（[user-flow]）
- FR1.4 游戏结束界面支持重开（Enter）与返回主菜单（Esc）（[wireframes]）

### FR2 玩家坦克控制
- FR2.1 键盘移动：WASD 或方向键控制玩家坦克（[scope-document S1]）
- FR2.2 炮塔独立旋转瞄准（鼠标/方向键）（[scope-document S1]）
- FR2.3 坦克受战场边界与障碍物约束（[scope-document S4]）

### FR3 射击系统
- FR3.1 空格/鼠标左键发射炮弹（[scope-document S2]）
- FR3.2 炮弹沿炮塔朝向直线飞行，命中目标后消失（[scope-document S2]）
- FR3.3 炮弹与敌军坦克、障碍物发生碰撞检测（[scope-document S4]）

### FR4 敌军系统
- FR4.1 每关生成指定数量与配置的敌军坦克（[scope-document S3]）
- FR4.2 敌军执行简单 AI：追踪或巡逻移动（[scope-document S3][assumption]）
- FR4.3 敌军被炮弹击中后摧毁（[scope-document S3]）
- FR4.4 敌军可向玩家射击，命中造成伤害（[scope-document S3][assumption]）

### FR5 计分系统
- FR5.1 击毁敌军坦克获得分数（[scope-document S5]）
- FR5.2 HUD 实时显示当前分数（[wireframes]）

### FR6 生命值系统
- FR6.1 玩家有生命值（如 3 点）（[scope-document S6]）
- FR6.2 被敌军炮弹命中扣除生命（[scope-document S6]）
- FR6.3 生命耗尽触发游戏结束（[scope-document S6]）

### FR7 关卡系统
- FR7.1 提供 2-3 个关卡（[scope-document S7][assumption]）
- FR7.2 关卡难度递增：敌数量/速度提升（[scope-document S7]）
- FR7.3 清空当前关敌军后过关，进入下一关（[scope-document S7]）
- FR7.4 全部关卡通关后显示胜利（[user-flow]）

### FR8 渲染与表现
- FR8.1 使用 HTML5 Canvas 渲染（[build-vs-buy]）
- FR8.2 极简占位风格：色块/几何图形表示坦克、炮弹、障碍（[Q6]）
- FR8.3 HUD（分数/生命/关卡）在画布内绘制（[wireframes]）

## Non-functional Requirements

- NFR1 性能：桌面浏览器中保持 60fps 流畅（requestAnimationFrame + 固定时间步）（[market-trends]）
- NFR2 可维护性：模块化结构（实体/系统/渲染分离），便于扩展（[Q1][raid-log R1]）
- NFR3 可测试性：核心逻辑（移动/碰撞/计分）与渲染解耦，可独立单测（[Q8]）
- NFR4 可访问性：键盘可达的所有交互；界面含语义化标题层级（[wireframes]）
- NFR5 零依赖：不引入第三方运行时依赖（[build-vs-buy]）
- NFR6 兼容性：现代 Chrome/Firefox/Safari/Edge（[constraint-register C2]）

## Constraints

- C1 技术：纯 Canvas + 原生 JS，零第三方依赖（[build-vs-buy]）
- C2 平台：浏览器网页（[Q4]）
- C3 范围：mvp（[Q7]）
- C4 美术：极简占位（[Q6]）
- C5 组织：单人开发（[A3]）
- C6 时间：无硬性截止（[A4]）

## Assumptions

- A1 目标用户：本人及亲友，非公开发布（[1.1 确认]）
- A2 成功标准：可玩/完整/可运行，无量化指标（[1.1 确认]）
- A3 无外部干系人/汇报（[1.1 确认]）
- A4 无截止日期（[1.1 确认]）
- A5 不引入第三方引擎（[build-vs-buy]）
- A6 关卡数 2-3 个（[scope-document]）
- A7 敌军简单 AI（追踪/巡逻），可向玩家射击（[scope-document][raid-log]）

## Out of Scope

- O1 音效/音乐（[scope-document O1]）
- O2 精致美术/动画（[scope-document O2]）
- O3 双人/多人/联网（[scope-document O3]）
- O4 道具/升级系统（[scope-document O4]）
- O5 存档/进度持久化（[scope-document O5]）
- O6 移动端触控（[scope-document O6]）
- O7 第三方引擎/依赖（[scope-document O7]）

## Open Questions

- 具体生命值点数（默认 3）与每关敌军数量将在 domain-design 确定 [assumption]。
