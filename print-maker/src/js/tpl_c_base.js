/* ================================================================
   中2・中3 の共通道具：多項式・根号をふくむ数・図形の座標計算
   （tpl_c2_*.js / tpl_c3_*.js で使う。トップレベルの名前は c 接頭辞などで重ならないようにする）
   ================================================================ */
'use strict';

/* ---------- 多項式 ----------
   Map（単項式のキー → 係数 Fr）。キーは文字と次数をアルファベット順に並べたもの（'x2y' は x²y，'' は定数）
   pm(3, 'x2y') で 3x²y を作る */
const cMonoParse = (key) => { const o = {}; const re = /([a-z])(\d*)/g; let m; while ((m = re.exec(key))) o[m[1]] = (o[m[1]] || 0) + (m[2] ? Number(m[2]) : 1); return o; };
const cMonoKey = (o) => Object.keys(o).filter((v) => o[v]).sort().map((v) => v + (o[v] > 1 ? o[v] : '')).join('');
const cMonoDeg = (k) => Object.values(cMonoParse(k)).reduce((s, e) => s + e, 0);
const pm = (c, key) => { const p = new Map(); if (F(c).n !== 0) p.set(cMonoKey(cMonoParse(key || '')), F(c)); return p; };
function pAdd(p, q) { const r = new Map(p); q.forEach((c, k) => { const v = (r.get(k) || F(0)).add(c); if (v.n === 0) r.delete(k); else r.set(k, v); }); return r; }
const pNeg = (p) => { const r = new Map(); p.forEach((c, k) => r.set(k, c.neg())); return r; };
const pSub = (p, q) => pAdd(p, pNeg(q));
const pSc = (p, k) => { const r = new Map(); k = F(k); if (k.n === 0) return r; p.forEach((c, key) => r.set(key, c.mul(k))); return r; };
function pMul(p, q) {
  let r = new Map();
  p.forEach((c1, k1) => q.forEach((c2, k2) => { const a = cMonoParse(k1), b = cMonoParse(k2); Object.keys(b).forEach((v) => { a[v] = (a[v] || 0) + b[v]; }); r = pAdd(r, new Map([[cMonoKey(a), c1.mul(c2)]])); }));
  return r;
}
const pPow = (p, n) => { let r = pm(1, ''); for (let i = 0; i < n; i++) r = pMul(r, p); return r; };
const pSum = (...ps) => ps.reduce((a, b) => pAdd(a, b), new Map());
/* 単項式でわる（わりきれないときは例外） */
function pDivMono(p, q) {
  const [[kq, cq]] = [...q], b = cMonoParse(kq), r = new Map();
  p.forEach((c, k) => { const a = cMonoParse(k); Object.keys(b).forEach((v) => { a[v] = (a[v] || 0) - b[v]; if (a[v] < 0) throw new Error('わりきれない'); }); r.set(cMonoKey(a), c.div(cq)); });
  return r;
}
const pEq = (p, q) => pSub(p, q).size === 0;
/* 並べ方：次数の高い順 → 前の文字の次数が高い順（x²+2xy+y²） */
function pTerms(p) {
  return [...p].sort((A, B) => {
    const da = cMonoDeg(A[0]), db = cMonoDeg(B[0]); if (da !== db) return db - da;
    const a = cMonoParse(A[0]), b = cMonoParse(B[0]);
    for (const v of 'abcdefghijklmnopqrstuvwxyz') { const d = (b[v] || 0) - (a[v] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  });
}
const cMonoTx = (k) => { const o = cMonoParse(k); return Object.keys(o).sort().map((v) => v + (o[v] > 1 ? `^{${o[v]}}` : '')).join(''); };
/* 係数（絶対値）と文字：1x → x，\frac{1}{2}x */
const cCoefTx = (ab, k) => (k ? (ab.eq(1) ? '' : ab.d === 1 ? String(ab.n) : `\\frac{${ab.n}}{${ab.d}}`) + cMonoTx(k) : tx(ab));
function pTx(p) {
  const ts = pTerms(p);
  if (!ts.length) return '0';
  return ts.map(([k, c], i) => (c.n < 0 ? '-' : i ? '+' : '') + cCoefTx(c.abs(), k)).join('');
}
/* 分数係数の多項式を 1 つの分数で：\frac{5x-y}{6}（全部負なら -\frac{x+y}{6}） */
function pTxFrac(p) {
  let D = 1; p.forEach((c) => { D = lcm(D, c.d); });
  if (D === 1) return pTx(p);
  const q = pSc(p, D), neg = [...q.values()].every((c) => c.n < 0);
  return (neg ? '-' : '') + `\\frac{${pTx(neg ? pNeg(q) : q)}}{${D}}`;
}
/* かっこでくくった形（単項式でなければ ( ) をつける） */
const pPar = (p) => (p.size === 1 && [...p.values()][0].n > 0 ? pTx(p) : `(${pTx(p)})`);
function pEval(p, vals) {
  let s = F(0);
  p.forEach((c, k) => { const o = cMonoParse(k); let t = F(c); Object.keys(o).forEach((v) => { t = t.mul(F(vals[v]).pow(o[v])); }); s = s.add(t); });
  return s;
}
/* 一次式 ax+b（a,b は数）を多項式に */
const pLin = (a, v, b) => pAdd(pm(a, v), pm(b || 0, ''));

/* ---------- 根号をふくむ数 ----------
   Map（√の中（平方因数なし）→ 係数 Fr）。キー 1 は有理数の部分。rq(3, 8) は 3√8 = 6√2 */
function sqSimp(n) { let k = 1, m = n; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return [k, m]; }
const rq = (c, m) => { const [k, s] = sqSimp(m === undefined ? 1 : m), r = new Map(); if (F(c).n !== 0) r.set(s, F(c).mul(k)); return r; };
const rAdd = pAdd, rNeg = pNeg, rSub = pSub, rSc = pSc;
function rMul(p, q) { let r = new Map(); p.forEach((c1, m1) => q.forEach((c2, m2) => { r = rAdd(r, rq(c1.mul(c2), m1 * m2)); })); return r; }
const rVal = (p) => { let s = 0; p.forEach((c, m) => { s += c.v * Math.sqrt(m); }); return s; };
const rIsRat = (p) => [...p.keys()].every((m) => m === 1);
/* c√m の TeX（係数が分数なら \frac{2\sqrt{3}}{3} の形） */
function rTermTx(c, m) {
  const ab = c.abs();
  if (m === 1) return tx(ab);
  const num = (ab.n === 1 ? '' : String(ab.n)) + `\\sqrt{${m}}`;
  return ab.d === 1 ? num : `\\frac{${num}}{${ab.d}}`;
}
/* 並べ方：正の有理数（5+2√6）→ 正の根号の項 → 負の根号の項（√6-4√3）→ 負の有理数（√7-2） */
function rTx(p) {
  const rat = p.get(1), rads = [...p].filter(([m]) => m !== 1).sort((A, B) => (B[1].n > 0) - (A[1].n > 0) || A[0] - B[0]);
  const order = rat && rat.n > 0 ? [[1, rat]].concat(rads) : rads.concat(rat ? [[1, rat]] : []);
  if (!order.length) return '0';
  return order.map(([m, c], i) => (c.n < 0 ? '-' : i ? '+' : '') + rTermTx(c, m)).join('');
}
/* √n を簡単にした形の TeX（√12 → 2√3） */
const sqTx = (n) => rTx(rq(1, n));

/* ---------- 図形の座標計算 ---------- */
const G2 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: (a) => Math.hypot(a[0], a[1]), dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  dir: (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)],
  pr: (c, r, deg) => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)],
  rot: (p, c, deg) => { const t = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(t) - y * Math.sin(t), c[1] + x * Math.sin(t) + y * Math.cos(t)]; },
  /* 直線 ab と直線 cd の交点 */
  inter: (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; return [a[0] + r[0] * t, a[1] + r[1] * t]; },
  /* 点 p から直線 ab へおろした垂線の足／直線 ab についての対称な点 */
  foot: (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [a[0] + d[0] * t, a[1] + d[1] * t]; },
  refl: (p, a, b) => { const f = G2.foot(p, a, b); return [2 * f[0] - p[0], 2 * f[1] - p[1]]; },
  /* ∠avb（0〜180°） */
  ang: (v, a, b) => { const x1 = a[0] - v[0], y1 = a[1] - v[1], x2 = b[0] - v[0], y2 = b[1] - v[1]; return (Math.acos(Math.max(-1, Math.min(1, (x1 * x2 + y1 * y2) / (Math.hypot(x1, y1) * Math.hypot(x2, y2))))) * 180) / Math.PI; },
  /* 向き（度，0〜360） */
  deg: (a, b) => ((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 360) % 360,
  area: (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; },
};
/* 三角形の頂点を，指定した 3 つの角（度）と底辺の長さから作る（A は上，B は左下，C は右下） */
function cTriByAngles(B0, C0, angB, angC) {
  const A = G2.inter(B0, G2.pr(B0, 1, angB), C0, G2.pr(C0, 1, 180 - angC));
  return [A, B0, C0];
}
/* 点の名前の置き場所：P から出る線（nbrs の点への向き）のすきまがいちばん広い向きに近い方位（DK.pt の pos）を返す。
   方位ごとの文字の中心の向き（度）：e 0，ne 45，n 90，nw 135，w 180，sw 215，s 270，se 325 */
function cPos(P, nbrs) {
  const dirs = { e: 0, ne: 45, n: 90, nw: 135, w: 180, sw: 215, s: 270, se: 325 };
  const angs = nbrs.map((q) => ((Math.atan2(q[1] - P[1], q[0] - P[0]) * 180) / Math.PI + 360) % 360).sort((a, b) => a - b);
  if (!angs.length) return 'ne';
  let best = -1, bis = 45;
  angs.forEach((a, i) => { const b = i + 1 < angs.length ? angs[i + 1] : angs[0] + 360, g = b - a; if (g > best) { best = g; bis = (a + g / 2) % 360; } });
  let pick = 'ne', dm = 999;
  Object.keys(dirs).forEach((k) => { const dd = Math.abs(((dirs[k] - bis + 540) % 360) - 180); if (dd < dm) { dm = dd; pick = k; } });
  return pick;
}
/* 点と名前：nbrs への線のすきまのうち，いちばん広いすきまのまん中の向きに名前を置く。
   すきまがせまいほど遠くに置き，線と重ならないようにする */
function cPtG(P, name, nbrs, segs) {
  /* segs：P の近く（0.9 目もり以内）を通る線分もよける（その線分への垂線の足の向きを足す） */
  nbrs = nbrs.slice(); (segs || []).forEach(([a, b]) => { const f = G2.foot(P, a, b), t = ((f[0] - a[0]) * (b[0] - a[0]) + (f[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); const q = G2.lerp(a, b, Math.max(0, Math.min(1, t))), d = G2.dist(P, q); if (d > 1e-6 && d < 0.9) nbrs.push(q); });
  const angs = nbrs.map((q) => ((Math.atan2(q[1] - P[1], q[0] - P[0]) * 180) / Math.PI + 360) % 360).sort((a, b) => a - b);
  let best = 360, bis = 60;
  if (angs.length) { best = -1; angs.forEach((a, i) => { const b = i + 1 < angs.length ? angs[i + 1] : angs[0] + 360, g = b - a; if (g > best) { best = g; bis = (a + g / 2) % 360; } }); }
  const half = (Math.min(best, 180) * Math.PI) / 360, d = Math.max(13, Math.min(28, 9.5 / Math.sin(half)));
  return DK.pt(P, name, Math.round(bis), { pd: Math.round(d) });
}
/* 点 P の名前を ∠XPY の中（二等分線の向き）に置く。角がせまいほど遠くに置く（辺の外側に長さの弧があるときなど） */
function cPtIn(P, name, X, Y) {
  const ux = G2.mul(G2.sub(X, P), 1 / G2.dist(X, P)), uy = G2.mul(G2.sub(Y, P), 1 / G2.dist(Y, P)), half = (G2.ang(P, X, Y) * Math.PI) / 360;
  return DK.pt(P, name, Math.round(G2.deg([0, 0], G2.add(ux, uy))), { pd: Math.round(Math.max(13, Math.min(28, 9.5 / Math.sin(half)))) });
}
/* 文字の組（証明・相似などで，頂点の名前を変えて出す） */
const C_NAMES = [['A', 'B', 'C', 'D', 'E', 'F'], ['P', 'Q', 'R', 'S', 'T', 'U']];
/* 度数表示つきの角（x など） */
const cDeg = (v) => `${v}°`;

