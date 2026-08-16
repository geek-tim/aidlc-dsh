import { STATE_VERSION, PHASES, STAGES, GATE_ARTIFACTS, defaultState, parseState, stageOrder, gateRequired, auditEntry } from './aidlc-state.mjs'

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
check('operation stages marked SKIP', (state.match(/^- \[.\] [a-z0-9-]+ — SKIP: phase not in v1 scope$/gm) || []).length === 7)
check('STAGES has 33 entries', STAGES.length === 33)
check('stageOrder ascending', stageOrder('workspace-scaffold') < stageOrder('intent-capture') && stageOrder('intent-capture') < stageOrder('requirements-analysis'))
check('gateRequired ideation has intent-statement', gateRequired('ideation').includes('intent-statement'))
check('audit entry format', /^- \d{2}:\d{2}:\d{2} /.test(auditEntry('WORKFLOW_STARTED demo')))

console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
