/* チェック用の共通部品：まとめた HTML を一時ファイルに作り，ブラウザ（Playwright）で開く。 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { build } = require('./build.cjs');

/* 単元IDを名前にふくむ追加ファイルだけを入れる正規表現（x_shiki.js・test_shiki.js・print_shiki_2.js …） */
const unitFilter = (unit) => new RegExp('(^|_)' + unit + '(_|\\.)');
/* --unit は「単元」か「単元_部分」（補習プリントの nzukei_kakudo・kiso1_k1sei など。ファイル名 x_<単元>_<部分>.js だけを入れる）。
   単元 ID に _ は入らないので，最初の _ の前が単元 ID */
const unitId = (unit) => String(unit || '').split('_')[0];

/* opts: { unit, noExtra, viewport } → { browser, page, errors, file, close() } */
async function openApp(opts) {
  opts = opts || {};
  const { chromium } = require('playwright');
  const r = build({ noExtra: !!opts.noExtra, extra: opts.unit ? unitFilter(opts.unit) : null, release: !!opts.release });
  const file = path.join(os.tmpdir(), `pm-${opts.unit || 'all'}-${process.pid}.html`);
  fs.writeFileSync(file, r.html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: opts.viewport || { width: 1500, height: 950 }, deviceScaleFactor: opts.scale || 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await page.goto('file://' + file + '?nodemo');
  await page.waitForFunction(() => typeof S !== 'undefined' && document.querySelector('#pages .page'), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
  return { browser, page, errors, file, files: r.files, close: async () => { await browser.close(); try { fs.unlinkSync(file); } catch (e) { /* noop */ } } };
}

function args(argv) {
  const a = argv.slice(2), o = { _: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) { const k = a[i].slice(2); if (i + 1 < a.length && !a[i + 1].startsWith('--')) { o[k] = a[++i]; } else o[k] = true; } else o._.push(a[i]);
  }
  return o;
}

module.exports = { openApp, unitFilter, unitId, args };
