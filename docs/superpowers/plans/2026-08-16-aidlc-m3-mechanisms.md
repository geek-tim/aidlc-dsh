# AIDLC v2 × DSH — M3（P2 机制）实现计划

日期：2026-08-16
依据：`docs/GAP-ANALYSIS.md` §3 P2（G15–G22）
目标：补齐官方 CLI 的运维/机制面——park/resume、jump、doctor/version、usage、swarm、reviewer、worktree、statusline。

## 官方语义锚点（vendored 源码核对）

| # | 机制 | 官方行为（源码） | DSH 落地 |
|---|---|---|---|
| G15 | park/resume | `aidlc-state.ts` park：在 `## Runtime State` 插 `Parked: <ts>` + `Parked At Stage: <slug>`（runtime-only 字段，不推进）；unpark：删两字段；事件 WORKFLOW_PARKED / WORKFLOW_UNPARKED；orchestrate 对 Parked 发 `parked` terminal directive（Stop hook 视为干净回合结束） | `aidlc_park` / `aidlc_resume` 工具 + `/aidlc park|resume`；routeDirective 支持 parked 分支 |
| G16 | jump | `aidlc-jump.ts` resolve（只读：--stage/--phase → direction forward/backward/redo + affected_stages）+ execute（写）：forward 中间 in-flight→[S]、当前→[S]；backward target+下游 [x]/[-]/[?]/[R]/[S]→[ ]；redo 仅 target→[ ]；target→[-]；更新 Lifecycle/Current/Next/Active Agent/Status/In Progress/Next Action/Completed；跨相位发 PHASE_COMPLETED+PHASE_VERIFIED（forward）/ PHASE_STARTED + STAGE_JUMPED；scope 网格校验（SKIP 拒绝） | `aidlc_jump`（resolve/execute 双模式）+ `/aidlc jump` |
| G17 | doctor/version | `aidlc-doctor-bundle.ts`：状态/规则漂移/传感器一致性诊断；`aidlc-version.ts`：版本+changelog | `aidlc_doctor`（状态一致性、checkbox 合法性、版本守卫、缺失产物、sensor 抽检）+ `aidlc_version` |
| G18 | usage/metrics | `aidlc-usage.ts` + `aidlc-fold-usage.ts`：会话 token 计量折叠入 usage 账本 | `aidlc_usage`：经 `tokenMeter` 服务计量当前会话，追加 `<record>/usage/usage.jsonl` |
| G19 | swarm | `aidlc-swarm.ts`：确定性收敛裁判（prepare 建 worktree/发 SWARM_STARTED；check 单单元校验；finalize 重跑 check + 强制 reviewer receipt + 合并 + SWARM_* 审计链）——conductor 拥有扇出，工具拥有裁决 | `aidlc_swarm`：prepare/check/finalize 子集（无 git worktree 依赖，check=传感器+产物存在性；finalize=重验+审计）；SWARM_STARTED/SWARM_UNIT_CONVERGED/SWARM_UNIT_FAILED/SWARM_COMPLETED/SWARM_DEGRADED |
| G20 | reviewer | reviewer frontmatter + REVIEW_REQUESTED/REVIEW_COMPLETED/REVIEW_CLASS_CHANGED；`aidlc-state.ts` 校验 REVIEW_COMPLETED 在最新 STAGE_STARTED 之后、2 轮上限 | `aidlc_review`：request/complete/class；receipt `<record>/<phase>/<stage>-review.md`；`aidlc_commit completed` 对需评审阶段强制新鲜 receipt |
| G21 | worktree | `aidlc-worktree.ts` create/merge/discard/list/verify；audit-first；WORKTREE_CREATED/MERGED/DISCARDED；sibling-worktree 拒绝 | `aidlc_worktree`：经 `shell` 服务调 git（list/status 只读）；create/merge/discard 生成命令+审计（DSH 沙箱内不代跑写操作，输出命令供用户/沙箱执行） |
| G22 | statusline | composer 状态行（阶段/门禁徽标） | client composer.dock 进度条扩展：阶段图标 + 下一门禁徽标（已有 RPC get-state，扩展 fields） |

## 子里程碑（TDD：引擎纯函数先行）

| # | 内容 | 状态引擎（纯函数） | 插件工具 |
|---|---|---|---|
| M3a | park/resume | `parkPatch(text, parsed, reason)` / `unparkPatch(text, parsed)`（Runtime State 字段插删）；`routeDirective` Parked 分支 | `aidlc_park`/`aidlc_resume` |
| M3b | jump | `jumpResolve(parsed, target)` → `{target_slug, direction, affected_stages, valid}`；`jumpExecute(text, parsed, target, direction)` → `{text, events}` | `aidlc_jump`（resolve/execute） |
| M3c | doctor/version | `doctorReport(parsed, opts)`（状态/checkbox/版本/缺失门禁产物）；`classifyStateVersion(text)`（拒绝 pre-v8/future，落地偏差 6） | `aidlc_doctor` / `aidlc_version` |
| M3d | usage | `usageEntry(session, measurement)` 行格式；`usagePath(record)` | `aidlc_usage`（tokenMeter + 追加账本） |
| M3e | swarm | `swarmPrepare(units, batch, concurrency)` / `swarmCheck(unit, results)` / `swarmFinalize(claimed, results)` 纯裁决 | `aidlc_swarm`（prepare/check/finalize） |
| M3f | reviewer | `reviewTransition(text, parsed, {stage, action, verdict, notes, round})`（receipt 文件路径 + 2 轮上限 + 新鲜性） | `aidlc_review`（request/complete/class）；`aidlc_commit` 集成 reviewer 守卫 |
| M3g | worktree | `worktreeCmd(action, opts)` → 命令串 + `WORKTREE_*` 审计 | `aidlc_worktree`（shell 只读执行 + 命令输出） |
| M3h | statusline | — | client ProgressBar 扩展（阶段色块 + 门禁徽标） |

## 验证

- `node scripts/aidlc-state.test.mjs` 全绿（现有 70 + M3 新增 ~30 断言）
- 集成：aidlc-e2e-m3 沙箱重跑最小 intent：park→resume→jump(backward/redo)→doctor→usage→review→swarm→worktree(list) 全链
- 兼容：aidlc-state.md schema v8 不变；`Parked`/`Parked At Stage` 与官方 runtime-only 字段一致（COMPATIBILITY.md 偏差记录更新）
- 插件：pkg-25 单包双半（host 全部新工具 + client statusline），update 激活
