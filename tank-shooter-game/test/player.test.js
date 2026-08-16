/**
 * player.test.js —— Player 单元测试（node:test）。
 * 覆盖 Bolt 1 移动/炮塔/射击冷却、Bolt 2 生命值、Bolt 3 无敌帧。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../src/player.js';

const IDLE = { up: false, down: false, left: false, right: false, fire: false };
const MOUSE_RIGHT = { x: 1000, y: 300 };

function makePlayer(x = 300, y = 300) {
  return new Player(x, y);
}

test('静止：无动作时位置与朝向不变', () => {
  const p = makePlayer();
  const before = { x: p.x, y: p.y, hullAngle: p.hullAngle };
  p.update(1, IDLE, MOUSE_RIGHT);
  assert.equal(p.x, before.x);
  assert.equal(p.y, before.y);
  assert.equal(p.hullAngle, before.hullAngle);
});

test('移动：向右 1 秒前进 speed*dt', () => {
  const p = makePlayer();
  p.update(1, { ...IDLE, right: true }, MOUSE_RIGHT);
  assert.equal(p.x, 300 + p.speed);
  assert.equal(p.y, 300);
});

test('移动：斜向（上+右）速度归一化，不快于直线速度', () => {
  const p = makePlayer();
  p.update(1, { ...IDLE, up: true, right: true }, MOUSE_RIGHT);
  const step = p.speed / Math.SQRT2; // 单轴分量
  assert.ok(Math.abs(p.x - 300 - step) < 1e-9);
  assert.ok(Math.abs(p.y - 300 + step) < 1e-9);
  // 合成速度恒为 speed
  assert.ok(Math.abs(Math.hypot(p.x - 300, p.y - 300) - p.speed) < 1e-9);
});

test('炮塔角：鼠标在正右方时 turretAngle 为 0', () => {
  const p = makePlayer(300, 300);
  p.update(0, IDLE, { x: 400, y: 300 });
  assert.equal(p.turretAngle, 0);
});

test('炮塔角：鼠标在正下方时 turretAngle 为 π/2', () => {
  const p = makePlayer(300, 300);
  p.update(0, IDLE, { x: 300, y: 400 });
  assert.ok(Math.abs(p.turretAngle - Math.PI / 2) < 1e-9);
});

test('射击冷却：冷却结束时可开火，随即进入冷却不可连发', () => {
  const p = makePlayer();
  const r1 = p.update(0, { ...IDLE, fire: true }, MOUSE_RIGHT);
  assert.equal(r1.fireRequested, true);
  // 立即再按：冷却中，不触发
  const r2 = p.update(0, { ...IDLE, fire: true }, MOUSE_RIGHT);
  assert.equal(r2.fireRequested, false);
});

test('射击冷却：冷却结束后恢复开火', () => {
  const p = makePlayer();
  assert.equal(p.update(0, { ...IDLE, fire: true }, MOUSE_RIGHT).fireRequested, true);
  // 冷却中（剩余 0.25s）：不开火
  assert.equal(p.update(0.05, { ...IDLE, fire: true }, MOUSE_RIGHT).fireRequested, false);
  // 冷却结束（累计 0.3s = fireInterval）：恢复开火
  assert.equal(p.update(0.25, { ...IDLE, fire: true }, MOUSE_RIGHT).fireRequested, true);
});

test('无敌帧：takeDamage 扣血并进入无敌，无敌期间不再扣血', () => {
  const p = makePlayer();
  assert.equal(p.takeDamage(), true);
  assert.equal(p.hp, 2);
  assert.equal(p.isInvincible(), true);
  // 无敌期间再次受击：不扣血
  assert.equal(p.takeDamage(), false);
  assert.equal(p.hp, 2);
});

test('无敌帧：1 秒后解除无敌，可再次扣血', () => {
  const p = makePlayer();
  p.takeDamage();
  p.update(1.0, IDLE, MOUSE_RIGHT); // 无敌计时耗尽
  assert.equal(p.isInvincible(), false);
  assert.equal(p.takeDamage(), true);
  assert.equal(p.hp, 1);
});

test('生命值：不会扣到负数', () => {
  const p = makePlayer();
  p.hp = 1;
  p.invincibleTime = 0;
  p.takeDamage();
  assert.equal(p.hp, 0);
  p.invincibleTime = 0;
  p.takeDamage();
  assert.equal(p.hp, 0);
});

test('出膛点：炮塔朝右时 muzzle 在车体右方 barrelLength 处', () => {
  const p = makePlayer(300, 300);
  p.turretAngle = 0;
  const muzzle = p.getMuzzle();
  assert.equal(muzzle.x, 300 + p.barrelLength);
  assert.equal(muzzle.y, 300);
});

test('AABB：以车体中心为原点、size 为边长', () => {
  const p = makePlayer(300, 300);
  const box = p.getAABB();
  assert.deepEqual(box, { x: 300 - p.half, y: 300 - p.half, w: p.size, h: p.size });
});
