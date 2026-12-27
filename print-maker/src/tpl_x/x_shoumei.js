/* ================================================================
   中2　三角形と四角形 — 追加の問題（すべて自作）
   図は座標から実際の角度・長さどおりに作り，答えは図を測り直して検算する（合わなければ例外 → 作り直し）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('shoumei_proof_iso', [2]);          // 教科書どおりの穴うめ
  setLvs('shoumei_proof_para', [2]);         // 錯角を使う穴うめ（教科書の例題程度）
  setLvs('shoumei_equilateral', [3, 3]);
  setLvs('shoumei_ex_fold', [3, 2, 3]);
  setLvs('shoumei_ex_para_area', [2, 3, 4]);
  setLvs('shoumei_ex_square', [3, 4]);

  const QI = '次の問いに答えなさい。';
  const SG = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.6 }, o || {}));
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.3 }, o || {}));
  /* 線の上に，等しい長さの印だけをかく（線は別にかく） */
  const MK = (a, b, n) => DK.seg(a, b, { w: 0.01, mk: 't' + (n || 1) });
  const PL = (a, b) => DK.seg(a, b, { w: 0.01, mk: 'p1' });
  /* 名前 n の点を，nb の点への線のすきまに置く */
  const LB = (M, n, nb, segs) => cPtG(M[n], n, nb.map((k) => M[k]), (segs || []).map(([p, q]) => [M[p], M[q]]));
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6)) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  const ckA = (M, v, a, b, exp) => ck(G2.ang(M[v], M[a], M[b]), exp, '∠' + a + v + b);
  const ckL = (M, p, q, exp) => ck(G2.dist(M[p], M[q]), exp, p + q);
  const half = (n) => decStr(F(n, 2));
  /* 点の組をまとめて動かす */
  const mapM = (M, f) => { const o = {}; Object.keys(M).forEach((k) => { o[k] = f(M[k]); }); return o; };
  /* 文字 B↔C，D↔E を入れかえる（左右反転した図に合わせる） */
  const swapBCDE = (s) => s.replace(/[BCDE]/g, (c) => ({ B: 'C', C: 'B', D: 'E', E: 'D' })[c]);

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 二等辺三角形の頂角の二等分線 ---- */
  T({ id: 'shoumei_x_iso_bisector', unit: 'shoumei', sub: 'nitohen', level: 1, name: '二等辺三角形の頂角の二等分線（底辺を垂直に 2 等分）', kw: '二等辺三角形 頂角 二等分線 垂直 底辺 中点 角度 長さ 性質', instr: QI, grid: 1, sp: 12, pts: 4,
    gen(r) {
      const giveB = r.chance(0.5), b = giveB ? r.pick([50, 52, 54, 56, 58, 62, 64, 66, 68, 70, 72, 74]) : 0, a = giveB ? 180 - 2 * b : r.pick([36, 40, 44, 48, 52, 56, 64, 68, 72, 76]), bb = (180 - a) / 2, bc = r.int(6, 15);
      const [A, B, C] = cTriByAngles([0, 0], [6, 0], bb, bb), D = G2.foot(A, B, C), M = { A, B, C, D };
      ckA(M, 'D', 'A', 'B', 90); ck(G2.dist(B, D) / G2.dist(B, C), 0.5, 'BD'); ckA(M, 'A', 'B', 'D', a / 2); ckA(M, 'B', 'A', 'C', bb);
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(A, D), MK(A, B), MK(A, C), LB(M, 'A', ['B', 'C', 'D']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['A', 'B']), DK.pt(D, 'D', 270, { pd: 16 })];
      if (giveB) {
        objs.push(cAng(A, B, D, '●', 0.9), cAng(A, D, C, '●', 0.9), cAng(B, A, C, `${b}°`, 0.8));
        return { q: `右の図の △ABC は AB＝AC の二等辺三角形で，AD は $\\angle A$ の二等分線です。BC＝${bc} cm，$\\angle B=${b}°$ のとき，次の長さや角の大きさを求めなさい。\n(ア) 線分 BD　(イ) $\\angle ADB$　(ウ) $\\angle BAD$`,
          a: `(ア) ${half(bc)} cm　(イ) 90°　(ウ) ${a / 2}°`,
          e: `【考え方】二等辺三角形の頂角の二等分線は，底辺を垂直に 2 等分する。\n(ア) D は BC の中点だから BD＝$${bc}\\div 2=${half(bc)}$（cm）\n(イ) AD⊥BC だから $\\angle ADB=90°$\n(ウ) 底角は等しいから $\\angle C=\\angle B=${b}°$\n$\\angle BAC=180°-${b}°\\times 2=${a}°$\nAD は $\\angle A$ の二等分線だから $\\angle BAD=${a}°\\div 2=${a / 2}°$`, fig: exFit(objs, [], 0.9, 190) };
      }
      objs.push(cAng(A, B, D, '●', 0.9), cAng(A, D, C, '●', 0.9));
      return { q: `右の図の △ABC は AB＝AC の二等辺三角形で，AD は $\\angle A$ の二等分線です。BC＝${bc} cm，$\\angle BAC=${a}°$ のとき，次の長さや角の大きさを求めなさい。\n(ア) 線分 CD　(イ) $\\angle ADC$　(ウ) $\\angle ACB$`,
        a: `(ア) ${half(bc)} cm　(イ) 90°　(ウ) ${bb}°`,
        e: `【考え方】二等辺三角形の頂角の二等分線は，底辺を垂直に 2 等分する。\n(ア) D は BC の中点だから CD＝$${bc}\\div 2=${half(bc)}$（cm）\n(イ) AD⊥BC だから $\\angle ADC=90°$\n(ウ) 底角は等しいから $\\angle ACB=(180°-${a}°)\\div 2=${bb}°$`, fig: exFit(objs, [], 0.9, 190) };
    } });

  /* ---- 二等辺三角形になるための条件（2 つの角が等しい） ---- */
  T({ id: 'shoumei_x_iso_cond', unit: 'shoumei', sub: 'nitohen', level: 1, name: '二等辺三角形になるための条件（2 つの角が等しい）', kw: '二等辺三角形 条件 2つの角 等しい 辺の長さ 外角 逆', instr: QI, grid: 2, sp: 14, pts: 4,
    gen(r) {
      const b = r.pick([50, 52, 54, 56, 58, 62, 64, 66, 68, 70, 72, 74]), a = 180 - 2 * b, s = r.int(5, 12), ext = r.chance(0.5), askAC = r.chance(0.5);
      const [A, B, C] = cTriByAngles([0, 0], [5, 0], b, b), Dp = G2.add(C, [1.8, 0]), M = { A, B, C, D: Dp };
      ckA(M, 'C', 'A', 'B', b); ckL(M, 'A', 'B', G2.dist(A, C));
      const known = askAC ? 'AB' : 'AC', ask = askAC ? 'AC' : 'AB';
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), LB(M, 'A', ['B', 'C']), LB(M, 'B', ['A', 'C']), cAng(B, A, C, `${b}°`, 0.8),
        askAC ? DK.dimAway(B, A, `${s} cm`, C) : DK.dimAway(A, C, `${s} cm`, B)];
      let why;
      if (ext) {
        objs.push(SG(C, Dp), LB(M, 'C', ['A', 'B', 'D']), DK.pt(Dp, 'D', 's'), cAng(C, A, Dp, `${180 - b}°`, 0.7));
        why = `$\\angle ACB=180°-${180 - b}°=${b}°$`;
      } else {
        objs.push(LB(M, 'C', ['A', 'B']), cAng(A, B, C, `${a}°`, 0.8));
        why = `$\\angle C=180°-(${a}°+${b}°)=${b}°$`;
      }
      return { q: `右の図の △ABC で，辺 ${ask} の長さを求めなさい。`,
        a: `${ask}＝${s} cm`,
        e: `【考え方】2 つの角が等しい三角形は二等辺三角形で，等しい 2 つの角の向かい合う辺が等しい。\n${ext ? `$\\angle C$ の外角が ${180 - b}° だから，` : `三角形の内角の和は 180° だから，`}${why}\n$\\angle B=\\angle C=${b}°$ より，△ABC は ${known}＝${ask} の二等辺三角形\nよって ${ask}＝${known}＝${s} cm`, fig: exFit(objs, [], 0.9, 190) };
    } });

  /* ---- 特別な平行四辺形の対角線の性質 ---- */
  const X_DIAG = [
    ['2 本の対角線の長さが等しい。', ['rect', 'sq']],
    ['2 本の対角線が垂直に交わる。', ['rh', 'sq']],
    ['2 本の対角線が，それぞれの中点で交わる。', ['para', 'rect', 'rh', 'sq']],
    ['対角線が，4 つの角をそれぞれ 2 等分する。', ['rh', 'sq']],
    ['2 本の対角線で，4 つの合同な三角形に分けられる。', ['rh', 'sq']],
    ['対角線の交点から 4 つの頂点までの長さが，すべて等しい。', ['rect', 'sq']],
    ['1 本の対角線で，2 つの合同な三角形に分けられる。', ['para', 'rect', 'rh', 'sq']],
  ];
  const X_SHAPE = { para: '平行四辺形', rect: '長方形', rh: 'ひし形', sq: '正方形' };
  T({ id: 'shoumei_x_special_diag', unit: 'shoumei', sub: 'heikoushihenkei', level: 1, name: '平行四辺形・長方形・ひし形・正方形の対角線の性質', kw: '長方形 ひし形 正方形 平行四辺形 対角線 性質 垂直 長さが等しい 選ぶ', instr: QI, grid: 1, sp: 8, pts: 4,
    gen(r) {
      const sh = r.pick(['rect', 'rh', 'rect', 'rh', 'para']), L = ['ア', 'イ', 'ウ', 'エ', 'オ'];
      const pick = tryUntil(() => r.sample(X_DIAG, 5), (s) => s.some((z) => z[1].includes(sh)) && s.some((z) => !z[1].includes(sh)));
      return { q: `${X_SHAPE[sh]}の対角線について，いつでも成り立つものを，次のア〜オからすべて選びなさい。\n${pick.map((z, i) => `${L[i]}　${z[0]}`).join('\n')}`,
        a: `${pick.map((z, i) => (z[1].includes(sh) ? L[i] : null)).filter(Boolean).join('，')}`,
        e: `【考え方】平行四辺形の対角線は中点で交わる。長方形は対角線の長さが等しく，ひし形は対角線が垂直に交わる。それぞれの性質が${X_SHAPE[sh]}にあてはまるかを調べる。\n${pick.map((z, i) => `${L[i]}　${z[1].length === 4 ? 'どの平行四辺形でも成り立つ' : `${z[1].map((k) => X_SHAPE[k]).join('・')}で成り立つ`}から，${z[1].includes(sh) ? `${sh === 'para' ? '' : `${X_SHAPE[sh]}でも`}いつでも成り立つ（○）` : `${X_SHAPE[sh]}ではいつでもは成り立たない（×）`}`).join('\n')}\nよって ${pick.map((z, i) => (z[1].includes(sh) ? L[i] : null)).filter(Boolean).join('，')}` };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 平行四辺形の対角線と角 ---- */
  T({ id: 'shoumei_x_para_diag_angle', unit: 'shoumei', sub: 'heikoushihenkei', level: 2, name: '平行四辺形の対角線と角（錯角・対角）', kw: '平行四辺形 対角線 錯角 対角 角度 三角形の内角', instr: QI, grid: 1, sp: 14, pts: 4,
    gen(r) {
      const { p, q } = tryUntil(() => ({ p: r.int(30, 70), q: r.int(25, 60) }), (z) => { const bb = 180 - z.p - z.q; return bb >= 55 && bb <= 80 && Math.abs(z.p - z.q) >= 6; });
      const bA = 180 - p - q, [A, B, C] = cTriByAngles([0, 0], [7, 0], bA, q), D = G2.add(A, G2.sub(C, B)), M = { A, B, C, D };
      ckA(M, 'A', 'B', 'C', p); ckA(M, 'D', 'A', 'C', bA); ckA(M, 'C', 'A', 'D', p);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), TH(A, C), LB(M, 'A', ['B', 'C', 'D']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['A', 'B', 'D']), LB(M, 'D', ['A', 'C']),
        cAng(A, B, C, `${p}°`, 0.9), cAng(C, A, B, `${q}°`, 0.9), cAng(D, A, C, 'x', 0.8), cAng(C, A, D, 'y', 1.3)];
      return { q: '右の図の四角形 ABCD は平行四辺形です。$\\angle x$，$\\angle y$ の大きさを求めなさい。',
        a: `$\\angle x=${bA}°$，$\\angle y=${p}°$`,
        e: `【考え方】△ABC の内角の和から $\\angle ABC$ を求め，平行四辺形の対角が等しいことを使う。AB∥DC の錯角も使う。\n△ABC で $\\angle ABC=180°-(${p}°+${q}°)=${bA}°$\n平行四辺形の対角は等しいから $\\angle x=\\angle ABC=${bA}°$\nAB∥DC より，錯角は等しいから $\\angle y=\\angle BAC=${p}°$`, fig: exFit(objs, [], 0.9, 230) };
    } });

  /* ---- 長方形・ひし形の対角線と角 ---- */
  T({ id: 'shoumei_x_rect_rh_angle', unit: 'shoumei', sub: 'heikoushihenkei', level: 2, name: '長方形・ひし形の対角線と角', kw: '長方形 ひし形 対角線 二等辺三角形 垂直 角度 特別な平行四辺形', instr: QI, grid: 2, sp: 16, pts: 4,
    gen(r) {
      const a = tryUntil(() => r.int(28, 62), (v) => v < 40 || v > 50);
      if (r.chance(0.5)) {
        const w = a < 45 ? 6 : 6 / Math.tan((a * Math.PI) / 180), h = a < 45 ? 6 * Math.tan((a * Math.PI) / 180) : 6;
        const B = [0, 0], C = [w, 0], A = [0, h], D = [w, h], O = G2.mid(A, C), M = { A, B, C, D, O };
        ckA(M, 'B', 'O', 'C', a); ckA(M, 'O', 'A', 'B', 2 * a); ckA(M, 'A', 'O', 'B', 90 - a);
        const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), TH(A, C), TH(B, D), LB(M, 'A', ['B', 'D', 'O']), LB(M, 'B', ['A', 'C', 'O']), LB(M, 'C', ['B', 'D', 'O']), LB(M, 'D', ['A', 'C', 'O']), DK.pt(O, 'O', a < 45 ? 270 : 0, { pd: 15 }),
          cAng(B, O, C, `${a}°`, 0.9), cAng(O, A, B, 'x', 0.75), cAng(A, O, B, 'y', 0.9)];
        return { q: '右の図の四角形 ABCD は長方形で，O は対角線の交点です。$\\angle x$，$\\angle y$ の大きさを求めなさい。',
          a: `$\\angle x=${2 * a}°$，$\\angle y=${90 - a}°$`,
          e: `【考え方】長方形の対角線は長さが等しく，それぞれの中点で交わるから，OA＝OB＝OC。二等辺三角形の底角を使う。\nOB＝OC だから $\\angle OCB=\\angle OBC=${a}°$\n△OBC で $\\angle BOC=180°-${a}°\\times 2=${180 - 2 * a}°$\nA，O，C は一直線上だから $\\angle x=180°-${180 - 2 * a}°=${2 * a}°$\n$\\angle ABO=90°-${a}°=${90 - a}°$，OA＝OB だから $\\angle y=\\angle ABO=${90 - a}°$`, fig: exFit(objs, [], 0.9, 200) };
      }
      const t = Math.tan((a * Math.PI) / 180), pp = a < 45 ? 4.2 : 4.2 / t, qq = a < 45 ? 4.2 * t : 4.2;
      const O = [0, 0], B = [-pp, 0], D = [pp, 0], A = [0, qq], C = [0, -qq], M = { A, B, C, D, O };
      ckA(M, 'B', 'A', 'D', a); ckA(M, 'D', 'A', 'C', 2 * a); ckA(M, 'A', 'B', 'O', 90 - a);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), TH(A, C), TH(B, D), LB(M, 'A', ['B', 'D', 'O']), LB(M, 'B', ['A', 'C', 'O']), LB(M, 'C', ['B', 'D', 'O']), LB(M, 'D', ['A', 'C', 'O']), LB(M, 'O', ['A', 'B', 'C', 'D']),
        cAng(B, A, D, `${a}°`, 0.9), cAng(D, A, C, 'x', 0.8), cAng(A, B, O, 'y', 0.8)];
      return { q: '右の図の四角形 ABCD はひし形で，O は対角線の交点です。$\\angle x$，$\\angle y$ の大きさを求めなさい。',
        a: `$\\angle x=${2 * a}°$，$\\angle y=${90 - a}°$`,
        e: `【考え方】ひし形は 4 つの辺が等しく，対角は等しい。対角線は垂直に交わる。\n△ABD≡△CBD（3 組の辺）だから $\\angle CBD=\\angle ABD=${a}°$\n$\\angle ABC=${a}°\\times 2=${2 * a}°$ で，対角は等しいから $\\angle x=\\angle ABC=${2 * a}°$\nAC⊥BD だから，△ABO で $\\angle AOB=90°$\n$\\angle y=180°-(90°+${a}°)=${90 - a}°$`, fig: exFit(objs, [], 0.9, 200) };
    } });

  /* ---- 角の二等分線と平行線でできる二等辺三角形 ---- */
  const X_BP = []; for (let c = 4; c <= 12; c++) for (let a = 3; a <= 18; a++) if ((c * a) % (c + a) === 0 && (c * c) / (c + a) >= 1.5 && (c * a) / (c + a) >= 2 && a !== c && a >= c / 2 && a <= 2 * c) X_BP.push([c, a]);
  T({ id: 'shoumei_x_bisect_parallel', unit: 'shoumei', sub: 'nitohen', level: 2, name: '角の二等分線と平行線でできる二等辺三角形', kw: '角の二等分線 平行線 錯角 二等辺三角形になる条件 長さ', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const { c, aa, b } = tryUntil(() => { const [c0, a0] = r.pick(X_BP); return { c: c0, aa: a0, b: 2 * r.int(25, 38) }; }, (z) => { const P = [G2.pr([0, 0], z.c, z.b), [0, 0], [z.aa, 0]]; return G2.ang(P[0], P[1], P[2]) >= 25 && G2.ang(P[2], P[0], P[1]) >= 25; });
      const sc = 6 / Math.max(c, aa), e = (c * c) / (c + aa);
      const B = [0, 0], C = [aa * sc, 0], A = G2.pr(B, c * sc, b), D = G2.inter(B, G2.pr(B, 1, b / 2), A, C), E = G2.inter(D, G2.add(D, [1, 0]), B, A), M = { A, B, C, D, E };
      ckL(M, 'A', 'E', e * sc); ckL(M, 'E', 'D', (c - e) * sc); ckA(M, 'D', 'B', 'E', b / 2);
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(B, D), DK.seg(E, D, { w: 1.4, mk: 'p1' }), PL(B, C), cAng(B, A, D, '●', 1.0), cAng(B, D, C, '●', 1.0),
        LB(M, 'A', ['B', 'C']), LB(M, 'B', ['A', 'C', 'D']), LB(M, 'C', ['A', 'B']), LB(M, 'D', ['A', 'B', 'C', 'E']), LB(M, 'E', ['A', 'B', 'D'])];
      return { q: `右の図のように，△ABC の $\\angle B$ の二等分線と辺 AC の交点を D とし，D を通り辺 BC に平行な直線と辺 AB の交点を E とします。$\\angle ABC=${b}°$，AB＝${c} cm，AE＝${e} cm のとき，次の角の大きさや長さを求めなさい。\n(ア) $\\angle BDE$　(イ) 線分 DE`,
        a: `(ア) ${b / 2}°　(イ) ${c - e} cm`,
        e: `【考え方】BD は $\\angle B$ の二等分線，ED∥BC だから，錯角を使って △EBD が二等辺三角形になることを見つける。\n(ア) BD は $\\angle ABC$ の二等分線だから $\\angle DBC=${b}°\\div 2=${b / 2}°$\nED∥BC より，錯角は等しいから $\\angle BDE=\\angle DBC=${b / 2}°$\n(イ) $\\angle EBD=\\angle DBC=${b / 2}°$ だから $\\angle EBD=\\angle EDB$\n△EBD は EB＝ED の二等辺三角形\nEB＝AB－AE＝$${c}-${e}=${c - e}$（cm）だから DE＝${c - e} cm`, fig: exFit(objs, [], 0.9, 210) };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- ひし形（正方形）の中の正三角形 ---- */
  T({ id: 'shoumei_x_rh_equi', unit: 'shoumei', sub: 'heikoushihenkei', level: 3, name: 'ひし形・正方形の中に正三角形をつくった図の角', kw: 'ひし形 正方形 正三角形 二等辺三角形 角度 組み合わせ 150度', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const { b, tg } = tryUntil(() => ({ b: 2 * r.int(38, 52), tg: r.pick(['AED', 'AED', 'EAD', 'ADE']) }), (z) => (z.tg === 'EAD' ? 60 - z.b / 2 : z.tg === 'ADE' ? z.b / 2 - 30 : 150) >= 14);
      const sq = b === 90, s = 6, B = [0, 0], C = [s, 0], A = G2.pr(B, s, b), D = G2.add(A, [s, 0]), E = G2.pr(B, s, 60), M = { A, B, C, D, E };
      const val = { AED: 150, EAD: 60 - b / 2, ADE: b / 2 - 30 }[tg];
      ckL(M, 'E', 'C', s); ckA(M, tg[1], tg[0], tg[2], val); ckA(M, 'A', 'B', 'E', 120 - b / 2); ckA(M, 'E', 'C', 'D', 30 + b / 2);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.poly([E, B, C], [], 'soft', { w: 1.4 }), TH(A, E), TH(D, E),
        LB(M, 'A', ['B', 'D', 'E']), LB(M, 'B', ['A', 'C', 'E']), LB(M, 'C', ['B', 'D', 'E']), LB(M, 'D', ['A', 'C', 'E']), DK.pt(E, 'E', 270, { pd: 16 }),
        cAng(M[tg[1]], M[tg[0]], M[tg[2]], tg === 'AED' ? '' : 'x', tg === 'AED' ? 0.2 : 0.9)];
      /* ∠AED は辺 AD との間がせまいので，x は弧のすぐ上に直接置く（外に出ると別の角に見える） */
      if (tg === 'AED') objs.push(DK.txt([E[0], E[1] + 0.68 * (A[1] - E[1])], 'x', { sz: 14 }));
      objs.push(sq ? DK.ra(B, A, C) : cAng(B, A, C, `${b}°`, 0.6));
      const BAE = 120 - b / 2, CED = 30 + b / 2;
      const steps = sq
        ? `BA＝BC＝BE だから △ABE は二等辺三角形で，$\\angle ABE=90°-60°=30°$，$\\angle BAE=\\angle BEA=(180°-30°)\\div 2=75°$。同じように，CE＝CD より $\\angle CED=\\angle CDE=75°$。`
        : `BA＝BC＝BE だから △ABE は二等辺三角形で，$\\angle ABE=${b}°-60°=${b - 60}°$，$\\angle BAE=\\angle BEA=(180°-${b - 60}°)\\div 2=${BAE}°$。$\\angle BCD=180°-${b}°=${180 - b}°$ より $\\angle ECD=${180 - b}°-60°=${120 - b}°$，CE＝CD だから $\\angle CED=\\angle CDE=(180°-${120 - b}°)\\div 2=${CED}°$。`;
      const last = tg === 'AED' ? `$\\angle x=360°-(${BAE}°+60°+${CED}°)=150°$` : tg === 'EAD' ? `$\\angle BAD=180°-${b}°=${180 - b}°$ だから，$\\angle x=${180 - b}°-${BAE}°=${val}°$` : `$\\angle ADC=\\angle ABC=${b}°$ だから，$\\angle x=${b}°-${CED}°=${val}°$`;
      const needCED = tg !== 'EAD';
      const eABE = sq
        ? `BA＝BC＝BE だから △ABE は二等辺三角形\n$\\angle ABE=90°-60°=30°$\n$\\angle BAE=\\angle BEA=(180°-30°)\\div 2=75°$`
        : `BA＝BC＝BE だから △ABE は二等辺三角形\n$\\angle ABE=${b}°-60°=${b - 60}°$\n$\\angle BAE=\\angle BEA=(180°-${b - 60}°)\\div 2=${BAE}°$`;
      const eCED = sq
        ? `\nCE＝CD だから △CED は二等辺三角形で，$\\angle ECD=90°-60°=30°$\n$\\angle CED=\\angle CDE=(180°-30°)\\div 2=75°$`
        : `\n$\\angle BCD=180°-${b}°=${180 - b}°$ より $\\angle ECD=${180 - b}°-60°=${120 - b}°$\nCE＝CD だから $\\angle CED=\\angle CDE=(180°-${120 - b}°)\\div 2=${CED}°$`;
      const eSteps = eABE + (needCED ? eCED : '');
      const eIdea = needCED ? `二等辺三角形 ABE，CED を見つけ，底角を求める。` : `二等辺三角形 ABE を見つけ，底角を求める。`;
      const eLast = tg === 'AED' ? `E のまわりの角の和は 360° で，$\\angle BEC=60°$ だから\n$\\angle x=360°-(${BAE}°+60°+${CED}°)=150°$` : tg === 'EAD' ? `$\\angle BAD=180°-${b}°=${180 - b}°$（AD∥BC の同側内角）だから\n$\\angle x=${180 - b}°-${BAE}°=${val}°$` : `対角は等しいから $\\angle ADC=\\angle ABC=${b}°$\n$\\angle x=${b}°-${CED}°=${val}°$`;
      return { q: `右の図で，四角形 ABCD は${sq ? '正方形' : 'ひし形'}，△EBC は正三角形です。$\\angle x$ の大きさを求めなさい。`, a: `$\\angle x=${val}°$`,
        e: `【考え方】${sq ? '正方形' : 'ひし形'}の 4 つの辺と正三角形の辺が等しいことから，${eIdea}\n${eSteps}\n${eLast}`, fig: exFit(objs, [], 0.9, tg === 'AED' ? 250 : 210) };
    } });

  /* ---- 長方形を折り返した図の角 ---- */
  T({ id: 'shoumei_x_fold_rect', unit: 'shoumei', sub: 'heikoushihenkei', level: 3, name: '長方形を折り返した図の角（折り目が対角線でない）', kw: '折り返し 長方形 錯角 角度 平行線 直角三角形', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const a = 2 * r.int(15, 35), th = (180 - a) / 2, W = r.int(80, 100) / 10, H = r.int(45, 58) / 10, f = r.int(18, 35) / 10;
        const A = [0, H], B = [0, 0], C = [W, 0], D = [W, H], Fp = [f, 0], E = [f + H / Math.tan((th * Math.PI) / 180), H];
        const A1 = G2.refl(A, Fp, E), B1 = G2.refl(B, Fp, E), G = G2.inter(A1, B1, B, C);
        return { a, th, W, H, M: { A, B, C, D, E, F: Fp, 'A′': A1, 'B′': B1, G } };
      }, (z) => { const M = z.M; return M.E[0] < z.W - 1.2 && M['B′'][1] < -0.6 && M['A′'][1] > 0.6 && M['A′'][1] < z.H - 0.6 && M['A′'][0] < z.W - 0.6 && M.G[0] > M.F[0] + 0.8 && M.G[0] < z.W - 0.8; });
      const { a, th, M } = o;
      ckA(M, 'E', 'A′', 'D', a); ckA(M, 'F', 'E', 'C', th); ckA(M, 'G', 'F', 'B′', 90 - a); ckA(M, 'B′', 'F', 'A′', 90);
      const objs = [DK.poly([M.E, M.D, M.C, M.F], [], 'none', { w: 1.6 }), DK.poly([M.E, M['A′'], M['B′'], M.F], [], 'soft', { w: 1.6 }), DK.seg(M.E, M.A, { dash: true, w: 1 }), DK.seg(M.A, M.B, { dash: true, w: 1 }), DK.seg(M.B, M.F, { dash: true, w: 1 }),
        LB(M, 'A', ['B', 'E']), LB(M, 'B', ['A', 'F']), LB(M, 'C', ['D', 'G']), LB(M, 'D', ['E', 'C']), LB(M, 'E', ['A', 'D', 'F', 'A′']), LB(M, 'F', ['B', 'C', 'E', 'B′']), LB(M, 'A′', ['E', 'B′']), LB(M, 'B′', ['A′', 'F']), LB(M, 'G', ['F', 'C', 'A′', 'B′']),
        cAng(M.E, M['A′'], M.D, `${a}°`, 0.8), cAng(M.F, M.E, M.C, 'x', 0.8), cAng(M.G, M.F, M['B′'], 'y', 0.6)];
      return { q: `右の図は，長方形 ABCD を，線分 EF を折り目として折り返したもので，頂点 A，B が移った点をそれぞれ A′，B′，辺 BC と線分 A′B′ の交点を G とします。$\\angle A′ED=${a}°$ のとき，$\\angle x$，$\\angle y$ の大きさを求めなさい。`,
        a: `$\\angle x=${th}°$，$\\angle y=${90 - a}°$`,
        e: `【考え方】折り返した角は等しいこと，AD∥BC の錯角，三角形の内角の和を順に使う。\n折り返したから $\\angle AEF=\\angle A′EF$\n$\\angle AEA′=180°-${a}°=${180 - a}°$ だから $\\angle AEF=${180 - a}°\\div 2=${th}°$\nAD∥BC より，錯角は等しいから $\\angle x=\\angle AEF=${th}°$\n$\\angle BFE=180°-${th}°=${180 - th}°$ で，折り返したから $\\angle B′FE=${180 - th}°$\n$\\angle B′FG=\\angle B′FE-\\angle GFE=${180 - th}°-${th}°=${a}°$\n$\\angle FB′G=\\angle B=90°$ だから $\\angle y=180°-(90°+${a}°)=${90 - a}°$`, fig: exFit(objs, [], 0.9, 260) };
    } });

  /* ---- 等しい線分をつないだ図（二等辺三角形の連続） ---- */
  T({ id: 'shoumei_x_iso_chain', unit: 'shoumei', sub: 'nitohen', level: 3, name: '等しい線分を順につないだ図の角（二等辺三角形の連続）', kw: '二等辺三角形 底角 外角 角度 等しい線分 規則 方程式', instr: QI, grid: 1, sp: 14, pts: 5,
    gen(r) {
      const fwd = r.chance(0.55), a = fwd ? r.int(15, 25) : r.int(14, 24), L = 2.4, cs = (d) => Math.cos((d * Math.PI) / 180);
      const O = [0, 0], A = [L, 0], B = G2.pr(O, 2 * L * cs(a), a), C = [L + 2 * L * cs(2 * a), 0], D = G2.pr(O, 2 * L * cs(a) + 2 * L * cs(3 * a), a), X = [C[0] + 1.6, 0], Y = G2.pr(O, G2.len(D) + 1.4, a), M = { O, A, B, C, D, X, Y };
      ['AB', 'BC', 'CD'].forEach((s) => ckL(M, s[0], s[1], L)); ckA(M, 'C', 'D', 'X', 4 * a); ckA(M, 'C', 'B', 'D', 180 - 6 * a);
      const objs = [SG(O, X), SG(O, Y), SG(A, B), SG(B, C), SG(C, D), MK(O, A), MK(A, B), MK(B, C), MK(C, D),
        DK.pt(O, 'O', 'w'), LB(M, 'A', ['O', 'B', 'C']), LB(M, 'B', ['O', 'A', 'C', 'D']), LB(M, 'C', ['A', 'B', 'D', 'X']), LB(M, 'D', ['B', 'C', 'Y'])];
      if (fwd) {
        objs.push(cAng(O, A, B, `${a}°`, 0.8), cAng(C, D, X, 'x', 0.7));
        return { q: '右の図で，OA＝AB＝BC＝CD です。$\\angle x$ の大きさを求めなさい。',
          a: `$\\angle x=${4 * a}°$`,
          e: `【考え方】二等辺三角形の底角は等しいことと，三角形の外角はとなり合わない 2 つの内角の和に等しいことを，O に近い方から順に使う。\nOA＝AB より $\\angle ABO=\\angle AOB=${a}°$\n△OAB の外角より $\\angle BAC=${a}°+${a}°=${2 * a}°$\nAB＝BC より $\\angle BCA=\\angle BAC=${2 * a}°$\n△OBC の外角より $\\angle CBD=${a}°+${2 * a}°=${3 * a}°$\nBC＝CD より $\\angle CDB=\\angle CBD=${3 * a}°$\n△OCD の外角より $\\angle x=${a}°+${3 * a}°=${4 * a}°$`, fig: exFit(objs, [], 0.9, 260) };
      }
      const g = 180 - 6 * a;
      objs.push(cAng(O, A, B, 'x', 0.8), cAng(C, B, D, `${g}°`, 0.7));
      return { q: '右の図で，OA＝AB＝BC＝CD です。$\\angle x$ の大きさを求めなさい。',
        a: `$\\angle x=${a}°$`,
        e: `【考え方】$\\angle x=x°$ として，二等辺三角形の底角と外角を順に使い，△BCD の内角の和で方程式をつくる。\nOA＝AB より $\\angle ABO=\\angle AOB=x°$\n△OAB の外角より $\\angle BAC=2x°$\nAB＝BC より $\\angle BCA=2x°$\n△OBC の外角より $\\angle CBD=x°+2x°=3x°$\nBC＝CD より $\\angle CDB=3x°$\n△BCD の内角の和より $${g}+3x+3x=180$，$6x=${6 * a}$，$x=${a}$\nよって $\\angle x=${a}°$`, fig: exFit(objs, [], 0.9, 260) };
    } });

  /* ---- 平行四辺形と 2 本の角の二等分線 ---- */
  T({ id: 'shoumei_x_para_bisect2', unit: 'shoumei', sub: 'heikoushihenkei', level: 3, name: '平行四辺形と 2 本の角の二等分線（線分の長さ・角）', kw: '平行四辺形 角の二等分線 二等辺三角形 錯角 長さ 90度', instr: QI, grid: 1, sp: 16, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const a = r.int(4, 8); return { a, b: r.int(a + 2, 2 * a - 1), be: r.int(56, 76) }; }, (z) => z.b <= 2 * z.a - 2 && 2 * z.a - z.b >= 0.2 * z.b);
      const { a, b, be } = o, sc = 7.5 / b, B = [0, 0], C = [b * sc, 0], A = G2.pr(B, a * sc, be), D = G2.add(A, [b * sc, 0]);
      const E = G2.inter(B, G2.pr(B, 1, be / 2), A, D), Fp = G2.inter(C, G2.pr(C, 1, 90 + be / 2), A, D), G = G2.inter(B, E, C, Fp), M = { A, B, C, D, E, F: Fp, G };
      ckL(M, 'A', 'E', a * sc); ckL(M, 'D', 'F', a * sc); ckL(M, 'E', 'F', (2 * a - b) * sc); ckA(M, 'G', 'B', 'C', 90);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), TH(B, E), TH(C, Fp), cAng(B, A, G, '●', 1.0), cAng(B, G, C, '●', 1.0), cAng(C, B, G, '○', 1.0), cAng(C, G, D, '○', 1.0),
        LB(M, 'A', ['B', 'D']), LB(M, 'B', ['A', 'C', 'E']), LB(M, 'C', ['B', 'D', 'F']), LB(M, 'D', ['A', 'C']), LB(M, 'E', ['A', 'D', 'B']), LB(M, 'F', ['A', 'D', 'C']), LB(M, 'G', ['B', 'C', 'E', 'F'])];
      return { q: `右の平行四辺形 ABCD で，$\\angle B$，$\\angle C$ の二等分線と辺 AD との交点をそれぞれ E，F とし，2 本の二等分線の交点を G とします。AB＝${a} cm，AD＝${b} cm のとき，次の長さや角の大きさを求めなさい。\n(ア) 線分 EF　(イ) $\\angle BGC$`,
        a: `(ア) ${2 * a - b} cm　(イ) 90°`,
        e: `【考え方】AD∥BC の錯角と角の二等分線から，△ABE，△DCF が二等辺三角形になることを使う。\n(ア) AD∥BC より，錯角は等しいから $\\angle AEB=\\angle EBC$\nBE は $\\angle B$ の二等分線だから $\\angle EBC=\\angle ABE$ で，$\\angle AEB=\\angle ABE$\n△ABE は AB＝AE の二等辺三角形だから AE＝${a} cm\n同じように △DCF は DC＝DF の二等辺三角形で，DF＝DC＝AB＝${a} cm\nAE＋DF が AD より長い分が EF だから EF＝$${a}+${a}-${b}=${2 * a - b}$（cm）\n(イ) $\\angle B+\\angle C=180°$ だから $\\angle GBC+\\angle GCB=180°\\div 2=90°$\n△GBC の内角の和より $\\angle BGC=180°-90°=90°$`, fig: exFit(objs, [], 0.9, 260) };
    } });

  /* ---- 直角三角形と角の二等分線（直角三角形の合同の利用） ---- */
  const X_TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [15, 20, 25], [20, 15, 25], [5, 12, 13], [8, 15, 17]];
  T({ id: 'shoumei_x_right_bisect', unit: 'shoumei', sub: 'nitohen', level: 3, name: '直角三角形と角の二等分線（周の長さ）', kw: '直角三角形の合同 斜辺と1つの鋭角 角の二等分線 垂線 周の長さ', instr: QI, grid: 1, sp: 16, pts: 6,
    gen(r) {
      const [ac, bc, ab] = r.pick(X_TRI), sc = 6.5 / Math.max(ac, bc), C = [0, 0], A = [0, ac * sc], B = [bc * sc, 0];
      const uA = (P) => G2.mul(G2.sub(P, A), 1 / G2.dist(P, A)), D = G2.inter(A, G2.add(A, G2.add(uA(B), uA(C))), B, C), E = G2.foot(D, A, B), M = { A, B, C, D, E };
      ckL(M, 'A', 'E', ac * sc); ck(G2.dist(D, E), G2.dist(D, C), 'DE＝DC'); ckL(M, 'A', 'B', ab * sc);
      const per = bc + ab - ac;
      ck((G2.dist(D, B) + G2.dist(B, E) + G2.dist(E, D)) / sc, per, '周');
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(A, D), TH(D, E), DK.ra(C, A, B), DK.ra(E, D, B), cAng(A, C, D, '●', 1.1), cAng(A, D, B, '●', 1.4),
        LB(M, 'A', ['B', 'C', 'D']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['A', 'B']), LB(M, 'D', ['A', 'B', 'C', 'E']), LB(M, 'E', ['A', 'B', 'D'])];
      return { q: `右の図のように，$\\angle C=90°$ の直角三角形 ABC で，$\\angle A$ の二等分線と辺 BC の交点を D とし，D から辺 AB に垂線 DE をひきます。AB＝${ab} cm，BC＝${bc} cm，CA＝${ac} cm のとき，△DBE の周の長さを求めなさい。`,
        a: `${per} cm`,
        e: `【考え方】直角三角形の合同を使って，DE＝DC，AE＝AC を示し，周の長さを辺 BC，AB，AC だけで表す。\n△ACD と △AED で，$\\angle ACD=\\angle AED=90°$，斜辺 AD は共通，$\\angle CAD=\\angle EAD$\n直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいから △ACD≡△AED\nよって AE＝AC＝${ac} cm，DE＝DC\n周の長さ＝DB＋DE＋EB＝DB＋DC＋(AB－AE)＝BC＋AB－AC\n$=${bc}+${ab}-${ac}=${per}$（cm）`, fig: exFit(objs, [], 0.9, 195) };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- 証明（穴うめ）：平行四辺形になることの証明 ---- */
  /* 仮定のかわりに使う条件：[文, 意図した真偽, 残差 f(E, F, M)]。真偽は図の形で実際に作って確かめる */
  const xCr = (u, v) => u[0] * v[1] - u[1] * v[0];
  const X_ALT = {
    EBFD: [['BE∥DF', true, (E, Fp, M) => xCr(G2.sub(E, M.B), G2.sub(Fp, M.D)), 'ED∥BF と BE∥DF で，2 組の対辺がそれぞれ平行になる'], ['$\\angle ABE=\\angle CDF$', true, (E, Fp, M) => G2.ang(M.B, M.A, E) - G2.ang(M.D, M.C, Fp), '$\\angle A=\\angle C$，AB＝CD と合わせて，1 組の辺とその両端の角が等しく △ABE≡△CDF となり，AE＝CF がいえる'],
      ['$\\angle AEB=\\angle CFD$', true, (E, Fp, M) => G2.ang(E, M.A, M.B) - G2.ang(Fp, M.C, M.D), '$\\angle A=\\angle C$，AB＝CD と合わせて，残りの角も等しくなるから，1 組の辺とその両端の角がそれぞれ等しく △ABE≡△CDF となり，AE＝CF がいえる'], ['BE＝BF', false, (E, Fp, M) => G2.dist(M.B, E) - G2.dist(M.B, Fp)], ['AE＝BF', false, (E, Fp, M) => G2.dist(M.A, E) - G2.dist(M.B, Fp)]],
    AFCE: [['AF∥EC', true, (E, Fp, M) => xCr(G2.sub(Fp, M.A), G2.sub(M.C, E)), 'AE∥FC と AF∥EC で，2 組の対辺がそれぞれ平行になる'], ['$\\angle BAF=\\angle DCE$', true, (E, Fp, M) => G2.ang(M.A, M.B, Fp) - G2.ang(M.C, M.D, E), '$\\angle B=\\angle D$，AB＝CD と合わせて △ABF≡△CDE となり，BF＝DE。AE＝AD－DE＝BC－BF＝CF がいえる'], ['ED＝BF', true, (E, Fp, M) => G2.dist(E, M.D) - G2.dist(M.B, Fp), 'AE＝AD－ED，CF＝BC－BF で AD＝BC だから，AE＝CF がいえる'],
      ['AF＝EC', false, (E, Fp, M) => G2.dist(M.A, Fp) - G2.dist(E, M.C)], ['AE＝BF', false, (E, Fp, M) => G2.dist(M.A, E) - G2.dist(M.B, Fp)], ['AF＝FC', false, (E, Fp, M) => G2.dist(M.A, Fp) - G2.dist(Fp, M.C)]],
  };
  /* 図の平行四辺形で，E を辺 AD 上で動かし，条件をみたす F を辺 BC 上でさがす。
     見つかった (E, F) がすべて AE＝CF（平行四辺形）なら true，そうでない組（反例）があれば false，1 つも見つからなければ null */
  function xAltTruth(M, f) {
    let found = false, counter = false; const ad = G2.dist(M.A, M.D);
    for (let tE = 0.04; tE < 0.961; tE += 0.02) {
      const E = G2.lerp(M.A, M.D, tE), g = (sv) => f(E, G2.lerp(M.B, M.C, sv), M);
      let s0 = 0.01, g0 = g(s0);
      for (let k = 2; k <= 99; k++) {
        const s1 = k / 100, g1 = g(s1);
        if (g0 === 0 || g0 * g1 < 0) {
          let lo = s0, hi = s1; if (g0 !== 0) for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
          const sv = g0 === 0 ? s0 : (lo + hi) / 2, Fp = G2.lerp(M.B, M.C, sv);
          if (Math.abs(f(E, Fp, M)) < 1e-6) { found = true; if (Math.abs(G2.dist(M.A, E) - G2.dist(M.C, Fp)) > 0.02 * ad) counter = true; }
        }
        s0 = s1; g0 = g1;
      }
    }
    return found ? !counter : null;
  }
  T({ id: 'shoumei_x_proof_paracond', kind: 'block', unit: 'shoumei', sub: 'shoumei', level: 3, name: '平行四辺形になることの証明（穴うめ）と条件の入れかえ', kw: '証明 穴うめ 平行四辺形になるための条件 1組の対辺 平行 長さが等しい 仮定',
    gen(r) {
      const ab = r.int(40, 52) / 10, bc = r.int(68, 82) / 10, be = r.int(58, 74), t = r.int(22, 34) / 100, kind = r.pick(['EBFD', 'AFCE']);
      const B = [0, 0], C = [bc, 0], A = G2.pr(B, ab, be), D = G2.add(A, [bc, 0]), E = G2.lerp(A, D, t), Fp = G2.lerp(C, B, t), M = { A, B, C, D, E, F: Fp };
      ck(G2.dist(A, E), G2.dist(C, Fp), 'AE＝CF');
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), MK(A, E), MK(C, Fp),
        ...(kind === 'EBFD' ? [TH(B, E), TH(Fp, D)] : [TH(A, Fp), TH(C, E)]),
        LB(M, 'A', ['B', 'D'].concat(kind === 'AFCE' ? ['F'] : [])), LB(M, 'B', ['A', 'C'].concat(kind === 'EBFD' ? ['E'] : [])), LB(M, 'C', ['B', 'D'].concat(kind === 'AFCE' ? ['E'] : [])), LB(M, 'D', ['A', 'C'].concat(kind === 'EBFD' ? ['F'] : [])),
        LB(M, 'E', ['A', 'D', kind === 'EBFD' ? 'B' : 'C']), LB(M, 'F', ['B', 'C', kind === 'EBFD' ? 'D' : 'A'])];
      const proof = kind === 'EBFD'
        ? '（証明）平行四辺形の対辺は等しいから，AD＝（ア）　…①\n仮定から，AE＝CF　…②\nED＝AD－AE，BF＝BC－CF だから，①，②より，ED＝（イ）　…③\nまた，AD∥BC だから，（ウ）∥BF　…④\n③，④より，（エ）から，四角形 EBFD は平行四辺形である。'
        : '（証明）仮定から，AE＝（ア）　…①\n平行四辺形の（イ）は平行だから，AD∥BC\nよって，（ウ）∥FC　…②\n①，②より，（エ）から，四角形 AFCE は平行四辺形である。';
      const ans1 = kind === 'EBFD' ? 'ア BC，イ BF，ウ ED，エ 1 組の対辺が平行で，その長さが等しい' : 'ア CF，イ 対辺，ウ AE，エ 1 組の対辺が平行で，その長さが等しい';
      /* 図の形で真偽を確かめ，意図と合う条件だけを使う */
      const pool = X_ALT[kind].filter((z) => xAltTruth(M, z[2]) === z[1]);
      const L = ['カ', 'キ', 'ク', 'ケ'], opts = tryUntil(() => r.sample(pool, 4), (q) => q.length === 4 && q.some((z) => z[1]) && q.some((z) => !z[1]));
      const no = opts.map((z, i) => (z[1] ? null : L[i])).filter(Boolean);
      return {
        instr: `右の図のように，平行四辺形 ABCD の辺 AD，BC 上に，AE＝CF となる点 E，F をそれぞれとります。このとき，四角形 ${kind} が平行四辺形になることを，次のように証明しました。`,
        fig: exFit(objs, [], 0.9, 250),
        items: [
          { q: `次の証明のア〜エにあてはまるものを答えなさい。\n${proof}`, a: ans1, sp: 10, pts: 8, lv: 2,
            e: kind === 'EBFD' ? '【考え方】四角形 EBFD の 1 組の対辺 ED，BF が平行で，長さが等しいことを示す。\n平行四辺形の対辺は等しいから AD＝BC　（ア は BC）\nAE＝CF だから，ED＝AD－AE と BF＝BC－CF より ED＝BF　（イ は BF）\nまた AD∥BC だから ED∥BF　（ウ は ED）\n1 組の対辺が平行で，その長さが等しいから，平行四辺形になる　（エ）'
              : '【考え方】四角形 AFCE の 1 組の対辺 AE，FC が平行で，長さが等しいことを示す。\n仮定から AE＝CF　（ア は CF）\n平行四辺形の対辺は平行だから AD∥BC　（イ は 対辺）\nよって AE∥FC　（ウ は AE）\n1 組の対辺が平行で，その長さが等しいから，平行四辺形になる　（エ）' },
          { q: `仮定「AE＝CF」のかわりに次のカ〜ケのどれを仮定しても，四角形 ${kind} はいつでも平行四辺形になるといえますか。いえるものをすべて選びなさい。（点 E，F は辺 AD，BC 上の点とします）\n${opts.map((z, i) => `${L[i]}　${z[0]}`).join('　')}`,
            a: `${opts.map((z, i) => (z[1] ? L[i] : null)).filter(Boolean).join('，')}（${no.join('，')} だけでは，平行四辺形にならない場合がある）`,
            e: `【考え方】それぞれの仮定から，もとの仮定と同じ AE＝CF がいえるか，または平行四辺形になるための条件が直接いえるかを調べる。\n${opts.map((z, i) => `${L[i]}　${z[1] ? `${z[3]}から，いつでも平行四辺形になる（○）` : `${z[0]} だけでは AE＝CF といえず，平行四辺形にならない場合がある（×）`}`).join('\n')}\nよって ${opts.map((z, i) => (z[1] ? L[i] : null)).filter(Boolean).join('，')}`, sp: 12, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 証明（記述）：二等辺三角形の 2 本の垂線（直角三角形の合同） ---- */
  T({ id: 'shoumei_x_proof_right', kind: 'block', unit: 'shoumei', sub: 'shoumei', level: 3, name: '二等辺三角形と 2 本の垂線（直角三角形の合同の証明）', kw: '証明 直角三角形の合同 斜辺と1つの鋭角 二等辺三角形 垂線 角度',
    gen(r) {
      const a = 2 * r.int(24, 38), bb = (180 - a) / 2, [A, B, C] = cTriByAngles([0, 0], [5, 0], bb, bb), sw = r.chance(0.5), pB = sw ? 'E' : 'D', pC = sw ? 'D' : 'E', apex = r.chance(0.5);
      const P = G2.foot(B, A, C), Q = G2.foot(C, A, B), Fp = G2.inter(B, P, C, Q), M = { A, B, C, F: Fp }; M[pB] = P; M[pC] = Q;
      ckA(M, 'F', 'B', 'C', 180 - a); ck(G2.dist(B, P), G2.dist(C, Q), 'BD＝CE');
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(B, P), TH(C, Q), DK.ra(P, B, C), DK.ra(Q, C, B),
        LB(M, 'A', ['B', 'C']), LB(M, 'B', ['A', 'C', pB]), LB(M, 'C', ['A', 'B', pC]), LB(M, pB, ['A', 'C', 'B']), LB(M, pC, ['A', 'B', 'C']), LB(M, 'F', ['B', 'C', pB, pC])];
      const instr = `右の図のように，AB＝AC の二等辺三角形 ABC の頂点 B から辺 AC に垂線 B${pB} を，頂点 C から辺 AB に垂線 C${pC} をひき，B${pB} と C${pC} の交点を F とします。`;
      let it1, it2;
      if (apex) {
        it1 = { q: `△AB${pB}≡△AC${pC} であることを証明しなさい。`, a: `△AB${pB} と △AC${pC} において，\n仮定から，$\\angle A${pB}B=\\angle A${pC}C=90°$　…①\nAB＝AC　…②\n$\\angle A$ は共通　…③\n①，②，③より，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいから，△AB${pB}≡△AC${pC}`, e: `【考え方】2 つの直角三角形 AB${pB}，AC${pC} で，斜辺と 1 つの鋭角が等しいことを示す。\n垂線だから $\\angle A${pB}B=\\angle A${pC}C=90°$\n斜辺 AB＝AC（二等辺三角形の 2 辺）\n$\\angle A$ は 2 つの三角形に共通\nだから，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しい。`, sp: 32, pts: 8, lv: 3 };
        it2 = { q: `B${pC}＝C${pB} であることを証明しなさい。`, a: `△AB${pB}≡△AC${pC} より，合同な図形の対応する辺は等しいから，A${pB}＝A${pC}。B${pC}＝AB－A${pC}，C${pB}＝AC－A${pB} で，AB＝AC だから，B${pC}＝C${pB}`, e: `【考え方】合同な三角形から A${pB}＝A${pC} を導き，AB＝AC からひき算する。\n△AB${pB}≡△AC${pC} の対応する辺だから A${pB}＝A${pC}\nB${pC}＝AB－A${pC}，C${pB}＝AC－A${pB} で，AB＝AC\nよって B${pC}＝C${pB}`, sp: 20, pts: 5, lv: 3 };
      } else {
        it1 = { q: `△${pC}BC≡△${pB}CB であることを証明しなさい。`, a: `△${pC}BC と △${pB}CB において，\n仮定から，$\\angle B${pC}C=\\angle C${pB}B=90°$　…①\nBC は共通　…②\n二等辺三角形の底角は等しいから，$\\angle ${pC}BC=\\angle ${pB}CB$　…③\n①，②，③より，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいから，△${pC}BC≡△${pB}CB`, e: `【考え方】2 つの直角三角形 ${pC}BC，${pB}CB で，共通な斜辺 BC と底角に目をつける。\n垂線だから $\\angle B${pC}C=\\angle C${pB}B=90°$\n斜辺 BC は共通\n二等辺三角形の底角は等しいから $\\angle ${pC}BC=\\angle ABC=\\angle ACB=\\angle ${pB}CB$\nだから，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しい。`, sp: 32, pts: 8, lv: 3 };
        it2 = { q: '△FBC が二等辺三角形であることを証明しなさい。', a: `△${pC}BC≡△${pB}CB より，合同な図形の対応する角は等しいから，$\\angle ${pC}CB=\\angle ${pB}BC$，すなわち $\\angle FCB=\\angle FBC$。2 つの角が等しいから，△FBC は FB＝FC の二等辺三角形である。`, e: `【考え方】合同な三角形の対応する角が等しいことから，△FBC の 2 つの底角が等しいことを示す。\n△${pC}BC≡△${pB}CB の対応する角は等しいから $\\angle ${pC}CB=\\angle ${pB}BC$\nつまり $\\angle FCB=\\angle FBC$\n2 つの角が等しいから，△FBC は二等辺三角形である。`, sp: 20, pts: 5, lv: 3 };
      }
      return {
        instr, fig: exFit(objs, [], 0.9, 210),
        items: [it1, it2, { q: `$\\angle BAC=${a}°$ のとき，$\\angle BFC$ の大きさを求めなさい。`, a: `$\\angle BFC=${180 - a}°$`, e: `【考え方】底角を求め，直角三角形 AB${pB} から $\\angle FBC$ を求めて，△FBC の内角の和を使う。\n$\\angle ABC=\\angle ACB=(180°-${a}°)\\div 2=${bb}°$\n△AB${pB} は $\\angle A${pB}B=90°$ だから $\\angle AB${pB}=90°-${a}°=${90 - a}°$\n$\\angle FBC=\\angle ABC-\\angle AB${pB}=${bb}°-${90 - a}°=${a / 2}°$\n同じように $\\angle FCB=${a / 2}°$\n△FBC の内角の和より $\\angle BFC=180°-${a / 2}°\\times 2=${180 - a}°$`, sp: 14, pts: 5, lv: 3 }],
      };
    } });

  /* ---- 証明（記述）：正三角形の 3 辺上の点でつくる正三角形 ---- */
  T({ id: 'shoumei_x_equi_inner', kind: 'block', unit: 'shoumei', sub: 'shoumei', level: 3, name: '正三角形の辺上の点でできる正三角形（証明と角）', kw: '証明 正三角形 合同 2組の辺とその間の角 60度 角度',
    gen(r) {
      const a = tryUntil(() => r.int(32, 88), (v) => Math.abs(v - 60) >= 8);
      const A = [3, 3 * Math.sqrt(3)], B = [0, 0], C = [6, 0], at = (t) => G2.ang(G2.lerp(A, B, t), A, G2.lerp(C, A, t));
      let lo = 0.05, hi = 0.95; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (at(m) > a) lo = m; else hi = m; }
      const t = (lo + hi) / 2; if (t < 0.22 || t > 0.78) throw new Error('形');
      const D = G2.lerp(A, B, t), E = G2.lerp(B, C, t), Fp = G2.lerp(C, A, t), M = { A, B, C, D, E, F: Fp };
      ckA(M, 'D', 'A', 'F', a); ckA(M, 'D', 'B', 'E', 120 - a); ckA(M, 'E', 'C', 'F', 120 - a); ck(G2.dist(D, E), G2.dist(E, Fp), 'DE＝EF');
      const V = ['A', 'B', 'C'], Pn = ['D', 'E', 'F'], i = r.int(0, 2), j = (i + 1) % 3, k = (i + 2) % 3;
      const tri = (n) => `△${V[n]}${Pn[n]}${Pn[(n + 2) % 3]}`, X = tri(i), Y = tri(j);
      const tgt = r.pick(['BDE', 'CEF']);
      ckA(M, tgt[1], tgt[0], tgt[2], 120 - a);
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.poly([D, E, Fp], [], 'soft', { w: 1.4 }), MK(A, D), MK(B, E), MK(C, Fp),
        LB(M, 'A', ['B', 'C']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['A', 'B']), LB(M, 'D', ['A', 'B', 'E', 'F']), LB(M, 'E', ['B', 'C', 'D', 'F']), LB(M, 'F', ['A', 'C', 'D', 'E']),
        cAng(D, A, Fp, `${a}°`, 0.6), cAng(M[tgt[1]], M[tgt[0]], M[tgt[2]], 'x', 0.6)];
      const proof = `${X} と ${Y} において，\n仮定から，${V[i]}${Pn[i]}＝${V[j]}${Pn[j]}　…①\n正三角形の角だから，$\\angle ${V[i]}=\\angle ${V[j]}=60°$　…②\n${V[i]}${Pn[k]}＝${V[k]}${V[i]}－${V[k]}${Pn[k]}，${V[j]}${Pn[i]}＝${V[i]}${V[j]}－${V[i]}${Pn[i]} で，${V[k]}${V[i]}＝${V[i]}${V[j]}，${V[k]}${Pn[k]}＝${V[i]}${Pn[i]} だから，${V[i]}${Pn[k]}＝${V[j]}${Pn[i]}　…③\n①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，${X}≡${Y}`;
      const a3 = tgt === 'BDE' ? `△DEF は正三角形だから $\\angle FDE=60°$。$\\angle x=180°-(${a}°+60°)=${120 - a}°$` : `△ADF≡△BED より $\\angle BED=\\angle ADF=${a}°$。△DEF は正三角形だから $\\angle DEF=60°$，$\\angle x=180°-(${a}°+60°)=${120 - a}°$`;
      return {
        instr: '右の図のように，正三角形 ABC の辺 AB，BC，CA 上に，AD＝BE＝CF となる点 D，E，F をそれぞれとります。',
        fig: exFit(objs, [], 0.9, 220),
        items: [
          { q: `${X}≡${Y} であることを証明しなさい。`, a: proof,
            e: `【考え方】${X} と ${Y} で，等しい 2 辺とその間の角を見つける。\n仮定から ${V[i]}${Pn[i]}＝${V[j]}${Pn[j]}\n正三角形の角だから $\\angle ${V[i]}=\\angle ${V[j]}=60°$\n${V[i]}${Pn[k]}＝${V[k]}${V[i]}－${V[k]}${Pn[k]}，${V[j]}${Pn[i]}＝${V[i]}${V[j]}－${V[i]}${Pn[i]} で，正三角形の辺と仮定から ${V[i]}${Pn[k]}＝${V[j]}${Pn[i]}\n2 組の辺とその間の角がそれぞれ等しいから，合同がいえる。`, sp: 32, pts: 8, lv: 3 },
          { q: '△DEF が正三角形であることを説明しなさい。', a: '前の問いと同じようにして，△ADF≡△BED≡△CFE がいえる。合同な図形の対応する辺は等しいから，DF＝ED＝FE となり，3 つの辺が等しいので，△DEF は正三角形である。',
            e: '【考え方】3 つの三角形 ADF，BED，CFE が合同であることから，△DEF の 3 辺が等しいことを示す。\nAD＝BE＝CF（仮定），$\\angle A=\\angle B=\\angle C=60°$，AF＝BD＝CE（辺全体から等しい長さをひく）\nだから △ADF≡△BED≡△CFE（2 組の辺とその間の角）\n対応する辺は等しいから DF＝ED＝FE\n3 つの辺が等しいから，△DEF は正三角形である。', sp: 20, pts: 5, lv: 3 },
          { q: `$\\angle ADF=${a}°$ のとき，$\\angle x$ の大きさを求めなさい。`, a: `$\\angle x=${120 - a}°$`,
            e: `【考え方】${tgt === 'BDE' ? '△DEF が正三角形であることと，一直線の角 180°，三角形の内角の和を使う。\n点 D で，A，D，B は一直線上だから $\\angle ADF+\\angle FDE+\\angle BDE=180°$' : '合同な三角形の対応する角が等しいことと，正三角形の角 60°，一直線の角を使う。\n△ADF≡△BED の対応する角は等しいから $\\angle BED=\\angle ADF=' + a + '°$\n△DEF は正三角形だから $\\angle DEF=60°$\n点 E で，B，E，C は一直線上だから'}\n${tgt === 'BDE' ? `△DEF は正三角形だから $\\angle FDE=60°$\n$\\angle x=\\angle BDE=180°-(${a}°+60°)=${120 - a}°$` : `$\\angle x=\\angle CEF=180°-(${a}°+60°)=${120 - a}°$`}`, sp: 12, pts: 4, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 二等辺三角形が 2 つある図で，方程式をつくって角を求める ---- */
  T({ id: 'shoumei_x_iso_eq', unit: 'shoumei', sub: 'nitohen', level: 3, name: '二等辺三角形が重なった図の角（方程式で求める）', kw: '二等辺三角形 底角 外角 方程式 角度', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) {
      const x = 2 * r.int(15, 24), c = (180 - 3 * x) / 2, bb = (180 - x) / 2, kind = r.pick(['DA', 'BC']), [A, B, C] = cTriByAngles([0, 0], [4.2, 0], bb, bb);
      const D = kind === 'DA' ? G2.inter(B, G2.pr(B, 1, bb - x), A, C) : G2.inter(B, G2.pr(B, 1, bb - c), A, C), M = { A, B, C, D };
      if (kind === 'DA') { ck(G2.dist(D, A), G2.dist(D, B), 'DA＝DB'); ckA(M, 'B', 'D', 'C', c); } else { ck(G2.dist(B, D), G2.dist(B, C), 'BD＝BC'); ckA(M, 'B', 'A', 'D', c); }
      ckA(M, 'A', 'B', 'C', x);
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(B, D), MK(A, B, 1), MK(A, C, 1),
        LB(M, 'A', ['B', 'C']), LB(M, 'B', ['A', 'C', 'D']), LB(M, 'C', ['A', 'B']), LB(M, 'D', ['A', 'B', 'C']), cAng(A, B, C, 'x', 0.8)];
      if (kind === 'DA') {
        objs.push(MK(D, A, 2), MK(D, B, 2), cAng(B, D, C, `${c}°`, 1.3));
        return { q: `右の図の △ABC で，AB＝AC です。辺 AC 上に DA＝DB となる点 D をとると，$\\angle DBC=${c}°$ になりました。$\\angle x$ の大きさを求めなさい。`,
          a: `$\\angle x=${x}°$`,
          e: `【考え方】$\\angle x=x°$ として，二等辺三角形の底角を 2 通りに表して方程式をつくる。\nDA＝DB より $\\angle ABD=\\angle A=x°$\nAB＝AC より $\\angle ABC=(180-x)\\div 2$（度）\n$\\angle ABC=\\angle ABD+\\angle DBC$ だから $\\frac{180-x}{2}=x+${c}$\n両辺を 2 倍して $180-x=2x+${2 * c}$\n$3x=${180 - 2 * c}$ より $x=${x}$\nよって $\\angle x=${x}°$`, fig: exFit(objs, [], 0.9, 200) };
      }
      objs.push(MK(B, D, 2), MK(B, C, 2), cAng(B, A, D, `${c}°`, 1.3));
      return { q: `右の図の △ABC で，AB＝AC です。辺 AC 上に BD＝BC となる点 D をとると，$\\angle ABD=${c}°$ になりました。$\\angle x$ の大きさを求めなさい。`,
        a: `$\\angle x=${x}°$`,
        e: `【考え方】$\\angle x=x°$ として，$\\angle C$ を 2 通りに表して方程式をつくる。\nAB＝AC より $\\angle C=(180-x)\\div 2$（度）\nBD＝BC より $\\angle BDC=\\angle C$\n$\\angle BDC$ は △ABD の外角だから $\\angle BDC=x+${c}$（度）\nよって $\\frac{180-x}{2}=x+${c}$\n両辺を 2 倍して $180-x=2x+${2 * c}$\n$3x=${180 - 2 * c}$ より $x=${x}$\nよって $\\angle x=${x}°$`, fig: exFit(objs, [], 0.9, 200) };
    } });

  /* ---- 正三角形の折り返し ---- */
  T({ id: 'shoumei_x_fold_equi', unit: 'shoumei', sub: 'nitohen', level: 3, name: '正三角形を折り返した図の角', kw: '折り返し 正三角形 60度 角度 三角形の内角', instr: QI, grid: 1, sp: 18, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const a = 2 * r.int(20, 50), sn = (d) => Math.sin((d * Math.PI) / 180), u = sn(a) / (sn(120 - a) + sn(60)) * 7;
        const A = [3.5, 3.5 * Math.sqrt(3)], B = [0, 0], C = [7, 0], A1 = [u, 0], m = G2.mid(A, A1), m2 = G2.add(m, [-(A1[1] - A[1]), A1[0] - A[0]]);
        const D = G2.inter(m, m2, A, B), E = G2.inter(m, m2, A, C);
        return { a, M: { A, B, C, D, E, 'A′': A1 } };
      }, (z) => { const M = z.M, tD = G2.dist(z.M.A, M.D) / 7, tE = G2.dist(M.A, M.E) / 7; return M['A′'][0] > 1.2 && M['A′'][0] < 5.8 && tD > 0.25 && tD < 0.85 && tE > 0.25 && tE < 0.85 && Math.abs(M['A′'][0] - 3.5) > 0.4; });
      const { a } = o, mir = r.chance(0.5);
      ckA(o.M, 'D', 'B', 'A′', a); ckA(o.M, 'E', 'A', 'D', (60 + a) / 2); ckA(o.M, 'E', 'C', 'A′', 120 - a); ck(G2.dist(o.M.D, o.M.A), G2.dist(o.M.D, o.M['A′']), 'DA＝DA′');
      /* 左右反転するときは，名前 B↔C，D↔E を入れかえる */
      const M = mir ? mapM(o.M, (p) => [7 - p[0], p[1]]) : o.M, nm = (s) => (mir ? swapBCDE(s) : s), N = {};
      Object.keys(M).forEach((k) => { N[nm(k)] = M[k]; });
      const L = (s) => nm(s), objs = [DK.poly([M.D, M.B, M.C, M.E], [], 'none', { w: 1.6 }), DK.poly([M.D, M['A′'], M.E], [], 'soft', { w: 1.6 }), DK.seg(M.D, M.A, { dash: true, w: 1 }), DK.seg(M.A, M.E, { dash: true, w: 1 }),
        LB(N, 'A', ['D', 'E']), LB(N, 'B', ['C', 'D']), LB(N, 'C', ['B', 'E']), LB(N, 'D', ['A', 'B', 'E', 'A′']), LB(N, 'E', ['A', 'C', 'D', 'A′']), LB(N, 'A′', ['B', 'C', 'D', 'E']),
        cAng(M.D, M.B, M['A′'], `${a}°`, 0.7), cAng(M.E, M.A, M.D, 'x', 0.8)];
      return { q: `右の図は，正三角形 ABC を，辺 AB 上の点 D と辺 AC 上の点 E を結ぶ線分 DE を折り目として折り返し，頂点 A を辺 BC 上の点 A′ に重ねたものです。$\\angle ${L('BD')}A′=${a}°$ のとき，$\\angle x$ の大きさを求めなさい。`,
        a: `$\\angle x=${(60 + a) / 2}°$`,
        e: nm(`【考え方】折り返した角は等しいことと，正三角形の角 60°，三角形の内角の和を順に使う。\n折り返したから $\\angle DA′E=\\angle A=60°$\n△DBA′ で $\\angle BA′D=180°-(60°+${a}°)=${120 - a}°$\nB，A′，C は一直線上だから $\\angle CA′E=180°-(${120 - a}°+60°)=${a}°$\n△EA′C で $\\angle A′EC=180°-(60°+${a}°)=${120 - a}°$\n$\\angle AEA′=180°-${120 - a}°=${60 + a}°$\n折り返したから $\\angle x=\\angle AED=${60 + a}°\\div 2=${(60 + a) / 2}°$`),
        fig: exFit(objs, [], 0.9, 230) };
    } });

  /* ---- 正方形と 45° の角（回転して合同） ---- */
  T({ id: 'shoumei_x_ex_sq45', unit: 'shoumei', sub: 'nyushi', level: 4, name: '正方形の中の 45° の角（補助線で合同をつくる）', kw: '入試 正方形 45度 合同 補助線 回転 角度 2組の辺とその間の角', instr: QI, grid: 1, sp: 20, pts: 5,
    gen(r) {
      const t = tryUntil(() => r.int(12, 33), (v) => v !== 22 && v !== 23), s = 6, tn = (d) => Math.tan((d * Math.PI) / 180);
      const A = [0, s], B = [0, 0], C = [s, 0], D = [s, s], E = [s * tn(t), 0], Fp = [s, s - s * tn(45 - t)], M = { A, B, C, D, E, F: Fp };
      ckA(M, 'A', 'E', 'F', 45); ckA(M, 'A', 'B', 'E', t);
      const tg = r.pick(['AEF', 'AFE', 'CEF', 'CFE']), val = { AEF: 90 - t, AFE: 45 + t, CEF: 2 * t, CFE: 90 - 2 * t }[tg];
      ckA(M, tg[1], tg[0], tg[2], val);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.poly([A, E, Fp], [], 'soft', { w: 1.4 }),
        LB(M, 'A', ['B', 'D', 'E', 'F']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['B', 'D']), LB(M, 'D', ['A', 'C']), LB(M, 'E', ['B', 'C', 'A', 'F']), LB(M, 'F', ['C', 'D', 'A', 'E']),
        cAng(A, B, E, `${t}°`, 1.4), cAng(A, E, Fp, '45°', 0.9), cAng(M[tg[1]], M[tg[0]], M[tg[2]], 'x', 0.7)];
      const base = `辺 CD の D の方への延長上に，DG＝BE となる点 G をとる。△ABE と △ADG で，AB＝AD，BE＝DG，$\\angle ABE=\\angle ADG=90°$ だから △ABE≡△ADG。よって AE＝AG，$\\angle DAG=\\angle BAE=${t}°$，$\\angle AGD=\\angle AEB=${90 - t}°$。$\\angle GAF=${t}°+(90°-45°-${t}°)=45°=\\angle EAF$ だから，△AEF と △AGF で AE＝AG，AF は共通，$\\angle EAF=\\angle GAF$ より △AEF≡△AGF。`;
      const fin = { AEF: `よって $\\angle x=\\angle AEF=\\angle AGF=${90 - t}°$`,
        AFE: `よって $\\angle x=\\angle AFE=\\angle AFG$。$\\angle DAF=90°-45°-${t}°=${45 - t}°$ だから，$\\angle x=\\angle AFD=90°-${45 - t}°=${45 + t}°$`,
        CEF: `よって $\\angle AEF=\\angle AGF=${90 - t}°$。$\\angle x=180°-${90 - t}°\\times 2=${2 * t}°$`,
        CFE: `よって $\\angle AFE=\\angle AFD=90°-${45 - t}°=${45 + t}°$。$\\angle x=180°-${45 + t}°\\times 2=${90 - 2 * t}°$` }[tg];
      return { q: `右の図のように，正方形 ABCD の辺 BC，CD 上にそれぞれ点 E，F を，$\\angle EAF=45°$ となるようにとります。$\\angle BAE=${t}°$ のとき，$\\angle x$ の大きさを求めなさい。`, a: `$\\angle x=${val}°$`,
        e: `【考え方】CD を D の方へのばし，DG＝BE となる点 G をとって，合同な三角形を 2 組つくる。\n△ABE と △ADG で，AB＝AD，BE＝DG，$\\angle ABE=\\angle ADG=90°$ だから △ABE≡△ADG\nよって AE＝AG，$\\angle DAG=\\angle BAE=${t}°$\n$\\angle AEB=90°-${t}°=${90 - t}°$ だから $\\angle AGD=\\angle AEB=${90 - t}°$\n$\\angle DAF=90°-45°-${t}°=${45 - t}°$ より $\\angle GAF=${t}°+${45 - t}°=45°=\\angle EAF$\n△AEF と △AGF で，AE＝AG，AF は共通，$\\angle EAF=\\angle GAF$ だから △AEF≡△AGF\n${{ AEF: `よって $\\angle x=\\angle AEF=\\angle AGF=${90 - t}°$`, AFE: `よって $\\angle x=\\angle AFE=\\angle AFG=\\angle AFD$\n△AFD で $\\angle AFD=90°-${45 - t}°=${45 + t}°$`, CEF: `よって $\\angle AEF=\\angle AGF=\\angle AGD=${90 - t}°$\n$\\angle x=180°-${90 - t}°\\times 2=${2 * t}°$`, CFE: `よって $\\angle AFE=\\angle AFG=\\angle AFD=90°-${45 - t}°=${45 + t}°$\n$\\angle x=180°-${45 + t}°\\times 2=${90 - 2 * t}°$` }[tg]}`, fig: exFit(objs, [], 0.9, 205) };
    } });

  /* ---- 直角二等辺三角形と，頂点を通る直線への 2 本の垂線（K 字形の合同） ---- */
  T({ id: 'shoumei_x_ex_rt_iso_line', unit: 'shoumei', sub: 'nyushi', level: 4, name: '直角二等辺三角形と直線への垂線（合同を見つけて面積）', kw: '入試 直角二等辺三角形 垂線 直角三角形の合同 斜辺と1つの鋭角 台形 面積', instr: QI, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const { p, q } = tryUntil(() => ({ p: r.int(2, 9), q: r.int(2, 9) }), (z) => z.p !== z.q && (z.p + z.q) % 2 === 0 && Math.max(z.p, z.q) <= 2.5 * Math.min(z.p, z.q));
      const sc = 6 / (p + q), A = [0, 0], B = [-q * sc, p * sc], D = [-q * sc, 0], C = [p * sc, q * sc], E = [p * sc, 0], M = { A, B, C, D, E };
      ck(G2.dist(A, B), G2.dist(A, C), 'AB＝AC'); ckA(M, 'A', 'B', 'C', 90); ckA(M, 'D', 'B', 'A', 90); ckA(M, 'E', 'C', 'A', 90); ckL(M, 'B', 'D', p * sc); ckL(M, 'C', 'E', q * sc);
      const Tz = ((p + q) * (p + q)) / 2, S = (p * p + q * q) / 2;
      ck(G2.area([A, B, C]) / (sc * sc), S, '△ABC'); ck(G2.area([B, D, E, C]) / (sc * sc), Tz, '台形');
      const Lp = [D[0] - 1.4, 0], Rp = [E[0] + 1.4, 0];
      const objs = [SG(Lp, Rp, { w: 1.4 }), DK.txt([Rp[0] + 0.45, 0.05], 'ℓ', { sz: 16 }), DK.poly([A, B, C], [], 'none', { w: 1.6 }), TH(B, D), TH(C, E), DK.ra(A, B, C), DK.ra(D, B, E), DK.ra(E, C, A), MK(A, B), MK(A, C),
        DK.pt(A, 'A', 270, { pd: 15 }), LB(M, 'B', ['A', 'C', 'D']), LB(M, 'C', ['A', 'B', 'E']), DK.pt(D, 'D', 270, { pd: 15 }), DK.pt(E, 'E', 270, { pd: 15 })];
      return { q: `右の図のように，$\\angle BAC=90°$，AB＝AC の直角二等辺三角形 ABC の頂点 A を通る直線 ℓ に，頂点 B，C から垂線 BD，CE をひきます。BD＝${p} cm，CE＝${q} cm のとき，△ABC の面積を求めなさい。`,
        a: `${decStr(F(S))} cm²`,
        e: `【考え方】△ABD≡△CAE を見つけて AD，AE の長さを求め，台形 BDEC から 2 つの直角三角形をひく。\n△ABD と △CAE で，$\\angle ADB=\\angle CEA=90°$，AB＝CA\nD，A，E は一直線上で $\\angle BAC=90°$ だから $\\angle BAD=90°-\\angle CAE$\n△ACE の内角の和より $\\angle ACE=90°-\\angle CAE$ だから $\\angle BAD=\\angle ACE$\n直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいから △ABD≡△CAE\nよって AD＝CE＝${q} cm，AE＝BD＝${p} cm，DE＝${p + q} cm\n台形 BDEC＝$(${p}+${q})\\times ${p + q}\\div 2=${decStr(F(Tz))}$\n△ABD＝△CAE＝$${p}\\times ${q}\\div 2=${decStr(F(p * q, 2))}$\n△ABC＝$${decStr(F(Tz))}-${decStr(F(p * q, 2))}\\times 2=${decStr(F(S))}$（cm²）`, fig: exFit(objs, [], 0.9, 230) };
    } });

  /* ---- 正方形の中の垂直な 2 本の線分（合同を見つけて面積） ---- */
  T({ id: 'shoumei_x_ex_sq_perp', unit: 'shoumei', sub: 'nyushi', level: 4, name: '正方形の中の垂直な 2 本の線分（合同を見つけて面積）', kw: '入試 正方形 垂直 合同 1組の辺とその両端の角 面積', instr: QI, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const sz = r.int(6, 10), pe = r.int(Math.ceil(0.4 * sz), sz - 2), sc = 6 / sz;
      const A = [0, sz * sc], B = [0, 0], C = [sz * sc, 0], D = [sz * sc, sz * sc], E = [pe * sc, 0], Fp = G2.inter(B, G2.add(B, [sz, pe]), C, D), G = G2.inter(A, E, B, Fp), M = { A, B, C, D, E, F: Fp, G };
      ckA(M, 'G', 'A', 'B', 90); ckL(M, 'C', 'F', pe * sc);
      const S2 = 2 * sz * sz - sz * pe - (sz - pe) * pe, S = F(S2, 2);
      ck(G2.area([A, E, Fp, D]) / (sc * sc), S.v, '四角形 AEFD');
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.poly([A, E, Fp, D], [], 'soft', { w: 1.2 }), TH(A, E), TH(B, Fp), DK.ra(G, A, B),
        LB(M, 'A', ['B', 'D', 'E']), LB(M, 'B', ['A', 'C', 'F']), LB(M, 'C', ['B', 'D']), LB(M, 'D', ['A', 'C']), LB(M, 'E', ['B', 'C', 'A']), LB(M, 'F', ['C', 'D', 'B']), cPtIn(G, 'G', A, Fp)];
      const f = (v) => decStr(F(v));
      return { q: `右の図のように，1 辺が ${sz} cm の正方形 ABCD の辺 BC 上に BE＝${pe} cm となる点 E をとり，頂点 B を通り AE に垂直な直線と辺 CD の交点を F とします。四角形 AEFD の面積を求めなさい。`,
        a: `${f(S)} cm²`,
        e: `【考え方】△ABE≡△BCF を見つけて CF，EC の長さを求め，正方形から 2 つの三角形をひく。\nAE と BF の交点を G とする。△ABE と △BCF で，AB＝BC，$\\angle ABE=\\angle BCF=90°$\n△ABG で $\\angle BAE=90°-\\angle ABG$，また $\\angle CBF=90°-\\angle ABG$ だから $\\angle BAE=\\angle CBF$\n1 組の辺とその両端の角がそれぞれ等しいから △ABE≡△BCF\nよって CF＝BE＝${pe} cm，EC＝$${sz}-${pe}=${sz - pe}$（cm）\n四角形 AEFD＝正方形 ABCD－△ABE－△ECF\n$=${sz * sz}-${sz}\\times ${pe}\\div 2-${sz - pe}\\times ${pe}\\div 2=${f(S)}$（cm²）`, fig: exFit(objs, [], 0.9, 220) };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 平行四辺形と対角線への垂線 ---- */
  T({ id: 'shoumei_x_ex_para_perp', kind: 'block', unit: 'shoumei', sub: 'nyushi', level: 4, name: '平行四辺形と対角線への 2 本の垂線（証明と面積）', kw: '入試 証明 平行四辺形 垂線 直角三角形の合同 平行四辺形になるための条件 面積',
    gen(r) {
      const o = tryUntil(() => {
        const m = r.pick([2, 3, 4, 5]), d = r.int(80, 95) / 10, h = r.int(22, 42) / 10, e = d / (m + 1);
        const B0 = [0, 0], D0 = [d, 0], A0 = [e, h], C0 = [d - e, -h], rot = -G2.deg(B0, C0);
        const M = mapM({ A: A0, B: B0, C: C0, D: D0, E: [e, 0], F: [d - e, 0] }, (p) => G2.rot(p, [0, 0], rot));
        return { m, d, h, e, M };
      }, (z) => { const b = G2.ang(z.M.B, z.M.A, z.M.C), bc = G2.dist(z.M.B, z.M.C); return b > 48 && b < 78 && G2.ang(z.M.A, z.M.B, z.M.D) > 45 && (z.d * z.h) / (bc * bc) > 0.42; });
      const { m, M } = o, S = r.pick([24, 30, 36, 48, 60, 72, 90, 120].filter((v) => v % (m + 1) === 0 && (v * (m - 1)) % (m + 1) === 0));
      ckA(M, 'E', 'A', 'B', 90); ckA(M, 'F', 'C', 'D', 90); ck(G2.dist(M.B, M.E) * m, G2.dist(M.E, M.D), 'BE：ED');
      ck(G2.area([M.A, M.E, M.C, M.F]) / G2.area([M.A, M.B, M.C, M.D]), (m - 1) / (m + 1), '面積比');
      const objs = [DK.poly([M.A, M.B, M.C, M.D], [], 'none', { w: 1.6 }), TH(M.B, M.D), TH(M.A, M.E), TH(M.C, M.F), DK.ra(M.E, M.A, M.D), DK.ra(M.F, M.C, M.B),
        LB(M, 'A', ['B', 'D', 'E']), LB(M, 'B', ['A', 'C', 'D']), LB(M, 'C', ['B', 'D', 'F']), LB(M, 'D', ['A', 'C', 'B']), LB(M, 'E', ['A', 'B', 'D']), LB(M, 'F', ['C', 'B', 'D'])];
      const ans = (S * (m - 1)) / (m + 1);
      return {
        instr: '右の図のように，平行四辺形 ABCD の頂点 A，C から対角線 BD に垂線 AE，CF をひきます。',
        fig: exFit(objs, [], 0.9, 250),
        items: [
          { q: '△ABE≡△CDF であることを証明しなさい。', a: '△ABE と △CDF において，\n仮定から，$\\angle AEB=\\angle CFD=90°$　…①\n平行四辺形の対辺は等しいから，AB＝CD　…②\nAB∥DC より，錯角は等しいから，$\\angle ABE=\\angle CDF$　…③\n①，②，③より，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいから，△ABE≡△CDF',
            e: '【考え方】2 つの直角三角形 ABE，CDF で，斜辺と 1 つの鋭角が等しいことを示す。\n垂線だから $\\angle AEB=\\angle CFD=90°$\n斜辺 AB＝CD（平行四辺形の対辺）\nAB∥DC より，錯角は等しいから $\\angle ABE=\\angle CDF$\nだから，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しい。', sp: 32, pts: 8, lv: 3 },
          { q: '四角形 AECF が平行四辺形であることを証明しなさい。', a: '△ABE≡△CDF より，合同な図形の対応する辺は等しいから，AE＝CF　…①\nAE⊥BD，CF⊥BD だから，AE∥CF　…②\n①，②より，1 組の対辺が平行で，その長さが等しいから，四角形 AECF は平行四辺形である。',
            e: '【考え方】四角形 AECF の 1 組の対辺 AE，CF が平行で，長さが等しいことを示す。\n△ABE≡△CDF の対応する辺は等しいから AE＝CF\nAE⊥BD，CF⊥BD で，同じ直線に垂直な 2 直線は平行だから AE∥CF\n1 組の対辺が平行で，その長さが等しいから，平行四辺形になる。', sp: 20, pts: 6, lv: 3 },
          { q: `BE：ED＝1：${m}，平行四辺形 ABCD の面積が ${S} cm² のとき，四角形 AECF の面積を求めなさい。`,
            a: `${ans} cm²`,
            e: `【考え方】BE の長さを $a$，垂線 AE の長さを $h$ とおいて，2 つの四角形の面積を $a$，$h$ で表し，比を求める。\n△ABE≡△CDF より BE＝DF。BE：ED＝1：${m} だから，BE＝DF＝$a$，BD＝$${m + 1}a$\nEF＝BD－BE－DF＝$${m + 1}a-2a=${m - 1 === 1 ? '' : m - 1}a$\n平行四辺形 ABCD＝△ABD＋△CBD＝$${m + 1}a\\times h\\div 2\\times 2=${m + 1}ah$\n四角形 AECF＝△AEF＋△CEF＝$${m - 1 === 1 ? '' : m - 1}a\\times h\\div 2\\times 2=${m - 1 === 1 ? '' : m - 1}ah$\n面積の比は $${m - 1}:${m + 1}$ だから $${S}\\times ${tx(F(m - 1, m + 1))}=${ans}$（cm²）`, sp: 18, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 正三角形を回転させた図（証明・平行・面積） ---- */
  T({ id: 'shoumei_x_ex_equi_rotate', kind: 'block', unit: 'shoumei', sub: 'nyushi', level: 4, name: '正三角形 ABC と正三角形 ADE（証明・平行・面積）', kw: '入試 証明 正三角形 合同 回転 平行 錯角 面積 等積',
    gen(r) {
      const [p, q] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 1], [3, 4], [4, 3]]), s = 6, A = [3, 3 * Math.sqrt(3)], B = [0, 0], C = [s, 0], D = [(s * p) / (p + q), 0];
      const E = G2.rot(D, A, 60), M = { A, B, C, D, E }, ask = r.pick(['ABCE', 'ADCE']);
      ckL(M, 'C', 'E', G2.dist(B, D)); ckA(M, 'C', 'A', 'E', 60); ck(G2.dist(A, E), G2.dist(A, D), 'AD＝AE'); ckA(M, 'A', 'D', 'E', 60);
      const Sx = r.pick([18, 24, 30, 36, 42, 48, 60, 72].filter((v) => v % (p + q) === 0)), area = ask === 'ABCE' ? Sx + (Sx * p) / (p + q) : Sx;
      ck(G2.area(ask === 'ABCE' ? [A, B, C, E] : [A, D, C, E]) / G2.area([A, B, C]), area / Sx, '面積');
      const objs = [DK.poly([A, D, E], [], 'soft', { w: 1.5 }), DK.poly([A, B, C], [], 'none', { w: 1.6 }), SG(C, E),
        LB(M, 'A', ['B', 'C', 'D', 'E']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['A', 'B', 'D', 'E']), LB(M, 'D', ['A', 'B', 'C', 'E']), LB(M, 'E', ['A', 'C', 'D'])];
      const a3 = `${area} cm²`;
      const e3 = ask === 'ABCE'
        ? `【考え方】△ABD≡△ACE を使って，△ACE の面積を △ABD でおきかえる。\n△ABD≡△ACE より △ACE＝△ABD\n△ABD と △ABC は高さが等しく，底辺の比が BD：BC＝${p}：${p + q} だから\n△ABD＝$${Sx}\\times \\frac{${p}}{${p + q}}=${(Sx * p) / (p + q)}$（cm²）\n四角形 ABCE＝△ABC＋△ACE＝$${Sx}+${(Sx * p) / (p + q)}=${area}$（cm²）`
        : `【考え方】△ABD≡△ACE を使って，△ACE の面積を △ABD でおきかえる。\n△ABD≡△ACE より △ACE＝△ABD\n四角形 ADCE＝△ADC＋△ACE＝△ADC＋△ABD\n△ADC＋△ABD は △ABC と同じだから ${Sx} cm²`;
      return {
        instr: `右の図のように，正三角形 ABC の辺 BC 上に点 D をとり，AD を 1 辺とする正三角形 ADE を，直線 AD について点 B と反対側につくります。`,
        fig: exFit(objs, [], 0.9, 230),
        items: [
          { q: '△ABD≡△ACE であることを証明しなさい。', a: '△ABD と △ACE において，\n正三角形の辺だから，AB＝AC　…①，AD＝AE　…②\n$\\angle BAD=60°-\\angle DAC$，$\\angle CAE=60°-\\angle DAC$ だから，$\\angle BAD=\\angle CAE$　…③\n①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，△ABD≡△ACE', e: '【考え方】△ABD と △ACE で，等しい 2 辺とその間の角を見つける。\nAB＝AC，AD＝AE（どちらも正三角形の辺）\n$\\angle BAD=60°-\\angle DAC$，$\\angle CAE=60°-\\angle DAC$ だから $\\angle BAD=\\angle CAE$\n2 組の辺とその間の角がそれぞれ等しいから合同がいえる。', sp: 32, pts: 8, lv: 3 },
          { q: 'AB∥EC であることを証明しなさい。', a: '△ABD≡△ACE より，合同な図形の対応する角は等しいから，$\\angle ACE=\\angle ABD=60°$。また $\\angle BAC=60°$ だから，$\\angle ACE=\\angle BAC$。錯角が等しいから，AB∥EC', e: '【考え方】合同な三角形の対応する角から，錯角が等しいことを示す。\n△ABD≡△ACE の対応する角は等しいから $\\angle ACE=\\angle ABD=60°$\n$\\angle BAC=60°$ だから $\\angle ACE=\\angle BAC$\n錯角が等しいから AB∥EC', sp: 20, pts: 5, lv: 3 },
          { q: `BD：DC＝${p}：${q}，△ABC の面積が ${Sx} cm² のとき，四角形 ${ask} の面積を求めなさい。`, a: a3, e: e3, sp: 14, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 方眼の上の四角形と等積変形・面積の 2 等分 ---- */
  T({ id: 'shoumei_x_ex_grid_area', kind: 'block', unit: 'shoumei', sub: 'nyushi', level: 4, name: '四角形を等積変形して面積を 2 等分する（方眼）', kw: '入試 等積変形 平行線と面積 方眼 面積を2等分 四角形 三角形',
    gen(r) {
      const o = tryUntil(() => {
        const c = r.int(4, 7), h = r.int(3, 4), a1 = r.int(0, 2), d1 = r.int(c - 1, c + 2), d2 = r.int(1, h);
        const P = [[a1, h], [0, 0], [c, 0], [d1, d2]], cr = (i) => { const p0 = P[i], p1 = P[(i + 1) % 4], p2 = P[(i + 2) % 4]; return (p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0]); };
        if (![0, 1, 2, 3].every((i) => cr(i) > 0)) return null;
        const Ex = F(d1).add(F(d2 * (c - a1), h));
        return { c, h, a1, d1, d2, Ex };
      }, (z) => z && z.Ex.isInt && z.Ex.v >= z.c + 2 && z.Ex.v / 2 >= 1.5 && z.Ex.v / 2 <= z.c - 1);
      const { c, h, a1, d1, d2, Ex } = o, sh = [1, 1], tr = (p) => G2.add(p, sh);
      const A = tr([a1, h]), B = tr([0, 0]), C = tr([c, 0]), D = tr([d1, d2]), E = tr([Ex.v, 0]), P = tr([Ex.v / 2, 0]), M = { A, B, C, D, E, P };
      /* 面積（2 倍）は格子点の座標から正確に */
      const S2 = Math.abs([[a1, h], [0, 0], [c, 0], [d1, d2]].reduce((s, p, i, arr) => { const q = arr[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)), S = F(S2, 2);
      chkEq(F(Ex.v * h, 2), S, '△ABE＝ABCD'); ck(G2.area([A, B, C, D]), S.v, '面積');
      const ce = Ex.v - c, bp = F(Ex.v, 2), abc = F(c * h, 2), acd = S.sub(abc);
      const W = Math.max(Ex.v, d1, c) + 2, Hh = Math.max(h, d2) + 2;
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.8 }), LB(M, 'A', ['B', 'D']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['B', 'D']), LB(M, 'D', ['A', 'C']),
        DK.ans(DK.seg(A, C, { dash: true, w: 1.2 })), DK.ans(DK.seg(D, E, { dash: true, w: 1.2 })), DK.ans(DK.seg(C, E, { w: 1.4 })), DK.ans(DK.seg(A, E, { w: 1.2 })), DK.ans(DK.seg(A, P, { w: 1.4 })),
        DK.ans(DK.pt(E, 'E', 's')), DK.ans(DK.pt(P, 'P', 's'))];
      const f = (v) => decStr(F(v)) || tx(F(v));
      const tri = (() => {
        const pts = [[a1, h], [c, 0], [d1, d2]], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), parts = []; let sum = 0;
        for (let i = 0; i < 3; i++) { const p = pts[i], q = pts[(i + 1) % 3], t = Math.abs(p[0] - q[0]) * Math.abs(p[1] - q[1]) / 2; sum += t; if (t > 0) parts.push(f(F(Math.round(t * 2), 2))); }
        if (Math.abs(W * H - sum - acd.v) > 1e-9) return `△ACD は，方眼から読みとって ${f(acd)} cm²`;
        return `△ACD は，たて ${H} cm，横 ${W} cm の方眼の長方形（${W * H} cm²）からまわりの直角三角形をひいて求める。\n$${W * H}-${parts.join('-')}=${f(acd)}$（cm²）`;
      })();
      return {
        instr: '右の図は，1 目もりが 1 cm の方眼の上に，四角形 ABCD をかいたものです。',
        fig: DK.fig(W, Hh, 20, objs, { grid: true }),
        items: [
          { q: '四角形 ABCD の面積を求めなさい。', a: `${f(S)} cm²`, e: `【考え方】対角線 AC で 2 つの三角形に分けて，面積をたす。\n△ABC は底辺 BC＝${c} cm，高さ ${h} cm だから $${c}\\times ${h}\\div 2=${f(abc)}$（cm²）\n${tri}\n四角形 ABCD＝△ABC＋△ACD＝$${f(abc)}+${f(acd)}=${f(S)}$（cm²）`, sp: 14, pts: 4, lv: 2 },
          { q: '辺 BC を C の方へ延長した直線上に点 E をとり，△ABE の面積が四角形 ABCD の面積と等しくなるようにします。線分 CE の長さを求めなさい。', a: `${ce} cm`, e: `【考え方】D を通り AC に平行な直線で △ACD を △ACE に等積変形し，四角形を 1 つの三角形 ABE にする。\nD を通り AC に平行な直線と，BC の延長との交点を E とする。\nAC∥DE だから △ACD＝△ACE\n四角形 ABCD＝△ABC＋△ACD＝△ABC＋△ACE＝△ABE\n△ABE の底辺を BE，高さを ${h} cm とすると $BE\\times ${h}\\div 2=${f(S)}$ だから\n$BE=${f(S)}\\times 2\\div ${h}=${Ex.v}$（cm）\nCE＝BE－BC＝$${Ex.v}-${c}=${ce}$（cm）`, sp: 14, pts: 5, lv: 3 },
          { q: '辺 BC 上に点 P をとり，直線 AP で四角形 ABCD の面積を 2 等分します。線分 BP の長さを求めなさい。', a: `${f(bp)} cm`, e: `【考え方】四角形 ABCD と同じ面積の △ABE（E は D を通り AC に平行な直線と BC の延長との交点）を考え，その面積を 2 等分する。\nAC∥DE より △ACD＝△ACE だから，四角形 ABCD＝△ABE（BE＝${Ex.v} cm）\n△ABP＝△ABE÷2 にすればよい。\n△ABP と △ABE は高さが等しいから，底辺の比も 1：2\nBP＝BE÷2＝$${Ex.v}\\div 2=${f(bp)}$（cm）`, sp: 16, pts: 5, lv: 4 },
        ],
      };
    } });
})();
