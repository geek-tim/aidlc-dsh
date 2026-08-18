return {
  apply(ctx) {
    const fs = ctx.get('fs')
    if (fs === undefined) return

    // ==== D4 helpers (self-contained) ====
    function mcpConfigPath() { return 'aidlc/mcp.json' }
    function parseMcpConfig(text) {
      let obj = null
      try { obj = JSON.parse(String(text || '')) } catch (e) { return { ok: false, error: `invalid mcp.json: ${e.message}` } }
      if (!obj || !Array.isArray(obj.servers)) return { ok: false, error: 'mcp.json must have a servers array' }
      const servers = obj.servers.map((s, i) => {
        if (!s || typeof s.name !== 'string' || !/^[a-z0-9-]+$/.test(s.name || '')) return { error: `server[${i}] needs a kebab-case name` }
        if (typeof s.command !== 'string' || !s.command) return { error: `server ${s.name} needs a command` }
        return { name: s.name, command: s.command, args: Array.isArray(s.args) ? s.args : [], env: (s.env && typeof s.env === 'object') ? s.env : {} }
      })
      const bad = servers.filter(x => x.error)
      if (bad.length) return { ok: false, error: bad.map(x => x.error).join('; ') }
      const names = new Set()
      for (const sv of servers) {
        if (names.has(sv.name)) return { ok: false, error: `duplicate server name ${sv.name}` }
        names.add(sv.name)
      }
      return { ok: true, servers }
    }
    function mcpNextId() {
      const n = (typeof globalThis.__aidlcMcpId === 'number' ? globalThis.__aidlcMcpId : 0) + 1
      try { globalThis.__aidlcMcpId = n } catch (e) { /* frozen */ }
      return n
    }
    function mcpRequest(method, params, id) {
      const req = { jsonrpc: '2.0', id: typeof id === 'number' ? id : mcpNextId() }
      if (method) req.method = method
      if (params !== undefined) req.params = params
      return JSON.stringify(req) + '\n'
    }
    function mcpNotify(method, params) {
      const req = { jsonrpc: '2.0', method }
      if (params !== undefined) req.params = params
      return JSON.stringify(req) + '\n'
    }
    function mcpParseLine(line) {
      let msg = null
      try { msg = JSON.parse(String(line || '')) } catch (e) { return { ok: false, error: `invalid JSON line: ${String(line).slice(0, 120)}` } }
      if (!msg || typeof msg !== 'object') return { ok: false, error: 'non-object message' }
      if (msg.error) return { ok: false, error: String((msg.error.message) || JSON.stringify(msg.error)), code: msg.error.code, id: msg.id }
      if (msg.id === undefined) return { ok: true, notification: true, method: msg.method || '', params: msg.params }
      return { ok: true, result: msg.result, id: msg.id }
    }
    function mcpToolParams(inputSchema) {
      const s = (inputSchema && typeof inputSchema === 'object') ? inputSchema : {}
      const props = {}
      const required = Array.isArray(s.required) ? s.required : []
      const mapType = (t) => {
        if (Array.isArray(t)) return 'string'
        if (t === 'string') return 'string'
        if (t === 'number' || t === 'integer') return 'number'
        if (t === 'boolean') return 'boolean'
        if (t === 'object') return 'object'
        return 'string'
      }
      for (const [name, def] of Object.entries(s.properties || {})) {
        props[name] = { type: mapType(def && def.type), required: required.includes(name), description: (def && def.description) || '' }
      }
      return props
    }

    harness.registerTool(ctx, harness.defineTool({
      name: 'aidlc_mcp',
      description: 'MCP bridge (zero-dependency stdio client): configure (read aidlc/mcp.json server manifest), connect (spawn each stdio server via ctx.subprocess, JSON-RPC initialize handshake, tools/list, register every tool into THIS AIDLC session scope as aidlc_mcp_<server>_<tool>), call <server> <tool> [args-json], status, disconnect (terminate processes + unregister tools). Scope: tools are session-local — other sessions never see them.',
      parameters: { action: { type: 'string', required: true }, server: { type: 'string' }, tool: { type: 'string' }, args: { type: 'string' }, cwd: { type: 'string' } },
      output: { schema: { type: 'string' }, render(_a, v) { return [{ type: 'text', text: String(v) }] } },
      async execute(args) {
        args = args || {}
        const cwd = args.cwd || '.'
        const subprocess = ctx.get('subprocess')
        const mcpState = (() => {
          try { return globalThis.__aidlcMcp || (globalThis.__aidlcMcp = { servers: {}, tools: {} }) } catch (e) { return { servers: {}, tools: {} } }
        })()
        const readConfig = async () => {
          const target = await fs.resolve(mcpConfigPath(), { cwd })
          const info = await fs.stat(target)
          if (!info) return { ok: false, error: `NO_MCP_CONFIG: ${mcpConfigPath()} — create {"servers":[{"name":"...","command":"...","args":[...],"env":{}}]}` }
          return parseMcpConfig(await fs.readText(target))
        }
        if (args.action === 'configure') {
          const cfg = await readConfig()
          if (!cfg.ok) return cfg.error
          const lines = cfg.servers.map(s => `  ${s.name}: ${s.command} ${(s.args || []).join(' ')}${Object.keys(s.env || {}).length ? ' (env: ' + Object.keys(s.env).join(',') + ')' : ''}`)
          return `MCP_CONFIG (${cfg.servers.length} servers):\n${lines.join('\n')}\nRun aidlc_mcp connect to spawn + register tools.`
        }
        if (args.action === 'connect') {
          const cfg = await readConfig()
          if (!cfg.ok) return cfg.error
          if (!subprocess) return 'MCP_BRIDGE_UNAVAILABLE: ctx.subprocess not present in this runtime'
          const connected = []
          const failures = []
          for (const sv of cfg.servers) {
            try {
              const spec = {
                argv: [sv.command, ...(sv.args || [])],
                cwd: await fs.processPath(await fs.resolve('.', { cwd })),
                stdio: { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' },
                graceMs: 5000,
                env: sv.env || {},
              }
              const handle = subprocess.spawn(spec)
              const pending = {}
              const reader = handle.stdout
              let buf = ''
              const onData = (chunk) => {
                buf += String(chunk)
                let idx
                while ((idx = buf.indexOf('\n')) >= 0) {
                  const line = buf.slice(0, idx).trim()
                  buf = buf.slice(idx + 1)
                  if (!line) continue
                  const parsed = mcpParseLine(line)
                  if (parsed.notification) continue
                  const waiter = pending[parsed.id]
                  if (waiter) { delete pending[parsed.id]; waiter(parsed) }
                }
              }
              reader.on('data', onData)
              const request = (method, params, id) => new Promise((resolve, reject) => {
                pending[id] = (parsed) => parsed.ok ? resolve(parsed.result) : reject(new Error(parsed.error || `MCP ${method} failed`))
                handle.stdin.write(mcpRequest(method, params, id))
              })
              await request('initialize', {
                protocolVersion: '2024-11-05',
                capabilities: {},
                clientInfo: { name: 'aidlc-dsh', version: '1.0.0' },
              }, mcpNextId())
              handle.stdin.write(mcpNotify('notifications/initialized'))
              const listResult = await request('tools/list', {}, mcpNextId())
              const toolList = (listResult && listResult.tools) || []
              const disposers = []
              for (const t of toolList) {
                const tname = `aidlc_mcp_${sv.name}_${t.name}`
                try {
                  const disp = ctx.tools.register(harness.defineTool({
                    name: tname,
                    description: t.description || `MCP tool ${sv.name}/${t.name}`,
                    parameters: mcpToolParams(t.inputSchema),
                    output: { schema: { type: 'string' }, render(_a, v) { return [{ type: 'text', text: String(v) }] } },
                    async execute(callArgs) {
                      const r = await request('tools/call', { name: t.name, arguments: callArgs || {} }, mcpNextId())
                      const content = (r && r.content) || []
                      const texts = content.filter(c => c && c.type === 'text').map(c => c.text).join('\n')
                      return texts || JSON.stringify(r)
                    },
                  }))
                  disposers.push(disp)
                  mcpState.tools[tname] = { server: sv.name, tool: t.name, disposer: disp }
                } catch (e) { failures.push(`${sv.name}/${t.name}: ${String((e && e.message) || e)}`) }
              }
              mcpState.servers[sv.name] = { handle, request, disposers, tools: toolList.length, reader }
              connected.push(`${sv.name}: ${toolList.length} tools`)
            } catch (e) {
              failures.push(`${sv.name}: ${String((e && e.message) || e)}`)
            }
          }
          const line = `MCP_CONNECTED (${connected.length}/${cfg.servers.length}):\n${connected.map(c => '  ' + c).join('\n')}${failures.length ? '\nFailures:\n' + failures.map(f => '  ✗ ' + f).join('\n') : ''}`
          return line
        }
        if (args.action === 'call') {
          if (!args.server || !args.tool) return 'call requires server + tool'
          const s = mcpState.servers[args.server]
          if (!s) return `NOT_CONNECTED: ${args.server} — run aidlc_mcp connect first`
          let callArgs = {}
          if (args.args) { try { callArgs = JSON.parse(args.args) } catch (e) { return `BAD_ARGS: ${args.args} is not JSON` } }
          try {
            const r = await s.request('tools/call', { name: args.tool, arguments: callArgs }, mcpNextId())
            const content = (r && r.content) || []
            const texts = content.filter(c => c && c.type === 'text').map(c => c.text).join('\n')
            return `MCP_CALL ${args.server}/${args.tool}: ${texts || JSON.stringify(r)}`
          } catch (e) { return `MCP_CALL_FAILED: ${String((e && e.message) || e)}` }
        }
        if (args.action === 'status') {
          const names = Object.keys(mcpState.servers)
          if (!names.length) return 'MCP_STATUS: no servers connected'
          const lines = names.map(n => { const s = mcpState.servers[n]; return `  ${n}: ${s.tools} tools, pid ${s.handle.pid}` })
          return `MCP_STATUS (${names.length} connected):\n${lines.join('\n')}`
        }
        if (args.action === 'disconnect') {
          const names = Object.keys(mcpState.servers)
          for (const n of names) {
            const s = mcpState.servers[n]
            try { s.handle.terminate() } catch (e) { /* best-effort */ }
            for (const d of s.disposers || []) { try { d() } catch (e) { /* best-effort */ } }
            delete mcpState.servers[n]
          }
          for (const tname of Object.keys(mcpState.tools)) delete mcpState.tools[tname]
          return `MCP_DISCONNECTED: ${names.length} servers terminated, tools unregistered`
        }
        return `unknown action ${args.action} (configure|connect|call|status|disconnect)`
      },
    }))
  },
}
