# Functional Spec — 坦克射击小游戏

## 状态机（source of truth）

```
START → (Enter) → PLAYING
PLAYING → (清空敌军) → LEVEL_COMPLETE → (自动/Enter) → PLAYING(下一关)
PLAYING → (HP=0) → GAME_OVER → (Enter) → PLAYING(当前关) | (Esc) → START
LEVEL_COMPLETE → (第3关通关) → WIN → (Enter) → START
PLAYING → (P) ⇄ PAUSED
```

## 工作流（玩家视角）

1. 打开页面 → START（h1 标题 + 操作提示）
2. Enter → 关卡 1 PLAYING
3. 移动（WASD/方向键）/ 瞄准（鼠标）/ 射击（空格/左键）
4. 击毁敌军 → 加分（HUD）
5. 全部清空 → LEVEL_COMPLETE → 下一关（难度递增）
6. 被击中 → HP-1；HP=0 → GAME_OVER（显示得分）
7. Enter 重开 / Esc 返回主菜单
8. 3 关通关 → WIN

## 界面状态

- START / LEVEL_SELECT / PLAYING（含 PAUSED）/ GAME_OVER / WIN（[wireframes] 4 屏）

## 数据流

InputSystem → Player/GameEngine → EntityManager → Physics → Renderer/HUD
Enemy ← LevelSystem(config) → EntityManager → Scoring → Renderer

## 关联

- 组件：GameEngine/InputSystem/EntityManager/Player/Enemy/Projectile/Scoring/LevelSystem/Renderer/Physics（[components]）
- 需求：FR1-FR8（[requirements]）
- 规则：R1-R14（[rules]）

## Assumptions & Open Questions

- 无。
