return {
  inject: ['agentPresets'],
  apply(ctx) {
    const def = (name, description, parameters, execute) => harness.defineTool({
      name,
      description,
      parameters,
      output: { schema: { type: 'string' }, render(_a, v) { return [{ type: 'text', text: String(v) }] } },
      async execute(args) { return String(await execute(args || {})) },
    })
    harness.registerTool(ctx, def('preset_list', 'List every agent preset with id/trust/path.', {}, async () => {
      const list = await ctx.agentPresets.list()
      return JSON.stringify(list.map(p => ({ id: p.id, trust: p.trust, path: p.path })), null, 2)
    }))
    harness.registerTool(ctx, def('preset_resolve', 'Resolve one agent preset by id.', { id: { type: 'string', required: true } }, async (args) => {
      const p = await ctx.agentPresets.resolve(args.id)
      return JSON.stringify(p, null, 2)
    }))
    harness.registerTool(ctx, def('preset_copy', 'Copy a shipped preset into the user root.', { from: { type: 'string', required: true }, id: { type: 'string', required: true }, name: { type: 'string' } }, async (args) => {
      await ctx.agentPresets.copy(args.from, args.id, args.name)
      const p = await ctx.agentPresets.resolve(args.id)
      return `copied -> ${p.path}`
    }))
    harness.registerTool(ctx, def('preset_check', 'Mount-validate one agent preset by id.', { id: { type: 'string', required: true } }, async (args) => {
      await ctx.agentPresets.standingKeyFor(args.id)
      return 'mounted OK'
    }))
  },
}
