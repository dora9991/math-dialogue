/* ================================================================
   中3　相似な図形 — 追加の問題（すべて自作）
   図は座標から長さ・角どおりに作り，答えは図を測り直して検算する（合わなければ例外 → 作り直し）。
   三平方の定理・円周角は使わない（直角三角形の 3 辺はすべて与える）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('soji_ratio', [1, 1, 1]);
  setLvs('soji_find_tri', [1, 2]);
  setLvs('soji_trapezoid', [2, 3, 3]);
  setLvs('soji_area_tri', [2, 3, 3]);
  setLvs('soji_proof', [2]);
  setLvs('soji_ex_para', [2, 3, 4]);
  setLvs('soji_ex_tri_ratio', [3, 4, 4]);
  setLvs('soji_ex_fold', [3, 4, 4]);
  setLvs('soji_ex_cone', [2, 3, 3]);

  const QI = '次の問いに答えなさい。';
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6 * Math.max(1, Math.abs(exp)))) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  const SG = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.6 }, o || {}));
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.3 }, o || {}));
  const PL = (a, b, n) => DK.seg(a, b, { w: 0.01, mk: 'p' + (n || 1) });
  const MK = (a, b, n) => DK.seg(a, b, { w: 0.01, mk: 't' + (n || 1) });
  const LB = (M, n, nb, segs) => cPtG(M[n], n, nb.map((k) => M[k]), (segs || []).map(([p, q]) => [M[p], M[q]]));
  /* 辺の長さ：inside の点と反対側へふくらむ弧 */
  const lab = (a, b, s, inside, off) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], m = G2.mid(a, b), nr = [dy, -dx];
    const sg = inside && (inside[0] - m[0]) * nr[0] + (inside[1] - m[1]) * nr[1] > 0 ? -1 : 1;
    return DK.dim(a, b, s, sg * (off || 0.12));
  };
  const triS = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return [[x, Math.sqrt(Math.max(0, c * c - x * x))], [0, 0], [a, 0]]; };
  const angOK = (P, lo) => [0, 1, 2].every((i) => G2.ang(P[i], P[(i + 1) % 3], P[(i + 2) % 3]) >= lo);
  const cen = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const mapM = (M, f) => { const o = {}; Object.keys(M).forEach((k) => { o[k] = f(M[k]); }); return o; };
  /* 図の大きさをそろえる（いちばん長い向きを size に） */
  const norm = (M, size) => {
    const ps = Object.values(M), w = Math.max(...ps.map((p) => p[0])) - Math.min(...ps.map((p) => p[0])), h = Math.max(...ps.map((p) => p[1])) - Math.min(...ps.map((p) => p[1]));
    const k = (size || 6) / Math.max(w, h); return { M: mapM(M, (p) => G2.mul(p, k)), k };
  };
  /* 点どうしが近すぎないか（名前が重ならないように） */
  const apart = (pts, d) => { for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (G2.dist(pts[i], pts[j]) < d) return false; return true; };
  /* 数の表し方：整数・有限小数（分母 2，4，5，10）はそのまま，それ以外は分数 */
  const nf = (v) => { const f = F(v); const d = decStr(f); return d !== null && [1, 2, 4, 5, 10].includes(f.d) ? d : tx(f); };
  const pl = (v) => { const s = nf(v); return s.indexOf('\\frac') >= 0 ? `$${s}$` : s; };
  const rs = (a, b) => { const g = gcd(a, b); return `${a / g}：${b / g}`; };
  const rsEq = (a, b) => (gcd(a, b) > 1 ? `${a}：${b}＝${rs(a, b)}` : `${a}：${b}`);
  const times = (n, d) => { const f = F(n, d); return f.d === 1 ? `\\times ${f.n}` : `\\times \\frac{${f.n}}{${f.d}}`; };
  /* 10 分の 1 単位の整数 → 小数の文字列 */
  const dec = (t) => decStr(F(t, 10));
  const C3S = { sss: '3 組の辺の比がすべて等しい', sas: '2 組の辺の比とその間の角がそれぞれ等しい', aa: '2 組の角がそれぞれ等しい' };

  /* ================================================================
     基本・標準
     ================================================================ */

  /* ---- 相似な四角形 ---- */
  T({ id: 'soji_x_quad', unit: 'soji', sub: 'jouken', level: 1, name: '相似な四角形の相似比・辺・角', kw: '相似 四角形 相似比 対応する辺 対応する角 ∽ 内角の和', instr: QI, grid: 1, sp: 14, pts: 6,
    gen(r) {
      const [m, n] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3], [1, 2], [2, 1]]);
      const o = tryUntil(() => {
        const p = r.int(2, 6), q = r.int(2, 6), al = r.int(65, 120), be = r.int(55, 100), ga = r.int(60, 115), de = 360 - al - be - ga;
        const A = G2.pr([0, 0], p, be), C = [q, 0], dA = G2.dir(be + 180 + al), dC = G2.dir(180 - ga);
        const D = G2.inter(A, G2.add(A, dA), C, G2.add(C, dC));
        return { p, q, al, be, ga, de, A, B: [0, 0], C, D, dA, dC };
      }, (z) => {
        if (z.p === z.q || z.de < 60 || z.de > 125 || new Set([z.al, z.be, z.ga, z.de]).size < 4) return false;
        if (Math.max(m, n) * Math.max(z.p, z.q) > 20) return false;
        const mx = Math.max(z.p, z.q), v1 = G2.sub(z.D, z.C), v2 = G2.sub(z.D, z.A), cd = v1[0] * z.dC[0] + v1[1] * z.dC[1], ad = v2[0] * z.dA[0] + v2[1] * z.dA[1];
        return cd > 0.5 * mx && ad > 0.5 * mx && cd < 1.7 * mx && ad < 1.7 * mx;
      }, 4000);
      const { p, q, al, be, ga, de } = o;
      let P1 = [o.A, o.B, o.C, o.D].map((v) => G2.mul(v, m)), P2 = [o.A, o.B, o.C, o.D].map((v) => G2.mul(v, n));
      /* 基本なので，EFGH は ABCD と同じ向きにかく（裏返さない） */
      const xs1 = P1.map((v) => v[0]), xs2 = P2.map((v) => v[0]), w1 = Math.max(...xs1) - Math.min(...xs1), w2 = Math.max(...xs2) - Math.min(...xs2);
      const sh = Math.max(...xs1) + 0.35 * Math.max(w1, w2) - Math.min(...xs2);
      P2 = P2.map((v) => [v[0] + sh, v[1]]);
      const k = 11 / (Math.max(...P2.map((v) => v[0])) - Math.min(...xs1));
      P1 = P1.map((v) => G2.mul(v, k)); P2 = P2.map((v) => G2.mul(v, k));
      ck(G2.dist(P2[0], P2[1]) / G2.dist(P1[0], P1[1]), n / m, 'EF'); ck(G2.ang(P2[3], P2[0], P2[2]), de, '∠H'); ck(G2.ang(P1[0], P1[1], P1[3]), al, '∠A'); ck(G2.ang(P1[2], P1[1], P1[3]), ga, '∠C');
      const c1 = cen(P1), c2 = cen(P2);
      const objs = [DK.poly(P1, ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.poly(P2, ['E', 'F', 'G', 'H'], 'soft', { w: 1.6 }),
        lab(P1[0], P1[1], `${m * p} cm`, c1), lab(P1[1], P1[2], `${m * q} cm`, c1), lab(P2[1], P2[2], `${n * q} cm`, c2),
        cAng(P1[1], P1[0], P1[2], `${be}°`, 0.7), cAng(P1[2], P1[1], P1[3], `${ga}°`, 0.7), cAng(P2[0], P2[1], P2[3], `${al}°`, 0.7)];
      return { q: '右の図で，四角形 ABCD∽四角形 EFGH です。次のものを求めなさい。\n(ア) 四角形 ABCD と四角形 EFGH の相似比　(イ) 辺 EF の長さ　(ウ) $\\angle H$ の大きさ',
        a: `(ア) ${m}：${n}　(イ) ${n * p} cm　(ウ) $${de}°$`,
        e: `【考え方】相似な図形では，対応する辺の比はすべて等しく（相似比），対応する角は等しい。対応する頂点は A→E，B→F，C→G，D→H。\n(ア) 辺 BC に対応する辺は FG。BC：FG＝${m * q}：${n * q}＝${m}：${n}\n(イ) AB：EF＝${m}：${n} より ${m * p}：EF＝${m}：${n} だから EF＝$${m * p}${times(n, m)}=${n * p}$（cm）\n(ウ) $\\angle H$ に対応する角は $\\angle D$。$\\angle A=\\angle E=${al}°$ で，四角形の内角の和は $360°$ だから\n$\\angle D=360°-(${al}°+${be}°+${ga}°)$\n$=${de}°$ より $\\angle H=${de}°$`,
        fig: exFit(objs, [], 0.7, 320) };
    } });

  /* ---- 三角形と比の定理の逆 ---- */
  T({ id: 'soji_x_converse', unit: 'soji', sub: 'heikou', level: 2, name: '平行な線分を見つける（三角形と比の定理の逆）', kw: '平行線と線分の比 逆 平行 三角形 比 見分ける', instr: QI, grid: 1, sp: 12, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const w = r.int(0, 2), [p, q] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [1, 3], [3, 1]]), g1 = r.int(1, 3), g2 = r.int(1, 3);
        const s = { AD: r.int(2, 9), DB: r.int(2, 9), BE: r.int(2, 9), EC: r.int(2, 9), CF: r.int(2, 9), FA: r.int(2, 9) };
        if (w === 0) { s.AD = p * g1; s.DB = q * g1; s.FA = p * g2; s.CF = q * g2; }
        if (w === 1) { s.DB = p * g1; s.AD = q * g1; s.BE = p * g2; s.EC = q * g2; }
        if (w === 2) { s.EC = p * g1; s.BE = q * g1; s.CF = p * g2; s.FA = q * g2; }
        return { w, g1, g2, s };
      }, (z) => {
        const s = z.s, c = [s.AD * s.CF === s.DB * s.FA, s.DB * s.EC === s.AD * s.BE, s.EC * s.FA === s.BE * s.CF];
        if (z.g1 === z.g2 || c.filter(Boolean).length !== 1 || !c[z.w] || Object.values(s).some((v) => v > 12)) return false;
        const AB = s.AD + s.DB, BC = s.BE + s.EC, CA = s.CF + s.FA;
        if (!(AB < BC + CA - 1 && BC < AB + CA - 1 && CA < AB + BC - 1) || !angOK(triS(BC, CA, AB), 38)) return false;
        if (![s.AD / AB, s.BE / BC, s.CF / CA].every((t) => t >= 0.28 && t <= 0.72)) return false;
        /* 平行でない 2 本が，平行に見えないこと */
        const [A1, B1, C1] = triS(BC, CA, AB), D1 = G2.lerp(A1, B1, s.AD / AB), E1 = G2.lerp(B1, C1, s.BE / BC), F1 = G2.lerp(C1, A1, s.CF / CA);
        const dg = (a, b, c2, d) => { const x = Math.abs(G2.deg(a, b) - G2.deg(c2, d)) % 180; return Math.min(x, 180 - x); };
        const pa = [dg(F1, D1, B1, C1), dg(D1, E1, C1, A1), dg(E1, F1, A1, B1)];
        return pa.every((v, i) => i === z.w || v >= 7);
      }, 8000);
      const { w, s } = o, AB = s.AD + s.DB, BC = s.BE + s.EC, CA = s.CF + s.FA, [A0, B0, C0] = triS(BC, CA, AB);
      const D0 = G2.lerp(A0, B0, s.AD / AB), E0 = G2.lerp(B0, C0, s.BE / BC), F0 = G2.lerp(C0, A0, s.CF / CA), { M } = norm({ A: A0, B: B0, C: C0, D: D0, E: E0, F: F0 }, 6);
      const dang = (a, b, c, d) => { const x = Math.abs(G2.deg(a, b) - G2.deg(c, d)) % 180; return Math.min(x, 180 - x); };
      const pa = [dang(M.F, M.D, M.B, M.C), dang(M.D, M.E, M.C, M.A), dang(M.E, M.F, M.A, M.B)];
      pa.forEach((v, i) => { if (i === w) ck(v, 0, '平行'); else if (v < 6) throw new Error('平行に見える'); });
      const c = cen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.D, M.E), TH(M.E, M.F), TH(M.F, M.D),
        LB(M, 'D', ['A', 'B', 'E', 'F']), LB(M, 'E', ['B', 'C', 'D', 'F']), LB(M, 'F', ['C', 'A', 'D', 'E']),
        lab(M.A, M.D, `${s.AD}`, c), lab(M.D, M.B, `${s.DB}`, c), lab(M.B, M.E, `${s.BE}`, c), lab(M.E, M.C, `${s.EC}`, c), lab(M.C, M.F, `${s.CF}`, c), lab(M.F, M.A, `${s.FA}`, c)];
      const pr = [[s.AD, s.DB, s.FA, s.CF], [s.DB, s.AD, s.BE, s.EC], [s.EC, s.BE, s.CF, s.FA]], nm3 = [['FD と BC', 'AD：DB', 'AF：FC'], ['DE と CA', 'BD：DA', 'BE：EC'], ['EF と AB', 'CE：EB', 'CF：FA']];
      const lines = pr.map(([x1, y1, x2, y2], i) => `${nm3[i][0]}：${nm3[i][1]}＝${rs(x1, y1)}，${nm3[i][2]}＝${rs(x2, y2)}` + (x1 * y2 === y1 * x2 ? '（等しい）' : '（等しくない）'));
      return { q: '右の図の △ABC で，点 D，E，F はそれぞれ辺 AB，BC，CA 上の点です（長さの単位は cm）。線分 DE，EF，FD のうち，△ABC の辺に平行なものを，記号 ∥ を使って答えなさい。',
        a: ['FD∥BC', 'DE∥CA', 'EF∥AB'][w], fig: exFit(objs, [], 0.8, 230),
        e: `【考え方】三角形と比の定理の逆（辺上の 2 点が 2 辺を同じ比に分けていれば，その 2 点を結ぶ線分は残りの辺に平行）を使い，3 組を順に調べる。\n${lines.join('\n')}\n比が等しいのは ${['FD と BC', 'DE と CA', 'EF と AB'][w]} だけだから\nよって ${['FD∥BC', 'DE∥CA', 'EF∥AB'][w]}` };
    } });

  /* ---- 直角三角形と垂線（x² の形） ---- */
  T({ id: 'soji_x_right_alt', unit: 'soji', sub: 'jouken', level: 2, name: '直角三角形と斜辺への垂線（AH²＝BH×HC）', kw: '直角三角形 垂線 相似 2組の角 平方根 比例式', instr: QI, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const giveQ = r.chance(0.5);
      const o = giveQ
        ? tryUntil(() => ({ p: r.int(2, 12), q: r.int(2, 12) }), (z) => z.p !== z.q && z.p / z.q >= 0.33 && z.p / z.q <= 3 && sqSimp(z.p * z.q)[1] <= 15 && z.p * z.q <= 150)
        : tryUntil(() => { const h = r.int(3, 12), p = r.int(2, 16); return { h, p, q: (h * h) / p }; }, (z) => Number.isInteger(z.q) && z.q !== z.p && z.q / z.p >= 0.33 && z.q / z.p <= 3 && z.q <= 24);
      const { p, q } = o, h = Math.sqrt(p * q), mir = r.chance(0.5), X = (x) => (mir ? -x : x);
      const M0 = { B: [X(0), 0], H: [X(p), 0], C: [X(p + q), 0], A: [X(p), h] };
      ck(G2.ang(M0.A, M0.B, M0.C), 90, '∠BAC');
      const { M, k } = norm(M0, 6); ck(G2.dist(M.A, M.H) / k, h, 'AH');
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.A, M.H), DK.pt(M.H, 'H', 's'), DK.ra(M.A, M.B, M.C), DK.ra(M.H, M.A, M.C),
        lab(M.B, M.H, `${p} cm`, M.A)];
      if (giveQ) {
        objs.push(lab(M.H, M.C, `${q} cm`, M.A), lab(M.A, M.H, 'x cm', M.C));
        return { q: '右の図の △ABC は $\\angle BAC=90°$ の直角三角形で，AH⊥BC です。$x$ の値を求めなさい。',
          a: `$x=${sqTx(p * q)}$`, fig: exFit(objs, [], 0.8, 230),
          e: `【考え方】斜辺への垂線 AH で，△HBA∽△HAC をつくり，対応する辺の比を使う。\n△HBA と △HAC で $\\angle AHB=\\angle CHA=90°$，$\\angle HBA=90°-\\angle BAH=\\angle HAC$ だから △HBA∽△HAC（2 組の角）\nBH：AH＝AH：HC より $${p}:x=x:${q}$\n$x^{2}=${p}\\times ${q}=${p * q}$\n$x>0$ だから $x=${sqTx(p * q)}$\nよって $x=${sqTx(p * q)}$` };
      }
      objs.push(lab(M.H, M.C, 'x cm', M.A), lab(M.A, M.H, `${dec(Math.round(h * 10))} cm`, M.C));
      return { q: '右の図の △ABC は $\\angle BAC=90°$ の直角三角形で，AH⊥BC です。$x$ の値を求めなさい。',
        a: `$x=${q}$`, fig: exFit(objs, [], 0.8, 230),
        e: `【考え方】斜辺への垂線 AH で，△HBA∽△HAC をつくり，対応する辺の比を使う。\n△HBA と △HAC で $\\angle AHB=\\angle CHA=90°$，$\\angle HBA=90°-\\angle BAH=\\angle HAC$ だから △HBA∽△HAC（2 組の角）\nBH：AH＝AH：HC より $${p}:${Math.round(h)}=${Math.round(h)}:x$\n$${p}x=${Math.round(h)}\\times ${Math.round(h)}=${Math.round(h) ** 2}$ より $x=${q}$\nよって $x=${q}$` };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 台形の 2 辺の中点を結ぶ線分と対角線 ---- */
  T({ id: 'soji_x_trap_mid', unit: 'soji', sub: 'heikou', level: 3, name: '台形の 2 辺の中点を結ぶ線分と対角線（中点連結定理）', kw: '中点連結定理 台形 中点 対角線 長さ', instr: QI, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const { a, b } = tryUntil(() => ({ a: r.int(3, 10), b: r.int(7, 18) }), (z) => (z.a + z.b) % 2 === 0 && z.b - z.a >= 4 && z.b <= 2.6 * z.a);
      const Hh = (b * r.int(42, 58)) / 100, sk = (b * r.int(-12, 12)) / 100;
      const B = [0, 0], C = [b, 0], A = [(b - a) / 2 + sk, Hh], D = [(b - a) / 2 + sk + a, Hh], Mm = G2.mid(A, B), Nn = G2.mid(D, C);
      const P = G2.inter(Mm, Nn, B, D), Q = G2.inter(Mm, Nn, A, C);
      ck(G2.dist(Mm, P), a / 2, 'MP'); ck(G2.dist(Mm, Q), b / 2, 'MQ'); ck(G2.dist(P, Q), (b - a) / 2, 'PQ'); ck(G2.dist(Mm, Nn), (a + b) / 2, 'MN');
      const { M } = norm({ A, B, C, D, M: Mm, N: Nn, P, Q }, 6.5), c = cen([M.A, M.B, M.C, M.D]);
      if (!apart([M.P, M.Q, M.M, M.N], 0.7)) throw new Error('近い');
      const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), TH(M.A, M.C, { w: 1.1 }), TH(M.B, M.D, { w: 1.1 }), TH(M.M, M.N, { w: 1.5 }),
        MK(M.A, M.M, 1), MK(M.M, M.B, 1), MK(M.D, M.N, 2), MK(M.N, M.C, 2),
        LB(M, 'M', ['A', 'B', 'N']), LB(M, 'N', ['D', 'C', 'M']), LB(M, 'P', ['M', 'N', 'B', 'D']), LB(M, 'Q', ['M', 'N', 'A', 'C']),
        lab(M.A, M.D, `${a} cm`, c), lab(M.B, M.C, `${b} cm`, c)];
      return { q: `右の図の四角形 ABCD は AD∥BC の台形で，点 M，N はそれぞれ辺 AB，DC の中点です（MN∥BC）。線分 MN と対角線 BD，AC との交点を，それぞれ P，Q とします。AD＝${a} cm，BC＝${b} cm のとき，次の長さを求めなさい。\n(ア) 線分 MN　(イ) 線分 PQ`,
        a: `(ア) ${nf(F(a + b, 2))} cm　(イ) ${nf(F(b - a, 2))} cm`,
        e: `【考え方】MN∥AD∥BC で，M，N は辺の中点。△ABD，△DBC，△ABC のそれぞれで中点連結定理を使う。\n(ア) △ABD で，M は AB の中点で MP∥AD だから，P は BD の中点で MP＝$\\frac{1}{2}$AD＝${nf(F(a, 2))} cm\n△DBC で，P，N は DB，DC の中点だから PN＝$\\frac{1}{2}$BC＝${nf(F(b, 2))} cm\nMN＝MP＋PN＝$${nf(F(a, 2))}+${nf(F(b, 2))}=${nf(F(a + b, 2))}$（cm）\n(イ) △ABC で，M は AB の中点で MQ∥BC だから MQ＝$\\frac{1}{2}$BC＝${nf(F(b, 2))} cm\nPQ＝MQ－MP＝$${nf(F(b, 2))}-${nf(F(a, 2))}=${nf(F(b - a, 2))}$（cm）`,
        fig: exFit(objs, [], 0.8, 240) };
    } });

  /* ---- 平行四辺形と辺の延長（X 形の相似） ---- */
  T({ id: 'soji_x_para_ext', unit: 'soji', sub: 'heikou', level: 3, name: '平行四辺形と辺の延長との交点（線分の長さ）', kw: '平行四辺形 延長 交点 相似 錯角 対頂角 線分の比', instr: QI, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const [m, n] = r.pick([[2, 1], [3, 1], [3, 2], [4, 3], [2, 3], [3, 4], [4, 1], [5, 3]]), t = m * r.int(2, 4), L = r.int(4, 18), s = t * r.int(55, 130) / 100;
        const w = (s * m) / (m + n), cs = (t * t + w * w - L * L) / (2 * t * w);
        return { m, n, t, L, s, th: (Math.acos(Math.max(-1, Math.min(1, cs))) * 180) / Math.PI, cs };
      }, (z) => Math.abs(z.cs) < 1 && z.th >= 52 && z.th <= 80 && z.t <= 16 && z.L !== z.t && F(z.L * z.n, z.m).d <= 2 && (z.t * z.n) / z.m <= 1.2 * z.t, 6000);
      const { m, n, t, L, s, th } = o, B = [0, 0], C = [t, 0], A = G2.pr(B, s, th), D = G2.add(A, [t, 0]), E = G2.lerp(D, C, m / (m + n)), Fp = G2.inter(A, E, B, C);
      ck(G2.dist(A, E), L, 'AE'); ck(G2.dist(C, Fp), (t * n) / m, 'CF'); ck(G2.dist(E, Fp), (L * n) / m, 'EF'); ck(G2.ang(D, A, C) , th, '∠D');
      const { M } = norm({ A, B, C, D, E, F: Fp }, 6.5), c = cen([M.A, M.B, M.C, M.D]);
      const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), TH(M.C, M.F), TH(M.A, M.F), LB(M, 'E', ['D', 'C', 'A', 'F']), LB(M, 'F', ['C', 'E']), lab(M.A, M.D, `${t} cm`, c)];
      return { q: `右の図の平行四辺形 ABCD で，点 E は辺 CD 上の点で，DE：EC＝${m}：${n} です。直線 AE と辺 BC の延長との交点を F とします。AD＝${t} cm，AE＝${L} cm のとき，次の長さを求めなさい。\n(ア) 線分 CF　(イ) 線分 EF`,
        a: `(ア) ${nf(F(t * n, m))} cm　(イ) ${nf(F(L * n, m))} cm`,
        e: `【考え方】AD∥CF を使って △AED∽△FEC をつくり，相似比で長さを求める。\nAD∥CF で錯角は等しいから $\\angle DAE=\\angle CFE$，対頂角は等しいから $\\angle AED=\\angle FEC$\n2 組の角がそれぞれ等しいから △AED∽△FEC で，相似比は DE：CE＝${m}：${n}\n(ア) AD：FC＝${m}：${n} より $CF=${t}${times(n, m)}=${nf(F(t * n, m))}$（cm）\n(イ) AE：FE＝${m}：${n} より $EF=${L}${times(n, m)}=${nf(F(L * n, m))}$（cm）`,
        fig: exFit(objs, [], 0.8, 250) };
    } });

  /* ---- 台形の対角線と面積 ---- */
  T({ id: 'soji_x_trap_area', unit: 'soji', sub: 'menseki', level: 3, name: '台形の対角線で分けた三角形の面積（相似比と高さの共通）', kw: '面積比 台形 対角線 相似 高さが等しい 三角形', instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const [m, n] = r.pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [3, 7]]), g = tryUntil(() => r.int(2, 4), (v) => n * v <= 15), k = r.int(1, 4);
      const AD = m * g, BC = n * g, S = m * m * k, ABO = m * n * k, tot = (m + n) * (m + n) * k;
      const Hh = BC * r.int(40, 60) / 100, sk = BC * r.int(-15, 15) / 100, B = [0, 0], C = [BC, 0], A = [(BC - AD) / 2 + sk, Hh], D = [(BC - AD) / 2 + sk + AD, Hh], O = G2.inter(A, C, B, D);
      const sAOD = G2.area([A, O, D]);
      ck(G2.area([A, B, O]) / sAOD, ABO / S, '△ABO'); ck(G2.area([A, B, C, D]) / sAOD, tot / S, '台形');
      const { M } = norm({ A, B, C, D, O }, 6), c = cen([M.A, M.B, M.C, M.D]);
      const objs = [DK.poly([M.A, M.O, M.D], [], 'soft', { w: 0.01 }), DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), TH(M.A, M.C), TH(M.B, M.D), LB(M, 'O', ['A', 'B', 'C', 'D']),
        lab(M.A, M.D, `${AD} cm`, c), lab(M.B, M.C, `${BC} cm`, c)];
      return { q: `右の図の四角形 ABCD は AD∥BC の台形で，対角線の交点を O とします。AD＝${AD} cm，BC＝${BC} cm で，△AOD の面積が ${S} cm² のとき，次の面積を求めなさい。\n(ア) △ABO　(イ) 台形 ABCD`,
        a: `(ア) ${ABO} cm²　(イ) ${tot} cm²`,
        e: `【考え方】AD∥BC より △OAD∽△OCB。相似比から線分の比を求め，高さが等しい三角形の面積の比は底辺の比に等しいことと，相似な図形の面積比は相似比の 2 乗であることを使う。\n相似比は AD：CB＝${rsEq(AD, BC)} で，OD：OB＝OA：OC＝${m}：${n}\n(ア) △ABO と △AOD は，頂点 A が同じで底辺 OB，OD が一直線上にあるから高さが共通。OB：OD＝${n}：${m} だから △ABO＝$${S}${times(n, m)}=${ABO}$（cm²）\n(イ) 同じように △DOC：△AOD＝OC：OA＝${n}：${m} だから △DOC＝${ABO} cm²\n△OBC と △OAD の面積比は $${m}^{2}:${n}^{2}$ だから △OBC＝$${S}${times(n * n, m * m)}=${n * n * k}$（cm²）\n台形 ABCD＝$${S}+${ABO}+${ABO}+${n * n * k}=${tot}$（cm²）`,
        fig: exFit(objs, [], 0.8, 240) };
    } });

  /* ---- 影の一部が壁にうつる ---- */
  T({ id: 'soji_x_shadow_wall', unit: 'soji', sub: 'menseki', level: 3, name: '相似の利用（影の一部が壁にうつった木の高さ）', kw: '相似 利用 影 木の高さ 壁 棒', instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      /* 長さはすべて 10 分の 1 m 単位の整数 */
      const o = tryUntil(() => ({ s: r.pick([8, 12, 15, 20, 25]), hp: r.int(3, 9) * 10 + r.pick([0, 0, 5]), w: r.pick([10, 12, 15, 18, 20, 24]) }), (z) => (z.hp * z.s) % 10 === 0 && (z.hp * z.s) / 10 >= 30 && (z.hp * z.s) / 10 <= 140);
      const { s, hp, w } = o, d = (hp * s) / 10, H = hp + w;
      ck((H - w) / d, 10 / s, '光の傾き');
      const { M } = norm({ T0: [0, 0], T1: [0, H], W0: [d, 0], W1: [d, w], W2: [d, Math.min(H, w + 15)], G0: [-6, 0], G1: [d + 6, 0] }, 6.5);
      const objs = [SG(M.G0, M.G1, { w: 1.2 }), DK.seg(M.T0, M.T1, { w: 2.6 }), DK.seg(M.W0, M.W2, { w: 2.2 }), DK.seg(M.T1, M.W1, { dash: true, w: 1.1 }), DK.seg(M.W0, M.W1, { w: 3.2 }),
        DK.txt(G2.add(M.T1, [0, 0.4]), '木', { sz: 13 }), DK.txt(G2.add(M.W2, [0.45, 0]), '壁', { sz: 13 }),
        DK.dim(M.T0, M.W0, `${dec(d)} m`, 0.6), DK.dim(M.W0, M.W1, `${dec(w)} m`, 1.0)];
      return { q: `右の図のように，木の影の一部が，地面に垂直な壁にうつっています。地面にできた影の長さは ${dec(d)} m，壁にうつった影の高さは ${dec(w)} m でした。同じ時刻に，長さ 1 m の棒を地面に垂直に立てると，影の長さは ${dec(s)} m でした。木の高さを求めなさい。`,
        a: `${dec(H)} m`,
        e: `【考え方】壁にうつった影の上のはしを通る水平な直線と木との交点を R とすると，R の地面からの高さは壁にうつった影の高さ ${dec(w)} m。R より上の部分の影が地面の ${dec(d)} m にあたると考える。\n棒の高さ：影の長さ＝1：${dec(s)} だから，R より上の部分の高さを $y$ m とすると $y$：${dec(d)}＝1：${dec(s)}\n$y=${dec(d)}\\div ${dec(s)}=${dec(hp)}$（m）\n木の高さ＝（R の高さ）＋（R より上の部分）＝$${dec(w)}+${dec(hp)}=${dec(H)}$（m）\nよって ${dec(H)} m`,
        fig: exFit(objs, [], 0.8, 200) };
    } });

  /* ---- 三角形に内接する正方形・長方形 ---- */
  T({ id: 'soji_x_insq', unit: 'soji', sub: 'menseki', level: 3, name: '三角形の中にかいた正方形・長方形の辺の長さ', kw: '相似 正方形 長方形 三角形 高さ 方程式', instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const kk = r.chance(0.5) ? 2 : 1;
      const cand = [];
      for (let a0 = 6; a0 <= 30; a0++) for (let h0 = 4; h0 <= 28; h0++) { const y0 = F(a0 * h0, a0 + kk * h0); if (h0 !== a0 && h0 / a0 >= 0.33 && h0 / a0 <= 1.4 && y0.d === 1 && y0.v >= 0.25 * h0 && y0.v <= 0.65 * h0) cand.push([a0, h0]); }
      const [a, h] = r.pick(cand), y = F(a * h, a + kk * h), xh = a * r.int(32, 68) / 100;
      const B = [0, 0], C = [a, 0], A = [xh, h], S = G2.lerp(B, A, y.v / h), R = G2.lerp(C, A, y.v / h), P = [S[0], 0], Q = [R[0], 0], H = [xh, 0];
      ck(G2.dist(S, R), kk * y.v, 'SR'); ck(G2.dist(P, S), y.v, 'PS');
      const { M } = norm({ A, B, C, S, R, P, Q, H }, 6), c = cen([M.A, M.B, M.C]);
      if (!apart([M.H, M.P, M.Q], 0.6)) throw new Error('近い');
      const objs = [DK.poly([M.P, M.Q, M.R, M.S], [], 'soft', { w: 1.4 }), DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.A, M.H, { dash: true, w: 1 }), DK.ra(M.H, M.A, M.C),
        LB(M, 'P', ['B', 'Q', 'S']), LB(M, 'Q', ['C', 'P', 'R']), LB(M, 'R', ['A', 'C', 'Q', 'S']), LB(M, 'S', ['A', 'B', 'P', 'R']), DK.pt(M.H, 'H', 's'),
        DK.dim(M.B, M.C, `${a} cm`, 1.1)];
      const shape = kk === 1 ? '正方形' : '長方形';
      const qq = kk === 1 ? `正方形 PQRS をつくりました。BC＝${a} cm，高さ AH＝${h} cm のとき，正方形の 1 辺の長さを求めなさい。` : `PQ＝2PS の長方形 PQRS をつくりました。BC＝${a} cm，高さ AH＝${h} cm のとき，辺 PS の長さを求めなさい。`;
      const eq = kk === 1 ? `$x:${a}=(${h}-x):${h}$，$${h}x=${a}(${h}-x)$，$${a + h}x=${a * h}$` : `$2x:${a}=(${h}-x):${h}$，$${2 * h}x=${a}(${h}-x)$，$${a + 2 * h}x=${a * h}$`;
      return { q: `右の図のように，△ABC の辺 BC 上に 2 点 P，Q，辺 AC 上に点 R，辺 AB 上に点 S をとって，${qq}`,
        a: `${pl(y)} cm`,
        e: `【考え方】SR∥BC より △ASR∽△ABC。相似な三角形では，高さの比も相似比に等しいことを使う。\nPS の長さを $x$ cm とすると SR＝$${kk === 1 ? '' : 2}x$ cm，△ASR の高さは AH－PS＝$(${h}-x)$ cm\nSR：BC＝(AH－PS)：AH より\n${eq.split('，').join('\n')}\n$x=${nf(y)}$\nよって ${kk === 1 ? '1 辺の長さは' : 'PS の長さは'} ${pl(y)} cm`,
        fig: exFit(objs, [], 0.8, 230) };
    } });

  /* ================================================================
     応用（大問・証明）
     ================================================================ */

  /* ---- 証明（穴うめ）：2 組の辺の比とその間の角 ---- */
  const X_CBD = []; for (let b = 6; b <= 27; b++) for (let c = 3; c < b; c++) if ((c * c) % b === 0) { const d = (c * c) / b; if (d / b >= 0.25 && d / b <= 0.7 && b - d >= 2) X_CBD.push([c, b, d]); }
  T({ id: 'soji_x_proof_fill', kind: 'block', unit: 'soji', sub: 'jouken', level: 3, name: '相似な三角形を見つけて証明する（穴うめ・2 組の辺の比とその間の角）', kw: '証明 穴うめ 相似 2組の辺の比とその間の角 共通な角 長さ',
    gen(r) {
      const o = tryUntil(() => { const [c, b, d] = r.pick(X_CBD); return { c, b, d, a: r.int(4, 24) }; }, (z) => z.a < z.b + z.c - 1 && z.b < z.a + z.c - 1 && F(z.a * z.c, z.b).d <= 2 && angOK(triS(z.a, z.b, z.c), 32), 4000);
      const { c, b, d, a } = o, sS = r.pick(['B', 'C']), sL = sS === 'B' ? 'C' : 'B';
      /* S：短い辺の端，L：長い辺の端。D は辺 AL 上 */
      const [A0, B0, C0] = sS === 'B' ? triS(a, b, c) : triS(a, c, b), P = { A: A0, B: B0, C: C0 };
      P.D = G2.lerp(P.A, P[sL], d / b);
      const { M, k } = norm(P, 6);
      ck(G2.ang(M[sS], M.A, M.D), G2.ang(M[sL], M.A, M[sS]), '∠ASD＝∠ALS'); ck(G2.dist(M[sS], M.D) / k, (a * c) / b, 'SD');
      const cc = cen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M[sS], M.D), LB(M, 'D', ['A', sL, sS]),
        lab(M.A, M[sS], `${c} cm`, cc), lab(M.A, M.D, `${d} cm`, cc), lab(M.D, M[sL], `${b - d} cm`, cc)];
      const proof = `（証明）△A${sS}D と △（ア） において，\nA${sS}：A${sL}＝${rsEq(c, b)}　…①\nAD：A${sS}＝${rsEq(d, c)}　…②\n①，②より，A${sS}：A${sL}＝（イ）　…③\n（ウ）は共通　…④\n③，④より，（エ）がそれぞれ等しいから，\n△A${sS}D∽△（ア）`;
      return { instr: `右の図のように，△ABC の辺 A${sL} 上に点 D をとります。このとき，△A${sS}D と相似な三角形を見つけて，次のように証明しました。\n${proof}`, fig: exFit(objs, [], 0.8, 220),
        items: [
          { q: 'ア〜エにあてはまるものを答えなさい。', a: `ア A${sL}${sS}，イ AD：A${sS}，ウ $\\angle A$，エ 2 組の辺の比とその間の角`, sp: 10, pts: 7, lv: 3,
            e: `【考え方】2 組の辺の比が等しく，その間の角が共通になる三角形の組を探す。対応は A→A，${sS}→${sL}，D→${sS}。\nA${sS}：A${sL}＝${rsEq(c, b)}，AD：A${sS}＝${rsEq(d, c)} で，2 つの比は等しい。よって ア は A${sL}${sS}，イ は AD：A${sS}\n2 つの比にはさまれた角はどちらの三角形にもふくまれる $\\angle A$ で共通。ウ は $\\angle A$\n2 組の辺の比とその間の角がそれぞれ等しいから，エ は 2 組の辺の比とその間の角` },
          { q: `BC＝${a} cm のとき，線分 ${sS}D の長さを求めなさい。`, a: `${nf(F(a * c, b))} cm`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】△A${sS}D∽△A${sL}${sS} の対応する辺の比を使う。${sS}D に対応する辺は BC（${sL}${sS}）。\n相似比は A${sS}：A${sL}＝${c}：${b}＝${rs(c, b)}\n${sS}D：${sL}${sS}＝${rs(c, b)} だから $${sS}D=${a}${times(c, b)}=${nf(F(a * c, b))}$（cm）\nよって ${nf(F(a * c, b))} cm` },
        ] };
    } });

  /* ---- 証明（記述）：平行四辺形と辺の延長 ---- */
  T({ id: 'soji_x_proof_para', kind: 'block', unit: 'soji', sub: 'jouken', level: 3, name: '平行四辺形の中の相似（記述の証明と線分の長さ）', kw: '証明 記述 相似 平行四辺形 錯角 対頂角 2組の角 延長',
    gen(r) {
      const v = r.pick(['a', 'c']);
      /* a：E は BC 上，直線 AE と DC の延長の交点 F。△ABE∽△FCE
         c：E は BC 上，直線 DE と AB の延長の交点 F。△FBE∽△DCE */
      const o = tryUntil(() => {
        const [m, n] = r.pick([[2, 1], [3, 1], [3, 2], [4, 3], [3, 4], [2, 3], [5, 3]]), s = r.int(4, 12), t = r.int(5, 14), L = r.int(4, 14);
        const be = (t * m) / (m + n), ec = t - be, side = v === 'a' ? be : ec, cs = (s * s + side * side - L * L) / (2 * s * side);
        const th0 = (Math.acos(Math.max(-1, Math.min(1, cs))) * 180) / Math.PI;
        return { m, n, s, t, L, cs, th: v === 'a' ? th0 : 180 - th0 };
      }, (z) => Math.abs(z.cs) < 1 && z.th >= 55 && z.th <= 78 && z.t / z.s >= 0.9 && z.t / z.s <= 1.8
        && (v === 'a' ? z.n / z.m <= 1.2 && (z.L * (z.m + z.n)) % z.m === 0 && (z.s * z.n) % z.m === 0 : z.m / z.n <= 1.2 && (z.L * (z.m + z.n)) % z.n === 0 && (z.s * z.m) % z.n === 0), 6000);
      const { m, n, s, t, L, th } = o, B = [0, 0], C = [t, 0], A = G2.pr(B, s, th), D = G2.add(A, [t, 0]), E = G2.lerp(B, C, m / (m + n));
      let Fp, objs;
      if (v === 'a') {
        Fp = G2.inter(A, E, D, C);
        ck(G2.dist(A, E), L, 'AE'); ck(G2.dist(C, Fp), (s * n) / m, 'CF'); ck(G2.dist(A, Fp), (L * (m + n)) / m, 'AF');
      } else {
        Fp = G2.inter(D, E, A, B);
        ck(G2.dist(D, E), L, 'DE'); ck(G2.dist(B, Fp), (s * m) / n, 'BF'); ck(G2.dist(D, Fp), (L * (m + n)) / n, 'DF');
      }
      const { M } = norm({ A, B, C, D, E, F: Fp }, 6.5), c = cen([M.A, M.B, M.C, M.D]);
      objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), lab(M.A, M.B, `${s} cm`, c), LB(M, 'E', ['B', 'C', v === 'a' ? 'A' : 'D', 'F'])];
      if (v === 'a') objs.push(TH(M.C, M.F), TH(M.A, M.F), LB(M, 'F', ['C', 'E']));
      else objs.push(TH(M.B, M.F), TH(M.D, M.F), LB(M, 'F', ['B', 'E']));
      if (v === 'a') {
        return { instr: `右の図のように，平行四辺形 ABCD の辺 BC 上に，BE：EC＝${m}：${n} となる点 E をとり，直線 AE と辺 DC の延長との交点を F とします。AB＝${s} cm，AE＝${L} cm です。`, fig: exFit(objs, [], 0.8, 220),
          items: [
            { q: '△ABE∽△FCE であることを証明しなさい。', a: '△ABE と △FCE において，\nAB∥DF より，錯角は等しいから，$\\angle BAE=\\angle CFE$　…①\n対頂角は等しいから，$\\angle AEB=\\angle FEC$　…②\n①，②より，2 組の角がそれぞれ等しいから，△ABE∽△FCE', sp: 50, pts: 8, lv: 3,
              e: '【考え方】2 組の角がそれぞれ等しいことを示す。\nAB∥DF（F は DC の延長上）だから，錯角は等しく ∠BAE＝∠CFE\n∠AEB と ∠FEC は対頂角で等しい\n以上 2 組の角がそれぞれ等しいから，△ABE∽△FCE' },
            { q: '線分 CF，AF の長さを，それぞれ求めなさい。', a: `CF＝${nf(F(s * n, m))} cm，AF＝${nf(F(L * (m + n), m))} cm`, sp: 22, pts: 8, lv: 3,
              e: `【考え方】△ABE∽△FCE の対応する辺の比を使う。対応は A→F，B→C，E→E で，相似比は BE：CE＝${m}：${n}。\nAB：FC＝${m}：${n} より $CF=${s}${times(n, m)}=${nf(F(s * n, m))}$（cm）\nAE：FE＝${m}：${n} より $EF=${L}${times(n, m)}=${nf(F(L * n, m))}$（cm）\nAF＝AE＋EF＝$${L}+${nf(F(L * n, m))}=${nf(F(L * (m + n), m))}$（cm）\nよって CF＝${nf(F(s * n, m))} cm，AF＝${nf(F(L * (m + n), m))} cm` },
          ] };
      }
      return { instr: `右の図のように，平行四辺形 ABCD の辺 BC 上に，BE：EC＝${m}：${n} となる点 E をとり，直線 DE と辺 AB の延長との交点を F とします。AB＝${s} cm，DE＝${L} cm です。`, fig: exFit(objs, [], 0.8, 190),
        items: [
          { q: '△FBE∽△DCE であることを証明しなさい。', a: '△FBE と △DCE において，\nAF∥DC より，錯角は等しいから，$\\angle BFE=\\angle CDE$　…①\n対頂角は等しいから，$\\angle BEF=\\angle CED$　…②\n①，②より，2 組の角がそれぞれ等しいから，△FBE∽△DCE', sp: 50, pts: 8, lv: 3,
            e: '【考え方】2 組の角がそれぞれ等しいことを示す。\nAF∥DC（F は AB の延長上）だから，錯角は等しく ∠BFE＝∠CDE\n∠BEF と ∠CED は対頂角で等しい\n以上 2 組の角がそれぞれ等しいから，△FBE∽△DCE' },
          { q: '線分 BF，DF の長さを，それぞれ求めなさい。', a: `BF＝${nf(F(s * m, n))} cm，DF＝${nf(F(L * (m + n), n))} cm`, sp: 22, pts: 8, lv: 3,
            e: `【考え方】△FBE∽△DCE の対応する辺の比を使う。対応は F→D，B→C，E→E で，相似比は BE：CE＝${m}：${n}。\nDC＝AB＝${s} cm だから，BF：DC＝${m}：${n} より $BF=${s}${times(m, n)}=${nf(F(s * m, n))}$（cm）\nFE：DE＝${m}：${n} より $FE=${L}${times(m, n)}=${nf(F(L * m, n))}$（cm）\nDF＝DE＋EF＝$${L}+${nf(F(L * m, n))}=${nf(F(L * (m + n), n))}$（cm）\nよって BF＝${nf(F(s * m, n))} cm，DF＝${nf(F(L * (m + n), n))} cm` },
        ] };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 平行四辺形の対角線を 3 つに分ける比 ---- */
  T({ id: 'soji_x_ex_para_ratio3', unit: 'soji', sub: 'nyushi', level: 4, name: '平行四辺形の対角線を 2 本の線分が分ける比（AP：PQ：QC）', kw: '入試 平行四辺形 対角線 線分の比 相似 連比', instr: QI, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const RT = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]];
      const o = tryUntil(() => { const [p, q] = r.pick(RT), [u, v] = r.pick(RT); return { p, q, u, v }; }, (z) => {
        if (z.p === z.q && z.u === z.v) return false;
        const L = lcm(2 * z.p + z.q, z.u + 2 * z.v), ap = (z.p * L) / (2 * z.p + z.q), qc = (z.v * L) / (z.u + 2 * z.v), pq = L - ap - qc;
        return L <= 40 && pq >= 0.2 * L;
      });
      const { p, q, u, v } = o, L = lcm(2 * p + q, u + 2 * v), ap = (p * L) / (2 * p + q), qc = (v * L) / (u + 2 * v), pq = L - ap - qc, g = gcd(gcd(ap, pq), qc);
      const W = 7, Hh = r.int(38, 48) / 10, sk = r.int(12, 22) / 10, B = [0, 0], C = [W, 0], A = [sk, Hh], D = [sk + W, Hh];
      const E = G2.lerp(A, D, p / (p + q)), Fp = G2.lerp(D, C, u / (u + v)), P = G2.inter(B, E, A, C), Q = G2.inter(B, Fp, A, C), AC = G2.dist(A, C);
      ck(G2.dist(A, P) / AC, ap / L, 'AP'); ck(G2.dist(Q, C) / AC, qc / L, 'QC'); ck(G2.dist(P, Q) / AC, pq / L, 'PQ');
      const M = { A, B, C, D, E, F: Fp, P, Q };
      if (!apart([P, Q, E, Fp, A, D, C], 0.55)) throw new Error('近い');
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), TH(A, C), TH(B, E), TH(B, Fp),
        LB(M, 'E', ['A', 'D', 'B']), LB(M, 'F', ['D', 'C', 'B']), LB(M, 'P', ['A', 'C', 'B', 'E']), LB(M, 'Q', ['A', 'C', 'B', 'F'])];
      const eT = p === q ? '辺 AD の中点を E' : `辺 AD 上に AE：ED＝${p}：${q} となる点 E`, fT = u === v ? '辺 DC の中点を F' : `辺 DC 上に DF：FC＝${u}：${v} となる点 F`;
      return { q: `右の図の平行四辺形 ABCD で，${eT}，${fT} とし，線分 BE，BF と対角線 AC との交点を，それぞれ P，Q とします。AP：PQ：QC を，もっとも簡単な整数の比で表しなさい。`,
        a: `${ap / g}：${pq / g}：${qc / g}`,
        e: `【考え方】P，Q を別々に調べ，AC を ${L} とおいて AP，QC，PQ の長さの比を求める。\nAE∥BC より △PAE∽△PCB で，AP：PC＝AE：CB＝${p}：${p + q}（CB＝AD）だから AP：AC＝${p}：${2 * p + q}\nAB∥FC より △QAB∽△QCF で，AQ：QC＝AB：CF＝${u + v}：${v}（AB＝DC）だから QC：AC＝${v}：${u + 2 * v}\nAC＝${L} とすると AP＝${ap}，QC＝${qc}，PQ＝$${L}-${ap}-${qc}=${pq}$\nよって AP：PQ：QC＝${ap / g}：${pq / g}：${qc / g}`,
        fig: exFit(objs, [], 0.8, 250) };
    } });

  /* ---- 街灯と 2 つの位置の影 ---- */
  T({ id: 'soji_x_ex_lamp2', unit: 'soji', sub: 'nyushi', level: 4, name: '相似の利用（2 か所の影の長さから街灯の高さを求める）', kw: '入試 相似 利用 影 街灯 高さ 歩く', instr: QI, grid: 1, sp: 26, pts: 5,
    gen(r) {
      /* 10 分の 1 m 単位。R1＝（街灯の高さ÷身長）－1 */
      const o = tryUntil(() => ({ h: r.pick([15, 16]), R1: r.pick([15, 2, 25, 3].map((x) => (x < 10 ? x * 10 : x))), s1: r.int(10, 30), ds: r.int(4, 20) }), (z) => {
        const k = (z.ds * z.R1) / 10, H = (z.h * (10 + z.R1)) / 10;
        const width = (z.s1 * z.R1) / 10 + k + z.s1 + z.ds;
        return Number.isInteger(k) && Number.isInteger(H) && k >= z.s1 + 5 && k <= 60 && (z.s1 * z.R1) % 10 === 0 && k * 8 >= 1.7 * (width + 100);
      }, 5000);
      const { h, R1, s1, ds } = o, k = (ds * R1) / 10, s2 = s1 + ds, d1 = (s1 * R1) / 10, H = (h * (10 + R1)) / 10;
      const O = [0, 0], LT = [0, H], P = [d1, 0], Q = [d1 + k, 0], T1 = [d1 + s1, 0], T2 = [d1 + k + s2, 0], P1 = [d1, h], Q1 = [d1 + k, h];
      ck(G2.dist(P1, G2.inter(LT, T1, P, P1)), 0, '頭1'); ck(G2.dist(Q1, G2.inter(LT, T2, Q, Q1)), 0, '頭2');
      const { M } = norm({ O, LT, P, Q, T1, T2, P1, Q1, G0: [-5, 0], G1: [d1 + k + s2 + 5, 0] }, 8);
      const objs = [SG(M.G0, M.G1, { w: 1.2 }), DK.seg(M.O, M.LT, { w: 2.4 }), DK.pt(M.LT, '', 'n', { dot: true }), DK.seg(M.LT, M.T2, { dash: true, w: 1 }), DK.seg(M.LT, M.T1, { dash: true, w: 1 }),
        DK.seg(M.P, M.P1, { w: 2.4 }), DK.seg(M.Q, M.Q1, { w: 2.4 }), DK.pt(M.O, 'O', 's'), DK.txt(G2.add(M.LT, [0.2, 0.45]), '街灯', { sz: 13 }),
        DK.pt(M.P, 'P', 'nw'), DK.pt(M.Q, 'Q', 'nw'),
        DK.dim(M.P, M.T1, `${dec(s1)} m`, 0.5), DK.dim(M.Q, M.T2, `${dec(s2)} m`, 0.5)];
      /* P–Q の距離は，影の長さの弧より下の 2 段目に，矢印つきの線分でかく */
      const yk = -1.7;
      objs.push(DK.seg([M.P[0], -1.05], [M.P[0], yk - 0.2], { dash: true, w: 0.8 }), DK.seg([M.Q[0], -1.05], [M.Q[0], yk - 0.2], { dash: true, w: 0.8 }),
        DK.seg([M.P[0], yk], [M.Q[0], yk], { w: 1, arrow: 'both' }), DK.txt([(M.P[0] + M.Q[0]) / 2, yk - 0.4], `${dec(k)} m`, { sz: 14 }));
      if (M.Q[0] - M.P[0] < 1.6) throw new Error('P–Q が短い');
      return { q: `右の図のように，街灯の真下の点を O とします。身長 ${dec(h)} m の人が地点 P に立つと，影の長さは ${dec(s1)} m でした。この人が P から O と反対の向きに ${dec(k)} m 歩いて地点 Q に立つと，影の長さは ${dec(s2)} m になりました。街灯の高さは何 m ですか。ただし，O，P，Q は一直線上にあり，地面は平らとします。`,
        a: `${dec(H)} m`,
        e: `【考え方】街灯の高さが身長の $y$ 倍だとして，相似な三角形から OP，OQ を $y$ を使って表す。\n街灯・O・影の先でできる三角形と，人・足もと・影の先でできる三角形は相似だから，O から影の先までの長さは影の長さの $y$ 倍\nつまり OP＋${dec(s1)}＝$y\\times ${dec(s1)}$ より OP＝$(y-1)\\times ${dec(s1)}$。同じように OQ＝$(y-1)\\times ${dec(s2)}$\nOQ－OP＝${dec(k)} だから $(y-1)\\times ${dec(ds)}=${dec(k)}$ より $y-1=${dec(R1)}$，$y=${dec(10 + R1)}$\n街灯の高さは $${dec(h)}\\times ${dec(10 + R1)}=${dec(H)}$（m）\nよって ${dec(H)} m`,
        fig: exFit(objs, [], 0.7, 270) };
    } });

  /* ---- 台形を平行線で面積の比に分ける ---- */
  const X_TH = [];
  for (let a = 2; a <= 12; a++) for (let b = a + 3; b <= Math.min(20, 3 * a); b++) [[1, 1], [1, 2], [2, 1]].forEach(([p, q]) => {
    const N = p * b * b + q * a * a; if (N % (p + q)) return; const X = N / (p + q), [kq, sq] = sqSimp(X), x = Math.sqrt(X), t = (x - a) / (b - a);
    if (sq <= 30 && t >= 0.3 && t <= 0.75 && (sq === 1 || kq <= 6)) X_TH.push([a, b, p, q, X]);
  });
  T({ id: 'soji_x_ex_trap_half', unit: 'soji', sub: 'nyushi', level: 4, name: '台形を底辺に平行な線分で面積の比に分ける（平方根）', kw: '入試 台形 面積比 相似比 2乗 平方根 延長', instr: QI, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const [a, b, p, q, X] = r.pick(X_TH), x = Math.sqrt(X), t = (x - a) / (b - a);
      const Hh = b * r.int(40, 55) / 100, sk = b * r.int(-12, 12) / 100, B = [0, 0], C = [b, 0], A = [(b - a) / 2 + sk, Hh], D = [(b - a) / 2 + sk + a, Hh], E = G2.lerp(A, B, t), Fp = G2.lerp(D, C, t);
      ck(G2.dist(E, Fp), x, 'EF'); ck(G2.area([A, E, Fp, D]) / G2.area([E, B, C, Fp]), p / q, '面積比');
      const { M } = norm({ A, B, C, D, E, F: Fp }, 6), c = cen([M.A, M.B, M.C, M.D]);
      const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(M.E, M.F, { w: 1.5, mk: 'p1' }), PL(M.A, M.D), PL(M.B, M.C),
        DK.pt(M.E, 'E', 'w'), DK.pt(M.F, 'F', 'e'), lab(M.A, M.D, `${a} cm`, c), lab(M.B, M.C, `${b} cm`, c)];
      const cond = p === q ? '台形 AEFD と台形 EBCF の面積が等しくなるように' : `台形 AEFD と台形 EBCF の面積の比が ${p}：${q} になるように`;
      return { q: `右の図の四角形 ABCD は AD∥BC の台形で，AD＝${a} cm，BC＝${b} cm です。辺 AB，DC 上にそれぞれ点 E，F を，EF∥BC で，${cond}とります。線分 EF の長さを求めなさい。`,
        a: `$${sqTx(X)}$ cm`,
        e: `【考え方】辺 BA，CD をのばして交点 O をつくり，相似な三角形の面積比（相似比の 2 乗）を使って $x^{2}$ の式をつくる。\nEF＝$x$ cm とする。△OAD∽△OEF∽△OBC で，相似比は ${a}：$x$：${b} だから，面積の比は $${a * a}:x^{2}:${b * b}$\n台形 AEFD：台形 EBCF＝$(x^{2}-${a * a}):(${b * b}-x^{2})=${p}:${q}$ だから\n$${q === 1 ? `x^{2}-${a * a}` : `${q}(x^{2}-${a * a})`}=${p === 1 ? `${b * b}-x^{2}` : `${p}(${b * b}-x^{2})`}$ より $x^{2}=${X}$\n$x>0$ だから $x=${sqTx(X)}$\nよって $${sqTx(X)}$ cm`,
        fig: exFit(objs, [], 0.8, 240) };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 長方形の折り返し（証明・長さ・二等辺三角形） ---- */
  const X_FOLD = [[3, 4, 5, 2], [3, 4, 5, 3], [3, 4, 5, 4], [4, 3, 5, 2], [4, 3, 5, 3], [4, 3, 5, 4], [12, 5, 13, 1], [15, 8, 17, 1], [6, 8, 10, 1.5]];
  T({ id: 'soji_x_ex_fold_rect', kind: 'block', unit: 'soji', sub: 'nyushi', level: 4, name: '長方形の折り返しと相似（証明・長さ）', kw: '入試 折り返し 長方形 相似 証明 2組の角 二等辺三角形 錯角',
    gen(r) {
      const [p0, q0, h0, kk] = r.pick(X_FOLD), AB = p0 * kk, AF = q0 * kk, AD = h0 * kk, FD = AD - AF;
      if (!Number.isInteger(AB) || !Number.isInteger(AF)) throw new Error('整数');
      const DE = F(FD * AF, AB), FE = F(FD * AD, AB);
      const A = [0, AB], B = [0, 0], C = [AD, 0], D = [AD, AB], Fp = [AF, AB], E = [AD, FE.v], G = [AF, (FE.v * AF) / AD];
      ck(G2.dist(B, Fp), AD, 'BF＝BC'); ck(G2.dist(E, Fp), FE.v, 'EF＝EC'); ck(G2.ang(Fp, B, E), 90, '∠BFE'); ck(G2.dist(D, E), DE.v, 'DE'); ck(G2.dist(Fp, G), FE.v, 'FG'); ck(G2.dist(G2.refl(C, B, E), Fp), 0, '折り返し');
      const { M } = norm({ A, B, C, D, E, F: Fp, G }, 6.5);
      if (!apart([M.G, M.E, M.F, M.D], 0.6)) throw new Error('近い');
      const objs = [DK.poly([M.B, M.F, M.E], [], 'soft', { w: 1.5 }), SG(M.A, M.B), SG(M.A, M.D), SG(M.D, M.E), SG(M.B, M.E), DK.seg(M.B, M.C, { dash: true, w: 1 }), DK.seg(M.C, M.E, { dash: true, w: 1 }), TH(M.F, M.G, { w: 1.1 }),
        LB(M, 'A', ['B', 'D']), LB(M, 'B', ['A', 'C', 'F', 'E']), LB(M, 'C', ['B', 'E']), LB(M, 'D', ['A', 'E']), LB(M, 'E', ['D', 'C', 'B', 'F']), LB(M, 'F', ['A', 'D', 'B', 'E', 'G']), LB(M, 'G', ['F', 'B', 'E'])];
      return { instr: `右の図のように，長方形 ABCD を，頂点 C が辺 AD 上の点 F に重なるように折りました。折り目を BE（E は辺 CD 上の点）とします。また，F を通り辺 AB に平行な直線と線分 BE との交点を G とします。AB＝${AB} cm，AD＝${AD} cm，AF＝${AF} cm です。`,
        fig: exFit(objs, [], 0.8, 250),
        items: [
          { q: '△ABF∽△DFE であることを証明しなさい。', a: '△ABF と △DFE において，\n長方形の角だから，$\\angle BAF=\\angle FDE=90°$　…①\n折り返した角は等しいから，$\\angle BFE=\\angle BCE=90°$ で，$\\angle AFB+\\angle DFE=180°-90°=90°$　…②\n△ABF で，$\\angle ABF+\\angle AFB=180°-90°=90°$　…③\n②，③より，$\\angle ABF=\\angle DFE$　…④\n①，④より，2 組の角がそれぞれ等しいから，△ABF∽△DFE', sp: 53, pts: 8, lv: 3,
            e: '【考え方】2 組の角がそれぞれ等しいことを示す。\n1 組目：長方形の角だから ∠BAF＝∠FDE＝90°\n2 組目：折り返した角だから ∠BFE＝∠BCE＝90°。A，F，D は一直線上だから ∠AFB＋∠DFE＝90°。△ABF の内角から ∠ABF＋∠AFB＝90°\n以上より ∠ABF＝∠DFE。2 組の角がそれぞれ等しいから △ABF∽△DFE' },
          { q: '線分 DE の長さを求めなさい。', a: `${pl(DE)} cm`, sp: 16, pts: 5, lv: 3,
            e: `【考え方】△ABF∽△DFE の対応する辺の比を使う。対応は A→D，B→F，F→E。\nFD＝AD－AF＝$${AD}-${AF}=${FD}$（cm）\nAB：DF＝AF：DE より $${AB}:${FD}=${AF}:DE$\nこれを解いて $DE=${nf(DE)}$（cm）\nよって ${pl(DE)} cm` },
          { q: '線分 FG の長さを求めなさい。', a: `${pl(FE)} cm`, sp: 22, pts: 5, lv: 4,
            e: `【考え方】△FGE が FG＝FE の二等辺三角形であることを示し，FE を相似比から求める。\nFG∥EC より，錯角は等しいから $\\angle FGE=\\angle CEG$。折り返した角は等しいから $\\angle CEG=\\angle FEG$\nよって $\\angle FGE=\\angle FEG$ で，FG＝FE\n△ABF∽△DFE より AB：DF＝BF：FE。BF＝BC＝${AD} cm（折り返し）だから $${AB}:${FD}=${AD}:FE$ より $FE=${nf(FE)}$（cm）\nよって FG＝${pl(FE)} cm` },
        ] };
    } });

  /* ---- 直角三角形と角の二等分線（証明・長さ） ---- */
  const X_RT = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [15, 20, 25], [20, 15, 25]];
  T({ id: 'soji_x_ex_right_bisect', kind: 'block', unit: 'soji', sub: 'nyushi', level: 4, name: '直角三角形の垂線と角の二等分線（証明・長さ）', kw: '入試 直角三角形 垂線 角の二等分線 相似 証明 二等辺三角形 対頂角',
    gen(r) {
      const [c, b, a] = r.pick(X_RT), mir = r.chance(0.5), X = (x) => (mir ? -x : x);
      const bh = F(c * c, a), ah = F(b * c, a), ae = F(b * c, a + c);
      const B = [X(0), 0], C = [X(a), 0], H = [X(bh.v), 0], A = [X(bh.v), ah.v], D = G2.lerp(A, C, ae.v / b), E = G2.inter(B, D, A, H);
      ck(G2.ang(A, B, C), 90, '∠A'); ck(G2.dist(A, B), c, 'AB'); ck(G2.dist(A, C), b, 'AC'); ck(G2.ang(B, A, D), G2.ang(B, D, C), '二等分');
      ck(G2.dist(A, E), ae.v, 'AE'); ck(G2.dist(A, D), ae.v, 'AD');
      const { M } = norm({ A, B, C, H, D, E }, 6.5), cc = cen([M.A, M.B, M.C]);
      if (!apart([M.E, M.H, M.D, M.A], 0.55)) throw new Error('近い');
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.A, M.H), TH(M.B, M.D), DK.ra(M.A, M.B, M.C), DK.ra(M.H, M.A, M.C),
        cAng(M.B, M.A, M.D, '●', 1.1), cAng(M.B, M.D, M.C, '●', 1.4), LB(M, 'H', ['B', 'C', 'A']), LB(M, 'D', ['A', 'C', 'B']), LB(M, 'E', ['A', 'H', 'B', 'D']),
        lab(M.A, M.B, `${c} cm`, cc), lab(M.A, M.C, `${b} cm`, cc, 1.3), DK.dimAway(M.B, M.C, `${a} cm`, M.A, 1.0)];
      return { instr: `右の図のように，$\\angle BAC=90°$，AB＝${c} cm，BC＝${a} cm，CA＝${b} cm の直角三角形 ABC で，頂点 A から辺 BC に垂線 AH をひきます。また，$\\angle ABC$ の二等分線と AH，AC との交点を，それぞれ E，D とします。`,
        fig: exFit(objs, [], 0.8, 250),
        items: [
          { q: '△ABD∽△HBE であることを証明しなさい。', a: '△ABD と △HBE において，\n仮定から，$\\angle BAD=\\angle BHE=90°$　…①\nBD は $\\angle ABC$ の二等分線だから，$\\angle ABD=\\angle HBE$　…②\n①，②より，2 組の角がそれぞれ等しいから，△ABD∽△HBE', sp: 50, pts: 8, lv: 3,
            e: '【考え方】2 組の角がそれぞれ等しいことを示す。\n1 組目：仮定から ∠BAD＝∠BHE＝90°（∠BAC＝90°，AH⊥BC）\n2 組目：BD は ∠ABC の二等分線で，E は BD 上，H は BC 上の点だから ∠ABD＝∠HBE\n2 組の角がそれぞれ等しいから △ABD∽△HBE' },
          { q: '線分 BH の長さを求めなさい。', a: `${pl(bh)} cm`, sp: 16, pts: 4, lv: 3,
            e: `【考え方】△ABC∽△HBA をつくり，対応する辺の比から BH を求める。\n△ABC と △HBA で，$\\angle BAC=\\angle BHA=90°$，$\\angle B$ は共通だから △ABC∽△HBA\nAB：HB＝BC：BA より $${c}:BH=${a}:${c}$\n$BH=${c}\\times ${c}\\div ${a}=${nf(bh)}$（cm）\nよって ${pl(bh)} cm` },
          { q: '線分 AE の長さを求めなさい。', a: `${pl(ae)} cm`, sp: 32, pts: 5, lv: 4,
            e: `【考え方】AD＝AE を示し，AE＋EH＝AH の関係を相似比を使って解く。\n△ABD∽△HBE より $\\angle ADB=\\angle HEB$。対頂角は等しいから $\\angle HEB=\\angle AED$。よって $\\angle ADE=\\angle AED$ で，AD＝AE\n△ABC∽△HBA より AH：CA＝BA：BC だから $AH=${b}${times(c, a)}=${nf(ah)}$（cm）\n△ABD∽△HBE の相似比は AB：HB＝$${c}:${nf(bh)}=${a / gcd(a, c)}:${c / gcd(a, c)}$ だから AE＝AD＝$${tx(F(a, c))}$HE\nAE＋EH＝AH より $${tx(F(a, c))}EH+EH=${nf(ah)}$，$EH=${nf(F(b * c * c, a * (a + c)))}$\n$AE=${nf(ah)}-${nf(F(b * c * c, a * (a + c)))}=${nf(ae)}$（cm）\nよって ${pl(ae)} cm` },
        ] };
    } });
})();
