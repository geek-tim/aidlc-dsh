/**
 * renderer.js —— Renderer：Canvas 绘制层。
 *
 * 只读游戏状态（state / world），不修改任何逻辑数据。
 * 深蓝灰背景 #263238、青色玩家坦克 #4dd0e1、红色敌军坦克 #ef5350、
 * 玩家炮弹亮黄 #ffd54f、敌军炮弹橙 #ffb74d、HUD（分数 + 生命条 + 关卡号）。
 *
 * Bolt 3 新增绘制：无敌帧玩家闪烁、过关横幅（LEVEL_COMPLETE）、
 * GAME_OVER / WIN 覆盖层。
 */

import { GameState } from './engine.js';

const FONT_STACK =
  'system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif';

export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  /**
   * 每真实帧调用一次：先清背景，再按状态绘制。
   * @param {string} state 当前游戏状态（GameState）
   * @param {import('./world.js').World} world
   */
  render(state, world) {
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    // 背景（深蓝灰）
    ctx.fillStyle = '#263238';
    ctx.fillRect(0, 0, width, height);

    if (state === GameState.START) {
      this._renderStartScreen(ctx, width, height);
      return;
    }

    // 战场 + HUD（PLAYING / LEVEL_COMPLETE / GAME_OVER / WIN 均绘制世界）
    this._renderWorld(ctx, world);
    this._renderHUD(ctx, world, width, height);

    if (state === GameState.LEVEL_COMPLETE) {
      this._renderLevelCompleteBanner(ctx, width, height);
    } else if (state === GameState.GAME_OVER) {
      this._renderGameOverOverlay(ctx, world, width, height);
    } else if (state === GameState.WIN) {
      this._renderWinOverlay(ctx, world, width, height);
    }
  }

  _renderStartScreen(ctx, width, height) {
    const cx = width / 2;
    const cy = height / 2;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 标题
    ctx.fillStyle = '#4dd0e1';
    ctx.font = `bold 44px ${FONT_STACK}`;
    ctx.fillText('坦克射击小游戏', cx, cy - 40);

    // “按 Enter 开始”副标题（轻微呼吸闪烁）
    const pulse = 0.55 + 0.45 * Math.sin(performance.now() / 380);
    ctx.fillStyle = `rgba(236, 239, 241, ${pulse.toFixed(3)})`;
    ctx.font = `18px ${FONT_STACK}`;
    ctx.fillText('按 Enter 开始', cx, cy + 40);

    // 操作提示
    ctx.fillStyle = '#90a4ae';
    ctx.font = `14px ${FONT_STACK}`;
    ctx.fillText('WASD / 方向键移动 · 鼠标瞄准 · 空格射击', cx, cy + 100);
  }

  _renderWorld(ctx, world) {
    this._renderPlayer(ctx, world.player);

    // 敌军坦克（红色方块 + 炮管）
    for (const enemy of world.enemies) {
      this._renderEnemy(ctx, enemy);
    }

    // 炮弹：玩家亮黄，敌军橙
    for (const p of world.projectiles) {
      ctx.fillStyle = p.owner === 'enemy' ? '#ffb74d' : '#ffd54f';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderPlayer(ctx, player) {
    const half = player.half;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Bolt 3：无敌帧闪烁（半透明交替，~5Hz）
    if (player.isInvincible()) {
      ctx.globalAlpha = Math.floor(performance.now() / 100) % 2 === 0 ? 0.3 : 1.0;
    }

    // --- 车体（青色方块，随车体朝向旋转） ---
    ctx.rotate(player.hullAngle);
    ctx.fillStyle = '#4dd0e1';
    ctx.fillRect(-half, -half, player.size, player.size);
    ctx.strokeStyle = '#00838f';
    ctx.lineWidth = 2;
    ctx.strokeRect(-half, -half, player.size, player.size);

    // --- 炮管（沿炮塔角，从车体中心伸出 barrelLength） ---
    ctx.rotate(player.turretAngle - player.hullAngle);
    ctx.strokeStyle = '#00838f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(player.barrelLength, 0);
    ctx.stroke();

    // 炮塔基座圆
    ctx.fillStyle = '#26c6da';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderEnemy(ctx, enemy) {
    const half = enemy.half;

    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // --- 车体（红色方块，随车体朝向旋转） ---
    ctx.rotate(enemy.hullAngle);
    ctx.fillStyle = '#ef5350';
    ctx.fillRect(-half, -half, enemy.size, enemy.size);
    ctx.strokeStyle = '#b71c1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-half, -half, enemy.size, enemy.size);

    // --- 炮管（沿炮塔角，始终指向玩家） ---
    ctx.rotate(enemy.turretAngle - enemy.hullAngle);
    ctx.strokeStyle = '#b71c1c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(enemy.barrelLength, 0);
    ctx.stroke();

    // 炮塔基座圆
    ctx.fillStyle = '#e57373';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderHUD(ctx, world, width, height) {
    // 左上：关卡号（Bolt 3）+ 分数（实时更新）
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#4dd0e1';
    ctx.font = `bold 16px ${FONT_STACK}`;
    ctx.fillText(`关卡 ${world.levelIndex + 1} / ${world.levelCount}`, 14, 12);

    ctx.fillStyle = '#eceff1';
    ctx.font = `16px ${FONT_STACK}`;
    ctx.fillText(`分数: ${world.score}`, 14, 34);

    // 分数下方：玩家生命条（分段显示，maxHp 格）
    this._renderHpBar(ctx, world.player, 14, 58);

    // 右下：操作提示
    ctx.textAlign = 'right';
    ctx.fillStyle = '#90a4ae';
    ctx.font = `12px ${FONT_STACK}`;
    ctx.fillText('WASD 移动 · 空格 射击', width - 14, height - 26);
  }

  /** 分段生命条：每格代表 1 HP。 */
  _renderHpBar(ctx, player, x, y) {
    const cellW = 18;
    const cellH = 12;
    const gap = 4;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#90a4ae';
    ctx.font = `12px ${FONT_STACK}`;
    ctx.fillText('HP', x, y + 1);

    for (let i = 0; i < player.maxHp; i++) {
      const cx = x + 32 + i * (cellW + gap);
      ctx.fillStyle = i < player.hp ? '#4dd0e1' : '#37474f';
      ctx.fillRect(cx, y, cellW, cellH);
      ctx.strokeStyle = '#546e7a';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, y + 0.5, cellW - 1, cellH - 1);
    }
  }

  /** 半透明暗色遮罩（覆盖层共用）。 */
  _dimOverlay(ctx, width, height) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, width, height);
  }

  /** LEVEL_COMPLETE：居中「过关！」横幅。 */
  _renderLevelCompleteBanner(ctx, width, height) {
    const cx = width / 2;
    const cy = height / 2;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4dd0e1';
    ctx.font = `bold 52px ${FONT_STACK}`;
    ctx.fillText('过关！', cx, cy - 20);
    ctx.fillStyle = '#90a4ae';
    ctx.font = `16px ${FONT_STACK}`;
    ctx.fillText('即将进入下一关…', cx, cy + 30);
  }

  /** GAME_OVER：半透明遮罩 + 最终得分 + 操作提示。 */
  _renderGameOverOverlay(ctx, world, width, height) {
    const cx = width / 2;
    const cy = height / 2;

    this._dimOverlay(ctx, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ef5350';
    ctx.font = `bold 52px ${FONT_STACK}`;
    ctx.fillText('GAME OVER', cx, cy - 40);

    ctx.fillStyle = '#eceff1';
    ctx.font = `26px ${FONT_STACK}`;
    ctx.fillText(`最终得分: ${world.score}`, cx, cy + 20);

    ctx.fillStyle = '#90a4ae';
    ctx.font = `16px ${FONT_STACK}`;
    ctx.fillText('Enter 重开当前关 · Esc 返回主菜单', cx, cy + 70);
  }

  /** WIN：半透明遮罩 + 通关结算。 */
  _renderWinOverlay(ctx, world, width, height) {
    const cx = width / 2;
    const cy = height / 2;

    this._dimOverlay(ctx, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd54f';
    ctx.font = `bold 52px ${FONT_STACK}`;
    ctx.fillText('通关！', cx, cy - 40);

    ctx.fillStyle = '#eceff1';
    ctx.font = `26px ${FONT_STACK}`;
    ctx.fillText(`最终得分: ${world.score}`, cx, cy + 20);

    ctx.fillStyle = '#90a4ae';
    ctx.font = `16px ${FONT_STACK}`;
    ctx.fillText('Enter 返回主菜单', cx, cy + 70);
  }
}
