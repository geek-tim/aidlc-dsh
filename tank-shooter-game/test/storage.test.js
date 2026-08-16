/**
 * storage.test.js —— 最高分持久化工具单元测试（node:test）。
 * 注入 fake storage 验证 get/save 语义与无存储降级。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getHighScore,
  saveHighScore,
  _setStorageForTest,
} from '../src/storage.js';

function makeFakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    _data: data,
  };
}

test('无存储（null）时：get 返回 0，save 返回 false', () => {
  _setStorageForTest(null);
  // Node 无全局 localStorage → 内部降级为 null
  assert.equal(getHighScore(), 0);
  assert.equal(saveHighScore(100), false);
});

test('有记录时 getHighScore 返回存储值', () => {
  _setStorageForTest(makeFakeStorage({ 'tank-shooter-high-score': '120' }));
  assert.equal(getHighScore(), 120);
});

test('saveHighScore 写入后可读回，且向下取整', () => {
  const fake = makeFakeStorage();
  _setStorageForTest(fake);
  assert.equal(saveHighScore(250.9), true);
  assert.equal(getHighScore(), 250);
  assert.equal(fake._data.get('tank-shooter-high-score'), '250');
});

test('非法存储值（非数字/负数/0）一律视为 0', () => {
  for (const raw of ['abc', '-5', '0', '']) {
    _setStorageForTest(makeFakeStorage({ 'tank-shooter-high-score': raw }));
    assert.equal(getHighScore(), 0, `raw=${JSON.stringify(raw)}`);
  }
});

test('setItem 抛异常时 save 返回 false、get 返回 0（静默降级）', () => {
  const throwing = {
    getItem: () => { throw new Error('denied'); },
    setItem: () => { throw new Error('denied'); },
  };
  _setStorageForTest(throwing);
  assert.equal(getHighScore(), 0);
  assert.equal(saveHighScore(10), false);
});

test('测试结束后恢复默认存储注入', () => {
  _setStorageForTest(null);
  assert.equal(getHighScore(), 0);
});
