// ホームの「学推対策 模擬テスト」の帯（B2・I2・高校）の 確認。公開用の木に 新しい bundle を かさねて 出す ためしの サーバー（docs/kotsu-gakusui/README.md の 手順）を PORT=8872 で 立てて 走らせる。
process.env.PORT = '8872';
const L = require('../time/t_lib.cjs');
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (i !== undefined ? '  ' + JSON.stringify(i) : '')); if (!c) fail++; };
(async () => { const b = await L.launch();
  for (const [name, grade] of [['中1（B2）', 'J1'], ['小3（I2）', 'E3'], ['高1', 'H1']]) {
    const p = await L.open(b, { state: { profile: { name: 'テスト', grade, goal: { tier: 'std', track: '', uni: '' } } }, clock: false });
    await p.waitForTimeout(800);
    const bn = await p.evaluate(() => { const a = document.querySelector('a.gakusui-bn'); return a ? { href: a.getAttribute('href'), txt: a.innerText.replace(/\s+/g, ' ') } : null; });
    const old = await p.evaluate(() => !!document.querySelector('a.ganbari-bn') || document.body.innerText.includes('期末テスト対策'));
    ok(`${name}：学推対策の 帯が 出る・期末テストの 帯は 出ない`, !!bn && /学推対策 模擬テスト/.test(bn.txt) && bn.href === '/math-dialogue/suii/mogi.html' && !old, { bn, old });
    ok(`${name}：エラーなし`, p.__errs.length === 0, p.__errs.slice(0, 3));
    if (name.startsWith('中1')) { await p.screenshot({ path: process.argv[2] + '/home-j1.png' }); await p.click('a.gakusui-bn'); await p.waitForTimeout(1200); ok('帯を おすと 模擬テストの ページが ひらく', /suii\/mogi\.html/.test(p.url()) && (await p.evaluate(() => document.body.innerText.includes('通しの模擬テスト')))); }
    await p.context().close();
  }
  await b.close(); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); })();
