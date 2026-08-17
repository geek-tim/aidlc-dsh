# Changesets

本仓库使用 [Changesets](https://github.com/changesets/changesets) 管理插件包版本。

## 工作流

1. 每次修改 `packages/*` 下的插件源码或文档，运行：
   ```bash
   pnpm changeset
   ```
   选择 bump 级别（patch / minor / major）并填写变更说明，生成 `.changeset/<name>.md`。
2. 发版时运行：
   ```bash
   pnpm changeset version   # 按变更集 bump 版本 + 生成 CHANGELOG.md
   pnpm changeset publish   # （未来启用 npm 发布时）
   git tag v<版本> && git push origin main --tags
   ```

## 包

| 包 | 目录 | 说明 |
|---|---|---|
| `@aidlc-dsh/core-plugin` | `packages/aidlc-core-plugin` | AIDLC 主插件（37 工具 + UI），`host.js`/`client.js` 即 cordis_define 载荷 |
| `@aidlc-dsh/mcp-bridge` | `packages/aidlc-mcp-bridge` | MCP 桥独立插件形态，`host.js` 即 cordis_define 载荷 |

## 注意

- 插件是 DSH 动态 Cordis 插件（源码即载荷），npm 发布暂未启用——版本号与 GitHub tag 保持同步。
- 引擎变更（`scripts/aidlc-state.mjs`）后需重新内联进 `packages/aidlc-core-plugin/host.js` 再跑 `pnpm changeset`。
