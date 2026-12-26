/* 使い方：node build.cjs --out <フォルダ> [id ...]（id を省くと全部） */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2); const oi = args.indexOf('--out'); const out = oi >= 0 ? args.splice(oi, 2)[1] : null;
if (!out) { console.log('使い方：node build.cjs --out <フォルダ> [id ...]'); process.exit(1); }
const dir = path.join(__dirname, 'sheets');
const ids = args.length ? args : fs.readdirSync(dir).filter(f => f.endsWith('.cjs')).map(f => f.slice(0, -4));
const CSS = `@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Noto Sans CJK JP',sans-serif;color:#000;font-size:10.5pt;line-height:1.6}
.page{width:210mm;height:297mm;padding:9mm 11mm;break-after:page;display:flex;flex-direction:column;gap:2.5mm;overflow:hidden}.page:last-child{break-after:auto}.page>*{flex-shrink:0}
.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.8px solid #000;padding-bottom:1.5mm}.hd h1{font-size:17pt;margin:0;line-height:1.3}
.tag{display:inline-block;background:#000;color:#fff;border-radius:1mm;font-size:9pt;padding:0 2mm;margin-right:2mm}.who{font-size:9.5pt;white-space:nowrap}
h2{font-size:12pt;margin:0;padding:0.3mm 2mm;border-left:2.2mm solid #000;background:#eee}h3{font-size:10.5pt;margin:0 0 1mm}p{margin:0}ul,ol{margin:0;padding-left:6mm}
.box{border:0.35mm solid #000;border-radius:2mm;padding:2mm 3mm}.rule{border:0.6mm double #000;border-radius:2mm;padding:2mm 3.5mm;background:#fafafa}
.row{display:flex;gap:4mm;align-items:flex-start}.col{flex:1;display:flex;flex-direction:column;gap:2mm}.center{text-align:center}.small{font-size:8.8pt}.big{font-size:13pt;font-weight:bold}
.write{border:0.3mm dashed #777;border-radius:1.5mm}
table.t{border-collapse:collapse;width:100%}table.t td,table.t th{border:0.3mm solid #555;padding:0.8mm 2mm;font-size:9.5pt;text-align:center}table.t th{background:#eee}table.t td.l{text-align:left}
svg{display:block;margin:0 auto}`;
(async () => {
  fs.mkdirSync(path.join(out, 'png'), { recursive: true });
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 794, height: 1123 } }); let ng = 0;
  for (const id of ids) {
    const file = path.join(dir, id + '.cjs'); delete require.cache[require.resolve(file)];
    let S; try { S = require(file); if (S.verify) S.verify(); } catch (e) { console.log(`✗ ${id}: ${e.stack.split('\n').slice(0, 3).join(' / ')}`); ng++; continue; }
    const base = `${String(S.no).padStart(2, '0')}_${S.title}`;
    for (const [role, pages, name] of [['s', S.student, base], ['t', S.teacher, base + '_先生用']]) {
      const html = pages.map((body, i) => `<div class="page"><div class="hd"><h1><span class="tag">${S.kind}</span>${S.title}${role === 't' ? '　先生用' : ''}</h1><div class="who">${role === 's' ? (i === 0 ? `${S.grade}　　年　組　番　名前（　　　　　　　）` : `${i + 1}／${pages.length}`) : `対象 ${S.grade}　準備 ${S.prep}`}</div></div>${body}</div>`).join('');
      await pg.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`);
      const over = await pg.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => { const r = p.getBoundingClientRect(); let worst = 0; for (const e of p.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width) worst = Math.max(worst, q.bottom - (r.bottom - 20), q.right - r.right + 20); } return worst > 3 ? `p${i + 1}:${Math.round(worst)}px` : null; }).filter(Boolean));
      if (over.length) { console.log(`⚠ ${id} ${role}: はみ出し ${over.join(' ')}`); ng++; }
      await pg.pdf({ path: path.join(out, name + '.pdf'), preferCSSPageSize: true, printBackground: true });
      let k = 0; for (const el of await pg.$$('.page')) await el.screenshot({ path: path.join(out, 'png', `${id}_${role}${++k}.png`) });
    }
    console.log(`✓ ${base}（生徒 ${S.student.length}p・先生 ${S.teacher.length}p）`);
  }
  await br.close(); if (ng) process.exitCode = 1;
})();
