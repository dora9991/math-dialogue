/* ================================================================
   x_nzukei_menseki.js — 中学入試の図形：三角形・四角形の面積
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   どの問題も，図の座標（実際の長さ）から面積を計算し直して答えと照らす。
   ================================================================ */
(() => {
  'use strict';
  const { I, TH, num } = NZ;
  const U = 'nzukei', SUB = 'menseki';
  const ar = (p) => Math.abs(G2.area(p));
  const near = (x, y, m) => chkOk(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)), m);
  /* 小数第 2 位までの値 → 文字列 */
  const dec = (v) => { const k = Math.round(v * 100); chkOk(Math.abs(v * 100 - k) < 1e-6, '小数第2位まで'); return num(F(k, 100)); };
  const lab = (p, s, o) => DK.txt(p, s, Object.assign({ sz: 12 }, o || {}));
  const cen = (...ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const perim = (p) => p.reduce((s, q, i) => s + G2.dist(q, p[(i + 1) % p.length]), 0);
  /* ∠XPY の内側（二等分線の向き）に点の名前を置く */
  const ptIn = (P, n, X, Y, pd) => {
    const a = G2.deg(P, X); let d = G2.deg(P, Y) - a;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    return DK.pt(P, n, (a + d / 2 + 360) % 360, { pd: pd || 14 });
  };
  const mir = (on) => (p) => (on ? [-p[0], p[1]] : p);
  /* 凸多角形 clipP（反時計回り）で subj を切りとる */
  const clip = (subj, clipP) => {
    let out = subj;
    for (let i = 0; i < clipP.length; i++) {
      const a = clipP[i], b = clipP[(i + 1) % clipP.length];
      const ins = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9;
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) {
        const P = inp[j], Q = inp[(j + 1) % inp.length];
        if (ins(P)) out.push(P);
        if (ins(P) !== ins(Q)) out.push(G2.inter(P, Q, a, b));
      }
    }
    return out;
  };
  /* 図の大きさ：横長の図は幅で，縦長の図は高さで maxPx に収まる */
  const fit = (objs, px, mg) => exFit(objs, [], mg || 0.7, px || 165);
  const base = { unit: U, sub: SUB, instr: I, grid: 1, pts: 5 };
  const TT = (o) => T(Object.assign({}, base, o));

  /* ================= 標準（level 2） ================= */

  /* ---- 道のある長方形の土地（道を寄せる） ---- */
  TT({ id: 'nzukei_menseki_road', level: 2, name: '道のある長方形の土地（道を寄せる）', kw: '中学入試 面積 道 寄せる 平行四辺形 長方形 土地', sp: 30,
    gen(r) {
      const v = r.pick(['cross', 'slant', 'road']);
      const { W, H, d1, d2 } = tryUntil(() => ({ W: r.int(16, 32), H: r.int(10, 22), d1: r.int(1, 4), d2: r.int(1, 4) }),
        (z) => z.W / z.H >= 1.25 && z.W / z.H <= 2 && z.d1 * 6 <= z.H && z.d2 * 6 <= z.W && z.d1 + z.d2 >= 3);
      const y0 = H * (0.35 + 0.15 * r());
      const x0 = W * (0.3 + 0.15 * r());
      const s = v === 'cross' ? 0 : (r.chance(0.5) ? 1 : -1) * W * (0.13 + 0.07 * r());
      const xl = (y) => x0 + (s * y) / H;
      const band = (ya, yb) => [[[0, ya], [xl(ya), ya], [xl(yb), yb], [0, yb]], [[xl(ya) + d2, ya], [W, ya], [W, yb], [xl(yb) + d2, yb]]];
      const pieces = band(0, y0).concat(band(y0 + d1, H));
      const field = pieces.reduce((t, p) => t + ar(p), 0);
      const fA = (W - d2) * (H - d1), rA = W * H - fA;
      near(field, fA, 'road field');
      near(W * H - field, rA, 'road road');
      const rect = [[0, 0], [W, 0], [W, H], [0, H]];
      const objs = v === 'road'
        ? [DK.poly(rect, [], 'gray')].concat(pieces.map((p) => DK.poly(p, [], 'white')))
        : pieces.map((p) => DK.poly(p, [], 'gray')).concat([DK.poly(rect, [], 'none')]);
      objs.push(DK.dim([0, 0], [W, 0], `${W} m`), DK.dim([0, H], [0, 0], `${H} m`), DK.dim([W, y0], [W, y0 + d1], `${d1} m`, 0.6),
        DK.dim([xl(H) + d2, H], [xl(H), H], `${d2} m`, 0.6));
      const lead = `右の図のように，縦 ${H} m，横 ${W} m の長方形の土地に，はば ${d1} m の横の道と`;
      const q = v === 'cross'
        ? `${lead}，はば ${d2} m のたての道が垂直に交わるようにつくられています。色のついた部分の面積を求めなさい。`
        : `${lead}，ななめの道がつくられています。ななめの道は平行四辺形の形で，土地の横の辺にそってはかったはばは ${d2} m です。${v === 'road' ? '色のついた道の部分の面積を求めなさい。' : '色のついた部分の面積を求めなさい。'}`;
      const L = ['【考え方】道を土地のはしに寄せても，残りの部分の面積は変わらない。'];
      if (v === 'cross') L.push('たての道を右のはしに，横の道を上のはしに寄せると，残りの 4 つの部分は 1 つの長方形にまとまる。');
      else L.push(`ななめの道の横のはばはどこでも ${d2} m だから，道を右のはしに寄せると，道の左右の部分はななめの辺でぴったり合わさる。横の道も上のはしに寄せると，残りは 1 つの長方形にまとまる。`);
      L.push(`その長方形は，縦 $${H}-${d1}=${H - d1}$（m），横 $${W}-${d2}=${W - d2}$（m）`);
      if (v === 'road') {
        L.push(`残りの部分は $${H - d1}\\times ${W - d2}=${fA}$（m²）`);
        L.push(`道の面積 ＝ 土地全体 − 残りの部分 だから\n$${H}\\times ${W}-${fA}=${rA}$（m²）`);
        L.push('【注意】2 本の道を別々に計算してたすと，交わったところを 2 回数えてしまう。');
      } else L.push(`よって $${H - d1}\\times ${W - d2}=${fA}$（m²）`);
      return { q, a: `$${v === 'road' ? rA : fA}$ m²`, e: L.join('\n'), fig: fit(objs, 155) };
    } });

  /* ---- 階段の形のまわりの長さと面積 ---- */
  TT({ id: 'nzukei_menseki_stairs', level: 2, name: '階段の形のまわりの長さと面積', kw: '中学入試 面積 まわりの長さ 階段 移す 長方形 ピラミッド', sp: 30,
    gen(r) {
      const v = r.pick(['stair', 'stair', 'pyr']);
      if (v === 'stair') {
        const { n, t, u } = tryUntil(() => ({ n: r.int(3, 5), t: r.int(2, 5), u: r.int(2, 5) }), (z) => z.n * z.t <= 20 && z.n * z.u <= 20 && z.n * z.t >= 10 && z.n * z.u >= 9 && z.t * z.n / (z.u * z.n) >= 0.6 && z.t / z.u <= 1.8);
        const W = n * t, H = n * u, pts = [[0, 0], [W, 0]];
        for (let k = 1; k <= n; k++) { const x = W - (k - 1) * t; pts.push([x, k * u], [x - t, k * u]); }
        const P = 2 * (W + H), Ar = (t * u * n * (n + 1)) / 2;
        near(perim(pts), P, 'stair perim'); near(ar(pts), Ar, 'stair area');
        const objs = [DK.poly(pts, [], 'gray'), DK.dim([0, 0], [W, 0], `${W} cm`), DK.dim([0, H], [0, 0], `${H} cm`)];
        const sum = Array.from({ length: n }, (_, i) => i + 1).join('+');
        return { q: `右の図は，横の長さがすべて等しく，たての長さもすべて等しい ${n} 段の階段の形をした図形です。いちばん下の横の長さは ${W} cm，左のたての長さは ${H} cm です。この図形のまわりの長さと面積を求めなさい。`,
          a: `まわりの長さ ${P} cm，面積 ${Ar} cm²`,
          e: `【考え方】まわりの長さは，階段のでこぼこの線を外側へ移して長方形のまわりと考える。面積は，たての細長い長方形に分けてたす。\n階段の横の線を上へ，たての線を右へ移すと，横 ${W} cm，たて ${H} cm の長方形のまわりになるから\nまわりの長さは $(${W}+${H})\\times 2=${P}$（cm）\n1 段の横は $${W}\\div ${n}=${t}$（cm），たては $${H}\\div ${n}=${u}$（cm）\nたての長方形に分けると，高さは右から 1 段分，2 段分，…，${n} 段分だから\n面積は $${t}\\times ${u}\\times(${sum})=${Ar}$（cm²）`,
          fig: fit(objs, 140) };
      }
      const { n, h, s, Tp } = tryUntil(() => ({ n: r.int(3, 4), h: r.int(2, 4), s: r.int(1, 3), Tp: r.int(2, 6) }), (z) => z.Tp + 2 * z.s * (z.n - 1) <= 20 && z.Tp + 2 * z.s * (z.n - 1) >= 1.3 * z.n * z.h);
      const W = Tp + 2 * s * (n - 1), pts = [[0, 0], [W, 0]];
      for (let k = 1; k <= n; k++) { const x = W - (k - 1) * s; pts.push([x, k * h]); if (k < n) pts.push([x - s, k * h]); }
      for (let k = n; k >= 1; k--) { const x = (k - 1) * s; pts.push([x, k * h]); if (k > 1) pts.push([x, (k - 1) * h]); }
      const ws = Array.from({ length: n }, (_, i) => W - 2 * s * i), P = 2 * W + 2 * n * h, Ar = h * ws.reduce((a, b) => a + b, 0);
      near(perim(pts), P, 'pyr perim'); near(ar(pts), Ar, 'pyr area');
      const objs = [DK.poly(pts, [], 'gray'), DK.dim([0, 0], [W, 0], `${W} cm`), DK.dim([W, 0], [W, h], `${h} cm`, 0.6), DK.dim([W, h], [W - s, h], '', 0.6), lab([W + 1.9, h + 0.9], `${s} cm`, { sz: 12 })];
      for (let k = 1; k < n; k++) objs.push(TH([k * s, k * h], [W - k * s, k * h], { w: 0.8 }));
      return { q: `右の図は，たての長さがすべて ${h} cm の長方形を ${n} 段に積み重ねた形です。どの段も，すぐ上の段より左右に ${s} cm ずつ長く，いちばん下の段の横の長さは ${W} cm です。この図形のまわりの長さと面積を求めなさい。`,
        a: `まわりの長さ ${P} cm，面積 ${Ar} cm²`,
        e: `【考え方】まわりの長さは，でこぼこの線を移して長方形のまわりと考える。面積は段ごとに分けてたす。\n横の線を上下に移すと，横の線の長さの合計は いちばん下の段の横 ${W} cm の 2 つ分。たての線は ${h} cm が左右に ${n} 本ずつ。\nまわりの長さは $${W}\\times 2+${h}\\times ${2 * n}=${P}$（cm）\n各段の横の長さは，下から ${ws.map((w) => w + ' cm').join('，')}\n面積は $${h}\\times(${ws.join('+')})=${Ar}$（cm²）`,
        fig: fit(objs) };
    } });

  /* ---- 方眼の中の傾いた正方形・三角形・四角形（まわりからひく） ---- */
  TT({ id: 'nzukei_menseki_lattice', level: 2, name: '方眼の中のかたむいた図形（まわりからひく）', kw: '中学入試 面積 方眼 格子 かたむいた正方形 かこむ 全体からひく', sp: 28,
    gen(r) {
      const v = r.pick(['sq', 'sq', 'tri', 'quad']);
      let pts, m, n, tris, nm;
      if (v === 'sq') {
        const [a, b] = tryUntil(() => [r.int(1, 4), r.int(1, 4)], (z) => z[0] !== z[1] && z[0] + z[1] >= 4);
        m = n = a + b; pts = [[a, 0], [a + b, a], [b, a + b], [0, b]]; nm = '正方形';
        tris = [[a, b], [a, b], [a, b], [a, b]];
      } else if (v === 'tri') {
        const o = tryUntil(() => ({ m: r.int(4, 6), n: r.int(4, 6), p: r.int(1, 5), q: r.int(1, 5), f: r.chance(0.5) }), (z) => z.p < z.n && z.q < z.m);
        m = o.m; n = o.n; nm = '三角形';
        pts = [[0, o.p], [o.q, 0], [m, n]];
        tris = [[o.p, o.q], [m - o.q, n], [m, n - o.p]];
        if (o.f) pts = pts.map((p) => [m - p[0], p[1]]);
      } else {
        const o = tryUntil(() => ({ m: r.int(4, 6), n: r.int(4, 6), s1: r.int(1, 5), s2: r.int(1, 5), s3: r.int(1, 5), s4: r.int(1, 5) }),
          (z) => z.s1 < z.m && z.s3 < z.m && z.s2 < z.n && z.s4 < z.n && (z.s1 !== z.s3 || z.s2 !== z.s4));
        m = o.m; n = o.n; nm = '四角形';
        pts = [[o.s1, 0], [m, o.s2], [o.s3, n], [0, o.s4]];
        tris = [[o.s1, o.s4], [m - o.s1, o.s2], [m - o.s3, n - o.s2], [o.s3, n - o.s4]];
      }
      const tsum = tris.reduce((s, t) => s + t[0] * t[1], 0) / 2, Ar = m * n - tsum;
      near(ar(pts), Ar, 'lattice');
      chkOk(Ar >= 3, 'lattice small');
      const G = Math.max(m, n) + 2, u = Math.round(128 / G);
      const ox = 1 + Math.floor((G - 2 - m) / 2), oy = 1 + Math.floor((G - 2 - n) / 2);
      const fig = DK.fig(G, G, u, [DK.poly(pts.map((p) => [p[0] + ox, p[1] + oy]), [], 'gray', { w: 1.8 })], { grid: true });
      const surround = m === n ? `1 辺 ${m} cm の正方形` : `たて ${n} cm，横 ${m} cm の長方形`;
      const L = [`【考え方】方眼の線にそった${m === n ? '正方形' : '長方形'}で${nm}をかこみ，まわりの直角三角形をひく。`,
        `色のついた${nm}をかこむのは ${surround}で，面積は $${n}\\times ${m}=${m * n}$（cm²）`];
      if (v === 'sq') L.push(`まわりの 4 つの直角三角形は合同で，1 つは $${tris[0][0]}\\times ${tris[0][1]}\\div 2=${dec(tris[0][0] * tris[0][1] / 2)}$（cm²）`,
        `よって $${m * n}-${dec(tris[0][0] * tris[0][1] / 2)}\\times 4=${dec(Ar)}$（cm²）`);
      else L.push(`まわりの ${tris.length} つの直角三角形の面積の和は\n$(${tris.map((t) => `${t[0]}\\times ${t[1]}`).join('+')})\\div 2=${dec(tsum)}$（cm²）`, `よって $${m * n}-${dec(tsum)}=${dec(Ar)}$（cm²）`);
      return { q: `右の図の方眼は，1 目もりが 1 cm です。色のついた${nm}の面積を求めなさい。`, a: `$${dec(Ar)}$ cm²`, e: L.join('\n'), fig };
    } });

  /* ---- 長方形の中の三角形・四角形（全体からまわりの直角三角形をひく） ---- */
  TT({ id: 'nzukei_menseki_rect_tri', level: 2, name: '長方形の中の三角形・四角形（全体からひく）', kw: '中学入試 面積 長方形 直角三角形 全体からひく', sp: 30,
    gen(r) {
      const v = r.pick(['def', 'def', 'quad']);
      const [W, H] = tryUntil(() => [r.int(8, 15), r.int(6, 11)], (z) => z[0] !== z[1]);
      const A = [0, H], B = [0, 0], C = [W, 0], D = [W, H];
      const objs = [];
      let q, tris, shape, nmT, Ar;
      if (v === 'def') {
        const e1 = r.int(2, H - 2), f1 = r.int(2, W - 2);
        const E = [0, H - e1], Fp = [f1, 0];
        shape = [D, E, Fp];
        tris = [['AED', W, e1], ['EBF', H - e1, f1], ['FCD', W - f1, H]];
        objs.push(DK.poly(shape, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), ptIn(E, 'E', A, D), ptIn(Fp, 'F', B, E),
          DK.dim(A, E, `${e1} cm`, 0.6), DK.dim(E, B, `${H - e1} cm`, 0.6), DK.dim(B, Fp, `${f1} cm`, 0.6), DK.dim(Fp, C, `${W - f1} cm`, 0.6));
        q = `右の図のように，長方形 ABCD の辺 AB 上に点 E，辺 BC 上に点 F があり，AE＝${e1} cm，EB＝${H - e1} cm，BF＝${f1} cm，FC＝${W - f1} cm です。色のついた三角形 DEF の面積を求めなさい。`;
        nmT = '3 つ';
      } else {
        const o = tryUntil(() => ({ e: r.int(1, H - 1), f: r.int(1, W - 1), g: r.int(1, H - 1), k: r.int(1, W - 1) }),
          (z) => Math.min(z.e, H - z.e, z.g, H - z.g) >= 2 && Math.min(z.f, W - z.f, z.k, W - z.k) >= 2 && (z.e !== z.g || z.f !== z.k));
        const E = [0, H - o.e], Fp = [o.f, 0], G = [W, o.g], K = [W - o.k, H];
        shape = [E, Fp, G, K];
        tris = [['AEH', W - o.k, o.e], ['EBF', H - o.e, o.f], ['FCG', W - o.f, o.g], ['GDH', H - o.g, o.k]];
        objs.push(DK.poly(shape, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), ptIn(E, 'E', A, K), ptIn(Fp, 'F', B, E), ptIn(G, 'G', C, Fp), ptIn(K, 'H', D, G),
          DK.dim(A, E, `${o.e} cm`, 0.6), DK.dim(E, B, `${H - o.e} cm`, 0.6), DK.dim(B, Fp, `${o.f} cm`, 0.6), DK.dim(Fp, C, `${W - o.f} cm`, 0.6),
          DK.dim(C, G, `${o.g} cm`, 0.6), DK.dim(G, D, `${H - o.g} cm`, 0.6), DK.dim(D, K, `${o.k} cm`, 0.6), DK.dim(K, A, `${W - o.k} cm`, 0.6));
        q = `右の図のように，長方形 ABCD の辺 AB，BC，CD，DA 上にそれぞれ点 E，F，G，H があり，AE＝${o.e} cm，EB＝${H - o.e} cm，BF＝${o.f} cm，FC＝${W - o.f} cm，CG＝${o.g} cm，GD＝${H - o.g} cm，DH＝${o.k} cm，HA＝${W - o.k} cm です。色のついた四角形 EFGH の面積を求めなさい。`;
        nmT = '4 つ';
      }
      const tsum = tris.reduce((s, t) => s + t[1] * t[2], 0) / 2;
      Ar = W * H - tsum;
      near(ar(shape), Ar, 'rect_tri');
      chkOk(Ar >= W * H / 5, 'rect_tri small');
      const nmS = v === 'def' ? '三角形 DEF' : '四角形 EFGH';
      return { q, a: `$${dec(Ar)}$ cm²`,
        e: `【考え方】長方形全体から，まわりの ${nmT}の直角三角形をひく。\n長方形 ABCD は，たて AB＝${H} cm，横 BC＝${W} cm だから $${H}\\times ${W}=${W * H}$（cm²）\n${tris.map((t) => '△' + t[0]).join('，')} の面積の和は\n$(${tris.map((t) => `${t[1]}\\times ${t[2]}`).join('+')})\\div 2=${dec(tsum)}$（cm²）\n${nmS} は $${W * H}-${dec(tsum)}=${dec(Ar)}$（cm²）`,
        fig: fit(objs, 155) };
    } });

  /* ---- 長方形の中の 1 点と 4 つの三角形 ---- */
  TT({ id: 'nzukei_menseki_rect_pt', level: 2, name: '長方形の中の 1 点と 4 つの三角形', kw: '中学入試 面積 長方形 内部の点 向かい合う三角形 半分', sp: 28,
    gen(r) {
      const v = r.pick(['three', 'three', 'half']);
      const [W, H] = tryUntil(() => [2 * r.int(5, 9), 2 * r.int(4, 7)], (z) => z[0] > z[1]);
      const x = r.int(Math.ceil(0.32 * W), Math.floor(0.68 * W)), y = r.int(Math.ceil(0.32 * H), Math.floor(0.68 * H));
      const A = [0, H], B = [0, 0], C = [W, 0], D = [W, H], P = [x, y];
      /* 4 つの三角形：PAB（左）・PBC（下）・PCD（右）・PDA（上） */
      const T4 = [{ n: 'PAB', p: [P, A, B], s: (H * x) / 2 }, { n: 'PBC', p: [P, B, C], s: (W * y) / 2 }, { n: 'PCD', p: [P, C, D], s: (H * (W - x)) / 2 }, { n: 'PDA', p: [P, D, A], s: (W * (H - y)) / 2 }];
      T4.forEach((t) => near(ar(t.p), t.s, 'rect_pt ' + t.n));
      const objs = [];
      if (v === 'half') {
        const k = r.int(0, 1), t1 = T4[k], t2 = T4[k + 2];
        objs.push(DK.poly(t1.p, [], 'gray'), DK.poly(t2.p, [], 'gray'));
        objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(P, A), TH(P, B), TH(P, C), TH(P, D), ptIn(P, 'P', T4[k + 1].p[1], T4[k + 1].p[2], 12),
          DK.dim(B, C, `${W} cm`), DK.dim(A, B, `${H} cm`));
        const ans = (W * H) / 2;
        near(ar(t1.p) + ar(t2.p), ans, 'rect_pt half');
        const [b1, b2, hh, hn] = k === 0 ? ['AB', 'CD', W, 'BC'] : ['BC', 'DA', H, 'AB'];
        return { q: `右の図のように，たて ${H} cm，横 ${W} cm の長方形 ABCD の内部に点 P があり，P と 4 つの頂点を結びます。色のついた 2 つの三角形 ${t1.n} と ${t2.n} の面積の和を求めなさい。`,
          a: `$${ans}$ cm²`,
          e: `【考え方】向かい合う 2 辺を底辺とみると，2 つの三角形の高さの和は長方形の辺の長さになる。\n△${t1.n} と △${t2.n} は，底辺 ${b1}，${b2} の長さが等しく（${k === 0 ? H : W} cm），高さの和は ${hn}＝${hh} cm\nだから面積の和は $${k === 0 ? H : W}\\times ${hh}\\div 2=${ans}$（cm²）\nつまり，点 P がどこにあっても長方形の半分になる。`,
          fig: fit(objs) };
      }
      const k = r.int(0, 3), X = T4[k], Xo = T4[(k + 2) % 4], Y1 = T4[(k + 1) % 4], Y2 = T4[(k + 3) % 4];
      const ans = Y1.s + Y2.s - Xo.s;
      near(ans, X.s, 'rect_pt three');
      chkOk(T4.every((t) => t.s >= W * H / 12), 'rect_pt thin');
      objs.push(DK.poly(X.p, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(P, A), TH(P, B), TH(P, C), TH(P, D), ptIn(P, 'P', X.p[1], X.p[2], 12));
      T4.forEach((t) => { if (t !== X) objs.push(lab(cen(...t.p), `${t.s} cm²`, { sz: 11 })); });
      const given = T4.filter((t) => t !== X);
      return { q: `右の図のように，長方形 ABCD の内部に点 P があり，P と 4 つの頂点を結びます。三角形 ${given.map((t) => t.n).join('，')} の面積はそれぞれ ${given.map((t) => t.s + ' cm²').join('，')} です。色のついた三角形 ${X.n} の面積を求めなさい。`,
        a: `$${ans}$ cm²`,
        e: `【考え方】向かい合う 2 つの三角形の面積の和は，どちらの組も長方形の半分で等しい。\n△${X.n} と △${Xo.n} は向かい合う辺を底辺とし，高さの和が長方形の辺の長さになるから，面積の和は長方形の半分。△${Y1.n} と △${Y2.n} の和も長方形の半分。\nよって △${X.n}＋△${Xo.n}＝△${Y1.n}＋△${Y2.n}\n$${Xo.s}+△${X.n}=${Y1.s}+${Y2.s}=${Y1.s + Y2.s}$\n△${X.n}＝$${Y1.s + Y2.s}-${Xo.s}=${ans}$（cm²）`,
        fig: fit(objs) };
    } });

  /* ================= 応用（level 3） ================= */

  /* ---- 2 つの正方形を並べた図（等積変形） ---- */
  TT({ id: 'nzukei_menseki_sq2', level: 3, name: '2 つの正方形を並べた図の三角形（等積変形）', kw: '中学入試 面積 等積変形 正方形 対角線 平行 2つの正方形', sp: 30,
    gen(r) {
      const v = r.pick(['bdf', 'aeg']);
      const [a, b] = tryUntil(() => [r.int(4, 13), r.int(4, 13)], (z) => Math.abs(z[0] - z[1]) >= 2 && Math.max(...z) / Math.min(...z) <= 2.2 && (v === 'bdf' || z[1] < z[0]));
      const A = [0, a], B = [0, 0], C = [a, 0], D = [a, a], E = [a + b, 0], Fp = [a + b, b], G = [a, b];
      const tri = v === 'bdf' ? [B, D, Fp] : [A, E, G];
      const ans = v === 'bdf' ? (a * a) / 2 : (b * b) / 2;
      near(ar(tri), ans, 'sq2');
      const objs = [DK.poly(tri, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', ''], 'none'), DK.poly([C, E, Fp, G], ['', 'E', 'F', ''], 'none'), DK.pt(G, 'G', 'ne'), DK.pt(D, 'D', b > a ? 'nw' : 'ne'),
        DK.dim(A, B, `${a} cm`), DK.dim(E, Fp, `${b} cm`)];
      if (v === 'bdf') objs.push(DK.ans(TH(C, Fp, { dash: true })));
      else objs.push(DK.ans(TH(A, C, { dash: true })));
      const nmT = v === 'bdf' ? 'BDF' : 'AEG';
      const e = v === 'bdf'
        ? `【考え方】平行線を使って，面積を変えずに三角形の頂点を動かす（等積変形）。\n対角線 BD と対角線 CF は，どちらも辺 BE と 45° の角をつくるから平行。\n△DBF と △DBC は底辺 BD が共通で，頂点 F，C が BD に平行な直線 CF 上にあるから，高さが等しい。\nよって △DBF＝△DBC＝正方形 ABCD の半分\n$${a}\\times ${a}\\div 2=${dec(ans)}$（cm²）\n（正方形 CEFG の大きさには関係しない）`
        : `【考え方】平行線を使って，面積を変えずに三角形の頂点を動かす（等積変形）。\n対角線 AC と対角線 GE は，どちらも辺 BE と 45° の角をつくるから平行。\n△AEG と △CEG は底辺 GE が共通で，頂点 A，C が GE に平行な直線 AC 上にあるから，高さが等しい。\nよって △AEG＝△CEG＝正方形 CEFG の半分\n$${b}\\times ${b}\\div 2=${dec(ans)}$（cm²）\n（正方形 ABCD の大きさには関係しない）`;
      return { q: `右の図のように，1 辺 ${a} cm の正方形 ABCD と 1 辺 ${b} cm の正方形 CEFG が，辺 BC と辺 CE が一直線になるように並んでいます。色のついた三角形 ${nmT} の面積を求めなさい。`,
        a: `$${dec(ans)}$ cm²`, e, fig: fit(objs) };
    } });

  /* ---- 30°・150° の角をもつ三角形（高さは辺の半分） ---- */
  TT({ id: 'nzukei_menseki_deg30', level: 3, name: '30°（150°）の角をもつ三角形の面積', kw: '中学入試 面積 30° 150° 75° 15° 二等辺三角形 正三角形の半分 高さ', sp: 30,
    gen(r) {
      const v = r.pick(['iso30', 'iso75', 'iso150', 'iso15', 'gen30', 'gen150']);
      const obt = v === 'iso150' || v === 'iso15' || v === 'gen150';
      let b, c;
      if (v[0] === 'i') { b = c = 2 * r.int(3, 9); }
      else [b, c] = tryUntil(() => [r.int(5, 16), 2 * r.int(3, 8)], (z) => z[0] !== z[1] && (obt || z[1] * 0.87 < z[0] - 1.5) && Math.max(...z) / Math.min(...z) <= 2.2);
      const th = obt ? 150 : 30, f = mir(r.chance(0.5));
      const A0 = [0, 0], B0 = [b, 0], C0 = G2.mul(G2.dir(th), c), H0 = [C0[0], 0];
      const [A, B, C, Hh] = [A0, B0, C0, H0].map(f);
      const ans = (b * c) / 4;
      near(ar([A, B, C]), ans, 'deg30');
      near(G2.dist(C, Hh), c / 2, 'deg30 h');
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none')];
      if (v[0] === 'i') objs.push(DK.seg(A, B, { mk: 't1' }), DK.seg(A, C, { mk: 't1' }));
      if (v === 'iso75' || v === 'iso15') objs.push(DK.ang(B, A, C, v === 'iso75' ? '75°' : '15°', { r: v === 'iso75' ? 1.2 : 2.6 }));
      else if (obt) {
        /* 150° の文字は，角の二等分線の上で，辺 BC の外がわ（赤い補助線 A–H から遠い側）に置く */
        const r150 = Math.max(1.4, b * 0.13);
        const bis = G2.dir(th / 2), dl = (p) => ((B0[0] - p[0]) * (C0[1] - p[1]) - (B0[1] - p[1]) * (C0[0] - p[0])) / G2.dist(B0, C0);
        let dd = r150 + 0.8;
        while (dl(G2.mul(bis, dd)) > -1.3 && dd < 40) dd += 0.2;
        objs.push(DK.ang(A, B, C, '', { r: r150 }), lab(f(G2.mul(bis, dd)), `${th}°`, { sz: 14 }));
      } else objs.push(DK.ang(A, B, C, `${th}°`, { r: 2.2 }));
      objs.push(DK.dimAway(A, B, `${b} cm`, C));
      if (v[0] === 'g') objs.push(DK.dimAway(A, C, `${c} cm`, B, obt ? 0.3 * c + 1.2 : 0.9));
      objs.push(DK.ans(TH(C, Hh, { dash: true })), DK.ans(DK.ra(Hh, C, obt ? A : B)), DK.ans(DK.pt(Hh, 'H', 's')));
      if (obt) objs.push(DK.ans(TH(A, Hh, { dash: true })));
      const cond = { iso30: `AB＝AC＝${b} cm，∠BAC＝30° の二等辺三角形`, iso75: `AB＝AC＝${b} cm，∠ABC＝75° の二等辺三角形`, iso150: `AB＝AC＝${b} cm，∠BAC＝150° の二等辺三角形`,
        iso15: `AB＝AC＝${b} cm，∠ABC＝15° の二等辺三角形`, gen30: `AB＝${b} cm，AC＝${c} cm，∠BAC＝30° の三角形`, gen150: `AB＝${b} cm，AC＝${c} cm，∠BAC＝150° の三角形` }[v];
      const L = ['【考え方】30° の角をもつ直角三角形は正三角形を半分にした形で，いちばん短い辺は斜辺の半分になる。これを使って高さを求める。'];
      if (v === 'iso75') L.push('∠BAC＝$180°-75°\\times 2=30°$');
      if (v === 'iso15') L.push('∠BAC＝$180°-15°\\times 2=150°$');
      if (obt) L.push('頂点 C から，辺 BA を A の方へのばした直線に垂線 CH をひく。∠CAH＝$180°-150°=30°$');
      else L.push('頂点 C から辺 AB に垂線 CH をひく。');
      L.push(`△ACH は 30°，60°，90° の直角三角形（正三角形の半分）だから\nCH＝AC÷2＝$${c}\\div 2=${dec(c / 2)}$（cm）`);
      L.push(`△ABC は，底辺 AB＝${b} cm，高さ CH だから\n$${b}\\times ${dec(c / 2)}\\div 2=${dec(ans)}$（cm²）`);
      return { q: `右の図の三角形 ABC は，${cond}です。三角形 ABC の面積を求めなさい。`, a: `$${dec(ans)}$ cm²`, e: L.join('\n'), fig: fit(objs) };
    } });

  /* ---- 直角二等辺三角形と正方形（対角線×対角線÷2，辺を 3 等分） ---- */
  TT({ id: 'nzukei_menseki_rie', level: 3, name: '直角二等辺三角形にぴったり入る正方形', kw: '中学入試 面積 直角二等辺三角形 正方形 対角線 ひし形 3等分', sp: 30,
    gen(r) {
      const v = r.pick(['hyp', 'hypd', 'corner']);
      const L = v === 'hypd' ? 6 * r.int(2, 5) : v === 'hyp' ? 3 * r.int(3, 9) : 2 * r.int(3, 10);
      const B = [0, 0], C = [L, 0], A = [L / 2, L / 2];
      const tri = DK.poly([A, B, C], ['A', 'B', 'C'], 'none');
      const objs = [];
      if (v === 'corner') {
        const P = G2.mid(A, B), M = [L / 2, 0], Q = G2.mid(A, C), sq = [A, P, M, Q];
        const ans = (L * L) / 8;
        near(ar(sq), ans, 'rie corner');
        objs.push(DK.poly(sq, [], 'gray'), tri, DK.pt(P, 'P', 'nw'), DK.pt(Q, 'Q', 'ne'), DK.pt(M, 'M', 's'), DK.ra(A, B, C), DK.seg(A, B, { mk: 't1' }), DK.seg(A, C, { mk: 't1' }),
          DK.dim(B, C, `${L} cm`, 1.1), DK.ans(TH(A, M, { dash: true })), DK.ans(TH(P, Q, { dash: true })));
        return { q: `右の図のように，AB＝AC，∠BAC＝90° の直角二等辺三角形 ABC の中に，正方形 APMQ がぴったり入っています。点 P，Q は辺 AB，AC 上，点 M は辺 BC の真ん中の点で，BC＝${L} cm です。色のついた正方形 APMQ の面積を求めなさい。`,
          a: `$${dec(ans)}$ cm²`,
          e: `【考え方】正方形はひし形の仲間だから，面積は 対角線×対角線÷2 で求められる。\nA と M を結ぶ。△ABM は ∠B＝45°，∠AMB＝90° の直角二等辺三角形だから\nAM＝BM＝$${L}\\div 2=${dec(L / 2)}$（cm）\n正方形の 2 本の対角線は長さが等しいから PQ＝AM＝${dec(L / 2)} cm\n面積は $${dec(L / 2)}\\times ${dec(L / 2)}\\div 2=${dec(ans)}$（cm²）`,
          fig: fit(objs) };
      }
      const s = L / 3, P = [s, 0], Q = [2 * s, 0], R = [2 * s, s], S = [s, s], sq = [P, Q, R, S];
      near(ar(sq), s * s, 'rie hyp');
      const triA = (L * L) / 4, ans = v === 'hyp' ? s * s : triA - s * s;
      near(ar([A, B, C]) - (v === 'hyp' ? ar([A, B, C]) - s * s : s * s), ans, 'rie hypd');
      if (v === 'hyp') objs.push(DK.poly(sq, [], 'gray'), tri);
      else objs.push(DK.poly([A, B, C], [], 'gray'), DK.poly(sq, [], 'white'), tri);
      objs.push(DK.poly(sq, ['P', 'Q', 'R', 'S'], 'none'), DK.ra(A, B, C), DK.seg(A, B, { mk: 't1' }), DK.seg(A, C, { mk: 't1' }), DK.dim(B, C, `${L} cm`, 1.1));
      const head = `右の図のように，AB＝AC，∠BAC＝90° の直角二等辺三角形 ABC の中に，正方形 PQRS がぴったり入っています。辺 PQ は辺 BC 上，点 S は辺 AB 上，点 R は辺 AC 上にあり，BC＝${L} cm です。`;
      const st = `【考え方】直角二等辺三角形の 45° の角に目をつけて，正方形の 1 辺の長さを求める。\n∠B＝45°，∠SPB＝90° だから △SBP は直角二等辺三角形で BP＝SP。同じように QC＝RQ\nだから BP＝PQ＝QC で，正方形の 1 辺は $${L}\\div 3=${dec(s)}$（cm）`;
      if (v === 'hyp') return { q: head + '正方形 PQRS の面積を求めなさい。', a: `$${dec(ans)}$ cm²`,
        e: `${st}\n正方形 PQRS は $${dec(s)}\\times ${dec(s)}=${dec(ans)}$（cm²）`, fig: fit(objs) };
      return { q: head + '色のついた部分の面積を求めなさい。', a: `$${dec(ans)}$ cm²`,
        e: `${st}\n正方形 PQRS は $${dec(s)}\\times ${dec(s)}=${dec(s * s)}$（cm²）\n△ABC は，底辺 BC＝${L} cm，高さ（A から BC までの長さ）が BC の半分の ${dec(L / 2)} cm だから $${L}\\times ${dec(L / 2)}\\div 2=${dec(triA)}$（cm²）\n色のついた部分は $${dec(triA)}-${dec(s * s)}=${dec(ans)}$（cm²）`,
        fig: fit(objs) };
    } });

  /* ---- 台形：面積を分ける点・対角線で分ける（長さを逆算） ---- */
  TT({ id: 'nzukei_menseki_trap', level: 3, name: '台形を分ける線（面積から長さを逆算）', kw: '中学入試 面積 台形 2等分 面積の比 対角線 逆算 上底 下底', sp: 30,
    gen(r) {
      const v = r.pick(['half', 'ratio', 'diag']);
      const o = tryUntil(() => {
        const b = r.int(8, 16), a = r.int(3, b - 3), h = 2 * r.int(2, 5), mn = r.pick([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5]]);
        return { a, b, h, m: mn[0], n: mn[1] };
      }, (z) => {
        if (z.h > 0.8 * z.b || z.h < 0.35 * z.b) return false;
        if (v === 'half') return (z.a + z.b) % 2 === 0;
        if (v === 'ratio') { const be = ((z.a + z.b) * z.m) / (z.m + z.n); return Number.isInteger(be) && be < z.b - 1 && be >= 0.25 * z.b && z.m * 2 !== z.m + z.n; }
        return true;
      });
      const { a, b, h, m, n } = o;
      const p = (b - a) * (0.25 + 0.5 * r());
      const B = [0, 0], C = [b, 0], A = [p, h], D = [p + a, h];
      const objs = [];
      const trapA = ((a + b) * h) / 2;
      near(ar([A, B, C, D]), trapA, 'trap');
      if (v === 'diag') {
        const S = trapA, Tt = (b * h) / 2;
        near(ar([A, B, C]), Tt, 'trap diag');
        near(G2.dist(A, D), (b * (S - Tt)) / Tt, 'trap AD');
        objs.push(DK.poly([A, B, C], [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), DK.dim(B, C, `${b} cm`));
        return { q: `右の図の四角形 ABCD は AD と BC が平行な台形で，面積は ${S} cm² です。対角線 AC で分けた色のついた三角形 ABC の面積は ${Tt} cm²，BC＝${b} cm です。AD の長さを求めなさい。`,
          a: `$${a}$ cm`,
          e: `【考え方】高さが等しい三角形の面積の比は，底辺の比に等しい。\n△ACD の面積は $${S}-${Tt}=${S - Tt}$（cm²）\n△ABC と △ACD は，底辺を BC，AD とみると，高さはどちらも台形の高さで等しい。\nだから AD：BC＝${S - Tt}：${Tt}${gcd(S - Tt, Tt) > 1 ? `＝${(S - Tt) / gcd(S - Tt, Tt)}：${Tt / gcd(S - Tt, Tt)}` : ''}\nAD＝$${b}\\times\\frac{${(S - Tt) / gcd(S - Tt, Tt)}}{${Tt / gcd(S - Tt, Tt)}}=${a}$（cm）`,
          fig: fit(objs) };
      }
      const be = v === 'half' ? (a + b) / 2 : ((a + b) * m) / (m + n);
      const E = [be, 0];
      const ratio = v === 'half' ? [1, 1] : [m, n];
      near(ar([A, B, E]) * (ratio[0] + ratio[1]), trapA * ratio[0], 'trap ratio');
      near(ar([A, E, C, D]) * ratio[0], ar([A, B, E]) * ratio[1], 'trap ratio2');
      objs.push(DK.poly([A, B, E], [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, E), DK.pt(E, 'E', 's'),
        DK.dim(D, A, `${a} cm`, 0.6), DK.dim(B, C, `${b} cm`, 1.2));
      const cond = v === 'half' ? '線分 AE が台形 ABCD の面積を 2 等分するように' : `三角形 ABE と四角形 AECD の面積の比が ${m}：${n} になるように`;
      const part = v === 'half' ? '台形の半分' : `台形全体の $\\frac{${m}}{${m}+${n}}=\\frac{${m}}{${m + n}}$`;
      const fr = v === 'half' ? '\\frac{1}{2}' : `\\frac{${m}}{${m + n}}`;
      return { q: `右の図の四角形 ABCD は，AD と BC が平行で，AD＝${a} cm，BC＝${b} cm の台形です。辺 BC 上に点 E を，${cond}とります。BE の長さを求めなさい。`,
        a: `$${dec(be)}$ cm`,
        e: `【考え方】高さが等しいとき，三角形の面積は「底辺」に，台形の面積は「上底＋下底」に比例する。\n△ABE と台形 ABCD は高さが等しい（台形の高さ）。\n三角形の面積 ＝ 底辺 × 高さ ÷ 2，台形の面積 ＝（上底＋下底）× 高さ ÷ 2 だから，面積の比は BE：(AD＋BC) に等しい。\n△ABE は${part}だから\nBE＝$(${a}+${b})\\times${fr}=${dec(be)}$（cm）`,
        fig: fit(objs) };
    } });

  /* ---- 対角線が垂直に交わる四角形（対角線×対角線÷2） ---- */
  TT({ id: 'nzukei_menseki_diag', level: 3, name: '対角線が垂直な四角形・台形（対角線×対角線÷2）', kw: '中学入試 面積 対角線 垂直 ひし形 たこ形 台形 直角二等辺三角形', sp: 30,
    gen(r) {
      const v = r.pick(['kite', 'trapD', 'trapS']);
      const objs = [];
      if (v === 'kite') {
        const o = tryUntil(() => ({ p: r.int(2, 8), q: r.int(2, 8), m: r.int(2, 7), n: r.int(2, 7) }),
          (z) => z.p !== z.q && z.m !== z.n && !(z.p === z.m && z.q === z.n) && !(z.p === z.n && z.q === z.m) && (z.p + z.q) * (z.m + z.n) % 2 === 0 && (z.p + z.q) / (z.m + z.n) <= 1.8 && (z.m + z.n) / (z.p + z.q) <= 1.5);
        const { p, q, m, n } = o;
        const O = [0, 0], A = [-p, 0], C = [q, 0], B = [0, -m], D = [0, n];
        const ans = ((p + q) * (m + n)) / 2;
        near(ar([A, B, C, D]), ans, 'diag kite');
        objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), DK.ra(O, C, D), ptIn(O, 'O', A, B, 18));
        return { q: `右の図の四角形 ABCD の対角線 AC と BD は点 O で垂直に交わっていて，AO＝${p} cm，OC＝${q} cm，BO＝${m} cm，OD＝${n} cm です。四角形 ABCD の面積を求めなさい。`,
          a: `$${ans}$ cm²`,
          e: `【考え方】対角線が垂直に交わる四角形の面積は，対角線×対角線÷2 で求められる。\n対角線 AC で △ABC と △ACD に分けると，底辺はどちらも AC で，高さは BO と OD\nだから高さの和は BD＝$${m}+${n}=${m + n}$（cm），AC＝$${p}+${q}=${p + q}$（cm）\n面積は $${p + q}\\times ${m + n}\\div 2=${ans}$（cm²）`,
          fig: fit(objs, 150) };
      }
      let a, b, d;
      if (v === 'trapD') { d = r.int(5, 16); const k = 0.25 + 0.15 * r(); a = d * Math.SQRT2 * k; b = d * Math.SQRT2 * (1 - k); }
      else [a, b] = tryUntil(() => [r.int(2, 9), r.int(6, 16)], (z) => z[1] - z[0] >= 3 && z[0] / z[1] <= 0.6);
      const A = [-a / 2, a / 2], D = [a / 2, a / 2], B = [-b / 2, -b / 2], C = [b / 2, -b / 2], O = [0, 0];
      const ans = v === 'trapD' ? (d * d) / 2 : ((a + b) * (a + b)) / 4;
      near(ar([A, B, C, D]), ans, 'diag trap');
      near(G2.ang(O, A, B), 90, 'diag perp');
      objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), DK.ra(O, C, D), ptIn(O, 'O', B, C, 18));
      if (v === 'trapD') {
        near(G2.dist(A, C), d, 'diag d');
        return { q: `右の図の四角形 ABCD は AD と BC が平行な台形で，2 本の対角線 AC，BD はどちらも長さが ${d} cm で，点 O で垂直に交わっています。台形 ABCD の面積を求めなさい。`,
          a: `$${dec(ans)}$ cm²`,
          e: `【考え方】上底・下底・高さがわからなくても，対角線が垂直に交わる四角形の面積は 対角線×対角線÷2 で求められる。\n対角線 BD で △ABD と △CBD に分けると，底辺はどちらも BD で，AC が BD に垂直だから高さは AO と OC\n高さの和は AC＝${d} cm\n面積は $${d}\\times ${d}\\div 2=${dec(ans)}$（cm²）\n【注意】上底・下底・高さを求めようとすると行きづまる。対角線に目をつける。`,
          fig: fit(objs, 150) };
      }
      objs.push(DK.dim(D, A, `${a} cm`, 0.6), DK.dim(B, C, `${b} cm`), DK.seg(A, B, { mk: 't1' }), DK.seg(D, C, { mk: 't1' }));
      return { q: `右の図の四角形 ABCD は，AD と BC が平行で AB＝DC の台形です。AD＝${a} cm，BC＝${b} cm で，対角線 AC と BD は点 O で垂直に交わっています。台形 ABCD の面積を求めなさい。`,
        a: `$${dec(ans)}$ cm²`,
        e: `【考え方】左右対称な台形で対角線が垂直だから，△OAD と △OBC は直角二等辺三角形になる。そこから高さを求める。\nOA＝OD，OB＝OC，∠AOD＝∠BOC＝90° だから，△OAD と △OBC は直角二等辺三角形\n直角二等辺三角形の頂点 O から斜辺までの高さは，斜辺の半分だから\n台形の高さは $${a}\\div 2+${b}\\div 2=${dec((a + b) / 2)}$（cm）\n面積は $(${a}+${b})\\times ${dec((a + b) / 2)}\\div 2=${dec(ans)}$（cm²）`,
        fig: fit(objs, 150) };
    } });

  /* ---- 重なった 2 つの正方形・長方形 ---- */
  TT({ id: 'nzukei_menseki_ov', level: 3, name: '重なった 2 つの正方形・長方形', kw: '中学入試 面積 重なり 正方形 対角線の交点 回転 合同 長方形 差', sp: 30,
    gen(r) {
      const v = r.pick(['ov', 'rest', 'out', 'diff']);
      if (v === 'diff') {
        const o = tryUntil(() => ({ W1: r.int(7, 13), H1: r.int(5, 10), W2: r.int(6, 12), H2: r.int(5, 10), x2: r.int(3, 9), y2: r.int(2, 6) }),
          (z) => z.x2 <= z.W1 - 2 && z.x2 >= 0.35 * z.W1 && z.y2 <= z.H1 - 2 && z.y2 >= 2 && z.x2 + z.W2 >= z.W1 + 3 && z.y2 + z.H2 >= z.H1 + 2 && z.W1 * z.H1 !== z.W2 * z.H2 && z.W1 !== z.H1 && z.W2 !== z.H2);
        const { W1, H1, W2, H2, x2, y2 } = o;
        const R1 = [[0, 0], [W1, 0], [W1, H1], [0, H1]], R2 = [[x2, y2], [x2 + W2, y2], [x2 + W2, y2 + H2], [x2, y2 + H2]];
        const ovp = clip(R2, R1), ov = ar(ovp);
        near(ov, (W1 - x2) * (H1 - y2), 'ov diff');
        const pa = W1 * H1 - ov, pi = W2 * H2 - ov, ans = Math.abs(pa - pi);
        near(ans, Math.abs(W1 * H1 - W2 * H2), 'ov diff2');
        const objs = [DK.poly(R1, [], 'gray'), DK.poly(R2, [], 'gray'), DK.poly(ovp, [], 'white'), DK.poly(R1, [], 'none'), DK.poly(R2, [], 'none'),
          lab([x2 / 2, H1 / 2], 'ア', { sz: 15 }), lab([(W1 + x2 + W2) / 2, y2 + H2 / 2], 'イ', { sz: 15 }),
          DK.dim([0, 0], [W1, 0], `${W1} cm`), DK.dim([0, H1], [0, 0], `${H1} cm`), DK.dim([x2 + W2, y2 + H2], [x2, y2 + H2], `${W2} cm`), DK.dim([x2 + W2, y2], [x2 + W2, y2 + H2], `${H2} cm`)];
        const big = W1 * H1 > W2 * H2;
        return { q: `右の図のように，たて ${H1} cm，横 ${W1} cm の長方形と，たて ${H2} cm，横 ${W2} cm の長方形が重なっています。色のついた部分アとイの面積の差を求めなさい。`,
          a: `$${ans}$ cm²`,
          e: `【考え方】アもイも，それぞれの長方形から同じ「重なった部分」をのぞいたもの。だから差は 2 つの長方形の面積の差と同じになる。\nア ＝ 左の長方形 − 重なった部分，イ ＝ 右の長方形 − 重なった部分\n左の長方形は $${H1}\\times ${W1}=${W1 * H1}$（cm²），右の長方形は $${H2}\\times ${W2}=${W2 * H2}$（cm²）\nアとイの差は $${big ? W1 * H1 : W2 * H2}-${big ? W2 * H2 : W1 * H1}=${ans}$（cm²）`,
          fig: fit(objs) };
      }
      const a = 2 * r.int(3, 7), c = tryUntil(() => r.int(Math.ceil(0.8 * a), a + 3), (z) => z !== a || r.chance(0.3));
      const dl = r.int(18, 36), phi = -90 + dl;
      const O = [0, 0], A = [-a / 2, a / 2], B = [-a / 2, -a / 2], C = [a / 2, -a / 2], D = [a / 2, a / 2];
      const E = G2.mul(G2.dir(phi), c), G = G2.mul(G2.dir(phi + 90), c), Fp = G2.add(E, G);
      const SQ1 = [A, B, C, D], SQ2 = [O, E, Fp, G];
      const ovp = clip(SQ2, SQ1), ov = ar(ovp);
      near(ov, (a * a) / 4, 'ov center');
      const ans = v === 'ov' ? (a * a) / 4 : v === 'rest' ? (3 * a * a) / 4 : c * c - (a * a) / 4;
      near(v === 'ov' ? ov : v === 'rest' ? a * a - ov : c * c - ov, ans, 'ov ans');
      const K = G2.inter(O, E, B, C), Lp = G2.inter(O, G, C, D), Ii = [0, -a / 2], J = [a / 2, 0];
      const objs = [];
      if (v === 'ov') objs.push(DK.poly(ovp, [], 'gray'));
      if (v === 'rest') objs.push(DK.poly(SQ1, [], 'gray'), DK.poly(ovp, [], 'white'));
      if (v === 'out') objs.push(DK.poly(SQ2, [], 'gray'), DK.poly(ovp, [], 'white'));
      objs.push(DK.poly(SQ1, ['A', 'B', 'C', 'D'], 'none'), DK.poly(SQ2, ['', 'E', 'F', 'G'], 'none'), DK.pt(O, 'O', 'w'), DK.dim(A, B, `${a} cm`, 0.6),
        DK.ans(TH(O, Ii, { dash: true })), DK.ans(TH(O, J, { dash: true })), DK.ans(DK.pt(Ii, 'I', 's')), DK.ans(DK.pt(J, 'J', 'e')), DK.ans(ptIn(K, 'K', C, E)), DK.ans(ptIn(Lp, 'L', D, O)));
      if (v === 'out') objs.push(DK.dimAway(Fp, G, `${c} cm`, O, 0.6));
      const L = ['【考え方】重なった部分の一部を，形を変えずに移して考える。',
        'OE と辺 BC の交点を K，OG と辺 CD の交点を L とし，O から辺 BC，CD に垂線 OI，OJ をひく。',
        'OI＝OJ，∠OIK＝∠OJL＝90°，∠IOK＝∠JOL（どちらも 90° から ∠KOJ をひいた角）だから，△OIK と △OJL は合同。',
        '重なった部分（四角形 OKCL）は，△OJL を △OIK のところへ移すと正方形 OICJ になる。',
        `正方形 OICJ は正方形 ABCD の $\\frac{1}{4}$ だから $${a}\\times ${a}\\div 4=${dec((a * a) / 4)}$（cm²）`];
      if (v === 'rest') L.push(`色のついた部分は $${a}\\times ${a}-${dec((a * a) / 4)}=${dec(ans)}$（cm²）`);
      if (v === 'out') L.push(`色のついた部分は $${c}\\times ${c}-${dec((a * a) / 4)}=${dec(ans)}$（cm²）`);
      const what = v === 'ov' ? '色のついた部分（2 つの正方形が重なった部分）' : v === 'rest' ? '色のついた部分（正方形 ABCD のうち，重なっていない部分）' : '色のついた部分（正方形 OEFG のうち，重なっていない部分）';
      return { q: `右の図のように，1 辺 ${a} cm の正方形 ABCD と 1 辺 ${c} cm の正方形 OEFG が重なっています。点 O は正方形 ABCD の対角線の交点です。${what}の面積を求めなさい。`,
        a: `$${dec(ans)}$ cm²`, e: L.join('\n'), fig: fit(objs) };
    } });

  /* ================= 難関（level 4） ================= */

  /* ---- 平行四辺形の内部の点（△PAC を求める） ---- */
  TT({ id: 'nzukei_menseki_para_pt', level: 4, name: '平行四辺形の内部の点と対角線の三角形', kw: '中学入試 面積 平行四辺形 内部の点 対角線 半分 差', sp: 32,
    gen(r) {
      const v = r.pick(['ab_da', 'bc_cd']);
      const o = tryUntil(() => {
        const bw = r.int(8, 13), h = r.int(7, 10), S = bw * h;
        return { bw, h, S, sk: r.int(2, 4), p: r.int(2, S / 2), q: r.int(2, S / 2) };
      }, (z) => z.S % 2 === 0 && z.p >= z.S / 8 && z.q >= z.S / 8 && z.S / 2 - z.p - z.q >= z.S / 8 && z.p !== z.q, 2000);
      const { bw, h, S, sk, p, q } = o;
      const B = [0, 0], C = [bw, 0], A = [sk, h], D = [sk + bw, h];
      const u = (2 * p) / S, w = (2 * q) / S;
      const P = G2.add(G2.add(B, G2.mul(G2.sub(C, B), u)), G2.mul(G2.sub(A, B), w));
      const sPAB = ar([P, A, B]), sPBC = ar([P, B, C]), sPCD = ar([P, C, D]), sPDA = ar([P, D, A]), sPAC = ar([P, A, C]);
      near(sPAB, p, 'pp PAB'); near(sPBC, q, 'pp PBC');
      const ans = S / 2 - p - q;
      near(sPAC, ans, 'pp PAC');
      const g = v === 'ab_da' ? [['PAB', p, [P, A, B]], ['PDA', S / 2 - q, [P, D, A]]] : [['PBC', q, [P, B, C]], ['PCD', S / 2 - p, [P, C, D]]];
      near(Math.abs(g[1][1] - g[0][1]), ans, 'pp diff');
      near(ar(g[1][2]), g[1][1], 'pp given');
      chkOk(sPCD > 0 && sPDA > 0, 'pp');
      const objs = [DK.poly([P, A, C], [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(P, A), TH(P, B), TH(P, C), TH(P, D), DK.pt(P, 'P', 'auto'),
        lab(cen(...g[0][2]), `${g[0][1]} cm²`, { sz: 11 }), lab(cen(...g[1][2]), `${g[1][1]} cm²`, { sz: 11 })];
      const e = v === 'ab_da'
        ? `【考え方】平行四辺形の内部の点 P と向かい合う 2 辺でできる 2 つの三角形の面積の和は，平行四辺形の半分になる。\nAD，BC を底辺とみると，△PDA と △PBC の高さの和は平行四辺形の高さだから\n△PDA＋△PBC＝平行四辺形の半分\nまた △ABC も平行四辺形の半分で，△ABC＝△PAB＋△PBC＋△PAC\n2 つをくらべると，どちらも △PBC をふくむから △PDA＝△PAB＋△PAC\n△PAC＝$${g[1][1]}-${g[0][1]}=${ans}$（cm²）`
        : `【考え方】平行四辺形の内部の点 P と向かい合う 2 辺でできる 2 つの三角形の面積の和は，平行四辺形の半分になる。\nAB，CD を底辺とみると，△PAB と △PCD の高さの和は平行四辺形の高さ（AB，CD の間のきょり）だから\n△PAB＋△PCD＝平行四辺形の半分\nまた △ABC も平行四辺形の半分で，△ABC＝△PAB＋△PBC＋△PAC\n2 つをくらべると，どちらも △PAB をふくむから △PCD＝△PBC＋△PAC\n△PAC＝$${g[1][1]}-${g[0][1]}=${ans}$（cm²）`;
      return { q: `右の図の四角形 ABCD は平行四辺形で，点 P は三角形 ABC の内部の点です。三角形 ${g[0][0]} の面積は ${g[0][1]} cm²，三角形 ${g[1][0]} の面積は ${g[1][1]} cm² です。色のついた三角形 PAC の面積を求めなさい。`,
        a: `$${ans}$ cm²`, e, fig: fit(objs) };
    } });

  /* ---- 15° の角をもつ直角三角形（斜辺の中点と 30°） ---- */
  TT({ id: 'nzukei_menseki_r15', level: 4, name: '15°・75° の直角三角形の面積', kw: '中学入試 面積 15° 75° 直角三角形 斜辺の中点 30° 正三角形の半分', sp: 34,
    gen(r) {
      const v = r.pick(['a15', 'b75', 'ht']);
      const L = v === 'ht' ? 2 * r.int(4, 12) : r.pick([4, 6, 8, 10, 12, 14, 16, 20]);
      const f = mir(r.chance(0.5));
      const c15 = Math.cos((15 * Math.PI) / 180), s15 = Math.sin((15 * Math.PI) / 180);
      const [A, B, C, M, Hh] = [[0, 0], [L, 0], [L * c15 * c15, L * c15 * s15], [L / 2, 0], [L * c15 * c15, 0]].map(f);
      near(G2.ang(C, A, B), 90, 'r15 right'); near(G2.ang(A, B, C), 15, 'r15 15');
      const ans = (L * L) / 8;
      near(ar([A, B, C]), ans, 'r15 area'); near(G2.dist(C, Hh), L / 4, 'r15 h'); near(G2.dist(M, C), L / 2, 'r15 MC');
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.ra(C, A, B), DK.dimAway(A, B, `${L} cm`, C)];
      if (v === 'b75') objs.push(DK.ang(B, A, C, '75°', { r: L * 0.13 }));
      else objs.push(DK.ang(A, B, C, '15°', { r: L * 0.17 }));
      if (v === 'ht') objs.push(TH(C, Hh, { dash: true }), DK.ra(Hh, C, B), DK.pt(Hh, 'H', 's'));
      else objs.push(DK.ans(TH(C, Hh, { dash: true })), DK.ans(DK.ra(Hh, C, B)), DK.ans(DK.pt(Hh, 'H', 's')));
      objs.push(DK.ans(TH(M, C, { dash: true })), DK.ans(ptIn(M, 'M', A, C, 12)));
      const cond = v === 'b75' ? `∠ACB＝90°，∠ABC＝75°，AB＝${L} cm の直角三角形` : `∠ACB＝90°，∠BAC＝15°，AB＝${L} cm の直角三角形`;
      const ask = v === 'ht' ? '頂点 C から辺 AB に垂線 CH をひきます。CH の長さを求めなさい。' : '三角形 ABC の面積を求めなさい。';
      const Ls = ['【考え方】斜辺 AB の真ん中の点 M と C を結ぶと，二等辺三角形と 30° の角ができる。'];
      if (v === 'b75') Ls.push('∠BAC＝$180°-90°-75°=15°$');
      Ls.push(`直角三角形の斜辺の真ん中の点 M は，3 つの頂点から等しいきょりにある（2 つ合わせた長方形の対角線の半分どうし）から MA＝MB＝MC＝$${L}\\div 2=${dec(L / 2)}$（cm）`);
      Ls.push('△MAC は二等辺三角形だから ∠MCA＝∠MAC＝15°，外角を考えて ∠CMB＝$15°+15°=30°$');
      Ls.push(`${v === 'ht' ? '' : 'C から AB に垂線 CH をひくと，'}△CMH は 30°，60°，90° の直角三角形（正三角形の半分）だから\nCH＝MC÷2＝$${dec(L / 2)}\\div 2=${dec(L / 4)}$（cm）`);
      if (v !== 'ht') Ls.push(`△ABC＝$${L}\\times ${dec(L / 4)}\\div 2=${dec(ans)}$（cm²）`);
      return { q: `右の図の三角形 ABC は，${cond}です。${ask}`, a: v === 'ht' ? `$${dec(L / 4)}$ cm` : `$${dec(ans)}$ cm²`, e: Ls.join('\n'), fig: fit(objs, 185) };
    } });

  /* ---- 正六角形の分割 ---- */
  TT({ id: 'nzukei_menseki_hex', level: 4, name: '正六角形の中の三角形（全体の何分のいくつ）', kw: '中学入試 面積 正六角形 正三角形 6等分 長方形 中点 内部の点', sp: 34,
    gen(r) {
      const v = r.pick(['pin', 'pin', 'ame', 'amm']);
      const S = 24 * r.int(2, 10);
      const N = ['A', 'B', 'C', 'D', 'E', 'F'], V = N.map((_, i) => G2.pr([0, 0], 4, 120 + 60 * i));
      const Sf = ar(V), sc = S / Sf;
      const objs = [];
      if (v === 'pin') {
        const k = r.int(0, 2), X1 = V[k], X2 = V[k + 1], Y1 = V[k + 3], Y2 = V[(k + 4) % 6];
        const nX = N[k] + N[k + 1], nY = N[k + 3] + N[(k + 4) % 6];
        const third = S / 3;
        const P = tryUntil(() => {
          const s1 = r.int(Math.ceil(S / 12), Math.floor(S / 4)), t = s1 / third, lam = (r() - 0.5) * 0.5;
          return { s1, p: G2.add(G2.lerp(G2.mid(X1, X2), G2.mid(Y1, Y2), t), G2.mul(G2.sub(X2, X1), lam)) };
        }, (z) => V.every((a, i) => { const b = V[(i + 1) % 6]; return (b[0] - a[0]) * (z.p[1] - a[1]) - (b[1] - a[1]) * (z.p[0] - a[0]) > 0.6; }) && Math.abs(z.s1 - third / 2) >= 2);
        const s1 = P.s1, ans = third - s1, Pp = P.p;
        near(ar([Pp, X1, X2]) * sc, s1, 'hex pin1'); near(ar([Pp, Y1, Y2]) * sc, ans, 'hex pin2');
        const rem1 = [X2, V[k + 2], Y1], rem2 = [Y2, V[(k + 5) % 6], X1];
        near(ar([X1, X2, Y1, Y2]) * sc, (2 * S) / 3, 'hex rect');
        objs.push(DK.poly([Pp, Y1, Y2], [], 'gray'), DK.poly(V, N, 'none'), TH(Pp, X1), TH(Pp, X2), TH(Pp, Y1), TH(Pp, Y2), DK.pt(Pp, 'P', 'auto'),
          DK.ans(TH(X2, Y1, { dash: true })), DK.ans(TH(Y2, X1, { dash: true })));
        const nR = N[k] + N[k + 1] + N[k + 3] + N[(k + 4) % 6], t1 = N[k + 1] + N[k + 2] + N[k + 3], t2 = N[(k + 4) % 6] + N[(k + 5) % 6] + N[k];
        near(ar(rem1) * sc, S / 6, 'hex rem');
        return { q: `右の図の六角形 ABCDEF は，面積が ${S} cm² の正六角形です。点 P は正六角形の内部の点で，三角形 P${nX} の面積は ${s1} cm² です。色のついた三角形 P${nY} の面積を求めなさい。`,
          a: `$${ans}$ cm²`,
          e: `【考え方】向かい合う辺 ${nX} と ${nY} は平行で，四角形 ${nR} は長方形になる。${nX} と ${nY} の間にある点 P と，この 2 辺でできる 2 つの三角形の面積の和は，長方形 ${nR} の半分になる（底辺が等しく，高さの和が 2 辺の間のきょりだから）。\n正六角形は，中心と結ぶと 6 つの合同な正三角形（1 つ $${S}\\div 6=${S / 6}$ cm²）に分けられる。△${t1}，△${t2} は，それぞれ正三角形 2 つでできたひし形の半分だから ${S / 6} cm²\n長方形 ${nR} は $${S}-${S / 6}\\times 2=${(2 * S) / 3}$（cm²）\n△P${nX} と △P${nY} は，底辺 ${nX}＝${nY} で，高さの和が長方形の辺 ${N[k + 1]}${N[k + 3]} の長さだから，面積の和は長方形の半分の ${third} cm²\n△P${nY}＝$${third}-${s1}=${ans}$（cm²）`,
          fig: fit(objs, 160, 0.8) };
      }
      const [A, B, C, D, E, Fv] = V, M = G2.mid(C, D), Nn = G2.mid(D, E);
      const s6 = S / 6;
      if (v === 'ame') {
        const ans = (5 * S) / 12;
        near(ar([A, M, E]) * sc, ans, 'hex ame');
        objs.push(DK.poly([A, M, E], [], 'gray'), DK.poly(V, N, 'none'), DK.pt(M, 'M', 'sw'), DK.ans(TH(A, C, { dash: true })));
        return { q: `右の図の六角形 ABCDEF は，面積が ${S} cm² の正六角形で，点 M は辺 CD の真ん中の点です。色のついた三角形 AME の面積を求めなさい。`,
          a: `$${dec(ans)}$ cm²`,
          e: `【考え方】正六角形を中心と結んで 6 つの合同な正三角形（1 つ $${S}\\div 6=${s6}$ cm²）に分けて考え，全体からまわりの部分をひく。\n角の三角形 △ABC，△CDE，△DEF，△EFA は，どれも正三角形 2 つでできたひし形の半分だから ${s6} cm²\n長方形 ACDF は，正六角形から △ABC と △DEF をひいたものだから $${S}-${s6}\\times 2=${4 * s6}$（cm²）で，△ACD はその半分の ${2 * s6} cm²。M は CD の真ん中だから △ACM＝$${2 * s6}\\div 2=${s6}$（cm²）\n△MDE は △CDE の半分で $${s6}\\div 2=${dec(s6 / 2)}$（cm²）\n△AME＝$${S}-(${s6}+${s6}+${dec(s6 / 2)}+${s6})=${dec(ans)}$（cm²）\n（△ABC＋△ACM＋△MDE＋△EFA をひいた）`,
          fig: fit(objs, 160, 0.8) };
      }
      const ans = (7 * S) / 24;
      near(ar([A, M, Nn]) * sc, ans, 'hex amm');
      near(ar([A, Nn, E]) * sc, s6, 'hex ANE');
      objs.push(DK.poly([A, M, Nn], [], 'gray'), DK.poly(V, N, 'none'), DK.pt(M, 'M', 'sw'), DK.pt(Nn, 'N', 'se'), DK.ans(TH(A, C, { dash: true })), DK.ans(TH(A, E, { dash: true })));
      return { q: `右の図の六角形 ABCDEF は，面積が ${S} cm² の正六角形で，点 M，N はそれぞれ辺 CD，DE の真ん中の点です。色のついた三角形 AMN の面積を求めなさい。`,
        a: `$${dec(ans)}$ cm²`,
        e: `【考え方】正六角形を中心と結んで 6 つの合同な正三角形（1 つ $${S}\\div 6=${s6}$ cm²）に分けて考え，全体からまわりの部分をひく。\n角の三角形 △ABC，△BCD，△CDE，△DEF，△EFA は，どれもひし形の半分で ${s6} cm²。長方形 ACDF は正六角形から △ABC と △DEF を，長方形 ABDE は △BCD と △EFA をひいたもので，どちらも $${S}-${s6}\\times 2=${4 * s6}$（cm²）\n△ACD，△ADE はその半分の ${2 * s6} cm² だから，M，N が真ん中の点より △ACM＝△ANE＝${s6} cm²\n△DMN は，△DME（△DCE の半分）のさらに半分で $${s6}\\div 4=${dec(s6 / 4)}$（cm²）\n△AMN＝$${S}-(${s6}\\times 4+${dec(s6 / 4)})=${dec(ans)}$（cm²）\n（△ABC，△ACM，△ANE，△EFA と △DMN をひいた）`,
        fig: fit(objs, 160, 0.8) };
    } });

  /* ---- 直角三角形を 4 つ並べた正方形（辺の和・差と斜辺から面積） ---- */
  TT({ id: 'nzukei_menseki_pyth', level: 4, name: '直角三角形 4 つで正方形をつくる（辺の和・差と斜辺）', kw: '中学入試 面積 直角三角形 4つ並べる 正方形 斜辺 和 差', sp: 34,
    gen(r) {
      const v = r.pick(['sum', 'diff']);
      const isInt = (t) => Math.abs(t - Math.round(t)) < 1e-6;
      const o = tryUntil(() => {
        const c = r.int(5, 15), k = v === 'sum' ? r.int(c + 1, Math.floor(c * 1.41)) : r.int(1, Math.floor(c * 0.75));
        const ab = v === 'sum' ? (k * k - c * c) / 2 : (c * c - k * k) / 2;
        const s = v === 'sum' ? k : Math.sqrt(c * c + 2 * ab), dd = Math.sqrt(Math.max(0, s * s - 4 * ab));
        return { c, k, ab, x: (s - dd) / 2, y: (s + dd) / 2 };
      }, (z) => z.x >= 0.3 * z.c && z.y - z.x >= 0.12 * z.c && z.ab > 0 && !(isInt(z.x) && isInt(z.y)));
      const { c, k, ab, x, y } = o;
      const ans = ab / 2;
      const f = mir(r.chance(0.5));
      const [C, B, A] = [[0, 0], [y, 0], [0, x]].map(f);
      near(G2.dist(A, B), c, 'pyth c'); near(ar([A, B, C]), ans, 'pyth area');
      near(v === 'sum' ? x + y : y - x, k, 'pyth k');
      /* 解説用：4 つ並べた図の面積の関係を座標でも確かめる */
      const s = x + y, inner = [[x, 0], [s, x], [y, s], [0, y]];
      near(ar(inner), c * c, 'pyth inner'); near(s * s - 4 * ans, c * c, 'pyth sq');
      const mf = f([1, 0])[0] < 0;
      /* 「和」の図では 3 つの頂点が外の正方形（解答の図）の辺や角にのるので，名前は外がわに置く */
      const objs = [DK.poly([A, B, C], v === 'sum' ? [] : ['A', 'B', 'C'], 'gray'), DK.ra(C, A, B), DK.dimAway(A, B, `${c} cm`, C)];
      if (v === 'sum') objs.push(DK.pt(A, 'A', mf ? 'e' : 'w'), DK.pt(B, 'B', 's'), DK.pt(C, 'C', mf ? 'se' : 'sw'));
      /* 解答の図：同じ三角形を 4 つ並べた正方形（解説の考え方）。三角形 ABC は問題の図のまま，ほかの 3 つと外の正方形を赤でかく */
      let tris4, outer, hole;
      if (v === 'sum') {
        const A0 = [0, x], B0 = [y, 0], C0 = [0, 0];
        tris4 = [[[s, 0], B0, [s, y]], [[s, s], [s, y], [x, s]], [[0, s], [x, s], A0]];
        outer = [[0, 0], [s, 0], [s, s], [0, s]];
        hole = [B0, [s, y], [x, s], A0];
        near(ar(outer), 4 * ar([A0, B0, C0]) + c * c, 'pyth sum sq');
      } else {
        const A0 = [0, x], B0 = [y, 0], C0 = [0, 0], nv = [-x, -y];
        const B2 = G2.add(B0, nv), A2 = G2.add(A0, nv), O = G2.mid(A0, B2);
        const rot = (p, sg) => [O[0] - sg * (p[1] - O[1]), O[1] + sg * (p[0] - O[0])];
        const sg = Math.abs(rot(A0, 1)[0] - B0[0]) + Math.abs(rot(A0, 1)[1] - B0[1]) < 1e-6 ? 1 : -1;
        near(G2.dist(rot(A0, sg), B0), 0, 'pyth rot');
        const q1 = rot(C0, sg), q2 = rot(q1, sg), q3 = rot(q2, sg);
        tris4 = [[B0, B2, q1], [B2, A2, q2], [A2, A0, q3]];
        outer = [A0, B0, B2, A2];
        hole = [C0, q1, q2, q3];
        near(ar(outer), c * c, 'pyth out'); near(ar(hole), k * k, 'pyth hole');
        tris4.forEach((t) => near(ar(t), ans, 'pyth t'));
      }
      objs.push(DK.ans(DK.poly(outer.map(f), [], 'none')));
      tris4.forEach((t) => objs.push(DK.ans(DK.poly(t.map(f), [], 'none'))));
      const q = v === 'sum'
        ? `右の図の三角形 ABC は ∠C＝90° の直角三角形で，斜辺 AB の長さは ${c} cm，直角をはさむ 2 辺の長さの和 BC＋CA は ${k} cm です。三角形 ABC の面積を求めなさい。`
        : `右の図の三角形 ABC は ∠C＝90° の直角三角形で，斜辺 AB の長さは ${c} cm，直角をはさむ 2 辺の長さの差 BC−CA は ${k} cm です。三角形 ABC の面積を求めなさい。`;
      const e = v === 'sum'
        ? `【考え方】三角形 ABC を 4 つ，直角が大きな正方形の角になるように並べると，1 辺 ${k} cm の正方形の中に，斜辺 AB を 1 辺とする正方形ができる。\n大きな正方形の 1 辺は BC＋CA＝${k} cm\n中の四角形は 4 辺が ${c} cm で，角は $180°-90°=90°$（直角三角形の 2 つの鋭角の和は 90°）だから正方形\n三角形 4 つ分 ＝ 大きな正方形 − 中の正方形 ＝ $${k}\\times ${k}-${c}\\times ${c}=${k * k - c * c}$（cm²）\n三角形 ABC は $${k * k - c * c}\\div 4=${dec(ans)}$（cm²）`
        : `【考え方】三角形 ABC を 4 つ，斜辺が外側の辺になるように並べると，1 辺 ${c} cm の正方形の中に，1 辺 BC−CA の正方形の穴ができる。\n外側の正方形の 1 辺は斜辺 AB＝${c} cm\n中の正方形の穴の 1 辺は BC−CA＝${k} cm\n三角形 4 つ分 ＝ 外の正方形 − 中の正方形 ＝ $${c}\\times ${c}-${k}\\times ${k}=${c * c - k * k}$（cm²）\n三角形 ABC は $${c * c - k * k}\\div 4=${dec(ans)}$（cm²）`;
      return { q, a: `$${dec(ans)}$ cm²`, e, fig: fit(objs, 170) };
    } });
})();
