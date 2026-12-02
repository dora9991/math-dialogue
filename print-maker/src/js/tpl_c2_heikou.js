/* ================================================================
   中2　平行と合同（図形の調べ方）
   図は実際の角度どおりに作る（検算は図の座標から角を測り直す）
   ================================================================ */
'use strict';
const C2ANGQ = '次の問いに答えなさい。';
const C2ANGX = '右の図で，$\\angle x$ の大きさを求めなさい。';
/* 角の印（v を頂点に，a 方向と b 方向のあいだ） */
const cAng = (v, a, b, s, r) => DK.ang(v, a, b, s, { r: r || 0.9 });
const cDir = (p, deg, t) => G2.add(p, G2.mul(G2.dir(deg), t));
/* 平行線 ℓ，m（横の直線）と平行の印 */
function cParallel(x0, x1, H, names) {
  const o = [DK.seg([x0, H], [x1, H], { w: 1.8, mk: 'p1' }), DK.seg([x0, 0], [x1, 0], { w: 1.8, mk: 'p1' })];
  if (names !== false) o.push(DK.txt([x1 + 0.45, H], 'ℓ', { sz: 16 }), DK.txt([x1 + 0.45, 0], 'm', { sz: 16 }));
  return o;
}

/* ---- 平行線と角（同位角・錯角・対頂角） ---- */
T({ id: 'heikou_parallel', unit: 'heikou', name: '平行線と角（同位角・錯角・対頂角）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '平行線 同位角 錯角 対頂角 角度',
  gen(r) {
    const phi = r.pick([40, 50, 55, 60, 65, 70, 75, 110, 115, 120, 125, 130]), H = 4, T2 = [0, 0], T1 = cDir(T2, phi, H / exSD(phi));
    const U = (T) => cDir(T, phi, 1), Dn = (T) => cDir(T, phi + 180, 1), Rt = (T) => G2.add(T, [1, 0]), Lf = (T) => G2.add(T, [-1, 0]);
    const pairs = [['u', 'r'], ['u', 'l'], ['d', 'l'], ['d', 'r']], val2 = (pr) => (pr[0] === 'u') === (pr[1] === 'r') ? phi : 180 - phi;
    const P = (T, pr) => [T, pr[0] === 'u' ? U(T) : Dn(T), pr[1] === 'r' ? Rt(T) : Lf(T)];
    const [pg, py] = r.sample(pairs, 2), px = r.pick(pairs), g = val2(pg);
    const objs = cParallel(-4.5, 5.5, H).concat([DK.seg(cDir(T2, phi + 180, 1.8), cDir(T1, phi, 1.8), { w: 1.6 })]);
    const [v1, a1, b1] = P(T1, pg), [v2, a2, b2] = P(T2, px), [v3, a3, b3] = P(T1, py);
    objs.push(cAng(v1, a1, b1, `${g}°`, 0.8), cAng(v2, a2, b2, 'x', 0.8), cAng(v3, a3, b3, 'y', 1.25));
    return { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$，$\\angle y$ の大きさを求めなさい。', a: `$\\angle x=${val2(px)}°$，$\\angle y=${val2(py)}°$`, fig: exFit(objs, [], 0.9, 240),
      e: (() => {
        const rel = (p1, p2) => (p1[0] === p2[0] ? (p1[1] === p2[1] ? 0 : 1) : (p1[1] === p2[1] ? 1 : 2)), rx = rel(px, pg), ry = rel(py, pg), vx = val2(px), vy = val2(py);
        const lx = rx === 0 ? `$\\angle x$ と ${g}° の角は同位角の位置にあり，$\\ell\\parallel m$ だから等しい。\n$\\angle x=${vx}°$` : rx === 2 ? `$\\angle x$ と ${g}° の角は錯角の位置にあり，$\\ell\\parallel m$ だから等しい。\n$\\angle x=${vx}°$` : `$\\angle x$ の同位角は，${g}° の角と一直線をつくる角（和が 180°）。\n$\\angle x=180°-${g}°=${vx}°$`;
        const ly = ry === 2 ? `$\\angle y$ は ${g}° の角の対頂角だから等しい。\n$\\angle y=${vy}°$` : `$\\angle y$ と ${g}° の角は一直線をつくる（和が 180°）から，\n$\\angle y=180°-${g}°=${vy}°$`;
        return `【考え方】平行線の同位角・錯角は等しい，対頂角は等しい，一直線の角は 180° を使う。\n${lx}\n${ly}`;
      })() };
  } });

/* ---- 多角形の角の和 ---- */
T({ id: 'heikou_poly_sum', unit: 'heikou', name: '多角形の内角の和・外角', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 3, rep: 2, kw: '多角形 内角の和 外角の和 正多角形 何角形',
  gen(r) {
    const kind = r.int(1, 5);
    if (kind === 1) { const n = r.int(5, 12); return { q: `${n} 角形の内角の和を求めなさい。`, a: `$${180 * (n - 2)}°$`, e: `【考え方】$n$ 角形の内角の和は $180°\\times (n-2)$ で求められる。\n$n=${n}$ を代入して\n$180°\\times (${n}-2)=180°\\times ${n - 2}=${180 * (n - 2)}°$` }; }
    if (kind === 2) { const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { q: `正${n}角形の 1 つの内角の大きさを求めなさい。`, a: `$${(180 * (n - 2)) / n}°$`, e: `【考え方】正多角形は内角がすべて等しいから，内角の和を角の数でわる。\n内角の和は $180°\\times (${n}-2)=${180 * (n - 2)}°$\n$${180 * (n - 2)}°\\div ${n}=${(180 * (n - 2)) / n}°$` }; }
    if (kind === 3) { const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { q: `1 つの外角の大きさが ${360 / n}° である正多角形は，正何角形ですか。`, a: `正${n}角形`, e: `【考え方】多角形の外角の和は 360° で，正多角形の外角はすべて等しいから，$360°\\div$（1 つの外角）が頂点の数になる。\n$360°\\div ${360 / n}°=${n}$\nよって 正${n}角形` }; }
    if (kind === 4) { const n = r.int(6, 14); return { q: `内角の和が ${180 * (n - 2)}° である多角形は何角形ですか。`, a: `${n} 角形`, e: `【考え方】$n$ 角形の内角の和は $180°\\times (n-2)$ だから，これが ${180 * (n - 2)}° になる $n$ を求める。\n$180°\\times (n-2)=${180 * (n - 2)}°$\n$n-2=${180 * (n - 2)}\\div 180=${n - 2}$\nよって $n=${n}$ で，${n} 角形` }; }
    const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { q: `1 つの内角の大きさが ${(180 * (n - 2)) / n}° である正多角形は，正何角形ですか。`, a: `正${n}角形`, e: `【考え方】内角と外角の和は 180°（一直線）だから，まず 1 つの外角を求め，外角の和 360° から頂点の数を求める。\n1 つの外角は $180°-${(180 * (n - 2)) / n}°=${360 / n}°$\n$360°\\div ${360 / n}°=${n}$\nよって 正${n}角形` };
  } });

/* ---- 三角形の内角と外角 ---- */
T({ id: 'heikou_tri_ext', unit: 'heikou', name: '三角形の内角と外角', level: 1, instr: C2ANGQ, grid: 2, sp: 12, pts: 3, rep: 2, kw: '三角形 内角 外角 和 180度',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(35, 95), b: r.int(30, 80) }), (z) => z.a + z.b <= 150 && z.a + z.b >= 70);
    const { a, b } = o, c = 180 - a - b, [A, B, C] = cTriByAngles([0, 0], [6, 0], b, c), D = [8.3, 0], kind = r.pick(['ext', 'int']);
    const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(C, D, { w: 1.6 }), DK.pt(D, 'D', 's')];
    if (kind === 'ext') { objs.push(cAng(A, B, C, `${a}°`), cAng(B, A, C, `${b}°`), cAng(C, A, D, 'x')); return { q: C2ANGX, a: `$\\angle x=${a + b}°$`, fig: exFit(objs, [], 0.9, 210),
      e: `【考え方】三角形の外角は，それととなり合わない 2 つの内角の和に等しい。\n$\\angle x$ は $\\angle ACD$ で，となり合わない内角は $\\angle A=${a}°$ と $\\angle B=${b}°$\n$\\angle x=${a}°+${b}°=${a + b}°$` }; }
    objs.push(cAng(A, B, C, `${a}°`), cAng(B, A, C, 'x'), cAng(C, A, D, `${a + b}°`));
    return { q: C2ANGX, a: `$\\angle x=${b}°$`, fig: exFit(objs, [], 0.9, 210),
      e: `【考え方】三角形の外角は，それととなり合わない 2 つの内角の和に等しい。\n$\\angle ACD$ は外角で，となり合わない内角は $\\angle A=${a}°$ と $\\angle B=\\angle x$\n$\\angle ACD=\\angle A+\\angle B$ より $${a + b}°=${a}°+\\angle x$\n$\\angle x=${a + b}°-${a}°=${b}°$` };
  } });

/* ---- 平行線と折れ線（くの字） ---- */
T({ id: 'heikou_zigzag', unit: 'heikou', name: '平行線と折れ線の角（くの字）', level: 2, instr: '次の問いに答えなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '平行線 折れ線 錯角 補助線 くの字 角度',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(25, 70), b: r.int(20, 65) }), (z) => z.a + z.b < 140 && Math.abs(z.a - z.b) >= 5);
    const { a, b } = o, H = 4, py = r.pick([1.6, 2, 2.4]), P = [0, py], Q = cDir(P, a, (H - py) / exSD(a)), R = cDir(P, -b, py / exSD(b)), xR = Math.max(Q[0], R[0]) + 1.5;
    const objs = cParallel(-1.5, xR, H).concat([DK.seg(Q, P, { w: 1.6 }), DK.seg(P, R, { w: 1.6 }), DK.pt(P, 'P', 'w')]);
    const flip = r.chance(0.5);
    if (!flip) { objs.push(cAng(Q, P, G2.add(Q, [-1, 0]), `${a}°`), cAng(R, P, G2.add(R, [-1, 0]), `${b}°`), cAng(P, Q, R, 'x')); return { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${a + b}°$`, fig: exFit(objs, [], 0.9, 230),
      e: `【考え方】折れ線の頂点 P を通り $\\ell$ に平行な直線（補助線）をひき，錯角が等しいことを使う。\n補助線は $m$ にも平行だから，$\\angle x$ は補助線で 2 つに分かれる。\n上の角は $\\ell$ との錯角で ${a}°，下の角は $m$ との錯角で ${b}°\n$\\angle x=${a}°+${b}°=${a + b}°$` }; }
    objs.push(cAng(Q, P, G2.add(Q, [-1, 0]), `${a}°`), cAng(R, P, G2.add(R, [-1, 0]), 'x'), cAng(P, Q, R, `${a + b}°`));
    return { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${b}°$`, fig: exFit(objs, [], 0.9, 230),
      e: `【考え方】折れ線の頂点 P を通り $\\ell$ に平行な直線（補助線）をひき，錯角が等しいことを使う。\n補助線は $m$ にも平行で，P の角 ${a + b}° は補助線で 2 つに分かれる。\n上の角は $\\ell$ との錯角で ${a}°，下の角は $m$ との錯角で $\\angle x$\n$${a + b}°=${a}°+\\angle x$ より $\\angle x=${a + b}°-${a}°=${b}°$` };
  } });

/* 内角の大きさを決めた凸多角形（辺の長さはあとの 2 辺で閉じる） */
function cPolyByAngles(r, ints, tries) {
  return tryUntil(() => {
    const n = ints.length, e = ints.map((v) => 180 - v), L = [], P = [[0, 0]]; let d = 0; const dirs = [];
    for (let i = 0; i < n; i++) { dirs.push(d); d += e[(i + 1) % n]; }
    for (let i = 0; i < n - 2; i++) L.push(2.6 + r() * 2.4);
    /* 残り 2 辺で閉じる：Σ L_i dir_i = 0 */
    let sx = 0, sy = 0; for (let i = 0; i < n - 2; i++) { sx += L[i] * exCD(dirs[i]); sy += L[i] * exSD(dirs[i]); }
    const u = G2.dir(dirs[n - 2]), v = G2.dir(dirs[n - 1]), det = u[0] * v[1] - u[1] * v[0];
    const a = (-sx * v[1] + sy * v[0]) / det, b = (-u[0] * sy + u[1] * sx) / det;
    if (!(a > 2 && b > 2 && a < 8 && b < 8)) return null;
    L.push(a, b); for (let i = 0; i < n - 1; i++) P.push(cDir(P[i], dirs[i], L[i]));
    return P;
  }, (P) => !!P, tries || 3000);
}
/* ---- 多角形の角 ---- */
T({ id: 'heikou_polygon_x', unit: 'heikou', name: '多角形の角（内角の和の利用）', level: 2, instr: C2ANGQ, grid: 2, sp: 14, pts: 4, rep: 2, kw: '多角形 内角の和 五角形 四角形 角度 外角',
  gen(r) {
    const n = r.pick([4, 5, 5, 6]), S = 180 * (n - 2);
    /* 角の組ごとやり直す（辺の長さで閉じられない組もあるため） */
    const { ints, P } = tryUntil(() => {
      const v = tryUntil(() => { const w = []; for (let i = 0; i < n - 1; i++) w.push(r.int(n === 4 ? 60 : 80, n === 4 ? 130 : 150)); w.push(S - w.reduce((s, x) => s + x, 0)); return w; }, (w) => w[n - 1] >= (n === 4 ? 55 : 75) && w[n - 1] <= 160);
      return { ints: v, P: cPolyByAngles(r, v, 400) };
    }, (z) => !!z.P, 300);
    const k = r.int(0, n - 1), nm = ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n), objs = [DK.poly(P, nm, 'none', { w: 1.6 })];
    const useExt = n >= 5 && r.chance(0.5), j = (k + 2) % n;
    P.forEach((p, i) => {
      const prev = P[(i + n - 1) % n], next = P[(i + 1) % n];
      if (i === k) objs.push(cAng(p, prev, next, 'x', 0.75));
      else if (useExt && i === j) { const ext = cDir(p, G2.deg(prev, p), 1.8); objs.push(DK.seg(p, ext, { w: 1.4 }), cAng(p, next, ext, `${180 - ints[i]}°`, 0.75)); }
      else objs.push(cAng(p, prev, next, `${ints[i]}°`, 0.75));
    });
    const given = ints.filter((_, i) => i !== k), sumG = given.reduce((s, x) => s + x, 0);
    return { q: C2ANGX, a: `$\\angle x=${ints[k]}°$`, fig: exFit(objs, [], 1.1, 220),
      e: `【考え方】${n} 角形の内角の和 $180°\\times (${n}-2)$ から，ほかの内角をひく。\n内角の和は $180°\\times (${n}-2)=${S}°$${useExt ? `\n外角が ${180 - ints[j]}° の頂点の内角は，一直線の角から $180°-${180 - ints[j]}°=${ints[j]}°$` : ''}\n$\\angle x=${S}°-(${given.join('°+')}°)=${S}°-${S - ints[k]}°=${ints[k]}°$` };
  } });

/* ---- くさび形（ブーメラン形） ---- */
T({ id: 'heikou_dart', unit: 'heikou', name: 'くさび形（ブーメラン形）の角', level: 2, instr: C2ANGQ, grid: 2, sp: 14, pts: 4, kw: 'くさび形 ブーメラン 三角形の外角 角度 補助線',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(35, 70), b: r.int(15, 40), c: r.int(15, 40), la: r.int(55, 75) / 10, lb: r.int(55, 75) / 10 }), (z) => z.a + z.b + z.c < 150);
    const { a, b, c, la, lb } = o, A = [0, 0];
    /* A を上に置き，AB と AC が ∠A = a をなすように */
    const Bp = G2.pr(A, la, 270 - a / 2), Cp = G2.pr(A, lb, 270 + a / 2);
    /* B から BA を内側へ b° 回した半直線と，C から CA を内側へ c° 回した半直線の交点 D */
    const D = G2.inter(Bp, G2.pr(Bp, 1, G2.deg(Bp, A) - b), Cp, G2.pr(Cp, 1, G2.deg(Cp, A) + c));
    const objs = [DK.seg(A, Bp, { w: 1.6 }), DK.seg(A, Cp, { w: 1.6 }), DK.seg(Bp, D, { w: 1.6 }), DK.seg(Cp, D, { w: 1.6 }), DK.pt(A, 'A', 'n'), DK.pt(Bp, 'B', 'w'), DK.pt(Cp, 'C', 'e'), DK.pt(D, 'D', 'n'),
      cAng(A, Bp, Cp, `${a}°`, 0.9), cAng(Bp, A, D, `${b}°`, 1.1), cAng(Cp, A, D, `${c}°`, 1.1), cAng(D, Bp, Cp, 'x', 0.7)];
    return { q: C2ANGX, a: `$\\angle x=${a + b + c}°$`, fig: exFit(objs, [], 1, 210),
      e: `【考え方】直線 AD をひき，D の先にのばして，三角形の外角の性質を 2 回使う。\nAD の延長上に点 E をとると，$\\angle BDE=\\angle BAD+\\angle ABD$，$\\angle CDE=\\angle CAD+\\angle ACD$\nこの 2 式の辺々を加えると $\\angle BDC=\\angle BAC+\\angle ABD+\\angle ACD$\n$\\angle x=${a}°+${b}°+${c}°=${a + b + c}°$` };
  } });

/* ---- 合同な三角形と合同条件 ---- */
function cCongrConfig(r) {
  const kind = r.pick(['vert', 'kite', 'para', 'asa']), rot = r.int(-25, 25), sh = r.chance(0.5) ? 1 : -1, tf = (p) => { const q = G2.rot(p, [0, 0], rot); return [q[0] * sh, q[1]]; };
  if (kind === 'vert') {
    const r1 = r.int(24, 34) / 10, r2 = r.int(26, 38) / 10, al = r.int(120, 160), be = r.int(20, 55);
    const O = [0, 0], A = G2.pr(O, r1, al), D = G2.pr(O, r1, al + 180), B = G2.pr(O, r2, be + 180), C = G2.pr(O, r2, be);
    const P = { A, B, C, D, O }; Object.keys(P).forEach((k) => { P[k] = tf(P[k]); });
    const objs = [DK.seg(P.A, P.O, { w: 1.6, mk: 't1' }), DK.seg(P.O, P.D, { w: 1.6, mk: 't1' }), DK.seg(P.B, P.O, { w: 1.6, mk: 't2' }), DK.seg(P.O, P.C, { w: 1.6, mk: 't2' }), DK.seg(P.A, P.B, { w: 1.6 }), DK.seg(P.C, P.D, { w: 1.6 })];
    return { kind, P, objs, pair: ['AOB', 'DOC'], cond: '2 組の辺とその間の角', facts: ['AO＝DO', 'BO＝CO', '∠AOB＝∠DOC（対頂角）'], names: ['A', 'B', 'C', 'D', 'O'] };
  }
  if (kind === 'kite') {
    const h1 = r.int(28, 40) / 10, h2 = r.int(18, 30) / 10, w = r.int(20, 30) / 10;
    const A = [0, h1], C = [0, -h2], B = [-w, 0], D = [w, 0], P = { A, B, C, D }; Object.keys(P).forEach((k) => { P[k] = tf(P[k]); });
    const objs = [DK.seg(P.A, P.B, { w: 1.6, mk: 't1' }), DK.seg(P.A, P.D, { w: 1.6, mk: 't1' }), DK.seg(P.C, P.B, { w: 1.6, mk: 't2' }), DK.seg(P.C, P.D, { w: 1.6, mk: 't2' }), DK.seg(P.A, P.C, { w: 1.4 })];
    return { kind, P, objs, pair: ['ABC', 'ADC'], cond: '3 組の辺', facts: ['AB＝AD', 'CB＝CD', 'AC は共通'], names: ['A', 'B', 'C', 'D'] };
  }
  if (kind === 'para') {
    const L = r.int(30, 42) / 10, sx = r.int(-12, 12) / 10, H = r.int(24, 32) / 10;
    const A = [0, H], B = [L, H], D = [sx, 0], C = [sx + L, 0], O = G2.inter(A, C, B, D), P = { A, B, C, D, O }; Object.keys(P).forEach((k) => { P[k] = tf(P[k]); });
    /* 平行の印は辺のまん中，等しい長さの印は辺の 1/4 の位置（見えない短い線分に印だけつける） */
    const objs = [DK.seg(P.A, P.B, { w: 1.6, mk: 'p1' }), DK.seg(P.D, P.C, { w: 1.6, mk: 'p1' }), DK.seg(P.A, P.C, { w: 1.4 }), DK.seg(P.B, P.D, { w: 1.4 }), DK.seg(P.A, G2.lerp(P.A, P.B, 0.5), { w: 0.01, mk: 't1' }), DK.seg(P.D, G2.lerp(P.D, P.C, 0.5), { w: 0.01, mk: 't1' })];
    return { kind, P, objs, pair: ['ABO', 'CDO'], cond: '1 組の辺とその両端の角', facts: ['AB＝CD', '∠BAO＝∠DCO（錯角）', '∠ABO＝∠CDO（錯角）'], names: ['A', 'B', 'C', 'D', 'O'], par: true };
  }
  const h = r.int(26, 36) / 10, k = r.int(16, 26) / 10, w = r.int(18, 26) / 10;
  const A = [0, h], C = [0, -k], B = [-w, 0.3], D = [w, 0.3], P = { A, B, C, D }; Object.keys(P).forEach((k2) => { P[k2] = tf(P[k2]); });
  const objs = [DK.seg(P.A, P.B, { w: 1.6 }), DK.seg(P.A, P.D, { w: 1.6 }), DK.seg(P.C, P.B, { w: 1.6 }), DK.seg(P.C, P.D, { w: 1.6 }), DK.seg(P.A, P.C, { w: 1.4 }),
    cAng(P.A, P.B, P.C, '●', 0.8), cAng(P.A, P.D, P.C, '●', 0.8), cAng(P.C, P.B, P.A, '○', 0.7), cAng(P.C, P.D, P.A, '○', 0.7)];
  return { kind: 'asa', P, objs, pair: ['ABC', 'ADC'], cond: '1 組の辺とその両端の角', facts: ['AC は共通', '∠BAC＝∠DAC', '∠BCA＝∠DCA'], names: ['A', 'B', 'C', 'D'] };
}
const cLabels = (cf) => cf.names.map((n) => DK.pt(cf.P[n], n, 'auto'));
T({ id: 'heikou_congr_find', unit: 'heikou', name: '合同な三角形と合同条件を見つける', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '合同 合同条件 三角形 3組の辺 2組の辺とその間の角 1組の辺とその両端の角 記号',
  gen(r) {
    const cf = cCongrConfig(r), objs = cf.objs.concat(cLabels(cf));
    return { q: `右の図で，同じ印をつけた辺や角は等しいとします${cf.par ? '（→ の印は平行を表します）' : ''}。合同な三角形の組を，記号 ≡ を使って表しなさい。また，そのときに使った合同条件を答えなさい。`,
      a: `△${cf.pair[0]} ≡ △${cf.pair[1]}。合同条件：${cf.cond}がそれぞれ等しい`, fig: exFit(objs, [], 1, 200),
      e: `【考え方】図の印のほか，対頂角・共通な辺・平行線の錯角などから，等しい辺や角を 3 組見つけ，合同条件にあてはまる三角形の組をさがす。\n${cf.facts.join('，')}\nこの 3 組は「${cf.cond}がそれぞれ等しい」にあたるから，△${cf.pair[0]} ≡ △${cf.pair[1]}\n【注意】頂点は，対応する順に書く。` };
  } });

/* ---- 仮定と結論 ---- */
const C2_ASSUME = [
  ['△ABC ≡ △DEF', 'AB＝DE'], ['$x$ が 6 の倍数', '$x$ は 3 の倍数'], ['$a=b$', '$a+c=b+c$'], ['2 直線が平行', '同位角は等しい'],
  ['四角形 ABCD が平行四辺形', 'AB＝DC'], ['$x=2$', '$x^{2}=4$'], ['$\\ell\\parallel m$，$m\\parallel n$', '$\\ell\\parallel n$'], ['△ABC で AB＝AC', '∠B＝∠C'],
];
T({ id: 'heikou_assume', unit: 'heikou', name: '仮定と結論', level: 2, instr: '次のことがらの仮定と結論を答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '仮定 結論 ならば 証明',
  gen(r) { const [p, q] = r.pick(C2_ASSUME); return { q: `${p} ならば，${q} である。`, a: `仮定：${p}　結論：${q}`, e: `【考え方】「〜ならば，…である」の，「〜」の部分が仮定，「…」の部分が結論。\n「ならば」の前：${p}　→ 仮定\n「ならば」の後：${q}　→ 結論` }; } });

/* ---- 合同の証明（穴うめ） ---- */
T({ id: 'heikou_proof', kind: 'block', unit: 'heikou', name: '三角形の合同の証明（穴うめ）', level: 3, kw: '証明 合同 穴うめ 対頂角 共通 錯角 合同条件 対応する辺',
  gen(r) {
    const cf = cCongrConfig(r), objs = cf.objs.concat(cLabels(cf)), [t1, t2] = cf.pair;
    const SP = {
      vert: { hyp: 'AO＝DO，BO＝CO', concl: 'AB＝DC', lines: ['仮定から，AO＝DO　…①', 'BO＝（ア）　…②', '（イ）は等しいから，∠AOB＝∠DOC　…③'], ans: ['CO', '対頂角'], tail: 'AB＝（エ）', last: 'DC' },
      kite: { hyp: 'AB＝AD，CB＝CD', concl: '∠ABC＝∠ADC', lines: ['仮定から，AB＝AD　…①', 'CB＝（ア）　…②', '（イ）は共通　…③'], ans: ['CD', 'AC'], tail: '∠ABC＝（エ）', last: '∠ADC' },
      para: { hyp: 'AB∥DC，AB＝DC', concl: 'AO＝CO', lines: ['仮定から，AB＝CD　…①', 'AB∥DC より，（ア）は等しいから，∠BAO＝∠DCO　…②', '同じように，∠ABO＝∠（イ）　…③'], ans: ['錯角', 'CDO'], tail: 'AO＝（エ）', last: 'CO' },
      asa: { hyp: '∠BAC＝∠DAC，∠BCA＝∠DCA', concl: 'AB＝AD', lines: ['仮定から，∠BAC＝∠DAC　…①', '∠BCA＝∠（ア）　…②', '（イ）は共通　…③'], ans: ['DCA', 'AC'], tail: 'AB＝（エ）', last: 'AD' },
    }[cf.kind];
    const proof = `（証明）△${t1} と △${t2} において，\n${SP.lines.join('\n')}\n①，②，③より，（ウ）がそれぞれ等しいから，△${t1} ≡ △${t2}\n合同な図形では，対応する${/∠/.test(SP.last) ? '角の大きさ' : '辺の長さ'}は等しいから，${SP.tail}`;
    return {
      instr: `右の図で，${SP.hyp} ならば，${SP.concl} であることを，次のように証明しました。\n${proof}`,
      fig: exFit(objs, [], 1, 200),
      items: [{ q: 'ア〜エにあてはまるものを答えなさい。', a: `ア ${SP.ans[0]}，イ ${SP.ans[1]}，ウ ${cf.cond}，エ ${SP.last}`, sp: 12, pts: 8,
        e: `【考え方】証明の流れは，「等しい辺や角を 3 つそろえる → 合同条件で △${t1} ≡ △${t2} → 対応する辺や角は等しい」。\n` + {
          vert: '仮定の AO＝DO，BO＝CO と，向かい合う角（対頂角）∠AOB＝∠DOC が 3 つの等しい組。\nア：BO に対応する辺は CO。イ：∠AOB と ∠DOC は対頂角。\nウ：2 組の辺とその間の角。エ：AB に対応する辺は DC。',
          kite: '仮定の AB＝AD，CB＝CD と，共通な辺 AC が 3 つの等しい組。\nア：CB に対応する辺は CD。イ：辺 AC は 2 つの三角形に共通。\nウ：3 組の辺。エ：∠ABC に対応する角は ∠ADC。',
          para: '仮定の AB＝CD と，AB∥DC の錯角 ∠BAO＝∠DCO，∠ABO＝∠CDO が 3 つの等しい組。\nア：平行線の錯角は等しい。イ：∠ABO の錯角は ∠CDO。\nウ：1 組の辺とその両端の角。エ：AO に対応する辺は CO。',
          asa: '仮定の ∠BAC＝∠DAC，∠BCA＝∠DCA と，共通な辺 AC が 3 つの等しい組。\nア：∠BCA に対応する角は ∠DCA。イ：辺 AC は共通。\nウ：1 組の辺とその両端の角。エ：AB に対応する辺は AD。',
        }[cf.kind] }],
    };
  } });

/* ---- 角の二等分線と三角形 ---- */
T({ id: 'heikou_bisector', unit: 'heikou', name: '2 つの角の二等分線がつくる角', level: 3, instr: C2ANGQ, grid: 2, sp: 16, pts: 5, kw: '角の二等分線 三角形 内角 90度 角度 ● ○',
  gen(r) {
    const o = tryUntil(() => ({ a: 2 * r.int(18, 35), b: r.int(40, 80) }), (z) => 180 - z.a - z.b >= 35);
    const { a, b } = o, c = 180 - a - b, [A, B, C] = cTriByAngles([0, 0], [6.5, 0], b, c), D = G2.inter(B, G2.pr(B, 1, b / 2), C, G2.pr(C, 1, 180 - c / 2));
    const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(B, D, { w: 1.3 }), DK.seg(C, D, { w: 1.3 }), DK.pt(D, 'D', 'n'),
      cAng(A, B, C, `${a}°`, 0.8), cAng(B, A, D, '●', 1.2), cAng(B, D, C, '●', 0.9), cAng(C, A, D, '○', 1.2), cAng(C, D, B, '○', 0.9), cAng(D, B, C, 'x', 0.6)];
    return { q: C2ANGX, a: `$\\angle x=${90 + a / 2}°$`, fig: exFit(objs, [], 1, 230),
      e: `【考え方】$\\angle B$，$\\angle C$ は二等分されているから，●＋○ は $\\angle B+\\angle C$ の半分。△ABC と △DBC の内角の和を使う。\n△ABC で $\\angle B+\\angle C=180°-${a}°=${180 - a}°$\n●＋○ $=${180 - a}°\\div 2=${(180 - a) / 2}°$\n△DBC で $\\angle x=180°-${(180 - a) / 2}°=${90 + a / 2}°$` };
  } });

/* ---- 平行線と 2 回曲がった折れ線 ---- */
T({ id: 'heikou_zigzag2', unit: 'heikou', name: '平行線と 2 回曲がった折れ線の角', level: 3, instr: '次の問いに答えなさい。', grid: 2, sp: 16, pts: 5, kw: '平行線 折れ線 錯角 補助線 角度 W字',
  gen(r) {
    const o = tryUntil(() => ({ al: r.int(25, 60), be: r.int(20, 55), ga: r.int(25, 60) }), (z) => z.al + z.be < 130 && z.be + z.ga < 130);
    const { al, be, ga } = o, H = 5.2, S = [3, H], P = cDir(S, 180 + al, 1.6 / exSD(al)), Q = cDir(P, -be, 1.7 / exSD(be)), R = cDir(Q, 180 + ga, Q[1] / exSD(ga));
    const xs = [S, P, Q, R].map((p) => p[0]), objs = cParallel(Math.min(...xs) - 1.5, Math.max(...xs) + 1.5, H).concat([DK.seg(S, P, { w: 1.6 }), DK.seg(P, Q, { w: 1.6 }), DK.seg(Q, R, { w: 1.6 })]);
    const angs = [[S, P, G2.add(S, [-1, 0]), al], [P, S, Q, al + be], [Q, P, R, be + ga], [R, Q, G2.add(R, [1, 0]), ga]], k = r.int(0, 3);
    angs.forEach(([v, a1, b1, val2], i) => objs.push(cAng(v, a1, b1, i === k ? 'x' : `${val2}°`, 0.75)));
    const L = angs[1][3] + angs[3][3], Rr = angs[0][3] + angs[2][3], want = angs[k][3];
    return { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${want}°$`, fig: exFit(objs, [], 0.9, 240),
      e: (() => {
        const t = angs.map((z, i) => (i === k ? '\\angle x' : `${z[3]}°`)), sk = k % 2 === 0 ? [0, 2] : [1, 3], so = k % 2 === 0 ? [1, 3] : [0, 2], oth = angs[sk[0] === k ? sk[1] : sk[0]][3];
        return `【考え方】折れ線の 2 つの頂点を通り $\\ell$ に平行な直線（補助線）をひき，錯角が等しいことを使う。\n上から順に 4 つの角を ㋐，㋑，㋒，㋓ とする。\n${angs.map((z, i) => `${'㋐㋑㋒㋓'[i]}＝${i === k ? '$\\angle x$' : `${z[3]}°`}`).join('，')}\n補助線で角を分けると，真ん中の線分と補助線がつくる角を ● として\n錯角が等しいから ㋑＝㋐＋●，㋒＝●＋㋓\nよって ㋐＋㋒＝㋑＋㋓\n$${t[0]}+${t[2]}=${t[1]}+${t[3]}$\n$\\angle x=${so.map((i) => angs[i][3] + '°').join('+')}-${oth}°=${want}°$`;
      })() };
  } });

/* ---- 入試：紙テープを折り返す ---- */
T({ id: 'heikou_ex_fold', kind: 'block', unit: 'heikou', name: '紙テープを折り返したときの角', level: 4, kw: '入試 折り返し 紙テープ 平行線 錯角 二等辺三角形 角度',
  gen(r) {
    const th = r.pick([28, 32, 34, 36, 38, 40, 52, 55, 58, 62, 64, 66]), H = 3, F0 = [3, 0], E = cDir(F0, th, H / exSD(th)), W = Math.max(E[0], F0[0] + (H / exSD(2 * th)) * 1.35 * 1) + 3.5;
    const C0 = [W, 0], D0 = [W, H], C1 = G2.refl(C0, F0, E), D1 = G2.refl(D0, F0, E), G = G2.inter(F0, C1, [0, H], [1, H]);
    const x0 = Math.min(0, C1[0], D1[0]) - 0.5, Bl = [x0, 0], Al = [x0, H];
    const objs = [DK.poly([Al, Bl, F0, E], [], 'soft', { w: 1.6 }), DK.poly([F0, C1, D1, E], [], 'gray', { w: 1.6 }), DK.seg(F0, C0, { dash: true, w: 1 }), DK.seg(C0, D0, { dash: true, w: 1 }), DK.seg(D0, E, { dash: true, w: 1 }),
      DK.pt(E, 'E', 'n'), DK.pt(F0, 'F', 's'), DK.pt(G, 'G', G[0] < E[0] ? 'nw' : 'ne'), DK.txt([C0[0] + 0.1, -0.5], 'C', { sz: 15 }), DK.txt([C1[0] + (C1[0] > F0[0] ? 0.5 : -0.5), C1[1] + 0.3], 'C′', { sz: 15 }),
      cAng(F0, E, C0, `${th}°`, 1.1), cAng(F0, Bl, C1, 'x', 0.8), cAng(G, E, F0, 'y', 0.6)];
    return {
      instr: '右の図は，長方形の紙テープを線分 EF を折り目として折り返したものです。点 C が移った点を C′，FC′ と上の辺との交点を G とします。',
      fig: exFit(objs, [[C0[0] + 0.8, 0]], 0.8, 290),
      items: [
        { q: `$\\angle EFC=${th}°$ のとき，$\\angle x$ の大きさを求めなさい。`, a: `$\\angle x=${180 - 2 * th}°$`, sp: 14, pts: 5,
          e: `【考え方】折り返した角は等しいことと，一直線の角が 180° であることを使う。\n折り返した角は等しいから $\\angle EFC′=\\angle EFC=${th}°$\n下の辺は F をふくむ一直線だから，一直線の角は 180° で\n$\\angle x=180°-${th}°\\times 2=${180 - 2 * th}°$` },
        { q: '$\\angle y$ の大きさを求めなさい。', a: `$\\angle y=${180 - 2 * th}°$`, sp: 14, pts: 5,
          e: `【考え方】平行線の錯角と折り返した角が等しいことから，△GEF の 2 つの角がわかる。\n上の辺と下の辺は平行だから，錯角で $\\angle GEF=\\angle EFC=${th}°$\n折り返した角だから $\\angle GFE=\\angle EFC=${th}°$\n△GEF で $\\angle y=180°-${th}°\\times 2=${180 - 2 * th}°$` },
        { q: '△GEF はどんな三角形ですか。理由をつけて答えなさい。', a: `$\\angle GEF=\\angle GFE=${th}°$ で，2 つの角が等しいから，GE＝GF の二等辺三角形`, sp: 14, pts: 5,
          e: `【考え方】三角形の 2 つの角が等しければ，その 2 角を底角とする二等辺三角形である。\n上の辺と下の辺は平行だから，錯角で $\\angle GEF=\\angle EFC=${th}°$，折り返しから $\\angle GFE=\\angle EFC=${th}°$\nよって 2 つの角が等しいから，GE＝GF の二等辺三角形` },
      ],
    };
  } });

/* ---- 入試：2 つの三角形を重ねた星形 ---- */
T({ id: 'heikou_ex_hexagram', unit: 'heikou', name: '2 つの三角形を重ねた図形の角の和', level: 4, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 6, kw: '入試 角の和 三角形 星形 六芒星 角度 360度',
  gen(r) {
    const angs = () => tryUntil(() => { const a = r.int(48, 74), b = r.int(48, 74); return [a, b, 180 - a - b]; }, (v) => v[2] >= 48 && v[2] <= 74);
    const t1 = angs(), t2 = angs(), T1 = cTriByAngles([-3, 0], [3, 0], t1[1], t1[2]), T2 = cTriByAngles([-3, 0], [3, 0], t2[1], t2[2]);
    const cen = (P) => [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], c1 = cen(T1), c2 = cen(T2), rot = r.int(-12, 12);
    const P1 = T1.map((p) => G2.sub(p, c1)), P2 = T2.map((p) => G2.rot(G2.sub(p, c2), [0, 0], 180 + rot));
    const tips = [[P1[0], P1[1], P1[2], t1[0]], [P1[1], P1[0], P1[2], t1[1]], [P1[2], P1[0], P1[1], t1[2]], [P2[0], P2[1], P2[2], t2[0]], [P2[1], P2[0], P2[2], t2[1]], [P2[2], P2[0], P2[1], t2[2]]], k = r.int(0, 5);
    const objs = [DK.poly(P1, [], 'none', { w: 1.6 }), DK.poly(P2, [], 'none', { w: 1.6 })];
    tips.forEach(([v, a1, b1, val2], i) => objs.push(cAng(v, a1, b1, i === k ? 'x' : `${val2}°`, 0.7)));
    const given = tips.filter((_, i) => i !== k).map((z) => z[3]);
    return { q: '右の図は，2 つの三角形を重ねたものです。印をつけた 6 つの角の和を求めなさい。また，$\\angle x$ の大きさを求めなさい。',
      a: `和は 360°，$\\angle x=${tips[k][3]}°$`, fig: exFit(objs, [], 1.2, 230),
      e: `【考え方】印をつけた 6 つの角は，2 つの三角形の内角（各 3 つ）である。\n三角形の内角の和は 180° だから，6 つの角の和は $180°\\times 2=360°$\n$\\angle x$ 以外の 5 つの角の和は $${given.join('°+')}°=${given.reduce((s, v) => s + v, 0)}°$\n$\\angle x=360°-${given.reduce((s, v) => s + v, 0)}°=${tips[k][3]}°$` };
  } });

/* ---- 入試：内角・外角の二等分線 ---- */
T({ id: 'heikou_ex_bisect3', kind: 'block', unit: 'heikou', name: '内角と外角の二等分線がつくる角', level: 4, kw: '入試 角の二等分線 外角 三角形 角度 一定 90度',
  gen(r) {
    const o = tryUntil(() => ({ a: 2 * r.int(20, 40), b: r.int(40, 75) }), (z) => 180 - z.a - z.b >= 40);
    const { a, b } = o, c = 180 - a - b, [A, B, C] = cTriByAngles([0, 0], [5.5, 0], b, c), E = [C[0] + 4.5, 0];
    const D = G2.inter(B, G2.pr(B, 1, b / 2), C, G2.pr(C, 1, 180 - c / 2)), Fp = G2.inter(B, G2.pr(B, 1, b / 2), C, G2.pr(C, 1, 90 - c / 2));
    const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(C, E, { w: 1.4 }), DK.pt(E, 'E', 's'), DK.seg(B, Fp, { w: 1.2 }), DK.seg(C, D, { w: 1.2 }), DK.seg(C, Fp, { w: 1.2 }), DK.pt(D, 'D', 'n'), DK.pt(Fp, 'F', 'n'),
      cAng(A, B, C, `${a}°`, 0.8), cAng(B, A, Fp, '●', 1.3), cAng(B, Fp, C, '●', 1.0), cAng(C, A, D, '○', 0.9), cAng(C, D, B, '○', 0.9), cAng(C, A, Fp, '×', 1.2), cAng(C, Fp, E, '×', 1.2)];
    return {
      instr: `右の図の △ABC で，$\\angle A=${a}°$ です。$\\angle B$ の二等分線と，$\\angle C$ の二等分線の交点を D，$\\angle B$ の二等分線と，$\\angle C$ の外角 $\\angle ACE$ の二等分線の交点を F とします。`,
      fig: exFit(objs, [], 0.9, 280),
      items: [
        { q: '$\\angle BDC$ の大きさを求めなさい。', a: `$\\angle BDC=${90 + a / 2}°$`, sp: 14, pts: 5,
          e: `【考え方】BD，CD は $\\angle B$，$\\angle C$ の二等分線だから，$\\angle DBC+\\angle DCB$ は $\\angle B+\\angle C$ の半分。\n△ABC で $\\angle B+\\angle C=180°-${a}°=${180 - a}°$\n$\\angle DBC+\\angle DCB=${180 - a}°\\div 2=${(180 - a) / 2}°$\n△DBC で $\\angle BDC=180°-${(180 - a) / 2}°=${90 + a / 2}°$` },
        { q: '$\\angle BFC$ の大きさを求めなさい。', a: `$\\angle BFC=${a / 2}°$`, sp: 20, pts: 6,
          e: `【考え方】△ABC と △FBC のそれぞれで，$\\angle C$ の外角に三角形の外角の性質を使い，$\\angle ACE$ の半分どうしを比べる。\n△ABC の外角から $\\angle ACE=\\angle A+\\angle ABC$。その半分で $\\angle FCE=\\frac{1}{2}\\angle A+\\frac{1}{2}\\angle ABC$\nBF は $\\angle B$ の二等分線で $\\angle FBC=\\frac{1}{2}\\angle ABC$ だから $\\angle FCE=${a / 2}°+\\angle FBC$\n△FBC の外角から $\\angle FCE=\\angle BFC+\\angle FBC$\nよって $\\angle BFC=\\frac{1}{2}\\angle A=${a}°\\div 2=${a / 2}°$` },
        { q: '$\\angle A$ の大きさをどのように変えても，$\\angle BDC-\\angle BFC$ の値は一定です。その値を求めなさい。', a: `$90°$`, sp: 14, pts: 5,
          e: `【考え方】$\\angle BDC$ と $\\angle BFC$ を，どちらも $\\angle A$ を使った式で表して引く。\n$\\angle BDC=90°+\\frac{1}{2}\\angle A$，$\\angle BFC=\\frac{1}{2}\\angle A$\n$\\angle BDC-\\angle BFC=(90°+\\frac{1}{2}\\angle A)-\\frac{1}{2}\\angle A=90°$\n$\\angle A$ が消えるから，一定で $90°$ になる。` },
      ],
    };
  } });

