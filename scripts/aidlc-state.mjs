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
  const execIds = stagesForScope(scope || 'mvp')
  const execute = STAGES.filter(s => execIds.includes(s.id)).map(s => s.number)
  const skip = STAGES.filter(s => !execIds.includes(s.id)).map(s => `${s.number}: scope ${scope || 'mvp'}`)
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
      const inScope = execIds.includes(s.id)
      const exe = inScope ? 'EXECUTE' : `SKIP: scope ${scope || 'mvp'}`
      const mark = inScope ? (s.id === 'workspace-scaffold' ? '-' : ' ') : 'S'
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

// ── M2b-M2g: runtime graph, sensors, learnings, bolt, stage runners ─────────────

/** Per-intent execution-truth mirror (runtime-graph.json shape, official-aligned). */
export function runtimeGraph(parsed, opts = {}) {
  return {
    workflow_id: opts.workflowId || (parsed.fields['Start Date'] || new Date().toISOString()),
    scope: parsed.fields['Scope'] || 'mvp',
    started_at: parsed.fields['Start Date'] || '',
    status: parsed.fields['Status'] || 'Running',
    stages: STAGES.map(s => ({ id: s.id, phase: s.phase, number: s.number, mode: s.mode, mark: parsed.checkboxes[s.id] || ' ' })),
  }
}

/** Official required-sections sensor: >=2 H2 headings; unit-of-work-dependency needs a fenced yaml units: edge block (ok/absent/malformed/cyclic). */
export function requiredSectionsCheck(text, artifact) {
  const headings = Array.from(String(text || '').matchAll(/^## (.+)$/gm)).map(m => m[1])
  let edgeBlock = 'n/a'
  let pass = headings.length >= 2
  if (artifact === 'unit-of-work-dependency') {
    const m = String(text || '').match(/```yaml\s*\nunits:[\s\S]*?\n```/)
    if (!m) { edgeBlock = 'absent'; pass = false }
    else {
      const block = m[0]
      const units = Array.from(block.matchAll(/- id:\s*(\S+)([\s\S]*?)(?=\n- id:|\n```)/g)).map(u => ({
        id: u[1],
        deps: (u[2].match(/depends_on:\s*\[([^\]]*)\]/) || [])[1] ? u[2].match(/depends_on:\s*\[([^\]]*)\]/)[1].split(',').map(t => t.trim()).filter(Boolean) : [],
      }))
      const ids = units.map(u => u.id)
      if (ids.length === 0) { edgeBlock = 'malformed'; pass = false }
      else if (hasCycle(ids, units.map(u => u.deps))) { edgeBlock = 'cyclic'; pass = false }
      else edgeBlock = 'ok'
    }
  }
  return { pass, h2_count: headings.length, headings, edge_block: edgeBlock }
}

/** Kahn cycle detection over id -> depends_on edges. */
export function hasCycle(ids, deps) {
  const graph = new Map(ids.map(id => [id, []]))
  const indeg = new Map(ids.map(id => [id, 0]))
  deps.forEach((list, i) => {
    for (const d of list) {
      if (!graph.has(d)) continue
      graph.get(d).push(ids[i])
      indeg.set(ids[i], (indeg.get(ids[i]) || 0) + 1)
    }
  })
  const queue = ids.filter(id => (indeg.get(id) || 0) === 0)
  let seen = 0
  while (queue.length) {
    const id = queue.shift()
    seen += 1
    for (const next of graph.get(id) || []) {
      indeg.set(next, indeg.get(next) - 1)
      if (indeg.get(next) === 0) queue.push(next)
    }
  }
  return seen !== ids.length
}

/** Official Construction Autonomy Mode values. */
export function autonomyModeValid(mode) {
  return ['unset', 'autonomous', 'gated'].includes(mode)
}

/** Stage-runner info for /aidlc-<slug> commands (G13). */
export function stageRunnerInfo(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  if (!s) return null
  return { stage: s.id, number: s.number, phase: s.phase, gate: hasGate(s.id), mode: s.mode, produces: ARTIFACT_REGISTRY[s.id] || [] }
}

/** Space memory dir (rule system, G10) and knowledge dir (Tier 2, G11). */
export function memoryDir(space) { return `aidlc/spaces/${space}/memory` }
export function knowledgeDir(space) { return `aidlc/spaces/${space}/knowledge` }

// ── M1b: directive contract (engine-owned routing) ───────────────────────────

export const DIRECTIVE_KINDS = ['run-stage', 'ask', 'print', 'complete', 'parked', 'scope-confirm']

// ── M2a: artifact registry (official produces, derived from stage frontmatter) ─

/** Stage -> canonical artifact names it produces (official frontmatter, clean extraction). */
export const ARTIFACT_REGISTRY = {
  'workspace-scaffold': [], 'workspace-detection': [], 'state-init': [],
  'intent-capture': ['intent-statement', 'stakeholder-map', 'intent-capture-questions'],
  'market-research': ['competitive-analysis', 'market-trends', 'build-vs-buy', 'market-research-questions'],
  'feasibility': ['feasibility-assessment', 'constraint-register', 'raid-log', 'feasibility-questions'],
  'scope-definition': ['scope-document', 'intent-backlog', 'scope-definition-questions'],
  'team-formation': ['team-assessment', 'skill-matrix', 'mob-composition', 'team-formation-questions'],
  'rough-mockups': ['wireframes', 'user-flow', 'rough-mockups-questions'],
  'approval-handoff': ['initiative-brief', 'decision-log', 'approval-handoff-questions'],
  'reverse-engineering': ['business-overview', 'architecture', 'code-structure', 'api-documentation', 'component-inventory', 'technology-stack', 'dependencies', 'code-quality-assessment', 'reverse-engineering-timestamp'],
  'practices-discovery': ['team-practices', 'discovered-rules', 'evidence', 'practices-discovery-timestamp'],
  'requirements-analysis': ['requirements', 'requirements-analysis-questions'],
  'user-stories': ['stories', 'personas', 'user-stories-assessment', 'traceability'],
  'refined-mockups': ['mockups', 'interaction-spec', 'design-system-mapping', 'accessibility-checklist', 'refined-mockups-questions'],
  'domain-design': ['components', 'decisions', 'traceability'],
  'units-generation': ['unit-of-work', 'unit-of-work-dependency', 'unit-of-work-story-map', 'traceability'],
  'contract-design': ['contract-summary'],
  'delivery-planning': ['bolt-plan', 'team-allocation', 'risk-and-sequencing-rationale', 'external-dependency-map', 'delivery-planning-questions'],
  'functional-design': ['entities', 'rules', 'functional-spec', 'traceability'],
  'nfr-requirements': ['performance-requirements', 'security-requirements', 'scalability-requirements', 'reliability-requirements', 'observability-requirements', 'tech-stack-decisions', 'traceability'],
  'nfr-design': ['performance-design', 'security-design', 'scalability-design', 'reliability-design', 'observability-design', 'logical-components', 'traceability'],
  'infrastructure-design': ['infrastructure-specification', 'monitoring-design', 'cicd-pipeline', 'traceability'],
  'code-generation': ['code-generation-plan', 'unit-test-instructions', 'code-summary', 'traceability'],
  'build-and-test': ['build-instructions', 'integration-test-instructions', 'performance-test-instructions', 'security-test-instructions', 'build-and-test-summary', 'build-test-results', 'cross-unit-traceability'],
  'ci-pipeline': ['ci-config', 'quality-gates', 'ci-pipeline-questions'],
  'deployment-pipeline': ['cd-config', 'deployment-strategy', 'rollback-runbook', 'deployment-pipeline-questions'],
  'environment-provisioning': ['environment-inventory', 'validation-report', 'environment-provisioning-questions'],
  'deployment-execution': ['deployment-log', 'smoke-test-results', 'health-check-report', 'deployment-execution-questions'],
  'observability-setup': ['dashboards', 'alarms', 'slo-config', 'log-queries', 'tracing-config', 'anomaly-config', 'observability-setup-questions'],
  'incident-response': ['runbooks', 'incident-plan', 'escalation-matrix', 'incident-response-questions'],
  'performance-validation': ['load-test-plan', 'load-test-results', 'nfr-validation-matrix', 'performance-validation-questions'],
  'feedback-optimization': ['slo-report', 'cost-analysis', 'drift-report', 'feedback-loop', 'feedback-optimization-questions'],
}

/** Canonical artifact file path under an intent record dir: <record>/<phase>/<artifact>. */
export function artifactPath(record, stageId, artifact) {
  const s = STAGES.find(x => x.id === stageId)
  const phase = s ? s.phase : ''
  return `${record}/${phase}/${artifact}`
}

/** Whether an artifact name is a declared produce of the stage. */
export function isArtifactOf(stageId, artifact) {
  return (ARTIFACT_REGISTRY[stageId] || []).includes(artifact)
}

// ── M1d: scope system (official 9-scope Stage-by-Scope matrix) ───────────────

export const SCOPES = ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'infra', 'security-patch', 'workshop']

/** Stage id -> scopes that EXECUTE it (derived from the official matrix). */
export const SCOPE_STAGES = {
  'workspace-scaffold': SCOPES, 'workspace-detection': SCOPES, 'state-init': SCOPES,
  'intent-capture': ['enterprise', 'feature', 'mvp', 'poc'],
  'market-research': ['enterprise', 'feature'],
  'feasibility': ['enterprise', 'feature', 'mvp'],
  'scope-definition': ['enterprise', 'feature', 'mvp'],
  'team-formation': ['enterprise', 'feature'],
  'rough-mockups': ['enterprise', 'feature', 'mvp'],
  'approval-handoff': ['enterprise', 'feature'],
  'reverse-engineering': ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'security-patch', 'workshop'],
  'practices-discovery': ['enterprise', 'feature', 'mvp', 'infra', 'workshop'],
  'requirements-analysis': SCOPES,
  'user-stories': ['enterprise', 'feature', 'mvp', 'workshop'],
  'refined-mockups': ['enterprise', 'feature', 'mvp', 'workshop'],
  'domain-design': ['enterprise', 'feature', 'mvp', 'workshop'],
  'units-generation': ['enterprise', 'feature', 'mvp', 'workshop'],
  'contract-design': ['enterprise', 'feature', 'mvp', 'workshop'],
  'delivery-planning': ['enterprise', 'feature', 'mvp', 'workshop'],
  'functional-design': ['enterprise', 'feature', 'mvp', 'refactor', 'workshop'],
  'nfr-requirements': ['enterprise', 'feature', 'mvp', 'infra', 'security-patch', 'workshop'],
  'nfr-design': ['enterprise', 'feature', 'mvp', 'infra', 'workshop'],
  'infrastructure-design': ['enterprise', 'feature', 'mvp', 'infra', 'workshop'],
  'code-generation': ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'security-patch', 'workshop'],
  'build-and-test': ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'security-patch', 'workshop'],
  'ci-pipeline': ['enterprise', 'feature', 'mvp', 'infra', 'workshop'],
  'deployment-pipeline': ['enterprise', 'feature', 'infra', 'security-patch', 'workshop'],
  'environment-provisioning': ['enterprise', 'feature', 'infra', 'workshop'],
  'deployment-execution': ['enterprise', 'feature', 'infra', 'security-patch', 'workshop'],
  'observability-setup': ['enterprise', 'feature', 'infra', 'workshop'],
  'incident-response': ['enterprise', 'feature', 'workshop'],
  'performance-validation': ['enterprise', 'feature', 'workshop'],
  'feedback-optimization': ['enterprise', 'feature', 'workshop'],
}

/** Stage ids a scope executes, in graph order. */
export function stagesForScope(scope) {
  return STAGES.filter(s => (SCOPE_STAGES[s.id] || []).includes(scope)).map(s => s.id)
}

/** Keyword-based scope detection from freeform intent (official patterns). */
export function detectScope(text) {
  const t = String(text || '').toLowerCase()
  if (/(fix|bug|broken)/.test(t)) return 'bugfix'
  if (/(refactor|clean up|simplify)/.test(t)) return 'refactor'
  if (/(infrastructure|deploy|infra)/.test(t)) return 'infra'
  if (/(security|cve|vulnerability|patch)/.test(t)) return 'security-patch'
  if (/(proof of concept|prototype|poc|spike)/.test(t)) return 'poc'
  if (/(mvp|minimum viable)/.test(t)) return 'mvp'
  if (/(workshop|lab|training)/.test(t)) return 'workshop'
  return 'feature'
}

/** Whether the audit shows a HUMAN_TURN after the stage's last approval gate opened (anti-autopilot).
 * Tolerates legacy line-format entries (e.g. "- 14:53:46 USER_INPUT ...") from older sessions. */
export function hasHumanTurnSince(auditLines, stage) {
  let awaiting = null
  let human = null
  for (const line of auditLines) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (e && e.eventType && e.timestamp) {
      if (e.eventType === 'STAGE_AWAITING_APPROVAL' && e.stage === stage) awaiting = e.timestamp
      if (e.eventType === 'HUMAN_TURN') human = e.timestamp
      continue
    }
    // legacy line format: "- HH:MM:SS EVENT ..."
    const m = String(line).match(/^- (\d{2}:\d{2}:\d{2}) (\S+)/)
    if (!m) continue
    const stamp = `${new Date().toISOString().slice(0, 10)}T${m[1]}.000Z`
    if (m[2] === 'STAGE_AWAITING_APPROVAL' && line.includes(stage)) awaiting = stamp
    if (m[2] === 'HUMAN_TURN' || m[2] === 'USER_INPUT') human = stamp
  }
  if (!human) return false
  if (!awaiting) return true
  return human > awaiting
}

/** Whether a stage carries an approval gate (all non-initialization, non-operation stages). */
export function hasGate(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  return !!s && s.phase !== 'initialization' && s.phase !== 'operation'
}

/** Next unfinished stage in the active scope after stageId. */
export function nextInScope(parsed, stageId) {
  const scope = parsed.fields['Scope'] || 'mvp'
  const execIds = stagesForScope(scope)
  const idx = stageOrder(stageId)
  if (idx < 0) return null
  for (let i = idx + 1; i < STAGES.length; i++) {
    const s = STAGES[i]
    if (!execIds.includes(s.id)) continue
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
  // M3: parked workflow — stale-by-progress guard: only emit parked while
  // Parked At Stage still equals Current Stage (official issue #367 semantics)
  const parkedAt = (parsed.fields['Parked At Stage'] || '').trim()
  const currentSlugNow = parsed.fields['Current Stage'] || ''
  if (parsed.fields['Parked'] && parkedAt.length > 0 && parkedAt === currentSlugNow) {
    return { kind: 'parked', message: `Workflow parked at "${parkedAt}". Resume with /aidlc resume.` }
  }
  const scope = parsed.fields['Scope'] || 'mvp'
  const execIds = stagesForScope(scope)
  let current = parsed.fields['Current Stage'] || null
  if (!current) {
    const first = STAGES.find(s => execIds.includes(s.id) && (!parsed.checkboxes[s.id] || parsed.checkboxes[s.id] === ' '))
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
    if (mark === '?') events.push({ event: 'GATE_APPROVED', fields: { stage } })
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
      patch['Lifecycle Phase'] = curStage.phase.toUpperCase()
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
      patch['Lifecycle Phase'] = curStage.phase.toUpperCase()
      events.push({ event: 'WORKFLOW_COMPLETED', fields: { scope: parsed.fields['Scope'] } })
    }
  } else {
    throw new Error(`unknown result ${result}`)
  }
  return { text: applyPatch(text, parsed, patch), events }
}

// ==== M3: classifyStateVersion — official version guard semantics ====

export function classifyStateVersion(text) {
  const m = String(text || '').match(/^- \*\*State Version\*\*: *(\S+)\s*$/m)
  if (!m) return { kind: 'missing', version: null, ok: false, message: 'state file has no State Version field (pre-v8 format?)' }
  const version = m[1]
  if (version === STATE_VERSION) return { kind: 'v8', version, ok: true, message: `state version ${version} matches engine` }
  const numeric = parseInt(version, 10)
  if (!Number.isNaN(numeric) && numeric < parseInt(STATE_VERSION, 10)) {
    return { kind: 'pre-v8', version, ok: false, message: `state version ${version} predates engine v${STATE_VERSION} — refuse to advance` }
  }
  return { kind: 'future', version, ok: false, message: `state version ${version} is newer than engine v${STATE_VERSION} — refuse to advance` }
}

// ==== M3: park / unpark — runtime-only fields in ## Runtime State ====

function insertRuntimeField(text, name, value) {
  const anchor = /^## Runtime State\s*$/m
  if (!anchor.test(text)) throw new Error('state has no ## Runtime State section')
  return text.replace(anchor, `## Runtime State\n- **${name}**: ${value}`)
}

function removeRuntimeField(text, name) {
  const re = new RegExp(`^- \\*\\*${name}\\*\\*: .*$\\n?`, 'm')
  return re.test(text) ? text.replace(re, '') : text
}

export function parkPatch(text, parsed, reason) {
  if ((parsed.fields['Status'] || 'Running') === 'Completed') throw new Error('cannot park a completed workflow')
  if (parsed.fields['Parked']) throw new Error('workflow already parked')
  const ts = new Date().toISOString()
  const stage = parsed.fields['Current Stage'] || 'state-init'
  let out = insertRuntimeField(text, 'Parked', ts)
  out = insertRuntimeField(out, 'Parked At Stage', stage)
  return { text: out, events: [{ event: 'WORKFLOW_PARKED', fields: { stage, reason: reason || '', timestamp: ts } }] }
}

export function unparkPatch(text, parsed) {
  const wasParked = !!parsed.fields['Parked']
  let out = removeRuntimeField(text, 'Parked')
  out = removeRuntimeField(out, 'Parked At Stage')
  const events = wasParked ? [{ event: 'WORKFLOW_UNPARKED', fields: {} }] : []
  return { text: out, events }
}

// ==== M3: jump — resolve (read-only) + execute (write) ====

function effectiveInScope(parsed, slug) {
  const scope = parsed.fields['Scope'] || 'mvp'
  return stagesForScope(scope).includes(slug)
}

export function jumpResolve(parsed, targetSlug) {
  const targetIdx = stageOrder(targetSlug)
  if (targetIdx < 0) return { valid: false, error: `unknown stage ${targetSlug}` }
  if (!effectiveInScope(parsed, targetSlug)) {
    return { valid: false, error: `stage ${targetSlug} is skipped for scope ${parsed.fields['Scope'] || 'mvp'}` }
  }
  const currentSlug = parsed.fields['Current Stage'] || 'state-init'
  const currentIdx = stageOrder(currentSlug)
  const direction = targetIdx > currentIdx ? 'forward' : targetIdx < currentIdx ? 'backward' : 'redo'
  const graph = STAGES
  const affected = []
  if (direction === 'forward') {
    for (let i = currentIdx + 1; i < targetIdx; i++) {
      if (effectiveInScope(parsed, graph[i].id)) affected.push(graph[i].id)
    }
  } else if (direction === 'backward') {
    for (let i = targetIdx; i < graph.length; i++) {
      if (effectiveInScope(parsed, graph[i].id)) affected.push(graph[i].id)
    }
  }
  const t = STAGES[targetIdx]
  return {
    valid: true,
    target_slug: targetSlug,
    target_phase: t.phase.toUpperCase(),
    target_number: t.number,
    current_slug: currentSlug,
    direction,
    affected_stages: affected,
  }
}

export function jumpExecute(text, parsed, targetSlug, direction) {
  const resolved = jumpResolve(parsed, targetSlug)
  if (!resolved.valid) throw new Error(resolved.error)
  const targetIdx = stageOrder(targetSlug)
  const targetStage = STAGES[targetIdx]
  const currentSlug = parsed.fields['Current Stage'] || 'state-init'
  const currentIdx = stageOrder(currentSlug)
  const IN_FLIGHT = ['-', '?', 'R', ' ']
  const RESETTABLE = ['x', '-', '?', 'R', 'S']
  const events = []
  const patch = { checkboxes: {} }

  if (direction === 'forward') {
    for (let i = currentIdx + 1; i < targetIdx; i++) {
      const slug = STAGES[i].id
      if (!effectiveInScope(parsed, slug)) continue
      const mark = parsed.checkboxes[slug]
      if (mark && IN_FLIGHT.includes(mark)) { patch.checkboxes[slug] = 'S'; events.push({ event: 'STAGE_SKIPPED', fields: { stage: slug, reason: 'jumped over (forward)' } }) }
    }
    if (currentSlug !== targetSlug) {
      const mark = parsed.checkboxes[currentSlug]
      if (mark && mark !== 'x' && mark !== 'S' && IN_FLIGHT.includes(mark)) { patch.checkboxes[currentSlug] = 'S'; events.push({ event: 'STAGE_SKIPPED', fields: { stage: currentSlug, reason: 'jumped away (forward)' } }) }
    }
  } else if (direction === 'backward') {
    for (let i = targetIdx; i < STAGES.length; i++) {
      const slug = STAGES[i].id
      if (!effectiveInScope(parsed, slug)) continue
      const mark = parsed.checkboxes[slug]
      if (mark && RESETTABLE.includes(mark)) patch.checkboxes[slug] = ' '
    }
  } else {
    patch.checkboxes[targetSlug] = ' '
  }

  patch.checkboxes[targetSlug] = '-'

  // phase boundary
  const currentStageForPhase = STAGES[currentIdx >= 0 ? currentIdx : 0]
  const crosses = currentStageForPhase && currentStageForPhase.phase !== targetStage.phase
  if (crosses && currentStageForPhase) {
    const phaseIdx = (p) => PHASES.findIndex(x => x.id === p)
    if (direction === 'forward') {
      patch.phases = { [phaseLabel(currentStageForPhase.phase)]: 'Verified' }
      events.push({ event: 'PHASE_COMPLETED', fields: { phase: currentStageForPhase.phase } })
      events.push({ event: 'PHASE_VERIFIED', fields: { phase: currentStageForPhase.phase } })
      for (let i = phaseIdx(currentStageForPhase.phase) + 1; i < phaseIdx(targetStage.phase); i++) {
        patch.phases = Object.assign({}, patch.phases, { [phaseLabel(PHASES[i].id)]: 'Skipped' })
      }
      patch.phases = Object.assign({}, patch.phases, { [phaseLabel(targetStage.phase)]: 'Active' })
      events.push({ event: 'PHASE_STARTED', fields: { phase: targetStage.phase } })
    } else {
      for (let i = phaseIdx(targetStage.phase) + 1; i < PHASES.length; i++) {
        const p = PHASES[i]
        const hasExecute = STAGES.some(s => s.phase === p.id && effectiveInScope(parsed, s.id))
        if (hasExecute) patch.phases = Object.assign({}, patch.phases, { [phaseLabel(p.id)]: 'Pending' })
      }
      patch.phases = Object.assign({}, patch.phases, { [phaseLabel(targetStage.phase)]: 'Active' })
    }
  }

  const next = nextInScope(parsed, targetSlug)
  const completedCount = Object.values(parsed.checkboxes).filter(m => m === 'x').length
  patch['Lifecycle Phase'] = targetStage.phase.toUpperCase()
  patch['Current Stage'] = targetSlug
  patch['Next Stage'] = next || 'none'
  patch['Status'] = 'Running'
  patch['In Progress'] = targetSlug
  patch['Next Action'] = `Execute ${targetStage.id}`
  patch['Completed'] = String(completedCount)
  events.push({ event: 'STAGE_JUMPED', fields: { stage: targetSlug, direction, from: currentSlug } })
  return { text: applyPatch(text, parsed, patch), events }
}

// ==== M3: doctor — state consistency diagnosis ====

const VALID_MARKS = [' ', '-', '?', 'R', 'x', 'S']

export function doctorReport(text, parsed, opts = {}) {
  const issues = []
  const f = parsed.fields
  const version = classifyStateVersion(text || '')
  if (!version.ok && version.kind !== 'missing') issues.push(version.message)
  for (const [slug, mark] of Object.entries(parsed.checkboxes)) {
    if (!VALID_MARKS.includes(mark)) issues.push(`checkbox ${slug} has illegal mark [${mark}]`)
    if (stageOrder(slug) < 0) issues.push(`checkbox ${slug} is not a known stage`)
  }
  const cur = f['Current Stage']
  if (cur && parsed.checkboxes[cur] === undefined) issues.push(`Current Stage ${cur} is not in the stage graph`)
  if (cur && parsed.checkboxes[cur] === 'x') issues.push(`Current Stage ${cur} is marked complete but still current`)
  const scope = f['Scope']
  if (scope && !SCOPES.includes(scope)) issues.push(`unknown scope ${scope}`)
  if (f['Status'] === 'Completed') {
    const unfinished = Object.entries(parsed.checkboxes).filter(([slug, m]) => effectiveInScope(parsed, slug) && (m === '-' || m === '?' || m === 'R' || m === ' '))
    if (unfinished.length) issues.push(`workflow Completed but ${unfinished.length} in-scope stages unfinished: ${unfinished.map(([s]) => s).join(', ')}`)
  }
  for (const phase of ['ideation', 'inception', 'construction']) {
    const missing = gateRequired(phase).filter(a => !(opts.artifacts && opts.artifacts[phase] && opts.artifacts[phase].includes(a)))
    if (missing.length && parsed.phases[phaseLabel(phase)] === 'Verified') {
      issues.push(`phase ${phase} marked Verified but gate artifacts missing: ${missing.join(', ')}`)
    }
  }
  return { ok: issues.length === 0, issues, version: version.kind }
}

// ==== M3: usage — official usage-ledger.json (aidlc/.aidlc-sessions/) ====

export function usageLedgerPath() { return 'aidlc/.aidlc-sessions/usage-ledger.json' }

export function emptyUsageLedger() {
  return { schemaVersion: 1, last_updated: new Date().toISOString(), totals: { in: 0, out: 0 }, byStage: {}, byModel: {} }
}

export function foldUsageLedger(ledger, { tokensIn, tokensOut, model, stage }) {
  const out = JSON.parse(JSON.stringify(ledger || emptyUsageLedger()))
  out.last_updated = new Date().toISOString()
  out.totals.in += tokensIn || 0
  out.totals.out += tokensOut || 0
  const st = stage || 'unknown'
  out.byStage[st] = out.byStage[st] || { in: 0, out: 0, calls: 0 }
  out.byStage[st].in += tokensIn || 0
  out.byStage[st].out += tokensOut || 0
  out.byStage[st].calls += 1
  const md = model || 'unknown'
  out.byModel[md] = out.byModel[md] || { in: 0, out: 0 }
  out.byModel[md].in += tokensIn || 0
  out.byModel[md].out += tokensOut || 0
  return out
}

// ==== M3: swarm — deterministic convergence referee (subset) ====

export function swarmPrepare(units, { batch = 4, concurrency = 4 } = {}) {
  if (!Array.isArray(units) || units.length === 0) return { valid: false, error: 'units must be a non-empty array' }
  if (batch < 1) return { valid: false, error: 'batch must be >= 1' }
  const batches = []
  for (let i = 0; i < units.length; i += batch) batches.push(units.slice(i, i + batch))
  return { valid: true, units, batch, concurrency, batches }
}

export function swarmCheck(unit, { green, tampered = false }) {
  const converged = !!green && !tampered
  return { unit, converged, reason: converged ? 'green' : green ? 'tampered' : 'red' }
}

export function swarmFinalize(claimed, checks, { requireReview = false, reviews = {} } = {}) {
  const merged = []
  const failed = []
  const reasons = {}
  for (const unit of claimed) {
    const c = checks[unit]
    if (c && c.converged && (!requireReview || reviews[unit])) { merged.push(unit); reasons[unit] = 're-verified' }
    else {
      failed.push(unit)
      reasons[unit] = c && !c.converged ? c.reason : requireReview && !reviews[unit] ? 'unreviewed' : 'missing-check'
    }
  }
  for (const unit of Object.keys(checks)) {
    if (!claimed.includes(unit)) { failed.push(unit); reasons[unit] = 'declined' }
  }
  return { merged, failed, reasons }
}

// ==== M3: reviewer — request/complete + 2-round cap ====

export function reviewPath(record, stage) {
  const s = STAGES.find(x => x.id === stage)
  return `${record}/${s ? s.phase : ''}/${stage}-review.md`
}

export function reviewTransition(text, parsed, { stage, action, verdict, notes, round = 1 }) {
  const idx = stageOrder(stage)
  if (idx < 0) throw new Error(`unknown stage ${stage}`)
  if (action === 'request') {
    return { events: [{ event: 'REVIEW_REQUESTED', fields: { stage } }], path: reviewPath('', stage) }
  }
  if (action === 'complete') {
    if (round > 2) return { events: [{ event: 'REVIEW_FREEZE_BLOCKED', fields: { stage, round } }], blocked: true, message: `review round ${round} exceeds the 2-round cap` }
    const events = [{ event: 'REVIEW_COMPLETED', fields: { stage, verdict: verdict || 'approved', round } }]
    if (verdict === 'changes') events.push({ event: 'REVIEW_CLASS_CHANGED', fields: { stage, class: notes && notes.toLowerCase().includes('major') ? 'major' : 'minor' } })
    return { events, path: reviewPath('', stage), approved: verdict !== 'changes' }
  }
  throw new Error(`unknown review action ${action} (request|complete)`)
}

// ==== M3: worktree — command builder ====

export function worktreeCmd(action, opts = {}) {
  const repo = opts.repo || '.'
  const branch = opts.branch || `bolt/${opts.name || 'work'}`
  const path = opts.path || `.worktrees/${opts.name || 'work'}`
  switch (action) {
    case 'list': return `git -C ${repo} worktree list`
    case 'status': return `git -C ${repo} status --porcelain`
    case 'create': return `git -C ${repo} worktree add ${path} -b ${branch}`
    case 'merge': return `git -C ${repo} merge --no-ff ${branch} && git -C ${repo} worktree remove ${path}`
    case 'discard': return `git -C ${repo} worktree remove --force ${path} && git -C ${repo} branch -D ${branch}`
    default: throw new Error(`unknown worktree action ${action}`)
  }
}

export function worktreeEvent(action) {
  if (action === 'create') return 'WORKTREE_CREATED'
  if (action === 'merge') return 'WORKTREE_MERGED'
  if (action === 'discard') return 'WORKTREE_DISCARDED'
  return null
}

// ==== M4a: intents registry — official uuidv7 + slugify + intents.json ====

export function uuidv7() {
  const rnd = () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0')
  const hex = (rnd() + rnd() + rnd() + rnd()).slice(0, 32)
  const ms = Date.now()
  const tsHex = ms.toString(16).padStart(12, '0').slice(-12)
  const body = `${tsHex}7${hex.slice(13)}`
  return `${body.slice(0, 8)}-${body.slice(8, 12)}-${body.slice(12, 16)}-${body.slice(16, 20)}-${body.slice(20, 32)}`
}

export function idSuffix(uuid, length = 8) {
  return uuid.replace(/-/g, '').slice(-length)
}

export function slugify(text, maxLength = 48) {
  let s = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '')
  if (!/^[a-z]/.test(s)) s = `intent-${s}`.replace(/-+$/g, '')
  if (s.length === 0) s = 'intent'
  return s
}

export function intentsRegistryPath(space) { return `aidlc/spaces/${space}/intents.json` }

export function intentDirName(label, uuid) {
  // official SPIKE layout: <YYMMDD>-<short-label>; uuid kept in the registry row
  const d = new Date()
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear().toString().slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${slugify(label)}`
}

export function appendIntentEntry(list, { slug, scope, label }) {
  const uuid = uuidv7()
  const entry = { uuid, slug, dirName: intentDirName(label || slug, uuid), scope: scope || 'mvp', repos: [], status: 'running' }
  return { list: (list || []).concat([entry]), entry }
}

export function parseIntentsRegistry(text) {
  try { return JSON.parse(text || '[]') } catch (e) { return [] }
}

// ==== M4b: stage frontmatter compile (Variant A3, lite) ====

export function parseStageFrontmatter(md) {
  const m = String(md || '').match(/^---\n([\s\S]*?)\n---/)
  if (!m) return null
  const fields = {}
  const lines = m[1].split('\n')
  let listKey = null
  for (const line of lines) {
    const listItem = line.match(/^  - (.+)$/)
    if (listItem && listKey) {
      fields[listKey].push(listItem[1].trim())
      continue
    }
    listKey = null
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (!kv) continue
    const key = kv[1]
    const val = kv[2]
    if (val === '') {
      listKey = key
      fields[key] = []
    } else if (val.startsWith('[')) {
      fields[key] = val.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean)
    } else if (val === 'true' || val === 'false') {
      fields[key] = val === 'true'
    } else {
      fields[key] = val
    }
  }
  return fields
}

export function compileStageGraph(frontmatters) {
  const out = []
  for (const [slug, fm] of Object.entries(frontmatters)) {
    if (!fm || fm.slug !== slug) continue
    out.push({
      slug,
      number: fm.number || '',
      phase: fm.phase || '',
      execution: fm.execution || 'CONDITIONAL',
      mode: fm.mode || 'inline',
      lead_agent: fm.lead_agent || 'aidlc-product-agent',
      produces: fm.produces || [],
      sensors: fm.sensors || [],
      scopes: fm.scopes || [],
    })
  }
  return out.sort((a, b) => stageOrder(a.slug) - stageOrder(b.slug))
}

export function validateGraphAgainstStatic(graph) {
  const issues = []
  for (const g of graph) {
    const s = STAGES.find(x => x.id === g.slug)
    if (!s) { issues.push(`graph has unknown stage ${g.slug}`); continue }
    if (s.phase !== g.phase) issues.push(`${g.slug}: phase mismatch (static ${s.phase} vs frontmatter ${g.phase})`)
    // number is derived from phase order by the official compile pipeline, not
    // stored in frontmatter — only flag when frontmatter explicitly disagrees
    if (g.number && s.number !== g.number) issues.push(`${g.slug}: number mismatch (static ${s.number} vs frontmatter ${g.number})`)
    const staticProduces = ARTIFACT_REGISTRY[g.slug] || []
    const fmProduces = g.produces || []
    const missing = staticProduces.filter(p => !fmProduces.includes(p))
    if (missing.length) issues.push(`${g.slug}: static registry produces not in frontmatter: ${missing.join(', ')}`)
    const extra = fmProduces.filter(p => !staticProduces.includes(p))
    if (extra.length) issues.push(`${g.slug}: frontmatter produces not in static registry: ${extra.join(', ')}`)
  }
  return { ok: issues.length === 0, issues }
}

// ==== M4c: personas + tiers ====

export const PERSONAS = [
  { id: 'aidlc-orchestrator', name: 'Orchestrator', tier: 'templated', domain: 'engine' },
  { id: 'aidlc-product-agent', name: 'Product Agent', tier: 'judgment', domain: 'product' },
  { id: 'aidlc-product-lead-agent', name: 'Product Lead', tier: 'balanced', domain: 'product-lead' },
  { id: 'aidlc-architect-agent', name: 'Architect', tier: 'judgment', domain: 'architecture' },
  { id: 'aidlc-architecture-reviewer-agent', name: 'Architecture Reviewer', tier: 'balanced', domain: 'architecture-review' },
  { id: 'aidlc-design-agent', name: 'Design Agent', tier: 'judgment', domain: 'design' },
  { id: 'aidlc-developer-agent', name: 'Developer', tier: 'judgment', domain: 'development' },
  { id: 'aidlc-quality-agent', name: 'Quality Agent', tier: 'judgment', domain: 'quality' },
  { id: 'aidlc-devsecops-agent', name: 'DevSecOps', tier: 'judgment', domain: 'security' },
  { id: 'aidlc-delivery-agent', name: 'Delivery Agent', tier: 'templated', domain: 'delivery' },
  { id: 'aidlc-compliance-agent', name: 'Compliance', tier: 'judgment', domain: 'compliance' },
  { id: 'aidlc-aws-platform-agent', name: 'AWS Platform', tier: 'judgment', domain: 'platform' },
  { id: 'aidlc-pipeline-deploy-agent', name: 'Pipeline Deploy', tier: 'templated', domain: 'deployment' },
  { id: 'aidlc-operations-agent', name: 'Operations', tier: 'templated', domain: 'operations' },
  { id: 'aidlc-composer-agent', name: 'Composer', tier: 'judgment', domain: 'composition' },
]

export function personaForStage(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  const map = {
    'workspace-scaffold': 'aidlc-orchestrator', 'workspace-detection': 'aidlc-orchestrator', 'state-init': 'aidlc-orchestrator',
    'intent-capture': 'aidlc-product-agent', 'market-research': 'aidlc-product-agent', 'feasibility': 'aidlc-product-agent',
    'scope-definition': 'aidlc-product-agent', 'team-formation': 'aidlc-product-agent', 'rough-mockups': 'aidlc-design-agent',
    'approval-handoff': 'aidlc-product-lead-agent', 'reverse-engineering': 'aidlc-architect-agent',
    'practices-discovery': 'aidlc-delivery-agent', 'requirements-analysis': 'aidlc-product-agent',
    'user-stories': 'aidlc-product-agent', 'refined-mockups': 'aidlc-design-agent', 'domain-design': 'aidlc-architect-agent',
    'units-generation': 'aidlc-architect-agent', 'contract-design': 'aidlc-architect-agent',
    'delivery-planning': 'aidlc-delivery-agent', 'functional-design': 'aidlc-developer-agent',
    'nfr-requirements': 'aidlc-devsecops-agent', 'nfr-design': 'aidlc-architect-agent',
    'infrastructure-design': 'aidlc-aws-platform-agent', 'code-generation': 'aidlc-developer-agent',
    'build-and-test': 'aidlc-quality-agent', 'ci-pipeline': 'aidlc-pipeline-deploy-agent',
    'deployment-pipeline': 'aidlc-pipeline-deploy-agent', 'environment-provisioning': 'aidlc-aws-platform-agent',
    'deployment-execution': 'aidlc-pipeline-deploy-agent', 'observability-setup': 'aidlc-operations-agent',
    'incident-response': 'aidlc-operations-agent', 'performance-validation': 'aidlc-quality-agent',
    'feedback-optimization': 'aidlc-operations-agent',
  }
  const personaId = (s && map[s.id]) || 'aidlc-product-agent'
  return PERSONAS.find(p => p.id === personaId) || null
}

// ==== M4d: traceability sensor (official subset) ====

export function traceabilityCheck(jsonText) {
  let obj = null
  try { obj = JSON.parse(String(jsonText || '')) } catch (e) { return { pass: false, reason: 'invalid json', gaps: [], orphans: [], invalid: [], missing: [] } }
  if (!obj || typeof obj !== 'object') return { pass: false, reason: 'not an object', gaps: [], orphans: [], invalid: [], missing: [] }
  const upstream = Array.isArray(obj.upstream_ids) ? obj.upstream_ids : []
  const coverage = Array.isArray(obj.coverage) ? obj.coverage : []
  const reverse = Array.isArray(obj.reverse) ? obj.reverse : []
  const VALID_STATUS = ['OK', 'GAP', 'ORPHAN', 'Deferred', 'N/A']
  const gaps = [], orphans = [], invalid = [], missing = []
  if (coverage.length === 0) return { pass: false, reason: 'no coverage entries', gaps, orphans, invalid, missing }
  for (const entry of coverage) {
    if (!entry || typeof entry.id !== 'string' || !entry.id) { invalid.push(String(entry && entry.id || '(missing id)')); continue }
    if (!VALID_STATUS.includes(entry.status)) { invalid.push(`${entry.id}:${entry.status}`); continue }
    if (entry.status === 'GAP' || entry.status === 'ORPHAN') gaps.push(entry.id)
    if (entry.status === 'ORPHAN') orphans.push(entry.id)
    if (!upstream.includes(entry.id) && entry.status !== 'ORPHAN' && entry.status !== 'N/A') missing.push(entry.id)
  }
  for (const id of upstream) {
    if (!coverage.some(c => c.id === id)) orphans.push(id)
  }
  const pass = gaps.length === 0 && orphans.length === 0 && invalid.length === 0 && missing.length === 0
  return { pass, reason: pass ? 'clean' : `${gaps.length} gaps, ${orphans.length} orphans, ${invalid.length} invalid, ${missing.length} missing`, gaps, orphans, invalid, missing }
}

// ==== M4e: reviewer freshness — REVIEW_COMPLETED after latest STAGE_STARTED ====

export function hasFreshReview(auditLines, stage) {
  let started = null
  let reviewed = null
  for (const line of auditLines) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (e && e.eventType && e.timestamp) {
      if (e.eventType === 'STAGE_STARTED' && e.stage === stage) started = e.timestamp
      if (e.eventType === 'REVIEW_COMPLETED' && e.stage === stage) reviewed = e.timestamp
      continue
    }
    const m = String(line).match(/^- (\d{2}:\d{2}:\d{2}) (\S+)/)
    if (!m) continue
    const stamp = `${new Date().toISOString().slice(0, 10)}T${m[1]}.000Z`
    if (m[2] === 'STAGE_STARTED' && line.includes(stage)) started = stamp
    if (m[2] === 'REVIEW_COMPLETED' && line.includes(stage)) reviewed = stamp
  }
  if (!reviewed) return false
  if (!started) return true
  return reviewed >= started
}

// ==== M4f: bolt stage selection — construction stages per bolt ====

export function boltStages(boltPlanText, boltNo) {
  const text = String(boltPlanText || '')
  // bolt-plan frontmatter or section: bolts: [{no, stages: [3.1,...]}]
  const m = text.match(/bolt[s]?:?\s*\[?([\s\S]*?)\]?\s*(\n---|\n##|\n#|$)/)
  const out = []
  if (m) {
    const seg = m[1]
    const blocks = Array.from(seg.matchAll(/\{([^{}]*)\}/g)).map(b => b[1])
    for (const b of blocks) {
      const noM = b.match(/no:\s*(\d+)/)
      const stagesM = b.match(/stages:\s*\[([^\]]*)\]/)
      if (noM && stagesM && parseInt(noM[1], 10) === boltNo) {
        out.push(...stagesM[1].split(',').map(s => s.trim()).filter(Boolean))
      }
    }
  }
  if (out.length === 0) {
    // fallback: official default — construction stages 3.1-3.7 round-robin by bolt
    const construction = STAGES.filter(s => s.phase === 'construction').map(s => s.number)
    const idx = (boltNo - 1) % Math.max(construction.length, 1)
    out.push(construction[idx])
  }
  return out.map(n => { const s = STAGES.find(x => x.number === n); return s ? s.id : n })
}

// ==== M5a: full frontmatter compile — consumes/requires_stage/sensors + grid ====

export function compileStageGraphFull(frontmatters) {
  const out = []
  for (const [slug, fm] of Object.entries(frontmatters)) {
    if (!fm || fm.slug !== slug) continue
    out.push({
      slug,
      number: fm.number || '',
      name: fm.name || slug,
      phase: fm.phase || '',
      execution: fm.execution || 'CONDITIONAL',
      condition: fm.condition || '',
      mode: fm.mode || 'inline',
      lead_agent: fm.lead_agent || 'aidlc-product-agent',
      support_agents: fm.support_agents || [],
      produces: fm.produces || [],
      consumes: fm.consumes || [],
      requires_stage: fm.requires_stage || [],
      sensors: fm.sensors || [],
      scopes: fm.scopes || [],
      reviewer: fm.reviewer || '',
      reviewer_max_iterations: fm.reviewer_max_iterations || 2,
      review_class: fm.review_class || 'advisory',
    })
  }
  return out.sort((a, b) => stageOrder(a.slug) - stageOrder(b.slug))
}

export function graphJsonPath() { return 'aidlc/tools/data/stage-graph.json' }

export function validateGrid(graph) {
  const issues = []
  for (const g of graph) {
    const scopes = g.scopes || []
    for (const scope of SCOPES) {
      const staticHas = (SCOPE_STAGES[g.slug] || []).includes(scope)
      const fmHas = scopes.includes(scope)
      if (staticHas && !fmHas) issues.push(`${g.slug}: static grid EXECUTEs scope ${scope} but frontmatter omits it`)
      if (!staticHas && fmHas) issues.push(`${g.slug}: frontmatter declares scope ${scope} but static grid skips it`)
    }
  }
  return { ok: issues.length === 0, issues }
}

// ==== M5b: depth / test-strategy / review config ====

export const DEPTHS = ['minimal', 'standard', 'comprehensive']
export const TEST_STRATEGIES = ['minimal', 'standard', 'comprehensive']
export const CONFIG_KEYS = ['depth', 'test-strategy', 'review']

export function configValid(key, value) {
  if (key === 'depth') return DEPTHS.includes(String(value).toLowerCase())
  if (key === 'test-strategy') return TEST_STRATEGIES.includes(String(value).toLowerCase())
  if (key === 'review') return ['true', 'false'].includes(String(value).toLowerCase())
  return false
}

export function configPatch(key, value) {
  if (!CONFIG_KEYS.includes(key)) throw new Error(`unknown config key ${key} (depth|test-strategy|review)`)
  const v = key === 'review' ? String(value).toLowerCase() : String(value).toLowerCase()
  const field = key === 'depth' ? 'Depth' : key === 'test-strategy' ? 'Test Strategy' : 'Review Required'
  return { [field]: v === 'true' ? 'true' : v === 'false' ? 'false' : v }
}

// ==== M5d: additional sensors — linter / upstream-coverage / claim-sources ====

export function lintCheck(text) {
  const issues = []
  const headings = Array.from(String(text || '').matchAll(/^#{1,4} (.+)$/gm)).map(m => m[1])
  if (headings.length === 0) issues.push('no headings found')
  const badNames = Array.from(String(text || '').matchAll(/([A-Z][a-z]+[A-Z]\w*)/g)).map(m => m[1])
  if (badNames.length) issues.push(`camelCase identifiers should be kebab-case: ${badNames.slice(0, 5).join(', ')}`)
  const trailing = String(text || '').match(/[ \t]+$/m)
  if (trailing) issues.push('trailing whitespace')
  return { pass: issues.length === 0, issues }
}

export function upstreamCoverageCheck(jsonText) {
  let obj = null
  try { obj = JSON.parse(String(jsonText || '')) } catch (e) { return { pass: false, coverage: 0, reason: 'invalid json' } }
  const upstream = Array.isArray(obj.upstream_ids) ? obj.upstream_ids : []
  const coverage = Array.isArray(obj.coverage) ? obj.coverage : []
  if (upstream.length === 0) return { pass: true, coverage: 1, reason: 'no upstream requirements' }
  const covered = upstream.filter(id => coverage.some(c => c.id === id && c.status === 'OK')).length
  const ratio = covered / upstream.length
  return { pass: ratio >= 0.8, coverage: ratio, reason: `${covered}/${upstream.length} upstream OK` }
}

export function claimsCheck(claims, produces) {
  const issues = []
  for (const [claim, files] of Object.entries(claims || {})) {
    for (const f of Array.isArray(files) ? files : []) {
      if (!produces.includes(f)) issues.push(`${claim} claimed ${f} which is not a declared produce`)
    }
  }
  const produced = produces.length
  const claimed = new Set(Object.values(claims || {}).flat())
  const unclaimed = produces.filter(p => !claimed.has(p))
  if (unclaimed.length) issues.push(`produces without claims: ${unclaimed.join(', ')}`)
  return { pass: issues.length === 0, issues, produced, claimed: claimed.size }
}

// ==== M5e: audit query layer ====

export function auditStats(lines) {
  const byEvent = {}
  const byStage = {}
  for (const line of lines || []) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (!e || !e.eventType) continue
    byEvent[e.eventType] = (byEvent[e.eventType] || 0) + 1
    if (e.stage) byStage[e.stage] = (byStage[e.stage] || 0) + 1
  }
  return { byEvent, byStage, total: (lines || []).length }
}

// ==== M5g: intents status ====

export function markIntentCompleted(list, dirName) {
  return (list || []).map(e => e.dirName === dirName ? Object.assign({}, e, { status: 'completed' }) : e)
}

export function intentStatus(list, dirName) {
  const e = (list || []).find(x => x.dirName === dirName)
  return e ? e.status : null
}

// ==== M6a: state-transition-guard — explicit legal-transition check ====

export function transitionGuard(mark, action) {
  const legal = {
    'awaiting-approval': ['-'],
    completed: ['-', '?', 'R'],
    rejected: ['?'],
    revised: ['R'],
    skipped: ['-', 'R'],
  }
  const allowed = legal[action] || []
  return { ok: allowed.includes(mark), allowed, action }
}

// ==== M6c: sensor routing for artifacts ====

export function sensorForArtifact(artifact) {
  if (artifact === 'traceability.json') return 'traceability'
  if (artifact === 'requirements' || artifact === 'unit-of-work' || artifact === 'unit-of-work-dependency' || artifact === 'intent-statement' || artifact === 'scope-document' || artifact === 'initiative-brief' || artifact === 'bolt-plan' || artifact === 'test-results' || artifact === 'quality-report') return 'required-sections'
  return null
}

// ==== M6e: review-freeze check — REVIEW_FREEZE_BLOCKED without a later REVIEW_COMPLETED ====

export function reviewFreezeCheck(auditLines, stage) {
  let freeze = null
  let completed = null
  for (const line of auditLines) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (e && e.eventType && e.timestamp) {
      if (e.eventType === 'REVIEW_FREEZE_BLOCKED' && e.stage === stage) freeze = e.timestamp
      if (e.eventType === 'REVIEW_COMPLETED' && e.stage === stage) completed = e.timestamp
    }
  }
  if (!freeze) return { frozen: false }
  return { frozen: !completed || completed <= freeze, freezeAt: freeze }
}

// ==== M6f: plan-approval-guard — code-generation needs an approved plan ====

export function planApprovalRequired(stage) {
  return stage === 'code-generation'
}

export function planApproved(auditLines, stage) {
  let blocked = null
  let approved = null
  for (const line of auditLines) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (e && e.eventType && e.timestamp) {
      if (e.eventType === 'PLAN_APPROVAL_BLOCKED' && e.stage === stage) blocked = e.timestamp
      if (e.eventType === 'DECISION_RECORDED' && e.stage === stage) approved = e.timestamp
    }
  }
  // Official plan-approval-guard semantics: code-generation must not proceed
  // before the plan is written and approved — an explicit approval (DECISION_RECORDED)
  // is always required, and when the guard already blocked once, the approval must
  // come after that block.
  if (!approved) return false
  if (!blocked) return true
  return approved > blocked
}

// ==== M6i: deliver-stage-rules — memory rule layers (superseded by M7d 5-layer version below) ====

// ==== M6j: graph drift check — persisted graph vs current static tables ====

export function graphDriftCheck(graphJson, parsed) {
  const issues = []
  let graph = null
  try { graph = JSON.parse(graphJson) } catch (e) { return { ok: false, issues: ['stage-graph.json is not valid JSON'] } }
  if (!Array.isArray(graph)) return { ok: false, issues: ['stage-graph.json is not an array'] }
  const graphStages = graph.map(g => g.slug)
  const staticIds = STAGES.map(s => s.id)
  const missing = staticIds.filter(id => !graphStages.includes(id))
  if (missing.length) issues.push(`static stages missing from graph: ${missing.join(', ')}`)
  const extra = graphStages.filter(id => !staticIds.includes(id))
  if (extra.length) issues.push(`graph has unknown stages: ${extra.join(', ')}`)
  for (const g of graph) {
    const s = STAGES.find(x => x.id === g.slug)
    if (s && s.phase !== g.phase) issues.push(`${g.slug}: phase mismatch (static ${s.phase} vs graph ${g.phase})`)
  }
  return { ok: issues.length === 0, issues, stages: graph.length }
}

// ==== M7a: ARS compose — deterministic ARS arithmetic (official ars-priors) ====

const ARS_COMPONENTS = ['iae', 'csu', 've', 'r', 'ua']

/** Official ars-priors.json (schemaVersion 1) — weights, bands, EV thresholds, per-stage cost priors. */
const ARS_PRIORS = {
  weights: { iae: 0.2, csu: 0.3, ve: 0.25, r: 0.15, ua: 0.1 },
  componentInfo: {
    iae: 'Intent Ambiguity', csu: 'Codebase Structural Uncertainty', ve: 'Verification Entropy',
    r: 'Risk / Blast Radius', ua: 'Unresolved Assumptions',
  },
  componentBands: { lowMax: 0.3, medMax: 0.7 },
  compositeBands: [
    { min: 0, max: 20, label: 'Near-direct', shape: 'Near-direct implementation' },
    { min: 21, max: 40, label: 'Focused', shape: 'Focused workflow' },
    { min: 41, max: 60, label: 'Standard', shape: 'Standard workflow' },
    { min: 61, max: 80, label: 'Comprehensive', shape: 'Comprehensive workflow' },
    { min: 81, max: 100, label: 'Full ceremony', shape: 'Full ceremony' },
  ],
  evThresholds: { '1': 0, '2': 0.2, '3': 0.3, '4': 0.4, '5': 0.5 },
  stages: {
    'workspace-scaffold': { targets: [], cost: null, role: 'initialization' },
    'workspace-detection': { targets: [], cost: null, role: 'initialization' },
    'state-init': { targets: [], cost: null, role: 'initialization' },
    'intent-capture': { targets: ['iae', 'ua'], cost: 1 },
    'market-research': { targets: ['iae'], cost: 2 },
    'feasibility': { targets: ['csu', 'r', 'ua'], cost: 3 },
    'scope-definition': { targets: ['iae', 'ua'], cost: 1 },
    'team-formation': { targets: ['ua'], cost: 2 },
    'rough-mockups': { targets: ['iae', 'ua'], cost: 2 },
    'approval-handoff': { targets: [], cost: 1, role: 'phase-gate' },
    'reverse-engineering': { targets: ['csu'], cost: 4, projectTypes: ['brownfield'] },
    'practices-discovery': { targets: ['ve'], cost: 2 },
    'requirements-analysis': { targets: ['iae', 'ua'], cost: 3 },
    'user-stories': { targets: ['iae'], cost: 3 },
    'refined-mockups': { targets: ['iae'], cost: 3 },
    'domain-design': { targets: ['csu', 'r'], cost: 4 },
    'units-generation': { targets: [], cost: 3, role: 'structural' },
    'contract-design': { targets: [], cost: 4, role: 'structural' },
    'delivery-planning': { targets: [], cost: 3, role: 'structural' },
    'functional-design': { targets: ['csu'], cost: 4 },
    'nfr-requirements': { targets: ['ve', 'r'], cost: 4 },
    'nfr-design': { targets: ['ve', 'r'], cost: 4 },
    'infrastructure-design': { targets: ['csu', 'r'], cost: 4 },
    'code-generation': { targets: [], cost: 5, role: 'core' },
    'build-and-test': { targets: ['ve'], cost: 4, role: 'core' },
    'ci-pipeline': { targets: ['ve'], cost: 3 },
    'deployment-pipeline': { targets: ['r'], cost: 5 },
    'environment-provisioning': { targets: ['r'], cost: 5 },
    'deployment-execution': { targets: ['r'], cost: 5 },
    'observability-setup': { targets: ['ve'], cost: 5 },
    'incident-response': { targets: ['r'], cost: null },
    'performance-validation': { targets: ['ve', 'r'], cost: 5 },
    'feedback-optimization': { targets: ['ve'], cost: null },
  },
}

/** Component band: LOW < 0.3, MED < 0.7, else HIGH. */
export function arsBand(v) {
  return v < ARS_PRIORS.componentBands.lowMax ? 'LOW' : v < ARS_PRIORS.componentBands.medMax ? 'MED' : 'HIGH'
}

/**
 * Official computeArs: weighted composite (0-100) + band label, then the
 * per-stage EV screen against the cost-prior table with phase-gate folding and
 * COMPLETED override. Pure; throws on out-of-range or >2-decimal scores.
 */
export function computeArs(scores, opts = {}) {
  for (const c of ARS_COMPONENTS) {
    const v = scores[c]
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1) {
      throw new Error(`--${c} must be a number in [0.00, 1.00] (got ${String(v)}).`)
    }
    if (Number(v.toFixed(2)) !== v) {
      throw new Error(`--${c} must have at most two decimals (got ${String(v)}).`)
    }
  }
  const completedSet = new Set(opts.completed || [])
  const projectType = opts.projectType
  const components = {}
  for (const c of ARS_COMPONENTS) {
    components[c] = { name: ARS_PRIORS.componentInfo[c], score: scores[c], band: arsBand(scores[c]) }
  }
  const raw = 100 * ARS_COMPONENTS.reduce((acc, c) => acc + ARS_PRIORS.weights[c] * scores[c], 0)
  const total = Math.round(raw)
  const compositeBand = ARS_PRIORS.compositeBands.find(b => total >= b.min && total <= b.max)
  if (!compositeBand) throw new Error(`composite ${total} falls outside the compositeBands coverage.`)

  const decisionOf = new Map()
  const deferred = []
  for (const s of STAGES) {
    const p = ARS_PRIORS.stages[s.id]
    if (completedSet.has(s.id)) {
      decisionOf.set(s.id, 'COMPLETED')
    } else if (projectType && p && p.projectTypes && !p.projectTypes.includes(projectType)) {
      decisionOf.set(s.id, 'SKIP')
    } else if (p && p.role === 'phase-gate') {
      deferred.push(s)
    } else if (p && (p.role === 'initialization' || p.role === 'core')) {
      decisionOf.set(s.id, 'EXECUTE')
    } else if (!p || p.role === 'structural' || p.cost === null) {
      decisionOf.set(s.id, 'SKIP')
    } else {
      const maxTarget = p.targets.length > 0 ? Math.max(...p.targets.map(t => scores[t])) : 0
      const threshold = ARS_PRIORS.evThresholds[String(p.cost)]
      decisionOf.set(s.id, maxTarget > threshold ? 'EXECUTE' : 'SKIP')
    }
  }
  // phase-gate executes iff any OTHER stage in its phase does
  for (const s of deferred) {
    const phaseActive = STAGES.some(o => o.phase === s.phase && o.id !== s.id && decisionOf.get(o.id) !== 'SKIP')
    decisionOf.set(s.id, phaseActive ? 'EXECUTE' : 'SKIP')
  }

  const grid = STAGES.map(s => {
    const p = ARS_PRIORS.stages[s.id]
    const decision = decisionOf.get(s.id)
    let maxTargetScore = null
    let threshold = null
    if (p && p.targets.length > 0 && decision !== 'COMPLETED' && decision !== 'EXECUTE' && decision !== 'SKIP') {
      // unreachable for mechanical rows; kept for shape parity
    }
    if (decision === 'EXECUTE' && p && p.targets.length > 0 && p.cost !== null && !p.role) {
      maxTargetScore = Math.max(...p.targets.map(t => scores[t]))
      threshold = ARS_PRIORS.evThresholds[String(p.cost)]
    }
    return {
      stage: s.id, number: s.number, decision,
      targets: (p && p.targets) || [], cost: (p && p.cost) || null,
      maxTargetScore, threshold,
    }
  })
  const execute = grid.filter(g => g.decision !== 'SKIP').length
  const skip = grid.filter(g => g.decision === 'SKIP').length
  return {
    components, total, composite_band: compositeBand.label,
    composite_band_shape: compositeBand.shape,
    summary: `${execute} stages EXECUTE / ${skip} SKIP`,
    grid,
  }
}

/** Rebuild the pending-stage suffix lines (recompose): EXECUTE stays pending [ ], SKIP becomes [S]. */
export function recomposeText(text, parsed, decisions) {
  let out = text
  for (const [slug, decision] of Object.entries(decisions || {})) {
    const mark = parsed.checkboxes[slug]
    if (mark !== ' ' && mark !== undefined && mark !== '') continue // only pending stages flip
    const line = decision === 'SKIP' ? `- [S] ${slug} — SKIP: recomposed` : `- [ ] ${slug} — EXECUTE`
    const re = new RegExp(`^- \\[.\\] ${slug} — (.*)$`, 'm')
    if (re.test(out)) out = out.replace(re, line)
  }
  return out
}

// ==== M7b: Bolt state machine — walking-skeleton / halt / Merge-Held / release ====

/** Halt-and-ask coordination: set Merge-Held:true (runtime-only, no audit — official). */
export function boltHoldPatch(text, parsed, slug) {
  if (parsed.fields['Merge-Held'] === 'true') return { text, events: [], already: true }
  if (parsed.fields['Merge-Held'] !== undefined) {
    return { text: applyPatch(text, parsed, { 'Merge-Held': 'true' }), events: [] }
  }
  return { text: insertRuntimeField(text, 'Merge-Held', 'true'), events: [] }
}

/** Clear Merge-Held (idempotent). */
export function boltReleasePatch(text, parsed) {
  if (parsed.fields['Merge-Held'] === undefined) return { text, events: [], already: true }
  return { text: removeRuntimeField(text, 'Merge-Held'), events: [] }
}

/** Bolt coordination status summary (walking-skeleton flag / Merge-Held / ladder). */
export function boltStatus(parsed, opts = {}) {
  return {
    bolt: opts.bolt || 'bolt-1',
    walking_skeleton: opts.walkingSkeleton === true,
    merge_held: parsed.fields['Merge-Held'] === 'true',
    autonomy: parsed.fields['Construction Autonomy Mode'] || 'unset',
  }
}

// ==== M7c: mob / pipeline parallel execution — contribution files ====

/** <record>/<phase>/<stage>-mob/<role>.md */
export function mobContributionPath(record, stageId, role) {
  const s = STAGES.find(x => x.id === stageId)
  return `${record}/${s ? s.phase : ''}/${stageId}-mob/${role}.md`
}

/** Deterministic merge of role contributions into one artifact body. */
export function mobMergeContributions(contributions) {
  return (contributions || [])
    .map(c => `## ${c.role}\n\n${String(c.text || '').trim()}\n`)
    .join('\n')
}

// ==== M7f: worktree verify — audit backstop (official aidlc-worktree verify) ====

const VALID_WORKTREE_EVENTS = ['WORKTREE_CREATED', 'WORKTREE_MERGED', 'WORKTREE_DISCARDED']

export function worktreeVerify(auditLines, event, slug, maxAgeSeconds = 60) {
  if (!VALID_WORKTREE_EVENTS.includes(event)) {
    return { verified: false, event, slug, reason: `invalid event ${event}` }
  }
  let match = null
  for (const line of auditLines || []) {
    let e = null
    try { e = JSON.parse(line) } catch (err) { e = null }
    if (!e || e.eventType !== event || !e.timestamp) continue
    const name = e.name || (e.fields && e.fields.name) || ''
    if (!slug || name === slug) match = e
  }
  if (!match) return { verified: false, event, slug, reason: 'absent' }
  const ageMs = Date.now() - new Date(match.timestamp).getTime()
  if (ageMs > maxAgeSeconds * 1000) {
    return { verified: false, event, slug, reason: `stale (last seen ${match.timestamp})` }
  }
  return { verified: true, event, slug, timestamp: match.timestamp }
}

// ==== M7d: rulesForStage stage layer (5-layer strict-additive) ====

export function rulesForStage(memoryFiles, stage) {
  // memoryFiles: { org, team, project, phase, stage } text contents (best-effort)
  const rules = []
  const layers = ['org', 'team', 'project', 'phase', 'stage']
  for (const layer of layers) {
    const text = (memoryFiles && memoryFiles[layer]) || ''
    for (const line of text.split('\n')) {
      const m = line.match(/^[-*] (.+)$/)
      if (m) rules.push(`${layer}: ${m[1].trim()}`)
    }
  }
  return rules
}

// ==== M8a: G23 plugin manifest — official plugin dir -> DSH preset snippet ====

export function parsePluginManifest(md) {
  const m = String(md || '').match(/^---\n([\s\S]*?)\n---/)
  if (!m) return { ok: false, error: 'no frontmatter block' }
  const fields = {}
  let listKey = null
  for (const line of m[1].split('\n')) {
    const li = line.match(/^  - (.+)$/)
    if (li && listKey) { fields[listKey].push(li[1].trim()); continue }
    listKey = null
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (!kv) continue
    const val = kv[2].trim()
    if (val === '') { listKey = kv[1]; fields[kv[1]] = [] }
    else if (val.startsWith('[')) fields[kv[1]] = val.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean)
    else fields[kv[1]] = val
  }
  const required = ['id', 'name', 'version']
  const missing = required.filter(k => !fields[k])
  if (missing.length) return { ok: false, error: `missing manifest fields: ${missing.join(', ')}` }
  return {
    ok: true,
    id: fields.id, name: fields.name, version: fields.version,
    stages: fields.stages || [], agents: fields.agents || [],
    scopes: fields.scopes || [], sensors: fields.sensors || [],
    rules: fields.rules || [],
  }
}

export function pluginToPresetSnippet(manifest) {
  if (!manifest || !manifest.ok) return '# (invalid manifest)'
  const lines = []
  lines.push(`# AIDLC plugin "${manifest.name}" (${manifest.id} v${manifest.version}) — DSH preset mapping`)
  lines.push('')
  lines.push('## Stages contributed')
  for (const s of manifest.stages) lines.push(`- \`aidlc-${s}\` runner + artifact registry entries`)
  lines.push('')
  lines.push('## Agents contributed')
  for (const a of manifest.agents) lines.push(`- persona \`${a}\` (tier from official frontmatter; model hint via aidlc_tiers)`)
  lines.push('')
  if (manifest.scopes.length) lines.push(`## Scopes: ${manifest.scopes.join(', ')}`)
  if (manifest.sensors.length) lines.push(`## Sensors: ${manifest.sensors.join(', ')}`)
  if (manifest.rules.length) {
    lines.push('')
    lines.push('## Rule contributions (strict-additive)')
    for (const r of manifest.rules) lines.push(`- ${r}`)
  }
  return lines.join('\n')
}

// ==== M8b: G25 active-intent resume summary ====

export function activeIntentSummary(registry, stateFiles) {
  const active = (registry || []).filter(e => e.status === 'running')
  return active.map(e => {
    const st = (stateFiles || {})[e.dirName] || null
    return {
      dirName: e.dirName, slug: e.slug, scope: e.scope,
      current_stage: st ? st.fields['Current Stage'] : null,
      status: st ? st.fields['Status'] : 'no-state',
      parked: st ? !!st.fields['Parked'] : false,
    }
  })
}

// ==== M8c: codekb — brownfield knowledge base ====

export function codekbDir(space, repo) { return `aidlc/spaces/${space}/codekb/${repo}` }
export function codekbIndexPath(space, repo) { return `${codekbDir(space, repo)}/index.md` }

export function codekbEntry({ path, type, summary, stage }) {
  return `- \`${path}\` (${type}) — ${summary}${stage ? ` [stage: ${stage}]` : ''}`
}

/** <space>/codekb/<repo>/link.json — the workspace-directory link manifest. */
export function codekbLinkPath(space, repo) { return `${codekbDir(space, repo)}/link.json` }

/** Parse a link manifest {repo, source, linked_at, depth}. */
export function parseCodekbLink(text) {
  let obj = null
  try { obj = JSON.parse(String(text || '')) } catch (e) { return { ok: false, error: `invalid link.json: ${e.message}` } }
  if (!obj || typeof obj.repo !== 'string' || !obj.repo) return { ok: false, error: 'link.json missing repo' }
  if (typeof obj.source !== 'string' || !obj.source) return { ok: false, error: 'link.json missing source' }
  return { ok: true, repo: obj.repo, source: obj.source, depth: typeof obj.depth === 'number' ? obj.depth : 3, linked_at: obj.linked_at || '' }
}

/**
 * One-line repo summary for the RE-stage "which repos to access" decision:
 * `repo -> source (N entries, linked <date>)`. Pure; entries is the index
 * line count or 0 when unknown.
 */
export function codekbReposSummary(links) {
  return (links || []).map(l => `${l.repo} -> ${l.source} (${l.entries || 0} entries, linked ${(l.linked_at || '').slice(0, 10) || '?'})`)
}

/**
 * Recursion guard for directory scanning: skip VCS/dependency/build dirs.
 * Pure predicate used by the host scanner.
 */
export function codekbSkipDir(name) {
  return ['.git', '.hg', '.svn', 'node_modules', 'dist', 'build', '.next', '.turbo', 'coverage', '.venv', 'venv', '__pycache__'].includes(name)
}

/** Whether a file name looks indexable (source code / docs / manifests). */
export function codekbIndexable(name) {
  return /\.(ts|tsx|js|jsx|mjs|cjs|py|java|go|rs|rb|php|cs|c|h|cpp|kt|swift|md|json|yaml|yml|toml|xml|sh|sql|tf|vue|svelte)$/i.test(name)
}

// ==== D4: MCP bridge — config parse + JSON-RPC frame helpers ==================

/** <workspace>/aidlc/mcp.json — MCP server manifest: {servers: [{name, command, args, env}]}. */
export function mcpConfigPath() { return 'aidlc/mcp.json' }

/** Parse the MCP server manifest. */
export function parseMcpConfig(text) {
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

/** Next JSON-RPC id (monotonic per process). */
export function mcpNextId() {
  const n = (typeof globalThis.__aidlcMcpId === 'number' ? globalThis.__aidlcMcpId : 0) + 1
  try { globalThis.__aidlcMcpId = n } catch (e) { /* frozen */ }
  return n
}

/** One JSON-RPC request frame (MCP stdio: single line, \n-delimited). */
export function mcpRequest(method, params, id) {
  const req = { jsonrpc: '2.0', id: typeof id === 'number' ? id : mcpNextId() }
  if (method) req.method = method
  if (params !== undefined) req.params = params
  return JSON.stringify(req) + '\n'
}

/** One JSON-RPC notification frame (no id). */
export function mcpNotify(method, params) {
  const req = { jsonrpc: '2.0', method }
  if (params !== undefined) req.params = params
  return JSON.stringify(req) + '\n'
}

/** Parse a server response line; returns {ok, result?, error?} with id checks deferred to caller. */
export function mcpParseLine(line) {
  let msg = null
  try { msg = JSON.parse(String(line || '')) } catch (e) { return { ok: false, error: `invalid JSON line: ${String(line).slice(0, 120)}` } }
  if (!msg || typeof msg !== 'object') return { ok: false, error: 'non-object message' }
  if (msg.error) return { ok: false, error: String((msg.error.message) || JSON.stringify(msg.error)), code: msg.error.code, id: msg.id }
  if (msg.id === undefined) return { ok: true, notification: true, method: msg.method || '', params: msg.params }
  return { ok: true, result: msg.result, id: msg.id }
}

/** Map an MCP tool schema to a DSH ToolDefinition parameters object. */
export function mcpToolParams(inputSchema) {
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

// ==== M8d: state fork / merge ====// ==== M8d: state fork / merge ====

export function forkStatePatch(text, parsed, label) {
  const ts = new Date().toISOString()
  let out = text
  const forkLine = `- **Fork**: ${label || 'session'} @ ${ts}`
  out = insertRuntimeField(out, 'Fork', forkLine)
  return { text: out, events: [{ event: 'STATE_FORKED', fields: { fork: label || 'session', timestamp: ts } }] }
}

export function mergeStatePatch(textA, parsedA, textB, parsedB, label) {
  // Field union: B wins on conflict, except runtime-only fields from A.
  const fields = Object.assign({}, parsedA.fields, parsedB.fields)
  const checkboxes = Object.assign({}, parsedA.checkboxes, parsedB.checkboxes)
  const phases = Object.assign({}, parsedA.phases, parsedB.phases)
  const patch = {}
  for (const [k, v] of Object.entries(fields)) {
    if (['Fork', 'Parked', 'Parked At Stage'].includes(k)) continue
    patch[k] = v
  }
  for (const [slug, mark] of Object.entries(checkboxes)) {
    // later (B) mark wins unless A completed and B not
    if (mark === 'x' && parsedB.checkboxes[slug] !== 'x' && parsedB.checkboxes[slug] !== undefined) continue
    if (mark === 'x' || (parsedB.checkboxes[slug] === undefined)) patch[`checkbox:${slug}`] = mark
  }
  let out = textA
  // apply checkbox marks
  for (const [key, val] of Object.entries(patch)) {
    if (key.startsWith('checkbox:')) {
      const slug = key.slice(9)
      const re = new RegExp(`^- \\[.\\] ${slug} — `, 'm')
      if (re.test(out)) out = out.replace(re, `- [${val}] ${slug} — `)
    } else {
      out = applyPatch(out, parsedA, { [key]: val })
    }
  }
  return {
    text: out,
    events: [{ event: 'STATE_MERGED', fields: { merge: label || 'session', timestamp: new Date().toISOString() } }],
  }
}

// ==== M8e: tier -> model routing hint ====

export function tierModelHint(tier) {
  if (tier === 'judgment') return 'frontier (deep reasoning)'
  if (tier === 'balanced') return 'mid-tier (balanced cost/quality)'
  if (tier === 'templated') return 'fast (deterministic, low cost)'
  return 'default'
}

// ==== M8f: 5-layer rule conflict gate ====

const NEGATION = /\b(never|must not|禁止|不要|no)\b/i

export function ruleConflictCheck(layers) {
  // layers: { org: [rules], team: [...], project: [...], phase: [...], stage: [...] }
  const conflicts = []
  const seen = new Map() // normalized text -> [layer, original]
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ').trim()
  for (const layer of ['org', 'team', 'project', 'phase', 'stage']) {
    for (const rule of (layers[layer] || [])) {
      const n = norm(rule)
      if (seen.has(n)) {
        conflicts.push({ type: 'duplicate', a: `${seen.get(n)[0]}: ${seen.get(n)[1]}`, b: `${layer}: ${rule}` })
      } else {
        seen.set(n, [layer, rule])
        // cross-layer contradiction: same core topic with opposite polarity
        // (strip negations AND permissive verbs so "allow PII export" and
        // "never export PII" reduce to the same core "pii export")
        const core = s => {
          let c = norm(s)
          c = c.replace(/\b(never|must not|no|don't|dont)\b/g, ' ').trim()
          c = c.replace(/\b(allow|permit|enable|must|should|always)\b/g, ' ').trim()
          return c.replace(/\s+/g, ' ').split(' ').sort().join(' ')
        }
        const base = core(rule)
        if (base && base.length > 4) {
          for (const [ol, or] of Array.from(seen.values())) {
            if (ol === layer && or === rule) continue // skip self
            const obase = core(or)
            if (obase === base && NEGATION.test(rule) !== NEGATION.test(or)) {
              conflicts.push({ type: 'contradiction', a: `${ol}: ${or}`, b: `${layer}: ${rule}` })
            }
          }
        }
      }
    }
  }
  return { ok: conflicts.length === 0, conflicts }
}

export function practicesPromote(text, layer, rule) {
  // append rule to a layer file (team.md default); returns new text
  return `${String(text || '').replace(/\n?$/, '\n')}- ${rule}\n`
}

// ==== M8g: goal directive ====

export function goalDirective(parsed) {
  const cur = parsed.fields['Current Stage'] || 'none'
  const mark = parsed.checkboxes[cur] || ' '
  const next = nextInScope(parsed, cur)
  return {
    current_stage: cur,
    mark,
    next_action: mark === '?' ? 'awaiting human approval (ask)' : mark === 'R' ? 'revise stage body' : mark === 'x' || mark === 'S' ? `run ${next || 'complete'}` : `execute ${cur}`,
    suggest: `aidlc_route -> act -> aidlc_commit`,
  }
}

// ==== M8h: depth guidance ====

const DEPTH_GUIDANCE = {
  minimal: {
    intent: 'minimal: core ALWAYS stages only; skip conditional stages unless user asks.',
    artifact: 'minimal: one consolidated artifact per stage; sensor pass required for gate artifacts only.',
    review: 'minimal: no reviewer round unless requested; rely on gate sensors.',
  },
  standard: {
    intent: 'standard: ALWAYS + conditionally-relevant stages per scope matrix.',
    artifact: 'standard: full artifact set per stage; sensors run on all produces.',
    review: 'standard: reviewer round on design/architecture stages (advisory).',
  },
  comprehensive: {
    intent: 'comprehensive: full scope execution incl. conditional stages; ARS ceremony where justified.',
    artifact: 'comprehensive: complete artifact set + traceability; all sensors green.',
    review: 'comprehensive: reviewer rounds with 2-round cap; plan-approval gate enforced.',
  },
}

export function depthGuidance(depth, stage) {
  const dk = DEPTH_GUIDANCE[depth] ? depth : 'standard'
  const d = DEPTH_GUIDANCE[dk]
  const s = STAGES.find(x => x.id === stage)
  return {
    depth: dk,
    stage,
    phase: s ? s.phase : '',
    guidance: d,
  }
}

// ==== A2: runtime-graph deepening — official RuntimeStage/RuntimeSummary ====

const MEMORY_HEADING_KEYS = {
  '## Interpretations': 'interpretations',
  '## Deviations': 'deviations',
  '## Tradeoffs': 'tradeoffs',
  '## Open questions': 'open_questions',
}

/** Official parseMemoryHeadings: count non-blank non-quote non-comment lines under the four §13 headings. */
export function parseMemoryHeadings(raw) {
  const counts = { interpretations: 0, deviations: 0, tradeoffs: 0, open_questions: 0 }
  if (typeof raw !== 'string') throw new Error(`parseMemoryHeadings expected string, got ${typeof raw}`)
  const normalized = String(raw).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  let current = null
  let inFence = false
  for (const line of normalized.split('\n')) {
    if (/^```/.test(line)) { inFence = !inFence; continue }
    if (inFence) continue
    if (line in MEMORY_HEADING_KEYS) { current = MEMORY_HEADING_KEYS[line]; continue }
    if (/^## /.test(line)) { current = null; continue }
    if (current === null) continue
    const trimmed = line.trim()
    if (trimmed === '') continue
    if (/^>/.test(trimmed)) continue
    if (/^<!--.*-->$/.test(trimmed)) continue
    counts[current]++
  }
  return { ...counts, total: counts.interpretations + counts.deviations + counts.tradeoffs + counts.open_questions }
}

/** 8-hex sensor correlator (official fire_id). */
export function fireId() {
  return Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0')
}

/**
 * Official RuntimeStage row (single-instance form; instances left for Bolt
 * runs). outcome derived from the checkbox mark: [x] approved, [R]/[?]/[-] pending.
 */
export function runtimeStageRow(parsed, stage, opts = {}) {
  const mark = parsed.checkboxes[stage.id] || ' '
  const outcome = mark === 'x' ? 'approved' : mark === 'S' ? 'pending' : mark === ' ' ? 'pending' : 'pending'
  return {
    stage_slug: stage.id,
    started_at: opts.startedAt || null,
    completed_at: mark === 'x' ? (opts.completedAt || null) : null,
    agent: opts.agent || (parsed.fields['Active Agent'] || null),
    memory_path: opts.memoryPath || null,
    memory_entries: opts.memoryEntries !== undefined ? opts.memoryEntries : null,
    memory_breakdown: opts.memoryBreakdown || null,
    sensor_firings: opts.sensorFirings || [],
    outcome,
    learnings_captured: mark === 'x' ? (opts.learnings || { from_orchestrator: 0, from_user_addition: 0 }) : null,
  }
}

/** Full official-shape runtime graph: workflow meta + deep stage rows. */
export function runtimeGraphFull(parsed, opts = {}) {
  return {
    workflow_id: opts.workflowId || (parsed.fields['Start Date'] || new Date().toISOString()),
    scope: parsed.fields['Scope'] || 'mvp',
    started_at: parsed.fields['Start Date'] || '',
    status: parsed.fields['Status'] || 'Running',
    stages: STAGES.map(s => runtimeStageRow(parsed, s, {
      startedAt: opts.startedAt && opts.startedAt[s.id],
      completedAt: opts.completedAt && opts.completedAt[s.id],
      memoryPath: opts.memoryPath && opts.memoryPath[s.id],
      memoryEntries: opts.memoryEntries && opts.memoryEntries[s.id],
      memoryBreakdown: opts.memoryBreakdown && opts.memoryBreakdown[s.id],
      sensorFirings: opts.sensorFirings && opts.sensorFirings[s.id],
      learnings: opts.learnings && opts.learnings[s.id],
    })),
  }
}

/** durationMinutes: official formula — null while in progress or on bad/negative span. */
export function durationMinutes(start, end) {
  if (!end) return null
  const ms = Date.parse(end) - Date.parse(start)
  if (Number.isNaN(ms) || ms < 0) return null
  return Math.round(ms / 60000)
}

/**
 * Official runtimeSummary aggregation over a runtime-graph (RuntimeSummary
 * shape: stages/by_phase/memory/sensors/learnings + duration). Pure.
 */
export function runtimeSummary(graph) {
  const g = graph || { workflow_id: '', scope: '', started_at: '', stages: [] }
  const phaseOf = {}
  for (const s of STAGES) phaseOf[s.id] = s.phase
  const stages = { total: 0, approved: 0, failed: 0, pending: 0 }
  const byPhase = {}
  const memory = { total: 0, interpretations: 0, deviations: 0, tradeoffs: 0, open_questions: 0 }
  const sensors = { total: 0, passed: 0, failed: 0, budget_override: 0, incomplete: 0 }
  const learnings = { from_orchestrator: 0, from_user_addition: 0 }
  let latestCompleted = null

  for (const s of g.stages || []) {
    const phase = phaseOf[s.stage_slug] || 'unknown'
    byPhase[phase] = byPhase[phase] || { total: 0, approved: 0, failed: 0, pending: 0 }
    if (s.learnings_captured) {
      learnings.from_orchestrator += s.learnings_captured.from_orchestrator || 0
      learnings.from_user_addition += s.learnings_captured.from_user_addition || 0
    }
    const completedAt = s.completed_at || null
    if (completedAt && (latestCompleted === null || completedAt > latestCompleted)) latestCompleted = completedAt
    const unit = s // single-instance rows: the row is the unit
    stages.total++
    byPhase[phase].total++
    stages[unit.outcome] = (stages[unit.outcome] || 0) + 1
    byPhase[phase][unit.outcome] = (byPhase[phase][unit.outcome] || 0) + 1
    if (unit.memory_breakdown) {
      memory.total += unit.memory_entries ?? 0
      memory.interpretations += unit.memory_breakdown.interpretations || 0
      memory.deviations += unit.memory_breakdown.deviations || 0
      memory.tradeoffs += unit.memory_breakdown.tradeoffs || 0
      memory.open_questions += unit.memory_breakdown.open_questions || 0
    }
    for (const f of unit.sensor_firings || []) {
      sensors.total++
      if (f.result === 'passed') sensors.passed++
      else if (f.result === 'failed') sensors.failed++
      else if (f.result === 'budget-override') sensors.budget_override++
      else sensors.incomplete++
    }
  }
  return {
    workflow_id: g.workflow_id,
    scope: g.scope,
    started_at: g.started_at,
    duration_minutes: durationMinutes(g.started_at, latestCompleted),
    stages, by_phase: byPhase, memory, sensors, learnings,
  }
}

/** Official summary render (Session Summary block). */
export function renderSummary(s) {
  const dur = s.duration_minutes === null ? 'in progress' : `${s.duration_minutes} min`
  const phaseLines = Object.entries(s.by_phase)
    .map(([phase, c]) => `  ${phase.padEnd(14)} ${c.approved}/${c.total} approved${c.failed ? `, ${c.failed} failed` : ''}${c.pending ? `, ${c.pending} pending` : ''}`)
    .join('\n')
  return `Session Summary
===============

Workflow:   ${s.workflow_id}
Scope:      ${s.scope}
Duration:   ${dur}

Stages
  Total:      ${s.stages.total}
  Approved:   ${s.stages.approved}
  Failed:     ${s.stages.failed}
  Pending:    ${s.stages.pending}

By phase
${phaseLines || '  (none)'}

Memory entries
  Total:            ${s.memory.total}
  Interpretations:  ${s.memory.interpretations}
  Deviations:       ${s.memory.deviations}
  Trade-offs:       ${s.memory.tradeoffs}
  Open questions:   ${s.memory.open_questions}

Sensors
  Fired:            ${s.sensors.total}
  Passed:           ${s.sensors.passed}
  Failed:           ${s.sensors.failed}
  Budget-override:  ${s.sensors.budget_override}
  Incomplete:       ${s.sensors.incomplete}

Learnings captured
  From orchestrator:    ${s.learnings.from_orchestrator}
  From user additions:  ${s.learnings.from_user_addition}`
}

// ==== A3: type-check sensor — tsconfig resolution + tsc output parsing ====

/** Nearest tsconfig.json walking up from a file path (official resolution). */
export function findTsconfig(filePath, listDir) {
  let dir = String(filePath || '').replace(/[^/]*$/, '') || '.'
  for (let depth = 0; depth < 20; depth++) {
    try {
      const entries = listDir ? listDir(dir) : []
      if (entries.some(e => e.name === 'tsconfig.json')) return `${dir.replace(/\/$/, '')}/tsconfig.json`
    } catch (e) { /* dir gone */ }
    if (dir === '.' || dir === '/') break
    dir = dir.replace(/\/[^/]*\/?$/, '') || '.'
  }
  return null
}

/** Official type-check sensor plan: project resolution + probe. */
export function typeCheckPlan(filePath, listDir, hasTsc) {
  const tsconfig = findTsconfig(filePath, listDir)
  if (!tsconfig) return { status: 'no-tsconfig', pass: true, note: 'no-tsconfig-found', errors: [] }
  if (hasTsc !== undefined && hasTsc === false) return { status: 'tool-unavailable', pass: true, note: 'tool-unavailable', errors: [] }
  return { status: 'check', pass: null, tsconfig, command: `tsc --project ${tsconfig} --noEmit --pretty false`, errors: [] }
}

/** Parse tsc --pretty false output into {pass, errors[]} (official locked shape). */
export function typeCheckCheck(stdout) {
  const errors = []
  const lines = String(stdout || '').split('\n')
  for (const line of lines) {
    const m = line.match(/^(.*?)\((\d+),(\d+)\): error TS\d+: (.*)$/)
    if (m) errors.push({ file: m[1], line: parseInt(m[2], 10), column: parseInt(m[3], 10), message: m[4] })
  }
  return { pass: errors.length === 0, errors }
}

// ==== C3: completed-state overlay (official completedStateOverlay) ─────────────
//
// When Status === "Completed", stage outcomes are recomputed from the live
// checkbox marks instead of the compiled graph: [x] -> approved, any other
// non-skipped mark -> pending, [S] (SKIP suffix) -> excluded. Returns null when
// the workflow is not Completed (no overlay applies).

/** Map stage-slug -> 'approved' | 'pending' for a Completed workflow, or null. */
export function completedStateOverlay(parsed) {
  if (!parsed || parsed.fields['Status'] !== 'Completed') return null
  const outcomes = {}
  for (const [slug, mark] of Object.entries(parsed.checkboxes || {})) {
    if (mark === 'x') outcomes[slug] = 'approved'
    else if (mark === 'S') continue // SKIP suffix — excluded entirely
    else outcomes[slug] = 'pending'
  }
  return outcomes
}

/**
 * runtimeSummary over a graph with the Completed-state overlay applied:
 * - rows present in both graph and overlay: outcome replaced (single-instance rows only)
 * - overlay slugs missing from the graph (never started): counted into the totals
 * duration still derives from the graph's latest completed_at.
 */
export function runtimeSummaryWithOverlay(graph, parsed) {
  const overlay = completedStateOverlay(parsed)
  if (!overlay) return runtimeSummary(graph)
  const g = graph || { workflow_id: '', scope: '', started_at: '', stages: [] }
  const phaseOf = {}
  for (const s of STAGES) phaseOf[s.id] = s.phase
  const seen = new Set()
  const rows = []
  for (const s of g.stages || []) {
    seen.add(s.stage_slug)
    const hasInstances = (s.instances && s.instances.length) || 0 > 0
    const o = overlay[s.stage_slug]
    rows.push(o && !hasInstances ? { ...s, outcome: o } : s)
  }
  for (const [slug, outcome] of Object.entries(overlay)) {
    if (seen.has(slug)) continue
    rows.push({
      stage_slug: slug,
      started_at: null,
      completed_at: null,
      agent: null,
      memory_path: null,
      memory_entries: null,
      memory_breakdown: null,
      sensor_firings: [],
      outcome,
      learnings_captured: outcome === 'approved' ? { from_orchestrator: 0, from_user_addition: 0 } : null,
    })
  }
  return runtimeSummary({ ...g, stages: rows })
}

/** Stage slugs that are [x] approved yet have zero memory entries (official MEMORY_EMPTY emission condition). */
export function memoryEmptyStages(parsed, memoryEntriesByStage) {
  const out = []
  for (const s of STAGES) {
    if (parsed.checkboxes[s.id] === 'x' && (memoryEntriesByStage[s.id] || 0) === 0) out.push(s.id)
  }
  return out
}

// ==== D1: remaining emission helpers (B/C follow-up) ─────────────────────────

/** Sensor budget check (official three-layer cap model, simplified single layer). */
export function sensorBudgetExceeded(text, cap = 2000) {
  const lines = String(text || '').split('\n').length
  return { exceeded: lines > cap, lines, cap }
}

/** Declared produces of a stage that already exist on disk (official ARTIFACT_REUSED basis). */
export function reusableArtifacts(stageId, existingFiles) {
  const produces = ARTIFACT_REGISTRY[stageId] || []
  const set = new Set(existingFiles || [])
  return produces.filter(a => set.has(a))
}

// ==== D2: G23 official plugin mechanism — v2.3.0 format parity ================
//
// Official 18-plugin-mechanism.md: a plugin is a dir with .aidlc-plugin/plugin.json
// (JSON manifest) + core-shaped subtrees (stages/, sensors/, tools/, contributions/).
// Composition is install-time, strict-additive, never overrides; slug is identity;
// contributions set-union into target stages + prose fragments splice at anchors.
// Multi-tenant guards: namespacing (<plugin>- prefix, core-* reserved), slug
// uniqueness across the chosen set and vs core, dependency resolution, conflicts
// fail loud with attribution.

/** Parse the official JSON manifest (.aidlc-plugin/plugin.json). */
export function parsePluginManifestJson(text) {
  let obj = null
  try { obj = JSON.parse(String(text || '')) } catch (e) { return { ok: false, error: `invalid JSON manifest: ${e.message}` } }
  if (!obj || typeof obj !== 'object') return { ok: false, error: 'manifest is not an object' }
  const name = obj.name
  if (typeof name !== 'string' || !/^[a-z0-9-]+$/.test(name) || name === 'core') {
    return { ok: false, error: 'manifest.name must be kebab-case and not "core"' }
  }
  if (typeof obj.version !== 'string' || !/^\d+\.\d+\.\d+/.test(obj.version)) {
    return { ok: false, error: 'manifest.version must be semver' }
  }
  const contributes = (obj.aidlc && obj.aidlc.contributes) || {}
  return {
    ok: true,
    name,
    version: obj.version,
    description: obj.description || '',
    author: (obj.author && obj.author.name) || '',
    dependencies: Array.isArray(obj.dependencies) ? obj.dependencies : ['core'],
    contributes: {
      stages: contributes.stages || 'stages/',
      agents: contributes.agents || 'agents/',
      scopes: contributes.scopes || 'scopes/',
      memory: contributes.memory || 'memory/',
      sensors: contributes.sensors || 'sensors/',
      knowledge: contributes.knowledge || 'knowledge/',
      tools: contributes.tools || 'tools/',
      overlays: contributes.overlays || 'contributions/',
    },
  }
}

/**
 * Parse a contribution file (contributions/<phase>/<slug>.md): frontmatter with
 * target/bundle/adds (produces/consumes/sensors/required_sections/scopes/requires_stage)
 * + fragments [{anchor, order}], then prose fragments in the body.
 */
export function parsePluginContribution(text) {
  const m = String(text || '').match(/^---\n([\s\S]*?)\n---([\s\S]*)$/)
  if (!m) return { ok: false, error: 'contribution has no frontmatter block' }
  const fields = parseYamlish(m[1])
  if (typeof fields.target !== 'string' || !fields.target) return { ok: false, error: 'contribution missing target' }
  if (typeof fields.bundle !== 'string' || !fields.bundle) return { ok: false, error: 'contribution missing bundle' }
  const adds = (fields.adds && typeof fields.adds === 'object') ? fields.adds : {}
  const fragments = Array.isArray(fields.fragments) ? fields.fragments : []
  // body fragments: "## fragment: <anchor>" blocks
  const bodyFragments = []
  const re = /^## fragment: (\S+)\s*$/gm
  let fm
  while ((fm = re.exec(m[2] || '')) !== null) {
    const start = fm.index + fm[0].length
    const next = m[2].indexOf('## fragment:', start)
    const block = (m[2].slice(start, next < 0 ? undefined : next)).trim()
    bodyFragments.push({ anchor: fm[1], order: 0, body: block })
  }
  return {
    ok: true,
    target: fields.target,
    bundle: fields.bundle,
    adds,
    fragments,
    body_fragments: bodyFragments,
  }
}

/**
 * Minimal YAML-subset parser for plugin frontmatter: nested indentation, `key: value`,
 * `key:` maps, `- item` lists, and `- key: value` object-list items (with nested keys).
 * Official contribution frontmatter uses exactly this shape.
 */
export function parseYamlish(text) {
  const lines = String(text || '').split('\n')
  const root = {}
  // stack entries: { indent, node, parent } — node is the value container that
  // list items attach to (an empty map flips to an array); parent is the object
  // that owns node under `key`, used to write back the flipped array.
  const stack = [{ indent: -1, node: root, parent: null, key: null }]
  for (const raw of lines) {
    const trimmed = raw.replace(/\s+$/, '')
    if (!trimmed.trim() || trimmed.trim().startsWith('#')) continue
    const indent = trimmed.length - trimmed.trimStart().length
    const content = trimmed.trim()
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop()
    const top = stack[stack.length - 1]
    const listItem = content.match(/^-\s*(.*)$/)
    if (listItem) {
      const rest = listItem[1].trim()
      if (top.node === null || top.node === undefined || Array.isArray(top.node)) {
        // already an array or a scalar — attach to the owning key if possible
        if (top.parent && top.key) {
          if (!Array.isArray(top.parent[top.key])) top.parent[top.key] = []
          const kv = rest.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
          if (kv) {
            const item = {}
            const val = kv[2].trim()
            item[kv[1]] = val === '' ? {} : scalar(val)
            top.parent[top.key].push(item)
            stack.push({ indent, node: item, parent: null, key: null })
          } else {
            top.parent[top.key].push(scalar(rest))
            stack.push({ indent, node: null, parent: null, key: null })
          }
        }
        continue
      }
      // node is an object container (from `key:`) → flip to array
      if (top.parent && top.key !== null) top.parent[top.key] = []
      else if (top.parent === null && top.key === null && top.node === root) { /* root list */ }
      const arr = (top.parent && top.key !== null) ? top.parent[top.key] : []
      const kv = rest.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
      if (kv) {
        const item = {}
        const val = kv[2].trim()
        item[kv[1]] = val === '' ? {} : scalar(val)
        arr.push(item)
        stack.push({ indent, node: item, parent: null, key: null })
      } else {
        arr.push(scalar(rest))
        stack.push({ indent, node: null, parent: null, key: null })
      }
      continue
    }
    const kv = content.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
    if (!kv) continue
    const val = kv[2].trim()
    if (val === '') {
      top.node[kv[1]] = {}
      stack.push({ indent, node: top.node[kv[1]], parent: top.node, key: kv[1] })
    } else {
      top.node[kv[1]] = scalar(val)
      stack.push({ indent, node: null, parent: null, key: null })
    }
  }
  return root
}

function scalar(val) {
  if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val)
  if (val === 'true') return true
  if (val === 'false') return false
  if (val.startsWith('[') && val.endsWith(']')) return val.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean)
  return val.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1')
}

/** Namespacing guard: contributed identifiers must carry the <plugin>- prefix (core-* reserved). */
export function pluginNamespaceViolations(name, contributes) {
  const violations = []
  const all = []
  // Official §7: namespacing applies to contributed artifact logical names
  // (produces) — sensor ids and stage slugs are scoped by the plugin dir/bundle,
  // not forced to carry the plugin prefix (official test-pro sensors are bare ids).
  if (contributes.produces) for (const p of contributes.produces) all.push(['produce', p])
  if (contributes.requires_stage) for (const r of contributes.requires_stage) all.push(['requires_stage', r])
  for (const [kind, id] of all) {
    if (typeof id !== 'string') continue
    if (id.startsWith('core-')) violations.push(`${kind} ${id} uses reserved core- prefix`)
    else if (!id.startsWith(`${name}-`)) violations.push(`${kind} ${id} is not ${name}-namespaced`)
  }
  return violations
}

/**
 * Compose plan over bare core + chosen plugins (official install-time N-way merge).
 * plugins: [{ name, version, manifest, stages: [{slug, phase, number, bundle, ...}],
 *             contributions: [{target, bundle, adds, fragments}] }]
 * Guards: slug uniqueness vs core + across set; namespacing; contribution target exists;
 * dependency closure (core or chosen); deterministic fragment ordering.
 */
export function composePlugins(plugins, opts = {}) {
  const errors = []
  const warnings = []
  const coreIds = new Set(STAGES.map(s => s.id))
  const chosen = (plugins || []).map(p => p.name)
  const chosenSet = new Set(chosen)
  const newStages = []
  const mergedContributions = {} // target -> { adds: {produces:[],consumes:[],sensors:[],required_sections:[]}, fragments: [] }
  const seenSlugs = new Set()
  const seenSensors = new Set()

  for (const p of plugins || []) {
    if (!chosenSet.has(p.name)) continue
    // dependency closure
    for (const dep of (p.manifest && p.manifest.dependencies) || []) {
      if (dep === 'core') continue
      const depName = String(dep).split('@')[0]
      if (!chosenSet.has(depName)) {
        errors.push(`${p.name} depends on ${depName} which is not in the chosen set`)
      }
    }
    // new stages: slug unique vs core + set
    for (const s of p.stages || []) {
      if (!s || typeof s.slug !== 'string' || !s.slug) { errors.push(`${p.name} has a stage without a slug`); continue }
      if (coreIds.has(s.slug)) errors.push(`${p.name} stage ${s.slug} collides with core`)
      if (seenSlugs.has(s.slug)) errors.push(`${p.name} stage ${s.slug} collides with another plugin`)
      seenSlugs.add(s.slug)
      if (s.bundle && s.bundle !== p.name) errors.push(`${p.name} stage ${s.slug} bundle=${s.bundle} != plugin name`)
      newStages.push({ plugin: p.name, slug: s.slug, phase: s.phase || '', number: s.number || '', bundle: s.bundle || p.name, name: s.name || s.slug, execution: s.execution || 'CONDITIONAL', mode: s.mode || 'inline', lead_agent: s.lead_agent || '', produces: s.produces || [], consumes: s.consumes || [], sensors: s.sensors || [], scopes: s.scopes || [], when: s.when || '' })
      for (const prod of s.produces || []) {
        if (typeof prod === 'string' && !prod.startsWith(`${p.name}-`)) errors.push(`${p.name} stage ${s.slug} produce ${prod} not ${p.name}-namespaced`)
      }
    }
    // sensor manifests
    for (const sn of p.sensors || []) {
      if (seenSensors.has(sn)) errors.push(`${p.name} sensor ${sn} collides with another plugin`)
      seenSensors.add(sn)
      if (!sn.startsWith(`${p.name}-`)) errors.push(`${p.name} sensor ${sn} not ${p.name}-namespaced`)
    }
    // contributions
    for (const c of p.contributions || []) {
      if (!c || c.target === undefined) { errors.push(`${p.name} has a contribution without target`); continue }
      if (!coreIds.has(c.target) && !seenSlugs.has(c.target)) {
        errors.push(`${p.name} contribution targets unknown stage ${c.target}`)
        continue
      }
      if (c.bundle && c.bundle !== p.name) errors.push(`${p.name} contribution to ${c.target} bundle=${c.bundle} != plugin name`)
      const ns = pluginNamespaceViolations(p.name, c.adds || {})
      for (const v of ns) errors.push(`${p.name} contribution to ${c.target}: ${v}`)
      const key = c.target
      mergedContributions[key] = mergedContributions[key] || { adds: { produces: [], consumes: [], sensors: [], required_sections: [], scopes: [], requires_stage: [] }, fragments: [] }
      const acc = mergedContributions[key]
      const adds = c.adds || {}
      for (const prod of adds.produces || []) if (!acc.adds.produces.includes(prod)) acc.adds.produces.push(prod)
      for (const cons of adds.consumes || []) {
        const sig = typeof cons === 'object' ? JSON.stringify(cons) : cons
        if (!acc.adds.consumes.some(x => JSON.stringify(x) === sig)) acc.adds.consumes.push(cons)
      }
      for (const s of adds.sensors || []) if (!acc.adds.sensors.includes(s)) acc.adds.sensors.push(s)
      for (const r of adds.required_sections || []) if (!acc.adds.required_sections.includes(r)) acc.adds.required_sections.push(r)
      for (const s of adds.scopes || []) if (!acc.adds.scopes.includes(s)) acc.adds.scopes.push(s)
      for (const r of adds.requires_stage || []) if (!acc.adds.requires_stage.includes(r)) acc.adds.requires_stage.push(r)
      // fragments: deterministic (order, bundle); conflict = same target+anchor+order from two bundles
      const seenFrag = new Set()
      for (const f of c.fragments || []) {
        if (!f || !f.anchor) { warnings.push(`${p.name} contribution to ${c.target} has a fragment without anchor (dropped)`); continue }
        const key2 = `${c.target}|${f.anchor}|${f.order || 0}`
        if (seenFrag.has(key2)) errors.push(`${p.name} contribution to ${c.target} fragment ${f.anchor}@${f.order || 0} collides with another bundle`)
        seenFrag.add(key2)
        acc.fragments.push({ bundle: p.name, anchor: f.anchor, order: f.order || 0, body: (f.body || '').trim() })
      }
      // body fragments get order 0 + bundle
      for (const bf of c.body_fragments || []) {
        acc.fragments.push({ bundle: p.name, anchor: bf.anchor, order: bf.order || 0, body: bf.body || '' })
      }
    }
  }
  for (const key of Object.keys(mergedContributions)) {
    mergedContributions[key].fragments.sort((a, b) => (a.order - b.order) || (a.bundle < b.bundle ? -1 : a.bundle > b.bundle ? 1 : 0))
  }
  const composeErrors = errors.filter(Boolean)
  return {
    ok: composeErrors.length === 0,
    errors: composeErrors,
    warnings,
    new_stages: newStages,
    contributions: mergedContributions,
    stage_count: STAGES.length + newStages.length,
  }
}
// ==== stateEngine end ====
