# Unit of Work Dependency DAG — 坦克射击小游戏

## 依赖拓扑（2.7 只描述依赖，不推荐顺序）

```mermaid
graph TD
    U1[U1 游戏骨架] --> U2[U2 输入系统]
    U2 --> U3[U3 玩家坦克]
    U1 --> U4[U4 物理与实体管理]
    U3 --> U5[U5 炮弹系统]
    U4 --> U5
    U4 --> U6[U6 敌军系统]
    U5 --> U6
    U6 --> U7[U7 计分系统]
    U4 --> U8[U8 生命值系统]
    U3 --> U8
    U6 --> U9[U9 关卡系统]
    U7 --> U9
    U1 --> U10[U10 界面与流程]
    U6 --> U10
    U8 --> U10
    U9 --> U11[U11 测试与打磨]
    U10 --> U11
```

## 依赖表

| Unit | 依赖 |
|---|---|
| U1 | — |
| U2 | U1 |
| U3 | U2 |
| U4 | U1 |
| U5 | U3, U4 |
| U6 | U4, U5 |
| U7 | U6 |
| U8 | U3, U4 |
| U9 | U6, U7 |
| U10 | U1, U6, U8 |
| U11 | U9, U10 |

## Story Map

| Unit | Stories |
|---|---|
| U1 | US1 |
| U2 | US2, US3, US4 |
| U3 | US2, US3, US4 |
| U4 | US4, US5 |
| U5 | US4 |
| U6 | US5 |
| U7 | US6 |
| U8 | US7 |
| U9 | US8, US10 |
| U10 | US1, US9, US10 |
| U11 | US2-US10 |

## Assumptions & Open Questions

- 依赖 DAG 为逻辑拓扑；2.9 Delivery Planning 决定经济排序（Bolt 序列）。
