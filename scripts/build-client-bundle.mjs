// build-client-bundle.mjs — 把 client.js（CJS 逻辑）包成标准 client bundle
// 标准 client bundle 必须用 window.__ModuleLoader__.load({id, factory}) 包装，
// factory 内定义 module/exports，require 由 factory 参数提供（浏览器侧模块表）。
// 参考：dsh 自带的 client bundle（tsdown 产物）。
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = join(ROOT, "packages", "aidlc");
const ID = "@aidlc-dsh/aidlc";

const src = readFileSync(join(PKG, "client.js"), "utf8");
const bundle = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(ID)},
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
${src}
    return module.exports;
  }
});
`;
writeFileSync(join(PKG, "client.bundle.js"), bundle);
console.log(`✓ ${PKG}/client.bundle.js`);
