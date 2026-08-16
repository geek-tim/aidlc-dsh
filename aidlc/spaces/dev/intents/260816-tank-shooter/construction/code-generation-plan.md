# Code Generation Plan — Bolt 1

## 执行方式

- mode: subagent（aidlc-developer-agent persona 内嵌派发）
- Bolt 1 = U1+U2+U3+U4+U5（骨架/输入/玩家/物理/炮弹）一次交付

## 输入设计 artifacts

- entities.md / rules.md / functional-spec.md（3.1）
- unit-of-work.md / unit-of-work-dependency.md（2.7）
- bolt-plan.md（2.9）
- requirements.md（2.3 FR1-FR8）

## 计划

1. index.html + main.js（装配）→ 2. engine.js（循环+状态机）→ 3. input.js → 4. player.js → 5. projectile.js → 6. physics.js → 7. renderer.js → 8. world.js
2. node --check 语法验证
3. 无头冒烟测试（15 断言）

## 结果

- ✅ 全部完成，验证通过（见 code-summary.md）

## Assumptions & Open Questions

- 无。
