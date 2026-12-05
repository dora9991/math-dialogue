// 使い方: node suii/tools/check_gaku.cjs <セットID…> [--shots <出力先>] [--q]
//  学推の 類題データ（suii/gaku/<ID>.js）の 検査：形（決めごと）・数式の エラー・正解が 判定を とおるか・図（SVG）の 形。
//  --shots で、確認ページ（preview.html）の 写真を 大問ごとに とる（--q で 正解を かくした 写真）。
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2); const si = args.indexOf('--shots'); const shots = si >= 0 ? args[si + 1] : null; const hide = args.includes('--q');
const ids = args.filter((a, i) => !a.startsWith('--') && (si < 0 || i !== si + 1));
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const KINDS = ['num', 'expr', 'choice', 'prime', 'ratio', 'point', 'list'];
function shape(set) {   // 決めごとの 検査（AUTHOR.md の 2）
  const e = [];
  if (!set.id || !set.title || !Array.isArray(set.sections)) e.push('id・title・sections が いる');
  const nos = (set.sections || []).map(s => s.no).join(',');
  if (nos !== '1,2,3,4,5') e.push('大問は 1〜5 の 5つ（いまは ' + nos + '）');
  (set.sections || []).forEach(s => {
    if (typeof s.lead !== 'string') e.push(`[${s.no}] lead が ない`);
    (s.qs || []).forEach(q => {
      const w = `[${s.no}]${q.no}`;
      if (!q.no || typeof q.text !== 'string') e.push(w + ' no・text が いる');
      if (!(q.pts > 0)) e.push(w + ' pts（配点）が ない');
      if (!q.expl) e.push(w + ' expl（解説）が ない');
      if (q.proc && !q.model) e.push(w + ' 過程の 問題に model（解答例）が ない');
      if (!q.ans) { e.push(w + ' ans が ない'); return; }
      const parts = q.ans.kind === 'multi' ? q.ans.parts : [q.ans];
      if (q.ans.kind === 'multi' && !(parts && parts.length)) e.push(w + ' multi に parts が ない');
      (parts || []).forEach((p, i) => {
        const wp = w + (q.ans.kind === 'multi' ? `(${p.label || i})` : '');
        if (!KINDS.includes(p.kind)) e.push(wp + ' kind は num・expr・choice・prime・ratio・point・list');
        if (p.kind === 'choice' && !(Array.isArray(p.options) && Number.isInteger(p.correct) && p.correct >= 0 && p.correct < p.options.length)) e.push(wp + ' choice は options と correct（0から）');
        if (p.kind !== 'choice' && (p.value === undefined || p.value === '')) e.push(wp + ' value（正解）が ない');
        if (p.kind === 'expr' && !(Array.isArray(p.vars) && p.vars.length)) e.push(wp + ' expr は vars（使う文字）が いる');
        if (q.ans.kind === 'multi' && !p.label) e.push(wp + ' multi の 各部分に label（ア・(1) など）が いる');
      });
    });
  });
  const n = k => ((set.sections || []).find(s => s.no === k) || { qs: [] }).qs.length;
  if (n(1) !== 10) e.push('[1] は 問1〜問10（いまは ' + n(1) + '）');
  if (n(2) !== 5) e.push('[2] は 問1・問2・問3・問4(1)・問4(2) の 5つ（いまは ' + n(2) + '）');
  [3, 4, 5].forEach(k => { if (n(k) !== 3) e.push(`[${k}] は 問1〜問3（いまは ${n(k)}）`); });
  return e;
}
(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port; const b = await chromium.launch(); let bad = 0;
  for (const id of ids) {
    const ctx = await b.newContext({ viewport: { width: 900, height: 1200 } }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.goto(`http://127.0.0.1:${port}/suii/gaku/preview.html?set=${id}${hide ? '&q=1' : ''}`); await p.waitForFunction(() => window.GAKU_DONE, null, { timeout: 15000 }).catch(() => errs.push('読みこみが おわらない'));
    const r = await p.evaluate(() => {
      const set = (window.GAKU && GAKU.sets[0]) || null; const svg = [];
      document.querySelectorAll('.fig').forEach((f, i) => { const s = f.querySelector('svg'); if (!s) { svg.push('図 ' + (i + 1) + ': svg が ない'); return; } const bb = s.getBoundingClientRect(); if (bb.width < 80 || bb.height < 60) svg.push('図 ' + (i + 1) + ': 小さすぎる ' + Math.round(bb.width) + '×' + Math.round(bb.height)); if (!s.getAttribute('viewBox')) svg.push('図 ' + (i + 1) + ': viewBox が ない'); });
      return { set, errors: (window.GAKU && GAKU.errors) || [], svg, h: document.body.scrollHeight };
    });
    const e = [...errs, ...r.errors, ...r.svg, ...(r.set ? shape(r.set) : ['データが 読めない'])];
    console.log((e.length ? 'NG  ' : 'OK  ') + id + (r.set ? `  ${r.set.title}  配点 ${r.set.sections.reduce((t, s) => t + s.qs.reduce((u, q) => u + (q.pts || 0), 0), 0)}（①② と ③④⑤の 各大問）` : ''));
    e.forEach(x => console.log('    ' + x)); if (e.length) bad++;
    if (shots && r.set) {
      fs.mkdirSync(shots, { recursive: true });
      const secs = await p.$$('section.dai');
      for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.join(shots, `${id}-${i + 1}${hide ? 'q' : ''}.png`) });
      console.log('    写真: ' + secs.length + ' 枚 → ' + shots);
    }
    await ctx.close();
  }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
