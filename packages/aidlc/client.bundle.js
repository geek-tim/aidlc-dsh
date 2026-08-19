window.__ModuleLoader__.load({
  id: "@aidlc-dsh/aidlc",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
const React = require("react");
const inject = ["slots", "timer", "remote"];
function apply(ctx) {
    console.log("[aidlc:client] apply start");
    const slots = ctx.slots
    if (slots === undefined) { console.log("[aidlc:client] slots missing, abort"); return }

    const store = { open: false, state: null, listeners: new Set() }
    const emit = () => { for (const l of store.listeners) l() }
    const subscribe = (fn) => { store.listeners.add(fn); return () => store.listeners.delete(fn) }
    const refresh = async (cwd) => {
      try {
        console.log("[aidlc:client] refresh cwd=", cwd);
        const s = await ctx.remote.aidlcState.getState({ cwd })
        console.log("[aidlc:client] getState ->", s ? "state found" : "null");
        if (s) { store.state = s; emit() }
      } catch (e) { console.log("[aidlc:client] getState error:", String((e && e.message) || e)); }
    }
    const phaseMeta = [
      { key: 'Initialization', short: 'INIT', color: '#9c27b0' },
      { key: 'Ideation', short: 'IDEA', color: '#4caf50' },
      { key: 'Inception', short: 'INCE', color: '#2196f3' },
      { key: 'Construction', short: 'CONS', color: '#ff9800' },
      { key: 'Operation', short: 'OPER', color: '#e91e63' },
    ]
    const phaseIndex = () => {
      if (!store.state || !store.state.fields) return -1
      const lp = String(store.state.fields['Lifecycle Phase'] || '').toLowerCase()
      return phaseMeta.findIndex(p => p.key.toLowerCase() === lp)
    }

    function ProgressBar(props) {
      const [, force] = React.useState(0)
      React.useEffect(() => subscribe(() => force(x => x + 1)), [])
      const useSessions = props && props.useSessions
      const sessionId = props && props.sessionId
      const cwd = useSessions
        ? useSessions((s) => {
            if (sessionId !== undefined && s && s.byId && s.byId[sessionId]) return s.byId[sessionId].cwd
            const cur = s && s.current
            return cur && s.byId && s.byId[cur] ? s.byId[cur].cwd : undefined
          })
        : undefined
      React.useEffect(() => {
        console.log("[aidlc:client] component sessionId=", sessionId, "cwd=", cwd)
        refresh(cwd)
        const disp = ctx.interval(() => refresh(cwd), 5000)
        return () => disp()
      }, [cwd])
      const st = store.state
      if (!st) return React.createElement('div', null, 'AIDLC: no workflow')
      const total = Object.keys(st.checkboxes).length
      const done = Object.values(st.checkboxes).filter(m => m === 'x' || m === 'S').length
      const pct = total ? Math.round(done / total * 100) : 0
      const idx = phaseIndex()
      const label = idx >= 0 ? phaseMeta[idx].short : '?'
      const cur = st.fields['Current Stage'] || ''
      const outer = { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--dsh-text-secondary, #888)' }
      const bar = { flex: 1, height: 4, borderRadius: 2, background: 'rgba(128,128,128,.25)', overflow: 'hidden' }
      const fill = { width: pct + '%', height: '100%', background: idx >= 0 ? phaseMeta[idx].color : '#888', transition: 'width .3s' }
      return React.createElement('div', { style: outer },
        React.createElement('span', null, `AIDLC ${label} · ${cur || '—'} · ${done}/${total} (${pct}%)`),
        React.createElement('div', { style: bar }, React.createElement('div', { style: fill })))
    }

    function Panel(props) {
      const [, force] = React.useState(0)
      React.useEffect(() => subscribe(() => force(x => x + 1)), [])
      const useSessions = props && props.useSessions
      const sessionId = props && props.sessionId
      const cwd = useSessions
        ? useSessions((s) => {
            if (sessionId !== undefined && s && s.byId && s.byId[sessionId]) return s.byId[sessionId].cwd
            const cur = s && s.current
            return cur && s.byId && s.byId[cur] ? s.byId[cur].cwd : undefined
          })
        : undefined
      React.useEffect(() => {
        console.log("[aidlc:client] component sessionId=", sessionId, "cwd=", cwd)
        refresh(cwd)
        const disp = ctx.interval(() => refresh(cwd), 5000)
        return () => disp()
      }, [cwd])
      const pos = React.useState({ x: 24, y: 80 })[0]
      const drag = React.useState({ x: 0, y: 0 })[0]
      if (!store.open) return null
      const st = store.state
      const stl = { position: 'fixed', left: pos.x, top: pos.y, width: 360, zIndex: 9999, pointerEvents: 'auto', background: 'var(--dsh-surface, #1e1e2e)', border: '1px solid rgba(128,128,128,.35)', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,.35)', color: 'var(--dsh-text-primary, #eee)', fontFamily: 'var(--dsh-font, system-ui)', fontSize: 13 }
      const head = { padding: '8px 12px', cursor: 'move', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(128,128,128,.2)', userSelect: 'none' }
      const body = { padding: 12, maxHeight: 420, overflowY: 'auto' }
      const onDown = (e) => {
        drag.x = e.clientX - pos.x
        drag.y = e.clientY - pos.y
        const mv = (ev) => { pos.x = ev.clientX - drag.x; pos.y = ev.clientY - drag.y; force(x => x + 1) }
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) }
        window.addEventListener('pointermove', mv)
        window.addEventListener('pointerup', up)
      }
      const rows = []
      if (st) {
        for (const p of phaseMeta) {
          const status = st.phases[p.key] || 'Pending'
          rows.push(React.createElement('div', { key: p.key, style: { display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0' } },
            React.createElement('span', { style: { width: 10, height: 10, borderRadius: 3, background: p.color } }),
            React.createElement('span', { style: { width: 110 } }, p.key),
            React.createElement('span', null, status)))
        }
        rows.push(React.createElement('div', { key: 'progress', style: { marginTop: 8 } }, React.createElement(ProgressBar, null)))
        rows.push(React.createElement('div', { key: 'cur', style: { marginTop: 8 } },
          `Current: ${st.fields['Current Stage']} | Next: ${st.fields['Next Stage']} | Autonomy: ${st.fields['Construction Autonomy Mode']}`))
        // M7e: gate badge — next gated stage with missing gate artifacts
        if (st.gate && st.gate.missing && st.gate.missing.length) {
          rows.push(React.createElement('div', { key: 'gate', style: { marginTop: 8, padding: '4px 8px', borderRadius: 4, background: 'rgba(255,152,0,.12)', border: '1px solid rgba(255,152,0,.4)', color: '#ffb74d' } },
            `⚠ Gate ${st.gate.phase}: missing ${st.gate.missing.join(', ')}`))
        } else if (st.gate) {
          rows.push(React.createElement('div', { key: 'gate', style: { marginTop: 8, color: '#81c784' } },
            `Gate ${st.gate.phase} ready (${st.gate.stage})`))
        }
        // M7e: usage segment — session ledger totals
        if (st.usage) {
          rows.push(React.createElement('div', { key: 'usage', style: { marginTop: 8, color: 'var(--dsh-text-secondary, #888)' } },
            `Usage: in=${st.usage.in.toLocaleString()} out=${st.usage.out.toLocaleString()}`))
        }
        rows.push(React.createElement('button', { key: 'refresh', onClick: () => refresh(cwd), style: { marginTop: 8, padding: '4px 10px' } }, 'Refresh'))
      } else {
        rows.push(React.createElement('div', { key: 'empty' }, 'No AIDLC state yet — run aidlc_intent_create.'))
      }
      return React.createElement('div', { style: stl },
        React.createElement('div', { style: head, onPointerDown: onDown },
          React.createElement('span', null, 'AIDLC Workflow'),
          React.createElement('button', { onClick: () => { store.open = false; emit() }, style: { border: 'none', background: 'none', cursor: 'pointer', color: 'inherit' } }, '✕')),
        React.createElement('div', { style: body }, rows))
    }

    const Toggle = (props) => {
      const p = props || {}
      const wide = p.wide !== false
      const common = { border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', alignItems: 'center', justifyContent: 'center', display: 'inline-flex', flex: '0 1 auto', minWidth: 0, alignSelf: 'center' }
      const style = wide
        ? Object.assign({}, common, { gap: 8, height: 40, padding: '0 10px', borderRadius: 10, fontSize: 13, width: 'auto', marginRight: 6 })
        : Object.assign({}, common, { width: 36, height: 36, borderRadius: '50%', fontSize: 15, margin: '0 2px' })
      return React.createElement('button', {
        onClick: () => { store.open = !store.open; emit() },
        title: 'Toggle AIDLC workflow panel',
        'aria-label': 'Toggle AIDLC workflow panel',
        style,
      },
        React.createElement('span', { 'aria-hidden': true }, '◈'),
        wide ? React.createElement('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, 'AIDLC') : null)
    }

    slots.inject('sidebar.footer.action', () => slots.register(
      { name: 'sidebar.footer.action', id: 'aidlc-toggle', order: 10, label: 'AIDLC' },
      (props) => React.createElement(Toggle, props)))

    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'aidlc-panel' },
      (props) => React.createElement(Panel, props)))

    slots.inject('conversation.composer.dock', () => slots.register(
      { name: 'conversation.composer.dock', id: 'aidlc-progress', order: 20 },
      (props) => React.createElement(ProgressBar, props)))

    console.log("[aidlc:client] apply done — 3 slots registered (toggle/panel/progress)");

}

exports.apply = apply;
exports.inject = inject;


    return module.exports;
  }
});
