/**
 * engine.js —— GameEngine：requestAnimationFrame 驱动的主循环。
 *
 * 固定时间步（1/60 秒）推进模拟，每真实帧渲染一次。
 * 无论显示帧率高低，模拟行为保持一致（累积器 + 封顶防“死亡螺旋”）。
 *
 * 状态机（Bolt 3 扩展 + Bolt 4 收尾）：
 *   START ──Enter──▶ PLAYING ──清空敌军──▶ LEVEL_COMPLETE ──1.5s──▶ PLAYING(下一关)
 *     ▲                   │                                              │
 *     │  ┌─C──▶ LEVEL_SELECT ──1/2/3 / 点击卡片──▶ PLAYING(该关, 分数归零)  │
 *     │  │        ▲                 └──Esc──▶ START                       │
 *     │  │        └──Esc──▶ START                                          │
 *     │  │                                                                 │
 *     │  ▼ (HP 归零)                                                       │
 *     └────◀──── GAME_OVER ──Enter 重开当前关（分数保留）/ Esc 回 START ──┘
 *     ▲
 *     └──◀── WIN（最后一关通关）──Enter 回 START
 *
 *   PLAYING ──P──▶ PAUSED ──P 继续 / Esc 回 START（Bolt 4）
 *
 * 状态切换决策放这里；World 只负责关卡数据加载与重置。
 * Bolt 4 另负责最高分持久化（localStorage，见 storage.js）：
 * 进入 GAME_OVER / WIN 时记录最高分，渲染层在 START / 结算界面展示。
 */

import { getHighScore, saveHighScore } from './storage.js';
import { getLevelCards } from './levelselect.js';

export const FIXED_DT = 1 / 60; // 固定时间步（秒）
const MAX_FRAME_DT = 0.25; // 单真实帧时间上限（秒），防止切后台后积压爆炸

export const GameState = {
  START: 'START',
  LEVEL_SELECT: 'LEVEL_SELECT', // Bolt 4：关卡选择界面
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED', // Bolt 4：暂停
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

    // Bolt 4：最高分（localStorage 持久化，构造时读取）
    this.highScore = getHighScore();
    this.isNewHighScore = false; // 本次结算是否刷新纪录（渲染层展示“新纪录！”）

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

  /**
   * 从指定关卡开始一局新游戏：分数归零，加载该关。
   * @param {number} index 关卡索引（0 起）
   */
  _startAtLevel(index) {
    this.levelIndex = index;
    this.world.score = 0;
    this.world.loadLevel(index);
    this.isNewHighScore = false;
    this.state = GameState.PLAYING;
  }

  /** 从 START 开始一局新游戏：分数归零，从第 1 关开始。 */
  _startNewGame() {
    this._startAtLevel(0);
  }

  /**
   * 结算最高分：world.score 超过历史纪录则更新并持久化。
   * 在进入 GAME_OVER / WIN 时调用。
   */
  _recordHighScore() {
    const s = Math.floor(this.world.score);
    if (s > this.highScore) {
      this.highScore = s;
      this.isNewHighScore = true;
      saveHighScore(s);
    } else {
      this.isNewHighScore = false;
    }
  }

  /** 固定步长推进一帧模拟。 */
  update(dt) {
    switch (this.state) {
      case GameState.START: {
        if (this.input.wasJustPressed('Enter')) {
          this._startNewGame();
        } else if (this.input.wasJustPressed('KeyC')) {
          // Bolt 4：按 C 打开关卡选择
          this.state = GameState.LEVEL_SELECT;
        }
        return;
      }

      case GameState.LEVEL_SELECT: {
        // 数字键 1/2/3 直达对应关（分数归零，从该关开始）
        const select = ['Digit1', 'Digit2', 'Digit3'].findIndex((code) =>
          this.input.wasJustPressed(code)
        );
        if (select >= 0) {
          this._startAtLevel(select);
          return;
        }
        if (this.input.wasJustPressed('Escape')) {
          this.state = GameState.START;
          return;
        }
        // 点击关卡卡片
        if (this.input.wasMousePressed()) {
          const m = this.input.mouse;
          for (const card of getLevelCards(this.world.width, this.world.height)) {
            if (m.x >= card.x && m.x <= card.x + card.w &&
                m.y >= card.y && m.y <= card.y + card.h) {
              this._startAtLevel(card.levelIndex);
              return;
            }
          }
        }
        return;
      }

      case GameState.PLAYING: {
        // Bolt 4：按 P 暂停
        if (this.input.wasJustPressed('KeyP')) {
          this.state = GameState.PAUSED;
          return;
        }

        const events = this.world.update(dt, {
          actions: this.input.getActions(),
          mouse: this.input.mouse,
        });

        if (events.gameOver) {
          // HP 归零 → GAME_OVER（覆盖层显示最终得分 world.score）
          this._recordHighScore();
          this.state = GameState.GAME_OVER;
          return;
        }

        if (events.levelCleared) {
          if (this.levelIndex >= this.world.levelCount - 1) {
            // 最后一关通关 → WIN
            this._recordHighScore();
            this.state = GameState.WIN;
          } else {
            // 进入过关过渡：横幅 1.5s 后自动进入下一关
            this.state = GameState.LEVEL_COMPLETE;
            this.levelCompleteTimer = LEVEL_COMPLETE_DURATION;
          }
        }
        return;
      }

      case GameState.PAUSED: {
        // Bolt 4：P 继续；Esc 放弃本局回主菜单
        if (this.input.wasJustPressed('KeyP')) {
          this.state = GameState.PLAYING;
        } else if (this.input.wasJustPressed('Escape')) {
          this.state = GameState.START;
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
    this.renderer.render(this.state, this.world, {
      highScore: this.highScore,
      isNewHighScore: this.isNewHighScore,
    });
  }
}
