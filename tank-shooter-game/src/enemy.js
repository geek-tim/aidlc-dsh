/**
 * enemy.js —— Enemy：敌军坦克实体（纯逻辑，不接触 Canvas）。
 *
 * 职责：
 *  - 简单 AI：chase（朝玩家逼近）/ patrol（直线巡逻，遇边界反弹）；
 *  - 炮塔角 turretAngle 始终瞄准玩家；
 *  - 射击：按 fireInterval 周期自动开火（World 据此生成敌军炮弹）；
 *  - 被玩家炮弹击中时销毁（World 处理），击毁得分 score。
 *
 * 敌军不因越界而销毁：World 每帧用 clampEntity 将其约束在战场内（保持在场内追击）。
 */

export class Enemy {
  /**
   * @param {number} x 初始 x（画布逻辑坐标）
   * @param {number} y 初始 y
   * @param {{size?: number, speed?: number, ai?: 'chase'|'patrol',
   *          fireInterval?: number, score?: number,
   *          patrolDirX?: number, patrolDirY?: number}} [config]
   */
  constructor(x, y, config = {}) {
    this.x = x;
    this.y = y;
    this.size = config.size ?? 36; // 车体（正方形）边长
    this.half = this.size / 2;

    this.speed = config.speed ?? 40; // px/s（默认慢于玩家 120）
    this.ai = config.ai ?? 'chase'; // 'chase' | 'patrol'
    this.fireInterval = config.fireInterval ?? 1.6; // 射击间隔（秒）
    this.fireTimer = 0; // 剩余冷却（秒），0 即立即可开火
    this.score = config.score ?? 100; // 被击毁时奖励得分

    this.hullAngle = 0; // 车体朝向（弧度，0 = 朝右）
    this.turretAngle = 0; // 炮塔角（弧度），始终瞄准玩家
    this.barrelLength = 26; // 炮管长度（决定出膛点）

    // patrol 模式的行进方向（单位向量）
    this._patrolDir = {
      x: config.patrolDirX ?? 1,
      y: config.patrolDirY ?? 0,
    };
  }

  /**
   * 推进一帧模拟。
   * @param {number} dt 固定时间步（秒）
   * @param {{x: number, y: number}} target 追击 / 瞄准目标（玩家）
   * @param {{x: number, y: number, w: number, h: number}} bounds 战场边界
   * @returns {{fireRequested: boolean}} 本帧是否请求开火（由 World 生成炮弹）
   */
  update(dt, target, bounds) {
    // --- 炮塔始终瞄准玩家 ---
    this.turretAngle = Math.atan2(target.y - this.y, target.x - this.x);

    if (this.ai === 'chase') {
      // --- chase：朝玩家逼近（方向归一化） ---
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const len = Math.hypot(dx, dy);
      if (len > 1e-6) {
        this.x += (dx / len) * this.speed * dt;
        this.y += (dy / len) * this.speed * dt;
        this.hullAngle = Math.atan2(dy, dx);
      }
    } else {
      // --- patrol：直线巡逻，撞到战场边界反弹 ---
      this.x += this._patrolDir.x * this.speed * dt;
      this.y += this._patrolDir.y * this.speed * dt;
      if (this.x < bounds.x + this.half || this.x > bounds.x + bounds.w - this.half) {
        this._patrolDir.x *= -1;
      }
      if (this.y < bounds.y + this.half || this.y > bounds.y + bounds.h - this.half) {
        this._patrolDir.y *= -1;
      }
      this.hullAngle = Math.atan2(this._patrolDir.y, this._patrolDir.x);
    }

    // --- 周期性开火 ---
    this.fireTimer -= dt;
    let fireRequested = false;
    if (this.fireTimer <= 0) {
      this.fireTimer = this.fireInterval;
      fireRequested = true;
    }

    return { fireRequested };
  }

  /** 出膛点：炮管末端（沿炮塔角方向，距车体中心 barrelLength）。 */
  getMuzzle() {
    return {
      x: this.x + Math.cos(this.turretAngle) * this.barrelLength,
      y: this.y + Math.sin(this.turretAngle) * this.barrelLength,
    };
  }

  /** 敌军 AABB（供碰撞检测使用）。 */
  getAABB() {
    return {
      x: this.x - this.half,
      y: this.y - this.half,
      w: this.size,
      h: this.size,
    };
  }
}
