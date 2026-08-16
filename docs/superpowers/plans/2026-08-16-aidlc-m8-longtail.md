# M8 — 长尾完全对齐（G23 适配器 / G25 resume / codekb / fork-merge / tier 路由 / 规则冲突 / goal / depth）

依据：`docs/ROADMAP-NEXT.md` M8（M8a-M8h）；官方源 `/tmp/aidlc-workflows/core/`（brownfield.md、rules-reading.md、audit-format.md）

## 工作分解

| # | 交付 | 引擎纯函数 | host 落地 | 验收 |
|---|---|---|---|---|
| M8a | G23 插件格式适配器 | `parsePluginManifest(md)`（manifest frontmatter: id/name/version/stages/agents/scopes/sensors/rules）、`pluginToPresetSnippet(manifest)`（生成 DSH preset 片段：工具别名表 + persona 段 + stage 覆盖） | `aidlc_plugin` 工具：`parse <path>`（读 manifest → 校验字段）`snippet <path>`（输出 preset 片段）；manifest 缺省探测（aidlc/manifest.md 或 <plugin>/manifest.md） | parse → 片段 |
| M8b | G25 自动 resume-rebind | `activeIntentSummary(registry, states)`（running 意图 + 状态摘要） | `aidlc_resume` 扩展：无 Parked 时输出续接提示（活动意图 + 当前阶段 + route 建议）；`/aidlc resume` 同 | resume 提示 |
| M8c | codekb（brownfield 知识库） | `codekbDir(space, repo)`、`codekbIndexPath`、`codekbEntry(entry)`（路径/类型/摘要/阶段引用） | `aidlc_codekb` 工具：`index <repo> <files...>`（写 `<space>/codekb/<repo>/index.md` + 条目）、`query <term>`（grep 索引） | index + query |
| M8d | 状态 fork/merge | `forkStatePatch(text, parsed)`（STATE_FORKED 事件 + 版本标记）、`mergeStatePatch(a, b)`（字段并集 + checkboxes 并集 + STATE_MERGED） | `aidlc_audit` 扩展 `fork`/`merge` 动作（STATE_FORKED/MERGED + AUDIT_FORKED/MERGED 事件） | 审计链 |
| M8e | tier → 模型路由 | `tierModelHint(tier)`（judgment→frontier、balanced→mid、templated→fast 提示） | `aidlc_tiers` 输出加 `model_hint`；preset 层文档（子代理 provider/model 选择） | tiers 含 hint |
| M8f | 5 层规则冲突门 | `ruleConflictCheck(layers)`（同层重复 + 跨层矛盾：正/反规则对检测）+ `practicesPromote(text, layer, rule)`（learnings 提升到 team.md） | `aidlc_learnings` 扩展 `promote <layer>`；`aidlc_route` 冲突时附 `conflicts` 数组 | 冲突拒绝 |
| M8g | goal 集成 | `goalDirective(parsed)`（goal 回合自动 route/commit 提示：当前阶段 + 下一动作） | `aidlc_report` 附加 goal 段；文档：DSH goal ↔ AIDLC route 映射 | report 含 goal 段 |
| M8h | depth guidance | `depthGuidance(depth, stage)`（minimal/standard/comprehensive 的阶段指导模板） | `aidlc_route` 指令附加 `depth_guidance` | directive 含指导 |

## 事件
- STATE_FORKED / STATE_MERGED / AUDIT_FORKED / AUDIT_MERGED —— 官方事件表已含，M8d 发射

## 测试
- parsePluginManifest：合法/缺字段/非法 frontmatter
- pluginToPresetSnippet：含 stage/agent 段
- activeIntentSummary：running/completed 过滤
- codekb 路径与条目
- forkStatePatch/mergeStatePatch：并集语义
- tierModelHint：三档映射
- ruleConflictCheck：同层重复、跨层矛盾、无冲突
- practicesPromote：层内追加
- depthGuidance：三档非空

## e2e（aidlc-e2e-m8 沙箱）
1. 写 manifest → `aidlc_plugin parse` + `snippet`
2. `aidlc_resume` 续接提示
3. `aidlc_codekb index` + `query`
4. `aidlc_audit fork`/`merge` 事件链
5. `aidlc_tiers` model_hint
6. route conflicts 检测
7. `aidlc_learnings promote`
8. route depth_guidance

## 风险
- 规则冲突检测的正/反规则对需谨慎定义（关键词级启发，文档说明局限）
- goal 集成以提示级落地（DSH goal 服务为会话级，不做宿主耦合）
