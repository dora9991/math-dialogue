/* ================================================================
   中1　平面図形 — 追加の問題（基本・応用・入試）
   すべて自作。図は座標から実際の長さ・角度どおりに作り，答えは図を測り直すか，
   別の計算（数値計算・全数調べ）で検算する（合わなければ例外 → 作り直し）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('heimen_composite', [3, 2]);        // 面積はおうぎ形と正方形の組み合わせ，周は弧をたすだけ
  setLvs('heimen_move', [1, 2, 2]);          // 平行移動の座標 → 対称移動 → 回転移動
  setLvs('heimen_petals', [3, 2]);
  setLvs('heimen_roll', [3, 3]);
  setLvs('heimen_tangent_angle', [2, 2]);
  setLvs('heimen_track', [2, 2]);
  setLvs('heimen_ex_semi_rot', [4, 3]);      // 面積は「半円が打ち消し合う」発想が要る。周は弧の和
  setLvs('heimen_ex_sector_roll', [4, 4]);
  setLvs('heimen_ex_rect_roll', [3, 4]);
  setLvs('heimen_ex_circle_sq', [3, 4, 3]);  // 小問の数が 2・3 で変わる（テストには使わない）
  setLvs('heimen_ex_two_reflect', [2, 2, 3]);
  setLvs('heimen_ex_fold', [3, 3]);
  setLvs('heimen_ex_rot_center', [4, 2]);
  setLvs('heimen_ex_swept', [4, 4]);
  setLvs('heimen_ex_string', [3, 4, 3]);     // 小問の数が 2・3 で変わる（テストには使わない）
  setLvs('heimen_ex_nested', [3, 3, 4]);
  setLvs('heimen_ex_lune', [4, 2]);

  const QI = '次の問いに答えなさい。';
  const QP = '次の問いに答えなさい。円周率は $\\pi$ とします。';
  const QC = '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。';
  const rd = (d) => (d * Math.PI) / 180;
  const PR = (c, r, d) => [c[0] + r * Math.cos(rd(d)), c[1] + r * Math.sin(rd(d))];
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6)) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  const dec = (v) => decStr(F(Math.round(v * 2), 2));
  const pTx = (f) => { f = F(f); return f.eq(1) ? '\\pi' : tx(f) + '\\pi'; };
  /* 点 p から直線 ab までの距離 */
  const dLine = (p, a, b) => G2.dist(p, G2.foot(p, a, b));
  /* 直線 a→b を両方向に e だけのばした線分 */
  const ext = (a, b, e0, e1) => { const u = G2.mul(G2.sub(b, a), 1 / G2.dist(a, b)); return [G2.sub(a, G2.mul(u, e0)), G2.add(b, G2.mul(u, e1))]; };

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 直線・線分・半直線 ---- */
  T({ id: 'heimen_x_line_kinds', unit: 'heimen', sub: 'yogo', level: 1, name: '直線・線分・半直線（図から選ぶ）', kw: '直線 線分 半直線 用語 区別 端', instr: QI, grid: 1, sp: 6, pts: 4, aw: 60,
    gen(r) {
      /* [名前, [A の側にのびるか, B の側にのびるか]] */
      const K = [['直線 AB', [1, 1], '両方向にかぎりなくのびる'], ['線分 AB', [0, 0], '両端が A，B'], ['半直線 AB', [0, 1], 'A を端として B の方へかぎりなくのびる'], ['半直線 BA', [1, 0], 'B を端として A の方へかぎりなくのびる']];
      const LET = ['ア', 'イ', 'ウ', 'エ'], ord = r.shuffle([0, 1, 2, 3]), ask = r.sample([0, 1, 2, 3], 2);
      const objs = [], xa = 3.2, xb = 6.2, xl = 1.3, xr = 8.9, seen = [];
      ord.forEach((k, i) => {
        const y = 6.5 - 1.8 * i, L = K[k][1][0] ? xl : xa, R = K[k][1][1] ? xr : xb;
        seen.push([L < xa, R > xb]);
        objs.push(DK.txt([0.45, y], LET[i], { sz: 16 }), DK.seg([L, y], [R, y], { w: 1.8 }), DK.pt([xa, y], 'A', 'n', { dot: true }), DK.pt([xb, y], 'B', 'n', { dot: true }));
      });
      const pos = ask.map((k) => ord.indexOf(k));
      ask.forEach((k, j) => { const s = seen[pos[j]]; if (+s[0] !== K[k][1][0] || +s[1] !== K[k][1][1]) throw new Error('検算NG 線の種類'); });
      return { q: `右の図のア〜エのうち，${K[ask[0]][0]}，${K[ask[1]][0]} を表しているものを，それぞれ記号で答えなさい。`,
        a: `${K[ask[0]][0]}：${LET[pos[0]]}，${K[ask[1]][0]}：${LET[pos[1]]}（${K[ask[0]][0]} は，${K[ask[0]][2]}。${K[ask[1]][0]} は，${K[ask[1]][2]}）`,
        fig: DK.fig(9.6, 7.3, 22, objs) };
    } });

  /* ---- 点と直線の距離・平行な 2 直線の距離 ---- */
  const PYT = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [8, 6, 10], [6, 8, 10]];
  const legs = (h) => {
    const o = [];
    PYT.forEach(([a, b, c]) => { const k = h / a, dx = k * b, hy = k * c; if (Number.isInteger(dx * 2) && Number.isInteger(hy * 2) && dx >= 0.3 * h && dx <= 1.5 * h && !o.some((z) => z[0] === dx)) o.push([dx, hy]); });
    return o;
  };
  const DIST_H = [3, 4, 5, 6, 8, 9, 10, 12].filter((h) => legs(h).length >= 2);
  T({ id: 'heimen_x_distance', unit: 'heimen', sub: 'yogo', level: 1, name: '点と直線の距離・平行な 2 直線の距離', kw: '距離 点と直線 垂線 平行線 平行な2直線 最短', instr: QI, grid: 1, sp: 6, pts: 4,
    gen(r) {
      const h = r.pick(DIST_H), [p1, p2] = r.sample(legs(h), 2), s = 3.2 / h, par = r.chance(0.5);
      const H = [p2[0] * s + 0.8, 0.8];
      if (!par) {
        const P = [H[0], H[1] + h * s], A = [H[0] + p1[0] * s, H[1]], B = [H[0] - p2[0] * s, H[1]];
        ck(G2.dist(P, A) / s, p1[1], 'PA'); ck(G2.dist(P, B) / s, p2[1], 'PB'); ck(dLine(P, A, B) / s, h, 'PH');
        /* 垂線 PH の長さは，すきまの広い側に，線から離して横に書く（1 目もりの px を見積もって文字の半分の幅だけずらす） */
        const W = A[0] - B[0] + 2.0 + 1.2, uE = Math.min(28, Math.floor(190 / Math.max(W, (h * s + 1.2) * 1.15))), wide = p2[0] > p1[0] ? -1 : 1;
        const objs = [DK.seg([B[0] - 0.9, H[1]], [A[0] + 1.1, H[1]], { w: 1.8 }), DK.txt([A[0] + 1.5, H[1]], 'ℓ', { sz: 16 }),
          DK.seg(P, A), DK.seg(P, B), DK.seg(P, H), DK.ra(H, P, wide < 0 ? A : B), DK.pt(P, 'P', 'n', { dot: true }), DK.pt(A, 'A', 's'), DK.pt(B, 'B', 's'), DK.pt(H, 'H', 's'),
          DK.dimAway(P, A, `${dec(p1[1])} cm`, B, 0.6), DK.dimAway(B, P, `${dec(p2[1])} cm`, A, 0.6), DK.txt([H[0] + wide * (0.1 + 18 / uE), H[1] + h * s * 0.2], `${dec(h)} cm`, { sz: 12 })];
        return { q: '右の図で，点 P と直線 ℓ との距離は何 cm ですか。',
          a: `${dec(h)} cm（PH⊥ℓ だから，垂線 PH の長さが点 P と直線 ℓ との距離）`, fig: exFit(objs, [], 0.6, 190) };
      }
      /* 平行な 2 直線 ℓ（下），m（上）。C は m 上，D は ℓ 上で CD⊥ℓ */
      /* 3 本の線分は別々の点で ℓ，m と交わる：AB（右下がり），CD（垂直），EF（右下がり） */
      const y0 = 0.8, y1 = y0 + h * s, xA = 0.8, xB = xA + p2[0] * s, xC = xB + 1.8, xE = xC + 1.6, xF = xE + p1[0] * s, x0 = xA - 1.2, x1 = xF + 1.0;
      const uE = Math.min(28, Math.floor(220 / Math.max(x1 - x0 + 2.4, (h * s + 1.2) * 1.15)));
      const A = [xA, y1], B = [xB, y0], C = [xC, y1], D = [xC, y0], E = [xE, y1], Fp = [xF, y0];
      ck(G2.dist(A, B) / s, p2[1], 'AB'); ck(G2.dist(E, Fp) / s, p1[1], 'EF'); ck(dLine(C, [x0, y0], [x1, y0]) / s, h, 'CD');
      const objs = [DK.seg([x0, y0], [x1, y0], { w: 1.8 }), DK.seg([x0, y1], [x1, y1], { w: 1.8 }), DK.txt([x0 - 0.45, y0], 'ℓ', { sz: 16 }), DK.txt([x0 - 0.45, y1], 'm', { sz: 16 }),
        DK.seg(A, B), DK.seg(C, D), DK.ra(D, C, [x1, y0]), DK.seg(E, Fp),
        DK.pt(A, 'A', 'n'), DK.pt(B, 'B', 's'), DK.pt(C, 'C', 'n'), DK.pt(D, 'D', 's'), DK.pt(E, 'E', 'n'), DK.pt(Fp, 'F', 's'),
        DK.dimAway(A, B, `${dec(p2[1])} cm`, C, 0.5), DK.dimAway(E, Fp, `${dec(p1[1])} cm`, C, 0.5), DK.txt([xC - (0.15 + 20 / uE), y0 + h * s * 0.5], `${dec(h)} cm`, { sz: 12 })];
      return { q: '右の図で，直線 ℓ と直線 m は平行です。ℓ と m の距離は何 cm ですか。',
        a: `${dec(h)} cm（ℓ と m の両方に垂直な線分 CD の長さが，平行な 2 直線の距離）`, fig: exFit(objs, [], 0.6, 220) };
    } });

  /* ---- 角の表し方（∠ と 3 つの文字） ---- */
  T({ id: 'heimen_x_angle_name', unit: 'heimen', sub: 'yogo', level: 1, name: '角を記号 ∠ と 3 つの文字で表す', kw: '角 記号 ∠ 表し方 3文字 四角形 対角線', instr: QI, grid: 1, sp: 6, pts: 4, aw: 60,
    gen(r) {
      const j = () => (r() - 0.5) * 1.0;
      const M = { A: [0.8 + j(), 0.8 + j()], B: [7.2 + j(), 0.6 + j()], C: [8.0 + j(), 5.2 + j()], D: [1.8 + j(), 5.4 + j()] };
      const ac = r.chance(0.5), N = ['A', 'B', 'C', 'D'];
      for (let i = 0; i < 4; i++) { const v = N[i], a = N[(i + 3) % 4], b = N[(i + 1) % 4]; if (G2.ang(M[v], M[a], M[b]) < 60 || G2.ang(M[v], M[a], M[b]) > 125) throw new Error('形'); }
      /* 対角線 AC なら A，C の角が 2 つに分かれる。[頂点, 一方, 他方] */
      const cand = ac ? [['A', 'B', 'C'], ['A', 'C', 'D'], ['C', 'A', 'B'], ['C', 'A', 'D'], ['B', 'A', 'C'], ['D', 'A', 'C']]
        : [['B', 'A', 'D'], ['B', 'D', 'C'], ['D', 'B', 'A'], ['D', 'B', 'C'], ['A', 'B', 'D'], ['C', 'B', 'D']];
      const pick = tryUntil(() => r.sample(cand, 2), (p) => p[0][0] === (ac ? 'A' : 'B') || p[0][0] === (ac ? 'C' : 'D'));
      const SEG = ['AB', 'BC', 'CD', 'DA', ac ? 'AC' : 'BD'], has = (x, y) => SEG.includes(x + y) || SEG.includes(y + x);
      pick.forEach(([v, a, b]) => { if (!has(v, a) || !has(v, b)) throw new Error('検算NG 角の辺'); if (G2.ang(M[v], M[a], M[b]) < 22) throw new Error('角が小さい'); });
      const MK = ['●', '○'];
      const objs = [DK.poly(N.map((k) => M[k]), N, 'none', { w: 1.7 }), DK.seg(M[ac ? 'A' : 'B'], M[ac ? 'C' : 'D'], { w: 1.4 })];
      pick.forEach(([v, a, b], i) => objs.push(DK.ang(M[v], M[a], M[b], MK[i], { r: pick[0][0] === pick[1][0] ? 1.25 : 1.0 })));
      const nm = ([v, a, b]) => `∠${a}${v}${b}（∠${b}${v}${a} でもよい）`;
      return { q: '右の図の四角形 ABCD で，●，○ の印をつけた角を，それぞれ記号 ∠ と 3 つの文字を使って表しなさい。',
        a: `●：${nm(pick[0])}，○：${nm(pick[1])}`, fig: exFit(objs, [], 0.6, 165) };
    } });

  /* ---- 円の接線と半径（1 本の接線） ---- */
  T({ id: 'heimen_x_tangent_basic', unit: 'heimen', sub: 'en', level: 1, name: '円の接線と半径がつくる角', kw: '接線 接点 半径 垂直 90° 角度 三角形', instr: QI, grid: 1, sp: 10, pts: 4,
    gen(r) {
      const a = r.pick([25, 28, 32, 35, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 55, 58, 60, 62, 65]), give0 = r.chance(0.5), base = r.int(0, 359), sgn = r.sign();
      const O = [0, 0], R = 2.3, A = PR(O, R, base), P = PR(O, R / Math.cos(rd(a)), base + sgn * a);
      ck(G2.ang(A, O, P), 90, '∠OAP'); ck(G2.ang(O, A, P), a, '∠AOP'); ck(G2.ang(P, A, O), 90 - a, '∠APO');
      const [T0, T1] = ext(P, A, 0.6, 1.6);
      const objs = [DK.circ(O, R, { w: 1.7 }), DK.seg(T0, T1, { w: 1.6 }), DK.seg(O, A), DK.seg(O, P), DK.pt(O, 'O', cPos(O, [A, P])), DK.pt(A, 'A', cPos(A, [O, P, T1])), DK.pt(P, 'P', cPos(P, [O, A]))];
      if (give0) {
        objs.push(DK.ang(O, A, P, `${a}°`, { r: 0.75 }));
        return { q: `右の図で，直線 PA は点 A で円 O に接しています。$\\angle AOP=${a}°$ のとき，$\\angle APO$ の大きさを求めなさい。`,
          a: `接線は接点を通る半径に垂直だから $\\angle OAP=90°$。$\\angle APO=180°-90°-${a}°=${90 - a}°$`, fig: exFit(objs, [], 0.7, 150) };
      }
      objs.push(DK.ang(P, A, O, `${90 - a}°`, { r: 0.9 }));
      return { q: `右の図で，直線 PA は点 A で円 O に接しています。$\\angle APO=${90 - a}°$ のとき，$\\angle AOP$ の大きさを求めなさい。`,
        a: `接線は接点を通る半径に垂直だから $\\angle OAP=90°$。$\\angle AOP=180°-90°-${90 - a}°=${a}°$`, fig: exFit(objs, [], 0.7, 150) };
    } });

  /* ---- 中心角と弧の長さ・面積は比例する ---- */
  T({ id: 'heimen_x_arc_angle', unit: 'heimen', sub: 'en', level: 1, name: '1 つの円で中心角と弧の長さ・面積は比例する', kw: '中心角 弧 比例 おうぎ形 面積 同じ円', instr: QI, grid: 1, sp: 10, pts: 4,
    gen(r) {
      const o = tryUntil(() => {
        const a = r.pick([20, 30, 36, 40, 45, 50, 60, 72, 80, 90]), b = a * r.pick([1.5, 2, 2.5, 3, 4]), L = r.int(2, 12);
        return { a, b, L, M: F(L * b, a) };
      }, (z) => Number.isInteger(z.b) && z.b <= 180 && z.M.isInt && z.M.n <= 60 && z.b % 5 === 0);
      const { a, b, L } = o, M = o.M.n, mode = r.pick(['arc', 'area', 'inv']);
      chkEq(F(M, L), F(b, a), '比例');
      const t0 = r.int(0, 359), g = Math.max(25, (360 - a - b) / 2), t1 = t0 + a + g, O = [0, 0], R = 2.6;
      const A = PR(O, R, t0 + a), B = PR(O, R, t0), C = PR(O, R, t1 + b), D = PR(O, R, t1);
      ck(G2.ang(O, A, B), a, '∠AOB'); if (Math.abs((b > 180 ? 360 - G2.ang(O, C, D) : G2.ang(O, C, D)) - b) > 1e-3) throw new Error('検算NG ∠COD');
      const objs = [DK.circ(O, R, { w: 1.6 }), DK.sect(O, R, t0, t0 + a, { fill: 'soft' }), DK.sect(O, R, t1, t1 + b, { fill: 'soft' }),
        DK.pt(O, 'O', 'auto', { dot: true }), DK.pt(A, 'A', 'auto'), DK.pt(B, 'B', 'auto'), DK.pt(C, 'C', 'auto'), DK.pt(D, 'D', 'auto'),
        DK.txt(PR(O, 0.95, t0 + a / 2), `${a}°`, { sz: 12 })];
      if (mode !== 'inv') objs.push(DK.txt(PR(O, b > 180 ? 0.7 : 0.95, t1 + b / 2), `${b}°`, { sz: 12 }));
      const fig = exFit(objs, [], 0.7, 150);
      if (mode === 'arc') return { q: `右の図の円 O で，$\\angle AOB=${a}°$，$\\angle COD=${b}°$ です。弧 AB の長さが ${L} cm のとき，弧 CD の長さを求めなさい。`,
        a: `1 つの円では，弧の長さは中心角に比例する。中心角が $${b}\\div ${a}=${tx(F(b, a))}$（倍）だから，$${L}\\times ${tx(F(b, a))}=${M}$（cm）`, fig };
      if (mode === 'area') return { q: `右の図の円 O で，$\\angle AOB=${a}°$，$\\angle COD=${b}°$ です。おうぎ形 OAB の面積が ${L} cm² のとき，おうぎ形 OCD の面積を求めなさい。`,
        a: `1 つの円では，おうぎ形の面積は中心角に比例する。中心角が $${b}\\div ${a}=${tx(F(b, a))}$（倍）だから，$${L}\\times ${tx(F(b, a))}=${M}$（cm²）`, fig };
      return { q: `右の図の円 O で，$\\angle AOB=${a}°$ です。弧 AB の長さが ${L} cm，弧 CD の長さが ${M} cm のとき，$\\angle COD$ の大きさを求めなさい。`,
        a: `1 つの円では，中心角は弧の長さに比例する。弧の長さが $${M}\\div ${L}=${tx(F(M, L))}$（倍）だから，$${a}°\\times ${tx(F(M, L))}=${b}°$`, fig };
    } });

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 回転移動と角（回転させた点が辺の延長上にくる） ---- */
  T({ id: 'heimen_x_rot_angle', unit: 'heimen', sub: 'idou', level: 3, name: '回転移動で点が辺の延長上にくるときの角', kw: '回転移動 回転の角 角度 延長 一直線 180°', instr: QI, grid: 1, sp: 20, pts: 6, aw: 60,
    gen(r) {
      const c = r.pick([32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 62, 64, 66, 68]), th = 180 - c, cw = r.chance(0.5), swap = r.chance(0.5);
      /* 基本の配置（時計回り）：C を原点，P は 180° の向き，Q は (180−c)° の向き。Q を th だけ時計回りに回すと 0° の向き（P の延長上）にくる */
      const CP = 3.6 + r() * 0.6, CQ = CP * (0.85 + r() * 0.35), fx = (p) => (cw ? p : [-p[0], p[1]]);
      const C = [0, 0], P = fx(PR(C, CP, 180)), Q = fx(PR(C, CQ, 180 - c));
      const rot = (p) => G2.rot(p, C, cw ? -th : th), P2 = rot(P), Q2 = rot(Q);
      ck(G2.ang(C, Q, Q2), th, '回転角'); ck(Math.abs(Q2[1]), 0, '延長上'); ck(Q2[0] * P[0] < 0 ? 1 : 0, 1, '反対側'); ck(G2.ang(C, Q, P2), 180 - 2 * c, '∠QCP′');
      /* swap なし：P＝B，Q＝A（A′ が BC の延長上）。swap あり：P＝A，Q＝B（B′ が AC の延長上） */
      const nP = swap ? 'A' : 'B', nQ = swap ? 'B' : 'A';
      const M = { C, [nP]: P, [nQ]: Q, [nP + '′']: P2, [nQ + '′']: Q2 };
      const tri = ['A', 'B', 'C'], tri2 = ['A′', 'B′', 'C'];
      const objs = [DK.poly(tri.map((k) => M[k]), [], 'soft', { w: 1.7 }), DK.poly(tri2.map((k) => M[k]), [], 'none', { w: 1.7 }),
        cPtG(M.A, 'A', [M.B, C]), cPtG(M.B, 'B', [M.A, C]), DK.pt(C, 'C', 's'), cPtG(M['A′'], 'A′', [M['B′'], C]), cPtG(M['B′'], 'B′', [M['A′'], C]),
        DK.ang(C, P, Q, `${c}°`, { r: 0.8 })];
      const dirw = cw ? '時計回り' : '反時計回り', on = swap ? 'AC' : 'BC', mv = nQ + '′';
      return { q: `右の図のように，△ABC を，点 C を中心として${dirw}に回転移動させて △A′B′C をつくったところ，辺 ${on} を点 C の側へのばした直線上に，点 ${mv} がきました。$\\angle ACB=${c}°$ のとき，次の角の大きさを求めなさい。\n(ア) 回転させた角度　　(イ) $\\angle ${nQ}C${nP}′$`,
        a: `(ア) ${mv} は ${on} の延長上にあるから $\\angle ${nQ}C${mv}=180°-${c}°=${th}°$。回転させた角度は $\\angle ${nQ}C${mv}$ に等しいから ${th}°　(イ) $\\angle ${nP}C${nP}′$ も回転させた角度 ${th}° に等しいから，$\\angle ${nQ}C${nP}′=${th}°-${c}°=${180 - 2 * c}°$`,
        fig: exFit(objs, [], 0.7, 190) };
    } });

  /* ---- 作図：2 つの直線に接する円・点を通り直線に接する円 ---- */
  T({ id: 'heimen_x_tangent_circle', unit: 'heimen', sub: 'sakuzu', level: 3, name: '作図の応用（2 辺に接する円・点を通り直線に接する円）', kw: '作図 円 接する 接線 角の二等分線 垂線 垂直二等分線 中心', instr: QC, grid: 1, sp: 0, pts: 7,
    gen(r) {
      const kind = r.pick(['angle', 'tri', 'line']);
      if (kind === 'angle') {
        const phi = r.pick([50, 56, 60, 64, 70, 76, 80]), tl = r.int(-8, 8), O = [0, 0], d = 4.6 + r() * 0.8;
        const X = PR(O, 9.6, tl), Y = PR(O, 8.2, tl + phi), P = PR(O, d, tl), rad = d * Math.tan(rd(phi / 2)), Q = G2.add(P, G2.mul(G2.dir(tl + 90), rad));
        ck(dLine(Q, O, X), rad, 'OX'); ck(dLine(Q, O, Y), rad, 'OY'); ck(G2.ang(O, X, Q) * 2, phi, '二等分線');
        const [b0, b1] = ext(O, Q, 0, 1.6), [p0, p1] = ext(P, Q, 0.9, 1.4);
        const objs = [DK.seg(O, X, { w: 1.7 }), DK.seg(O, Y, { w: 1.7 }), DK.pt(O, 'O', 'sw'), DK.pt(X, 'X', 's'), DK.pt(Y, 'Y', 'w'), DK.pt(P, 'P', 's', { dot: true }),
          DK.ans(DK.seg(b0, b1)), DK.ans(DK.seg(p0, p1)), DK.ans(DK.circ(Q, rad)), DK.ans(DK.pt(Q, 'Q', 'e', { dot: true })), DK.ans(DK.ra(P, X, Q))];
        return { q: '右の図で，半直線 OX 上の点 P で OX に接し，半直線 OY にも接する円を作図しなさい。',
          a: '（図の赤い線）$\\angle XOY$ の二等分線と，点 P を通る OX の垂線をひき，その交点を Q とする。Q を中心として，半径 QP の円をかく。（2 辺 OX，OY から等しい距離にある点は角の二等分線上にあり，接点 P を通る半径は OX に垂直）',
          fig: exFit(objs, [], 0.6, 200) };
      }
      if (kind === 'tri') {
        const o = tryUntil(() => {
          const B = [0, 0], C = [8.6 + r() * 1.2, 0], A = [2.2 + r() * 3.6, 3.6 + r() * 1.4];
          const bA = G2.deg(A, B), cA = G2.deg(A, C), mid = (bA + cA) / 2 + (Math.abs(bA - cA) > 180 ? 180 : 0);
          const Q = G2.inter(A, G2.add(A, G2.dir(mid)), B, C);
          return { A, B, C, Q, rad: dLine(Q, A, B) };
        }, (z) => z.rad <= 3.0 && z.Q[0] > 0.5 && z.Q[0] < z.C[0] - 0.5 && [0, 1, 2].every((i) => { const T3 = [z.A, z.B, z.C]; return G2.ang(T3[i], T3[(i + 1) % 3], T3[(i + 2) % 3]) > 38; }), 3000);
        const { A, B, C, Q, rad } = o, Hf = G2.foot(Q, A, B);
        ck(dLine(Q, A, C), rad, 'AC'); ck(Q[1], 0, 'BC 上');
        const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.7 }), DK.ans(DK.seg(A, Q)), DK.ans(DK.seg(Q, Hf, { dash: true })), DK.ans(DK.ra(Hf, A, Q)),
          DK.ans(DK.circ(Q, rad)), DK.ans(DK.pt(Q, 'Q', 's', { dot: true })), DK.ans(DK.pt(Hf, 'H', 'nw'))];
        return { q: '右の図の △ABC で，辺 BC 上に中心があり，辺 AB，AC に接する円を作図しなさい。',
          a: '（図の赤い線）$\\angle BAC$ の二等分線をひき，辺 BC との交点を Q とする。Q から辺 AB に垂線をひき，AB との交点を H とする。Q を中心として，半径 QH の円をかく。（角の二等分線上の点は，2 辺 AB，AC から等しい距離にある）',
          fig: exFit(objs, [], 0.6, 200) };
      }
      const P = [4.2 + r() * 1.2, 0];
      /* 中心 Q＝(P[0], k)，QA＝QP＝k */
      const A = tryUntil(() => [P[0] + r.sign() * (1.8 + r() * 1.4), 2.4 + r() * 1.8], (z) => ((z[0] - P[0]) ** 2 + z[1] ** 2) / (2 * z[1]) <= 3.0, 3000);
      const dx = A[0] - P[0], k = (dx * dx + A[1] * A[1]) / (2 * A[1]), Q = [P[0], k], M = G2.mid(A, P);
      ck(G2.dist(Q, A), k, 'QA');
      const [m0, m1] = ext(M, Q, 1.2, 1.2), [v0, v1] = [[P[0], -0.8], [P[0], 2 * k + 0.6]];
      const objs = [DK.seg([-0.4, 0], [10, 0], { w: 1.7 }), DK.txt([9.8, 0.4], 'ℓ', { sz: 16 }), DK.pt(P, 'P', 's', { dot: true }), DK.pt(A, 'A', 'n', { dot: true }),
        DK.ans(DK.seg(v0, v1)), DK.ans(DK.seg(m0, m1)), DK.ans(DK.seg(A, P, { dash: true })), DK.ans(DK.circ(Q, k)), DK.ans(DK.pt(Q, 'Q', 'e', { dot: true }))];
      return { q: '右の図で，直線 ℓ 上の点 P で ℓ に接し，点 A を通る円を作図しなさい。',
        a: '（図の赤い線）点 P を通る ℓ の垂線と，線分 AP の垂直二等分線をひき，その交点を Q とする。Q を中心として，半径 QP の円をかく。（接点 P を通る半径は ℓ に垂直。中心は 2 点 A，P から等しい距離にある）',
        fig: exFit(objs, [], 0.6, 200) };
    } });

  /* ---- 平行移動で三角形が通過した部分の面積（方眼） ---- */
  const hull = (pts) => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach((q) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  T({ id: 'heimen_x_slide_area', unit: 'heimen', sub: 'idou', level: 3, name: '平行移動で三角形が通過した部分の面積（方眼）', kw: '平行移動 通過 面積 方眼 平行四辺形 三角形', instr: QI, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const horiz = r.chance(0.6), d = r.int(2, horiz ? 5 : 4);
      const T3 = tryUntil(() => [[r.int(0, 4), r.int(0, 4)], [r.int(0, 4), r.int(0, 4)], [r.int(0, 4), r.int(0, 4)]], (t) => {
        const S2 = Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]));
        const xs = t.map((q) => q[0]), ys = t.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        const angOK = [0, 1, 2].every((i) => G2.ang(t[i], t[(i + 1) % 3], t[(i + 2) % 3]) > 20);
        return S2 >= 6 && w >= 2 && h >= 2 && angOK && Math.min(...xs) === 0 && Math.min(...ys) === 0;
      }, 3000);
      const v = horiz ? [d, 0] : [0, d], T2 = T3.map((q) => G2.add(q, v));
      const S = F(Math.abs((T3[1][0] - T3[0][0]) * (T3[2][1] - T3[0][1]) - (T3[1][1] - T3[0][1]) * (T3[2][0] - T3[0][0])), 2);
      const span = horiz ? Math.max(...T3.map((q) => q[1])) : Math.max(...T3.map((q) => q[0]));
      const tot = S.add(d * span), Hl = hull(T3.concat(T2));
      chkEq(F(Math.round(G2.area(Hl) * 2), 2), tot, '通過した部分');
      const m = 1, sh = (q) => [q[0] + m, q[1] + m], W = (horiz ? 4 + d : 4) + 2 * m + 2, Hh = (horiz ? 4 : 4 + d) + 2 * m;
      const A0 = T3.map(sh), A1 = T2.map(sh), N = ['A', 'B', 'C'];
      const arr = horiz ? [[m + 4 + 0.6 - d + 1.4, Hh - 0.5], [m + 4 + 0.6 + 1.4, Hh - 0.5]] : [[W - 0.6, m], [W - 0.6, m + d]];
      if (!horiz) { arr[0] = [m + 5 + 0.5, m + 0.5]; arr[1] = [m + 5 + 0.5, m + 0.5 + d]; }
      const objs = [DK.poly(Hl.map(sh), [], 'hatch', { k: 'a', w: 0.01 }), DK.poly(A0, N, 'soft', { w: 1.8 }), DK.ans(DK.poly(A1, N.map((k) => k + '′'), 'none', { w: 1.5, dash: true })),
        DK.seg(arr[0], arr[1], { arrow: 'end', w: 1.8 })];
      const dirw = horiz ? '右' : '上';
      return { q: `右の図の △ABC を，矢印の向き（${dirw}）に ${d} cm 平行移動させます。このとき，△ABC が通過した部分の面積を求めなさい。ただし，方眼の 1 目もりを 1 cm とします。`,
        a: `通過した部分は，移動した △A′B′C′ と，△ABC の${horiz ? '左' : '下'}側の辺が動いてできる平行四辺形（底辺 ${d} cm，高さの合計 ${span} cm）に分けられる。△A′B′C′ の面積は △ABC と同じ ${decStr(S)} cm² だから，$${decStr(S)}+${d}\\times ${span}=${decStr(tot)}$（cm²）`,
        fig: DK.fig(W, Hh, Math.min(17, Math.floor(200 / Math.max(W, Hh))), objs, { grid: true }) };
    } });

  /* ================================================================
     入試（1 問で 5 点程度）
     ================================================================ */

  /* ---- 角の内部の点と，2 辺上の点を結ぶ三角形の周の最小 ---- */
  T({ id: 'heimen_x_ex_reflect_path', unit: 'heimen', sub: 'nyushi', level: 4, name: '角の内部の点から 2 辺を通ってもどる最短の道（対称移動 2 回）', kw: '入試 最短 対称移動 折れ線 角 二等辺三角形 正三角形 周の長さ', instr: QI, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const lenQ = r.chance(0.4), th = lenQ ? 30 : r.pick([20, 25, 35, 36, 40, 50, 55, 70, 75]), a = r.int(3, 12), tl = r.int(-6, 6);
      const O = [0, 0], s = 5.2, P = PR(O, s, tl + th * (0.38 + r() * 0.24)), X = PR(O, 9.4, tl), Y = PR(O, 8.4, tl + th);
      const P1 = G2.refl(P, O, X), P2 = G2.refl(P, O, Y), Q = G2.inter(P1, P2, O, X), R = G2.inter(P1, P2, O, Y);
      if (!(G2.dist(O, Q) < 9 && G2.dist(O, R) < 8)) throw new Error('はみ出し');
      const per = G2.dist(P, Q) + G2.dist(Q, R) + G2.dist(R, P);
      ck(G2.ang(P, Q, R), 180 - 2 * th, '∠QPR'); if (lenQ) ck(per / s, 1, '周＝OP');
      /* 全数調べ（粗い格子）で，より短い道がないことを確かめる */
      for (let i = 1; i <= 60; i++) for (let j = 1; j <= 60; j++) {
        const q = PR(O, (9 * i) / 60, tl), rr = PR(O, (8 * j) / 60, tl + th);
        if (G2.dist(P, q) + G2.dist(q, rr) + G2.dist(rr, P) < per - 1e-9) throw new Error('検算NG 最短でない');
      }
      const objs = [DK.seg(O, X, { w: 1.7 }), DK.seg(O, Y, { w: 1.7 }), DK.pt(O, 'O', 'w'), DK.pt(X, 'X', 's'), DK.pt(Y, 'Y', 'n'), DK.pt(P, 'P', 'e', { dot: true }),
        DK.ang(O, X, Y, `${th}°`, { r: 1.1 }),
        DK.ans(DK.seg(P, P1, { dash: true })), DK.ans(DK.seg(P, P2, { dash: true })), DK.ans(DK.seg(P1, P2)), DK.ans(DK.poly([P, Q, R], [], 'none')),
        DK.ans(DK.pt(P1, 'P′', 's')), DK.ans(DK.pt(P2, 'P″', 'w')), DK.ans(DK.pt(Q, 'Q', 's')), DK.ans(DK.pt(R, 'R', 'nw'))];
      if (lenQ) objs.push(DK.seg(O, P, { dash: true, w: 1 }));
      const fig = exFit(objs, [], 0.7, 210);
      const head = `右の図のように，$\\angle XOY=${th}°$ の内部に点 P があります${lenQ ? `。OP＝${a} cm です` : ''}。半直線 OX 上に点 Q，半直線 OY 上に点 R をとり，PQ＋QR＋RP がもっとも短くなるようにします。`;
      const why = `P と OX，OY についてそれぞれ対称な点を P′，P″ とすると，PQ＝P′Q，PR＝P″R だから，PQ＋QR＋RP＝P′Q＋QR＋RP″。これがもっとも短くなるのは，Q，R が線分 P′P″ 上にあるときである。OP′＝OP＝OP″，$\\angle P′OP″=2\\angle XOY=${2 * th}°$。`;
      if (lenQ) return { q: head + 'このときの PQ＋QR＋RP の長さを求めなさい。',
        a: `${why}△OP′P″ は 2 辺が等しく，その間の角が 60° だから正三角形。よって PQ＋QR＋RP＝P′P″＝OP＝${a} cm`, fig };
      return { q: head + 'このとき，$\\angle QPR$ の大きさを求めなさい。',
        a: `${why}△OP′P″ は二等辺三角形だから $\\angle OP′P″=\\angle OP″P′=(180°-${2 * th}°)\\div 2=${90 - th}°$。対称だから $\\angle OPQ=\\angle OP′Q$，$\\angle OPR=\\angle OP″R$。よって $\\angle QPR=${90 - th}°\\times 2=${180 - 2 * th}°$`, fig };
    } });

  /* ---- 円が円のまわりを転がるときの回転数 ---- */
  T({ id: 'heimen_x_ex_coin', unit: 'heimen', sub: 'nyushi', level: 4, name: '円が円のまわりを転がる（中心が動く長さと回転数）', kw: '入試 円 転がる 回転数 中心 動いたあと 外側 内側', instr: QP, grid: 1, sp: 24, pts: 5, aw: 60,
    gen(r) {
      const out = r.chance(0.6), k = out ? r.int(1, 5) : r.int(2, 6), rr = r.pick([1, 2, 3, 4].filter((x) => x * k <= 18)), R = k * rr;
      const L = F(2 * (out ? R + rr : R - rr)), n = F(out ? R + rr : R - rr, rr);
      /* 別の数え方：円 O の周 2πR の上をすべらずに転がる分 R/r 回転と，円 P の中心が O のまわりを 1 周する分（外側 +1，内側 −1） */
      chkEq(F(R, rr).add(out ? 1 : -1), n, '回転数'); if (!n.isInt) throw new Error('回転数');
      /* 図全体の大きさがほぼ一定になるように，円 O の半径（目もり）を決める */
      const Rf = out ? 3 / (1 + 2 / k) : 3, rf = Rf / k, O = [0, 0], cP = [0, out ? Rf + rf : Rf - rf];
      const objs = [DK.circ(O, Rf, { w: 1.8 }), DK.pt(O, 'O', 'se', { dot: true }), DK.circ(cP, rf, { w: 1.6, fill: 'soft' }), DK.pt(cP, '', 'e', { dot: true }),
        DK.seg(cP, [cP[0], cP[1] + rf * 0.8], { arrow: 'end', w: 1.6 }), DK.txt([cP[0] + rf + 0.55, cP[1] - (out ? 0 : 0.4)], 'P', { sz: 15 }),
        DK.ans(DK.circ(O, out ? Rf + rf : Rf - rf, { dash: true }))];
      const tA = 50, aR = out ? Rf + 2 * rf + 0.4 : Rf + 0.4;
      objs.push(DK.arc(O, aR, 105, 105 + tA, { w: 1.2 }), DK.seg(PR(O, aR, 105 + tA - 3), PR(O, aR, 105 + tA), { arrow: 'end', w: 1.2 }));
      const where = out ? '外側' : '内側', cR = out ? R + rr : R - rr;
      return { q: `右の図のように，半径 ${R} cm の円 O の${where}に，半径 ${rr} cm の円 P が接しています。円 P が，円 O に接しながらすべらずに円 O の${where}を 1 周して，もとの位置にもどります。\n(ア) 円 P の中心が動いたあとにできる線の長さを求めなさい。\n(イ) 円 P は，自分の中心のまわりに何回転しますか。円 P にかいた矢印が，はじめと同じ向き（真上）に何回もどるかを答えなさい。`,
        a: `(ア) 円 P の中心は，O を中心とする半径 $${R}${out ? '+' : '-'}${rr}=${cR}$（cm）の円の周上を動くから，$2\\pi\\times ${cR}=${pTx(L)}$（cm）　(イ) すべらずに転がる円は，直線の上でも曲がった道でも，中心が自分の円周の長さ $${pTx(2 * rr)}$ cm だけ進むごとに 1 回転する（円 O の周の長さ $${pTx(2 * R)}$ cm でわるのではない）。よって $${pTx(L)}\\div ${pTx(2 * rr)}=${n.n}$（回転）。（円 O の周にそって転がる分の $${R}\\div ${rr}=${R / rr}$ 回転に，円 P が O のまわりを 1 周する分の 1 回転が${out ? '加わる' : '差し引かれる'}と考えてもよい）`,
        fig: exFit(objs, [], 0.6, 190) };
    } });

  /* ---- 正方形と四分円（正三角形を見つけて弧の中心角を出す） ---- */
  T({ id: 'heimen_x_ex_square_arcs', unit: 'heimen', sub: 'nyushi', level: 4, name: '正方形の中の四分円がつくる図形の周の長さ（正三角形を見つける）', kw: '入試 正方形 四分円 弧 正三角形 中心角 周の長さ 30°', instr: QP, grid: 1, sp: 24, pts: 5,
    gen(r) {
      const four = r.chance(0.5), a = r.pick([3, 4, 5, 6, 8, 9, 10, 12]), s = 5.4;
      const A = [0, 0], B = [s, 0], C = [s, s], D = [0, s];
      /* 円 A と円 B の交点（正方形の内側）を P とすると △ABP は正三角形 */
      const P = PR(A, s, 60);
      ck(G2.dist(B, P), s, 'BP'); ck(G2.ang(A, B, P), 60, '∠PAB');
      const objs = [];
      let ans, L, reg;
      if (four) {
        /* 4 つの円の交わり：円 A の弧のうち 30°〜60° の部分 など */
        const pcs = [[A, 30, 60], [B, 120, 150], [C, 210, 240], [D, 300, 330]];
        reg = []; pcs.forEach(([c, t0, t1]) => DK.arcPts(c, s, t0, t1, 12).forEach((q) => reg.push(q)));
        pcs.forEach(([c, t0]) => { [0, 1, 2, 3].forEach((i) => { const cc = [A, B, C, D][i]; if (cc !== c) { const dd = G2.dist(cc, PR(c, s, t0)); if (dd > s + 1e-9) throw new Error('検算NG 内側'); } }); });
        let per = 0; for (let i = 0; i < reg.length; i++) per += G2.dist(reg[i], reg[(i + 1) % reg.length]);
        L = F(2 * a, 3); if (Math.abs(per / s - L.v * Math.PI / a) > 0.01) throw new Error('検算NG 周');
        objs.push(DK.poly(reg, [], 'gray', { w: 0.01 }), DK.arc(A, s, 0, 90, { w: 1.3 }), DK.arc(B, s, 90, 180, { w: 1.3 }), DK.arc(C, s, 180, 270, { w: 1.3 }), DK.arc(D, s, 270, 360, { w: 1.3 }));
        ans = `円 A と円 B の交点を P とすると，AP＝AB＝BP（どれも半径で，正方形の 1 辺と等しい）だから △ABP は正三角形で $\\angle PAB=60°$。同じように，円 A と円 D の交点を S とすると $\\angle SAD=60°$ だから，色のついた部分の弧のうち A を中心とする弧の中心角は $60°+60°-90°=30°$。4 つの弧はどれも半径 ${a} cm，中心角 30° だから，$2\\pi\\times ${a}\\times \\frac{30}{360}\\times 4=${pTx(L)}$（cm）`;
      } else {
        reg = [D].concat(DK.arcPts(A, s, 90, 60, 12)).concat(DK.arcPts(B, s, 120, 90, 12)).concat([C]);
        const per = G2.dist(D, C) + (rd(30) * s) * 2;
        let per2 = 0; for (let i = 0; i < reg.length; i++) per2 += G2.dist(reg[i], reg[(i + 1) % reg.length]);
        if (Math.abs(per2 - per) > 0.02) throw new Error('検算NG 周');
        L = F(a, 3);
        objs.push(DK.poly(reg, [], 'gray', { w: 0.01 }), DK.arc(A, s, 0, 90, { w: 1.3 }), DK.arc(B, s, 90, 180, { w: 1.3 }), DK.pt(P, 'P', 's'));
        ans = `AP＝AB＝BP（どれも半径で，正方形の 1 辺と等しい）だから △ABP は正三角形で，$\\angle PAB=\\angle PBA=60°$。よって弧 DP，弧 PC の中心角はどちらも $90°-60°=30°$。周の長さは $${a}+2\\pi\\times ${a}\\times \\frac{30}{360}\\times 2=${a}+${pTx(L)}$（cm）`;
      }
      objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.8 }), DK.ans(DK.seg(A, P, { dash: true })), DK.ans(DK.seg(B, P, { dash: true })));
      const fig = exFit(objs, [], 0.6, 165);
      if (four) return { q: `右の図は，1 辺が ${a} cm の正方形 ABCD の 4 つの頂点を中心として，半径 ${a} cm の円の一部（四分円の弧）を正方形の内側にかいたものです。色のついた部分のまわりの長さを求めなさい。`, a: ans, fig };
      return { q: `右の図は，1 辺が ${a} cm の正方形 ABCD で，頂点 A，B をそれぞれ中心として，半径 ${a} cm の円の一部（四分円の弧）を正方形の内側にかいたものです。2 つの弧の交点を P とするとき，色のついた部分のまわりの長さを求めなさい。`, a: ans, fig };
    } });
})();
