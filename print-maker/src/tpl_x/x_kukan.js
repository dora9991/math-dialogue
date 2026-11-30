/* ================================================================
   中1　空間図形 — 追加の問題（基本・応用・入試）
   すべて自作。立体は座標（単位の立方体・頂点の座標）で作り，答えは別の数え方・別の式で検算する
   （合わなければ例外 → 作り直し）。三平方の定理・相似は使わない（中1の範囲）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('kukan_cut_vol', [2, 3, 2]);            // 切り口の形・三角すいの体積（底面と高さを見ぬく）・残り（ひき算）
  setLvs('kukan_net_cone', [2, 2, 2]);           // 教科書の例題どおり（弧の長さ＝底面の円周）
  setLvs('kukan_pyramid_surf', [2, 1]);          // 表面積（側面 4 つ＋底面）・体積（高さが与えられている）
  setLvs('kukan_prism_L', [2, 2, 3]);            // 底面積・体積・表面積（側面をまとめて 1 つの長方形とみる）
  setLvs('kukan_balls_cyl', [2, 2, 2, 3]);
  setLvs('kukan_net_read', [2, 2, 2]);
  setLvs('kukan_ex_tetra', [3, 4, 3]);           // 正四面体＝立方体から 4 つの三角すいをのぞく，が入試の考え方
  setLvs('kukan_ex_painted', [3, 3, 3, 3]);
  setLvs('kukan_ex_blocks', [3, 4]);
  setLvs('kukan_ex_tilt', [3, 2, 4]);            // 小問の数が 2 または 3（テストには使わない）
  setLvs('kukan_ex_cone_roll', [4, 2, 3]);
  setLvs('kukan_ex_cone_string', [2, 3, 2]);
  setLvs('kukan_ex_slant_cyl', [3, 3, 3]);
  setLvs('kukan_ex_net_vertex', [3, 4]);
  setLvs('kukan_ex_water_block', [3, 4]);
  setLvs('kukan_ex_point_volume', [3, 2, 4]);
  setLvs('kukan_ex_donut', [3, 4]);
  setLvs('kukan_ex_shortest', [4, 3]);

  const QI = '次の問いに答えなさい。';
  const QP = '次の問いに答えなさい。円周率は $\\pi$ とします。';
  const HL = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-9)) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };

  /* ---- 空間のベクトル（検算用） ---- */
  const vs = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  /* 点の集まりがつくる「平らなひろがり」の次元（0 点・1 直線・2 平面・3 空間） */
  const affDim = (pts) => {
    const M = pts.slice(1).map((p) => vs(p, pts[0]).map((v) => F(v)));
    let rank = 0;
    for (let col = 0; col < 3 && rank < M.length; col++) {
      const piv = M.findIndex((row, i) => i >= rank && row[col].n !== 0);
      if (piv < 0) continue;
      [M[rank], M[piv]] = [M[piv], M[rank]];
      for (let i = 0; i < M.length; i++) {
        if (i === rank || M[i][col].n === 0) continue;
        const k = M[i][col].div(M[rank][col]);
        M[i] = M[i].map((v, j) => v.sub(M[rank][j].mul(k)));
      }
      rank++;
    }
    return rank;
  };

  /* 斜めから見た図：立体の点 [横 x, 奥 y, 高さ z] → 図の座標（奥行きは右上へ短く） */
  const OBL = (k) => (p) => [p[0] + p[1] * 0.55 * k, p[2] + p[1] * 0.4 * k];

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 平面が 1 つに決まる条件 ---- */
  const PLANE_OPT = [
    { s: '一直線上にない 3 点', p: [[0, 0, 0], [1, 0, 0], [0, 1, 0]] },
    { s: '一直線上にある 3 点', p: [[0, 0, 0], [1, 0, 0], [3, 0, 0]] },
    { s: '1 つの直線と，その直線上にない 1 点', p: [[0, 0, 0], [2, 0, 0], [1, 1, 0]] },
    { s: '交わる 2 つの直線', p: [[0, 0, 0], [2, 0, 0], [0, 2, 0], [-1, 0, 0], [0, -1, 0]] },
    { s: '平行な 2 つの直線', p: [[0, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0]] },
    { s: 'ねじれの位置にある 2 つの直線', p: [[0, 0, 0], [2, 0, 0], [0, 1, 1], [0, 3, 1]] },
    { s: '異なる 2 点', p: [[0, 0, 0], [1, 2, 0]] },
    { s: '1 つの直線', p: [[0, 0, 0], [1, 1, 1]] },
  ];
  T({ id: 'kukan_x_plane_det', unit: 'kukan', sub: 'ichi', level: 1, name: '平面が 1 つに決まる条件', kw: '平面 決まる 条件 3点 直線 交わる 平行 ねじれの位置 位置関係',
    instr: QI, grid: 1, sp: 6, pts: 4,
    gen(r) {
      const opts = tryUntil(() => r.sample(PLANE_OPT, 4), (l) => { const k = l.filter((o) => affDim(o.p) === 2).length; return k >= 1 && k <= 3; });
      /* 検算：決まる（ひろがりがちょうど 2 次元）ものと，決まらない理由（1 次元以下はいくつも，3 次元はない） */
      const yes = opts.map((o, i) => (affDim(o.p) === 2 ? HL[i] : null)).filter(Boolean);
      opts.forEach((o) => { const d = affDim(o.p); if (d < 1 || d > 3) throw new Error('検算NG 次元'); });
      const why = opts.map((o, i) => { const d = affDim(o.p); return `${HL[i]} ${d === 2 ? '決まる' : d === 3 ? '同じ平面上にないので，ふくむ平面はない' : 'ふくむ平面はいくつもある'}`; });
      const neg = r.chance(0.35);
      const list = opts.map((o, i) => `${HL[i]}　${o.s}`).join('\n');
      if (neg) {
        const no = opts.map((o, i) => (affDim(o.p) !== 2 ? HL[i] : null)).filter(Boolean);
        return { q: `次のア〜エのうち，それをふくむ平面がただ 1 つに決まらないものを，すべて選びなさい。\n${list}`, a: `${no.join('，')}（${why.join('，')}）` };
      }
      return { q: `次のア〜エのうち，それをふくむ平面がただ 1 つに決まるものを，すべて選びなさい。\n${list}`, a: `${yes.join('，')}（${why.join('，')}）` };
    } });

  /* ---- 点と平面の距離・平行な面の距離（直方体） ---- */
  const CV = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
  const CFACE = [['ABCD', 2, 0], ['EFGH', 2, 1], ['ABFE', 1, 0], ['DCGH', 1, 1], ['ADHE', 0, 0], ['BCGF', 0, 1]]; // [名前, 垂直な軸, その軸の値]
  const cvAt = (p) => Object.keys(CV).find((k) => CV[k].every((v, i) => v === p[i]));
  const CEDGE = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
  T({ id: 'kukan_x_distance', unit: 'kukan', sub: 'ichi', level: 1, name: '点と平面の距離・平行な面の距離（直方体）', kw: '距離 点と平面 垂線 平行な面 直方体 高さ 位置関係',
    instr: QI, grid: 1, sp: 8, pts: 4,
    gen(r) {
      /* 図（FIG.cuboid と同じ投影）で，どの 2 つの頂点も 30 px 以上はなれる寸法だけを使う（名前が重ならない） */
      const projOK = (d) => {
        const ma = Math.max(...d), sw = Math.max(56, 130 * d[0] / ma), sh = Math.max(46, 130 * d[2] / ma), dd = Math.max(38, 92 * d[1] / ma), dx = dd * 0.75, dy = dd * 0.5;
        const P = Object.values(CV).map((v) => [v[0] * sw + v[1] * dx, v[2] * sh + v[1] * dy]);
        for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 30) return false;
        return true;
      };
      const dims = tryUntil(() => [r.int(3, 9), r.int(3, 8), r.int(3, 9)], (d) => new Set(d).size === 3 && projOK(d));
      const [a, b, c] = dims; /* AB＝a（横），AD＝b（奥行），AE＝c（高さ） */
      const real = (p) => [p[0] * a, p[1] * b, p[2] * c];
      const t = r.int(1, 3), f = r.pick(CFACE), ax = f[1], fv = f[2];
      let q, ans, dist;
      if (t === 1) {
        /* 頂点と，その頂点をふくまない面 */
        const X = r.pick(Object.keys(CV).filter((k) => CV[k][ax] !== fv));
        const foot = CV[X].slice(); foot[ax] = fv; const Y = cvAt(foot);
        dist = Math.abs(real(CV[X])[ax] - real(foot)[ax]);
        /* 検算：XY は面の 2 辺の向きと垂直 */
        const n = vs(real(foot), real(CV[X])), e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[(ax + 1) % 3] = 1; e2[(ax + 2) % 3] = 1;
        ck(n[0] * e1[0] + n[1] * e1[1] + n[2] * e1[2], 0, '垂直1'); ck(n[0] * e2[0] + n[1] * e2[1] + n[2] * e2[2], 0, '垂直2');
        ck(Math.hypot(...n), dist, '距離');
        q = `右の直方体で，点 ${X} と面 ${f[0]} との距離は何 cm ですか。`;
        ans = `線分 ${X}${Y} は面 ${f[0]} に垂直だから，${X}${Y} の長さで ${dist} cm`;
      } else if (t === 2) {
        /* 面に平行な辺 */
        const e = r.pick(CEDGE.filter((s) => CV[s[0]][ax] !== fv && CV[s[1]][ax] !== fv));
        const X = e[0], foot = CV[X].slice(); foot[ax] = fv; const Y = cvAt(foot);
        if (CV[e[0]][ax] !== CV[e[1]][ax]) throw new Error('平行でない');
        dist = Math.abs(real(CV[X])[ax] - real(foot)[ax]);
        q = `右の直方体で，辺 ${e} と面 ${f[0]} との距離は何 cm ですか。`;
        ans = `辺 ${e} は面 ${f[0]} に平行で，線分 ${X}${Y} は面 ${f[0]} に垂直だから，${X}${Y} の長さで ${dist} cm`;
      } else {
        const g = CFACE.find((z) => z[1] === ax && z !== f), X = f[0][0], foot = CV[X].slice(); foot[ax] = g[2]; const Y = cvAt(foot);
        dist = [a, b, c][ax];
        ck(Math.abs(real(CV[X])[ax] - real(foot)[ax]), dist, '面の距離');
        q = `右の直方体で，平行な 2 つの面 ${f[0]} と面 ${g[0]} の距離は何 cm ですか。`;
        ans = `線分 ${X}${Y} は 2 つの面に垂直だから，${X}${Y} の長さで ${dist} cm`;
      }
      ck(dist, [a, b, c][ax], '辺の長さ');
      return { q, a: ans, fig: { t: 'cuboid', p: { a, b, c, vl: '1', la: a + 'cm', lb: b + 'cm', lc: c + 'cm' }, sc: 0.85 }, spec: { dims, t, f: f[0], dist } };
    } });

  /* ---- 面を動かしてできる立体（柱）の名前と体積 ---- */
  T({ id: 'kukan_x_move_face', unit: 'kukan', sub: 'keitai', level: 1, name: '面を垂直に動かしてできる立体（柱）の名前と体積', kw: '面の動き 平行移動 角柱 円柱 底面積 高さ 体積 柱',
    instr: QP, grid: 1, sp: 10, pts: 4, aw: 70,
    gen(r) {
      const h = r.int(3, 12), kind = r.int(1, 4);
      const mv = `を，その面に垂直な方向に ${h} cm 動かしてできる立体の名前を答えなさい。また，その体積を求めなさい。`;
      if (kind === 1) {
        const [b, hh] = tryUntil(() => [r.int(3, 10), r.int(2, 9)], (z) => (z[0] * z[1] * h) % 2 === 0), S = F(b * hh, 2), V = S.mul(h);
        if (!V.isInt) throw new Error('体積が整数でない');
        chkEq(V, F(b * hh * h, 2), '三角柱');
        return { q: `底辺が ${b} cm，高さが ${hh} cm の三角形${mv}`, a: `三角柱。体積は（底面積）×（高さ）だから $\\frac{1}{2}\\times ${b}\\times ${hh}\\times ${h}=${tx(V)}$（cm³）` };
      }
      if (kind === 2) {
        const rr = r.int(2, 8);
        return { q: `半径が ${rr} cm の円${mv}`, a: `円柱。体積は $\\pi\\times ${rr}^{2}\\times ${h}=${rr * rr * h}\\pi$（cm³）` };
      }
      if (kind === 3) {
        const p = r.int(2, 9), s = tryUntil(() => r.int(2, 9), (v) => v !== p);
        return { q: `縦が ${p} cm，横が ${s} cm の長方形${mv}`, a: `四角柱（直方体）。体積は $${p}\\times ${s}\\times ${h}=${p * s * h}$（cm³）` };
      }
      const [u, d, hh] = tryUntil(() => [r.int(2, 7), r.int(4, 12), r.int(2, 8)], (z) => z[0] < z[1] && ((z[0] + z[1]) * z[2] * h) % 2 === 0), S = F((u + d) * hh, 2), V = S.mul(h);
      if (!V.isInt) throw new Error('体積が整数でない');
      chkEq(V, F(u * hh * h, 1).add(F((d - u) * hh * h, 2)), '台形＝長方形＋三角形');
      return { q: `上底が ${u} cm，下底が ${d} cm，高さが ${hh} cm の台形${mv}`, a: `四角柱。体積は $\\frac{1}{2}\\times (${u}+${d})\\times ${hh}\\times ${h}=${tx(V)}$（cm³）` };
    } });

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 立方体の積み木の表面積（6 方向から見る） ---- */
  T({ id: 'kukan_x_stack_surface', unit: 'kukan', sub: 'taiseki', level: 3, name: '立方体の積み木でできた立体の体積と表面積', kw: '積み木 立方体 表面積 体積 6方向 投影 見える面 階段',
    instr: QI, grid: 1, sp: 22, pts: 6, aw: 70,
    gen(r) {
      const o = tryUntil(() => {
        const R = 2, C = r.int(3, 4), h = [];
        /* h[i][j]：i は手前 0 → 奥，j は左 0 → 右。奥ほど高く（同じか高く），右ほど低く（同じか低く） */
        for (let i = 0; i < R; i++) { h.push([]); for (let j = 0; j < C; j++) { const lo = Math.max(1, i > 0 ? h[i - 1][j] : 1), hi = Math.min(4, j > 0 ? h[i][j - 1] : 4); h[i].push(r.int(lo, hi)); } }
        return { R, C, h };
      }, (z) => { const all = z.h.flat(); return new Set(all).size >= 3 && all.reduce((p, q) => p + q, 0) <= 26; });
      const { R, C, h } = o;
      /* 全数：立方体の 6 つの面のうち，となりに立方体がない面を数える */
      const has = (x, y, z) => y >= 0 && y < R && x >= 0 && x < C && z >= 0 && z < h[y][x];
      let V = 0, S = 0;
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) for (let z = 0; z < h[y][x]; z++) {
        V++; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([dx, dy, dz]) => { if (!has(x + dx, y + dy, z + dz)) S++; });
      }
      /* 別の数え方：上下・前後・左右から見える正方形の数 */
      const top = R * C, front = h[0].map((_, j) => Math.max(...h.map((row) => row[j]))).reduce((p, q) => p + q, 0), side = h.map((row) => Math.max(...row)).reduce((p, q) => p + q, 0);
      ck(S, 2 * (top + front + side), '6 方向');
      /* 図：奥の列から，左から，下から順にかく（手前・右・上の面が見える） */
      const P = OBL(1), objs = [];
      for (let y = R - 1; y >= 0; y--) for (let x = 0; x < C; x++) for (let z = 0; z < h[y][x]; z++) {
        const c = (dx, dy, dz) => P([x + dx, y + dy, z + dz]);
        objs.push(DK.poly([c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)], [], 'white', { w: 1.2 }));
        objs.push(DK.poly([c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(1, 0, 1)], [], 'gray', { w: 1.2 }));
        objs.push(DK.poly([c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)], [], 'soft', { w: 1.2 }));
      }
      return {
        q: '右の図は，1 辺 1 cm の立方体の積み木を，すきまなく積み上げてつくった立体です。見えないところにも，下の段や奥の列の積み木がすべてあり，ぬけているところはありません。この立体の体積と表面積を求めなさい。表面積は，底の面もふくめます。',
        a: `体積：積み木は ${V} 個だから ${V} cm³。表面積：上と下から見ると ${top} 個，前と後ろから見ると ${front} 個，左と右から見ると ${side} 個の正方形が見え，見えない面はないから，$(${top}+${front}+${side})\\times 2=${S}$（cm²）`,
        fig: exFit(objs, [], 0.6, 210), spec: { h, V, S },
      };
    } });

  /* ---- 容器を傾けた水（体積は変わらない） ---- */
  /* 正面の長方形 ABFE（A 左下・B 右下・F 右上・E 左上）を，水面 PQ が水平になるように回してかく */
  const tiltFig = (W, H, Pp, Qp, dims, water) => {
    const ang = Math.atan2(Qp[1] - Pp[1], Qp[0] - Pp[0]), ca = Math.cos(-ang), sa = Math.sin(-ang);
    const k = 7 / Math.max(W, H), Rt = (q) => [(q[0] * ca - q[1] * sa) * k, (q[0] * sa + q[1] * ca) * k];
    const A = Rt([0, 0]), B = Rt([W, 0]), Fp = Rt([W, H]), Ep = Rt([0, H]), P = Rt(Pp), Q = Rt(Qp), ctr = Rt([W / 2, H / 2]);
    const ys = [A, B, Fp, Ep].map((q) => q[1]), xs = [A, B, Fp, Ep].map((q) => q[0]), ymin = Math.min(...ys);
    ck(P[1], Q[1], '水面が水平');
    const objs = [DK.poly(water.map(Rt), [], 'soft', { w: 0.6 }), DK.poly([A, B, Fp, Ep], [], 'none', { w: 2 }), DK.seg(P, Q, { w: 1.6 }),
      DK.seg([Math.min(...xs) - 1.2, ymin], [Math.max(...xs) + 1.2, ymin], { w: 1.2 })];
    const nm = { A, B, F: Fp, E: Ep };
    Object.keys(nm).forEach((n) => { const v = nm[n]; objs.push(DK.pt(v, n, G2.deg(ctr, v))); });
    objs.push(DK.pt(P, 'P', G2.deg(ctr, P) + (Pp[1] === 0 ? 0 : 0)), DK.pt(Q, 'Q', G2.deg(ctr, Q)));
    dims.forEach(([q0, q1, s]) => objs.push(DK.dimAway(Rt(q0), Rt(q1), s, ctr)));
    return exFit(objs, [], 0.9, 230);
  };
  T({ id: 'kukan_x_tilt_back', unit: 'kukan', sub: 'ouyou', level: 3, name: '水を入れた直方体の容器を傾ける（水の体積は変わらない）', kw: '容器 傾ける 水 体積 直方体 水面 台形 三角柱 深さ',
    instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const W = r.pick([10, 12, 15, 16, 20]), H = r.pick([12, 15, 16, 18, 20]), Dp = r.pick([6, 8, 10, 12]);
      const base = `直方体の容器 ABCD-EFGH（AB＝${W} cm，AD＝${Dp} cm，AE＝${H} cm）に，深さ `;
      if (r.chance(0.5)) {
        /* 辺 AD を床につけたまま傾ける：水は台形 ABQP を底面とする四角柱 */
        const o = tryUntil(() => ({ d: r.int(3, H - 2), q: r.int(1, H - 3) }), (z) => z.q < z.d && 2 * z.d - z.q <= H - 1 && (2 * z.d - z.q) - z.q >= 3 && (2 * z.d - z.q) - z.q <= 0.8 * W);
        const { d, q } = o, p = 2 * d - q;
        chkEq(F((p + q) * W * Dp, 2), W * Dp * d, '台形の四角柱＝もとの水');
        return {
          q: `${base}${d} cm まで水を入れました。辺 AD を床につけたまま容器を傾けたところ，右の図（正面から見た図）のように，水面が辺 AE 上の点 P と辺 BF 上の点 Q を通りました。BQ＝${q} cm のとき，AP の長さを求めなさい。`,
          a: `水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$（cm³）。傾けたとき，水は台形 ABQP を底面とし，高さ AD＝${Dp} cm の四角柱になる。AP＝$x$ cm とすると $\\frac{1}{2}\\times (x+${q})\\times ${W}\\times ${Dp}=${W * Dp * d}$ より $x=${p}$。答え ${p} cm`,
          fig: tiltFig(W, H, [0, p], [W, q], [[[W, 0], [W, q], `${q}cm`]], [[0, 0], [W, 0], [W, q], [0, p]]), spec: { W, H, Dp, d, q, p },
        };
      }
      /* 辺 BC を床につけたまま傾ける：水は直角三角形 PBQ を底面とする三角柱 */
      const o = tryUntil(() => ({ d: r.int(1, 6), s: r.int(4, W - 1) }), (z) => (2 * W * z.d) % z.s === 0 && (2 * W * z.d) / z.s <= H - 1 && (2 * W * z.d) / z.s >= 4);
      const { d, s } = o, t = (2 * W * d) / s;
      chkEq(F(s * t * Dp, 2), W * Dp * d, '三角柱＝もとの水');
      return {
        q: `${base}${d} cm まで水を入れました。辺 BC を床につけたまま容器を傾けたところ，右の図（正面から見た図）のように，水面が辺 AB 上の点 P と辺 BF 上の点 Q を通りました。BP＝${s} cm のとき，BQ の長さを求めなさい。`,
        a: `水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$（cm³）。傾けたとき，水は直角三角形 PBQ を底面とし，高さ BC＝${Dp} cm の三角柱になる。BQ＝$x$ cm とすると $\\frac{1}{2}\\times ${s}\\times x\\times ${Dp}=${W * Dp * d}$ より $x=${t}$。答え ${t} cm`,
        fig: tiltFig(W, H, [W - s, 0], [W, t], [], [[W - s, 0], [W, 0], [W, t]]), spec: { W, H, Dp, d, s, t },
      };
    } });

  /* ---- 投影図から，2 つの立体を組み合わせた立体の体積 ---- */
  T({ id: 'kukan_x_toei_combo', unit: 'kukan', sub: 'toei', level: 3, name: '投影図から組み合わせた立体の体積（柱＋すい・柱＋半球）', kw: '投影図 立面図 平面図 体積 円柱 円すい 四角柱 四角すい 半球 組み合わせ',
    instr: QP, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const kind = r.pick(['cone', 'pyr', 'hemi']);
      let W, h1, h2, ans, V, name;
      if (kind === 'cone') {
        const o = tryUntil(() => ({ rr: r.int(3, 6), h1: r.int(3, 9), h2: r.int(3, 9) }), (z) => (z.rr * z.rr * z.h2) % 3 === 0 && z.h1 + z.h2 <= 2.8 * z.rr);
        W = 2 * o.rr; h1 = o.h1; h2 = o.h2; V = F(o.rr * o.rr * h1).add(F(o.rr * o.rr * h2, 3)); name = '円柱の上に円すいをのせた立体';
        chkEq(V, F(o.rr * o.rr * (3 * h1 + h2), 3), '円柱＋円すい');
        ans = `${name}。底面の半径は $${W}\\div 2=${o.rr}$（cm）だから，$\\pi\\times ${o.rr}^{2}\\times ${h1}+\\frac{1}{3}\\times \\pi\\times ${o.rr}^{2}\\times ${h2}=${o.rr * o.rr * h1}\\pi+${tx(F(o.rr * o.rr * h2, 3))}\\pi=${piTx(V)}$（cm³）`;
      } else if (kind === 'pyr') {
        const o = tryUntil(() => ({ a: r.int(5, 9), h1: r.int(3, 9), h2: r.int(3, 9) }), (z) => (z.a * z.a * z.h2) % 3 === 0 && z.h1 + z.h2 <= 1.4 * z.a);
        W = o.a; h1 = o.h1; h2 = o.h2; V = F(o.a * o.a * h1).add(F(o.a * o.a * h2, 3)); name = '四角柱（直方体）の上に正四角すいをのせた立体';
        chkEq(V, F(o.a * o.a * (3 * h1 + h2), 3), '四角柱＋四角すい');
        ans = `${name}。$${o.a}\\times ${o.a}\\times ${h1}+\\frac{1}{3}\\times ${o.a}\\times ${o.a}\\times ${h2}=${o.a * o.a * h1}+${tx(F(o.a * o.a * h2, 3))}=${tx(V)}$（cm³）`;
      } else {
        const rr = r.pick([3, 3, 4, 6, 6]); W = 2 * rr; h1 = r.int(3, Math.min(10, 2 * rr)); h2 = rr; V = F(rr * rr * h1).add(F(2 * rr ** 3, 3)); name = '円柱の上に半球をのせた立体';
        chkEq(V, F(rr * rr * h1).add(F(4 * rr ** 3, 3).mul(F(1, 2))), '円柱＋半球');
        ans = `${name}。半径は $${W}\\div 2=${rr}$（cm）だから，$\\pi\\times ${rr}^{2}\\times ${h1}+\\frac{4}{3}\\pi\\times ${rr}^{3}\\times \\frac{1}{2}=${rr * rr * h1}\\pi+${piTx(F(2 * rr ** 3, 3))}=${piTx(V)}$（cm³）`;
      }
      /* 図：上に立面図，下に平面図（実際の長さの比のとおり） */
      const k = 8.5 / (h1 + h2 + W), w = W * k, e1 = h1 * k, e2 = h2 * k, gap = 2.2, x0 = 0, yP = 0, yE = w + gap, cx = w / 2;
      const objs = [];
      if (kind === 'hemi') {
        objs.push(DK.poly([[x0, yE], [x0 + w, yE], [x0 + w, yE + e1]].concat(DK.arcPts([cx, yE + e1], w / 2, 0, 180, 24)).concat([[x0, yE + e1]]), [], 'soft'));
        objs.push(DK.seg([x0, yE + e1], [x0 + w, yE + e1], { w: 1.2 }));
        objs.push(DK.circ([cx, yP + w / 2], w / 2, { fill: 'soft' }));
      } else {
        objs.push(DK.poly([[x0, yE], [x0 + w, yE], [x0 + w, yE + e1], [x0, yE + e1]], [], 'soft'), DK.poly([[x0, yE + e1], [x0 + w, yE + e1], [cx, yE + e1 + e2]], [], 'soft'));
        if (kind === 'cone') objs.push(DK.circ([cx, yP + w / 2], w / 2, { fill: 'soft' }), DK.pt([cx, yP + w / 2], '', 'n', { dot: true }));
        else objs.push(DK.poly([[x0, yP], [x0 + w, yP], [x0 + w, yP + w], [x0, yP + w]], [], 'soft'), DK.seg([x0, yP], [x0 + w, yP + w]), DK.seg([x0 + w, yP], [x0, yP + w]));
      }
      objs.push(DK.seg([x0 - 0.8, yE], [x0 + w + 0.8, yE], { w: 1.2 }));
      objs.push(DK.dim([x0, yE], [x0 + w, yE], `${W}cm`, 0.7));
      const xr = x0 + w + 0.5;
      objs.push(DK.dim([x0 + w, yE], [x0 + w, yE + e1], `${h1}cm`, 0.6));
      if (kind !== 'hemi') {
        objs.push(DK.seg([cx, yE + e1 + e2], [xr + 0.3, yE + e1 + e2], { dash: true, w: 0.8 }), DK.seg([x0 + w, yE + e1], [xr + 0.3, yE + e1], { dash: true, w: 0.8 }));
        objs.push(DK.dim([xr + 0.2, yE + e1], [xr + 0.2, yE + e1 + e2], `${h2}cm`, 0.6));
      }
      objs.push(DK.txt([x0 - 1.6, yE + e1 + e2 + 0.3], '立面図', { sz: 13 }), DK.txt([x0 - 1.6, yP + w + 0.3], '平面図', { sz: 13 }));
      return {
        q: `右の投影図（上が立面図，下が平面図）で表される立体の体積を求めなさい。${kind === 'pyr' ? '（平面図は正方形です。）' : kind === 'hemi' ? '（立面図の上の部分は半円です。）' : ''}`,
        a: ans, fig: exFit(objs, [], 0.7, 260), spec: { kind, W, h1, h2, V: V.v },
      };
    } });

  /* ================================================================
     入試
     ================================================================ */

  /* ---- 立方体をくりぬく（体積と表面積） ---- */
  T({ id: 'kukan_x_ex_drill', unit: 'kukan', sub: 'nyushi', level: 4, name: '小さな立方体を積んだ立方体をくりぬいた立体の体積と表面積', kw: '入試 立方体 くりぬく 穴 表面積 体積 個数 交わる',
    instr: QI, grid: 1, sp: 28, pts: 6, aw: 90,
    gen(r) {
      const o = tryUntil(() => {
        const n = r.pick([3, 4, 4, 5]), k = r.chance(0.55) ? 3 : 2, axes = r.sample(['y', 'z', 'x'], k).sort(), inner = () => r.int(1, n - 2);
        /* 穴：'y' は手前の面の (x, z)，'z' は上の面の (x, y)，'x' は右の面の (y, z) から，向かい側までまっすぐ */
        const tun = axes.map((ax) => ({ ax, u: inner(), v: inner() }));
        return { n, tun };
      }, (z) => {
        /* 2 本の穴は，交わるか，まったくふれないか（面でとなり合わない）だけにする */
        const cells = z.tun.map((t) => cellsOf(z.n, t));
        for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
          const A = cells[i], B = new Set(cells[j].map(String)), share = A.filter((c) => B.has(String(c))).length;
          const touch = A.some((c) => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some((d) => B.has(String([c[0] + d[0], c[1] + d[1], c[2] + d[2]])) && !B.has(String(c))));
          if (share === 0 && touch) return false;
        }
        return true;
      }, 2000);
      const { n, tun } = o, k = tun.length;
      const gone = new Set(); tun.forEach((t) => cellsOf(n, t).forEach((c) => gone.add(String(c))));
      const solid = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < n && y < n && z < n && !gone.has(String([x, y, z]));
      let V = 0, S = 0;
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
        if (!solid(x, y, z)) continue;
        V++; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([dx, dy, dz]) => { if (!solid(x + dx, y + dy, z + dz)) S++; });
      }
      /* 別の数え方：交わる組の数 P，3 本が 1 か所で交わるか T */
      let P = 0; const ints = [];
      for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) { const B = new Set(cellsOf(n, tun[j]).map(String)), s = cellsOf(n, tun[i]).filter((c) => B.has(String(c))); P += s.length; s.forEach((c) => ints.push(String(c))); }
      const T3 = k === 3 && P === 3 && new Set(ints).size === 1 ? 1 : 0;
      ck(V, n ** 3 - (k * n - P + T3), '体積');
      ck(S, 6 * n * n - 2 * k + 4 * n * k - 6 * P + 6 * T3, '表面積');
      /* 図：1 辺 n の立方体の見える 3 面を n×n に分け，穴を黒くぬる */
      const u = 6 / n, Pj = OBL(0.95), Q3 = (x, y, z) => Pj([x * u, y * u, z * u]);
      const objs = [DK.poly([Q3(0, 0, 0), Q3(n, 0, 0), Q3(n, 0, n), Q3(0, 0, n)], [], 'white', { w: 1.8 }), DK.poly([Q3(n, 0, 0), Q3(n, n, 0), Q3(n, n, n), Q3(n, 0, n)], [], 'gray', { w: 1.8 }), DK.poly([Q3(0, 0, n), Q3(n, 0, n), Q3(n, n, n), Q3(0, n, n)], [], 'soft', { w: 1.8 })];
      for (let i = 1; i < n; i++) {
        objs.push(DK.seg(Q3(i, 0, 0), Q3(i, 0, n), { w: 0.8 }), DK.seg(Q3(0, 0, i), Q3(n, 0, i), { w: 0.8 }));
        objs.push(DK.seg(Q3(i, 0, n), Q3(i, n, n), { w: 0.8 }), DK.seg(Q3(0, i, n), Q3(n, i, n), { w: 0.8 }));
        objs.push(DK.seg(Q3(n, i, 0), Q3(n, i, n), { w: 0.8 }), DK.seg(Q3(n, 0, i), Q3(n, n, i), { w: 0.8 }));
      }
      tun.forEach((t) => {
        let c;
        if (t.ax === 'y') c = [Q3(t.u, 0, t.v), Q3(t.u + 1, 0, t.v), Q3(t.u + 1, 0, t.v + 1), Q3(t.u, 0, t.v + 1)];
        else if (t.ax === 'z') c = [Q3(t.u, t.v, n), Q3(t.u + 1, t.v, n), Q3(t.u + 1, t.v + 1, n), Q3(t.u, t.v + 1, n)];
        else c = [Q3(n, t.u, t.v), Q3(n, t.u + 1, t.v), Q3(n, t.u + 1, t.v + 1), Q3(n, t.u, t.v + 1)];
        objs.push(DK.poly(c, [], 'dark', { w: 1 }));
      });
      const hole = k === 3 ? '手前・上・右の 3 つの面' : `${tun.map((t) => ({ y: '手前', z: '上', x: '右' })[t.ax]).join('と')}の面`;
      const meet = P === 0 ? '穴どうしは交わらないから' : T3 ? '3 本の穴は 1 か所（立方体 1 個分）で交わるから' : `穴どうしが交わるところが ${P} か所あるから`;
      const inner = 4 * n * k - 6 * P + 6 * T3;
      return {
        q: `右の図は，1 辺 1 cm の立方体を ${n ** 3} 個すきまなく積んでつくった，1 辺 ${n} cm の立方体です。${hole}の黒くぬった正方形の部分から，それぞれ向かい側の面まで，面に垂直にまっすぐくりぬきました。残った立体の体積と表面積を求めなさい。（表面積は，穴の内側の面もふくめます。）`,
        a: `体積：くりぬいた立方体は，穴 1 本で ${n} 個ずつ，${meet}$${n}\\times ${k}-${P}${T3 ? '+1' : ''}=${k * n - P + T3}$（個）。残りは $${n ** 3}-${k * n - P + T3}=${V}$ 個で，体積は ${V} cm³。`
          + `表面積：外側は $${n * n}\\times 6-${2 * k}=${6 * n * n - 2 * k}$（cm²）。穴の内側は，穴 1 本で $4\\times ${n}=${4 * n}$（cm²）ずつ`
          + (P === 0 ? `で，$${4 * n}\\times ${k}=${inner}$（cm²）` : T3 ? `だが，3 本が交わる立方体 1 個分の空間のまわりでは，3 本の穴で数えた $4\\times 3=12$ の面がどれもない。$${4 * n}\\times 3-12=${inner}$（cm²）` : `だが，2 本の穴が交わる立方体 1 個分の空間のまわりでは，2 本の穴で数えた $4\\times 2=8$ の面のうち，実際にあるのは 2 つだけ（6 つ減る）。$${4 * n}\\times ${k}-6\\times ${P}=${inner}$（cm²）`)
          + `。合わせて $${6 * n * n - 2 * k}+${inner}=${S}$（cm²）`,
        fig: exFit(objs, [], 0.5, 200), spec: { n, tun, V, S, P, T3 },
      };
    } });
  /* 穴 t がとおる小さな立方体（[x, y, z]，0〜n−1）の一覧 */
  function cellsOf(n, t) {
    const out = [];
    for (let s = 0; s < n; s++) out.push(t.ax === 'y' ? [t.u, s, t.v] : t.ax === 'z' ? [t.u, t.v, s] : [s, t.u, t.v]);
    return out;
  }

  /* ---- 容器を傾けて，水がこぼれはじめるとき（場合分け） ---- */
  T({ id: 'kukan_x_ex_tilt_spill', unit: 'kukan', sub: 'nyushi', level: 4, name: '直方体の容器を水がこぼれる直前まで傾ける（水面の位置の場合分け）', kw: '入試 容器 傾ける 水 こぼれる 直方体 体積 場合分け 台形 三角柱',
    instr: QI, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const Dp = r.pick([6, 8, 10]);
      /* [W, H, d] の候補：多い（Q は辺 BF 上）か，少ない（Q は辺 AB 上）か */
      const cand = { many: [], few: [] };
      [10, 12, 15, 16, 20, 24].forEach((W) => [10, 12, 15, 16, 18, 20].forEach((H) => {
        for (let d = 2; d <= H - 2; d++) {
          if (2 * d > H && 2 * d - H >= 2 && 2 * d - H <= H - 3) cand.many.push([W, H, d]);
          if (2 * d < H && (2 * W * d) % H === 0 && 2 * W * d / H >= 2 && W - 2 * W * d / H >= 2) cand.few.push([W, H, d]);
        }
      }));
      const many = r.chance(0.5), [W, H, d] = r.pick(many ? cand.many : cand.few);
      let BQ, onBF;
      if (many) {
        BQ = 2 * d - H; onBF = true;
        /* 検算：台形 ABQE の面積×奥行き＝もとの水 */
        chkEq(F((H + BQ) * W * Dp, 2), W * Dp * d, '台形');
      } else {
        const AQ = 2 * W * d / H; BQ = W - AQ; onBF = false;
        chkEq(F(H * AQ * Dp, 2), W * Dp * d, '三角形');
      }
      if (2 * d === H) throw new Error('ちょうど半分');
      const z = d / H;
      return {
        q: `右の図のような，AB＝${W} cm，AD＝${Dp} cm，AE＝${H} cm の直方体の容器 ABCD-EFGH に，深さ ${d} cm まで水が入っています。この容器を，辺 AD を床につけたまま，辺 BC の側を持ち上げるようにして少しずつ傾けていったところ，水面が辺 EH と重なったところで，水がこぼれはじめました。このとき，水面と辺 AB または辺 BF との交点を Q とします。BQ の長さを求めなさい。`,
        a: `水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$（cm³），容器の体積の半分は $${W}\\times ${Dp}\\times ${H}\\div 2=${W * Dp * H / 2}$（cm³）。`
          + (onBF
            ? `水は容器の半分より多いので，Q は辺 BF 上にあり，水は台形 ABQE を底面とする四角柱になる。BQ＝$x$ cm とすると $\\frac{1}{2}\\times (${H}+x)\\times ${W}\\times ${Dp}=${W * Dp * d}$ より $x=${BQ}$。答え ${BQ} cm`
            : `水は容器の半分より少ないので，Q は辺 AB 上にあり，水は直角三角形 AQE を底面とする三角柱になる。AQ＝$y$ cm とすると $\\frac{1}{2}\\times ${H}\\times y\\times ${Dp}=${W * Dp * d}$ より $y=${W - BQ}$。BQ＝$${W}-${W - BQ}=${BQ}$。答え ${BQ} cm`),
        fig: { t: 'cuboid', p: { a: W, b: Dp, c: H, vl: '1', la: W + 'cm', lb: Dp + 'cm', lc: H + 'cm', lines: [{ a: [0, 0, z], b: [1, 0, z], w: 1.3 }, { a: [1, 0, z], b: [1, 1, z], w: 1.3 }, { a: [0, 0, z], b: [0, 1, z], dash: true, w: 1 }, { a: [0, 1, z], b: [1, 1, z], dash: true, w: 1 }] }, sc: 0.9 },
        spec: { W, H, Dp, d, BQ, onBF },
      };
    } });

  /* ---- 多面体の頂点を切り落とした立体の面・辺・頂点の数 ---- */
  const REG = [['正四面体', 4, 3, 3], ['立方体', 6, 4, 3], ['正八面体', 8, 3, 4], ['正十二面体', 12, 5, 3], ['正二十面体', 20, 3, 5]]; // [名前, 面, 面の辺の数 p, 頂点に集まる面 q]
  const GON = ['', '', '', '三', '四', '五', '六', '七', '八', '九', '十'];
  const gon = (m) => (m <= 10 ? GON[m] : String(m)) + '角形';
  const ARCH = [ /* [面の組 [[枚数, 角形]…], 1 つの頂点に集まる面の数] */
    [[[12, 5], [20, 6]], 3], [[[4, 3], [4, 6]], 3], [[[8, 3], [6, 4]], 4], [[[6, 4], [8, 6]], 3], [[[8, 3], [6, 8]], 3], [[[20, 3], [12, 5]], 4], [[[8, 3], [18, 4]], 4],
  ];
  const sei = (s) => (s === '四角形' ? '正方形' : '正' + s);
  /* オイラーの多面体定理を知っていれば 2〜3 手で解けるので，応用（level 3）とする（id は入試のまま） */
  T({ id: 'kukan_x_ex_truncate', unit: 'kukan', sub: 'keitai', level: 3, name: '多面体の頂点を切り落とした立体・面の組から辺と頂点の数', kw: '入試 正多面体 切り落とす 面 辺 頂点 数 サッカーボール 多面体',
    instr: QI, grid: 1, sp: 26, pts: 5, aw: 70,
    gen(r) {
      const t = r.int(1, 3);
      if (t <= 2) {
        const [nm, F0, p, q] = r.pick(REG), E0 = F0 * p / 2, V0 = F0 * p / q;
        ck(V0 - E0 + F0, 2, 'オイラー（もと）');
        /* t=1：辺を 3 等分する点のうち頂点に近い点を通る平面で切る（切り口は q 角形，もとの面は 2p 角形）。t=2：辺の中点を通る平面で切る（もとの面は p 角形） */
        const side = t === 1 ? 2 * p : p, Fn = F0 + V0;
        const sum = F0 * side + V0 * q, En = sum / 2, Vn = sum / (t === 1 ? 3 : 4);
        ck(En, t === 1 ? 3 * E0 : 2 * E0, '辺'); ck(Vn, t === 1 ? 2 * E0 : E0, '頂点'); ck(Vn - En + Fn, 2, 'オイラー（新）');
        const how = t === 1 ? 'すべての頂点を，その頂点に集まる辺をそれぞれ 3 等分する点のうち，その頂点に近い点を通る平面で切り落とします' : 'すべての頂点を，その頂点に集まる辺の中点を通る平面で切り落とします';
        const ask = r.int(1, 2);
        const qq = `${nm}の${how}。このときできる立体について，${ask === 1 ? '面の数と辺の数' : '辺の数と頂点の数'}を求めなさい。`;
        const why = `${nm}は面が ${F0}，辺が ${E0}，頂点が ${V0}。1 つの頂点を切り落とすと，切り口に新しい${gon(q)}の面が 1 つでき，もとの面は${gon(side)}になる。`
          + `面の数は $${F0}+${V0}=${Fn}$。辺の数は，面の辺の数の合計を 2 でわって $(${side}\\times ${F0}+${q}\\times ${V0})\\div 2=${En}$。`
          + (t === 1 ? `頂点の数は，1 つの頂点に 3 つの面が集まるから $(${side}\\times ${F0}+${q}\\times ${V0})\\div 3=${Vn}$。` : `頂点の数は，もとの辺の中点 1 つずつで ${Vn}（1 つの頂点に 4 つの面が集まる）。`);
        return { q: qq, a: `${ask === 1 ? `面の数 ${Fn}，辺の数 ${En}` : `辺の数 ${En}，頂点の数 ${Vn}`}（${why}）`, spec: { t, nm, Fn, En, Vn } };
      }
      const [faces, q] = r.pick(ARCH), Fn = faces.reduce((s, f) => s + f[0], 0), sum = faces.reduce((s, f) => s + f[0] * f[1], 0), En = sum / 2, Vn = sum / q;
      if (!Number.isInteger(En) || !Number.isInteger(Vn)) throw new Error('検算NG 整数');
      ck(Vn - En + Fn, 2, 'オイラー');
      const fs = faces.map(([c, m]) => `${sei(gon(m))} ${c} 枚`).join('と');
      return {
        q: `${fs}でできた多面体があります。どの頂点にも ${q} つの面が集まっています。この多面体の辺の数と頂点の数を求めなさい。`,
        a: `辺の数 ${En}，頂点の数 ${Vn}（面の辺をすべて数えると $${faces.map(([c, m]) => `${m}\\times ${c}`).join('+')}=${sum}$。1 本の辺は 2 つの面で数えられるから $${sum}\\div 2=${En}$。1 つの頂点は ${q} つの面で数えられるから $${sum}\\div ${q}=${Vn}$）`,
        spec: { faces, q, Fn, En, Vn },
      };
    } });

  /* ---- 立方体のかどを切り取った立体（体積と，辺・頂点の数。切り口が辺の中点で接するかの場合分け） ---- */
  const CFACE4 = [['ABCD', 2, 0], ['EFGH', 2, 1], ['ABFE', 1, 0], ['DCGH', 1, 1], ['ADHE', 0, 0], ['BCGF', 0, 1]];
  T({ id: 'kukan_x_ex_corner_cut', unit: 'kukan', sub: 'nyushi', level: 4, name: '立方体のかどを三角すいの形に切り取った立体の体積と辺・頂点の数', kw: '入試 立方体 切断 かど 三角すい 体積 辺 頂点 面 数 中点',
    instr: QI, grid: 1, sp: 30, pts: 5, aw: 90,
    gen(r) {
      const a = r.pick([6, 12]), half = r.chance(0.5), b = half ? a / 2 : r.pick(a === 6 ? [2] : [3, 4]);
      const names = Object.keys(CV);
      /* 切り取るかど：中点で切るときは，となり合う（辺を共有する）かどが 1 組以上あるようにする */
      const S = tryUntil(() => r.sample(names, r.pick([2, 3, 4])).sort(), (s) => !half || CEDGE.some((e) => s.includes(e[0]) && s.includes(e[1])));
      const k = S.length, cut = new Set(S);
      /* 頂点：残る頂点＋切り口の頂点（辺の上の点。中点で切るとき，両はしを切る辺では 1 点を共有） */
      let edgePts = 0;
      CEDGE.forEach((e) => { const c = (cut.has(e[0]) ? 1 : 0) + (cut.has(e[1]) ? 1 : 0); edgePts += half ? (c > 0 ? 1 : 0) : c; });
      const Vn = 8 - k + edgePts, Fn = 6 + k;
      /* 別の数え方：面ごとの辺の数の合計 ÷ 2 が辺の数（切り口の三角形は 3 辺） */
      let sum = 3 * k;
      CFACE4.forEach(([f]) => {
        let n = f.split('').filter((v) => !cut.has(v)).length;
        for (let i = 0; i < 4; i++) { const p = f[i], q = f[(i + 1) % 4], c = (cut.has(p) ? 1 : 0) + (cut.has(q) ? 1 : 0); n += half ? (c > 0 ? 1 : 0) : c; }
        sum += n;
      });
      const En = sum / 2;
      ck(Vn - En + Fn, 2, 'オイラー');
      if (!half) { ck(En, 12 + 3 * k, '辺（はなれた切り口）'); ck(Vn, 8 + 2 * k, '頂点（はなれた切り口）'); }
      const one = F(b ** 3, 6), V = F(a ** 3).sub(one.mul(k));
      chkEq(one, F(1, 3).mul(F(b * b, 2)).mul(b), '三角すい');
      /* 図：立方体に切り口の三角形をかく（見えない面の上の線は破線） */
      const t = b / a, lines = [];
      const visible = (ax, val) => (ax === 1 && val === 0) || (ax === 2 && val === 1) || (ax === 0 && val === 1);
      S.forEach((v) => {
        const p = CV[v], pts = [0, 1, 2].map((i) => { const q = p.slice(); q[i] = p[i] === 0 ? t : 1 - t; return q; });
        [[0, 1, 2], [1, 2, 0], [0, 2, 1]].forEach(([i, j, m]) => { const vis = visible(m, p[m]); lines.push({ a: pts[i], b: pts[j], dash: !vis, w: vis ? 1.8 : 1.2 }); });
      });
      const shared = half ? CEDGE.filter((e) => cut.has(e[0]) && cut.has(e[1])) : [];
      const cutDesc = half ? '各辺の中点' : `頂点から ${b} cm の点`;
      return {
        q: `右の図の 1 辺 ${a} cm の立方体 ABCD-EFGH から，頂点 ${S.join('，')} のかどを切り取ります。どのかども，${half ? 'その頂点に集まる 3 本の辺のそれぞれの中点' : `その頂点に集まる 3 本の辺の上で，頂点から ${b} cm の 3 点`}を通る平面で切り取ります。残った立体の体積と，辺の数，頂点の数を求めなさい。`,
        a: `体積：切り取る三角すい 1 つは $\\frac{1}{3}\\times (\\frac{1}{2}\\times ${b}\\times ${b})\\times ${b}=${tx(one)}$（cm³）だから，$${a}^{3}-${tx(one)}\\times ${k}=${tx(V)}$（cm³）。`
          + `頂点：切り取らない頂点 ${8 - k} 個と，切り口の三角形の頂点。` + (half
            ? `切り口の頂点は${cutDesc}で，辺 ${shared.join('，辺 ')} の中点は 2 つの切り口が共有するから $3\\times ${k}-${shared.length}=${edgePts}$（個）。頂点は $${8 - k}+${edgePts}=${Vn}$（個）。`
            : `切り口どうしは離れているから $3\\times ${k}=${edgePts}$（個）。頂点は $${8 - k}+${edgePts}=${Vn}$（個）。`)
          + `面は $6+${k}=${Fn}$ だから，辺は (頂点の数)−(辺の数)＋(面の数)$=2$ より $${Vn}+${Fn}-2=${En}$（本）。答え 体積 $${tx(V)}$ cm³，辺 ${En}，頂点 ${Vn}`,
        fig: { t: 'cuboid', p: { a: 6, b: 6, c: 6, vl: '1', la: a + 'cm', lines }, sc: 0.95 },
        spec: { a, b, S, V: V.v, En, Vn, Fn },
      };
    } });
})();
