/**
 * levels.js —— 关卡配置（Bolt 3；Bolt 4 平衡复核 + 注释）。
 *
 * 每关定义敌军数量、速度与射击间隔；难度随关卡递增：
 * 敌更多、更快、射得更频繁。配置为静态数据，供 World 加载。
 * 纯数据模块，不含任何逻辑。
 *
 * 平衡依据（Bolt 4 复核，数值保持不变）：
 *  - 玩家：移速 120px/s、射速 0.3s/发、HP 3、受击无敌 1s；
 *  - 敌军：Bolt 4 起开局射击带 0-0.5s 随机延迟（enemy.js），
 *    玩家开局有反应窗口，不再被齐射压制；
 *  - 三关递进：数量 3→5→7、移速 40→55→70、射速间隔 1.2s→0.9s→0.7s。
 *    L1 偏教学（慢速少量），L2 中量提速，L3 高压但玩家移速仍占优、可风筝。
 *    数值经 Bolt 1-3 冒烟验证手感合理，本 Bolt 不做改动。
 */

export const LEVELS = [
  { enemyCount: 3, enemySpeed: 40, enemyFireInterval: 1.2 },
  { enemyCount: 5, enemySpeed: 55, enemyFireInterval: 0.9 },
  { enemyCount: 7, enemySpeed: 70, enemyFireInterval: 0.7 },
];
