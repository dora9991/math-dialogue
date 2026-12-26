/* 50分の飛び道具プリント：共通の部品
 *
 * 1本 = sheets/<id>.cjs。次の形で module.exports する。
 *   const L = require('../lib.cjs');
 *   module.exports = {
 *     id: 'laser1', no: 1,               // no は通し番号（ファイル名の頭）
 *     title: 'レーザービーム迷路',        // ファイル名にもなる（/ は使わない）
 *     kind: 'レーザー',                   // 分野
 *     grade: '中1〜',                     // 対象
 *     prep: '鉛筆・定規',                 // 準備物
 *     lead: '鏡で曲がる光の出口を当てろ',  // 1行の売り文句
 *     student: [ '<1ページ目の中身>', '<2ページ目の中身>' ],  // A4 たて。両面1枚が基本
 *     teacher: [ '<先生用の中身>' ],      // ねらい・50分の流れ・答え・つまずきと声かけ
 *     verify() { ... 答えや解けることをプログラムで確かめ，まちがいなら throw ... }
 *   };
 * 体裁（ヘッダー・名前欄）は build.cjs が付ける。中身だけを書く。
 * 使える class：.box（囲み） .rule（ルール囲み，h3 つき） h2（ミッション見出し） .row（横並び） .col
 *   .write（書き込み欄，style="height:30mm"） table.t（罫線つきの表） .small .center .big
 */
const R = Math.PI / 180;
const f = v => +v.toFixed(2);
const svg = (w, h, inner) => `<svg width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const line = (x1, y1, x2, y2, o = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${/stroke=/.test(o) ? '' : 'stroke="#000"'} ${/stroke-width=/.test(o) ? '' : 'stroke-width="0.35"'} ${o}/>`;
const rect = (x, y, w, h, o = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${/fill=/.test(o) ? '' : 'fill="none"'} ${/stroke=/.test(o) ? '' : 'stroke="#000"'} ${/stroke-width=/.test(o) ? '' : 'stroke-width="0.35"'} ${o}/>`;
const circle = (x, y, r, o = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${/fill=/.test(o) ? '' : 'fill="none"'} ${/stroke=/.test(o) ? '' : 'stroke="#000"'} ${/stroke-width=/.test(o) ? '' : 'stroke-width="0.35"'} ${o}/>`;
const text = (x, y, s, size = 4, o = '') => `<text x="${f(x)}" y="${f(y + size * 0.35)}" font-size="${size}" ${/text-anchor=/.test(o) ? '' : 'text-anchor="middle"'} ${o}>${s}</text>`;
const poly = (pts, o = '', close = true) => `<${close ? 'polygon' : 'polyline'} points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" ${/fill=/.test(o) ? '' : 'fill="none"'} ${/stroke=/.test(o) ? '' : 'stroke="#000"'} ${/stroke-width=/.test(o) ? '' : 'stroke-width="0.35"'} stroke-linejoin="round" ${o}/>`;
const arrow = (x1, y1, x2, y2, o = '', head = 2.2) => { const a = Math.atan2(y2 - y1, x2 - x1); return line(x1, y1, x2, y2, o) + `<polygon points="${[[x2, y2], [x2 - head * Math.cos(a - 25 * R), y2 - head * Math.sin(a - 25 * R)], [x2 - head * Math.cos(a + 25 * R), y2 - head * Math.sin(a + 25 * R)]].map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="#000"/>`; };
/* 方眼。cols×rows マス，1マス cell mm。X(i), Y(j) は格子点の座標（j は下から）。 */
function grid(cols, rows, cell, { pad = 6, stroke = '#999', labels = false, dots = false } = {}) {
  const w = cols * cell + pad * 2, h = rows * cell + pad * 2, X = i => pad + i * cell, Y = j => pad + (rows - j) * cell; let body = '';
  if (dots) { for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) body += circle(X(i), Y(j), 0.55, 'fill="#000" stroke="none"'); }
  else { for (let i = 0; i <= cols; i++) body += line(X(i), Y(0), X(i), Y(rows), `stroke="${stroke}" stroke-width="0.2"`); for (let j = 0; j <= rows; j++) body += line(X(0), Y(j), X(cols), Y(j), `stroke="${stroke}" stroke-width="0.2"`); }
  if (labels) { for (let i = 0; i <= cols; i++) body += text(X(i), Y(0) + 3.2, i, 2.6); for (let j = 0; j <= rows; j++) body += text(X(0) - 3, Y(j), j, 2.6); }
  return { w, h, X, Y, body, svg: (extra = '') => svg(w, h, body + extra) };
}
/* トランプ1枚（rank: 'A','2'…'K'，suit: 's','h','d','c'）。幅 w mm */
const SUIT = { s: ['♠', '#000'], h: ['♥', '#c00'], d: ['♦', '#c00'], c: ['♣', '#000'] };
const card = (rank, suit, w = 12) => { const h = w * 1.4, [m, c] = SUIT[suit]; return svg(w, h, rect(0.3, 0.3, w - 0.6, h - 0.6, `rx="${f(w * 0.1)}" fill="#fff"`) + text(w / 2, h * 0.33, rank, w * 0.42, `fill="${c}" font-weight="bold"`) + text(w / 2, h * 0.7, m, w * 0.5, `fill="${c}"`)); };
module.exports = { R, f, svg, line, rect, circle, text, poly, arrow, grid, card, SUIT };
