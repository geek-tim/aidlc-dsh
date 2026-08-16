/**
 * levelselect.js —— 关卡选择界面的卡片布局（Bolt 4）。
 *
 * 布局为纯函数：引擎（点击命中检测）与渲染器（绘制）共用同一份几何，
 * 避免两处硬编码不一致。数据来自 levels.js，无任何 Canvas 依赖。
 */

import { LEVELS } from './levels.js';

export const LEVEL_CARD_W = 230; // 卡片宽度（逻辑像素）
export const LEVEL_CARD_H = 150; // 卡片高度
export const LEVEL_CARD_GAP = 28; // 卡片间距

/**
 * 计算关卡选择界面 3 张卡片的居中布局。
 * @param {number} width 画布宽度
 * @param {number} height 画布高度
 * @returns {{levelIndex: number, x: number, y: number,
 *            w: number, h: number}[]} 按关卡顺序排列的卡片矩形
 */
export function getLevelCards(width, height) {
  const n = LEVELS.length;
  const totalW = n * LEVEL_CARD_W + (n - 1) * LEVEL_CARD_GAP;
  const x0 = (width - totalW) / 2;
  const y0 = (height - LEVEL_CARD_H) / 2;

  const cards = [];
  for (let i = 0; i < n; i++) {
    cards.push({
      levelIndex: i,
      x: Math.round(x0 + i * (LEVEL_CARD_W + LEVEL_CARD_GAP)),
      y: Math.round(y0),
      w: LEVEL_CARD_W,
      h: LEVEL_CARD_H,
    });
  }
  return cards;
}
