/**
 * player.js —— Player：玩家坦克实体（纯逻辑，不接触 Canvas）。
 *
 * 职责：
 *  - 移动：speed = 120 px/s，WASD / 方向键，对角线归一化；
 *  - 车体朝向 hullAngle：跟随移动方向；
 *  - 炮塔角 turretAngle：跟随鼠标瞄准；
 *  - 射击：冷却 0.3 秒，冷却结束且开火键按下时请求生成炮弹。
 *  - 生命：maxHp/hp（Bolt 2 引入）；Bolt 3 增加无敌帧 —— 受击后
 *    invincibleTime 秒内 takeDamage() 不扣血（防连续扣血），
 *    渲染层据此闪烁提示。
 */

export class Player {
  /**
   * @param {number} x 初始 x（画布逻辑坐标）
   * @param {number} y 初始 y
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 36; // 车体（正方形）边长
    this.half = this.size / 2;

    this.hullAngle = 0; // 车体朝向（弧度，0 = 朝右）
    this.turretAngle = 0; // 炮塔角（弧度），跟随鼠标

    this.speed = 120; // px/s
    this.fireInterval = 0.3; // 射击冷却（秒）
    this.fireCooldown = 0; // 剩余冷却（秒）
    this.barrelLength = 26; // 炮管长度（决定出膛点）

    this.maxHp = 3; // 最大生命值
    this.hp = 3; // 当前生命值（Bolt 2：被敌军炮弹击中 -1；归零的 Game Over 属 Bolt 3）
    this.invincibleTime = 0; // 剩余无敌时间（秒）；>0 时不受伤害（Bolt 3）
    this.invincibleDuration = 1.0; // 每次受击后的无敌时长（秒）
  }

  /**
   * 尝试扣血：无敌期间返回 false（不扣血）。
   * @returns {boolean} true = 本次受击造成扣血；false = 无敌中，未扣血
   */
  takeDamage() {
    if (this.invincibleTime > 0) return false;
    this.hp = Math.max(0, this.hp - 1);
    this.invincibleTime = this.invincibleDuration;
    return true;
  }

  /** 是否处于无敌帧（供渲染闪烁 / 测试断言）。 */
  isInvincible() {
    return this.invincibleTime > 0;
  }

  /**
   * 推进一帧模拟。
   * @param {number} dt 固定时间步（秒）
   * @param {{up: boolean, down: boolean, left: boolean,
   *          right: boolean, fire: boolean}} actions 归一化动作
   * @param {{x: number, y: number}} mouse 鼠标位置（画布坐标）
   * @returns {{fireRequested: boolean}} 本帧是否请求开火（由 World 生成炮弹）
   */
  update(dt, actions, mouse) {
    // --- 移动（方向向量归一化，保证斜向速度不超速） ---
    let mx = (actions.right ? 1 : 0) - (actions.left ? 1 : 0);
    let my = (actions.down ? 1 : 0) - (actions.up ? 1 : 0);
    const len = Math.hypot(mx, my);
    if (len > 0) {
      mx /= len;
      my /= len;
      this.x += mx * this.speed * dt;
      this.y += my * this.speed * dt;
      // 车体朝向移动方向（仅移动时更新，静止保持原朝向）
      this.hullAngle = Math.atan2(my, mx);
    }

    // --- 炮塔跟随鼠标 ---
    this.turretAngle = Math.atan2(mouse.y - this.y, mouse.x - this.x);

    // --- 无敌帧计时（受击闪烁依赖它） ---
    this.invincibleTime = Math.max(0, this.invincibleTime - dt);

    // --- 射击冷却与开火请求 ---
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    let fireRequested = false;
    if (actions.fire && this.fireCooldown <= 0) {
      this.fireCooldown = this.fireInterval;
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

  /** 玩家 AABB（供物理边界约束 / 碰撞使用）。 */
  getAABB() {
    return {
      x: this.x - this.half,
      y: this.y - this.half,
      w: this.size,
      h: this.size,
    };
  }
}
