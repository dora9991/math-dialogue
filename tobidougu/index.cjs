/* 一覧表（A4 1枚）を作る。使い方：node index.cjs <出力フォルダ> */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const out = process.argv[2] || '.';
const NOTE = require('./notes.cjs');
const list = fs.readdirSync(path.join(__dirname, 'sheets')).filter(f => f.endsWith('.cjs')).map(f => require('./sheets/' + f)).sort((a, b) => a.no - b.no);
const rows = list.map(s => `<tr><td>${s.no}</td><td class="l"><b>${s.title}</b><br><span>${s.lead}</span></td><td>${s.kind}</td><td>${s.grade}</td><td class="l">${s.prep}${NOTE[s.id] ? `<br><span>※${NOTE[s.id]}</span>` : ''}</td></tr>`).join('');
const html = `<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:7mm}body{margin:0;font-family:'Noto Sans CJK JP',sans-serif;font-size:8.2pt;line-height:1.25}
h1{font-size:13pt;margin:0 0 1.5mm}table{border-collapse:collapse;width:100%}td,th{border:0.25mm solid #555;padding:0.35mm 1.2mm;text-align:center;vertical-align:middle}th{background:#ddd}.l{text-align:left}td:nth-child(3),td:nth-child(4){white-space:nowrap;font-size:7.6pt}span{font-size:7pt;color:#333}tr{break-inside:avoid}thead{display:table-header-group}</style>
<h1>50分の飛び道具プリント　一覧（全${list.length}本）</h1><table><thead><tr><th>No</th><th>題と中身</th><th>分野</th><th>対象</th><th>準備と印刷の注意</th></tr></thead><tbody>${rows}</tbody></table>`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 740, height: 1070 } });
  await pg.setContent(html);
  await pg.pdf({ path: path.join(out, '00_一覧.pdf'), preferCSSPageSize: true, printBackground: true });
  await pg.screenshot({ path: path.join(out, 'index.png'), fullPage: true });
  console.log(list.length, 'sheets,', await pg.evaluate(() => document.body.scrollHeight), 'px');
  await br.close();
})();
