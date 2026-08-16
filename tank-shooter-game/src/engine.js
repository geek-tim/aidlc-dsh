/**
 * engine.js —— GameEngine：requestAnimationFrame 驱动的主循环。
 *
 * 固定时间步（1/60 秒）推进模拟，每真实帧渲染一次。
 * 无论显示帧率高低，模拟行为保持一致（累积器 + 封顶防“死亡螺旋”）。
 *
 * 状态机（Bolt 3 扩展）：
 *   START ──Enter──▶ PLAYING ──清空敌军──▶ LEVEL_COMPLETE ──1.5s──▶ PLAYING(下一关)
 *     ▲                   │                                              │
 *     │                   ▼ (HP 归零)                                     │
 *     └────◀──── GAME_OVER ──Enter 重开当前关（分数保留）/ Esc 回 START ──┘
 *     ▲
 *     └──◀── WIN（最后一关通关）──Enter 回 START
 *
 * 状态切换决策放这里；World 只负责关卡数据加载与重置。
 */

export const FIXED_DT = 1 / 60; // 固定时间步（秒）
const MAX_FRAME_DT = 0.25; // 单真实帧时间上限（秒），防止切后台后积压爆炸

export const GameState = {
  START: 'START',
  PLAYING: 'PLAYING',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE', // 过关过渡（横幅 1.5s）
  GAME_OVER: 'GAME_OVER',
  WIN: 'WIN',
};

export const LEVEL_COMPLETE_DURATION = 1.5; // 过关横幅停留时长（秒）

export class GameEngine {
  /**
   * @param {{ input: import('./input.js').InputSystem,
   *           world: import('./world.js').World,
   *           renderer: import('./renderer.js').Renderer }} deps
   */
  constructor({ input, world, renderer }) {
    this.input = input;
    this.world = world;
    this.renderer = renderer;

    this.state = GameState.START;
    this.levelIndex = 0; // 当前关卡索引（0 起）
    this.levelCompleteTimer = 0; // 过关横幅剩余时间（秒）

    this._last = 0; // 上一真实帧时间戳（ms）
    this._acc = 0; // 未消费的真实时间累积（秒）
    this._rafId = 0;
  }

  /** 启动主循环。 */
  start() {
    this._last = performance.now();
    this._acc = 0;
    this._rafId = requestAnimationFrame(this._frame);
  }

  /** 停止主循环。 */
  stop() {
    cancelAnimationFrame(this._rafId);
  }

  /** 每一真实帧：累积时间 → 按固定步长补足模拟 → 渲染。 */
  _frame = (now) => {
    const realDt = Math.min((now - this._last) / 1000, MAX_FRAME_DT);
    this._last = now;
    this._acc += realDt;

    // 固定时间步：一次真实帧可能推进 0、1 或多次模拟
    while (this._acc >= FIXED_DT) {
      this.update(FIXED_DT);
      this._acc -= FIXED_DT;
    }

    // 每真实帧结束推进一次按键边沿状态（Enter 触发等依赖它）
    this.input.endFrame();

    this.render();
    this._rafId = requestAnimationFrame(this._frame);
  };

  /** 从 START 开始一局新游戏：分数归零，从第 1 关开始。 */
  _startNewGame() {
    this.levelIndex = 0;
    this.world.score = 0;
    this.world.loadLevel(0);
    this.state = GameState.PLAYING;
  }

  /** 固定步长推进一帧模拟。 */
  update(dt) {
    switch (this.state) {
      case GameState.START: {
        if (this.input.wasJustPressed('Enter')) {
          this._startNewGame();
        }
        return;
      }

      case GameState.PLAYING: {
        const events = this.world.update(dt, {
          actions: this.input.getActions(),
          mouse: this.input.mouse,
        });

        if (events.gameOver) {
          // HP 归零 → GAME_OVER（覆盖层显示最终得分 world.score）
          this.state = GameState.GAME_OVER;
          return;
        }

        if (events.levelCleared) {
          if (this.levelIndex >= this.world.levelCount - 1) {
            // 最后一关通关 → WIN
            this.state = GameState.WIN;
          } else {
            // 进入过关过渡：横幅 1.5s 后自动进入下一关
            this.state = GameState.LEVEL_COMPLETE;
            this.levelCompleteTimer = LEVEL_COMPLETE_DURATION;
          }
        }
        return;
      }

      case GameState.LEVEL_COMPLETE: {
        this.levelCompleteTimer -= dt;
        if (this.levelCompleteTimer <= 0) {
          // 自动进入下一关（保留分数）
          this.levelIndex += 1;
          this.world.loadLevel(this.levelIndex);
          this.state = GameState.PLAYING;
        }
        return;
      }

      case GameState.GAME_OVER: {
        if (this.input.wasJustPressed('Enter')) {
          // 重开当前关：分数保留（loadLevel 不清 score）
          this.world.loadLevel(this.levelIndex);
          this.state = GameState.PLAYING;
        } else if (this.input.wasJustPressed('Escape')) {
          this.state = GameState.START;
        }
        return;
      }

      case GameState.WIN: {
        if (this.input.wasJustPressed('Enter')) {
          this.state = GameState.START;
        }
        return;
      }

      default:
        return;
    }
  }

  /** 每真实帧渲染一次。 */
  render() {
    this.renderer.render(this.state, this.world);
  }
}
