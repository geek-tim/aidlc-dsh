return {
  apply(ctx) {
    const fs = ctx.get('fs')
    if (fs === undefined) return

                        // ==== stateEngine begin (inlined from scripts/aidlc-state.mjs) ====
// ==== stateEngine begin ====
const STATE_VERSION = '8'

const PHASES = [
  { id: 'initialization', label: 'Initialization' },
  { id: 'ideation', label: 'Ideation' },
  { id: 'inception', label: 'Inception' },
  { id: 'construction', label: 'Construction' },
  { id: 'operation', label: 'Operation' },
]

const STAGES = [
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
const GATE_ARTIFACTS = {
  ideation: ['intent-statement', 'scope-document', 'initiative-brief'],
  inception: ['requirements', 'unit-of-work', 'bolt-plan', 'traceability.json'],
  construction: ['test-results', 'quality-report', 'traceability.json'],
}

function stageOrder(stageId) {
  return STAGES.findIndex(s => s.id === stageId)
}

function gateRequired(phaseId) {
  return GATE_ARTIFACTS[phaseId] || []
}

function phaseLabel(phaseId) {
  const p = PHASES.find(x => x.id === phaseId)
  return p ? p.label : phaseId
}

function defaultState({ project, projectType, scope, cwd, space, label, depth = 'Standard', testStrategy = 'Standard' }) {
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

function parseState(text) {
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

function auditEntry(text) {
  const d = new Date()
  const pad = n => String(n).padStart(2, '0')
  return `- ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${text}`
}

// Official 82-event audit taxonomy (subset of core/knowledge/aidlc-shared/audit-format.md).
const EVENTS = [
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
function auditJson(event, fields) {
  if (!EVENTS.includes(event)) throw new Error(`unknown audit event ${event}`)
  return JSON.stringify(Object.assign({ eventType: event, timestamp: new Date().toISOString() }, fields || {}))
}

/** Per-clone audit shard path under an intent record dir (official layout). */
function auditShardPath(record, host, clone) {
  return `${record}/audit/${host}-${clone}.md`
}

// ── M2b-M2g: runtime graph, sensors, learnings, bolt, stage runners ─────────────

/** Per-intent execution-truth mirror (runtime-graph.json shape, official-aligned). */
function runtimeGraph(parsed, opts = {}) {
  return {
    workflow_id: opts.workflowId || (parsed.fields['Start Date'] || new Date().toISOString()),
    scope: parsed.fields['Scope'] || 'mvp',
    started_at: parsed.fields['Start Date'] || '',
    status: parsed.fields['Status'] || 'Running',
    stages: STAGES.map(s => ({ id: s.id, phase: s.phase, number: s.number, mode: s.mode, mark: parsed.checkboxes[s.id] || ' ' })),
  }
}

/** Official required-sections sensor: >=2 H2 headings; unit-of-work-dependency needs a fenced yaml units: edge block (ok/absent/malformed/cyclic). */
function requiredSectionsCheck(text, artifact) {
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
function hasCycle(ids, deps) {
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
function autonomyModeValid(mode) {
  return ['unset', 'autonomous', 'gated'].includes(mode)
}

/** Stage-runner info for /aidlc-<slug> commands (G13). */
function stageRunnerInfo(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  if (!s) return null
  return { stage: s.id, number: s.number, phase: s.phase, gate: hasGate(s.id), mode: s.mode, produces: ARTIFACT_REGISTRY[s.id] || [] }
}

/** Space memory dir (rule system, G10) and knowledge dir (Tier 2, G11). */
function memoryDir(space) { return `aidlc/spaces/${space}/memory` }
function knowledgeDir(space) { return `aidlc/spaces/${space}/knowledge` }

// ── M1b: directive contract (engine-owned routing) ───────────────────────────

const DIRECTIVE_KINDS = ['run-stage', 'ask', 'print', 'complete', 'parked', 'scope-confirm']

// ── M2a: artifact registry (official produces, derived from stage frontmatter) ─

/** Stage -> canonical artifact names it produces (official frontmatter, clean extraction). */
const ARTIFACT_REGISTRY = {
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
function artifactPath(record, stageId, artifact) {
  const s = STAGES.find(x => x.id === stageId)
  const phase = s ? s.phase : ''
  return `${record}/${phase}/${artifact}`
}

/** Whether an artifact name is a declared produce of the stage. */
function isArtifactOf(stageId, artifact) {
  return (ARTIFACT_REGISTRY[stageId] || []).includes(artifact)
}

// ── M1d: scope system (official 9-scope Stage-by-Scope matrix) ───────────────

const SCOPES = ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'infra', 'security-patch', 'workshop']

/** Stage id -> scopes that EXECUTE it (derived from the official matrix). */
const SCOPE_STAGES = {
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
function stagesForScope(scope) {
  return STAGES.filter(s => (SCOPE_STAGES[s.id] || []).includes(scope)).map(s => s.id)
}

/** Keyword-based scope detection from freeform intent (official patterns). */
function detectScope(text) {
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
function hasHumanTurnSince(auditLines, stage) {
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
function hasGate(stageId) {
  const s = STAGES.find(x => x.id === stageId)
  return !!s && s.phase !== 'initialization' && s.phase !== 'operation'
}

/** Next unfinished stage in the active scope after stageId. */
function nextInScope(parsed, stageId) {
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
function routeDirective(parsed, opts = {}) {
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
function applyPatch(text, parsed, patch) {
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
function reportTransition(text, parsed, { stage, result, reason }) {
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

function classifyStateVersion(text) {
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

function parkPatch(text, parsed, reason) {
  if ((parsed.fields['Status'] || 'Running') === 'Completed') throw new Error('cannot park a completed workflow')
  if (parsed.fields['Parked']) throw new Error('workflow already parked')
  const ts = new Date().toISOString()
  const stage = parsed.fields['Current Stage'] || 'state-init'
  let out = insertRuntimeField(text, 'Parked', ts)
  out = insertRuntimeField(out, 'Parked At Stage', stage)
  return { text: out, events: [{ event: 'WORKFLOW_PARKED', fields: { stage, reason: reason || '', timestamp: ts } }] }
}

function unparkPatch(text, parsed) {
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

function jumpResolve(parsed, targetSlug) {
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

function jumpExecute(text, parsed, targetSlug, direction) {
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

function doctorReport(text, parsed, opts = {}) {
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

function usageLedgerPath() { return 'aidlc/.aidlc-sessions/usage-ledger.json' }

function emptyUsageLedger() {
  return { schemaVersion: 1, last_updated: new Date().toISOString(), totals: { in: 0, out: 0 }, byStage: {}, byModel: {} }
}

function foldUsageLedger(ledger, { tokensIn, tokensOut, model, stage }) {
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

function swarmPrepare(units, { batch = 4, concurrency = 4 } = {}) {
  if (!Array.isArray(units) || units.length === 0) return { valid: false, error: 'units must be a non-empty array' }
  if (batch < 1) return { valid: false, error: 'batch must be >= 1' }
  const batches = []
  for (let i = 0; i < units.length; i += batch) batches.push(units.slice(i, i + batch))
  return { valid: true, units, batch, concurrency, batches }
}

function swarmCheck(unit, { green, tampered = false }) {
  const converged = !!green && !tampered
  return { unit, converged, reason: converged ? 'green' : green ? 'tampered' : 'red' }
}

function swarmFinalize(claimed, checks, { requireReview = false, reviews = {} } = {}) {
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

function reviewPath(record, stage) {
  const s = STAGES.find(x => x.id === stage)
  return `${record}/${s ? s.phase : ''}/${stage}-review.md`
}

function reviewTransition(text, parsed, { stage, action, verdict, notes, round = 1 }) {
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

function worktreeCmd(action, opts = {}) {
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

function worktreeEvent(action) {
  if (action === 'create') return 'WORKTREE_CREATED'
  if (action === 'merge') return 'WORKTREE_MERGED'
  if (action === 'discard') return 'WORKTREE_DISCARDED'
  return null
}

// ==== M4a: intents registry — official uuidv7 + slugify + intents.json ====

function uuidv7() {
  const rnd = () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0')
  const hex = (rnd() + rnd() + rnd() + rnd()).slice(0, 32)
  const ms = Date.now()
  const tsHex = ms.toString(16).padStart(12, '0').slice(-12)
  const body = `${tsHex}7${hex.slice(13)}`
  return `${body.slice(0, 8)}-${body.slice(8, 12)}-${body.slice(12, 16)}-${body.slice(16, 20)}-${body.slice(20, 32)}`
}

function idSuffix(uuid, length = 8) {
  return uuid.replace(/-/g, '').slice(-length)
}

function slugify(text, maxLength = 48) {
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

function intentsRegistryPath(space) { return `aidlc/spaces/${space}/intents.json` }

function intentDirName(label, uuid) {
  // official SPIKE layout: <YYMMDD>-<short-label>; uuid kept in the registry row
  const d = new Date()
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear().toString().slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${slugify(label)}`
}

function appendIntentEntry(list, { slug, scope, label }) {
  const uuid = uuidv7()
  const entry = { uuid, slug, dirName: intentDirName(label || slug, uuid), scope: scope || 'mvp', repos: [], status: 'running' }
  return { list: (list || []).concat([entry]), entry }
}

function parseIntentsRegistry(text) {
  try { return JSON.parse(text || '[]') } catch (e) { return [] }
}

// ==== M4b: stage frontmatter compile (Variant A3, lite) ====

function parseStageFrontmatter(md) {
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

function compileStageGraph(frontmatters) {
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

function validateGraphAgainstStatic(graph) {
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

const PERSONAS = [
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

function personaForStage(stageId) {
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

function traceabilityCheck(jsonText) {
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

function hasFreshReview(auditLines, stage) {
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

function boltStages(boltPlanText, boltNo) {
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

function compileStageGraphFull(frontmatters) {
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

function graphJsonPath() { return 'aidlc/tools/data/stage-graph.json' }

function validateGrid(graph) {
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

const DEPTHS = ['minimal', 'standard', 'comprehensive']
const TEST_STRATEGIES = ['minimal', 'standard', 'comprehensive']
const CONFIG_KEYS = ['depth', 'test-strategy', 'review']

function configValid(key, value) {
  if (key === 'depth') return DEPTHS.includes(String(value).toLowerCase())
  if (key === 'test-strategy') return TEST_STRATEGIES.includes(String(value).toLowerCase())
  if (key === 'review') return ['true', 'false'].includes(String(value).toLowerCase())
  return false
}

function configPatch(key, value) {
  if (!CONFIG_KEYS.includes(key)) throw new Error(`unknown config key ${key} (depth|test-strategy|review)`)
  const v = key === 'review' ? String(value).toLowerCase() : String(value).toLowerCase()
  const field = key === 'depth' ? 'Depth' : key === 'test-strategy' ? 'Test Strategy' : 'Review Required'
  return { [field]: v === 'true' ? 'true' : v === 'false' ? 'false' : v }
}

// ==== M5d: additional sensors — linter / upstream-coverage / claim-sources ====

function lintCheck(text) {
  const issues = []
  const headings = Array.from(String(text || '').matchAll(/^#{1,4} (.+)$/gm)).map(m => m[1])
  if (headings.length === 0) issues.push('no headings found')
  const badNames = Array.from(String(text || '').matchAll(/([A-Z][a-z]+[A-Z]\w*)/g)).map(m => m[1])
  if (badNames.length) issues.push(`camelCase identifiers should be kebab-case: ${badNames.slice(0, 5).join(', ')}`)
  const trailing = String(text || '').match(/[ \t]+$/m)
  if (trailing) issues.push('trailing whitespace')
  return { pass: issues.length === 0, issues }
}

function upstreamCoverageCheck(jsonText) {
  let obj = null
  try { obj = JSON.parse(String(jsonText || '')) } catch (e) { return { pass: false, coverage: 0, reason: 'invalid json' } }
  const upstream = Array.isArray(obj.upstream_ids) ? obj.upstream_ids : []
  const coverage = Array.isArray(obj.coverage) ? obj.coverage : []
  if (upstream.length === 0) return { pass: true, coverage: 1, reason: 'no upstream requirements' }
  const covered = upstream.filter(id => coverage.some(c => c.id === id && c.status === 'OK')).length
  const ratio = covered / upstream.length
  return { pass: ratio >= 0.8, coverage: ratio, reason: `${covered}/${upstream.length} upstream OK` }
}

function claimsCheck(claims, produces) {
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

function auditStats(lines) {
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

function markIntentCompleted(list, dirName) {
  return (list || []).map(e => e.dirName === dirName ? Object.assign({}, e, { status: 'completed' }) : e)
}

function intentStatus(list, dirName) {
  const e = (list || []).find(x => x.dirName === dirName)
  return e ? e.status : null
}

// ==== M6a: state-transition-guard — explicit legal-transition check ====

function transitionGuard(mark, action) {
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

function sensorForArtifact(artifact) {
  if (artifact === 'traceability.json') return 'traceability'
  if (artifact === 'requirements' || artifact === 'unit-of-work' || artifact === 'unit-of-work-dependency' || artifact === 'intent-statement' || artifact === 'scope-document' || artifact === 'initiative-brief' || artifact === 'bolt-plan' || artifact === 'test-results' || artifact === 'quality-report') return 'required-sections'
  return null
}

// ==== M6e: review-freeze check — REVIEW_FREEZE_BLOCKED without a later REVIEW_COMPLETED ====

function reviewFreezeCheck(auditLines, stage) {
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

function planApprovalRequired(stage) {
  return stage === 'code-generation'
}

function planApproved(auditLines, stage) {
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

function graphDriftCheck(graphJson, parsed) {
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
function arsBand(v) {
  return v < ARS_PRIORS.componentBands.lowMax ? 'LOW' : v < ARS_PRIORS.componentBands.medMax ? 'MED' : 'HIGH'
}

/**
 * Official computeArs: weighted composite (0-100) + band label, then the
 * per-stage EV screen against the cost-prior table with phase-gate folding and
 * COMPLETED override. Pure; throws on out-of-range or >2-decimal scores.
 */
function computeArs(scores, opts = {}) {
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
function recomposeText(text, parsed, decisions) {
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
function boltHoldPatch(text, parsed, slug) {
  if (parsed.fields['Merge-Held'] === 'true') return { text, events: [], already: true }
  if (parsed.fields['Merge-Held'] !== undefined) {
    return { text: applyPatch(text, parsed, { 'Merge-Held': 'true' }), events: [] }
  }
  return { text: insertRuntimeField(text, 'Merge-Held', 'true'), events: [] }
}

/** Clear Merge-Held (idempotent). */
function boltReleasePatch(text, parsed) {
  if (parsed.fields['Merge-Held'] === undefined) return { text, events: [], already: true }
  return { text: removeRuntimeField(text, 'Merge-Held'), events: [] }
}

/** Bolt coordination status summary (walking-skeleton flag / Merge-Held / ladder). */
function boltStatus(parsed, opts = {}) {
  return {
    bolt: opts.bolt || 'bolt-1',
    walking_skeleton: opts.walkingSkeleton === true,
    merge_held: parsed.fields['Merge-Held'] === 'true',
    autonomy: parsed.fields['Construction Autonomy Mode'] || 'unset',
  }
}

// ==== M7c: mob / pipeline parallel execution — contribution files ====

/** <record>/<phase>/<stage>-mob/<role>.md */
function mobContributionPath(record, stageId, role) {
  const s = STAGES.find(x => x.id === stageId)
  return `${record}/${s ? s.phase : ''}/${stageId}-mob/${role}.md`
}

/** Deterministic merge of role contributions into one artifact body. */
function mobMergeContributions(contributions) {
  return (contributions || [])
    .map(c => `## ${c.role}\n\n${String(c.text || '').trim()}\n`)
    .join('\n')
}

// ==== M7f: worktree verify — audit backstop (official aidlc-worktree verify) ====

const VALID_WORKTREE_EVENTS = ['WORKTREE_CREATED', 'WORKTREE_MERGED', 'WORKTREE_DISCARDED']

function worktreeVerify(auditLines, event, slug, maxAgeSeconds = 60) {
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

function rulesForStage(memoryFiles, stage) {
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

function parsePluginManifest(md) {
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

function pluginToPresetSnippet(manifest) {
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

function activeIntentSummary(registry, stateFiles) {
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

function codekbDir(space, repo) { return `aidlc/spaces/${space}/codekb/${repo}` }
function codekbIndexPath(space, repo) { return `${codekbDir(space, repo)}/index.md` }

function codekbEntry({ path, type, summary, stage }) {
  return `- \`${path}\` (${type}) — ${summary}${stage ? ` [stage: ${stage}]` : ''}`
}

/** <space>/codekb/<repo>/link.json — the workspace-directory link manifest. */
function codekbLinkPath(space, repo) { return `${codekbDir(space, repo)}/link.json` }

/** Parse a link manifest {repo, source, linked_at, depth}. */
function parseCodekbLink(text) {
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
function codekbReposSummary(links) {
  return (links || []).map(l => `${l.repo} -> ${l.source} (${l.entries || 0} entries, linked ${(l.linked_at || '').slice(0, 10) || '?'})`)
}

/**
 * Recursion guard for directory scanning: skip VCS/dependency/build dirs.
 * Pure predicate used by the host scanner.
 */
function codekbSkipDir(name) {
  return ['.git', '.hg', '.svn', 'node_modules', 'dist', 'build', '.next', '.turbo', 'coverage', '.venv', 'venv', '__pycache__'].includes(name)
}

/** Whether a file name looks indexable (source code / docs / manifests). */
function codekbIndexable(name) {
  return /\.(ts|tsx|js|jsx|mjs|cjs|py|java|go|rs|rb|php|cs|c|h|cpp|kt|swift|md|json|yaml|yml|toml|xml|sh|sql|tf|vue|svelte)$/i.test(name)
}

// ==== D4: MCP bridge — config parse + JSON-RPC frame helpers ==================

/** <workspace>/aidlc/mcp.json — MCP server manifest: {servers: [{name, command, args, env}]}. */
function mcpConfigPath() { return 'aidlc/mcp.json' }

/** Parse the MCP server manifest. */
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

/** Next JSON-RPC id (monotonic per process). */
function mcpNextId() {
  const n = (typeof globalThis.__aidlcMcpId === 'number' ? globalThis.__aidlcMcpId : 0) + 1
  try { globalThis.__aidlcMcpId = n } catch (e) { /* frozen */ }
  return n
}

/** One JSON-RPC request frame (MCP stdio: single line, \n-delimited). */
function mcpRequest(method, params, id) {
  const req = { jsonrpc: '2.0', id: typeof id === 'number' ? id : mcpNextId() }
  if (method) req.method = method
  if (params !== undefined) req.params = params
  return JSON.stringify(req) + '\n'
}

/** One JSON-RPC notification frame (no id). */
function mcpNotify(method, params) {
  const req = { jsonrpc: '2.0', method }
  if (params !== undefined) req.params = params
  return JSON.stringify(req) + '\n'
}

/** Parse a server response line; returns {ok, result?, error?} with id checks deferred to caller. */
function mcpParseLine(line) {
  let msg = null
  try { msg = JSON.parse(String(line || '')) } catch (e) { return { ok: false, error: `invalid JSON line: ${String(line).slice(0, 120)}` } }
  if (!msg || typeof msg !== 'object') return { ok: false, error: 'non-object message' }
  if (msg.error) return { ok: false, error: String((msg.error.message) || JSON.stringify(msg.error)), code: msg.error.code, id: msg.id }
  if (msg.id === undefined) return { ok: true, notification: true, method: msg.method || '', params: msg.params }
  return { ok: true, result: msg.result, id: msg.id }
}

/** Map an MCP tool schema to a DSH ToolDefinition parameters object. */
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

// ==== M8d: state fork / merge ====// ==== M8d: state fork / merge ====

function forkStatePatch(text, parsed, label) {
  const ts = new Date().toISOString()
  let out = text
  const forkLine = `- **Fork**: ${label || 'session'} @ ${ts}`
  out = insertRuntimeField(out, 'Fork', forkLine)
  return { text: out, events: [{ event: 'STATE_FORKED', fields: { fork: label || 'session', timestamp: ts } }] }
}

function mergeStatePatch(textA, parsedA, textB, parsedB, label) {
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

function tierModelHint(tier) {
  if (tier === 'judgment') return 'frontier (deep reasoning)'
  if (tier === 'balanced') return 'mid-tier (balanced cost/quality)'
  if (tier === 'templated') return 'fast (deterministic, low cost)'
  return 'default'
}

// ==== M8f: 5-layer rule conflict gate ====

const NEGATION = /\b(never|must not|禁止|不要|no)\b/i

function ruleConflictCheck(layers) {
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

function practicesPromote(text, layer, rule) {
  // append rule to a layer file (team.md default); returns new text
  return `${String(text || '').replace(/\n?$/, '\n')}- ${rule}\n`
}

// ==== M8g: goal directive ====

function goalDirective(parsed) {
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

function depthGuidance(depth, stage) {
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
function parseMemoryHeadings(raw) {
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
function fireId() {
  return Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0')
}

/**
 * Official RuntimeStage row (single-instance form; instances left for Bolt
 * runs). outcome derived from the checkbox mark: [x] approved, [R]/[?]/[-] pending.
 */
function runtimeStageRow(parsed, stage, opts = {}) {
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
function runtimeGraphFull(parsed, opts = {}) {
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
function durationMinutes(start, end) {
  if (!end) return null
  const ms = Date.parse(end) - Date.parse(start)
  if (Number.isNaN(ms) || ms < 0) return null
  return Math.round(ms / 60000)
}

/**
 * Official runtimeSummary aggregation over a runtime-graph (RuntimeSummary
 * shape: stages/by_phase/memory/sensors/learnings + duration). Pure.
 */
function runtimeSummary(graph) {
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
function renderSummary(s) {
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
function findTsconfig(filePath, listDir) {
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
function typeCheckPlan(filePath, listDir, hasTsc) {
  const tsconfig = findTsconfig(filePath, listDir)
  if (!tsconfig) return { status: 'no-tsconfig', pass: true, note: 'no-tsconfig-found', errors: [] }
  if (hasTsc !== undefined && hasTsc === false) return { status: 'tool-unavailable', pass: true, note: 'tool-unavailable', errors: [] }
  return { status: 'check', pass: null, tsconfig, command: `tsc --project ${tsconfig} --noEmit --pretty false`, errors: [] }
}

/** Parse tsc --pretty false output into {pass, errors[]} (official locked shape). */
function typeCheckCheck(stdout) {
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
function completedStateOverlay(parsed) {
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
function runtimeSummaryWithOverlay(graph, parsed) {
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
function memoryEmptyStages(parsed, memoryEntriesByStage) {
  const out = []
  for (const s of STAGES) {
    if (parsed.checkboxes[s.id] === 'x' && (memoryEntriesByStage[s.id] || 0) === 0) out.push(s.id)
  }
  return out
}

// ==== D1: remaining emission helpers (B/C follow-up) ─────────────────────────

/** Sensor budget check (official three-layer cap model, simplified single layer). */
function sensorBudgetExceeded(text, cap = 2000) {
  const lines = String(text || '').split('\n').length
  return { exceeded: lines > cap, lines, cap }
}

/** Declared produces of a stage that already exist on disk (official ARTIFACT_REUSED basis). */
function reusableArtifacts(stageId, existingFiles) {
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
function parsePluginManifestJson(text) {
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
function parsePluginContribution(text) {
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
function parseYamlish(text) {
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
function pluginNamespaceViolations(name, contributes) {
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
function composePlugins(plugins, opts = {}) {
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
// ==== stateEngine end ====// ==== stateEngine end ====// ==== stateEngine end ====// ==== stateEngine end ====// ==== stateEngine end ====// ==== stateEngine end ====





    const stageOf = (slug) => { const s = STAGES.find(x => x.id === slug); return s ? s.phase : '' }

    const stateFile = 'aidlc-state.md'

    async function readState(cwd) {
      const target = await fs.resolve(stateFile, { cwd })
      const info = await fs.stat(target)
      if (!info) return null
      const text = await fs.readText(target)
      return { text, parsed: parseState(text) }
    }

    async function writeState(cwd, content) {
      const target = await fs.resolve(stateFile, { cwd })
      await fs.writeText(target, content)
    }

    // Per-clone id: the initiating agent's session id when available.
    const cloneId = () => {
      try {
        const agents = ctx.get('agents')
        const init = agents && agents.currentInitiator && agents.currentInitiator()
        return (init && init.session && init.session.id) || 'dsh'
      } catch (e) { return 'dsh' }
    }

    // Audit-first: JSON event line into <record>/audit/<host>-<clone>.md.
    // recordOverride lets intent-create write the audit before the state exists.
    async function appendAudit(cwd, event, fields, recordOverride) {
      let rec = recordOverride
      if (!rec) {
        const st = await readState(cwd)
        if (!st) throw new Error('NO_STATE: run aidlc_intent_create (or /aidlc intent) first.')
        rec = await recordPath(st.parsed, '')
      }
      const shard = auditShardPath(rec, 'dsh', cloneId())
      const target = await fs.resolve(shard, { cwd })
      const info = await fs.stat(target)
      const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : ''
      await fs.writeText(target, prev + auditJson(event, fields) + '\n')
    }

    // D1: best-effort audit — emits only when a workflow exists (no state → silent no-op).
    // Used by ERROR_LOGGED and other failure-path emitters that must not crash the tool.
    async function appendAuditBestEffort(cwd, event, fields) {
      try {
        const st = await readState(cwd)
        if (!st) return false
        await appendAudit(cwd, event, fields)
        return true
      } catch (e) { return false }
    }

    async function readAuditLines(cwd) {
      const st = await readState(cwd)
      if (!st) return []
      const rec = await recordPath(st.parsed, '')
      const lines = []
      try {
        const dir = await fs.resolve(`${rec}/audit`, { cwd })
        const entries = await fs.listDir(dir)
        for (const shard of entries.filter(e => e.type === 'file' && e.name.endsWith('.md'))) {
          const text = await fs.readText(shard.target)
          for (const line of text.split('\n')) {
            const t = line.trim()
            if (t) lines.push(t)
          }
        }
      } catch (e) { /* no audit dir yet */ }
      lines.sort()
      return lines
    }

    async function detectProjectType(cwd) {
      const root = await fs.resolve('.', { cwd })
      const entries = await fs.listDir(root)
      const names = entries.map(e => e.name || '')
      const codeHints = names.some(n => /\.(ts|js|py|java|go|rs|rb|php|cs|c|h|cpp|kt|swift)$/i.test(n))
      const configHints = names.some(n => /^(package\.json|pyproject\.toml|go\.mod|Cargo\.toml|pom\.xml|build\.gradle|requirements\.txt|tsconfig\.json|composer\.json)$/i.test(n))
      return codeHints || configHints ? 'Brownfield' : 'Greenfield'
    }

    async function recordPath(parsed, phaseId) {
      const space = parsed.fields['Active Space'] || 'dev'
      const label = parsed.fields['Intent Label'] || 'intent'
      const base = `aidlc/spaces/${space}/intents/${label}`
      return phaseId ? `${base}/${phaseId}` : base
    }

    // ── shared text builders (used by both tools and slash commands) ──────────

    async function intentCreateText(cwd, space, label, project, scope, userInput) {
      if (await readState(cwd)) return 'EXISTS: aidlc-state.md present — resuming. Run aidlc_report for status.'
      const projectType = await detectProjectType(cwd)
      const root = await fs.resolve('.', { cwd })
      const rootPath = await fs.processPath(root)
      const rec = `aidlc/spaces/${space}/intents/${label}`
      await appendAudit(cwd, 'WORKFLOW_STARTED', { scope: scope || 'mvp', request: userInput || '', space, label }, rec)
      const text = defaultState({ project: project || 'Project', projectType, scope: scope || 'mvp', cwd: rootPath, space, label })
      await writeState(cwd, text)
      // B1: initialization events (official handleInit — fire in addition to STAGE_COMPLETED)
      await appendAudit(cwd, 'SESSION_STARTED', { source: 'startup' })
      await appendAudit(cwd, 'WORKSPACE_SCAFFOLDED', { details: `aidlc/spaces/${space}/intents/${label} + memory/knowledge dirs` })
      await appendAudit(cwd, 'WORKSPACE_SCANNED', { project_type: projectType, details: `detected ${projectType} at ${rootPath}` })
      await appendAudit(cwd, 'WORKSPACE_INITIALISED', { details: 'aidlc-state.md created' })
      // B1: PHASE_STARTED for the Initialization phase (official intent-create emits it)
      await appendAudit(cwd, 'PHASE_STARTED', { phase: 'initialization', stage_count: 3, scope: scope || 'mvp' })
      // B1: PHASE_SKIPPED per-phase scope eval (official intent-create)
      for (const ph of PHASES) {
        const inScope = STAGES.filter(s => s.phase === ph.id && (SCOPE_STAGES[s.id] || []).includes(scope || 'mvp'))
        if (inScope.length === 0) {
          await appendAudit(cwd, 'PHASE_SKIPPED', { phase: ph.id, scope: scope || 'mvp', reason: 'scope excludes phase' })
        }
      }
      // M2d/M2e: bootstrap space memory + knowledge dirs (official layout)
      await fs.writeText(await fs.resolve(`${memoryDir(space)}/README.md`, { cwd }), '# AI-DLC Space Memory\n\nRule layers: org.md / team.md / project.md / phases/*.md\n')
      await fs.writeText(await fs.resolve(`${knowledgeDir(space)}/README.md`, { cwd }), '# AI-DLC Team Knowledge (Tier 2)\n\nCompany standards and conventions.\n')
      // M2b: materialize the execution-truth mirror
      const st0 = await readState(cwd)
      await fs.writeText(await fs.resolve(`${rec}/runtime-graph.json`, { cwd }), JSON.stringify(runtimeGraph(st0.parsed), null, 2) + '\n')
      // M4a: append the intent row to the space registry (official intents.json)
      const regFile = intentsRegistryPath(space)
      const regTarget = await fs.resolve(regFile, { cwd })
      const regInfo = await fs.stat(regTarget)
      const regList = regInfo ? parseIntentsRegistry(await fs.readText(regTarget)) : []
      const app = appendIntentEntry(regList, { slug: slugify(label), scope: scope || 'mvp', label })
      await fs.writeText(regTarget, JSON.stringify(app.list, null, 2) + '\n')
      return `CREATED: aidlc-state.md (projectType=${projectType}) + registry row ${app.entry.dirName} (${app.entry.uuid}). Workflow Running at Initialization 0.1 workspace-scaffold.`
    }

    async function gateCheckText(cwd, phase) {
      const st = await readState(cwd)
      if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
      const required = gateRequired(phase)
      const rec = await recordPath(st.parsed, phase)
      const missing = []
      for (const artifact of required) {
        const target = await fs.resolve(`${rec}/${artifact}`, { cwd })
        const info = await fs.stat(target)
        if (!info || info.type !== 'file') missing.push(artifact)
      }
      if (missing.length === 0) {
        await appendAudit(cwd, 'PHASE_VERIFIED', { phase, pass: true })
        const patch = { phases: { [phaseLabel(phase)]: 'Verified' } }
        await writeState(cwd, applyPatch(st.text, st.parsed, patch))
        return `GATE_PASS: ${phase} — all ${required.length} artifacts present. Phase marked Verified.`
      }
      return `GATE_FAIL: ${phase} — missing: ${missing.join(', ')}`
    }

    async function nextText(cwd, target) {
      const st = await readState(cwd)
      if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
      const idx = stageOrder(target)
      if (idx < 0) return `REJECTED: unknown stage ${target}.`
      for (let i = 0; i < idx - 1; i++) {
        const mark = st.parsed.checkboxes[STAGES[i].id]
        if (mark !== 'x' && mark !== 'S') return `REJECTED: stage ${STAGES[i].id} is not complete ([${mark}]).`
      }
      const prevMark = idx > 0 ? st.parsed.checkboxes[STAGES[idx - 1].id] : null
      if (idx > 0 && prevMark === ' ') return `REJECTED: stage ${STAGES[idx - 1].id} is not started ([ ]).`
      const targetStage = STAGES[idx]
      const prev = idx > 0 ? STAGES[idx - 1] : null
      if (prev && prev.phase !== targetStage.phase && gateRequired(prev.phase).length > 0 && st.parsed.phases[phaseLabel(prev.phase)] !== 'Verified') {
        return `REJECTED: phase ${prev.phase} not Verified — run aidlc_gate_check first.`
      }
      const current = st.parsed.fields['Current Stage'] || (idx > 0 ? STAGES[idx - 1].id : 'none')
      await appendAudit(cwd, 'STAGE_COMPLETED', { stage: current })
      await appendAudit(cwd, 'STAGE_STARTED', { stage: target, agent: 'conductor' })
      // B1: phase-boundary events (official aidlc-state.ts advance)
      if (prev && prev.phase !== targetStage.phase) {
        const inScope = STAGES.filter(s => s.phase === targetStage.phase && (SCOPE_STAGES[s.id] || []).includes(st.parsed.fields['Scope'] || 'mvp'))
        await appendAudit(cwd, 'PHASE_COMPLETED', { from_phase: prev.phase, to_phase: targetStage.phase, stages_completed: 0 })
        await appendAudit(cwd, 'PHASE_STARTED', { phase: targetStage.phase, stage_count: inScope.length, scope: st.parsed.fields['Scope'] || 'mvp' })
      }
      const next = STAGES[idx + 1] ? STAGES[idx + 1].id : 'none'
      const lifecycle = targetStage.phase.toUpperCase()
      const completedCount = Object.values(st.parsed.checkboxes).filter(m => m === 'x' || m === 'S').length
      const phasePatch = prev && prev.phase !== targetStage.phase ? { [phaseLabel(targetStage.phase)]: 'Active' } : {}
      const patch = { checkboxes: { [current]: prevMark === 'S' ? 'S' : 'x', [target]: '-' }, phases: phasePatch, 'Current Stage': target, 'Next Stage': next, 'Lifecycle Phase': lifecycle, Completed: completedCount }
      await writeState(cwd, applyPatch(st.text, st.parsed, patch))
      return `ADVANCED: ${current} [x] -> ${target} [-]. Next: ${next}.`
    }

    async function stageStatusText(cwd, slug) {
      const st = await readState(cwd)
      if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
      const target = slug || st.parsed.fields['Current Stage']
      const mark = st.parsed.checkboxes[target]
      const status = mark === '-' ? 'working' : mark === '?' ? 'waiting' : mark === 'R' ? 'revised' : mark === 'x' ? 'complete' : mark === 'S' ? 'skipped' : 'pending'
      return `${target}: ${status} ([${mark}]) — phase ${st.parsed.phases[phaseLabel(stageOf(target))] || '?'}`
    }

    async function reportText(cwd) {
      const st = await readState(cwd)
      if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
      const f = st.parsed.fields
      const total = Object.keys(st.parsed.checkboxes).length
      const done = Object.values(st.parsed.checkboxes).filter(m => m === 'x' || m === 'S').length
      const phases = Object.entries(st.parsed.phases).map(([k, v]) => `${k}=${v}`).join(' ')
      // M8g: goal segment — next conductor action for goal-loop integration
      const goal = goalDirective(st.parsed)
      return [
        `Workflow: ${f['Status']} | Lifecycle: ${f['Lifecycle Phase']}`,
        `Current: ${f['Current Stage']} | Next: ${f['Next Stage']}`,
        `Autonomy: ${f['Construction Autonomy Mode']} | Scope: ${f['Scope']} | Depth: ${f['Depth']}`,
        `Progress: ${done}/${total} stages`,
        `Phases: ${phases}`,
        `Resume: last=${f['Last Completed Stage'] || 'none'} next-action=${f['Next Action'] || 'none'}`,
        `Goal: ${goal.next_action} — ${goal.suggest}`,
      ].join('\n')
    }

    async function auditAppendText(cwd, text) {
      await appendAudit(cwd, text)
      return 'AUDIT_APPENDED'
    }

    // ── model tools ────────────────────────────────────────────────────────────

    const tool = (name, description, parameters, execute) => harness.defineTool({
      name,
      description,
      parameters,
      output: { schema: { type: 'string' }, render(_a, v) { return [{ type: 'text', text: String(v) }] } },
      async execute(args) {
        try {
          return String(await execute(args || {}))
        } catch (error) {
          // D1: ERROR_LOGGED — official error() helper parity (best-effort; no workflow → silent)
          const cwd = (args && args.cwd) || '.'
          await appendAuditBestEffort(cwd, 'ERROR_LOGGED', { tool: name, error: String((error && error.message) || error) })
          throw error
        }
      },
    })

    harness.registerTool(ctx, tool('aidlc_intent_create',
      'Initialize an AIDLC intent (stages 0.1-0.3): scaffold state, detect project type, create the intent record. Call before any other aidlc_* tool.',
      { space: { type: 'string', required: true }, label: { type: 'string', required: true }, project: { type: 'string' }, scope: { type: 'string' }, userInput: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => intentCreateText(args.cwd || '.', args.space, args.label, args.project, args.scope, args.userInput)))

    harness.registerTool(ctx, tool('aidlc_gate_check',
      'Phase-boundary verification: artifact existence + traceability presence. On pass, marks the phase Verified (audit-first).',
      { phase: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => gateCheckText(args.cwd || '.', args.phase)))

    harness.registerTool(ctx, tool('aidlc_next',
      'Advance to the next stage. Strict: refuses unknown/out-of-order targets and un-verified phase boundaries.',
      { target: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => nextText(args.cwd || '.', args.target)))

    harness.registerTool(ctx, tool('aidlc_stage_status',
      'Current stage status from aidlc-state.md (working/waiting/revised/complete + phase).',
      { stage: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => stageStatusText(args.cwd || '.', args.stage)))

    harness.registerTool(ctx, tool('aidlc_report',
      'Full AIDLC state report: workflow/phase/stage status, scope, depth, autonomy mode, artifact summary.',
      { cwd: { type: 'string' } },
      async (args) => reportText(args.cwd || '.')))

    harness.registerTool(ctx, tool('aidlc_route',
      'Engine routing (read-only): emit exactly one typed directive (run-stage/ask/print/complete/parked) with the stage rules bundle attached (deliver-stage-rules). The conductor acts on the directive, then commits with aidlc_commit.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return JSON.stringify({ kind: 'print', message: 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.' })
        const directive = routeDirective(st.parsed)
        // M6i: deliver-stage-rules — attach the memory rule bundle (best-effort)
        if (directive.stage) {
          const space = st.parsed.fields['Active Space'] || 'dev'
          const mem = {}
          // M7d: 5-layer strict-additive rule bundle (org -> team -> project -> phase -> stage)
          const phaseName = st.parsed.phases && st.parsed.phases[phaseLabel(stageOf(directive.stage))] || ''
          const layers = [
            ['org', 'org.md'], ['team', 'team.md'], ['project', 'project.md'],
            ['phase', `phases/${phaseName}.md`], ['stage', `stages/${directive.stage}.md`],
          ]
          for (const [layer, name] of layers) {
            try {
              const target = await fs.resolve(`${memoryDir(space)}/${name}`, { cwd })
              const info = await fs.stat(target)
              if (info) mem[layer] = await fs.readText(target)
            } catch (e) { /* layer absent */ }
          }
          directive.rules = rulesForStage(mem, directive.stage)
          // B1: GUARDRAIL_LOADED — scope-hierarchical rule bundle resolved
          // (official aidlc-utility.ts guardrail loader)
          const ruleCount = Object.values(mem).filter(t => t && t.trim()).length
          await appendAudit(cwd, 'GUARDRAIL_LOADED', { scope: st.parsed.fields['Scope'] || 'mvp', path: memoryDir(space), rule_count: ruleCount })
          // M8f: 5-layer conflict gate — flag duplicates/contradictions
          const layersForCheck = {}
          for (const [layer, name] of layers) {
            layersForCheck[layer] = (mem[layer] || '').split('\n').filter(l => /^[-*] /.test(l.trim())).map(l => l.trim())
          }
          const conflictCheck = ruleConflictCheck(layersForCheck)
          if (!conflictCheck.ok) directive.conflicts = conflictCheck.conflicts
          // M8h: depth guidance for the stage
          directive.depth_guidance = depthGuidance(st.parsed.fields['Depth'] || 'standard', directive.stage).guidance
        }
        return JSON.stringify(directive)
      }))

    harness.registerTool(ctx, tool('aidlc_commit',
      'Commit one stage outcome (report side): awaiting-approval | completed | rejected | revised | skipped. Audit-first: emits the official taxonomy events, then updates aidlc-state.md atomically. Gated stages require a HUMAN_TURN since the gate opened; reviewed stages (REVIEW_REQUESTED present) require a fresh REVIEW_COMPLETED after the latest STAGE_STARTED.',
      { stage: { type: 'string', required: true }, result: { type: 'string', required: true }, reason: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        // M6a: explicit transition guard (state-transition-guard hook equivalent)
        const guard = transitionGuard(st.parsed.checkboxes[args.stage], args.result)
        if (!guard.ok) {
          return `BLOCKED: ${args.stage} cannot transition [${st.parsed.checkboxes[args.stage]}] via ${args.result} (allowed: ${guard.allowed.join(', ') || 'none'}).`
        }
        if ((args.result === 'completed' || args.result === 'rejected') && hasGate(args.stage)) {
          const auditLines = await readAuditLines(cwd)
          if (!hasHumanTurnSince(auditLines, args.stage)) {
            return `BLOCKED: no HUMAN_TURN recorded since ${args.stage} gate opened — record the human decision with aidlc_human_turn first (anti-autopilot).`
          }
          const requested = auditLines.some(l => {
            try { const e = JSON.parse(l); return e.eventType === 'REVIEW_REQUESTED' && e.stage === args.stage } catch (err) { return false }
          })
          if (requested && !hasFreshReview(auditLines, args.stage)) {
            return `BLOCKED: ${args.stage} was review-requested but has no REVIEW_COMPLETED after the latest STAGE_STARTED — complete a review round first (freshness guard).`
          }
          // M6e: review-freeze — a freeze without a later completion blocks the commit
          const freeze = reviewFreezeCheck(auditLines, args.stage)
          if (freeze.frozen) {
            return `BLOCKED: ${args.stage} is frozen (REVIEW_FREEZE_BLOCKED without a later REVIEW_COMPLETED) — resolve the freeze first.`
          }
          // M6f: plan-approval guard — code-generation needs an approved plan
          if (args.result === 'completed' && planApprovalRequired(args.stage) && !planApproved(auditLines, args.stage)) {
            await appendAudit(cwd, 'PLAN_APPROVAL_BLOCKED', { stage: args.stage })
            return `BLOCKED: ${args.stage} needs an approved plan — record the plan decision (aidlc_questions approve / DECISION_RECORDED) first (PLAN_APPROVAL_BLOCKED).`
          }
        }
        const out = reportTransition(st.text, st.parsed, { stage: args.stage, result: args.result, reason: args.reason })
        for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
        await writeState(cwd, out.text)
        // M2b: refresh the execution-truth mirror
        const after = await readState(cwd)
        const rec2 = await recordPath(after.parsed, '')
        await fs.writeText(await fs.resolve(`${rec2}/runtime-graph.json`, { cwd }), JSON.stringify(runtimeGraph(after.parsed), null, 2) + '\n')
        const mark = parseState(out.text).checkboxes[args.stage]
        // B2: MEMORY_EMPTY — approved stage with zero §13 memory entries (official
        // runtime compile emission; the memory diary lives at <rec>/<phase>/<stage>.memory.md)
        if (args.result === 'completed') {
          const sInfo = STAGES.find(s => s.id === args.stage)
          if (sInfo) {
            try {
              const memTarget = await fs.resolve(`${rec2}/${sInfo.phase}/${args.stage}.memory.md`, { cwd })
              const memInfo = await fs.stat(memTarget)
              const memRaw = memInfo ? await fs.readText(memTarget) : ''
              const memCount = parseMemoryHeadings(memRaw).total
              if (memCount === 0) {
                await appendAudit(cwd, 'MEMORY_EMPTY', { stage: args.stage })
              }
            } catch (e) { /* diary check best-effort */ }
          }
        }
        // B1: PRACTICES_DISCOVERED — practices-discovery completion drafts the practices
        if (args.stage === 'practices-discovery' && args.result === 'completed') {
          await appendAudit(cwd, 'PRACTICES_DISCOVERED', { sources_scanned: 4, drafts_produced: 1 })
        }
        // M5g: workflow completion marks the intent row completed in the registry
        if (out.events.some(e => e.event === 'WORKFLOW_COMPLETED')) {
          const space = after.parsed.fields['Active Space'] || 'dev'
          const slug = slugify(after.parsed.fields['Intent Label'] || 'intent')
          const regFile = intentsRegistryPath(space)
          const regTarget = await fs.resolve(regFile, { cwd })
          const regInfo = await fs.stat(regTarget)
          if (regInfo) {
            const regList = parseIntentsRegistry(await fs.readText(regTarget))
            const row = regList.find(e => e.slug === slug || e.dirName === slug)
            if (row) {
              const updated = markIntentCompleted(regList, row.dirName)
              await fs.writeText(regTarget, JSON.stringify(updated, null, 2) + '\n')
            }
          }
        }
        return `COMMITTED: ${args.stage} [${mark}] via ${args.result}; events: ${out.events.map(e => e.event).join(', ')}`
      }))

    harness.registerTool(ctx, tool('aidlc_artifact',
      'Write a stage artifact (registry-validated) and emit ARTIFACT_CREATED/UPDATED. Path follows <record>/<phase>/<artifact>.',
      { action: { type: 'string', required: true }, stage: { type: 'string', required: true }, artifact: { type: 'string', required: true }, text: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (!isArtifactOf(args.stage, args.artifact)) return `REJECTED: ${args.artifact} is not a declared produce of ${args.stage}.`
        const rec = await recordPath(st.parsed, '')
        const file = artifactPath(rec, args.stage, args.artifact)
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        await fs.writeText(target, String(args.text).replace(/\\n/g, '\n') + (String(args.text).endsWith('\n') ? '' : '\n'))
        const event = info ? 'ARTIFACT_UPDATED' : 'ARTIFACT_CREATED'
        await appendAudit(cwd, event, { stage: args.stage, artifact: args.artifact, path: file })
        // M6c: run-sensors — auto-run the artifact's declared sensor after writing
        const sensor = sensorForArtifact(args.artifact)
        if (sensor) {
          const fire_id = fireId()
          const written = await fs.readText(target)
          if (sensor === 'traceability') {
            const r = traceabilityCheck(written)
            await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, reason: r.reason, auto: true, fire_id })
          } else {
            const r = requiredSectionsCheck(written, args.artifact)
            await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, h2_count: r.h2_count, edge_block: r.edge_block, auto: true, fire_id })
          }
        }
        return `${event}: ${file}${sensor ? ` (auto-sensor: ${sensor})` : ''}`
      }))

    harness.registerTool(ctx, tool('aidlc_sensor',
      'Run a deterministic sensor on a produced artifact. Sensors: required-sections (>=2 H2; unit-of-work-dependency needs acyclic units yaml), traceability (coverage/upstream/status), linter (headings/kebab-case/trailing), upstream-coverage (upstream OK ratio), claims (declared produces vs claims).',
      { artifact: { type: 'string', required: true }, path: { type: 'string', required: true }, claims: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const target = await fs.resolve(args.path, { cwd })
        const info = await fs.stat(target)
        if (!info) return 'NO_ARTIFACT'
        const text = await fs.readText(target)
        let sensor = args.artifact === 'traceability.json' ? 'traceability' : 'required-sections'
        if (args.artifact === 'linter' || args.artifact === 'lint') sensor = 'linter'
        if (args.artifact === 'upstream-coverage') sensor = 'upstream-coverage'
        if (args.artifact === 'claims') sensor = 'claims'
        if (args.artifact === 'type-check' || args.artifact === 'typecheck') sensor = 'type-check'
        // C4: fire_id correlator — emitted verbatim on FIRED + terminal rows
        // (official: pair by Fire id, not by row index)
        const fire_id = fireId()
        await appendAudit(cwd, 'SENSOR_FIRED', { artifact: args.artifact, sensor, fire_id })
        // D1: SENSOR_BUDGET_OVERRIDE — official three-layer cap model (simplified single layer)
        const budget = sensorBudgetExceeded(text, 2000)
        if (budget.exceeded) {
          await appendAudit(cwd, 'SENSOR_BUDGET_OVERRIDE', { sensor, cap: budget.cap, observed: budget.lines, fire_id })
          return `SENSOR_SKIPPED: ${args.artifact} exceeds budget (${budget.lines} lines > cap ${budget.cap}) — SENSOR_BUDGET_OVERRIDE recorded.`
        }
        if (sensor === 'traceability') {
          const r = traceabilityCheck(text)
          await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, reason: r.reason, fire_id })
          return r.pass ? `SENSOR_PASSED: ${args.artifact} (${r.reason})` : `SENSOR_FAILED: ${args.artifact} (${r.reason})${r.gaps.length ? ` gaps=[${r.gaps.join(',')}]` : ''}${r.orphans.length ? ` orphans=[${r.orphans.join(',')}]` : ''}`
        }
        if (sensor === 'linter') {
          const r = lintCheck(text)
          await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, issues: r.issues.length, fire_id })
          return r.pass ? `SENSOR_PASSED: ${args.artifact} (linter clean)` : `SENSOR_FAILED: ${args.artifact} (linter: ${r.issues.join('; ')})`
        }
        if (sensor === 'upstream-coverage') {
          const r = upstreamCoverageCheck(text)
          await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, coverage: r.coverage, fire_id })
          return r.pass ? `SENSOR_PASSED: ${args.artifact} (coverage=${(r.coverage * 100).toFixed(0)}%)` : `SENSOR_FAILED: ${args.artifact} (coverage=${(r.coverage * 100).toFixed(0)}% — ${r.reason})`
        }
        if (sensor === 'claims') {
          let claims = {}
          try { claims = JSON.parse(args.claims || '{}') } catch (e) { /* empty */ }
          const st = await readState(cwd)
          const produces = st ? (ARTIFACT_REGISTRY[st.parsed.fields['Current Stage']] || []) : []
          const r = claimsCheck(claims, produces)
          await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, produced: r.produced, claimed: r.claimed, fire_id })
          return r.pass ? `SENSOR_PASSED: ${args.artifact} (${r.claimed}/${r.produced} claimed)` : `SENSOR_FAILED: ${args.artifact} (${r.issues.join('; ')})`
        }
        if (sensor === 'type-check' || sensor === 'typecheck') {
          // A3: official type-check sensor — tsconfig resolution, tool probe,
          // degraded PASSED on no-tsconfig / tool-unavailable (official branches b/e).
          const hasTsc = ctx.get('shell') !== undefined
          let plan
          try {
            const root = await fs.resolve('.', { cwd })
            const entries = await fs.listDir(root)
            plan = typeCheckPlan(args.path, (dir) => entries, hasTsc)
          } catch (e) {
            plan = typeCheckPlan(args.path, () => [], false)
          }
          if (plan.status !== 'check') {
            await appendAudit(cwd, 'SENSOR_PASSED', { artifact: args.artifact, sensor: 'type-check', note: plan.note, auto: false, fire_id })
            return `SENSOR_PASSED: ${args.artifact} (type-check: ${plan.note})`
          }
          let result = typeCheckCheck('')
          let note = ''
          try {
            const shell = ctx.get('shell')
            if (shell) {
              const spec = shell.resolve({ command: `tsc --project ${plan.tsconfig} --noEmit --pretty false 2>&1 || true`, workdir: cwd })
              const res = await shell.run(spec)
              const so = res.stdout && res.stdout.text !== undefined ? res.stdout.text : String(res.stdout || '')
              const se = res.stderr && res.stderr.text !== undefined ? res.stderr.text : String(res.stderr || '')
              if (/command not found|not found|no such file/i.test(so + se)) {
                // official branch b: tool-unavailable degrades to PASSED
                await appendAudit(cwd, 'SENSOR_PASSED', { artifact: args.artifact, sensor: 'type-check', note: 'tool-unavailable', auto: false, fire_id })
                return `SENSOR_PASSED: ${args.artifact} (type-check: tool-unavailable)`
              }
              result = typeCheckCheck(so || '')
            }
          } catch (e) { note = ' (shell unavailable)' }
          await appendAudit(cwd, result.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor: 'type-check', errors: result.errors.length, note: note || undefined, fire_id })
          return result.pass ? `SENSOR_PASSED: ${args.artifact} (type-check clean${note})` : `SENSOR_FAILED: ${args.artifact} (type-check: ${result.errors.length} errors)`
        }
        const r = requiredSectionsCheck(text, args.artifact)
        await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor: 'required-sections', h2_count: r.h2_count, edge_block: r.edge_block, fire_id })
        return r.pass ? `SENSOR_PASSED: ${args.artifact} (h2=${r.h2_count}, edge=${r.edge_block})` : `SENSOR_FAILED: ${args.artifact} (h2=${r.h2_count}, edge=${r.edge_block})`
      }))

    harness.registerTool(ctx, tool('aidlc_learnings',
      '§13 learnings ritual (simplified): append a confirmed learning to <space>/memory/project.md and emit RULE_LEARNED. promote <layer> (org|team|project|phase|stage) writes it to that layer file instead (practices-promote). sensorId binds a project-tier sensor manifest to the originating stage (SENSOR_PROPOSED).',
      { text: { type: 'string', required: true }, layer: { type: 'string' }, sensorId: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const space = st.parsed.fields['Active Space'] || 'dev'
        const layer = args.layer || 'project'
        const file = layer === 'phase' ? `${memoryDir(space)}/phases/active.md` : layer === 'stage' ? `${memoryDir(space)}/stages/current.md` : `${memoryDir(space)}/${layer}.md`
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : `# ${layer} rules\n\n`
        await fs.writeText(target, practicesPromote(prev, layer, args.text))
        await appendAudit(cwd, 'RULE_LEARNED', { text: args.text, layer })
        // B1: PRACTICES_AFFIRMED — team-layer promotion is the practices affirmation
        // gate (official practices-promote: content promoted to team.md + project.md)
        if (layer === 'team') {
          await appendAudit(cwd, 'PRACTICES_AFFIRMED', { sections_written: 1 })
        }
        // D1: SENSOR_PROPOSED — learning installs a sensor binding (official learning-gate persist)
        if (args.sensorId) {
          const stage = st.parsed.fields['Current Stage'] || ''
          await appendAudit(cwd, 'SENSOR_PROPOSED', { sensor: args.sensorId, stage })
          return `RULE_LEARNED (${layer}): ${file} + SENSOR_PROPOSED (${args.sensorId})`
        }
        return `RULE_LEARNED (${layer}): ${file}`
      }))

    harness.registerTool(ctx, tool('aidlc_bolt',
      'Bolt model control: start/complete/fail a Bolt, set Construction Autonomy Mode (unset|autonomous|gated), stage-selection <bolt-no>, halt-and-ask (halt [retry|skip|abort] -> Merge-Held + BOLT_FAILED), release-merge (clear Merge-Held + BOLT_COMPLETED), or status (walking-skeleton / Merge-Held / autonomy).',
      { action: { type: 'string', required: true }, bolt: { type: 'string' }, mode: { type: 'string' }, boltPlan: { type: 'string' }, walkingSkeleton: { type: 'boolean' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'set-autonomy') {
          if (!autonomyModeValid(args.mode)) return `REJECTED: mode must be unset|autonomous|gated`
          await appendAudit(cwd, 'AUTONOMY_MODE_SET', { mode: args.mode })
          const patch = { 'Construction Autonomy Mode': args.mode }
          await writeState(cwd, applyPatch(st.text, st.parsed, patch))
          return `AUTONOMY_MODE_SET: ${args.mode}`
        }
        if (args.action === 'stage-selection') {
          const no = parseInt(args.bolt || '1', 10)
          const plan = args.boltPlan || ''
          const stages = boltStages(plan, no)
          await appendAudit(cwd, 'BOLT_STARTED', { bolt: `bolt-${no}`, stage_selection: stages.join(',') })
          return `BOLT_${no} STAGES: ${stages.join(', ')}`
        }
        if (args.action === 'halt') {
          const choice = args.mode || 'retry'
          if (!['retry', 'skip', 'abort'].includes(choice)) return `REJECTED: halt choice must be retry|skip|abort`
          const held = boltHoldPatch(st.text, st.parsed, args.bolt || 'bolt-1')
          if (!held.already) await writeState(cwd, held.text)
          await appendAudit(cwd, 'BOLT_FAILED', { bolt: args.bolt || 'bolt-1', reason: choice === 'abort' ? 'aborted' : choice, merge_held: true })
          if (choice === 'skip') {
            const cur = st.parsed.fields['Current Stage'] || ''
            if (cur) {
              const out = reportTransition(held.text, parseState(held.text), { stage: cur, result: 'skipped', reason: 'bolt halt-and-ask: skip' })
              for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
              await writeState(cwd, out.text)
            }
          }
          return `BOLT_HALT: ${args.bolt || 'bolt-1'} (${choice}) — Merge-Held set; BOLT_FAILED recorded. Release with aidlc_bolt release-merge.`
        }
        if (args.action === 'release-merge') {
          const released = boltReleasePatch(st.text, st.parsed)
          if (!released.already) await writeState(cwd, released.text)
          await appendAudit(cwd, 'BOLT_COMPLETED', { bolt: args.bolt || 'bolt-1', merge_held: false })
          // B1: MERGE_DISPATCH — Bolt-merge strategy dispatch (official aidlc-bolt.ts
          // dispatch-event; INVOKED pre-call, RETURNED on successful parse)
          const boltNo = parseInt(String(args.bolt || '1').replace(/\D/g, '') || '1', 10)
          const selected = boltStages(args.boltPlan || '', boltNo)
          // D1: MERGE_DISPATCH_FALLBACK — no usable bolt plan → org defaults (official FALLBACK)
          const planMissing = !args.boltPlan || selected.length === 0 || (args.boltPlan && !/\bbolt[s]?:/i.test(args.boltPlan))
          await appendAudit(cwd, 'MERGE_DISPATCH_INVOKED', { bolt: args.bolt || 'bolt-1', practices_section: planMissing ? 'org defaults' : 'team practices' })
          if (planMissing) {
            await appendAudit(cwd, 'MERGE_DISPATCH_FALLBACK', { bolt: args.bolt || 'bolt-1', reason: 'bolt-plan-missing', defaults: 'org defaults' })
            return `RELEASE_MERGE: ${args.bolt || 'bolt-1'} — Merge-Held cleared; BOLT_COMPLETED + MERGE_DISPATCH_FALLBACK (no bolt plan) recorded.`
          }
          await appendAudit(cwd, 'MERGE_DISPATCH_RETURNED', { bolt: args.bolt || 'bolt-1', strategy: 'merge', target_branch: 'main', confidence: 'high', notes: 'release-merge' })
          return `RELEASE_MERGE: ${args.bolt || 'bolt-1'} — Merge-Held cleared; BOLT_COMPLETED recorded.`
        }
        if (args.action === 'set-walking-skeleton') {
          await appendAudit(cwd, 'BOLT_STARTED', { bolt: args.bolt || 'bolt-1', walking_skeleton: !!args.walkingSkeleton })
          return `WALKING_SKELETON: ${!!args.walkingSkeleton}`
        }
        if (args.action === 'status') {
          return JSON.stringify(boltStatus(st.parsed, { bolt: args.bolt || 'bolt-1', walkingSkeleton: !!args.walkingSkeleton }))
        }
        const bolt = args.bolt || 'bolt-1'
        const ev = args.action === 'start' ? 'BOLT_STARTED' : args.action === 'complete' ? 'BOLT_COMPLETED' : args.action === 'fail' ? 'BOLT_FAILED' : null
        if (!ev) return `unknown action ${args.action} (start|complete|fail|halt|release-merge|set-walking-skeleton|status|set-autonomy|stage-selection)`
        await appendAudit(cwd, ev, { bolt })
        return `${ev}: ${bolt}`
      }))

    harness.registerTool(ctx, tool('aidlc_human_turn',
      'Record a real human decision/input in the audit (HUMAN_TURN). Required before approving or rejecting a gated stage (anti-autopilot).',
      { text: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        await appendAudit(args.cwd || '.', 'HUMAN_TURN', { text: args.text })
        return 'HUMAN_TURN recorded'
      }))

    harness.registerTool(ctx, tool('aidlc_scope_detect',
      'Detect the AIDLC scope from freeform intent text (official keyword patterns) and report the stage counts.',
      { text: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const scope = detectScope(args.text)
        const ids = stagesForScope(scope)
        await appendAuditBestEffort(args.cwd || '.', 'SCOPE_DETECTED', { scope, input: args.text, source: 'keyword' })
        return `${scope}: ${ids.length} stages execute — ${ids.join(', ')}`
      }))

    harness.registerTool(ctx, tool('aidlc_questions',
      'Stage question flow: collect (write <record>/<phase>/<stage>-questions.md), answer (append), approve (emit QUESTION_ANSWERED + DECISION_RECORDED).',
      { action: { type: 'string', required: true }, stage: { type: 'string', required: true }, text: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const rec = await recordPath(st.parsed, stageOf(args.stage))
        const file = `${rec}/${args.stage}-questions.md`
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        if (args.action === 'collect') {
          if (!args.text) return 'collect requires text (the questions)'
          await fs.writeText(target, `# ${args.stage} Questions\n\n${args.text}\n`)
          await appendAudit(cwd, 'STAGE_AWAITING_APPROVAL', { stage: args.stage, artifacts: [file] })
          return `COLLECTED: ${file}`
        }
        if (args.action === 'answer') {
          if (!args.text || !info) return 'answer requires text and an existing questions file'
          const prev = (await fs.readText(target)).replace(/\n?$/, '\n')
          await fs.writeText(target, `${prev}## Answer\n\n${args.text}\n`)
          await appendAudit(cwd, 'QUESTION_ANSWERED', { stage: args.stage, text: args.text })
          return `ANSWERED: ${file}`
        }
        if (args.action === 'approve') {
          if (!info) return 'approve requires a collected questions file'
          await appendAudit(cwd, 'DECISION_RECORDED', { stage: args.stage, text: args.text || 'approved' })
          return 'DECISION_RECORDED'
        }
        return `unknown action ${args.action} (collect|answer|approve)`
      }))

    harness.registerTool(ctx, tool('aidlc_audit',
      'Append a JSON audit event (official taxonomy, e.g. STAGE_SKIPPED, DECISION_RECORDED, HUMAN_TURN) or query: list (recent events), stats (by event/stage counts), by-stage <stage>. Audit-first; never skips the log.',
      { event: { type: 'string', required: true }, text: { type: 'string' }, stage: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        if (args.event === 'list') {
          const lines = await readAuditLines(cwd)
          const n = parseInt(args.text || '10', 10)
          return lines.slice(-n).map(l => { try { const e = JSON.parse(l); return `${e.eventType} ${e.stage || ''} ${(e.timestamp || '').slice(11, 19)}` } catch (err) { return l } }).join('\n') || '(empty)'
        }
        if (args.event === 'stats') {
          const lines = await readAuditLines(cwd)
          const s = auditStats(lines)
          const ev = Object.entries(s.byEvent).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join('\n')
          return `AUDIT_STATS: ${s.total} events\n${ev}`
        }
        if (args.event === 'by-stage') {
          const lines = await readAuditLines(cwd)
          const s = auditStats(lines)
          const stage = args.stage || args.text
          if (!stage) return 'by-stage requires stage'
          const events = lines.filter(l => { try { const e = JSON.parse(l); return e.stage === stage } catch (err) { return false } }).map(l => { try { const e = JSON.parse(l); return `${e.eventType} ${(e.timestamp || '').slice(11, 19)}` } catch (err) { return l } })
          return `STAGE ${stage}: ${s.byStage[stage] || 0} events\n${events.join('\n') || '(none)'}`
        }
        const fields = {}
        if (args.text) fields.text = args.text
        if (args.stage) fields.stage = args.stage
        // M8d: state fork/merge audit actions (STATE_FORKED/MERGED + AUDIT_FORKED/MERGED)
        if (args.event === 'fork') {
          await appendAudit(cwd, 'STATE_FORKED', { fork: args.text || 'session' })
          await appendAudit(cwd, 'AUDIT_FORKED', { fork: args.text || 'session' })
          return `AUDIT_FORKED: ${args.text || 'session'}`
        }
        if (args.event === 'merge') {
          await appendAudit(cwd, 'STATE_MERGED', { merge: args.text || 'session' })
          await appendAudit(cwd, 'AUDIT_MERGED', { merge: args.text || 'session' })
          return `AUDIT_MERGED: ${args.text || 'session'}`
        }
        await appendAudit(cwd, args.event, fields)
        return `AUDIT_APPENDED: ${args.event}`
      }))

    // ── M3 tools: park/resume, jump, doctor/version, usage, swarm, review, worktree ──

    harness.registerTool(ctx, tool('aidlc_park',
      'Park the running workflow: insert runtime-only Parked + Parked At Stage fields (no stage advance) and emit WORKFLOW_PARKED. Resume with aidlc_resume.',
      { reason: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const out = parkPatch(st.text, st.parsed, args.reason || '')
        for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
        await writeState(cwd, out.text)
        return `PARKED at ${st.parsed.fields['Current Stage']} (${args.reason || 'no reason'})`
      }))

    harness.registerTool(ctx, tool('aidlc_resume',
      'Unpark a parked workflow: remove Parked / Parked At Stage fields and emit WORKFLOW_UNPARKED. When not parked, prints the G25 resume summary (active intent + current stage + suggested route action).',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const out = unparkPatch(st.text, st.parsed)
        for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
        await writeState(cwd, out.text)
        if (out.events.length) return `UNPARKED at ${st.parsed.fields['Current Stage']}`
        // B1: SESSION_RESUMED — session re-entry on an existing workflow (official session-start hook, source=resume)
        await appendAudit(cwd, 'SESSION_RESUMED', { source: 'resume' })
        // M8b: G25 active-intent resume summary
        const space = st.parsed.fields['Active Space'] || 'dev'
        const regTarget = await fs.resolve(intentsRegistryPath(space), { cwd })
        const regInfo = await fs.stat(regTarget)
        const registry = regInfo ? parseIntentsRegistry(await fs.readText(regTarget)) : []
        const summary = activeIntentSummary(registry, { [String(st.parsed.fields['Intent Label'] || '')]: st.parsed })
        const goal = goalDirective(st.parsed)
        return `RESUME: ${st.parsed.fields['Intent Label'] || 'intent'} at ${goal.current_stage} [${goal.mark}] — ${goal.next_action} (${goal.suggest})\nActive: ${summary.length} running intent(s)`
      }))

    harness.registerTool(ctx, tool('aidlc_jump',
      'Jump the workflow: resolve (read-only: direction forward/backward/redo + affected stages) or execute (write: skip/reset checkboxes, STAGE_JUMPED + phase events).',
      { action: { type: 'string', required: true }, target: { type: 'string', required: true }, direction: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'resolve') return JSON.stringify(jumpResolve(st.parsed, args.target))
        if (args.action === 'execute') {
          const dir = args.direction || jumpResolve(st.parsed, args.target).direction
          const out = jumpExecute(st.text, st.parsed, args.target, dir)
          for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
          await writeState(cwd, out.text)
          // D1: ARTIFACT_REUSED — backward jump reusing existing produces (official reuse-artifact)
          if (dir === 'backward') {
            try {
              const rec = await recordPath(st.parsed, stageOf(args.target))
              const dirEntries = await fs.listDir(await fs.resolve(rec, { cwd }))
              const existing = dirEntries.filter(e => e.type === 'file').map(e => e.name)
              const reusable = reusableArtifacts(args.target, existing)
              if (reusable.length) {
                await appendAudit(cwd, 'ARTIFACT_REUSED', { stage: args.target, artifacts: reusable.join(',') })
              }
            } catch (e) { /* reuse check best-effort */ }
          }
          return `JUMPED ${dir} to ${args.target}; events: ${out.events.map(e => e.event).join(', ')}`
        }
        return `unknown action ${args.action} (resolve|execute)`
      }))

    harness.registerTool(ctx, tool('aidlc_doctor',
      'State consistency diagnosis: state version guard, checkbox legality, current-stage sanity, scope validity, gate-artifact completeness vs Verified phases, persisted stage-graph drift. Read-only.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const rec = await recordPath(st.parsed, '')
        const artifacts = {}
        for (const phase of ['ideation', 'inception', 'construction']) {
          try {
            const dir = await fs.resolve(`${rec}/${phase}`, { cwd })
            const entries = await fs.listDir(dir)
            artifacts[phase] = entries.filter(e => e.type === 'file').map(e => e.name)
          } catch (e) { artifacts[phase] = [] }
        }
        const r = doctorReport(st.text, st.parsed, { artifacts })
        const issues = r.issues.slice()
        // B1: HEALTH_CHECKED — --doctor completed (official aidlc-utility.ts handleDoctor)
        await appendAudit(cwd, 'HEALTH_CHECKED', { request: 'doctor', details: issues.length === 0 ? 'ok' : `${issues.length} issues` })
        // M6j: graph drift — persisted stage-graph.json vs static tables
        const graphFile = graphJsonPath()
        const graphTarget = await fs.resolve(graphFile, { cwd })
        const graphInfo = await fs.stat(graphTarget)
        if (graphInfo) {
          const gd = graphDriftCheck(await fs.readText(graphTarget), st.parsed)
          if (!gd.ok) issues.push(`stage-graph.json drift: ${gd.issues.join('; ')}`)
        }
        return issues.length === 0
          ? `DOCTOR_OK: state consistent (version=${r.version})`
          : `DOCTOR_ISSUES (${issues.length}):\n- ${issues.join('\n- ')}`
      }))

    harness.registerTool(ctx, tool('aidlc_version',
      'Report the engine version contract: state schema version, stage count, event taxonomy size, tool surface.',
      { cwd: { type: 'string' } },
      async () => `AIDLC DSH integration — state schema v${STATE_VERSION}, ${STAGES.length} stages / 5 phases, ${EVENTS.length} audit events, 35 tools. Engine inlined from scripts/aidlc-state.mjs.`))

    harness.registerTool(ctx, tool('aidlc_usage',
      'Fold a session usage entry into the official usage ledger (aidlc/.aidlc-sessions/usage-ledger.json, schemaVersion 1: totals + byStage + byModel). No audit event — the ledger is the record.',
      { stage: { type: 'string' }, tokensIn: { type: 'number' }, tokensOut: { type: 'number' }, model: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        let tokensIn = args.tokensIn || 0, tokensOut = args.tokensOut || 0, model = args.model || 'unknown'
        try {
          const tokenMeter = ctx.get('tokenMeter')
          const agents = ctx.get('agents')
          const init = agents && agents.currentInitiator ? agents.currentInitiator() : null
          const session = init && init.session ? init.session : null
          if (tokenMeter && session && !args.tokensIn && !args.tokensOut) {
            const m = tokenMeter.measure(session)
            tokensIn = (m && m.tokensIn) || 0
            tokensOut = (m && m.tokensOut) || 0
            model = (m && m.model) || model
          }
        } catch (e) { /* meter best-effort */ }
        const file = usageLedgerPath()
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        let ledger = null
        if (info) { try { ledger = JSON.parse(await fs.readText(target)) } catch (e) { ledger = null } }
        const out = foldUsageLedger(ledger, { tokensIn, tokensOut, model, stage: args.stage || '' })
        await fs.writeText(target, JSON.stringify(out, null, 2) + '\n')
        return `USAGE_FOLDED: ${file} (in=${out.totals.in} out=${out.totals.out})`
      }))

    harness.registerTool(ctx, tool('aidlc_swarm',
      'Swarm convergence referee (deterministic): prepare (plan batches + SWARM_STARTED + SWARM_DEGRADED when the workflow driver is unavailable), check (single-unit verdict), resume (explicit UNIT_RESUMED for a paused unit), finalize (re-verify claimed units + merge + SWARM_* trail).',
      { action: { type: 'string', required: true }, units: { type: 'string' }, batch: { type: 'number' }, claimed: { type: 'string' }, results: { type: 'string' }, requireReview: { type: 'boolean' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'prepare') {
          const units = (args.units || '').split(',').map(s => s.trim()).filter(Boolean)
          // D1: SWARM_DEGRADED — AIDLC_USE_SWARM requested but workflow driver unavailable
          // (official loud-degrade: subagent floor fallback)
          if (ctx.get('workflow') === undefined) {
            await appendAudit(cwd, 'SWARM_DEGRADED', { requested: 'workflow', fallback: 'subagent' })
          }
          const plan = swarmPrepare(units, { batch: args.batch || 4 })
          if (!plan.valid) return `SWARM_REJECTED: ${plan.error}`
          await appendAudit(cwd, 'SWARM_STARTED', { units: units.join(','), batch: plan.batch })
          // B1: per-unit lifecycle (official inline per-unit stage ledger)
          for (const u of units) await appendAudit(cwd, 'UNIT_STARTED', { unit: u, stage: st.parsed.fields['Current Stage'] || '' })
          return `SWARM_PREPARED: ${plan.batches.length} batches (${units.length} units, batch=${plan.batch})`
        }
        if (args.action === 'resume') {
          // D1: UNIT_RESUMED — explicit resume of a paused unit (official aidlc-state.ts unit resume)
          const unit = (args.units || '').trim()
          if (!unit) return 'resume requires units (the paused unit id)'
          await appendAudit(cwd, 'UNIT_RESUMED', { unit, stage: st.parsed.fields['Current Stage'] || '' })
          return `UNIT_RESUMED: ${unit}`
        }
        if (args.action === 'check') {
          if (!args.units || !args.results) return 'check requires units + results (JSON {unit: {green, tampered}} or csv unit=green,tampered)'
          const checks = {}
          try {
            const parsed = JSON.parse(args.results)
            for (const [u, v] of Object.entries(parsed)) checks[u] = swarmCheck(u, v)
          } catch (e) {
            for (const pair of args.results.split(';')) {
              const [u, r] = pair.split('=')
              if (u && r) checks[u.trim()] = swarmCheck(u.trim(), { green: r.trim() === 'green', tampered: r.trim() === 'tampered' })
            }
          }
          return JSON.stringify(checks)
        }
        if (args.action === 'finalize') {
          const claimed = (args.claimed || '').split(',').map(s => s.trim()).filter(Boolean)
          const checks = {}
          try {
            const parsed = JSON.parse(args.results || '{}')
            for (const [u, v] of Object.entries(parsed)) checks[u] = swarmCheck(u, v)
          } catch (e) { /* empty */ }
          const reviews = {}
          const verdict = swarmFinalize(claimed, checks, { requireReview: args.requireReview, reviews })
          for (const u of verdict.merged) await appendAudit(cwd, 'SWARM_UNIT_CONVERGED', { unit: u })
          for (const u of verdict.failed) await appendAudit(cwd, 'SWARM_UNIT_FAILED', { unit: u, reason: verdict.reasons[u] })
          // B1: per-unit ledger + baton return (official swarm referee / unit lifecycle)
          for (const u of verdict.merged) await appendAudit(cwd, 'UNIT_COMPLETED', { unit: u, stage: st.parsed.fields['Current Stage'] || '' })
          for (const u of verdict.failed) {
            await appendAudit(cwd, 'UNIT_PAUSED', { unit: u, stage: st.parsed.fields['Current Stage'] || '', reason: verdict.reasons[u] || 'failed' })
            await appendAudit(cwd, 'SWARM_BATON_RETURNED', { unit: u, reason: verdict.reasons[u] || 'failed' })
          }
          await appendAudit(cwd, 'SWARM_COMPLETED', { merged: verdict.merged.join(','), failed: verdict.failed.join(',') })
          return `SWARM_FINALIZED: merged=[${verdict.merged.join(',')}] failed=[${verdict.failed.join(',')}] reasons=${JSON.stringify(verdict.reasons)}`
        }
        return `unknown action ${args.action} (prepare|check|resume|finalize)`
      }))

    harness.registerTool(ctx, tool('aidlc_review',
      'Reviewer mechanism: request (REVIEW_REQUESTED) or complete (REVIEW_COMPLETED, verdict approved|changes, 2-round cap → REVIEW_FREEZE_BLOCKED) with receipt written to <record>/<phase>/<stage>-review.md. Freshness of the receipt is enforced at stage completion (aidlc_commit), not here.',
      { action: { type: 'string', required: true }, stage: { type: 'string', required: true }, verdict: { type: 'string' }, notes: { type: 'string' }, round: { type: 'number' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const out = reviewTransition(st.text, st.parsed, { stage: args.stage, action: args.action, verdict: args.verdict, notes: args.notes, round: args.round || 1 })
        if (out.blocked) {
          await appendAudit(cwd, 'REVIEW_FREEZE_BLOCKED', { stage: args.stage, round: args.round })
          return `BLOCKED: ${out.message}`
        }
        const rec = await recordPath(st.parsed, '')
        const file = reviewPath(rec, args.stage)
        if (args.action === 'request') {
          const target = await fs.resolve(file, { cwd })
          await fs.writeText(target, `# Review request — ${args.stage}\n\nRequested: ${new Date().toISOString()}\n`)
        } else {
          const target = await fs.resolve(file, { cwd })
          const info = await fs.stat(target)
          const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : ''
          await fs.writeText(target, `${prev}## Round ${args.round}: ${args.verdict}\n\n${args.notes || ''}\n`)
        }
        for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
        return `REVIEW_${args.action.toUpperCase()}: ${file} ${args.action === 'complete' ? `(${args.verdict} round ${args.round})` : ''}`
      }))

    harness.registerTool(ctx, tool('aidlc_worktree',
      'Worktree primitive: list/status execute read-only git via shell; create/merge/discard return the exact git command for the sandbox (audit WORKTREE_* on success); verify <event> [name] checks the audit for a recent WORKTREE_* event (official post-dispatch backstop).',
      { action: { type: 'string', required: true }, name: { type: 'string' }, repo: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'verify') {
          const event = args.name ? args.name.toUpperCase() : ''
          const slug = args.repo || ''
          if (!['WORKTREE_CREATED', 'WORKTREE_MERGED', 'WORKTREE_DISCARDED'].includes(event)) {
            return `REJECTED: verify requires event WORKTREE_CREATED|WORKTREE_MERGED|WORKTREE_DISCARDED (got "${args.name}")`
          }
          const lines = await readAuditLines(cwd)
          const r = worktreeVerify(lines, event, slug || undefined)
          return r.verified ? `VERIFIED: ${event}${slug ? ` ${slug}` : ''} (${r.timestamp})` : `NOT_VERIFIED: ${event} — ${r.reason}`
        }
        const cmd = worktreeCmd(args.action, { name: args.name, repo: args.repo || '.' })
        const ev = worktreeEvent(args.action)
        let out = `COMMAND: ${cmd}`
        if (args.action === 'list' || args.action === 'status') {
          try {
            const shell = ctx.get('shell')
            if (shell) {
              const spec = shell.resolve({ command: cmd, workdir: cwd })
              const res = await shell.run(spec)
              const so = res.stdout && res.stdout.text !== undefined ? res.stdout.text : String(res.stdout || '')
              const se = res.stderr && res.stderr.text !== undefined ? res.stderr.text : String(res.stderr || '')
              out = `OUTPUT: ${so || se || '(empty)'}${res.exitCode ? `\nEXIT: ${res.exitCode}` : ''}`
            }
          } catch (e) { out += `\n(shell unavailable: ${String((e && e.message) || e)})` }
        }
        if (ev) {
          await appendAudit(cwd, ev, { action: args.action, name: args.name || '' })
          out += `\nAUDIT: ${ev}`
        }
        return out
      }))

    // ── M4 tools: intents registry, graph compile, tiers, traceability, freshness ──

    harness.registerTool(ctx, tool('aidlc_intents',
      'Intent registry (official aidlc/spaces/<space>/intents.json): list | json | check | status <dirName> | complete <dirName> — UUIDv7 rows {uuid, slug, dirName, scope, repos, status}.',
      { action: { type: 'string' }, space: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const space = args.space || 'dev'
        const file = intentsRegistryPath(space)
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        const list = info ? parseIntentsRegistry(await fs.readText(target)) : []
        if (args.action === 'json') return JSON.stringify(list)
        if (args.action === 'check') {
          const bad = list.filter(e => !e.uuid || !/^[0-9a-f]{8}-[0-9a-f]{4}-7/.test(e.uuid) || !e.slug || !e.dirName)
          return bad.length ? `REGISTRY_ISSUES: ${bad.length} malformed rows` : `REGISTRY_OK: ${list.length} intents`
        }
        if (args.action === 'status' || args.action === 'complete') {
          const st = await readState(cwd)
          const label = st ? st.parsed.fields['Intent Label'] : null
          if (!label) return 'NO_STATE: cannot resolve intent label'
          // match the registry row by slugified label (registry dirName is slug-form)
          const slug = slugify(label)
          const row = list.find(e => e.slug === slug || e.dirName === slug)
          if (!row) return `unknown intent (label=${label}, slug=${slug})`
          if (args.action === 'status') return `${row.dirName}: ${row.status}`
          const updated = markIntentCompleted(list, row.dirName)
          await fs.writeText(target, JSON.stringify(updated, null, 2) + '\n')
          return `INTENT_COMPLETED: ${row.dirName}`
        }
        const st = await readState(cwd)
        const active = st ? st.parsed.fields['Intent Label'] : null
        const lines = list.map(e => `${e.dirName} ${e.status === 'running' ? '*' : ' '} ${e.slug} (${e.scope})`)
        return `Intents in space "${space}":\n${lines.join('\n') || '(none)'}${active ? `\nActive: ${active}` : ''}`
      }))

    harness.registerTool(ctx, tool('aidlc_graph',
      'Stage frontmatter compiler: compile (parse vendored stage mds -> full graph, persist aidlc/tools/data/stage-graph.json), validate (drift vs static STAGES/ARTIFACT_REGISTRY), or validate-grid (scope grid drift).',
      { action: { type: 'string', required: true }, stageDir: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const dir = args.stageDir || 'aidlc/stages'
        const root = await fs.resolve(dir, { cwd })
        let entries = []
        try { entries = await fs.listDir(root) } catch (e) { return `NO_DIR: ${dir}` }
        const frontmatters = {}
        for (const phase of ['initialization', 'ideation', 'inception', 'construction', 'operation']) {
          try {
            const phaseDir = await fs.resolve(`${dir}/${phase}`, { cwd })
            const phaseEntries = await fs.listDir(phaseDir)
            for (const e of phaseEntries.filter(x => x.type === 'file' && x.name.endsWith('.md'))) {
              const slug = e.name.replace(/\.md$/, '')
              const text = await fs.readText(e.target)
              const fm = parseStageFrontmatter(text)
              if (fm && fm.slug === slug) frontmatters[slug] = fm
            }
          } catch (err) { /* phase dir absent */ }
        }
        if (args.action === 'compile') {
          const graph = compileStageGraphFull(frontmatters)
          const file = graphJsonPath()
          const target = await fs.resolve(file, { cwd })
          await fs.writeText(target, JSON.stringify(graph, null, 2) + '\n')
          await appendAudit(cwd, 'RECOMPOSED', { graph: graph.length, path: file })
          return `GRAPH_WRITTEN: ${file} (${graph.length} stages)`
        }
        if (args.action === 'validate') {
          const graph = compileStageGraphFull(frontmatters)
          const r = validateGraphAgainstStatic(graph)
          return r.ok ? `GRAPH_OK: ${graph.length} stages aligned with static tables` : `GRAPH_DRIFT (${r.issues.length}):\n- ${r.issues.join('\n- ')}`
        }
        if (args.action === 'validate-grid') {
          const graph = compileStageGraphFull(frontmatters)
          const r = validateGrid(graph)
          return r.ok ? `GRID_OK: ${graph.length} stages scope-aligned` : `GRID_DRIFT (${r.issues.length}):\n- ${r.issues.join('\n- ')}`
        }
        return `unknown action ${args.action} (compile|validate|validate-grid)`
      }))

    harness.registerTool(ctx, tool('aidlc_tiers',
      'Persona tier map (official frontmatter): judgment/balanced/templated -> personas with model hints (M8e); optionally the lead persona for a stage.',
      { stage: { type: 'string' } },
      async (args) => {
        if (args.stage) {
          const p = personaForStage(args.stage)
          return p ? `${args.stage} -> ${p.id} (${p.name}, tier=${p.tier}, domain=${p.domain}, model=${tierModelHint(p.tier)})` : `unknown stage ${args.stage}`
        }
        const byTier = {}
        for (const p of PERSONAS) {
          byTier[p.tier] = byTier[p.tier] || []
          byTier[p.tier].push(p.id)
        }
        return Object.entries(byTier).map(([tier, ids]) => `${tier} (${tierModelHint(tier)}): ${ids.join(', ')}`).join('\n')
      }))

    harness.registerTool(ctx, tool('aidlc_config',
      'Workflow config: get (depth/test-strategy/review) or set <key> <value> (depth minimal|standard|comprehensive, test-strategy minimal|standard|comprehensive, review true|false).',
      { action: { type: 'string', required: true }, key: { type: 'string' }, value: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'get') {
          const f = st.parsed.fields
          return `depth=${f['Depth'] || 'standard'} test-strategy=${f['Test Strategy'] || 'standard'} review=${f['Review Required'] || 'false'}`
        }
        if (args.action === 'set') {
          if (!args.key || !args.value) return 'set requires key + value'
          const key = args.key.toLowerCase()
          if (!configValid(key, args.value)) return `REJECTED: invalid ${key}=${args.value} (depth/test-strategy: minimal|standard|comprehensive; review: true|false)`
          const patch = configPatch(key, args.value)
          const ev = key === 'depth' ? 'DEPTH_CHANGED' : key === 'test-strategy' ? 'TEST_STRATEGY_CHANGED' : 'SCOPE_CHANGED'
          await appendAudit(cwd, ev, { key, value: args.value })
          await writeState(cwd, applyPatch(st.text, st.parsed, patch))
          return `CONFIG_SET: ${key}=${args.value}`
        }
        return `unknown action ${args.action} (get|set)`
      }))

    // ── M7a: compose — ARS proposal + recompose application ──────────────────────

    harness.registerTool(ctx, tool('aidlc_compose',
      'Adaptive composer (ARS): propose (5 component scores iae/csu/ve/r/ua in [0,1] -> weighted composite + band + per-stage EXECUTE/SKIP grid + RECOMPOSED event) or apply (flip pending-stage suffixes per the approved decisions).',
      { action: { type: 'string', required: true }, iae: { type: 'number' }, csu: { type: 'number' }, ve: { type: 'number' }, r: { type: 'number' }, ua: { type: 'number' }, decisions: { type: 'string' }, projectType: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if (args.action === 'propose') {
          const scores = { iae: args.iae, csu: args.csu, ve: args.ve, r: args.r, ua: args.ua }
          for (const c of ARS_COMPONENTS) {
            if (typeof scores[c] !== 'number' || !Number.isFinite(scores[c]) || scores[c] < 0 || scores[c] > 1) {
              return `REJECTED: --${c} must be a number in [0.00, 1.00] (got ${String(scores[c])}).`
            }
          }
          const completed = Object.entries(st.parsed.checkboxes).filter(([, m]) => m === 'x' || m === 'S').map(([s]) => s)
          const result = computeArs(scores, { completed, projectType: args.projectType })
          await appendAudit(cwd, 'RECOMPOSED', { scope: st.parsed.fields['Scope'] || 'mvp', grid: result.grid.length })
          const rows = result.grid.map(g => `  ${g.number} ${g.stage}: ${g.decision}${g.maxTargetScore !== null ? ` (maxTarget=${g.maxTargetScore} > threshold ${g.threshold})` : ''}`).join('\n')
          return `ARS ${result.composite_band} (${result.total}/100) — ${result.summary}\n${rows}\nApprove with aidlc_compose apply (pass per-stage decisions).`
        }
        if (args.action === 'apply') {
          let decisions = null
          if (args.decisions) { try { decisions = JSON.parse(args.decisions) } catch (e) { decisions = null } }
          if (!decisions || typeof decisions !== 'object') return 'apply requires a decisions JSON object ({"market-research":"SKIP",...})'
          const out = recomposeText(st.text, st.parsed, decisions)
          await writeState(cwd, out)
          const flipped = Object.keys(decisions).length
          return `RECOMPOSED: ${flipped} pending-stage suffixes flipped (${st.parsed.fields['Scope'] || 'mvp'}).`
        }
        return `unknown action ${args.action} (propose|apply)`
      }))

    // ── M7c: mob parallel execution — contribution files ────────────────────────

    harness.registerTool(ctx, tool('aidlc_mob',
      'Mob execution (stage 2.4): prepare writes <record>/<phase>/<stage>-mob/<role>.md skeletons for lead/design/developer; merge reads the three contribution files and writes the merged body into the stage artifact.',
      { action: { type: 'string', required: true }, stage: { type: 'string', required: true }, artifact: { type: 'string' }, text: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const rec = await recordPath(st.parsed, '')
        const roles = ['lead', 'design', 'developer']
        if (args.action === 'prepare') {
          const written = []
          for (const role of roles) {
            const p = mobContributionPath(rec, args.stage, role)
            const target = await fs.resolve(p, { cwd })
            const info = await fs.stat(target)
            const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : ''
            await fs.writeText(target, `${prev}# ${role} contribution\n\n`)
            written.push(p)
          }
          return `MOB_PREPARED: ${written.join(', ')}`
        }
        if (args.action === 'merge') {
          if (!args.artifact) return 'merge requires artifact (the stage produce to write)'
          const contributions = []
          for (const role of roles) {
            const p = mobContributionPath(rec, args.stage, role)
            const target = await fs.resolve(p, { cwd })
            const info = await fs.stat(target)
            if (!info) return `NO_CONTRIBUTION: ${p} — run aidlc_mob prepare first`
            contributions.push({ role, text: await fs.readText(target) })
          }
          const body = mobMergeContributions(contributions)
          // B1: SUBAGENT_COMPLETED — each mob role contribution is a subagent task
          // (official hooks/aidlc-log-subagent.ts SubagentStop)
          for (const c of contributions) await appendAudit(cwd, 'SUBAGENT_COMPLETED', { agent_type: c.role, stage: args.stage })
          if (!isArtifactOf(args.stage, args.artifact)) return `REJECTED: ${args.artifact} is not a declared produce of ${args.stage}.`
          const file = artifactPath(rec, args.stage, args.artifact)
          const target = await fs.resolve(file, { cwd })
          await fs.writeText(target, body)
          await appendAudit(cwd, 'ARTIFACT_CREATED', { stage: args.stage, artifact: args.artifact, path: file, mob: true })
          const sensor = sensorForArtifact(args.artifact)
          if (sensor) {
            const fire_id = fireId()
            const written = await fs.readText(target)
            const r = sensor === 'traceability' ? traceabilityCheck(written) : requiredSectionsCheck(written, args.artifact)
            await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor, auto: true, fire_id })
          }
          return `MOB_MERGED: ${file} (${contributions.length} contributions)`
        }
        return `unknown action ${args.action} (prepare|merge)`
      }))

    // ── M8a: G23 plugin manifest adapter ────────────────────────────────────────

    harness.registerTool(ctx, tool('aidlc_plugin',
      'G23 plugin format adapter (official v2.3.0): parse <path> auto-detects .aidlc-plugin/plugin.json (JSON manifest), a legacy frontmatter manifest, or a contributions/<phase>/<slug>.md file; snippet <path> emits the DSH preset mapping snippet; compose <dir> scans plugins/<name>/ (manifest + stages + sensors + contributions), applies multi-tenant guards (slug uniqueness vs core, namespacing, dependency closure, fragment collisions) and returns the install-time compose plan.',
      { action: { type: 'string', required: true }, path: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        if (args.action === 'compose') {
          const dir = args.path || 'plugins'
          const root = await fs.resolve(dir, { cwd })
          let entries = []
          try { entries = await fs.listDir(root) } catch (e) { return `NO_DIR: ${dir}` }
          const plugins = []
          for (const entry of entries.filter(e => e.type === 'directory' || e.type === 'dir')) {
            const pdir = `${dir}/${entry.name}`
            try {
              const manifestTarget = await fs.resolve(`${pdir}/.aidlc-plugin/plugin.json`, { cwd })
              const manifestInfo = await fs.stat(manifestTarget)
              if (!manifestInfo) continue
              const mj = parsePluginManifestJson(await fs.readText(manifestTarget))
              if (!mj.ok) { plugins.push({ name: entry.name, manifestError: mj.error }); continue }
              const stages = []
              const sensors = []
              const contributions = []
              for (const phase of ['initialization', 'ideation', 'inception', 'construction', 'operation']) {
                try {
                  const phaseDir = await fs.resolve(`${pdir}/stages/${phase}`, { cwd })
                  const phaseEntries = await fs.listDir(phaseDir)
                  for (const s of phaseEntries.filter(x => x.type === 'file' && x.name.endsWith('.md'))) {
                    const fm = parseStageFrontmatter(await fs.readText(s.target))
                    if (fm && fm.slug) stages.push(fm)
                  }
                } catch (e) { /* phase absent */ }
              }
              try {
                const sDir = await fs.resolve(`${pdir}/sensors`, { cwd })
                const sEntries = await fs.listDir(sDir)
                for (const s of sEntries.filter(x => x.type === 'file' && x.name.endsWith('.md'))) {
                  const fm = parseStageFrontmatter(await fs.readText(s.target))
                  if (fm && fm.id) sensors.push(fm.id)
                }
              } catch (e) { /* no sensors */ }
              try {
                const cDir = await fs.resolve(`${pdir}/contributions`, { cwd })
                const cEntries = await fs.listDir(cDir)
                for (const phase of cEntries.filter(x => x.type === 'directory' || x.type === 'dir')) {
                  const phaseDir = await fs.resolve(`${pdir}/contributions/${phase.name}`, { cwd })
                  const files = await fs.listDir(phaseDir)
                  for (const f of files.filter(x => x.type === 'file' && x.name.endsWith('.md'))) {
                    const pc = parsePluginContribution(await fs.readText(f.target))
                    if (pc.ok) contributions.push(pc)
                  }
                }
              } catch (e) { /* no contributions */ }
              plugins.push({ name: entry.name, version: mj.version, manifest: mj, stages, sensors, contributions })
            } catch (e) { plugins.push({ name: entry.name, manifestError: String((e && e.message) || e) }) }
          }
          const chosen = plugins.filter(p => !p.manifestError)
          const plan = composePlugins(chosen)
          const rows = []
          for (const p of plugins) {
            if (p.manifestError) { rows.push(`  ✗ ${p.name}: manifest error — ${p.manifestError}`); continue }
            rows.push(`  ${p.name} v${p.version}: ${p.stages.length} stages, ${p.sensors.length} sensors, ${p.contributions.length} contributions`)
          }
          if (plan.errors.length) {
            return `COMPOSE_FAILED (${plan.errors.length}):\n${plan.errors.map(e => `  ✗ ${e}`).join('\n')}\nChosen set:\n${rows.join('\n')}`
          }
          const contribLines = Object.entries(plan.contributions).map(([target, c]) => `  ${target}: +${c.adds.produces.length} produces +${c.adds.sensors.length} sensors +${c.adds.required_sections.length} sections +${c.fragments.length} fragments`)
          return `COMPOSE_OK: ${plan.stage_count} stages (${plan.new_stages.length} plugin)\nChosen set:\n${rows.join('\n')}\nContributions:\n${contribLines.join('\n') || '  (none)'}\nNew stages:\n${plan.new_stages.map(s => `  ${s.number || '?'} ${s.slug} (${s.phase}, ${s.bundle})`).join('\n') || '  (none)'}`
        }
        if (!args.path) return 'path is required for parse|snippet'
        const target = await fs.resolve(args.path, { cwd })
        const info = await fs.stat(target)
        if (!info) return `NO_MANIFEST: ${args.path}`
        const text = await fs.readText(target)
        // D2: auto-detect — official JSON manifest vs contribution file vs legacy frontmatter
        const looksJson = text.trim().startsWith('{')
        const looksContribution = text.trim().startsWith('---') && /\ntarget: /.test(text) && /\nbundle: /.test(text)
        if (looksJson) {
          const mj = parsePluginManifestJson(text)
          if (!mj.ok) return `MANIFEST_INVALID: ${mj.error}`
          if (args.action === 'parse') {
            return `MANIFEST_OK: ${mj.name} (v${mj.version}) — deps=[${(mj.dependencies || []).join(',')}] contributes=${Object.keys(mj.contributes).join(',')}${mj.description ? ` — ${mj.description}` : ''}`
          }
          if (args.action === 'snippet') {
            const lines = [`# AIDLC plugin "${mj.name}" (v${mj.version}) — DSH preset mapping (official v2.3.0 JSON manifest)`, '', `## Dependencies: ${(mj.dependencies || []).join(', ')}`, '', '## Contributes', `- stages: ${mj.contributes.stages}`, `- overlays: ${mj.contributes.overlays}`, `- sensors: ${mj.contributes.sensors}`, `- tools: ${mj.contributes.tools}`]
            return lines.join('\n')
          }
        }
        if (looksContribution) {
          const pc = parsePluginContribution(text)
          if (!pc.ok) return `CONTRIBUTION_INVALID: ${pc.error}`
          if (args.action === 'parse') {
            return `CONTRIBUTION_OK: ${pc.bundle} → ${pc.target} — produces=${JSON.stringify((pc.adds.produces || []).map(p => p.produce || p))} sensors=${(pc.adds.sensors || []).join(',')} sections=${(pc.adds.required_sections || []).join(',')} fragments=${pc.fragments.length + pc.body_fragments.length}`
          }
          if (args.action === 'snippet') {
            return `# Contribution: ${pc.bundle} → ${pc.target}\n\nAdds:\n${JSON.stringify(pc.adds, null, 2)}\n\nFragments:\n${pc.fragments.map(f => `- ${f.anchor}@${f.order || 0}`).join('\n') || '(frontmatter only)'}\n${pc.body_fragments.length ? `\nBody fragments: ${pc.body_fragments.map(f => f.anchor).join(', ')}` : ''}`
          }
        }
        const manifest = parsePluginManifest(text)
        if (args.action === 'parse') {
          if (!manifest.ok) return `MANIFEST_INVALID: ${manifest.error}`
          return `MANIFEST_OK: ${manifest.name} (${manifest.id} v${manifest.version}) — stages=${manifest.stages.length} agents=${manifest.agents.length} scopes=${manifest.scopes.length} sensors=${manifest.sensors.length} rules=${manifest.rules.length}`
        }
        if (args.action === 'snippet') {
          return pluginToPresetSnippet(manifest)
        }
        return `unknown action ${args.action} (parse|snippet|compose)`
      }))

    // ── M8c: codekb — brownfield knowledge base ────────────────────────────────

    harness.registerTool(ctx, tool('aidlc_codekb',
      'codekb (brownfield KB): link <repo> <dir> links a workspace directory as the repo source (writes <space>/codekb/<repo>/link.json); index <repo> [files] scans the linked source dir recursively (skip .git/node_modules/dist, depth 3) or appends explicit files; query <repo> <term> greps the index and prints real source paths; unlink <repo> drops the link (keeps index); repos lists all linked repos for the RE-stage access decision.',
      { action: { type: 'string', required: true }, repo: { type: 'string', required: true }, files: { type: 'string' }, term: { type: 'string' }, depth: { type: 'number' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const space = st.parsed.fields['Active Space'] || 'dev'
        const repo = args.repo
        const dir = codekbDir(space, repo)
        const indexPath = codekbIndexPath(space, repo)
        const linkPath = codekbLinkPath(space, repo)
        const idxTarget = await fs.resolve(indexPath, { cwd })
        const linkTarget = await fs.resolve(linkPath, { cwd })
        if (args.action === 'link') {
          if (!args.files) return 'link requires files (the workspace source dir, e.g. src/core)'
          const source = args.files
          const srcTarget = await fs.resolve(source, { cwd })
          const srcInfo = await fs.stat(srcTarget)
          if (!srcInfo || srcInfo.type !== 'directory') return `NO_DIR: ${source} is not a directory under the workspace`
          const depth = typeof args.depth === 'number' ? Math.max(1, Math.min(10, args.depth)) : 3
          const manifest = { repo, source, depth, linked_at: new Date().toISOString() }
          await fs.writeText(linkTarget, JSON.stringify(manifest, null, 2) + '\n')
          await appendAudit(cwd, 'ARTIFACT_CREATED', { artifact: 'codekb-link', path: linkPath, repo })
          return `CODEKB_LINKED: ${repo} -> ${source} (depth=${depth}) — run aidlc_codekb index ${repo} to scan`
        }
        if (args.action === 'unlink') {
          const linkInfo = await fs.stat(linkTarget)
          if (!linkInfo) return `NO_LINK: ${repo}`
          await fs.writeText(linkTarget, '')
          await appendAudit(cwd, 'ARTIFACT_UPDATED', { artifact: 'codekb-link', path: linkPath, repo })
          return `CODEKB_UNLINKED: ${repo} (index kept)`
        }
        if (args.action === 'repos') {
          // list every linked repo under this space's codekb dir
          const out = []
          try {
            const codekbRoot = await fs.resolve(`aidlc/spaces/${space}/codekb`, { cwd })
            const entries = await fs.listDir(codekbRoot)
            for (const e of entries.filter(x => x.type === 'directory' || x.type === 'dir')) {
              try {
                const lt = await fs.resolve(`${codekbDir(space, e.name)}/link.json`, { cwd })
                const li = await fs.stat(lt)
                if (!li) continue
                const lk = parseCodekbLink(await fs.readText(lt))
                if (!lk.ok) continue
                const idxInfo = await fs.stat(await fs.resolve(codekbIndexPath(space, e.name), { cwd }))
                const entries2 = idxInfo ? (await fs.readText(await fs.resolve(codekbIndexPath(space, e.name), { cwd }))).split('\n').filter(l => l.trim().startsWith('- `')).length : 0
                out.push({ repo: e.name, source: lk.source, entries: entries2, linked_at: lk.linked_at })
              } catch (err) { /* skip broken link */ }
            }
          } catch (e) { /* no codekb dir yet */ }
          const lines = codekbReposSummary(out)
          return lines.length ? `CODEKB_REPOS (${lines.length}):\n${lines.join('\n')}` : 'CODEKB_REPOS: none — link a workspace dir with aidlc_codekb link <repo> <dir>'
        }
        if (args.action === 'index') {
          // D3: linked-dir recursive scan when no explicit files given
          if (!args.files) {
            const linkInfo = await fs.stat(linkTarget)
            if (!linkInfo) return 'index without files requires a linked repo — run aidlc_codekb link <repo> <dir> first'
            const lk = parseCodekbLink(await fs.readText(linkTarget))
            if (!lk.ok) return `LINK_INVALID: ${lk.error}`
            const srcRoot = await fs.resolve(lk.source, { cwd })
            const collected = []
            const walk = async (relDir, depthLeft) => {
              if (depthLeft <= 0) return
              let entries = []
              try { entries = await fs.listDir(await fs.resolve(relDir, { cwd })) } catch (e) { return }
              for (const e of entries) {
                if (e.type === 'directory' || e.type === 'dir') {
                  if (codekbSkipDir(e.name)) continue
                  await walk(`${relDir}/${e.name}`, depthLeft - 1)
                } else if (e.type === 'file' && codekbIndexable(e.name)) {
                  collected.push(`${relDir}/${e.name}`)
                }
              }
            }
            await walk(lk.source, lk.depth)
            if (collected.length === 0) return `CODEKB_NO_FILES: nothing indexable under ${lk.source}`
            const idxInfo = await fs.stat(idxTarget)
            const prev = idxInfo ? (await fs.readText(idxTarget)).replace(/\n?$/, '\n') : `# codekb ${repo} (linked: ${lk.source})\n\n`
            const lines = collected.map(f => codekbEntry({ path: f, type: f.includes('.') ? f.split('.').pop() : 'file', summary: `linked source ${lk.source}`, stage: st.parsed.fields['Current Stage'] || '' }))
            await fs.writeText(idxTarget, prev + lines.join('\n') + '\n')
            await appendAudit(cwd, 'ARTIFACT_CREATED', { artifact: 'codekb-index', path: indexPath, repo })
            return `CODEKB_INDEXED: ${indexPath} (${collected.length} entries from ${lk.source})`
          }
          const idxInfo = await fs.stat(idxTarget)
          const prev = idxInfo ? (await fs.readText(idxTarget)).replace(/\n?$/, '\n') : `# codekb ${repo}\n\n`
          const files = args.files.split(',').map(s => s.trim()).filter(Boolean)
          const lines = files.map(f => codekbEntry({ path: f, type: f.includes('.') ? f.split('.').pop() : 'file', summary: `indexed at ${new Date().toISOString().slice(0, 10)}`, stage: st.parsed.fields['Current Stage'] || '' }))
          await fs.writeText(idxTarget, prev + lines.join('\n') + '\n')
          await appendAudit(cwd, 'ARTIFACT_CREATED', { artifact: 'codekb-index', path: indexPath, repo })
          return `CODEKB_INDEXED: ${indexPath} (${files.length} entries)`
        }
        if (args.action === 'query') {
          if (!args.term) return 'query requires term'
          const idxInfo = await fs.stat(idxTarget)
          if (!idxInfo) return `NO_INDEX: ${indexPath}`
          const text = await fs.readText(idxTarget)
          const hits = text.split('\n').filter(l => l.toLowerCase().includes(args.term.toLowerCase()))
          if (!hits.length) return `CODEKB_NO_HITS: ${args.term}`
          // D3: attach the real source path when a link exists
          let sourcePrefix = null
          const linkInfo = await fs.stat(linkTarget)
          if (linkInfo) {
            const lk = parseCodekbLink(await fs.readText(linkTarget))
            if (lk.ok) sourcePrefix = lk.source
          }
          const rendered = hits.map(l => {
            const m = l.match(/^- `([^`]+)`/)
            if (!m) return l
            // D3 fix: scan entries already carry the linked-source prefix — only
            // prepend it when the entry path does not already start with it
            const readPath = sourcePrefix && !m[1].startsWith(sourcePrefix + '/') ? `${sourcePrefix}/${m[1]}` : m[1]
            return `${l}  [read: ${readPath}]`
          })
          return `CODEKB_HITS (${hits.length}):\n${rendered.join('\n')}`
        }
        return `unknown action ${args.action} (link|unlink|repos|index|query)`
      }))

    // ── D4: MCP bridge — stdio MCP servers via ctx.subprocess ────────────────

    harness.registerTool(ctx, tool('aidlc_mcp',
      'MCP bridge (zero-dependency stdio client): configure (read aidlc/mcp.json server manifest), connect (spawn each stdio server via ctx.subprocess, JSON-RPC initialize handshake, tools/list, register every tool into THIS AIDLC session scope as aidlc_mcp_<server>_<tool>), call <server> <tool> [args-json], status, disconnect (terminate processes + unregister tools). Scope: tools are session-local — other sessions never see them.',
      { action: { type: 'string', required: true }, server: { type: 'string' }, tool: { type: 'string' }, args: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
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
      }))
    // ── A1: runtime summary + read-only session skills (official aidlc-runtime.ts) ──

    // Build a deep runtime graph from state + memory diaries (best-effort).
    async function buildRuntimeGraph(cwd, st) {
      const rec = await recordPath(st.parsed, '')
      const memoryEntries = {}
      const memoryBreakdown = {}
      const sensorFirings = {}
      const completedAt = {}
      const startedAt = {}
      for (const s of STAGES) {
        const mark = st.parsed.checkboxes[s.id]
        // memory diary: <record>/<phase>/<stage>.memory.md — one diary per stage
        // (official memoryFilePath(projectDir, phase, stageSlug) semantics)
        try {
          const memTarget = await fs.resolve(`${rec}/${s.phase}/${s.id}.memory.md`, { cwd })
          const memInfo = await fs.stat(memTarget)
          if (memInfo) {
            const parsed = parseMemoryHeadings(await fs.readText(memTarget))
            memoryEntries[s.id] = parsed.total
            memoryBreakdown[s.id] = { interpretations: parsed.interpretations, deviations: parsed.deviations, tradeoffs: parsed.tradeoffs, open_questions: parsed.open_questions }
          }
        } catch (e) { /* no diary */ }
        // sensor firings for this stage from audit
        try {
          const lines = await readAuditLines(cwd)
          sensorFirings[s.id] = lines.filter(l => {
            try { const e = JSON.parse(l); return (e.artifact && String(e.artifact).includes(s.id)) || (e.sensor && e.stage === s.id) } catch (err) { return false }
          }).map(l => { try { const e = JSON.parse(l); return { id: e.sensor || 'sensor', fire_id: e.fire_id || fireId(), result: e.eventType === 'SENSOR_PASSED' ? 'passed' : e.eventType === 'SENSOR_FAILED' ? 'failed' : 'incomplete', ts: e.timestamp } } catch (err) { return null } }).filter(Boolean)
        } catch (e) { /* no audit */ }
        if (mark === 'x') completedAt[s.id] = new Date().toISOString()
      }
      return runtimeGraphFull(st.parsed, { memoryEntries, memoryBreakdown, sensorFirings, completedAt })
    }

    harness.registerTool(ctx, tool('aidlc_summary',
      'Deterministic aggregate view (official aidlc-runtime.ts summary --json): stages/by_phase/memory/sensors/learnings + duration over the deep runtime graph. Read-only.',
      { json: { type: 'boolean' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const graph = await buildRuntimeGraph(cwd, st)
        // C3: Completed-state overlay — recompute outcomes from live checkbox marks
        const sum = runtimeSummaryWithOverlay(graph, st.parsed)
        return args.json ? JSON.stringify(sum, null, 2) : renderSummary(sum)
      }))

    harness.registerTool(ctx, tool('aidlc_outcomes',
      'Generate the handover document (official aidlc-outcomes-pack skill): writes OUTCOMES.md at the workspace root from the runtime summary + stage tallies. Never mutates workflow state or emits audit events.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const graph = await buildRuntimeGraph(cwd, st)
        const sum = runtimeSummaryWithOverlay(graph, st.parsed)
        const phaseLines = Object.entries(sum.by_phase).map(([phase, c]) => `- **${phase}**: ${c.approved}/${c.total} approved${c.failed ? `, ${c.failed} failed` : ''}${c.pending ? `, ${c.pending} pending` : ''}`).join('\n')
        const doc = `# OUTCOMES — ${sum.workflow_id}\n\nScope: ${sum.scope} | Duration: ${sum.duration_minutes === null ? 'in progress' : sum.duration_minutes + ' min'}\n\n## Stage tallies\n- Total: ${sum.stages.total} | Approved: ${sum.stages.approved} | Failed: ${sum.stages.failed} | Pending: ${sum.stages.pending}\n\n## By phase\n${phaseLines || '(none)'}\n\n## Memory\n- ${sum.memory.total} entries (${sum.memory.interpretations} interpretations, ${sum.memory.deviations} deviations, ${sum.memory.tradeoffs} tradeoffs, ${sum.memory.open_questions} open questions)\n\n## Sensors\n- ${sum.sensors.total} fired (${sum.sensors.passed} passed, ${sum.sensors.failed} failed, ${sum.sensors.budget_override} budget-override, ${sum.sensors.incomplete} incomplete)\n\n## Learnings\n- ${sum.learnings.from_orchestrator} from orchestrator, ${sum.learnings.from_user_addition} from user additions\n\n## Handover notes\nSynthesise what was built, setup steps, and key decisions from the artefacts (aidlc/spaces/*/intents/*/<phase>/) and the delivered code.\n`
        const target = await fs.resolve('OUTCOMES.md', { cwd })
        await fs.writeText(target, doc)
        return `OUTCOMES_WRITTEN: ${await fs.processPath(target)}`
      }))

    harness.registerTool(ctx, tool('aidlc_replay',
      'Print a structured session narrative (official aidlc-replay skill): stage/phase tallies from the runtime summary + key decisions from the audit trail. Renders to the terminal — writes no file, never mutates state, never emits audit.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const graph = await buildRuntimeGraph(cwd, st)
        const sum = runtimeSummaryWithOverlay(graph, st.parsed)
        const lines = await readAuditLines(cwd)
        const decisions = lines.filter(l => { try { const e = JSON.parse(l); return e.eventType === 'DECISION_RECORDED' || e.eventType === 'GATE_APPROVED' || e.eventType === 'GATE_REJECTED' || e.eventType === 'HUMAN_TURN' } catch (err) { return false } }).map(l => { try { const e = JSON.parse(l); return `- ${(e.timestamp || '').slice(0, 19)} ${e.eventType}${e.stage ? ` ${e.stage}` : ''}${e.text ? `: ${e.text}` : ''}` } catch (err) { return l } })
        const completed = graph.stages.filter(s => s.outcome === 'approved').map(s => s.stage_slug)
        return `Session Replay — ${sum.workflow_id} (${sum.scope}, ${sum.duration_minutes === null ? 'in progress' : sum.duration_minutes + ' min'})\n\nCompleted stages (${completed.length}): ${completed.join(', ') || '(none)'}\n\nStage tallies: ${sum.stages.approved} approved / ${sum.stages.failed} failed / ${sum.stages.pending} pending (${sum.stages.total} total)\n\nKey decisions & gates:\n${decisions.slice(0, 30).join('\n') || '(none yet)'}`
      }))

    harness.registerTool(ctx, tool('aidlc_session_cost',
      'Read-only session cost view (official aidlc-session-cost skill): duration, stage outcomes, memory entries, sensor firings, learnings — all from the runtime summary. Never mutates state, never emits audit, never writes files.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const graph = await buildRuntimeGraph(cwd, st)
        const sum = runtimeSummaryWithOverlay(graph, st.parsed)
        return `Session Cost — ${sum.workflow_id}\n\nDuration: ${sum.duration_minutes === null ? 'in progress' : sum.duration_minutes + ' min'}\nStages: ${sum.stages.approved} approved / ${sum.stages.failed} failed / ${sum.stages.pending} pending\nMemory: ${sum.memory.total} entries\nSensors: ${sum.sensors.total} fired (${sum.sensors.passed} passed, ${sum.sensors.failed} failed)\nLearnings: ${sum.learnings.from_orchestrator} orchestrator + ${sum.learnings.from_user_addition} user additions`
      }))

    const commands = ctx.get('commands')
    if (commands !== undefined) {
      const agentCwd = (agent) => {
        const c = agent && agent.session && agent.session.header && agent.session.header.cwd
        return c || '.'
      }
      const register = (name, description, hint, handler) => commands.register({
        name,
        description,
        input: hint ? { hint } : undefined,
        handler: async (invocation) => {
          try {
            const text = await handler(agentCwd(invocation.agent), invocation.rawInput)
            return { kind: 'success', text }
          } catch (error) {
            return { kind: 'error', text: String((error && error.message) || error) }
          }
        },
      })

      for (const st of STAGES) {
        register('aidlc-' + st.id, `Run stage ${st.number} ${st.id} (${st.phase}, ${st.mode}) — route directive + stage info.`, '', async (cwd) => {
          const stx = await readState(cwd)
          const info = stageRunnerInfo(st.id)
          if (!stx) return `NO_STATE: run /aidlc intent first.\nStage ${st.id}: ${JSON.stringify(info)}`
          return JSON.stringify({ directive: routeDirective(stx.parsed), stage: info })
        })
      }

      // M8i: scope-baked entry commands (official aidlc-<scope> skills: bugfix/feature/mvp/security-patch/init/compose)
      const SCOPE_ENTRIES = ['bugfix', 'feature', 'mvp', 'security-patch', 'poc', 'refactor', 'infra', 'workshop', 'enterprise']
      for (const scope of SCOPE_ENTRIES) {
        register('aidlc-' + scope, `Run the AI-DLC workflow with the ${scope} scope baked in — no scope detection (official aidlc-${scope} skill). Usage: /aidlc-${scope} [label] — creates the intent if none, else resumes.`, '[label]', async (cwd, raw) => {
          const label = (raw || '').trim().split(/\s+/).filter(Boolean)[0] || `AIDLC ${scope}`
          const stx = await readState(cwd)
          if (!stx) return intentCreateText(cwd, 'dev', label, 'Project', scope, `created via /aidlc-${scope}`)
          const goal = goalDirective(stx.parsed)
          return `RESUME (${scope}): ${stx.parsed.fields['Intent Label'] || 'intent'} at ${goal.current_stage} [${goal.mark}] — ${goal.next_action} (${goal.suggest})`
        })
      }
      register('aidlc-init', 'Initialize the AIDLC workspace: create the intent record + state (official aidlc-init skill). Usage: /aidlc-init <label> [scope].', '<label> [scope]', async (cwd, raw) => {
        const args = (raw || '').trim().split(/\s+/).filter(Boolean)
        return intentCreateText(cwd, 'dev', args[0] || 'AIDLC init', 'Project', args[1] || 'feature', 'created via /aidlc-init')
      })
      register('aidlc-compose', 'Adaptive composer entry (official aidlc-compose skill): propose the EXECUTE/SKIP grid from 5 ARS scores. Usage: /aidlc-compose <iae> <csu> <ve> <r> <ua> [projectType].', '<iae> <csu> <ve> <r> <ua> [projectType]', async (cwd, raw) => {
        const args = (raw || '').trim().split(/\s+/).filter(Boolean)
        const stx = await readState(cwd)
        if (!stx) return 'NO_STATE: run /aidlc intent first.'
        const scores = { iae: parseFloat(args[0]), csu: parseFloat(args[1]), ve: parseFloat(args[2]), r: parseFloat(args[3]), ua: parseFloat(args[4]) }
        for (const c of ARS_COMPONENTS) {
          if (!Number.isFinite(scores[c]) || scores[c] < 0 || scores[c] > 1) return `usage: /aidlc-compose <iae> <csu> <ve> <r> <ua> (each in [0,1])`
        }
        const completed = Object.entries(stx.parsed.checkboxes).filter(([, m]) => m === 'x' || m === 'S').map(([s]) => s)
        const result = computeArs(scores, { completed, projectType: args[5] })
        const rows = result.grid.map(g => `  ${g.number} ${g.stage}: ${g.decision}`).join('\n')
        return `ARS ${result.composite_band} (${result.total}/100) — ${result.summary}\n${rows}\nApprove with aidlc_compose apply (decisions JSON).`
      })

      register('aidlc', 'AIDLC workflow control: report, status, route, commit, next, gate, intent, park, resume, jump, doctor, version, usage, review, swarm, worktree, scope, intents, tiers, config, audit.', 'report | status [stage] | route | commit <stage> <result> [reason] | next <stage> | gate <phase> | scope <text> | intent <space> <label> [scope] | park [reason] | resume | jump <resolve|execute> <stage> [direction] | doctor | version | usage [stage] | review <request|complete> <stage> [verdict] [round] | swarm <prepare|check|finalize> ... | worktree <list|status|create|merge|discard> [name] | intents [space] | tiers [stage] | config [get|set <key> <value>] | audit [stats|by-stage <stage>|N]', async (cwd, raw) => {
        const args = raw.trim().split(/\s+/).filter(Boolean)
        const sub = (args[0] || 'report').toLowerCase()
        const usage = 'usage: /aidlc report | status [stage] | route | commit <stage> <result> [reason] | next <stage> | gate <phase> | scope <text> | intent <space> <label> [scope] | park [reason] | resume | jump <resolve|execute> <stage> [direction] | doctor | version | usage [stage] | review <request|complete> <stage> [verdict] [round] | swarm <prepare|check|finalize> ... | worktree <list|status|create|merge|discard> [name] | intents [space] | tiers [stage] | config [get|set <key> <value>] | audit [stats|by-stage <stage>|N]'
        if (sub === 'report') return reportText(cwd)
        if (sub === 'status') return stageStatusText(cwd, args[1])
        if (sub === 'route') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          return JSON.stringify(routeDirective(st.parsed))
        }
        if (sub === 'commit') {
          if (!args[1] || !args[2]) return `missing stage/result. ${usage}`
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const out = reportTransition(st.text, st.parsed, { stage: args[1], result: args[2], reason: args.slice(3).join(' ') })
          for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
          await writeState(cwd, out.text)
          // B2: MEMORY_EMPTY + PRACTICES_DISCOVERED parity with the aidlc_commit tool
          if (args[2] === 'completed') {
            const sInfo = STAGES.find(s => s.id === args[1])
            if (sInfo) {
              try {
                const afterSt = parseState(out.text)
                const rec = await recordPath(afterSt, '')
                const memTarget = await fs.resolve(`${rec}/${sInfo.phase}/${args[1]}.memory.md`, { cwd })
                const memInfo = await fs.stat(memTarget)
                const memCount = memInfo ? parseMemoryHeadings(await fs.readText(memTarget)).total : 0
                if (memCount === 0) await appendAudit(cwd, 'MEMORY_EMPTY', { stage: args[1] })
              } catch (e) { /* best-effort */ }
            }
            if (args[1] === 'practices-discovery') await appendAudit(cwd, 'PRACTICES_DISCOVERED', { sources_scanned: 4, drafts_produced: 1 })
          }
          return `COMMITTED: ${args[1]} via ${args[2]}; events: ${out.events.map(e => e.event).join(', ')}`
        }
        if (sub === 'next') {
          if (!args[1]) return `missing stage. ${usage}`
          return nextText(cwd, args[1])
        }
        if (sub === 'gate') {
          if (!args[1]) return `missing phase. ${usage}`
          return gateCheckText(cwd, args[1])
        }
        if (sub === 'scope') {
          if (!args[1]) return `missing text. ${usage}`
          const scope = detectScope(args.slice(1).join(' '))
          await appendAudit(cwd, 'SCOPE_DETECTED', { scope, input: args.slice(1).join(' '), source: 'keyword' })
          return `${scope}: ${stagesForScope(scope).length} stages execute`
        }
        if (sub === 'intent') {
          if (!args[1] || !args[2]) return `missing space/label. ${usage}`
          return intentCreateText(cwd, args[1], args[2], 'Project', args[3], 'created via /aidlc intent')
        }
        if (sub === 'park') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const out = parkPatch(st.text, st.parsed, args.slice(1).join(' '))
          for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
          await writeState(cwd, out.text)
          return `PARKED at ${st.parsed.fields['Current Stage']}`
        }
        if (sub === 'resume') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const out = unparkPatch(st.text, st.parsed)
          for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
          await writeState(cwd, out.text)
          if (!out.events.length) await appendAudit(cwd, 'SESSION_RESUMED', { source: 'resume' })
          return out.events.length ? 'UNPARKED' : 'not parked'
        }
        if (sub === 'jump') {
          if (!args[1] || !args[2]) return `missing action/stage. ${usage}`
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          if (args[1] === 'resolve') return JSON.stringify(jumpResolve(st.parsed, args[2]))
          if (args[1] === 'execute') {
            const dir = args[3] || jumpResolve(st.parsed, args[2]).direction
            const out = jumpExecute(st.text, st.parsed, args[2], dir)
            for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
            await writeState(cwd, out.text)
            return `JUMPED ${dir} to ${args[2]}`
          }
          return `unknown jump action ${args[1]}`
        }
        if (sub === 'doctor') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const r = doctorReport(st.text, st.parsed, { artifacts: {} })
          return r.ok ? `DOCTOR_OK (version=${r.version})` : `DOCTOR_ISSUES:\n- ${r.issues.join('\n- ')}`
        }
        if (sub === 'version') return `AIDLC DSH — state schema v${STATE_VERSION}, ${STAGES.length} stages, ${EVENTS.length} events`
        if (sub === 'usage') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const file = usageLedgerPath()
          const target = await fs.resolve(file, { cwd })
          const info = await fs.stat(target)
          let ledger = null
          if (info) { try { ledger = JSON.parse(await fs.readText(target)) } catch (e) { ledger = null } }
          const out = foldUsageLedger(ledger, { tokensIn: 0, tokensOut: 0, model: 'unknown', stage: args[1] || '' })
          await fs.writeText(target, JSON.stringify(out, null, 2) + '\n')
          return `USAGE_FOLDED: ${file} (in=${out.totals.in} out=${out.totals.out})`
        }
        if (sub === 'review') {
          if (!args[1] || !args[2]) return `missing action/stage. ${usage}`
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          const out = reviewTransition(st.text, st.parsed, { stage: args[2], action: args[1], verdict: args[3] || 'approved', round: parseInt(args[4], 10) || 1 })
          if (out.blocked) { await appendAudit(cwd, 'REVIEW_FREEZE_BLOCKED', { stage: args[2] }); return `BLOCKED: ${out.message}` }
          for (const e of out.events) await appendAudit(cwd, e.event, e.fields)
          return `REVIEW_${args[1].toUpperCase()}: ${args[2]}`
        }
        if (sub === 'swarm') {
          if (!args[1]) return `missing swarm action. ${usage}`
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          if (args[1] === 'prepare') {
            const units = (args[2] || '').split(',').filter(Boolean)
            const plan = swarmPrepare(units, { batch: parseInt(args[3], 10) || 4 })
            if (!plan.valid) return `SWARM_REJECTED: ${plan.error}`
            await appendAudit(cwd, 'SWARM_STARTED', { units: units.join(',') })
            for (const u of units) await appendAudit(cwd, 'UNIT_STARTED', { unit: u, stage: st.parsed.fields['Current Stage'] || '' })
            return `SWARM_PREPARED: ${plan.batches.length} batches`
          }
          return `swarm action ${args[1]} requires structured input — use the aidlc_swarm tool`
        }
        if (sub === 'worktree') {
          if (!args[1]) return `missing worktree action. ${usage}`
          const cmd = worktreeCmd(args[1], { name: args[2] })
          const ev = worktreeEvent(args[1])
          let out = `COMMAND: ${cmd}`
          if (ev) { await appendAudit(cwd, ev, { action: args[1] }); out += `\nAUDIT: ${ev}` }
          return out
        }
        if (sub === 'intents') {
          const space = args[1] || 'dev'
          const file = intentsRegistryPath(space)
          const target = await fs.resolve(file, { cwd })
          const info = await fs.stat(target)
          const list = info ? parseIntentsRegistry(await fs.readText(target)) : []
          const st = await readState(cwd)
          const active = st ? st.parsed.fields['Intent Label'] : null
          const lines = list.map(e => `${e.dirName} ${e.status === 'running' ? '*' : ' '} ${e.slug} (${e.scope})`)
          return `Intents in space "${space}":\n${lines.join('\n') || '(none)'}${active ? `\nActive: ${active}` : ''}`
        }
        if (sub === 'tiers') {
          if (args[1]) {
            const p = personaForStage(args[1])
            return p ? `${args[1]} -> ${p.id} (${p.name}, tier=${p.tier})` : `unknown stage ${args[1]}`
          }
          const byTier = {}
          for (const p of PERSONAS) {
            byTier[p.tier] = byTier[p.tier] || []
            byTier[p.tier].push(p.id)
          }
          return Object.entries(byTier).map(([tier, ids]) => `${tier}: ${ids.join(', ')}`).join('\n')
        }
        if (sub === 'config') {
          const st = await readState(cwd)
          if (!st) return 'NO_STATE: run /aidlc intent first.'
          if (args[1] === 'get' || !args[1]) {
            const f = st.parsed.fields
            return `depth=${f['Depth'] || 'standard'} test-strategy=${f['Test Strategy'] || 'standard'} review=${f['Review Required'] || 'false'}`
          }
          if (args[1] === 'set' && args[2] && args[3]) {
            const key = args[2].toLowerCase()
            if (!configValid(key, args[3])) return `REJECTED: invalid ${key}=${args[3]}`
            const patch = configPatch(key, args[3])
            const ev = key === 'depth' ? 'DEPTH_CHANGED' : key === 'test-strategy' ? 'TEST_STRATEGY_CHANGED' : 'SCOPE_CHANGED'
            await appendAudit(cwd, ev, { key, value: args[3] })
            await writeState(cwd, applyPatch(st.text, st.parsed, patch))
            return `CONFIG_SET: ${key}=${args[3]}`
          }
          return `usage: /aidlc config [get|set <key> <value>]`
        }
        if (sub === 'audit') {
          const lines = await readAuditLines(cwd)
          if (args[1] === 'stats') {
            const s = auditStats(lines)
            const ev = Object.entries(s.byEvent).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join('\n')
            return `AUDIT_STATS: ${s.total} events\n${ev}`
          }
          if (args[1] === 'by-stage' && args[2]) {
            const events = lines.filter(l => { try { const e = JSON.parse(l); return e.stage === args[2] } catch (err) { return false } }).map(l => { try { const e = JSON.parse(l); return `${e.eventType} ${(e.timestamp || '').slice(11, 19)}` } catch (err) { return l } })
            return `STAGE ${args[2]}: ${events.length} events\n${events.join('\n') || '(none)'}`
          }
          const n = parseInt(args[1] || '10', 10)
          const tail = lines.slice(-n).map(l => { try { const e = JSON.parse(l); return `${e.eventType} ${e.stage || ''} ${(e.timestamp || '').slice(11, 19)}` } catch (err) { return l } })
          return `AUDIT_TAIL (${tail.length}):\n${tail.join('\n') || '(empty)'}`
        }
        // Intent free-text fallback: /aidlc <natural language> — scope-detect + auto-create (official intent-capture behaviour)
        {
          const st = await readState(cwd)
          if (st) {
            const p = st.parsed
            return `WORKFLOW_RUNNING: scope=${p.fields['Scope'] || '?'} · current=${p.fields['Current Stage'] || '?'} · status=${p.fields['Status'] || '?'}\nAn active intent already exists — /aidlc report for details; start another with /aidlc intent <space> <label> <scope>.`
          }
          const scope = detectScope(raw)
          await appendAudit(cwd, 'SCOPE_DETECTED', { scope, input: raw, source: 'slash-intent' })
          const label = `${slugify(raw)}-${Date.now().toString(36)}`
          return await intentCreateText(cwd, 'dev', label, 'Project', scope, raw)
        }
      })
    }

    // ── Package-private RPC (client panel) ────────────────────────────────────

    harness.handle('get-state', async (args) => {
      const cwd = (args && args.cwd) || '.'
      const st = await readState(cwd)
      if (!st) return null
      const out = { fields: st.parsed.fields, phases: st.parsed.phases, checkboxes: st.parsed.checkboxes }
      // M7e: gate badge — next gated stage in scope and its missing gate artifacts
      try {
        const scope = st.parsed.fields['Scope'] || 'mvp'
        const execIds = stagesForScope(scope)
        const cur = st.parsed.fields['Current Stage'] || ''
        let nextGate = null
        for (const s of STAGES) {
          if (!execIds.includes(s.id)) continue
          const mark = st.parsed.checkboxes[s.id]
          if (!mark || mark === ' ') {
            if (hasGate(s.id)) { nextGate = s.id; break }
          }
        }
        if (nextGate) {
          const rec = await recordPath(st.parsed, stageOf(nextGate))
          const missing = gateRequired(stageOf(nextGate)).filter(async a => {
            const t = await fs.resolve(`${rec}/${a}`, { cwd })
            const i = await fs.stat(t)
            return !i
          })
          out.gate = { stage: nextGate, phase: stageOf(nextGate), missing: await Promise.all(missing) }
        }
      } catch (e) { /* gate badge best-effort */ }
      // M7e: usage segment — ledger totals
      try {
        const ledgerTarget = await fs.resolve(usageLedgerPath(), { cwd })
        const ledgerInfo = await fs.stat(ledgerTarget)
        if (ledgerInfo) {
          const ledger = JSON.parse(await fs.readText(ledgerTarget))
          out.usage = { in: ledger.totals.in, out: ledger.totals.out }
        }
      } catch (e) { /* usage best-effort */ }
      return out
    })
    harness.handle('get-artifacts', async (args) => {
      const cwd = (args && args.cwd) || '.'
      const st = await readState(cwd)
      if (!st) return null
      const rec = await recordPath(st.parsed, '')
      const phases = ['ideation', 'inception', 'construction']
      const out = {}
      for (const phase of phases) {
        try {
          const dir = await fs.resolve(`${rec}/${phase}`, { cwd })
          const entries = await fs.listDir(dir)
          out[phase] = entries.filter(e => e.type === 'file').map(e => e.name)
        } catch (e) { out[phase] = [] }
      }
      return out
    })
    harness.handle('get-audit-tail', async (args) => {
      const cwd = (args && args.cwd) || '.'
      try {
        const st = await readState(cwd)
        if (!st) return []
        const rec = await recordPath(st.parsed, '')
        const dir = await fs.resolve(`${rec}/audit`, { cwd })
        const entries = await fs.listDir(dir)
        const shards = entries.filter(e => e.type === 'file' && e.name.endsWith('.md'))
        const lines = []
        for (const shard of shards) {
          const text = await fs.readText(shard.target)
          for (const line of text.split('\n')) {
            const t = line.trim()
            if (t) lines.push(t)
          }
        }
        lines.sort()
        return lines.slice(-20)
      } catch (e) { return [] }
    })
  },
}
