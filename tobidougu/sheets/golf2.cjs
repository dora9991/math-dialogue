const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly, arrow } = L;

/* ===== データ（本文・答え・verify はすべてここから作る） ===== */
const XL = -6, XR = 6, YL = -5, YR = 5;
/* 傾きは分子/分母で持つ */
const S = { 2: [2, 1], 1: [1, 1], h: [1, 2], 0: [0, 1], mh: [-1, 2], m1: [-1, 1], m2: [-2, 1] };
const DIE = ['2', '1', 'h', 'mh', 'm1', 'm2'];
const HOLES = [
  { no: 1, name: 'ぶつかる2直線', bag: ['1', 'm1'], tee: [-3, -2], cup: [5, 2], walls: [], ponds: [[2, 3, 4, 5]], min: 2 },
  { no: 2, name: '高いかべ', bag: ['2', 'mh'], tee: [-5, -3], cup: [3, -2], walls: [[0, -5, 0, 1]], ponds: [], min: 3 },
  { no: 3, name: 'S字の坂道', bag: ['1', 'mh'], tee: [-4, 4], cup: [-5, -3], walls: [[-6, 1, 1, 1], [-1, -2, 6, -2]], ponds: [], min: 4 },
  { no: 4, name: '屋根の下', bag: ['2', 'h', 'm1'], tee: [-5, -3], cup: [1, 0], walls: [[-2, -5, -2, 2], [-2, 2, 2, 2], [2, -2, 6, -2]], ponds: [], min: 4 },
];
const EXTRA = { no: 5, name: '迷いの森', bag: ['2', 'h', 'm1'], tee: [-5, -4], cup: [0, 0], walls: [[-2, -5, -2, 2], [-2, 2, 2, 2], [2, -2, 6, -2]], ponds: [], min: 5 };
const SAMPLE = { from: [-2, -2], good: 'h', goodX: 2, bad: '2', badX: 0, walls: [[-2, 0, 0, 0]], ponds: [] };
const PARITY_POINT = [0, 0]; /* ホール1の傾きでは止まれない点 */

/* ===== 幾何と探索 ===== */
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const onSeg = (a, b, p) => cr(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
const touch = (a, b, c, d) => {
  const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  return onSeg(c, d, a) || onSeg(c, d, b) || onSeg(a, b, c) || onSeg(a, b, d);
};
const inR = (p, r) => r[0] <= p[0] && p[0] <= r[2] && r[1] <= p[1] && p[1] <= r[3];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const legal = (H, p, q) => q[0] >= XL && q[0] <= XR && q[1] >= YL && q[1] <= YR && !H.ponds.some(r => inR(q, r)) && !H.walls.some(w => touch(p, q, [w[0], w[1]], [w[2], w[3]]));
/* 傾き key の直線で p から打てる点 */
function moves(H, p, key) {
  const [n, d] = S[key], out = [];
  for (let x = XL; x <= XR; x++) {
    if (x === p[0]) continue;
    const t = n * (x - p[0]);
    if (t % d !== 0) continue;
    const q = [x, p[1] + t / d];
    if (legal(H, p, q)) out.push(q);
  }
  return out;
}
const key = p => p.join(',');
/* 幅優先探索：最少打数と，最少打数の打ち方の数，1つの打ち方 */
function solve(H, goal = H.cup) {
  const seen = new Map([[key(H.tee), { d: 0, n: 1, prev: null }]]);
  let front = [H.tee];
  for (let d = 1; front.length; d++) {
    const next = [];
    for (const p of front) for (const a of H.bag) for (const q of moves(H, p, a)) {
      const k = key(q), v = seen.get(k), n = seen.get(key(p)).n;
      if (!v) { seen.set(k, { d, n, prev: [p, a] }); next.push(q); } else if (v.d === d) v.n += n;
    }
    if (seen.has(key(goal))) {
      const route = [];
      for (let q = goal; !same(q, H.tee);) { const [p, a] = seen.get(key(q)).prev; route.unshift({ a, from: p, to: q }); q = p; }
      return { min: d, n: seen.get(key(goal)).n, route };
    }
    front = next;
  }
  return { min: null, n: 0, route: null, reach: [...seen.keys()] };
}
/* さいころ対戦：2個ふって，出た傾きのどちらか か パター（傾き0）。最善の平均打数 */
function diceAverage(H) {
  const pts = [];
  for (let x = XL; x <= XR; x++) for (let y = YL; y <= YR; y++) pts.push([x, y]);
  const M = new Map(pts.map(p => [key(p), [...DIE, '0'].map(a => moves(H, p, a).map(key))]));
  const V = new Map(pts.map(p => [key(p), 30])), cup = key(H.cup);
  for (let it = 0; it < 1000; it++) {
    let diff = 0;
    for (const p of pts) {
      const s = key(p), here = V.get(s);
      const best = M.get(s).map(list => list.reduce((m, t) => Math.min(m, t === cup ? 0 : V.get(t)), Infinity));
      let sum = 0;
      for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) sum += Math.min(here, best[a], best[b], best[6]);
      const nv = 1 + sum / 36; diff = Math.max(diff, Math.abs(nv - here)); V.set(s, nv);
    }
    if (diff < 1e-9) break;
  }
  return V.get(key(H.tee));
}
const ALL = [...HOLES, EXTRA];
for (const h of ALL) { h.sol = solve(h); h.par = h.min + 1; }
HOLES.slice(1).forEach(h => { h.dice = diceAverage(h); });

/* ===== 式の表示 ===== */
const num = v => v < 0 ? `−${-v}` : `${v}`;
const pt = p => `(${num(p[0])}, ${num(p[1])})`;
const frac = (n, d) => `<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.05;font-size:85%;margin:0 0.3mm"><span style="display:block;border-bottom:0.25mm solid #000;padding:0 0.6mm">${n}</span><span style="display:block">${d}</span></span>`;
const slope = k => { const [n, d] = S[k]; return d === 1 ? num(n) : `${n < 0 ? '−' : ''}${frac(Math.abs(n), d)}`; };
/* b = q − a p を分数で */
const bOf = (k, p) => { const [n, d] = S[k]; let bn = p[1] * d - n * p[0], bd = d; if (bn % bd === 0) { bn /= bd; bd = 1; } return [bn, bd]; };
const equation = (k, p) => {
  const [n, d] = S[k], [bn, bd] = bOf(k, p);
  const ax = n === 0 ? '' : d === 1 ? (n === 1 ? 'x' : n === -1 ? '−x' : `${num(n)}x`) : `${slope(k)}x`;
  const bAbs = bd === 1 ? `${Math.abs(bn)}` : frac(Math.abs(bn), bd);
  if (!ax) return `y = ${bn < 0 ? '−' : ''}${bAbs}`;
  return `y = ${ax}${bn === 0 ? '' : bn > 0 ? ` + ${bAbs}` : ` − ${bAbs}`}`;
};

/* ===== 図 ===== */
const halo = 'stroke="#fff" stroke-width="0.9" paint-order="stroke"';
function hatch(x, y, w, h, gap = 1.7) {
  let s = '';
  for (let c = gap; c < w + h; c += gap) s += line(x + Math.max(0, c - h), y + Math.min(h, c), x + Math.min(w, c), y + Math.max(0, c - w), 'stroke="#777" stroke-width="0.22"');
  return s;
}
function board(H, { cell = 7, pad = 3.2, route = null, blank = false, fs = 2.4 } = {}) {
  const w = (XR - XL) * cell + pad * 2, h = (YR - YL) * cell + pad * 2;
  const X = x => pad + (x - XL) * cell, Y = y => pad + (YR - y) * cell;
  let b = '';
  for (let i = XL; i <= XR; i++) b += line(X(i), Y(YL), X(i), Y(YR), 'stroke="#aaa" stroke-width="0.2"');
  for (let j = YL; j <= YR; j++) b += line(X(XL), Y(j), X(XR), Y(j), 'stroke="#aaa" stroke-width="0.2"');
  if (!blank) for (const r of H.ponds) {
    const px = X(r[0]), py = Y(r[3]), pw = X(r[2]) - X(r[0]), ph = Y(r[1]) - Y(r[3]);
    b += rect(px, py, pw, ph, 'fill="#fff" stroke="none"') + hatch(px, py, pw, ph) + rect(px, py, pw, ph, 'stroke-width="0.5" stroke-dasharray="1.4 0.8"');
  }
  b += line(X(XL), Y(0), X(XR), Y(0), 'stroke-width="0.45"') + line(X(0), Y(YL), X(0), Y(YR), 'stroke-width="0.45"');
  /* かべが軸を横切る所は，数字をずらす（かくれないように） */
  const wallX = i => !blank && H.walls.some(([x1, y1, x2, y2]) => x1 === i && x2 === i && Math.min(y1, y2) <= 0 && Math.max(y1, y2) >= 0);
  const wallY = j => !blank && H.walls.some(([x1, y1, x2, y2]) => y1 === j && y2 === j && Math.min(x1, x2) <= 0 && Math.max(x1, x2) >= 0);
  for (let i = XL; i <= XR; i++) if (i !== 0) b += wallX(i) ? text(X(i) - 1, Y(0) + 2.2, num(i), fs, `text-anchor="end" ${halo}`) : text(X(i), Y(0) + 2.2, num(i), fs, halo);
  for (let j = YL; j <= YR; j++) if (j !== 0) b += text(X(0) - 1, Y(j) - (wallY(j) ? 2.2 : 0), num(j), fs, `text-anchor="end" ${halo}`);
  b += text(X(0) - 1.8, Y(0) + 2.2, 'O', fs, halo) + text(X(XR) - 0.4, Y(0) - 2.2, 'x', 3, `font-style="italic" ${halo}`) + text(X(0) + 2, Y(YR) + 1, 'y', 3, `font-style="italic" ${halo}`);
  if (blank) return svg(w, h, b);
  for (const r of H.ponds) b += text(X(r[0]) + cell * 0.5, Y(r[1]) - 2.9, '池', 3.4, `font-weight="bold" ${halo}`);
  for (const s of H.walls) b += line(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 'stroke-width="1.5" stroke-linecap="round"');
  if (route) {
    for (const m of route) b += arrow(X(m.from[0]), Y(m.from[1]), X(m.to[0]), Y(m.to[1]), 'stroke-width="0.55"', 2);
    route.forEach((m, i) => {
      const mx = X((m.from[0] + m.to[0]) / 2), my = Y((m.from[1] + m.to[1]) / 2);
      b += circle(mx, my, 1.8, 'fill="#fff" stroke-width="0.25"') + text(mx, my, i + 1, 2.4, 'font-weight="bold"');
    });
  }
  const [tx, ty] = H.tee, [cx, cy] = H.cup;
  b += circle(X(tx), Y(ty), 1.5, 'fill="#000"') + text(X(tx) - 2.6, Y(ty) - 2.6, 'T', 3.6, `font-weight="bold" ${halo}`);
  b += circle(X(cx), Y(cy), 1.7, 'fill="#fff" stroke-width="0.6"') + circle(X(cx), Y(cy), 0.5, 'fill="#000"');
  b += line(X(cx), Y(cy), X(cx), Y(cy) - 6.2, 'stroke-width="0.45"') + poly([[X(cx), Y(cy) - 6.2], [X(cx) + 3.8, Y(cy) - 4.9], [X(cx), Y(cy) - 3.6]], 'fill="#000"');
  return svg(w, h, b);
}

/* 見本の図 */
function sampleFig() {
  const cell = 7.2, xl = -3, xr = 3, yl = -2, yr = 2, pad = 2.5, X = x => pad + (x - xl) * cell, Y = y => pad + (yr - y) * cell;
  const w = (xr - xl) * cell + pad * 2, h = (yr - yl) * cell + pad * 2 + 3;
  let b = '';
  for (let i = xl; i <= xr; i++) b += line(X(i), Y(yl), X(i), Y(yr), 'stroke="#bbb" stroke-width="0.2"');
  for (let j = yl; j <= yr; j++) b += line(X(xl), Y(j), X(xr), Y(j), 'stroke="#bbb" stroke-width="0.2"');
  b += line(X(xl), Y(0), X(xr), Y(0), 'stroke-width="0.4"') + line(X(0), Y(yl), X(0), Y(yr), 'stroke-width="0.4"');
  for (const s of SAMPLE.walls) b += line(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 'stroke-width="1.5" stroke-linecap="round"') + text(X(s[0]) - 0.5, Y(s[1]) - 2.6, 'かべ', 2.9, halo);
  const f = SAMPLE.from, at = (k, x) => [x, f[1] + S[k][0] * (x - f[0]) / S[k][1]];
  const g = at(SAMPLE.good, SAMPLE.goodX), k = at(SAMPLE.bad, SAMPLE.badX);
  b += arrow(X(f[0]), Y(f[1]), X(k[0]), Y(k[1]), 'stroke-width="0.45" stroke-dasharray="1.6 1"', 2) + arrow(X(f[0]), Y(f[1]), X(g[0]), Y(g[1]), 'stroke-width="0.6"', 2.2);
  const wy = SAMPLE.walls[0][1], wx = f[0] + (wy - f[1]) * S[SAMPLE.bad][1] / S[SAMPLE.bad][0];
  b += text(X(wx), Y(wy), '×', 6.5, `font-weight="bold" ${halo}`);
  b += circle(X(f[0]), Y(f[1]), 1.3, 'fill="#000"') + text(X(f[0]), Y(f[1]) + 3.4, pt(f), 3, halo);
  b += text(X(g[0]), Y(g[1]) - 3, `${pt(g)} ○`, 3.1, `font-weight="bold" ${halo}`);
  b += text(X(k[0]) + 1.5, Y(k[1]) + 1.8, '打てない', 3, `text-anchor="start" ${halo}`);
  return svg(w, h, b);
}

/* 記録表 */
const record = (H, n, rh = 10) => `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:7mm;padding:0">打</th><th style="width:12mm;padding:0">傾き<br>a</th><th>直線の式　<span class="small">b を出して y＝ax＋b</span></th><th style="width:23mm;padding:0">止まった点</th></tr>
<tr style="height:5.5mm"><td style="padding:0">0</td><td>―</td><td>―</td><td style="padding:0">T ${pt(H.tee)}</td></tr>${Array.from({ length: n }, (_, i) => `<tr style="height:${rh}mm"><td style="padding:0">${i + 1}</td><td></td><td></td><td></td></tr>`).join('')}</table>`;
const clubs = H => H.bag.map(k => `<span style="display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;min-width:9mm;height:7.6mm;border:0.4mm solid #000;border-radius:2mm;padding:0 1.5mm;margin-left:1.5mm;font-weight:bold;line-height:1.2">${slope(k)}</span>`).join('');
const holeBlock = (H, rows, rh) => `<div class="col" style="flex:none;gap:0.8mm">
<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:0.5mm solid #000;font-weight:bold"><span>ホール${H.no}　${H.name}</span><span>使える傾き${clubs(H)}　　パー ${H.par}</span></div>
<div class="row" style="gap:2mm"><div style="width:90.4mm;flex:none">${board(H)}</div><div class="col">${record(H, rows, rh)}</div></div></div>`;

const holeColumn = (H, rows, rh) => `<div class="col" style="flex:none;width:92.6mm;gap:0.8mm">
<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:0.5mm solid #000;font-weight:bold;white-space:nowrap"><span>ホール${H.no}　${H.name}</span><span class="small">傾き${clubs(H)}　パー ${H.par}</span></div>
${board(H)}${record(H, rows, rh)}</div>`;

const G = SAMPLE, gPoint = [G.goodX, G.from[1] + S[G.good][0] * (G.goodX - G.from[0]) / S[G.good][1]];
const page1 = `
<div class="rule" style="line-height:1.5">
<div class="row"><div class="col" style="gap:0"><h3>ルール（30秒で読めます）</h3><ol>
<li><b>T</b> から出発。1打ごとに<b>使える傾き</b>を1つ選び，<b>直線 y＝ax＋b にそって</b>右か左へ打つ（何回使ってもOK）。</li>
<li>b は<b>いまの点を通る</b>ように決める。</li>
<li>止まる点は自分で選ぶ。ただし<b>x も y も整数の点</b>（方眼の外はダメ）。</li>
<li><b>打てない</b>：打った線（いまの点から止まる点まで）が<b>かべ</b>にふれる（はしもダメ）／<b>池</b>の中やふちに止まる（飛びこすのはOK）。</li>
<li>カップに<b>ぴったり止まれば</b>上がり。打数は<b>少ないほどよい</b>（やり直しOK）。</li>
</ol></div>
<div style="width:54mm">${sampleFig()}<div class="small center" style="line-height:1.45">例：${pt(G.from)} から傾き ${slope(G.good)}<br>${equation(G.good, G.from)} で ${pt(gPoint)} へ</div></div></div></div>
<h2>ミッション1　直線でカップイン</h2>
${holeBlock(HOLES[0], 4, 10.5)}
${holeBlock(HOLES[1], 5, 8.8)}
<div class="box small" style="line-height:1.5"><b style="font-size:10.5pt">対戦モード（ミッション2のあとで・2人・ホール2〜4）</b><br>交代で1打ずつ。さいころ2個をふり，出た傾きの<b>どちらか</b>か，<b>パター（傾き0）</b>で打つ。打たないときは打数だけ＋1。ホールの「使える傾き」は使わない。かべ・池のルールは同じ。少ない打数で上がった人の勝ち（同じなら引き分け）。<br>${DIE.map((k, i) => `<b>${i + 1}</b>→${slope(k)}`).join('　')}</div>`;

const scoreTable = `<table class="t"><tr><th>ホール</th>${HOLES.map(h => `<th>${h.no}</th>`).join('')}<th>合計</th></tr>
<tr><td>パー</td>${HOLES.map(h => `<td>${h.par}</td>`).join('')}<td>${HOLES.reduce((a, h) => a + h.par, 0)}</td></tr>
<tr style="height:7.5mm"><td>打数</td>${HOLES.map(() => '<td></td>').join('')}<td></td></tr>
<tr style="height:7.5mm"><td>打数−パー</td>${HOLES.map(() => '<td></td>').join('')}<td></td></tr></table>`;

const page2 = `
<h2>ミッション2　本気の2ホール</h2>
<div class="row" style="gap:2.6mm">${holeColumn(HOLES[2], 6, 7.6)}${holeColumn(HOLES[3], 6, 7.6)}</div>
<div class="row" style="gap:3mm">
<div class="col" style="flex:none;width:90.4mm;gap:1mm"><h2>ミッション3　コースを作る</h2>
<div class="small" style="line-height:1.45">使える傾き（　　　　　　）　作った人の最少打数（　　）打<br>T・カップ・かべ・池をかいて，友だちに挑戦してもらおう。</div>
${board({ walls: [], ponds: [] }, { blank: true })}</div>
<div class="col" style="gap:1.3mm">${scoreTable}

<div class="small" style="line-height:1.45"><b>勝つためのきまり①</b>　傾き a の直線が点 (p, q) を通るとき，b はどう計算する？　　b＝</div>
<div class="small" style="line-height:1.45"><b>②</b> ホール1を2打で上がるとき，1打目はどこで止める？「2本の直線」という言葉を使って。</div>
<div class="write" style="height:15mm"></div>
<div class="small" style="line-height:1.45"><b>③（チャレンジ）</b>ホール1の傾きだけでは，T からどう打っても原点Oには絶対に止まれない。なぜ？</div>
<div class="write" style="height:15mm"></div>
<div class="small">ふり返り（ひとこと）</div><div class="write" style="height:9mm"></div>
</div></div>`;

/* ===== 先生用 ===== */
const ansBlock = H => `<div class="col" style="flex:none;width:92mm;gap:0.8mm"><div><b>ホール${H.no} ${H.name}</b>　最少 <b>${H.min}打</b>（パー${H.par}）</div>${board(H, { cell: 5.4, route: H.sol.route, fs: 2.1 })}
<div class="small" style="line-height:1.55">${H.sol.route.map((m, i) => `${i + 1}打目　a＝${slope(m.a)}　${equation(m.a, m.from)}　→ ${pt(m.to)}`).join('<br>')}<br>最少打数の打ち方は ${H.sol.n} 通り${H.sol.n > 1 ? '（上は1つの例）' : ''}</div></div>`;

const teacher1 = `
<div class="box"><b>ねらい</b>：傾きと1点から直線の式を作る（b＝q−ap）。式に x を入れて y を出し，かべを越えるか調べる。2直線の交点（連立方程式）で「どこで打ちかえるか」を考える。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，定規。対戦モードだけ，2人にさいころ2個。</div>
<table class="t"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜6分</td><td class="l">ルール説明。例の「${pt(G.from)} から傾き ${slope(G.good)}」を黒板で b から求める。</td></tr>
<tr><td>6〜18分</td><td class="l">ミッション1（ホール1・2）。式は毎打書く。ペアで b の計算を確かめ合う。</td></tr>
<tr><td>18〜33分</td><td class="l">ミッション2（ホール3・4）。班で相談してよい。</td></tr>
<tr><td>33〜43分</td><td class="l">対戦モードかミッション3（コース作り）。早い班は両方。</td></tr>
<tr><td>43〜50分</td><td class="l">きまり①②を発表。スコア（打数−パーの合計）で表彰。ふり返り。</td></tr></table>
<h2>答え（丸の番号は打つ順）</h2>
<div class="row" style="justify-content:space-between">${ansBlock(HOLES[0])}${ansBlock(HOLES[1])}</div>
<div class="row" style="justify-content:space-between">${ansBlock(HOLES[2])}${ansBlock(HOLES[3])}</div>`;

const teacher2 = `
<div class="box" style="line-height:1.55"><b>きまり①</b>　b＝q−ap（y＝ax＋b に x＝p，y＝q を入れる）。<br>
<b>きまり②</b>　T を通る直線と，カップを通る直線の<b>交点</b>で止める。ホール1では傾き1と−1の組み合わせで交点が2つできるが，1つは池の中。だから答えは1通り。<br>
<b>きまり③</b>　傾き1か−1で進むと，x が k 変わると y も k か −k 変わるので，<b>x＋y は 2k か 0 だけ変わる</b>。つまり x＋y の偶数・奇数は変わらない。T は x＋y＝${num(HOLES[0].tee[0] + HOLES[0].tee[1])}（奇数），O は 0（偶数）だから止まれない。<br>
<span class="small">※ホール3でも同じように，x−y を3でわったあまりがずっと変わらない（傾き1では x−y は変わらず，傾き−${frac(1, 2)} では3の倍数だけ変わる）。余裕のある班への問いに。</span></div>
<div class="row"><div class="col" style="flex:none;width:92mm">${ansBlock(EXTRA)}</div>
<div class="col"><div class="box small"><b>追加ホール「迷いの森」（早く終わった班へ）</b><br>ホール4と同じかべで，T と カップを変える。ホール4の図に ${pt(EXTRA.tee)} と ${pt(EXTRA.cup)} の印をかかせる。使える傾きはホール4と同じ。</div>
<div class="box small"><b>対戦モードの目安</b>（いちばん上手に打ったときの平均打数。全ての出目を計算）<br>${HOLES.slice(1).map(h => `ホール${h.no}：約${h.dice.toFixed(1)}打`).join('　')}<br>時間がないときはホール2だけ。</div></div></div>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:58mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">b が出せない</td><td class="l">「いまの点の x と y を y＝ax＋b に入れてみよう。わからない文字はどれ？」</td></tr>
<tr><td class="l">傾き ${frac(1, 2)} の進み方が逆（x が1で y が2）</td><td class="l">「傾きは，x が1ふえると y がどれだけふえる？」右へ2，上へ1を指で。</td></tr>
<tr><td class="l">左へ打つと上下がわからなくなる</td><td class="l">先に式を書いて，x に行き先の値を入れて y を計算させる。</td></tr>
<tr><td class="l">かべに当たるか目で迷う</td><td class="l">たてのかべは x の値を，横のかべは y の値を式に入れて計算する。</td></tr>
<tr><td class="l">ホール3・4で手が止まる</td><td class="l">「カップに入る直線を全部かこう。どれなら T の側から届く？」と逆向きに考える。</td></tr></table>
<div class="box small"><b>盛り上げ方</b>：黒板に班のスコア表。最少打数で上がれたら「バーディー！」。ホール4は，1打ごとに別の人が式を言う「リレー」で発表させる。パーは「最少打数＋1」（最少打数は全部の打ち方を調べて確かめた）。</div>`;

module.exports = {
  id: 'golf2', no: 6, title: '一次関数ゴルフ', kind: 'ゴルフ', grade: '中2〜', prep: '鉛筆・定規（対戦でさいころ2個）',
  lead: '傾きを選んで直線で打つ。式を立てて，かべを越えてカップイン',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    for (const h of ALL) {
      if (h.sol.min !== h.min) bad(`ホール${h.no} 最少打数 ${h.sol.min} ≠ ${h.min}`);
      let p = h.tee;
      for (const m of h.sol.route) {
        if (!same(m.from, p)) bad(`ホール${h.no} 道順がつながらない`);
        if (!h.bag.includes(m.a) || !legal(h, m.from, m.to)) bad(`ホール${h.no} 打てない打`);
        /* 式に from と to の両方が合うか（分数の計算） */
        const [n, d] = S[m.a], [bn, bd] = bOf(m.a, m.from);
        for (const q of [m.from, m.to]) if (q[1] * d * bd !== n * q[0] * bd + bn * d) bad(`ホール${h.no} 式が合わない`);
        p = m.to;
      }
      if (!same(p, h.cup)) bad(`ホール${h.no} 上がれていない`);
      /* 深さ優先でも，より短い上がりがないことを確かめる */
      const dfs = (q, left) => left > 0 && h.bag.some(a => moves(h, q, a).some(r => same(r, h.cup) || dfs(r, left - 1)));
      if (dfs(h.tee, h.min - 1)) bad(`ホール${h.no} もっと短い上がりがある`);
      if (h.ponds.some(r => inR(h.tee, r) || inR(h.cup, r))) bad(`ホール${h.no} T かカップが池`);
    }
    if (HOLES[0].sol.n !== 1) bad('ホール1の答えが1通りでない');
    if (solve(HOLES[0], PARITY_POINT).min !== null) bad('ホール1で止まれないはずの点に止まれる');
    const f = SAMPLE.from, at = (k, x) => [x, f[1] + S[k][0] * (x - f[0]) / S[k][1]];
    if (!legal(SAMPLE, f, at(SAMPLE.good, SAMPLE.goodX))) bad('見本の○が打てない');
    const bp = at(SAMPLE.bad, SAMPLE.badX);
    if (legal(SAMPLE, f, bp) || !legal({ walls: [], ponds: [] }, f, bp)) bad('見本の×が「かべ」になっていない');
    /* x−y を3でわったあまりがホール3で不変 */
    for (const a of HOLES[2].bag) { const [n, d] = S[a]; if ((d - n) % 3 !== 0) bad('ホール3の不変量'); }
    for (const h of HOLES.slice(1)) if (!(h.dice > 1.5 && h.dice < 8)) bad(`ホール${h.no} 対戦の平均打数 ${h.dice}`);
  },
};
