/**
 * physics.test.js —— physics 纯函数单元测试（node:test）。
 * 覆盖 Bolt 1 已验收的碰撞/边界工具：aabbOverlap、clampRect、
 * pointOutsideBounds、clampEntity。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aabbOverlap,
  clampRect,
  clampEntity,
  pointOutsideBounds,
} from '../src/physics.js';

test('aabbOverlap: 两个矩形重叠返回 true', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 5, y: 5, w: 10, h: 10 };
  assert.equal(aabbOverlap(a, b), true);
});

test('aabbOverlap: 部分重叠（左边界相交）返回 true', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: -3, y: 2, w: 10, h: 6 };
  assert.equal(aabbOverlap(a, b), true);
});

test('aabbOverlap: 一个矩形完全包含另一个返回 true', () => {
  const a = { x: 0, y: 0, w: 50, h: 50 };
  const b = { x: 10, y: 10, w: 5, h: 5 };
  assert.equal(aabbOverlap(a, b), true);
});

test('aabbOverlap: 水平分离返回 false', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 20, y: 0, w: 10, h: 10 };
  assert.equal(aabbOverlap(a, b), false);
});

test('aabbOverlap: 仅边缘相贴（不重叠）返回 false', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 10, y: 0, w: 10, h: 10 };
  assert.equal(aabbOverlap(a, b), false);
});

test('aabbOverlap: 垂直分离返回 false', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 0, y: 12, w: 10, h: 10 };
  assert.equal(aabbOverlap(a, b), false);
});

test('clampRect: 完全在边界内时原样返回', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  const rect = { x: 10, y: 10, w: 20, h: 20 };
  assert.deepEqual(clampRect(rect, bounds), rect);
});

test('clampRect: 超出左/上边界被夹回', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.deepEqual(clampRect({ x: -10, y: -5, w: 20, h: 20 }, bounds), {
    x: 0,
    y: 0,
    w: 20,
    h: 20,
  });
});

test('clampRect: 超出右/下边界被夹回（保持尺寸）', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.deepEqual(clampRect({ x: 90, y: 90, w: 20, h: 20 }, bounds), {
    x: 80,
    y: 80,
    w: 20,
    h: 20,
  });
});

test('pointOutsideBounds: 边界内返回 false', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.equal(pointOutsideBounds(50, 50, bounds), false);
});

test('pointOutsideBounds: 越过右边界返回 true', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.equal(pointOutsideBounds(101, 50, bounds), true);
});

test('pointOutsideBounds: margin 外扩后判定更宽松', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.equal(pointOutsideBounds(105, 50, bounds, 10), false);
  assert.equal(pointOutsideBounds(111, 50, bounds, 10), true);
});

test('clampEntity: 越界实体被约束回战场内', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  // 模拟拥有 getAABB()/half 的坦克实体（size 20 → half 10）
  const entity = {
    x: 150,
    y: 50,
    half: 10,
    size: 20,
    getAABB() {
      return { x: this.x - this.half, y: this.y - this.half, w: this.size, h: this.size };
    },
  };
  clampEntity(entity, bounds);
  assert.equal(entity.x, 90); // bounds.x + bounds.w - half
  assert.equal(entity.y, 50); // 未越界方向不动
});
