// build-dynamic.mjs — 从标准 ESM 插件源码生成动态插件函数体（开发调试用）
//
// 单一源码原则：packages/aidlc/host.js / client.js 是唯一真相（标准 Cordis 插件形态，
// 用 `dsh plugin add` 发布）。本脚本把它们转换成动态插件函数体形态，
// 供开发期 `cordis_define` 加载（秒级迭代，不重启 DSH）。
//
// 转换规则（ESM → 动态函数体）：
//   1. 去掉 `import { defineTool } from "@deepseek-ai/dsh-tools"`（动态用 harness.defineTool）
//   2. 去掉 `const name = ...`（动态不需要）
//   3. `const inject = [...]` 提取，作为 return 对象的 inject 字段
//   4. `function apply(ctx) {` → `apply(ctx) {`（包进 return 对象）
//   5. `defineTool(` → `harness.defineTool(`
//   6. `ctx.tools.register(` → `harness.registerTool(ctx, `
//   7. 结尾 `export { apply, inject, name }` → return 对象收尾
//
// 注意：apply 内部缩进在 ESM 里已保持 4 空格（与动态形态一致），无需调整。

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = join(ROOT, "packages", "aidlc");

function esmToDynamic(esm) {
  let c = esm;

  // 提取 inject 数组（供 return 对象使用）
  const injectMatch = c.match(/^const inject = (\[[^\]]*\]);/m);
  const inject = injectMatch ? injectMatch[1] : "[]";

  // 去掉 import 行、const name、const inject 行
  c = c.replace(/^import .*\n/gm, "");
  c = c.replace(/^const name = .*\n/gm, "");
  c = c.replace(/^const inject = .*\n/gm, "");

  // 移除标准 RPC service（动态形态用 harness.handle / host.call，不在此转换范围内）：
  // class AidlcStateService extends TypertRemoteService { ... } 整个块
  c = c.replace(/class AidlcStateService extends TypertRemoteService \{[\s\S]*?\n\}\n\n/, "");
  // apply 结尾的 service 实例化 + Remote 标记块
  c = c.replace(
    /\n  const aidlcStateService = new AidlcStateService[\s\S]*?\n  \}\);\n/,
    "\n"
  );

  // function apply(ctx) { → apply(ctx) {
  c = c.replace(/^function apply\(ctx\) \{/m, "  apply(ctx) {");

  // defineTool → harness.defineTool
  c = c.replace(/defineTool\(/g, "harness.defineTool(");

  // ctx.tools.register( → harness.registerTool(ctx,
  c = c.replace(/ctx\.tools\.register\(/g, "harness.registerTool(ctx, ");

  // 结尾 export → return 对象收尾
  c = c.replace(/\n}\n\nexport \{ apply, inject, name \};\s*$/, "\n  },\n}\n");

  // 加 return { inject
  c = `return {\n  inject: ${inject},\n${c}`;

  return c;
}

function build(file) {
  const esm = readFileSync(join(PKG, file), "utf8");
  const dynamic = esmToDynamic(esm);
  const out = file.replace(/\.js$/, ".dynamic.js");
  writeFileSync(join(PKG, out), dynamic);
  console.log(`✓ ${PKG}/${out}`);
}

build("host.js");
// client.js 暂未转标准 ESM，待 RPC 方案确定后纳入。
