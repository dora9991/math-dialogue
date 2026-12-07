/* ================================================================
   x_kiso2_k2heikou.js — 基礎がため 中2：平行と合同（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は、しあげ（kiso2_heikou_shiage3）でも同じものを使う。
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
    /* 角の印を先に並べる（図のデータの先頭が角ごとにちがうようにする：check.cjs の同一判定用） */
    const objs = [];
    marks.forEach((m) => {
      const v = m.v === 'P' ? P : Q;
      const ra = [v[0] + (m.h === 'R' ? 1 : -1), v[1]], rb = kDir(v, m.u === 'U' ? tau : tau + 180, 1);
      if (m.chk) chkEq(Math.round(G2.ang(v, ra, rb)), m.chk, '図の角');
      if (m.s.length === 1) {
        const a0 = m.h === 'R' ? 0 : 180, b0 = m.u === 'U' ? tau : tau + 180;
        const bis = Math.atan2(Math.sin(a0 * D2R) + Math.sin(b0 * D2R), Math.cos(a0 * D2R) + Math.cos(b0 * D2R)) / D2R;
        const dd = Math.max(1.6, Math.min(2.7, 0.95 / Math.sin((posVal(tau, m.h, m.u) / 2) * D2R)));
        objs.push(kAng(v, ra, rb, '', 0.9), DK.txt(kDir(v, bis, dd), m.s, { sz: 15 }));
      } else objs.push(kAng(v, ra, rb, m.s, 1.0));
    });
    objs.push(DK.seg([0, H], [11, H], { w: 1.8, mk: 'p1' }), DK.seg([0, 0], [11, 0], { w: 1.8, mk: 'p1' }),
      DK.txt([11.7, H], 'ℓ', { sz: 16 }), DK.txt([11.7, 0], 'm', { sz: 16 }), DK.seg(kDir(Q, tau + 180, 1.7), kDir(P, tau, 1.7), { w: 1.6 }));
    return exFit(objs, [], 0.6, 175);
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
    const O = [0, 0], L = 3.5, pt = (i) => kDir(O, rays[i], 1);
    const lab = (k) => (k === k0 ? `${g1}°` : k === (k0 + 1) % 4 ? `${g2}°` : k === (k0 + 2) % 4 ? 'x' : 'y');
    const objs = [];
    for (let i = 0; i < 4; i++) {
      const bis = (rays[i] + (i === 3 ? rays[0] + 360 : rays[i + 1])) / 2;
      const half = val[i] / 2, dd = Math.max(1.4, Math.min(2.6, 0.95 / Math.tan(half * D2R)));
      objs.push(DK.txt(kDir(O, bis, dd), lab(i), { sz: 15 }));
    }
    /* 文字を先に並べる（図のデータの先頭が問題ごとにちがうようにする：check.cjs の同一判定用） */
    objs.push(DK.seg(kDir(O, rays[0], L), kDir(O, rays[2], L), { w: 1.6 }), DK.seg(kDir(O, rays[1], L), kDir(O, rays[3], L), { w: 1.6 }));
    const fig = exFit(objs, [], 0.5, 150);
    const why = `【考え方】交わる 2 直線では，向かい合った角（対頂角）は等しい。\n$\\angle x$ は $${g1}°$ の角の対頂角だから $\\angle x=${g1}°$\n$\\angle y$ は $${g2}°$ の角の対頂角だから $\\angle y=${g2}°$`;
    const it = fill
      ? { q: '対頂角は等しいから\n$\\angle x=\\ana°$\n$\\angle y=\\ana°$', a: seq(g1, g2), fig, e: why, sp: 2, pts: 2 }
      : { q: '右の図で，$\\angle x$，$\\angle y$ の大きさを求めなさい。\n$\\angle x=\\ana°$　$\\angle y=\\ana°$', a: seq(g1, g2), fig, e: why, sp: 3, pts: 2 };
    return { it, key: Math.min(al, 180 - al) };
  };
  T({ id: 'kiso2_heikou_vert', unit: U, sub: SUB, level: 1, kind: 'block', name: '対頂角', kw: KW + '対頂角 向かい合う角',
    gen(r) {
      return {
        instr: head('対頂角を使って，$\\angle x$，$\\angle y$ の大きさを求めましょう。', '交わる 2 直線の，向かい合った角（対頂角）は等しい。', '$65°$ の角の対頂角は $65°$（$\\angle x=65°$）。$115°$ の角の対頂角は $115°$（$\\angle y=115°$）'),
        grid: 3, items: take([() => MK.vert(r, true), () => MK.vert(r, false), () => MK.vert(r, false)]),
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
      : `$\\angle ${l1}$ と $\\angle ${l2}$ は，どちらも $\\ell$ と $m$ の間にあり，交わる直線をはさんで反対側にある。`;
    const short = dou ? `${A} は $\\ell$ の${ud(pair.A.u)}側，${B} は $m$ の${ud(pair.B.u)}側（どちらも${lr(pair.A.h)}側）。` : `$\\angle ${l1}$ と $\\angle ${l2}$ は，どちらも $\\ell$ と $m$ の間で，反対側。`;
    const why = `【考え方】2 つの角の位置を見る。\n${desc}\n${dou ? '$\\ell$，$m$ に対して同じ位置にある角だから，同位角' : '$\\ell$ と $m$ の間で，ななめ（反対側）にある角だから，錯角'}`;
    const it = fill
      ? { q: `${short}\nよって，$\\anaw$ である。`, a: pair.t, fig, e: why, sp: 2, pts: 2 }
      : { q: `右の図で，$\\angle ${l1}$ と $\\angle ${l2}$ は，同位角と錯角のどちらですか。`, a: pair.t, fig, e: why, sp: 4, pts: 2 };
    /* key ＝ 文字の組：ブロック内の 3 問は文字の組がすべてちがう（穴うめと同じ答え・同じ文字の問題を出さない） */
    return { it, key: `${l1}${l2}` };
  };
  T({ id: 'kiso2_heikou_name', unit: U, sub: SUB, level: 1, kind: 'block', name: '同位角と錯角を見分ける', kw: KW + '同位角 錯角 平行線',
    gen(r) {
      return {
        instr: head('図の 2 つの角が，同位角か錯角かを答えましょう。', '同位角：$\\ell$，$m$ に対して同じ位置にある 2 つの角。\n錯角：$\\ell$ と $m$ の間で，交わる直線をはさんで反対側にある 2 つの角。', '$\\ell$ の上側と $m$ の上側で，どちらも右側 → 同位角　　$\\ell$ と $m$ の間で反対側 → 錯角'),
        /* 3 問の種類はランダム（3 つとも同じにはしない） */
        grid: 3, items: ((ty) => take([() => MK.name(r, true, ty[0]), () => MK.name(r, false, ty[1]), () => MK.name(r, false, ty[2])]))(tryUntil(() => [0, 1, 2].map(() => r.pick(['同位角', '錯角'])), (z) => !(z[0] === z[1] && z[1] === z[2]))),
      };
    } });

  /* ================= ステップ3：平行線と角 ================= */
  /* mode 'eq'：∠x は与えられた角の同位角・錯角（＝ g）／ 'sup'：∠x は，その同位角・錯角のとなりの角（一直線で 180°−g） */
  MK.par = (r, fill, kind, mode) => {
    const tp = kind || r.pick(['同位角', '錯角']), pair = r.pick(PAIRS.filter((p) => p.t === tp)), tau = r.pick(TAUS), sw = r.chance(0.5);
    const gp = sw ? pair.B : pair.A, xp0 = sw ? pair.A : pair.B, g = posVal(tau, gp.h, gp.u), sup = mode === 'sup';
    const xp = sup ? Object.assign({}, xp0, { u: xp0.u === 'U' ? 'D' : 'U' }) : xp0, xv = sup ? 180 - g : g;
    chkEq(posVal(tau, xp0.h, xp0.u), g, '平行線の同位角・錯角');
    chkEq(posVal(tau, xp.h, xp.u), xv, '∠x の位置の角');
    const fig = parFig(tau, [Object.assign({ s: `${g}°`, chk: g }, gp), Object.assign({ s: 'x', chk: xv }, xp)]);
    const why = sup
      ? `【考え方】$\\ell\\parallel m$ だから，${tp}は等しい。\n$${g}°$ の角の${tp}は，$\\angle x$ のとなりの角で $${g}°$。\n$\\angle x$ とそのとなりの角は，2 つで一直線（$180°$）になるから\n$\\angle x=180°-${g}°=${xv}°$`
      : `【考え方】$\\ell\\parallel m$ だから，${tp}は等しい。\n$\\angle x$ と $${g}°$ の角は${tp}の位置にある。\n$\\angle x=${g}°$`;
    const it = fill
      ? { q: `右の図で，$\\angle x$ と $${g}°$ の角は${tp}。\n$\\ell\\parallel m$ だから　$\\angle x=\\ana°$`, a: seq(g), fig, e: why, sp: 2, pts: 2 }
      : { q: '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${xv}°$`, fig, e: why, sp: 4, pts: 2 };
    return { it, key: Math.min(g, 180 - g) };
  };
  T({ id: 'kiso2_heikou_par', unit: U, sub: SUB, level: 1, kind: 'block', name: '平行線の同位角・錯角', kw: KW + '平行線 同位角 錯角 角度',
    gen(r) {
      return {
        instr: head('$\\ell\\parallel m$ のとき，同位角や錯角を使って $\\angle x$ の大きさを求めましょう。', '$\\ell\\parallel m$ のとき，同位角も錯角も等しい。\n一直線をつくる 2 つの角の和は $180°$。', '$65°$ の角の同位角は $65°$（$\\angle x=65°$）　　となりの角は $180°-65°=115°$'),
        grid: 3, items: take([() => MK.par(r, true, r.pick(['同位角', '錯角']), 'eq')].concat(r.shuffle([() => MK.par(r, false, r.pick(['同位角', '錯角']), 'eq'), () => MK.par(r, false, r.pick(['同位角', '錯角']), 'sup')]))),
      };
    } });

  /* ================= ステップ4：三角形の内角の和 ================= */
  MK.tri = (r, fill) => {
    const [g1, g2, xv] = tryUntil(() => { const p = 5 * r.int(7, 17), q = 5 * r.int(7, 17); return [p, q, 180 - p - q]; },
      (z) => z[2] >= 35 && z[2] <= 100 && [z[0], z[1], z[2]].sort((p, q) => p - q).join() !== '50,60,70');
    const xi = r.int(0, 2), others = r.shuffle([g1, g2]), ang = [0, 0, 0];
    ang[xi] = xv; ang[(xi + 1) % 3] = others[0]; ang[(xi + 2) % 3] = others[1];
    chkEq(ang[0] + ang[1] + ang[2], 180, '内角の和');
    const P = triPts(ang, r.pick([-15, -8, 0, 0, 8, 15]), r.chance(0.5));
    for (let i = 0; i < 3; i++) chkEq(Math.round(G2.ang(P[i], P[(i + 1) % 3], P[(i + 2) % 3])), ang[i], '図の内角');
    const objs = [DK.poly(P, ['', '', ''], 'none', { w: 1.6 })];
    for (let i = 0; i < 3; i++) objs.push(cPtG(P[i], NM3[i], [P[(i + 1) % 3], P[(i + 2) % 3]]), kAng(P[i], P[(i + 1) % 3], P[(i + 2) % 3], i === xi ? 'x' : `${ang[i]}°`, 0.95));
    const fig = exFit(objs, [], 0.7, 185), s = g1 + g2;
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
        grid: 3, items: take([() => MK.tri(r, true), () => MK.tri(r, false), () => MK.tri(r, false)]),
      };
    } });

  /* ================= ステップ5：三角形の外角 ================= */
  MK.ext = (r, fill, mode) => {
    const [a, b] = tryUntil(() => [5 * r.int(8, 17), 5 * r.int(8, 17)], (z) => z[0] + z[1] <= 145 && z[0] + z[1] >= 85 && z[0] + z[1] !== 105);
    const k = r.int(1, 2), c = 180 - a - b, ang = [0, 0, 0];
    ang[k] = c; ang[(k + 1) % 3] = a; ang[(k + 2) % 3] = b;
    chkEq(a + b + c, 180, '内角の和');
    const P = triPts(ang, r.pick([-12, -6, 0, 0, 6, 12]), r.chance(0.5)), V = P[k], W = P[(k + 2) % 3];
    const len = G2.dist(V, W), D = G2.add(V, G2.mul(G2.sub(V, W), 2.2 / len));
    chkEq(Math.round(G2.ang(V, P[(k + 1) % 3], D)), a + b, '外角の図');
    const nk = NM3[k], n1 = NM3[(k + 1) % 3], n2 = NM3[(k + 2) % 3];
    const objs = [DK.poly(P, ['', '', ''], 'none', { w: 1.6 }), DK.seg(V, D, { w: 1.6 }), cPtG(D, 'D', [V])];
    for (let i = 0; i < 3; i++) objs.push(cPtG(P[i], NM3[i], i === k ? [P[(k + 1) % 3], P[(k + 2) % 3], D] : [P[(i + 1) % 3], P[(i + 2) % 3]]));
    objs.push(kAng(P[(k + 1) % 3], P[(k + 2) % 3], P[k], `${a}°`, 0.95), kAng(P[(k + 2) % 3], P[k], P[(k + 1) % 3], `${b}°`, 0.95), kAng(V, P[(k + 1) % 3], D, 'x', 0.8));
    const fig = exFit(objs, [], 0.7, 165), x = a + b;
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
        grid: 3, items: take([() => MK.ext(r, true, 1), () => MK.ext(r, false), () => MK.ext(r, false)]),
      };
    } });

  /* ================= ステップ6：多角形の内角の和 ================= */
  /* ステップの問題（4〜12 角形）としあげの問題は，ちがう n から選ぶ（5 は【例】） */
  const POLY_STEP = [4, 6, 8, 10, 12], POLY_SH = [7, 9, 11];
  MK.poly = (r, fill, dom) => {
    const n = r.pick(dom), s = 180 * (n - 2);
    chkEq(s, 180 * n - 360, '多角形の内角の和');
    const why = `【考え方】$n$ 角形の内角の和は $180°\\times(n-2)$。\n$n=${n}$ を入れて　$180°\\times(${n}-2)=180°\\times ${n - 2}=${s}°$`;
    const it = fill
      ? { q: `${n} 角形の内角の和：\n$180°\\times(\\ana-2)=180°\\times\\ana=\\ana°$`, a: seq(n, n - 2, s), e: why, sp: 2, pts: 2 }
      : { q: `${n} 角形の内角の和を求めなさい。`, a: `$${s}°$`, e: why, sp: 3, pts: 2 };
    return { it, key: n };
  };
  T({ id: 'kiso2_heikou_polysum', unit: U, sub: SUB, level: 1, kind: 'block', name: '多角形の内角の和', kw: KW + '多角形 内角の和 n角形',
    gen(r) {
      return {
        instr: head('多角形の内角の和を求めましょう。', '$n$ 角形の内角の和は $180°\\times(n-2)$。', '5 角形の内角の和：$180°\\times(5-2)=180°\\times 3=540°$'),
        grid: 2, items: take([() => MK.poly(r, true, POLY_STEP), () => MK.poly(r, true, POLY_STEP), () => MK.poly(r, false, POLY_STEP), () => MK.poly(r, false, POLY_STEP)]),
      };
    } });

  /* ================= ステップ7：外角の和・正多角形 ================= */
  const REG_STEP = [5, 8, 9, 10, 12, 15, 18];
  MK.reg = (r, fill, kind, dom) => {
    const n = r.pick(dom), e = 360 / n, i = 180 - e;
    chkEq(i * n, 180 * (n - 2), '正多角形の内角');
    const wext = '【考え方】多角形の外角の和は $360°$。正多角形の外角はすべて等しいから，$360°$ を頂点の数でわる。';
    const it = kind === 'ext'
      ? (fill ? { q: `正 ${n} 角形の 1 つの外角：\n$360°\\div\\ana=\\ana°$`, a: seq(n, e), e: `${wext}\n$360°\\div ${n}=${e}°$`, sp: 2, pts: 2 }
        : { q: `正 ${n} 角形の 1 つの外角の大きさを求めなさい。`, a: `$${e}°$`, e: `${wext}\n$360°\\div ${n}=${e}°$`, sp: 6, pts: 2 })
      : (fill ? { q: `正 ${n} 角形の 1 つの内角：外角は $360°\\div ${n}=${e}°$ だから\n$180°-\\ana°=\\ana°$`, a: seq(e, i), e: `${wext}\n外角は $360°\\div ${n}=${e}°$\n1 つの頂点の内角と外角の和は $180°$ だから　$180°-${e}°=${i}°$`, sp: 2, pts: 2 }
        : { q: `正 ${n} 角形の 1 つの内角の大きさを求めなさい。`, a: `$${i}°$`, e: `${wext}\n外角は $360°\\div ${n}=${e}°$\n1 つの頂点の内角と外角の和は $180°$ だから　$180°-${e}°=${i}°$`, sp: 6, pts: 2 });
    return { it, key: n };
  };
  T({ id: 'kiso2_heikou_reg', unit: U, sub: SUB, level: 1, kind: 'block', name: '外角の和と正多角形', kw: KW + '外角の和 正多角形 1つの外角 1つの内角',
    gen(r) {
      return {
        instr: head('正多角形の 1 つの外角，1 つの内角を求めましょう。', '多角形の外角の和は $360°$。正 $n$ 角形の 1 つの外角は $360°\\div n$。\n1 つの頂点の内角と外角の和は $180°$。', '正 6 角形の 1 つの外角：$360°\\div 6=60°$　　1 つの内角：$180°-60°=120°$'),
        grid: 2, items: take([() => MK.reg(r, true, 'ext', REG_STEP), () => MK.reg(r, true, 'int', REG_STEP), () => MK.reg(r, false, 'ext', REG_STEP), () => MK.reg(r, false, 'int', REG_STEP)]),
      };
    } });

  /* ================= ステップ8：合同な図形の対応 ================= */
  const NMS = [[['A', 'B', 'C'], ['D', 'E', 'F']], [['P', 'Q', 'R'], ['S', 'T', 'U']]];
  const stmt = (X, Y) => `$\\triangle ${X.join('')}\\equiv\\triangle ${Y.join('')}$`;
  /* 合同な 2 つの三角形（左：△ABC に角と辺の長さ，右：△DEF は回して置く） */
  const corrFig = (X, Y, be, ga, l, rot2, mir2) => {
    const [A, B, C] = cTriByAngles([0, 0], [6, 0], be, ga), T1 = [A, B, C];
    const c1 = cen(T1), T2r = T1.map((p) => { let q = [p[0] - c1[0], p[1] - c1[1]]; if (mir2) q = [-q[0], q[1]]; return G2.rot(q, [0, 0], rot2); });
    const mx1 = Math.max(...T1.map((p) => p[0])), mn2 = Math.min(...T2r.map((p) => p[0])), sh = [mx1 + 3.0 - mn2, c1[1]];
    const T2 = T2r.map((p) => G2.add(p, sh));
    const objs = [DK.poly(T1, ['', '', ''], 'none', { w: 1.6 }), DK.poly(T2, ['', '', ''], 'soft', { w: 1.6 })];
    for (let i = 0; i < 3; i++) objs.push(cPtG(T1[i], X[i], [T1[(i + 1) % 3], T1[(i + 2) % 3]]), cPtG(T2[i], Y[i], [T2[(i + 1) % 3], T2[(i + 2) % 3]]));
    objs.push(kAng(B, A, C, `${be}°`, 0.95), kAng(C, A, B, `${ga}°`, 0.95), DK.dimAway(B, C, `${l} cm`, A, 0.9));
    return exFit(objs, [], 0.6, 300);
  };
  T({ id: 'kiso2_heikou_corr', unit: U, sub: SUB, level: 1, kind: 'block', name: '合同な図形の対応する辺・角', kw: KW + '合同 対応する辺 対応する角 記号',
    gen(r) {
      const [X, Y] = r.pick(NMS), be = 5 * r.int(9, 15), ga = tryUntil(() => 5 * r.int(8, 15), (v) => 180 - be - v >= 35 && v !== be && v !== 70 && be !== 70), l = r.pick([4, 6, 7, 8, 9, 10]);
      const fig = corrFig(X, Y, be, ga, l, r.pick([0, 30, -30, 180, 150, 210]), r.chance(0.5));
      const al = 180 - be - ga;
      chkEq(al + be + ga, 180, '内角の和');
      const ord = r.shuffle([1, 2]), askA = ord[0], askB = ord[1];     /* 1：B と E，2：C と F */
      const angV = (k) => (k === 1 ? be : ga);
      const why = '【考え方】合同な図形では，記号の並んだ順に頂点が対応し，対応する辺・角は等しい。';
      const Sx = (T, k) => `${T[k]}${T[(k + 1) % 3]}`;                /* 辺 k の名前：k=0 AB，1 BC，2 CA */
      const sideItem = (k) => ({ q: `辺 $${Sx(Y, k)}$ に対応する辺を答えなさい。`, a: `辺 $${Sx(X, k)}$（辺 $${X[(k + 1) % 3]}${X[k]}$ でもよい）`,
        e: `${why}\n$${Y[k]}$ は $${X[k]}$，$${Y[(k + 1) % 3]}$ は $${X[(k + 1) % 3]}$ に対応するから，辺 $${Sx(Y, k)}$ に対応する辺は 辺 $${Sx(X, k)}$`, sp: 9, pts: 2 });
      const angSize = (k) => ({ q: `$\\angle ${Y[k]}$ の大きさを求めなさい。`, a: `$${angV(k)}°$`, e: `${why}\n$\\angle ${Y[k]}$ に対応する角は $\\angle ${X[k]}$ で，$\\angle ${X[k]}=${angV(k)}°$\nよって $\\angle ${Y[k]}=${angV(k)}°$`, sp: 9, pts: 2 });
      const ef = { q: `辺 $${Y[1]}${Y[2]}$ に対応する辺は 辺 $\\anaw$。\nよって 辺 $${Y[1]}${Y[2]}=\\ana$ cm`, a: `順に $${X[1]}${X[2]}$（$${X[2]}${X[1]}$ でもよい），$${l}$`, e: `${why}\n辺 $${Y[1]}${Y[2]}$ に対応する辺は 辺 $${X[1]}${X[2]}$ で，辺 $${X[1]}${X[2]}=${l}$ cm\nよって 辺 $${Y[1]}${Y[2]}=${l}$ cm`, sp: 2, pts: 2 };
      const fa = { q: `$\\angle ${Y[askA]}$ に対応する角は $\\angle\\ana$。\nよって $\\angle ${Y[askA]}=\\ana°$`, a: seq(X[askA], angV(askA)), e: `${why}\n$\\angle ${Y[askA]}$ に対応する角は $\\angle ${X[askA]}$ で，$\\angle ${X[askA]}=${angV(askA)}°$\nよって $\\angle ${Y[askA]}=${angV(askA)}°$`, sp: 2, pts: 2 };
      const sd0 = r.pick([0, 2]);
      /* 【例】は図にない文字（G〜L）で書く。図の辺・角とはぶつからない */
      return {
        instr: head(`右の図で，${stmt(X, Y)} です。対応する辺・角を答えましょう。`, `合同な図形では，対応する辺の長さ，対応する角の大きさは等しい。\n記号の並んだ順に頂点が対応する（${X[0]} と ${Y[0]}，${X[1]} と ${Y[1]}，${X[2]} と ${Y[2]}）。`, '$\\triangle GHI\\equiv\\triangle JKL$ で，$GH=5$ cm のとき $JK=5$ cm　　$\\angle G=70°$ のとき $\\angle J=70°$'),
        fig, grid: 2,
        items: [ef, fa, sideItem(sd0), angSize(askB)],
      };
    } });

  /* ================= ステップ9：三角形の合同条件 ================= */
  const CC = { sss: '3 組の辺がそれぞれ等しい', sas: '2 組の辺とその間の角がそれぞれ等しい', asa: '1 組の辺とその両端の角がそれぞれ等しい' };
  MK.cond = (r, fill, kind) => {
    const ns = r.int(0, 1), [X, Y] = NMS[ns], v = r.int(0, 2), p = (v + 2) % 3, n = (v + 1) % 3;
    const sd = (i, j) => `$${X[i]}${X[j]}=${Y[i]}${Y[j]}$`, an = (i) => `$\\angle ${X[i]}=\\angle ${Y[i]}$`;
    const eq = kind === 'sss' ? [sd(v, n), sd(n, p), sd(p, v)] : kind === 'sas' ? [sd(p, v), an(v), sd(v, n)] : [an(v), sd(v, n), an(n)];
    const tri = `$\\triangle ${X.join('')}$ と $\\triangle ${Y.join('')}$ で`;
    /* key：3 組の辺は v にかかわらず同じ組（並べかえただけ）なので v を入れない */
    const key = kind === 'sss' ? `sss${ns}` : `${kind}${v}${ns}`;
    const hint = kind === 'sss' ? '3 つとも辺の組だから，辺だけで決まる。'
      : kind === 'sas' ? `$\\angle ${X[v]}$ は 辺 $${X[p]}${X[v]}$ と 辺 $${X[v]}${X[n]}$ の間の角。`
        : `辺 $${X[v]}${X[n]}$ は $\\angle ${X[v]}$ と $\\angle ${X[n]}$ の両はしの辺。`;
    const e0 = `【考え方】等しい組は，${eq.join('，')} の 3 つ。辺と角の並び方を見て，合同条件を考える。\n${hint}\nよって，${CC[kind]}`;
    if (!fill) return { it: { q: `${tri}，${eq.join('，')}。合同条件を答えなさい。`, a: CC[kind], e: e0, sp: 3, pts: 2 }, key };
    const fin = `\n${CC[kind]}から　$\\triangle ${X.join('')}\\equiv\\triangle ${Y.join('')}$`;
    if (kind === 'sss') {
      return { it: { q: `${tri}，${eq[0]}，${eq[1]}，$${X[p]}${X[v]}=\\anaw$。${fin}`, a: `$${Y[p]}${Y[v]}$（$${Y[v]}${Y[p]}$ でもよい）`,
        e: `${e0}\n□ には，辺 $${X[p]}${X[v]}$ に対応する辺 $${Y[p]}${Y[v]}$ が入る`, sp: 2, pts: 2 }, key };
    }
    if (kind === 'sas') {
      return { it: { q: `${tri}，${eq[0]}，$\\angle\\ana=\\angle ${Y[v]}$，${eq[2]}。${fin}`, a: `$${X[v]}$`, e: `${e0}\n□ には $${X[v]}$（$\\angle ${X[v]}=\\angle ${Y[v]}$）が入る`, sp: 2, pts: 2 }, key };
    }
    return { it: { q: `${tri}，${eq[0]}，${eq[1]}，$\\angle ${X[n]}=\\angle\\ana$。${fin}`, a: `$${Y[n]}$`, e: `${e0}\n□ には $${Y[n]}$（$\\angle ${X[n]}=\\angle ${Y[n]}$）が入る`, sp: 2, pts: 2 }, key };
  };
  const CAVOID = ['sas10', 'asa10'];
  T({ id: 'kiso2_heikou_cond', unit: U, sub: SUB, level: 1, kind: 'block', name: '三角形の合同条件', kw: KW + '合同条件 三角形の合同',
    gen(r) {
      return {
        instr: head('等しい辺や角から，三角形の合同条件を答えましょう。', '合同条件は 3 つ。①　3 組の辺がそれぞれ等しい\n②　2 組の辺とその間の角がそれぞれ等しい　③　1 組の辺とその両端の角がそれぞれ等しい',
          '$AB=DE$，$BC=EF$，$\\angle B=\\angle E$ → 2 組の辺とその間の角がそれぞれ等しい\n$\\angle B=\\angle E$，$BC=EF$，$\\angle C=\\angle F$ → 1 組の辺とその両端の角がそれぞれ等しい'),
        /* (1)(2) 穴うめ・(3) 練習の条件の順はランダム。(4) は角を使う条件を多めにし，(1)〜(3) と同じ組（key）を出さない */
        grid: 1, items: take(((ks) => [() => MK.cond(r, true, ks[0]), () => MK.cond(r, true, ks[1]), () => MK.cond(r, false, ks[2]), () => MK.cond(r, false, r.pick(['sas', 'asa', 'sas', 'asa', 'sss']))])(r.shuffle(['sss', 'sas', 'asa'])), CAVOID),
      };
    } });

  /* ================= ステップ10：仮定と結論 ================= */
  const PROP_STEP = [
    ['$x$ が 8 の倍数', '$x$ は 4 の倍数である'], ['$a=b$', '$a+2=b+2$ である'], ['$x=4$', '$3x=12$ である'], ['$\\ell\\parallel m$', '同位角は等しい'],
    ['$\\triangle ABC\\equiv\\triangle DEF$', '$AB=DE$ である'], ['$\\triangle ABC$ で $AB=AC$', '$\\angle B=\\angle C$ である'], ['四角形が長方形', '4 つの角はすべて直角である'], ['$\\angle a$ と $\\angle b$ が対頂角', '$\\angle a=\\angle b$ である'],
  ];
  MK.assume = (r, fill, dom) => {
    const k = r.int(0, dom.length - 1), [P, Q] = dom[k], sent = `「${P}ならば，${Q}」`;
    const e = `【考え方】「〜ならば，〜」の，「ならば」の前が仮定，後ろが結論。\n仮定：${P}\n結論：${Q}`;
    const it = fill
      ? { q: `${sent}\n「ならば」の前の「${P}」を $\\anaw$，後ろの「${Q}」を $\\anaw$ という。`, a: '順に 仮定，結論', e, sp: 2, pts: 2 }
      : { q: `次のことがらの仮定と結論を答えなさい。\n${sent}`, a: `仮定：${P}\n結論：${Q}`, e, sp: 6, pts: 2 };
    return { it, key: `t${k}` };
  };
  T({ id: 'kiso2_heikou_assume', unit: U, sub: SUB, level: 1, kind: 'block', name: '仮定と結論', kw: KW + '仮定 結論 ならば 証明',
    gen(r) {
      return {
        instr: head('ことがらの仮定と結論を答えましょう。', '「〇〇ならば，△△」の，〇〇を仮定，△△を結論という。', '「$x$ が 6 の倍数ならば，$x$ は 3 の倍数である」 → 仮定：$x$ が 6 の倍数　結論：$x$ は 3 の倍数である'),
        grid: 1, items: take([() => MK.assume(r, true, PROP_STEP), () => MK.assume(r, false, PROP_STEP), () => MK.assume(r, false, PROP_STEP)]),
      };
    } });

  /* ================= しあげ（ステップと同じ問題づくりから，まぜて出す） ================= */
  const shiage = (id, name, title, grid, picks) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: title, grid, items: take(picks(r)) }; } });
  const SH = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  /* 三角形の外角（文章だけの問題）。ステップの外角の図の問題とはちがう形で出す */
  MK.extText = (r) => {
    const [a, b] = tryUntil(() => [5 * r.int(8, 17), 5 * r.int(8, 17)], (z) => z[0] + z[1] <= 145 && z[0] + z[1] >= 85 && z[0] + z[1] !== 105);
    const N = r.pick([['A', 'B', 'C'], ['P', 'Q', 'R']]), x = a + b;
    const it = { q: `$\\triangle ${N.join('')}$ で，$\\angle ${N[0]}=${a}°$，$\\angle ${N[1]}=${b}°$。$\\angle ${N[2]}$ の外角を求めなさい。`, a: `$${x}°$`,
      e: `【考え方】三角形の外角は，それととなり合わない 2 つの内角の和に等しい。\n$\\angle ${N[2]}$ の外角は，$\\angle ${N[0]}=${a}°$ と $\\angle ${N[1]}=${b}°$ の和\n$${a}°+${b}°=${x}°$`, sp: 3, pts: 2 };
    return { it, key: `e${x}` };
  };
  shiage('kiso2_heikou_shiage3', 'しあげ③（外角・多角形の内角の和）', SH, 3, (r) => r.shuffle([() => MK.extText(r), () => MK.poly(r, false, POLY_SH), () => MK.poly(r, false, POLY_SH)]));
})();
