/* 作るときにエラーになる問題を探す： node failscan.cjs [n] [unit]   （print-maker の中で実行） */
const path = require('path');
const { openApp } = require(path.resolve('tools/lib.cjs'));
const N = Number(process.argv[2] || 300), UNIT = process.argv[3] || '';
(async () => {
  const app = await openApp({ unit: '', release: true });
  const out = await app.page.evaluate(({ N, UNIT }) => {
    const rows = [];
    TPL.forEach((t) => {
      if (UNIT && t.unit !== UNIT) return;
      let bad = 0, msg = '';
      for (let s = 1; s <= N; s++) {
        try { if (t.kind === 'block') genBlock(t, s * 7919 + 13); else genItem(t, s * 7919 + 13); }
        catch (e) { bad++; msg = String(e && e.message || e).slice(0, 70); }
      }
      if (bad) rows.push(`${t.id}：${bad}/${N}　${msg}`);
    });
    return rows;
  }, { N, UNIT });
  console.log(out.length ? out.join('\n') : 'エラーなし');
  await app.close();
})().catch((e) => { console.error(e); process.exit(1); });
