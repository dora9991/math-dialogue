/* ================================================================
   中3　円周角と中心角
   （円の上の点は角度で置く。弧の度数を偶数にして，円周角が整数になるようにする）
   ================================================================ */
'use strict';
const cO = [0, 0];
/* 円の上の点（中心 O，半径 R，度） */
const cOnA = (R, deg) => G2.pr(cO, R, deg);
/* 円の上の点と名前（名前は中心から外向き） */
const cOnPt = (P, name, C) => DK.pt(P, name, Math.round(G2.deg(C || cO, P)), { pd: 14 });
const cCircle = (R, o) => DK.circ(cO, R, Object.assign({ w: 1.6 }, o));
const cDegAns = (v) => `${v}°`;
/* 円周上の点の名前：円の接線の向きと，つながる線の向きをさけて，すきまに置く */
const cOnPtG = (P, name, C, nbrs) => { const t = G2.sub(P, C), tn = [-t[1], t[0]]; return cPtG(P, name, [G2.add(P, tn), G2.sub(P, tn)].concat(nbrs || [])); };
/* 辺の長さの文字を c の側（三角形の内側など）に置く */
const cLabIn = (a, b, s, c, off) => cLab(a, b, s, G2.sub(G2.mul(G2.mid(a, b), 2), c), off);

/* ---- 円周角と中心角 ---- */
T({ id: 'enshu_basic', unit: 'enshu', name: '円周角と中心角', level: 1, instr: '次の図で，$\\angle x$ の大きさを求めなさい。', grid: 2, sp: 12, pts: 4, rep: 2, kw: '円周角 中心角 円周角の定理 同じ弧 半分',
  gen(r) {
    const a = r.int(24, 72), R = 3, rot = r.int(-20, 20), A = cOnA(R, 270 - a + rot), B = cOnA(R, 270 + a + rot), dm = Math.min(55, 142 - a), P = cOnA(R, 90 + rot + r.int(-dm, dm)), kind = r.int(1, 3);
    const objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(P, 'P'), DK.seg(P, A, { w: 1.4 }), DK.seg(P, B, { w: 1.4 })];
    if (kind === 1) {
      objs.push(DK.seg(cO, A, { w: 1.3 }), DK.seg(cO, B, { w: 1.3 }), cPtG(cO, 'O', [A, B]), cAng(cO, A, B, `${2 * a}°`, 0.55), cAng(P, A, B, 'x', 0.7));
      return { q: 'O は円の中心です。', a: `円周角は中心角の半分だから，$\\angle x=${2 * a}°\\div 2=${a}°$`, fig: exFit(objs, [], 0.7, 190) };
    }
    if (kind === 2) {
      objs.push(DK.seg(cO, A, { w: 1.3 }), DK.seg(cO, B, { w: 1.3 }), cPtG(cO, 'O', [A, B]), cAng(cO, A, B, 'x', 0.55), cAng(P, A, B, `${a}°`, 0.7));
      return { q: 'O は円の中心です。', a: `中心角は円周角の 2 倍だから，$\\angle x=${a}°\\times 2=${2 * a}°$`, fig: exFit(objs, [], 0.7, 190) };
    }
    /* もう 1 つの点 Q も P と同じ側の弧の上に */
    const tp = G2.deg(cO, P), tq = tryUntil(() => 90 + rot + r.int(-dm, dm), (t) => Math.abs(t - tp) >= 38), Q = cOnA(R, tq);
    objs.push(cOnPt(Q, 'Q'), DK.seg(Q, A, { w: 1.4 }), DK.seg(Q, B, { w: 1.4 }), DK.pt(cO, 'O', 's'), cAng(P, A, B, `${a}°`, 0.7), cAng(Q, A, B, 'x', 0.7));
    return { q: '4 点 A，B，P，Q は円 O の周上にあります。', a: `弧 AB に対する円周角は等しいから，$\\angle x=${a}°$`, fig: exFit(objs, [], 0.7, 190) };
  } });

/* ---- 半円の弧に対する円周角 ---- */
T({ id: 'enshu_diameter', unit: 'enshu', name: '直径と円周角（90°）', level: 1, instr: '次の図で，$\\angle x$ の大きさを求めなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '円周角 直径 半円 90度 円周角の定理',
  gen(r) {
    const R = 3, A = cOnA(R, 180), B = cOnA(R, 0), th = 2 * r.int(20, 70), P = cOnA(R, th), objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(P, 'P'), DK.seg(A, B, { w: 1.4 }), DK.seg(P, A, { w: 1.4 }), DK.seg(P, B, { w: 1.4 }), DK.pt(cO, 'O', 's')];
    if (r.chance(0.5)) {
      objs.push(cAng(A, B, P, `${th / 2}°`, 0.8), cAng(B, A, P, 'x', 0.8));
      return { q: 'AB は円 O の直径です。', a: `半円の弧に対する円周角だから $\\angle APB=90°$。$\\angle x=180°-90°-${th / 2}°=${90 - th / 2}°$`, fig: exFit(objs, [], 0.7, 200) };
    }
    const C = cOnA(R, 360 - r.int(40, 140)), b = 90 - th / 2;
    objs.push(cOnPt(C, 'C'), DK.seg(C, A, { w: 1.4 }), DK.seg(C, P, { w: 1.4 }), cAng(C, A, P, `${b}°`, 0.8), cAng(A, B, P, 'x', 0.8));
    return { q: 'AB は円 O の直径です。', a: `弧 AP に対する円周角だから $\\angle ABP=\\angle ACP=${b}°$。AB は直径だから $\\angle APB=90°$。$\\angle x=180°-90°-${b}°=${90 - b}°$`, fig: exFit(objs, [], 0.7, 200) };
  } });

/* ---- 弧と円周角 ---- */
T({ id: 'enshu_arc', unit: 'enshu', name: '弧の長さと円周角（等分・比）', level: 2, instr: '次の問いに答えなさい。', grid: 2, sp: 16, pts: 5, kw: '円周角 弧 等分 比例 弧の長さの比',
  gen(r) {
    const R = 3;
    if (r.chance(0.55)) {
      const n = r.pick([9, 10, 12]), L = 'ABCDEFGHIJKL'.slice(0, n).split(''), P = L.map((_, i) => cOnA(R, 90 + (360 * i) / n));
      /* 頂点 j から見た弧 i→k（j をふくまない側）が m 個分 */
      const o = tryUntil(() => { const j = r.int(0, n - 1), i = (j + r.int(2, 4)) % n, m = r.int(2, Math.min(5, n - 5)); return { i, j, k: (i + m) % n, m }; }, (z) => ((z.j - z.i + n) % n) > z.m && z.k !== z.j && (180 * z.m) % n === 0);
      const { i, j, k, m } = o, x = (180 * m) / n, objs = [cCircle(R)].concat(P.map((p, t) => Object.assign(cOnPt(p, L[t]), { dot: true })), [DK.seg(P[j], P[i], { w: 1.4 }), DK.seg(P[j], P[k], { w: 1.4 }), cAng(P[j], P[i], P[k], 'x', 0.9)]);
      return { q: `右の図のように，円周を ${n} 等分する点 ${L[0]}〜${L[n - 1]} をとりました。$\\angle x$ の大きさを求めなさい。`,
        a: `弧 ${L[i]}${L[k]} は円周の $\\frac{${m}}{${n}}$ だから，中心角は $360°\\times \\frac{${m}}{${n}}=${2 * x}°$。$\\angle x=${2 * x}°\\div 2=${x}°$`, fig: exFit(objs, [], 0.7, 200) };
    }
    const [p, q] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3]]), a = p * r.int(Math.ceil(20 / p), Math.floor(45 / p)), bq = (a * q) / p;
    if (!Number.isInteger(bq) || bq < 20 || a + bq > 100) return this.gen(r);
    const tA = 210 + r.int(-10, 10), A = cOnA(R, tA), B = cOnA(R, tA + 2 * a), C = cOnA(R, tA + 2 * a + 2 * bq), D = cOnA(R, tA - (360 - 2 * a - 2 * bq) * r.int(35, 65) / 100);
    const objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), DK.seg(D, A, { w: 1.4 }), DK.seg(D, B, { w: 1.4 }), DK.seg(D, C, { w: 1.4 }), cAng(D, A, B, `${a}°`, 1.1), cAng(D, B, C, 'x', 0.75)];
    return { q: `右の図で，弧 AB と弧 BC の長さの比は ${p}：${q} です。$\\angle ADB=${a}°$ のとき，$\\angle x$ の大きさを求めなさい。`,
      a: `円周角の大きさは弧の長さに比例するから，$\\angle x=${a}°\\times ${p === 1 ? q : `\\frac{${q}}{${p}}`}=${bq}°$`, fig: exFit(objs, [], 0.7, 200) };
  } });

/* ---- 円周角の組み合わせ ---- */
T({ id: 'enshu_combo', unit: 'enshu', name: '円周角と三角形の角（組み合わせ）', level: 2, instr: '次の図で，$\\angle x$ の大きさを求めなさい。', grid: 2, sp: 16, pts: 5, rep: 2, kw: '円周角 中心角 二等辺三角形 外角 弧 組み合わせ',
  gen(r) {
    const R = 3, kind = r.int(1, 3);
    if (kind === 1) {
      /* OA＝OB の二等辺三角形 → 中心角 → 円周角 */
      const a = r.int(20, 65), rot = r.int(-15, 15), A = cOnA(R, 270 - (90 - a) + rot), B = cOnA(R, 270 + (90 - a) + rot), C = cOnA(R, 90 + rot + r.int(-40, 40));
      const objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), DK.seg(A, B, { w: 1.4 }), DK.seg(cO, A, { w: 1.3 }), DK.seg(cO, B, { w: 1.3 }), DK.seg(C, A, { w: 1.4 }), DK.seg(C, B, { w: 1.4 }), cPtG(cO, 'O', [A, B]), cAng(A, cO, B, `${a}°`, 0.9), cAng(C, A, B, 'x', 0.7)];
      return { q: 'O は円の中心です。', a: `OA＝OB だから $\\angle OBA=${a}°$，$\\angle AOB=180°-${a}°\\times 2=${180 - 2 * a}°$。$\\angle x=${180 - 2 * a}°\\div 2=${90 - a}°$`, fig: exFit(objs, [], 0.7, 200) };
    }
    if (kind === 2) {
      /* P が短い方の弧の上：P をふくまない方の弧の中心角は 360°−（中心角） */
      const a = r.int(40, 75), rot = r.int(-15, 15), A = cOnA(R, 90 - a + rot), B = cOnA(R, 90 + a + rot), P = cOnA(R, 90 + rot + r.pick([-1, 1]) * r.int(Math.ceil(a / 3), a - 18));
      const objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(P, 'P'), DK.seg(cO, A, { w: 1.3 }), DK.seg(cO, B, { w: 1.3 }), DK.seg(P, A, { w: 1.4 }), DK.seg(P, B, { w: 1.4 }), cPtG(cO, 'O', [A, B]), cAng(cO, A, B, `${2 * a}°`, 0.5), cAng(P, A, B, 'x', 0.45)];
      return { q: 'O は円の中心です。', a: `$\\angle x$ は，P をふくまない方の弧 AB に対する円周角で，その弧に対する中心角は $360°-${2 * a}°=${360 - 2 * a}°$。$\\angle x=${360 - 2 * a}°\\div 2=${180 - a}°$`, fig: exFit(objs, [], 0.7, 200) };
    }
    /* 弦 AC，BD の交点 E：∠ADB を ∠ACB にうつして，△EBC の外角 */
    const o = tryUntil(() => ({ p: r.int(25, 55), q: r.int(25, 55), rr: r.int(25, 55) }), (z) => 180 - z.p - z.q - z.rr >= 25 && z.p + z.rr <= 110);
    const { p, q, rr } = o, t0 = 200 + r.int(-10, 10), A = cOnA(R, t0), B = cOnA(R, t0 + 2 * p), C = cOnA(R, t0 + 2 * p + 2 * q), D = cOnA(R, t0 + 2 * p + 2 * q + 2 * rr), E = G2.inter(A, C, B, D);
    const objs = [cCircle(R), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), DK.seg(A, C, { w: 1.4 }), DK.seg(B, D, { w: 1.4 }), DK.seg(D, A, { w: 1.4 }), DK.seg(B, C, { w: 1.4 }), cPtG(E, 'E', [A, B, C, D]),
      cAng(D, A, B, `${p}°`, 0.8), cAng(B, D, C, `${rr}°`, 0.8), cAng(E, A, B, 'x', 0.45)];
    return { q: '4 点 A，B，C，D は円周上にあり，E は AC と BD の交点です。', a: `弧 AB に対する円周角だから $\\angle ACB=\\angle ADB=${p}°$。$\\angle x$ は △EBC の外角だから，$\\angle x=${p}°+${rr}°=${p + rr}°$`, fig: exFit(objs, [], 0.7, 200) };
  } });

/* ---- 円周角の定理の逆 ---- */
T({ id: 'enshu_concyclic', kind: 'block', unit: 'enshu', name: '円周角の定理の逆（4 点が同じ円周上）', level: 2, kw: '円周角の定理の逆 同じ円周上 4点 円周角',
  gen(r) {
    /* 円（かかない）の上に B，C，D，A の順に置く。A と D は直線 BC の同じ側 */
    const R = 3, t0 = 250 + r.int(-10, 10), o = tryUntil(() => ({ bc: 2 * r.int(30, 55), cd: 2 * r.int(20, 50), da: 2 * r.int(20, 50) }), (z) => 360 - z.bc - z.cd - z.da >= 50);
    const { bc, cd, da } = o, B = cOnA(R, t0), C = cOnA(R, t0 + bc), D = cOnA(R, t0 + bc + cd), A = cOnA(R, t0 + bc + cd + da), a = bc / 2, b = da / 2;
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(A, C, { w: 1.3 }), DK.seg(B, D, { w: 1.3 }), cAng(A, B, C, `${a}°`, 0.8), cAng(D, B, C, `${a}°`, 0.8), cAng(C, A, D, `${b}°`, 0.8), cAng(B, A, D, 'x', 0.8)];
    return { instr: '右の図の四角形 ABCD で，$\\angle BAC=\\angle BDC$ です。', fig: exFit(objs, [], 0.9, 210),
      items: [
        { q: '4 点 A，B，C，D が 1 つの円周上にある理由を説明しなさい。', a: '$\\angle BAC=\\angle BDC$ で，2 点 A，D は直線 BC について同じ側にあるから，円周角の定理の逆より，4 点 A，B，C，D は 1 つの円周上にある。', sp: 14, pts: 5 },
        { q: '$\\angle x$ の大きさを求めなさい。', a: `4 点は 1 つの円周上にあるから，弧 AD に対する円周角は等しく，$\\angle x=\\angle ACD=${b}°$`, sp: 10, pts: 4 },
      ] };
  } });

/* ---- 円に内接する四角形 ---- */
T({ id: 'enshu_quad', unit: 'enshu', name: '円に内接する四角形の角', level: 3, instr: '次の図で，$\\angle x$ の大きさを求めなさい。', grid: 2, sp: 18, pts: 5, kw: '円周角 中心角 内接する四角形 対角 外角',
  gen(r) {
    const R = 3, o = tryUntil(() => ({ ab: 2 * r.int(25, 60), bc: 2 * r.int(25, 60), cd: 2 * r.int(25, 60) }), (z) => 360 - z.ab - z.bc - z.cd >= 60), { ab, bc, cd } = o, t0 = 200 + r.int(-10, 10);
    const A = cOnA(R, t0), B = cOnA(R, t0 + ab), C = cOnA(R, t0 + ab + bc), D = cOnA(R, t0 + ab + bc + cd), a = (bc + cd) / 2;
    const objs = [cCircle(R), DK.poly([A, B, C, D], [], 'none', { w: 1.5 }), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), DK.pt(cO, 'O', 'ne'), cAng(A, B, D, `${a}°`, 0.8)];
    if (r.chance(0.5)) {
      objs.push(cAng(C, B, D, 'x', 0.7));
      return { q: '4 点 A，B，C，D は円 O の周上にあります。', a: `弧 BCD に対する中心角は $${a}°\\times 2=${2 * a}°$ だから，弧 BAD に対する中心角は $360°-${2 * a}°=${360 - 2 * a}°$。$\\angle x=${360 - 2 * a}°\\div 2=${180 - a}°$`, fig: exFit(objs, [], 0.7, 200) };
    }
    /* 辺 BC を C の方へのばした点 E での外角 */
    const E = G2.add(C, G2.mul(G2.sub(C, B), 0.55));
    objs.push(DK.seg(C, E, { w: 1.4 }), DK.pt(E, 'E', Math.round(G2.deg(C, E)), { pd: 14 }), cAng(C, D, E, 'x', 0.6));
    return { q: '4 点 A，B，C，D は円 O の周上にあり，E は辺 BC を延長した直線上の点です。', a: `弧 BAD に対する中心角は $360°-${a}°\\times 2=${360 - 2 * a}°$ だから，$\\angle BCD=${360 - 2 * a}°\\div 2=${180 - a}°$。$\\angle x=180°-${180 - a}°=${a}°$`, fig: exFit(objs, [], 0.7, 210) };
  } });

/* ---- 接線と円周角 ---- */
T({ id: 'enshu_tangent', unit: 'enshu', name: '接線と円周角', level: 3, instr: '次の図で，$\\angle x$ の大きさを求めなさい。', grid: 2, sp: 18, pts: 5, kw: '接線 半径 垂直 円周角 中心角 四角形',
  gen(r) {
    const R = 2.2, a = 2 * r.int(18, 50), d = R / Math.sin((a * Math.PI) / 360), P = [d, 0], A = cOnA(R, 90 - a / 2), B = cOnA(R, -(90 - a / 2)), C = cOnA(R, 180 + r.int(-(90 - a / 2) + 30, 90 - a / 2 - 30));
    const objs = [cCircle(R), DK.seg(P, A, { w: 1.5 }), DK.seg(P, B, { w: 1.5 }), DK.seg(cO, A, { w: 1.2 }), DK.seg(cO, B, { w: 1.2 }), DK.seg(C, A, { w: 1.4 }), DK.seg(C, B, { w: 1.4 }), DK.ra(A, cO, P), DK.ra(B, cO, P),
      cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), DK.pt(P, 'P', 'e'), DK.pt(cO, 'O', 0, { pd: 16 }), cAng(P, A, B, `${a}°`, 0.8), cAng(C, A, B, 'x', 0.5)];
    return { q: 'PA，PB は円 O の接線で，A，B は接点です。', a: `接線は接点を通る半径に垂直だから，$\\angle OAP=\\angle OBP=90°$。四角形 OAPB で $\\angle AOB=360°-90°\\times 2-${a}°=${180 - a}°$。$\\angle x=${180 - a}°\\div 2=${(180 - a) / 2}°$`, fig: exFit(objs, [], 0.7, 220) };
  } });

/* ---- 正多角形と円周角 ---- */
T({ id: 'enshu_polygon', unit: 'enshu', name: '円周を等分する点と角（弦が交わる角）', level: 3, instr: '次の問いに答えなさい。', grid: 2, sp: 18, pts: 5, kw: '円周角 正多角形 等分 弦 交わる角 外角',
  gen(r) {
    const n = r.pick([5, 6, 9, 10, 12]), L = 'ABCDEFGHIJKL'.slice(0, n).split(''), R = 3, P = L.map((_, i) => cOnA(R, 90 + (360 * i) / n)), u = 180 / n;
    /* 4 点 a<b<c<d（番号），弦 a-c と b-d の交点 X。∠aXb＝（弧 ab＋弧 cd）の円周角の和 */
    const o = tryUntil(() => { const s = r.sample([...Array(n).keys()], 4).sort((x, y) => x - y); return { a: s[0], b: s[1], c: s[2], d: s[3] }; }, (z) => z.b - z.a + z.d - z.c <= n - 2 && z.c - z.a >= 3 && z.d - z.b >= 3 && G2.len(G2.inter(P[z.a], P[z.c], P[z.b], P[z.d])) <= 0.75 * R);
    const { a, b, c, d } = o, X = G2.inter(P[a], P[c], P[b], P[d]), m1 = b - a, m2 = d - c, x = u * (m1 + m2);
    const objs = [cCircle(R)].concat(P.map((p, t) => Object.assign(cOnPt(p, L[t]), { dot: true })), [DK.seg(P[a], P[c], { w: 1.4 }), DK.seg(P[b], P[d], { w: 1.4 }), DK.seg(P[b], P[c], { w: 1, dash: true }), cAng(X, P[a], P[b], 'x', 0.45)]);
    return { q: `右の図のように，円周を ${n} 等分する点 ${L[0]}〜${L[n - 1]} をとり，弦 ${L[a]}${L[c]} と ${L[b]}${L[d]} をひきました。$\\angle x$ の大きさを求めなさい。`,
      a: `弧 1 つ分に対する円周角は $180°\\div ${n}=${u}°$。$\\angle ${L[a]}${L[c]}${L[b]}$ は弧 ${L[a]}${L[b]}（${m1} つ分）に対する円周角で ${u * m1}°，$\\angle ${L[d]}${L[b]}${L[c]}$ は弧 ${L[c]}${L[d]}（${m2} つ分）に対する円周角で ${u * m2}°。$\\angle x$ は三角形の外角だから，$\\angle x=${u * m1}°+${u * m2}°=${x}°$`, fig: exFit(objs, [], 0.7, 210) };
  } });

/* ---- 円と相似（交わる弦・割線） ---- */
T({ id: 'enshu_chords', unit: 'enshu', name: '円と相似（交わる 2 つの弦・円外の点）', level: 3, instr: '次の図で，$x$ の値を求めなさい。', grid: 2, sp: 18, pts: 5, kw: '円周角 相似 弦 交わる 方べき 長さ 対頂角',
  gen(r) {
    const inside = r.chance(0.55), [pa, pb, pc, pd] = r.pick(inside ? [[4, 6, 3, 8], [3, 8, 4, 6], [3, 6, 2, 9], [6, 4, 8, 3], [4, 9, 6, 6], [3, 10, 5, 6], [4, 6, 2, 12], [5, 6, 3, 10], [4, 5, 2, 10]] : [[4, 9, 3, 12], [3, 12, 4, 9], [4, 10, 5, 8], [5, 8, 4, 10], [4, 12, 3, 16], [4, 15, 6, 10], [6, 10, 4, 15], [5, 12, 6, 10]]);
    /* 点 P を原点に置き，2 本の直線上の交点が P から pa，pb（と pc，pd）の距離になるよう円を決める */
    const pw = pa * pb, dir1 = r.int(5, 25), s1 = inside ? -1 : 1, u1 = G2.dir(dir1), A = G2.mul(u1, s1 * pa), B = G2.mul(u1, pb);
    const ang = inside ? r.int(55, 110) : r.int(25, 45), u2 = G2.dir(dir1 + ang), C = G2.mul(u2, (inside ? -1 : 1) * pc), D = G2.mul(u2, pd);
    /* 円の中心：A，B，C を通る円 */
    const mAB = G2.mid(A, B), mAC = G2.mid(A, C), O = G2.inter(mAB, G2.add(mAB, [-(B[1] - A[1]), B[0] - A[0]]), mAC, G2.add(mAC, [-(C[1] - A[1]), C[0] - A[0]])), Rr = G2.dist(O, A), P = [0, 0];
    const k = 6.5 / Math.max(2 * Rr, pb, pd), M = cMap({ A, B, C, D, O, P }, (v) => G2.mul(v, k)), ce = cCen([M.A, M.B, M.C, M.D]);
    const objs = [DK.circ(M.O, Rr * k, { w: 1.6 }), DK.seg(inside ? M.A : M.P, M.B, { w: 1.4 }), DK.seg(inside ? M.C : M.P, M.D, { w: 1.4 }), cOnPtG(M.A, 'A', M.O, [M.P, M.B]), cOnPtG(M.B, 'B', M.O, [M.P]), cOnPtG(M.C, 'C', M.O, [M.P, M.D]), cOnPtG(M.D, 'D', M.O, [M.P])];
    if (inside) {
      /* 長さの文字は各線分の中点から外へ。P の名前は，線分と文字の向きの両方をさけたすきまへ */
      const lb = [[M.A, M.C], [M.B, M.D], [M.C, M.B], [M.D, M.A]].map(([q, w]) => { const m = G2.mid(M.P, q), nr = G2.sub(G2.foot(w, M.P, q), w); return G2.add(m, G2.mul(nr, 0.6 / (G2.len(nr) || 1))); });
      objs.push(cPtG(M.P, 'P', [M.A, M.B, M.C, M.D].concat(lb)), cLab(M.P, M.A, `${pa} cm`, M.C), cLab(M.P, M.B, `${pb} cm`, M.D), cLab(M.P, M.C, `${pc} cm`, M.B), cLab(M.P, M.D, 'x cm', M.A));
      return { q: '2 つの弦 AB，CD が点 P で交わっています。', a: `△PAC と △PDB で，$\\angle PAC=\\angle PDB$（弧 BC に対する円周角），$\\angle APC=\\angle DPB$（対頂角）だから，△PAC∽△PDB。PA：PD＝PC：PB より，${pa}：$x$＝${pc}：${pb} だから，$x=${pd}$`, fig: exFit(objs, [], 0.8, 230) };
    }
    objs.push(DK.pt(M.P, 'P', Math.round(G2.deg(ce, M.P)), { pd: 14 }), cLab(M.P, M.A, `${pa} cm`, M.C), cLab(M.A, M.B, `${pb - pa} cm`, M.C), cLab(M.P, M.C, `${pc} cm`, M.A), cLab(M.C, M.D, 'x cm', M.A));
    return { q: '円の外の点 P を通る 2 本の直線が，円と A，B および C，D で交わっています。', a: `△PAD と △PCB で，$\\angle PDA=\\angle PBC$（弧 AC に対する円周角），$\\angle P$ は共通だから，△PAD∽△PCB。PA：PC＝PD：PB より，${pa}：${pc}＝(${pc}$+x$)：${pb} だから，${pc}$+x$＝${pd}，$x=${pd - pc}$`, fig: exFit(objs, [], 0.8, 240) };
  } });

/* ---- 円と相似の証明（穴うめ） ---- */
T({ id: 'enshu_proof', kind: 'block', unit: 'enshu', name: '円周角を使った相似の証明（穴うめ）', level: 3, kw: '証明 相似 円周角 対頂角 穴うめ 弦',
  gen(r) {
    const R = 3, o = tryUntil(() => ({ ab: 2 * r.int(25, 60), bc: 2 * r.int(25, 55), cd: 2 * r.int(25, 60) }), (z) => 360 - z.ab - z.bc - z.cd >= 60), { ab, bc, cd } = o, t0 = 150 + r.int(-10, 10);
    const A = cOnA(R, t0), C = cOnA(R, t0 + ab), B = cOnA(R, t0 + ab + bc), D = cOnA(R, t0 + ab + bc + cd), P = G2.inter(A, B, C, D);
    const objs = [cCircle(R), DK.seg(A, B, { w: 1.4 }), DK.seg(C, D, { w: 1.4 }), DK.seg(A, C, { w: 1.3 }), DK.seg(D, B, { w: 1.3 }), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), cPtG(P, 'P', [A, B, C, D])];
    const proof = '（証明）△PAC と △PDB において，\n弧 BC に対する円周角は等しいから，∠PAC＝∠（ア）　…①\n（イ）は等しいから，∠APC＝∠DPB　…②\n①，②より，（ウ）がそれぞれ等しいから，△PAC∽△PDB';
    return { instr: `右の図のように，円周上の 4 点 A，B，C，D を結ぶ弦 AB と CD が点 P で交わっています。このとき，△PAC∽△PDB であることを，次のように証明しました。\n${proof}`, fig: exFit(objs, [], 0.7, 220),
      items: [{ q: 'ア〜ウにあてはまるものを答えなさい。', a: 'ア PDB，イ 対頂角，ウ 2 組の角', sp: 10, pts: 6 }] };
  } });

/* ---- 入試：角度の組み合わせ ---- */
T({ id: 'enshu_ex_angle', kind: 'block', unit: 'enshu', name: '円周角を組み合わせた角度（直径・弧の比）', level: 4, kw: '入試 円周角 直径 弧の比 交わる弦 外角 角度',
  gen(r) {
    const R = 3;
    if (r.chance(0.5)) {
      /* AB は直径，C，D は同じ側の半円上。AD と BC の交点 E */
      const o = tryUntil(() => ({ de: 2 * r.int(15, 30), ga: 2 * r.int(50, 80) }), (z) => z.ga - z.de >= 50 && z.ga - z.de <= 110 && G2.inter(cOnA(R, 180), cOnA(R, z.de), cOnA(R, 0), cOnA(R, z.ga))[1] >= 1.4), { de, ga } = o, c = (ga - de) / 2;
      const A = cOnA(R, 180), B = cOnA(R, 0), D = cOnA(R, de), C = cOnA(R, ga), E = G2.inter(A, D, B, C);
      const objs = [cCircle(R), DK.seg(A, B, { w: 1.4 }), DK.seg(A, D, { w: 1.4 }), DK.seg(B, C, { w: 1.4 }), DK.seg(B, D, { w: 1.3 }), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), cPtG(E, 'E', [A, B, C, D, G2.add(E, G2.add(G2.mul(G2.sub(A, E), 1 / G2.dist(A, E)), G2.mul(G2.sub(B, E), 1 / G2.dist(B, E))))]), cAng(B, C, D, `${c}°`, 1.0), cAng(E, A, B, 'x', 0.35)];
      return { instr: '右の図で，AB は円 O の直径で，C，D は円周上の点です。AD と BC の交点を E とします。', fig: exFit(objs, [], 0.7, 220),
        items: [
          { q: '$\\angle ADB$ の大きさを求めなさい。', a: '半円の弧に対する円周角だから，$\\angle ADB=90°$', sp: 8, pts: 3 },
          { q: '$\\angle x$ の大きさを求めなさい。', a: `△BDE で，$\\angle BED=180°-90°-${c}°=${90 - c}°$。$\\angle x=180°-${90 - c}°=${90 + c}°$`, sp: 14, pts: 6 },
        ] };
    }
    /* 弧の長さの比 p：q：r：s と，弦 AC，BD の交点 E */
    const o = tryUntil(() => { const v = [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)], T = v.reduce((x, y) => x + y, 0); return { v, T }; }, (z) => (180 % z.T === 0 || (180 * (z.v[0] + z.v[2])) % z.T === 0) && (180 * z.v[0]) % z.T === 0 && (180 * (z.v[0] + z.v[2])) % z.T === 0 && z.v.every((w) => (360 * w) / z.T >= 40) && new Set(z.v).size >= 3);
    const { v, T } = o, t0 = 200, ang = v.map((w) => (360 * w) / T), A = cOnA(R, t0), B = cOnA(R, t0 + ang[0]), C = cOnA(R, t0 + ang[0] + ang[1]), D = cOnA(R, t0 + ang[0] + ang[1] + ang[2]), E = G2.inter(A, C, B, D);
    const x1 = (180 * v[0]) / T, x3 = (180 * v[2]) / T;
    const objs = [cCircle(R), DK.seg(A, C, { w: 1.4 }), DK.seg(B, D, { w: 1.4 }), DK.seg(B, C, { w: 1.3 }), cOnPt(A, 'A'), cOnPt(B, 'B'), cOnPt(C, 'C'), cOnPt(D, 'D'), cPtG(E, 'E', [A, B, C, D, G2.add(E, G2.add(G2.mul(G2.sub(A, E), 1 / G2.dist(A, E)), G2.mul(G2.sub(B, E), 1 / G2.dist(B, E))))]), cAng(E, A, B, 'x', 0.45)];
    return { instr: `右の図で，4 点 A，B，C，D は円周上にあり，弧 AB，BC，CD，DA の長さの比は ${v.join('：')} です。弦 AC と BD の交点を E とします。`, fig: exFit(objs, [], 0.7, 220),
      items: [
        { q: '$\\angle ACB$ の大きさを求めなさい。', a: `弧 AB は円周の $\\frac{${v[0]}}{${T}}$ だから，中心角は $360°\\times \\frac{${v[0]}}{${T}}=${2 * x1}°$，$\\angle ACB=${2 * x1}°\\div 2=${x1}°$`, sp: 12, pts: 4 },
        { q: '$\\angle x$ の大きさを求めなさい。', a: `同じように $\\angle DBC$（弧 CD に対する円周角）$=${x3}°$。$\\angle x$ は △EBC の外角だから，$\\angle x=${x1}°+${x3}°=${x1 + x3}°$`, sp: 14, pts: 6 },
      ] };
  } });

/* ---- 入試：直径と垂線（相似・長さ） ---- */
T({ id: 'enshu_ex_diameter', kind: 'block', unit: 'enshu', name: '直径と垂線でできる相似な三角形', level: 4, kw: '入試 直径 垂線 相似 証明 長さ 平方根 円周角',
  gen(r) {
    const [p, q] = r.pick([[4, 9], [9, 4], [9, 16], [16, 9], [8, 18], [18, 8], [9, 25], [25, 9], [16, 25], [25, 16]]), AB = p + q, R = AB / 2, cd = Math.sqrt(p * q);
    const A = [-R, 0], B = [R, 0], D = [-R + p, 0], C = [D[0], cd], k = 6 / AB, M = cMap({ A, B, C, D }, (v2) => G2.mul(v2, k)), O = [0, 0];
    const objs = [DK.circ(O, R * k, { w: 1.6 }), DK.poly([M.A, M.B, M.C], [], 'none', { w: 1.5 }), DK.seg(M.C, M.D, { w: 1.4 }), DK.ra(M.D, M.C, p <= q ? M.B : M.A), cOnPt(M.A, 'A'), cOnPt(M.B, 'B'), cOnPt(M.C, 'C'), DK.pt(M.D, 'D', p <= q ? 'nw' : 'ne'),
      cLab(M.A, M.D, `${p} cm`, M.C), cLab(M.D, M.B, `${q} cm`, M.C)];
    const ac = rTx(rq(1, p * AB));
    return { instr: `右の図で，AB は円 O の直径で，C は円周上の点です。C から AB に垂線 CD をひくと，AD＝${p} cm，DB＝${q} cm になりました。`, fig: exFit(objs, [], 0.7, 230),
      items: [
        { q: '△ACD∽△CBD であることを証明しなさい。', a: '△ACD と △CBD において，仮定から，∠ADC＝∠CDB＝90°　…①。AB は直径だから ∠ACB＝90° で，∠CAD＝90°－∠ABC，△CBD で ∠BCD＝90°－∠ABC だから，∠CAD＝∠BCD　…②。①，②より，2 組の角がそれぞれ等しいから，△ACD∽△CBD', sp: 26, pts: 8 },
        { q: '線分 CD の長さを求めなさい。', a: `AD：CD＝CD：DB より，$CD^{2}=${p}\\times ${q}=${p * q}$。$CD>0$ だから，$CD=${cd}$（cm）`, sp: 12, pts: 5 },
        { q: '線分 AC の長さを求めなさい。', a: `△ACD∽△ABC（$\\angle A$ が共通，$\\angle ADC=\\angle ACB=90°$）より AD：AC＝AC：AB。$AC^{2}=${p}\\times ${AB}=${p * AB}$ だから，$AC=${ac}$（cm）`, sp: 14, pts: 5 },
      ] };
  } });

/* ---- 入試：角の二等分線と外接円 ---- */
T({ id: 'enshu_ex_bisect', kind: 'block', unit: 'enshu', name: '角の二等分線と外接円（相似と長さ）', level: 4, kw: '入試 角の二等分線 外接円 円周角 相似 証明 長さ',
  gen(r) {
    const o = tryUntil(() => ({ c: r.int(3, 9), b: r.int(4, 10), d: r.int(2, 8) }), (z) => z.b !== z.c && (z.b * z.c) % z.d === 0 && z.d < (2 * z.b * z.c) / (z.b + z.c) - 0.4 && z.d > Math.min(z.b, z.c) * 0.55 && (z.b * z.c) / z.d - z.d >= 1 && cAngOK(cTriSides((z.b + z.c) * Math.sqrt(1 - (z.d * z.d) / (z.b * z.c)), z.b, z.c), 28));
    const { b, c, d } = o, a = (b + c) * Math.sqrt(1 - (d * d) / (b * c)), [A, B, C] = cTriSides(a, b, c), D = G2.lerp(B, C, c / (b + c));
    /* 外接円の中心と，直線 AD と円のもう 1 つの交点 E */
    const mAB = G2.mid(A, B), mBC = G2.mid(B, C), O = G2.inter(mAB, G2.add(mAB, [-(B[1] - A[1]), B[0] - A[0]]), mBC, G2.add(mBC, [0, 1])), Rr = G2.dist(O, A), u = G2.sub(D, A), L = G2.len(u), un = G2.mul(u, 1 / L), w = G2.sub(A, O), t = -2 * (w[0] * un[0] + w[1] * un[1]), E = G2.add(A, G2.mul(un, t));
    const k = 6 / (2 * Rr), M = cMap({ A, B, C, D, E, O }, (v2) => G2.mul(v2, k)), cc = cCen([M.A, M.B, M.C]), ae = F(b * c, d);
    const objs = [DK.circ(M.O, Rr * k, { w: 1.6 }), DK.poly([M.A, M.B, M.C], [], 'none', { w: 1.5 }), DK.seg(M.A, M.E, { w: 1.4 }), DK.seg(M.B, M.E, { w: 1.3 }), cOnPt(M.A, 'A', M.O), cOnPt(M.B, 'B', M.O), cOnPt(M.C, 'C', M.O), cOnPt(M.E, 'E', M.O), cPtG(M.D, 'D', [M.A, M.B, M.C, M.E]),
      cAng(M.A, M.B, M.D, '●', 0.9), cAng(M.A, M.D, M.C, '●', 1.1)];
    return { instr: `右の図のように，△ABC の 3 つの頂点を通る円があります。$\\angle A$ の二等分線と辺 BC の交点を D，円との交点を E とします。AB＝${c} cm，AC＝${b} cm，AD＝${d} cm です。`, fig: exFit(objs, [], 0.7, 240),
      items: [
        { q: '△ABE∽△ADC であることを証明しなさい。', a: '△ABE と △ADC において，仮定から，∠BAE＝∠DAC　…①。弧 AB に対する円周角だから，∠AEB＝∠ACD　…②。①，②より，2 組の角がそれぞれ等しいから，△ABE∽△ADC', sp: 22, pts: 8 },
        { q: '線分 AE の長さを求めなさい。', a: `AB：AD＝AE：AC より，${c}：${d}＝AE：${b} だから，$AE=${tx(ae)}$（cm）`, sp: 12, pts: 5 },
        { q: '線分 DE の長さを求めなさい。', a: `$DE=AE-AD=${tx(ae)}-${d}=${tx(ae.sub(d))}$（cm）`, sp: 8, pts: 4 },
      ] };
  } });

