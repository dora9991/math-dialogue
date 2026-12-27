/* 一筆書きと橋の探検 */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 図（点 V と道 E）。道は直線，または円の弧 {arc:[cx,cy,r,a0,a1]}（角は度，時計回りに a0→a1） ───── */
const P2 = (cx, cy, r, deg) => [cx + r * Math.cos(deg * L.R), cy + r * Math.sin(deg * L.R)];

function fig(V, E) { return { V, E: E.map(e => Array.isArray(e) ? { a: e[0], b: e[1] } : e) }; }
const split = s => s.split(' ').map(w => [w[0], w[1]]);

const FIGS = [];
/* ア：四角と2本の対角線 */
FIGS.push(['ア', fig({ A: [5, 5], B: [35, 5], C: [35, 35], D: [5, 35], O: [20, 20] }, split('AB BC CD DA AO OC BO OD'))]);
/* イ：屋根のある封筒 */
FIGS.push(['イ', fig({ D: [6, 17], C: [34, 17], B: [34, 37], A: [6, 37], T: [20, 3], O: [20, 27] }, split('DC CB BA AD AO OC BO OD DT TC'))]);
/* ウ：3つの輪（交わる点が6つ） */
(() => {
  const C = [[20, 14], [14.2, 24], [25.8, 24]], r = 10.5, pts = [], on = [[], [], []];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const [x1, y1] = C[i], [x2, y2] = C[j], d = Math.hypot(x2 - x1, y2 - y1), h = Math.sqrt(r * r - d * d / 4), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    for (const s of [1, -1]) { const k = 'abcdefgh'[pts.length]; const p = [mx - uy * h * s, my + ux * h * s]; pts.push([k, p]); on[i].push(k); on[j].push(k); }
  }
  const V = Object.fromEntries(pts), E = [];
  C.forEach(([cx, cy], i) => {
    const ang = k => ((Math.atan2(V[k][1] - cy, V[k][0] - cx) / L.R) + 360) % 360, ks = on[i].slice().sort((a, b) => ang(a) - ang(b));
    ks.forEach((k, n) => { const m = ks[(n + 1) % ks.length]; let a1 = ang(m); if (a1 <= ang(k)) a1 += 360; E.push({ a: k, b: m, arc: [cx, cy, r, ang(k), a1] }); });
  });
  FIGS.push(['ウ', { V, E }]);
})();
/* エ：田の字 */
const gridFig = (w, h, x0, y0, step) => {
  const V = {}, E = [], n = (x, y) => 'ABCDEFGHIJKL'[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) V[n(x, y)] = [x0 + x * step, y0 + y * step];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (x + 1 < w) E.push({ a: n(x, y), b: n(x + 1, y) }); if (y + 1 < h) E.push({ a: n(x, y), b: n(x, y + 1) }); }
  return { V, E };
};
FIGS.push(['エ', gridFig(3, 3, 6, 6, 14)]);
/* オ：日の字 */
const NICHI = fig({ A: [10, 4], B: [30, 4], C: [10, 20], D: [30, 20], E: [10, 36], F: [30, 36] }, split('AB AC CE EF FD DB CD'));
FIGS.push(['オ', NICHI]);
/* カ：丸と十字 */
FIGS.push(['カ', (() => {
  const V = { N: [20, 4], E: [36, 20], S: [20, 36], W: [4, 20], O: [20, 20] };
  const arc = (a, b, a0, a1) => ({ a, b, arc: [20, 20, 16, a0, a1] });
  return { V, E: [arc('E', 'S', 0, 90), arc('S', 'W', 90, 180), arc('W', 'N', 180, 270), arc('N', 'E', 270, 360), ...fig({}, split('NO OS WO OE')).E] };
})()]);
/* キ：四角の中にひし形 */
FIGS.push(['キ', fig({ A: [5, 5], p: [20, 5], B: [35, 5], q: [35, 20], C: [35, 35], r: [20, 35], D: [5, 35], s: [5, 20] }, split('Ap pB Bq qC Cr rD Ds sA pq qr rs sp'))]);
/* ク：五角形と対角線 */
FIGS.push(['ク', (() => {
  const P = [0, 1, 2, 3, 4].map(i => P2(20, 21.5, 18, -90 + 72 * i));
  const inter = (a, b, c, d) => { const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / ((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const V = {}; P.forEach((p, i) => V['ABCDE'[i]] = p);
  /* 内側の五角形の点 Q[i]：対角線 (i,i+2) と (i+1,i+4) の交点 */
  const Q = [0, 1, 2, 3, 4].map(i => inter(P[i], P[(i + 2) % 5], P[(i + 1) % 5], P[(i + 4) % 5]));
  Q.forEach((p, i) => V['abcde'[i]] = p);
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  const E = [0, 1, 2, 3, 4].map(i => ({ a: 'ABCDE'[i], b: 'ABCDE'[(i + 1) % 5] }));
  for (let i = 0; i < 5; i++) {
    const a = P[i], b = P[(i + 2) % 5];
    const onIt = Q.map((q, k) => [k, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]))]).filter(([, t, c]) => c < 1e-6 && t > 0 && t < 1).sort((x, y) => x[1] - y[1]);
    const chain = ['ABCDE'[i], ...onIt.map(([k]) => 'abcde'[k]), 'ABCDE'[(i + 2) % 5]];
    for (let k = 0; k + 1 < chain.length; k++) E.push({ a: chain[k], b: chain[k + 1] });
  }
  return { V, E };
})()]);

/* ───── グラフの道具 ───── */
const degrees = g => { const d = {}; Object.keys(g.V).forEach(k => d[k] = 0); g.E.forEach(e => { d[e.a]++; d[e.b]++; }); return d; };
const oddList = g => Object.entries(degrees(g)).filter(([, v]) => v % 2).map(([k]) => k);
const connected = g => { const keys = Object.keys(g.V), seen = new Set([keys[0]]), st = [keys[0]]; while (st.length) { const x = st.pop(); g.E.forEach(e => { for (const [u, v] of [[e.a, e.b], [e.b, e.a]]) if (u === x && !seen.has(v)) { seen.add(v); st.push(v); } }); } return seen.size === keys.length; };
/* 一筆書きの順番（道の番号と向き）。かけなければ null */
function trail(g, start) {
  const odd = oddList(g); if (!connected(g) || (odd.length !== 0 && odd.length !== 2)) return null;
  const s = start ?? (odd.length ? odd[0] : Object.keys(g.V)[0]);
  const used = new Set(), order = [];
  const go = v => { for (let i = 0; i < g.E.length; i++) { if (used.has(i)) continue; const e = g.E[i]; if (e.a !== v && e.b !== v) continue; used.add(i); const u = e.a === v ? e.b : e.a; go(u); order.push({ i, from: v, to: u }); } };
  go(s); order.reverse();
  if (order.length !== g.E.length) return null;
  for (let k = 0; k + 1 < order.length; k++) if (order[k].to !== order[k + 1].from) return null;
  return order;
}
/* 全ての道を通るのに必要な筆の回数（全探索） */
function strokes(g) {
  const n = g.E.length, memo = new Map(), vi = Object.fromEntries(Object.keys(g.V).map((k, i) => [k, i]));
  const best = (mask, v) => { /* v にいる状態で，残りの道を通るのに「追加で」必要な筆の数 */
    if (mask === (1 << n) - 1) return 0; const key = mask * 16 + vi[v]; if (memo.has(key)) return memo.get(key);
    let r = 99, stuck = true;
    g.E.forEach((e, i) => { if (mask >> i & 1) return; if (e.a !== v && e.b !== v) return; stuck = false; r = Math.min(r, best(mask | 1 << i, e.a === v ? e.b : e.a)); });
    if (stuck || r > 0) g.E.forEach((e, i) => { if (mask >> i & 1) return; r = Math.min(r, 1 + best(mask | 1 << i, e.b), 1 + best(mask | 1 << i, e.a)); });
    memo.set(key, r); return r;
  };
  return Math.min(...g.E.map((e, i) => 1 + Math.min(best(1 << i, e.b), best(1 << i, e.a))));
}

/* ───── 図をかく ───── */
const arcPath = (cx, cy, r, a0, a1, k) => { const p = P2(cx, cy, r, a0), q = P2(cx, cy, r, a1); return `M${f(p[0] * k)} ${f(p[1] * k)} A${f(r * k)} ${f(r * k)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(q[0] * k)} ${f(q[1] * k)}`; };
const midOf = (g, e) => { if (e.arc) { const [cx, cy, r, a0, a1] = e.arc; return P2(cx, cy, r, (a0 + a1) / 2); } return [(g.V[e.a][0] + g.V[e.b][0]) / 2, (g.V[e.a][1] + g.V[e.b][1]) / 2]; };
function draw(g, { size = 40, width = 40, order = null, labels = null, k = size / width, pad = 1.5 } = {}) {
  let s = '';
  for (const e of g.E) {
    if (e.arc) { const [cx, cy, r, a0, a1] = e.arc; s += `<path d="${arcPath(cx, cy, r, a0, a1, k)}" fill="none" stroke="#000" stroke-width="0.55"/>`; }
    else s += line(g.V[e.a][0] * k, g.V[e.a][1] * k, g.V[e.b][0] * k, g.V[e.b][1] * k, 'stroke-width="0.55"');
  }
  for (const [name, [x, y]] of Object.entries(g.V)) s += circle(x * k, y * k, 1.15, 'fill="#000" stroke="none"');
  if (labels) for (const [name, t] of Object.entries(labels)) { const [x, y] = g.V[name]; s += text(x * k + t[0], y * k + t[1], name, 3.6, 'font-weight="bold"'); }
  if (order) {
    order.forEach((o, n) => { const [x, y] = midOf(g, g.E[o.i]); s += circle(x * k, y * k, 2.05, 'fill="#fff" stroke="#000" stroke-width="0.25"') + text(x * k, y * k, n + 1, 2.6); });
    const st = g.V[order[0].from]; s += circle(st[0] * k, st[1] * k, 2.3, 'fill="none" stroke="#000" stroke-width="0.6"');
  }
  return `<svg width="${size + pad * 2}mm" height="${size + pad * 2}mm" viewBox="${-pad} ${-pad} ${size + pad * 2} ${size + pad * 2}">${s}</svg>`;
}

/* ───── 橋の町 ───── */
/* 陸：rect = [x,y,w,h]，島：ell = [cx,cy,rx,ry]。橋は [陸,陸,始点,終点] */
const BANK = { N: { name: '北の岸', rect: [0, 0, 60, 11] }, S: { name: '南の岸', rect: [0, 55, 60, 11] } };
const TOWNS = [
  { name: 'かえで町', land: { ...BANK, A: { name: '中の島', ell: [34, 33, 17, 9] } },
    br: [['N', 'A', [27, 8], [27, 27]], ['N', 'A', [42, 8], [42, 27]], ['A', 'S', [27, 39], [27, 58]], ['A', 'S', [42, 39], [42, 58]], ['N', 'S', [8, 8], [8, 58]]] },
  { name: 'みなと町', land: { ...BANK, A: { name: '島A', ell: [20, 33, 10, 9] }, B: { name: '島B', ell: [46, 33, 10, 9] } },
    br: [['N', 'A', [20, 8], [20, 28]], ['N', 'B', [46, 8], [46, 28]], ['A', 'B', [27, 33], [39, 33]], ['A', 'S', [20, 38], [20, 58]], ['B', 'S', [46, 38], [46, 58]], ['N', 'S', [4, 8], [4, 58]]] },
  { name: 'ほたる町', land: { ...BANK, A: { name: '島A', ell: [10, 33, 7.5, 9] }, C: { name: '島C', ell: [31, 33, 8, 10] }, B: { name: '島B', ell: [51, 33, 7.5, 9] } },
    br: [['N', 'A', [10, 8], [10, 28]], ['A', 'S', [7, 38], [7, 58]], ['A', 'S', [13, 38], [13, 58]], ['A', 'C', [15, 33], [26, 33]], ['N', 'C', [31, 8], [31, 27]], ['C', 'S', [31, 39], [31, 58]], ['C', 'B', [36, 28.8], [46, 28.8]], ['C', 'B', [36, 37.8], [46, 37.8]], ['B', 'S', [51, 38], [51, 58]]] },
];
const townGraph = (T, extra = []) => ({ V: Object.fromEntries(Object.keys(T.land).map(k => [k, [0, 0]])), E: [...T.br, ...extra].map(([a, b]) => ({ a, b })) });
/* 足す橋（先生用の解答例） */
const ADD2 = ['N', 'A', [15, 8], [15, 28]];
const ADD3 = ['C', 'B', [36, 33.3], [46, 33.3]];
function townSvg(T, { extra = [], order = null, k = 1, home = null } = {}) {
  let s = rect(0, 0, 60, 66, 'fill="#bbb" stroke="#000" stroke-width="0.3"');
  for (const [key, l] of Object.entries(T.land)) {
    if (l.rect) s += rect(...l.rect, 'fill="#fff" stroke-width="0.4"');
    else s += `<ellipse cx="${l.ell[0]}" cy="${l.ell[1]}" rx="${l.ell[2]}" ry="${l.ell[3]}" fill="#fff" stroke="#000" stroke-width="0.4"/>`;
  }
  const bridges = [...T.br, ...extra];
  bridges.forEach(([, , p, q], i) => {
    const added = i >= T.br.length;
    s += line(p[0], p[1], q[0], q[1], 'stroke="#000" stroke-width="3.6"') + line(p[0], p[1], q[0], q[1], `stroke="#fff" stroke-width="2.6"`);
    if (added) s += line(p[0], p[1], q[0], q[1], 'stroke="#000" stroke-width="0.7" stroke-dasharray="1.4 1"');
  });
  for (const [key, l] of Object.entries(T.land)) {
    const [x, y] = l.rect ? [l.rect[0] + 52, l.rect[1] + 5.5] : [l.ell[0], l.ell[1]];
    s += text(x, y, l.name, key === 'N' || key === 'S' ? 3.6 : 3.4, 'font-weight="bold"');
  }
  if (order) order.forEach((o, n) => { const [, , p, q] = bridges[o.i]; const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; s += circle(x, y, 2.2, 'fill="#fff" stroke="#000" stroke-width="0.35"') + text(x, y, n + 1, 2.8, 'font-weight="bold"'); });
  return `<svg width="${60 * k}mm" height="${66 * k}mm" viewBox="-0.3 -0.3 60.6 66.6">${s}</svg>`;
}

/* ───── 対戦の盤 ───── */
const XBOARD = FIGS[0][1], TABOARD = gridFig(3, 3, 6, 6, 14);
const GAMES = [
  ['① 日の盤', NICHI, { A: [-3, -1], B: [3, -1], C: [-3.4, 0], D: [3.4, 0], E: [-3, 1], F: [3, 1] }],
  ['② バツの盤', XBOARD, { A: [-2.6, -1.5], B: [2.6, -1.5], C: [2.6, 1.5], D: [-2.6, 1.5], O: [0, 3.8] }],
  ['③ 田の盤', TABOARD, { A: [-2.6, -1.5], B: [0, -3.2], C: [2.6, -1.5], D: [-3, 0], E: [2.2, -2.4], F: [3, 0], G: [-2.6, 1.5], H: [0, 3.4], I: [2.6, 1.5] }],
];
/* 勝ち負けの全探索：v にいて，mask の道は使用ずみ。次に動く人が勝てるか */
function solver(g) {
  const memo = new Map(), moves = (v, mask) => g.E.map((e, i) => (mask >> i & 1) ? null : e.a === v ? [i, e.b] : e.b === v ? [i, e.a] : null).filter(Boolean);
  const win = (v, mask) => { const key = mask + ':' + v; if (memo.has(key)) return memo.get(key); const r = moves(v, mask).some(([i, u]) => !win(u, mask | 1 << i)); memo.set(key, r); return r; };
  const firstWins = () => Object.keys(g.V).flatMap(s => moves(s, 0).filter(([i, u]) => !win(u, 1 << i)).map(([i, u]) => [s, u]));
  return { win, moves, firstWins };
}
const stepsAfter = (g, seq) => { let mask = 0; for (let k = 0; k + 1 < seq.length; k++) { const i = g.E.findIndex((e, n) => !(mask >> n & 1) && ((e.a === seq[k] && e.b === seq[k + 1]) || (e.b === seq[k] && e.a === seq[k + 1]))); if (i < 0) return null; mask |= 1 << i; } return mask; };
/* 先手が seq の形で勝つ手順（日の盤・バツの盤の解説用） */
const LINES1 = ['ACDFEC', 'ACEFDC'];
const LINES2 = ['OABOCB', 'OABODA', 'OADOCD', 'OADOBA'];
/* 田の盤：先手の最初の手（形のちがう4種類）に対する後手の勝つ手 */
const OPEN3 = [['A', 'B', '角→辺のまん中'], ['B', 'A', '辺のまん中→角'], ['B', 'E', '辺のまん中→中心'], ['E', 'B', '中心→辺のまん中']];

/* ───── 生徒用 ───── */
const ex = NICHI, exOrder = trail(ex, 'C');
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm;font-size:10pt">
<p>● <b>一筆書き</b>＝鉛筆を紙からはなさないで，<b>どの道も1回だけ</b>通って，図をぜんぶかく。</p>
<p>● 道＝●から●までの線。<b>●の点は何回通ってもよい</b>。同じ道は2回通れない。</p>
<p>● 右の例は，◯の点から出て，①②③…の順にたどるとかける。</p></div>
<div style="flex:none">${draw(ex, { size: 27, order: exOrder })}</div></div></div>
<h2>ミッション1　一筆書きできる？　指でたどって，できたら○，できそうにないなら×</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm 1mm">${FIGS.map(([n, g]) => `<div style="text-align:center;line-height:1.5"><div style="font-weight:bold">${n}　<span style="font-weight:normal">（ ○ ・ × ）</span></div>${draw(g, { size: 35 })}<div style="font-size:9pt">奇数の点（　　）こ</div></div>`).join('')}</div>
<h2>ミッション2　できる・できないの秘密をあばけ</h2>
<p>各図の●に，そこから出ている<b>道の本数</b>を書こう。本数が奇数（1，3，5…）の●を「<b>奇数の点</b>」という。上の「奇数の点（　）こ」をうめて，まとめよう。</p>
<table class="t"><tr><th style="width:34mm">奇数の点の数</th><th>一筆書きは？（できる・できない）</th><th>どこから始めて，どこで終わる？</th></tr>
<tr><th>0こ</th><td style="height:7.6mm"></td><td></td></tr><tr><th>2こ</th><td style="height:7.6mm"></td><td></td></tr><tr><th>4こ以上</th><td style="height:7.6mm"></td><td></td></tr></table>
<h2>ミッション3　なぜそうなる？（　）をうめよう</h2>
<div class="box" style="line-height:1.95">途中の●を1回通ると，入る道と出る道で（　　）本の道を使う。だから途中の●の本数は（　偶数 ・ 奇数　）。<br>
奇数の点になれるのは，（　　　　　　　　）と（　　　　　　　　）だけ。だから奇数の点が（　　）こより多いと，かけない。<br>
<span class="small"><b>挑戦</b>：奇数の点が1こだけ，3こだけの図はつくれる？（ヒント：全部の点の本数をたすと，道の数の何倍？）</span><br>（　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　）</div>`;

const designGrid = () => { let s = ''; for (let x = 0; x <= 7; x++) for (let y = 0; y <= 3; y++) s += circle(3 + x * 9, 3 + y * 9, 0.7, 'fill="#000" stroke="none"'); return svg(69, 33, s); };
const gameRow = ([name, g, lab]) => `<div class="row" style="align-items:center;justify-content:space-between;gap:2mm"><div style="width:22mm;font-weight:bold;font-size:10pt">${name}</div>${[1, 2, 3].map(k => `<div style="text-align:center">${draw(g, { size: 23, labels: lab, pad: 3.5 })}</div>`).join('')}<div style="width:42mm;font-size:9pt;line-height:2">勝ったのは<br>1戦目（先手・後手）<br>2戦目（先手・後手）<br>3戦目（先手・後手）</div></div>`;
const p2 = `
<h2>ミッション4　橋の町：どの橋も1回ずつ渡れる？（灰色は川）</h2>
<div class="row" style="justify-content:space-between">${TOWNS.map((T, i) => `<div style="text-align:center;line-height:1.45;font-size:9.5pt;width:61mm"><b>${i + 1}. ${T.name}</b>（橋 ${T.br.length}本）${townSvg(T, { k: 0.9 })}${i === 0 ? '渡れる？（○・×）<br>出発は（　　　）<br>ゴールは（　　　）' : i === 1 ? '渡れる？（○・×）<br>×なら，<b>橋を1本</b>かきたして<br>渡れるようにしよう' : '渡れる？（○・×）<br>島Cから出て，<b>島Cに帰りたい</b>。<br>橋を何本，どこにかきたす？（　　　）'}</div>`).join('')}</div>
<h2>ミッション5　対戦「道うばい」（2人）</h2>
<p class="small">① 先手は好きな●を選び，そこから道を1本なぞる。② 後手は，<b>線が止まった●</b>から，まだ使っていない道を1本なぞる。③ 交代でつづけ，<b>自分の番で，なぞれる道がない人の負け</b>。1回ごとに先手を交代。必勝法を見つけよう！</p>
${GAMES.map(gameRow).join('')}
<div class="box small" style="line-height:2.3;min-height:14mm">見つけた必勝法（どの盤？　先手か後手か？　どう打つ？）：</div>
<h2>ミッション6　むずかしそうで，じつはかける一筆書きをつくれ</h2>
<div class="row" style="align-items:center">${designGrid()}<div class="col small" style="gap:1mm"><p>・点を線で結んで，ひとつながりの図をつくる。<b>奇数の点がちょうど2こ</b>か0こならかける。<br>・相手に解かせる。1分以内に解けたら相手の勝ち。解けなければ自分の勝ち（かく順を見せられないと負け）。</p><p>ふり返り：（　　　　　　　　　　　　　　　　　　　　　　）</p></div></div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', 'ルールと例。「1回だけ通る」「●は何回でも」を確認。'],
  ['4〜14分', 'ミッション1（指でたどる→鉛筆）。クラスで○×の予想を出し合う。'],
  ['14〜24分', 'ミッション2・3。本数を書く→表にまとめる→理由の穴うめ。'],
  ['24〜32分', 'ミッション4（橋の町）。橋を道，陸を●と見る，が大事なアイデア。'],
  ['32〜44分', 'ミッション5 対戦。まず①で2〜3回，次に②・③。'],
  ['44〜50分', 'ミッション6の作品を交換。必勝法の発表と，ふり返り1行。'],
];
const oddText = g => oddList(g).length;
const t1 = () => `
<div class="box"><b>ねらい</b>：図を「点と道」にして考える。奇数の点の数（0こ・2こ・それ以上）で一筆書きができるか決まる，という<b>きまり</b>を見つけ，理由を説明する。偶数・奇数の性質を使う。<br>
<b>準備</b>：プリント（両面1枚），鉛筆。まちがえたら消せるように。橋の町は指や爪楊枝でたどってもよい。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1・2の答え（○の図は，太丸から番号順にたどる例）</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1mm">${FIGS.map(([n, g]) => { const o = trail(g), k = oddText(g); return `<div style="text-align:center;line-height:1.4"><b>${n} ${o ? '○' : '×'}</b><span class="small">（奇数の点 ${k}こ）</span>${draw(g, { size: 42, order: o })}</div>`; }).join('')}</div>
<table class="t"><tr><th style="width:30mm">奇数の点の数</th><th>一筆書き</th><th>始めと終わり</th></tr>
<tr><th>0こ</th><td>できる</td><td>どの●から始めてもよい。始めた点で終わる。</td></tr><tr><th>2こ</th><td>できる</td><td>奇数の点の1つから始めて，もう1つで終わる。</td></tr><tr><th>4こ以上</th><td>できない</td><td>（一番少なくても，奇数の点÷2 回の筆が必要）</td></tr></table>`;

const t2 = () => {
  const o1 = trail(townGraph(TOWNS[0]), 'N'), o2 = trail(townGraph(TOWNS[1], [ADD2])), o3 = trail(townGraph(TOWNS[2], [ADD3]), 'C');
  const X = solver(XBOARD), D = solver(NICHI), T = solver(TABOARD);
  return `
<h2>ミッション3の答え</h2>
<p><b>2</b>本／<b>偶数</b>／<b>始めの点</b>と<b>終わりの点</b>／<b>2</b>こ。<br><span class="small">挑戦：つくれない。本数を全部たすと道の数の2倍（偶数）になるので，奇数の点は必ず偶数こ。</span></p>
<h2>ミッション4の答え（番号は渡る順の例。点線の橋がかきたす橋）</h2>
<div class="row" style="justify-content:space-between;font-size:9pt;line-height:1.4">
<div style="text-align:center;width:61mm">${townSvg(TOWNS[0], { order: o1 })}<b>○</b>（奇数の点は北の岸と南の岸）。一方から出てもう一方で終わる。</div>
<div style="text-align:center;width:61mm">${townSvg(TOWNS[1], { extra: [ADD2], order: o2 })}<b>×</b>（4つの陸が全部3本＝奇数の点4こ）。どの2つの陸の間でも，橋を<b>1本</b>足せば渡れる。</div>
<div style="text-align:center;width:61mm">${townSvg(TOWNS[2], { extra: [ADD3], order: o3 })}<b>渡れる</b>が，帰れない（奇数の点は島BとC）。<b>BとCの間に1本</b>足すと帰れる。</div></div>
<h2>ミッション5の答え（全部の場合をコンピュータで調べた）</h2>
<ul class="small">
<li><b>① 日の盤：先手が勝てる</b>。AからCへ進み（A→C），道が3本ある C をもう一度自分が使えば勝ち。例：${LINES1.map(s => s.split('').join('→')).join('，')}（相手がC→DならD→F，C→EならE→F。最後は自分がCにもどる）。</li>
<li><b>② バツの盤：先手は中心Oから始めれば勝てる</b>（角から始めると後手が勝つ）。O→角（たとえばA），相手がとなりの角へ行ったら<b>Oにもどる</b>。相手が残りの角へ行ったら，そこから<b>ほかの道が全部使ってある角</b>へ進む。勝つ手順の例：${LINES2.map(s => s.split('').join('→')).join('，')}。</li>
<li><b>③ 田の盤：後手が必ず勝てる</b>（どこから始められても）。ただし簡単な言い方の必勝法はないので，「どちらが有利か」を予想させて何回も対戦させるのがよい。最初の手への勝つ返し：
${OPEN3.map(([a, b, n]) => { const i = T.moves(a, 0).find(([, u]) => u === b)[0]; const r = T.moves(b, 1 << i).filter(([j, u]) => !T.win(u, (1 << i) | (1 << j))).map(([, u]) => u); return `<br>　${a}→${b}（${n}）なら，${b}→${r.join(' か ')}`; }).join('')}</li></ul>
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>交差点を「曲がれない」と思っている →「●は何本でも道がつながる。どの道に進んでもよい」</li>
<li>本数の数え落とし →「●のまわりを指で1周して，出ている線を数える」。弧（曲がった線）も1本。</li>
<li>橋の町で，島の中の歩き方を気にする →「陸の中は自由。橋が道，陸が●」</li>
<li>奇数の点2こなのに，かけない →「奇数の点から始めた？」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>クと同じくらい複雑な図を黒板にかいて「できると思う人？」。本数を数えれば一瞬で判定できる爽快感を。</li>
<li>橋の町は「ケーニヒスベルクの橋」という昔の有名な問題と同じ考え方で，数学者オイラーが解いたことを紹介する。</li></ul>`;
};

module.exports = {
  id: 'zukei3', no: 15,
  title: '一筆書きと橋の探検',
  kind: '図形', grade: '中1〜', prep: '鉛筆・消しゴム',
  lead: '一筆でかける図とかけない図。数えるだけで見破れる',
  student: [p1, p2],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei3: ' + m); };
    const expect = { 'ア': 4, 'イ': 2, 'ウ': 0, 'エ': 4, 'オ': 2, 'カ': 4, 'キ': 0, 'ク': 0 };
    for (const [n, g] of FIGS) {
      need(connected(g), n + 'がつながっていない');
      need(oddList(g).length === expect[n], `${n} 奇数の点 ${oddList(g).length}`);
      need(!!trail(g) === (expect[n] <= 2), n + ' 一筆書き判定');
      if (g.E.length <= 16) need(strokes(g) === Math.max(1, expect[n] / 2), `${n} 筆の回数 ${strokes(g)}`);
      /* 点がないところで線が交わらない／点が道の途中にない */
      const pts = e => { if (e.arc) { const [cx, cy, r, a0, a1] = e.arc; return Array.from({ length: 41 }, (_, i) => P2(cx, cy, r, a0 + (a1 - a0) * i / 40)); } const a = g.V[e.a], b = g.V[e.b]; return Array.from({ length: 41 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 40, a[1] + (b[1] - a[1]) * i / 40]); };
      const lines = g.E.map(pts);
      lines.forEach((L1, i) => { const e = g.E[i]; need(Math.hypot(L1[0][0] - g.V[e.a][0], L1[0][1] - g.V[e.a][1]) < 1e-6 && Math.hypot(L1[40][0] - g.V[e.b][0], L1[40][1] - g.V[e.b][1]) < 1e-6, n + ' 弧の端がずれている'); });
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const nearV = p => Object.values(g.V).some(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < 1.2);
      for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) for (let a = 0; a < 40; a++) for (let b = 0; b < 40; b++) {
        const p = lines[i][a], q = lines[i][a + 1], r = lines[j][b], s = lines[j][b + 1];
        if (cr(p, q, r) * cr(p, q, s) < -1e-9 && cr(r, s, p) * cr(r, s, q) < -1e-9) need(nearV(p), `${n} 点のない所で交差`);
      }
      for (const [k, v] of Object.entries(g.V)) g.E.forEach((e, i) => { if (e.a === k || e.b === k) return; need(Math.min(...lines[i].map(p => Math.hypot(p[0] - v[0], p[1] - v[1]))) > 1.2, `${n} 点${k}が道の上`); });
    }
    need(exOrder && exOrder.length === NICHI.E.length && exOrder[0].from === 'C', '例');
    /* 橋の絵とつながりが一致する */
    const inLand = (p, l) => l.rect ? (p[0] >= l.rect[0] && p[0] <= l.rect[0] + l.rect[2] && p[1] >= l.rect[1] && p[1] <= l.rect[1] + l.rect[3]) : ((p[0] - l.ell[0]) / l.ell[2]) ** 2 + ((p[1] - l.ell[1]) / l.ell[3]) ** 2 <= 1;
    TOWNS.forEach((T, t) => {
      const all = [...T.br, ...(t === 1 ? [ADD2] : t === 2 ? [ADD3] : [])];
      all.forEach(([a, b, p, q], i) => {
        need(inLand(p, T.land[a]) && inLand(q, T.land[b]), `${T.name} 橋${i + 1}の端`);
        for (let s = 1; s < 40; s++) { const m = [p[0] + (q[0] - p[0]) * s / 40, p[1] + (q[1] - p[1]) * s / 40]; for (const [k, l] of Object.entries(T.land)) if (k !== a && k !== b) need(!inLand(m, l), `${T.name} 橋${i + 1}が${k}を通る`); }
        all.forEach(([, , r, u], j) => { if (j <= i) return; for (let s = 0; s <= 40; s++) { const m = [p[0] + (q[0] - p[0]) * s / 40, p[1] + (q[1] - p[1]) * s / 40]; for (let w = 0; w <= 40; w++) { const n = [r[0] + (u[0] - r[0]) * w / 40, r[1] + (u[1] - r[1]) * w / 40]; need(Math.hypot(m[0] - n[0], m[1] - n[1]) > 2.4, `${T.name} 橋${i + 1}と${j + 1}が重なる`); } } });
      });
    });
    need(oddList(townGraph(TOWNS[0])).sort().join('') === 'NS', '町1');
    need(oddList(townGraph(TOWNS[1])).length === 4 && trail(townGraph(TOWNS[1], [ADD2])), '町2');
    for (const a of 'NSAB') for (const b of 'NSAB') if (a < b) need(trail(townGraph(TOWNS[1], [[a, b]])), '町2 どこでも1本で渡れる');
    need(oddList(townGraph(TOWNS[2])).sort().join('') === 'BC' && oddList(townGraph(TOWNS[2], [ADD3])).length === 0, '町3');
    /* 対戦 */
    const D = solver(NICHI), X = solver(XBOARD), T = solver(TABOARD);
    need(D.firstWins().some(([s, u]) => s === 'A' && u === 'C'), '日の盤');
    need(X.firstWins().length > 0 && X.firstWins().every(([s]) => s === 'O') && X.firstWins().length === 4, 'バツの盤');
    need(T.firstWins().length === 0, '田の盤は後手必勝');
    /* 解説の手順：相手がどう打っても，後手番のところで勝ちが続く */
    const checkLines = (g, S, lines, start) => {
      for (const s of lines) {
        need(stepsAfter(g, s) !== null, '手順が通れない ' + s);
        /* 自分の手は，打ったあと相手が勝てない手 */
        for (let k = 1; k < s.length; k += 2) need(!S.win(s[k], stepsAfter(g, s.slice(0, k + 1))), '勝ちの手でない ' + s + k);
        need(S.moves(s[s.length - 1], stepsAfter(g, s)).length === 0, '終わっていない ' + s);
      }
      /* 相手の手をすべて含んでいる */
      for (const s of lines) for (let k = 2; k < s.length; k += 2) for (const [, u] of S.moves(s[k - 1], stepsAfter(g, s.slice(0, k)))) need(lines.some(t => t.startsWith(s.slice(0, k) + u)), '相手の手の抜け ' + s.slice(0, k) + u);
    };
    checkLines(NICHI, D, LINES1, 'A'); checkLines(XBOARD, X, LINES2, 'O');
  },
};
