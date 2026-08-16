# Risk & Sequencing Rationale — 坦克射击小游戏

## 排序背后的风险逻辑

1. **Bolt 1 前置核心风险**：游戏循环/输入/碰撞是全部玩法的基础（R2 高速碰撞、R1 结构腐化在此验证）。
2. **Bolt 2 前置玩法不确定项**：敌军 AI 的行为质量决定"好不好玩"（Q1 目标），尽早可见。
3. **Bolt 3 完成闭环**：生命+关卡让游戏"可结束、可通关"（mvp 完整定义）。
4. **Bolt 4 后置打磨**：UI 细节与平衡调整价值密度低，放最后不阻塞主链路。

## 风险状态跟踪（更新自 raid-log）

- R1 结构腐化 → Bolt 1 采用模块化结构（EntityManager/Physics 分离）即缓解
- R2 碰撞穿透 → Bolt 1 固定时间步验证
- R3 时间投入 → Bolt 粒度小、每 Bolt 可玩，随时可停

## Assumptions & Open Questions

- 无。
