// 使い方: node suii/video/tools/build.mjs
// q/<セット>/<大問>-<何番め>.js を 読んで、一覧 manifest.json（{ セット: { "1-5": { title, answer } }, _v }）を 作る。mogi.html が 使う。
import { readdirSync, writeFileSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url)), qdir = join(here, "..", "q"), out = { _v: Date.now() };
let n = 0;
for (const set of readdirSync(qdir).filter((d) => statSync(join(qdir, d)).isDirectory()).sort()) {
  for (const f of readdirSync(join(qdir, set)).filter((f) => /^\d-\d+\.js$/.test(f))) {
    try { const sc = (await import(pathToFileURL(join(qdir, set, f)).href)).default; (out[set] = out[set] || {})[f.replace(/\.js$/, "")] = { title: sc.title, answer: sc.answer }; n++; }
    catch (e) { console.log(`✖ ${set}/${f}：${e.message}`); }
  }
}
writeFileSync(join(here, "..", "manifest.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`manifest.json：${n}本`);
