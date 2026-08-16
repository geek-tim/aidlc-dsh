# User Flow — 坦克射击小游戏

## 主流程（Happy Path）

```
[开始界面] --Enter--> [关卡1] --过关--> [关卡2] --过关--> [关卡3] --通关--> [胜利/结束]
    ↑                      │                                  │
    │                      └── 被击毁(生命=0) ──> [Game Over] ──┘
    └────────────────── Esc/Enter <────────────────────────────┘
```

## 分支

- 关卡选择：开始界面按 C → 关卡选择 → 数字键/点击进入任意已解锁关卡 [wireframes]
- 重新开始：Game Over 界面 Enter → 重玩当前关卡
- 返回主菜单：Game Over 界面 Esc → 开始界面

## 状态机

`START → PLAYING → (LEVEL_COMPLETE | GAME_OVER) → START/RETRY`（[scope-document S8]）

## 信息层级

1. HUD（分数/生命/关卡）— 常驻顶栏
2. 战场（玩家/敌军/障碍/炮弹）— 主视区
3. 菜单/结果 — 覆盖层

## Assumptions & Open Questions

- 无。
