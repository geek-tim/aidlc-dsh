/**
 * world.test.js —— World 单元测试（node:test）。
 * 覆盖 Bolt 2 交战/计分、Bolt 3 关卡加载/过关/Game Over，
 * 以及 Bolt 4 的敌军开局不齐射、爆炸特效、受击红闪。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World, HIT_FLASH_DURATION } from '../src/world.js';
import { Projectile } from '../src/projectile.js';
import { LEVELS } from '../src/levels.js';

const IDLE_INPUT = {
  actions: { up: false, down: false, left: false, right: false, fire: false },
  mouse: { x: 480, y: 270 },
};

function makeWorld(width = 960, height = 540, options) {
  return new World(width, height, options);
}

test('构造：默认加载第 1 关（3 敌、玩家满血、分数 0、无特效）', () => {
  const w = makeWorld();
  assert.equal(w.levelIndex, 0);
  assert.equal(w.enemies.length, LEVELS[0].enemyCount);
  assert.equal(w.player.hp, w.player.maxHp);
  assert.equal(w.score, 0);
  assert.deepEqual(w.explosions, []);
  assert.equal(w.hitFlash, 0);
});

test('loadLevel：加载第 2 关（5 敌），玩家重置满血', () => {
  const w = makeWorld();
  w.player.hp = 1;
  w.loadLevel(1);
  assert.equal(w.levelIndex, 1);
  assert.equal(w.enemies.length, LEVELS[1].enemyCount);
  assert.equal(w.player.hp, w.player.maxHp);
});

test('loadLevel：越界索引夹取到最后一关', () => {
  const w = makeWorld();
  w.loadLevel(99);
  assert.equal(w.levelIndex, LEVELS.length - 1);
  assert.equal(w.enemies.length, LEVELS[LEVELS.length - 1].enemyCount);
});

test('loadLevel：加载新关清空遗留爆炸特效', () => {
  const w = makeWorld();
  w.explosions.push({ x: 1, y: 2 });
  w.loadLevel(0);
  assert.deepEqual(w.explosions, []);
});

test('交战 R6：玩家炮弹命中敌军 → 敌军销毁 + 得分 + 爆炸特效', () => {
  const w = makeWorld();
  const enemy = w.enemies[0];
  // 在敌军中心生成玩家炮弹
  w.projectiles.push(new Projectile(enemy.x, enemy.y, 0, 'player'));
  const events = w.update(1 / 60, IDLE_INPUT);
  assert.equal(w.score, enemy.score);
  assert.equal(w.enemies.length, LEVELS[0].enemyCount - 1);
  assert.equal(w.explosions.length, 1); // Bolt 4：爆炸特效
  assert.equal(events.gameOver, false);
  assert.equal(events.levelCleared, false);
});

test('交战 R8：敌军炮弹命中玩家 → HP -1 + 受击红闪；无敌帧内不再扣血', () => {
  const w = makeWorld();
  const player = w.player;
  w.projectiles.push(new Projectile(player.x, player.y, 0, 'enemy'));
  w.update(1 / 60, IDLE_INPUT);
  assert.equal(player.hp, player.maxHp - 1);
  assert.equal(w.hitFlash, HIT_FLASH_DURATION); // Bolt 4 红闪

  // 无敌帧内再次命中：不扣血
  w.projectiles.push(new Projectile(player.x, player.y, 0, 'enemy'));
  w.update(1 / 60, IDLE_INPUT);
  assert.equal(player.hp, player.maxHp - 1);
});

test('Game Over：HP 归零时 update 返回 gameOver=true', () => {
  const w = makeWorld();
  const player = w.player;
  player.hp = 1;
  player.invincibleTime = 0;
  w.projectiles.push(new Projectile(player.x, player.y, 0, 'enemy'));
  const events = w.update(1 / 60, IDLE_INPUT);
  assert.equal(player.hp, 0);
  assert.equal(events.gameOver, true);
  assert.equal(events.levelCleared, false);
});

test('过关：清空全部敌军后 levelCleared=true（且非 gameOver）', () => {
  const w = makeWorld();
  // 为每个敌军生成一枚玩家炮弹，一帧内全部击毁
  for (const enemy of w.enemies) {
    w.projectiles.push(new Projectile(enemy.x, enemy.y, 0, 'player'));
  }
  const events = w.update(1 / 60, IDLE_INPUT);
  assert.equal(w.enemies.length, 0);
  assert.equal(events.levelCleared, true);
  assert.equal(events.gameOver, false);
});

test('Bolt 4 修复：开局敌军不齐射 —— 延迟内无敌军炮弹，到点后开火', () => {
  const w = makeWorld(960, 540, {
    enemyCount: 3,
    enemySpeed: 40,
    enemyFireInterval: 1.2,
    initialFireDelay: 0.3,
  });
  // 累计 0.25s：任何敌军都未开火
  w.update(0.05, IDLE_INPUT);
  w.update(0.1, IDLE_INPUT);
  w.update(0.1, IDLE_INPUT);
  assert.equal(w.projectiles.filter((p) => p.owner === 'enemy').length, 0);
  // 再过 0.05s（累计 0.3s）：全部敌军开火
  w.update(0.05, IDLE_INPUT);
  assert.ok(w.projectiles.filter((p) => p.owner === 'enemy').length >= 1);
});

test('Bolt 4：爆炸特效随时间消散（存活期内存在，超出 life 后移除）', () => {
  const w = makeWorld();
  const enemy = w.enemies[0];
  w.projectiles.push(new Projectile(enemy.x, enemy.y, 0, 'player'));
  w.update(1 / 60, IDLE_INPUT);
  assert.equal(w.explosions.length, 1);
  // 推进超过爆炸存活期（默认 life 0.4s）
  for (let i = 0; i < 30; i++) w.update(1 / 60, IDLE_INPUT); // 0.5s
  assert.equal(w.explosions.length, 0);
});

test('Bolt 4：受击红闪随时间衰减归零', () => {
  const w = makeWorld();
  const player = w.player;
  w.projectiles.push(new Projectile(player.x, player.y, 0, 'enemy'));
  w.update(1 / 60, IDLE_INPUT);
  assert.ok(w.hitFlash > 0);
  w.update(HIT_FLASH_DURATION, IDLE_INPUT);
  assert.equal(w.hitFlash, 0);
});
