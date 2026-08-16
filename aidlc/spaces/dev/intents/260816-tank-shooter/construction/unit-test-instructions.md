# Unit Test Instructions — Bolt 1

## 测试对象与断言

| # | 测试 | 断言 |
|---|---|---|
| T1 | 玩家移动距离 | 右移 2s = 240px（120px/s） |
| T2 | 斜向移动归一化 | 1s 位移 = 120（非 169.7） |
| T3 | 边界约束 | 玩家 x 封顶 = 960−18 |
| T4 | 炮塔角跟随鼠标 | 瞄准角 = atan2(鼠标−玩家) |
| T5 | 射击冷却 | 0.3s 内开火 ≤ 7 发（2s） |
| T6 | 出膛点 | = 车体中心 + 炮管长×朝向 |
| T7 | 炮弹飞行 | 1s 直线飞行 400px |
| T8 | 越界销毁 | 炮弹出界 24px margin 后移除 |
| T9 | 碰撞函数 | aabbOverlap / clampRect / pointOutsideBounds 正确 |

## 执行

```bash
cd tank-shooter-game
# 冒烟测试脚本已运行通过（15 断言）
# 后续 U11 引入 node:test 正式单测（补 "type":"module"）
```

## 关联

- 覆盖 FR2.1/FR2.2/FR2.3/FR3.1/FR3.2/FR3.3（[requirements]）
- 覆盖 US2/US3/US4（[stories]）

## Assumptions & Open Questions

- 无。
