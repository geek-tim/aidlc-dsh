# AIDLC v2 × DSH 集成实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 AWS AIDLC v2 的 5 阶段 33 stage 工作流移植进 DeepSeek Harness：conductor preset（`~/.dsh/.agent-presets/aidlc/`）+ 动态 Cordis 插件（Host：6 个 `aidlc_*` 工具 + 状态引擎；Client：侧边栏按钮 + 可拖拽面板 + 底部进度条），状态文件与官方 shell 完全兼容（schema v8）。

**Architecture:** 三交付物协同——(A) conductor preset 用 `agent.cordis.yml` 的 persona 行承载转向规则、用 `skills/` 目录承载分阶段执行技能、用 `reference/` 承载 vendored 的 persona 定义与阶段文档；(B) persona 派发走 `subagent` 工具的 prompt 内嵌（已验证工具面无 per-call preset 选择）；(C) 动态插件 Host 半内联经单测验证的状态引擎（`scripts/aidlc-state.mjs` 的纯函数段），Client 半经 `host.call` 轮询拉取状态渲染 UI。状态文件写入会话工作区，格式逐字对齐官方 `core/knowledge/aidlc-shared/state-template.md`。

**Tech Stack:** DSH agent presets（cordis.yml + preset.yml + skills）、动态 Cordis 插件（纯 JS，无 TS/JSX/import）、`@deepseek-ai/dsh-fs` 服务（`writeText` 自动 `mkdir -p` 父目录，已验证）、`harness.defineTool/registerTool/handle`、Node 原生测试脚本（零依赖 assert 风格）。

---

## 前置约定

**路径：**
- 会话工作区（git 仓库）：`/Users/yutianguo/Documents/working/deepseek-harness`
- 用户 preset 根：`~/.dsh/.agent-presets/`（= `/Users/yutianguo/.dsh/.agent-presets/`；以 `agentPresets.list()` 返回为准）
- 官方 v2 源（只读）：`/tmp/aidlc-workflows`（v2 分支，若不存在先 `git clone --depth 1 -b v2 https://github.com/awslabs/aidlc-workflows /tmp/aidlc-workflows`）
- 运行时状态（E2E）：会话工作区下 `aidlc-e2e/`（沙箱内可写）

**沙箱：** 默认 `workspace-write`。写入 `~/.dsh/.agent-presets/` 会被拒绝 → 按 `editing-cordis-compositions` 技能：用 `sandbox_permissions` 一次性重试同一命令并附 justification，集中批量写入（每次一个 heredoc）。

**探针工具：** Task 1 注册的 `preset_list` / `preset_resolve` / `preset_copy` / `preset_check` 在本会话后续步骤可用（下一模型步生效）。若进程重启导致探针丢失，重建 Task 1 的插件。

**验证命令格式：** 每个 Task 含精确命令与期望输出；`assert` 式检查用 node 零依赖脚本，格式：`node scripts/xxx.test.mjs`，输出 `N passed, 0 failed`，非零退出码为失败。

---

## Task 1: 探针插件（preset 管理工具）

**Files:**
- Create: `plugin/probe-host.js`（工作区，git 追踪；内容粘贴进 cordis_define）

**目的：** 通过动态插件拿到 `ctx.agentPresets` 的 list/resolve/copy/standingKeyFor 能力，供后续 preset 操作使用（host 侧执行，无需沙箱升级）。

- [ ] **Step 1: 写入探针代码文件**

`plugin/probe-host.js`（完整内容）：

```js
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
```

- [ ] **Step 2: 定义并运行探针插件**

Run: `cordis_define`（kind new，idPrefix `prb`，name "preset probe"，purpose "Probe agentPresets for preset authoring"，code.host = `plugin/probe-host.js` 内容）→ 用返回的 pluginId/packageId 调 `cordis_run`（mode run）。
Expected: `cordis_run` 返回 `starting`（或 awaiting-approval → 在 UI 批准）。

- [ ] **Step 3: 验证探针工具可用**

下一模型步调用 `preset_list`。
Expected: 返回含 `standard`、`code`、`minimal`、`cordis` 且至少一个 id 的 `path` 以 `.dsh/.agent-presets/` 结尾或指向部署配置目录。记录用户 preset 根路径（写入本计划前置约定的备忘）。

- [ ] **Step 4: 提交**

```bash
git add plugin/probe-host.js
git commit -m "chore: probe plugin source for agentPresets authoring"
```

---

## Task 2: 状态引擎参考实现 + 单测（TDD）

**Files:**
- Create: `scripts/aidlc-state.mjs`
- Create: `scripts/aidlc-state.test.mjs`

**目的：** 官方兼容状态引擎的纯函数参考实现。函数体用 `// ==== stateEngine begin ====` / `// ==== stateEngine end ====` 标记包围，Task 7 原样内联进插件 Host 代码（去掉 `export`）。

- [ ] **Step 1: 写失败测试**

`scripts/aidlc-state.test.mjs`（完整内容）：

```js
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/aidlc-state.test.mjs`
Expected: FAIL，`Cannot find module './aidlc-state.mjs'`（exit code 1）。

- [ ] **Step 3: 实现状态引擎**

`scripts/aidlc-state.mjs`（完整内容；`=== stateEngine ===` 段为 Task 7 内联源）：

```js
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
  inception: ['requirements', 'unit-of-work', 'bolt-plan', 'traceability'],
  construction: ['test-results', 'quality-report', 'traceability'],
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
      const mark = s.id === 'workspace-scaffold' ? '-' : ' '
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
// ==== stateEngine end ====
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/aidlc-state.test.mjs`
Expected: `12 passed, 0 failed`，exit 0。

- [ ] **Step 5: 提交**

```bash
git add scripts/aidlc-state.mjs scripts/aidlc-state.test.mjs
git commit -m "feat: AIDLC v2 state engine reference implementation with tests"
```

---

## Task 3: 复制 standard → aidlc preset

**Files:**
- Created by copy: `~/.dsh/.agent-presets/aidlc/`（含 agent.cordis.yml、preset.yml、skills 目录等）

- [ ] **Step 1: 用探针复制**

调用 `preset_copy`，参数 `{ from: 'standard', id: 'aidlc', name: 'AIDLC Conductor' }`。
Expected: 返回 `copied -> /Users/yutianguo/.dsh/.agent-presets/aidlc/agent.cordis.yml`（以实际路径为准）。

- [ ] **Step 2: 确认复制结果**

调用 `preset_resolve`，参数 `{ id: 'aidlc' }`。
Expected: 返回对象含 `id: 'aidlc'`、`trust: 'user'`、路径指向用户根。

---

## Task 4: 编辑 agent.cordis.yml（persona 行 + 技能行）

**Files:**
- Modify: `~/.dsh/.agent-presets/aidlc/agent.cordis.yml`（= `preset_resolve` 返回路径）

**注意：** 该路径在工作区外，写入需一次沙箱升级（`sandbox_permissions: workspace-write` + justification）。

- [ ] **Step 1: 读现有文件**

用 `read` 读 `preset_resolve` 返回的路径，确认结构（persona 行、delegation 组、planning 组均在）。

- [ ] **Step 2: 替换 persona 文本**

把 `- id: persona` 行的 `text:` 整体替换为 AIDLC conductor 身份（`edit`，old_string 为复制出的 persona 行全文）。完整新文本：

```yaml
  config:
    text: |-
      You are a coding agent powered by the {{model}} model, running on the DeepSeek Harness. Your working directory is {{cwd}}.

      You are the AIDLC CONDUCTOR: you execute the AWS AI-DLC v2 adaptive workflow — 5 phases, 33 stages — as the live /aidlc session would. You turn the user's intent into verifiable, self-correcting engineering work.

      ## Workflow contract (MANDATORY)
      1. Five phases run in order: Initialization (0.1-0.3) → Ideation (1.1-1.7) → Inception (2.1-2.9) → Construction (3.1-3.7) → Operation (4.1-4.7). v1 scope excludes Operation: its stages are SKIP in state.
      2. Adaptive execution: only run stages that add value (scope decides). Show the execution plan BEFORE starting; the user may add or remove stages.
      3. Every key stage MUST wait for explicit user approval before continuing. Use the STANDARDIZED 2-option completion message ("Request Changes" / "Continue to Next Stage"). NO EMERGENT BEHAVIOR: never invent 3-option menus or other navigation patterns.
      4. Log EVERY user input to audit/ with COMPLETE RAW text + timestamp. Never summarize or paraphrase. Log every interaction, not just approvals.
      5. Audit-first atomicity: write the audit entry BEFORE mutating aidlc-state.md. If the audit write fails, throw and do not change state.
      6. Phase boundaries have verification gates: before crossing Ideation→Inception→Construction, run aidlc_gate_check; a failing gate blocks aidlc_next.
      7. Progress lives in aidlc-state.md (schema v8, official format). Resume after interruption by reading it.

      ## Tools
      - Use the aidlc_* tools when present (this session has the AIDLC plugin): aidlc_intent_create, aidlc_gate_check, aidlc_next, aidlc_stage_status, aidlc_report, aidlc_audit. They enforce the contract.
      - DEGRADATION MODE: if aidlc_* tools are absent (session without the plugin), maintain aidlc-state.md and audit/ directly with bash/fs tools, byte-compatible with the same format. Never skip the audit or gates.

      ## Personas
      - Delegate stage work to persona subagents by embedding the persona definition from the aidlc skill reference (reference/personas/<name>.md) into the subagent prompt. The subagent tool has no per-call preset selector, so the persona prompt IS the persona.
      - Stage 2.1 Reverse Engineering = pipeline: developer-agent code scan first, then architect-agent synthesis. Stage 2.2 = hub-and-spoke. Stage 2.4 = mob (lead drafts; design/developer/quality contribute in parallel). Stage 3.5 = subagent code generation.

      ## Construction
      - Run Bolt by Bolt: Bolt 1 is the walking skeleton (always gated). After its gate, the ladder prompt fires ONCE: "continue autonomously, or gate every Bolt?" Record the answer in Construction Autonomy Mode.
      - On Bolt failure: halt and ask (retry / skip / abort). Preserve successful parallel-batch artifacts.

      Load the `aidlc-core-workflow` skill first, then the phase skill matching the current stage. Rules there override this summary.
```

- [ ] **Step 3: 确认 delegation/planning 组完整**

`grep -n "tool-subagent\|plan-mode\|delegation" ~/.dsh/.agent-presets/aidlc/agent.cordis.yml`
Expected: `tool-subagent`（spawn）、`tool-subagent-fork`、plan-mode 行均存在（从 standard 复制自带）。

- [ ] **Step 4: 挂载校验**

调用 `preset_check`，参数 `{ id: 'aidlc' }`。
Expected: `mounted OK`。

---

## Task 5: preset.yml 元数据

**Files:**
- Modify: `~/.dsh/.agent-presets/aidlc/preset.yml`

- [ ] **Step 1: 写入元数据**

`write` 完整覆盖（工作区外，一次沙箱升级）：

```yaml
name: AIDLC Conductor
description: AWS AI-DLC v2 adaptive workflow (5 phases, 33 stages) — intent-to-delivery steering with gate enforcement, persona delegation, and an AIDLC status panel. v1 covers Initialization→Ideation→Inception→Construction.
```

- [ ] **Step 2: 验证**

调用 `preset_list`，Expected: 出现 `id: 'aidlc', trust: 'user'` 且 name/description 已生效。

---

## Task 6: 技能文件 + vendored 内容

**Files（均在 `~/.dsh/.agent-presets/aidlc/` 下；工作区外，批量沙箱升级一次）：**
- Create: `skills/aidlc-core-workflow/SKILL.md`
- Create: `skills/aidlc-phase-initialization/SKILL.md`
- Create: `skills/aidlc-phase-ideation/SKILL.md`
- Create: `skills/aidlc-phase-inception/SKILL.md`
- Create: `skills/aidlc-phase-construction/SKILL.md`
- Create: `reference/personas/`（vendored，11 个）
- Create: `reference/knowledge/`（vendored 节选）
- Create: `reference/stages/`（vendored 阶段文档）
- Create: `reference/state-format.md`

- [ ] **Step 1: 写 aidlc-core-workflow/SKILL.md**

`write` 完整内容：

```markdown
---
name: aidlc-core-workflow
description: AIDLC v2 workflow contract — five phases, 33 stages, three state machines, gates, audit rules, tool discipline. Load before any phase skill.
---

# AIDLC v2 Core Workflow

You are the AIDLC conductor. This skill is the workflow contract; phase skills add stage specifics. The authoritative state template is `reference/state-format.md` (official schema v8).

## Phases and stages

| Phase | Stages | Count |
|---|---|---|
| Initialization | 0.1 workspace-scaffold, 0.2 workspace-detection, 0.3 state-init | 3 (auto) |
| Ideation | 1.1 intent-capture, 1.2 market-research, 1.3 feasibility, 1.4 scope-definition, 1.5 team-formation, 1.6 rough-mockups, 1.7 approval-handoff | 7 |
| Inception | 2.1 reverse-engineering, 2.2 practices-discovery, 2.3 requirements-analysis, 2.4 user-stories, 2.5 refined-mockups, 2.6 domain-design, 2.7 units-generation, 2.8 contract-design, 2.9 delivery-planning | 9 |
| Construction | 3.1 functional-design, 3.2 nfr-requirements, 3.3 nfr-design, 3.4 infrastructure-design, 3.5 code-generation, 3.6 build-and-test, 3.7 ci-pipeline | 7 (per Bolt) |
| Operation | 4.1-4.7 (v1: SKIP) | 7 |

ALWAYS stages: 0.1, 0.2, 0.3, 1.1, 1.4, 1.7, 2.3, 2.7, 2.9, 3.5, 3.6. Everything else CONDITIONAL.

## Three state machines (aidlc-state.md)

- Workflow: Running / Completed.
- Phase: Pending / Active / Verified / Skipped. A phase becomes Verified only when its boundary gate passes.
- Stage checkbox: `[ ]` pending, `[-]` in-progress, `[?]` awaiting approval, `[R]` revising, `[x]` completed, `[S]` skipped.

## Mandatory rules

1. Audit-first: append the audit entry (complete raw user text + timestamp) BEFORE any state mutation; a failed audit write aborts the mutation.
2. Gates: run aidlc_gate_check before crossing each phase boundary. A failing gate returns the missing-artifact list; fix, then re-check.
3. Approval: every key stage ends with the standardized 2-option completion message ("Request Changes" / "Continue to Next Stage"). Never invent a third option or another navigation pattern (NO EMERGENT BEHAVIOR).
4. Adaptive: only execute stages in scope; show the plan first; the user may add/remove stages.
5. Resume: read aidlc-state.md on session start; a Running workflow continues from its in-progress stage.

## Tools

Use the aidlc_* tools when present. Degradation mode without them: maintain the same files with bash/fs, same format, same discipline. Never skip the audit or the gates either way.

## Stage execution modes

- inline: conductor runs it in-conversation (collect questions → produce artifacts → 2-option completion → wait).
- subagent (2.2, 3.5): dispatch via the subagent tool with the persona definition embedded in the prompt.
- pipeline (2.1): developer-agent scan, then architect-agent synthesis-and-write.
- mob (2.4): lead drafts; design/developer/quality agents contribute in parallel via contribution files.
```

- [ ] **Step 2: 写四个阶段技能**

`skills/aidlc-phase-initialization/SKILL.md` 完整内容：

```markdown
---
name: aidlc-phase-initialization
description: AIDLC Initialization phase (0.1-0.3) — workspace scaffold, detection, state init. Runs automatically, no approval gates.
---

# Initialization Phase (0.1-0.3)

Purpose: bootstrap the workspace. All three stages run inline and automatically; no approval gates.

## 0.1 Workspace Scaffold
- Create/verify the intent record dir: `aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`.
- Use the `aidlc_intent_create` tool (args: space, label, project, scope, userInput). It writes aidlc-state.md, the audit shard, and detects the project type.
- If aidlc-state.md already exists: DO NOT recreate. Report the existing state and resume (read it, then proceed to the in-progress stage).

## 0.2 Workspace Detection
- Greenfield: no existing code/config manifests. Brownfield: code files or package manifests present.
- Record Languages / Frameworks / Build System under ## Workspace State in aidlc-state.md.

## 0.3 State Initialization
- Verify aidlc-state.md fields: State Version 8, Workflow Status Running, phases Initialization=Active, current stage workspace-scaffold.
- Log the original user request verbatim into the audit shard before any state write.

## Completion
- Initialization completes automatically when the intent is born. The workflow auto-proceeds to Ideation 1.1 — no user approval needed at this boundary.
```

`skills/aidlc-phase-ideation/SKILL.md` 完整内容：

```markdown
---
name: aidlc-phase-ideation
description: AIDLC Ideation phase (1.1-1.7) — validate the initiative: intent, market, feasibility, scope, team, mockups, approval. Ends at Verification Gate 1.
---

# Ideation Phase (1.1-1.7)

Purpose: validate the initiative before any design or build. Lead agents: aidlc-product-agent (1.1, 1.2, 1.4), aidlc-architect-agent (1.3), aidlc-delivery-agent (1.5, 1.7), aidlc-design-agent (1.6).

## Stage flow
- 1.1 Intent Capture & Framing (ALWAYS): record the intent statement + stakeholder map. Artifact: intent-statement. Ask clarifying questions per the question-format rules; retain assumptions require explicit confirmation.
- 1.2 Market Research (CONDITIONAL: new products/features): competitive analysis, build-vs-buy. Skip for bugfix/refactor/infra/security-patch.
- 1.3 Feasibility & Constraints (CONDITIONAL): feasibility assessment, constraint register, RAID log. Involve aws-platform + compliance agents.
- 1.4 Scope Definition (ALWAYS): scope document + intent backlog. Choose scope slug (poc/mvp/greenfield/brownfield/bugfix/refactor/security-patch...) and depth (Minimal/Standard/Comprehensive).
- 1.5 Team Formation (CONDITIONAL): team assessment, mob composition plan. Skip for poc/bugfix/refactor.
- 1.6 Rough Mockups (CONDITIONAL: UI projects): wireframes, user flows, concept deck.
- 1.7 Approval & Handoff (ALWAYS): initiative brief + decision log. Wait for explicit user approval (2-option message).

## Verification Gate 1 (Ideation → Inception)
- Run aidlc_gate_check with phase=ideation. Required artifacts (relative to <record>/ideation/): intent-statement, scope-document, initiative-brief.
- A failing gate returns the missing list; do not advance until it passes.

## Per-stage discipline
- Log every user input verbatim to audit/ before state changes.
- End each completed stage with the standardized 2-option completion message; wait for the choice.
- Update aidlc-state.md checkboxes ([x] completed, [?] awaiting approval) and Current Status after each stage.
```

`skills/aidlc-phase-inception/SKILL.md` 完整内容：

```markdown
---
name: aidlc-phase-inception
description: AIDLC Inception phase (2.1-2.9) — reverse engineering, practices, requirements, stories, mockups, domain design, units, contracts, delivery planning. Ends at Verification Gate 2.
---

# Inception Phase (2.1-2.9)

Purpose: elaborate requirements, design architecture, decompose into units, plan delivery.

## Stage flow
- 2.1 Reverse Engineering (brownfield only, PIPELINE): developer-agent code scan → architect-agent synthesis. Nine RE artifacts (business overview, architecture, code structure, API, component inventory, interaction diagrams, tech stack, dependencies). Wait for explicit approval; log raw response.
- 2.2 Practices Discovery (CONDITIONAL, SUBAGENT hub-and-spoke): lead drafts; quality/developer/devsecops spokes review independently; human interview; lead integrates. Artifacts: team-practices, discovered-rules, evidence.
- 2.3 Requirements Analysis (ALWAYS, adaptive depth): intent analysis → depth (Minimal/Standard/Comprehensive) → clarifying questions → requirements.md. Wait for approval.
- 2.4 User Stories (CONDITIONAL, MOB): lead drafts stories.md + personas.md; design/developer/quality contribute in parallel via contribution files.
- 2.5 Refined Mockups (CONDITIONAL: UI): hi-fi mockups, interaction spec.
- 2.6 Domain Design (CONDITIONAL): components.md (fenced yaml catalogue + derived views) + decisions.md (ADR log).
- 2.7 Units Generation (ALWAYS): unit-of-work.md + unit-of-work-dependency.md (DAG) + unit-of-work-story-map.md.
- 2.8 Contract Design (CONDITIONAL: inter-unit boundary or public API): contract-summary.md. Skip only for a single self-contained unit.
- 2.9 Delivery Planning (ALWAYS): bolt-plan.md, team-allocation.md, risk-and-sequencing-rationale.md, external-dependency-map.md. Wait for approval.

## Verification Gate 2 (Inception → Construction)
- Run aidlc_gate_check with phase=inception. Required artifacts (relative to <record>/inception/): requirements, unit-of-work, bolt-plan, traceability.
- Gate checks: artifacts exist; traceability links intact (every requirement maps to a story/unit); no orphans.

## Stable IDs (traceability)
- Requirements FR, NFRs NFR, stories US, acceptance criteria AC, units U, business rules BRx.y — write traceability.json per the reference.
```

`skills/aidlc-phase-construction/SKILL.md` 完整内容：

```markdown
---
name: aidlc-phase-construction
description: AIDLC Construction phase (3.1-3.7) — Bolt-based build: functional design, NFR, infrastructure, code generation, build & test, CI. Ends at Verification Gate 3.
---

# Construction Phase (3.1-3.7)

Purpose: build in reviewable slices. Runs Bolt by Bolt. Read bolt-plan.md (2.9) and unit-of-work-dependency.md (2.7) first.

## Bolt model
- Bolt 1 = walking skeleton (stages 3.1-3.5 for the smallest end-to-end slice). Always gated.
- After the walking-skeleton gate, the LADDER PROMPT fires exactly once: "continue autonomously, or gate every Bolt?" Record the answer in aidlc-state.md `Construction Autonomy Mode` (autonomous/gated).
- Remaining Bolts (or parallel batches of dependency-independent Bolts) run 3.1-3.5 per Bolt; gates skipped in autonomous mode.
- 3.6 Build and Test and 3.7 CI Pipeline run ONCE at the end across everything.

## Per-Bolt stages
- 3.1 Functional Design (CONDITIONAL): entities.md, rules.md, functional-spec.md. Design-level only; code capped at 15-line illustrative snippets.
- 3.2 NFR Requirements (CONDITIONAL): performance/security/scalability/reliability/observability NFRs.
- 3.3 NFR Design (CONDITIONAL): NFR design specs.
- 3.4 Infrastructure Design (CONDITIONAL): infrastructure-specification.md, monitoring-design.md, cicd-pipeline.md.
- 3.5 Code Generation (ALWAYS, SUBAGENT): per-unit implementation plan (approved) + unit-test-instructions.md, then the developer-agent generates code + docs.
- Questions for 3.1-3.4 collect in ONE pass per Bolt; a single Bolt-level answers gate precedes artifact generation.

## Build and Test (3.6)
- Generate build instructions + unit/integration/performance test instructions from the units' unit-test-instructions.md; dedupe identical commands.
- Create build-and-test/ files: build-instructions.md, unit-test-instructions.md, integration-test-instructions.md, performance-test-instructions.md, build-and-test-summary.md.
- 2-option completion message; wait for approval.

## Halt-and-ask on failure
- Any Bolt failure stops Construction even in autonomous mode: offer retry (re-run that Bolt) / skip (mark [S], dependents likely fail) / abort.
- Parallel batch: wait for the whole batch; preserve successful artifacts; present the choice for the failed Bolt only.

## Verification Gate 3 (Construction → Operation)
- Run aidlc_gate_check with phase=construction. Required artifacts (relative to <record>/construction/): test-results, quality-report, traceability.
```

- [ ] **Step 3: 写 reference/state-format.md**

`write` 完整内容（官方模板的 DSH 落地说明）：

```markdown
# aidlc-state.md 格式契约（官方 schema v8）

来源：官方 `core/knowledge/aidlc-shared/state-template.md`。引擎写具体状态文件时按此契约；本文件不得手列 stage（以 `scripts/aidlc-state.mjs` 的 STAGES 为准）。

## 节与字段

## Project Information
- **Project** / **Project Type** (Greenfield|Brownfield) / **Scope** (slug) / **Start Date** (ISO 8601) / **State Version**: 8 / **Active Agent** / **Worktree Path** / **Bolt Refs** / **Practices Affirmed Timestamp**

## Scope Configuration
- **Stages to Execute**（逗号分隔 stage number）/ **Stages to Skip**（number: reason）/ **Depth** (Minimal|Standard|Comprehensive) / **Test Strategy**

## Workspace State
- **Project Root** / **Languages** / **Frameworks** / **Build System**

## Execution Plan Summary
- **Total Stages** / **Completed** / **In Progress**（当前 stage slug）

## Runtime State
- **Revision Count** / **Active Space** / **Intent Label**（v1 扩展字段，Task 11 对齐官方）

## Phase Progress
- **<Phase>**: Pending | Active | Verified | Skipped

## Stage Progress
- 每阶段一个 `### <PHASE> PHASE` 标题；每 stage 一行 `- [mark] <slug> — EXECUTE|SKIP: reason`
- mark: `[ ]` pending / `[-]` in-progress / `[?]` awaiting approval / `[R]` revising / `[x]` completed / `[S]` skipped

## Current Status
- **Lifecycle Phase**: READY|INITIALIZATION|IDEATION|INCEPTION|CONSTRUCTION|OPERATION / **Current Stage** / **Next Stage** / **Status**: Running|Completed / **Construction Autonomy Mode**: unset|autonomous|gated / **Last Updated**

## Session Resume Point
- **Last Completed Stage** / **Next Action** / **Pending Artifacts**

## 审计
- 目录 `audit/`，按日分片 `audit/YYYY-MM-DD.md`，行格式 `- HH:MM:SS <EVENT> <原文>`。审计先于状态变更。

## 记录目录
- `aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`；每阶段产物放在 `<record>/<phase>/` 下；门禁产物名见 `GATE_ARTIFACTS`。
```

- [ ] **Step 4: vendored reference 内容**

bash 批量拷贝（工作区外，一次沙箱升级；命令如下，`P=~/.dsh/.agent-presets/aidlc`）：

```bash
P=~/.dsh/.agent-presets/aidlc && SRC=/tmp/aidlc-workflows/core && \
mkdir -p "$P/reference/personas" "$P/reference/knowledge" "$P/reference/stages" && \
for p in aidlc-product-agent aidlc-architect-agent aidlc-design-agent aidlc-developer-agent aidlc-quality-agent aidlc-delivery-agent aidlc-pipeline-deploy-agent aidlc-aws-platform-agent aidlc-devsecops-agent aidlc-compliance-agent aidlc-product-lead-agent; do \
  cp "$SRC/agents/$p.md" "$P/reference/personas/" ; done && \
cp -R "$SRC/knowledge/aidlc-product-agent" "$SRC/knowledge/aidlc-architect-agent" "$SRC/knowledge/aidlc-design-agent" "$SRC/knowledge/aidlc-developer-agent" "$SRC/knowledge/aidlc-quality-agent" "$SRC/knowledge/aidlc-delivery-agent" "$SRC/knowledge/aidlc-pipeline-deploy-agent" "$SRC/knowledge/aidlc-aws-platform-agent" "$SRC/knowledge/aidlc-devsecops-agent" "$SRC/knowledge/aidlc-compliance-agent" "$SRC/knowledge/aidlc-product-lead-agent" "$SRC/knowledge/aidlc-shared" "$P/reference/knowledge/" && \
cp -R "$SRC/aidlc-common/stages/initialization" "$SRC/aidlc-common/stages/ideation" "$SRC/aidlc-common/stages/inception" "$SRC/aidlc-common/stages/construction" "$P/reference/stages/" && \
ls "$P/reference/personas" | wc -l && ls "$P/reference/stages" && ls "$P/reference/knowledge"
```

Expected: personas 11 个；stages 含 initialization/ideation/inception/construction 四目录；knowledge 含 11 个 persona 目录 + aidlc-shared。

- [ ] **Step 5: 挂载校验**

调用 `preset_check`，参数 `{ id: 'aidlc' }`。
Expected: `mounted OK`（技能与参考目录不参与挂载判定，但目录存在性由 Step 4 的 ls 验证）。

- [ ] **Step 6: 同步镜像到工作区并提交**

```bash
mkdir -p /Users/yutianguo/Documents/working/deepseek-harness/preset && \
cp -R ~/.dsh/.agent-presets/aidlc /Users/yutianguo/Documents/working/deepseek-harness/preset/ && \
cd /Users/yutianguo/Documents/working/deepseek-harness && \
git add preset docs/superpowers/plans && \
git commit -m "feat: AIDLC conductor preset — persona, 5 skills, vendored reference, metadata"
```

---

## Task 7: 动态插件 Host 包（状态引擎内联 + 6 工具 + 3 RPC）

**Files:**
- Create: `plugin/host.js`（工作区，git 追踪；内容 = cordis_define 的 code.host）

**目的：** 定义并激活插件 Host 半。状态引擎 = Task 2 的 `=== stateEngine ===` 段去 export 后原样内联。

- [ ] **Step 1: 写 host.js**

`plugin/host.js` 完整内容（`// ==== stateEngine begin ====` 段用 Task 2 `scripts/aidlc-state.mjs` 中两标记间的函数体去掉 `export ` 前缀后替换；其余逐字）：

```js
return {
  apply(ctx) {
    const fs = ctx.get('fs')
    if (fs === undefined) return

    // ==== stateEngine begin ====
    // (Inline here, verbatim from scripts/aidlc-state.mjs between the markers,
    // with every leading "export " removed: STATE_VERSION, PHASES, STAGES,
    // GATE_ARTIFACTS, stageOrder, gateRequired, phaseLabel, defaultState,
    // parseState, auditEntry.)
    // ==== stateEngine end ====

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

    async function appendAudit(cwd, text) {
      const d = new Date()
      const pad = n => String(n).padStart(2, '0')
      const shard = `audit/${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.md`
      const target = await fs.resolve(shard, { cwd })
      const info = await fs.stat(target)
      const prev = info ? (await fs.readText(target)).replace(/\n?$/, '\n') : ''
      await fs.writeText(target, prev + auditEntry(text) + '\n')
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
      return `aidlc/spaces/${space}/intents/${label}/${phaseId}`
    }

    function updateStateText(text, parsed, patch) {
      // patch: { checkboxes: {slug: mark}, currentStage, nextStage, lifecyclePhase,
      //        completedCount, revision, autonomyMode }
      let out = text
      const replaceField = (name, value) => {
        const re = new RegExp(`(^- \\*\\*${name}\\*\\*: ).*$`, 'm')
        out = re.test(out) ? out.replace(re, `$1${value}`) : out
      }
      for (const [slug, mark] of Object.entries(patch.checkboxes || {})) {
        const re = new RegExp(`(^- \\[.) ${slug} — )`, 'm')
        out = re.test(out) ? out.replace(re, `- [${mark}] ${slug} — `) : out
      }
      for (const [name, value] of Object.entries(patch)) {
        if (name === 'checkboxes') continue
        replaceField(name, value)
      }
      replaceField('Revision Count', String((parsed.fields['Revision Count'] ? parseInt(parsed.fields['Revision Count'], 10) : 0) + (patch.bumpRevision === false ? 0 : 1)))
      return out
    }

    const tool = (name, description, parameters, execute) => harness.defineTool({
      name,
      description,
      parameters,
      output: { schema: { type: 'string' }, render(_a, v) { return [{ type: 'text', text: String(v) }] } },
      async execute(args) { return String(await execute(args || {})) },
    })

    harness.registerTool(ctx, tool('aidlc_intent_create',
      'Initialize an AIDLC intent (stages 0.1-0.3): scaffold state, detect project type, create the intent record. Call before any other aidlc_* tool.',
      { space: { type: 'string', required: true }, label: { type: 'string', required: true }, project: { type: 'string', required: true }, scope: { type: 'string' }, userInput: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        if (await readState(cwd)) return 'EXISTS: aidlc-state.md present — resuming. Run aidlc_report for status.'
        const projectType = await detectProjectType(cwd)
        const root = await fs.resolve('.', { cwd })
        const rootPath = await fs.processPath(root)
        await appendAudit(cwd, `WORKFLOW_STARTED intent ${args.label} — ${args.userInput || ''}`)
        const text = defaultState({ project: args.project, projectType, scope: args.scope || 'mvp', cwd: rootPath, space: args.space, label: args.label })
        await writeState(cwd, text)
        return `CREATED: aidlc-state.md (projectType=${projectType}). Workflow Running at Initialization 0.1 workspace-scaffold.`
      }))

    harness.registerTool(ctx, tool('aidlc_gate_check',
      'Phase-boundary verification: artifact existence + traceability presence. Returns pass/fail with the missing list.',
      { phase: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create first.'
        const required = gateRequired(args.phase)
        const rec = await recordPath(st.parsed, args.phase)
        const missing = []
        for (const artifact of required) {
          const target = await fs.resolve(`${rec}/${artifact}`, { cwd })
          const info = await fs.stat(target)
          if (!info || info.type !== 'file') missing.push(artifact)
        }
        return missing.length === 0
          ? `GATE_PASS: ${args.phase} — all ${required.length} artifacts present.`
          : `GATE_FAIL: ${args.phase} — missing: ${missing.join(', ')}`
      }))

    harness.registerTool(ctx, tool('aidlc_next',
      'Advance to the next stage. Strict: refuses unknown/out-of-order targets and un-verified phase boundaries.',
      { target: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create first.'
        const idx = stageOrder(args.target)
        if (idx < 0) return `REJECTED: unknown stage ${args.target}.`
        for (let i = 0; i < idx; i++) {
          const mark = st.parsed.checkboxes[STAGES[i].id]
          if (mark !== 'x' && mark !== 'S') return `REJECTED: stage ${STAGES[i].id} is not complete ([${mark}]).`
        }
        const target = STAGES[idx]
        const prev = idx > 0 ? STAGES[idx - 1] : null
        if (prev && prev.phase !== target.phase && st.parsed.phases[phaseLabel(prev.phase)] !== 'Verified') {
          return `REJECTED: phase ${prev.phase} not Verified — run aidlc_gate_check first.`
        }
        const current = st.parsed.fields['Current Stage'] || STAGES[idx - 1]?.id || 'none'
        await appendAudit(cwd, `STAGE_ADVANCE ${current} -> ${args.target}`)
        const next = STAGES[idx + 1] ? STAGES[idx + 1].id : 'none'
        const lifecycle = target.phase.toUpperCase()
        const completedCount = Object.values(st.parsed.checkboxes).filter(m => m === 'x' || m === 'S').length
        const patch = { checkboxes: { [current]: 'x' }, currentStage: args.target, nextStage: next, lifecyclePhase: lifecycle, Completed: completedCount }
        await writeState(cwd, updateStateText(st.text, st.parsed, patch))
        return `ADVANCED: ${current} [x] -> ${args.target} [-]. Next: ${next}.`
      }))

    harness.registerTool(ctx, tool('aidlc_stage_status',
      'Current stage status from aidlc-state.md (working/waiting/revised/complete + phase).',
      { stage: { type: 'string' }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create first.'
        const slug = args.stage || st.parsed.fields['Current Stage']
        const mark = st.parsed.checkboxes[slug]
        const status = mark === '-' ? 'working' : mark === '?' ? 'waiting' : mark === 'R' ? 'revised' : mark === 'x' ? 'complete' : mark === 'S' ? 'skipped' : 'pending'
        return `${slug}: ${status} ([${mark}]) — phase ${st.parsed.phases[phaseLabel(stageOf(slug))] || '?'}`
      }))

    harness.registerTool(ctx, tool('aidlc_report',
      'Full AIDLC state report: workflow/phase/stage status, scope, depth, autonomy mode, artifact summary.',
      { cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        const st = await readState(cwd)
        if (!st) return 'NO_STATE: run aidlc_intent_create first.'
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
      }))

    harness.registerTool(ctx, tool('aidlc_audit',
      'Append an audit entry (complete raw text + timestamp). Audit-first; never skips the log.',
      { text: { type: 'string', required: true }, cwd: { type: 'string' } },
      async (args) => {
        const cwd = args.cwd || '.'
        await appendAudit(cwd, args.text)
        return 'AUDIT_APPENDED'
      }))

    harness.handle('get-state', async () => {
      const st = await readState('.')
      if (!st) return null
      return { fields: st.parsed.fields, phases: st.parsed.phases, checkboxes: st.parsed.checkboxes }
    })
    harness.handle('get-artifacts', async () => {
      const st = await readState('.')
      if (!st) return null
      const rec = await recordPath(st.parsed, '')
      const phases = ['ideation', 'inception', 'construction']
      const out = {}
      for (const phase of phases) {
        try {
          const dir = await fs.resolve(`${rec}/${phase}`, { cwd: '.' })
          const entries = await fs.listDir(dir)
          out[phase] = entries.filter(e => e.type === 'file').map(e => e.name)
        } catch (e) { out[phase] = [] }
      }
      return out
    })
    harness.handle('get-audit-tail', async () => {
      const d = new Date()
      const pad = n => String(n).padStart(2, '0')
      const shard = `audit/${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.md`
      try {
        const target = await fs.resolve(shard, { cwd: '.' })
        const text = await fs.readText(target)
        return text.split('\n').filter(Boolean).slice(-20)
      } catch (e) { return [] }
    })
  },
}
```

注意：`stageOf` 帮助函数需在 stateEngine 段后补一行：

```js
const stageOf = (slug) => { const s = STAGES.find(x => x.id === slug); return s ? s.phase : '' }
```

（插入位置：`// ==== stateEngine end ====` 之后、`readState` 之前。）

- [ ] **Step 2: 定义插件**

`cordis_define`（kind new，idPrefix `aidc`，name "AIDLC Workflow Engine"，purpose "AIDLC v2 host tools: intent, gate, next, status, report, audit + state RPC"，code.host = `plugin/host.js` 内容）。记下返回的 `pluginId` / `packageId`。

- [ ] **Step 3: 运行插件**

`cordis_run`（mode run，用 Step 2 的 ids）。
Expected: `starting`（Host 半通常无需浏览器批准；若返回 awaiting-approval 则等 UI 批准）。

- [ ] **Step 4: 确认工具出现在工具面**

下一模型步调用 `Tool.listTools`（cordis_inspect_query，host/Tool）确认 `aidlc_intent_create`、`aidlc_gate_check`、`aidlc_next`、`aidlc_stage_status`、`aidlc_report`、`aidlc_audit` 已注册。

- [ ] **Step 5: 提交**

```bash
git add plugin/host.js
git commit -m "feat: AIDLC dynamic plugin host — state engine, 6 tools, 3 RPC handlers"
```

---

## Task 8: Host 工具集成验证

**Files:**
- Create: `aidlc-e2e/`（运行时状态，gitignore 或提交示例均可；建议 gitignore）

- [ ] **Step 1: 准备 E2E 目录**

```bash
mkdir -p /Users/yutianguo/Documents/working/deepseek-harness/aidlc-e2e && \
cd /Users/yutianguo/Documents/working/deepseek-harness && echo "aidlc-e2e/" >> .gitignore && git add .gitignore && git commit -m "chore: ignore e2e runtime dir"
```

- [ ] **Step 2: intent_create 集成测试**

调用 `aidlc_intent_create`，参数 `{ space: 'dev', label: '260816-e2e', project: 'E2E Demo', scope: 'mvp', userInput: 'build a demo todo api', cwd: 'aidlc-e2e' }`。
Expected: 返回 `CREATED: aidlc-state.md (projectType=Greenfield)...`。

- [ ] **Step 3: 断言状态文件与参考实现一致**

Run:

```bash
cd /Users/yutianguo/Documents/working/deepseek-harness && node -e "
import('./scripts/aidlc-state.mjs').then(async m => {
  const fs = await import('node:fs/promises')
  const produced = await fs.readFile('aidlc-e2e/aidlc-state.md', 'utf8')
  const expected = m.defaultState({ project: 'E2E Demo', projectType: 'Greenfield', scope: 'mvp', cwd: process.cwd() + '/aidlc-e2e', space: 'dev', label: '260816-e2e' })
  // compare modulo Project Root and timestamps (written at creation time)
  const norm = s => s.replace(/Project Root\*\*: .*/, 'Project Root**: <root>').replace(/Start Date\*\*: .*/, 'Start Date**: <ts>').replace(/Last Updated\*\*: .*/, 'Last Updated**: <ts>')
  if (norm(produced) === norm(expected)) { console.log('STATE_MATCH') } else { console.error('STATE_MISMATCH'); process.exit(1) }
})"
```

Expected: `STATE_MATCH`。

- [ ] **Step 4: gate 失败 → 通过**

调用 `aidlc_gate_check`，参数 `{ phase: 'ideation', cwd: 'aidlc-e2e' }`。
Expected: `GATE_FAIL: ideation — missing: intent-statement, scope-document, initiative-brief`。

用 bash 创建产物（模拟 conductor 写入）：

```bash
cd /Users/yutianguo/Documents/working/deepseek-harness/aidlc-e2e && \
mkdir -p aidlc/spaces/dev/intents/260816-e2e/ideation && \
printf '# Intent\n\nDemo intent.\n' > aidlc/spaces/dev/intents/260816-e2e/ideation/intent-statement && \
printf '# Scope\n\nMVP.\n' > aidlc/spaces/dev/intents/260816-e2e/ideation/scope-document && \
printf '# Brief\n\nGo.\n' > aidlc/spaces/dev/intents/260816-e2e/ideation/initiative-brief && ls aidlc/spaces/dev/intents/260816-e2e/ideation
```

再调用 `aidlc_gate_check`，参数 `{ phase: 'ideation', cwd: 'aidlc-e2e' }`。
Expected: `GATE_PASS: ideation — all 3 artifacts present.`

- [ ] **Step 5: next 拒绝未过门禁 / 未知目标**

调用 `aidlc_next`，参数 `{ target: 'nonsense', cwd: 'aidlc-e2e' }`。
Expected: `REJECTED: unknown stage nonsense.`

调用 `aidlc_next`，参数 `{ target: 'intent-capture', cwd: 'aidlc-e2e' }`（1.1 前应有 0.1-0.3 未完成）。
Expected: `REJECTED: stage workspace-scaffold is not complete ([ ]).`（初始 `[-]` 需先推进 0.1–0.3——见 Step 6）。

- [ ] **Step 6: 推进初始化阶段**

依次调用 `aidlc_next`，参数 `cwd: 'aidlc-e2e'`，target 依次 `workspace-detection` → `state-init` → `intent-capture`。
Expected: 每次 `ADVANCED: <prev> [x] -> <next> [-]...`；`state-init -> intent-capture` 时若初始化阶段无门禁（自动推进），应直接放行。

- [ ] **Step 7: report 全量报告**

调用 `aidlc_report`，参数 `{ cwd: 'aidlc-e2e' }`。
Expected: 含 `Workflow: Running`、`Lifecycle: IDEATION`、`Current: intent-capture`、`Progress: 3/26`（3 个初始化完成，26 个 v1 执行 stage）。

- [ ] **Step 8: audit 断言**

Run:

```bash
cd /Users/yutianguo/Documents/working/deepseek-harness && node -e "
const fs = require('node:fs').promises
const { readdirSync } = require('node:fs')
const dir = readdirSync('aidlc-e2e/audit').find(f => f.endsWith('.md'))
fs.readFile('aidlc-e2e/audit/' + dir, 'utf8').then(t => {
  const lines = t.trim().split('\n')
  console.log(lines.length, 'audit lines;', lines[0], ';', lines[lines.length-1])
  if (lines.length >= 4 && lines[0].includes('WORKFLOW_STARTED')) console.log('AUDIT_OK') else { console.error('AUDIT_BAD'); process.exit(1) }
})"
```

Expected: `AUDIT_OK` 且首行含 `WORKFLOW_STARTED`（audit-first 生效）。

- [ ] **Step 9: 提交**

```bash
git commit -am "test: AIDLC host tool integration — intent create, gate, next, report, audit"
```

---

## Task 9: 动态插件 Client 包（UI 三件套）

**Files:**
- Create: `plugin/client.js`（工作区，git 追踪；内容 = cordis_define 的 code.client）

**目的：** 侧边栏按钮 + 可拖拽面板 + 底部进度条。Client 代码纯 JS + `React.createElement`，无 JSX/TS/import。

- [ ] **Step 1: 写 client.js**

`plugin/client.js` 完整内容：

```js
return {
  inject: ['timer'],
  apply(ctx) {
    const slots = ctx.get('slots')
    if (slots === undefined) return

    const store = { open: false, state: null, listeners: new Set() }
    const emit = () => { for (const l of store.listeners) l() }
    const subscribe = (fn) => { store.listeners.add(fn); return () => store.listeners.delete(fn) }
    const refresh = async () => {
      try {
        const s = await host.call('get-state', {})
        if (s) { store.state = s; emit() }
      } catch (e) { /* panel keeps last state */ }
    }

    const phaseMeta = [
      { key: 'Initialization', short: 'INIT', color: '#9c27b0' },
      { key: 'Ideation', short: 'IDEA', color: '#4caf50' },
      { key: 'Inception', short: 'INCE', color: '#2196f3' },
      { key: 'Construction', short: 'CONS', color: '#ff9800' },
      { key: 'Operation', short: 'OPER', color: '#e91e63' },
    ]
    const activePhase = () => (store.state && store.state.fields['Lifecycle Phase'] || 'INITIALIZATION').toLowerCase()
    const phaseIndex = () => phaseMeta.findIndex(p => p.key.toLowerCase() === activePhase())

    function ProgressBar({ compact }) {
      const [, force] = React.useState(0)
      React.useEffect(() => subscribe(() => force(x => x + 1)), [])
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

    function Panel() {
      const [, force] = React.useState(0)
      React.useEffect(() => subscribe(() => force(x => x + 1)), [])
      React.useEffect(() => {
        refresh()
        const disp = ctx.interval(refresh, 5000)
        return () => disp()
      }, [])
      const pos = React.useState({ x: 24, y: 80 })[0]
      const drag = React.useState(null)[0]
      if (!store.open) return null
      const st = store.state
      const stl = { position: 'fixed', left: pos.x, top: pos.y, width: 360, zIndex: 9999, background: 'var(--dsh-surface, #1e1e2e)', border: '1px solid rgba(128,128,128,.35)', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,.35)', color: 'var(--dsh-text-primary, #eee)', fontFamily: 'var(--dsh-font, system-ui)', fontSize: 13 }
      const head = { padding: '8px 12px', cursor: 'move', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(128,128,128,.2)', userSelect: 'none' }
      const body = { padding: 12, maxHeight: 420, overflowY: 'auto' }
      const onDown = (e) => { drag.x = e.clientX - pos.x; drag.y = e.clientY - pos.y; const mv = (ev) => { pos.x = ev.clientX - drag.x; pos.y = ev.clientY - drag.y; force(x => x + 1) }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up) }
      const rows = []
      if (st) {
        for (const p of phaseMeta) {
          const status = st.phases[p.key] || 'Pending'
          rows.push(React.createElement('div', { key: p.key, style: { display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0' } },
            React.createElement('span', { style: { width: 10, height: 10, borderRadius: 3, background: p.color } }),
            React.createElement('span', { style: { width: 110 } }, p.key),
            React.createElement('span', null, status)))
        }
        const total = Object.keys(st.checkboxes).length
        const done = Object.values(st.checkboxes).filter(m => m === 'x' || m === 'S').length
        rows.push(React.createElement('div', { key: 'progress', style: { marginTop: 8 } }, React.createElement(ProgressBar, { compact: true })))
        rows.push(React.createElement('div', { key: 'cur', style: { marginTop: 8 } }, `Current: ${st.fields['Current Stage']} | Next: ${st.fields['Next Stage']} | Autonomy: ${st.fields['Construction Autonomy Mode']}`))
        rows.push(React.createElement('button', { key: 'refresh', onClick: refresh, style: { marginTop: 8, padding: '4px 10px' } }, 'Refresh'))
      } else {
        rows.push(React.createElement('div', { key: 'empty' }, 'No AIDLC state yet — run aidlc_intent_create.'))
      }
      return React.createElement('div', { style: stl },
        React.createElement('div', { style: head, onPointerDown: onDown },
          React.createElement('span', null, 'AIDLC Workflow'),
          React.createElement('button', { onClick: () => { store.open = false; emit() }, style: { border: 'none', background: 'none', cursor: 'pointer', color: 'inherit' } }, '✕')),
        React.createElement('div', { style: body }, rows))
    }

    slots.inject('sidebar.footer.action', () => slots.register(
      { name: 'sidebar.footer.action', id: 'aidlc-toggle', order: 10, label: 'AIDLC' },
      () => React.createElement('button', {
        onClick: () => { store.open = !store.open; emit() },
        title: 'Toggle AIDLC workflow panel',
        style: { cursor: 'pointer', fontSize: 13 },
      }, 'AIDLC')))

    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'aidlc-panel' },
      () => React.createElement(Panel, null)))

    slots.inject('conversation.composer.dock', () => slots.register(
      { name: 'conversation.composer.dock', id: 'aidlc-progress', order: 20 },
      () => React.createElement(ProgressBar, { compact: true })))
  },
}
```

- [ ] **Step 2: 追加 Client 包到插件**

`cordis_define`（kind existing，pluginId = Task 7 的 pluginId，name "AIDLC Workflow UI"，purpose "AIDLC sidebar toggle + draggable panel + composer progress"，code.client = `plugin/client.js` 内容，code.host 省略）。记下新 packageId。

- [ ] **Step 3: 更新运行**

`cordis_run`（mode update，目标 = Step 2 的 packageId）。
Expected: `awaiting-approval`（Client 首次需授权）→ 用户在 UI 批准；或 `starting` 后浏览器异步激活。不要在本轮等待结果。

- [ ] **Step 4: 验证 UI**

批准后：侧边栏底部出现 "AIDLC" 按钮；点击弹出可拖拽面板（5 阶段状态、当前/下一 stage、autonomy、进度条、Refresh）；composer 下方出现紧凑进度读数。面板数据来自 `get-state` RPC。
若 `client-render` 诊断报错 → `cordis_inspect_self(pluginId, packageId)` 读诊断，修正后按 `cordis-plugin-development` 技能流程重跑。

- [ ] **Step 5: 提交**

```bash
git add plugin/client.js
git commit -m "feat: AIDLC dynamic plugin client — sidebar toggle, draggable panel, composer progress"
```

---

## Task 10: E2E 最小 intent 演练（阶段 0–3）

**目的：** 用真实工具 + conductor 规则跑通 Initialization → Ideation → Inception → Construction 的最小闭环（在 `aidlc-e2e/` 内）。

- [ ] **Step 1: 从零重建状态**

删除 `aidlc-e2e/aidlc-state.md` 与 `aidlc-e2e/audit`、`aidlc-e2e/aidlc`（bash rm -rf），重新 `aidlc_intent_create`（参数同 Task 8 Step 2）。

- [ ] **Step 2: 初始化（0.1–0.3，自动）**

依次 `aidlc_next` target：`workspace-detection` → `state-init` → `intent-capture`。
Expected: 三次 `ADVANCED`，`Lifecycle Phase` 变为 IDEATION。

- [ ] **Step 3: Ideation（1.1–1.7，MVP 跳过条件阶段）**

按 scope=mvp 规则：1.1 intent-capture 完成（写 intent-statement）；跳过 1.2/1.3/1.5/1.6（`aidlc_audit` 记录 SKIP 理由 + 状态里 `[S]` 标记需手动 edit 或通过 next 前的 audit 说明——v1 简化：用 `aidlc_audit` 记录跳过决定，checkbox 由下一步推进时置 `[S]`）；1.4 scope-definition 完成（写 scope-document）；1.7 approval-handoff 完成（写 initiative-brief）。
- 每次写完产物后 `aidlc_gate_check phase=ideation` → `GATE_PASS`。
- 1.7 结束等用户批准（2-option）。

- [ ] **Step 4: 门禁 1 → Inception（2.1–2.9）**

gate 通过后依次推进 2.3 requirements-analysis（写 requirements + traceability.json）→ 2.7 units-generation（写 unit-of-work）→ 2.9 delivery-planning（写 bolt-plan）。brownfield 才跑 2.1/2.2；MVP 按规则跳过 2.4/2.5/2.6/2.8。
- 每个条件跳过均 `aidlc_audit` 记录。
- 阶段边界 `aidlc_gate_check phase=inception` → `GATE_PASS`。

- [ ] **Step 5: 门禁 2 → Construction（3.1–3.7，单 Bolt）**

按 Bolt 模型：Bolt 1 覆盖 3.1–3.5（demo 单 unit：functional-spec 可选跳过 → 直接 3.5 code-generation 写最小代码文件 + unit-test-instructions）；Bolt 门禁（梯子提示：选 gated）→ 3.6 build-and-test（写 test-results + quality-report）→ 3.7 ci-pipeline 跳过（mvp）。`aidlc_gate_check phase=construction` → `GATE_PASS`。

- [ ] **Step 6: 全程断言**

Run:

```bash
cd /Users/yutianguo/Documents/working/deepseek-harness && node scripts/aidlc-state.test.mjs && \
node -e "
import('./scripts/aidlc-state.mjs').then(async m => {
  const fs = await import('node:fs/promises')
  const text = await fs.readFile('aidlc-e2e/aidlc-state.md', 'utf8')
  const s = m.parseState(text)
  const done = Object.values(s.checkboxes).filter(x => x === 'x' || x === 'S').length
  console.log('completed/skipped:', done, '/ 33; lifecycle:', s.fields['Lifecycle Phase'], '; status:', s.fields['Status'])
  if (s.fields['Status'] !== 'Running') { console.error('NOT_RUNNING'); process.exit(1) }
})"
```

Expected: `12 passed, 0 failed` 且 `completed/skipped: <N> / 33; lifecycle: CONSTRUCTION; status: Running`。

- [ ] **Step 7: 面板验证**

侧边栏按钮 → 面板显示 Construction 进度、当前 stage、audit 尾部；Refresh 按钮可用。

- [ ] **Step 8: 提交**

```bash
git add docs && git commit -m "docs: e2e walkthrough notes"
```

---

## Task 11: 官方兼容对照 + 修正

**Files:**
- Modify: `scripts/aidlc-state.mjs`、`plugin/host.js`（如需修正）

- [ ] **Step 1: 对照官方字段**

用 `read` 对照 `/tmp/aidlc-workflows/core/knowledge/aidlc-shared/state-template.md` 与本插件产出的 `aidlc-e2e/aidlc-state.md`：
- 节名与字段名逐一比对（§Project Information / §Scope Configuration / §Workspace State / §Execution Plan Summary / §Runtime State / §Phase Progress / §Stage Progress / §Current Status / §Session Resume Point）。
- 检查 `- **State Version**: 8` 行与官方正则 `^- \*\*State Version\*\*:[ \t]*(\S+)[ \t]*$` 完全匹配（无尾随内容）。

- [ ] **Step 2: 修正差异**

若字段名/节名/格式与官方不一致：改 `scripts/aidlc-state.mjs`（defaultState/parseState）→ 跑 `node scripts/aidlc-state.test.mjs` 到 `12 passed, 0 failed` → 同步改 `plugin/host.js` 内联段 → 重新 `cordis_define`（kind existing，新 package）→ `cordis_run`（mode update）→ 重跑 Task 8 Step 3 断言。

- [ ] **Step 3: 记录已知偏差**

在 `docs/COMPATIBILITY.md` 记录：v1 与官方 deviates（如 `Active Space`/`Intent Label` 为 v1 扩展字段、门禁产物集合为 curated 子集、audit 分片格式为日文件行式、无 traceability sensor 强校验）。此文件同时说明升级路径（刷新 vendored + 状态版本守卫）。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "docs: official compatibility alignment + deviations record"
```

---

## Task 12: README + 同步工作区 + 最终验证清单

**Files:**
- Create: `README.md`（工作区根）
- Create: `preset/aidlc/README.md`（preset 自带使用说明）
- Modify: `~/.dsh/.agent-presets/aidlc/`（如需）

- [ ] **Step 1: 写工作区 README.md**

`README.md` 完整内容：

```markdown
# AIDLC v2 × DSH 集成

把 AWS AIDLC v2（5 阶段 / 33 stage / 14 persona）移植进 DeepSeek Harness。

## 交付物
- **Conductor preset**（`preset/aidlc/`，安装于 `~/.dsh/.agent-presets/aidlc/`）：新建会话时选择 "AIDLC Conductor" 预设。
- **动态插件**（`plugin/`）：`cordis_define` 定义，提供 6 个 `aidlc_*` 工具 + UI（侧边栏按钮 / 可拖拽面板 / 底部进度条）。
- **状态引擎参考实现**（`scripts/aidlc-state.mjs`）：官方兼容 schema v8，纯函数，插件内联同源。

## 快速开始
1. 确保 preset 已安装：`preset_list` / `preset_resolve` 可见 `aidlc`。
2. 新会话选 "AIDLC Conductor" 预设（或本会话加载动态插件 + 技能）。
3. 首个任务描述即 intent；conductor 自动执行 Initialization，然后按 5 阶段推进，门禁强制、审计完整。
4. 状态文件：`<workspace>/aidlc-state.md`、`audit/`、`aidlc/spaces/<space>/intents/<YYMMDD>-<label>/`——与官方 Claude Code / Kiro shell 互通。

## 验证
- 单测：`node scripts/aidlc-state.test.mjs`（12 断言）。
- 集成：Task 8/10 的断言命令（gate/next/report/audit 行为）。
- 兼容性：`docs/COMPATIBILITY.md` 记录 v1 偏差与升级路径。

## v1 范围
- 阶段：Initialization → Ideation → Inception → Construction（Operation 后补）。
- persona：前 4 阶段 11 个（vendored 于 `reference/personas/`）。
- 官方版本：aidlc-workflows v2 分支快照（vendored 锁定）。
```

- [ ] **Step 2: 写 preset README**

`preset/aidlc/README.md` 完整内容：

```markdown
# AIDLC Conductor（agent preset）

AWS AI-DLC v2 工作流转向预设。本目录由实现计划 Task 3–6 生成，`agent.cordis.yml` 承载 conductor persona 与工具行，`skills/` 承载分阶段执行技能，`reference/` 承载 vendored 官方内容（personas / knowledge / stages / state-format）。

- 更新官方内容：重新 vendored `/tmp/aidlc-workflows`（v2 分支）对应目录，再跑 `node scripts/aidlc-state.test.mjs` 与 Task 8/10 断言。
- 升级状态 schema：官方 `CURRENT_STATE_VERSION` 变更时，同步 `STATE_VERSION` 与 `state-format.md`，并记录到 `docs/COMPATIBILITY.md`。
```

- [ ] **Step 3: 同步 preset 镜像 + 全部提交**

```bash
cd /Users/yutianguo/Documents/working/deepseek-harness && \
cp -R ~/.dsh/.agent-presets/aidlc preset/ && \
git add -A && git commit -m "docs: README, preset README, final sync"
```

- [ ] **Step 4: 最终验证清单（规格 §10）**

逐项执行并记录结果到 `docs/VERIFICATION.md`：

1. `preset_check {id:'aidlc'}` → `mounted OK`。
2. 动态插件 Host+Client 激活，`tool.view.cordis` 运行卡片无渲染错误。
3. `aidlc_intent_create` 在空目录生成官方兼容状态（Task 8 Step 3 断言 `STATE_MATCH`）。
4. `aidlc_gate_check` 失败明细 → 补齐后通过；`aidlc_next` 拒绝未过门禁推进（Task 8 Step 4/5）。
5. UI 三件套工作（Task 9 Step 4）。
6. 降级模式：临时 `cordis_stop` 插件后，用 bash/fs 直接推进同一状态文件格式（Task 4 persona 规则约束）。
7. 对照实验：官方字段比对（Task 11 Step 1）记录于 `docs/COMPATIBILITY.md`。

- [ ] **Step 5: 提交验证记录**

```bash
git add docs/VERIFICATION.md docs/COMPATIBILITY.md && git commit -m "docs: verification checklist results"
```

---

## Self-Review 结论（计划编写时已执行）

- **规格覆盖**：设计规格 §3–§8 全部有对应 Task（preset=3–6，Host 工具=7–8，Client UI=9，数据模型/门禁=2/8/10，兼容=11，验证=12）。
- **占位符**：无 TBD/TODO；vendored 内容用精确 cp 命令 + 文件清单，非占位。
- **类型一致性**：`stageOf`/`phaseLabel`/`stageOrder`/`gateRequired`/`defaultState`/`parseState`/`auditEntry` 在 Task 2 定义、Task 7 同签名使用；工具名 `aidlc_intent_create` 等贯穿 Task 4 persona、Task 7 注册、Task 8/10 调用一致。
- **已知依赖**：Task 7 `aidlc_next` 的 `[S]` 跳过标记与条件阶段跳过流程依赖 conductor（persona/skill 规则）与 `aidlc_audit` 协作，已在 Task 10 Step 3 说明 v1 简化方式。

## 执行勘误（2026-08-16 内联执行时记录）

1. **fs cwd 解析**：`fs.resolve(path, { cwd })` 的相对 cwd 相对 **home** 解析（非会话工作区）；工具调用必须传绝对 cwd（如 `/Users/yutianguo/Documents/working/deepseek-harness/aidlc-e2e`）。
2. **aidlc_next 校验修正**（pkg-3→pkg-7 系列）：
   - 校验目标前 `idx-1` 个 stage 完成（而非 `idx`），当前 `[-]` stage 是本次推进要完成的；
   - 目标前一个 stage 须已开始（非 `[ ]`）；
   - patch 须同时把当前 stage 置 `[x]`、目标 stage 置 `[-]`；
   - patch 字段名必须与状态文件一致（`Current Stage`/`Next Stage`/`Lifecycle Phase`，非 camelCase）；
   - checkbox 替换正则须含 `\]`（`^- \[.\] <slug> — `）；
   - 门禁仅对带门禁的阶段生效（Initialization→Ideation 无门禁）：`gateRequired(prev.phase).length > 0`；
   - 跨阶段时新阶段置 Active（patch.phases）。
3. **状态对比归一化**：`Start Date`/`Last Updated` 为生成时刻写入，对比脚本须归一化时间戳。
