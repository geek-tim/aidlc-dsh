/**
 * engine.test.js —— GameEngine 状态机单元测试（node:test）。
 * 用 FakeInput 模拟按键/鼠标，验证 Bolt 3 状态流转 + Bolt 4 新增的
 * 关卡选择（LEVEL_SELECT）、暂停（PAUSED）与最高分结算。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine, GameState, FIXED_DT, LEVEL_COMPLETE_DURATION } from '../src/engine.js';
import { World } from '../src/world.js';
import { Projectile } from '../src/projectile.js';
import { getLevelCards } from '../src/levelselect.js';
import { LEVELS } from '../src/levels.js';

/** 与 InputSystem 鸭子类型一致的假输入（不依赖 DOM）。 */
class FakeInput {
  constructor() {
    this.keys = new Set();
    this._prev = new Set();
    this.mouse = { x: 480, y: 270, down: false };
    this._prevMouseDown = false;
  }
  press(code) { this.keys.add(code); }
  release(code) { this.keys.delete(code); }
  click(x, y) { this.mouse.x = x; this.mouse.y = y; this.mouse.down = true; }
  getActions() {
    return { up: false, down: false, left: false, right: false, fire: false };
  }
  wasJustPressed(code) {
    return this.keys.has(code) && !this._prev.has(code);
  }
  wasMousePressed() {
    return this.mouse.down && !this._prevMouseDown;
  }
  endFrame() {
    this._prev = new Set(this.keys);
    this._prevMouseDown = this.mouse.down;
  }
}

function makeEngine() {
  const input = new FakeInput();
  const world = new World(960, 540);
  const renderer = { render() {} }; // 状态机测试不关心绘制
  const engine = new GameEngine({ input, world, renderer });
  return { engine, input, world };
}

/** 推进一帧：模拟主循环中 update + endFrame 的顺序。 */
function tick(engine, input, times = 1, dt = FIXED_DT) {
  for (let i = 0; i < times; i++) {
    engine.update(dt);
    input.endFrame();
  }
}

test('START：按 Enter 新开局 → PLAYING（第 1 关、分数 0）', () => {
  const { engine, input, world } = makeEngine();
  assert.equal(engine.state, GameState.START);
  input.press('Enter');
  tick(engine, input);
  assert.equal(engine.state, GameState.PLAYING);
  assert.equal(engine.levelIndex, 0);
  assert.equal(world.score, 0);
});

test('START：按 C 打开关卡选择 → LEVEL_SELECT', () => {
  const { engine, input } = makeEngine();
  input.press('KeyC');
  tick(engine, input);
  assert.equal(engine.state, GameState.LEVEL_SELECT);
});

test('LEVEL_SELECT：按数字键 2 直达第 2 关（分数归零、5 敌）', () => {
  const { engine, input, world } = makeEngine();
  world.score = 999; // 模拟旧分数，选关时应归零
  input.press('KeyC');
  tick(engine, input);
  assert.equal(engine.state, GameState.LEVEL_SELECT);
  input.press('Digit2');
  tick(engine, input);
  assert.equal(engine.state, GameState.PLAYING);
  assert.equal(engine.levelIndex, 1);
  assert.equal(world.score, 0);
  assert.equal(world.enemies.length, LEVELS[1].enemyCount);
});

test('LEVEL_SELECT：按 Esc 返回 START', () => {
  const { engine, input } = makeEngine();
  input.press('KeyC');
  tick(engine, input);
  input.press('Escape');
  tick(engine, input);
  assert.equal(engine.state, GameState.START);
});

test('LEVEL_SELECT：点击第 3 张卡片直达第 3 关', () => {
  const { engine, input, world } = makeEngine();
  const card = getLevelCards(world.width, world.height)[2];
  input.press('KeyC');
  tick(engine, input);
  input.click(card.x + 10, card.y + 10); // 卡片内任意点
  tick(engine, input);
  assert.equal(engine.state, GameState.PLAYING);
  assert.equal(engine.levelIndex, 2);
});

test('LEVEL_SELECT：点击卡片外区域不开始游戏', () => {
  const { engine, input } = makeEngine();
  input.press('KeyC');
  tick(engine, input);
  input.click(10, 10); // 画布角落，无卡片
  tick(engine, input);
  assert.equal(engine.state, GameState.LEVEL_SELECT);
});

test('PLAYING：按 P 暂停 → PAUSED；再按 P 继续 → PLAYING', () => {
  const { engine, input } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  input.press('KeyP');
  tick(engine, input);
  assert.equal(engine.state, GameState.PAUSED);
  // 松开 P 并推进一帧（清空边沿快照），再按下 P 才能触发新的边沿
  input.release('KeyP');
  tick(engine, input);
  input.press('KeyP');
  tick(engine, input);
  assert.equal(engine.state, GameState.PLAYING);
});

test('PAUSED：按 Esc 放弃本局回 START', () => {
  const { engine, input } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  input.press('KeyP');
  tick(engine, input);
  input.press('Escape');
  tick(engine, input);
  assert.equal(engine.state, GameState.START);
});

test('暂停时世界冻结：PAUSED 期间敌军不移动', () => {
  const { engine, input, world } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  const enemy = world.enemies[0];
  const before = { x: enemy.x, y: enemy.y };
  input.press('KeyP');
  tick(engine, input);
  tick(engine, input, 60, 1 / 60); // 暂停中模拟 1 秒
  assert.equal(enemy.x, before.x);
  assert.equal(enemy.y, before.y);
});

test('过关：清空敌军 → LEVEL_COMPLETE，横幅结束后自动进入下一关（分数保留）', () => {
  const { engine, input, world } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  world.score = 300;
  world.enemies = [];
  tick(engine, input);
  assert.equal(engine.state, GameState.LEVEL_COMPLETE);
  assert.equal(engine.levelCompleteTimer, LEVEL_COMPLETE_DURATION);
  // 横幅结束后自动下一关
  tick(engine, input, 1, LEVEL_COMPLETE_DURATION + 0.01);
  assert.equal(engine.state, GameState.PLAYING);
  assert.equal(engine.levelIndex, 1);
  assert.equal(world.score, 300); // 分数保留
});

test('最后一关通关 → WIN，Enter 回 START', () => {
  const { engine, input, world } = makeEngine();
  engine.levelIndex = world.levelCount - 1;
  world.loadLevel(engine.levelIndex);
  engine.state = GameState.PLAYING;
  world.enemies = [];
  tick(engine, input);
  assert.equal(engine.state, GameState.WIN);
  input.press('Enter');
  tick(engine, input);
  assert.equal(engine.state, GameState.START);
});

test('GAME_OVER：HP 归零进入 GAME_OVER，Enter 重开当前关（分数保留）', () => {
  const { engine, input, world } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  input.release('Enter'); // 松开，否则后续 Enter 边沿检测不触发
  world.score = 400;
  world.player.hp = 1;
  world.player.invincibleTime = 0;
  world.projectiles.push(new Projectile(world.player.x, world.player.y, 0, 'enemy'));
  tick(engine, input);
  assert.equal(engine.state, GameState.GAME_OVER);
  input.press('Enter');
  tick(engine, input);
  assert.equal(engine.state, GameState.PLAYING);
  assert.equal(engine.levelIndex, 0);
  assert.equal(world.score, 400); // 重开保留分数
});

test('GAME_OVER：Esc 回 START', () => {
  const { engine, input, world } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  world.player.hp = 1;
  world.player.invincibleTime = 0;
  world.projectiles.push(new Projectile(world.player.x, world.player.y, 0, 'enemy'));
  tick(engine, input);
  input.press('Escape');
  tick(engine, input);
  assert.equal(engine.state, GameState.START);
});

test('最高分：GAME_OVER 时结算并标记新纪录（高于历史）', () => {
  const { engine, input, world } = makeEngine();
  input.press('Enter');
  tick(engine, input);
  world.score = 500; // 高于初始 0
  world.player.hp = 1;
  world.player.invincibleTime = 0;
  world.projectiles.push(new Projectile(world.player.x, world.player.y, 0, 'enemy'));
  tick(engine, input);
  assert.equal(engine.state, GameState.GAME_OVER);
  assert.equal(engine.highScore, 500);
  assert.equal(engine.isNewHighScore, true);
});

test('最高分：WIN 结算同样记录最高分', () => {
  const { engine, input, world } = makeEngine();
  engine.levelIndex = world.levelCount - 1;
  world.loadLevel(engine.levelIndex);
  engine.state = GameState.PLAYING;
  world.score = 777;
  world.enemies = [];
  tick(engine, input);
  assert.equal(engine.state, GameState.WIN);
  assert.equal(engine.highScore, 777);
  assert.equal(engine.isNewHighScore, true);
});

test('最高分：未超纪录时不高亮新纪录', () => {
  const { engine, input, world } = makeEngine();
  engine.highScore = 999; // 预置更高历史纪录
  input.press('Enter');
  tick(engine, input);
  world.score = 100;
  world.enemies = [];
  tick(engine, input);
  assert.equal(engine.highScore, 999);
  assert.equal(engine.isNewHighScore, false);
});
