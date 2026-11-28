#!/usr/bin/env node
/* 1枚にまとめる：src/ のファイルを、1つの HTML（print-maker-all-in-one.html）にする。
   使い方：
     node tools/build.cjs                    … print-maker-all-in-one.html を作り直す
     node tools/build.cjs --out <ファイル>    … 出す先を変える（チェック用の一時ファイルなど）
     node tools/build.cjs --no-extra         … 追加分（src/tpl_x・src/presets）を入れない
     node tools/build.cjs --extra <正規表現>  … 追加分のうち、ファイル名が合うものだけ入れる（単元ごとのチェック用）
   順番は src/manifest.json。"@tpl_x"・"@presets" の所に、そのフォルダの *.js を名前順で入れる。 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');

function listExtra(dir, filter) {
  const d = path.join(src, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith('.js') && (!filter || filter.test(f))).sort().map((f) => dir + '/' + f);
}

/* opts: { noExtra, extra: RegExp|null } → { html, files } */
function build(opts) {
  opts = opts || {};
  const man = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
  const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');
  let html = read('shell.html');
  for (const css of man.styles) {
    const mark = '<!--@style ' + css + '-->';
    if (!html.includes(mark)) throw new Error('shell.html に ' + mark + ' がない');
    html = html.replace(mark, () => '<style>\n' + read(css) + '</style>');
  }
  const files = [];
  for (const s of man.scripts) {
    if (s.startsWith('@')) { if (!opts.noExtra) files.push(...listExtra(s.slice(1), opts.extra || null)); } else files.push(s);
  }
  /* data-src：どのファイルから来たか（T() と PRESET() が file に入れる。追加分のチェックに使う） */
  const body = files.map((f) => '<script data-src="' + f + '">\n' + read(f) + '</script>').join('\n');
  if (!html.includes('<!--@scripts-->')) throw new Error('shell.html に <!--@scripts--> がない');
  html = html.replace('<!--@scripts-->', () => body);
  return { html, files };
}

module.exports = { build, root, src };

if (require.main === module) {
  const a = process.argv.slice(2);
  const get = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const out = get('--out') ? path.resolve(get('--out')) : path.join(root, 'print-maker-all-in-one.html');
  const ex = get('--extra');
  const r = build({ noExtra: a.includes('--no-extra'), extra: ex ? new RegExp(ex) : null });
  fs.writeFileSync(out, r.html);
  console.log(`まとめた：${path.relative(process.cwd(), out)}（${r.files.length} ファイル・${(Buffer.byteLength(r.html) / 1024).toFixed(0)} KB）`);
}
