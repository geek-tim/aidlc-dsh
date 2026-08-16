/**
 * levelselect.test.js —— 关卡选择卡片布局单元测试（node:test）。
 * 验证 getLevelCards 的几何：数量、居中、不重叠、顺序与边界。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLevelCards, LEVEL_CARD_W, LEVEL_CARD_H, LEVEL_CARD_GAP } from '../src/levelselect.js';
import { LEVELS } from '../src/levels.js';

test('卡片数量与关卡数量一致', () => {
  assert.equal(getLevelCards(960, 540).length, LEVELS.length);
});

test('卡片水平居中且垂直居中，均位于画布内', () => {
  const width = 960;
  const height = 540;
  const cards = getLevelCards(width, height);
  const totalW = cards.length * LEVEL_CARD_W + (cards.length - 1) * LEVEL_CARD_GAP;
  for (const card of cards) {
    assert.equal(card.x, Math.round((width - totalW) / 2) + card.levelIndex * (LEVEL_CARD_W + LEVEL_CARD_GAP));
    assert.equal(card.y, Math.round((height - LEVEL_CARD_H) / 2));
    assert.ok(card.x >= 0 && card.x + card.w <= width);
    assert.ok(card.y >= 0 && card.y + card.h <= height);
  }
});

test('卡片互不重叠（相邻卡片有间隙）', () => {
  const cards = getLevelCards(960, 540);
  for (let i = 1; i < cards.length; i++) {
    const prev = cards[i - 1];
    const cur = cards[i];
    assert.ok(cur.x - (prev.x + prev.w) >= LEVEL_CARD_GAP);
  }
});

test('卡片按关卡顺序排列（levelIndex 递增）', () => {
  const cards = getLevelCards(960, 540);
  assert.deepEqual(cards.map((c) => c.levelIndex), [0, 1, 2]);
});

test('小画布下卡片仍保持不越界（布局可缩放）', () => {
  const cards = getLevelCards(800, 450);
  for (const card of cards) {
    assert.ok(card.x >= 0 && card.x + card.w <= 800);
    assert.ok(card.y >= 0 && card.y + card.h <= 450);
  }
});
