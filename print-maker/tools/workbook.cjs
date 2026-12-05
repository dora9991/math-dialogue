#!/usr/bin/env node
/* ワーク問題集を作る道具：今ある演習プリント（基礎・標準・応用・入試）を，単元ごとに 1 冊の PDF にまとめる。
   使い方：
     node tools/workbook.cjs --unit sei --out <フォルダ> [--seed 2026] [--shots]
   できるもの（<フォルダ> の中）：
     workbook_<単元>.pdf          … 問題編（表紙・もくじ・要点のまとめ・問題）
     workbook_<単元>_kaitou.pdf   … 解答・解説（別冊）
     --shots をつけると，png/ に全ページの画像も出す（目で確かめる用）
   ・同じ --seed なら，いつも同じ問題になる（数字を変えた別の版は --seed を変える）。
   ・要点のまとめは src/workbook/wb_<単元>.js。組み立ては tools/workbook_page.js。くわしくは docs/WORKBOOK.md。 */
const fs = require('fs');
const path = require('path');
const { openApp, args } = require('./lib.cjs');

(async () => {
  const a = args(process.argv);
  const unit = a.unit, out = a.out;
  if (!unit || !out || unit === true || out === true) { console.log('使い方：node tools/workbook.cjs --unit sei --out <フォルダ> [--seed 2026] [--shots]'); process.exit(1); }
  const seed = Number(a.seed) || 2026;
  fs.mkdirSync(out, { recursive: true });
  const app = await openApp({ release: true, scale: 1 });
  const page = app.page;
  let bad = false;
  try {
    await page.emulateMedia({ media: 'print' });
    const yt = path.join(__dirname, '..', 'src', 'workbook', `wb_${unit}.js`);
    await page.addScriptTag({ content: 'window.WB_YOUTEN = {};\n' + (fs.existsSync(yt) ? fs.readFileSync(yt, 'utf8') : '') });
    await page.addScriptTag({ path: path.join(__dirname, 'workbook_page.js') });
    await page.evaluate(() => document.fonts.ready);

    const shots = async (dir, prefix) => {
      fs.mkdirSync(dir, { recursive: true });
      const n = await page.locator('#wbRoot > .page').count();
      for (let i = 0; i < n; i++) await page.locator('#wbRoot > .page').nth(i).screenshot({ path: path.join(dir, `${prefix}${String(i).padStart(2, '0')}.png`) });
    };
    /* はみ出し（ページの中身が欄より長い）を調べる */
    const overflow = () => page.evaluate(() => Array.from(document.querySelectorAll('#wbRoot > .page')).map((pg, i) => {
      const bad = Array.from(pg.querySelectorAll('.cols .col')).some((c) => c.scrollHeight > c.clientHeight + 1);
      return bad ? i : -1;
    }).filter((i) => i >= 0));

    /* ---- 問題編 ---- */
    const info = await page.evaluate(({ unit, seed }) => WB.build(unit, seed), { unit, seed });
    const f1 = path.join(out, `workbook_${unit}.pdf`);
    await page.pdf({ path: f1, preferCSSPageSize: true, printBackground: true });
    const over1 = await overflow();
    if (a.shots) await shots(path.join(out, 'png'), 'q');
    console.log(`# ワーク：${info.name}（seed ${seed}）　問題編 ${info.pages} ページ → ${f1}`);
    info.secs.forEach((s) => {
      console.log(`\n[${s.badge}] ${s.name}${s.ypage ? `　要点 p.${s.ypage}（例題 ${s.examples}）` : ''}　問題 ${s.pages} ページ`);
      s.sheets.forEach((x) => console.log(`  p.${String(x.page).padStart(2)}  ${x.lv.padEnd(6, '　')} ${String(x.n).padStart(2)} 問  ${x.id}　${x.label}`));
    });

    /* ---- 解答・解説 ---- */
    const ans = await page.evaluate(() => WB.buildAnswers());
    const f2 = path.join(out, `workbook_${unit}_kaitou.pdf`);
    await page.pdf({ path: f2, preferCSSPageSize: true, printBackground: true });
    const over2 = await overflow();
    if (a.shots) await shots(path.join(out, 'png'), 'a');
    console.log(`\n# 解答・解説 ${ans.pages} ページ → ${f2}`);

    const warn = info.warn.slice();
    if (over1.length) warn.push('問題編：はみ出しているページ（0 が表紙）' + over1.join(', '));
    if (over2.length) warn.push('解答編：はみ出しているページ ' + over2.map((i) => i + 1).join(', '));
    if (app.errors.length) warn.push(...app.errors.map((e) => 'ページのエラー：' + e));
    if (warn.length) { bad = true; console.log('\n⚠ 気になるところ\n' + warn.map((w) => '  ・' + w).join('\n')); } else console.log('\n✓ 気になるところなし');
  } finally {
    await app.close();
  }
  process.exit(bad ? 2 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
