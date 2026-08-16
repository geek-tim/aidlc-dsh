/**
 * levels.js —— 关卡配置（Bolt 3）。
 *
 * 每关定义敌军数量、速度与射击间隔；难度随关卡递增：
 * 敌更多、更快、射得更频繁。配置为静态数据，供 World 加载。
 * 纯数据模块，不含任何逻辑。
 */

export const LEVELS = [
  { enemyCount: 3, enemySpeed: 40, enemyFireInterval: 1.2 },
  { enemyCount: 5, enemySpeed: 55, enemyFireInterval: 0.9 },
  { enemyCount: 7, enemySpeed: 70, enemyFireInterval: 0.7 },
];
