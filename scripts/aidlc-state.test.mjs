import { STATE_VERSION, PHASES, STAGES, GATE_ARTIFACTS, defaultState, parseState, stageOrder, gateRequired, auditEntry, EVENTS, auditJson, auditShardPath, routeDirective, reportTransition, applyPatch, SCOPES, stagesForScope, detectScope, hasHumanTurnSince, ARTIFACT_REGISTRY, artifactPath, isArtifactOf, runtimeGraph, requiredSectionsCheck, autonomyModeValid, stageRunnerInfo, memoryDir, knowledgeDir } from './aidlc-state.mjs'

let passed = 0, failed = 0
function check(name, cond) {
  if (cond) { passed += 1 } else { failed += 1; console.error('FAIL:', name) }
}

const state = defaultState({ project: 'Test Pro', projectType: 'Greenfield', scope: 'mvp', cwd: '/tmp/t', space: 'dev', label: '260816-demo' })

check('state version is 8', state.includes(`- **State Version**: ${STATE_VERSION}`))
check('has 5 phase progress rows', (state.match(/^- \*\*(Initialization|Ideation|Inception|Construction|Operation)\*\*: /gm) || []).length === 5)
check('initialization phase active', parseState(state).phases['Initialization'] === 'Active')
check('operation phase skipped', parseState(state).phases['Operation'] === 'Skipped')
check('workspace-scaffold in progress', parseState(state).checkboxes['workspace-scaffold'] === '-')
check('requirements-analysis pending', parseState(state).checkboxes['requirements-analysis'] === ' ')
check('33 stage checkbox rows total', (state.match(/^- \[.\] [a-z0-9-]+ — /gm) || []).length === 33)
check('mvp skipped rows = 10 with scope reason', (state.match(/- \[S\] [a-z0-9-]+ — SKIP: scope mvp$/gm) || []).length === 10)
check('STAGES has 33 entries', STAGES.length === 33)
check('stageOrder ascending', stageOrder('workspace-scaffold') < stageOrder('intent-capture') && stageOrder('intent-capture') < stageOrder('requirements-analysis'))
check('gateRequired ideation has intent-statement', gateRequired('ideation').includes('intent-statement'))
check('audit entry format', /^- \d{2}:\d{2}:\d{2} /.test(auditEntry('WORKFLOW_STARTED demo')))

// ── M1a: audit upgrade ───────────────────────────────────────────────────────
check('EVENTS includes WORKFLOW_STARTED', EVENTS.includes('WORKFLOW_STARTED'))
check('EVENTS includes STAGE_AWAITING_APPROVAL', EVENTS.includes('STAGE_AWAITING_APPROVAL'))
check('EVENTS includes HUMAN_TURN', EVENTS.includes('HUMAN_TURN'))
check('EVENTS count >= 80', EVENTS.length >= 80)
const j = JSON.parse(auditJson('STAGE_STARTED', { stage: 'intent-capture' }))
check('auditJson eventType', j.eventType === 'STAGE_STARTED')
check('auditJson timestamp ISO', /^\d{4}-\d{2}-\d{2}T/.test(j.timestamp))
check('auditJson merges fields', j.stage === 'intent-capture')
let threw = false
try { auditJson('NOT_A_REAL_EVENT', {}) } catch (e) { threw = true }
check('auditJson rejects unknown event', threw)
check('auditShardPath', auditShardPath('aidlc/spaces/dev/intents/260816-x', 'dsh', 'sess-1') === 'aidlc/spaces/dev/intents/260816-x/audit/dsh-sess-1.md')


// ── M1b: directive contract + route/report ───────────────────────────────────
const fresh = parseState(state)
const d0 = routeDirective(fresh)
check('route fresh -> run-stage workspace-scaffold', d0.kind === 'run-stage' && d0.stage === 'workspace-scaffold')
check('route init stage has no gate', d0.gate === false)
// simulate completed scaffold, active detection
const t1 = applyPatch(state, fresh, { checkboxes: { 'workspace-scaffold': 'x', 'workspace-detection': '-' }, 'Current Stage': 'workspace-detection', 'Next Stage': 'state-init' })
const p1 = parseState(t1)
const d1 = routeDirective(p1)
check('route active stage -> run-stage same stage', d1.kind === 'run-stage' && d1.stage === 'workspace-detection')
// awaiting approval -> ask
const t2 = applyPatch(t1, p1, { checkboxes: { 'workspace-detection': '?' } })
const d2 = routeDirective(parseState(t2))
check('route awaiting -> ask', d2.kind === 'ask' && d2.stage === 'workspace-detection')
// report: awaiting-approval on active (t1 has workspace-detection [-])
const r1 = reportTransition(t1, p1, { stage: 'workspace-detection', result: 'awaiting-approval' })
check('report awaiting-approval -> [?]', parseState(r1.text).checkboxes['workspace-detection'] === '?')
check('report awaiting emits STAGE_AWAITING_APPROVAL', r1.events.some(e => e.event === 'STAGE_AWAITING_APPROVAL'))
// report: completed on active
const t3 = applyPatch(t1, p1, { checkboxes: { 'workspace-detection': '-' } })
const r2 = reportTransition(t3, parseState(t3), { stage: 'workspace-detection', result: 'completed' })
const p3 = parseState(r2.text)
check('report completed -> [x]', p3.checkboxes['workspace-detection'] === 'x')
check('report completed advances current', p3.fields['Current Stage'] === 'state-init')
check('report completed emits COMPLETED+STARTED', r2.events.some(e => e.event === 'STAGE_COMPLETED') && r2.events.some(e => e.event === 'STAGE_STARTED'))
// report: rejected -> [R] + revision
const t4 = applyPatch(t1, p1, { checkboxes: { 'workspace-detection': '?' } })
const r3 = reportTransition(t4, parseState(t4), { stage: 'workspace-detection', result: 'rejected', reason: 'missing detail' })
check('report rejected -> [R]', parseState(r3.text).checkboxes['workspace-detection'] === 'R')
check('report rejected bumps revision', parseState(r3.text).fields['Revision Count'] === '4')
check('report rejected emits REVISING+GATE_REJECTED', r3.events.some(e => e.event === 'STAGE_REVISING') && r3.events.some(e => e.event === 'GATE_REJECTED'))
// report: revised -> [-] again
const r4 = reportTransition(r3.text, parseState(r3.text), { stage: 'workspace-detection', result: 'revised' })
check('report revised -> [-]', parseState(r4.text).checkboxes['workspace-detection'] === '-')
// report: skipped with reason
const r5 = reportTransition(t1, p1, { stage: 'workspace-detection', result: 'skipped', reason: 'not needed' })
check('report skipped -> [S] and advances', parseState(r5.text).checkboxes['workspace-detection'] === 'S' && parseState(r5.text).fields['Current Stage'] === 'state-init')
// last stage completed -> workflow Completed
const allDone = applyPatch(state, fresh, { checkboxes: Object.assign(Object.fromEntries(STAGES.filter(s => s.phase !== 'operation' && s.id !== 'ci-pipeline').map(s => [s.id, 'x'])), { 'ci-pipeline': '-' }), 'Current Stage': 'ci-pipeline', 'Next Stage': 'deployment-pipeline' })
const r6 = reportTransition(allDone, parseState(allDone), { stage: 'ci-pipeline', result: 'completed' })
check('last completed -> workflow Completed', parseState(r6.text).fields['Status'] === 'Completed')
check('workflow completed emits WORKFLOW_COMPLETED', r6.events.some(e => e.event === 'WORKFLOW_COMPLETED'))


// ── M1c/M1d/M1e: gates, scopes, human-turn ───────────────────────────────────
check('SCOPES has 9 entries', SCOPES.length === 9)
check('mvp executes 23 stages', stagesForScope('mvp').length === 23)
check('bugfix executes 7 stages', stagesForScope('bugfix').length === 7)
check('enterprise executes 33 stages', stagesForScope('enterprise').length === 33)
check('detectScope bugfix', detectScope('fix the login bug') === 'bugfix')
check('detectScope refactor', detectScope('clean up this mess') === 'refactor')
check('detectScope security', detectScope('patch a CVE') === 'security-patch')
check('detectScope default feature', detectScope('build a new dashboard') === 'feature')
const bf = defaultState({ project: 'T', projectType: 'Greenfield', scope: 'bugfix', cwd: '/tmp/t', space: 'dev', label: 'bf' })
check('bugfix state skips 26 stages', (bf.match(/- \[S\] [a-z0-9-]+ — SKIP: scope bugfix$/gm) || []).length === 26)
check('bugfix state executes intent? no', !bf.includes('- [ ] intent-capture — EXECUTE') && bf.includes('- [S] intent-capture — SKIP: scope bugfix'))
// GATE_APPROVED on completed-from-?
const gt = applyPatch(state, fresh, { checkboxes: { 'workspace-scaffold': 'x', 'intent-capture': '?' }, 'Current Stage': 'intent-capture', 'Next Stage': 'market-research' })
const gp = parseState(gt)
const gc = reportTransition(gt, gp, { stage: 'intent-capture', result: 'completed' })
check('completed from ? emits GATE_APPROVED', gc.events.some(e => e.event === 'GATE_APPROVED'))
// HUMAN_TURN guard
const lines1 = [JSON.stringify({ eventType: 'STAGE_AWAITING_APPROVAL', timestamp: '2026-08-16T07:00:00Z', stage: 'intent-capture' })]
check('no HUMAN_TURN -> false', hasHumanTurnSince(lines1, 'intent-capture') === false)
const lines2 = lines1.concat([JSON.stringify({ eventType: 'HUMAN_TURN', timestamp: '2026-08-16T07:01:00Z', text: 'ok' })])
check('HUMAN_TURN after gate -> true', hasHumanTurnSince(lines2, 'intent-capture') === true)
const lines3 = [JSON.stringify({ eventType: 'HUMAN_TURN', timestamp: '2026-08-16T07:01:00Z' }), JSON.stringify({ eventType: 'STAGE_AWAITING_APPROVAL', timestamp: '2026-08-16T07:02:00Z', stage: 'intent-capture' })]
check('HUMAN_TURN before gate -> false', hasHumanTurnSince(lines3, 'intent-capture') === false)


// ── M2a: artifact registry ───────────────────────────────────────────────────
check('registry has 33 stages', Object.keys(ARTIFACT_REGISTRY).length === 33)
check('requirements-analysis produces requirements', ARTIFACT_REGISTRY['requirements-analysis'].includes('requirements'))
check('code-generation produces code-generation-plan', ARTIFACT_REGISTRY['code-generation'].includes('code-generation-plan'))
check('isArtifactOf true', isArtifactOf('intent-capture', 'intent-statement'))
check('isArtifactOf false', !isArtifactOf('intent-capture', 'bolt-plan'))
check('artifactPath', artifactPath('aidlc/spaces/dev/intents/260816-x', 'requirements-analysis', 'requirements') === 'aidlc/spaces/dev/intents/260816-x/inception/requirements')


// ── M2b-M2h: runtime graph, sensors, learnings, bolt, runners ────────────────
const rg = runtimeGraph(parseState(state))
check('runtimeGraph has 33 stages', rg.stages.length === 33)
check('runtimeGraph scope', rg.scope === 'mvp' && rg.status === 'Running')
check('requiredSections pass on 2 H2', requiredSectionsCheck('## A\n## B\n', 'requirements').pass === true)
check('requiredSections fail on 1 H2', requiredSectionsCheck('## A\n', 'requirements').pass === false)
check('uow-dep ok', requiredSectionsCheck('## X\n\n```yaml\nunits:\n- id: u1\n```\n', 'unit-of-work-dependency').edge_block === 'ok')
check('uow-dep absent', requiredSectionsCheck('## X\n', 'unit-of-work-dependency').edge_block === 'absent')
check('uow-dep cyclic', requiredSectionsCheck('## X\n\n```yaml\nunits:\n- id: u1\n  depends_on: [u2]\n- id: u2\n  depends_on: [u1]\n```\n', 'unit-of-work-dependency').edge_block === 'cyclic')
check('autonomyModeValid', autonomyModeValid('autonomous') && !autonomyModeValid('banana'))
check('stageRunnerInfo gate+produces', stageRunnerInfo('intent-capture').gate === true && stageRunnerInfo('intent-capture').produces.includes('intent-statement'))
check('memoryDir', memoryDir('dev') === 'aidlc/spaces/dev/memory')
check('knowledgeDir', knowledgeDir('dev') === 'aidlc/spaces/dev/knowledge')
// M2h: final stage completed sets Lifecycle Phase
const fin = applyPatch(state, parseState(state), { checkboxes: Object.assign(Object.fromEntries(STAGES.filter(s => s.phase !== 'operation' && s.id !== 'ci-pipeline').map(s => [s.id, 'x'])), { 'ci-pipeline': '-' }), 'Current Stage': 'ci-pipeline', 'Next Stage': 'none' })
const fr = reportTransition(fin, parseState(fin), { stage: 'ci-pipeline', result: 'completed' })
check('final complete sets Lifecycle Phase', parseState(fr.text).fields['Lifecycle Phase'] === 'CONSTRUCTION')


check('uow-dep acyclic with edge', requiredSectionsCheck('## Graph\n\n```yaml\nunits:\n- id: u1\n- id: u2\n  depends_on: [u1]\n```\n', 'unit-of-work-dependency').edge_block === 'ok')

console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
