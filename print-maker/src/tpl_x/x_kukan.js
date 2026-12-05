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
      const lines = opts.map((o, i) => { const d = affDim(o.p); return `${HL[i]}：${o.s}は，${d === 2 ? '平面がただ 1 つに決まる。' : d === 3 ? '同じ平面上にないので，ふくむ平面はない。' : 'ふくむ平面がいくつもある。'}`; }).join('\n');
      const rule = '【考え方】平面がただ 1 つに決まるのは，一直線上にない 3 点，1 つの直線とその上にない 1 点，交わる 2 直線，平行な 2 直線のどれかのとき。';
      if (neg) {
        const no = opts.map((o, i) => (affDim(o.p) !== 2 ? HL[i] : null)).filter(Boolean);
        return { q: `次のア〜エのうち，それをふくむ平面がただ 1 つに決まらないものを，すべて選びなさい。\n${list}`, a: no.join('，'), e: `${rule}\n${lines}\nよって ${no.join('，')}` };
      }
      return { q: `次のア〜エのうち，それをふくむ平面がただ 1 つに決まるものを，すべて選びなさい。\n${list}`, a: yes.join('，'), e: `${rule}\n${lines}\nよって ${yes.join('，')}` };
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
      let q, ans, dist, ex;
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
        ans = `${dist} cm`; ex = `【考え方】点と平面の距離は，点から平面にひいた垂線の長さ。\n点 ${X} から面 ${f[0]} に垂線をひくと，足は点 ${Y}。\n線分 ${X}${Y} は面 ${f[0]} に垂直だから，距離は ${X}${Y} の長さ。\n${X}${Y}＝${dist} cm\nよって ${dist} cm`;
      } else if (t === 2) {
        /* 面に平行な辺 */
        const e = r.pick(CEDGE.filter((s) => CV[s[0]][ax] !== fv && CV[s[1]][ax] !== fv));
        const X = e[0], foot = CV[X].slice(); foot[ax] = fv; const Y = cvAt(foot);
        if (CV[e[0]][ax] !== CV[e[1]][ax]) throw new Error('平行でない');
        dist = Math.abs(real(CV[X])[ax] - real(foot)[ax]);
        q = `右の直方体で，辺 ${e} と面 ${f[0]} との距離は何 cm ですか。`;
        ans = `${dist} cm`; ex = `【考え方】直線と，それに平行な平面の距離は，直線上の 1 点から平面にひいた垂線の長さ。\n辺 ${e} は面 ${f[0]} に平行。辺 ${e} 上の点 ${X} から面 ${f[0]} に垂線をひくと，足は点 ${Y}。\n線分 ${X}${Y} は面 ${f[0]} に垂直だから，距離は ${X}${Y} の長さ。\n${X}${Y}＝${dist} cm\nよって ${dist} cm`;
      } else {
        const g = CFACE.find((z) => z[1] === ax && z !== f), X = f[0][0], foot = CV[X].slice(); foot[ax] = g[2]; const Y = cvAt(foot);
        dist = [a, b, c][ax];
        ck(Math.abs(real(CV[X])[ax] - real(foot)[ax]), dist, '面の距離');
        q = `右の直方体で，平行な 2 つの面 ${f[0]} と面 ${g[0]} の距離は何 cm ですか。`;
        ans = `${dist} cm`; ex = `【考え方】平行な 2 つの面の距離は，一方の面の点からもう一方の面にひいた垂線の長さ。\n面 ${f[0]} 上の点 ${X} から面 ${g[0]} に垂線をひくと，足は点 ${Y}。\n線分 ${X}${Y} は 2 つの面に垂直だから，距離は ${X}${Y} の長さ。\n${X}${Y}＝${dist} cm\nよって ${dist} cm`;
      }
      ck(dist, [a, b, c][ax], '辺の長さ');
      return { q, a: ans, e: ex, fig: { t: 'cuboid', p: { a, b, c, vl: '1', la: a + 'cm', lb: b + 'cm', lc: c + 'cm' }, sc: 0.85 }, spec: { dims, t, f: f[0], dist } };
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
        return { q: `底辺が ${b} cm，高さが ${hh} cm の三角形${mv}`, a: `三角柱。$${tx(V)}$ cm³`, e: `【考え方】面を垂直に動かしてできる立体は柱体で，体積は 底面積×高さ。動かした長さが高さになる。\n三角形を動かすから三角柱。底面積は $\\frac{1}{2}\\times ${b}\\times ${hh}=${tx(S)}$，高さは ${h} cm\n$${tx(S)}\\times ${h}=${tx(V)}$\nよって 三角柱，$${tx(V)}$ cm³` };
      }
      if (kind === 2) {
        const rr = r.int(2, 8);
        return { q: `半径が ${rr} cm の円${mv}`, a: `円柱。$${rr * rr * h}\\pi$ cm³`, e: `【考え方】面を垂直に動かしてできる立体は柱体で，体積は 底面積×高さ。動かした長さが高さになる。\n円を動かすから円柱。底面積は $\\pi\\times ${rr}^{2}=${rr * rr}\\pi$，高さは ${h} cm\n$${rr * rr}\\pi\\times ${h}=${rr * rr * h}\\pi$\nよって 円柱，$${rr * rr * h}\\pi$ cm³` };
      }
      if (kind === 3) {
        const p = r.int(2, 9), s = tryUntil(() => r.int(2, 9), (v) => v !== p);
        return { q: `縦が ${p} cm，横が ${s} cm の長方形${mv}`, a: `四角柱（直方体）。$${p * s * h}$ cm³`, e: `【考え方】面を垂直に動かしてできる立体は柱体で，体積は 底面積×高さ。動かした長さが高さになる。\n長方形を動かすから四角柱（直方体）。底面積は $${p}\\times ${s}=${p * s}$，高さは ${h} cm\n$${p * s}\\times ${h}=${p * s * h}$\nよって 四角柱（直方体），$${p * s * h}$ cm³` };
      }
      const [u, d, hh] = tryUntil(() => [r.int(2, 7), r.int(4, 12), r.int(2, 8)], (z) => z[0] < z[1] && ((z[0] + z[1]) * z[2] * h) % 2 === 0), S = F((u + d) * hh, 2), V = S.mul(h);
      if (!V.isInt) throw new Error('体積が整数でない');
      chkEq(V, F(u * hh * h, 1).add(F((d - u) * hh * h, 2)), '台形＝長方形＋三角形');
      return { q: `上底が ${u} cm，下底が ${d} cm，高さが ${hh} cm の台形${mv}`, a: `四角柱。$${tx(V)}$ cm³`, e: `【考え方】面を垂直に動かしてできる立体は柱体で，体積は 底面積×高さ。動かした長さが高さになる。\n台形を動かすから四角柱。底面積は $\\frac{1}{2}\\times (${u}+${d})\\times ${hh}=${tx(S)}$，高さは ${h} cm\n$${tx(S)}\\times ${h}=${tx(V)}$\nよって 四角柱，$${tx(V)}$ cm³` };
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
        a: `体積：${V} cm³，表面積：${S} cm²`,
        e: `【考え方】体積は積み木の個数。表面積は，上下・前後・左右の 6 方向から見える正方形の数を合わせたもの（見えない面はない）。\n手前の列は $${h[0].join('+')}=${h[0].reduce((p, q) => p + q, 0)}$ 個，奥の列は $${h[1].join('+')}=${h[1].reduce((p, q) => p + q, 0)}$ 個だから，体積は ${V} cm³\n上から見ると $${R}\\times ${C}=${top}$ 個，下からも同じ。\n前から見ると，手前と奥で高いほうの段数を左から足して $${h[0].map((_, j) => Math.max(...h.map((row) => row[j]))).join('+')}=${front}$ 個，後ろからも同じ。\n右から見ると，手前の列と奥の列の最も高い段数を足して $${h.map((row) => Math.max(...row)).join('+')}=${side}$ 個，左からも同じ。\n表面積は $(${top}+${front}+${side})\\times 2=${S}$\nよって 体積 ${V} cm³，表面積 ${S} cm²`,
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
          a: `${p} cm`,
          e: `【考え方】傾けても水の体積は変わらない。傾けたあとの水の部分を台形 ABQP を底面とする四角柱とみて，式をつくる。\n水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$\n傾けたあとの水は，台形 ABQP を底面とし，高さ AD＝${Dp} cm の四角柱。AP＝$x$ cm とすると\n$\\frac{1}{2}\\times (x+${q})\\times ${W}\\times ${Dp}=${W * Dp * d}$\n$${W * Dp / 2}(x+${q})=${W * Dp * d}$ より $x+${q}=${2 * d}$\nよって $x=${p}$ で，${p} cm`,
          fig: tiltFig(W, H, [0, p], [W, q], [[[W, 0], [W, q], `${q}cm`]], [[0, 0], [W, 0], [W, q], [0, p]]), spec: { W, H, Dp, d, q, p },
        };
      }
      /* 辺 BC を床につけたまま傾ける：水は直角三角形 PBQ を底面とする三角柱 */
      const o = tryUntil(() => ({ d: r.int(1, 6), s: r.int(4, W - 1) }), (z) => (2 * W * z.d) % z.s === 0 && (2 * W * z.d) / z.s <= H - 1 && (2 * W * z.d) / z.s >= 4);
      const { d, s } = o, t = (2 * W * d) / s;
      chkEq(F(s * t * Dp, 2), W * Dp * d, '三角柱＝もとの水');
      return {
        q: `${base}${d} cm まで水を入れました。辺 BC を床につけたまま容器を傾けたところ，右の図（正面から見た図）のように，水面が辺 AB 上の点 P と辺 BF 上の点 Q を通りました。BP＝${s} cm のとき，BQ の長さを求めなさい。`,
        a: `${t} cm`,
        e: `【考え方】傾けても水の体積は変わらない。傾けたあとの水の部分を，直角三角形 PBQ を底面とする三角柱とみて，式をつくる。\n水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$\n傾けたあとの水は，直角三角形 PBQ を底面とし，高さ BC＝${Dp} cm の三角柱。BQ＝$x$ cm とすると\n$\\frac{1}{2}\\times ${s}\\times x\\times ${Dp}=${W * Dp * d}$\n$${s * Dp / 2}x=${W * Dp * d}$ より $x=${t}$\nよって ${t} cm`,
        fig: tiltFig(W, H, [W - s, 0], [W, t], [], [[W - s, 0], [W, 0], [W, t]]), spec: { W, H, Dp, d, s, t },
      };
    } });

  /* ---- 投影図から，2 つの立体を組み合わせた立体の体積 ---- */
  T({ id: 'kukan_x_toei_combo', unit: 'kukan', sub: 'toei', level: 3, name: '投影図から組み合わせた立体の体積（柱＋すい・柱＋半球）', kw: '投影図 立面図 平面図 体積 円柱 円すい 四角柱 四角すい 半球 組み合わせ',
    instr: QP, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const kind = r.pick(['cone', 'pyr', 'hemi']);
      let W, h1, h2, ans, V, name, ex;
      if (kind === 'cone') {
        const o = tryUntil(() => ({ rr: r.int(3, 6), h1: r.int(3, 9), h2: r.int(3, 9) }), (z) => (z.rr * z.rr * z.h2) % 3 === 0 && z.h1 + z.h2 <= 2.8 * z.rr);
        W = 2 * o.rr; h1 = o.h1; h2 = o.h2; V = F(o.rr * o.rr * h1).add(F(o.rr * o.rr * h2, 3)); name = '円柱の上に円すいをのせた立体';
        chkEq(V, F(o.rr * o.rr * (3 * h1 + h2), 3), '円柱＋円すい');
        ans = `${name}。$${piTx(V)}$ cm³`;
        ex = `立面図が「長方形＋三角形」，平面図が円だから，${name}。\n底面の半径は $${W}\\div 2=${o.rr}$ cm\n円柱：$\\pi\\times ${o.rr}^{2}\\times ${h1}=${o.rr * o.rr * h1}\\pi$\n円すい：$\\frac{1}{3}\\times\\pi\\times ${o.rr}^{2}\\times ${h2}=${piTx(F(o.rr * o.rr * h2, 3))}$\n$${o.rr * o.rr * h1}\\pi+${piTx(F(o.rr * o.rr * h2, 3))}=${piTx(V)}$`;
      } else if (kind === 'pyr') {
        const o = tryUntil(() => ({ a: r.int(5, 9), h1: r.int(3, 9), h2: r.int(3, 9) }), (z) => (z.a * z.a * z.h2) % 3 === 0 && z.h1 + z.h2 <= 1.4 * z.a);
        W = o.a; h1 = o.h1; h2 = o.h2; V = F(o.a * o.a * h1).add(F(o.a * o.a * h2, 3)); name = '四角柱（直方体）の上に正四角すいをのせた立体';
        chkEq(V, F(o.a * o.a * (3 * h1 + h2), 3), '四角柱＋四角すい');
        ans = `${name}。$${tx(V)}$ cm³`;
        ex = `立面図が「長方形＋三角形」，平面図が正方形（対角線つき）だから，${name}。\n底面は 1 辺 ${o.a} cm の正方形。\n四角柱：$${o.a}\\times ${o.a}\\times ${h1}=${o.a * o.a * h1}$\n四角すい：$\\frac{1}{3}\\times ${o.a}\\times ${o.a}\\times ${h2}=${tx(F(o.a * o.a * h2, 3))}$\n$${o.a * o.a * h1}+${tx(F(o.a * o.a * h2, 3))}=${tx(V)}$`;
      } else {
        const rr = r.pick([3, 3, 4, 6, 6]); W = 2 * rr; h1 = r.int(3, Math.min(10, 2 * rr)); h2 = rr; V = F(rr * rr * h1).add(F(2 * rr ** 3, 3)); name = '円柱の上に半球をのせた立体';
        chkEq(V, F(rr * rr * h1).add(F(4 * rr ** 3, 3).mul(F(1, 2))), '円柱＋半球');
        ans = `${name}。$${piTx(V)}$ cm³`;
        ex = `立面図が「長方形＋半円」，平面図が円だから，${name}。\n半径は $${W}\\div 2=${rr}$ cm\n円柱：$\\pi\\times ${rr}^{2}\\times ${h1}=${rr * rr * h1}\\pi$\n半球：$\\frac{4}{3}\\pi\\times ${rr}^{3}\\times\\frac{1}{2}=${piTx(F(2 * rr ** 3, 3))}$\n$${rr * rr * h1}\\pi+${piTx(F(2 * rr ** 3, 3))}=${piTx(V)}$`;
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
        a: ans, e: `【考え方】立面図と平面図から立体の形を読みとり，2 つの立体の体積をたす。\n${ex}\nよって $${kind === 'pyr' ? tx(V) : piTx(V)}$ cm³`, fig: exFit(objs, [], 0.7, 260), spec: { kind, W, h1, h2, V: V.v },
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
        a: `体積：${V} cm³，表面積：${S} cm²`,
        e: `【考え方】体積は，くりぬいた立方体の個数をひく。表面積は，外側の面と穴の内側の面を合わせる。\n`
          + `くりぬいた立方体は，穴 1 本で ${n} 個ずつ。\n${meet}$${n}\\times ${k}-${P}${T3 ? '+1' : ''}=${k * n - P + T3}$ 個\n`
          + `体積：$${n ** 3}-${k * n - P + T3}=${V}$ より ${V} cm³\n`
          + `外側の面：穴の口が ${2 * k} 個あるから $${n * n}\\times 6-${2 * k}=${6 * n * n - 2 * k}$\n`
          + `穴の内側：穴 1 本で $4\\times ${n}=${4 * n}$ ずつ。${P === 0 ? '' : '\n'}`
          + (P === 0 ? `$${4 * n}\\times ${k}=${inner}$\n` : T3 ? `3 本が交わる 1 個分の空間のまわりで，数えすぎた面 12 をひいて $${4 * n}\\times 3-12=${inner}$\n` : `2 本が交わる 1 個分の空間のまわりでは，\n数えた 8 面のうち実際は 2 面だけ（6 面減る）。\n$${4 * n}\\times ${k}-6\\times ${P}=${inner}$\n`)
          + `表面積：$${6 * n * n - 2 * k}+${inner}=${S}$ より ${S} cm²\n`
          + `よって 体積 ${V} cm³，表面積 ${S} cm²`,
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
        a: `${BQ} cm`,
        e: `【考え方】水がこぼれはじめるときも，水の体積は変わらない。水面が辺 EH を通るので，水の形が台形か三角形かを，水の量が容器の半分より多いか少ないかで場合分けする。\n水の体積は $${W}\\times ${Dp}\\times ${d}=${W * Dp * d}$，容器の体積の半分は $${W}\\times ${Dp}\\times ${H}\\div 2=${W * Dp * H / 2}$\n`
          + (onBF
            ? `水は容器の半分より多いので，Q は辺 BF 上にあり，水は台形 ABQE を底面とする四角柱になる。\nBQ＝$x$ cm とすると $\\frac{1}{2}\\times (${H}+x)\\times ${W}\\times ${Dp}=${W * Dp * d}$\n$${W * Dp / 2}(${H}+x)=${W * Dp * d}$ より $${H}+x=${2 * d}$\nよって $x=${BQ}$ で，${BQ} cm`
            : `水は容器の半分より少ないので，Q は辺 AB 上にあり，水は直角三角形 AQE を底面とする三角柱になる。\nAQ＝$y$ cm とすると $\\frac{1}{2}\\times ${H}\\times y\\times ${Dp}=${W * Dp * d}$\n$${H * Dp / 2}y=${W * Dp * d}$ より $y=${W - BQ}$\nBQ＝AB−AQ だから $${W}-${W - BQ}=${BQ}$\nよって ${BQ} cm`),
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
        const res = ask === 1 ? `面の数 ${Fn}，辺の数 ${En}` : `辺の数 ${En}，頂点の数 ${Vn}`;
        const why = `【考え方】1 つの頂点を切り落とすと，切り口に新しい面が 1 つできる。面の数をふやし，面の辺の数の合計から辺と頂点の数を求める。\n${nm}は面が ${F0}，辺が ${E0}，頂点が ${V0}。\n1 つの頂点を切り落とすと，切り口に新しい${gon(q)}の面が 1 つでき，もとの面は${gon(side)}になる。\n`
          + `面の数は $${F0}+${V0}=${Fn}$\n辺の数は，面の辺の数の合計を 2 でわって $(${side}\\times ${F0}+${q}\\times ${V0})\\div 2=${En}$\n`
          + (t === 1 ? `頂点の数は，1 つの頂点に 3 つの面が集まるから $(${side}\\times ${F0}+${q}\\times ${V0})\\div 3=${Vn}$\n` : `頂点の数は，もとの辺の中点 1 つずつで ${Vn}（1 つの頂点に 4 つの面が集まる）\n`) + `よって ${res}`;
        return { q: qq, a: res, e: why, spec: { t, nm, Fn, En, Vn } };
      }
      const [faces, q] = r.pick(ARCH), Fn = faces.reduce((s, f) => s + f[0], 0), sum = faces.reduce((s, f) => s + f[0] * f[1], 0), En = sum / 2, Vn = sum / q;
      if (!Number.isInteger(En) || !Number.isInteger(Vn)) throw new Error('検算NG 整数');
      ck(Vn - En + Fn, 2, 'オイラー');
      const fs = faces.map(([c, m]) => `${sei(gon(m))} ${c} 枚`).join('と');
      return {
        q: `${fs}でできた多面体があります。どの頂点にも ${q} つの面が集まっています。この多面体の辺の数と頂点の数を求めなさい。`,
        a: `辺の数 ${En}，頂点の数 ${Vn}`,
        e: `【考え方】面の辺の数をすべて数えると，1 本の辺は 2 つの面で，1 つの頂点は ${q} つの面で数えられることを使う。\n面の辺の数の合計は $${faces.map(([c, m]) => `${m}\\times ${c}`).join('+')}=${sum}$\n辺の数：$${sum}\\div 2=${En}$\n頂点の数：$${sum}\\div ${q}=${Vn}$\nよって 辺の数 ${En}，頂点の数 ${Vn}`,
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
        a: `体積：$${tx(V)}$ cm³，辺：${En} 本，頂点：${Vn} 個`,
        e: `【考え方】体積は，立方体から切り取る三角すいをひく。辺と頂点は，切り口の頂点を数え，(頂点の数)−(辺の数)＋(面の数)$=2$ を使う。\n切り取る三角すい 1 つは $\\frac{1}{3}\\times (\\frac{1}{2}\\times ${b}\\times ${b})\\times ${b}=${tx(one)}$\n体積：$${a}^{3}-${tx(one)}\\times ${k}=${tx(V)}$\n`
          + `頂点：切り取らない頂点 ${8 - k} 個と，切り口の三角形の頂点。` + (half
            ? `切り口の頂点は${cutDesc}。辺 ${shared.join('，辺 ')} の中点は 2 つの切り口が共有するから $3\\times ${k}-${shared.length}=${edgePts}$ 個\n`
            : `切り口どうしは離れているから $3\\times ${k}=${edgePts}$ 個\n`)
          + `頂点の数：$${8 - k}+${edgePts}=${Vn}$\n面の数：$6+${k}=${Fn}$\n辺の数：$${Vn}-x+${Fn}=2$ より $x=${En}$\nよって 体積 $${tx(V)}$ cm³，辺 ${En} 本，頂点 ${Vn} 個`,
        fig: { t: 'cuboid', p: { a: 6, b: 6, c: 6, vl: '1', la: a + 'cm', lines }, sc: 0.95 },
        spec: { a, b, S, V: V.v, En, Vn, Fn },
      };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：直線・平面の位置関係） ---- */
(() => {
  'use strict';
  /* 立体は整数の座標で作り，辺・面の位置関係（平行・交わる・ねじれの位置・垂直）を整数のベクトル計算で判定する。
     判定は，別の計算（交点を分数で解く・面からの符号つき距離）でも確かめ，合わなければ例外にする。 */
  const QI = '次の問いに答えなさい。';
  const HL = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
  const sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z3 = (a) => a[0] === 0 && a[1] === 0 && a[2] === 0;
  const ng = (s) => s.map((x) => '辺' + x).join('，');
  const nf = (s) => s.map((x) => '面' + x).join('，');
  const ck = (val, exp, msg) => { if (val !== exp) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };

  /* ---- 立体：{ V: {名前: [x, y, z]}, F: ['ABCD', …]（面の頂点を順に）}。辺は面から作る ---- */
  const eName = (p, q) => (p === 'P' ? p + q : q === 'P' ? q + p : p < q ? p + q : q + p);
  function mkSolid(V, F, name) {
    const E = [];
    F.forEach((f) => { for (let i = 0; i < f.length; i++) { const e = eName(f[i], f[(i + 1) % f.length]); if (!E.includes(e)) E.push(e); } });
    E.sort((x, y) => (x[0] === y[0] ? x[1].localeCompare(y[1]) : x[0] === 'P' ? -1 : y[0] === 'P' ? 1 : x[0].localeCompare(y[0])));
    const S = { V, F, E, name };
    S.rel = relOf(S);
    return S;
  }
  function relOf(S) {
    const V = S.V, d = (e) => sb(V[e[1]], V[e[0]]);
    const pn = (f) => { const n = cr(sb(V[f[1]], V[f[0]]), sb(V[f[2]], V[f[0]])); return { n, c: dt(n, V[f[0]]) }; };
    const side = (P, f) => { const q = pn(f); return dt(q.n, P) - q.c; };
    const share = (e, g) => e[0] === g[0] || e[0] === g[1] || e[1] === g[0] || e[1] === g[1];
    const par = (e, g) => e !== g && z3(cr(d(e), d(g)));
    const cop = (e, g) => dt(sb(V[g[0]], V[e[0]]), cr(d(e), d(g))) === 0;
    const meet = (e, g) => e !== g && !par(e, g) && cop(e, g);
    const skew = (e, g) => !z3(cr(d(e), d(g))) && !cop(e, g);
    const onF = (e, f) => side(V[e[0]], f) === 0 && side(V[e[1]], f) === 0;
    return {
      d, pn, side, share, par, meet, skew,
      perpM: (e, g) => meet(e, g) && dt(d(e), d(g)) === 0,
      onF,
      parF: (e, f) => dt(d(e), pn(f).n) === 0 && !onF(e, f),
      perpF: (e, f) => z3(cr(d(e), pn(f).n)),
      fpar: (f, g) => f !== g && z3(cr(pn(f).n, pn(g).n)),
      fperp: (f, g) => f !== g && dt(pn(f).n, pn(g).n) === 0,
      /* 直線としては交わるが，辺どうしは端の点を共有しない（延長上で交わる）組 */
      farMeet: (e) => S.E.filter((g) => meet(e, g) && !share(e, g)),
    };
  }
  /* 検算：面は平ら。辺の組は「平行・交わる・ねじれ」のどれか 1 つ（交わるは交点を分数で解いて確かめる）。
     辺と面の平行は，辺の両はしの面からの符号つき距離が等しく 0 でないことでも確かめる */
  function verifySolid(S) {
    const R = S.rel, V = S.V;
    S.F.forEach((f) => f.split('').forEach((v) => { if (R.side(V[v], f) !== 0) throw new Error('検算NG 面が平らでない ' + f); }));
    const meetFr = (e, g) => {
      const p = V[e[0]], u = R.d(e), q = V[g[0]], w = R.d(g);
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
        const det = u[i] * -w[j] - u[j] * -w[i];
        if (det === 0) continue;
        const bi = q[i] - p[i], bj = q[j] - p[j], s = F(bi * -w[j] - bj * -w[i], det), t = F(u[i] * bj - u[j] * bi, det);
        return [0, 1, 2].every((k) => s.mul(u[k]).add(p[k]).eq(t.mul(w[k]).add(q[k])));
      }
      return false;
    };
    S.E.forEach((e) => S.E.forEach((g) => {
      if (e === g) return;
      const k = (R.par(e, g) ? 1 : 0) + (R.meet(e, g) ? 1 : 0) + (R.skew(e, g) ? 1 : 0);
      if (k !== 1) throw new Error('検算NG 分類 ' + e + g);
      if (!R.par(e, g) && R.meet(e, g) !== meetFr(e, g)) throw new Error('検算NG 交点 ' + e + g);
      if (R.share(e, g) && !R.meet(e, g)) throw new Error('検算NG 共有点 ' + e + g);
    }));
    S.E.forEach((e) => S.F.forEach((f) => {
      const s0 = R.side(V[e[0]], f), s1 = R.side(V[e[1]], f);
      if (R.parF(e, f) !== (s0 === s1 && s0 !== 0)) throw new Error('検算NG 辺と面の平行 ' + e + f);
    }));
  }

  /* ---- 見取図：斜めから見た図（奥行きは右上へ）。見えない辺は破線，頂点の名前はすべて書く ---- */
  function solidFig(S, o) {
    o = o || {};
    const ka = 0.5, kb = 0.36, P2 = (p) => [p[0] + ka * p[1], p[2] + kb * p[1]], view = [ka, -1, kb];
    const names = Object.keys(S.V), cen = [0, 1, 2].map((i) => names.reduce((s, v) => s + S.V[v][i], 0) / names.length);
    const faces = S.F.map((f) => {
      const pts = f.split('').map((v) => S.V[v]);
      let n = cr(sb(pts[1], pts[0]), sb(pts[2], pts[0]));
      if (dt(n, sb(pts[0], cen)) < 0) n = n.map((x) => -x);
      const vv = dt(n, view) / Math.hypot(...n);
      if (Math.abs(vv) < 0.15) throw new Error('面が真横から見える');
      return { f, n, vis: vv > 0 };
    });
    const inFace = (e, f) => { for (let i = 0; i < f.length; i++) { const a = f[i], b = f[(i + 1) % f.length]; if ((a === e[0] && b === e[1]) || (a === e[1] && b === e[0])) return true; } return false; };
    const evis = (e) => faces.some((z) => z.vis && inFace(e, z.f));
    /* 図が読めるか：頂点どうし，頂点と（その頂点をふくまない）辺がはなれている */
    const Q = {}; names.forEach((v) => { Q[v] = P2(S.V[v]); });
    const xs = names.map((v) => Q[v][0]), ys = names.map((v) => Q[v][1]), size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (G2.dist(Q[names[i]], Q[names[j]]) < 0.12 * size) throw new Error('頂点が近い');
    const segD = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return G2.dist(p, G2.lerp(a, b, t)); };
    names.forEach((v) => S.E.forEach((e) => { if (!e.includes(v) && segD(Q[v], Q[e[0]], Q[e[1]]) < 0.05 * size) throw new Error('頂点が辺に近い'); }));
    const objs = [];
    faces.filter((z) => z.vis).forEach((z) => objs.push(DK.poly(z.f.split('').map((v) => Q[v]), [], z.n[2] > 0 ? 'soft' : 'white', { w: 1.8 })));
    S.E.filter((e) => !evis(e)).forEach((e) => objs.push(DK.seg(Q[e[0]], Q[e[1]], { dash: true, w: 1.1 })));
    (o.ans || []).forEach((e) => objs.push(DK.ans(DK.seg(Q[e[0]], Q[e[1]], { w: 2.4 }))));
    const segs = S.E.map((e) => [Q[e[0]], Q[e[1]]]);
    names.forEach((v) => objs.push(cPtG(Q[v], v, S.E.filter((e) => e.includes(v)).map((e) => Q[e[0] === v ? e[1] : e[0]]), segs)));
    return exFit(objs, [], 0.6, o.px || 210);
  }

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 空間の直線・平面の位置関係の正誤（いつでも正しいものを選ぶ） ---- */
  /* 検算：格子点 {0,1,2}³ を通る直線・平面をすべて作り，前提をみたすのに結論が成り立たない例（反例）をさがす。
     正しい文には反例がなく，正しくない文には，答えに書く種類の反例があることを確かめる */
  let LP = null;
  const lattice = () => {
    if (LP) return LP;
    const pts = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) pts.push([x, y, z]);
    const red = (v) => { const g = Math.abs(gcd(gcd(Math.abs(v[0]), Math.abs(v[1])), Math.abs(v[2]))) || 1; let w = v.map((x) => x / g); const f = w.find((x) => x !== 0); if (f < 0) w = w.map((x) => -x); return w.map((x) => x + 0); };
    const L = [], Pl = [], seen = new Set();
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = red(sb(pts[j], pts[i]));
      if (!L.some((l) => z3(cr(l.d, d)) && z3(cr(sb(pts[i], l.p), d)))) L.push({ p: pts[i], d });
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
      const n0 = cr(sb(pts[j], pts[i]), sb(pts[k], pts[i]));
      if (z3(n0)) continue;
      const n = red(n0), c = dt(n, pts[i]), key = n.join(',') + ':' + c;
      if (!seen.has(key)) { seen.add(key); Pl.push({ n, c }); }
    }
    LP = { L, Pl };
    return LP;
  };
  const lpar = (l, m) => z3(cr(l.d, m.d));
  const lcop = (l, m) => dt(sb(m.p, l.p), cr(l.d, m.d)) === 0;
  const lmeet = (l, m) => !lpar(l, m) && lcop(l, m);
  const lskew = (l, m) => !lpar(l, m) && !lcop(l, m);
  const lperp = (l, m) => lmeet(l, m) && dt(l.d, m.d) === 0;   /* 垂直に交わる（反例はこれだけでつくる） */
  const lon = (l, P) => dt(l.d, P.n) === 0 && dt(P.n, l.p) === P.c;
  const lparP = (l, P) => dt(l.d, P.n) === 0 && dt(P.n, l.p) !== P.c;
  const lperpP = (l, P) => z3(cr(l.d, P.n));
  const ppar = (P, Q) => z3(cr(P.n, Q.n));
  const pperp = (P, Q) => dt(P.n, Q.n) === 0;
  const lmeetP = (l, P) => dt(l.d, P.n) !== 0;
  /* v：変数（l m n は直線，P Q R は平面）を調べる順。pre：前提（[使う変数, 条件]），con：結論，cx：答えに書く反例の種類 */
  const TF = [
    { s: '$\\ell\\perp m$，$\\ell\\perp n$ ならば，$m\\parallel n$ である。', v: 'lmn', pre: [['lm', (o) => lperp(o.l, o.m)], ['ln', (o) => lperp(o.l, o.n)]], con: (o) => lpar(o.m, o.n), ok: false, why: '$m$ と $n$ が交わることもある', cx: (o) => lmeet(o.m, o.n) },
    { s: '$\\ell\\parallel m$，$m\\parallel n$ ならば，$\\ell\\parallel n$ である。', v: 'lmn', pre: [['lm', (o) => lpar(o.l, o.m)], ['mn', (o) => lpar(o.m, o.n)]], con: (o) => lpar(o.l, o.n), ok: true },
    { s: '$\\ell\\parallel P$，$m\\parallel P$ ならば，$\\ell\\parallel m$ である。', v: 'Plm', pre: [['Pl', (o) => lparP(o.l, o.P)], ['Pm', (o) => lparP(o.m, o.P)]], con: (o) => lpar(o.l, o.m), ok: false, why: '$\\ell$ と $m$ が交わることも，ねじれの位置にあることもある', cx: (o) => lskew(o.l, o.m) },
    { s: '$\\ell\\perp P$，$m\\perp P$ ならば，$\\ell\\parallel m$ である。', v: 'Plm', pre: [['Pl', (o) => lperpP(o.l, o.P)], ['Pm', (o) => lperpP(o.m, o.P)]], con: (o) => lpar(o.l, o.m), ok: true },
    { s: '$\\ell\\perp P$，$\\ell\\perp Q$ ならば，$P\\parallel Q$ である。', v: 'lPQ', pre: [['lP', (o) => lperpP(o.l, o.P)], ['lQ', (o) => lperpP(o.l, o.Q)]], con: (o) => ppar(o.P, o.Q), ok: true },
    { s: '$P\\perp R$，$Q\\perp R$ ならば，$P\\parallel Q$ である。', v: 'RPQ', pre: [['PR', (o) => pperp(o.P, o.R)], ['QR', (o) => pperp(o.Q, o.R)]], con: (o) => ppar(o.P, o.Q), ok: false, why: 'P と Q が交わることもある', cx: (o) => !ppar(o.P, o.Q) },
    { s: '$P\\parallel R$，$Q\\parallel R$ ならば，$P\\parallel Q$ である。', v: 'RPQ', pre: [['PR', (o) => ppar(o.P, o.R)], ['QR', (o) => ppar(o.Q, o.R)]], con: (o) => ppar(o.P, o.Q), ok: true },
    { s: '$\\ell\\parallel P$，$\\ell\\parallel Q$ ならば，$P\\parallel Q$ である。', v: 'lPQ', pre: [['lP', (o) => lparP(o.l, o.P)], ['lQ', (o) => lparP(o.l, o.Q)]], con: (o) => ppar(o.P, o.Q), ok: false, why: 'P と Q が交わることもある', cx: (o) => !ppar(o.P, o.Q) },
    { s: '$\\ell$ と $m$ が交わらないならば，$\\ell\\parallel m$ である。', v: 'lm', pre: [['lm', (o) => !lmeet(o.l, o.m)]], con: (o) => lpar(o.l, o.m), ok: false, why: 'ねじれの位置にあることもある', cx: (o) => lskew(o.l, o.m) },
    { s: '$\\ell\\parallel P$ で，$m$ が平面 P 上にあるならば，$\\ell\\parallel m$ である。', v: 'Plm', pre: [['Pl', (o) => lparP(o.l, o.P)], ['Pm', (o) => lon(o.m, o.P)]], con: (o) => lpar(o.l, o.m), ok: false, why: '$\\ell$ と $m$ がねじれの位置にあることもある', cx: (o) => lskew(o.l, o.m) },
    { s: '$P\\parallel Q$ で，$\\ell$ が平面 P 上に，$m$ が平面 Q 上にあるならば，$\\ell\\parallel m$ である。', v: 'PQlm', pre: [['PQ', (o) => ppar(o.P, o.Q)], ['Pl', (o) => lon(o.l, o.P)], ['Qm', (o) => lon(o.m, o.Q)]], con: (o) => lpar(o.l, o.m), ok: false, why: '$\\ell$ と $m$ がねじれの位置にあることもある', cx: (o) => lskew(o.l, o.m) },
    { s: '$\\ell\\parallel m$，$\\ell\\perp P$ ならば，$m\\perp P$ である。', v: 'lmP', pre: [['lm', (o) => lpar(o.l, o.m)], ['lP', (o) => lperpP(o.l, o.P)]], con: (o) => lperpP(o.m, o.P), ok: true },
    { s: '$\\ell\\parallel m$，$\\ell\\parallel P$ ならば，$m\\parallel P$ である。', v: 'lmP', pre: [['lm', (o) => lpar(o.l, o.m)], ['lP', (o) => lparP(o.l, o.P)]], con: (o) => lparP(o.m, o.P), ok: false, why: '$m$ が平面 P 上にあることもある', cx: (o) => lon(o.m, o.P) },
    { s: '$\\ell\\perp P$ で，$\\ell$ が平面 Q 上にあるならば，$P\\perp Q$ である。', v: 'lPQ', pre: [['lP', (o) => lperpP(o.l, o.P)], ['lQ', (o) => lon(o.l, o.Q)]], con: (o) => pperp(o.P, o.Q), ok: true },
    { s: '$P\\perp Q$ で，$\\ell$ が平面 P 上にあるならば，$\\ell\\perp Q$ である。', v: 'PQl', pre: [['PQ', (o) => pperp(o.P, o.Q)], ['Pl', (o) => lon(o.l, o.P)]], con: (o) => lperpP(o.l, o.Q), ok: false, why: '$\\ell$ が Q と平行なこともある', cx: (o) => lparP(o.l, o.Q) },
    { s: '$P\\parallel Q$，$\\ell\\perp P$ ならば，$\\ell\\perp Q$ である。', v: 'PQl', pre: [['PQ', (o) => ppar(o.P, o.Q)], ['Pl', (o) => lperpP(o.l, o.P)]], con: (o) => lperpP(o.l, o.Q), ok: true },
    { s: '$\\ell\\perp P$，$\\ell\\perp m$ ならば，$m\\parallel P$ である。', v: 'lPm', pre: [['lP', (o) => lperpP(o.l, o.P)], ['lm', (o) => lperp(o.l, o.m)]], con: (o) => lparP(o.m, o.P), ok: false, why: '$m$ が平面 P 上にあることもある', cx: (o) => lon(o.m, o.P) },
    { s: '$\\ell$ が平面 P と交わり，$m$ が平面 P 上にあるならば，$\\ell$ と $m$ はねじれの位置にない。', v: 'Plm', pre: [['Pl', (o) => lmeetP(o.l, o.P)], ['Pm', (o) => lon(o.m, o.P)]], con: (o) => !lskew(o.l, o.m), ok: false, why: '$m$ が $\\ell$ と P の交点を通らないときは，ねじれの位置にある', cx: (o) => lskew(o.l, o.m) },
  ];
  /* 反例さがし：見つかった反例のうち cx をみたすものがあるか / 反例があるか */
  const tfCache = new Map();
  const tfSearch = (st) => {
    if (tfCache.has(st.s)) return tfCache.get(st.s);
    const { L, Pl } = lattice(), vars = st.v.split(''), o = {};
    let anyCx = false, kindCx = false;
    const rec = (i) => {
      if (kindCx) return;
      if (i === vars.length) {
        if (!st.con(o)) { anyCx = true; if (!st.cx || st.cx(o)) kindCx = true; }
        return;
      }
      const v = vars[i], isL = 'lmn'.includes(v), pool = isL ? L : Pl, done = vars.slice(0, i + 1);
      for (const x of pool) {
        if (vars.slice(0, i).some((w) => o[w] === x)) continue;   /* 異なる直線・異なる平面 */
        o[v] = x;
        if (st.pre.every(([need, f]) => !need.split('').every((w) => done.includes(w)) || f(o))) rec(i + 1);
        if (kindCx) break;
      }
      delete o[v];
    };
    rec(0);
    const res = { anyCx, kindCx };
    tfCache.set(st.s, res);
    return res;
  };
  T({ id: 'kukan_x_g_truth', unit: 'kukan', sub: 'ichi', level: 3, name: '空間の直線・平面の位置関係の正誤（正しいものをすべて選ぶ）', kw: '位置関係 正誤 平行 垂直 ねじれの位置 直線 平面 正しいもの 反例',
    instr: QI, grid: 1, sp: 30, pts: 6, aw: 75,
    gen(r) {
      const pick = tryUntil(() => r.sample(TF, 4), (l) => { const k = l.filter((s) => s.ok).length; return k >= 1 && k <= 3; });
      pick.forEach((st) => {
        const res = tfSearch(st);
        if (st.ok && res.anyCx) throw new Error('検算NG 正しいはずの文に反例 ' + st.s);
        if (!st.ok && !res.kindCx) throw new Error('検算NG 反例が見つからない ' + st.s);
      });
      const yes = pick.map((s, i) => (s.ok ? HL[i] : null)).filter(Boolean);
      const EW = { 1: '平行な直線に平行な直線は，たがいに平行である。', 3: '同じ平面に垂直な 2 直線は，たがいに平行である。', 4: '同じ直線に垂直な 2 平面は，たがいに平行である。', 6: '同じ平面に平行な 2 平面は，たがいに平行である。', 11: '平行な 2 直線の一方が平面に垂直なら，もう一方も垂直である。', 13: '平面 P に垂直な直線をふくむ平面 Q は，P に垂直である。', 15: '平行な 2 平面の一方に垂直な直線は，もう一方にも垂直である。' };
      const lines = pick.map((s, i) => (s.ok ? `${HL[i]}：いつでも正しい。${EW[TF.indexOf(s)] || ''}` : `${HL[i]}：正しくない。${s.why}（反例がある）。`)).join('\n');
      return {
        q: `空間内の異なる直線 $\\ell$，$m$，$n$ と，異なる平面 P，Q，R について，次のア〜エのうち，いつでも正しいものをすべて選びなさい。\n${pick.map((s, i) => `${HL[i]}　${s.s}`).join('\n')}`,
        a: yes.join('，'), e: `【考え方】それぞれの文について，いつでも成り立つか，成り立たない場合（反例）があるかを，直方体の辺や面を思いうかべて調べる。\n${lines}\nよって ${yes.join('，')}`, spec: { ok: pick.map((s) => s.ok) },
      };
    } });

  /* ---- 見取図の立体で，2 つの条件をみたす辺・面 ---- */
  const cuboidS = (a, b, c) => mkSolid({ A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], E: [0, 0, c], F: [a, 0, c], G: [a, b, c], H: [0, b, c] }, ['ABCD', 'EFGH', 'ABFE', 'DCGH', 'ADHE', 'BCGF'], '直方体 ABCD-EFGH');
  const triS = (p, q, r) => mkSolid({ A: [0, 0, 0], B: [p, 0, 0], C: [0, 0, q], D: [0, r, 0], E: [p, r, 0], F: [0, r, q] }, ['ABC', 'DEF', 'ABED', 'BCFE', 'CADF'], '三角柱 ABC-DEF');
  const houseS = (w, h, t, dd) => mkSolid({ A: [0, 0, 0], B: [w, 0, 0], C: [w, 0, h], D: [w / 2, 0, h + t], E: [0, 0, h], F: [0, dd, 0], G: [w, dd, 0], H: [w, dd, h], I: [w / 2, dd, h + t], J: [0, dd, h] },
    ['ABCDE', 'FGHIJ', 'ABGF', 'BCHG', 'CDIH', 'DEJI', 'EAFJ'], '五角柱 ABCDE-FGHIJ');
  const ECOND = {
    par: (X) => [`辺 ${X} に平行な`, (R, g) => R.par(X, g)],
    skew: (X) => [`辺 ${X} とねじれの位置にある`, (R, g) => R.skew(X, g)],
    perpM: (X) => [`辺 ${X} と垂直に交わる`, (R, g) => R.perpM(X, g)],
  };
  const FCOND = {
    parF: (Y) => [`面 ${Y} に平行な`, (R, g) => R.parF(g, Y)],
    perpF: (Y) => [`面 ${Y} に垂直な`, (R, g) => R.perpF(g, Y)],
  };
  T({ id: 'kukan_x_g_cond_edge', unit: 'kukan', sub: 'ichi', level: 3, name: '見取図の立体で 2 つの条件をみたす辺・面（直方体・三角柱・五角柱）', kw: '位置関係 ねじれの位置 平行 垂直 辺 面 条件 直方体 三角柱 五角柱 のうち',
    instr: QI, grid: 1, sp: 14, pts: 6, aw: 75,
    gen(r) {
      const kind = r.pick(['cub', 'tri', 'house', 'house']);
      let S, fig;
      if (kind === 'cub') { const [a, b, c] = r.pick([[6, 4, 3], [5, 4, 4], [6, 3, 4], [5, 5, 3]]); S = cuboidS(a, b, c); fig = { t: 'cuboid', p: { a, b, c, vl: '1' }, sc: 0.85 }; }
      else if (kind === 'tri') { const [p, q] = r.pick([[4, 3], [3, 4], [4, 4]]); S = triS(p, q, 5); fig = { t: 'triprism', p: { a: p, b: q, vl: '1' }, sc: 0.9 }; }
      else { S = tryUntil(() => { const [w, t] = r.pick([[4, 3], [4, 4], [6, 4]]), s = houseS(w, r.int(3, 5), t, r.int(5, 8)); s.fig = solidFig(s); return s; }, () => true, 200); fig = S.fig; }
      verifySolid(S);
      const R = S.rel;
      const o = tryUntil(() => {
        const X = r.pick(S.E), Y = r.pick(S.F);
        if (r.chance(0.75)) {
          /* 答えが辺：辺 X との関係（1 つ目）と，面 Y との関係（2 つ目） */
          const k1 = r.pick(['par', 'skew', 'skew', 'perpM']), k2 = r.pick(['parF', 'perpF']);
          const [t1, f1] = ECOND[k1](X), [t2, f2] = FCOND[k2](Y);
          const s1 = S.E.filter((g) => g !== X && f1(R, g)), s2 = S.E.filter((g) => f2(R, g)), ans = s1.filter((g) => s2.includes(g));
          if (k1 === 'perpM' && R.farMeet(X).length) throw new Error('延長上で交わる');
          return { X, Y, ans, s1, s2, q: `${t1}辺のうち，${t2}辺をすべて答えなさい。`, nm: ng, c1: t1, c2: t2, unit: '辺', note: k1 === 'skew' && R.farMeet(X).length > 0 };
        }
        /* 答えが面：辺 X との関係（1 つ目）と，面 Y との関係（2 つ目） */
        const k1 = r.pick(['parF', 'perpF']), k2 = r.pick(['fpar', 'fperp']);
        const t1 = k1 === 'parF' ? `辺 ${X} に平行な` : `辺 ${X} に垂直な`, f1 = (g) => (k1 === 'parF' ? R.parF(X, g) : R.perpF(X, g));
        const t2 = k2 === 'fpar' ? `面 ${Y} に平行な` : `面 ${Y} に垂直な`, f2 = (g) => (k2 === 'fpar' ? R.fpar(Y, g) : R.fperp(Y, g));
        const s1 = S.F.filter(f1), s2 = S.F.filter(f2), ans = s1.filter((g) => s2.includes(g));
        return { X, Y, ans, s1, s2, q: `${t1}面のうち，${t2}面をすべて答えなさい。`, nm: nf, c1: t1, c2: t2, unit: '面', note: false };
      }, (z) => z.ans.length >= 1 && z.ans.length < z.s1.length && z.ans.length < z.s2.length && !z.ans.includes(z.Y), 3000);
      const pre = kind === 'house' ? `右の図は，五角形 ABCDE と五角形 FGHIJ を底面とする五角柱で，側面はすべて長方形です。この五角柱で，` : `右の${S.name.split(' ')[0]}${S.name.indexOf('三角柱') === 0 ? '（側面はすべて長方形）' : ''}で，`;
      return {
        q: pre + o.q + (o.note ? '（辺は，それをふくむ直線として考えます。）' : ''),
        a: o.nm(o.ans),
        e: `【考え方】${o.c1}${o.unit}と，${o.c2}${o.unit}を，それぞれ書き出して，両方にあてはまるものを選ぶ。\n${o.c1}${o.unit}は ${o.nm(o.s1)}\n${o.c2}${o.unit}は ${o.nm(o.s2)}\nどちらにもあてはまるのは ${o.nm(o.ans)}\nよって ${o.nm(o.ans)}`,
        fig, spec: { kind, X: o.X, Y: o.Y, ans: o.ans },
      };
    } });

  /* ---- 直方体を平面で切ってできた立体（台形を底面とする四角柱・三角柱）の位置関係（大問） ---- */
  T({ id: 'kukan_x_g_cut_block', kind: 'block', unit: 'kukan', sub: 'ichi', level: 3, name: '直方体を平面で切ってできた立体の辺・面の位置関係（大問）', kw: '位置関係 直方体 切る 台形 四角柱 三角柱 ねじれの位置 平行 垂直 面 辺',
    gen(r) {
      const o = tryUntil(() => {
        const a = r.int(4, 7), b = r.int(3, 6), c = r.int(4, 6);
        if (r.chance(0.55)) {
          /* 上の面の 1 辺の両はしを下げる：台形を底面とする四角柱 ABCD-EFGH */
          const low = r.pick(['FG', 'GH', 'EF', 'EH']), c2 = r.int(Math.ceil(c / 3), c - 2);
          const V = { A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], E: [0, 0, c], F: [a, 0, c], G: [a, b, c], H: [0, b, c] };
          low.split('').forEach((v) => { V[v] = [V[v][0], V[v][1], c2]; });
          const S = mkSolid(V, ['ABCD', 'EFGH', 'ABFE', 'DCGH', 'ADHE', 'BCGF'], '立体 ABCD-EFGH');
          const trap = { FG: ['ABFE', 'DCGH'], EH: ['ABFE', 'DCGH'], GH: ['BCGF', 'ADHE'], EF: ['BCGF', 'ADHE'] }[low];
          const slant = { FG: ['EF', 'GH'], EH: ['EF', 'GH'], GH: ['FG', 'EH'], EF: ['FG', 'EH'] }[low];
          const tf = (n) => S.F.find((f) => f.split('').sort().join('') === n.split('').sort().join(''));
          return { S, typ: 'trap', a, b, c, c2, trapF: trap.map(tf), slant, top: 'EFGH' };
        }
        /* 縦の対角面で 2 つに切った一方：三角柱 */
        const keep = r.pick([['ABCEFG', 'ACGE'], ['ACDEGH', 'ACGE'], ['ABDEFH', 'BDHF'], ['BCDFGH', 'BDHF']]);
        const all = { A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], E: [0, 0, c], F: [a, 0, c], G: [a, b, c], H: [0, b, c] }, V = {};
        keep[0].split('').forEach((v) => { V[v] = all[v]; });
        const bot = keep[0].slice(0, 3), topf = keep[0].slice(3);
        const sideF = ['ABFE', 'BCGF', 'CDHG', 'DAEH'].filter((f) => f.split('').every((v) => V[v]));
        const S = mkSolid(V, [bot, topf].concat(sideF, [keep[1]]), `三角柱 ${bot}-${topf}`);
        return { S, typ: 'half', a, b, c, cutF: keep[1], bot, topf, sideF };
      }, (z) => { try { z.fig = solidFig(z.S); return true; } catch (e) { return false; } }, 500);
      const S = o.S, R = S.rel;
      verifySolid(S);
      const items = [];
      const mk = (q, list, isF, lv, sp, pts, ex) => {
        if (!list.length) throw new Error('答えがない');
        const ans = (isF ? nf : ng)(list);
        items.push({ q, a: ans, e: `${ex}\nよって ${ans}`, lv, sp, pts, aw: 70 });
      };
      const parFx = (Y) => {
        const on = S.E.filter((g) => R.onF(g, Y)), pa = S.E.filter((g) => R.parF(g, Y)), cr2 = S.E.filter((g) => !on.includes(g) && !pa.includes(g));
        return `【考え方】辺が面 ${Y} に平行なのは，面 ${Y} の上になく，辺の両はしから面 ${Y} までの距離が等しいとき。\n面 ${Y} の上にある辺は ${ng(on)}。\n面 ${Y} の頂点から出て，面 ${Y} と交わる辺は ${cr2.length ? ng(cr2) : 'ない'}。\nのこりの ${ng(pa)} は，面 ${Y} に平行。`;
      };
      const perpFx = (Y) => `【考え方】面 ${Y} と直角に交わる面を選ぶ。1 つの平面に垂直な直線をふくむ面は，その平面に垂直になる。\n` + S.F.filter((g) => R.fperp(Y, g)).map((g) => {
        const e1 = S.E.find((x) => R.onF(x, g) && R.perpF(x, Y)), e2 = S.E.find((x) => R.onF(x, Y) && R.perpF(x, g));
        return e1 ? `面 ${g}：辺 ${e1} が面 ${Y} に垂直` : e2 ? `面 ${g}：面 ${Y} の上の辺 ${e2} が面 ${g} に垂直` : `面 ${g}`;
      }).join('\n');
      const skewX = (X) => { const pl = S.E.filter((g) => R.par(X, g)), mt = S.E.filter((g) => R.meet(X, g)); return `【考え方】ねじれの位置は，平行でなく，交わらない 2 つの辺。\n辺 ${X} と平行な辺は ${pl.length ? ng(pl) : 'ない'}。\n辺 ${X} と交わる辺は ${mt.length ? ng(mt) : 'ない'}${R.farMeet(X).length ? '（のばすと交わるものもふくむ）' : ''}。\n辺は全部で ${S.E.length} 本だから $${S.E.length}-1-${pl.length}-${mt.length}=${S.E.length - 1 - pl.length - mt.length}$ 本が，ねじれの位置にある。`; };
      let instr;
      if (o.typ === 'trap') {
        const [s1, s2] = o.slant, [T1, T2] = o.trapF;
        instr = `右の図は，直方体を 1 つの平面で切ってできた立体 ABCD-EFGH です。面 ${T1} と面 ${T2} は合同な台形で，ほかの 4 つの面は長方形です。次の問いに答えなさい。`;
        const t1 = r.int(1, 3);
        if (t1 === 1) mk(`面 ABCD に平行な辺をすべて答えなさい。`, S.E.filter((g) => R.parF(g, 'ABCD')), false, 2, 10, 4, parFx('ABCD'));
        else if (t1 === 2) mk(`面 ${T1} に平行な面を答えなさい。`, S.F.filter((g) => R.fpar(T1, g)), true, 2, 10, 4, `【考え方】合同な台形の面 ${T1} と面 ${T2} は，向かい合っている。\n面 ${T1} と平行になるのは，向かい合う面。`);
        else mk(`辺 ${s1} に平行な辺を答えなさい。`, S.E.filter((g) => R.par(s1, g)), false, 2, 10, 4, `【考え方】向かい合う 2 つの台形の面では，対応する辺が平行になる。\n辺 ${s1} と同じ向きの辺をさがす。`);
        const X2 = r.pick([s1, s2]);
        mk(`辺 ${X2} とねじれの位置にある辺をすべて答えなさい。` + (R.farMeet(X2).length ? '（辺は，それをふくむ直線として考えます。）' : ''), S.E.filter((g) => R.skew(X2, g)), false, 3, 12, 5, skewX(X2));
        const t3 = r.int(1, 3);
        if (t3 === 1) mk(`面 ${o.top} に垂直な面をすべて答えなさい。`, S.F.filter((g) => R.fperp(o.top, g)), true, 3, 12, 5, perpFx(o.top));
        else if (t3 === 2) mk(`面 ${o.top} に平行な辺をすべて答えなさい。`, S.E.filter((g) => R.parF(g, o.top)), false, 3, 12, 5, parFx(o.top));
        else { const Xv = r.pick(['AE', 'BF', 'CG', 'DH']); mk(`辺 ${Xv} に垂直な面をすべて答えなさい。`, S.F.filter((g) => R.perpF(Xv, g)), true, 3, 12, 5, `【考え方】辺が面に垂直なのは，その面の上で交わる 2 本の辺と，辺が垂直に交わるとき。\n辺 ${Xv} と垂直に交わる 2 辺をもつ面を選ぶ。`); }
      } else {
        const cutE = S.E.filter((g) => R.onF(g, o.cutF) && !['AE', 'BF', 'CG', 'DH'].includes(g));   /* 切り口の対角線（上下 2 本） */
        instr = `右の図は，直方体 ABCD-EFGH を，4 点 ${o.cutF.split('').join('，')} を通る平面で 2 つに切ったときの一方の立体（${S.name}）です。次の問いに答えなさい。`;
        const t1 = r.int(1, 2);
        if (t1 === 1) mk(`辺 ${cutE[0]} に平行な辺を答えなさい。`, S.E.filter((g) => R.par(cutE[0], g)), false, 2, 10, 4, `【考え方】切り口の面 ${o.cutF} は長方形で，向かい合う辺は平行。\n辺 ${cutE[0]} は，この長方形の辺の 1 つ。`);
        else mk(`面 ${o.bot} に垂直な面をすべて答えなさい。`, S.F.filter((g) => R.fperp(o.bot, g)), true, 2, 10, 4, perpFx(o.bot));
        const X2 = r.pick(cutE);
        mk(`辺 ${X2} とねじれの位置にある辺をすべて答えなさい。`, S.E.filter((g) => R.skew(X2, g)), false, 3, 12, 5, skewX(X2));
        const t3 = r.int(1, 3);
        if (t3 === 1) mk(`面 ${o.cutF} に垂直な面をすべて答えなさい。`, S.F.filter((g) => R.fperp(o.cutF, g)), true, 3, 12, 5, perpFx(o.cutF));
        else if (t3 === 2) { const sf = r.pick(o.sideF); mk(`面 ${sf} に垂直な辺をすべて答えなさい。`, S.E.filter((g) => R.perpF(g, sf)), false, 3, 12, 5, `【考え方】辺が面に垂直なのは，面 ${sf} の上で交わる 2 本の辺と，辺が垂直に交わるとき。\n面 ${sf} に垂直な辺をさがす。`); }
        else mk(`面 ${o.cutF} に平行な辺をすべて答えなさい。`, S.E.filter((g) => R.parF(g, o.cutF)), false, 3, 12, 5, parFx(o.cutF));
      }
      return { instr, fig: o.fig, items, spec: { typ: o.typ, V: S.V } };
    } });

  /* ================================================================
     入試
     ================================================================ */

  /* ---- 正 n 角柱・正 n 角すいのねじれの位置にある辺の本数（n の偶奇で場合分け） ---- */
  /* 平行・交わる・ねじれは，平行移動や引きのばし（アフィン変換）で変わらない。そこで，正 n 角形と「平行な辺の組」が同じ
     整数座標の n 角形（n が奇数：放物線上の点で，平行な辺なし／偶数：向かい合う辺だけが平行）で正確に数え，
     本物の正 n 角形の座標（小数）で数えた結果とも，すべての辺の組で一致することを確かめる */
  const ngonInt = (n) => {
    if (n % 2) return Array.from({ length: n }, (_, k) => [k, k * k]);
    const m = n / 2, e = Array.from({ length: m }, (_, k) => [1, k - Math.floor(m / 2)]), out = [[0, 0]];
    e.concat(e.map((v) => [-v[0], -v[1]])).forEach((v, i) => { if (i < n - 1) { const p = out[out.length - 1]; out.push([p[0] + v[0], p[1] + v[1]]); } });
    return out;
  };
  const ngonReal = (n) => Array.from({ length: n }, (_, k) => [Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n)]);
  /* 辺の分類（eps は小数の座標用。整数の座標では 0 と比べるのと同じ） */
  const cls = (e, g, eps) => {
    const u = sb(e[1], e[0]), w = sb(g[1], g[0]), c = cr(u, w), small = (v) => Math.abs(v) < eps;
    if (small(c[0]) && small(c[1]) && small(c[2])) return 'par';
    return small(dt(sb(g[0], e[0]), c)) ? 'meet' : 'skew';
  };
  const prismEdges = (poly, pyr) => {
    const n = poly.length, B = poly.map((p) => [p[0], p[1], 0]), E = [];
    for (let k = 0; k < n; k++) E.push({ t: 'base', k, s: [B[k], B[(k + 1) % n]] });
    if (pyr) { const O = [0, 0, 1]; for (let k = 0; k < n; k++) E.push({ t: 'lat', k, s: [O, B[k]] }); return E; }
    const Tp = poly.map((p) => [p[0], p[1], 1]);
    for (let k = 0; k < n; k++) E.push({ t: 'top', k, s: [Tp[k], Tp[(k + 1) % n]] });
    for (let k = 0; k < n; k++) E.push({ t: 'lat', k, s: [B[k], Tp[k]] });
    return E;
  };
  const ngCount = (n, pyr) => {
    const EI = prismEdges(ngonInt(n), pyr), ER = prismEdges(ngonReal(n), pyr);
    let pairs = 0;
    for (let i = 0; i < EI.length; i++) for (let j = 0; j < EI.length; j++) {
      if (i === j) continue;
      const ci = cls(EI[i].s, EI[j].s, 1e-12), cf = cls(ER[i].s, ER[j].s, 1e-9);
      if (ci !== cf) throw new Error('検算NG 正 n 角形との分類のちがい');
      if (ci === 'skew' && i < j) pairs++;
    }
    const sk = (t) => { const i = EI.findIndex((e) => e.t === t); return EI.filter((g, j) => j !== i && cls(EI[i].s, g.s, 1e-12) === 'skew').length; };
    const pa = (t) => { const i = EI.findIndex((e) => e.t === t); return EI.filter((g, j) => j !== i && cls(EI[i].s, g.s, 1e-12) === 'par').length; };
    return { base: sk('base'), lat: sk('lat'), basePar: pa('base'), pairs, edges: EI.length };
  };
  const ngTx = (n) => `正${GONJ[n] || n}角`;
  const GONJ = ['', '', '', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'];
  T({ id: 'kukan_x_exg_ngon_skew', unit: 'kukan', sub: 'nyushi', level: 4, name: '正 n 角柱・正 n 角すいでねじれの位置にある辺の本数（n の偶奇で場合分け）', kw: '入試 ねじれの位置 正n角柱 正n角すい 辺 本数 偶数 奇数 場合分け 組',
    instr: QI, grid: 1, sp: 30, pts: 6, aw: 75,
    gen(r) {
      const kind = r.pick(['two', 'inv', 'inv', 'both', 'pairs', 'pyr']);
      const baseWhy = (n, c) => `下の底面の辺は $\\ell$ と同じ平面上にあるので，ねじれの位置にない。\n側面の辺 ${n} 本のうち，$\\ell$ の両はしを通る 2 本は交わるので，\n残りの ${n - 2} 本がねじれの位置にある。\n上の底面の辺 ${n} 本のうち，平行な辺（${n % 2 ? '$\\ell$ の真上の辺 1 本' : '真上の辺と，向かい側の辺の 2 本'}）をのぞいた\n${n % 2 ? n - 1 : n - 2} 本がねじれの位置にある。\n合わせて $${n - 2}+${n % 2 ? n - 1 : n - 2}=${c}$ 本`;
      if (kind === 'two') {
        const n1 = r.pick([5, 7, 9, 11]), n2 = r.pick([6, 8, 10, 12]), ord = r.chance(0.5) ? [n1, n2] : [n2, n1];
        const c = ord.map((n) => ngCount(n).base);
        ord.forEach((n, i) => ck(c[i], n % 2 ? 2 * n - 3 : 2 * n - 4, '公式'));
        return {
          q: `${ngTx(ord[0])}柱と${ngTx(ord[1])}柱のそれぞれで，底面の 1 つの辺とねじれの位置にある辺は何本ありますか。（辺は，それをふくむ直線として考えます。）`,
          a: `${ngTx(ord[0])}柱 ${c[0]} 本，${ngTx(ord[1])}柱 ${c[1]} 本`,
          e: `【考え方】下の底面の 1 辺 $\\ell$ について，下の底面・側面・上の底面の辺に分けて数える。$n$ が偶数のときは，向かい合う辺が平行になる。\n` + ord.map((n, i) => `${ngTx(n)}柱：${baseWhy(n, c[i])}`).join('\n') + `\nよって ${ngTx(ord[0])}柱 ${c[0]} 本，${ngTx(ord[1])}柱 ${c[1]} 本`,
          spec: { ord, c },
        };
      }
      if (kind === 'inv') {
        const n = r.int(5, 16), c = ngCount(n).base;
        /* 答えが 1 つだけか（n = 3〜40 をすべて数える） */
        const hit = []; for (let m = 3; m <= 40; m++) if (ngCount(m).base === c) hit.push(m);
        if (hit.length !== 1 || hit[0] !== n) throw new Error('検算NG 答えが 1 つでない');
        return {
          q: `正 $n$ 角柱で，底面の 1 つの辺とねじれの位置にある辺が ${c} 本あります。$n$ の値を求めなさい。（辺は，それをふくむ直線として考えます。）`,
          a: `$n=${n}$`,
          e: `【考え方】底面の 1 辺とねじれの位置にある辺の本数を $n$ で表し，${c} 本になる $n$ を求める。\n$n$ が奇数のとき：側面の辺 $n-2$ 本と，上の底面の辺のうち真上の辺以外の $n-1$ 本で $2n-3$ 本。\n$n$ が偶数のとき：上の底面に平行な辺がもう 1 本あるので $2n-4$ 本。\n${c} 本は${c % 2 ? '奇' : '偶'}数で，$2n-3$ は奇数，$2n-4$ は偶数だから，\n$n$ は${c % 2 ? '奇' : '偶'}数で $2n-${c % 2 ? 3 : 4}=${c}$\nこれを解いて $n=${n}$（${c % 2 ? '奇' : '偶'}数で，適する）\nよって $n=${n}$`,
          spec: { n, c },
        };
      }
      if (kind === 'both') {
        const n = r.pick([5, 7, 9, 11]), z = ngCount(n);   /* 偶数だと 2 つの答えが同じ本数になるので，奇数だけ */
        ck(z.lat, 2 * n - 4, '側面の辺');
        return {
          q: `${ngTx(n)}柱で，底面の 1 つの辺とねじれの位置にある辺の本数と，底面に垂直な 1 つの辺とねじれの位置にある辺の本数を，それぞれ求めなさい。（辺は，それをふくむ直線として考えます。）`,
          a: `底面の辺 ${z.base} 本，底面に垂直な辺 ${z.lat} 本`,
          e: `【考え方】底面の 1 辺 $\\ell$ と，底面に垂直な 1 つの辺 $m$ について，それぞれ数える。\n底面の辺 $\\ell$：${baseWhy(n, z.base)}\n底面に垂直な辺 $m$：上下の底面の辺のうち，$m$ の端を通らない辺が ${n - 2} 本ずつあり，\nどれもねじれの位置にあるから $${n - 2}\\times 2=${z.lat}$ 本\nよって 底面の辺 ${z.base} 本，底面に垂直な辺 ${z.lat} 本`,
          spec: { n, z },
        };
      }
      if (kind === 'pairs') {
        const n = r.int(3, 8), z = ngCount(n);
        ck(z.pairs, (2 * n * z.base + n * z.lat) / 2, '組の数');
        return {
          q: `${ngTx(n)}柱の辺から 2 本を選ぶとき，ねじれの位置にある 2 本の組は全部で何組ありますか。（辺は，それをふくむ直線として考えます。）`,
          a: `${z.pairs} 組`,
          e: `【考え方】1 本ずつについて，ねじれの位置にある辺の本数を求めて合計し，\n同じ組を 2 回数えているので 2 でわる。\n底面の辺は 1 本につき ${z.base} 本，底面に垂直な辺は 1 本につき ${z.lat} 本がねじれの位置にある。\n底面の辺は上下で ${2 * n} 本，底面に垂直な辺は ${n} 本だから\n$${2 * n}\\times ${z.base}+${n}\\times ${z.lat}=${2 * n * z.base + n * z.lat}$\nどの組も 2 回ずつ数えているから $${2 * n * z.base + n * z.lat}\\div 2=${z.pairs}$\nよって ${z.pairs} 組`,
          spec: { n, z },
        };
      }
      const n = r.int(4, 10), z = ngCount(n, true);
      ck(z.pairs, n * (n - 2), '角すいの組');
      return {
        q: `${ngTx(n)}すいの辺から 2 本を選ぶとき，ねじれの位置にある 2 本の組は全部で何組ありますか。（辺は，それをふくむ直線として考えます。）`,
        a: `${z.pairs} 組`,
        e: `【考え方】底面の辺どうしは同じ平面上，側面の辺どうしは頂点で交わるから，\nねじれの位置にあるのは「底面の辺」と「側面の辺」の組だけ。\n側面の辺は ${n} 本。その 1 本につき，その辺の端を通らない底面の辺が ${n - 2} 本ある。\n$${n}\\times ${n - 2}=${z.pairs}$\nよって ${z.pairs} 組`,
        spec: { n, z },
      };
    } });

  /* ---- 立方体から三角すいを切り取った立体で，ねじれの位置にある辺・平行な辺の本数 ---- */
  const CUBEV = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
  const CUBEF = ['ABCD', 'EFGH', 'ABFE', 'DCGH', 'ADHE', 'BCGF'];
  const nbr = (v) => Object.keys(CUBEV).filter((w) => { const d = sb(CUBEV[v], CUBEV[w]); return Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) === 1; }).sort();
  T({ id: 'kukan_x_exg_cube_cut', unit: 'kukan', sub: 'nyushi', level: 4, name: '立方体から三角すいを切り取った立体でねじれの位置にある辺・平行な辺', kw: '入試 立方体 切り取る 三角すい ねじれの位置 平行 辺 本数 面 見取図',
    instr: QI, grid: 1, sp: 26, pts: 6, aw: 75,
    gen(r) {
      const o = tryUntil(() => {
        /* 2 か所を切るのは，見取図が読みやすい組（向かい合うかど・手前の 2 か所）だけ */
        const cut = r.chance(0.5) ? [r.pick(['B', 'C', 'D', 'E', 'F', 'H'])] : r.pick([['B', 'H'], ['C', 'E'], ['D', 'F'], ['B', 'E']]);
        if (cut.length === 2 && nbr(cut[0]).includes(cut[1])) throw new Error('となり合うかど');
        const V = {}; Object.keys(CUBEV).filter((v) => !cut.includes(v)).forEach((v) => { V[v] = CUBEV[v].map((x) => x * 6); });
        /* 面：立方体の面の残り（頂点 3 つ以上）と，切り口の三角形 */
        const Fs = CUBEF.map((f) => f.split('').filter((v) => V[v]).join('')).filter((f) => f.length >= 3).concat(cut.map((v) => nbr(v).join('')));
        const S = mkSolid(V, Fs, '');
        S.fig = solidFig(S);
        return { cut, S };
      }, () => true, 800);
      const { cut, S } = o, R = S.rel;
      verifySolid(S);
      /* オイラーの多面体定理で，辺・面・頂点の数も確かめる */
      ck(Object.keys(S.V).length - S.E.length + S.F.length, 2, 'オイラー');
      const tet = cut.map((v) => `三角すい ${v}-${nbr(v).join('')}`).join(' と');
      const newE = S.E.filter((e) => !nbr(e[0]).includes(e[1]));
      const z = tryUntil(() => {
        const t = r.pick(['skew', 'skew', 'both', 'faceE']);
        if (t === 'faceE') {
          const Y = r.pick(cut.map((v) => nbr(v).join(''))), list = S.E.filter((g) => R.parF(g, Y));
          const tri = [[Y[0], Y[1]], [Y[1], Y[2]], [Y[0], Y[2]]].map((p) => eName(p[0], p[1])).filter((x) => S.E.includes(x));
          return { t, Y, list, q: `この立体の辺のうち，面 ${Y} に平行な辺をすべて答えなさい。`, a: `${ng(list)}`, e: `【考え方】辺が面に平行なのは，その辺が面の上になく，面の上のある直線と平行なとき。\n面 ${Y} は，かどを切り取ってできた三角形で，その辺は ${ng(tri)}。\nこれらのどれかと平行で，面 ${Y} の上にない辺をさがす。\nよって ${ng(list)}` };
        }
        const X = r.chance(0.75) ? r.pick(newE) : r.pick(S.E), sk = S.E.filter((g) => R.skew(X, g)), pa = S.E.filter((g) => R.par(X, g)), mt = S.E.filter((g) => R.meet(X, g));
        const note = R.farMeet(X).length ? '（辺は，それをふくむ直線として考えます。）' : '';
        const body = `【考え方】ねじれの位置は，平行でなく，交わらない 2 つの辺。平行な辺と交わる辺を調べて，のこりを数える。\n辺 ${X} と平行な辺は ${pa.length ? ng(pa) : 'ない'}。\n辺 ${X} と交わる辺は ${mt.length ? ng(mt) : 'ない'}${R.farMeet(X).length ? '（のばすと交わるものもふくむ）' : ''}。\n辺は全部で ${S.E.length} 本だから，ねじれの位置にあるのは $${S.E.length}-1-${pa.length}-${mt.length}=${sk.length}$ 本\nそれは ${ng(sk)}\n`;
        if (t === 'skew') return { t, X, list: sk, q: `この立体の辺のうち，辺 ${X} とねじれの位置にある辺は何本ありますか。${note}`, a: `${sk.length} 本（${ng(sk)}）`, e: body + `よって ${sk.length} 本` };
        return { t, X, list: sk.concat(pa), pa, sk, q: `この立体の辺のうち，辺 ${X} と平行な辺と，辺 ${X} とねじれの位置にある辺は，それぞれ何本ありますか。${note}`, a: `平行な辺 ${pa.length} 本（${pa.length ? ng(pa) : 'なし'}），ねじれの位置にある辺 ${sk.length} 本（${ng(sk)}）`, e: body + `よって 平行な辺 ${pa.length} 本，ねじれの位置にある辺 ${sk.length} 本` };
      }, (w) => w.list.length >= 1 && (w.t !== 'both' || w.pa.length >= 1), 400);
      return {
        q: `右の図は，1 辺 6 cm の立方体 ABCD-EFGH から，${tet} を切り取ってできた立体です。${z.q}`,
        a: z.a, e: z.e, fig: S.fig, spec: { cut, t: z.t, list: z.list },
      };
    } });
})();
