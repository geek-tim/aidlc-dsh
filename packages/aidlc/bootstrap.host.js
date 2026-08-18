return {
  apply(ctx) {
    // AIDLC main plugin bootstrap loader (开发调试用).
    // 单一源码：packages/aidlc/host.js 是标准 ESM（发布用 dsh plugin add）。
    // 开发期用 scripts/build-dynamic.mjs 生成 host.dynamic.js（动态函数体），
    // 本引导器读它并 apply，让 cordis_define 只需传这个几 KB 的引导体，不用转录 240 KB。
    //
    // NOTE: host.dynamic.js 是 FUNCTION BODY（`return { inject, apply(ctx) {...} }`），
    // 用 `new Function(content)()` 求值；绝不能写 `new Function('return ' + content)()`
    // —— 那会双重 return，触发 DSH fatal load failure。
    const fs = ctx.get('fs')
    if (fs === undefined) return
    const CWD = '/Users/yutianguo/Documents/working/deepseek-harness'
    const load = async () => {
      try {
        const p = await fs.resolve('packages/aidlc/host.dynamic.js', { cwd: CWD })
        const content = await fs.readText(p)
        const plugin = new Function(content)()
        const disposer = plugin.apply(ctx)
        if (typeof disposer === 'function') {
          try { globalThis.__aidlcBootstrapDisposer = disposer } catch (e) { /* best-effort */ }
        }
      } catch (e) {
        console.error('[aidlc-bootstrap] load failed:', String((e && e.stack) || e))
      }
    }
    load()
  },
}
