return {
  apply(ctx) {
    // AIDLC main plugin bootstrap loader.
    // Reads the full engine-inlined host payload from disk and applies it in-process,
    // so cordis_define only ever needs this small (~1 KB) body — never the 240 KB host.js.
    //
    // NOTE: host.js is a FUNCTION BODY (`return { apply(ctx) {...} }`), so it must be
    // evaluated as `new Function(content)()` — NOT `new Function('return ' + content)()`,
    // which produces a double `return` and kills the process (fatal load failure).
    const fs = ctx.get('fs')
    if (fs === undefined) return
    const CWD = '/Users/yutianguo/Documents/working/deepseek-harness'
    const load = async () => {
      try {
        const p = await fs.resolve('packages/aidlc-core-plugin/host.js', { cwd: CWD })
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
