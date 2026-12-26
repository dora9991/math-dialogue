/* 作図で宝さがし（中1）。地図の点・手がかり・宝の位置は，すべてここのデータから計算する。
 * 座標は mm（地図の左下が原点，y は上向き）。地図は実物の大きさで印刷する。 */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 幾何の道具 ───── */
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), unit = a => mul(a, 1 / len(a)), perp = a => [-a[1], a[0]];
const dist = (a, b) => len(sub(a, b)), mid = (a, b) => mul(add(a, b), 0.5), deg = a => [Math.cos(a * L.R), Math.sin(a * L.R)];
const ang = v => Math.atan2(v[1], v[0]) / L.R;
/* 軌跡：直線・半直線・円 */
const Line = (p, d) => ({ t: 'line', p, d: unit(d) }), Ray = (p, d) => ({ t: 'ray', p, d: unit(d) }), Circ = (c, r) => ({ t: 'circle', c, r });
const through = (a, b) => Line(a, sub(b, a));
const perpBis = (a, b) => Line(mid(a, b), perp(sub(b, a)));
const perpThrough = (p, l) => Line(p, perp(l.d));
const foot = (p, l) => add(l.p, mul(l.d, dot(sub(p, l.p), l.d)));
const distLine = (p, l) => dist(p, foot(p, l));
const onLocus = (q, A) => A.t === 'circle' ? Math.abs(dist(q, A.c) - A.r) < 1e-6 : distLine(q, A) < 1e-6 && (A.t !== 'ray' || dot(sub(q, A.p), A.d) > 1e-9);
function meet(A, B) {
  if (A.t === 'circle' && B.t !== 'circle') [A, B] = [B, A];
  let pts = [];
  if (B.t === 'circle') {
    const h = foot(B.c, A), e = dist(h, B.c);
    if (e <= B.r) { const s = Math.sqrt(B.r * B.r - e * e); pts = [add(h, mul(A.d, s)), add(h, mul(A.d, -s))]; }
  } else {
    const den = A.d[0] * B.d[1] - A.d[1] * B.d[0];
    if (Math.abs(den) > 1e-9) { const w = sub(B.p, A.p); pts = [add(A.p, mul(A.d, (w[0] * B.d[1] - w[1] * B.d[0]) / den))]; }
  }
  return pts.filter(q => onLocus(q, A) && onLocus(q, B));
}
/* 2つの軌跡が出会うときの角（度） */
function cross(A, B, q) {
  const dir = X => X.t === 'circle' ? unit(perp(sub(q, X.c))) : X.d;
  return Math.acos(Math.min(1, Math.abs(dot(dir(A), dir(B))))) / L.R;
}

/* ───── 地図1 ───── */
const W = 184, H = 146, ROPE = 50;
const O = [15, 12], DX = deg(0), DY = deg(68);
const OX = Ray(O, DX), OY = Ray(O, DY);
const A = [25, 117], B = [93, 109], C = [161, 106], D = [105, 36];
const BIS = Ray(O, add(DX, DY));
const LEGEND = [116, 3, 65, 22]; /* 左下の x,y，幅，高さ */
const CLUES1 = [
  { no: '①', pt: 10, a: ['灯台Aと やしの木Bから，同じ距離', perpBis(A, B)], b: ['井戸Dを通り，道OYに垂直な直線の上', perpThrough(D, OY)] },
  { no: '②', pt: 15, a: ['角XOYの内側で，道OXと道OYから同じ距離', BIS], b: ['どくろ岩Cから，ロープ1本分', Circ(C, ROPE)] },
  { no: '③', pt: 15, a: ['どくろ岩Cと 井戸Dから，同じ距離', perpBis(C, D)], b: ['灯台Aから，ロープ1本分', Circ(A, ROPE)] },
];
const inMap = (q, w = W, h = H, m = 0) => q[0] >= m && q[0] <= w - m && q[1] >= m && q[1] <= h - m;
const solve = (c, w = W, h = H) => meet(c.a[1], c.b[1]).filter(q => inMap(q, w, h));
const T = CLUES1.map(c => solve(c)[0]);
const [T1, T2, T3] = T;
const BIG = { no: '大', pt: 30, a: ['宝①と宝②から同じ距離', perpBis(T1, T2)], b: ['宝①と宝③から同じ距離', perpBis(T1, T3)] };
const T4 = solve(BIG)[0];

/* ───── 地図2（伝説の宝） ───── */
const H2 = 122;
const V = [[8, 52], [88, 68], [40, 110]]; /* 3本の道の交わる点 */
const sideLen = i => dist(V[(i + 1) % 3], V[(i + 2) % 3]);
const I = mul(V.reduce((s, v, i) => add(s, mul(v, sideLen(i))), [0, 0]), 1 / [0, 1, 2].reduce((s, i) => s + sideLen(i), 0));
const K = [150, 94], KR = 16, TP = add(K, mul(deg(200), KR)), TAN = Line(TP, perp(sub(TP, K)));
const E = [100, 108], F = [114, 85];
const RIV = through([0, 30], [184, 42]);
const P = [108, 56], Q = [172, 61];
const P2 = sub(mul(foot(P, RIV), 2), P);
const bisAt = i => Ray(V[i], add(unit(sub(V[(i + 1) % 3], V[i])), unit(sub(V[(i + 2) % 3], V[i]))));
const T5 = meet(perpBis(E, F), TAN).filter(q => inMap(q, W, H2))[0];
const T6 = meet(through(P2, Q), RIV)[0];
const T2nd = [I, T5, T6];

/* ───── 地図の部品 ───── */
const icon = {
  lighthouse: (x, y) => poly([[x - 3, y], [x - 1.6, y - 8], [x + 1.6, y - 8], [x + 3, y]], 'fill="#fff" stroke-width="0.4"') + rect(x - 2, y - 11, 4, 3, 'fill="#000"') + line(x - 3, y - 4, x + 3, y - 4, 'stroke-width="0.8"') + line(x - 5.5, y - 11.5, x - 3, y - 10) + line(x + 3, y - 10, x + 5.5, y - 11.5),
  palm: (x, y) => `<path d="M ${x} ${y} q 2 -5 0 -10" fill="none" stroke="#000" stroke-width="1"/>` + [[-7, 2], [-4, -4], [4, -4], [7, 2]].map(([dx, dy]) => `<path d="M ${x} ${y - 10} q ${dx / 2} ${dy - 2.5} ${dx} ${dy}" fill="none" stroke="#000" stroke-width="0.7"/>`).join(''),
  skull: (x, y) => circle(x, y - 6, 4.6, 'fill="#fff" stroke-width="0.5"') + circle(x - 1.7, y - 7, 1.1, 'fill="#000"') + circle(x + 1.7, y - 7, 1.1, 'fill="#000"') + rect(x - 2.2, y - 3.2, 4.4, 2.4, 'fill="#fff"') + line(x - 0.7, y - 3, x - 0.7, y - 1) + line(x + 0.7, y - 3, x + 0.7, y - 1),
  well: (x, y) => rect(x - 3.5, y - 6, 7, 4, 'fill="#fff" stroke-width="0.4"') + line(x - 3, y - 6, x - 3, y - 9) + line(x + 3, y - 6, x + 3, y - 9) + poly([[x - 4.5, y - 9], [x, y - 12], [x + 4.5, y - 9]], 'fill="#999"'),
  rock: (x, y) => poly([[x - 5, y - 1.5], [x - 3, y - 7], [x + 1, y - 8.5], [x + 5, y - 1.5]], 'fill="#ddd" stroke-width="0.4"'),
  hut: (x, y) => rect(x - 3.5, y - 6, 7, 4.5, 'fill="#fff" stroke-width="0.4"') + poly([[x - 4.8, y - 6], [x, y - 10], [x + 4.8, y - 6]], 'fill="#999"') + rect(x - 1, y - 4.5, 2, 3, 'fill="#000"'),
  ship: (x, y) => poly([[x - 6, y - 4], [x + 6, y - 4], [x + 3.5, y - 1.5], [x - 3.5, y - 1.5]], 'fill="#999"') + line(x, y - 4, x, y - 12) + poly([[x + 0.5, y - 11.5], [x + 5, y - 7], [x + 0.5, y - 5.5]], 'fill="#fff"'),
};
const waves = list => list.map(([x, y]) => `<path d="M ${x - 4} ${y} q 2 -2 4 0 t 4 0" fill="none" stroke="#888" stroke-width="0.35"/>`).join('');

/* 地図を描く土台。toS：地図の座標 → SVG の座標 */
function baseMap(w, h) {
  const S = p => [p[0], h - p[1]];
  const seg = (p, q, o = '') => line(...S(p), ...S(q), o);
  const lineIn = (l, o = '') => { /* 直線を地図の枠の中だけかく */
    const ts = [];
    for (const [k, v] of [[0, 0], [0, w], [1, 0], [1, h]]) if (Math.abs(l.d[k]) > 1e-9) ts.push((v - l.p[k]) / l.d[k]);
    const pts = ts.map(t => [t, add(l.p, mul(l.d, t))]).filter(([t, q]) => inMap(q, w, h, -1e-6) && (l.t !== 'ray' || t >= -1e-9)).sort((a, b) => a[0] - b[0]);
    if (l.t === 'ray') pts.unshift([0, l.p]);
    return seg(pts[0][1], pts[pts.length - 1][1], o);
  };
  /* 中心 c，半径 r の弧。角 a0 から a1（度，反時計回り） */
  const arc = (c, r, a0, a1, o = 'stroke-width="0.25"') => {
    const p = add(c, mul(deg(a0), r)), q = add(c, mul(deg(a1), r)), s = S(p), e = S(q);
    return `<path d="M ${f(s[0])} ${f(s[1])} A ${f(r)} ${f(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${f(e[0])} ${f(e[1])}" fill="none" stroke="#000" ${o}/>`;
  };
  const arcTo = (c, q, half = 8, o) => arc(c, dist(c, q), ang(sub(q, c)) - half, ang(sub(q, c)) + half, o);
  const dotAt = (p, o = '') => circle(...S(p), 1.1, `fill="#000" stroke="none" ${o}`);
  const label = (p, s, dx, dy, size = 4, o = '') => text(S(p)[0] + dx, S(p)[1] + dy, s, size, o);
  return { S, seg, lineIn, arc, arcTo, dotAt, label };
}
const place = (m, p, name, ic, big, dx = 0, dy = 5) => icon[ic](m.S(p)[0], m.S(p)[1]) + m.dotAt(p) + m.label(p, name, dx, dy, big, 'font-weight="bold"');
/* 地図1の中身。fs：文字の倍率（小さく印刷するカード用） */
function map1(m, fs = 1) {
  let s = rect(0.4, 0.4, W - 0.8, H - 0.8, 'stroke-width="0.8"');
  s += waves([[10, 8], [171, 10], [176, 80], [9, 96], [136, 9], [178, 125]].filter(([x, y]) => !(x > 116 && y > H - 26)));
  s += m.seg(O, [110, O[1]], 'stroke="#999" stroke-width="1.6"') + m.seg(O, add(O, mul(DY, (H - 4 - O[1]) / DY[1])), 'stroke="#999" stroke-width="1.6"');
  s += m.dotAt(O) + m.label(O, '港O', -6, 4, 4 * fs, 'font-weight="bold"') + m.label([107, O[1]], 'X', 0, -4, 4 * fs, 'font-weight="bold"') + m.label(add(O, mul(DY, 137)), 'Y', -5, 0, 4 * fs, 'font-weight="bold"');
  s += m.label([70, O[1]], '道OX', 0, 4.5, 3.4 * fs) + m.label(add(O, mul(DY, 68)), '道OY', -8, 0, 3.4 * fs);
  s += place(m, A, '灯台A', 'lighthouse', 3.8 * fs, -9.5, 2) + place(m, B, 'やしの木B', 'palm', 3.8 * fs) + place(m, C, 'どくろ岩C', 'skull', 3.8 * fs) + place(m, D, '井戸D', 'well', 3.8 * fs);
  const [lx, ly, lw, lh] = LEGEND, top = H - ly - lh;
  s += rect(lx, top, lw, lh, 'fill="#fff" rx="2"') + text(lx + lw / 2, top + 5, '海ぞくのロープ', 3.8 * fs, 'font-weight="bold"');
  const x0 = lx + (lw - ROPE) / 2, y = top + 13;
  s += line(x0, y, x0 + ROPE, y, 'stroke-width="1"') + line(x0, y - 2.5, x0, y + 2.5, 'stroke-width="0.6"') + line(x0 + ROPE, y - 2.5, x0 + ROPE, y + 2.5, 'stroke-width="0.6"') + text(lx + lw / 2, top + 18, '（長さは，コンパスで写し取る）', 2.8 * fs);
  return s;
}
function map2(m) {
  let s = rect(0.4, 0.4, W - 0.8, H2 - 0.8, 'stroke-width="0.8"');
  s += waves([[12, 112], [172, 114], [66, 10], [20, 8], [168, 12], [72, 108]]);
  /* 川 */
  s += m.lineIn(RIV, 'stroke="#999" stroke-width="2.4"') + m.label(add(RIV.p, mul(RIV.d, 34)), '川 m', 0, 5, 4, 'font-weight="bold"');
  /* 3本の道 */
  [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const u = unit(sub(V[j], V[i])); s += m.seg(add(V[i], mul(u, -7)), add(V[j], mul(u, 7)), 'stroke="#777" stroke-width="1.2"'); });
  s += m.label(mid(V[0], V[1]), '道', 2, 4, 3.4) + m.label(mid(V[1], V[2]), '道', 5, -2, 3.4) + m.label(mid(V[2], V[0]), '道', -5, 0, 3.4);
  /* 池と点T */
  s += circle(...m.S(K), KR, 'fill="#e4e4e4" stroke-width="0.6"') + m.dotAt(K) + m.label(K, '中心K', 0, 4, 3.4) + m.label(K, '池', 0, -6, 4, 'font-weight="bold"') + m.dotAt(TP) + m.label(TP, 'T', 4, 1, 4, 'font-weight="bold"');
  s += place(m, E, '岩E', 'rock', 3.8) + place(m, F, '岩F', 'rock', 3.8) + place(m, P, '小屋P', 'hut', 3.8, 9, 0) + place(m, Q, '船Q', 'ship', 3.8);
  return s;
}
const mapSvg = (w, h, inner, width = w) => svg(width, f(h * width / w), '').replace(/viewBox="[^"]*"/, `viewBox="0 0 ${w} ${h}"`).replace('></svg>', `>${inner}</svg>`);
const studentMap1 = (width = W, fs = 1) => mapSvg(W, H, map1(baseMap(W, H), fs), width);
const studentMap2 = () => mapSvg(W, H2, map2(baseMap(W, H2)));

/* ───── 作図の見本（先生用） ───── */
const treasureMark = (m, p, name) => { const [x, y] = m.S(p); return circle(x, y, 3, 'stroke-width="0.35"') + line(x - 2, y - 2, x + 2, y + 2, 'stroke-width="0.8"') + line(x - 2, y + 2, x + 2, y - 2, 'stroke-width="0.8"') + text(x + 6.5, y - 3, name, 4.2, 'font-weight="bold"'); };
/* 垂直二等分線の作図：2点から同じ半径の弧。交点が2つ */
function bisArcs(p, q) {
  const h = dist(p, q) / 2, r = Math.max(h * 1.25, h + 6), k = Math.sqrt(r * r - h * h), u = unit(perp(sub(q, p)));
  return [add(mid(p, q), mul(u, k)), add(mid(p, q), mul(u, -k))];
}
const drawBis = (m, p, q) => bisArcs(p, q).map(x => m.arcTo(p, x) + m.arcTo(q, x)).join('') + m.lineIn(perpBis(p, q), 'stroke-width="0.3"');
/* 点 p を通り直線 l に垂直な直線の作図（p が l の外）。l 上の2点と，反対側の交点 */
function perpParts(p, l) {
  const h = foot(p, l), d = dist(p, h), r = d + 6, c = Math.sqrt(r * r - d * d), M = add(h, mul(l.d, c)), N = add(h, mul(l.d, -c));
  const r2 = c * 1.25, k = Math.sqrt(r2 * r2 - c * c), K2 = add(h, mul(unit(sub(h, p)), k));
  return { M, N, K: K2 };
}
function drawPerp(m, p, l) {
  const { M, N, K: K2 } = perpParts(p, l);
  return m.arcTo(p, M, 5) + m.arcTo(p, N, 5) + m.arcTo(M, K2) + m.arcTo(N, K2) + m.lineIn(perpThrough(p, l), 'stroke-width="0.3"');
}
/* 角の二等分線の作図 */
function angleParts(o, u, v, r = 30) {
  const M = add(o, mul(u, r)), N = add(o, mul(v, r)), h = dist(M, N) / 2, r2 = h * 1.5, k = Math.sqrt(r2 * r2 - h * h);
  return { M, N, K: add(mid(M, N), mul(unit(add(u, v)), k)) };
}
function drawAngle(m, o, u, v, r) {
  const { M, N, K: K2 } = angleParts(o, u, v, r);
  return m.arcTo(o, M, 6) + m.arcTo(o, N, 6) + m.arcTo(M, K2) + m.arcTo(N, K2) + m.lineIn(Ray(o, add(u, v)), 'stroke-width="0.3"');
}
function answer1() {
  const m = baseMap(W, H);
  let s = map1(m);
  s += drawBis(m, A, B) + drawPerp(m, D, OY);
  s += drawAngle(m, O, DX, DY) + m.arcTo(C, T2, 22);
  s += drawBis(m, C, D) + m.arcTo(A, T3, 18);
  s += `<g stroke-dasharray="3 1.5">${drawBis(m, T1, T2)}${drawBis(m, T1, T3)}</g>`;
  s += T.map((t, i) => treasureMark(m, t, '①②③'[i])).join('') + treasureMark(m, T4, '大');
  return mapSvg(W, H, s);
}
function answer2() {
  const m = baseMap(W, H2);
  let s = map2(m);
  /* 内心 */
  s += [0, 1].map(i => drawAngle(m, V[i], unit(sub(V[(i + 1) % 3], V[i])), unit(sub(V[(i + 2) % 3], V[i])), 20)).join('');
  /* 接線：KT をのばし，T から同じ長さの2点 → その垂直二等分線 */
  const u = unit(sub(TP, K)), M1 = add(TP, mul(u, 10)), N1 = add(TP, mul(u, -10));
  s += m.seg(K, add(TP, mul(u, 14)), 'stroke-width="0.25"') + m.arcTo(TP, M1, 12) + m.arcTo(TP, N1, 12) + drawBis(m, M1, N1) + drawBis(m, E, F);
  /* 川で折り返す */
  const fp = foot(P, RIV), half = 20, M2 = add(fp, mul(RIV.d, half)), N2 = add(fp, mul(RIV.d, -half));
  s += m.arcTo(P, M2, 6) + m.arcTo(P, N2, 6) + m.arcTo(M2, P2) + m.arcTo(N2, P2) + m.seg(P2, Q, 'stroke-width="0.4"') + m.seg(P, T6, 'stroke-width="0.4" stroke-dasharray="2 1"') + m.seg(P, P2, 'stroke-width="0.25" stroke-dasharray="1 1"') + m.dotAt(P2) + m.label(P2, "P'", -4, 2, 4);
  s += T2nd.map((t, i) => treasureMark(m, t, '④⑤⑥'[i])).join('');
  return mapSvg(W, H2, s);
}

/* 例の図：円は2回交わるが，地図の中はひとつ */
function exampleFig() {
  const w = 56, h = 40, m = baseMap(w, h), a = [13, 7], b = [43, 7], r = 27;
  const x = meet(perpBis(a, b), Circ(a, r)).filter(q => inMap(q, w, h))[0];
  let s = rect(0.3, 0.3, w - 0.6, h - 0.6, 'stroke-width="0.6"');
  s += m.lineIn(perpBis(a, b), 'stroke-width="0.3"') + m.arc(a, r, 25, 75, 'stroke-width="0.35"') + m.dotAt(a) + m.dotAt(b) + m.label(a, 'A', -4, 1, 4) + m.label(b, 'B', 4, 1, 4) + treasureMark(m, x, '宝');
  return { svg: mapSvg(w, h, s), pts: meet(perpBis(a, b), Circ(a, r)).filter(q => inMap(q, w, h)), x };
}

/* ───── 生徒用 ───── */
const clueRow = c => `<tr><th style="width:17mm">宝${c.no}<br><span class="small">${c.pt}点</span></th><td class="l">ア　${c.a[0]}<br>イ　${c.b[0]}</td><td style="width:14mm"></td></tr>`;
const p1 = () => `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.3mm;font-size:9.6pt;line-height:1.55">
<h3 style="margin:0">ルール（30秒で読める）　手がかりの<b>両方にぴったり合う点</b>に宝がある</h3>
<p>● 班（3〜4人）で挑戦。ただし<b>全員が自分の地図に</b>作図する。</p>
<p>● 道具は<b>コンパスと定規</b>（定規は線を引くだけ）。分度器は使わない。</p>
<p>● 見つけたら ✕。作図の線は<b>消さない</b>。場所は ● が基準。<b>地図の外は数えない</b>。</p>
<p>● 班の全員の ✕ が同じ所になったら（紙を重ねて光にすかす），先生を呼ぶ。</p>
<p>● 先生が1枚を選んで判定。ずれ<b>3mm以内</b>（大宝は5mm）で成功。失敗は1分後にもう1回。</p>
<p>● <b>大宝がいちばん早い班は＋10点</b>。合計点で勝負（同点は大宝が早い班の勝ち）。</p></div>
<div style="flex:none;text-align:center">${exampleFig().svg}<div class="small" style="line-height:1.35">例：「AとBから同じ距離」<br>＋「Aから一定の距離」</div></div></div></div>
<h2>ミッション1　海ぞくの地図（ア と イ の両方に合う場所をさがせ）</h2>
${studentMap1()}
<table class="t" style="font-size:9.4pt;line-height:1.4"><tr><th>宝</th><th>手がかり</th><th>判定</th></tr>${CLUES1.map(clueRow).join('')}
<tr><th>大宝<br><span class="small">${BIG.pt}点</span></th><td class="l"><b>宝①・②・③の3か所から，同じ距離</b>の場所。（3つの宝を全部見つけた班だけが挑戦できる）</td><td></td></tr></table>`;

const CLUES2 = [
  ['④', 20, '<b>3本の道</b>で囲まれた三角形の<b>内側</b>で，3本の道すべてから同じ距離の場所。'],
  ['⑤', 20, '<b>点Tで池の円に接する直線</b>の上にあって，<b>岩Eと岩Fから同じ距離</b>の場所。'],
  ['⑥', 30, '<b>小屋P</b>を出て，<b>川m</b>で水をくみ，<b>船Q</b>へ行く。歩く道のりが<b>いちばん短くなる</b>水くみ場。'],
];
const p2 = () => `
<h2>ミッション2　伝説の宝（むずかしい！　班で相談してよい）</h2>
${studentMap2()}
<table class="t" style="font-size:9.6pt;line-height:1.45"><tr><th style="width:17mm">宝</th><th>手がかり</th><th style="width:14mm">判定</th></tr>
${CLUES2.map(([n, p, s]) => `<tr><th>宝${n}<br><span class="small">${p}点</span></th><td class="l">${s}</td><td></td></tr>`).join('')}</table>
<p class="small">こまったら：④「角の内側で，2本の道から同じ距離の点は，どんな線の上？」　⑤「円の接線と，接点を通る半径は，どんな角？」　⑥「P を川の向こう側に折り返した点 P' を考える。」</p>
<div class="box" style="line-height:1.9"><b>きまりを言葉で書こう</b><br>
① 「2点A，Bから同じ距離」の点を全部集めると　（　　　　　　　　　　　　　　　　　　　）<br>
② 手がかりが2つでも，宝の場所が<b>2か所</b>になることがある。どんなとき？<br><div style="height:13mm;border-bottom:0.2mm dashed #777"></div>
</div>
<div class="box">ふり返り：作図が「役に立った」と思ったのは？（　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　）</div>`;

const WORDS = `<div class="box small" style="line-height:1.7"><b>使える手がかり</b><br>・●と●から同じ距離<br>・道OXと道OYから同じ距離<br>　（角XOYの内側）<br>・●からロープ1本分<br>・●を通り，道OX（または道OY）<br>　に垂直な直線の上<br>（道は定規でのばしてよい）</div>`;
const card = (title, note, foot_) => `<h2>${title}</h2><div class="row" style="gap:3mm"><div style="flex:none">${studentMap1(116, 1.25)}</div><div class="col" style="font-size:9.4pt;gap:1.5mm">
<p class="small">${note}</p><p>作った人（　　　　　）</p><p>手がかり ア</p><div class="write" style="height:13mm"></div><p>手がかり イ</p><div class="write" style="height:13mm"></div>${foot_}</div></div>`;
const p3 = () => `
<h2>ミッション3　きみが海ぞくだ！　宝をかくして，友だちに挑戦状を出そう</h2>
<div class="row"><div class="col small" style="line-height:1.7"><p>① 下の「ひかえ」に手がかり2つを決めて，<b>自分で作図して</b>宝が<b>ちょうど1か所</b>になることを確かめる（0か所・2か所は失格）。<br>② 同じ手がかりを「挑戦状」に書き写し，切り取ってわたす。<br>③ 友だちの✕が自分の宝から3mm以内なら<b>2人に20点</b>。友だちが2か所見つけたら，作った人は−10点。</p></div><div style="width:66mm">${WORDS}</div></div>
${card('ひかえ（自分用）', 'ここで作図して，答えを確かめる。', '<p>確かめ：地図の中で（　<b>1か所</b>　・　それ以外　）</p>')}
<div style="border-top:0.4mm dashed #000;position:relative;margin:1mm 0 0"><span class="small" style="position:absolute;top:-2.8mm;left:0;background:#fff;padding-right:2mm">✂ 切り取る</span></div>
${card('挑戦状（友だちにわたす）', '解く人は，この地図に作図しよう。', '<p>解いた人（　　　　　）</p><p>判定（　成功　・　失敗　）</p>')}`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜5分', 'ルール。基本の作図（垂直二等分線・角の二等分線・垂線・長さを写す）を黒板で30秒ずつ思い出す。'],
  ['5〜20分', 'ミッション1（宝①②③）。班で教え合ってよいが，作図は各自。判定は先生が回る。'],
  ['20〜25分', '大宝。3つの宝がずれていると大宝もずれる。あせらず，ていねいに。'],
  ['25〜37分', 'ミッション2（伝説の宝）。④はどの班もできる。⑥は1班でもできたら全体で紹介。'],
  ['37〜47分', 'ミッション3。自分で作る → 切り取って班の外の人と交換 → 判定。'],
  ['47〜50分', '点の発表と，「きまりを言葉で書こう」を2〜3人に読んでもらう → ふり返り。'],
];
const mm = t => `左から <b>${Math.round(t[0])}mm</b>，下から <b>${Math.round(t[1])}mm</b>`;
const t1 = () => `
<div class="box"><b>ねらい</b>：「ある条件を満たす点の集まり」と基本の作図を結びつける。2点から等距離＝垂直二等分線，2辺から等距離＝角の二等分線，1点から一定の距離＝円，直線に垂直＝垂線。2つの条件を両方満たす点は<b>交点</b>であることを使う。<br>
<b>準備</b>：このプリント（1・2枚目は両面，3ページ目は切り取るので<b>片面</b>で別の紙），コンパス，定規。<b>倍率100%（実際の大きさ）で印刷する</b>（ロープが5cm）。倍率がちがっても解けるが，下の位置の表は使えないので，先生用2・3ページ目の答えの図も同じ倍率で印刷して重ねる。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>判定のしかた（5秒でできる）</h2>
<table class="t"><tr><th>宝</th><th>正しい位置（地図の左の辺・下の辺からの長さ）</th><th>使う作図</th></tr>
<tr><td>①</td><td>${mm(T1)}</td><td class="l">ABの垂直二等分線 と Dを通るOYの垂線</td></tr>
<tr><td>②</td><td>${mm(T2)}</td><td class="l">角XOYの二等分線 と Cを中心とする半径ロープの円</td></tr>
<tr><td>③</td><td>${mm(T3)}</td><td class="l">CDの垂直二等分線 と Aを中心とする半径ロープの円</td></tr>
<tr><td>大</td><td>${mm(T4)}</td><td class="l">宝を結ぶ2つの線分の垂直二等分線（3点を通る円の中心）</td></tr>
<tr><td>④</td><td>${mm(I)}</td><td class="l">三角形の2つの角の二等分線（内心）</td></tr>
<tr><td>⑤</td><td>${mm(T5)}</td><td class="l">Tを通る KT の垂線（接線） と EFの垂直二等分線</td></tr>
<tr><td>⑥</td><td>${mm(T6)}</td><td class="l">P の垂線で P' をとり，P'Q と川の交点</td></tr></table>
<p class="small">定規を地図の枠に当てて，左から・下からの2つを測る。2・3ページ目の答えの図を，生徒の紙に<b>重ねて窓にかざす</b>方法でもよい（枠を合わせる）。</p>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>手がかりアだけで宝の場所を決めつける →「アに合う点は，1つだけ？　ほかにもある？」</li>
<li>円が地図の外まで行って止まる →「地図の中で交わる所だけでよい。どこで交わる？」</li>
<li>垂線の弧が道と交わらない →「点から道までより長くコンパスを開こう」</li>
<li>②で角の二等分線が「どの角」かわからない →「港Oを中心に弧をかく。OXとOYの両方と交わる？」</li>
<li>⑥で「Pから川へ垂直に行く」と考える →「それだと川から船までが長くなる。川の向こうにPの鏡があったら？」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>黒板に班の名前と点を書き，宝をゲットするたびに書きたす。大宝は「3つの宝が合っていないと出ない」と予告しておく。</li>
<li>大宝に円をかいてみさせる（中心が大宝，宝①を通る）。3つの宝が全部円の上にのると歓声が出る。</li></ul>`;

const t2 = () => `
<h2>ミッション1の答え（実際の大きさ）　点線は大宝の作図</h2>
${answer1()}
<p class="small">②の円は角の二等分線と2回，③の円もCDの垂直二等分線と2回交わるが，もう一方は<b>地図の外</b>（または角の外）なので，宝は1か所に決まる。</p>
<h2>ミッション3の手がかりの例（どれも地図の中でちょうど1か所）</h2>
<table class="t" style="font-size:9pt"><tr><th>手がかり ア</th><th>手がかり イ</th><th>場所</th></tr>${EXAMPLES.map(c => `<tr><td class="l">${c.a[0]}</td><td class="l">${c.b[0]}</td><td>${solve(c).map(mm).join('<br>')}</td></tr>`).join('')}</table>
<p class="small"><b>2か所になる例</b>：「${BAD.a[0]}」＋「${BAD.b[0]}」。円と直線が地図の中で2回交わるから。</p>`;

const t3 = () => `
<h2>ミッション2の答え（実際の大きさ）</h2>
${answer2()}
<ul class="small"><li>④：角の二等分線を2本かけば，3本目も同じ点を通る（内心）。道から同じ距離の点は，三角形の外にもあるので「内側」と指定している。</li>
<li>⑤：円の接線は，接点を通る半径に垂直。KTをのばし，Tを通る垂線をかく。</li>
<li>⑥：川で折り返すと PW＝P'W なので，PW＋WQ＝P'W＋WQ。いちばん短いのは P'，W，Q が<b>一直線</b>のとき。</li></ul>
<h2>「きまりを言葉で書こう」の答え</h2>
<p>① 線分ABの<b>垂直二等分線</b>（の上の点全部）。　② <b>円と直線</b>（または円と円）の手がかりで，交わる点が2つとも地図の中にあるとき。もう1つ手がかりをたすと決まる。</p>`;

/* ミッション3の例と悪い例 */
const EXAMPLES = [
  { a: ['灯台Aとどくろ岩Cから同じ距離', perpBis(A, C)], b: ['やしの木Bから，ロープ1本分', Circ(B, ROPE)] },
  { a: ['灯台Aと井戸Dから同じ距離', perpBis(A, D)], b: ['どくろ岩Cを通り，道OYに垂直な直線の上', perpThrough(C, OY)] },
];
const BAD = { a: ['やしの木Bと井戸Dから同じ距離', perpBis(B, D)], b: ['やしの木Bから，ロープ1本分', Circ(B, ROPE)] };

module.exports = {
  id: 'sakuzu1', no: 26,
  title: '作図で宝さがし',
  kind: '作図', grade: '中1', prep: 'コンパス・定規（3ページ目は別紙）',
  lead: '手がかりを作図に直せ！　コンパスと定規だけで海ぞくの宝を掘り当てる班対抗レース',
  get student() { return [p1(), p2(), p3()]; },
  get teacher() { return [t1(), t2(), t3()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('sakuzu1: ' + m); };
    const check = (name, c, w, h, m = 8) => {
      const all = meet(c.a[1], c.b[1]), inside = all.filter(q => inMap(q, w, h));
      need(inside.length === 1, `${name}：地図の中の点が${inside.length}個`);
      need(inMap(inside[0], w, h, m), `${name}：枠に近すぎる ${inside[0].map(Math.round)}`);
      for (const q of all) if (q !== inside[0] && dist(q, inside[0]) > 1e-6) need(!inMap(q, w, h, -6), `${name}：もう1つの交点が枠のすぐ外 ${q.map(Math.round)}`);
      need(cross(c.a[1], c.b[1], inside[0]) >= 35, `${name}：交わる角が小さい`);
      return inside[0];
    };
    CLUES1.forEach((c, i) => need(dist(check('宝' + c.no, c, W, H, 12), T[i]) < 1e-9, '宝の一致'));
    check('大宝', BIG, W, H, 12);
    need(Math.abs(dist(T4, T1) - dist(T4, T2)) < 1e-6 && Math.abs(dist(T4, T1) - dist(T4, T3)) < 1e-6, '大宝は3点から等距離');
    /* 手がかりの言葉どおりか */
    need(Math.abs(dist(T1, A) - dist(T1, B)) < 1e-6 && Math.abs(dot(sub(T1, D), DY)) < 1e-6, '①');
    need(Math.abs(distLine(T2, OX) - distLine(T2, OY)) < 1e-6 && Math.abs(dist(T2, C) - ROPE) < 1e-6 && ang(sub(T2, O)) > 0 && ang(sub(T2, O)) < 68, '②');
    need(Math.abs(dist(T3, C) - dist(T3, D)) < 1e-6 && Math.abs(dist(T3, A) - ROPE) < 1e-6, '③');
    /* 宝が目印・道・ロープ欄に重ならない */
    const marks = [O, A, B, C, D];
    [T1, T2, T3, T4].forEach((t, i, all) => {
      need(marks.every(p => dist(t, p) >= 16) && distLine(t, OX) >= 11 && distLine(t, OY) >= 11, '目印に近い ' + i);
      need(!(t[0] > LEGEND[0] - 4 && t[1] < LEGEND[1] + LEGEND[3] + 4), 'ロープ欄に重なる');
      all.forEach((u, j) => need(i === j || dist(t, u) >= 20, '宝どうしが近い'));
    });
    /* 模範の作図の点が地図の中にある */
    const pp = perpParts(D, OY), an = angleParts(O, DX, DY);
    [...bisArcs(A, B), ...bisArcs(C, D), ...bisArcs(T1, T2), ...bisArcs(T1, T3), pp.M, pp.N, pp.K, an.M, an.N, an.K].forEach(q => need(inMap(q, W, H, 1), '作図の点が地図の外 ' + q.map(Math.round)));
    need(onLocus(pp.M, OY) && onLocus(pp.N, OY), '垂線の足の両側に道がある');
    /* 伝説の宝 */
    const sides = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => through(V[i], V[j]));
    need(sides.every(s => Math.abs(distLine(I, s) - distLine(I, sides[0])) < 1e-6), '内心');
    need(meet(bisAt(0), bisAt(1)).length === 1 && dist(meet(bisAt(0), bisAt(1))[0], I) < 1e-6, '二等分線の交点');
    check('⑤', { a: [0, perpBis(E, F)], b: [0, TAN] }, W, H2);
    need(Math.abs(distLine(K, TAN) - KR) < 1e-6 && dist(T5, K) > KR + 4, '接線');
    need(Math.abs(dist(T5, E) - dist(T5, F)) < 1e-6, '⑤は等距離');
    const way = w => dist(P, w) + dist(w, Q);
    for (let t = -200; t <= 200; t += 0.25) need(way(add(foot(P, RIV), mul(RIV.d, t))) >= way(T6) - 1e-9, '⑥より短い道がある');
    const side = p => Math.sign((p[0] - RIV.p[0]) * RIV.d[1] - (p[1] - RIV.p[1]) * RIV.d[0]);
    need(side(P) === side(Q) && side(P2) !== side(P) && inMap(P2, W, H2, 5), "P' が地図の中にある");
    need(inMap(T6, W, H2, 8) && dist(T6, foot(P, RIV)) > 15 && dist(T6, foot(Q, RIV)) > 15, '⑥の位置');
    T2nd.forEach((t, i) => { need(inMap(t, W, H2, 8), '伝説の宝が枠に近い'); need([E, F, P, Q, K].every(p => dist(t, p) >= 16), '伝説の宝が目印に近い ' + i); });
    need(distLine(T5, RIV) > 20 && sides.every(s => distLine(T6, s) > 8), '伝説の宝が川や道に近い');
    /* 例と悪い例 */
    const ex = exampleFig(); need(ex.pts.length === 1 && inMap(ex.x, 56, 40, 4), '例の図');
    EXAMPLES.forEach((c, i) => check('例' + i, c, W, H, 8));
    need(solve(BAD).length === 2, '悪い例が2か所でない ' + solve(BAD).length);
  },
};
