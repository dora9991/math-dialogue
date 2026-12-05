/* ================================================================
   x_kiso2_k2heikou.js — 基礎がため 中2：平行と合同（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は、しあげ（kiso2_heikou_shiage1〜5）でも同じものを使う。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'heikou';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 平行と合同 ';
  const D2R = Math.PI / 180;
  const kDir = (p, deg, t) => [p[0] + t * Math.cos(deg * D2R), p[1] + t * Math.sin(deg * D2R)];
  const kAng = (v, a, b, s, r) => DK.ang(v, a, b, s, { r: r || 0.9 });
  const cen = (P) => [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];

  /* 問題づくり MK.* は { it: 問題, key: 区別のための印 } を返す。key がすべてちがうように（avoid とも）引き直す */
  const take = (makers, avoid) => {
    const keys = (avoid || []).slice();
    return makers.map((m) => { const v = tryUntil(() => m(), (z) => !keys.includes(z.key)); keys.push(v.key); return v.it; });
  };
  const MK = {};

  /* ---------- 平行線と角の図 ---------- */
  const TAUS = [40, 45, 50, 55, 60, 70, 75, 80, 100, 105, 110, 120, 125, 130, 135, 140];
  /* 角の位置：頂点 v（P は ℓ 上，Q は m 上），横の向き h（L 左・R 右），交わる直線の向き u（U 上へ・D 下へ） */
  const PAIRS = [];
  ['L', 'R'].forEach((h) => ['U', 'D'].forEach((u) => PAIRS.push({ t: '同位角', A: { v: 'P', h, u }, B: { v: 'Q', h, u } })));
  PAIRS.push({ t: '錯角', A: { v: 'P', h: 'L', u: 'D' }, B: { v: 'Q', h: 'R', u: 'U' } }, { t: '錯角', A: { v: 'P', h: 'R', u: 'D' }, B: { v: 'Q', h: 'L', u: 'U' } });
  const posVal = (tau, h, u) => (((h === 'R') === (u === 'U')) ? tau : 180 - tau);
  const parFig = (tau, marks) => {
    const H = 4, s = Math.sin(tau * D2R), dx = (H / s) * Math.cos(tau * D2R);
    const Q = [5.5 - dx / 2, 0], P = [5.5 + dx / 2, H];
    const objs = [DK.seg([0, H], [11, H], { w: 1.8, mk: 'p1' }), DK.seg([0, 0], [11, 0], { w: 1.8, mk: 'p1' }),
      DK.txt([11.7, H], 'ℓ', { sz: 16 }), DK.txt([11.7, 0], 'm', { sz: 16 }), DK.seg(kDir(Q, tau + 180, 1.7), kDir(P, tau, 1.7), { w: 1.6 })];
    marks.forEach((m) => {
      const v = m.v === 'P' ? P : Q;
      objs.push(kAng(v, [v[0] + (m.h === 'R' ? 1 : -1), v[1]], kDir(v, m.u === 'U' ? tau : tau + 180, 1), m.s, 1.0));
    });
    return exFit(objs, [], 0.6, 190);
  };

  /* ---------- 三角形の図 ---------- */
  const triPts = (ang, rot, mir) => {
    const T0 = cTriByAngles([0, 0], [6, 0], ang[1], ang[2]), c = cen(T0);
    return T0.map((p) => { let q = [p[0] - c[0], p[1] - c[1]]; if (mir) q = [-q[0], q[1]]; return G2.rot(q, [0, 0], rot); });
  };
  const NM3 = ['A', 'B', 'C'];

  /* ================= ステップ1：対頂角 ================= */
  MK.vert = (r, fill) => {
    const al = r.pick([35, 40, 45, 50, 55, 60, 70, 75, 80, 100, 105, 110, 120, 125, 130, 135, 140, 145]);
    const d1 = r.int(0, 35) * 5, k0 = r.int(0, 3);
    const rays = [d1, d1 + al, d1 + 180, d1 + 180 + al], val = [al, 180 - al, al, 180 - al];
    const g1 = val[k0], g2 = val[(k0 + 1) % 4], vx = val[(k0 + 2) % 4], vy = val[(k0 + 3) % 4];
    chkEq(vx, g1, '対頂角 x'); chkEq(vy, g2, '対頂角 y');
    const O = [0, 0], L = 2.5, pt = (i) => kDir(O, rays[i], 1);
    const lab = (k) => (k === k0 ? `${g1}°` : k === (k0 + 1) % 4 ? `${g2}°` : k === (k0 + 2) % 4 ? 'x' : 'y');
    const objs = [DK.seg(kDir(O, rays[0], L), kDir(O, rays[2], L), { w: 1.6 }), DK.seg(kDir(O, rays[1], L), kDir(O, rays[3], L), { w: 1.6 })];
    for (let i = 0; i < 4; i++) {
      const bis = (rays[i] + (i === 3 ? rays[0] + 360 : rays[i + 1])) / 2;
      objs.push(DK.txt(kDir(O, bis, 1.05), lab(i), { sz: 15 }));
    }
    const fig = exFit(objs, [], 0.5, 130);
    const why = `【考え方】交わる 2 直線では，向かい合った角（対頂角）は等しい。\n$\\angle x$ は $${g1}°$ の角の対頂角だから $\\angle x=${g1}°$\n$\\angle y$ は $${g2}°$ の角の対頂角だから $\\angle y=${g2}°$`;
    const it = fill
      ? { q: '右の図で，対頂角は等しいから\n$\\angle x=\\ana°$，$\\angle y=\\ana°$', a: seq(g1, g2), fig, e: why, sp: 2, pts: 2 }
      : { q: '右の図で，$\\angle x$，$\\angle y$ の大きさを求めなさい。', a: `$\\angle x=${g1}°$，$\\angle y=${g2}°$`, fig, e: why, sp: 6, pts: 2 };
    return { it, key: Math.min(al, 180 - al) };
  };
  T({ id: 'kiso2_heikou_vert', unit: U, sub: SUB, level: 1, kind: 'block', name: '対頂角', kw: KW + '対頂角 向かい合う角',
    gen(r) {
      return {
        instr: head('対頂角を使って，$\\angle x$，$\\angle y$ の大きさを求めましょう。', '交わる 2 直線の，向かい合った角（対頂角）は等しい。', '$65°$ の角の対頂角は $65°$（$\\angle x=65°$）。$115°$ の角の対頂角は $115°$（$\\angle y=115°$）'),
        grid: 2, items: take([() => MK.vert(r, true), () => MK.vert(r, true), () => MK.vert(r, false), () => MK.vert(r, false)]),
      };
    } });

  /* ================= ステップ2：同位角・錯角の名前 ================= */
  const LETS = [['a', 'b'], ['c', 'd'], ['e', 'f'], ['p', 'q']];
  const ud = (u) => (u === 'U' ? '上' : '下'), lr = (h) => (h === 'R' ? '右' : '左');
  MK.name = (r, fill, only) => {
    const cand = PAIRS.map((p, i) => [p, i]).filter(([p]) => !only || p.t === only), [pair, pi] = r.pick(cand);
    const tau = r.pick(TAUS), [l1, l2] = r.pick(LETS), sw = r.chance(0.5), LA = sw ? l2 : l1, LB = sw ? l1 : l2;
    const fig = parFig(tau, [Object.assign({ s: LA }, pair.A), Object.assign({ s: LB }, pair.B)]);
    const dou = pair.t === '同位角';
    const A = `$\\angle ${LA}$`, B = `$\\angle ${LB}$`;
    const desc = dou ? `${A} は $\\ell$ の${ud(pair.A.u)}側，${B} は $m$ の${ud(pair.B.u)}側で，どちらも交わる直線の${lr(pair.A.h)}側にある。`
      : `${A} と ${B} は，どちらも $\\ell$ と $m$ の間にあり，交わる直線をはさんで反対側にある。`;
    const why = `【考え方】2 つの角の位置を見る。\n${desc}\n${dou ? 'ℓ，m に対して同じ位置にある角だから，同位角' : 'ℓ と m の間で，ななめ（反対側）にある角だから，錯角'}`;
    const it = fill
      ? { q: `右の図で，${desc}\nよって，$\\angle ${l1}$ と $\\angle ${l2}$ は $\\anaw$ である。`, a: pair.t, fig, e: why, sp: 2, pts: 2 }
      : { q: `右の図で，$\\angle ${l1}$ と $\\angle ${l2}$ は，同位角と錯角のどちらですか。`, a: pair.t, fig, e: why, sp: 4, pts: 2 };
    return { it, key: pi };
  };
  T({ id: 'kiso2_heikou_name', unit: U, sub: SUB, level: 1, kind: 'block', name: '同位角と錯角を見分ける', kw: KW + '同位角 錯角 平行線',
    gen(r) {
      return {
        instr: head('図の 2 つの角が，同位角か錯角かを答えましょう。', '同位角：$\\ell$，$m$ に対して同じ位置にある 2 つの角。\n錯角：$\\ell$ と $m$ の間で，交わる直線をはさんで反対側にある 2 つの角。', '$\\ell$ の上側と $m$ の上側で，どちらも右側 → 同位角　　$\\ell$ と $m$ の間で反対側 → 錯角'),
        grid: 2, items: take([() => MK.name(r, true, '同位角'), () => MK.name(r, true, '錯角'), () => MK.name(r, false), () => MK.name(r, false)]),
      };
    } });

  /* ================= ステップ3：平行線と角 ================= */
  MK.par = (r, fill, kind) => {
    const tp = kind || r.pick(['同位角', '錯角']), pair = r.pick(PAIRS.filter((p) => p.t === tp)), tau = r.pick(TAUS), sw = r.chance(0.5);
    const gp = sw ? pair.B : pair.A, xp = sw ? pair.A : pair.B, g = posVal(tau, gp.h, gp.u);
    chkEq(posVal(tau, xp.h, xp.u), g, '平行線の同位角・錯角');
    const fig = parFig(tau, [Object.assign({ s: `${g}°` }, gp), Object.assign({ s: 'x' }, xp)]);
    const why = `【考え方】$\\ell\\parallel m$ だから，${tp}は等しい。\n$\\angle x$ と $${g}°$ の角は${tp}の位置にある。\n$\\angle x=${g}°$`;
    const it = fill
      ? { q: `右の図で，$\\angle x$ と $${g}°$ の角は${tp}。\n$\\ell\\parallel m$ だから　$\\angle x=\\ana°$`, a: seq(g), fig, e: why, sp: 2, pts: 2 }
      : { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${g}°$`, fig, e: why, sp: 4, pts: 2 };
    return { it, key: g };
  };
  T({ id: 'kiso2_heikou_par', unit: U, sub: SUB, level: 1, kind: 'block', name: '平行線の同位角・錯角', kw: KW + '平行線 同位角 錯角 角度',
    gen(r) {
      return {
        instr: head('$\\ell\\parallel m$ のとき，同位角や錯角を使って $\\angle x$ の大きさを求めましょう。', '$\\ell\\parallel m$ のとき，同位角も錯角も等しい。', '同位角：$65°$ の角の同位角は $65°$（$\\angle x=65°$）　　錯角：$65°$ の角の錯角も $65°$'),
        grid: 2, items: take([() => MK.par(r, true, '同位角'), () => MK.par(r, true, '錯角'), () => MK.par(r, false, '同位角'), () => MK.par(r, false, '錯角')]),
      };
    } });

  /* ================= ステップ4：三角形の内角の和 ================= */
  MK.tri = (r, fill) => {
    const [g1, g2, xv] = tryUntil(() => { const p = 5 * r.int(6, 18), q = 5 * r.int(6, 18); return [p, q, 180 - p - q]; },
      (z) => z[2] >= 30 && z[2] <= 100 && [z[0], z[1], z[2]].sort((p, q) => p - q).join() !== '50,60,70');
    const xi = r.int(0, 2), others = r.shuffle([g1, g2]), ang = [0, 0, 0];
    ang[xi] = xv; ang[(xi + 1) % 3] = others[0]; ang[(xi + 2) % 3] = others[1];
    chkEq(ang[0] + ang[1] + ang[2], 180, '内角の和');
    const P = triPts(ang, r.pick([-25, -15, 0, 0, 15, 25]), r.chance(0.5));
    const objs = [DK.poly(P, ['', '', ''], 'none', { w: 1.6 })];
    for (let i = 0; i < 3; i++) objs.push(cPtG(P[i], NM3[i], [P[(i + 1) % 3], P[(i + 2) % 3]]), kAng(P[i], P[(i + 1) % 3], P[(i + 2) % 3], i === xi ? 'x' : `${ang[i]}°`, 0.85));
    const fig = exFit(objs, [], 0.9, 190), s = g1 + g2;
    const why = `【考え方】三角形の 3 つの内角の和は $180°$。わかっている 2 つの角の和を $180°$ からひく。\n$${g1}°+${g2}°=${s}°$\n$\\angle x=180°-${s}°=${xv}°$`;
    const it = fill
      ? { q: `右の図で，$${g1}°+${g2}°=\\ana°$\n$\\angle x=180°-\\ana°=\\ana°$`, a: seq(s, s, xv), fig, e: why, sp: 2, pts: 2 }
      : { q: '右の図で，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${xv}°$`, fig, e: why, sp: 4, pts: 2 };
    return { it, key: [g1, g2, xv].sort((p, q) => p - q).join() };
  };
  T({ id: 'kiso2_heikou_trisum', unit: U, sub: SUB, level: 1, kind: 'block', name: '三角形の内角の和', kw: KW + '三角形 内角の和 180度',
    gen(r) {
      return {
        instr: head('三角形の内角の和を使って，$\\angle x$ の大きさを求めましょう。', '三角形の 3 つの内角の和は $180°$。', '$50°$ と $60°$ のとき　$50°+60°=110°$　$\\angle x=180°-110°=70°$'),
        grid: 2, items: take([() => MK.tri(r, true), () => MK.tri(r, true), () => MK.tri(r, false), () => MK.tri(r, false)]),
      };
    } });

  /* ================= ステップ5：三角形の外角 ================= */
  MK.ext = (r, fill, mode) => {
    const [a, b] = tryUntil(() => [5 * r.int(6, 18), 5 * r.int(6, 18)], (z) => z[0] + z[1] <= 150 && z[0] + z[1] >= 70 && z[0] + z[1] !== 105);
    const k = r.int(0, 2), c = 180 - a - b, ang = [0, 0, 0];
    ang[k] = c; ang[(k + 1) % 3] = a; ang[(k + 2) % 3] = b;
    chkEq(a + b + c, 180, '内角の和');
    const P = triPts(ang, r.pick([-20, -10, 0, 0, 10, 20]), r.chance(0.5)), V = P[k], W = P[(k + 2) % 3];
    const len = G2.dist(V, W), D = G2.add(V, G2.mul(G2.sub(V, W), 2.2 / len));
    chkEq(Math.round(G2.ang(V, P[(k + 1) % 3], D)), a + b, '外角の図');
    const nk = NM3[k], n1 = NM3[(k + 1) % 3], n2 = NM3[(k + 2) % 3];
    const objs = [DK.poly(P, ['', '', ''], 'none', { w: 1.6 }), DK.seg(V, D, { w: 1.6 }), cPtG(D, 'D', [V])];
    for (let i = 0; i < 3; i++) objs.push(cPtG(P[i], NM3[i], i === k ? [P[(k + 1) % 3], P[(k + 2) % 3], D] : [P[(i + 1) % 3], P[(i + 2) % 3]]));
    objs.push(kAng(P[(k + 1) % 3], P[(k + 2) % 3], P[k], `${a}°`, 0.85), kAng(P[(k + 2) % 3], P[k], P[(k + 1) % 3], `${b}°`, 0.85), kAng(V, P[(k + 1) % 3], D, 'x', 0.8));
    const fig = exFit(objs, [], 0.9, 190), x = a + b;
    const why = `【考え方】三角形の外角は，それととなり合わない 2 つの内角の和に等しい。\n$\\angle x$ は $\\angle ${nk}$ の外角で，となり合わない内角は $\\angle ${n1}=${a}°$ と $\\angle ${n2}=${b}°$\n$\\angle x=${a}°+${b}°=${x}°$`;
    const it = !fill ? { q: '右の図で，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${x}°$`, fig, e: why, sp: 4, pts: 2 }
      : mode === 1 ? { q: `右の図で，$\\angle x=${a}°+${b}°=\\ana°$`, a: seq(x), fig, e: why, sp: 2, pts: 2 }
        : { q: `右の図で，$\\angle x=\\ana°+${b}°=\\ana°$`, a: seq(a, x), fig, e: why, sp: 2, pts: 2 };
    return { it, key: x };
  };
  T({ id: 'kiso2_heikou_ext', unit: U, sub: SUB, level: 1, kind: 'block', name: '三角形の外角', kw: KW + '三角形 外角 内角の和',
    gen(r) {
      return {
        instr: head('三角形の外角を使って，$\\angle x$ の大きさを求めましょう。', '三角形の外角は，それととなり合わない 2 つの内角の和に等しい。', '$\\angle x=45°+60°=105°$（外角 ＝ となり合わない 2 つの内角の和）'),
        grid: 2, items: take([() => MK.ext(r, true, 1), () => MK.ext(r, true, 2), () => MK.ext(r, false), () => MK.ext(r, false)]),
      };
    } });

  /* ================= ステップ6：多角形の内角の和 ================= */
  const POLY_STEP = [4, 6, 7, 8, 9, 10, 11, 12], POLY_SH = [13, 14, 15, 16];
  MK.poly = (r, fill, dom) => {
    const n = r.pick(dom), s = 180 * (n - 2);
    chkEq(s, 180 * n - 360, '多角形の内角の和');
    const why = `【考え方】$n$ 角形の内角の和は $180°\\times(n-2)$。\n$n=${n}$ を入れて　$180°\\times(${n}-2)=180°\\times ${n - 2}=${s}°$`;
    const it = fill
      ? { q: `${n} 角形の内角の和：\n$180°\\times(\\ana-2)=180°\\times\\ana=\\ana°$`, a: seq(n, n - 2, s), e: why, sp: 2, pts: 2 }
      : { q: `${n} 角形の内角の和を求めなさい。`, a: `$${s}°$`, e: why, sp: 6, pts: 2 };
    return { it, key: n };
  };
  T({ id: 'kiso2_heikou_polysum', unit: U, sub: SUB, level: 1, kind: 'block', name: '多角形の内角の和', kw: KW + '多角形 内角の和 n角形',
    gen(r) {
      return {
        instr: head('多角形の内角の和を求めましょう。', '$n$ 角形の内角の和は $180°\\times(n-2)$。', '5 角形の内角の和：$180°\\times(5-2)=180°\\times 3=540°$'),
        grid: 2, items: take([() => MK.poly(r, true, POLY_STEP), () => MK.poly(r, true, POLY_STEP), () => MK.poly(r, false, POLY_STEP), () => MK.poly(r, false, POLY_STEP), () => MK.poly(r, false, POLY_STEP), () => MK.poly(r, false, POLY_STEP)]),
      };
    } });

  /* ================= ステップ7：外角の和・正多角形 ================= */
  const REG_STEP = [5, 8, 9, 10, 12, 15, 18], REG_SH = [20, 24, 30, 36];
  MK.reg = (r, fill, kind, dom) => {
    const n = r.pick(dom), e = 360 / n, i = 180 - e;
    chkEq(i * n, 180 * (n - 2), '正多角形の内角');
    const wext = '【考え方】多角形の外角の和は $360°$。正多角形の外角はすべて等しいから，$360°$ を頂点の数でわる。';
    const it = kind === 'ext'
      ? (fill ? { q: `正${n}角形の 1 つの外角：\n$360°\\div\\ana=\\ana°$`, a: seq(n, e), e: `${wext}\n$360°\\div ${n}=${e}°$`, sp: 2, pts: 2 }
        : { q: `正${n}角形の 1 つの外角の大きさを求めなさい。`, a: `$${e}°$`, e: `${wext}\n$360°\\div ${n}=${e}°$`, sp: 5, pts: 2 })
      : (fill ? { q: `正${n}角形の 1 つの内角：外角は $360°\\div ${n}=${e}°$ だから\n$180°-\\ana°=\\ana°$`, a: seq(e, i), e: `${wext}\n外角は $360°\\div ${n}=${e}°$\n内角と外角の和は $180°$ だから　$180°-${e}°=${i}°$`, sp: 2, pts: 2 }
        : { q: `正${n}角形の 1 つの内角の大きさを求めなさい。`, a: `$${i}°$`, e: `${wext}\n外角は $360°\\div ${n}=${e}°$\n内角と外角の和は $180°$ だから　$180°-${e}°=${i}°$`, sp: 6, pts: 2 });
    return { it, key: n };
  };
  T({ id: 'kiso2_heikou_reg', unit: U, sub: SUB, level: 1, kind: 'block', name: '外角の和と正多角形', kw: KW + '外角の和 正多角形 1つの外角 1つの内角',
    gen(r) {
      return {
        instr: head('正多角形の 1 つの外角，1 つの内角を求めましょう。', '多角形の外角の和は $360°$。正 $n$ 角形の 1 つの外角は $360°\\div n$。内角と外角の和は $180°$。', '正6角形の 1 つの外角：$360°\\div 6=60°$　　1 つの内角：$180°-60°=120°$'),
        grid: 2, items: take([() => MK.reg(r, true, 'ext', REG_STEP), () => MK.reg(r, true, 'int', REG_STEP), () => MK.reg(r, false, 'ext', REG_STEP), () => MK.reg(r, false, 'ext', REG_STEP), () => MK.reg(r, false, 'int', REG_STEP), () => MK.reg(r, false, 'int', REG_STEP)]),
      };
    } });

  /* ================= ステップ8：合同な図形の対応 ================= */
  const NMS = [[['A', 'B', 'C'], ['D', 'E', 'F']], [['P', 'Q', 'R'], ['S', 'T', 'U']]];
  const side = (X, i, j) => `${X[i]}${X[j]}`;
  const stmt = (X, Y) => `$\\triangle ${X.join('')}\\equiv\\triangle ${Y.join('')}$`;
  /* 合同な 2 つの三角形（左：△ABC に角と辺の長さ，右：△DEF は回して置く） */
  const corrFig = (X, Y, be, ga, l, rot2, mir2) => {
    const [A, B, C] = cTriByAngles([0, 0], [6, 0], be, ga), T1 = [A, B, C];
    const c1 = cen(T1), T2r = T1.map((p) => { let q = [p[0] - c1[0], p[1] - c1[1]]; if (mir2) q = [-q[0], q[1]]; return G2.rot(q, [0, 0], rot2); });
    const mx1 = Math.max(...T1.map((p) => p[0])), mn2 = Math.min(...T2r.map((p) => p[0])), sh = [mx1 + 2.2 - mn2, c1[1]];
    const T2 = T2r.map((p) => G2.add(p, sh));
    const objs = [DK.poly(T1, ['', '', ''], 'none', { w: 1.6 }), DK.poly(T2, ['', '', ''], 'soft', { w: 1.6 })];
    for (let i = 0; i < 3; i++) objs.push(cPtG(T1[i], X[i], [T1[(i + 1) % 3], T1[(i + 2) % 3]]), cPtG(T2[i], Y[i], [T2[(i + 1) % 3], T2[(i + 2) % 3]]));
    objs.push(kAng(B, A, C, `${be}°`, 0.8), kAng(C, A, B, `${ga}°`, 0.8), DK.dimAway(B, C, `${l} cm`, A, 0.9));
    return exFit(objs, [], 0.9, 330);
  };
  MK.corrText = (r, kind) => {
    const [X, Y] = r.pick(NMS), dir = r.chance(0.5), S = dir ? X : Y, Tg = dir ? Y : X, i = r.int(0, 2), j = (i + 1) % 3;
    const why0 = `${stmt(X, Y)} だから，${X[0]} と ${Y[0]}，${X[1]} と ${Y[1]}，${X[2]} と ${Y[2]} が対応している。`;
    const key = `${kind}${dir ? 1 : 0}${i}${X[0]}`;
    if (kind === 'side') {
      return { it: { q: `${stmt(X, Y)} のとき，辺 $${side(S, i, j)}$ に対応する辺を答えなさい。`, a: `辺 $${side(Tg, i, j)}$（辺 $${side(Tg, j, i)}$ でもよい）`,
        e: `【考え方】合同な図形では，記号の並んだ順に頂点が対応している。\n${why0}\n辺 $${side(S, i, j)}$ の $${S[i]}$ は $${Tg[i]}$，$${S[j]}$ は $${Tg[j]}$ に対応するから，辺 $${side(Tg, i, j)}$`, sp: 4, pts: 2 }, key };
    }
    return { it: { q: `${stmt(X, Y)} のとき，$\\angle ${S[i]}$ に対応する角を答えなさい。`, a: `$\\angle ${Tg[i]}$`,
      e: `【考え方】合同な図形では，記号の並んだ順に頂点が対応している。\n${why0}\n$\\angle ${S[i]}$ に対応する角は $\\angle ${Tg[i]}$`, sp: 4, pts: 2 }, key };
  };
  T({ id: 'kiso2_heikou_corr', unit: U, sub: SUB, level: 1, kind: 'block', name: '合同な図形の対応する辺・角', kw: KW + '合同 対応する辺 対応する角 記号',
    gen(r) {
      const [X, Y] = r.pick(NMS), be = 5 * r.int(9, 16), ga = tryUntil(() => 5 * r.int(8, 15), (v) => 180 - be - v >= 35 && v !== be && v !== 70 && be !== 70), l = r.pick([4, 6, 7, 8, 9, 10]);
      const fig = corrFig(X, Y, be, ga, l, r.pick([0, 30, 60, 90, 180, 210, 270, -30, -60]), r.chance(0.5));
      const al = 180 - be - ga;
      chkEq(al + be + ga, 180, '内角の和');
      const ord = r.shuffle([1, 2]), askA = ord[0], askB = ord[1];     /* 1：B と E，2：C と F */
      const angV = (k) => (k === 1 ? be : ga);
      const why = '【考え方】合同な図形では，記号の並んだ順に頂点が対応し，対応する辺・角は等しい。';
      const sideN = (k) => ['AB', 'BC', 'CA'][k];
      const Sx = (T, k) => `${T[k]}${T[(k + 1) % 3]}`;                /* 辺 k の名前：k=0 AB，1 BC，2 CA */
      const sideItem = (k) => ({ q: `辺 $${Sx(Y, k)}$ に対応する辺を答えなさい。`, a: `辺 $${Sx(X, k)}$（辺 $${X[(k + 1) % 3]}${X[k]}$ でもよい）`,
        e: `${why}\n$${Y[k]}$ は $${X[k]}$，$${Y[(k + 1) % 3]}$ は $${X[(k + 1) % 3]}$ に対応するから，辺 $${Sx(Y, k)}$ に対応する辺は 辺 $${Sx(X, k)}$`, sp: 3, pts: 2 });
      const angName = (k) => ({ q: `$\\angle ${Y[k]}$ に対応する角を答えなさい。`, a: `$\\angle ${X[k]}$`, e: `${why}\n$\\angle ${Y[k]}$ に対応する角は $\\angle ${X[k]}$`, sp: 3, pts: 2 });
      const angSize = (k) => ({ q: `$\\angle ${Y[k]}$ の大きさを求めなさい。`, a: `$${angV(k)}°$`, e: `${why}\n$\\angle ${Y[k]}$ に対応する角は $\\angle ${X[k]}$ で，$\\angle ${X[k]}=${angV(k)}°$\nよって $\\angle ${Y[k]}=${angV(k)}°$`, sp: 3, pts: 2 });
      const ef = { q: `辺 $${Y[1]}${Y[2]}$ に対応する辺は 辺 $\\anaw$。\nよって 辺 $${Y[1]}${Y[2]}=\\ana$ cm`, a: seq(`${X[1]}${X[2]}`, l), e: `${why}\n辺 $${Y[1]}${Y[2]}$ に対応する辺は 辺 $${X[1]}${X[2]}$ で，辺 $${X[1]}${X[2]}=${l}$ cm\nよって 辺 $${Y[1]}${Y[2]}=${l}$ cm`, sp: 2, pts: 2 };
      const fa = { q: `$\\angle ${Y[askA]}$ に対応する角は $\\angle\\ana$。\nよって $\\angle ${Y[askA]}=\\ana°$`, a: seq(X[askA], angV(askA)), e: `${why}\n$\\angle ${Y[askA]}$ に対応する角は $\\angle ${X[askA]}$ で，$\\angle ${X[askA]}=${angV(askA)}°$\nよって $\\angle ${Y[askA]}=${angV(askA)}°$`, sp: 2, pts: 2 };
      const sds = r.shuffle([0, 2]);
      void sideN;
      return {
        instr: head(`右の図で，${stmt(X, Y)} です。対応する辺・角を答えましょう。`, '合同な図形では，対応する辺の長さ，対応する角の大きさは等しい。\n記号の並んだ順に頂点が対応する（A と D，B と E，C と F）。', `$AB=5$ cm のとき $DE=5$ cm　　$\\angle A=70°$ のとき $\\angle D=70°$`),
        fig, grid: 1,
        items: [ef, fa, sideItem(sds[0]), angName(r.int(0, 2)), angSize(askB), sideItem(sds[1])],
      };
    } });
  void POLY_SH; void REG_SH;
})();
