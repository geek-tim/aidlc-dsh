# Bolt Plan — 坦克射击小游戏

## Bolt 序列（经济排序：垂直切片、依赖优先、价值优先）

| Bolt | Units | 交付内容（垂直切片） | 验收要点 |
|---|---|---|---|
| Bolt 1 | U1, U2, U3, U4, U5 | **行走骨架（walking skeleton）**：Canvas 初始化 + 游戏循环 + 输入 + 玩家坦克 + 物理 + 炮弹 | 玩家可移动/瞄准/射击，炮弹飞行并命中障碍销毁；开始界面→进入战场 |
| Bolt 2 | U6, U7 | **敌军与计分**：敌军生成/AI/射击、被摧毁加分 | 敌军出现并交战；击毁加分显示 |
| Bolt 3 | U8, U9 | **生命与关卡**：受击扣血、Game Over、多关卡与难度递增 | 生命归零结束；通关进阶；3 关配置生效 |
| Bolt 4 | U10, U11 | **界面收尾与打磨**：选关/结束界面全流程、暂停、单测、平衡调整 | 四屏流程完整；核心逻辑有单测；游戏可玩 |

## 排序理由

1. **Bolt 1 为行走骨架（always gated）**：一次打通"输入→移动→射击→碰撞"主链路，验证全部核心技术风险（[contract-design 无；R2 高速碰撞]）。
2. **Bolt 2 紧随**：敌军 AI 是最大玩法不确定项，尽早验证（R1 风险前置）。
3. **Bolt 3 补齐生命与关卡**：完成 mvp 功能闭环（FR6/FR7）。
4. **Bolt 4 界面与打磨收尾**：价值最低的 UI 细节后置，先确保玩法完整。

## 门禁说明

- Bolt 1 交付后强制 Gate（walking skeleton gate）；之后按用户选择的自主模式推进（[agent preset] 阶梯提示）。

## 团队分配

- 单人开发（A3）：conductor + subagent（3.5 code-generation）执行；本 Bolt 计划作为 3.5 的输入。

## Assumptions & Open Questions

- 4 个 Bolt 的划分对应 11 个 Unit；Bolt 内可并行实现独立小文件 [assumption]。
