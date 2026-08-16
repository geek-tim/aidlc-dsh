/**
 * explosion.js —— Explosion：极简爆炸特效（Bolt 4 打磨）。
 *
 * 敌军被击毁时由 World 生成；不引入粒子系统，仅 3-4 个向外扩散的小圆点，
 * 存活 life 秒后消失。纯逻辑（不含 Canvas 调用），渲染层读取 getDots() 绘制。
 */

export class Explosion {
  /**
   * @param {number} x 爆炸中心 x（画布逻辑坐标）
   * @param {number} y 爆炸中心 y
   * @param {{count?: number, life?: number, speed?: number}} [config]
   *        count：圆点数量（默认 4）；life：存活时长秒（默认 0.4）；
   *        speed：扩散速度 px/s（默认 130）
   */
  constructor(x, y, config = {}) {
    this.x = x;
    this.y = y;
    this.t = 0; // 已存活时间（秒）
    this.life = config.life ?? 0.4;
    const count = config.count ?? 4;
    const speed = config.speed ?? 130;

    // 均匀角度 + 轻微随机抖动，保证扩散方向互不相同
    this.dots = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
      this.dots.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      });
    }
  }

  /**
   * 推进一帧。
   * @param {number} dt 固定时间步（秒）
   * @returns {boolean} 是否仍存活（false = 已消散，World 据此移除）
   */
  update(dt) {
    this.t += dt;
    return this.isAlive();
  }

  /** 是否仍在存活期内。 */
  isAlive() {
    return this.t < this.life;
  }

  /**
   * 供渲染层读取的圆点快照。
   * @returns {{x: number, y: number, alpha: number}[]}
   *          x/y 为当前扩散位置，alpha 随生命进度线性衰减（1 → 0）
   */
  getDots() {
    const k = Math.min(1, this.t / this.life);
    return this.dots.map((d) => ({
      x: this.x + d.vx * this.t,
      y: this.y + d.vy * this.t,
      alpha: 1 - k,
    }));
  }
}
