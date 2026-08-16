/**
 * input.js —— InputSystem：键盘 / 鼠标输入。
 *
 * 把原始按键与鼠标事件归一化为“动作状态”（up/down/left/right/fire），
 * 供逻辑层消费；并提供 wasJustPressed() 边沿检测（如按 Enter 开始）。
 * Bolt 4 扩展：C（关卡选择）、P（暂停）、数字键 1/2/3（直达关卡）的
 * 边沿检测，以及鼠标左键“刚按下”边沿（wasMousePressed，关卡卡片点击用）。
 */

// 游戏用到的按键码：keydown 时 preventDefault，避免箭头键/空格滚动页面
const GAME_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'Enter', 'Escape', // Escape：GAME_OVER/选关返回、PAUSED 退出（Bolt 3/4）
  'KeyC', 'KeyP', // Bolt 4：C 选关、P 暂停
  'Digit1', 'Digit2', 'Digit3', // Bolt 4：数字键直达关卡
]);

export class InputSystem {
  /**
   * @param {HTMLCanvasElement} canvas 用于坐标换算与鼠标事件绑定的画布
   */
  constructor(canvas) {
    this.canvas = canvas;

    this.keys = new Set(); // 当前按住的按键码
    this._prevKeys = new Set(); // 上一真实帧的按键快照（边沿检测用）

    // 鼠标状态（画布坐标系，单位：逻辑像素）；默认指向画布中心
    this.mouse = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      down: false, // 左键按住
    };
    this._prevMouseDown = false; // 上一真实帧的左键状态（鼠标边沿检测用，Bolt 4）

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (GAME_KEYS.has(e.code)) e.preventDefault();
      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // 失焦时清空按键，避免“卡键”
    window.addEventListener('blur', () => this.keys.clear());

    const c = this.canvas;
    c.addEventListener('mousemove', (e) => {
      const rect = c.getBoundingClientRect();
      // 客户端坐标 → 画布逻辑坐标（兼容 CSS 缩放 / devicePixelRatio）
      this.mouse.x = (e.clientX - rect.left) * (c.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (c.height / rect.height);
    });

    c.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.mouse.down = true;
        e.preventDefault();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });

    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * 归一化动作状态（每个固定时间步调用一次）。
   * @returns {{up: boolean, down: boolean, left: boolean,
   *            right: boolean, fire: boolean}}
   */
  getActions() {
    const k = this.keys;
    return {
      up: k.has('KeyW') || k.has('ArrowUp'),
      down: k.has('KeyS') || k.has('ArrowDown'),
      left: k.has('KeyA') || k.has('ArrowLeft'),
      right: k.has('KeyD') || k.has('ArrowRight'),
      // 空格或鼠标左键均可开火
      fire: k.has('Space') || this.mouse.down,
    };
  }

  /** 边沿检测：该键是否在“本真实帧”内刚被按下。 */
  wasJustPressed(code) {
    return this.keys.has(code) && !this._prevKeys.has(code);
  }

  /** 边沿检测：鼠标左键是否在“本真实帧”内刚被按下（Bolt 4 关卡卡片点击用）。 */
  wasMousePressed() {
    return this.mouse.down && !this._prevMouseDown;
  }

  /** 每真实帧结束时调用，推进边沿检测状态。 */
  endFrame() {
    this._prevKeys = new Set(this.keys);
    this._prevMouseDown = this.mouse.down;
  }
}
