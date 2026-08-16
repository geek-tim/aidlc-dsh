# Rules — 坦克射击小游戏（业务规则）

## 移动规则
- R1: 玩家坦克以 speed=120px/s 沿输入方向移动 [entities]
- R2: 玩家不可穿过障碍物与战场边界（Physics 阻挡）[FR2.3]
- R3: 敌军按 AI 模式移动：patrol（直线巡逻，遇障碍转向）/ chase（朝玩家逼近）[FR4.2]

## 射击规则
- R4: 玩家射击有 0.3s 冷却 [interaction-spec]
- R5: 炮弹沿炮塔朝向直线飞行，speed=400px/s [entities]
- R6: 炮弹命中敌军 → 敌军销毁 + 玩家得分 +100 [FR3.3][FR5.1]
- R7: 炮弹命中障碍/边界 → 炮弹销毁 [FR3.3]
- R8: 敌军炮弹命中玩家 → 玩家 HP -1 [FR4.4][FR6.2]

## 生命与结束规则
- R9: 玩家 HP 归零 → GAME_OVER [FR6.3]
- R10: 敌军全部销毁 → LEVEL_COMPLETE [FR7.3]

## 关卡规则
- R11: 关卡按数据配置生成敌军与障碍 [FR7.1]
- R12: 关卡难度递增（敌数量/速度）[FR7.2]
- R13: 第 3 关通关 → WIN [FR7.4]

## 计分规则
- R14: 击毁敌军 +100；HUD 实时更新 [FR5]

## Assumptions & Open Questions

- 敌军炮弹命中判定采用与玩家炮弹一致的碰撞逻辑 [assumption]。
