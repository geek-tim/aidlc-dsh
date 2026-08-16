/**
 * physics.js —— 纯函数物理工具：AABB 碰撞检测 + 战场边界约束。
 *
 * 所有函数均为纯函数（不依赖具体实体类型），便于独立单元测试。
 * 逻辑层（World/Player）通过调用这里的函数完成碰撞与约束，
 * 渲染层完全不涉及。
 */

/**
 * 两个 AABB（{x, y, w, h}）是否重叠。
 * @param {{x: number, y: number, w: number, h: number}} a
 * @param {{x: number, y: number, w: number, h: number}} b
 * @returns {boolean}
 */
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * 把矩形 rect 约束在 bounds（均为 {x, y, w, h}）内，返回新矩形（不修改入参）。
 * @returns {{x: number, y: number, w: number, h: number}}
 */
export function clampRect(rect, bounds) {
  const x = Math.min(
    Math.max(rect.x, bounds.x),
    bounds.x + bounds.w - rect.w
  );
  const y = Math.min(
    Math.max(rect.y, bounds.y),
    bounds.y + bounds.h - rect.h
  );
  return { x, y, w: rect.w, h: rect.h };
}

/**
 * 点 (x, y) 是否位于 bounds 之外；可选 margin 外扩判定范围。
 * @returns {boolean}
 */
export function pointOutsideBounds(x, y, bounds, margin = 0) {
  return (
    x < bounds.x - margin ||
    x > bounds.x + bounds.w + margin ||
    y < bounds.y - margin ||
    y > bounds.y + bounds.h + margin
  );
}

/**
 * 约束任意“拥有 getAABB() 与 half 属性”的坦克实体不越出战场边界。
 * @param {object} entity 需提供 getAABB() 与 half（如 Player / Enemy）
 * @param {{x: number, y: number, w: number, h: number}} bounds
 */
export function clampEntity(entity, bounds) {
  const clamped = clampRect(entity.getAABB(), bounds);
  entity.x = clamped.x + entity.half;
  entity.y = clamped.y + entity.half;
}

/**
 * 约束玩家坦克不越出战场边界（按玩家整体 AABB 约束）。
 * @param {import('./player.js').Player} player
 * @param {{x: number, y: number, w: number, h: number}} bounds
 */
export function clampPlayer(player, bounds) {
  clampEntity(player, bounds);
}
