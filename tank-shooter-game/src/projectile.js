/**
 * projectile.js —— Projectile：炮弹实体（纯逻辑，不接触 Canvas）。
 *
 * 沿发射瞬间的炮塔方向直线飞行：speed = 400 px/s，radius = 4。
 * owner 区分炮弹归属（'player' | 'enemy'），决定碰撞对象与渲染颜色。
 * 越界销毁由 World 依据 physics.pointOutsideBounds 处理。
 */

export class Projectile {
  /**
   * @param {number} x 出生 x（炮口位置）
   * @param {number} y 出生 y
   * @param {number} angle 飞行方向（弧度）
   * @param {'player'|'enemy'} [owner] 炮弹归属方
   */
  constructor(x, y, angle, owner = 'player') {
    this.x = x;
    this.y = y;
    this.radius = 4;
    this.speed = 400;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.owner = owner;
  }

  /** 推进一帧（直线飞行）。 */
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}
