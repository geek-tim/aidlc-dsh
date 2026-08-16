/**
 * explosion.test.js —— 爆炸特效单元测试（node:test）。
 * 验证扩散圆点的生成、运动、生命周期与透明度衰减。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Explosion } from '../src/explosion.js';

test('默认生成 4 个扩散圆点', () => {
  const ex = new Explosion(0, 0);
  assert.equal(ex.dots.length, 4);
});

test('可配置圆点数量与存活时长', () => {
  const ex = new Explosion(0, 0, { count: 3, life: 0.2 });
  assert.equal(ex.dots.length, 3);
  assert.equal(ex.life, 0.2);
});

test('圆点随时间向外扩散（位置离开爆炸中心）', () => {
  const ex = new Explosion(100, 100);
  ex.update(0.1);
  for (const dot of ex.getDots()) {
    assert.ok(Math.hypot(dot.x - 100, dot.y - 100) > 0);
  }
});

test('超过存活期后 isAlive 为 false，update 返回 false（可被 World 移除）', () => {
  const ex = new Explosion(0, 0, { life: 0.4 });
  ex.update(0.39);
  assert.equal(ex.isAlive(), true);
  const alive = ex.update(0.02); // 累计 0.41s
  assert.equal(alive, false);
  assert.equal(ex.isAlive(), false);
});

test('透明度随生命进度衰减（1 → 0）', () => {
  const ex = new Explosion(0, 0, { life: 1.0 });
  const a0 = ex.getDots()[0].alpha;
  ex.update(0.5);
  const a1 = ex.getDots()[0].alpha;
  assert.equal(a0, 1);
  assert.ok(a1 < a0 && a1 >= 0);
});
