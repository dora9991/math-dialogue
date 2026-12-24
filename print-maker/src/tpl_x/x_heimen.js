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
        a: `${K[ask[0]][0]}：${LET[pos[0]]}，${K[ask[1]][0]}：${LET[pos[1]]}`,
        e: `【考え方】線の両はしが，とまっているか，かぎりなくのびているかで見分ける。\n${K[ask[0]][0]}（${K[ask[0]][2]}）→ ${LET[pos[0]]}\n${K[ask[1]][0]}（${K[ask[1]][2]}）→ ${LET[pos[1]]}\nよって ${K[ask[0]][0]}：${LET[pos[0]]}，${K[ask[1]][0]}：${LET[pos[1]]}`,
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
          a: `${dec(h)} cm`,
          e: `【考え方】点と直線の距離は，点から直線にひいた垂線の長さである。\nPH⊥ℓ だから，垂線 PH の長さが，点 P と直線 ℓ との距離になる。\n【注意】PA，PB は ℓ に垂直ではないので，距離ではない。\nよって ${dec(h)} cm`, fig: exFit(objs, [], 0.6, 190) };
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
        a: `${dec(h)} cm`,
        e: `【考え方】平行な 2 直線の距離は，2 直線の両方に垂直な線分の長さである。\nCD は ℓ，m の両方に垂直だから，CD の長さが ℓ と m の距離になる。\n【注意】AB，EF は ℓ，m に垂直ではないので，距離ではない。\nよって ${dec(h)} cm`, fig: exFit(objs, [], 0.6, 220) };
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
        a: `●：${nm(pick[0])}，○：${nm(pick[1])}`,
        e: `【考え方】角は，頂点の文字をまん中にして，∠ のあとに 3 つの文字を書いて表す。\n●：頂点が ${pick[0][0]}，辺が ${pick[0][0]}${pick[0][1]} と ${pick[0][0]}${pick[0][2]} の角\n○：頂点が ${pick[1][0]}，辺が ${pick[1][0]}${pick[1][1]} と ${pick[1][0]}${pick[1][2]} の角\nよって ●：∠${pick[0][1]}${pick[0][0]}${pick[0][2]}，○：∠${pick[1][1]}${pick[1][0]}${pick[1][2]}`, fig: exFit(objs, [], 0.6, 165) };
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
          a: `$${90 - a}°$`,
          e: `【考え方】接線は接点を通る半径に垂直だから $\\angle OAP=90°$。△OAP の内角の和 $180°$ を使う。\n$\\angle APO=180°-90°-${a}°$\n$=${90 - a}°$`, fig: exFit(objs, [], 0.7, 150) };
      }
      objs.push(DK.ang(P, A, O, `${90 - a}°`, { r: 0.9 }));
      return { q: `右の図で，直線 PA は点 A で円 O に接しています。$\\angle APO=${90 - a}°$ のとき，$\\angle AOP$ の大きさを求めなさい。`,
        a: `$${a}°$`,
        e: `【考え方】接線は接点を通る半径に垂直だから $\\angle OAP=90°$。△OAP の内角の和 $180°$ を使う。\n$\\angle AOP=180°-90°-${90 - a}°$\n$=${a}°$`, fig: exFit(objs, [], 0.7, 150) };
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
        a: `${M} cm`,
        e: `【考え方】1 つの円では，弧の長さは中心角に比例する。\n中心角は ${a}° から ${b}° になるから，$${b}\\div ${a}=${tx(F(b, a))}$（倍）\n弧の長さも $${tx(F(b, a))}$ 倍だから $${L}\\times ${tx(F(b, a))}=${M}$\nよって ${M} cm`, fig };
      if (mode === 'area') return { q: `右の図の円 O で，$\\angle AOB=${a}°$，$\\angle COD=${b}°$ です。おうぎ形 OAB の面積が ${L} cm² のとき，おうぎ形 OCD の面積を求めなさい。`,
        a: `${M} cm²`,
        e: `【考え方】1 つの円では，おうぎ形の面積は中心角に比例する。\n中心角は ${a}° から ${b}° になるから，$${b}\\div ${a}=${tx(F(b, a))}$（倍）\n面積も $${tx(F(b, a))}$ 倍だから $${L}\\times ${tx(F(b, a))}=${M}$\nよって ${M} cm²`, fig };
      return { q: `右の図の円 O で，$\\angle AOB=${a}°$ です。弧 AB の長さが ${L} cm，弧 CD の長さが ${M} cm のとき，$\\angle COD$ の大きさを求めなさい。`,
        a: `${b}°`,
        e: `【考え方】1 つの円では，中心角は弧の長さに比例する。\n弧の長さは ${L} cm から ${M} cm になるから，$${M}\\div ${L}=${tx(F(M, L))}$（倍）\n中心角も $${tx(F(M, L))}$ 倍だから $${a}°\\times ${tx(F(M, L))}=${b}°$\nよって ${b}°`, fig };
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
        a: `(ア) ${th}°　(イ) ${180 - 2 * c}°`,
        e: `【考え方】回転させた角度は，対応する点 ${nQ}，${mv} と回転の中心 C を結んでできる角に等しい。${mv} が一直線上にくることを使う。\n(ア) ${mv} は ${on} を C の側へのばした直線上にあるから，$\\angle ${nQ}C${mv}=180°-${c}°=${th}°$\n回転させた角度は $\\angle ${nQ}C${mv}$ に等しいから ${th}°\n(イ) ${nP}′ も ${nP} を ${th}° 回転させた点だから $\\angle ${nP}C${nP}′=${th}°$\n$\\angle ${nQ}C${nP}′=\\angle ${nP}C${nP}′-\\angle ${nP}C${nQ}$\n$=${th}°-${c}°=${180 - 2 * c}°$`,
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
          e: '【考え方】円の中心は，OX，OY の両方から等しい距離にあるから，∠XOY の二等分線上にある。\nまた，OX に点 P で接するから，中心は，接点 P を通る半径の上，つまり P を通る OX の垂線上にもある。\nよって，2 本の線の交点を Q として，Q を中心に半径 QP の円をかく。',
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
          e: '【考え方】AB，AC の両方に接する円の中心は，2 辺から等しい距離にあるから，∠BAC の二等分線上にある。\n中心は辺 BC 上にもあるから，二等分線と BC の交点が中心 Q になる。\n半径は，Q から AB にひいた垂線 QH の長さ（接点を通る半径は接線に垂直）。よって，Q を中心に半径 QH の円をかく。',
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
        e: '【考え方】ℓ に点 P で接するから，中心は，接点 P を通る半径の上，つまり P を通る ℓ の垂線上にある。\n円は点 A も通るから，中心は A，P から等しい距離にあり，線分 AP の垂直二等分線上にもある。\nよって，2 本の線の交点を Q として，Q を中心に半径 QP の円をかく。',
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
        a: `${decStr(tot)} cm²`,
        e: `【考え方】通過した部分を，移動後の △A′B′C′ と，△ABC の辺が動いてできる平行四辺形に分けて考える。\n△A′B′C′ の面積は △ABC と同じで，方眼から ${decStr(S)} cm²\n△ABC の辺のうち移動の${horiz ? '左' : '下'}（うしろ）側にある 2 辺が動いて，平行四辺形が 2 つできる。底辺はどちらも移動した長さ ${d} cm\n2 つの高さの合計は，三角形が移動の向きと垂直な方向にもつ幅，つまり三角形の${horiz ? '縦' : '横'}の幅 ${span} cm だから $${d}\\times ${span}=${d * span}$（cm²）\nよって $${decStr(S)}+${d * span}=${decStr(tot)}$（cm²）`,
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
      const e1 = `【考え方】P を OX，OY について対称移動した点 P′，P″ を使って，折れ線 PQ＋QR＋RP を 1 本の線につなげる。\nPQ＝P′Q，PR＝P″R だから PQ＋QR＋RP＝P′Q＋QR＋RP″\nこれがもっとも短くなるのは，Q，R が線分 P′P″ 上にあるとき。\nOP′＝OP＝OP″ で，$\\angle P′OP″=2\\angle XOY=${2 * th}°$`;
      if (lenQ) return { q: head + 'このときの PQ＋QR＋RP の長さを求めなさい。',
        a: `${a} cm`,
        e: `${e1}\n△OP′P″ は 2 辺が等しく，その間の角が $60°$ だから正三角形。\nよって PQ＋QR＋RP＝P′P″＝OP＝${a} cm`, fig };
      return { q: head + 'このとき，$\\angle QPR$ の大きさを求めなさい。',
        a: `${180 - 2 * th}°`,
        e: `${e1}\n△OP′P″ は二等辺三角形だから $\\angle OP′P″=\\angle OP″P′=(180°-${2 * th}°)\\div 2=${90 - th}°$\nQ，R は線分 P′P″ 上にあり，対称だから $\\angle OPQ=\\angle OP′Q=${90 - th}°$，$\\angle OPR=\\angle OP″R=${90 - th}°$\nよって $\\angle QPR=${90 - th}°\\times 2=${180 - 2 * th}°$`, fig };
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
        a: `(ア) $${pTx(L)}$ cm　(イ) ${n.n} 回転`,
        e: `【考え方】円 P の中心は，O を中心とする円の周上を動く。回転数は，中心が動いた長さを，円 P の円周でわって求める。\n(ア) 中心が動く円の半径は $${R}${out ? '+' : '-'}${rr}=${cR}$（cm）だから $2\\pi\\times ${cR}=${pTx(L)}$（cm）\n(イ) すべらずに転がる円は，中心が自分の円周 $${pTx(2 * rr)}$ cm だけ進むごとに 1 回転する。\n$${pTx(L)}\\div ${pTx(2 * rr)}=${n.n}$（回転）\n【注意】円 O の周を円 P の周でわって $${R}\\div ${rr}=${R / rr}$ 回転としない。円 P が O のまわりを 1 周する分の 1 回転が，${out ? '加わる' : '差し引かれる'}。`,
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
      if (four) return { q: `右の図は，1 辺が ${a} cm の正方形 ABCD の 4 つの頂点を中心として，半径 ${a} cm の円の一部（四分円の弧）を正方形の内側にかいたものです。色のついた部分のまわりの長さを求めなさい。`, a: `$${pTx(L)}$ cm`,
        e: `【考え方】弧はすべて半径 ${a} cm だから，正三角形を見つけて，各弧の中心角を求める。\n円 A と円 B の正方形の内側の交点を P とすると，AP＝AB＝BP（どれも半径で，正方形の 1 辺と等しい）だから △ABP は正三角形で $\\angle PAB=60°$\n円 A と円 D の交点を S とすると同じように $\\angle SAD=60°$ だから，A を中心とする弧の中心角は $60°+60°-90°=30°$\n4 つの弧は，どれも半径 ${a} cm，中心角 $30°$ だから\n$2\\pi\\times ${a}\\times \\frac{30}{360}\\times 4=${pTx(L)}$（cm）`, fig };
      return { q: `右の図は，1 辺が ${a} cm の正方形 ABCD で，頂点 A，B をそれぞれ中心として，半径 ${a} cm の円の一部（四分円の弧）を正方形の内側にかいたものです。2 つの弧の交点を P とするとき，色のついた部分のまわりの長さを求めなさい。`, a: `$${a}+${pTx(L)}$ cm`,
        e: `【考え方】弧の中心角を求めるために，正三角形を見つける。\nAP＝AB＝BP（どれも半径で，正方形の 1 辺と等しい）だから △ABP は正三角形で，$\\angle PAB=\\angle PBA=60°$\n弧 DP，弧 PC の中心角は，どちらも $90°-60°=30°$\nまわりの長さは，辺 DC と 2 つの弧をたして $${a}+2\\pi\\times ${a}\\times \\frac{30}{360}\\times 2$\n$=${a}+${pTx(L)}$（cm）`, fig };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：用語・記号） ---- */
(() => {
  'use strict';
  const QI = '次の問いに答えなさい。';
  const LET = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
  const C2 = (n) => (n * (n - 1)) / 2;
  const ig = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const crs = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6)) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  /* 整数座標の点の集まりで，2 点を通る直線（ax+by+c=0 を約分して符号をそろえる）と，
     1 点を端としてほかの 1 点を通る半直線（端と向き）を，全部書き出して数える */
  const lineKey = (p, q) => {
    let a = q[1] - p[1], b = p[0] - q[0], c = -(a * p[0] + b * p[1]);
    const g = ig(ig(a, b), c); a /= g; b /= g; c /= g;
    if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }
    return `${a + 0},${b + 0},${c + 0}`;
  };
  const countLines = (P) => { const s = new Set(); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) s.add(lineKey(P[i], P[j])); return s.size; };
  const countRays = (P) => {
    const s = new Set();
    P.forEach((p, i) => P.forEach((q, j) => { if (i !== j) { const dx = q[0] - p[0], dy = q[1] - p[1], g = ig(dx, dy); s.add(`${p[0]},${p[1]}|${dx / g + 0},${dy / g + 0}`); } }));
    return s.size;
  };
  /* 直線 p + t·d を，長方形 [0,W]×[0,H] の中だけ切り取った線分 */
  const clip = (p, d, W, H) => {
    let t0 = -1e9, t1 = 1e9;
    [[0, W], [1, H]].forEach(([i, M]) => { if (d[i] !== 0) { const a = (0 - p[i]) / d[i], b = (M - p[i]) / d[i]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } });
    return [G2.add(p, G2.mul(d, t0)), G2.add(p, G2.mul(d, t1))];
  };

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 用語・記号の正誤（正しいものをすべて選ぶ） ---- */
  /* [グループ, 正しいか, 文, 正しくない理由]。同じグループからは 1 つだけ選ぶ */
  const TF = [
    ['line2', 1, '2 点を通る直線は 1 本だけである。'],
    ['line3', 0, '1 つの直線上にない 3 点を通る直線を，1 本ひくことができる。', '3 点が 1 つの直線上にないのだから，3 点を通る直線はひけない'],
    ['seg', 1, '線分 AB と線分 BA は同じ線分である。'],
    ['ray', 0, '半直線 AB と半直線 BA は同じものである。', '半直線 AB は A が端で B の方へ，半直線 BA は B が端で A の方へのびるので，ちがうもの'],
    ['len', 0, '直線 AB の長さは，線分 AB の長さと等しい。', '直線は両方向にかぎりなくのびているので，長さは考えない'],
    ['d2', 1, '2 点 A，B 間の距離とは，線分 AB の長さのことである。'],
    ['dpt', 1, '点 P と直線 ℓ との距離とは，点 P から直線 ℓ にひいた垂線の長さのことである。'],
    ['dpt', 0, '点 P と直線 ℓ との距離は，点 P と ℓ 上のどの点とを結んだ線分の長さで表してもよい。', 'P と ℓ 上の点を結ぶ線分の長さは点によって変わる。距離は，いちばん短い垂線の長さ'],
    ['dpar', 1, '平行な 2 直線 ℓ，m では，ℓ 上のどの点から m までの距離も等しい。'],
    ['mid', 1, '線分 AB の中点を M とすると，$AM=MB=\\frac{1}{2}AB$ である。'],
    ['mid', 0, '平面上の点 M が $AM=MB$ を満たすならば，M はかならず線分 AB の中点である。', 'M が線分 AB 上にない場合（たとえば AB の垂直二等分線上の，AB の外の点）もある'],
    ['ang', 0, '$\\angle ABC$ の頂点は点 A である。', '頂点は，まん中に書いた点 B'],
    ['ang', 1, '$\\angle ABC$ と $\\angle CBA$ は同じ角を表す。'],
    ['chord', 0, '1 つの円の弦のうち，もっとも長いものは半径である。', 'もっとも長い弦は直径（半径は弦ではない）'],
    ['chord', 1, '円の中心を通る弦は，その円の直径である。'],
    ['tan', 1, '円の接線は，接点を通る半径に垂直である。'],
    ['tan', 0, '円の接線とは，円と 2 点で交わる直線のことである。', '接線は，円とただ 1 点（接点）で出あう直線'],
    ['arc', 0, '円周上の 2 点 A，B を結ぶ線分を，弧 AB という。', '線分 AB は弦 AB。弧 AB は円周の一部'],
    ['sect', 1, 'おうぎ形で，2 つの半径がつくる角を中心角という。'],
    ['par', 0, '同じ平面上の平行な 2 直線も，十分に長くのばせば交わる。', '平行な 2 直線は，どこまでのばしても交わらない'],
    ['perp', 1, '同じ平面上で，1 つの直線に垂直な 2 つの直線は平行である。'],
  ];
  T({ id: 'heimen_x_g_truefalse', unit: 'heimen', sub: 'yogo', level: 2, name: '用語・記号の正誤（正しいものをすべて選ぶ）', kw: '正誤 正しいもの すべて選ぶ 直線 線分 半直線 距離 中点 弦 接線 定義', instr: QI, grid: 1, sp: 10, pts: 6, aw: 60,
    gen(r) {
      const useCnt = r.chance(0.5), nS = 5;
      const pick = tryUntil(() => {
        const groups = r.shuffle([...new Set(TF.map((z) => z[0]))]).slice(0, useCnt ? nS - 1 : nS);
        return groups.map((g) => r.pick(TF.filter((z) => z[0] === g)));
      }, (p) => { const t = p.filter((z) => z[1]).length; return t >= 1 && t <= 3 && (useCnt || t <= 3); }, 2000);
      const st = pick.map((z) => ({ s: z[2], ok: !!z[1], why: z[3] }));
      if (useCnt) {
        /* どの 3 点も一直線上にない n 点（放物線 y=x² 上の点）。正しい本数か，半直線の本数とまちがえた本数 */
        const n = r.int(4, 8), pts = [...Array(n)].map((_, i) => [i, i * i]), Lc = countLines(pts), ok = r.chance(0.5), v = ok ? C2(n) : n * (n - 1);
        chkEq(Lc, C2(n), '直線の本数');
        st.push({ s: `どの 3 点も一直線上にない ${n} 個の点があるとき，そのうちの 2 点を通る直線は全部で ${v} 本ひける。`, ok: v === Lc, why: `2 点の組は $${n}\\times ${n - 1}\\div 2=${Lc}$（組）で，直線は ${Lc} 本` });
      }
      const ord = r.shuffle(st), nt = ord.filter((z) => z.ok).length;
      if (nt < 1 || nt > 3 || ord.length !== nS) throw new Error('検算NG 正しい文の数');
      const good = LET.slice(0, nS).filter((_, i) => ord[i].ok), bad = ord.map((z, i) => [LET[i], z]).filter(([, z]) => !z.ok);
      return { q: `次の${LET[0]}〜${LET[nS - 1]}のうち，正しいものをすべて選び，記号で答えなさい。\n` + ord.map((z, i) => `${LET[i]}　${z.s}`).join('\n'),
        a: good.join('，'),
        e: `【考え方】${LET[0]}〜${LET[nS - 1]}を 1 つずつ調べる。\n` + ord.map((z, i) => `${LET[i]}：${z.ok ? (z.why ? `正しい。${z.why}` : '正しい') : `正しくない。${z.why}`}`).join('\n') + `\nよって ${good.join('，')}`, spec: { nt } };
    } });

  /* ---- 方眼の四角形で ∥・⊥ を判断する ---- */
  const SEGS = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'D'], ['A', 'C'], ['B', 'D']];
  const red = (v) => { const g = ig(v[0], v[1]); return [v[0] / g + 0, v[1] / g + 0]; };
  const vdesc = (v) => [v[0] > 0 ? `右へ ${v[0]}` : v[0] < 0 ? `左へ ${-v[0]}` : '', v[1] > 0 ? `上へ ${v[1]}` : v[1] < 0 ? `下へ ${-v[1]}` : ''].filter(Boolean).join('，');
  T({ id: 'heimen_x_g_symbol_grid', unit: 'heimen', sub: 'yogo', level: 3, name: '方眼の四角形で ∥・⊥ の関係を判断する（記号で書かれた文の正誤）', kw: '平行 垂直 記号 ∥ ⊥ 方眼 四角形 対角線 正しいものを選ぶ', instr: QI, grid: 1, sp: 12, pts: 6, aw: 45,
    gen(r) { return tryUntil(() => this.make(r), () => true, 300); },
    make(r) {
      const W = 9, H = 7;
      const o = tryUntil(() => {
        const A = [r.int(0, 3), r.int(0, 3)], u = red([r.int(2, 5), r.nz(-2, 2)]), ku = r.int(1, 3), B = G2.add(A, G2.mul(u, ku * (Math.abs(u[0]) < 2 ? 2 : 1)));
        let D, C;
        if (r.chance(0.6)) { const v = red([-(B[1] - A[1]), B[0] - A[0]]); D = G2.add(A, G2.mul(v, r.int(1, 3))); } else D = [r.int(0, 4), r.int(3, 7)];
        if (r.chance(0.5)) C = G2.add(D, G2.mul(red(G2.sub(B, A)), r.int(1, 4))); else C = [r.int(4, 9), r.int(3, 7)];
        return { A, B, C, D };
      }, (z) => {
        const Q = [z.A, z.B, z.C, z.D];
        if (!Q.every((q) => q[0] >= 0 && q[0] <= W && q[1] >= 0 && q[1] <= H)) return false;
        for (let i = 0; i < 4; i++) {
          const a = Q[(i + 3) % 4], v = Q[i], b = Q[(i + 1) % 4];
          if (crs(a, v, b) <= 0) return false;                                /* 反時計回りの凸四角形 */
          const t = G2.ang(v, a, b); if (t < 45 || t > 140) return false;
          if (G2.dist(v, b) < 2.8) return false;
        }
        if (G2.area(Q) < 14) return false;
        /* 正しい関係（∥・⊥）が 2 つ以上 */
        const M = { A: z.A, B: z.B, C: z.C, D: z.D };
        let nt = 0;
        for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
          const d1 = G2.sub(M[SEGS[i][1]], M[SEGS[i][0]]), d2 = G2.sub(M[SEGS[j][1]], M[SEGS[j][0]]);
          if (d1[0] * d2[1] - d1[1] * d2[0] === 0 || d1[0] * d2[0] + d1[1] * d2[1] === 0) nt++;
        }
        return nt >= 2;
      }, 8000);
      const M = { A: o.A, B: o.B, C: o.C, D: o.D };
      /* 6 本の線分の組 15 組を，正しい関係・まぎらわしい関係に分ける */
      const rel = [];
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
        const s1 = SEGS[i], s2 = SEGS[j], d1 = G2.sub(M[s1[1]], M[s1[0]]), d2 = G2.sub(M[s2[1]], M[s2[0]]);
        const cr = d1[0] * d2[1] - d1[1] * d2[0], dt = d1[0] * d2[0] + d1[1] * d2[1];
        const th = Math.acos(Math.abs(dt) / (G2.len(d1) * G2.len(d2))) * 180 / Math.PI;   /* 2 直線のつくる角（0〜90°） */
        const share = s1.find((p) => s2.includes(p));
        if (cr === 0) rel.push({ s1, s2, k: 'par', ok: true, d1, d2 });
        else if (dt === 0) rel.push({ s1, s2, k: 'perp', ok: true, d1, d2, share });
        else if (th < 22 && !share) rel.push({ s1, s2, k: 'par', ok: false, th, d1, d2 });
        else if (th > 68) rel.push({ s1, s2, k: 'perp', ok: false, th, d1, d2, share });
      }
      const tr = r.shuffle(rel.filter((z) => z.ok)), fl = r.shuffle(rel.filter((z) => !z.ok));
      const nt = Math.min(tr.length, r.int(1, 3)), nf = 5 - nt;
      if (fl.length < nf) throw new Error('まぎらわしい関係が足りない');
      const chosen = r.shuffle(tr.slice(0, nt).concat(fl.slice(0, nf)));
      const nmS = (s) => s.join('');
      const txt = (z) => {
        if (z.k === 'par') return `$${nmS(z.s1)}\\parallel ${nmS(z.s2)}$`;
        if (z.share && r.chance(0.5)) { const a = z.s1.find((p) => p !== z.share), b = z.s2.find((p) => p !== z.share); return `$\\angle ${a}${z.share}${b}=90°$`; }
        return `$${nmS(z.s1)}\\perp ${nmS(z.s2)}$`;
      };
      /* 座標から独立に確かめる（角度を測る） */
      chosen.forEach((z) => {
        const t = G2.ang([0, 0], z.d1, z.d2), isPar = Math.abs(t) < 1e-6 || Math.abs(t - 180) < 1e-6, isPerp = Math.abs(t - 90) < 1e-6;
        if ((z.k === 'par' ? isPar : isPerp) !== z.ok) throw new Error('検算NG ∥⊥');
      });
      const labels = chosen.map(txt);
      const why = chosen.map((z, i) => [z, i]).filter(([z]) => z.ok).map(([z, i]) => {
        const u1 = red(z.d1);
        if (z.k === 'par') return `${LET[i]}：${nmS(z.s1)}，${nmS(z.s2)} はどちらも「${vdesc(u1)}」の向き`;
        return `${LET[i]}：${nmS(z.s1)} は「${vdesc(u1)}」，${nmS(z.s2)} は「${vdesc([-u1[1], u1[0]])}」の向きで，90° 回した向き`;
      });
      const good = chosen.map((z, i) => (z.ok ? LET[i] : null)).filter(Boolean);
      const objs = [DK.poly([o.A, o.B, o.C, o.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.8 }), DK.seg(o.A, o.C, { w: 1.4 }), DK.seg(o.B, o.D, { w: 1.4 })];
      return { q: `右の図は，方眼の上に四角形 ABCD と対角線 AC，BD をかいたものです。次の${LET[0]}〜${LET[4]}のうち，正しいものをすべて選び，記号で答えなさい。\n` + labels.map((s, i) => `${LET[i]}　${s}`).join('\n'),
        a: good.join('，'),
        e: `【考え方】方眼では，線分の向きを「右へ ○，上へ ○」の動きで表す。同じ（または反対の）向きなら平行。$(a,\\ b)$ の向きに対して $(-b,\\ a)$ の向きなら垂直。\n` + chosen.map((z, i) => {
          const u1 = red(z.d1), u2 = red(z.d2), n1 = nmS(z.s1), n2 = nmS(z.s2), d = `${n1} は「${vdesc(u1)}」，${n2} は「${vdesc(u2)}」の向き`;
          return z.k === 'par' ? `${LET[i]}：${d}で，${z.ok ? 'たがいに平行' : '平行ではない'}` : `${LET[i]}：${d}で，${z.ok ? 'たがいに垂直' : '垂直ではない'}`;
        }).join('\n') + `\nよって ${good.join('，')}`, fig: DK.fig(W, H, 20, objs, { grid: true }) };
    } });

  /* ---- 点を結ぶ線分・直線・半直線の本数（一部の点が一直線上） ---- */
  T({ id: 'heimen_x_g_count', kind: 'block', unit: 'heimen', sub: 'yogo', level: 3, name: '点を結ぶ線分・直線・半直線の本数（一部の点が一直線上にある）', kw: '直線 線分 半直線 本数 数える 一直線上 場合の数',
    gen(r) {
      const k = r.pick([3, 3, 4, 4, 5]), m = k === 5 ? 2 : r.int(2, k === 3 ? 4 : 3), n = k + m;
      const o = tryUntil(() => {
        const xs = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k).sort((a, b) => a - b), onL = xs.map((x) => [x, 0]);
        const below = r.chance(0.35), off = [];
        for (let i = 0; i < m; i++) off.push([r.int(0, 10), below && i === 0 ? r.pick([-3, -2]) : r.int(2, 5)]);
        return { onL, off };
      }, (z) => {
        const all = z.onL.concat(z.off);
        for (let i = 1; i < k; i++) if (z.onL[i][0] - z.onL[i - 1][0] < 2) return false;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (G2.dist(all[i], all[j]) < 2.5) return false;
        /* ℓ 上の点だけの組をのぞいて，3 点が一直線上に並ばない（見た目でも近すぎない） */
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let l = j + 1; l < n; l++) {
          if (i < k && j < k && l < k) continue;
          const T3 = [all[i], all[j], all[l]];
          for (let s = 0; s < 3; s++) { const p = T3[s], a = T3[(s + 1) % 3], b = T3[(s + 2) % 3]; if (Math.abs(crs(a, b, p)) / G2.dist(a, b) < 0.7) return false; }
        }
        return true;
      }, 6000);
      const off = o.off.slice().sort((a, b) => a[0] - b[0]), all = o.onL.concat(off);
      /* 名前：ℓ 上の点に使う文字を乱数で選び，ℓ 上は左から，ほかの点も左から，それぞれアルファベット順につける */
      const ABC = 'ABCDEFG'.split('').slice(0, n), lSet = r.sample(ABC, k).sort(), oSet = ABC.filter((ch) => !lSet.includes(ch));
      const N = lSet.concat(oSet), lN = lSet;
      const S = C2(n), L = countLines(all), R = countRays(all);
      chkEq(L, C2(n) - C2(k) + 1, '直線'); chkEq(R, 2 * (C2(n) - C2(k)) + 2 * (k - 1), '半直線');
      const x0 = o.onL[0][0] - 1.4, x1 = o.onL[k - 1][0] + 1.4;
      const objs = [DK.seg([Math.min(x0, -0.6), 0], [Math.max(x1, 10.6), 0], { w: 1.6 }), DK.txt([Math.max(x1, 10.6) + 0.5, 0], 'ℓ', { sz: 16 })];
      all.forEach((p, i) => objs.push(DK.pt(p, N[i], i < k ? (off.some((q) => q[1] < 0) ? 'n' : 's') : (p[1] < 0 ? 's' : 'n'), { dot: true })));
      const mids = lN.slice(1, k - 1).join('，');
      return {
        instr: `右の図のように，平面上に ${n} 個の点 ${ABC.join('，')} があります。このうち ${lN.join('，')} は直線 ℓ 上にあり，それ以外に 3 点以上が一直線上に並ぶことはありません。次の問いに答えなさい。`,
        fig: exFit(objs, [], 0.7, 230),
        items: [
          { q: 'これらの点のうちの 2 点を両端とする線分は，全部で何本ありますか。', lv: 2, sp: 14, pts: 4,
            a: `${S} 本`,
            e: `【考え方】線分は 2 点を両端とするから，2 点の組 1 つにつき 1 本できる。\n${n} 個の点から 2 点を選ぶ組は $${n}\\times ${n - 1}\\div 2=${S}$（組）\nよって ${S} 本` },
          { q: 'これらの点のうちの 2 点を通る直線は，全部で何本ありますか。', lv: 3, sp: 20, pts: 5,
            a: `${L} 本`,
            e: `【考え方】2 点の組ごとに直線を 1 本ひくが，ℓ 上の点どうしを結ぶ直線は，どれも同じ直線 ℓ になることに注意する。\n2 点の組は，全部で ${S} 組\nℓ 上の ${k} 点から 2 点を選ぶ $${k}\\times ${k - 1}\\div 2=${C2(k)}$（組）は，すべて ℓ の 1 本になる。\nよって $${S}-${C2(k)}+1=${L}$（本）` },
          { q: 'これらの点のうちの 1 点を端とし，ほかの 1 点を通る半直線は，全部で何本ありますか。', lv: 3, sp: 24, pts: 6,
            a: `${R} 本`,
            e: `【考え方】半直線は，端にする点と，通る点の組で決まる。2 点の組 1 つから，端がちがう 2 本の半直線ができるが，ℓ 上の点どうしでは，同じ半直線になるものがある。\nℓ 上の 2 点どうしでない ${S - C2(k)} 組からは，2 本ずつできて $${S - C2(k)}\\times 2=${2 * (S - C2(k))}$（本）\nℓ 上の点を端として ℓ 上の点を通る半直線は，両はしの ${lN[0]}，${lN[k - 1]} から 1 本ずつ，間の ${mids} から 2 本ずつ（右向きと左向き）で ${2 * (k - 1)} 本（たとえば半直線 ${lN[0]}${lN[1]} と半直線 ${lN[0]}${lN[2]} は同じもの）\nよって $${2 * (S - C2(k))}+${2 * (k - 1)}=${R}$（本）` },
        ],
      };
    } });

  /* ================================================================
     入試
     ================================================================ */

  /* ---- 接線と半径の垂直・二等辺三角形で角を求める（補助線 OA） ---- */
  T({ id: 'heimen_x_exg_tangent', unit: 'heimen', sub: 'nyushi', level: 4, name: '円の接線と直径の延長がつくる角（補助線 OA・二等辺三角形）', kw: '入試 接線 接点 半径 垂直 二等辺三角形 補助線 角度 直径', instr: QI, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const x = r.int(20, 34), a = 90 - 2 * x, y = 90 - x;   /* 20° より小さいと，B と P が重なって図が読めない */
      const V = { APB: a, PAB: x, ACB: x, ABC: y, PAC: 90 + x };
      const [gk, ak] = r.pick([['APB', 'PAB'], ['APB', 'ACB'], ['APB', 'PAC'], ['ACB', 'APB'], ['ACB', 'PAB'], ['ABC', 'APB'], ['ABC', 'PAB'], ['PAB', 'APB']]);
      /* 図：O を原点，P を x 軸上（左右は乱数），A は上か下 */
      const sx = r.sign(), sy = r.sign(), R0 = 2.4, O = [0, 0];
      const P = [sx * R0 / Math.sin(a * Math.PI / 180), 0], B = [sx * R0, 0], C = [-sx * R0, 0];
      const A = [sx * R0 * Math.cos((90 - a) * Math.PI / 180), sy * R0 * Math.sin((90 - a) * Math.PI / 180)];
      const M = { A, B, C, P, O };
      ck(G2.ang(A, O, P), 90, 'OA⊥AP'); ck(G2.dist(O, A), R0, 'OA');
      Object.keys(V).forEach((key) => ck(G2.ang(M[key[1]], M[key[0]], M[key[2]]), V[key], key));
      /* 答えの道すじ：まず ∠AOB を出し，そこから求める角へ */
      const c = 2 * x, st = ['線分 OA をひく。接線は接点を通る半径に垂直だから $\\angle OAP=90°$。'];
      let haveOAB = false;
      if (gk === 'APB') st.push(`△OAP で，$\\angle AOB=180°-90°-${a}°=${c}°$。`);
      if (gk === 'ACB') st.push(`OA＝OC だから $\\angle OAC=\\angle OCA=${x}°$，$\\angle AOC=180°-${x}°\\times 2=${180 - 2 * x}°$。よって $\\angle AOB=180°-${180 - 2 * x}°=${c}°$。`);
      if (gk === 'ABC') { st.push(`OA＝OB だから $\\angle OAB=\\angle OBA=${y}°$` + (ak === 'PAB' ? '。' : `，$\\angle AOB=180°-${y}°\\times 2=${c}°$。`)); haveOAB = true; }
      if (gk === 'PAB') { st.push(`$\\angle OAB=90°-${x}°=${y}°$。OA＝OB だから $\\angle OBA=${y}°$，$\\angle AOB=180°-${y}°\\times 2=${c}°$。`); haveOAB = true; }
      if (ak === 'APB') st.push(`△OAP で，$\\angle APB=180°-90°-${c}°=${a}°$`);
      if (ak === 'PAB') st.push((haveOAB ? '' : `OA＝OB だから $\\angle OAB=(180°-${c}°)\\div 2=${y}°$。`) + `$\\angle PAB=90°-${y}°=${x}°$`);
      if (ak === 'ACB') st.push(`$\\angle AOC=180°-${c}°=${180 - c}°$。OA＝OC だから $\\angle ACB=(180°-${180 - c}°)\\div 2=${x}°$`);
      if (ak === 'PAC') st.push(`$\\angle AOC=180°-${c}°=${180 - c}°$。OA＝OC だから $\\angle OAC=(180°-${180 - c}°)\\div 2=${x}°$。$\\angle PAC=90°+${x}°=${90 + x}°$`);
      /* 接線は P から A の先まで，直線 PO は C から P まで（P は 2 本の線の端） */
      const T1 = (() => { const d = G2.sub(A, P), u = G2.mul(d, 1 / G2.len(d)); return G2.add(A, G2.mul(u, 1.5)); })();
      const objs = [DK.circ(O, R0, { w: 1.7 }), DK.seg(P, T1, { w: 1.6 }), DK.seg(C, P, { w: 1.6 }), DK.seg(A, B), DK.seg(A, C),
        DK.pt(O, 'O', sy > 0 ? 's' : 'n', { dot: true }), DK.pt(A, 'A', sy > 0 ? 'n' : 's'), DK.pt(B, 'B', sy > 0 ? (sx > 0 ? 'se' : 'sw') : (sx > 0 ? 'ne' : 'nw')),
        DK.pt(C, 'C', sx > 0 ? 'w' : 'e'), DK.pt(P, 'P', sx > 0 ? 'e' : 'w')];
      const gv = gk.split(''); objs.push(DK.ang(M[gv[1]], M[gv[0]], M[gv[2]], gk === 'PAB' ? '' : `${V[gk]}°`, { r: gk === 'APB' ? 1.2 : 1.0 }));
      if (gk === 'PAB') {   /* 弦 AB の外に数が出ると ∠BAC に見えるので，△PAB の内心に書く（せまいときは印だけ） */
        const la = G2.dist(P, B), lb = G2.dist(P, A), lc = G2.dist(A, B), s2 = la + lb + lc;
        const I = [(la * A[0] + lb * B[0] + lc * P[0]) / s2, (la * A[1] + lb * B[1] + lc * P[1]) / s2];
        if ((la * Math.abs(A[1])) / s2 >= 0.5) objs.push(DK.txt(I, `${V[gk]}°`, { sz: 14 }));
      }
      return { q: `右の図で，直線 PA は点 A で円 O に接しています。直線 PO と円 O との交点を，P に近いほうから B，C とします。$\\angle ${gk}=${V[gk]}°$ のとき，$\\angle ${ak}$ の大きさを求めなさい。`,
        a: `${V[ak]}°`,
        e: `【考え方】接点 A と中心 O を結ぶ補助線 OA をひく。接線と半径の垂直と，半径が等しいことからできる二等辺三角形を使って，角を順に求める。\n` + st.join('\n') + `\nよって ${V[ak]}°`, fig: exFit(objs, [], 0.6, 210) };
    } });

  /* ---- 方眼で，点と直線の距離・平行な 2 直線の距離を面積から求める ---- */
  T({ id: 'heimen_x_exg_grid_dist', unit: 'heimen', sub: 'nyushi', level: 4, name: '方眼で点と直線の距離を三角形の面積から求める', kw: '入試 点と直線の距離 平行な2直線の距離 方眼 三角形の面積 高さ', instr: QI, grid: 1, sp: 28, pts: 5, aw: 45,
    gen(r) {
      const W = 9, H = 7, mode = r.pick(['pt', 'par', 'near']), c = r.pick([1, 1, 2]), u0 = r.pick([[3, 4], [4, 3], [3, -4], [4, -3]]);
      const inB = (p) => p[0] >= 1 && p[0] <= W - 1 && p[1] >= 1 && p[1] <= H - 1;
      const nm = mode === 'pt' ? [r.pick(['P', 'Q', 'R'])] : mode === 'near' ? r.pick([['P', 'Q'], ['Q', 'R'], ['P', 'R']]) : [r.pick(['C', 'P'])];
      const o = tryUntil(() => {
        const A = [r.int(0, W), r.int(0, H)], B = G2.add(A, u0), X = [r.int(0, W), r.int(0, H)], Y = [r.int(0, W), r.int(0, H)];
        return { A, B, X, Y, cx: Math.abs(crs(A, B, X)), cy: Math.abs(crs(A, B, Y)) };
      }, (z) => {
        if (!inB(z.A) || !inB(z.B) || !inB(z.X)) return false;
        if (G2.dist(z.X, z.A) < 2 || G2.dist(z.X, z.B) < 2 || z.cx < 7 || z.cx > 30) return false;
        if (mode === 'par') { const [m0, m1] = clip(z.X, u0, W, H); return G2.dist(m0, m1) >= 5; }
        if (mode === 'near') return inB(z.Y) && G2.dist(z.Y, z.A) >= 2 && G2.dist(z.Y, z.B) >= 2 && G2.dist(z.X, z.Y) >= 3 && z.cy >= 7 && z.cy <= 30 && Math.abs(z.cx - z.cy) >= 1 && Math.abs(z.cx - z.cy) <= 4;
        return true;
      }, 6000);
      const { A, B } = o, AB = 5 * c;
      ck(G2.dist(A, B) * c, AB, 'AB');
      const dOf = (p) => F(Math.abs(crs(A, B, p)) * c, 5), area = (p) => F(Math.abs(crs(A, B, p)) * c * c, 2);
      [o.X, o.Y].forEach((p) => ck(G2.dist(p, G2.foot(p, A, B)) * c, dOf(p).v, '距離'));
      const ds = (f) => decStr(f), unit = `方眼の 1 目もりは ${c} cm`;
      const how = (p, n, tri) => `△${tri} の面積は，まわりを囲む長方形の面積から，まわりの直角三角形などの面積をひいて ${ds(area(p))} cm²。AB を底辺とみると，高さが点 ${n} と直線 AB との距離だから，$\\frac{1}{2}\\times ${AB}\\times h=${ds(area(p))}$ より $h=${ds(dOf(p))}$（cm）`;
      const [l0, l1] = clip(A, u0, W, H);
      /* 名前は直線 AB に垂直な向きに置く：A，B は点 X と反対側，X・Y は直線から遠ざかる側 */
      const nrm = [-u0[1], u0[0]], side = (p) => Math.sign(crs(A, B, p)), dg = (s) => Math.round(G2.deg([0, 0], G2.mul(nrm, s)));
      const lab = (p, n, s) => DK.pt(p, n, dg(s), { dot: true, pd: 14 });
      const objs = [DK.seg(l0, l1, { w: 1.7 }), lab(A, 'A', -side(o.X)), lab(B, 'B', -side(o.X))];
      if (mode === 'pt') {
        objs.push(lab(o.X, nm[0], side(o.X)), DK.ans(DK.poly([A, B, o.X], [], 'hatch', { w: 0.8 })));
        return { q: `右の図で，${unit}，線分 AB の長さは ${AB} cm です。点 ${nm[0]} と直線 AB との距離を求めなさい。`,
          a: `${ds(dOf(o.X))} cm`,
          e: `【考え方】点 ${nm[0]} と直線 AB との距離は，△${nm[0]}AB で AB を底辺とみたときの高さ。三角形の面積から高さを求める。\n${how(o.X, nm[0], `${nm[0]}AB`)}\nよって ${ds(dOf(o.X))} cm`, fig: DK.fig(W, H, 21, objs, { grid: true }) };
      }
      if (mode === 'near') {
        const nearX = o.cx < o.cy, nN = nearX ? nm[0] : nm[1], pN = nearX ? o.X : o.Y, fN = nearX ? nm[1] : nm[0], pF = nearX ? o.Y : o.X;
        if (!(dOf(pN).cmp(dOf(pF)) < 0)) throw new Error('検算NG 近いほう');
        objs.push(lab(o.X, nm[0], side(o.X)), lab(o.Y, nm[1], side(o.Y)));
        return { q: `右の図で，${unit}，線分 AB の長さは ${AB} cm です。2 点 ${nm[0]}，${nm[1]} のうち，直線 AB との距離が短いほうの点はどちらですか。また，その点と直線 AB との距離を求めなさい。`,
          a: `点 ${nN}，${ds(dOf(pN))} cm`,
          e: `【考え方】底辺 AB が共通の三角形では，高さ（直線 AB との距離）は面積に比例する。面積を方眼から求めてくらべる。\n△${nm[0]}AB，△${nm[1]}AB の面積は，まわりを囲む長方形から直角三角形などをひいて，それぞれ ${ds(area(o.X))} cm²，${ds(area(o.Y))} cm²\n面積が小さいほうが AB に近いから，点 ${nN} のほうが近い。\n$\\frac{1}{2}\\times ${AB}\\times h=${ds(area(pN))}$ より $h=${ds(dOf(pN))}$（点 ${fN} は ${ds(dOf(pF))} cm）\nよって 点 ${nN}，${ds(dOf(pN))} cm`,
          fig: DK.fig(W, H, 21, objs, { grid: true }) };
      }
      const [m0, m1] = clip(o.X, u0, W, H);
      /* 直線の名前は，名前のついた点から遠いほうの端の，少し外側に置く */
      const lend = (e0, e1, near) => {
        const far = (e) => Math.min(...near.map((q) => G2.dist(q, e))), e = far(e0) > far(e1) ? e0 : e1, f = e === e0 ? e1 : e0;
        return G2.add(e, G2.mul(G2.sub(e, f), 0.45 / G2.dist(e, f)));
      };
      objs.length = 0;
      objs.push(DK.seg(l0, l1, { w: 1.7 }), DK.seg(m0, m1, { w: 1.7 }), lab(A, 'A', -side(o.X)), lab(B, 'B', -side(o.X)), lab(o.X, nm[0], side(o.X)),
        DK.txt(lend(l0, l1, [A, B]), 'ℓ', { sz: 15 }), DK.txt(lend(m0, m1, [o.X]), 'm', { sz: 15 }), DK.ans(DK.poly([A, B, o.X], [], 'hatch', { w: 0.8 })));
      ck(crs(l0, l1, m0) * crs(l0, l1, m1) > 0 ? 1 : 0, 1, '平行');
      return { q: `右の図で，直線 ℓ は 2 点 A，B を通り，直線 m は点 ${nm[0]} を通って ℓ に平行です。${unit}，AB＝${AB} cm のとき，2 直線 ℓ，m の距離を求めなさい。`,
        a: `${ds(dOf(o.X))} cm`,
        e: `【考え方】ℓ∥m だから，m 上のどの点から ℓ までの距離も等しい。点 ${nm[0]} と直線 ℓ との距離を求めればよい。\n${how(o.X, nm[0], `${nm[0]}AB`)}\nよって ${ds(dOf(o.X))} cm`,
        fig: DK.fig(W, H, 21, objs, { grid: true }) };
    } });

  /* ---- 直線の本数から点の個数を求める・平行な 2 直線上の点 ---- */
  T({ id: 'heimen_x_exg_lines', unit: 'heimen', sub: 'yogo', level: 3, name: '2 点を通る直線の本数（一直線上の点の個数を求める・平行な 2 直線上の点）', kw: '入試 直線 本数 一直線上 平行 2直線 点の個数 数える', instr: QI, grid: 1, sp: 28, pts: 5, aw: 40,
    gen(r) {
      const mode = r.pick(['inv', 'inv', 'par', 'parinv']);
      if (mode === 'inv') {
        const n = r.int(6, 10), k = r.int(3, n - 2), N = C2(n) - C2(k) + 1;
        /* 確かめ：ℓ 上に k 点，ほかの点は 3 点が並ばない位置に置いて，実際に数える */
        const pts = tryUntil(() => {
          const P = [...Array(k)].map((_, i) => [i, 0]);
          for (let i = k; i < n; i++) P.push([r.int(-20, 20), r.int(1, 30)]);
          return P;
        }, (P) => {
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (P[i][0] === P[j][0] && P[i][1] === P[j][1]) return false; for (let l = j + 1; l < n; l++) if (!(l < k) && crs(P[i], P[j], P[l]) === 0) return false; }
          return true;
        }, 3000);
        chkEq(countLines(pts), N, '直線の本数');
        const sol = []; for (let kk = 2; kk <= n; kk++) if (C2(n) - C2(kk) + 1 === N) sol.push(kk);
        if (sol.length !== 1 || sol[0] !== k) throw new Error('検算NG 答えが 1 つ');
        const d = C2(n) - N;
        return { q: `平面上に ${n} 個の点があり，そのうちの何個かが 1 つの直線 ℓ 上に並んでいます。それ以外には，3 点以上が一直線上に並ぶことはありません。これらの点のうちの 2 点を通る直線が全部で ${N} 本ひけるとき，直線 ℓ 上にある点は何個ですか。`,
          a: `${k} 個`,
          e: `【考え方】ℓ 上の点を $x$ 個として，直線の本数が何本減るかを考える。\nどの 3 点も一直線上にないとすると，直線は $${n}\\times ${n - 1}\\div 2=${C2(n)}$（本）\nℓ 上の $x$ 個から 2 点を選ぶ $\\frac{x(x-1)}{2}$ 組は，すべて ℓ の 1 本になるので，本数は $\\frac{x(x-1)}{2}-1$ 本減る。\n$${C2(n)}-${N}=${d}$ だから $\\frac{x(x-1)}{2}-1=${d}$\n$x(x-1)=${2 * (d + 1)}=${k}\\times ${k - 1}$ より $x=${k}$\nよって ${k} 個` };
      }
      const p = r.int(2, 7), q = r.int(2, 7), N = p * q + 2;
      const pts = [...Array(p)].map((_, i) => [i, 0]).concat([...Array(q)].map((_, i) => [i, 1]));
      chkEq(countLines(pts), N, '平行な 2 直線');
      const head = '平行な 2 直線 ℓ，m があり，';
      if (mode === 'par') return { q: `${head}ℓ 上に ${p} 個，m 上に ${q} 個の点があります。これらの ${p + q} 個の点のうちの 2 点を通る直線は，ℓ，m もふくめて全部で何本ありますか。`,
        a: `${N} 本`,
        e: `【考え方】ℓ 上の点と m 上の点を 1 つずつ選ぶ組と，直線 ℓ，m に分けて数える。\nℓ 上の 1 点と m 上の 1 点を通る直線は，その 2 点のほかにこれらの点を通らないから，組ごとに 1 本で $${p}\\times ${q}=${p * q}$（本）\nℓ 上の 2 点を通る直線はすべて ℓ，m 上の 2 点を通る直線はすべて m だから，ほかに 2 本\nよって $${p * q}+2=${N}$（本）` };
      const sol = []; for (let qq = 1; qq <= 40; qq++) if (countLines(pts.slice(0, p).concat([...Array(qq)].map((_, i) => [i, 1]))) === N) sol.push(qq);
      if (sol.length !== 1 || sol[0] !== q) throw new Error('検算NG 答えが 1 つ');
      return { q: `${head}ℓ 上に ${p} 個の点，m 上に何個かの点があります。これらの点のうちの 2 点を通る直線が，ℓ，m もふくめて全部で ${N} 本あるとき，m 上の点は何個ですか。`,
        a: `${q} 個`,
        e: `【考え方】m 上の点を $x$ 個として，直線の本数を $x$ の式で表す。\nℓ 上の 1 点と m 上の 1 点を通る直線が $${p}\\times x=${p}x$（本）\nほかに，ℓ と m の 2 本があるから $${p}x+2=${N}$\n$${p}x=${N - 2}$ より $x=${q}$\nよって ${q} 個` };
    } });
})();
