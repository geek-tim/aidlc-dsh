// build-client-bundle.mjs — 把 client.js（CJS 逻辑）包成标准 client bundle
// 标准 client bundle 必须用 window.__ModuleLoader__.load({id, factory}) 包装，
// factory 内定义 module/exports，require 由 factory 参数提供（浏览器侧模块表）。
// id 必须是包名（graph 行 id = roster 行 name = 包名，见 dsh-client-modules graphRow）。
// 参考：dsh 自带的 client bundle（tsdown 产物）。
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function build(pkgDir, packageName) {
  const src = readFileSync(join(pkgDir, "client.js"), "utf8");
  const bundle = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(packageName)},
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
${src}
    return module.exports;
  }
});
`;
  writeFileSync(join(pkgDir, "client.bundle.js"), bundle);
  console.log(`✓ ${join(pkgDir, "client.bundle.js")}`);
}

build(join(ROOT, "packages", "aidlc"), "@aidlc-dsh/aidlc");
build(join(ROOT, "packages", "pet-plugin"), "@dsh-pet/pet");
