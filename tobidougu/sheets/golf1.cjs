const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly, arrow } = L;

/* ===== データ（本文・答え・verify はすべてここから作る） ===== */
const XL = -6, XR = 6, YL = -5, YR = 5;
const SHOTS = [['ア', 4, 1], ['イ', 2, 3], ['ウ', -1, 4], ['エ', -3, 1], ['オ', -4, -2], ['カ', -1, -3], ['キ', 3, -2], ['ク', 2, 0]];
const HOLES = [
  { no: 1, name: 'はじめの一打', tee: [-4, -2], cup: [2, 2], walls: [], ponds: [[-1, -2, 1, 0]], min: 2 },
  { no: 2, name: '大きな池', tee: [-5, -2], cup: [4, 0], walls: [], ponds: [[-2, -2, 2, 1]], min: 3 },
  { no: 3, name: '高いかべ', tee: [-4, -1], cup: [3, 0], walls: [[0, -5, 0, 2]], ponds: [[2, -5, 4, -3]], min: 4 },
  { no: 4, name: 'S字の谷', tee: [-4, -1], cup: [3, 2], walls: [[-2, -5, -2, 1], [2, -1, 2, 5]], ponds: [], min: 5 },
];
const EXTRA = { no: 5, name: 'とりで', tee: [-4, -4], cup: [2, 0], walls: [[1, -2, 5, -2], [1, -2, 1, 2], [1, 2, 3, 2]], ponds: [[-3, -1, -1, 1]], min: 6 };
const SAMPLE = { from: [-2, -1], bad: 'ア', good: 'イ', walls: [[1, -1, 1, 1]], ponds: [[-1, 0, -1, 1]] };

/* ===== 幾何と探索 ===== */
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const onSeg = (a, b, p) => cr(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
const touch = (a, b, c, d) => {
  const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  return onSeg(c, d, a) || onSeg(c, d, b) || onSeg(a, b, c) || onSeg(a, b, d);
};
const inR = (p, r) => r[0] <= p[0] && p[0] <= r[2] && r[1] <= p[1] && p[1] <= r[3];
const inField = q => q[0] >= XL && q[0] <= XR && q[1] >= YL && q[1] <= YR;
const legal = (H, p, q) => inField(q) && !H.ponds.some(r => inR(q, r)) && !H.walls.some(w => touch(p, q, [w[0], w[1]], [w[2], w[3]]));
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
/* 同じショットは1回まで。最少打数と，その打ち方（順番つき）を全部返す */
function solve(H) {
  let front = [[H.tee, 0, []]];
  for (let depth = 1; depth <= SHOTS.length; depth++) {
    const next = [], routes = [];
    for (const [p, used, path] of front) SHOTS.forEach((s, i) => {
      if (used >> i & 1) return;
      const q = [p[0] + s[1], p[1] + s[2]];
      if (!legal(H, p, q)) return;
      if (same(q, H.cup)) routes.push([...path, i]); else next.push([q, used | 1 << i, [...path, i]]);
    });
    if (routes.length) return { min: depth, routes };
    front = next;
  }
  return { min: null, routes: [] };
}
/* さいころゴルフ：最善の打ち方をしたときの平均打数（価値反復） */
function diceAverage(H) {
  const W = XR - XL + 1, N = W * (YR - YL + 1), K = q => (q[0] - XL) + W * (q[1] - YL);
  const green = q => Math.abs(q[0] - H.cup[0]) <= 1 && Math.abs(q[1] - H.cup[1]) <= 1;
  const opts = [];
  for (let y = YL; y <= YR; y++) for (let x = XL; x <= XR; x++) {
    const o = [];
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      const s = [];
      for (const [u, v] of [[a, b], [b, a]]) for (const sx of [1, -1]) for (const sy of [1, -1]) { const q = [x + sx * u, y + sy * v]; if (legal(H, [x, y], q)) s.push(q); }
      o.push(s);
    }
    opts[K([x, y])] = o;
  }
  const V = new Float64Array(N).fill(50);
  for (let it = 0; it < 500; it++) {
    let diff = 0;
    for (let s = 0; s < N; s++) {
      let sum = 0;
      for (const o of opts[s]) { let m = V[s]; for (const q of o) { const w = same(q, H.cup) ? 0 : green(q) ? 1 : V[K(q)]; if (w < m) m = w; } sum += m; }
      const nv = 1 + sum / 36; diff = Math.max(diff, Math.abs(nv - V[s])); V[s] = nv;
    }
    if (diff < 1e-9) break;
  }
  return V[K(H.tee)];
}
const ALL = [...HOLES, EXTRA];
for (const h of ALL) { h.sol = solve(h); h.par = h.min + 1; }
/* 見本の打ち方：かべ・池からいちばん余裕がある順番を選ぶ */
const pathOf = (H, r) => r.reduce((a, i) => [...a, [a[a.length - 1][0] + SHOTS[i][1], a[a.length - 1][1] + SHOTS[i][2]]], [H.tee]);
for (const h of ALL) h.best = h.sol.routes[0];
HOLES.slice(0, 3).forEach(h => { h.dice = diceAverage(h); });

/* ===== 図 ===== */
const sgn = v => v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0';
const num = v => v < 0 ? `−${-v}` : `${v}`;
const pt = p => `(${num(p[0])}, ${num(p[1])})`;
const vec = s => `(${sgn(s[1])}, ${sgn(s[2])})`;
const halo = 'stroke="#fff" stroke-width="0.9" paint-order="stroke"';
function hatch(x, y, w, h, gap = 1.7) {
  let s = '';
  for (let c = gap; c < w + h; c += gap) s += line(x + Math.max(0, c - h), y + Math.min(h, c), x + Math.min(w, c), y + Math.max(0, c - w), 'stroke="#777" stroke-width="0.22"');
  return s;
}
function board(H, { cell = 7.2, pad = 3.2, route = null, blank = false, xl = XL, xr = XR, yl = YL, yr = YR, fs = 2.4 } = {}) {
  const w = (xr - xl) * cell + pad * 2, h = (yr - yl) * cell + pad * 2;
  const X = x => pad + (x - xl) * cell, Y = y => pad + (yr - y) * cell;
  let b = '';
  for (let i = xl; i <= xr; i++) b += line(X(i), Y(yl), X(i), Y(yr), 'stroke="#aaa" stroke-width="0.2"');
  for (let j = yl; j <= yr; j++) b += line(X(xl), Y(j), X(xr), Y(j), 'stroke="#aaa" stroke-width="0.2"');
  if (!blank) for (const r of H.ponds) {
    const px = X(r[0]) - (r[0] === r[2] ? cell * 0.3 : 0), py = Y(r[3]) - (r[1] === r[3] ? cell * 0.3 : 0);
    const pw = r[0] === r[2] ? cell * 0.6 : X(r[2]) - X(r[0]), ph = r[1] === r[3] ? cell * 0.6 : Y(r[1]) - Y(r[3]);
    b += rect(px, py, pw, ph, 'fill="#fff" stroke="none"') + hatch(px, py, pw, ph) + rect(px, py, pw, ph, 'stroke-width="0.5" stroke-dasharray="1.4 0.8"');
  }
  b += line(X(xl), Y(0), X(xr), Y(0), 'stroke-width="0.45"') + line(X(0), Y(yl), X(0), Y(yr), 'stroke-width="0.45"');
  /* たてのかべが x 軸を横切る所は，数字をかべの左にずらす（かくれないように） */
  const hidden = i => !blank && H.walls.some(([x1, y1, x2, y2]) => x1 === i && x2 === i && Math.min(y1, y2) <= 0 && Math.max(y1, y2) >= 0);
  for (let i = xl; i <= xr; i++) if (i !== 0) b += hidden(i) ? text(X(i) - 1, Y(0) + 2.2, num(i), fs, `text-anchor="end" ${halo}`) : text(X(i), Y(0) + 2.2, num(i), fs, halo);
  for (let j = yl; j <= yr; j++) if (j !== 0) b += text(X(0) - 1, Y(j), num(j), fs, `text-anchor="end" ${halo}`);
  b += text(X(0) - 1.8, Y(0) + 2.2, 'O', fs, halo) + text(X(xr) - 0.4, Y(0) - 2.2, 'x', 3, `font-style="italic" ${halo}`) + text(X(0) + 2, Y(yr) + 1, 'y', 3, `font-style="italic" ${halo}`);
  if (blank) return svg(w, h, b);
  if (!blank) {
    for (const r of H.ponds) b += text(X(r[0]) + cell * 0.5, Y(r[1]) - 2.9, '池', 3.4, `font-weight="bold" ${halo}`);
    for (const s of H.walls) b += line(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 'stroke-width="1.5" stroke-linecap="round"');
  }
  if (route) {
    const P = pathOf(H, route);
    route.forEach((i, k) => {
      const a = P[k], c = P[k + 1];
      b += arrow(X(a[0]), Y(a[1]), X(c[0]), Y(c[1]), 'stroke-width="0.55"', 2);
    });
    route.forEach((i, k) => {
      const a = P[k], c = P[k + 1], mx = X(a[0] * 0.45 + c[0] * 0.55), my = Y(a[1] * 0.45 + c[1] * 0.55);
      b += circle(mx, my, 1.9, 'fill="#fff" stroke-width="0.25"') + text(mx, my, SHOTS[i][0], 2.5, 'font-weight="bold"');
    });
  }
  const [tx, ty] = H.tee, [cx, cy] = H.cup;
  b += circle(X(tx), Y(ty), 1.5, 'fill="#000"') + text(X(tx) - 2.8, Y(ty) - 2.6, 'T', 3.6, `font-weight="bold" ${halo}`);
  b += circle(X(cx), Y(cy), 1.7, 'fill="#fff" stroke-width="0.6"') + circle(X(cx), Y(cy), 0.5, 'fill="#000"');
  b += line(X(cx), Y(cy), X(cx), Y(cy) - 6.4, 'stroke-width="0.45"') + poly([[X(cx), Y(cy) - 6.4], [X(cx) + 4, Y(cy) - 5.1], [X(cx), Y(cy) - 3.8]], 'fill="#000"');
  return svg(w, h, b);
}
/* ショット札 */
function shotCard(s) {
  const c = 2.1, W = 22, H = 23.5, ox = W / 2 - s[1] * c / 2, oy = 16.2 + s[2] * c / 2;
  let b = rect(0.3, 0.3, W - 0.6, H - 0.6, 'rx="1.5"') + text(3.6, 3.8, s[0], 4.6, 'font-weight="bold"') + text(13.4, 3.8, vec(s), 3.2);
  for (let i = -3; i <= 3; i++) b += line(W / 2 + i * c, 7, W / 2 + i * c, 22, 'stroke="#ccc" stroke-width="0.15"');
  for (let j = -3; j <= 3; j++) b += line(3, 14.5 + j * c, W - 3, 14.5 + j * c, 'stroke="#ccc" stroke-width="0.15"');
  const sy = 14.5 + s[2] * c / 2, sx = W / 2 - s[1] * c / 2;
  b += circle(sx, sy, 0.7, 'fill="#000"') + arrow(sx, sy, sx + s[1] * c, sy - s[2] * c, 'stroke-width="0.6"', 1.8);
  return svg(W, H, b);
}
const shotStrip = () => `<div style="display:flex;justify-content:space-between;align-items:center">${SHOTS.map(shotCard).join('')}</div>`;

/* 記録表（横向き：x と y を1つずつ計算する） */
const record = (H, n) => `<table class="t rec" style="table-layout:fixed;line-height:1.3"><tr><th style="width:17mm">打</th>${Array.from({ length: n + 1 }, (_, i) => `<th>${i}</th>`).join('')}</tr>
<tr style="height:6mm"><td style="padding:0;font-size:9pt">ショット</td><td>T</td>${'<td></td>'.repeat(n)}</tr>
<tr style="height:6mm"><td>x</td><td>${num(H.tee[0])}</td>${'<td></td>'.repeat(n)}</tr>
<tr style="height:6mm"><td>y</td><td>${num(H.tee[1])}</td>${'<td></td>'.repeat(n)}</tr></table>`;
const holeHead = H => `<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:0.5mm solid #000;font-weight:bold"><span>ホール${H.no}　${H.name}</span><span>パー ${H.par}</span></div>`;
const holeCol = (H, rows) => `<div class="col" style="flex:none;width:92.8mm;gap:1mm">${holeHead(H)}${board(H)}${record(H, rows)}</div>`;

/* 見本（ルール説明の図） */
function sampleFig() {
  const cell = 7.4, xl = -3, xr = 3, yl = -2, yr = 3, pad = 2.5, X = x => pad + (x - xl) * cell, Y = y => pad + (yr - y) * cell;
  const w = (xr - xl) * cell + pad * 2, h = (yr - yl) * cell + pad * 2;
  const bad = SHOTS.find(s => s[0] === SAMPLE.bad), good = SHOTS.find(s => s[0] === SAMPLE.good), f = SAMPLE.from;
  let b = '';
  for (let i = xl; i <= xr; i++) b += line(X(i), Y(yl), X(i), Y(yr), 'stroke="#bbb" stroke-width="0.2"');
  for (let j = yl; j <= yr; j++) b += line(X(xl), Y(j), X(xr), Y(j), 'stroke="#bbb" stroke-width="0.2"');
  for (const r of SAMPLE.ponds) { const px = X(r[0]) - cell * 0.35; b += hatch(px, Y(r[3]), cell * 0.7, Y(r[1]) - Y(r[3])) + rect(px, Y(r[3]), cell * 0.7, Y(r[1]) - Y(r[3]), 'stroke-width="0.4" stroke-dasharray="1.2 0.7"') + text(X(r[0]) - 4.6, Y(r[3]) + 2, '池', 3.2, halo); }
  for (const s of SAMPLE.walls) b += line(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 'stroke-width="1.5" stroke-linecap="round"') + text(X(s[2]), Y(s[3]) - 2.6, 'かべ', 2.9, halo);
  const g = [f[0] + good[1], f[1] + good[2]], k = [f[0] + bad[1], f[1] + bad[2]];
  b += arrow(X(f[0]), Y(f[1]), X(k[0]), Y(k[1]), 'stroke-width="0.45" stroke-dasharray="1.6 1"', 2) + arrow(X(f[0]), Y(f[1]), X(g[0]), Y(g[1]), 'stroke-width="0.6"', 2.2);
  const wx = SAMPLE.walls[0][0], wy = f[1] + bad[2] * (wx - f[0]) / bad[1];
  b += text(X(wx), Y(wy), '×', 6.5, `font-weight="bold" ${halo}`);
  b += circle(X(f[0]), Y(f[1]), 1.3, 'fill="#000"') + text(X(f[0]), Y(f[1]) + 3.4, pt(f), 3, halo);
  b += text(X(g[0]) + 2, Y(g[1]) - 3, `${pt(g)} ○`, 3.1, `text-anchor="start" font-weight="bold" ${halo}`);
  b += text(X(1.1), Y(-1.55), `${SAMPLE.bad}は打てない`, 3.1, halo);
  return svg(w, h, b);
}

const G = SHOTS.find(s => s[0] === SAMPLE.good);
const page1 = `
<div class="rule"><h3>ルール（30秒で読めます）</h3>
<div class="row"><div class="col" style="gap:0.8mm"><ol style="line-height:1.55">
<li>ボールは <b>T（ティー）</b>から出発。下の<b>ショット</b>を1つ選ぶと，<b>いまの点の x と y に，ショットの2つの数をそれぞれたした点</b>へまっすぐ飛ぶ。矢印でかこう。<span class="small">（前の数は右が＋，左が−。後の数は上が＋，下が−）</span></li>
<li>同じショットは<b>1ホールで1回まで</b>。</li>
<li><b>打てない</b>のは，矢印が<b>かべ</b>にふれる（はしもダメ）／着く点が<b>池</b>の中やふち／方眼の外。池の上を<b>飛びこす</b>のはOK。</li>
<li>カップの点に<b>ぴったり止まれば</b>ホールイン。通りすぎるだけでは入らない。</li>
<li>打数は<b>少ないほどよい</b>。行きづまったら何回やり直してもOK（打数は上がれた回の本数）。</li>
</ol></div><div style="width:52mm">${sampleFig()}<div class="small center">${pt(SAMPLE.from)} から ${SAMPLE.good} ${vec(G)}</div></div></div></div>
${shotStrip()}
<h2>ミッション1　まずはカップイン</h2>
<div class="row" style="gap:2mm;justify-content:space-between">${holeCol(HOLES[0], 5)}${holeCol(HOLES[1], 5)}</div>
<div class="box small" style="line-height:1.55"><b style="font-size:10.5pt">さいころゴルフ対戦（ミッション2のあとで・2人・ホール1〜3を使う）</b><br>
交代で1打ずつ打つ。さいころを2個ふり，出た目の一方を横に，他方をたてに動く大きさにして，<b>＋，−は自分で決める</b>（例：3と5 → (−5, +3) など）。かべ・池・方眼の外のルールは同じ。打てないとき（打ちたくないとき）は動かず打数だけ1ふえる。<br>
カップのまわり1マスの<b>正方形（グリーン。ふちもOK）に止まったら，あと1打（パット）でホールアウト</b>。カップにぴったりならパットはいらない。打数の少ない人がそのホールの勝ち（同じなら引き分け）。</div>`;

const scoreTable = `<table class="t"><tr><th>ホール</th>${HOLES.map(h => `<th>${h.no}</th>`).join('')}<th>合計</th></tr>
<tr><td>パー</td>${HOLES.map(h => `<td>${h.par}</td>`).join('')}<td>${HOLES.reduce((a, h) => a + h.par, 0)}</td></tr>
<tr style="height:8mm"><td>打数</td>${HOLES.map(() => '<td></td>').join('')}<td></td></tr>
<tr style="height:8mm"><td>打数−パー</td>${HOLES.map(() => '<td></td>').join('')}<td></td></tr></table>
<div class="small">−1は<b>バーディー</b>（すごい！），0はパー，＋1はボギー。</div>`;

const page2 = `
<h2>ミッション2　本気の2ホール</h2>
<div class="row" style="gap:2mm;justify-content:space-between">${holeCol(HOLES[2], 6)}${holeCol(HOLES[3], 7)}</div>
<div class="row" style="gap:3mm">
<div class="col" style="flex:none;width:92.8mm;gap:1mm"><h2>ミッション3　自分のコースを作る</h2>
<div class="small">① T・カップ・かべ・池をかく　② 自分で上がれるか確かめる　③ 友だちに挑戦してもらう<br>作った人の最少打数（　　）打　　挑戦した人（　　　　　）の打数（　　）打</div>
${board({ walls: [], ponds: [] }, { blank: true })}</div>
<div class="col" style="gap:1.6mm"><h2>スコアカード</h2>${scoreTable}
<h2>勝つためのきまり</h2>
<div class="small">① 上がれたショットの前の数（横の動き）を全部たすと？ 後の数（たての動き）は？ ティーとカップの座標から，打つ前に出せる式を書こう。</div>
<div class="write" style="height:20mm"></div>
<div class="small">② 打つ順番を入れかえると，着く点はどうなる？ それでも順番が大事なのはなぜ？</div>
<div class="write" style="height:18mm"></div>
<div class="small">ふり返り（ひとこと）</div><div class="write" style="height:10mm"></div>
</div></div>`;

/* ===== 先生用 ===== */
const routeText = (H, r) => pathOf(H, r).map((p, k) => k === 0 ? `T${pt(p)}` : `${SHOTS[r[k - 1]][0]}→${pt(p)}`).join('　');
const ansCol = H => `<div class="col" style="flex:none;width:92mm;gap:0.8mm"><div><b>ホール${H.no} ${H.name}</b>　最少 <b>${H.min}打</b>（パー${H.par}）</div>${board(H, { cell: 5.3, route: H.best, fs: 2.1 })}
<div class="small">${routeText(H, H.best)}<br>最少打数の打ち方（順番もふくめて）：${H.sol.routes.length <= 4 ? H.sol.routes.map(r => r.map(i => SHOTS[i][0]).join('→')).join('，') + ` の${H.sol.routes.length}通り` : `${H.sol.routes.length}通り`}</div></div>`;
const need = H => `(${sgn(H.cup[0] - H.tee[0])}, ${sgn(H.cup[1] - H.tee[1])})`;

const teacher1 = `
<div class="box"><b>ねらい</b>：正負の数の加法を「点の移動」として何度も使う。座標（4つの象限）を読み書きする。上がりの条件が「横の動きの和＝カップの x − ティーの x」になること（減法），順番を変えても和は同じこと（交換法則）に気づく。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，定規。さいころ対戦だけ，2人にさいころ2個。</div>
<table class="t"><tr><th style="width:24mm">時間</th><th>流れ</th></tr>
<tr><td>0〜5分</td><td class="l">ルール説明。黒板に T と矢印を1本かき，「(−2, −1) に (+2, +3) をたすと？」を全員で答える。</td></tr>
<tr><td>5〜15分</td><td class="l">ミッション1（ホール1・2）。個人→ペアで答え合わせ。記録表の「着いた点」を式で確かめる。</td></tr>
<tr><td>15〜28分</td><td class="l">ミッション2（ホール3・4）。班で相談してよい。20分ごろにヒント「上がるには，全部でどれだけ動けばいい？」</td></tr>
<tr><td>28〜37分</td><td class="l">さいころ対戦（1ページ目の下）。1ホール3分が目安。</td></tr>
<tr><td>37〜45分</td><td class="l">ミッション3（コース作り）。交換して挑戦。</td></tr>
<tr><td>45〜50分</td><td class="l">きまり①②を発表。スコアの合計を「打数−パー」の加法で出して表彰。ふり返り。</td></tr></table>
<h2>答え（矢印は打つ順。ショット名は矢印の上）</h2>
<div class="row" style="justify-content:space-between">${ansCol(HOLES[0])}${ansCol(HOLES[1])}</div>
<div class="row" style="justify-content:space-between">${ansCol(HOLES[2])}${ansCol(HOLES[3])}</div>`;

const teacher2 = `
<div class="box"><b>きまり①</b>　(横の動きの和, たての動きの和) ＝ (カップの x − ティーの x，カップの y − ティーの y)。
ホール1〜4で必要な移動は順に ${HOLES.map(need).join('，')}。<b>コツ</b>：先に「足して必要な移動になるショットの組」をさがし，次に，かべと池をよけられる順番を考える。<br>
<b>きまり②</b>　順番を変えても最後の点は同じ（加法の交換法則）。でも<b>とちゅうの点と矢印は変わる</b>ので，かべや池に当たるかどうかが変わる。ホール1は「ア→イ」だと池に落ちる。</div>
<div class="row"><div class="col" style="flex:none;width:88mm">${ansCol(EXTRA)}</div>
<div class="col"><div class="box small"><b>追加ホール「とりで」（早く終わった班へ）</b><br>ミッション3の方眼に写させて挑戦させる。<br>T ${pt(EXTRA.tee)}，カップ ${pt(EXTRA.cup)}<br>かべ：${EXTRA.walls.map(w => `${pt(w.slice(0, 2))}—${pt(w.slice(2))}`).join('，')}<br>池：左下 ${pt(EXTRA.ponds[0].slice(0, 2))}，右上 ${pt(EXTRA.ponds[0].slice(2))} の正方形</div>
<div class="box small"><b>さいころ対戦の目安</b>（いちばん上手に打ったときの平均打数。実さいに全ての出目を計算）<br>ホール1：約${HOLES[0].dice.toFixed(1)}打　ホール2：約${HOLES[1].dice.toFixed(1)}打　ホール3：約${HOLES[2].dice.toFixed(1)}打<br>時間がないときはホール1・2だけにする。</div></div></div>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:62mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">y の動きの＋と−が上下で逆になる</td><td class="l">「上に行くと y は大きくなる？小さくなる？」と y 軸を指でなぞらせる。</td></tr>
<tr><td class="l">負の座標に負の数をたす計算で迷う（例：−4＋(−3)）</td><td class="l">まず方眼で数えて点を打ち，あとから式で確かめる。</td></tr>
<tr><td class="l">通りすぎ・ふれる の判定でもめる</td><td class="l">定規で線をひく。かべの「はし」にちょうど当たるのも打てない。</td></tr>
<tr><td class="l">手当たりしだいに打って行きづまる</td><td class="l">「全部でどれだけ動けばカップ？」→「その和になる2〜3本を探そう」。</td></tr>
<tr><td class="l">ホール4で手が止まる</td><td class="l">ヒント1「1つ目のかべは上をこえ，2つ目のかべは下をくぐる」／ヒント2「最初の2打は ${SHOTS[HOLES[3].best[0]][0]}→${SHOTS[HOLES[3].best[1]][0]}」。</td></tr></table>
<div class="box small"><b>盛り上げ方</b>：黒板に班ごとのスコア表（打数−パーの合計。小さいほど勝ち）。最初にバーディーを出した班に「ナイスショット」の拍手。ホール4の解き方は1人に前で矢印をかいてもらう。パーは「最少打数＋1」にしてある（最少打数は全部の打ち方を調べて確かめた）。</div>`;

module.exports = {
  id: 'golf1', no: 5, title: '座標ゴルフ', kind: 'ゴルフ', grade: '中1〜', prep: '鉛筆・定規（対戦でさいころ2個）',
  lead: '矢印のショットを足して，池とかべをよけてカップイン',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    for (const h of ALL) {
      if (h.sol.min !== h.min) bad(`ホール${h.no} 最少打数 ${h.sol.min} ≠ ${h.min}`);
      for (const r of h.sol.routes) {
        const P = pathOf(h, r);
        if (new Set(r).size !== r.length) bad(`ホール${h.no} 同じショットを2回`);
        P.slice(1).forEach((q, k) => { if (!legal(h, P[k], q)) bad(`ホール${h.no} 打てないショット`); });
        if (!same(P[P.length - 1], h.cup)) bad(`ホール${h.no} 上がれていない`);
      }
      if (h.ponds.some(r => inR(h.tee, r) || inR(h.cup, r))) bad(`ホール${h.no} T かカップが池`);
      /* 総当たり（順列）でも h.min より短い上がりがないことを確かめる */
      const dfs = (p, used, d) => d > 0 && SHOTS.some((s, i) => { if (used >> i & 1) return false; const q = [p[0] + s[1], p[1] + s[2]]; return legal(h, p, q) && (same(q, h.cup) || dfs(q, used | 1 << i, d - 1)); });
      if (dfs(h.tee, 0, h.min - 1)) bad(`ホール${h.no} もっと短い上がりがある`);
    }
    const f = SAMPLE.from, to = n => { const s = SHOTS.find(s => s[0] === n); return [f[0] + s[1], f[1] + s[2]]; };
    if (!legal(SAMPLE, f, to(SAMPLE.good))) bad('見本の○が打てない');
    if (!inField(to(SAMPLE.bad)) || legal(SAMPLE, f, to(SAMPLE.bad)) || SAMPLE.ponds.some(r => inR(to(SAMPLE.bad), r))) bad('見本の×が「かべ」になっていない');
    for (const h of HOLES.slice(0, 3)) if (!(h.dice > 1 && h.dice < 7)) bad(`ホール${h.no} さいころの平均打数 ${h.dice}`);
    /* ホール1は順番で結果が変わる */
    if (HOLES[0].sol.routes.length !== 1) bad('ホール1の打ち方が1通りでない');
  },
};
