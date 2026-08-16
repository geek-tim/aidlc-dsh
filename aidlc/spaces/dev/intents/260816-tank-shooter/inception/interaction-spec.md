# Interaction Spec — 坦克射击小游戏

## 输入映射

| 输入 | 作用域 | 行为 | 对应 Story |
|---|---|---|---|
| WASD / 方向键 | PLAYING | 玩家坦克平移 | US2 |
| 鼠标移动 | PLAYING | 炮塔朝向跟随 | US3 |
| 空格 / 鼠标左键 | PLAYING | 发射炮弹（冷却 0.3s） | US4 |
| C | START | 打开关卡选择 | US10 |
| 1/2/3 | LEVEL_SELECT | 进入对应关卡 | US10 |
| Enter | START/GAME_OVER | 开始 / 重开 | US1, US9 |
| Esc | GAME_OVER | 返回主菜单 | US9 |
| P | PLAYING | 暂停/继续 | US9 |

## 反馈

- 击毁敌军：目标消失 + 分数增长（HUD 更新）[US6]
- 玩家被击中：生命条减少 + 闪烁提示 [US7]
- 过关：横幅提示 + 自动进入下一关 [US8]
- 游戏结束：覆盖层显示最终得分 [US7]

## Assumptions & Open Questions

- 无。
