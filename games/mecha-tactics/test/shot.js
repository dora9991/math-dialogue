// 画面の見た目を画像で確かめる（要Playwright）:  node test/shot.js [出力フォルダ]
// タイトル → ガチャ → 格納庫 → 編成 → マップえらび → 対戦開始 までを、パソコン（横長）とスマホ（たて・横）で撮る
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, '..', 'dist', 'shots');
const PAGE = 'file://' + path.join(__dirname, '..', '..', '..', 'public', 'mecha-tactics', 'index.html');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  let errors = 0;
  for (const [name, vp] of [['pc', { width: 1280, height: 760 }], ['phone', { width: 390, height: 760 }], ['phone-wide', { width: 760, height: 360 }]]) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1, hasTouch: name !== 'pc' });
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) { errors++; console.log('  console error [' + name + ']: ' + m.text()); } });
    page.on('pageerror', (e) => { errors++; console.log('  page error [' + name + ']: ' + e.message); });
    await page.goto(PAGE);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, name + '-1-title.png') });
    // ガチャ（毎回同じ結果になるよう、乱数の種を決める）と格納庫
    await page.evaluate(() => { Snd.on = false; G.rng = makeRng(2026); });
    await page.click('[data-act="gacha"]');
    await page.click('[data-act="pull"][data-n="10"]');
    await page.waitForTimeout(1700);
    await page.screenshot({ path: path.join(OUT, name + '-0-gacha.png') });
    await page.click('[data-act="toTitle"]');
    await page.click('[data-act="hangar"]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, name + '-0-hangar.png') });
    await page.click('[data-act="unitInfo"][data-id="halberd"]');
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, name + '-0-card.png') });
    await page.click('[data-act="cardBack"]');
    await page.click('[data-act="toTitle"]');
    // ここから先は、全機体を持っている状態で撮る
    await page.evaluate(() => { for (const d of UNIT_DEFS) G.save.owned[d.id] = 1; G.setup.teams = [[], []]; });
    await page.click('[data-act="start"][data-mode="cpu"]');
    for (const id of ['blazer', 'longbow', 'sylph']) await page.click(`[data-act="toggleUnit"][data-id="${id}"]`);
    await page.screenshot({ path: path.join(OUT, name + '-2-team.png') });
    await page.click('[data-act="teamOk"]');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name + '-3-map.png') });
    await page.click('[data-act="map"][data-id="river"]');
    await page.waitForTimeout(1800);
    await page.screenshot({ path: path.join(OUT, name + '-4-battle.png') });
    // 左上をタップ → 自軍の一覧。そこから1機えらんで、移動範囲とリングを見る
    await page.click('#turnInfo');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name + '-5-squad.png') });
    await page.click('[data-act="pick"]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, name + '-5-select.png') });
    await page.click('#btnDanger');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, name + '-6-danger.png') });
    await page.close();
  }
  await browser.close();
  console.log(errors ? errors + ' 件のエラー' : 'エラーなし → ' + OUT);
  process.exit(errors ? 1 : 0);
})();
