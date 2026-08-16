return {
  apply(ctx) {
    const fs = ctx.get('fs')
    if (fs === undefined) return

                        // ==== stateEngine begin (inlined from scripts/aidlc-state.mjs) ====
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
    // ==== stateEngine end ====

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
      // M2d/M2e: bootstrap space memory + knowledge dirs (official layout)
      await fs.writeText(await fs.resolve(`${memoryDir(space)}/README.md`, { cwd }), '# AI-DLC Space Memory\n\nRule layers: org.md / team.md / project.md / phases/*.md\n')
      await fs.writeText(await fs.resolve(`${knowledgeDir(space)}/README.md`, { cwd }), '# AI-DLC Team Knowledge (Tier 2)\n\nCompany standards and conventions.\n')
      // M2b: materialize the execution-truth mirror
      const st0 = await readState(cwd)
      await fs.writeText(await fs.resolve(`${rec}/runtime-graph.json`, { cwd }), JSON.stringify(runtimeGraph(st0.parsed), null, 2) + '\n')
      return `CREATED: aidlc-state.md (projectType=${projectType}). Workflow Running at Initialization 0.1 workspace-scaffold.`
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
      return [
        `Workflow: ${f['Status']} | Lifecycle: ${f['Lifecycle Phase']}`,
        `Current: ${f['Current Stage']} | Next: ${f['Next Stage']}`,
        `Autonomy: ${f['Construction Autonomy Mode']} | Scope: ${f['Scope']} | Depth: ${f['Depth']}`,
        `Progress: ${done}/${total} stages`,
        `Phases: ${phases}`,
        `Resume: last=${f['Last Completed Stage'] || 'none'} next-action=${f['Next Action'] || 'none'}`,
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
      async execute(args) { return String(await execute(args || {})) },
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
      'Engine routing (read-only): emit exactly one typed directive (run-stage/ask/print/complete/parked) for the next move. The conductor acts on the directive, then commits with aidlc_commit.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return JSON.stringify({ kind: 'print', message: 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.' })
        return JSON.stringify(routeDirective(st.parsed))
      }))

    harness.registerTool(ctx, tool('aidlc_commit',
      'Commit one stage outcome (report side): awaiting-approval | completed | rejected | revised | skipped. Audit-first: emits the official taxonomy events, then updates aidlc-state.md atomically.',
      { stage: { type: 'string', required: true }, result: { type: 'string', required: true }, reason: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        if ((args.result === 'completed' || args.result === 'rejected') && hasGate(args.stage)) {
          const auditLines = await readAuditLines(cwd)
          if (!hasHumanTurnSince(auditLines, args.stage)) {
            return `BLOCKED: no HUMAN_TURN recorded since ${args.stage} gate opened — record the human decision with aidlc_human_turn first (anti-autopilot).`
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
        return `${event}: ${file}`
      }))

    harness.registerTool(ctx, tool('aidlc_sensor',
      'Run a deterministic sensor on a produced artifact. required-sections: >=2 H2 headings; unit-of-work-dependency also needs a fenced yaml units: edge block.',
      { artifact: { type: 'string', required: true }, path: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const target = await fs.resolve(args.path, { cwd })
        const info = await fs.stat(target)
        if (!info) return 'NO_ARTIFACT'
        const text = await fs.readText(target)
        await appendAudit(cwd, 'SENSOR_FIRED', { artifact: args.artifact, sensor: 'required-sections' })
        const r = requiredSectionsCheck(text, args.artifact)
        await appendAudit(cwd, r.pass ? 'SENSOR_PASSED' : 'SENSOR_FAILED', { artifact: args.artifact, sensor: 'required-sections', h2_count: r.h2_count, edge_block: r.edge_block })
        return r.pass ? `SENSOR_PASSED: ${args.artifact} (h2=${r.h2_count}, edge=${r.edge_block})` : `SENSOR_FAILED: ${args.artifact} (h2=${r.h2_count}, edge=${r.edge_block})`
      }))

    harness.registerTool(ctx, tool('aidlc_learnings',
      '§13 learnings ritual (simplified): append a confirmed learning to <space>/memory/project.md and emit RULE_LEARNED.',
      { text: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create (or /aidlc intent) first.'
        const space = st.parsed.fields['Active Space'] || 'dev'
        const file = `${memoryDir(space)}/project.md`
        const target = await fs.resolve(file, { cwd })
        const info = await fs.stat(target)
        const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : ''
        await fs.writeText(target, `${prev}## ${new Date().toISOString().slice(0, 10)}\n\n${args.text}\n`)
        await appendAudit(cwd, 'RULE_LEARNED', { text: args.text })
        return `RULE_LEARNED: ${file}`
      }))

    harness.registerTool(ctx, tool('aidlc_bolt',
      'Bolt model control: start/complete/fail a Bolt, or set Construction Autonomy Mode (unset|autonomous|gated).',
      { action: { type: 'string', required: true }, bolt: { type: 'string' }, mode: { type: 'string' }, cwd: { type: 'string' } },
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
        const bolt = args.bolt || 'bolt-1'
        const ev = args.action === 'start' ? 'BOLT_STARTED' : args.action === 'complete' ? 'BOLT_COMPLETED' : args.action === 'fail' ? 'BOLT_FAILED' : null
        if (!ev) return `unknown action ${args.action} (start|complete|fail|set-autonomy)`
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
      { text: { type: 'string', required: true } },
      async (args) => {
        const scope = detectScope(args.text)
        const ids = stagesForScope(scope)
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
      'Append a JSON audit event (official taxonomy, e.g. STAGE_SKIPPED, DECISION_RECORDED, HUMAN_TURN). Audit-first; never skips the log.',
      { event: { type: 'string', required: true }, text: { type: 'string' }, stage: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const fields = {}
        if (args.text) fields.text = args.text
        if (args.stage) fields.stage = args.stage
        await appendAudit(args.cwd || '.', args.event, fields)
        return `AUDIT_APPENDED: ${args.event}`
      }))

    // ── slash commands (human UI) ─────────────────────────────────────────────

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

      register('aidlc', 'AIDLC workflow control: report, status, next, gate, intent.', 'report | status [stage] | next <stage> | gate <phase> | intent <space> <label> [scope]', async (cwd, raw) => {
        const args = raw.trim().split(/\s+/).filter(Boolean)
        const sub = (args[0] || 'report').toLowerCase()
        const usage = 'usage: /aidlc report | status [stage] | next <stage> | gate <phase> | intent <space> <label> [scope]'
        if (sub === 'report') return reportText(cwd)
        if (sub === 'status') return stageStatusText(cwd, args[1])
        if (sub === 'next') {
          if (!args[1]) return `missing stage. ${usage}`
          return nextText(cwd, args[1])
        }
        if (sub === 'gate') {
          if (!args[1]) return `missing phase. ${usage}`
          return gateCheckText(cwd, args[1])
        }
        if (sub === 'intent') {
          if (!args[1] || !args[2]) return `missing space/label. ${usage}`
          return intentCreateText(cwd, args[1], args[2], 'Project', args[3], 'created via /aidlc intent')
        }
        return `unknown subcommand "${sub}". ${usage}`
      })
    }

    // ── Package-private RPC (client panel) ────────────────────────────────────

    harness.handle('get-state', async (args) => {
      const st = await readState((args && args.cwd) || '.')
      if (!st) return null
      return { fields: st.parsed.fields, phases: st.parsed.phases, checkboxes: st.parsed.checkboxes }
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
