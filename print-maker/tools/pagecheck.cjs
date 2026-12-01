#!/usr/bin/env node
/* 単元テストが 4 ページからあふれないかを，たくさん引いて調べる（ふだんの check.cjs は 10 回だけ）。
   使い方：
     node tools/pagecheck.cjs                    … 全部の単元テストを 120 回ずつ
     node tools/pagecheck.cjs --n 300 test_heimen_A test_heimen_C   … 指定したものだけ 300 回ずつ
   出るもの：5 ページになった回数と，4 ページ目がいちばん埋まったときの割合。
   めやす：5 ページが 0 回で，4 ページ目の最大が 94% 以下なら安心。 */
'use strict';
const os = require('os');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { build } = require('./build.cjs');

(async () => {
  const argv = process.argv.slice(2);
  const ni = argv.indexOf('--n');
  const N = ni >= 0 ? Number(argv[ni + 1]) || 120 : 120;
  const want = argv.filter((a, i) => !a.startsWith('--') && (ni < 0 || i !== ni + 1));
  const tmp = path.join(os.tmpdir(), 'pm-pagecheck-' + process.pid + '.html');
  fs.writeFileSync(tmp, build({ release: true }).html);
  const b = await chromium.launch();
  try {
    const page = await b.newPage({ viewport: { width: 1400, height: 1000 } });
    await page.goto('file://' + tmp);
    await page.waitForFunction(() => typeof presetDoc === 'function' && typeof PRESETS !== 'undefined' && PRESETS.length > 0);
    const ids = await page.evaluate((w) => PRESETS.filter((p) => p.kind === 'test' && (!w.length || w.includes(p.id))).map((p) => p.id), want);
    const rows = [];
    for (const id of ids) {
      const r = await page.evaluate(({ id, N }) => {
        const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(host);
        const p = presetById(id); let over = 0, maxFill = 0;
        for (let k = 0; k < N; k++) {
          const n = renderPages(host, { doc: presetDoc(p), view: 'q', ans: false, ui: false }, false);
          if (n > 4) over++;
          if (n === 4) { const lp = host.querySelectorAll('.page')[3]; let f = 0; lp.querySelectorAll('.col').forEach((c) => { const l = c.lastElementChild, cr = c.getBoundingClientRect(); if (l) f = Math.max(f, (l.getBoundingClientRect().bottom - cr.top) / cr.height); }); maxFill = Math.max(maxFill, f); }
        }
        host.remove(); return { over, maxFill: Math.round(maxFill * 100) };
      }, { id, N });
      rows.push({ id, over: r.over, maxFill: r.maxFill });
    }
    const bad = rows.filter((r) => r.over > 0 || r.maxFill > 94);
    console.log(`調べた単元テスト ${rows.length} 個・${N} 回ずつ`);
    (want.length ? rows : bad).forEach((r) => console.log(`   ${r.id.padEnd(20)} 5ページ ${r.over}/${N} 回・4ページ目の最大 ${r.maxFill}%${r.over > 0 ? '  ✗' : r.maxFill > 94 ? '  ⚠ ぎりぎり' : '  ✓'}`));
    if (!want.length && !bad.length) console.log('   ✓ あふれるもの・ぎりぎりのものはない');
  } finally { await b.close(); try { fs.unlinkSync(tmp); } catch (e) { /* 一時ファイル */ } }
})().catch((e) => { console.error(e); process.exit(1); });
