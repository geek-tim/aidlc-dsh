# Intent Backlog — 坦克射击小游戏

## Backlog（MoSCoW 优先级）

| ID | 能力 | 优先级 | 依赖 | 备注 |
|---|---|---|---|---|
| B1 | 游戏循环 + Canvas 渲染骨架 | Must | — | 一切的基础（3.5 首 Bolt） |
| B2 | 玩家坦克移动（键盘） | Must | B1 | |
| B3 | 炮塔旋转瞄准 | Must | B2 | |
| B4 | 射击与炮弹实体 | Must | B3 | |
| B5 | 敌军坦克生成与简单 AI | Must | B4 | |
| B6 | 碰撞检测（炮弹/坦克/边界） | Must | B4,B5 | |
| B7 | 计分系统与 UI | Must | B6 | |
| B8 | 生命值与游戏结束 | Must | B6 | |
| B9 | 多关卡与难度递增 | Must | B5,B6 | 2-3 关 |
| N1 | 音效/音乐 | Won't (mvp) | — | 后续 |
| N2 | 道具/升级 | Won't (mvp) | — | 后续 |
| N3 | 存档 | Won't (mvp) | — | 后续 |

## 排序策略

依赖优先（dependency-first）：B1 → B2/B3 → B4 → B5 → B6 → B7/B8 → B9。
每个 Bolt 交付一条可玩的垂直切片（[scope-document]）。

## Assumptions & Open Questions

- MoSCoW 中 Must 项即 mvp IN 清单（S1-S9），无独立 Should 项 [assumption]。
