/**
 * world.js —— World：简单世界容器（Bolt 2：敌军系统 + 计分系统；
 * Bolt 3：多关卡加载 + 受击无敌帧 + 胜负事件上报；
 * Bolt 4：爆炸特效 + 受击红闪 + 敌军开局射击延迟透传）。
 *
 * 持有玩家、敌军与炮弹列表，负责实体生成 / 销毁，并驱动每个固定时间步的模拟。
 * 纯逻辑层，不接触 Canvas。
 *
 * 交战规则（rules.md）：
 *  - R6 玩家炮弹命中敌军 → 敌军销毁 + 得分 +100（Bolt 4：同时生成爆炸特效）；
 *  - R8 敌军炮弹命中玩家 → 玩家 HP -1（Bolt 3：受击进入 1s 无敌帧；
 *    Bolt 4：命中时触发受击红闪 hitFlash）；
 *  - 炮弹越界销毁；敌军不出界销毁（clampEntity 保持在场内追击）。
 *
 * 关卡（Bolt 3）：loadLevel(index) 从 levels.js 读取关卡配置，
 * 重置玩家（满血、回中心）并生成敌军；update() 返回
 * { gameOver, levelCleared } 供 GameEngine 做状态机决策。
 */

import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { Projectile } from './projectile.js';
import { Explosion } from './explosion.js';
import { LEVELS } from './levels.js';
import {
  aabbOverlap,
  clampPlayer,
  clampEntity,
  pointOutsideBounds,
} from './physics.js';

const PROJECTILE_OUT_MARGIN = 24; // 炮弹销毁判定的外扩边距（px）
const ENEMY_SPAWN_MIN_DIST = 160; // 敌军出生点与玩家出生点的最小距离（px）

/** 受击红闪持续时长（秒），渲染层据此绘制屏幕红闪（Bolt 4）。 */
export const HIT_FLASH_DURATION = 0.25;

export class World {
  /**
   * @param {number} width 战场宽度（逻辑像素）
   * @param {number} height 战场高度
   * @param {{enemyCount?: number, enemySpeed?: number,
   *          enemyFireInterval?: number, enemyAi?: 'chase'|'patrol'}} [options]
   *        初始关卡敌军配置（兼容 Bolt 2 直接构造用法；默认按 LEVELS[0] 加载）
   */
  constructor(width, height, options = {}) {
    this.width = width;
    this.height = height;
    this.bounds = { x: 0, y: 0, w: width, h: height };

    this.player = new Player(width / 2, height / 2);
    this.projectiles = [];
    this.enemies = [];
    this.explosions = []; // 爆炸特效（Bolt 4）
    this.score = 0; // 击毁敌军得分（+100/个，实时更新）
    this.hitFlash = 0; // 受击红闪剩余时长（秒），>0 时渲染层画红闪（Bolt 4）

    // Bolt 3：关卡元信息（loadLevel 会维护它们）
    this.levelIndex = 0; // 当前关卡索引（0 起）
    this.levelCount = LEVELS.length; // 总关卡数

    // 兼容 Bolt 2：构造时若传入敌军配置，则按该配置加载第 1 关
    if (options.enemyCount !== undefined) {
      this.loadLevel(0, options);
    } else {
      this.loadLevel(0);
    }
  }

  /**
   * 加载关卡（Bolt 3）：读取关卡配置、重置玩家、清空炮弹、生成敌军。
   * 分数保留（过关 / 重开当前关均不清零；从 START 新开局由 GameEngine 清零）。
   * @param {number} index 关卡索引（0 起，越界自动夹取到有效范围）
   * @param {object} [overrideConfig] 可选：覆盖关卡配置字段（测试 / 兼容用）
   */
  loadLevel(index, overrideConfig = {}) {
    const safeIndex = Math.min(Math.max(0, index), LEVELS.length - 1);
    const level = LEVELS[safeIndex];

    this.levelIndex = safeIndex;
    this.levelCount = LEVELS.length;
    this.currentLevel = level;

    // 敌军配置：关卡默认值 + 显式覆盖（兼容 Bolt 2 的 options 字段名；
    // Bolt 4 增加 initialFireDelay 透传，用于确定性测试/开局延迟）
    this.enemyCount = overrideConfig.enemyCount ?? level.enemyCount;
    this.enemyConfig = {
      speed: overrideConfig.enemySpeed ?? level.enemySpeed,
      fireInterval: overrideConfig.enemyFireInterval ?? level.enemyFireInterval,
      ai: overrideConfig.enemyAi ?? 'chase',
      initialFireDelay: overrideConfig.initialFireDelay,
    };

    this.resetPlayer();
    // Bolt 4：加载新关时清空上一关遗留的特效
    this.explosions = [];
    this.hitFlash = 0;
    this.spawnEnemies(this.enemyCount);
  }

  /** 重置玩家：满血、解除无敌、回战场中心、清冷却。 */
  resetPlayer() {
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;
    this.player.hp = this.player.maxHp;
    this.player.invincibleTime = 0;
    this.player.fireCooldown = 0;
  }

  /**
   * 生成敌军：分布在战场上方区域（避开玩家出生点）。
   * @param {number} [count] 生成数量（默认取 this.enemyCount）
   * @param {object} [config] 覆盖 this.enemyConfig 的字段
   */
  spawnEnemies(count = this.enemyCount, config = {}) {
    this.enemies = [];
    const merged = { ...this.enemyConfig, ...config };

    const top = 80; // 上方区域起始 y
    const bottom = this.height * 0.42; // 上方区域结束 y
    const marginX = 60; // 左右边界留白
    const usable = this.width - marginX * 2;
    const colWidth = usable / Math.max(1, count);

    for (let i = 0; i < count; i++) {
      // 等宽分列 + 三行错落，保证分布均匀且可复现（无随机，便于测试）
      let x = marginX + colWidth * (i + 0.5);
      let y = top + ((i % 3) / 3) * (bottom - top);
      // 避开玩家出生点（画布中心）：过近则上移
      if (Math.hypot(x - this.player.x, y - this.player.y) < ENEMY_SPAWN_MIN_DIST) {
        y = Math.max(top, y - 60);
      }
      this.enemies.push(new Enemy(x, y, { ...merged }));
    }
  }

  /**
   * 固定步长推进一帧。
   * @param {number} dt 固定时间步（秒）
   * @param {{actions: object, mouse: {x: number, y: number}}} input
   *        actions 为归一化动作，mouse 为画布坐标
   * @returns {{gameOver: boolean, levelCleared: boolean}}
   *          gameOver：本帧玩家 HP 归零（GAME_OVER）；levelCleared：本帧清空敌军（过关）。
   *          两者同帧时 gameOver 优先（玩家阵亡优先于过关结算）。
   */
  update(dt, input) {
    // --- 玩家：移动 + 边界约束（不可出界） ---
    const { fireRequested } = this.player.update(dt, input.actions, input.mouse);
    clampPlayer(this.player, this.bounds);

    // --- 玩家开火：在炮口位置生成玩家炮弹 ---
    if (fireRequested) {
      const muzzle = this.player.getMuzzle();
      this.projectiles.push(
        new Projectile(muzzle.x, muzzle.y, this.player.turretAngle, 'player')
      );
    }

    // --- 敌军：AI 移动 + 边界约束（保持在场内追击）+ 周期开火 ---
    for (const enemy of this.enemies) {
      const { fireRequested: enemyFire } = enemy.update(dt, this.player, this.bounds);
      clampEntity(enemy, this.bounds);
      if (enemyFire) {
        const muzzle = enemy.getMuzzle();
        this.projectiles.push(
          new Projectile(muzzle.x, muzzle.y, enemy.turretAngle, 'enemy')
        );
      }
    }

    // --- 炮弹：推进 ---
    for (const p of this.projectiles) p.update(dt);

    // --- Bolt 4：受击红闪计时 + 爆炸特效推进 ---
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.explosions = this.explosions.filter((e) => e.update(dt));

    // --- 碰撞与交战 ---
    let gameOver = false;
    const survivors = [];
    for (const p of this.projectiles) {
      const pBox = {
        x: p.x - p.radius,
        y: p.y - p.radius,
        w: p.radius * 2,
        h: p.radius * 2,
      };
      let consumed = false;

      if (p.owner === 'player') {
        // R6: 玩家炮弹命中敌军 → 敌军销毁 + 得分 + 爆炸特效（Bolt 4）
        for (let i = 0; i < this.enemies.length; i++) {
          if (aabbOverlap(pBox, this.enemies[i].getAABB())) {
            const killed = this.enemies.splice(i, 1)[0];
            this.score += killed.score;
            this.explosions.push(new Explosion(killed.x, killed.y));
            consumed = true;
            break;
          }
        }
      } else if (p.owner === 'enemy') {
        // R8 (Bolt 3): 敌军炮弹命中玩家 → 尝试扣血（无敌帧内不扣血，炮弹仍被消耗）
        if (aabbOverlap(pBox, this.player.getAABB())) {
          const damaged = this.player.takeDamage();
          if (damaged) {
            this.hitFlash = HIT_FLASH_DURATION; // Bolt 4：受击红闪
            if (this.player.hp <= 0) gameOver = true;
          }
          consumed = true;
        }
      }

      if (!consumed) survivors.push(p);
    }
    this.projectiles = survivors;

    // --- 炮弹越界销毁（含敌军炮弹） ---
    this.projectiles = this.projectiles.filter(
      (p) => !pointOutsideBounds(p.x, p.y, this.bounds, PROJECTILE_OUT_MARGIN)
    );

    // --- 过关检测（Bolt 3）：清空本关全部敌军 → levelCleared ---
    const levelCleared = !gameOver && this.enemies.length === 0;

    return { gameOver, levelCleared };
  }
}
