# Unit of Work — 坦克射击小游戏

## 工作单元（Units）

| ID | Unit | 内容 | 组件 | 关联 Story |
|---|---|---|---|---|
| U1 | 游戏骨架 | 项目结构、Canvas 初始化、GameEngine 主循环 + 状态机骨架 | GameEngine, Renderer | US1 |
| U2 | 输入系统 | 键盘/鼠标采集与动作归一化 | InputSystem | US2, US3, US4 |
| U3 | 玩家坦克 | 移动、炮塔瞄准、射击（冷却） | Player | US2, US3, US4 |
| U4 | 物理与实体管理 | EntityManager + Physics：实体生命周期、碰撞、边界 | EntityManager, Physics | US4, US5 |
| U5 | 炮弹系统 | 炮弹实体：飞行、命中销毁 | Projectile | US4 |
| U6 | 敌军系统 | 敌军生成、简单 AI、射击、被摧毁 | Enemy | US5 |
| U7 | 计分系统 | 击毁加分、HUD 分数 | Scoring, Renderer | US6 |
| U8 | 生命值系统 | 玩家受击扣血、生命耗尽 Game Over | Player, GameEngine | US7 |
| U9 | 关卡系统 | 关卡配置、过关判定、难度递增 | LevelSystem | US8, US10 |
| U10 | 界面与流程 | 开始/选关/结束界面、状态流转 | GameEngine, Renderer | US1, US9, US10 |
| U11 | 测试与打磨 | 单元测试、平衡性调整、暂停功能 | 全部 | US2-US10 |

## Unit 验收标准

- U1: 页面加载后显示开始界面；Enter 可进入空白游戏场景（60fps）
- U2: 按键产生正确移动向量；鼠标产生瞄准角
- U3: 玩家坦克可移动/旋转炮塔/发射炮弹
- U4: 炮弹命中敌军/障碍；坦克被边界阻挡
- U5: 炮弹沿朝向飞行并命中销毁
- U6: 敌军生成并按 AI 行动；被击中销毁
- U7: 击毁敌军分数增加并显示
- U8: 玩家被击中扣血；生命归零触发 Game Over
- U9: 关卡 1-3 配置生效；清空敌军过关；难度递增
- U10: 四屏流程完整；Enter/Esc/C/1-3 全部生效
- U11: 核心逻辑有单测；游戏可玩且平衡

## Assumptions & Open Questions

- Units 与组件一一对应为主，界面流程并入 GameEngine/Renderer [assumption]。
