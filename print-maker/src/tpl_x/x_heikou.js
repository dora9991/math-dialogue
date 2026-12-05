/* ================================================================
   中2　平行と合同（図形の調べ方）— 追加の問題
   図は実際の角度・長さどおりに座標から作り，答えは図の座標から角を測り直して確かめる（合わなければ例外）。
   角を整数にするため，直線の向きを整数の度にして交点から図を組み立てる（向きが整数なら，交わる角も整数）。
   すべてオリジナル。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の小問ごとの難しさ ---- */
  setLvs('heikou_proof', [3]);
  /* 紙テープ：⑴ 折り返し＋一直線（2 手順）⑵ 錯角＋三角形 ⑶ 2 角が等しい → 二等辺三角形 */
  setLvs('heikou_ex_fold', [2, 3, 3]);
  /* 二等分線：⑴ 内角の二等分線どうし ⑵ 内角と外角の二等分線（入試の山場）⑶ ⑴⑵の差 */
  setLvs('heikou_ex_bisect3', [3, 4, 3]);

  const ANGQ = '次の問いに答えなさい。';
  const QX = '右の図で，$\\angle x$ の大きさを求めなさい。';
  const QPX = '右の図で，$\\ell\\parallel m$ のとき，$\\angle x$ の大きさを求めなさい。';
  const LN = (p, d) => [p, cDir(p, d, 1)];
  const XL = (l1, l2) => G2.inter(l1[0], l1[1], l2[0], l2[1]);
  const sum = (arr) => arr.reduce((s, x) => s + x, 0);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  /* 図の座標から ∠avb を測る。整数でないとき，want とちがうときは例外（tryUntil が作り直す） */
  function meas(v, a, b, want, msg) {
    const t = G2.ang(v, a, b), k = Math.round(t);
    if (Math.abs(t - k) > 1e-6) throw new Error('角が整数でない ' + (msg || ''));
    if (want !== undefined && k !== want) throw new Error(`検算NG ${msg || ''} ${k}≠${want}`);
    return k;
  }
  /* 点 p が三角形 ABC の内部（辺から m 以上はなれている）か */
  function inTri(p, A, B, C, m) {
    const s = Math.sign(cr(A, B, C));
    return [[A, B], [B, C], [C, A]].every(([u, v]) => (s * cr(u, v, p)) / G2.dist(u, v) >= (m || 0));
  }
  /* 線分 p1p2 と p3p4 が（端以外で）交わるか */
  const segCross = (p1, p2, p3, p4) => cr(p1, p2, p3) * cr(p1, p2, p4) < 0 && cr(p3, p4, p1) * cr(p3, p4, p2) < 0;
  /* 内角（整数）から多角形を作る。はじめの n-2 辺の長さは lens，残り 2 辺は閉じるように決める（範囲外なら例外）
     P[i] の内角が ints[i]，辺 P[i]P[i+1] の向きは dirs[i]（左回り） */
  function polyFrom(ints, lens, lo, hi) {
    const n = ints.length, e = ints.map((v) => 180 - v), dirs = [0];
    for (let i = 1; i < n; i++) dirs.push(dirs[i - 1] + e[i]);
    let s = [0, 0];
    lens.forEach((l, i) => { s = G2.add(s, G2.mul(G2.dir(dirs[i]), l)); });
    const u = G2.dir(dirs[n - 2]), w = G2.dir(dirs[n - 1]), det = u[0] * w[1] - u[1] * w[0];
    const a = (-s[0] * w[1] + s[1] * w[0]) / det, b = (-u[0] * s[1] + u[1] * s[0]) / det;
    if (!(a > lo && b > lo && a < hi && b < hi)) throw new Error('閉じない');
    const L = lens.concat([a, b]), P = [[0, 0]];
    for (let i = 0; i < n - 1; i++) P.push(cDir(P[i], dirs[i], L[i]));
    if (G2.dist(cDir(P[n - 1], dirs[n - 1], L[n - 1]), P[0]) > 1e-6) throw new Error('閉じない');
    return { P, L, dirs };
  }
  /* 多角形が自分自身と交わらないか */
  function simplePoly(P) {
    const n = P.length;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segCross(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return false; }
    return true;
  }
  const rotAll = (pts, c, deg) => pts.map((p) => G2.rot(p, c, deg));
  const cen = (pts) => G2.mul(pts.reduce((s, p) => G2.add(s, p), [0, 0]), 1 / pts.length);
  /* 平行線 ℓ（y=H），m（y=0）。平行の印は右はしの近く（図形の頂点と重ならないように） */
  const parLines = (x0, x1, H) => [DK.seg([x0, H], [x1, H], { w: 1.8 }), DK.seg([x0, 0], [x1, 0], { w: 1.8 }), DK.seg([x1 - 1.1, H], [x1 - 0.5, H], { w: 0.01, mk: 'p1' }), DK.seg([x1 - 1.1, 0], [x1 - 0.5, 0], { w: 0.01, mk: 'p1' }),
    DK.txt([x1 + 0.45, H], 'ℓ', { sz: 16 }), DK.txt([x1 + 0.45, 0], 'm', { sz: 16 })];
  const bbox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];

  /* 星形（n 個の点を 1 つおきに結ぶ，n は奇数）。直線の向きを整数にして，先の角を整数にする。
     P[i] の先の角 t[i]（線分 P[i]P[i-2] と P[i]P[i+2] のつくる角）。先の角の和は 180(n-4)° になることを確かめる */
  function starMake(r, n, lo, hi) {
    return tryUntil(() => {
      const rot = r.int(-12, 12), V = [];
      for (let i = 0; i < n; i++) V.push(G2.pr([0, 0], 3.2 * (1 + (r() - 0.5) * 0.26), 90 + rot + (360 * i) / n + (r() - 0.5) * 14));
      const Ls = V.map((a, i) => LN(G2.mid(a, V[(i + 2) % n]), Math.round(G2.deg(a, V[(i + 2) % n]))));
      const P = V.map((_, i) => XL(Ls[(i - 2 + n) % n], Ls[i]));
      const ag = P.map((p) => G2.deg([0, 0], p));
      for (let i = 0; i < n; i++) { const d = (ag[(i + 1) % n] - ag[i] + 360) % 360; if (d < (360 / n) * 0.6 || d > (360 / n) * 1.4) throw new Error('形'); }
      P.forEach((p, i) => { if (G2.dist(p, V[i]) > 0.7) throw new Error('形'); });
      const t = P.map((p, i) => meas(p, P[(i - 2 + n) % n], P[(i + 2) % n], undefined, 'star'));
      if (t.some((v) => v < lo || v > hi)) throw new Error('角');
      chkEq(sum(t), 180 * (n - 4), '星形の先の角の和');
      return { P, t };
    }, () => true, 1500);
  }
  const starSegs = (P) => P.map((p, i) => DK.seg(p, P[(i + 2) % P.length], { w: 1.5 }));
  const starAng = (P, i, s, rad) => { const n = P.length; return cAng(P[i], P[(i - 2 + n) % n], P[(i + 2) % n], s, rad || 0.75); };
  /* 図の左上に「図1」などの見出し */
  const figCap = (pts, s) => { const b = bbox(pts); return DK.txt([b[0] - 0.2, b[3] + 0.5], s, { sz: 14 }); };

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- 3 本の直線が 1 点で交わる（対頂角） ---- */
  T({ id: 'heikou_x_vert', unit: 'heikou', sub: 'heikou', level: 1, name: '3 本の直線が 1 点で交わるときの角（対頂角）', instr: ANGQ, grid: 2, sp: 12, pts: 3, kw: '対頂角 一直線 180度 3本の直線 交わる 角度',
    gen(r) {
      const [v0, v1] = tryUntil(() => [r.int(32, 84), r.int(32, 84)], (z) => { const v2 = 180 - z[0] - z[1]; return v2 >= 32 && new Set([z[0], z[1], v2]).size === 3; });
      const v = [v0, v1, 180 - v0 - v1], d0 = r.int(-35, 35), O = [0, 0];
      const E = [0, 1, 2, 3, 4, 5].map((i) => G2.pr(O, 3, d0 + (i >= 3 ? 180 : 0) + [0, v[0], v[0] + v[1]][i % 3]));
      E.forEach((p, i) => meas(O, p, E[(i + 1) % 6], v[i % 3], 'vert'));
      const g1 = r.pick([0, 3]), g2 = r.pick([1, 4]), xi = r.pick([2, 5]), yt = r.int(0, 1), yi = ((yt ? g2 : g1) + 3) % 6, yv = v[yt];
      const lab = [[g1, `${v0}°`], [g2, `${v1}°`], [xi, 'x'], [yi, 'y']];
      const objs = [DK.seg(E[0], E[3], { w: 1.6 }), DK.seg(E[1], E[4], { w: 1.6 }), DK.seg(E[2], E[5], { w: 1.6 })];
      lab.forEach(([k, s]) => objs.push(cAng(O, E[k], E[(k + 1) % 6], s, 0.7)));
      return { q: '右の図のように，3 本の直線が 1 点で交わっています。$\\angle x$，$\\angle y$ の大きさを求めなさい。',
        a: `$\\angle x=${v[2]}°$，$\\angle y=${yv}°$`, fig: exFit(objs, [], 0.6, 200),
        e: `【考え方】対頂角は等しい，一直線の角は 180° を使う。\n$\\angle y$ は ${yv}° の角の対頂角だから $\\angle y=${yv}°$\n対頂角を使ってうつすと，$\\angle x$ と ${v0}°，${v1}° の 3 つの角は一直線上に並ぶ。\n$\\angle x=180°-(${v0}°+${v1}°)=${v[2]}°$` };
    } });

  /* ---- 平行な 2 直線を見つける ---- */
  T({ id: 'heikou_x_par_judge', unit: 'heikou', sub: 'heikou', level: 1, name: '平行な 2 直線を見つける（平行線になる条件）', instr: ANGQ, grid: 1, sp: 12, pts: 4, kw: '平行線になる条件 同位角 錯角 平行 見分ける 記号',
    gen(r) {
      const phi = r.chance(0.5) ? r.int(56, 78) : r.int(102, 124), H = 3.2, ys = [2 * H, H, 0], NM = ['\\ell', 'm', 'n'], TXT = ['ℓ', 'm', 'n'];
      const odd = r.int(0, 2), del = r.pick([-7, -6, -5, -4, 4, 5, 6, 7]), th = [0, 0, 0]; th[odd] = del;
      const T0 = ys.map((y) => [(y - H) / Math.tan((phi * Math.PI) / 180), y]), xL = -5, xR = 5;
      const ends = th.map((t, i) => { const d = G2.dir(t); return [G2.add(T0[i], G2.mul(d, (xL - T0[i][0]) / d[0])), G2.add(T0[i], G2.mul(d, (xR - T0[i][0]) / d[0]))]; });
      const objs = ends.map((e) => DK.seg(e[0], e[1], { w: 1.6 }));
      objs.push(DK.seg(cDir(T0[2], phi + 180, 1.6), cDir(T0[0], phi, 1.6), { w: 1.6 }));
      ends.forEach((e, i) => objs.push(DK.txt([xR + 0.45, e[1][1]], TXT[i], { sz: 16 })));
      const corr = [], shown = [], quads = r.sample([[1, 1], [1, 0], [0, 1], [0, 0]], 3);
      ys.forEach((_, i) => {
        const up = quads[i][0] === 1, rt = quads[i][1] === 1, Ti = T0[i];
        const want = up === rt ? phi - th[i] : 180 - phi + th[i], val = meas(Ti, cDir(Ti, up ? phi : phi + 180, 1), cDir(Ti, rt ? th[i] : th[i] + 180, 1), want, 'judge');
        const du = up ? phi : phi + 180, dl = rt ? th[i] : th[i] + 180, bis = G2.deg([0, 0], G2.add(G2.dir(du), G2.dir(dl)));
        /* 文字は自分で置く：その角の二等分線の向き，弧のすぐ外 */
        objs.push(cAng(Ti, cDir(Ti, du, 1), cDir(Ti, dl, 1), '', 0.55), DK.txt(cDir(Ti, bis, 1.1), `${val}°`, { sz: 14 }));
        corr.push(phi - th[i]); shown.push(val);
      });
      const par = [0, 1, 2].filter((i) => i !== odd);
      chkEq(corr[par[0]], corr[par[1]], '平行'); if (corr[odd] === corr[par[0]]) throw new Error('平行が 3 本');
      return { q: '右の図で，平行な 2 直線はどれとどれですか。記号 $\\parallel$ を使って表しなさい。',
        a: `$${NM[par[0]]}\\parallel ${NM[par[1]]}$`,
        fig: exFit(objs, [], 0.6, 250),
        e: `【考え方】同位角が等しければ 2 直線は平行（平行線になる条件）。3 本の直線とななめの直線の交点の角を，すべて「ななめの直線の上側で，交わる直線の右側」の角にそろえて比べる。\n` +
          [0, 1, 2].map((i) => `$${NM[i]}$：図の角は ${shown[i]}°` + (quads[i][0] === quads[i][1] ? (quads[i][0] === 1 ? '（そのまま使える）' : `（対頂角で ${corr[i]}° の角に直せる）`) : `（一直線の角から $180°-${shown[i]}°=${corr[i]}°$）`) + ` → 同位角の位置で ${corr[i]}°`).join('\n') +
          `\n$${NM[par[0]]}$ と $${NM[par[1]]}$ は同位角が ${corr[par[0]]}° で等しいから，$${NM[par[0]]}\\parallel ${NM[par[1]]}$` };
    } });

  /* ---- 合同な図形の対応する辺と角 ---- */
  T({ id: 'heikou_x_congr_corr', unit: 'heikou', sub: 'goudou', level: 1, name: '合同な四角形の対応する辺の長さ・角の大きさ', instr: ANGQ, grid: 1, sp: 12, pts: 4, kw: '合同 対応する辺 対応する角 四角形 記号 ≡ 長さ 角度',
    gen(r) {
      const z = tryUntil(() => {
        const ints = [r.int(65, 125), r.int(65, 125), r.int(65, 125)]; ints.push(360 - sum(ints));
        if (ints[3] < 62 || ints[3] > 128) throw new Error('角');
        const L0 = r.int(3, 6), L1 = r.int(3, 6), pg = polyFrom(ints, [L0, L1], 2.4, 6.5);
        ints.forEach((v, i) => meas(pg.P[i], pg.P[(i + 3) % 4], pg.P[(i + 1) % 4], v, 'quad'));
        return { ints, L0, L1, P: pg.P };
      }, () => true);
      const { ints, L0, L1 } = z, P = rotAll(z.P, [0, 0], r.int(-20, 20)), mir = r.chance(0.5);
      let Q = rotAll(P, cen(P), r.int(100, 260)); if (mir) Q = Q.map((p) => [-p[0], p[1]]);
      const b1 = bbox(P), b2 = bbox(Q), sh = [b1[2] + 3.8 - b2[0], (b1[1] + b1[3]) / 2 - (b2[1] + b2[3]) / 2];
      Q = Q.map((p) => G2.add(p, sh));
      const N1 = ['A', 'B', 'C', 'D'], N2 = ['E', 'F', 'G', 'H'], c1 = cen(P);
      const objs = [DK.poly(P, N1, 'none', { w: 1.6 }), DK.poly(Q, N2, 'none', { w: 1.6 }), DK.dimAway(P[0], P[1], `${L0} cm`, c1, 0.6), DK.dimAway(P[1], P[2], `${L1} cm`, c1, 0.6)];
      /* 角は A，C，D に書く（B は 2 つの長さの弧にはさまれるので書かない） */
      [0, 2, 3].forEach((i) => objs.push(cAng(P[i], P[(i + 3) % 4], P[(i + 1) % 4], `${ints[i]}°`, 0.7)));
      const si = r.int(0, 1), ai = r.chance(0.3) ? 1 : r.pick([0, 2, 3]), sideQ = N2[si] + N2[si + 1], sideP = N1[si] + N1[si + 1], len = [L0, L1][si];
      chkEq(Math.round(G2.dist(Q[si], Q[si + 1]) * 1e6), len * 1e6, '対応する辺');
      meas(Q[ai], Q[(ai + 3) % 4], Q[(ai + 1) % 4], ints[ai], '対応する角');
      chkEq(360 - ints[0] - ints[2] - ints[3], ints[1], '四角形の内角の和');
      const aTxt = ai !== 1 ? `$\\angle ${N2[ai]}=\\angle ${N1[ai]}=${ints[ai]}°$` : `$\\angle F=\\angle B=360°-(${ints[0]}°+${ints[2]}°+${ints[3]}°)=${ints[1]}°$`;
      return { q: `右の図で，四角形 ABCD ≡ 四角形 EFGH です。辺 ${sideQ} の長さと，$\\angle ${N2[ai]}$ の大きさを求めなさい。`,
        a: `${sideQ}＝${len} cm，$\\angle ${N2[ai]}=${ints[ai]}°$`, fig: exFit(objs, [], 0.8, 300),
        e: `【考え方】合同な図形では，対応する辺の長さや角の大きさは等しい。四角形 ABCD ≡ 四角形 EFGH だから，A と E，B と F，C と G，D と H が対応する。\n辺 ${sideQ} に対応する辺は ${sideP} だから，${sideQ}＝${sideP}＝${len} cm\n${ai !== 1 ? `$\\angle ${N2[ai]}$ に対応する角は $\\angle ${N1[ai]}$ だから，${aTxt}` : `$\\angle F$ に対応する角は $\\angle B$ で，図には書かれていない。四角形の内角の和は 360° だから，\n${aTxt}`}` };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 合同になるために加える条件 ---- */
  const C2X_ADD = [
    { g: ['sAB', 'aB'], o: [['sBC', 1], ['sAC', 0], ['aA', 1]] },
    { g: ['sBC', 'aC'], o: [['sAC', 1], ['sAB', 0], ['aB', 1]] },
    { g: ['sAC', 'aA'], o: [['sAB', 1], ['sBC', 0], ['aC', 1]] },
    { g: ['sAB', 'sBC'], o: [['sAC', 1], ['aB', 1], ['aA', 0], ['aC', 0]] },
    { g: ['sAB', 'sAC'], o: [['sBC', 1], ['aA', 1], ['aB', 0], ['aC', 0]] },
    { g: ['sBC', 'sAC'], o: [['sAB', 1], ['aC', 1], ['aA', 0], ['aB', 0]] },
  ];
  const C2X_MAP = { A: 'D', B: 'E', C: 'F' };
  const condTxt = (c) => (c[0] === 's' ? `$${c[1]}${c[2]}=${C2X_MAP[c[1]]}${C2X_MAP[c[2]]}$` : `$\\angle ${c[1]}=\\angle ${C2X_MAP[c[1]]}$`);
  /* 3 つの条件（辺・角）が合同条件のどれか（なければ null） */
  function congrKind(cs) {
    const s = cs.filter((c) => c[0] === 's').map((c) => c.slice(1)), a = cs.filter((c) => c[0] === 'a').map((c) => c[1]);
    if (s.length === 3) return '3 組の辺';
    if (s.length === 2 && a.length === 1) return s.every((x) => x.indexOf(a[0]) >= 0) ? '2 組の辺とその間の角' : null;
    if (s.length === 1 && a.length === 2) return a.every((v) => s[0].indexOf(v) >= 0) ? '1 組の辺とその両端の角' : null;
    return null;
  }
  T({ id: 'heikou_x_add_cond', unit: 'heikou', sub: 'goudou', level: 2, name: '合同になるために加える条件を選ぶ', instr: ANGQ, grid: 1, sp: 12, pts: 4, kw: '合同条件 加える条件 三角形 選ぶ 2組の辺とその間の角 1組の辺とその両端の角 3組の辺',
    gen(r) {
      const cs = r.pick(C2X_ADD), [b, c] = tryUntil(() => [r.int(42, 78), r.int(42, 78)], (z) => 180 - z[0] - z[1] >= 40 && Math.abs(z[0] - z[1]) >= 6);
      const [A, B, C] = cTriByAngles([0, 0], [4.6, 0], b, c), mir = r.chance(0.5), rot = r.int(-50, 50);
      let Q = rotAll([A, B, C], [2.3, 1], rot); if (mir) Q = Q.map((p) => [-p[0], p[1]]);
      const b1 = bbox([A, B, C]), b2 = bbox(Q), sh = [b1[2] + 1.6 - b2[0], (b1[1] + b1[3]) / 2 - (b2[1] + b2[3]) / 2];
      Q = Q.map((p) => G2.add(p, sh));
      const M = { A, B, C, D: Q[0], E: Q[1], F: Q[2] };
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.poly(Q, [], 'none', { w: 1.6 })];
      ['A', 'B', 'C'].forEach((n) => { const o = ['A', 'B', 'C'].filter((k) => k !== n); objs.push(cPtG(M[n], n, o.map((k) => M[k]))); const n2 = C2X_MAP[n]; objs.push(cPtG(M[n2], n2, o.map((k) => M[C2X_MAP[k]]))); });
      let ts = 1, as = 0;
      cs.g.forEach((g) => {
        if (g[0] === 's') { const mk = 't' + ts++; objs.push(DK.seg(M[g[1]], M[g[2]], { w: 1.6, mk }), DK.seg(M[C2X_MAP[g[1]]], M[C2X_MAP[g[2]]], { w: 1.6, mk })); }
        else { const s = ['●', '○'][as++]; [g[1], C2X_MAP[g[1]]].forEach((v) => { const o = ['A', 'B', 'C', 'D', 'E', 'F'].filter((k) => k !== v && (('ABC'.indexOf(v) >= 0) === ('ABC'.indexOf(k) >= 0))); objs.push(cAng(M[v], M[o[0]], M[o[1]], s, 0.7)); }); }
      });
      const opts = r.shuffle(cs.o), KANA = ['ア', 'イ', 'ウ', 'エ'];
      opts.forEach(([c2, ok]) => { const k = congrKind(cs.g.concat([c2])); if (!!k !== !!ok) throw new Error('検算NG 合同条件'); });
      const good = opts.map((o, i) => (o[1] ? `${KANA[i]}（${congrKind(cs.g.concat([o[0]]))}）` : null)).filter(Boolean), bad = opts.map((o, i) => (o[1] ? null : KANA[i])).filter(Boolean);
      return { q: `右の図の △ABC と △DEF で，${cs.g.map(condTxt).join('，')} です。次の${KANA[0]}～${KANA[opts.length - 1]}のうち，どれか 1 つを加えたとき，三角形の合同条件にあてはまり，△ABC ≡ △DEF といえるものを，すべて選びなさい。\n` + opts.map((o, i) => `${KANA[i]}　${condTxt(o[0])}` + (i === opts.length - 1 ? '' : i % 2 ? '\n' : '　　　')).join(''),
        a: opts.map((o, i) => (o[1] ? KANA[i] : null)).filter(Boolean).join('，'), fig: exFit(objs, [], 0.8, 290),
        e: `【考え方】すでに等しい ${cs.g.map(condTxt).join('，')} に，ア〜${KANA[opts.length - 1]}の 1 つを加えて，三角形の合同条件（3 組の辺，2 組の辺とその間の角，1 組の辺とその両端の角）にあてはまるものを選ぶ。\n` +
          opts.map((o, i) => { const kd = congrKind(cs.g.concat([o[0]])); return `${KANA[i]}：${kd ? `${kd}がそれぞれ等しくなる → あてはまる` : '等しい 2 組の辺と，その間にない角が等しいだけ → あてはまらない'}`; }).join('\n') +
          `\nよって ${opts.map((o, i) => (o[1] ? KANA[i] : null)).filter(Boolean).join('，')}` };
    } });

  /* ---- 星形五角形の角 ---- */
  T({ id: 'heikou_x_star', unit: 'heikou', sub: 'kaku', level: 2, name: '星形五角形の角', instr: ANGQ, grid: 2, sp: 14, pts: 4, kw: '星形 五角形 角の和 180度 三角形の外角 角度',
    gen(r) {
      const { P, t } = starMake(r, 5, 22, 56), k = r.int(0, 4), objs = starSegs(P);
      P.forEach((_, i) => objs.push(starAng(P, i, i === k ? 'x' : `${t[i]}°`, 0.8)));
      const given = t.filter((_, i) => i !== k);
      return { q: QX, a: `$\\angle x=${t[k]}°$`, fig: exFit(objs, [], 0.6, 210),
        e: `【考え方】星形五角形の 5 つの先の角の和は 180° である。\n（三角形の外角の性質を 2 回使うと，5 つの先の角が 1 つの三角形の 3 つの内角に集まる。）\n$\\angle x+${given.join('°+')}°=180°$\n$\\angle x=180°-(${given.join('°+')}°)=180°-${sum(given)}°=${t[k]}°$` };
    } });

  /* ---- 多角形の内角と外角の関係（正何角形か） ---- */
  T({ id: 'heikou_x_poly_cond', unit: 'heikou', sub: 'kaku', level: 2, name: '内角と外角の関係から多角形を求める', instr: ANGQ, grid: 1, sp: 16, pts: 4, kw: '多角形 内角 外角 外角の和 正多角形 何角形 倍 差 方程式',
    gen(r) {
      const kind = r.int(1, 4);
      if (kind === 1) { const k = r.int(2, 5), n = 2 * k + 2; chkEq(180 * (n - 2), 360 * k, 'k倍'); return { q: `内角の和が，外角の和の ${k} 倍である多角形は何角形ですか。`, a: `${n} 角形`, e: `【考え方】外角の和は 360° で，内角の和は $180°\\times (n-2)$ と表せる。\n内角の和は外角の和の ${k} 倍だから $360°\\times ${k}=${360 * k}°$\n$180\\times (n-2)=${360 * k}$ より $n-2=${2 * k}$\nよって $n=${n}$ で，${n} 角形` }; }
      if (kind === 2) { const k = r.pick([2, 3, 4, 5, 8, 9]), e = 180 / (k + 1), n = 360 / e; chkEq(e * k + e, 180, '内外'); return { q: `1 つの内角の大きさが，1 つの外角の大きさの ${k} 倍である正多角形は，正何角形ですか。`, a: `正${n}角形`, e: `【考え方】1 つの内角と 1 つの外角の和は 180°（一直線）。外角の和は 360° だから，1 つの外角がわかれば頂点の数が求まる。\n1 つの外角を $a°$ とすると，1 つの内角は $${k}a°$\n$a+${k}a=180$ より $${k + 1}a=180$，$a=${e}$\n$360\\div ${e}=${n}$ だから，正${n}角形` }; }
      if (kind === 3) { const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), e = 360 / n, d = 180 - 2 * e; chkEq(180 - e - e, d, '差'); return { q: `1 つの内角の大きさが，1 つの外角の大きさより ${d}° 大きい正多角形は，正何角形ですか。`, a: `正${n}角形`, e: `【考え方】1 つの内角と 1 つの外角の和は 180°（一直線）。外角の和は 360° だから，1 つの外角がわかれば頂点の数が求まる。\n1 つの外角を $a°$ とすると，1 つの内角は $(a+${d})°$\n$a+(a+${d})=180$ より $2a=${180 - d}$，$a=${e}$\n$360\\div ${e}=${n}$ だから，正${n}角形` }; }
      const n = r.pick([8, 9, 10, 12, 15, 18, 20]), S = 180 * (n - 2), e = 360 / n;
      return { q: `内角の和が ${S}° である正多角形の，1 つの外角の大きさを求めなさい。`, a: `$${e}°$`, e: `【考え方】内角の和から辺の数 $n$ を求め，外角の和 360° を $n$ でわる。\n$n$ 角形とすると $180\\times (n-2)=${S}$ より $n-2=${n - 2}$，$n=${n}$\n正${n}角形の外角はすべて等しく，外角の和は 360° だから\n$360°\\div ${n}=${e}°$` };
    } });

  /* ================================================================
     応用（level 3）
     ================================================================ */

  /* ---- 三角形の紙を折り返す ---- */
  T({ id: 'heikou_x_fold_tri', unit: 'heikou', sub: 'kaku', level: 3, name: '三角形の紙を折り返したときの角', instr: ANGQ, grid: 1, sp: 18, pts: 5, kw: '折り返し 三角形 折り目 等しい角 一直線 角度',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.int(52, 80), b = r.int(44, 76), c = 180 - a - b; if (c < 38) throw new Error('角');
        const x = 2 * r.int(17, 38), p = 2 * a - x; if (p < 40 || p > 124) throw new Error('角');
        const del = (180 - p) / 2, [A, B, C] = cTriByAngles([0, 0], [7, 0], b, c), D = G2.lerp(A, B, r.int(36, 56) / 100);
        const E = XL(LN(D, G2.deg(D, A) - del), [A, C]), tE = G2.dist(A, E) / G2.dist(A, C);
        if (tE < 0.25 || tE > 0.8) throw new Error('E');
        const A1 = G2.refl(A, D, E);
        if (!inTri(A1, A, B, C, 0.5)) throw new Error('A′');
        meas(A, B, C, a, '∠A'); meas(D, A, E, del, '∠ADE'); meas(D, B, A1, p, '∠BDA′'); meas(E, C, A1, x, '∠CEA′');
        return { a, b, c, p, x, del, A, B, C, D, E, A1 };
      }, () => true, 800);
      const { a, p, x, del, A, B, C, D, E, A1 } = z, eps = 180 - a - del, askA = r.chance(0.35);
      chkEq(180 - 2 * eps, x, '折り返し');
      const objs = [DK.poly([D, B, C, E], [], 'soft', { w: 1.6 }), DK.poly([D, A1, E], [], 'gray', { w: 1.6 }), DK.seg(D, A, { dash: true, w: 1 }), DK.seg(A, E, { dash: true, w: 1 }),
        cPtG(A, 'A', [D, E]), cPtG(B, 'B', [D, C]), cPtG(C, 'C', [B, E]), cPtG(D, 'D', [A, B, A1, E]), cPtG(E, 'E', [A, C, A1, D]), cPtG(A1, 'A′', [D, E]),
        cAng(A, B, C, askA ? 'x' : `${a}°`, 0.8), cAng(D, B, A1, `${p}°`, 0.7), cAng(E, C, A1, askA ? `${x}°` : 'x', 1.0)];
      const lead = '右の図は，△ABC の紙を，辺 AB 上の点 D と辺 AC 上の点 E を結ぶ線分 DE を折り目として折り返し，頂点 A が移った点を A′ としたものです。';
      if (!askA) return { q: lead + QX.replace('右の図で，', ''), a: `$\\angle x=${x}°$`, fig: exFit(objs, [], 0.8, 250),
        e: `【考え方】折り返した角は等しいことと，△ADE の内角の和，一直線の角 180° を使う。\nA，D，B は一直線だから $\\angle ADE+\\angle A′DE+${p}°=180°$\n折り返しだから $\\angle ADE=\\angle A′DE$ で，$\\angle ADE=(180°-${p}°)\\div 2=${del}°$\n△ADE で $\\angle AED=180°-(${a}°+${del}°)=${eps}°$\n折り返した角だから $\\angle A′ED=\\angle AED=${eps}°$。A，E，C は一直線だから\n$\\angle x=180°-${eps}°\\times 2=${x}°$` };
      return { q: lead + '$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${a}°$`, fig: exFit(objs, [], 0.8, 250),
        e: `【考え方】折り返した角は等しいことを使って $\\angle ADE$，$\\angle AED$ を求め，△ADE の内角の和から $\\angle A$ を求める。\nA，D，B は一直線だから $\\angle ADE+\\angle A′DE+${p}°=180°$\n折り返しだから $\\angle ADE=\\angle A′DE$ で，$\\angle ADE=(180°-${p}°)\\div 2=${del}°$\nA，E，C は一直線だから $\\angle AED+\\angle A′ED+${x}°=180°$\n折り返しだから $\\angle AED=\\angle A′ED$ で，$\\angle AED=(180°-${x}°)\\div 2=${eps}°$\n△ADE で $\\angle x=180°-(${del}°+${eps}°)=${a}°$` };
    } });

  /* ---- 正五角形と平行線 ---- */
  T({ id: 'heikou_x_reg_par', unit: 'heikou', sub: 'heikou', level: 3, name: '平行線の間にある正五角形の角', instr: ANGQ, grid: 1, sp: 18, pts: 5, kw: '平行線 正五角形 内角 108度 錯角 補助線 角度',
    gen(r) {
      const kind = r.pick(['RR', 'RL', 'RL', 'LR', 'LR']), a = kind === 'LR' ? r.int(44, 47) : r.int(50, 58), s = 2.6, mir = r.chance(0.5) ? -1 : 1;
      const V = [[0, 0]]; for (let i = 0; i < 4; i++) V.push(cDir(V[i], -a - 72 * i, s));
      const W0 = V.map((p) => [p[0] * mir, p[1]]), yb = W0[2][1], W = W0.map((p) => [p[0], p[1] - yb]), H = -yb;
      [1, 3, 4].forEach((i) => { if (W[i][1] < 0.3 || W[i][1] > H - 0.25) throw new Error('頂点'); });
      [0, 1, 2, 3, 4].forEach((i) => meas(W[i], W[(i + 4) % 5], W[(i + 1) % 5], 108, '正五角形'));
      const [A, B, C, D, E] = W, sd = [mir, 0];
      const gR = meas(A, G2.add(A, sd), B, a, 'gR'), gL = meas(A, G2.sub(A, sd), E, 72 - a, 'gL'), xR = meas(C, G2.add(C, sd), B, 108 - a, 'xR'), xL = meas(C, G2.sub(C, sd), D, a - 36, 'xL');
      const xs = W.map((p) => p[0]), x0 = Math.min(...xs) - 1.6, x1 = Math.max(...xs) + 2.4;
      const objs = parLines(x0, x1, H).concat([DK.poly(W, [], 'none', { w: 1.6 })]);
      ['A', 'B', 'C', 'D', 'E'].forEach((n, i) => objs.push(cPtG(W[i], n, [W[(i + 4) % 5], W[(i + 1) % 5], G2.add(W[i], [1, 0]), G2.sub(W[i], [1, 0])].slice(0, i === 0 || i === 2 ? 4 : 2))));
      const gv = kind[0] === 'R' ? gR : gL, xv = kind[1] === 'R' ? xR : xL;
      if (kind[0] === 'R') objs.push(cAng(A, G2.add(A, sd), B, `${gv}°`, 0.9));
      else { const bis = G2.deg([0, 0], G2.add(G2.mul(G2.sub(E, A), 1 / G2.dist(A, E)), [-mir, 0])); objs.push(cAng(A, G2.sub(A, sd), E, '', 1.2), DK.txt(cDir(A, bis, 1.95), `${gv}°`, { sz: 14 })); }
      objs.push(kind[1] === 'R' ? cAng(C, G2.add(C, sd), B, 'x', 0.9) : cAng(C, G2.sub(C, sd), D, 'x', 1.5));
      const head = '正五角形の 1 つの内角は $180°\\times 3\\div 5=108°$。';
      const toAB = kind[0] === 'R' ? '' : `点 A で一直線の角は 180° だから，$\\ell$ と AB のつくる角は $180°-108°-${gL}°=${gR}°$。`;
      const toCB = `頂点 B を通り $\\ell$ に平行な直線をひくと，錯角が等しいから，$\\angle ABC=108°$ は ${gR}° と ${xR}° に分かれ，$m$ と CB のつくる角は $108°-${gR}°=${xR}°$。`;
      const fin = kind[1] === 'R' ? `答え $\\angle x=${xR}°$` : `点 C で一直線の角は 180° だから，$\\angle x=180°-108°-${xR}°=${xL}°$`;
      chkEq(kind[1] === 'R' ? xR : 180 - 108 - xR, xv, 'reg_par');
      return { q: '右の図で，$\\ell\\parallel m$ で，五角形 ABCDE は正五角形です。頂点 A は直線 $\\ell$ 上に，頂点 C は直線 $m$ 上にあります。$\\angle x$ の大きさを求めなさい。',
        a: `$\\angle x=${xv}°$`, fig: exFit(objs, [], 0.8, 300),
        e: `【考え方】正五角形の内角は 108°。頂点 B を通り $\\ell$ に平行な直線（補助線）をひいて，錯角を使う。\n${head}\n${toAB ? toAB + '\n' : ''}${toCB}\n${fin.replace('答え ', '')}` };
    } });

  /* ---- 正多角形の辺を延長してできる角 ---- */
  T({ id: 'heikou_x_reg_ext', unit: 'heikou', sub: 'kaku', level: 2, name: '正多角形の辺を延長してできる角', instr: ANGQ, grid: 2, sp: 18, pts: 5, kw: '正多角形 外角 延長 内角の和 正五角形 正八角形 角度',
    gen(r) {
      const gap = r.chance(0.55) ? 1 : 2, n = gap === 1 ? r.pick([5, 6, 8, 9, 10]) : r.pick([8, 9, 10]), e = 360 / n, ans = 180 - (gap + 1) * e, s = n >= 9 ? 1.7 : 2.2;
      const d1 = gap === 1 ? 0 : e / 2, V = [[0, 0]];
      for (let i = 0; i < n - 1; i++) V.push(cDir(V[i], d1 - i * e, s));
      const B = V[0], C = V[1], D = V[2], E = V[3], A = V[n - 1], last = gap === 1 ? C : D, prev = gap === 1 ? D : E;
      const P = XL([A, B], [prev, last]);
      meas(P, B, last, ans, 'reg_ext');
      meas(B, P, C, e, '外角');
      /* 解説の式も確かめる（2 つ目の形は C がへこんだ四角形 PBCD：C の内角は 360°−内角） */
      if (gap === 1) chkEq(180 - e * 2, ans, '解説 PBC');
      else { meas(C, B, D, 180 - e, '内角'); if (!inTri(C, P, B, D, 0.05)) throw new Error('検算NG へこみ'); chkEq(360 - (e * 2 + (180 + e)), ans, '解説 PBCD'); }
      const objs = [DK.poly(V, [], 'none', { w: 1.6 }), DK.seg(B, P, { w: 1.4 }), DK.seg(last, P, { w: 1.4 }), cPtG(P, 'P', [B, last]), cPtG(A, 'A', [B, V[n - 2]]), cPtG(B, 'B', [A, C, P]), cPtG(C, 'C', [B, D, P]), cPtG(D, 'D', gap === 1 ? [C, E] : [C, E, P]), cAng(P, B, last, '', 0.45)];
      if (gap === 2) objs.push(cPtG(E, 'E', [D, V[4]]));
      if (gap === 1) return { q: `右の図のように，正${n}角形の辺 AB，DC をそれぞれ B，C の方に延長し，その交点を P とします。$\\angle BPC$ の大きさを求めなさい。`,
        a: `$\\angle BPC=${ans}°$`, fig: exFit(objs, [], 0.6, 220),
        e: `【考え方】辺を延長してできる角は，正多角形の外角になる。外角の和は 360° を使う。\n正${n}角形の 1 つの外角は $360°\\div ${n}=${e}°$\n$\\angle PBC$，$\\angle PCB$ はどちらも外角だから $\\angle PBC=\\angle PCB=${e}°$\n△PBC で $\\angle BPC=180°-${e}°\\times 2=${ans}°$` };
      return { q: `右の図のように，正${n}角形の辺 AB，ED をそれぞれ B，D の方に延長し，その交点を P とします。$\\angle BPD$ の大きさを求めなさい。`,
        a: `$\\angle BPD=${ans}°$`, fig: exFit(objs, [], 0.6, 220),
        e: `【考え方】辺を延長してできる角は外角になる。四角形 PBCD の内角の和 360° を使う。\n正${n}角形の 1 つの外角は $360°\\div ${n}=${e}°$，1 つの内角は $180°-${e}°=${180 - e}°$\n$\\angle PBC=\\angle PDC=${e}°$（外角）。四角形 PBCD は頂点 C がへこんでいて，C の内角は $360°-${180 - e}°=${180 + e}°$\n四角形の内角の和は 360° だから\n$\\angle BPD=360°-(${e}°\\times 2+${180 + e}°)=${ans}°$` };
    } });

  /* ---- 四角形の 2 つの角の二等分線 ---- */
  T({ id: 'heikou_x_quad_bisect', unit: 'heikou', sub: 'kaku', level: 3, name: '四角形の 2 つの角の二等分線がつくる角', instr: ANGQ, grid: 2, sp: 18, pts: 5, kw: '四角形 角の二等分線 内角の和 360度 ● ○ 角度',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.int(72, 128), d = r.int(72, 128), b = 2 * r.int(32, 62), c = 360 - a - d - b; if (c % 2 || c < 64 || c > 124) throw new Error('角');
        const pg = polyFrom([a, b, c, d], [r.int(30, 46) / 10, r.int(44, 58) / 10], 2.4, 6);
        const Q = rotAll(pg.P, [0, 0], -G2.deg(pg.P[1], pg.P[2])), [A, B, C, D] = Q;
        [a, b, c, d].forEach((v, i) => meas(Q[i], Q[(i + 3) % 4], Q[(i + 1) % 4], v, 'quad'));
        const P = XL(LN(B, b / 2), LN(C, 180 - c / 2));
        if (!inTri(P, A, B, C, 0.3) && !inTri(P, A, C, D, 0.3)) throw new Error('P');
        if (P[1] - B[1] < 0.9) throw new Error('P');
        if ([[A, B], [C, D], [D, A]].some(([u, v]) => Math.abs(cr(u, v, P)) / G2.dist(u, v) < 0.95)) throw new Error('P が辺に近い');
        meas(P, B, C, (a + d) / 2, '∠BPC');
        return { a, b, c, d, A, B, C, D, P };
      }, () => true, 800);
      const { a, d, A, B, C, D, P } = z, x = (a + d) / 2, askD = r.chance(0.35);
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.seg(B, P, { w: 1.3 }), DK.seg(C, P, { w: 1.3 }), cPtG(A, 'A', [B, D]), cPtG(B, 'B', [A, C, P]), cPtG(C, 'C', [B, D, P]), cPtG(D, 'D', [A, C]), cPtG(P, 'P', [B, C]),
        cAng(B, A, P, '●', 0.9), cAng(B, P, C, '●', 0.9), cAng(C, P, B, '○', 0.9), cAng(C, D, P, '○', 0.9), cAng(A, B, D, `${a}°`, 0.7), cAng(D, A, C, askD ? 'x' : `${d}°`, 0.7), cAng(P, B, C, askD ? `${x}°` : 'x', 0.6)];
      const h = (360 - a - d) / 2;
      if (!askD) return { q: '右の図の四角形 ABCD で，点 P は $\\angle B$ の二等分線と $\\angle C$ の二等分線の交点です。$\\angle x$ の大きさを求めなさい。',
        a: `$\\angle x=${x}°$`, fig: exFit(objs, [], 0.7, 230),
        e: `【考え方】四角形の内角の和 360° から $\\angle B+\\angle C$ を求め，二等分線でできる ●＋○ を △PBC に使う。\n四角形の内角の和は 360° だから $\\angle B+\\angle C=360°-(${a}°+${d}°)=${360 - a - d}°$\n●＋○ $=${360 - a - d}°\\div 2=${h}°$\n△PBC で $\\angle x=180°-${h}°=${x}°$` };
      return { q: '右の図の四角形 ABCD で，点 P は $\\angle B$ の二等分線と $\\angle C$ の二等分線の交点です。$\\angle x$ の大きさを求めなさい。',
        a: `$\\angle x=${d}°$`, fig: exFit(objs, [], 0.7, 230),
        e: `【考え方】△PBC の内角から ●＋○ を求め，$\\angle B+\\angle C$ を出して，四角形の内角の和 360° に使う。\n△PBC で ●＋○ $=180°-${x}°=${180 - x}°$\n●，○ は $\\angle B$，$\\angle C$ の半分だから $\\angle B+\\angle C=${180 - x}°\\times 2=${360 - 2 * x}°$\n四角形の内角の和は 360° だから $\\angle x=360°-(${a}°+${360 - 2 * x}°)=${d}°$` };
    } });

  /* ---- へこみのある五角形の角 ---- */
  T({ id: 'heikou_x_concave', unit: 'heikou', sub: 'kaku', level: 3, name: 'へこみのある五角形の角（内角の和の利用）', instr: ANGQ, grid: 2, sp: 18, pts: 5, kw: '五角形 へこみ 内角の和 540度 360度 角度 凹多角形',
    gen(r) {
      const z = tryUntil(() => {
        const R = r.int(200, 240), k = r.int(0, 4), o = [r.int(40, 110), r.int(40, 110), r.int(40, 110)], last = 540 - R - sum(o);
        if (last < 40 || last > 112) throw new Error('角');
        const rest = o.concat([last]), ints = [0, 1, 2, 3, 4].map((i) => (i === k ? R : rest[i < k ? i : i - 1]));
        const pg = polyFrom(ints, [r.int(30, 48) / 10, r.int(30, 48) / 10, r.int(30, 48) / 10], 2.8, 6.5), P = pg.P;
        if (!simplePoly(P)) throw new Error('交わる');
        for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (G2.dist(P[i], P[j]) < 2.6) throw new Error('近い');
        ints.forEach((v, i) => meas(P[i], P[(i + 4) % 5], P[(i + 1) % 5], i === k ? 360 - v : v, 'concave'));
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (j !== i && j !== (i + 1) % 5) { const f = G2.foot(P[j], P[i], P[(i + 1) % 5]), t = G2.dist(P[i], f) / G2.dist(P[i], P[(i + 1) % 5]); if (G2.dist(f, P[j]) < 1.4 && t > 0 && t < 1) throw new Error('せまい'); }
        return { ints, k, P };
      }, () => true, 1500);
      const { ints, k } = z, P = rotAll(z.P, [0, 0], r.int(0, 359)), xi = r.pick([0, 1, 2, 3, 4].filter((i) => i !== k));
      const objs = [DK.poly(P, [], 'soft', { w: 1.6 })];
      P.forEach((p, i) => objs.push(cAng(p, P[(i + 4) % 5], P[(i + 1) % 5], i === xi ? 'x' : i === k ? `${360 - ints[i]}°` : `${ints[i]}°`, i === k ? 0.55 : 0.7)));
      const given = ints.filter((_, i) => i !== xi);
      return { q: QX, a: `$\\angle x=${ints[xi]}°$`, fig: exFit(objs, [], 0.7, 250),
        e: `【考え方】へこんだ頂点では，五角形の内角は図の角を 360° からひいた大きさになる。五角形の内角の和 $180°\\times 3=540°$ を使う。\nへこんでいる頂点の五角形の内角は $360°-${360 - ints[k]}°=${ints[k]}°$\n$\\angle x=540°-(${given.join('°+')}°)=540°-${sum(given)}°=${ints[xi]}°$` };
    } });

  /* ---- 2 つの外角の二等分線 ---- */
  T({ id: 'heikou_x_ext_bis', unit: 'heikou', sub: 'kaku', level: 3, name: '三角形の 2 つの外角の二等分線がつくる角', instr: ANGQ, grid: 2, sp: 18, pts: 5, kw: '外角 角の二等分線 三角形 ● ○ 角度 90度',
    gen(r) {
      const z = tryUntil(() => {
        const a = 2 * r.int(20, 45), b = r.int(40, 80), c = 180 - a - b; if (c < 34) throw new Error('角');
        const [A, B, C] = cTriByAngles([0, 0], [5, 0], b, c), D = cDir(B, G2.deg(A, B), 2.2), E = cDir(C, G2.deg(A, C), 2.2);
        const P = XL(LN(B, -(90 - b / 2)), LN(C, 270 - c / 2));
        meas(P, B, C, 90 - a / 2, '∠BPC'); meas(A, B, C, a, '∠A');
        if (A[1] - P[1] > 9.5) throw new Error('高い');
        return { a, A, B, C, D, E, P };
      }, () => true);
      const { a, A, B, C, D, E, P } = z, x = 90 - a / 2, askA = r.chance(0.35);
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(B, D, { w: 1.4 }), DK.seg(C, E, { w: 1.4 }), DK.seg(B, P, { w: 1.3 }), DK.seg(C, P, { w: 1.3 }),
        cPtG(A, 'A', [B, C]), cPtG(B, 'B', [A, C, D, P]), cPtG(C, 'C', [A, B, E, P]), cPtG(D, 'D', [B]), cPtG(E, 'E', [C]), cPtG(P, 'P', [B, C]),
        cAng(B, D, P, '●', 0.8), cAng(B, P, C, '●', 0.8), cAng(C, E, P, '○', 0.8), cAng(C, P, B, '○', 0.8), cAng(A, B, C, askA ? 'x' : `${a}°`, 0.8), cAng(P, B, C, askA ? `${x}°` : 'x', 0.7)];
      const lead = '右の図のように，△ABC の辺 AB，AC をそれぞれ B，C の方に延長し，$\\angle CBD$ の二等分線と $\\angle BCE$ の二等分線の交点を P とします。';
      if (!askA) return { q: lead + '$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${x}°$`, fig: exFit(objs, [], 0.7, 240),
        e: `【考え方】外角 $\\angle CBD$，$\\angle BCE$ は，内角と合わせて 180°（一直線）。二等分線でできる ●＋○ を △PBC に使う。\n$\\angle CBD+\\angle BCE=(180°-\\angle ABC)+(180°-\\angle ACB)=360°-(180°-${a}°)=${180 + a}°$\n●＋○ $=${180 + a}°\\div 2=${(180 + a) / 2}°$\n△PBC で $\\angle x=180°-${(180 + a) / 2}°=${x}°$` };
      return { q: lead + '$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${a}°$`, fig: exFit(objs, [], 0.7, 240),
        e: `【考え方】△PBC の内角から ●＋○ を求め，外角 $\\angle CBD+\\angle BCE$，内角 $\\angle ABC+\\angle ACB$ と順にたどって $\\angle A$ を出す。\n△PBC で ●＋○ $=180°-${x}°=${180 - x}°$\n●，○ は外角の半分だから $\\angle CBD+\\angle BCE=${180 - x}°\\times 2=${360 - 2 * x}°$\n内角と外角の和は 180° ずつだから $\\angle ABC+\\angle ACB=360°-${360 - 2 * x}°=${2 * x}°$\n△ABC で $\\angle x=180°-${2 * x}°=${a}°$` };
    } });

  /* ---- 大問：合同の証明（穴うめ）と利用 ---- */
  function proofCfg(r) {
    const kind = r.pick(['over', 'midpar', 'kite']);
    if (kind === 'over') {
      return tryUntil(() => {
        const be = r.int(62, 86), q = r.int(30, be - 12), w = 6, B = [0, 0], C = [w, 0], A = XL(LN(B, be), LN(C, 180 - q)), D = [w - A[0], A[1]];
        if (A[0] > w / 2 - 0.6 || A[1] > 6 || A[1] < 2.4) throw new Error('形');
        const E = XL([A, C], [D, B]);
        meas(B, A, C, be, '∠ABC'); meas(C, D, B, be, '∠DCB'); meas(C, A, B, q, '∠ACB'); meas(B, D, C, q, '∠DBC'); meas(E, B, C, 180 - 2 * q, '∠BEC');
        const objs = [DK.seg(A, B, { w: 1.6, mk: 't1' }), DK.seg(D, C, { w: 1.6, mk: 't1' }), DK.seg(B, C, { w: 1.6 }), DK.seg(A, C, { w: 1.4 }), DK.seg(D, B, { w: 1.4 }),
          cPtG(A, 'A', [B, C]), cPtG(D, 'D', [B, C]), cPtG(B, 'B', [A, C, D]), cPtG(C, 'C', [A, B, D]), cPtG(E, 'E', [A, B, C, D]), cAng(B, A, C, '', 0.55), cAng(C, B, D, '', 0.55)];
        return {
          pre: '線分 AC と DB の交点を E とします。', lv3: 3, hyp: 'AB＝DC，∠ABC＝∠DCB', concl: 'AC＝DB', objs,
          proof: '（証明）△ABC と △DCB において，\n仮定から，AB＝DC　…①\n∠ABC＝∠（ア）　…②\n（イ）は共通　…③\n①，②，③より，（ウ）がそれぞれ等しいから，△ABC ≡ △DCB\n合同な図形では，対応する辺の長さは等しいから，AC＝（エ）',
          blanks: 'ア DCB，イ BC（辺 BC），ウ 2 組の辺とその間の角，エ DB',
          q3: `$\\angle ACB=${q}°$ のとき，$\\angle BEC$ の大きさを求めなさい。`,
          a3: `$\\angle BEC=${180 - 2 * q}°$`,
          e2: '【考え方】結論 AC＝DB は，AC と DB を辺にもつ △ABC ≡ △DCB を示して，対応する辺が等しいことから導く。\n仮定から AB＝DC と ∠ABC＝∠DCB。辺 BC は 2 つの三角形に共通。\nこの 3 組は，2 組の辺とその間の角がそれぞれ等しいという合同条件にあたる。\nア：∠ABC に対応する角 ∠DCB。イ：辺 BC。ウ：2 組の辺とその間の角。エ：AC に対応する辺 DB。',
          e3: `【考え方】合同な三角形の対応する角が等しいことと，△EBC の内角の和を使う。\n△ABC ≡ △DCB で，$\\angle ACB$ に対応する角は $\\angle DBC$ だから $\\angle DBC=\\angle ACB=${q}°$\n△EBC で $\\angle EBC=\\angle DBC=${q}°$，$\\angle ECB=\\angle ACB=${q}°$\n$\\angle BEC=180°-${q}°\\times 2=${180 - 2 * q}°$`,
        };
      }, () => true);
    }
    if (kind === 'midpar') {
      return tryUntil(() => {
        const h = r.int(16, 24) / 10, p = r.int(18, 34) / 10, q = r.int(18, 34) / 10, k = 2 * r.int(4, 9);
        if (Math.abs(p - q) < 0.6) throw new Error('形');
        const M = [0, 0], A = [-p, h], B = [q, h], D = [p, -h], C = [-q, -h];
        meas(B, A, M, meas(C, D, M), '錯角');
        const objs = [DK.seg(A, B, { w: 1.6, mk: 'p1' }), DK.seg(C, D, { w: 1.6, mk: 'p1' }), DK.seg(A, D, { w: 1.4 }), DK.seg(B, M, { w: 1.4, mk: 't1' }), DK.seg(M, C, { w: 1.4, mk: 't1' }),
          cPtG(A, 'A', [B, D]), cPtG(B, 'B', [A, C]), cPtG(C, 'C', [B, D]), cPtG(D, 'D', [A, C]), cPtG(M, 'M', [A, B, C, D])];
        return {
          pre: '線分 AD と BC の交点を M とします。', lv3: 2, hyp: 'AB∥DC，BM＝CM', concl: 'AM＝DM', objs,
          proof: '（証明）△ABM と △DCM において，\n仮定から，BM＝（ア）　…①\n（イ）は等しいから，∠AMB＝∠DMC　…②\nAB∥DC より，錯角は等しいから，∠ABM＝∠（ウ）　…③\n①，②，③より，1 組の辺とその両端の角がそれぞれ等しいから，△ABM ≡ △DCM\n合同な図形では，対応する辺の長さは等しいから，AM＝（エ）',
          blanks: 'ア CM，イ 対頂角，ウ DCM，エ DM',
          q3: `AD＝${k} cm のとき，AM の長さを求めなさい。`,
          a3: `AM＝${k / 2} cm`,
          e2: '【考え方】結論 AM＝DM は，AM と DM を辺にもつ △ABM ≡ △DCM を示して，対応する辺が等しいことから導く。\n仮定から BM＝CM。∠AMB と ∠DMC は対頂角だから等しい。AB∥DC の錯角から ∠ABM＝∠DCM。\nこの 3 組は，1 組の辺とその両端の角がそれぞれ等しいという合同条件にあたる。\nア：BM に対応する辺 CM。イ：対頂角。ウ：∠ABM に対応する角 ∠DCM。エ：AM に対応する辺 DM。',
          e3: `【考え方】合同な図形の対応する辺は等しいことと，AM＋DM＝AD を使う。\n△ABM ≡ △DCM より AM＝DM。M は AD 上にあるので AM＋DM＝AD＝${k} cm\nAM＝DM だから AM＝$${k}\\div 2=${k / 2}$（cm）`,
        };
      }, () => true);
    }
    return tryUntil(() => {
      const p = 2 * r.int(22, 40), q = r.int(50, 85), al = p / 2, A = [0, 0], L = r.int(32, 42) / 10, B = G2.pr(A, L, 270 - al), Dp = G2.pr(A, L, 270 + al);
      const C = XL(LN(A, 270), LN(B, G2.deg(B, A) - q)), xv = 360 - p - 2 * q;
      if (xv < 40 || xv > 160 || C[1] > -L * Math.cos((al * Math.PI) / 180) - 0.8) throw new Error('形');
      meas(A, B, Dp, p, '∠BAD'); meas(B, A, C, q, '∠ABC'); meas(C, B, Dp, xv, '∠BCD');
      const objs = [DK.seg(A, B, { w: 1.6, mk: 't1' }), DK.seg(A, Dp, { w: 1.6, mk: 't1' }), DK.seg(B, C, { w: 1.6 }), DK.seg(Dp, C, { w: 1.6 }), DK.seg(A, C, { w: 1.4 }),
        cPtG(A, 'A', [B, Dp, C]), cPtG(B, 'B', [A, C]), cPtG(C, 'C', [A, B, Dp]), cPtG(Dp, 'D', [A, C]), cAng(A, B, C, '●', 1.1), cAng(A, C, Dp, '●', 1.1)];
      return {
        pre: '', lv3: 3, hyp: 'AB＝AD，∠BAC＝∠DAC', concl: 'BC＝DC', objs,
        proof: '（証明）△ABC と △ADC において，\n仮定から，AB＝（ア）　…①\n∠BAC＝∠DAC　…②\n（イ）は共通　…③\n①，②，③より，（ウ）がそれぞれ等しいから，△ABC ≡ △ADC\n合同な図形では，対応する辺の長さは等しいから，BC＝（エ）',
        blanks: 'ア AD，イ AC（辺 AC），ウ 2 組の辺とその間の角，エ DC',
        q3: `$\\angle BAD=${p}°$，$\\angle ABC=${q}°$ のとき，$\\angle BCD$ の大きさを求めなさい。`,
        a3: `$\\angle BCD=${xv}°$`,
        e2: '【考え方】結論 BC＝DC は，BC と DC を辺にもつ △ABC ≡ △ADC を示して，対応する辺が等しいことから導く。\n仮定から AB＝AD と ∠BAC＝∠DAC。辺 AC は 2 つの三角形に共通。\nこの 3 組は，2 組の辺とその間の角がそれぞれ等しいという合同条件にあたる。\nア：AB に対応する辺 AD。イ：辺 AC。ウ：2 組の辺とその間の角。エ：BC に対応する辺 DC。',
        e3: `【考え方】$\\angle BAC=\\frac{1}{2}\\angle BAD$ から △ABC の内角の和で $\\angle ACB$ を求め，合同な △ADC の対応する角が等しいことを使う。\n$\\angle BAC=${p}°\\div 2=${al}°$\n△ABC で $\\angle ACB=180°-(${al}°+${q}°)=${180 - al - q}°$\n△ABC ≡ △ADC より $\\angle ACD=\\angle ACB=${180 - al - q}°$\n$\\angle BCD=${180 - al - q}°\\times 2=${xv}°$`,
      };
    }, () => true);
  }
  T({ id: 'heikou_x_proof_fill', kind: 'block', unit: 'heikou', sub: 'goudou', level: 3, name: '合同の証明（仮定と結論・穴うめ・利用）', kw: '証明 合同 穴うめ 仮定 結論 共通 対頂角 錯角 合同条件 対応する辺',
    gen(r) {
      const cf = proofCfg(r);
      return {
        instr: `右の図で，${cf.pre}${cf.hyp} ならば，${cf.concl} であることを，次のように証明しました。\n${cf.proof}`,
        fig: exFit(cf.objs, [], 0.8, 210),
        items: [
          { q: 'このことがらの仮定と結論を答えなさい。', a: `仮定：${cf.hyp}　結論：${cf.concl}`, sp: 10, pts: 4, lv: 2,
            e: `【考え方】「〜ならば，…である」の，「〜」の部分が仮定，「…」の部分が結論。\n「ならば」の前：${cf.hyp}　→ 仮定\n「ならば」の後：${cf.concl}　→ 結論` },
          { q: '（ア）～（エ）にあてはまるものを答えなさい。', a: cf.blanks, sp: 12, pts: 8, lv: 3, e: cf.e2 },
          { q: cf.q3, a: cf.a3, sp: 16, pts: 5, lv: cf.lv3, e: cf.e3 },
        ],
      };
    } });

  /* ---- 大問：三角形の内角の和の説明と利用 ---- */
  T({ id: 'heikou_x_tri_sum', kind: 'block', unit: 'heikou', sub: 'kaku', level: 3, name: '三角形の内角の和を平行線で説明する（外角の和へ）', kw: '説明 証明 三角形 内角の和 180度 平行線 錯角 同位角 外角の和 360度',
    gen(r) {
      const z = tryUntil(() => ({ a: r.int(40, 80), b: r.int(40, 75) }), (v) => 180 - v.a - v.b >= 38), { a, b } = z, c = 180 - a - b;
      const [A, B, C] = cTriByAngles([0, 0], [5.5, 0], b, c), D = [C[0] + 3, 0], E = cDir(C, b, 3.2);
      meas(C, A, E, a, '錯角'); meas(C, E, D, b, '同位角');
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(C, D, { w: 1.6 }), DK.seg(B, A, { w: 0.01, mk: 'p1' }), DK.seg(C, E, { w: 1.4, mk: 'p1' }),
        cPtG(A, 'A', [B, C]), cPtG(B, 'B', [A, C]), cPtG(C, 'C', [A, B, D, E]), cPtG(D, 'D', [C]), cPtG(E, 'E', [C]), cAng(A, B, C, `${a}°`, 0.8), cAng(B, A, C, `${b}°`, 0.8)];
      const third = r.chance(0.5)
        ? { q: '三角形の内角の和が 180° であることを使って，$n$ 角形の外角の和が 360° であることを説明しなさい。ただし，$n$ 角形の内角の和が $180°\\times (n-2)$ であることは使ってよいものとします。',
          a: 'どの頂点でも，内角と外角の和は 180° だから，$n$ 個の頂点の内角と外角をすべて合わせると $180°\\times n$。内角の和は $180°\\times (n-2)$ だから，外角の和は $180°\\times n-180°\\times (n-2)=360°$',
          e: '【考え方】1 つの頂点では，内角＋外角＝180°（一直線）。これを $n$ 個の頂点について合計し，内角の和をひく。\n$n$ 個の頂点の内角と外角の合計は $180°\\times n$\n内角の和は $180°\\times (n-2)$ だから，外角の和は $180°\\times n-180°\\times (n-2)$ を計算して 360° になる。' }
        : { q: '三角形の内角の和が 180° であることを使って，$n$ 角形の内角の和が $180°\\times (n-2)$ であることを説明しなさい。',
          a: '$n$ 角形は，1 つの頂点からひいた対角線で $(n-2)$ 個の三角形に分けられる。その三角形の内角をすべて合わせたものが $n$ 角形の内角の和になるから，$180°\\times (n-2)$',
          e: '【考え方】多角形を，1 つの頂点からひいた対角線で三角形に分けて考える。\n$n$ 角形は，1 つの頂点からの対角線で $(n-2)$ 個の三角形に分けられる。\n三角形の内角の和は 180° で，これらの内角を全部合わせると $n$ 角形の内角の和になる。\nよって $180°\\times (n-2)$' };
      return {
        instr: '右の図は，△ABC の辺 BC を C の方に延長した直線上に点 D をとり，点 C を通り辺 BA に平行な直線 CE をひいたものです。',
        fig: exFit(objs, [], 0.8, 220),
        items: [
          { q: '$\\angle ACE$，$\\angle ECD$ の大きさを求めなさい。また，それぞれ，平行線のどんな性質を使ったかを答えなさい。', a: `$\\angle ACE=${a}°$（平行線の錯角は等しい），$\\angle ECD=${b}°$（平行線の同位角は等しい）`, sp: 12, pts: 5, lv: 2,
            e: `【考え方】CE∥BA だから，ななめの直線をはさんだ角の関係を使う。\n直線 AC をはさむ $\\angle ACE$ と $\\angle BAC=${a}°$ は錯角の位置にあるから $\\angle ACE=${a}°$\n直線 BD をはさむ $\\angle ECD$ と $\\angle ABC=${b}°$ は同位角の位置にあるから $\\angle ECD=${b}°$` },
          { q: '$\\angle ACE$，$\\angle ECD$ と等しい角を使って，△ABC の 3 つの内角の和が 180° であることを説明しなさい。', a: '$\\angle ACB+\\angle ACE+\\angle ECD=180°$（一直線の角）で，$\\angle ACE=\\angle BAC$（錯角），$\\angle ECD=\\angle ABC$（同位角）だから，$\\angle BAC+\\angle ABC+\\angle ACB=180°$', sp: 28, pts: 5, lv: 2,
            e: '【考え方】B，C，D は一直線上にあるから，C に集まる 3 つの角 ∠ACB，∠ACE，∠ECD の和は 180°。\n∠ACE は ∠BAC に，∠ECD は ∠ABC に，それぞれ等しい（平行線の錯角・同位角）。\nこの 2 つを置きかえると，∠BAC，∠ABC，∠ACB の和が 180° になる。' },
          Object.assign({ sp: 30, pts: 6, lv: 3 }, third),
        ],
      };
    } });

  /* ================================================================
     入試（level 4）
     ================================================================ */

  /* ---- 角の 3 等分線 ---- */
  T({ id: 'heikou_x_ex_trisect', unit: 'heikou', sub: 'nyushi', level: 4, name: '三角形の 2 つの角の 3 等分線がつくる角', instr: ANGQ, grid: 1, sp: 22, pts: 5, kw: '入試 3等分 三角形 内角の和 ● ○ 角度 文字で考える',
    gen(r) {
      const z = tryUntil(() => {
        const a = 3 * r.int(12, 30), b = 3 * r.int(16, 30), c = 180 - a - b; if (c % 3 || c < 48) throw new Error('角');
        const [A, B, C] = cTriByAngles([0, 0], [7, 0], b, c);
        const P = XL(LN(B, b / 3), LN(C, 180 - c / 3)), Q = XL(LN(B, (2 * b) / 3), LN(C, 180 - (2 * c) / 3));
        if (!inTri(P, A, B, C, 0.3) || !inTri(Q, A, B, C, 0.3) || Q[1] - P[1] < 0.6) throw new Error('形');
        meas(P, B, C, 120 + a / 3, '∠BPC'); meas(Q, B, C, 60 + (2 * a) / 3, '∠BQC');
        return { a, A, B, C, P, Q };
      }, () => true, 800);
      const { a, A, B, C, P, Q } = z, useQ = r.chance(0.5), rev = r.chance(0.35), X = useQ ? Q : P, xv = useQ ? 60 + (2 * a) / 3 : 120 + a / 3, nm = useQ ? 'Q' : 'P';
      const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(B, P, { w: 1.2 }), DK.seg(C, P, { w: 1.2 }), DK.seg(B, Q, { w: 1.2 }), DK.seg(C, Q, { w: 1.2 }),
        cPtG(A, 'A', [B, C]), cPtG(B, 'B', [A, C, P, Q]), cPtG(C, 'C', [A, B, P, Q]), cPtG(P, 'P', [B, C, Q, G2.lerp(P, G2.mid(B, C), 0.5)]), cPtG(Q, 'Q', [B, C, P, A]),
        cAng(B, C, P, '●', 1.5), cAng(B, P, Q, '●', 1.5), cAng(B, Q, A, '●', 1.5), cAng(C, P, B, '○', 1.5), cAng(C, Q, P, '○', 1.5), cAng(C, A, Q, '○', 1.5),
        cAng(A, B, C, rev ? '' : `${a}°`, 0.7), cAng(X, B, C, rev ? `${xv}°` : '', 0.55)];
      const lead = '右の図のように，△ABC の $\\angle B$，$\\angle C$ をそれぞれ 3 等分する直線をひき，辺 BC に近い方の直線どうしの交点を P，遠い方の直線どうしの交点を Q とします。';
      const k = useQ ? 2 : 1, sBC = 180 - a;
      if (!rev) return { q: lead + `$\\angle A=${a}°$ のとき，$\\angle B${nm}C$ の大きさを求めなさい。`, a: `$\\angle B${nm}C=${xv}°$`, fig: exFit(objs, [], 0.8, 280),
        e: `【考え方】$\\angle B$，$\\angle C$ は 3 等分されているから，●＋○ は $\\angle B+\\angle C$ の 3 分の 1。△${nm}BC の内角の和を使う。\n△ABC で $\\angle B+\\angle C=180°-${a}°=${sBC}°$\n●＋○ $=${sBC}°\\div 3=${sBC / 3}°$\n${k === 1 ? `△PBC で $\\angle PBC$ は ●1 個分，$\\angle PCB$ は ○1 個分だから，$\\angle BPC=180°-${sBC / 3}°=${xv}°$` : `△QBC で $\\angle QBC$ は ●2 個分，$\\angle QCB$ は ○2 個分だから，$\\angle BQC=180°-${sBC / 3}°\\times 2=${xv}°$`}` };
      return { q: lead + `$\\angle B${nm}C=${xv}°$ のとき，$\\angle A$ の大きさを求めなさい。`, a: `$\\angle A=${a}°$`, fig: exFit(objs, [], 0.8, 280),
        e: `【考え方】△${nm}BC の内角の和から ●＋○ を求め，$\\angle B+\\angle C$ をへて $\\angle A$ を出す。\n${k === 1 ? `△PBC で ●＋○ $=180°-${xv}°=${180 - xv}°$` : `△QBC で $\\angle QBC+\\angle QCB$ は（●＋○）の 2 個分で $180°-${xv}°=${180 - xv}°$ だから，●＋○ $=${sBC / 3}°$`}\n$\\angle B+\\angle C$ は（●＋○）の 3 個分で $${sBC / 3}°\\times 3=${sBC}°$\n△ABC で $\\angle A=180°-${sBC}°=${a}°$` };
    } });

  /* ---- 平行線と折れ線と二等分線 ---- */
  T({ id: 'heikou_x_ex_par_bis', unit: 'heikou', sub: 'heikou', level: 3, name: '平行線と折れ線・角の二等分線（くの字を 2 回）', instr: ANGQ, grid: 1, sp: 22, pts: 5, kw: '平行線 折れ線 くの字 角の二等分線 錯角 ● ○ 角度',
    gen(r) {
      const z = tryUntil(() => {
        const al = 2 * r.int(14, 34), be = 2 * r.int(14, 34), outer = false, H = 4.4, py = r.int(17, 27) / 10;
        if (Math.abs(al - be) < 8) throw new Error('角');
        const P = [0, py], A = cDir(P, al, (H - py) / exSD(al)), B = cDir(P, -be, py / exSD(be));
        const Q = outer ? XL(LN(A, 270 + al / 2), LN(B, 90 - be / 2)) : XL(LN(A, 180 + al / 2), LN(B, 180 - be / 2));
        if (Q[1] < 0.6 || Q[1] > H - 0.6) throw new Error('Q');
        if (outer ? Q[0] < Math.max(A[0], B[0]) + 1 : Q[0] > -0.3 || Q[0] < -6) throw new Error('Q');
        const t = al + be, x = outer ? 180 - t / 2 : t / 2;
        meas(P, A, B, t, '∠APB'); meas(Q, A, B, x, '∠AQB');
        return { al, be, outer, H, P, A, B, Q, t, x };
      }, () => true, 800);
      const { outer, H, P, A, B, Q, t, x } = z, xs = [A[0], B[0], P[0], Q[0]], x0 = Math.min(...xs) - 1.4, x1 = Math.max(...xs) + 1.4;
      const sd = outer ? 1 : -1, Al = G2.add(A, [sd, 0]), Bl = G2.add(B, [sd, 0]);
      const objs = cParallel(x0, x1, H).concat([DK.seg(A, P, { w: 1.6 }), DK.seg(P, B, { w: 1.6 }), DK.seg(A, Q, { w: 1.3 }), DK.seg(B, Q, { w: 1.3 }),
        cPtG(A, 'A', [P, Q, G2.add(A, [1, 0]), G2.add(A, [-1, 0])]), cPtG(B, 'B', [P, Q, G2.add(B, [1, 0]), G2.add(B, [-1, 0])]), cPtG(P, 'P', [A, B]), cPtG(Q, 'Q', [A, B]),
        cAng(A, Al, Q, '●', 0.8), cAng(A, Q, P, '●', 0.8), cAng(B, Bl, Q, '○', 0.8), cAng(B, Q, P, '○', 0.8), cAng(P, A, B, `${t}°`, 0.6), cAng(Q, A, B, 'x', 0.6)]);
      const ans = outer
        ? `点 P を通り $\\ell$ に平行な直線をひくと，錯角が等しいから，$\\angle APB=(180°-●\\times 2)+(180°-○\\times 2)$。よって $${t}°=360°-(●＋○)\\times 2$ より ●＋○ $=${180 - t / 2}°$。点 Q を通り $\\ell$ に平行な直線をひくと，同じように $\\angle x=$ ●＋○ $=${x}°$`
        : `点 P を通り $\\ell$ に平行な直線をひくと，錯角が等しいから，$\\angle APB=$ ●×2＋○×2。よって ●＋○ $=${t}°\\div 2=${t / 2}°$。点 Q を通り $\\ell$ に平行な直線をひくと，同じように $\\angle x=$ ●＋○ $=${x}°$`;
      return { q: `右の図で，$\\ell\\parallel m$ です。点 A は $\\ell$ 上，点 B は $m$ 上にあり，$\\angle APB=${t}°$ です。同じ印をつけた角は等しいとして，$\\angle x$ の大きさを求めなさい。`, a: `$\\angle x=${x}°$`, fig: exFit(objs, [], 0.6, 330),
        e: `【考え方】P，Q を通り $\\ell$ に平行な直線（補助線）をひいて，錯角が等しいことを使う。\n点 P で $\\angle APB$ は，A 側の ●2 個分と B 側の ○2 個分に分かれる（錯角）から，●×2＋○×2 $=${t}°$\n●＋○ $=${t}°\\div 2=${t / 2}°$\n点 Q を通る補助線でも，$\\angle x$ は ● と ○ に分かれるから $\\angle x=$ ●＋○ $=${x}°$` };
    } });

  /* ---- ブーメラン形と二等分線 ---- */
  T({ id: 'heikou_x_ex_dart_bis', unit: 'heikou', sub: 'kaku', level: 3, name: 'ブーメラン形と角の二等分線', instr: ANGQ, grid: 1, sp: 22, pts: 5, kw: 'ブーメラン くさび形 角の二等分線 三角形の外角 ● ○ 角度',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.int(36, 70), b = 2 * r.int(10, 22), c = 2 * r.int(10, 22), la = r.int(60, 76) / 10, lb = r.int(60, 76) / 10, d = a + b + c;
        if (d > 150 || Math.abs(b - c) < 4) throw new Error('角');
        const A = [0, 0], B = G2.pr(A, la, 270 - a / 2), C = G2.pr(A, lb, 270 + a / 2);
        const D = XL(LN(B, G2.deg(B, A) - b), LN(C, G2.deg(C, A) + c)), P = XL(LN(B, G2.deg(B, A) - b / 2), LN(C, G2.deg(C, A) + c / 2));
        if (G2.dist(P, D) < 1.1 || G2.dist(P, A) < 1.6) throw new Error('形');
        meas(D, B, C, d, '∠BDC'); meas(P, B, C, a + (b + c) / 2, '∠BPC'); meas(A, B, C, a, '∠A');
        return { a, d, A, B, C, D, P, x: a + (b + c) / 2 };
      }, () => true, 800);
      const { a, d, A, B, C, D, P, x } = z, rev = r.chance(0.35);
      const objs = [DK.seg(A, B, { w: 1.6 }), DK.seg(A, C, { w: 1.6 }), DK.seg(B, D, { w: 1.6 }), DK.seg(C, D, { w: 1.6 }), DK.seg(B, P, { w: 1.2 }), DK.seg(C, P, { w: 1.2 }),
        cPtG(A, 'A', [B, C]), cPtG(B, 'B', [A, D, P]), cPtG(C, 'C', [A, D, P]), cPtG(D, 'D', [B, C, P]), cPtG(P, 'P', [B, C, D]),
        cAng(B, A, P, '●', 1.6), cAng(B, P, D, '●', 1.6), cAng(C, A, P, '○', 1.6), cAng(C, P, D, '○', 1.6), cAng(A, B, C, `${a}°`, 0.8), cAng(D, B, C, rev ? 'x' : `${d}°`, 0.8), cAng(P, B, C, rev ? `${x}°` : 'x', 0.6)];
      const lead = '右の図で，BP は $\\angle ABD$ の二等分線，CP は $\\angle ACD$ の二等分線です。';
      if (!rev) return { q: lead + '$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${x}°$`, fig: exFit(objs, [], 0.7, 300),
        e: `【考え方】直線 AD，AP をひいて三角形の外角の性質を使うと，くさび形の角は「頂点 A の角＋左右の 2 つの角」になる。\n$\\angle ABD$ は ●2 個分，$\\angle ACD$ は ○2 個分だから，$\\angle BDC=\\angle A+$ ●×2＋○×2\n●×2＋○×2 $=${d}°-${a}°=${d - a}°$ より，●＋○ $=${(d - a) / 2}°$\n同じように $\\angle BPC=\\angle A+$ ●＋○ だから，$\\angle x=${a}°+${(d - a) / 2}°=${x}°$` };
      return { q: lead + '$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${d}°$`, fig: exFit(objs, [], 0.7, 300),
        e: `【考え方】直線 AP，AD をひいて三角形の外角の性質を使うと，くさび形の角は「頂点 A の角＋左右の 2 つの角」になる。\n$\\angle BPC=\\angle A+$ ●＋○ だから，●＋○ $=${x}°-${a}°=${x - a}°$\n$\\angle ABD$ は ●2 個分，$\\angle ACD$ は ○2 個分だから，$\\angle BDC=\\angle A+$ ●×2＋○×2\n$\\angle x=${a}°+${x - a}°\\times 2=${d}°$` };
    } });

  /* ---- 大問：星形の先の角の和 ---- */
  T({ id: 'heikou_x_ex_stars', kind: 'block', unit: 'heikou', sub: 'nyushi', level: 4, name: '星形五角形・七角形…の先の角の和（一般化）', kw: '入試 星形 角の和 五角形 七角形 九角形 n角形 規則 外角の和',
    gen(r) {
      const s5 = starMake(r, 5, 24, 54), k = r.int(0, 4), o5 = starSegs(s5.P);
      s5.P.forEach((_, i) => o5.push(starAng(s5.P, i, i === k ? 'x' : `${s5.t[i]}°`, 0.8)));
      o5.push(figCap(s5.P, '図1'));
      const n2 = 7, s7 = starMake(r, n2, n2 === 7 ? 50 : 76, n2 === 7 ? 104 : 124), o7 = starSegs(s7.P);
      s7.P.forEach((_, i) => o7.push(starAng(s7.P, i, '', 0.6)));
      o7.push(figCap(s7.P, '図2'));
      const S2 = 180 * (n2 - 4), name2 = n2 === 7 ? '七' : '九';
      const n3 = r.pick([11, 13, 15, 17]), S3 = 180 * (n3 - 4), form = r.chance(0.4);
      const given = s5.t.filter((_, i) => i !== k);
      return {
        instr: `図1 は 5 個の点を，図2 は ${n2} 個の点を，それぞれ 1 つおきに線分で結んでつくった星形です。`,
        items: [
          { q: '図1 で，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${s5.t[k]}°$`, fig: exFit(o5, [], 0.6, 220), sp: 14, pts: 4, lv: 2,
            e: `【考え方】星形五角形の 5 つの先の角の和は 180° である。\n（三角形の外角の性質を 2 回使うと，5 つの先の角が 1 つの三角形の 3 つの内角に集まる。）\n$\\angle x+${given.join('°+')}°=180°$\n$\\angle x=180°-(${given.join('°+')}°)=180°-${sum(given)}°=${s5.t[k]}°$` },
          { q: `図2 で，印をつけた ${n2} つの角の和を求めなさい。`, a: `${S2}°`, fig: exFit(o7, [], 0.6, 220), sp: 20, pts: 6, lv: 3,
            e: `【考え方】先の ${n2} 個の三角形の内角の和から，底角の和をひく。底角は内側の${name2}角形の外角と等しい。\n先の ${n2} 個の三角形の内角の和は $180°\\times ${n2}=${180 * n2}°$\n三角形の底角は，内側の${name2}角形の外角と等しく，どの外角も 2 回ずつ数えられる。外角の和は 360° だから，底角の和は $360°\\times 2=720°$\n求める和は $${180 * n2}°-720°=${S2}°$` },
          form
            ? { q: `同じようにして，$n$ 個の点（$n$ は 5 以上の奇数）を 1 つおきに結んでつくった星形の，先の $n$ 個の角の和を，$n$ を使った式で表しなさい。`, a: `$180(n-4)°$（$(180n-720)°$）`, sp: 18, pts: 5, lv: 4,
              e: `【考え方】図2 と同じように，先の $n$ 個の三角形の内角の和から，底角の和（外角の和 360° の 2 倍）をひく。\n先の $n$ 個の三角形の内角の和は $180°\\times n$\n底角の和は $360°\\times 2=720°$\n$180°\\times n-720°=180(n-4)°$` }
            : { q: `同じようにして，いくつかの点を 1 つおきに結んで星形をつくったところ，先の角の和が ${S3}° になりました。点は何個ですか。`, a: `${n3} 個`, sp: 18, pts: 5, lv: 4,
              e: `【考え方】点の数を $n$ 個とすると，先の角の和は，図2 と同じように考えて $180°\\times n-720°$ と表せる。\n$180n-720=${S3}$\n$180n=${S3 + 720}$\n$n=${n3}$ より ${n3} 個` },
        ],
      };
    } });

  /* ---- 大問：台形と中点（記述の証明と面積） ---- */
  T({ id: 'heikou_x_ex_proof_trap', kind: 'block', unit: 'heikou', sub: 'goudou', level: 3, name: '台形と辺の中点（合同の証明と面積）', kw: '入試 証明 記述 合同 台形 中点 錯角 対頂角 1組の辺とその両端の角 面積',
    gen(r) {
      const z = tryUntil(() => ({ a: r.int(2, 6), b: r.int(5, 11), h: r.int(3, 7) }), (v) => v.b - v.a >= 2 && ((v.a + v.b) * v.h) % 4 === 0 && v.h <= v.b);
      const { a, b, h } = z, sc = 6.5 / (a + b), sx = (r.int(-10, 25) / 100) * b;
      const B = [0, 0], C = [b * sc, 0], A = [sx * sc, h * sc], D = [(sx + a) * sc, h * sc], M = G2.mid(C, D), E = XL([A, M], [B, C]);
      chkEq(Math.round((G2.dist(C, E) / sc) * 1e6), a * 1e6, 'CE＝AD');
      const S = ((a + b) * h) / 4;
      chkEq(Math.round((G2.area([A, B, M]) / sc / sc) * 1e6), S * 1e6, '△ABM');
      if (Math.abs(G2.ang(D, A, M) - G2.ang(C, E, M)) > 1e-6 || Math.abs(G2.ang(M, A, D) - G2.ang(M, E, C)) > 1e-6) throw new Error('検算NG 錯角・対頂角');
      const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.seg(A, D, { w: 1.6, mk: 'p1' }), DK.seg(B, C, { w: 1.6, mk: 'p1' }), DK.seg(C, E, { w: 1.6 }), DK.seg(A, E, { w: 1.3 }), DK.seg(B, M, { w: 1.1, dash: true }),
        DK.seg(D, M, { w: 0.01, mk: 't1' }), DK.seg(M, C, { w: 0.01, mk: 't1' }),
        cPtG(A, 'A', [B, D, M]), cPtG(B, 'B', [A, C, M]), cPtG(C, 'C', [B, D, E]), cPtG(D, 'D', [A, C]), cPtG(M, 'M', [A, B, C, D, E]), cPtG(E, 'E', [C, M])];
      return {
        instr: '右の図のように，AD∥BC の台形 ABCD があり，辺 CD の中点を M とします。直線 AM と辺 BC を C の方に延長した直線との交点を E とします。',
        fig: exFit(objs, [], 0.8, 260),
        items: [
          { q: '$\\angle ADM$ と大きさの等しい角を 1 つ答えなさい。また，その理由を答えなさい。', a: '$\\angle ECM$（$\\angle ECD$）。AD∥BE で，錯角は等しいから', sp: 10, pts: 4, lv: 2,
            e: '【考え方】AD∥BE で，直線 DC をはさんでできる錯角を見つける。\n∠ADM は，AD と DC のつくる角。直線 DC をはさんで反対側の位置にあるのは，BE と CD のつくる角 ∠ECM（∠ECD）。\nAD∥BE だから，錯角は等しい。' },
          { q: '△AMD ≡ △EMC であることを証明しなさい。', a: '△AMD と △EMC において，\n仮定から，DM＝CM　…①\n対頂角は等しいから，∠AMD＝∠EMC　…②\nAD∥BE より，錯角は等しいから，∠ADM＝∠ECM　…③\n①，②，③より，1 組の辺とその両端の角がそれぞれ等しいから，△AMD ≡ △EMC', sp: 42, pts: 8, lv: 3,
            e: '【考え方】△AMD と △EMC で，等しい辺や角を 3 つ見つけ，合同条件にあてはめる。\n辺：M は CD の中点だから DM＝CM（仮定）\n角：∠AMD＝∠EMC（対頂角），∠ADM＝∠ECM（AD∥BE の錯角）\n1 組の辺とその両端の角がそれぞれ等しいから，△AMD ≡ △EMC といえる。' },
          { q: `AD＝${a} cm，BC＝${b} cm，台形 ABCD の高さが ${h} cm のとき，△ABM の面積を求めなさい。`, a: `${S} cm²`, sp: 20, pts: 6, lv: 3,
            e: `【考え方】△AMD ≡ △EMC を使って BE の長さを求め，△ABE の面積の半分が △ABM と考える。\n△AMD ≡ △EMC より CE＝AD＝${a} cm だから，BE＝${b}+${a}＝${a + b} cm\n△ABE $=${a + b}\\times ${h}\\div 2=${((a + b) * h) / 2}$（cm²）\nAM＝EM だから，△ABM と △EBM は底辺（AM，EM）と高さが等しく，面積も等しい。△ABE を 2 等分するから\n△ABM $=${((a + b) * h) / 2}\\div 2=${S}$（cm²）` },
        ],
      };
    } });

  /* ---- 大問：共通な角をもつ 2 組の三角形（穴うめと記述の証明） ---- */
  T({ id: 'heikou_x_ex_proof_two', kind: 'block', unit: 'heikou', sub: 'nyushi', level: 4, name: '共通な角をもつ三角形の合同（2 回の合同で PA＝PB）', kw: '入試 証明 合同 穴うめ 記述 共通な角 2組の辺とその間の角 1組の辺とその両端の角 角度',
    gen(r) {
      const z = tryUntil(() => {
        const p = r.int(38, 72), q = r.int(Math.ceil((181 - p) / 2), 100), oa = 2.8, od = (oa * exSD(q)) / exSD(180 - p - q);
        if (180 - p - q < 18 || od < oa + 1.3 || od > 7.2) throw new Error('形');
        const rot = r.int(-8, 12), O = [0, 0], A = G2.pr(O, oa, rot), C = G2.pr(O, od, rot), B = G2.pr(O, oa, rot + p), D = G2.pr(O, od, rot + p), P = XL([A, D], [B, C]);
        meas(A, O, D, q, '∠OAD'); meas(B, O, C, q, '∠OBC'); meas(O, A, B, p, '∠AOB');
        const x = 360 - p - 2 * q; meas(P, A, B, x, '∠APB');
        return { p, q, x, O, A, B, C, D, P };
      }, () => true, 800);
      const { p, q, x, O, A, B, C, D, P } = z, X = cDir(C, G2.deg(O, C), 0.9), Y = cDir(D, G2.deg(O, D), 0.9);
      const objs = [DK.seg(O, X, { w: 1.6 }), DK.seg(O, Y, { w: 1.6 }), DK.seg(A, D, { w: 1.4 }), DK.seg(B, C, { w: 1.4 }), DK.seg(O, A, { w: 0.01, mk: 't1' }), DK.seg(O, B, { w: 0.01, mk: 't1' }), DK.seg(A, C, { w: 0.01, mk: 't2' }), DK.seg(B, D, { w: 0.01, mk: 't2' }),
        cPtG(O, 'O', [X, Y]), cPtG(X, 'X', [O]), cPtG(Y, 'Y', [O]), cPtG(A, 'A', [O, C, D]), cPtG(B, 'B', [O, D, C]), cPtG(C, 'C', [O, B, X]), cPtG(D, 'D', [O, A, Y]), cPtG(P, 'P', [A, B, C, D])];
      const proof = '（証明）△OAD と △OBC において，\n仮定から，OA＝（ア）　…①\nOD＝（イ）　…②\n（ウ）は共通　…③\n①，②，③より，（エ）がそれぞれ等しいから，△OAD ≡ △OBC';
      return {
        instr: `右の図のように，$\\angle XOY$ の辺 OX 上に 2 点 A，C を，辺 OY 上に 2 点 B，D を，OA＝OB，OC＝OD となるようにとり，線分 AD と BC の交点を P とします。`,
        fig: exFit(objs, [], 0.7, 250),
        items: [
          { q: `△OAD ≡ △OBC であることを，次のように証明しました。（ア）～（エ）にあてはまるものを答えなさい。\n${proof}`, a: 'ア OB，イ OC，ウ ∠AOD（∠O，∠XOY でもよい），エ 2 組の辺とその間の角', sp: 10, pts: 6, lv: 2,
            e: '【考え方】2 つの三角形 △OAD と △OBC で，等しい辺と角を探す。\n仮定から OA＝OB，OD＝OC。∠AOD と ∠BOC はどちらも ∠XOY（∠O）で，2 つの三角形に共通な角。\nア：OA と等しい辺 OB。イ：OD と等しい辺 OC。ウ：共通な角 ∠AOD（∠XOY）。\nエ：等しい 2 辺とその間の角だから，2 組の辺とその間の角。' },
          { q: `$\\angle XOY=${p}°$，$\\angle OAD=${q}°$ のとき，$\\angle APB$ の大きさを求めなさい。`, a: `$\\angle APB=${x}°$`, sp: 16, pts: 5, lv: 3,
            e: `【考え方】合同な三角形の対応する角が等しいことと，四角形 OAPB の内角の和 360° を使う。\n△OAD ≡ △OBC で，$\\angle OAD$ に対応する角は $\\angle OBC$ だから $\\angle OBC=\\angle OAD=${q}°$\n四角形 OAPB で，$\\angle AOB=${p}°$，$\\angle OAP=\\angle OAD=${q}°$，$\\angle OBP=\\angle OBC=${q}°$\n$\\angle APB=360°-(${p}°+${q}°\\times 2)=${x}°$` },
          { q: 'PA＝PB であることを証明しなさい。', a: '△PAC と △PBD において，\nOC＝OD，OA＝OB だから，AC＝OC－OA＝OD－OB＝BD　…①\n△OAD ≡ △OBC より，∠OAD＝∠OBC だから，∠PAC＝180°－∠OAD＝180°－∠OBC＝∠PBD　…②\n△OAD ≡ △OBC より，∠OCB＝∠ODA だから，∠PCA＝∠PDB　…③\n①，②，③より，1 組の辺とその両端の角がそれぞれ等しいから，△PAC ≡ △PBD\n合同な図形では，対応する辺の長さは等しいから，PA＝PB', sp: 42, pts: 8, lv: 4,
            e: '【考え方】PA と PB を辺にもつ △PAC と △PBD の合同を示す。1 回目の合同 △OAD ≡ △OBC を使って，等しい辺や角を見つける。\n辺：OC＝OD，OA＝OB から AC＝OC－OA＝OD－OB＝BD\n角：△OAD ≡ △OBC の対応する角から ∠OAD＝∠OBC。一直線の角で ∠PAC＝180°－∠OAD，∠PBD＝180°－∠OBC だから ∠PAC＝∠PBD。また ∠OCB＝∠ODA から ∠PCA＝∠PDB\n1 組の辺とその両端の角がそれぞれ等しいから △PAC ≡ △PBD。対応する辺として PA＝PB。' },
        ],
      };
    } });

  /* ---- 入試：紙テープの折り返しと方程式 ---- */
  T({ id: 'heikou_x_ex_fold_eq', unit: 'heikou', sub: 'nyushi', level: 4, name: '紙テープの折り返し（角の関係から方程式）', instr: ANGQ, grid: 1, sp: 24, pts: 5, kw: '入試 折り返し 紙テープ 平行線 錯角 方程式 倍 角度',
    gen(r) {
      const kind = r.int(1, 2), k = r.pick([1, 2, 3]), th = kind === 1 ? 180 / (k + 2) : r.int(40, 56), d = 180 - 3 * th;
      const H = 3, F0 = [3, 0], E = cDir(F0, th, H / exSD(th)), W = Math.max(E[0], F0[0]) + 4, C0 = [W, 0], D0 = [W, H];
      const C1 = G2.refl(C0, F0, E), D1 = G2.refl(D0, F0, E), G = G2.inter(F0, C1, [0, H], [1, H]);
      const x0 = Math.min(0, C1[0], D1[0]) - 0.5, Bl = [x0, 0], Al = [x0, H];
      const g = meas(G, E, F0, 180 - 2 * th, '∠EGF'); meas(F0, E, C0, th, '∠EFC'); meas(E, G, F0, th, '∠GEF'); meas(F0, G, E, th, '∠GFE');
      if (kind === 1) chkEq(g, k * th, '倍'); else chkEq(g, th + d, '差');
      const objs = [DK.poly([Al, Bl, F0, E], [], 'soft', { w: 1.6 }), DK.poly([F0, C1, D1, E], [], 'gray', { w: 1.6 }), DK.seg(F0, C0, { dash: true, w: 1 }), DK.seg(C0, D0, { dash: true, w: 1 }), DK.seg(D0, E, { dash: true, w: 1 }),
        DK.pt(Al, 'A', 'nw'), DK.pt(Bl, 'B', 'sw'), DK.pt(D0, 'D', 'ne'), DK.pt(C0, 'C', 'se'), DK.pt(E, 'E', 'n'), DK.pt(F0, 'F', 's'), DK.pt(G, 'G', G[0] < E[0] ? 'nw' : 'ne'), DK.txt([C1[0] + (C1[0] > F0[0] ? 0.5 : -0.5), C1[1] + 0.3], 'C′', { sz: 15 }),
        cAng(F0, E, C0, 'x', 1.1), cAng(G, E, F0, '', 0.6)];
      const cond = kind === 1 ? (k === 1 ? '$\\angle EGF=\\angle EFC$ である' : `$\\angle EGF$ の大きさが $\\angle EFC$ の大きさの ${k} 倍である`) : `$\\angle EGF$ の大きさが $\\angle EFC$ の大きさより ${d}° 大きい`;
      const eq = kind === 1 ? `$180-2x=${k === 1 ? '' : k}x$` : `$180-2x=x+${d}$`;
      return { q: `右の図は，長方形 ABCD の形をした紙テープを，線分 EF を折り目として折り返したものです。点 C が移った点を C′，FC′ と辺 AD の交点を G とします。${cond}とき，$\\angle x$ の大きさを求めなさい。`,
        a: `$\\angle x=${th}°$`,
        fig: exFit(objs, [[C0[0] + 0.8, 0]], 0.8, 300),
        e: `【考え方】$\\angle EFC=x°$ として，折り返し・錯角から △GEF の角を $x$ で表し，条件を方程式にする。\n折り返した角は等しいから $\\angle GFE=\\angle EFC=x°$\nAD∥BC で錯角は等しいから $\\angle GEF=\\angle EFC=x°$\n△GEF で $\\angle EGF=(180-2x)°$\n条件から ${eq}\n${kind === 1 ? `$${k + 2}x=180$ より $x=${th}$` : `$3x=${180 - d}$ より $x=${th}$`}\nよって $\\angle x=${th}°$` };
    } });

  /* ---- 入試：平行線と W 字の折れ線（文字式の角） ---- */
  const zxTx = (c, k) => (c === 0 ? `${k}°` : k === 0 ? `${c === 1 ? '' : c}x°` : `(${c === 1 ? '' : c}x${k > 0 ? '+' : '−'}${Math.abs(k)})°`);
  const zxMath = (c, k) => (c === 0 ? `${k}` : `${c === 1 ? '' : c}x${k === 0 ? '' : k > 0 ? '+' + k : '-' + Math.abs(k)}`);
  T({ id: 'heikou_x_ex_zig_eq', unit: 'heikou', sub: 'nyushi', level: 4, name: '平行線と W 字の折れ線（角が文字式・方程式）', instr: ANGQ, grid: 1, sp: 24, pts: 5, kw: '入試 平行線 折れ線 W字 錯角 補助線 方程式 文字式',
    gen(r) {
      const z = tryUntil(() => {
        const al = r.int(35, 60), be = r.int(20, 55), ga = r.int(35, 60), X0 = r.int(11, 24);
        if (al + be >= 130 || be + ga >= 130) throw new Error('角');
        const v = [al, al + be, be + ga, ga], c = v.map(() => r.int(0, 3)), k = v.map((vi, i) => vi - c[i] * X0);
        if (c.filter((t) => t > 0).length < 3 || c[0] + c[2] === c[1] + c[3]) throw new Error('式');
        if (k.some((t, i) => c[i] > 0 && (t < -30 || t > 60)) || k.some((t, i) => c[i] > 0 && t !== 0 && Math.abs(t) < 4)) throw new Error('定数');
        return { al, be, ga, X0, v, c, k };
      }, () => true, 2000);
      const { al, be, ga, X0, v, c, k } = z, H = 7.4, S = [3, H], P = cDir(S, 180 + al, 2.5 / exSD(al)), Q = cDir(P, -be, 2.6 / exSD(be)), R = cDir(Q, 180 + ga, Q[1] / exSD(ga));
      const xs = [S, P, Q, R].map((p) => p[0]), objs = parLines(Math.min(...xs) - 3, Math.max(...xs) + 3, H).concat([DK.seg(S, P, { w: 1.6 }), DK.seg(P, Q, { w: 1.6 }), DK.seg(Q, R, { w: 1.6 })]);
      const angs = [[S, P, G2.add(S, [-1, 0])], [P, S, Q], [Q, P, R], [R, Q, G2.add(R, [1, 0])]];
      const NMS = ['a', 'b', 'c', 'd'];
      angs.forEach(([vv, a1, b1], i) => { meas(vv, a1, b1, v[i], 'zig'); objs.push(cAng(vv, a1, b1, NMS[i], 0.8)); });
      chkEq(v[0] + v[2], v[1] + v[3], 'W の規則');
      const cx = c[0] + c[2] - c[1] - c[3], kk = k[1] + k[3] - k[0] - k[2];
      chkEq(F(kk, cx), X0, '方程式');
      const L = `${zxMath(c[0], k[0])}+${zxMath(c[2], k[2])}`, Rr = `${zxMath(c[1], k[1])}+${zxMath(c[3], k[3])}`;
      const mathA = (c2, k2) => (c2 === 0 ? `${k2}°` : `(${zxMath(c2, k2)})°`);
      return { q: `右の図で，$\\ell\\parallel m$ です。${NMS.map((n, i) => `$\\angle ${n}=${mathA(c[i], k[i])}$`).join('，')} のとき，$x$ の値を求めなさい。`,
        a: `$x=${X0}$`,
        fig: exFit(objs, [], 0.9, 240),
        e: `【考え方】折れ線の 2 つの頂点を通り $\\ell$ に平行な直線（補助線）をひき，錯角が等しいことを使う。\n補助線で角を分けると，真ん中の線分と補助線がつくる角を ● として\n錯角が等しいから $\\angle b=\\angle a+●$，$\\angle c=●+\\angle d$\nよって $\\angle a+\\angle c=\\angle b+\\angle d$\n$${L}=${Rr}$\n整理すると $${cx === 1 ? '' : cx === -1 ? '-' : cx}x=${kk}$\nよって $x=${X0}$` };
    } });

  /* ---- 入試（大問）：中点で交わる 2 つの線分と，O を通る直線（2 回の合同） ---- */
  T({ id: 'heikou_x_ex_proof_mid', kind: 'block', unit: 'heikou', sub: 'nyushi', level: 4, name: '中点で交わる 2 線分と O を通る直線（OP＝OQ の証明）', kw: '入試 証明 記述 合同 中点 対頂角 2組の辺とその間の角 1組の辺とその両端の角',
    gen(r) {
      const z = tryUntil(() => {
        const al = r.int(150, 175), w = r.int(55, 95), p = r.int(35, 75), q = r.int(14, w - 14), ra = r.int(28, 36) / 10;
        if (180 - w - p < 30) throw new Error('角');
        const rc = (ra * exSD(p)) / exSD(180 - w - p), O = [0, 0], A = G2.pr(O, ra, al), C = G2.pr(O, rc, al - w), B = G2.mul(A, -1), D = G2.mul(C, -1);
        if (rc < 2.4 || rc > 5) throw new Error('長さ');
        const Pp = XL(LN(O, al - q), [A, C]), Qq = G2.mul(Pp, -1), t = G2.dist(A, Pp) / G2.dist(A, C);
        if (t < 0.25 || t > 0.75) throw new Error('P');
        meas(A, O, C, p, '∠OAC'); meas(B, O, D, p, '∠OBD'); meas(O, A, Pp, q, '∠AOP'); meas(Qq, O, B, 180 - p - q, '∠OQB');
        return { p, q, O, A, B, C, D, P: Pp, Q: Qq };
      }, () => true, 1000);
      const { p, q, O, A, B, C, D, P, Q } = z, Le = cDir(P, G2.deg(Q, P), 0.8), Lf = cDir(Q, G2.deg(P, Q), 0.8);
      const objs = [DK.seg(A, O, { w: 1.6, mk: 't1' }), DK.seg(O, B, { w: 1.6, mk: 't1' }), DK.seg(C, O, { w: 1.6, mk: 't2' }), DK.seg(O, D, { w: 1.6, mk: 't2' }), DK.seg(A, C, { w: 1.6 }), DK.seg(B, D, { w: 1.6 }), DK.seg(Lf, Le, { w: 1.2 }),
        cPtG(A, 'A', [O, C]), cPtG(B, 'B', [O, D]), cPtG(C, 'C', [O, A]), cPtG(D, 'D', [O, B]), cPtG(O, 'O', [A, B, C, D, P, Q]), cPtG(P, 'P', [A, C, O, Le]), cPtG(Q, 'Q', [B, D, O, Lf])];
      return {
        instr: '右の図のように，線分 AB と CD が，それぞれの中点 O で交わっています。点 O を通る直線が，線分 AC，BD と交わる点を，それぞれ P，Q とします。',
        fig: exFit(objs, [], 0.8, 250),
        items: [
          { q: '△OAC ≡ △OBD です。このとき使う合同条件を答えなさい。また，それぞれ等しい辺や角を答えなさい。', a: 'OA＝OB，OC＝OD（O は中点），∠AOC＝∠BOD（対頂角）。合同条件：2 組の辺とその間の角がそれぞれ等しい', sp: 12, pts: 4, lv: 2,
            e: '【考え方】図の印と，中点・対頂角から等しい辺や角を見つける。\nO は AB の中点だから OA＝OB，CD の中点だから OC＝OD\n∠AOC と ∠BOD は対頂角だから等しい\nOA＝OB，OC＝OD と，その間の角 ∠AOC＝∠BOD だから，2 組の辺とその間の角がそれぞれ等しい。' },
          { q: `$\\angle OAC=${p}°$，$\\angle AOP=${q}°$ のとき，$\\angle OQB$ の大きさを求めなさい。`, a: `$\\angle OQB=${180 - p - q}°$`, sp: 16, pts: 5, lv: 3,
            e: `【考え方】合同な三角形の対応する角と対頂角が等しいことから，△OBQ の 2 つの角を求める。\n△OAC ≡ △OBD で $\\angle OAC$ に対応する角は $\\angle OBD$ だから $\\angle OBQ=\\angle OAC=${p}°$\n対頂角は等しいから $\\angle BOQ=\\angle AOP=${q}°$\n△OBQ で $\\angle OQB=180°-(${p}°+${q}°)=${180 - p - q}°$` },
          { q: 'OP＝OQ であることを証明しなさい。', a: '△OAP と △OBQ において，\n仮定から，OA＝OB　…①\n対頂角は等しいから，∠AOP＝∠BOQ　…②\nまた，△OAC と △OBD で，OA＝OB，OC＝OD，∠AOC＝∠BOD（対頂角）だから，2 組の辺とその間の角がそれぞれ等しく，△OAC ≡ △OBD\nよって，∠OAC＝∠OBD，すなわち ∠OAP＝∠OBQ　…③\n①，②，③より，1 組の辺とその両端の角がそれぞれ等しいから，△OAP ≡ △OBQ\n合同な図形では，対応する辺の長さは等しいから，OP＝OQ', sp: 42, pts: 8, lv: 4,
          e: '【考え方】OP と OQ を辺にもつ △OAP と △OBQ の合同を示す。\n辺：OA＝OB（中点）。角：∠AOP＝∠BOQ（対頂角）。\nもう 1 組の角は，先に △OAC ≡ △OBD（2 組の辺とその間の角）を示し，対応する角から ∠OAP＝∠OBQ を導く。\n1 組の辺とその両端の角がそれぞれ等しいから △OAP ≡ △OBQ。対応する辺として OP＝OQ。' },
        ],
      };
    } });
})();
