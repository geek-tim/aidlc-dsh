// AIDLC v2 state engine — official-compatible reference implementation (schema v8).
// Pure functions only. The ==== stateEngine ==== block is inlined verbatim into the
// dynamic plugin Host body (export keywords stripped) in Task 7.
// ==== stateEngine begin ====
export const STATE_VERSION = '8'

export const PHASES = [
  { id: 'initialization', label: 'Initialization' },
  { id: 'ideation', label: 'Ideation' },
  { id: 'inception', label: 'Inception' },
  { id: 'construction', label: 'Construction' },
  { id: 'operation', label: 'Operation' },
]

export const STAGES = [
  { id: 'workspace-scaffold', phase: 'initialization', number: '0.1', execution: 'ALWAYS', mode: 'inline' },
  { id: 'workspace-detection', phase: 'initialization', number: '0.2', execution: 'ALWAYS', mode: 'inline' },
  { id: 'state-init', phase: 'initialization', number: '0.3', execution: 'ALWAYS', mode: 'inline' },
  { id: 'intent-capture', phase: 'ideation', number: '1.1', execution: 'ALWAYS', mode: 'inline' },
  { id: 'market-research', phase: 'ideation', number: '1.2', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'feasibility', phase: 'ideation', number: '1.3', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'scope-definition', phase: 'ideation', number: '1.4', execution: 'ALWAYS', mode: 'inline' },
  { id: 'team-formation', phase: 'ideation', number: '1.5', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'rough-mockups', phase: 'ideation', number: '1.6', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'approval-handoff', phase: 'ideation', number: '1.7', execution: 'ALWAYS', mode: 'inline' },
  { id: 'reverse-engineering', phase: 'inception', number: '2.1', execution: 'CONDITIONAL', mode: 'pipeline' },
  { id: 'practices-discovery', phase: 'inception', number: '2.2', execution: 'CONDITIONAL', mode: 'subagent' },
  { id: 'requirements-analysis', phase: 'inception', number: '2.3', execution: 'ALWAYS', mode: 'inline' },
  { id: 'user-stories', phase: 'inception', number: '2.4', execution: 'CONDITIONAL', mode: 'mob' },
  { id: 'refined-mockups', phase: 'inception', number: '2.5', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'domain-design', phase: 'inception', number: '2.6', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'units-generation', phase: 'inception', number: '2.7', execution: 'ALWAYS', mode: 'inline' },
  { id: 'contract-design', phase: 'inception', number: '2.8', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'delivery-planning', phase: 'inception', number: '2.9', execution: 'ALWAYS', mode: 'inline' },
  { id: 'functional-design', phase: 'construction', number: '3.1', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'nfr-requirements', phase: 'construction', number: '3.2', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'nfr-design', phase: 'construction', number: '3.3', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'infrastructure-design', phase: 'construction', number: '3.4', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'code-generation', phase: 'construction', number: '3.5', execution: 'ALWAYS', mode: 'subagent' },
  { id: 'build-and-test', phase: 'construction', number: '3.6', execution: 'ALWAYS', mode: 'inline' },
  { id: 'ci-pipeline', phase: 'construction', number: '3.7', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'deployment-pipeline', phase: 'operation', number: '4.1', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'environment-provisioning', phase: 'operation', number: '4.2', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'deployment-execution', phase: 'operation', number: '4.3', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'observability-setup', phase: 'operation', number: '4.4', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'incident-response', phase: 'operation', number: '4.5', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'performance-validation', phase: 'operation', number: '4.6', execution: 'CONDITIONAL', mode: 'inline' },
  { id: 'feedback-optimization', phase: 'operation', number: '4.7', execution: 'CONDITIONAL', mode: 'inline' },
]

// Phase-boundary gate artifact map (v1 curated set; align with official artifact
// vocabulary in Task 11). Paths are relative to <record>/<phase>/.
export const GATE_ARTIFACTS = {
  ideation: ['intent-statement', 'scope-document', 'initiative-brief'],
  inception: ['requirements', 'unit-of-work', 'bolt-plan', 'traceability.json'],
  construction: ['test-results', 'quality-report', 'traceability.json'],
}

export function stageOrder(stageId) {
  return STAGES.findIndex(s => s.id === stageId)
}

export function gateRequired(phaseId) {
  return GATE_ARTIFACTS[phaseId] || []
}

export function phaseLabel(phaseId) {
  const p = PHASES.find(x => x.id === phaseId)
  return p ? p.label : phaseId
}

export function defaultState({ project, projectType, scope, cwd, space, label, depth = 'Standard', testStrategy = 'Standard' }) {
  const now = new Date()
  const execute = STAGES.filter(s => s.phase !== 'operation').map(s => s.number)
  const skip = STAGES.filter(s => s.phase === 'operation').map(s => `${s.number}: phase not in v1 scope`)
  const lines = []
  lines.push('# AI-DLC State Tracking')
  lines.push('')
  lines.push('## Project Information')
  lines.push(`- **Project**: ${project}`)
  lines.push(`- **Project Type**: ${projectType}`)
  lines.push(`- **Scope**: ${scope}`)
  lines.push(`- **Start Date**: ${now.toISOString()}`)
  lines.push(`- **State Version**: ${STATE_VERSION}`)
  lines.push('- **Active Agent**: aidlc-product-agent')
  lines.push('- **Worktree Path**: ')
  lines.push('- **Bolt Refs**: ')
  lines.push('- **Practices Affirmed Timestamp**: ')
  lines.push('')
  lines.push('## Scope Configuration')
  lines.push(`- **Stages to Execute**: ${execute.join(', ')}`)
  lines.push(`- **Stages to Skip**: ${skip.join(', ')}`)
  lines.push(`- **Depth**: ${depth}`)
  lines.push(`- **Test Strategy**: ${testStrategy}`)
  lines.push('')
  lines.push('## Workspace State')
  lines.push(`- **Project Root**: ${cwd}`)
  lines.push('- **Languages**: (detected at 0.2)')
  lines.push('- **Frameworks**: (detected at 0.2)')
  lines.push('- **Build System**: (detected at 0.2)')
  lines.push('')
  lines.push('## Execution Plan Summary')
  lines.push(`- **Total Stages**: ${execute.length}`)
  lines.push('- **Completed**: 0')
  lines.push('- **In Progress**: workspace-scaffold')
  lines.push('')
  lines.push('## Runtime State')
  lines.push('- **Revision Count**: 1')
  lines.push(`- **Active Space**: ${space}`)
  lines.push(`- **Intent Label**: ${label}`)
  lines.push('')
  lines.push('## Phase Progress')
  lines.push('')
  for (const p of PHASES) {
    lines.push(`- **${p.label}**: ${p.id === 'initialization' ? 'Active' : p.id === 'operation' ? 'Skipped' : 'Pending'}`)
  }
  lines.push('')
  lines.push('## Stage Progress')
  for (const p of PHASES) {
    lines.push('')
    lines.push(`### ${p.label.toUpperCase()} PHASE`)
    for (const s of STAGES.filter(x => x.phase === p.id)) {
      const exe = s.phase === 'operation' ? 'SKIP: phase not in v1 scope' : 'EXECUTE'
      const mark = s.phase === 'operation' ? 'S' : (s.id === 'workspace-scaffold' ? '-' : ' ')
      lines.push(`- [${mark}] ${s.id} — ${exe}`)
    }
  }
  lines.push('')
  lines.push('## Current Status')
  lines.push('- **Lifecycle Phase**: INITIALIZATION')
  lines.push('- **Current Stage**: workspace-scaffold')
  lines.push('- **Next Stage**: workspace-detection')
  lines.push('- **Status**: Running')
  lines.push('- **Construction Autonomy Mode**: unset')
  lines.push(`- **Last Updated**: ${now.toISOString()}`)
  lines.push('')
  lines.push('## Session Resume Point')
  lines.push('- **Last Completed Stage**: ')
  lines.push('- **Next Action**: Execute stage 0.1 workspace-scaffold (auto)')
  lines.push('- **Pending Artifacts**: none')
  return lines.join('\n') + '\n'
}

export function parseState(text) {
  const state = { fields: {}, phases: {}, checkboxes: {} }
  let section = ''
  for (const line of text.split('\n')) {
    const h = line.match(/^## (.+)$/)
    if (h) { section = h[1]; continue }
    const f = line.match(/^- \*\*([^*]+)\*\*: ?(.*)$/)
    if (f && section) {
      if (section === 'Phase Progress') state.phases[f[1].trim()] = f[2].trim()
      else state.fields[f[1].trim()] = f[2].trim()
      continue
    }
    const cb = line.match(/^- \[(.)\] ([a-z0-9-]+) — (.*)$/)
    if (cb && section === 'Stage Progress') state.checkboxes[cb[2]] = cb[1]
  }
  return state
}

export function auditEntry(text) {
  const d = new Date()
  const pad = n => String(n).padStart(2, '0')
  return `- ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${text}`
}

// Official 82-event audit taxonomy (subset of core/knowledge/aidlc-shared/audit-format.md).
export const EVENTS = [
  'ARTIFACT_CREATED', 'ARTIFACT_REUSED', 'ARTIFACT_UPDATED', 'AUDIT_FORKED', 'AUDIT_MERGED', 'AUTONOMY_MODE_SET',
  'BOLT_COMPLETED', 'BOLT_FAILED', 'BOLT_STARTED', 'DECISION_RECORDED', 'DEPTH_CHANGED', 'ERROR_LOGGED',
  'GATE_APPROVED', 'GATE_REJECTED', 'GUARDRAIL_LOADED', 'HEALTH_CHECKED', 'HUMAN_TURN', 'MEMORY_EMPTY',
  'MERGE_DISPATCH_FALLBACK', 'MERGE_DISPATCH_INVOKED', 'MERGE_DISPATCH_RETURNED', 'PHASE_COMPLETED', 'PHASE_SKIPPED',
  'PHASE_STARTED', 'PHASE_VERIFIED', 'PLAN_APPROVAL_BLOCKED', 'PLUGIN_SELECTION_CHANGED', 'PRACTICES_AFFIRMED',
  'PRACTICES_DISCOVERED', 'PRACTICES_OVERRIDE', 'PRACTICES_SECTION_EMPTY', 'QUESTION_ANSWERED', 'RECOMPOSED',
  'RECOVERY_COMPLETED', 'REVIEW_CLASS_CHANGED', 'REVIEW_COMPLETED', 'REVIEW_FREEZE_BLOCKED', 'REVIEW_REQUESTED',
  'REVIEWER_SCOPE_BLOCKED', 'RULE_LEARNED', 'SCOPE_CHANGED', 'SCOPE_DETECTED', 'SENSOR_BUDGET_OVERRIDE',
  'SENSOR_FAILED', 'SENSOR_FIRED', 'SENSOR_PASSED', 'SENSOR_PROPOSED', 'SESSION_COMPACTED', 'SESSION_ENDED',
  'SESSION_RESUMED', 'SESSION_STARTED', 'STAGE_AWAITING_APPROVAL', 'STAGE_COMPLETED', 'STAGE_JUMPED',
  'STAGE_REVISING', 'STAGE_SKIPPED', 'STAGE_STARTED', 'STATE_FORKED', 'STATE_MERGED', 'SUBAGENT_COMPLETED',
  'SUMMARY_CONFIRMATION_RECORDED', 'SWARM_BATON_RETURNED', 'SWARM_COMPLETED', 'SWARM_DEGRADED',
  'SWARM_STARTED', 'SWARM_UNIT_CONVERGED', 'SWARM_UNIT_FAILED', 'TEST_STRATEGY_CHANGED', 'UNIT_COMPLETED',
  'UNIT_PAUSED', 'UNIT_RESUMED', 'UNIT_STARTED', 'WORKFLOW_COMPLETED', 'WORKFLOW_PARKED', 'WORKFLOW_STARTED',
  'WORKFLOW_UNPARKED', 'WORKSPACE_INITIALISED', 'WORKSPACE_SCAFFOLDED', 'WORKSPACE_SCANNED', 'WORKTREE_CREATED',
  'WORKTREE_DISCARDED', 'WORKTREE_MERGED',
]

/** One JSON audit line, matching the official AuditEntryInput shape (eventType + timestamp + fields). */
export function auditJson(event, fields) {
  if (!EVENTS.includes(event)) throw new Error(`unknown audit event ${event}`)
  return JSON.stringify(Object.assign({ eventType: event, timestamp: new Date().toISOString() }, fields || {}))
}

/** Per-clone audit shard path under an intent record dir (official layout). */
export function auditShardPath(record, host, clone) {
  return `${record}/audit/${host}-${clone}.md`
}

// ── M1b: directive contract (engine-owned routing) ───────────────────────────

export const DIRECTIVE_KINDS = ['run-stage', 'ask', 'print', 'complete', 'parked', 'scope-confirm']

/** Whether a stage carries an approval gate (all non-initialization, non-operation stages). */
export function hasGate(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  return !!s && s.phase !== 'initialization' && s.phase !== 'operation'
}

/** Next unfinished in-scope stage after stageId (v1 scope: no operation). */
export function nextInScope(parsed, stageId) {
  const idx = stageOrder(stageId)
  if (idx < 0) return null
  for (let i = idx + 1; i < STAGES.length; i++) {
    const s = STAGES[i]
    if (s.phase === 'operation') continue
    const mark = parsed.checkboxes[s.id]
    if (!mark || mark === ' ') return s.id
    if (mark === '-' || mark === '?' || mark === 'R') return s.id
  }
  return null
}

/** The engine's next move — exactly one typed directive (read-only, never mutates). */
export function routeDirective(parsed, opts = {}) {
  const status = parsed.fields['Status'] || 'Running'
  if (status === 'Completed') return { kind: 'complete', workflow: true }
  if (opts.parked) return { kind: 'parked', message: opts.parked }
  let current = parsed.fields['Current Stage'] || null
  if (!current) {
    const first = STAGES.find(s => s.phase !== 'operation' && (!parsed.checkboxes[s.id] || parsed.checkboxes[s.id] === ' '))
    if (!first) return { kind: 'complete', workflow: true }
    current = first.id
  }
  const mark = parsed.checkboxes[current]
  if (mark === '?') return { kind: 'ask', stage: current, questions: (opts.questions && opts.questions[current]) || '' }
  if (mark === 'R') return { kind: 'print', message: `Stage ${current} is revising ([R]) — rerun the stage body, then aidlc_report with result revised|completed.` }
  if (mark === 'x' || mark === 'S') {
    const next = nextInScope(parsed, current)
    if (!next) return { kind: 'complete', workflow: true }
    return { kind: 'run-stage', stage: next, gate: hasGate(next), next_stage: nextInScope(parsed, next) }
  }
  return { kind: 'run-stage', stage: current, gate: hasGate(current), next_stage: nextInScope(parsed, current) }
}

/** Apply a patch to the state text (fields/checkboxes/phases). Auto-bumps Revision Count unless set explicitly. */
export function applyPatch(text, parsed, patch) {
  let out = text
  const replaceField = (name, value) => {
    const re = new RegExp(`(^- \\*\\*${name}\\*\\*: ).*$`, 'm')
    out = re.test(out) ? out.replace(re, `$1${value}`) : out
  }
  for (const [slug, mark] of Object.entries(patch.checkboxes || {})) {
    const re = new RegExp(`^- \\[.\\] ${slug} — `, 'm')
    out = re.test(out) ? out.replace(re, `- [${mark}] ${slug} — `) : out
  }
  for (const [name, value] of Object.entries(patch.phases || {})) {
    replaceField(name, value)
  }
  for (const [name, value] of Object.entries(patch)) {
    if (name === 'checkboxes' || name === 'phases') continue
    replaceField(name, value)
  }
  if (!('Revision Count' in patch)) {
    replaceField('Revision Count', String((parsed.fields['Revision Count'] ? parseInt(parsed.fields['Revision Count'], 10) : 0) + 1))
  }
  return out
}

/**
 * The report (commit) side: one stage outcome → state text + audit events.
 * Pure; the caller persists audit-first, then the returned text.
 */
export function reportTransition(text, parsed, { stage, result, reason }) {
  const idx = stageOrder(stage)
  if (idx < 0) throw new Error(`unknown stage ${stage}`)
  const events = []
  const patch = { checkboxes: {} }
  const cur = parsed.fields['Current Stage'] || stage
  const mark = parsed.checkboxes[stage]
  const curStage = STAGES[idx]

  if (result === 'awaiting-approval') {
    if (mark !== '-') throw new Error(`stage ${stage} is not active ([-])`)
    patch.checkboxes[stage] = '?'
    events.push({ event: 'STAGE_AWAITING_APPROVAL', fields: { stage } })
  } else if (result === 'completed') {
    if (mark !== '-' && mark !== '?' && mark !== 'R') throw new Error(`stage ${stage} cannot complete from [${mark}]`)
    patch.checkboxes[stage] = 'x'
    events.push({ event: 'STAGE_COMPLETED', fields: { stage } })
    const next = nextInScope(parsed, stage)
    if (next) {
      patch.checkboxes[next] = '-'
      patch['Current Stage'] = next
      patch['Next Stage'] = nextInScope(parsed, next) || 'none'
      events.push({ event: 'STAGE_STARTED', fields: { stage: next, agent: 'conductor' } })
      const nextStage = STAGES[stageOrder(next)]
      if (curStage.phase !== nextStage.phase) {
        patch.phases = { [phaseLabel(nextStage.phase)]: 'Active' }
        events.push({ event: 'PHASE_STARTED', fields: { phase: nextStage.phase } })
      }
    } else {
      patch['Current Stage'] = stage
      patch['Next Stage'] = 'none'
      patch['Status'] = 'Completed'
      events.push({ event: 'WORKFLOW_COMPLETED', fields: { scope: parsed.fields['Scope'] } })
    }
  } else if (result === 'rejected') {
    if (mark !== '?') throw new Error(`stage ${stage} is not awaiting approval`)
    patch.checkboxes[stage] = 'R'
    const rev = String((parseInt(parsed.fields['Revision Count'] || '0', 10) || 0) + 1)
    patch['Revision Count'] = rev
    events.push({ event: 'STAGE_REVISING', fields: { stage, revision: rev, feedback: reason || '' } })
    events.push({ event: 'GATE_REJECTED', fields: { stage } })
  } else if (result === 'revised') {
    if (mark !== 'R') throw new Error(`stage ${stage} is not revising`)
    patch.checkboxes[stage] = '-'
    events.push({ event: 'STAGE_STARTED', fields: { stage, agent: 'conductor' } })
  } else if (result === 'skipped') {
    if (!reason) throw new Error('skipped requires a reason')
    if (mark !== '-' && mark !== 'R') throw new Error(`stage ${stage} is not active/revising`)
    patch.checkboxes[stage] = 'S'
    events.push({ event: 'STAGE_SKIPPED', fields: { stage, reason } })
    const next = nextInScope(parsed, stage)
    if (next) {
      patch.checkboxes[next] = '-'
      patch['Current Stage'] = next
      patch['Next Stage'] = nextInScope(parsed, next) || 'none'
      events.push({ event: 'STAGE_STARTED', fields: { stage: next, agent: 'conductor' } })
      const nextStage = STAGES[stageOrder(next)]
      if (curStage.phase !== nextStage.phase) {
        patch.phases = { [phaseLabel(nextStage.phase)]: 'Active' }
        events.push({ event: 'PHASE_STARTED', fields: { phase: nextStage.phase } })
      }
    } else {
      patch['Current Stage'] = stage
      patch['Next Stage'] = 'none'
      patch['Status'] = 'Completed'
      events.push({ event: 'WORKFLOW_COMPLETED', fields: { scope: parsed.fields['Scope'] } })
    }
  } else {
    throw new Error(`unknown result ${result}`)
  }
  return { text: applyPatch(text, parsed, patch), events }
}
// ==== stateEngine end ====
