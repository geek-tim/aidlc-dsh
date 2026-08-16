# Components — 坦克射击小游戏（领域设计）

## 组件目录

```yaml
components:
  - id: game-engine
    name: GameEngine
    description: 游戏主循环（requestAnimationFrame + 固定时间步）、状态机（START/PLAYING/LEVEL_COMPLETE/GAME_OVER）、场景切换
    responsibilities:
      - 驱动 update/render 循环
      - 维护游戏状态与场景栈
      - 调度输入、更新、渲染
    interfaces: [start(), pause(), resume(), loadLevel(n), gameOver()]
    dependencies: [input-system, entity-manager, renderer]
    requirements: [FR1.1, FR1.3, FR1.4, NFR1]

  - id: input-system
    name: InputSystem
    description: 键盘与鼠标输入采集，归一化为游戏动作（移动/瞄准/射击/菜单）
    responsibilities:
      - 监听 keydown/keyup/mousemove/mousedown
      - 维护按键状态（移动向量、瞄准点、射击触发）
      - 输出动作事件给 GameEngine / Player
    interfaces: [read(), onAction(cb)]
    dependencies: []
    requirements: [FR2.1, FR2.2, FR3.1, NFR4]

  - id: entity-manager
    name: EntityManager
    description: 实体生命周期管理（玩家/敌军/炮弹/障碍），创建、更新、销毁
    responsibilities:
      - 实体注册与遍历
      - 碰撞检测（AABB/圆）与碰撞分发
      - 实体池（炮弹复用，性能）
    interfaces: [spawn(type, config), update(dt), queryRect(bounds), destroy(e)]
    dependencies: [physics]
    requirements: [FR3.3, FR4.1, FR4.3, NFR2]

  - id: player
    name: Player
    description: 玩家坦克实体：位置、朝向、炮塔角、生命值、移动/射击逻辑
    responsibilities:
      - 响应输入移动/瞄准
      - 发射炮弹（冷却）
      - 维护生命值与受击状态
    interfaces: [move(vec), aim(angle), fire(), takeDamage(n)]
    dependencies: [input-system, entity-manager]
    requirements: [FR2.1, FR2.2, FR2.3, FR3.1, FR6.1, FR6.2, FR6.3]

  - id: enemy
    name: Enemy
    description: 敌军坦克实体：简单 AI（追踪/巡逻）、射击、被摧毁
    responsibilities:
      - AI 决策（朝玩家移动或巡逻）
      - 向玩家射击（间隔）
      - 被炮弹击中后销毁并触发计分
    interfaces: [update(dt, player), fire(), destroy()]
    dependencies: [entity-manager]
    requirements: [FR4.1, FR4.2, FR4.3, FR4.4]

  - id: projectile
    name: Projectile
    description: 炮弹实体：直线飞行、碰撞、消失
    responsibilities:
      - 沿朝向直线移动
      - 与敌军/障碍/玩家碰撞检测
      - 命中后销毁（或入池复用）
    interfaces: [update(dt), onHit()]
    dependencies: [entity-manager]
    requirements: [FR3.2, FR3.3]

  - id: scoring
    name: Scoring
    description: 计分系统：分数累计、事件发布
    responsibilities:
      - 击毁敌军加分
      - 分数变更广播（HUD 更新）
    interfaces: [add(points), getScore(), onScore(cb)]
    dependencies: []
    requirements: [FR5.1, FR5.2]

  - id: level-system
    name: LevelSystem
    description: 关卡配置与流程：加载关卡数据、判定过关、难度递增
    responsibilities:
      - 关卡配置（敌军数量/速度/障碍布局）
      - 过关判定（清空敌军）
      - 难度递增（2-3 关）
    interfaces: [load(n), isComplete(), next()]
    dependencies: [entity-manager]
    requirements: [FR7.1, FR7.2, FR7.3, FR7.4]

  - id: renderer
    name: Renderer
    description: Canvas 渲染：绘制坦克/炮弹/障碍/HUD
    responsibilities:
      - 绘制实体（极简几何）
      - 绘制 HUD（分数/生命/关卡）
      - 绘制场景覆盖层（菜单/结束）
    interfaces: [render(world), renderHUD(hud), clear()]
    dependencies: []
    requirements: [FR8.1, FR8.2, FR8.3, NFR1]

  - id: physics
    name: Physics
    description: 碰撞检测与边界约束
    responsibilities:
      - AABB/圆碰撞检测
      - 移动碰撞响应（阻挡）
      - 边界约束
    interfaces: [collide(a, b), resolveMovement(e, dt)]
    dependencies: []
    requirements: [FR2.3, FR3.3]
```

## 组件关系图

```mermaid
graph TD
    GE[GameEngine] --> IS[InputSystem]
    GE --> EM[EntityManager]
    GE --> R[Renderer]
    EM --> P[Player]
    EM --> E[Enemy]
    EM --> PR[Projectile]
    EM --> PH[Physics]
    LS[LevelSystem] --> EM
    S[Scoring] --> EM
    P --> IS
    E --> P
    R --> EM
```

## 组件摘要表

| 组件 | 核心职责 | 关键接口 | 关联需求 |
|---|---|---|---|
| GameEngine | 主循环 + 状态机 | start/pause/loadLevel | FR1, NFR1 |
| InputSystem | 输入采集归一化 | read/onAction | FR2, FR3.1 |
| EntityManager | 实体生命周期 + 碰撞分发 | spawn/update/destroy | FR3.3, FR4, NFR2 |
| Player | 玩家坦克行为 | move/aim/fire/takeDamage | FR2, FR3.1, FR6 |
| Enemy | 敌军 AI 与射击 | update/fire/destroy | FR4 |
| Projectile | 炮弹飞行与命中 | update/onHit | FR3.2, FR3.3 |
| Scoring | 计分与事件 | add/getScore | FR5 |
| LevelSystem | 关卡配置与流程 | load/isComplete/next | FR7 |
| Renderer | Canvas 渲染 | render/renderHUD | FR8, NFR1 |
| Physics | 碰撞与约束 | collide/resolveMovement | FR2.3, FR3.3 |

## Assumptions & Open Questions

- 组件为逻辑划分，实现时可合并小文件（如 Physics 并入 EntityManager）[assumption]。
- 不引入 ECS 框架，采用轻量实体-组件风格 [assumption]（NFR2 可维护性）。
