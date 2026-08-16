/**
 * enemy.test.js —— Enemy 单元测试（node:test）。
 * 覆盖 Bolt 1 AI（chase/patrol）、周期性射击，以及 Bolt 4 修复的
 * 开局射击随机延迟（0-0.5s，避免齐射）。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Enemy, INITIAL_FIRE_DELAY_MAX } from '../src/enemy.js';

const BOUNDS = { x: 0, y: 0, w: 960, h: 540 };
const TARGET = { x: 480, y: 270 };

test('开局射击延迟：默认初始 fireTimer 落在 0 ~ 0.5s 区间（随机化，不齐射）', () => {
  for (let i = 0; i < 50; i++) {
    const e = new Enemy(100, 100);
    assert.ok(e.fireTimer >= 0 && e.fireTimer <= INITIAL_FIRE_DELAY_MAX);
  }
});

test('开局射击延迟：显式 initialFireDelay 时按指定值（测试确定性）', () => {
  const e = new Enemy(100, 100, { initialFireDelay: 0.3 });
  assert.equal(e.fireTimer, 0.3);
});

test('开局射击延迟：延迟未到时不开火，到点后开火', () => {
  const e = new Enemy(100, 100, { initialFireDelay: 0.3 });
  // 0.1s：尚未到点
  const r1 = e.update(0.1, TARGET, BOUNDS);
  assert.equal(r1.fireRequested, false);
  // 再过 0.2s（累计 0.3s）：开火
  const r2 = e.update(0.2, TARGET, BOUNDS);
  assert.equal(r2.fireRequested, true);
});

test('射击间隔：开火后按 fireInterval 冷却，冷却内不再开火', () => {
  const e = new Enemy(100, 100, { initialFireDelay: 0 });
  assert.equal(e.update(0, TARGET, BOUNDS).fireRequested, true);
  assert.equal(e.update(e.fireInterval - 0.1, TARGET, BOUNDS).fireRequested, false);
  // 略过边界（0.15 > 剩余 0.1），避免浮点误差落在恰好等于 0 的边界上
  assert.equal(e.update(0.15, TARGET, BOUNDS).fireRequested, true);
});

test('AI：炮塔角始终瞄准目标', () => {
  const e = new Enemy(100, 100);
  e.update(0, { x: 200, y: 100 }, BOUNDS); // 目标在正右方
  assert.equal(e.turretAngle, 0);
  e.update(0, { x: 100, y: 200 }, BOUNDS); // 目标在正下方
  assert.ok(Math.abs(e.turretAngle - Math.PI / 2) < 1e-9);
});

test('AI chase：朝目标逼近，距离缩短', () => {
  const e = new Enemy(200, 200, { speed: 40 });
  const before = Math.hypot(TARGET.x - e.x, TARGET.y - e.y);
  e.update(1, TARGET, BOUNDS);
  const after = Math.hypot(TARGET.x - e.x, TARGET.y - e.y);
  assert.ok(after < before);
  assert.ok(Math.abs((before - after) - e.speed) < 1e-9);
});

test('AI patrol：沿巡逻方向直线移动', () => {
  const e = new Enemy(100, 100, { ai: 'patrol', speed: 40, patrolDirX: 1, patrolDirY: 0 });
  e.update(1, TARGET, BOUNDS);
  assert.equal(e.x, 140);
  assert.equal(e.y, 100);
});

test('AI patrol：撞到战场右边界后反弹（方向翻转）', () => {
  // 置于恰好贴右边界处（x = bounds.x + bounds.w - half），向右移动即越界反弹
  const e = new Enemy(BOUNDS.w - 18, 100, { ai: 'patrol', speed: 40, patrolDirX: 1, patrolDirY: 0 });
  e.update(0.1, TARGET, BOUNDS);
  assert.equal(e._patrolDir.x, -1);
});

test('出膛点：炮塔朝右时 muzzle 在车体右方 barrelLength 处', () => {
  const e = new Enemy(300, 300);
  e.turretAngle = 0;
  const muzzle = e.getMuzzle();
  assert.equal(muzzle.x, 300 + e.barrelLength);
  assert.equal(muzzle.y, 300);
});

test('AABB：以车体中心为原点、size 为边长', () => {
  const e = new Enemy(300, 300);
  assert.deepEqual(e.getAABB(), { x: 300 - e.half, y: 300 - e.half, w: e.size, h: e.size });
});
