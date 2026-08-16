# Entities — 坦克射击小游戏（数据模型）

```yaml
entities:
  player:
    x: float
    y: float
    width: 36
    height: 36
    speed: 120          # px/s
    bodyAngle: float    # 车体朝向（上下左右）
    turretAngle: float  # 炮塔朝向（弧度，鼠标）
    hp: 3
    maxHp: 3
    fireCooldown: 0.3   # s
    fireTimer: float

  enemy:
    x: float
    y: float
    width: 36
    height: 36
    speed: float        # 每关配置
    bodyAngle: float
    turretAngle: float
    ai: patrol | chase   # 简单 AI 模式
    fireInterval: float  # 每关配置
    fireTimer: float
    score: 100           # 击毁得分

  projectile:
    x: float
    y: float
    speed: 400           # px/s
    angle: float
    radius: 4
    owner: player | enemy

  obstacle:
    x: float
    y: float
    width: float
    height: float
    type: wall          # 不可摧毁

  level:
    id: int
    name: string
    enemies: int        # 敌军数量
    enemySpeed: float
    enemyFireInterval: float
    obstacles: [obstacle]
    playerStart: {x, y}

  game_state:
    phase: START | PLAYING | LEVEL_COMPLETE | GAME_OVER | WIN
    score: int
    levelIndex: int
    paused: bool
```

## 关键规则（rules 摘要）

- 玩家移动速度 120px/s；炮弹速度 400px/s
- 敌军击毁 +100 分
- 玩家初始 3 HP；被敌军炮弹击中 -1
- 炮弹冷却 0.3s
- 清空关卡敌军 → LEVEL_COMPLETE → 下一关
- 3 关通关 → WIN

## Assumptions & Open Questions

- 数值为初始平衡值 [assumption]，U11 打磨可调。
