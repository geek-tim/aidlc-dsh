import { STATE_VERSION, PHASES, STAGES, GATE_ARTIFACTS, defaultState, parseState, stageOrder, gateRequired, auditEntry, EVENTS, auditJson, auditShardPath, routeDirective, reportTransition, applyPatch, SCOPES, stagesForScope, detectScope, hasHumanTurnSince, ARTIFACT_REGISTRY, artifactPath, isArtifactOf, runtimeGraph, requiredSectionsCheck, autonomyModeValid, stageRunnerInfo, memoryDir, knowledgeDir, classifyStateVersion, parkPatch, unparkPatch, jumpResolve, jumpExecute, doctorReport, usageLedgerPath, emptyUsageLedger, foldUsageLedger, swarmPrepare, swarmCheck, swarmFinalize, reviewPath, reviewTransition, worktreeCmd, worktreeEvent, uuidv7, idSuffix, slugify, intentsRegistryPath, intentDirName, appendIntentEntry, parseIntentsRegistry, parseStageFrontmatter, compileStageGraph, validateGraphAgainstStatic, PERSONAS, personaForStage, traceabilityCheck, hasFreshReview, boltStages, compileStageGraphFull, graphJsonPath, validateGrid, DEPTHS, TEST_STRATEGIES, CONFIG_KEYS, configValid, configPatch, lintCheck, upstreamCoverageCheck, claimsCheck, auditStats, markIntentCompleted, intentStatus, transitionGuard, sensorForArtifact, reviewFreezeCheck, planApprovalRequired, planApproved, rulesForStage, graphDriftCheck } from './aidlc-state.mjs'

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

// ── M3a: classifyStateVersion + park/unpark ──────────────────────────────────
check('classify v8 ok', classifyStateVersion(`- **State Version**: ${STATE_VERSION}\n`).ok === true)
check('classify pre-v8 refused', classifyStateVersion('- **State Version**: 7\n').kind === 'pre-v8' && classifyStateVersion('- **State Version**: 7\n').ok === false)
check('classify future refused', classifyStateVersion('- **State Version**: 9\n').kind === 'future' && classifyStateVersion('- **State Version**: 9\n').ok === false)
check('classify missing flagged', classifyStateVersion('# no version\n').kind === 'missing')
const parked = parkPatch(state, parseState(state), 'user break')
const parkParsed = parseState(parked.text)
check('park adds Parked field', !!parkParsed.fields['Parked'])
check('park adds Parked At Stage', parkParsed.fields['Parked At Stage'] === 'workspace-scaffold')
check('park emits WORKFLOW_PARKED', parked.events[0].event === 'WORKFLOW_PARKED')
let parkThrew = false
try { parkPatch(parked.text, parkParsed, 'again') } catch (e) { parkThrew = true }
check('park refuses double-park', parkThrew)
const unparked = unparkPatch(parked.text, parkParsed)
check('unpark removes Parked', parseState(unparked.text).fields['Parked'] === undefined)
check('unpark emits WORKFLOW_UNPARKED', unparked.events[0].event === 'WORKFLOW_UNPARKED')
check('unpark of unparked emits nothing', unparkPatch(state, parseState(state)).events.length === 0)
// route respects parked (stale-by-progress: Parked At Stage === Current Stage)
const parkedRoute = routeDirective(parkParsed)
check('route on parked emits parked directive', parkedRoute.kind === 'parked')

// ── M3b: jump ────────────────────────────────────────────────────────────────
const jr = jumpResolve(parseState(state), 'requirements-analysis')
check('jumpResolve forward valid', jr.valid === true && jr.direction === 'forward' && jr.target_slug === 'requirements-analysis')
check('jumpResolve unknown invalid', jumpResolve(parseState(state), 'nope').valid === false)
// forward: intermediate in-flight stages get [S], target [-]
const mid = applyPatch(state, parseState(state), { checkboxes: { 'workspace-scaffold': 'x', 'intent-capture': '-' }, 'Current Stage': 'intent-capture', 'Next Stage': 'scope-definition' })
const jrBack = jumpResolve(parseState(mid), 'workspace-scaffold')
check('jumpResolve backward from mid', jrBack.valid === true && jrBack.direction === 'backward' && jrBack.affected_stages.includes('intent-capture'))
const je = jumpExecute(mid, parseState(mid), 'requirements-analysis', 'forward')
const jeParsed = parseState(je.text)
check('jump forward marks target [-]', jeParsed.checkboxes['requirements-analysis'] === '-')
check('jump forward emits STAGE_JUMPED', je.events.some(e => e.event === 'STAGE_JUMPED'))
check('jump forward current stage updated', jeParsed.fields['Current Stage'] === 'requirements-analysis')
check('jump forward lifecycle updated', jeParsed.fields['Lifecycle Phase'] === 'INCEPTION')
check('jump forward skips intermediates', jeParsed.checkboxes['market-research'] === 'S')
check('jump forward current was in-flight -> S', jeParsed.checkboxes['intent-capture'] === 'S')
// backward: reset target + downstream; target becomes [-] (official behavior)
const back = jumpExecute(mid, parseState(mid), 'workspace-scaffold', 'backward')
const backParsed = parseState(back.text)
check('jump backward target in-progress', backParsed.checkboxes['workspace-scaffold'] === '-')
check('jump backward resets downstream', backParsed.checkboxes['intent-capture'] === ' ')
// redo: reset target only
const redo = jumpExecute(state, parseState(state), 'workspace-scaffold', 'redo')
check('jump redo resets target to in-progress', parseState(redo.text).checkboxes['workspace-scaffold'] === '-')

// ── M3c: doctor ──────────────────────────────────────────────────────────────
const dr = doctorReport(state, parseState(state))
check('doctor ok on fresh state', dr.ok === true)
const corrupt = applyPatch(state, parseState(state), { checkboxes: { 'workspace-scaffold': 'Z' }, 'Current Stage': 'made-up-stage' })
const dr2 = doctorReport(corrupt, parseState(corrupt))
check('doctor flags illegal mark', dr2.issues.some(i => i.includes('illegal mark')))
check('doctor flags unknown current', dr2.issues.some(i => i.includes('made-up-stage')))

// ── M3d: usage ───────────────────────────────────────────────────────────────
const led = foldUsageLedger(null, { tokensIn: 100, tokensOut: 50, model: 'm', stage: 'intent-capture' })
check('usage ledger totals', led.totals.in === 100 && led.totals.out === 50)
check('usage ledger byStage', led.byStage['intent-capture'].calls === 1 && led.byStage['intent-capture'].in === 100)
const led2 = foldUsageLedger(led, { tokensIn: 30, tokensOut: 20, model: 'm', stage: 'intent-capture' })
check('usage ledger folds', led2.totals.in === 130 && led2.byStage['intent-capture'].calls === 2)
check('usage ledger path', usageLedgerPath() === 'aidlc/.aidlc-sessions/usage-ledger.json')

// ── M3e: swarm ───────────────────────────────────────────────────────────────
const sp = swarmPrepare(['u1', 'u2', 'u3', 'u4', 'u5'], { batch: 2 })
check('swarmPrepare batches', sp.valid && sp.batches.length === 3 && sp.batches[0].length === 2)
check('swarmPrepare empty invalid', swarmPrepare([], {}).valid === false)
check('swarmCheck green', swarmCheck('u1', { green: true }).converged === true)
check('swarmCheck red', swarmCheck('u1', { green: false }).reason === 'red')
check('swarmCheck tampered', swarmCheck('u1', { green: true, tampered: true }).reason === 'tampered')
const sf = swarmFinalize(['u1', 'u2'], { u1: { unit: 'u1', converged: true, reason: 'green' }, u2: { unit: 'u2', converged: false, reason: 'red' }, u3: { unit: 'u3', converged: true, reason: 'green' } })
check('swarmFinalize merges genuine', sf.merged.includes('u1') && !sf.merged.includes('u2'))
check('swarmFinalize fails red + declined', sf.failed.includes('u2') && sf.failed.includes('u3'))
check('swarmFinalize reasons', sf.reasons.u2 === 'red' && sf.reasons.u3 === 'declined')

// ── M3f: reviewer ────────────────────────────────────────────────────────────
const rq = reviewTransition(state, parseState(state), { stage: 'intent-capture', action: 'request' })
check('review request emits REVIEW_REQUESTED', rq.events[0].event === 'REVIEW_REQUESTED')
const rc1 = reviewTransition(state, parseState(state), { stage: 'intent-capture', action: 'complete', verdict: 'approved', round: 1 })
check('review complete approved', rc1.approved === true && rc1.events[0].event === 'REVIEW_COMPLETED')
const rc2 = reviewTransition(state, parseState(state), { stage: 'intent-capture', action: 'complete', verdict: 'changes', notes: 'major rework', round: 2 })
check('review round 2 changes emits class change', rc2.events.some(e => e.event === 'REVIEW_CLASS_CHANGED') && rc2.approved === false)
const rc3 = reviewTransition(state, parseState(state), { stage: 'intent-capture', action: 'complete', verdict: 'changes', round: 3 })
check('review round 3 blocked', rc3.blocked === true && rc3.events[0].event === 'REVIEW_FREEZE_BLOCKED')
check('reviewPath', reviewPath('aidlc/spaces/dev/intents/260816-x', 'intent-capture') === 'aidlc/spaces/dev/intents/260816-x/ideation/intent-capture-review.md')

// ── M3g: worktree ────────────────────────────────────────────────────────────
check('worktreeCmd list', worktreeCmd('list').startsWith('git '))
check('worktreeCmd create branch', worktreeCmd('create', { name: 'w1' }).includes('-b bolt/w1'))
check('worktreeEvent create', worktreeEvent('create') === 'WORKTREE_CREATED')
check('worktreeEvent list null', worktreeEvent('list') === null)

// ── M4a: intents registry ────────────────────────────────────────────────────
const u1 = uuidv7()
check('uuidv7 shape', /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(u1))
check('uuidv7 unique', uuidv7() !== u1)
check('idSuffix 8', /^[0-9a-f]{8}$/.test(idSuffix(u1, 8)))
check('slugify kebab', slugify('Build the Auth Service!') === 'build-the-auth-service')
check('slugify leading letter', /^[a-z]/.test(slugify('123 thing')))
check('slugify empty fallback', slugify('') === 'intent')
check('intentsRegistryPath', intentsRegistryPath('dev') === 'aidlc/spaces/dev/intents.json')
const app = appendIntentEntry([], { slug: 'auth-service', scope: 'feature', label: 'Build the Auth Service' })
check('appendIntentEntry row shape', app.entry.uuid && app.entry.dirName && app.entry.status === 'running' && app.entry.scope === 'feature')
check('appendIntentEntry appends', app.list.length === 1)
check('appendIntentEntry dirName dated', /^\d{6}-/.test(app.entry.dirName))
const regRound = parseIntentsRegistry(JSON.stringify(app.list))
check('parseIntentsRegistry roundtrip', regRound.length === 1 && regRound[0].slug === 'auth-service')
check('parseIntentsRegistry malformed tolerant', parseIntentsRegistry('not json').length === 0)

// ── M4b: frontmatter compile ─────────────────────────────────────────────────
const fmMd = '---\nslug: requirements-analysis\nphase: inception\nnumber: 2.3\nexecution: ALWAYS\nmode: inline\nlead_agent: aidlc-product-agent\nproduces:\n  - requirements\n  - requirements-analysis-questions\nsensors:\n  - required-sections\nscopes:\n  - enterprise\n---\n# Body\n'
const fm = parseStageFrontmatter(fmMd)
check('parseStageFrontmatter slug', fm.slug === 'requirements-analysis')
check('parseStageFrontmatter produces list', Array.isArray(fm.produces) && fm.produces.includes('requirements'))
const graph = compileStageGraph({ 'requirements-analysis': fm })
check('compileStageGraph entry', graph.length === 1 && graph[0].number === '2.3')
const vg = validateGraphAgainstStatic(graph)
check('validateGraphAgainstStatic ok on aligned', vg.ok === true)
const fmBad = { slug: 'requirements-analysis', phase: 'construction', number: '9.9', produces: ['nope'] }
const vgBad = validateGraphAgainstStatic([Object.assign({}, fmBad, { slug: 'requirements-analysis' })])
check('validateGraphAgainstStatic flags drift', vgBad.ok === false && vgBad.issues.length >= 3)

// ── M4c: personas + tiers ────────────────────────────────────────────────────
check('PERSONAS has 15', PERSONAS.length === 15)
check('PERSONAS tiers valid', PERSONAS.every(p => ['judgment', 'balanced', 'templated'].includes(p.tier)))
check('personaForStage developer', personaForStage('code-generation').id === 'aidlc-developer-agent')
check('personaForStage composer absent fallback', personaForStage('intent-capture').id === 'aidlc-product-agent')

// ── M4d: traceability sensor ─────────────────────────────────────────────────
const trGood = JSON.stringify({ upstream_ids: ['FR1', 'FR2'], coverage: [{ id: 'FR1', status: 'OK' }, { id: 'FR2', status: 'OK' }] })
check('traceability pass clean', traceabilityCheck(trGood).pass === true)
const trGap = JSON.stringify({ upstream_ids: ['FR1'], coverage: [{ id: 'FR1', status: 'GAP' }] })
check('traceability gap', traceabilityCheck(trGap).pass === false && traceabilityCheck(trGap).gaps.includes('FR1'))
const trOrphan = JSON.stringify({ upstream_ids: ['FR1'], coverage: [{ id: 'FR1', status: 'OK' }, { id: 'FR9', status: 'OK' }] })
check('traceability coverage not in upstream', traceabilityCheck(trOrphan).missing.includes('FR9'))
const trBadStatus = JSON.stringify({ upstream_ids: ['FR1'], coverage: [{ id: 'FR1', status: 'MAYBE' }] })
check('traceability invalid status', traceabilityCheck(trBadStatus).invalid.length === 1)
check('traceability invalid json', traceabilityCheck('{oops').pass === false)
check('traceability empty coverage', traceabilityCheck('{"upstream_ids":[],"coverage":[]}').reason === 'no coverage entries')

// ── M4e: reviewer freshness ──────────────────────────────────────────────────
const freshAudit = [
  JSON.stringify({ eventType: 'STAGE_STARTED', timestamp: '2026-08-16T10:00:00Z', stage: 'intent-capture' }),
  JSON.stringify({ eventType: 'REVIEW_COMPLETED', timestamp: '2026-08-16T10:05:00Z', stage: 'intent-capture' }),
]
check('hasFreshReview true', hasFreshReview(freshAudit, 'intent-capture') === true)
const staleAudit = [
  JSON.stringify({ eventType: 'REVIEW_COMPLETED', timestamp: '2026-08-16T09:00:00Z', stage: 'intent-capture' }),
  JSON.stringify({ eventType: 'STAGE_STARTED', timestamp: '2026-08-16T10:00:00Z', stage: 'intent-capture' }),
]
check('hasFreshReview stale', hasFreshReview(staleAudit, 'intent-capture') === false)
check('hasFreshReview none', hasFreshReview([], 'intent-capture') === false)

// ── M4f: bolt stage selection ────────────────────────────────────────────────
const boltPlan = '---\nbolts:\n  - {no: 1, stages: [3.1, 3.2]}\n  - {no: 2, stages: [3.5]}\n---\n'
check('boltStages bolt1', boltStages(boltPlan, 1).includes('functional-design'))
check('boltStages bolt2', boltStages(boltPlan, 2).includes('code-generation'))
check('boltStages fallback', boltStages('', 1).length >= 1)

// ── M5a: full frontmatter compile + grid ─────────────────────────────────────
const fmFull = { slug: 'requirements-analysis', phase: 'inception', number: '2.3', execution: 'ALWAYS', mode: 'inline', lead_agent: 'aidlc-product-agent', support_agents: [], produces: ['requirements', 'requirements-analysis-questions'], consumes: [{ artifact: 'intent-statement', required: false }], requires_stage: ['approval-handoff'], sensors: ['required-sections'], scopes: ['enterprise', 'feature', 'mvp', 'poc', 'bugfix', 'refactor', 'infra', 'security-patch', 'workshop'], reviewer: 'aidlc-product-lead-agent', reviewer_max_iterations: 2, review_class: 'advisory' }
const graphFull = compileStageGraphFull({ 'requirements-analysis': fmFull })
check('compileStageGraphFull consumes', Array.isArray(graphFull[0].consumes) && graphFull[0].consumes[0].artifact === 'intent-statement')
check('compileStageGraphFull requires_stage', graphFull[0].requires_stage.includes('approval-handoff'))
check('compileStageGraphFull reviewer', graphFull[0].reviewer === 'aidlc-product-lead-agent')
check('graphJsonPath', graphJsonPath() === 'aidlc/tools/data/stage-graph.json')
const gv = validateGrid(graphFull)
check('validateGrid ok on aligned', gv.ok === true)
const fmGridBad = Object.assign({}, fmFull, { scopes: ['enterprise'] })
check('validateGrid flags missing scope', validateGrid(compileStageGraphFull({ 'requirements-analysis': fmGridBad })).ok === false)

// ── M5b: config ──────────────────────────────────────────────────────────────
check('configValid depth', configValid('depth', 'comprehensive') === true && configValid('depth', 'banana') === false)
check('configValid test-strategy', configValid('test-strategy', 'minimal') === true)
check('configValid review', configValid('review', 'true') === true && configValid('review', 'maybe') === false)
check('configPatch depth field', configPatch('depth', 'minimal')['Depth'] === 'minimal')
check('configPatch review field', configPatch('review', 'true')['Review Required'] === 'true')

// ── M5d: sensors ─────────────────────────────────────────────────────────────
check('lintCheck ok', lintCheck('## Section\n\nSome text\n').pass === true)
check('lintCheck bad camelCase', lintCheck('## Section\n\nmyVarName here\n').pass === false)
check('lintCheck no headings', lintCheck('plain text no headings').pass === false)
check('upstreamCoverage full', upstreamCoverageCheck(JSON.stringify({ upstream_ids: ['FR1', 'FR2'], coverage: [{ id: 'FR1', status: 'OK' }, { id: 'FR2', status: 'OK' }] })).pass === true)
check('upstreamCoverage low', upstreamCoverageCheck(JSON.stringify({ upstream_ids: ['FR1', 'FR2'], coverage: [{ id: 'FR1', status: 'OK' }] })).pass === false)
check('upstreamCoverage none', upstreamCoverageCheck(JSON.stringify({ upstream_ids: [], coverage: [] })).pass === true)
check('claimsCheck ok', claimsCheck({ 'dev-agent': ['requirements'] }, ['requirements']).pass === true)
check('claimsCheck bad claim', claimsCheck({ 'dev-agent': ['nope'] }, ['requirements']).pass === false)
check('claimsCheck unclaimed produce', claimsCheck({}, ['requirements']).pass === false)

// ── M5e: audit stats ─────────────────────────────────────────────────────────
const auditSample = [
  JSON.stringify({ eventType: 'STAGE_STARTED', timestamp: '2026-08-16T10:00:00Z', stage: 'a' }),
  JSON.stringify({ eventType: 'STAGE_COMPLETED', timestamp: '2026-08-16T10:01:00Z', stage: 'a' }),
  JSON.stringify({ eventType: 'STAGE_STARTED', timestamp: '2026-08-16T10:02:00Z', stage: 'b' }),
]
const as = auditStats(auditSample)
check('auditStats byEvent', as.byEvent.STAGE_STARTED === 2 && as.byEvent.STAGE_COMPLETED === 1)
check('auditStats byStage', as.byStage.a === 2 && as.byStage.b === 1)
check('auditStats total', as.total === 3)

// ── M5g: intents status ──────────────────────────────────────────────────────
const regList5 = [{ uuid: 'u', slug: 's', dirName: '260816-x', status: 'running' }]
const completed5 = markIntentCompleted(regList5, '260816-x')
check('markIntentCompleted sets completed', completed5[0].status === 'completed')
check('markIntentCompleted preserves others', markIntentCompleted([{ uuid: 'a', slug: 'a', dirName: 'd1', status: 'running' }, { uuid: 'b', slug: 'b', dirName: 'd2', status: 'running' }], 'd1')[1].status === 'running')
check('intentStatus found', intentStatus(regList5, '260816-x') === 'running')
check('intentStatus missing', intentStatus(regList5, 'nope') === null)

// ── M6a: transition guard ────────────────────────────────────────────────────
check('guard awaiting-approval from -', transitionGuard('-', 'awaiting-approval').ok === true)
check('guard awaiting-approval from x rejected', transitionGuard('x', 'awaiting-approval').ok === false)
check('guard completed from ?', transitionGuard('?', 'completed').ok === true)
check('guard completed from space rejected', transitionGuard(' ', 'completed').ok === false)
check('guard rejected from ?', transitionGuard('?', 'rejected').ok === true)
check('guard revised from R', transitionGuard('R', 'revised').ok === true)
check('guard skipped from -', transitionGuard('-', 'skipped').ok === true)

// ── M6c: sensor routing ──────────────────────────────────────────────────────
check('sensorForArtifact traceability', sensorForArtifact('traceability.json') === 'traceability')
check('sensorForArtifact requirements', sensorForArtifact('requirements') === 'required-sections')
check('sensorForArtifact unit-of-work-dependency', sensorForArtifact('unit-of-work-dependency') === 'required-sections')
check('sensorForArtifact unknown', sensorForArtifact('nope') === null)

// ── M6e: review freeze ───────────────────────────────────────────────────────
const freezeAudit = [
  JSON.stringify({ eventType: 'REVIEW_FREEZE_BLOCKED', timestamp: '2026-08-16T10:00:00Z', stage: 'a' }),
]
check('freeze active without completion', reviewFreezeCheck(freezeAudit, 'a').frozen === true)
const freezeResolved = [
  JSON.stringify({ eventType: 'REVIEW_FREEZE_BLOCKED', timestamp: '2026-08-16T10:00:00Z', stage: 'a' }),
  JSON.stringify({ eventType: 'REVIEW_COMPLETED', timestamp: '2026-08-16T10:05:00Z', stage: 'a' }),
]
check('freeze resolved by completion', reviewFreezeCheck(freezeResolved, 'a').frozen === false)
check('no freeze', reviewFreezeCheck([], 'a').frozen === false)

// ── M6f: plan approval guard ─────────────────────────────────────────────────
check('planApprovalRequired code-generation', planApprovalRequired('code-generation') === true)
check('planApprovalRequired other', planApprovalRequired('requirements-analysis') === false)
// Official semantics: approval is ALWAYS required — no DECISION_RECORDED means not approved,
// so the guard triggers even when it never blocked before.
check('planApproved without any decision', planApproved([], 'code-generation') === false)
const planDecisionOnly = [
  JSON.stringify({ eventType: 'DECISION_RECORDED', timestamp: '2026-08-16T10:00:00Z', stage: 'code-generation' }),
]
check('planApproved decision without block', planApproved(planDecisionOnly, 'code-generation') === true)
const planBlocked = [
  JSON.stringify({ eventType: 'PLAN_APPROVAL_BLOCKED', timestamp: '2026-08-16T10:00:00Z', stage: 'code-generation' }),
]
check('planApproved blocked without decision', planApproved(planBlocked, 'code-generation') === false)
const planApprovedAudit = [
  JSON.stringify({ eventType: 'PLAN_APPROVAL_BLOCKED', timestamp: '2026-08-16T10:00:00Z', stage: 'code-generation' }),
  JSON.stringify({ eventType: 'DECISION_RECORDED', timestamp: '2026-08-16T10:10:00Z', stage: 'code-generation' }),
]
check('planApproved blocked then approved', planApproved(planApprovedAudit, 'code-generation') === true)
const planStaleDecision = [
  JSON.stringify({ eventType: 'DECISION_RECORDED', timestamp: '2026-08-16T10:00:00Z', stage: 'code-generation' }),
  JSON.stringify({ eventType: 'PLAN_APPROVAL_BLOCKED', timestamp: '2026-08-16T10:10:00Z', stage: 'code-generation' }),
]
check('planApproved decision before later block', planApproved(planStaleDecision, 'code-generation') === false)

// ── M6i: rules delivery ──────────────────────────────────────────────────────
const rules = rulesForStage({ org: '- org rule one\n- org rule two', team: '- team rule', project: '', phase: '' }, 'intent-capture')
check('rulesForStage layers', rules.length === 3 && rules[0] === 'org: org rule one' && rules[2] === 'team: team rule')

// ── M6j: graph drift ─────────────────────────────────────────────────────────
const gdOk = graphDriftCheck(JSON.stringify(STAGES.map(s => ({ slug: s.id, phase: s.phase }))), parseState(state))
check('graphDrift ok when aligned', gdOk.ok === true && gdOk.stages === 33)
const gdBad = graphDriftCheck(JSON.stringify([{ slug: 'nope', phase: 'ideation' }]), parseState(state))
check('graphDrift flags missing+extra', gdBad.ok === false && gdBad.issues.length >= 2)
check('graphDrift invalid json', graphDriftCheck('{oops', parseState(state)).ok === false)

// ── M7a: ARS compose ─────────────────────────────────────────────────────────
import { arsBand, computeArs, recomposeText, boltHoldPatch, boltReleasePatch, boltStatus, mobContributionPath, mobMergeContributions, worktreeVerify } from './aidlc-state.mjs'

check('arsBand LOW/MED/HIGH', arsBand(0.1) === 'LOW' && arsBand(0.5) === 'MED' && arsBand(0.9) === 'HIGH')
const arsLow = computeArs({ iae: 0.1, csu: 0.1, ve: 0.1, r: 0.1, ua: 0.1 })
check('ars low composite Near-direct', arsLow.total === 10 && arsLow.composite_band === 'Near-direct')
check('ars low: core EXECUTE', arsLow.grid.find(g => g.stage === 'code-generation').decision === 'EXECUTE')
check('ars low: structural SKIP', arsLow.grid.find(g => g.stage === 'units-generation').decision === 'SKIP')
check('ars low: market-research SKIP (iae 0.1 <= 0.2)', arsLow.grid.find(g => g.stage === 'market-research').decision === 'SKIP')
check('ars low: initialization EXECUTE', arsLow.grid.find(g => g.stage === 'workspace-scaffold').decision === 'EXECUTE')
const arsHi = computeArs({ iae: 0.9, csu: 0.1, ve: 0.1, r: 0.1, ua: 0.1 })
check('ars hi: market-research EXECUTE (iae 0.9 > 0.2)', arsHi.grid.find(g => g.stage === 'market-research').decision === 'EXECUTE')
check('ars hi composite band', arsHi.total === 26 && arsHi.composite_band === 'Focused')
let arsThrew = false
try { computeArs({ iae: 0.123, csu: 0.1, ve: 0.1, r: 0.1, ua: 0.1 }) } catch (e) { arsThrew = true }
check('ars rejects >2 decimals', arsThrew === true)
const arsGate = computeArs({ iae: 0, csu: 0, ve: 0, r: 0, ua: 0 })
check('ars phase-gate folds when phase inactive', arsGate.grid.find(g => g.stage === 'approval-handoff').decision === 'SKIP')
const arsGateActive = computeArs({ iae: 0.9, csu: 0.9, ve: 0.9, r: 0.9, ua: 0.9 })
check('ars phase-gate EXECUTE when phase active', arsGateActive.grid.find(g => g.stage === 'approval-handoff').decision === 'EXECUTE')
const arsDone = computeArs({ iae: 0.1, csu: 0.1, ve: 0.1, r: 0.1, ua: 0.1 }, { completed: ['reverse-engineering'] })
check('ars completed overrides screen', arsDone.grid.find(g => g.stage === 'reverse-engineering').decision === 'COMPLETED')
const arsGreen = computeArs({ iae: 0.9, csu: 0.9, ve: 0.9, r: 0.9, ua: 0.9 }, { projectType: 'greenfield' })
check('ars greenfield skips brownfield-only RE', arsGreen.grid.find(g => g.stage === 'reverse-engineering').decision === 'SKIP')
check('ars summary format', /stages EXECUTE \/ .* SKIP/.test(arsHi.summary))

const recomposed = recomposeText(state, parseState(state), { 'market-research': 'SKIP', 'scope-definition': 'EXECUTE' })
const reParsed = parseState(recomposed)
check('recompose flips pending to SKIP [S]', reParsed.checkboxes['market-research'] === 'S')
check('recompose keeps pending EXECUTE [ ]', reParsed.checkboxes['scope-definition'] === ' ')
check('recompose untouched completed', reParsed.checkboxes['state-init'] === ' ')

// ── M7b: Bolt state machine ──────────────────────────────────────────────────
const held = boltHoldPatch(state, parseState(state), 'bolt-1')
const heldParsed = parseState(held.text)
check('boltHoldPatch inserts Merge-Held true', heldParsed.fields['Merge-Held'] === 'true')
const held2 = boltHoldPatch(held.text, heldParsed, 'bolt-1')
check('boltHoldPatch idempotent', held2.already === true)
const released = boltReleasePatch(held.text, heldParsed)
check('boltReleasePatch clears Merge-Held', parseState(released.text).fields['Merge-Held'] === undefined)
const released2 = boltReleasePatch(state, parseState(state))
check('boltReleasePatch idempotent unheld', released2.already === true)
const bs = boltStatus(parseState(state), { walkingSkeleton: true })
check('boltStatus flags', bs.walking_skeleton === true && bs.merge_held === false && bs.autonomy === 'unset')

// ── M7c: mob parallel ────────────────────────────────────────────────────────
check('mob path shape', mobContributionPath('rec', 'user-stories', 'lead') === 'rec/inception/user-stories-mob/lead.md')
const mergedMob = mobMergeContributions([{ role: 'lead', text: 'draft' }, { role: 'design', text: 'polish' }])
check('mob merge has both roles', mergedMob.includes('## lead') && mergedMob.includes('## design') && mergedMob.includes('draft') && mergedMob.includes('polish'))

// ── M7f: worktree verify ─────────────────────────────────────────────────────
const wta = [JSON.stringify({ eventType: 'WORKTREE_CREATED', timestamp: new Date().toISOString(), name: 'bolt-a' })]
check('worktreeVerify match', worktreeVerify(wta, 'WORKTREE_CREATED', 'bolt-a').verified === true)
check('worktreeVerify absent', worktreeVerify(wta, 'WORKTREE_MERGED', 'bolt-a').reason === 'absent')
check('worktreeVerify invalid event', worktreeVerify(wta, 'NOPE', 'bolt-a').reason === 'invalid event NOPE')
const wtOld = [JSON.stringify({ eventType: 'WORKTREE_CREATED', timestamp: new Date(Date.now() - 120000).toISOString(), name: 'bolt-a' })]
check('worktreeVerify stale', worktreeVerify(wtOld, 'WORKTREE_CREATED', 'bolt-a', 60).reason.startsWith('stale'))

// ── M7d: 5-layer rules ───────────────────────────────────────────────────────
const rules5 = rulesForStage({ org: '- o', team: '- t', project: '- p', phase: '- ph', stage: '- s' }, 'intent-capture')
check('rulesForStage 5 layers ordered', rules5.length === 5 && rules5[0] === 'org: o' && rules5[4] === 'stage: s')

// ── M8a: plugin manifest ─────────────────────────────────────────────────────
import { parsePluginManifest, pluginToPresetSnippet, activeIntentSummary, codekbDir, codekbIndexPath, codekbEntry, forkStatePatch, mergeStatePatch, tierModelHint, ruleConflictCheck, practicesPromote, goalDirective, depthGuidance } from './aidlc-state.mjs'

const manifestMd = '---\nid: acme-banking\nname: Acme Banking\nversion: 1.2.0\nstages:\n  - kyc-check\n  - compliance-report\nagents:\n  - aidlc-compliance-agent\nscopes:\n  - enterprise\nsensors:\n  - required-sections\nrules:\n  - never export PII\n---\n# Body\n'
const manifest = parsePluginManifest(manifestMd)
check('plugin manifest ok', manifest.ok === true && manifest.id === 'acme-banking' && manifest.version === '1.2.0')
check('plugin manifest lists', manifest.stages.length === 2 && manifest.agents.length === 1 && manifest.rules.length === 1)
const badManifest = parsePluginManifest('# no frontmatter')
check('plugin manifest missing frontmatter', badManifest.ok === false)
const missingFields = parsePluginManifest('---\nid: x\n---\n')
check('plugin manifest missing required', missingFields.ok === false)
const snippet = pluginToPresetSnippet(manifest)
check('plugin snippet contains sections', snippet.includes('kyc-check') && snippet.includes('compliance-agent') && snippet.includes('never export PII'))

// ── M8b: active intent summary ───────────────────────────────────────────────
const intentSummary = activeIntentSummary(
  [{ dirName: 'a', slug: 'a', scope: 'mvp', status: 'running' }, { dirName: 'b', slug: 'b', scope: 'feature', status: 'completed' }],
  { a: { fields: { 'Current Stage': 'scope-definition', 'Status': 'Running', 'Parked': '' } } })
check('intent summary filters running', intentSummary.length === 1 && intentSummary[0].current_stage === 'scope-definition')

// ── M8c: codekb ──────────────────────────────────────────────────────────────
check('codekb dir', codekbDir('dev', 'repo-a') === 'aidlc/spaces/dev/codekb/repo-a')
check('codekb index path', codekbIndexPath('dev', 'repo-a') === 'aidlc/spaces/dev/codekb/repo-a/index.md')
check('codekb entry', codekbEntry({ path: 'src/a.ts', type: 'ts', summary: 'module', stage: 'reverse-engineering' }).includes('src/a.ts'))

// ── M8d: state fork / merge ──────────────────────────────────────────────────
const forked = forkStatePatch(state, parseState(state), 'clone-1')
check('fork inserts Fork field', parseState(forked.text).fields['Fork'] !== undefined)
check('fork emits STATE_FORKED', forked.events[0].event === 'STATE_FORKED')
const stateB = recomposeText(state, parseState(state), { 'market-research': 'SKIP' })
const merged = mergeStatePatch(state, parseState(state), stateB, parseState(stateB), 'clone-1')
const mergedParsed = parseState(merged.text)
check('merge B checkbox wins', mergedParsed.checkboxes['market-research'] === 'S')
check('merge emits STATE_MERGED', merged.events[0].event === 'STATE_MERGED')

// ── M8e: tier model hint ─────────────────────────────────────────────────────
check('tier hint judgment', tierModelHint('judgment') === 'frontier (deep reasoning)')
check('tier hint templated', tierModelHint('templated') === 'fast (deterministic, low cost)')
check('tier hint unknown', tierModelHint('zzz') === 'default')

// ── M8f: rule conflict gate ──────────────────────────────────────────────────
const noConflict = ruleConflictCheck({ org: ['- keep secrets safe'], team: ['- use kebab-case'] })
check('rule conflict none', noConflict.ok === true)
const dupConflict = ruleConflictCheck({ org: ['- keep secrets safe'], team: ['- keep secrets safe'] })
check('rule conflict duplicate detected', dupConflict.ok === false && dupConflict.conflicts[0].type === 'duplicate')
const crossConflict = ruleConflictCheck({ org: ['- allow PII export'], team: ['- never export PII'] })
check('rule conflict contradiction detected', crossConflict.ok === false && crossConflict.conflicts.some(c => c.type === 'contradiction'))
const promoted = practicesPromote('', 'team', 'use typed interfaces')
check('practicesPromote appends', promoted.trim().endsWith('- use typed interfaces'))

// ── M8g: goal directive ──────────────────────────────────────────────────────
const goal = goalDirective(parseState(state))
check('goal directive shape', goal.current_stage === 'workspace-scaffold' && goal.mark === '-' && goal.suggest.includes('aidlc_route'))

// ── M8h: depth guidance ──────────────────────────────────────────────────────
const dg = depthGuidance('minimal', 'requirements-analysis')
check('depth guidance minimal', dg.depth === 'minimal' && dg.stage === 'requirements-analysis' && dg.guidance.intent.length > 0)
check('depth guidance fallback', depthGuidance('bogus', 'x').depth === 'standard')

// ── A2: runtime summary / memory headings / deep graph ────────────────────────
import { parseMemoryHeadings, fireId, runtimeStageRow, runtimeGraphFull, durationMinutes, runtimeSummary, renderSummary, findTsconfig, typeCheckPlan, typeCheckCheck, completedStateOverlay, runtimeSummaryWithOverlay, memoryEmptyStages, sensorBudgetExceeded, reusableArtifacts, parsePluginManifestJson, parsePluginContribution, pluginNamespaceViolations, composePlugins, parseCodekbLink, codekbReposSummary, codekbSkipDir, codekbIndexable, parseMcpConfig, mcpRequest, mcpNotify, mcpParseLine, mcpToolParams } from './aidlc-state.mjs'

const mem = parseMemoryHeadings('## Interpretations\n- note A\n\n## Deviations\n- dev B\n<!-- comment -->\n\n## Tradeoffs\n> quote only\n- trade C\n\n## Open questions\n- q D\n')
check('memory headings counts', mem.interpretations === 1 && mem.deviations === 1 && mem.tradeoffs === 1 && mem.open_questions === 1 && mem.total === 4)
const memFence = parseMemoryHeadings('## Interpretations\n```\n- not counted\n```\n- counted\n')
check('memory headings skips fences', memFence.interpretations === 1)
check('fireId is 8-hex', /^[0-9a-f]{8}$/.test(fireId()))
const deepRow = runtimeStageRow(parseState(state), STAGES[0], { memoryPath: 'aidlc/spaces/dev/intents/x/initialization/memory.md', memoryEntries: 4, memoryBreakdown: { interpretations: 1, deviations: 1, tradeoffs: 1, open_questions: 1 }, sensorFirings: [{ id: 's1', fire_id: 'aabbccdd', result: 'passed', ts: '2026-08-16T10:00:00Z' }] })
check('deep row outcome approved for [x]?', deepRow.stage_slug === 'workspace-scaffold' && deepRow.memory_entries === 4)
const deepGraph = runtimeGraphFull(parseState(state), { memoryEntries: { 'workspace-scaffold': 2 }, memoryBreakdown: { 'workspace-scaffold': { interpretations: 1, deviations: 0, tradeoffs: 1, open_questions: 0 } } })
check('deep graph 33 rows', deepGraph.stages.length === 33 && deepGraph.stages[0].memory_entries === 2)
check('durationMinutes in-progress null', durationMinutes('2026-08-16T10:00:00Z', null) === null)
check('durationMinutes 5min', durationMinutes('2026-08-16T10:00:00Z', '2026-08-16T10:05:00Z') === 5)
const sumGraph = {
  workflow_id: 'w1', scope: 'mvp', started_at: '2026-08-16T10:00:00Z',
  stages: [
    { stage_slug: 'workspace-scaffold', completed_at: '2026-08-16T10:02:00Z', outcome: 'approved', memory_entries: 2, memory_breakdown: { interpretations: 1, deviations: 0, tradeoffs: 1, open_questions: 0 }, sensor_firings: [{ id: 'a', fire_id: 'f1', result: 'passed', ts: 't' }, { id: 'b', fire_id: 'f2', result: 'failed', ts: 't' }], learnings_captured: { from_orchestrator: 1, from_user_addition: 0 } },
    { stage_slug: 'intent-capture', completed_at: null, outcome: 'pending', memory_entries: null, memory_breakdown: null, sensor_firings: [], learnings_captured: null },
  ],
}
const sum = runtimeSummary(sumGraph)
check('summary totals', sum.stages.total === 2 && sum.stages.approved === 1 && sum.stages.pending === 1)
check('summary by_phase', sum.by_phase.initialization.approved === 1 && sum.by_phase.ideation.pending === 1)
check('summary memory', sum.memory.total === 2 && sum.memory.tradeoffs === 1)
check('summary sensors', sum.sensors.total === 2 && sum.sensors.passed === 1 && sum.sensors.failed === 1)
check('summary learnings', sum.learnings.from_orchestrator === 1)
check('summary duration 2min', sum.duration_minutes === 2)
const rendered = renderSummary(sum)
check('summary render', rendered.includes('Session Summary') && rendered.includes('2 min') && rendered.includes('Approved:   1'))

// ── A3: type-check sensor ─────────────────────────────────────────────────────
const tc = typeCheckCheck('src/a.ts(3,5): error TS2322: Type X is not assignable\nsrc/b.ts(1,1): error TS2307: Cannot find module')
check('type-check parses errors', tc.pass === false && tc.errors.length === 2 && tc.errors[0].file === 'src/a.ts' && tc.errors[0].line === 3)
check('type-check clean', typeCheckCheck('').pass === true)
const tcPlan = typeCheckPlan('src/a.ts', () => [{ name: 'tsconfig.json' }], true)
check('type-check plan finds tsconfig', tcPlan.status === 'check' && tcPlan.tsconfig.includes('tsconfig.json'))
const tcNoCfg = typeCheckPlan('src/a.ts', () => [], true)
check('type-check no-tsconfig degrade', tcNoCfg.status === 'no-tsconfig' && tcNoCfg.pass === true && tcNoCfg.note === 'no-tsconfig-found')
const tcNoTool = typeCheckPlan('src/a.ts', () => [{ name: 'tsconfig.json' }], false)
check('type-check tool-unavailable degrade', tcNoTool.status === 'tool-unavailable' && tcNoTool.pass === true)

// ── C3: completed-state overlay ────────────────────────────────────────────────
const runningState = parseState(state)
check('overlay null when Running', completedStateOverlay(runningState) === null)
const completedState = parseState(applyPatch(state, parseState(state), { checkboxes: { 'workspace-scaffold': 'x', 'intent-capture': ' ' }, 'Status': 'Completed' }))
const overlay = completedStateOverlay(completedState)
check('overlay maps [x] to approved', overlay && overlay['workspace-scaffold'] === 'approved')
check('overlay maps pending [ ] to pending', overlay && overlay['intent-capture'] === 'pending')
check('overlay excludes [S] skip', overlay && !('approval-handoff' in overlay))
const ovSum = runtimeSummaryWithOverlay(sumGraph, completedState)
check('overlay summary approved stays approved', ovSum.stages.approved === 1 && ovSum.stages.failed === 0)
check('overlay summary fills never-started EXECUTE as pending', ovSum.stages.total === 23 && ovSum.stages.pending === 22)
const tinyParsed = { fields: { Status: 'Completed' }, checkboxes: { 'workspace-scaffold': 'x', 'code-generation': ' ' } }
const ovSum2 = runtimeSummaryWithOverlay(sumGraph, tinyParsed)
check('overlay counts never-started rows', ovSum2.stages.total === 3 && ovSum2.stages.approved === 1 && ovSum2.stages.pending === 2)
check('overlay with Running no-op', JSON.stringify(runtimeSummaryWithOverlay(sumGraph, runningState)) === JSON.stringify(sum))
check('memory-empty flags approved zero-entry', JSON.stringify(memoryEmptyStages(completedState, { 'workspace-scaffold': 0, 'intent-capture': 0 })) === '["workspace-scaffold"]')
check('memory-empty skips populated', memoryEmptyStages(completedState, { 'workspace-scaffold': 3 }).length === 0)

// ── D1: remaining emission helpers ─────────────────────────────────────────────
const small = 'a\nb'
const big = Array(2501).fill('x').join('\n')
check('sensor budget under cap', sensorBudgetExceeded(small).exceeded === false && sensorBudgetExceeded(small).lines === 2)
check('sensor budget over cap', sensorBudgetExceeded(big).exceeded === true && sensorBudgetExceeded(big).cap === 2000)
check('sensor budget custom cap', sensorBudgetExceeded('a\nb\nc', 2).exceeded === true)
check('reusable artifacts filters existing', JSON.stringify(reusableArtifacts('intent-capture', ['intent-statement', 'stakeholder-map', 'unrelated'])) === '["intent-statement","stakeholder-map"]')
check('reusable artifacts none', reusableArtifacts('intent-capture', []).length === 0)

// ── D2: G23 official plugin mechanism (v2.3.0 format parity) ───────────────────
const manifestJson = JSON.stringify({ name: 'test-pro', version: '0.1.0', description: 'testing plugin', author: { name: 'AWS AIDLC' }, dependencies: ['core'], aidlc: { contributes: { stages: 'stages/', overlays: 'contributions/', sensors: 'sensors/', tools: 'tools/' } } })
const mj = parsePluginManifestJson(manifestJson)
check('plugin manifest json ok', mj.ok && mj.name === 'test-pro' && mj.dependencies[0] === 'core')
check('plugin manifest contributes defaults', mj.contributes.overlays === 'contributions/' && mj.contributes.agents === 'agents/')
check('plugin manifest rejects core name', parsePluginManifestJson('{"name":"core","version":"1.0.0"}').ok === false)
check('plugin manifest rejects bad semver', parsePluginManifestJson('{"name":"x","version":"nope"}').ok === false)
const contribText = `---
target: build-and-test
bundle: test-pro
adds:
  produces:
    - test-pro-regression-suite
  sensors:
    - coverage-threshold
  required_sections:
    - "Branch Coverage"
fragments:
  - anchor: after-step:9
    order: 100
---

## fragment: after-step:9

### Step 9a (test-pro): Branch enrichment
`
const pc = parsePluginContribution(contribText)
check('plugin contribution parsed', pc.ok && pc.target === 'build-and-test' && pc.bundle === 'test-pro')
check('plugin contribution adds', JSON.stringify(pc.adds.produces) === '["test-pro-regression-suite"]' && pc.adds.sensors[0] === 'coverage-threshold')
check('plugin contribution body fragment', pc.body_fragments.length === 1 && pc.body_fragments[0].anchor === 'after-step:9' && pc.body_fragments[0].body.includes('Step 9a'))
check('plugin contribution missing target', parsePluginContribution('---\nbundle: x\n---\n').ok === false)
check('namespace violation detected', pluginNamespaceViolations('test-pro', { produces: ['bad-name'] }).length === 1)
check('namespace core- reserved', pluginNamespaceViolations('test-pro', { produces: ['core-stuff'] })[0].includes('reserved'))
check('namespace clean', pluginNamespaceViolations('test-pro', { produces: ['test-pro-x'] }).length === 0)
const pluginA = { name: 'test-pro', version: '0.1.0', manifest: { name: 'test-pro', dependencies: ['core'] }, stages: [{ slug: 'test-pro-integration', phase: 'construction', number: '3.85', bundle: 'test-pro', name: 'Integration', produces: ['test-pro-plan'] }], sensors: ['test-pro-coverage'], contributions: [{ target: 'build-and-test', bundle: 'test-pro', adds: { produces: ['test-pro-regression-suite'], sensors: ['coverage-threshold'] }, fragments: [{ anchor: 'after-step:9', order: 100 }] }] }
const cp = composePlugins([pluginA])
check('compose ok + stage count 34', cp.ok && cp.stage_count === 34 && cp.new_stages.length === 1)
check('compose merged contribution', cp.contributions['build-and-test'].adds.produces.includes('test-pro-regression-suite') && cp.contributions['build-and-test'].adds.sensors.includes('coverage-threshold'))
check('compose fragment ordered', cp.contributions['build-and-test'].fragments[0].bundle === 'test-pro' && cp.contributions['build-and-test'].fragments[0].anchor === 'after-step:9')
const badSlug = composePlugins([{ name: 'p1', manifest: { dependencies: ['core'] }, stages: [{ slug: 'code-generation', bundle: 'p1' }], contributions: [] }])
check('compose slug collision with core fails', badSlug.ok === false && badSlug.errors.some(e => e.includes('collides with core')))
const badDep = composePlugins([{ name: 'p1', manifest: { dependencies: ['missing-dep'] }, stages: [], contributions: [] }])
check('compose dependency unsatisfiable fails', badDep.ok === false && badDep.errors.some(e => e.includes('depends on missing-dep')))
const badNs = composePlugins([{ name: 'p1', manifest: { dependencies: ['core'] }, stages: [], contributions: [{ target: 'build-and-test', bundle: 'p1', adds: { produces: ['core-foo'] }, fragments: [] }] }])
check('compose namespace violation fails', badNs.ok === false && badNs.errors.some(e => e.includes('reserved core- prefix')))
const unknownTarget = composePlugins([{ name: 'p1', manifest: { dependencies: ['core'] }, stages: [], contributions: [{ target: 'nope-stage', bundle: 'p1', adds: {}, fragments: [] }] }])
check('compose unknown target fails', unknownTarget.ok === false && unknownTarget.errors.some(e => e.includes('unknown stage nope-stage')))

// ── D3: codekb workspace-directory links ──────────────────────────────────────
const linkText = JSON.stringify({ repo: 'app', source: 'src/core', depth: 3, linked_at: '2026-08-16T10:00:00Z' })
const lk = parseCodekbLink(linkText)
check('codekb link parsed', lk.ok && lk.repo === 'app' && lk.source === 'src/core' && lk.depth === 3)
check('codekb link defaults depth', parseCodekbLink('{"repo":"r","source":"s"}').depth === 3)
check('codekb link bad json', parseCodekbLink('nope').ok === false)
check('codekb link missing source', parseCodekbLink('{"repo":"r"}').ok === false)
check('codekb repos summary', JSON.stringify(codekbReposSummary([{ repo: 'app', source: 'src', entries: 5, linked_at: '2026-08-16T00:00:00Z' }])) === '["app -> src (5 entries, linked 2026-08-16)"]')
check('codekb skip dirs', codekbSkipDir('node_modules') === true && codekbSkipDir('src') === false && codekbSkipDir('.git') === true)
check('codekb indexable', codekbIndexable('a.ts') === true && codekbIndexable('a.png') === false && codekbIndexable('README.md') === true)

// ── D4: MCP bridge helpers ─────────────────────────────────────────────────────
const mcpOk = parseMcpConfig('{"servers":[{"name":"github","command":"npx","args":["-y","@modelcontextprotocol/server-github"],"env":{"TOKEN":"x"}}]}')
check('mcp config ok', mcpOk.ok && mcpOk.servers.length === 1 && mcpOk.servers[0].name === 'github' && mcpOk.servers[0].args.length === 2)
check('mcp config bad', parseMcpConfig('{}').ok === false && parseMcpConfig('{"servers":[{"name":"Bad_Name"}]}').ok === false)
check('mcp config duplicate', parseMcpConfig('{"servers":[{"name":"a","command":"x"},{"name":"a","command":"y"}]}').ok === false)
check('mcp request frame', mcpRequest('initialize', {p:1}, 7) === '{"jsonrpc":"2.0","id":7,"method":"initialize","params":{"p":1}}\n')
check('mcp notify frame', mcpNotify('notifications/initialized') === '{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
check('mcp parse result', mcpParseLine('{"jsonrpc":"2.0","id":1,"result":{"ok":true}}').ok === true && mcpParseLine('{"jsonrpc":"2.0","id":1,"result":{"ok":true}}').result.ok === true)
check('mcp parse error', mcpParseLine('{"jsonrpc":"2.0","id":1,"error":{"code":-32601,"message":"nope"}}').ok === false)
check('mcp parse notification', mcpParseLine('{"jsonrpc":"2.0","method":"x"}').notification === true)
check('mcp tool params', JSON.stringify(mcpToolParams({type:'object',properties:{a:{type:'string',description:'A'},b:{type:'number'}},required:['a']})) === '{"a":{"type":"string","required":true,"description":"A"},"b":{"type":"number","required":false,"description":""}}')

console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
