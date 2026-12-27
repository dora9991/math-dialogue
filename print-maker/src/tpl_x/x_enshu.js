/* ================================================================
   中3　円（円周角と中心角）— 追加の問題（すべて自作）
   円の上の点は中心からの角度で置き，弧の中心角を偶数にして円周角を整数にする。
   図は座標から実際の角度・長さどおりに作り，答えは図を測り直して検算する（合わなければ例外 → 作り直し）。
   三平方の定理はまだ使わない（長さは相似・接線の長さ・平方根だけで求まるものにする）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('enshu_concyclic', [2, 2]);
  setLvs('enshu_proof', [3]);
  setLvs('enshu_ex_angle', [2, 3]);
  setLvs('enshu_ex_diameter', [3, 3, 4]);
  setLvs('enshu_ex_bisect', [3, 3, 2]);

  const QI = '次の問いに答えなさい。';
  const O = [0, 0];
  const on = (R, d, C) => G2.pr(C || O, R, d);
  const CI = (c, R, o) => DK.circ(c, R, Object.assign({ w: 1.6 }, o || {}));
  const SG = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.4 }, o || {}));
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.15 }, o || {}));
  const AN = (v, a, b, s, rr) => DK.ang(v, a, b, s, { r: rr || 0.8 });
  /* 円周上の点の名前：中心から外向き */
  const ONP = (P, n, C) => DK.pt(P, n, Math.round(G2.deg(C || O, P)), { pd: 14 });
  /* 円周上の点の名前：接線の向きと，つながる線の向きをさけたすきまに置く */
  const ONG = (P, n, C, nbrs) => { const t = G2.sub(P, C || O), tn = [-t[1], t[0]]; return cPtG(P, n, [G2.add(P, tn), G2.sub(P, tn)].concat(nbrs || [])); };
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6)) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  const ckA = (v, a, b, exp, msg) => ck(G2.ang(v, a, b), exp, msg || 'angle');
  const ckOn = (P, C, R, msg) => ck(G2.dist(P, C), R, msg || '円周上');
  const mapM = (M, f) => { const o = {}; Object.keys(M).forEach((k) => { o[k] = f(M[k]); }); return o; };
  const sn = (d) => Math.sin((d * Math.PI) / 180);
  /* 3 点を通る円の中心 */
  const circum = (A, B, C) => { const m1 = G2.mid(A, B), m2 = G2.mid(A, C); return G2.inter(m1, G2.add(m1, [-(B[1] - A[1]), B[0] - A[0]]), m2, G2.add(m2, [-(C[1] - A[1]), C[0] - A[0]])); };
  /* 点 P から向き u に進んだ直線と，中心 C の円の，P 以外の交点（P が円周上にあるとき） */
  const second = (P, u, C) => { const w = G2.sub(P, C), t = -2 * (w[0] * u[0] + w[1] * u[1]) / (u[0] * u[0] + u[1] * u[1]); return G2.add(P, G2.mul(u, t)); };
  const unitv = (a, b) => { const d = G2.sub(b, a), l = G2.len(d); return [d[0] / l, d[1] / l]; };
  const fx = (f) => tx(F(f));
  /* 長さの文字（分数は図の中では a/b と書く） */
  const fPlain = (f) => (f.isInt ? String(f.n) : `${f.n}/${f.d}`);
  /* 角の弧と，その角の二等分線の向きに置いた文字（文字の位置を自動でずらさないので，どの角かがはっきりする） */
  const ANX = (v, a, b, s, rr, rt) => {
    const u1 = unitv(v, a), u2 = unitv(v, b), bs = G2.add(u1, u2), l = G2.len(bs), dir = G2.mul(bs, 1 / l), half = G2.ang(v, a, b) / 2;
    const d = rt || Math.min(2.6, Math.max(rr + 0.5, 0.62 / sn(half)));
    return [DK.ang(v, a, b, '', { r: rr }), DK.txt(G2.add(v, G2.mul(dir, d)), s, { sz: 14 })];
  };
  /* 点 p と線分 ab の距離 */
  const segDist = (p, a, b) => { const ab = G2.sub(b, a), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1]))); return G2.dist(p, G2.add(a, G2.mul(ab, t))); };
  /* 点 c から直線 ab までの距離 */
  const lineDist = (c, a, b) => G2.dist(c, G2.foot(c, a, b));

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 円周角と弧の長さ ---- */
  T({ id: 'enshu_x_arc_length', unit: 'enshu', sub: 'kihon', level: 1, name: '円周角と弧の長さ（比例・等しい弧）', kw: '円周角 弧の長さ 比例 等しい弧 円周角の定理', instr: QI, grid: 1, sp: 12, pts: 4,
    gen(r) {
      const R = 3, eq = r.chance(0.4);
      let a, b, L = 0, ans = 0, m = 1, n = 1;
      if (eq) { a = r.int(20, 50); b = a; } else {
        const o = tryUntil(() => { const [m0, n0] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [3, 4], [4, 3]]), t = r.int(5, 30), s = r.int(1, 8); return { m0, n0, t, s }; },
          (z) => z.m0 * z.t >= 15 && z.n0 * z.t >= 15 && z.m0 * z.t <= 60 && z.n0 * z.t <= 60 && (z.m0 + z.n0) * z.t <= 110 && z.m0 * z.s >= 3 && z.m0 * z.s <= 16 && z.n0 * z.s <= 24, 2000);
        m = o.m0; n = o.n0; a = m * o.t; b = n * o.t; L = m * o.s; ans = n * o.s;
      }
      const A = on(R, 200 - a), B = on(R, 200 + a), C = on(R, 340 - b), D = on(R, 340 + b), tp = 90 + r.int(8, 40), tq = 90 - r.int(8, 40), P = on(R, tp), Q = on(R, tq);
      ckA(P, A, B, a, '∠APB'); ckA(Q, C, D, b, '∠CQD');
      chkEq(F(eq ? 1 : L).mul(b).div(a), eq ? 1 : ans, '弧の長さの比');
      const objs = [CI(O, R), DK.arc(O, R, 200 - a, 200 + a, { w: 3 }), DK.arc(O, R, 340 - b, 340 + b, { w: 3 }), SG(P, A), SG(P, B), SG(Q, C), SG(Q, D),
        ONP(A, 'A'), ONP(B, 'B'), ONP(C, 'C'), ONP(D, 'D'), ONP(P, 'P'), ONP(Q, 'Q'), AN(P, A, B, `${a}°`, 0.9), AN(Q, C, D, eq ? 'x' : `${b}°`, 0.9)];
      const fig = exFit(objs, [], 0.7, 170);
      if (eq) {
        return { q: `右の図で，6 点 A，B，C，D，P，Q は円周上にあり，弧 AB と弧 CD の長さは等しくなっています。$\\angle APB=${a}°$ のとき，$\\angle x$ の大きさを求めなさい。`,
          a: `$\\angle x=${a}°$`, e: `【考え方】長さの等しい弧に対する円周角は等しいことを使う。\n弧 AB＝弧 CD で，$\\angle APB$ は弧 AB，$\\angle x=\\angle CQD$ は弧 CD に対する円周角である。\nよって $\\angle x=\\angle APB=${a}°$`, fig };
      }
      return { q: `右の図で，6 点 A，B，C，D，P，Q は円周上にあり，$\\angle APB=${a}°$，$\\angle CQD=${b}°$ です。弧 AB の長さが ${L} cm のとき，弧 CD の長さを求めなさい。`,
        a: `${ans} cm`, e: `【考え方】1 つの円で，弧の長さは，その弧に対する円周角の大きさに比例することを使う。\n弧 AB：弧 CD＝$\\angle APB$：$\\angle CQD$＝${a}：${b}＝${m}：${n}\n${L}：弧 CD＝${m}：${n} だから，弧 CD＝$${L}\\times \\frac{${n}}{${m}}=${ans}$（cm）\nよって ${ans} cm`, fig };
    } });

  /* ---- 接線の性質（半径と垂直・2 本の接線の長さ） ---- */
  T({ id: 'enshu_x_tangent_basic', unit: 'enshu', sub: 'gyaku', level: 1, name: '円の接線の性質（半径と垂直・接線の長さ）', kw: '接線 接点 半径 垂直 接線の長さ 等しい 90度', instr: QI, grid: 1, sp: 12, pts: 4,
    gen(r) {
      const R = 2.2, a = r.int(25, 40), L = r.int(4, 12), d = R / sn(a), P = [d, 0], A = on(R, 90 - a), B = on(R, -(90 - a));
      ckA(P, A, O, a, '∠APO'); ckA(A, O, P, 90, '∠OAP'); ck(G2.dist(P, A), G2.dist(P, B), 'PA＝PB'); ckA(O, A, P, 90 - a, '∠AOP');
      const objs = [CI(O, R), SG(P, A), SG(P, B), TH(O, A), TH(O, B), TH(O, P), ONG(A, 'A', O, [P]), ONG(B, 'B', O, [P]), DK.pt(P, 'P', 'e'), cPtG(O, 'O', [A, B, P]),
        ...ANX(P, A, O, `${a}°`, 1.0), DK.dimAway(P, A, `${L} cm`, O, 0.7)];
      return { q: `右の図で，PA，PB は円 O の接線で，A，B は接点です。$\\angle APO=${a}°$，PA＝${L} cm のとき，次の長さや角の大きさを求めなさい。\n(ア) 線分 PB　(イ) $\\angle AOP$`,
        a: `(ア) PB＝${L} cm　(イ) $\\angle AOP=${90 - a}°$`, e: `【考え方】(ア) 円外の 1 点からひいた 2 本の接線の長さは等しい。(イ) 接線は接点を通る半径に垂直であることと，三角形の内角の和を使う。\n(ア) PA，PB は接線だから，PB＝PA＝${L} cm\n(イ) 接線 PA は半径 OA に垂直だから，$\\angle OAP=90°$\n△OAP で，$\\angle AOP=180°-(90°+${a}°)=${90 - a}°$`, fig: exFit(objs, [], 0.7, 185) };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 円周角の定理の逆：4 点が 1 つの円周上にあるか ---- */
  T({ id: 'enshu_x_converse_judge', unit: 'enshu', sub: 'gyaku', level: 2, name: '4 点が 1 つの円周上にあるかを調べる（円周角の定理の逆）', kw: '円周角の定理の逆 同じ円周上 4点 判定 外角 理由', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) {
      const yes = r.chance(0.5);
      const o = tryUntil(() => {
        const e = r.int(72, 112), a = r.int(28, 55), c = yes ? e - a : e - a + r.pick([-1, 1]) * r.int(4, 10);
        const EA = 3, EB = (EA * sn(a)) / sn(e - a), EC = (3 * r.int(80, 125)) / 100, ED = (EC * sn(c)) / sn(e - c);
        return { e, a, c, EA, EB, EC, ED };
      }, (z) => z.c >= 24 && z.c <= 62 && z.e - z.a >= 24 && z.e - z.c >= 24 && Math.max(z.EA, z.EB, z.EC, z.ED) / Math.min(z.EA, z.EB, z.EC, z.ED) <= 2.6, 3000);
      const { e, a, c, EA, EB, EC, ED } = o, E = [0, 0], A = [-EA, 0], C = [EC, 0], B = G2.pr(E, EB, -e), D = G2.pr(E, ED, 180 - e), bd = e - c;
      ckA(A, B, C, a, '∠BAC'); ckA(C, A, D, c, '∠ACD'); ckA(E, B, C, e, '∠BEC'); ckA(D, B, C, bd, '∠BDC');
      if (yes !== (Math.abs(G2.ang(D, B, C) - G2.ang(A, B, C)) < 1e-6)) throw new Error('検算NG 判定');
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), TH(A, C), TH(B, D), cPtG(A, 'A', [B, C, D]), cPtG(B, 'B', [A, C, D]), cPtG(C, 'C', [A, B, D]), cPtG(D, 'D', [A, B, C]), cPtG(E, 'E', [A, B, C, D]),
        AN(A, B, C, `${a}°`, 0.9), AN(C, A, D, `${c}°`, 0.9), AN(E, B, C, `${e}°`, 0.45)];
      const base = `$\\angle BEC$ は △EDC の外角だから，$\\angle BDC=${e}°-${c}°=${bd}°$。`;
      return { q: '右の図の四角形 ABCD で，対角線 AC と BD の交点を E とします。4 点 A，B，C，D は 1 つの円周上にあるといえますか。理由をつけて答えなさい。',
        a: yes ? `いえる。${base}$\\angle BAC=\\angle BDC=${a}°$ で，2 点 A，D は直線 BC について同じ側にあるから，円周角の定理の逆より，4 点 A，B，C，D は 1 つの円周上にある。`
          : `いえない。${base}$\\angle BAC=${a}°$ と等しくない。4 点が 1 つの円周上にあれば，弧 BC に対する円周角として $\\angle BAC=\\angle BDC$ となるはずだから，1 つの円周上にはない。`,
        e: `【考え方】円周角の定理の逆：2 点 A，D が直線 BC について同じ側にあり，$\\angle BAC=\\angle BDC$ ならば，4 点は 1 つの円周上にある。$\\angle BDC$ を求めて $\\angle BAC$ と比べる。\n$\\angle BEC$ は △EDC の外角だから，$\\angle BEC=\\angle EDC+\\angle ECD$\n$\\angle BDC=\\angle EDC=${e}°-${c}°=${bd}°$（$\\angle ECD=\\angle ACD=${c}°$）\n$\\angle BAC=${a}°$ と $\\angle BDC=${bd}°$ を比べると，${yes ? `等しい。2 点 A，D は直線 BC について同じ側にあるから，円周角の定理の逆より，4 点 A，B，C，D は 1 つの円周上にある。` : `等しくない。4 点が 1 つの円周上にあれば $\\angle BAC=\\angle BDC$ となるはずだから，1 つの円周上にはない。`}\nよって，${yes ? 'いえる' : 'いえない'}`,
        fig: exFit(objs, [], 0.8, 180) };
    } });

  /* ---- 三角形に内接する円と接線の長さ ---- */
  const X_IN = { A: ['AR', 'AQ', 'B', 'C', 'R', 'P', 'Q', 'P', 'AB', 'AC', 'BC'], B: ['BP', 'BR', 'A', 'C', 'R', 'Q', 'P', 'Q', 'BA', 'BC', 'CA'], C: ['CQ', 'CP', 'A', 'B', 'Q', 'R', 'P', 'R', 'CA', 'CB', 'AB'] };
  T({ id: 'enshu_x_incircle', unit: 'enshu', sub: 'gyaku', level: 2, name: '三角形に内接する円と接線の長さ', kw: '接線の長さ 内接する円 三角形 接点 方程式 2本の接線', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ a: r.int(6, 14), b: r.int(5, 13), c: r.int(5, 13) }), (z) => (z.a + z.b + z.c) % 2 === 0 && z.a !== z.b && z.b !== z.c && z.a !== z.c && z.a < z.b + z.c && z.b < z.a + z.c && z.c < z.a + z.b && cAngOK(cTriSides(z.a, z.b, z.c), 38, 100), 3000);
      const { a, b, c } = o, s = (a + b + c) / 2, [A, B, C] = cTriSides(a, b, c), I = G2.mul(G2.add(G2.add(G2.mul(A, a), G2.mul(B, b)), G2.mul(C, c)), 1 / (a + b + c));
      const P = G2.foot(I, B, C), Q = G2.foot(I, C, A), Rr = G2.foot(I, A, B), rin = G2.dist(I, P), M = { A, B, C, P, Q, R: Rr };
      ck(G2.dist(I, Q), rin, 'IQ'); ck(G2.dist(I, Rr), rin, 'IR'); ck(G2.dist(A, Rr), s - a, 'AR'); ck(G2.dist(B, P), s - b, 'BP'); ck(G2.dist(C, Q), s - c, 'CQ');
      const V = r.pick(['A', 'B', 'C']), Z = X_IN[V], tgt = r.pick([Z[0], Z[1]]), side = { AB: c, BA: c, AC: b, CA: b, BC: a, CB: a }, ans = { A: s - a, B: s - b, C: s - c }[V];
      ck(G2.dist(M[tgt[0]], M[tgt[1]]), ans, tgt);
      /* V から出る 2 辺 VU，VW と，向かい合う辺 UW */
      const U = Z[2], W = Z[3], VU = side[Z[8]], VW = side[Z[9]], UW = side[Z[10]];
      const k = 6 / Math.max(a, b, c), S = mapM({ A, B, C, I, P, Q, R: Rr }, (p) => G2.mul(p, k)), cen = cCen([S.A, S.B, S.C]);
      const lab = (p, q, sv) => DK.dimAway(p, q, `${sv} cm`, cen, 1.5);
      /* 接点の名前は円の外側（三角形の辺の外）に */
      const tp = (n, p) => DK.pt(p, n, Math.round(G2.deg(S.I, p)), { pd: 13, dot: true });
      const objs = [DK.poly([S.A, S.B, S.C], [], 'none', { w: 1.6 }), CI(S.I, rin * k, { w: 1.4 }), cPtG(S.A, 'A', [S.B, S.C]), cPtG(S.B, 'B', [S.A, S.C]), cPtG(S.C, 'C', [S.A, S.B]), DK.pt(S.I, 'O', 'n'),
        tp('P', S.P), tp('Q', S.Q), tp('R', S.R), lab(S.B, S.C, a), lab(S.C, S.A, b), lab(S.A, S.B, c)];
      const tU = { A: 'A', B: 'B', C: 'C' };
      const Ut = { A: ['AR', 'AQ'], B: ['BP', 'BR'], C: ['CQ', 'CP'] };
      const touchUW = { BC: 'P', CA: 'Q', AB: 'R' }[[U, W].sort().join('') === 'AC' ? 'CA' : [U, W].sort().join('')];
      const us = Ut[tU[U]], ws = Ut[tU[W]];
      const usOn = us.find((x) => x[1] === touchUW), wsOn = ws.find((x) => x[1] === touchUW);
      return { q: `右の図のように，△ABC の辺 BC，CA，AB に，円 O がそれぞれ点 P，Q，R で接しています。AB＝${c} cm，BC＝${a} cm，CA＝${b} cm のとき，線分 ${tgt} の長さを求めなさい。`,
        a: `${ans} cm`,
        e: `【考え方】円外の 1 点からひいた 2 本の接線の長さは等しいことを使う。${Z[0]}＝${Z[1]}＝$x$ cm とおいて，辺 ${U}${W} の長さを $x$ を使った式で表す。\n${Z[0]}＝${Z[1]}＝$x$ cm とすると，${V}${U}＝${VU} cm だから，${us[0]}＝${us[1]}＝$${VU}-x$（cm）\n${V}${W}＝${VW} cm だから，${ws[0]}＝${ws[1]}＝$${VW}-x$（cm）\n${U}${W}＝${usOn}＋${wsOn} だから，$(${VU}-x)+(${VW}-x)=${UW}$\n$${VU + VW}-2x=${UW}$，$2x=${VU + VW - UW}$，$x=${ans}$\nよって ${ans} cm`,
        fig: exFit(objs, [], 0.9, 185) };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 中心をふくむ三角形（二等辺三角形 OAB・OBC・OCA） ---- */
  T({ id: 'enshu_x_iso_center', unit: 'enshu', sub: 'kihon', level: 3, name: '円の中心と二等辺三角形（中心角・円周角の組み合わせ）', kw: '円周角 中心角 二等辺三角形 半径 OA＝OB 組み合わせ', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const R = 3, o = tryUntil(() => ({ A0: r.int(50, 76), B0: r.int(50, 76) }), (z) => { const C0 = 180 - z.A0 - z.B0; return C0 >= 50 && C0 <= 76 && new Set([z.A0, z.B0, C0]).size === 3; });
      const { A0, B0 } = o, C0 = 180 - A0 - B0, p = 90 - B0, q = 90 - A0, tA = 90 + r.int(-12, 12), A = on(R, tA), B = on(R, tA + 2 * C0), C = on(R, tA + 2 * C0 + 2 * A0), tg = 'OAB';
      ckA(A, O, C, p, '∠OAC'); ckA(B, O, C, q, '∠OBC'); ckA(C, A, B, C0, '∠ACB'); ckA(O, A, B, 2 * C0, '∠AOB'); ckA(A, O, B, 90 - C0, '∠OAB');
      const x = 90 - C0;
      /* O の名前は，3 本の半径と 3 つの辺（弦）をさけて置く */
      const objs = [CI(O, R), DK.poly([A, B, C], [], 'none', { w: 1.5 }), TH(O, A), TH(O, B), TH(O, C), ONP(A, 'A'), ONP(B, 'B'), ONP(C, 'C'), cPtG(O, 'O', [A, B, C], [[A, B], [B, C], [C, A]]),
        ...ANX(A, O, C, `${p}°`, 0.8), ...ANX(B, O, C, `${q}°`, 0.8), ...ANX(A, O, B, 'x', 0.6)];
      const mid = `OA＝OC だから $\\angle OCA=\\angle OAC=${p}°$，OB＝OC だから $\\angle OCB=\\angle OBC=${q}°$。$\\angle ACB=${p}°+${q}°=${p + q}°$。$\\angle AOB$ は弧 AB に対する中心角だから，`;
      return { q: '右の図で，3 点 A，B，C は円 O の周上にあり，O は △ABC の内部にあります。$\\angle x\\ (=\\angle OAB)$ の大きさを求めなさい。',
        a: `$\\angle x=${x}°$`,
        e: `【考え方】OA，OB，OC は半径で等しいから，△OAC，△OBC，△OAB は二等辺三角形。まず $\\angle ACB$ を求め，円周角の定理で $\\angle AOB$ を求める。\nOA＝OC だから，$\\angle OCA=\\angle OAC=${p}°$\nOB＝OC だから，$\\angle OCB=\\angle OBC=${q}°$\n$\\angle ACB=${p}°+${q}°=${p + q}°$\n$\\angle AOB$ は弧 AB に対する中心角だから，$\\angle AOB=${p + q}°\\times 2=${2 * C0}°$\nOA＝OB だから，$\\angle x=(180°-${2 * C0}°)\\div 2=${x}°$\nよって $\\angle x=${x}°$`,
        fig: exFit(objs, [], 0.7, 170) };
    } });

  /* ---- 平行な 2 つの弦 ---- */
  T({ id: 'enshu_x_parallel_chords', unit: 'enshu', sub: 'gyaku', level: 3, name: '平行な弦と円周角（錯角との組み合わせ）', kw: '円周角 平行線 錯角 弦 二等辺三角形 交わる弦', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) {
      const R = 3.8, o = tryUntil(() => ({ p: r.int(20, 44), s: r.int(20, 44) }), (z) => (z.p + z.s) % 2 === 0 && Math.abs(z.p - z.s) >= 4);
      const { p, s } = o, q = (180 - p - s) / 2, A = on(R, 90 + p), B = on(R, 90 - p), C = on(R, 270 - s), D = on(R, 270 + s), E = G2.inter(A, D, B, C), tg = r.pick(['AEB', 'AEC']);
      ckA(C, A, B, p, '∠ACB'); ckA(D, B, C, p + q, '∠BDC'); ckA(D, A, C, q, '∠ADC'); ckA(A, B, D, q, '∠BAD'); ckA(B, A, C, q, '∠ABC'); ckA(E, A, B, 180 - 2 * q, '∠AEB');
      const x = tg === 'AEB' ? 180 - 2 * q : 2 * q;
      const objs = [CI(O, R), SG(A, B, { mk: 'p1' }), SG(C, D, { mk: 'p1' }), SG(A, D), SG(B, C), TH(A, C), TH(B, D), ONP(A, 'A'), ONP(B, 'B'), ONP(C, 'C'), ONP(D, 'D'), cPtG(E, 'E', [A, B, C, D, G2.mid(A, C)].concat(tg === 'AEB' ? [G2.mid(A, B)] : [])),
        /* x を先に置く（数の角の文字が E のそばに来て，x の角の場所をとらないように） */
        tg === 'AEB' ? AN(E, A, B, 'x', 0.4) : AN(E, A, C, 'x', 0.4), AN(C, A, B, `${p}°`, 1.0), AN(D, B, C, `${p + q}°`, 0.75)];
      const st = `弧 AB に対する円周角だから，$\\angle ADB=\\angle ACB=${p}°$。よって，$\\angle ADC=${p + q}°-${p}°=${q}°$。AB∥CD より，錯角は等しいから，$\\angle BAD=\\angle ADC=${q}°$。また，弧 AC に対する円周角だから，$\\angle ABC=\\angle ADC=${q}°$。`;
      return { q: '右の図で，4 点 A，B，C，D は円周上にあり，AB∥CD です。弦 AD と BC の交点を E とするとき，$\\angle x$ の大きさを求めなさい。',
        a: `$\\angle x=${x}°$`,
        e: `【考え方】円周角の定理と，平行線の錯角を使って，△EAB の 2 つの角を求める。\n弧 AB に対する円周角だから，$\\angle ADB=\\angle ACB=${p}°$\n$\\angle ADC=\\angle BDC-\\angle ADB$ だから，\n$\\angle ADC=${p + q}°-${p}°=${q}°$\nAB∥CD で，錯角は等しいから，$\\angle BAD=\\angle ADC=${q}°$\n弧 AC に対する円周角だから，$\\angle ABC=\\angle ADC=${q}°$\n${tg === 'AEB' ? `△EAB の内角の和より，$\\angle x=180°-${q}°\\times 2=${x}°$` : `$\\angle x$ は △EAB の外角だから，$\\angle x=\\angle EAB+\\angle EBA=${q}°+${q}°=${x}°$`}\nよって $\\angle x=${x}°$`,
        fig: exFit(objs, [], 0.7, 260) };
    } });

  /* ---- 直径と接線 ---- */
  T({ id: 'enshu_x_tangent_diam', unit: 'enshu', sub: 'gyaku', level: 3, name: '直径の端での接線と円周角', kw: '接線 直径 半円 90度 円周角 半径と垂直', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const R = 2.6, ph = 2 * r.int(-20, 5), d = (ph + 90) / 2, A = on(R, 270), B = on(R, 90), C = on(R, ph), P = G2.inter(B, C, A, G2.add(A, [1, 0])), D = on(R, r.int(140, 200));
      ckA(D, A, C, d, '∠ADC'); ckA(B, A, C, d, '∠ABC'); ckA(A, B, P, 90, '∠BAP'); ckA(P, A, B, 90 - d, '∠APB'); ckA(A, C, P, d, '∠CAP'); ckA(C, A, P, 90, '∠ACP');
      if (P[0] < 0.6 * R || P[0] > 3.2 * R) throw new Error('形');
      const L0 = G2.add(A, [-1.4, 0]), L1 = G2.add(P, [1.0, 0]);
      const objs = [CI(O, R), DK.seg(L0, L1, { w: 1.5 }), SG(A, B), SG(B, P), SG(A, C), SG(D, A), SG(D, C), DK.pt(L1, 'ℓ', 'n'), DK.pt(A, 'A', 's'), ONP(B, 'B'), ONG(C, 'C', O, [B, A, D]), ONG(D, 'D', O, [A, C]), DK.pt(P, 'P', 's'), cPtG(O, 'O', [A, B]),
        AN(D, A, C, `${d}°`, 0.8)];
      return { q: `右の図で，AB は円 O の直径，直線 ℓ は点 A における円 O の接線です。C，D は円周上の点で，直線 BC と ℓ の交点を P とします。$\\angle ADC=${d}°$ のとき，次の角の大きさを求めなさい。\n(ア) $\\angle APB$　(イ) $\\angle CAP$`,
        a: `(ア) $\\angle APB=${90 - d}°$　(イ) $\\angle CAP=${d}°$`,
        e: `【考え方】円周角の定理，接線と半径は垂直，直径に対する円周角は 90°，三角形の内角の和を順に使う。\n弧 AC に対する円周角だから，$\\angle ABC=\\angle ADC=${d}°$\n(ア) ℓ は A での接線で，AB は半径を通る直径だから $\\angle BAP=90°$\n△ABP で，$\\angle APB=180°-(90°+${d}°)=${90 - d}°$\n(イ) AB は直径だから $\\angle ACB=90°$ で，$\\angle ACP=180°-90°=90°$\n△ACP で，$\\angle CAP=180°-(90°+${90 - d}°)=${d}°$`,
        fig: exFit(objs, [], 0.7, 185) };
    } });

  /* ---- 弧の中点（等しい弧と円周角） ---- */
  T({ id: 'enshu_x_arc_mid', unit: 'enshu', sub: 'kihon', level: 2, name: '弧の中点と円周角（等しい弧・外角）', kw: '弧の中点 等しい弧 円周角 二等分 外角 角度', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const R = 3, o = tryUntil(() => ({ u: r.int(15, 32), v: r.int(30, 85) }), (z) => { const tD = 2 * z.v + 2 * z.u - 90; return 180 - z.v - 2 * z.u >= 28 && tD >= 2 * z.u - 90 + 30 && tD <= 270 - 2 * z.u - 30 && Math.abs(tD - 90) >= 12 && Math.abs(tD - 90) <= 50 && 180 - z.u - z.v >= 30; });
      const { u, v } = o, A = on(R, 270 - 2 * u), B = on(R, 270 + 2 * u), C = on(R, 270), D = on(R, 2 * v + 2 * u - 90), E = G2.inter(D, C, A, B), tg = r.pick(['DEB', 'AED']);
      ckA(D, A, B, 2 * u, '∠ADB'); ckA(A, D, B, v, '∠DAB'); ckA(D, A, C, u, '∠ADC'); ckA(D, C, B, u, '∠CDB'); ckA(E, A, C, u + v, '∠AEC');
      ckA(E, D, B, u + v, '∠DEB'); ckA(E, A, D, 180 - u - v, '∠AED');
      const x = tg === 'DEB' ? u + v : 180 - u - v;
      const objs = [CI(O, R), SG(A, B), SG(D, A), SG(D, B), SG(D, C), ONP(A, 'A'), ONP(B, 'B'), ONP(C, 'C'), ONP(D, 'D'), cPtG(E, 'E', [A, B, C, D]),
        ...(tg === 'DEB' ? ANX(E, D, B, 'x', 0.45) : ANX(E, A, D, 'x', 0.45))];
      const st = `弧 AC＝弧 CB で，長さの等しい弧に対する円周角は等しいから，$\\angle ADC=\\angle CDB=${2 * u}°\\div 2=${u}°$。`;
      return { q: `右の図で，4 点 A，B，C，D は円周上にあり，点 C は，点 D をふくまない方の弧 AB の中点です。弦 AB と DC の交点を E とし，$\\angle ${tg}$ を $\\angle x$ とします。$\\angle ADB=${2 * u}°$，$\\angle DAB=${v}°$ のとき，$\\angle x$ の大きさを求めなさい。`,
        a: `$\\angle x=${x}°$`,
        e: `【考え方】弧の中点だから弧 AC＝弧 CB。等しい弧に対する円周角は等しいことから $\\angle ADC$ を求め，△ADE で考える。\n弧 AC＝弧 CB だから，$\\angle ADC=\\angle CDB$\n$\\angle ADB=\\angle ADC+\\angle CDB=2\\angle ADC$\n$\\angle ADC=\\angle ADB\\div 2=${2 * u}°\\div 2=${u}°$\n△ADE で，$\\angle DAE=${v}°$，$\\angle ADE=${u}°$\n${tg === 'DEB' ? `$\\angle x$ は △ADE の外角だから，$\\angle x=${v}°+${u}°=${x}°$` : `$\\angle x=180°-(${v}°+${u}°)=${x}°$`}\nよって $\\angle x=${x}°$`,
        fig: exFit(objs, [], 0.7, 170) };
    } });

  /* ---- 2 つの円と円周角 ---- */
  T({ id: 'enshu_x_two_circles', unit: 'enshu', sub: 'kihon', level: 3, name: '交わる 2 つの円と円周角', kw: '2つの円 交わる 共通な弦 円周角 三角形の内角 角度', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const o = tryUntil(() => ({ al: r.int(32, 68), be: r.int(32, 68), ps: r.int(-22, 22) }), (z) => z.al + z.be <= 138 && Math.abs(z.al - z.be) >= 4 && Math.abs(z.ps) >= 6);
      const { al, be, ps } = o, h = r.int(16, 21) / 10, A = [0, h], B = [0, -h], O1 = [-h / Math.tan((al * Math.PI) / 180), 0], O2 = [h / Math.tan((be * Math.PI) / 180), 0], R1 = h / sn(al), R2 = h / sn(be);
      const u = G2.dir(ps), C = second(A, u, O1), D = second(A, u, O2), Ep = on(R1, 180 + r.int(-35, 35), O1), Fp = on(R2, r.int(-35, 35), O2), x = 180 - al - be;
      if (!(C[0] < -0.4 && D[0] > 0.4)) throw new Error('形');
      ckOn(C, O1, R1); ckOn(D, O2, R2); ckA(Ep, A, B, al, '∠AEB'); ckA(Fp, A, B, be, '∠AFB'); ckA(C, A, B, al, '∠ACB'); ckA(D, A, B, be, '∠ADB'); ckA(B, C, D, x, '∠CBD');
      if (G2.dist(Ep, C) < 1.2 || G2.dist(Fp, D) < 1.2) throw new Error('近い');
      const angs = [...ANX(Ep, A, B, `${al}°`, 0.7), ...ANX(Fp, A, B, `${be}°`, 0.7)];
      /* 角の文字が線や円にかからないものだけを使う */
      const segs = [[C, D], [B, C], [B, D], [Ep, A], [Ep, B], [Fp, A], [Fp, B]];
      angs.filter((ob) => ob.t === 'text').forEach((ob) => {
        if (segs.some(([p1, p2]) => segDist(ob.p, p1, p2) < 0.34) || Math.abs(G2.dist(ob.p, O1) - R1) < 0.3 || Math.abs(G2.dist(ob.p, O2) - R2) < 0.3) throw new Error('文字が重なる');
      });
      if ([Ep, Fp].some((p) => G2.dist(p, C) < 1.4 || G2.dist(p, D) < 1.4) || G2.dist(B, C) < 1.5 || G2.dist(B, D) < 1.5) throw new Error('近い');
      const objs = [CI(O1, R1, { w: 1.5 }), CI(O2, R2, { w: 1.5 }), SG(C, D), SG(B, C), SG(B, D), TH(Ep, A), TH(Ep, B), TH(Fp, A), TH(Fp, B),
        cPtG(A, 'A', [C, D, Ep, Fp, G2.add(A, [0, 1])]), cPtG(B, 'B', [C, D, Ep, Fp, G2.add(B, [0, -1])]), ONG(C, 'C', O1, [B, D]), ONG(D, 'D', O2, [B, C]), ONG(Ep, 'E', O1, [A, B]), ONG(Fp, 'F', O2, [A, B]), ...angs];
      return { q: '右の図のように，2 つの円が 2 点 A，B で交わっています。点 A を通る直線が 2 つの円と C，D で交わり，E，F はそれぞれの円の周上の点です。$\\angle CBD$ の大きさを求めなさい。',
        a: `$\\angle CBD=${x}°$`,
        e: `【考え方】それぞれの円で，共通な弦 AB に対する円周角を考えて，△BCD の 2 つの角を求める。\n左の円で，弧 AB に対する円周角だから，$\\angle ACB=\\angle AEB=${al}°$\n右の円で，弧 AB に対する円周角だから，$\\angle ADB=\\angle AFB=${be}°$\n△BCD で，$\\angle BCD=\\angle ACB=${al}°$，$\\angle BDC=\\angle ADB=${be}°$\n$\\angle CBD=180°-(${al}°+${be}°)=${x}°$\nよって $\\angle CBD=${x}°$`,
        fig: exFit(objs, [], 0.7, 205) };
    } });

  /* ---- 直径と垂線（相似と長さ） ---- */
  const X_AD = []; for (let d = 8; d <= 16; d++) for (let b = 4; b < d; b++) for (let c = 4; c < d; c++) {
    if (b === c) continue; const tB = 2 * Math.asin(b / d) * 180 / Math.PI, tC = 2 * Math.asin(c / d) * 180 / Math.PI;
    if (tB + tC >= 196 && tB <= 160 && tC <= 160 && 360 - tB - tC <= 150 && F(b * c, d).d <= 4) X_AD.push([d, b, c]);
  }
  T({ id: 'enshu_x_alt_diam', unit: 'enshu', sub: 'soji', level: 3, name: '外接円の直径と三角形の高さ（相似の利用）', kw: '円と相似 直径 垂線 高さ 円周角 半円 長さ', instr: QI, grid: 1, sp: 20, pts: 6,
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const [d, b, c] = r.pick(X_AD), R = d / 2, tB = 2 * Math.asin(b / d) * 180 / Math.PI, tC = 2 * Math.asin(c / d) * 180 / Math.PI, mir = r.chance(0.5);
      let A = on(R, 90), D = on(R, 270), B = on(R, 90 + tB), C = on(R, 90 - tC);
      if (mir) { B = [-B[0], B[1]]; C = [-C[0], C[1]]; }
      const H = G2.foot(A, B, C), ah = F(b * c, d), askAC = ah.isInt && r.chance(0.5);
      ck(G2.dist(A, B), b, 'AB'); ck(G2.dist(A, C), c, 'AC'); ck(G2.dist(A, H), ah.v, 'AH'); ckA(C, A, D, 90, '∠ACD'); ck(G2.ang(B, A, C), G2.ang(D, A, C), '∠ABC＝∠ADC');
      if (G2.dist(B, H) < 0.12 * d || G2.dist(C, H) < 0.12 * d) throw new Error('形');
      const k = 6 / d, S = mapM({ A, B, C, D, H }, (p) => G2.mul(p, k)), O2 = [0, 0];
      const objs = [CI(O2, R * k), DK.poly([S.A, S.B, S.C], [], 'none', { w: 1.5 }), SG(S.A, S.D), SG(S.D, S.C), TH(S.A, S.H), DK.ra(S.H, S.A, S.C),
        ONP(S.A, 'A'), ONG(S.B, 'B', O2, [S.A, S.C]), ONG(S.C, 'C', O2, [S.A, S.B, S.D]), ONP(S.D, 'D'), cPtG(S.H, 'H', [S.A, S.B, S.C]), cPtG(O2, 'O', [S.A, S.D])];
      const pf = '△ABH と △ADC において，仮定から $\\angle AHB=90°$，AD は直径だから $\\angle ACD=90°$ で，$\\angle AHB=\\angle ACD$。弧 AC に対する円周角だから，$\\angle ABH=\\angle ADC$。2 組の角がそれぞれ等しいから，△ABH∽△ADC。';
      if (askAC) {
        return { q: `右の図のように，△ABC の 3 つの頂点は円 O の周上にあり，AD は円 O の直径です。A から辺 BC に垂線 AH をひきます。AB＝${b} cm，AH＝${ah.n} cm，AD＝${d} cm のとき，辺 AC の長さを求めなさい。`,
          a: `$AC=${c}$（cm）`, e: `【考え方】△ABH と △ADC が相似であることを，直径に対する円周角 90° と円周角の定理で示し，辺の比から AC を求める。\n△ABH と △ADC で，$\\angle AHB=90°$，AD は直径だから $\\angle ACD=90°$ で，$\\angle AHB=\\angle ACD$\n弧 AC に対する円周角だから，$\\angle ABH=\\angle ADC$\n2 組の角がそれぞれ等しいから，△ABH∽△ADC\nAB：AD＝AH：AC だから，${b}：${d}＝${ah.n}：AC\n$${b}\\times AC=${d}\\times ${ah.n}=${d * ah.n}$ より $AC=${c}$（cm）`, fig: exFit(objs, [], 0.7, 180) };
      }
      return { q: `右の図のように，△ABC の 3 つの頂点は円 O の周上にあり，AD は円 O の直径です。A から辺 BC に垂線 AH をひきます。AB＝${b} cm，AC＝${c} cm，AD＝${d} cm のとき，線分 AH の長さを求めなさい。`,
        a: `$AH=${tx(ah)}$（cm）`, e: `【考え方】△ABH と △ADC が相似であることを，直径に対する円周角 90° と円周角の定理で示し，辺の比から AH を求める。\n△ABH と △ADC で，$\\angle AHB=90°$，AD は直径だから $\\angle ACD=90°$ で，$\\angle AHB=\\angle ACD$\n弧 AC に対する円周角だから，$\\angle ABH=\\angle ADC$\n2 組の角がそれぞれ等しいから，△ABH∽△ADC\nAB：AD＝AH：AC だから，${b}：${d}＝AH：${c}\n$${d}\\times AH=${b}\\times ${c}=${b * c}$ より $AH=${tx(ah)}$（cm）`, fig: exFit(objs, [], 0.7, 180) };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- 接線の作図（半円の弧と 90°）と，接線の長さの証明 ---- */
  T({ id: 'enshu_x_construct_tangent', kind: 'block', unit: 'enshu', sub: 'gyaku', level: 3, name: '円外の点からの接線の作図（理由・証明・角）', kw: '作図 接線 半円の弧 90度 直角三角形の合同 証明 接線の長さ',
    gen(r) {
      const R = 2.2, p = 2 * r.int(20, 40), d = R / sn(p / 2), P = [d, 0], M = [d / 2, 0], A = on(R, 90 - p / 2), B = on(R, -(90 - p / 2)), y = (180 - p) / 2;
      /* 弦 CA，CB が中心 O の近くを通らない位置に C を置く（直径に見えないように） */
      const C = tryUntil(() => on(R, 180 + r.int(-50, 50)), (c) => lineDist(O, c, A) > 0.3 * R && lineDist(O, c, B) > 0.3 * R, 2000);
      ckOn(A, M, d / 2, 'A は円 M 上'); ckOn(B, M, d / 2, 'B は円 M 上'); ckA(A, O, P, 90, '∠OAP'); ckA(P, A, B, p, '∠APB'); ckA(C, A, B, y, '∠ACB'); ck(G2.dist(P, A), G2.dist(P, B), 'PA＝PB');
      const objs = [CI(O, R), CI(M, d / 2, { w: 1, dash: true }), SG(P, A), SG(P, B), TH(O, A), TH(O, B), TH(O, P), TH(C, A), TH(C, B), TH(A, B),
        ONG(A, 'A', O, [P, O, C, B]), ONG(B, 'B', O, [P, O, C, A]), DK.pt(P, 'P', 'e'), Object.assign(cPtG(O, 'O', [A, B, P, [0, 0.9], [0, -0.9]], [[C, A], [C, B], [A, B]]), { dot: true }), DK.pt(M, 'M', 'n', { dot: true }), ONP(C, 'C')];
      return {
        instr: '右の図は，円 O の外の点 P から円 O に接線をひくために，線分 OP の中点 M を中心として半径 MO の円をかき，円 O との交点を A，B としたものです。点 C は円 O の周上の点で，直線 AB について点 P と反対側にあります。',
        fig: exFit(objs, [], 0.7, 210),
        items: [
          { q: '$\\angle OAP$ の大きさを求め，直線 PA が円 O の接線になる理由を説明しなさい。', a: 'OP は円 M の直径だから，半円の弧に対する円周角で，$\\angle OAP=90°$。直線 PA は，円 O の半径 OA に点 A で垂直に交わるから，円 O の接線である。', e: '【考え方】作図では，円 M の直径 OP に対する円周角として 90° の角ができることと，円の接線は接点を通る半径に垂直であることを使う。\nOP は円 M の直径で，点 A は円 M の周上にあるから，$\\angle OAP$ は半円の弧に対する円周角で 90°。\nよって PA は半径 OA に点 A で垂直だから，円 O の接線といえる。', sp: 20, pts: 5, lv: 2 },
          { q: 'PA＝PB であることを証明しなさい。', a: '△OAP と △OBP において，\nOP は円 M の直径だから，$\\angle OAP=\\angle OBP=90°$　…①\nOP は共通　…②\n円 O の半径だから，OA＝OB　…③\n①，②，③より，直角三角形の斜辺と他の 1 辺がそれぞれ等しいから，△OAP≡△OBP\n合同な図形の対応する辺は等しいから，PA＝PB', e: '【考え方】PA と PB を辺にもつ 2 つの直角三角形 △OAP，△OBP の合同を示す。\n直角は，OP が円 M の直径であることから（半円の弧に対する円周角）。\n斜辺 OP は共通，OA＝OB は円 O の半径だから，「直角三角形の斜辺と他の 1 辺がそれぞれ等しい」で合同になる。\n合同な図形の対応する辺は等しいから，PA＝PB となる。', sp: 52, pts: 7, lv: 3 },
          { q: `$\\angle APB=${p}°$ のとき，$\\angle ACB$ の大きさを求めなさい。`, a: `$\\angle ACB=${y}°$`, e: `【考え方】四角形 OAPB の内角の和から中心角 $\\angle AOB$ を求め，円周角の定理を使う。\n$\\angle OAP=\\angle OBP=90°$ だから，四角形 OAPB で，$\\angle AOB=360°-(90°+90°+${p}°)=${180 - p}°$\n$\\angle ACB$ は弧 AB に対する円周角で，$\\angle AOB$ は同じ弧に対する中心角だから，$\\angle ACB=${180 - p}°\\div 2=${y}°$\nよって $\\angle ACB=${y}°$`, sp: 14, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 二等辺三角形と円（相似の証明の穴うめと長さ） ---- */
  T({ id: 'enshu_x_proof_isochord', kind: 'block', unit: 'enshu', sub: 'soji', level: 3, name: '二等辺三角形の外接円と弦（相似の証明の穴うめ・長さ）', kw: '証明 穴うめ 相似 二等辺三角形 円周角 弦 長さ',
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const o = tryUntil(() => ({ A0: r.int(50, 110), c: r.int(5, 12), e: r.int(3, 11) }), (z) => {
        if (z.e >= z.c) return false; const rt = z.e / z.c, cs = Math.cos((z.A0 * Math.PI) / 360), ad = F(z.c * z.c, z.e);
        return rt > cs + 0.05 && rt < 0.94 && ad.d <= 5 && (z.c * z.c) / z.e <= 0.93 * z.c / sn((180 - z.A0) / 2);
      }, 4000);
      const { A0, c, e } = o, th = 180 - A0, R = c / (2 * sn(th / 2)), ad = F(c * c, e), de = ad.sub(e), ph = 2 * Math.asin(ad.v / (2 * R)) * 180 / Math.PI, sgn = r.chance(0.5) ? 1 : -1;
      const A = on(R, 90), B = on(R, 90 + th), C = on(R, 90 - th), D = on(R, 90 + sgn * ph), E = G2.inter(A, D, B, C);
      ck(G2.dist(A, B), c, 'AB'); ck(G2.dist(A, C), c, 'AC'); ck(G2.dist(A, E), e, 'AE'); ck(G2.dist(A, D), ad.v, 'AD'); ck(G2.dist(D, E), de.v, 'DE');
      const tBE = G2.dist(B, E) / G2.dist(B, C);
      if (tBE < 0.3 || tBE > 0.7 || Math.min(G2.dist(D, B), G2.dist(D, C)) < 0.2 * 2 * R) throw new Error('形');
      const k = 6 / (2 * R), S = mapM({ A, B, C, D, E }, (p) => G2.mul(p, k)), O2 = [0, 0];
      const objs = [CI(O2, R * k), DK.poly([S.A, S.B, S.C], [], 'none', { w: 1.5 }), SG(S.A, S.D), TH(S.B, S.D), ONP(S.A, 'A'), ONG(S.B, 'B', O2, [S.A, S.C, S.D]), ONG(S.C, 'C', O2, [S.A, S.B]), ONP(S.D, 'D'), cPtG(S.E, 'E', [S.A, S.B, S.C, S.D])];
      const proof = '（証明）△ABE と △ADB において，\n共通な角だから，$\\angle BAE=\\angle$（ア）　…①\nAB＝AC だから，$\\angle ABC=\\angle$（イ）　…②\n弧（ウ）に対する円周角は等しいから，$\\angle ACB=\\angle ADB$　…③\n②，③より，$\\angle ABE=\\angle ADB$　…④\n①，④より，（エ）から，△ABE∽△ADB';
      return {
        instr: `右の図のように，AB＝AC の二等辺三角形 ABC の 3 つの頂点を通る円があります。点 A をふくまない方の弧 BC 上に点 D をとり，AD と BC の交点を E とします。`,
        fig: exFit(objs, [], 0.7, 185),
        items: [
          { q: `△ABE∽△ADB であることを，次のように証明しました。ア〜エにあてはまるものを答えなさい。\n${proof}`, a: 'ア DAB，イ ACB，ウ AB，エ 2 組の角がそれぞれ等しい', e: '【考え方】△ABE と △ADB で，等しい角を 2 組見つける。1 組は共通な角，もう 1 組は二等辺三角形の底角と円周角の定理から導く。\nア：∠BAE は △ABE と △ADB に共通だから，∠BAE＝∠DAB\nイ：AB＝AC の二等辺三角形で，底角は等しいから，∠ABC＝∠ACB\nウ：∠ACB と ∠ADB は，どちらも弧 AB に対する円周角だから等しい。\nエ：∠ABC＝∠ACB と ∠ACB＝∠ADB から ∠ABE＝∠ADB となる。共通な角と合わせて，2 組の角がそれぞれ等しいから △ABE∽△ADB', sp: 10, pts: 6, lv: 3 },
          { q: `AB＝${c} cm，AE＝${e} cm のとき，線分 DE の長さを求めなさい。`, a: `$DE=${tx(de)}$（cm）`, e: `【考え方】△ABE∽△ADB の対応する辺の比から AD を求め，DE＝AD－AE を計算する。\n対応する辺は AB と AD，AE と AB だから，AB：AD＝AE：AB\n${c}：AD＝${e}：${c} より $${e}\\times AD=${c}\\times ${c}=${c * c}$，$AD=${tx(ad)}$（cm）\nE は線分 AD 上にあるから，$DE=AD-AE=${tx(ad)}-${e}=${tx(de)}$（cm）`, sp: 16, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 内接する四角形と 2 つの延長の交点（方程式） ---- */
  T({ id: 'enshu_x_ex_quad_ext', unit: 'enshu', sub: 'nyushi', level: 4, name: '円に内接する四角形と辺の延長の交点（方程式で求める）', kw: '入試 内接する四角形 延長 交点 方程式 円周角 中心角 180度', instr: QI, grid: 1, sp: 24, pts: 5,
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const R = 2.6, o = tryUntil(() => { const x = r.int(40, 68), be = r.int(60, 140), a2 = 2 * r.int(15, 60); return { x, be, a2 }; }, (z) => {
        const p = z.be - z.x, q = 180 - z.x - z.be, a3 = 2 * z.x - z.a2, a4 = 2 * z.be - a3, a1 = 360 - 2 * z.be - z.a2;
        return p >= 22 && p <= 56 && q >= 22 && q <= 56 && a3 >= 36 && a4 >= 36 && a1 >= 50 && z.a2 >= 30;
      }, 4000);
      const { x, be, a2 } = o, p = be - x, q = 180 - x - be, a3 = 2 * x - a2, a1 = 360 - 2 * be - a2, t0 = r.int(0, 359);
      const A = on(R, t0), B = on(R, t0 + a1), C = on(R, t0 + a1 + a2), D = on(R, t0 + a1 + a2 + a3), P = G2.inter(A, B, D, C), Q = G2.inter(A, D, B, C);
      ckA(A, B, D, x, '∠BAD'); ckA(B, A, C, be, '∠ABC'); ckA(D, A, C, 180 - be, '∠ADC'); ckA(P, A, D, p, '∠APD'); ckA(Q, A, B, q, '∠AQB');
      const fw = (a, b, c2) => { const u = G2.sub(b, a), w = G2.sub(c2, b); return u[0] * w[0] + u[1] * w[1] > 0; };
      if (!(fw(A, B, P) && fw(D, C, P) && fw(A, D, Q) && fw(B, C, Q))) throw new Error('向き');
      if (Math.max(G2.len(P), G2.len(Q)) > 3.4 * R) throw new Error('遠い');
      const objs = [CI(O, R), DK.poly([A, B, C, D], [], 'none', { w: 1.5 }), SG(B, P), SG(C, P), SG(D, Q), SG(C, Q),
        ONG(A, 'A', O, [B, D]), ONG(B, 'B', O, [A, C, P]), cPtG(C, 'C', [B, D, P, Q]), ONG(D, 'D', O, [A, C, Q]), cPtG(P, 'P', [A, D]), cPtG(Q, 'Q', [A, B]),
        AN(P, B, C, `${p}°`, 0.7), AN(Q, D, C, `${q}°`, 0.7), AN(A, B, D, 'x', 0.6)];
      return { q: `右の図のように，円周上の 4 点 A，B，C，D を頂点とする四角形 ABCD があります。辺 AB，DC をそれぞれ B，C の方へ延長した直線の交点を P，辺 AD，BC をそれぞれ D，C の方へ延長した直線の交点を Q とします。$\\angle APD=${p}°$，$\\angle AQB=${q}°$ のとき，$\\angle x$ の大きさを求めなさい。`,
        a: `$\\angle x=${x}°$`,
        e: `【考え方】$\\angle x=\\angle BAD$ を文字 $x$ でおき，2 つの三角形から向かい合う角 $\\angle ABC$，$\\angle ADC$ を $x$ で表す。円に内接する四角形の対角の和は 180° であることから方程式をつくる。\n△ABQ で，$\\angle ABC=180°-x°-${q}°$\n△APD で，$\\angle ADC=180°-x°-${p}°$\n$\\angle ABC$ と $\\angle ADC$ は，それぞれ弧 ADC，弧 ABC に対する円周角で，2 つの弧の中心角の和は 360° だから，$\\angle ABC+\\angle ADC=180°$\n$(180-x-${q})+(180-x-${p})=180$ より $2x=${180 - p - q}$\n$x=${x}$ だから $\\angle x=${x}°$`,
        fig: exFit(objs, [], 0.7, 195) };
    } });

  /* ---- 2 本の垂線と，円周角の定理の逆 ---- */
  T({ id: 'enshu_x_ex_altitude', unit: 'enshu', sub: 'nyushi', level: 4, name: '三角形の 2 本の垂線（円周角の定理の逆の利用）', kw: '入試 円周角の定理の逆 垂線 同じ円周上 直径 90度 角度', instr: QI, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ b: r.int(52, 70), c: r.int(52, 80) }), (z) => { const a = 180 - z.b - z.c; return a >= 36 && a <= 76 && z.c <= 70 && Math.abs(z.b - z.c) >= 4; });
      const { b, c } = o, a = 180 - b - c, [A, B, C] = cTriByAngles([0, 0], [6, 0], b, c), D = G2.foot(A, B, C), E = G2.foot(B, A, C), tg = r.pick(['BED', 'CED', 'ADE']);
      const val = { BED: 90 - b, CED: b, ADE: 90 - a }[tg];
      ckA(D, A, B, 90, '∠ADB'); ckA(E, A, B, 90, '∠AEB'); ckA(E, B, D, 90 - b, '∠BED'); ckA(E, C, D, b, '∠CED'); ckA(D, A, E, 90 - a, '∠ADE');
      ck(G2.dist(G2.mid(A, B), D), G2.dist(A, B) / 2, 'D は AB を直径とする円上'); ck(G2.dist(G2.mid(A, B), E), G2.dist(A, B) / 2, 'E は AB を直径とする円上');
      /* 角は図に書きこまず，文で名前を言う（どの角かが図の文字の位置に左右されないように） */
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), SG(A, D), SG(B, E), SG(D, E, { w: 1.2 }), DK.ra(D, A, C), DK.ra(E, B, C),
        cPtG(A, 'A', [B, C, D]), cPtG(B, 'B', [A, C, E]), cPtG(C, 'C', [A, B, E]), cPtG(D, 'D', [A, B, C, E]), cPtG(E, 'E', [A, B, C, D])];
      const st = '$\\angle ADB=\\angle AEB=90°$ で，2 点 D，E は直線 AB について同じ側にあるから，円周角の定理の逆より，4 点 A，B，D，E は 1 つの円周上にある。';
      const fin = {
        BED: `弧 BD に対する円周角だから，$\\angle BED=\\angle BAD$。△ABD で，$\\angle BAD=180°-(90°+${b}°)=${90 - b}°$。答え $\\angle BED=${val}°$`,
        CED: `弧 BD に対する円周角だから，$\\angle BED=\\angle BAD=180°-(90°+${b}°)=${90 - b}°$。$\\angle BEC=90°$ だから，$\\angle CED=90°-${90 - b}°=${val}°$`,
        ADE: `弧 AE に対する円周角だから，$\\angle ADE=\\angle ABE$。$\\angle BAC=180°-(${b}°+${c}°)=${a}°$ で，△ABE で $\\angle ABE=180°-(90°+${a}°)=${90 - a}°$。答え $\\angle ADE=${val}°$`,
      }[tg];
      const fl = {
        BED: `弧 BD に対する円周角だから，$\\angle BED=\\angle BAD$\n△ABD で，$\\angle BAD=180°-(90°+${b}°)=${90 - b}°$\nよって $\\angle BED=${val}°$`,
        CED: `弧 BD に対する円周角だから，$\\angle BED=\\angle BAD$\n△ABD で，$\\angle BAD=180°-(90°+${b}°)=${90 - b}°$ だから $\\angle BED=${90 - b}°$\nBE⊥AC より $\\angle BEC=90°$ だから，$\\angle CED=90°-${90 - b}°=${val}°$`,
        ADE: `弧 AE に対する円周角だから，$\\angle ADE=\\angle ABE$\n$\\angle BAC=180°-(${b}°+${c}°)=${a}°$ で，△ABE で $\\angle ABE=180°-(90°+${a}°)=${90 - a}°$\nよって $\\angle ADE=${val}°$`,
      }[tg];
      return { q: `右の図の △ABC で，AD⊥BC，BE⊥AC です。$\\angle ABC=${b}°$，$\\angle ACB=${c}°$ のとき，$\\angle ${tg}$ の大きさを求めなさい。`, a: `$\\angle ${tg}=${val}°$`,
        e: `【考え方】$\\angle ADB=\\angle AEB=90°$ から，4 点 A，B，D，E が 1 つの円周上にあることを見つけ，円周角の定理で角を移す。\n$\\angle ADB=\\angle AEB=90°$ で，2 点 D，E は直線 AB について同じ側にあるから，円周角の定理の逆より，4 点 A，B，D，E は 1 つの円周上にある。\n${fl}`, fig: exFit(objs, [], 0.8, 215) };
    } });

  /* ---- 円を弦で折り返す ---- */
  T({ id: 'enshu_x_ex_fold', unit: 'enshu', sub: 'nyushi', level: 4, name: '円を弦で折り返して弧が中心を通る（中心角 120°）', kw: '入試 折り返し 弦 中心 正三角形 中心角 円周角 対称', instr: QI, grid: 1, sp: 24, pts: 5,
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const R = 3, rot = r.int(-25, 25), c = r.int(25, 85), A = on(R, 210 + rot), B = on(R, 330 + rot), Op = on(R, 270 + rot), C = on(R, 2 * c - 30 + rot), x = 120 - c;
      ck(G2.dist(Op, G2.refl(O, A, B)), 0, 'O′ は O の対称点'); ck(G2.dist(O, G2.refl(Op, A, B)), 0, 'O′ を折り返すと O');
      ckA(A, B, C, c, '∠BAC'); ckA(B, A, C, x, '∠ABC'); ckA(C, A, B, 60, '∠ACB');
      if (x < 30) throw new Error('形');
      /* 弦 AC，BC が中心の近くを通ると直径に見えるので，さける */
      if (lineDist(O, A, C) < 0.18 * R || lineDist(O, B, C) < 0.18 * R) throw new Error('直径に見える');
      const objs = [CI(O, R), DK.arc(Op, R, 30 + rot, 150 + rot, { dash: true, w: 1.3 }), SG(A, B), SG(C, A), SG(C, B), ONP(A, 'A'), ONP(B, 'B'), ONG(C, 'C', O, [A, B]), DK.pt(O, 'O', 'n', { dot: true }),
        DK.ans(DK.seg(O, A, { dash: true, w: 1 })), DK.ans(DK.seg(O, Op, { dash: true, w: 1 })), DK.ans(DK.seg(A, Op, { dash: true, w: 1 })), DK.ans(DK.pt(Op, 'O′', Math.round(270 + rot), { pd: 13, dot: true }))];
      return { q: `右の図のように，円 O を弦 AB を折り目として折り返したところ，弧 AB が円の中心 O を通りました。点 C は円 O の周上の点で，直線 AB について点 O と同じ側にあります。$\\angle BAC=${c}°$ のとき，$\\angle ABC$ の大きさを求めなさい。`,
        a: `$\\angle ABC=${x}°$`,
        e: `【考え方】折り返す前の弧が O を通る点を O′ とし，△OAO′ が正三角形になることから中心角 $\\angle AOB$ を求め，円周角の定理を使う。\n折り返したとき O に重なる，もとの弧 AB 上の点を O′ とする。O と O′ は直線 AB について対称だから，AO′＝AO\nOA＝OO′（半径）でもあるから，△OAO′ は正三角形で $\\angle AOO′=60°$。同じように $\\angle BOO′=60°$ だから $\\angle AOB=120°$\n$\\angle ACB$ は弧 AB に対する円周角だから，$120°\\div 2=60°$\n△ABC で，$\\angle ABC=180°-(60°+${c}°)=${x}°$\nよって $\\angle ABC=${x}°$`,
        fig: exFit(objs, [], 0.7, 170) };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 2 本の接線と 3 本目の接線 ---- */
  T({ id: 'enshu_x_ex_tangent3', kind: 'block', unit: 'enshu', sub: 'gyaku', level: 3, name: '2 本の接線と 3 本目の接線（周の長さ・角）', kw: '接線 接線の長さ 周の長さ 直角三角形の合同 中心角 角度',
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const R = 2.2, p = 2 * r.int(18, 40), d = R / sn(p / 2), P = [d, 0], A = on(R, 90 - p / 2), B = on(R, -(90 - p / 2)), L = r.int(5, 12);
      /* C は弧 AB のまん中あたり（弧の 40〜60% の位置）に置く */
      const lim = Math.floor(0.2 * (90 - p / 2)), g = r.int(-lim, lim), C = on(R, g), tC = [-C[1], C[0]];
      const D = G2.inter(C, G2.add(C, tC), P, A), E = G2.inter(C, G2.add(C, tC), P, B), y = (180 - p) / 2;
      ck(G2.dist(D, A), G2.dist(D, C), 'DA＝DC'); ck(G2.dist(E, B), G2.dist(E, C), 'EB＝EC'); ck(G2.dist(P, D) + G2.dist(D, E) + G2.dist(E, P), 2 * G2.dist(P, A), '周');
      ckA(O, D, E, y, '∠DOE'); ckA(O, A, B, 180 - p, '∠AOB'); ckA(P, A, B, p, '∠APB');
      if (G2.dist(D, A) < 0.35 || G2.dist(E, B) < 0.35) throw new Error('形');
      const objs = [CI(O, R), SG(P, A), SG(P, B), SG(D, E), TH(O, A), TH(O, B), TH(O, D), TH(O, E), TH(O, C, { dash: true }),
        ONG(A, 'A', O, [P, O]), ONG(B, 'B', O, [P, O]), ONG(C, 'C', O, [D, E, O]), cPtG(D, 'D', [P, A, C, O]), cPtG(E, 'E', [P, B, C, O]), DK.pt(P, 'P', 'e'), cPtG(O, 'O', [A, B, D, E]),
        AN(P, A, B, `${p}°`, 0.9)];
      return {
        instr: '右の図のように，円 O の外の点 P から円 O に 2 本の接線をひき，接点を A，B とします。点 A，B の間にある弧 AB 上の点 C で円 O に接する直線が，PA，PB と交わる点をそれぞれ D，E とします。',
        fig: exFit(objs, [], 0.7, 210),
        items: [
          { q: `$\\angle APB=${p}°$ のとき，$\\angle AOB$ の大きさを求めなさい。`, a: `$\\angle AOB=${180 - p}°$`, e: `【考え方】接線は接点を通る半径に垂直であることと，四角形の内角の和が 360° であることを使う。\n接線は接点を通る半径に垂直だから，$\\angle OAP=\\angle OBP=90°$\n四角形 OAPB で，$\\angle AOB=360°-(90°+90°+${p}°)=${180 - p}°$\nよって $\\angle AOB=${180 - p}°$`, sp: 12, pts: 4, lv: 2 },
          { q: `PA＝${L} cm のとき，△PDE の周の長さを求めなさい。`, a: `${2 * L} cm`, e:`【考え方】円外の 1 点からひいた 2 本の接線の長さは等しいことを使い，周の長さを PA と PB で表す。\nD，E から円 O への接線の長さを考えて，DC＝DA，EC＝EB，また PB＝PA＝${L} cm\n△PDE の周の長さは，PD＋DE＋EP であり，DE＝DC＋CE だから\nPD＋DC＋CE＋EP＝(PD＋DA)＋(EB＋EP)＝PA＋PB\n$${L}+${L}=${2 * L}$ より ${2 * L} cm`, sp: 16, pts: 5, lv: 3 },
          { q: `$\\angle APB=${p}°$ のとき，$\\angle DOE$ の大きさを求めなさい。`, a: `$\\angle DOE=${y}°$`, e: `【考え方】△ODA≡△ODC，△OEB≡△OEC を示して，$\\angle AOB$ が $\\angle DOE$ の 2 倍であることを導く。\n△ODA と △ODC で，$\\angle OAD=\\angle OCD=90°$，OD は共通，OA＝OC だから，直角三角形の斜辺と他の 1 辺がそれぞれ等しく，△ODA≡△ODC。よって $\\angle AOD=\\angle COD$\n同じように △OEB≡△OEC で，$\\angle BOE=\\angle COE$\n$\\angle AOB=2\\angle COD+2\\angle COE$ だから，$\\angle DOE=\\angle COD+\\angle COE=\\angle AOB\\div 2$\n$\\angle AOB=${180 - p}°$ だから，$\\angle DOE=${180 - p}°\\div 2=${y}°$`, sp: 20, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 弧の中点と弦（相似の証明と長さ） ---- */
  const X_MA = []; [[2, 6], [3, 9], [4, 5], [4, 12], [8, 10], [9, 7], [9, 16], [16, 9], [5, 15], [12, 15], [1, 8], [2, 16]].forEach(([e, d]) => {
    const k = Math.round(Math.sqrt(e * (e + d))), bd = e + d;
    for (let g = bd - k + 1; g < bd + k; g++) {
      const ae = F(g * k, bd), ce = F(e * d).div(ae);
      if (ae.d > 3 || ce.d > 4) continue;
      const x = (k * k + bd * bd - g * g) / (2 * bd), yy = k * k - x * x; if (yy <= 0) continue;
      const A = [x, Math.sqrt(yy)], B = [0, 0], D = [bd, 0];
      if (G2.ang(A, B, D) < 32 || G2.ang(B, A, D) < 32 || G2.ang(D, A, B) < 25 || G2.ang(B, A, D) > 110) continue;
      X_MA.push([e, d, g]);
    }
  });
  T({ id: 'enshu_x_ex_proof_midarc', kind: 'block', unit: 'enshu', sub: 'nyushi', level: 4, name: '等しい弧と交わる弦（相似の証明と長さ）', kw: '入試 証明 相似 等しい弧 弧の中点 交わる弦 長さ 円周角',
    gen(r) { return tryUntil(() => this.mk(r), () => true, 3000); },
    mk(r) {
      const [e, d, g] = r.pick(X_MA), bd = e + d, k = Math.round(Math.sqrt(e * bd)), mir = r.chance(0.5);
      const x0 = (k * k + bd * bd - g * g) / (2 * bd);
      let M = { A: [x0, Math.sqrt(k * k - x0 * x0)], B: [0, 0], D: [bd, 0], E: [e, 0] };
      const Oc = circum(M.A, M.B, M.D); M.C = second(M.A, unitv(M.A, M.E), Oc);
      const Rr = G2.dist(Oc, M.A), ae = F(g * k, bd), ce = F(e * d).div(ae);
      ck(G2.dist(M.A, M.B), k, 'AB'); ck(G2.dist(M.A, M.D), g, 'AD'); ck(G2.dist(M.A, M.E), ae.v, 'AE'); ck(G2.dist(M.C, M.E), ce.v, 'CE'); ck(G2.dist(M.B, M.C), k, 'BC＝AB（弧 AB＝弧 BC）');
      ck(G2.ang(M.D, M.A, M.B), G2.ang(M.D, M.B, M.C), '∠ADB＝∠BDC'); ck(G2.ang(M.A, M.B, M.E), G2.ang(M.D, M.B, M.A), '∠BAE＝∠BDA'); ckOn(M.C, Oc, Rr, 'C');
      if (M.C[1] > -0.25 * bd * 0.3) throw new Error('形');
      if (mir) M = mapM(M, (p) => [-p[0], p[1]]);
      const Oc2 = mir ? [-Oc[0], Oc[1]] : Oc, sc = 6 / (2 * Rr), S = mapM(M, (p) => G2.mul(p, sc)), OS = G2.mul(Oc2, sc);
      const objs = [CI(OS, Rr * sc), SG(S.A, S.C), SG(S.B, S.D), TH(S.A, S.B), TH(S.A, S.D), TH(S.B, S.C), TH(S.C, S.D),
        ONG(S.A, 'A', OS, [S.B, S.C, S.D]), ONG(S.B, 'B', OS, [S.A, S.C, S.D]), ONG(S.C, 'C', OS, [S.A, S.B, S.D]), ONG(S.D, 'D', OS, [S.A, S.B, S.C]), cPtG(S.E, 'E', [S.A, S.B, S.C, S.D])];
      const ab2 = e * bd;
      return {
        instr: `右の図のように，円周上に 4 点 A，B，C，D があり，弧 AB＝弧 BC です。弦 AC と BD の交点を E とすると，BE＝${e} cm，ED＝${d} cm，AD＝${g} cm でした。`,
        fig: exFit(objs, [], 0.7, 195),
        items: [
          { q: '△ABE∽△DBA であることを証明しなさい。', a: '△ABE と △DBA において，\n共通な角だから，$\\angle ABE=\\angle DBA$　…①\n$\\angle BAE$ は弧 BC に対する円周角，$\\angle BDA$ は弧 AB に対する円周角で，弧 AB＝弧 BC だから，$\\angle BAE=\\angle BDA$　…②\n①，②より，2 組の角がそれぞれ等しいから，△ABE∽△DBA', e: '【考え方】共通な角が 1 組，等しい弧に対する円周角が 1 組あるから，「2 組の角がそれぞれ等しい」で相似を示す。\n∠ABE と ∠DBA は同じ角（共通）。\n弧 AB＝弧 BC だから，等しい弧に対する円周角として ∠BAE（弧 BC に対する）＝∠BDA（弧 AB に対する）。\nこの 2 組の角が等しいから，△ABE∽△DBA となる。', sp: 52, pts: 8, lv: 3 },
          { q: '線分 AB の長さを求めなさい。', a: `$AB=${k}$（cm）`, e: `【考え方】前の問いの △ABE∽△DBA から，対応する辺の比が等しいことを使う。\nBD＝BE＋ED＝${e}+${d}＝${bd} cm\n対応する辺は AB と DB，BE と BA だから，AB：DB＝BE：BA より $AB^{2}=BE\\times BD=${e}\\times ${bd}=${ab2}$\n$AB>0$ だから $AB=${k}$（cm）`, sp: 14, pts: 5, lv: 3 },
          { q: '線分 CE の長さを求めなさい。', a: `$CE=${tx(ce)}$（cm）`, e: `【考え方】△ABE∽△DBA から AE を求め，さらに △ABE∽△DCE を使って CE を求める。\n△ABE∽△DBA で AE：DA＝AB：DB だから，AE：${g}＝${k}：${bd}，$AE=${tx(ae)}$（cm）\n△ABE と △DCE で，弧 BC に対する円周角だから $\\angle BAE=\\angle CDE$，対頂角だから $\\angle AEB=\\angle DEC$ で，△ABE∽△DCE\nAE：DE＝BE：CE だから，$${tx(ae)}:${d}=${e}:CE$ より $CE=${tx(ce)}$（cm）`, sp: 20, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 正三角形の外接円（合同の証明・長さ） ---- */
  T({ id: 'enshu_x_ex_proof_equi', kind: 'block', unit: 'enshu', sub: 'nyushi', level: 4, name: '正三角形の外接円と弧 BC 上の点（合同の証明と長さ）', kw: '入試 証明 合同 正三角形 外接円 円周角 60度 相似 長さ',
    gen(r) {
      const o = tryUntil(() => ({ m: r.int(2, 9), n: r.int(2, 9) }), (z) => z.m !== z.n && z.m >= 0.82 * z.n && z.n >= 0.25 * (z.m + z.n));
      const { m, n } = o, s = Math.sqrt(m * m + m * n + n * n), B = [0, 0], C = [s, 0], A = [s / 2, (s * Math.sqrt(3)) / 2], xD = (m * m - n * n + s * s) / (2 * s), D = [xD, -Math.sqrt(m * m - xD * xD)];
      const Oc = [s / 2, s / (2 * Math.sqrt(3))], Rr = s / Math.sqrt(3), E = G2.lerp(D, A, m / (m + n)), Fp = G2.inter(A, D, B, C), df = F(m * n, m + n);
      ckOn(D, Oc, Rr, 'D'); ck(G2.dist(B, D), m, 'BD'); ck(G2.dist(C, D), n, 'CD'); ck(G2.dist(A, D), m + n, 'AD'); ck(G2.dist(D, E), m, 'DE'); ck(G2.dist(B, E), m, 'BE'); ck(G2.dist(A, E), n, 'AE＝CD'); ck(G2.dist(D, Fp), df.v, 'DF');
      ckA(D, B, A, 60, '∠BDA'); ckA(D, A, C, 60, '∠ADC');
      const mir = r.chance(0.5), M0 = { A, B, C, D, E, F: Fp }, M = mir ? mapM(M0, (p) => [s - p[0], p[1]]) : M0;
      /* 左右を反転しても，名前と長さの関係（BD＝m，CD＝n）は変わらない */
      const sc = 6 / (2 * Rr), S = mapM(M, (p) => G2.mul(p, sc)), OS = G2.mul(Oc, sc);
      const objs = [CI(OS, Rr * sc), DK.poly([S.A, S.B, S.C], [], 'none', { w: 1.5 }), SG(S.A, S.D), TH(S.B, S.D), TH(S.C, S.D), TH(S.B, S.E),
        ONP(S.A, 'A', OS), ONG(S.B, 'B', OS, [S.A, S.C, S.D]), ONG(S.C, 'C', OS, [S.A, S.B, S.D]), ONP(S.D, 'D', OS), cPtG(S.E, 'E', [S.A, S.B, S.D], [[S.A, S.C], [S.A, S.B], [S.B, S.C]]), cPtG(S.F, 'F', [S.B, S.C, S.A, S.D])];
      return {
        instr: `右の図のように，正三角形 ABC の 3 つの頂点を通る円があり，点 A をふくまない方の弧 BC 上に，BD＝${m} cm，CD＝${n} cm となる点 D をとります。線分 AD 上に DE＝DB となる点 E をとり，AD と BC の交点を F とします。`,
        fig: exFit(objs, [], 0.7, 195),
        items: [
          { q: '△ABE≡△CBD であることを証明しなさい。', a: '△ABE と △CBD において，\n正三角形の辺だから，AB＝CB　…①\n弧 AB に対する円周角だから，$\\angle BDE=\\angle ACB=60°$ で，DB＝DE だから，△BDE は正三角形になり，BE＝BD　…②\nまた，$\\angle ABE=60°-\\angle EBC$，$\\angle CBD=\\angle EBD-\\angle EBC=60°-\\angle EBC$ だから，$\\angle ABE=\\angle CBD$　…③\n①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，△ABE≡△CBD', e: '【考え方】正三角形の辺 AB＝CB と，円周角の定理（∠BDE＝60°）から △BDE が正三角形になることを使い，「2 組の辺とその間の角」で合同を示す。\nAB＝CB（正三角形）。\n弧 AB に対する円周角で ∠BDE＝∠ACB＝60°，DB＝DE だから △BDE は正三角形になり，BE＝BD。\n∠ABE＝∠ABC－∠EBC＝60°－∠EBC\n∠CBD＝∠EBD－∠EBC＝60°－∠EBC（△BDE は正三角形）\nよって，間の角 ∠ABE＝∠CBD。\n以上から △ABE≡△CBD となる。', sp: 54, pts: 8, lv: 3 },
          { q: '線分 AD の長さを求めなさい。', a: `$AD=${m + n}$（cm）`, e: `【考え方】前の問いの合同から AE＝CD を求め，AD＝AE＋ED で長さをたす。\n△ABE≡△CBD で，対応する辺は等しいから AE＝CD＝${n} cm\nE は線分 AD 上で ED＝DB＝${m} cm だから，$AD=AE+ED=${n}+${m}=${m + n}$（cm）`, sp: 12, pts: 5, lv: 3 },
          { q: '線分 DF の長さを求めなさい。', a: `$DF=${tx(df)}$（cm）`, e: `【考え方】円周角の定理で △DBF∽△DAC を示し，対応する辺の比から DF を求める。\n△DBF と △DAC で，弧 AB に対する円周角だから $\\angle BDF=\\angle ACB=60°$，弧 AC に対する円周角だから $\\angle ADC=\\angle ABC=60°$ で，$\\angle BDF=\\angle ADC$\n弧 CD に対する円周角だから，$\\angle DBF=\\angle DAC$\n2 組の角がそれぞれ等しいから，△DBF∽△DAC\nDB：DA＝DF：DC だから，${m}：${m + n}＝DF：${n}\n$${m + n}\\times DF=${m}\\times ${n}$ より $DF=${tx(df)}$（cm）`, sp: 20, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 円周上の点と二等辺三角形（場合分け） ---- */
  T({ id: 'enshu_x_ex_iso_cases', kind: 'block', unit: 'enshu', sub: 'nyushi', level: 4, name: '弦 AB と円周上の点でできる二等辺三角形（場合分け）', kw: '入試 場合分け 二等辺三角形 円周角 中心角 長い弧 短い弧 すべて求める',
    gen(r) {
      const R = 3, a = tryUntil(() => 2 * r.int(15, 42), (v) => v !== 60 && v !== 72);
      const A = on(R, 270 - a), B = on(R, 270 + a), P = on(R, 90 + r.int(-40, 40)), Q = on(R, 270 + r.pick([-1, 1]) * r.int(0, Math.floor(a / 3)));
      const vals = [(180 - a) / 2, a / 2, 180 - 2 * a, a].sort((x, y) => x - y);
      ckA(O, A, B, 2 * a, '∠AOB'); ckA(P, A, B, a, '∠APB'); ckA(Q, A, B, 180 - a, '∠AQB');
      if (new Set(vals).size !== 4) throw new Error('検算NG 値が重なる');
      /* 総当たり：円周上を 0.05° ずつ動かして，二等辺三角形になる位置を探し，そのときの ∠XAB を集める */
      const AB = G2.dist(A, B), found = [], N = 7200, fs = (t) => { const X = on(R, t * 0.05 + 0.0123); return [G2.dist(X, A) - G2.dist(X, B), G2.dist(X, A) - AB, G2.dist(X, B) - AB]; };
      let prev = fs(0);
      for (let i = 1; i <= N; i++) {
        const cur = fs(i), X = on(R, i * 0.05 + 0.0123);
        if (G2.dist(X, A) > 0.05 && G2.dist(X, B) > 0.05) for (let k = 0; k < 3; k++) if (prev[k] * cur[k] < 0) found.push(G2.ang(A, X, B));
        prev = cur;
      }
      if (found.length !== 4 || !vals.every((v) => found.some((f) => Math.abs(f - v) < 0.2)) || !found.every((f) => vals.some((v) => Math.abs(f - v) < 0.2))) throw new Error('検算NG 場合分け ' + a + ' ' + found.map((f) => f.toFixed(2)).join(','));
      const objs = [CI(O, R), TH(O, A), TH(O, B), SG(P, A), SG(P, B), SG(Q, A), SG(Q, B), ONP(A, 'A'), ONP(B, 'B'), ONP(P, 'P'), ONP(Q, 'Q'), Object.assign(cPtG(O, 'O', [A, B]), { dot: true }), ...ANX(O, A, B, `${2 * a}°`, 0.45)];
      const list = vals.map((v) => `${v}°`).join('，');
      return {
        instr: `右の図のように，円 O の周上に 2 点 A，B があり，$\\angle AOB=${2 * a}°$ です。点 P は弧 AB のうち長い方の上の点，点 Q は短い方の上の点です。`,
        fig: exFit(objs, [], 0.7, 190),
        items: [
          { q: '$\\angle APB$ の大きさを求めなさい。', a: `$\\angle APB=${a}°$`, e: `【考え方】$\\angle APB$ は，弧 AB に対する円周角である。同じ弧に対する中心角 $\\angle AOB$ の半分になる。\n$\\angle AOB=${2 * a}°$ だから，$\\angle APB=${2 * a}°\\div 2=${a}°$`, sp: 10, pts: 3, lv: 1 },
          { q: '$\\angle AQB$ の大きさを求めなさい。', a: `$\\angle AQB=${180 - a}°$`, e: `【考え方】Q は短い方の弧 AB の上にあるから，$\\angle AQB$ は，Q をふくまない方の（長い方の）弧 AB に対する円周角である。\nその弧の中心角は $360°-${2 * a}°=${360 - 2 * a}°$\n$\\angle AQB=${360 - 2 * a}°\\div 2=${180 - a}°$\nよって $\\angle AQB=${180 - a}°$`, sp: 12, pts: 4, lv: 2 },
          { q: '円 O の周上に，A，B と異なる点 X をとります。△XAB が二等辺三角形になるとき，$\\angle XAB$ の大きさとして考えられるものをすべて求めなさい。',
            a: `${list}`,
            e: `【考え方】X が長い方の弧の上にあるときと短い方の弧の上にあるときで $\\angle AXB$ が変わる。二等辺三角形の等しい 2 辺で場合分けして，$\\angle XAB$ を求める。\nX が長い方の弧の上なら $\\angle AXB=${a}°$，短い方の弧の上なら $\\angle AXB=${180 - a}°$\n・XA＝XB のとき：長い方の弧の上なら $\\angle XAB=(180°-${a}°)\\div 2=${(180 - a) / 2}°$，短い方の弧の上なら $\\angle XAB=(180°-${180 - a}°)\\div 2=${a / 2}°$\n・AX＝AB のとき：$\\angle AXB=\\angle ABX$ になる。短い方の弧の上では $\\angle AXB=${180 - a}°$ が 2 つの角になって内角の和が 180° を超えるので，できない。長い方の弧の上で $\\angle ABX=\\angle AXB=${a}°$ だから，$\\angle XAB=180°-${a}°\\times 2=${180 - 2 * a}°$\n・BX＝BA のとき：同じように，長い方の弧の上で $\\angle XAB=\\angle AXB=${a}°$\n（4 つの値を小さい順にならべて答える。）`, sp: 30, pts: 6, lv: 4 },
        ],
      };
    } });
})();
