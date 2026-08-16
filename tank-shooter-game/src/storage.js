/**
 * storage.js —— 最高分持久化（Bolt 4）。
 *
 * 基于 localStorage 保存最佳分数；Node 测试环境无 localStorage，
 * 通过 typeof 守卫 + try/catch 静默降级（返回 0 / 保存失败返回 false），
 * 并暴露 _setStorageForTest 供单测注入 fake storage。
 * 纯工具模块，不接触游戏逻辑。
 */

const STORAGE_KEY = 'tank-shooter-high-score';

// 测试注入的 fake storage（优先于全局 localStorage）
let _testStorage = null;

function _getStorage() {
  if (_testStorage) return _testStorage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null; // 隐私模式等场景可能抛异常
  }
}

/**
 * 读取最高分。
 * @returns {number} 有效最高分；无存储 / 无记录 / 非法值时返回 0
 */
export function getHighScore() {
  const s = _getStorage();
  if (!s) return 0;
  try {
    const raw = s.getItem(STORAGE_KEY);
    const v = Number(raw);
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

/**
 * 保存最高分（仅当 score 更大时由调用方决定是否调用）。
 * @param {number} score 分数
 * @returns {boolean} true = 写入成功；false = 无存储或写入失败
 */
export function saveHighScore(score) {
  const s = _getStorage();
  if (!s) return false;
  try {
    s.setItem(STORAGE_KEY, String(Math.floor(score)));
    return true;
  } catch {
    return false;
  }
}

/**
 * 测试专用：注入 fake storage（实现 getItem/setItem），
 * 传入 null 恢复为全局 localStorage。
 * @param {{getItem: Function, setItem: Function}|null} fake
 */
export function _setStorageForTest(fake) {
  _testStorage = fake;
}
