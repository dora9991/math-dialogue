/* ================================================================
   比例・反比例（追加）：グラフ・図つきの問題
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const HLAB = ['ア', 'イ', 'ウ', 'エ'];
const fnStr = (f) => `(${F(f).n}/${F(f).d})*x`;
const propEq = (f) => `y=${polyTx([[F(f), 'x']])}`;
const slopeKey = (f) => F(f).n + '/' + F(f).d;

/* ---- 比例のグラフと式の対応 ---- */
T({ id: 'hirei_g_match_prop', unit: 'hirei', name: '比例のグラフと式の対応', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: 'グラフ 比例 式 対応 傾き 比例定数 見分ける',
  gen(r) {
    const pool = [F(1, 2), F(1), F(2), F(3), F(1, 3), F(2, 3), F(3, 2)];
    const sl = tryUntil(() => r.shuffle(r.sample(pool, 2).concat([r.pick(pool).neg()])), (l) => l.every((f, i) => l.every((g, j) => i === j || Math.abs(f.v - g.v) >= 0.3)));
    const L = sl.map((f, i) => ({ l: HLAB[i], f }));
    const order = r.shuffle(L.slice());
    return {
      q: `右の図の直線ア，イ，ウは，次の 3 つの式のグラフです。ア〜ウは，それぞれどの式のグラフですか。\n${order.map((z) => `$${propEq(z.f)}$`).join('　　')}`,
      a: L.map((z) => `${z.l}：$${propEq(z.f)}$`).join('，'),
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 20, fns: L.map((z) => ({ l: z.l, e: fnStr(z.f) })), pts: L.map((z) => ({ l: '', x: z.f.d, y: z.f.n })) } },
      spec: { L: L.map((z) => ({ l: z.l, n: z.f.n, d: z.f.d })) },
    };
  } });

/* ---- 反比例のグラフと式の対応 ---- */
T({ id: 'hirei_g_match_inv', unit: 'hirei', name: '反比例のグラフと式の対応', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: 'グラフ 反比例 双曲線 式 対応 比例定数 見分ける',
  gen(r) {
    const ks = tryUntil(() => r.sample([4, 6, 8, 12, -4, -6, -8, -12], 3), (l) => l.every((p, i) => l.every((q, j) => i === j || p * q < 0 || Math.max(Math.abs(p), Math.abs(q)) / Math.min(Math.abs(p), Math.abs(q)) >= 1.5)));
    const L = ks.map((k, i) => {
      const cand = divisors(Math.abs(k)).filter((d) => d <= 8 && Math.abs(k) / d <= 8 && !(d === 1 && Math.abs(k) / d > 6));
      const d = r.pick(cand);
      return { l: HLAB[i], k, pt: [d, k / d] };
    });
    const order = r.shuffle(L.slice());
    return {
      q: `右の図の曲線ア，イ，ウは，次の 3 つの式のグラフです。ア〜ウは，それぞれどの式のグラフですか。\n${order.map((z) => `$y=${invTx(z.k)}$`).join('　　')}`,
      a: L.map((z) => `${z.l}：$y=${invTx(z.k)}$`).join('，'),
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 19, fns: L.map((z) => ({ l: z.l, e: `${z.k}/x` })), pts: L.map((z) => ({ l: '', x: z.pt[0], y: z.pt[1] })) } },
      spec: { L: L.map((z) => ({ l: z.l, k: z.k, pt: z.pt })) },
    };
  } });

/* ---- 比例のグラフ上の点（式・x座標・y座標） ---- */
T({ id: 'hirei_g_read_pts', kind: 'block', unit: 'hirei', name: '比例のグラフ：式と座標を求める', level: 2, kw: '比例 グラフ 座標 式 読み取り 直線',
  gen(r) {
    const f = r.pick([F(2), F(3), F(-2), F(-3), F(1, 2), F(-1, 2), F(3, 2), F(-3, 2), F(2, 3), F(-2, 3), F(4), F(-1)]);
    const o = tryUntil(() => {
      const i = r.pick([1, 2, -1, -2]), j = r.pick([-3, -2, -1, 1, 2, 3]), l = r.pick([-3, -2, -1, 1, 2, 3]);
      return { i, j, l };
    }, (v) => v.j !== v.i && v.l !== v.i && v.l !== v.j && [v.i, v.j, v.l].every((t) => Math.abs(f.d * t) <= 8 && Math.abs(f.n * t) <= 8));
    const A = [f.d * o.i, f.n * o.i], xB = f.d * o.j, yB = f.n * o.j, yC = f.n * o.l, xC = f.d * o.l;
    return {
      instr: `右の図の直線 $\\ell$ は，原点 O を通る比例のグラフで，点 A$(${A[0]},${A[1]})$ を通ります。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 19, fns: [{ l: 'ℓ', e: fnStr(f) }], pts: [{ l: 'A', x: A[0], y: A[1] }], apts: [{ l: 'B', x: xB, y: yB }, { l: 'C', x: xC, y: yC }] } },
      items: [
        { q: '直線 $\\ell$ の式を，$y=ax$ の形で求めなさい。', a: `$${propEq(f)}$`, sp: 10, pts: 4 },
        { q: `直線 $\\ell$ 上の点 B の $x$ 座標が $${xB}$ のとき，点 B の $y$ 座標を求めなさい。`, a: `$y=${tx(yB)}$（B$(${xB},${yB})$）`, sp: 10, pts: 4 },
        { q: `直線 $\\ell$ 上の点 C の $y$ 座標が $${yC}$ のとき，点 C の $x$ 座標を求めなさい。`, a: `$x=${tx(xC)}$（C$(${xC},${yC})$）`, sp: 10, pts: 4 },
      ],
      spec: { A, n: f.n, d: f.d, xB, yB, yC, xC },
    };
  } });

/* ---- 反比例のグラフと長方形の面積・格子点 ---- */
T({ id: 'hirei_g_inv_rect', kind: 'block', unit: 'hirei', name: '反比例のグラフと長方形の面積', level: 2, kw: '反比例 グラフ 長方形 面積 比例定数 積 格子点 整数',
  gen(r) {
    const [a, b] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2], [2, 5], [5, 2], [3, 3], [2, 6], [3, 4], [4, 3], [6, 2]]);
    const k = a * b, lat = divisors(k).map((d) => [d, k / d]);
    return {
      instr: `右の図の曲線は，反比例のグラフです。この曲線上に点 P$(${a},${b})$ があり，点 P から $x$ 軸，$y$ 軸へ垂線 PA，PB をひきました。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 13, ymin: 0, ymax: 13, cell: 17, fns: [{ l: '', e: `${k}/x` }], pts: [{ l: 'P', x: a, y: b, g: true }, { l: 'A', x: a, y: 0 }, { l: 'B', x: 0, y: b }], apts: lat.map((z) => ({ l: '', x: z[0], y: z[1] })) } },
      items: [
        { q: 'この反比例の式を求めなさい。', a: `$y=\\frac{${k}}{x}$`, sp: 10, pts: 4 },
        { q: '四角形 OAPB の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。', a: `$${a}\\times ${b}=${k}$（cm²）`, sp: 10, pts: 4 },
        { q: '曲線上の点で，$x$ 座標，$y$ 座標がともに正の整数である点は，点 P をふくめて全部で何個ありますか。', a: `${lat.length} 個（${lat.map((z) => `(${z[0]},${z[1]})`).join('，')}）`, sp: 12, pts: 5 },
      ],
      spec: { a, b, k, count: lat.length },
    };
  } });

/* ---- 比例と反比例のグラフ上の 2 点間の長さ・面積 ---- */
const PQ_CANDS = (() => {
  const o = [];
  for (const a of [1, 2, 3]) for (const x0 of [1, 2, 3]) for (let t = 1; t <= 8; t++) {
    const k = a * x0 * x0;
    if (t === x0 || k % t !== 0 || k > 30 || a * t > 10 || k / t > 10) continue;
    o.push([a, x0, k, t]);
  }
  return o;
})();
T({ id: 'hirei_g_pq_length', kind: 'block', unit: 'hirei', name: '比例と反比例のグラフ：線分の長さと面積', level: 3, kw: '比例 反比例 グラフ 交点 線分 長さ 面積 入試 座標',
  gen(r) {
    const [a, x0, k, t] = r.pick(PQ_CANDS);
    const y0 = a * x0, P = [t, a * t], Q = [t, k / t], len = Math.abs(P[1] - Q[1]);
    return {
      instr: `右の図で，直線 $\\ell$ は $y=${a === 1 ? '' : a}x$，曲線 $m$ は $y=\\frac{${k}}{x}$ のグラフで，2 つのグラフは点 A で交わっています。また，直線 $x=${t}$ と $\\ell$，$m$ の交点をそれぞれ P，Q とします。次の問いに答えなさい。ただし，座標の 1 目もりを 1 cm とします。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 10, ymin: 0, ymax: 10, cell: 22, fns: [{ l: 'ℓ', e: `${a}*x` }, { l: 'm', e: `${k}/x` }, { l: '', e: `x=${t}`, dash: true }], pts: [{ l: 'A', x: x0, y: y0 }, { l: 'P', x: P[0], y: P[1] }, { l: 'Q', x: Q[0], y: Q[1] }] } },
      items: [
        { q: '点 A の座標を求めなさい。', a: `A$(${x0},${y0})$`, sp: 8, pts: 4 },
        { q: '点 P，点 Q の座標をそれぞれ求めなさい。', a: `P$(${P[0]},${P[1]})$，Q$(${Q[0]},${Q[1]})$`, sp: 10, pts: 4 },
        { q: '線分 PQ の長さを求めなさい。', a: `$${Math.max(P[1], Q[1])}-${Math.min(P[1], Q[1])}=${len}$（cm）`, sp: 10, pts: 4 },
        { q: '三角形 OPQ の面積を求めなさい。', a: `PQ を底辺とすると高さは ${t} cm だから，$\\frac{1}{2}\\times ${len}\\times ${t}=${tx(F(len * t, 2))}$（cm²）`, sp: 16, pts: 6 },
      ],
      spec: { a, k, x0, t, len },
    };
  } });

/* ---- 動点と面積（グラフをかく） ---- */
T({ id: 'hirei_g_dynamic', kind: 'block', unit: 'hirei', name: '動く点と面積（式とグラフ）', level: 3, kw: '動点 面積 比例 グラフ 変域 長方形 入試 三角形',
  gen(r) {
    const a = r.pick([4, 6, 8]), b = r.pick([4, 6]), v = r.pick([1, 2]);
    const tB = b / v, tEnd = (a + b) / v, S = (a * b) / 2, c = (a * v) / 2;
    const s = r.int(1, Math.max(1, tB - 1)), yS = c * s;
    const sy = S <= 12 ? 2 : 4, ymax = (Math.floor(S / sy) + 1) * sy;
    const u = Math.min(24, Math.floor(210 / (a + 2))), ox = 1, oy = 1.4;
    const P0 = (x, y) => [x + ox, y + oy];
    const rect = DK.fig(a + 2.2, b + 2.8, u, [
      DK.poly([P0(0, 0), P0(a, 0), P0(a, b / 2)], [], 'soft', { w: 1 }),
      DK.poly([P0(0, 0), P0(a, 0), P0(a, b), P0(0, b)], ['A', 'B', 'C', 'D']),
      DK.pt(P0(a, b / 2), 'P', 'w'),
      DK.dim(P0(0, 0), P0(a, 0), `${a} cm`, 0.85), DK.dim(P0(a, 0), P0(a, b), `${b} cm`, 0.9),
    ]);
    const plane = { t: 'coord', p: { xmin: 0, xmax: tEnd + 1, ymin: 0, ymax, cell: 20, cellY: 22, sy, xl: 'x', yl: 'y', apolys: [{ p: [[0, 0], [tB, S], [tEnd, S]], open: true }], apts: [{ l: '', x: tB, y: S, g: true }] } };
    return {
      instr: `右の図の長方形 ABCD で，点 P は，頂点 B を出発して，辺 BC，CD 上を頂点 D まで，毎秒 ${v} cm の速さで動きます。点 P が B を出発してから $x$ 秒後の三角形 ABP の面積を $y$ cm² とします。次の問いに答えなさい。`,
      fig: rect,
      items: [
        { q: '点 P が辺 BC 上を動くとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `BP $=${v === 1 ? '' : v}x$ cm だから，$y=\\frac{1}{2}\\times ${a}\\times ${v === 1 ? '' : v}x=${c === 1 ? '' : c}x$。変域は $0\\leqq x\\leqq ${tB}$`, sp: 14, pts: 5 },
        { q: `$x=${s}$ のときの $y$ の値を求めなさい。`, a: `$y=${c === 1 ? '' : c}\\times ${s}=${yS}$`, sp: 10, pts: 4 },
        { q: '点 P が辺 CD 上を動くとき，$y$ の値を求めなさい。また，そのときの $x$ の変域を答えなさい。', a: `底辺 AB $=${a}$ cm，高さ BC $=${b}$ cm で一定だから，$y=${S}$。変域は $${tB}\\leqq x\\leqq ${tEnd}$`, sp: 12, pts: 5 },
        { q: '$x$ と $y$ の関係を表すグラフを，右の図にかきなさい。', a: '（図の赤い折れ線）原点と点 $(' + tB + ',' + S + ')$ を結ぶ線分と，点 $(' + tB + ',' + S + ')$ から $x=' + tEnd + '$ まで $x$ 軸に平行な線分', fig: plane, sp: 4, pts: 6 },
      ],
      spec: { a, b, v, tB, tEnd, S, c, s, yS },
    };
  } });

/* ---- ダイヤグラム（2 人の道のり） ---- */
T({ id: 'hirei_g_diagram', kind: 'block', unit: 'hirei', name: '比例のグラフの利用（2 人の道のり）', level: 2, kw: '比例 グラフ 速さ 道のり 時間 ダイヤグラム 分速',
  gen(r) {
    const [va, vb] = tryUntil(() => [r.pick([40, 50, 60, 70]), r.pick([80, 90, 100, 120])], (p) => p[1] > p[0]);
    const diff = vb - va, X = 10, sy = 100;
    const mk = (v) => { for (let x = 1; x <= X; x++) if ((v * x) % 100 === 0) return x; return X; };
    const xa = mk(va), xb = mk(vb), ymax = Math.ceil((vb * X) / sy) * sy;
    const s = r.pick([4, 5, 6, 7, 8]), j = r.pick([3, 4, 5, 6, 8].filter((q) => q <= X)), D = diff * j;
    return {
      instr: '右のグラフは，A さんと B さんが，同じ場所から同じ道を同時に出発して，それぞれ一定の速さで歩いたときの，出発してからの時間と進んだ道のりの関係を表したものです。次の問いに答えなさい。',
      fig: { t: 'coord', p: { xmin: 0, xmax: X, ymin: 0, ymax, cell: 24, cellY: 20, sy, xl: '時間（分）', yl: '道のり（m）', fns: [{ l: 'A', e: `${va}*x` }, { l: 'B', e: `${vb}*x` }], pts: [{ l: '', x: xa, y: va * xa, g: true }, { l: '', x: xb, y: vb * xb, g: true }] } },
      items: [
        { q: 'A さん，B さんの歩く速さは，それぞれ分速何 m ですか。', a: `A さん：分速 ${va} m，B さん：分速 ${vb} m`, sp: 10, pts: 4 },
        { q: '出発してから $x$ 分後の，2 人の間の道のりを $y$ m として，$y$ を $x$ の式で表しなさい。', a: `$y=${vb}x-${va}x=${diff}x$`, sp: 10, pts: 4 },
        { q: `出発して ${s} 分後，2 人の間の道のりは何 m ですか。`, a: `$y=${diff}\\times ${s}=${diff * s}$（m）`, sp: 10, pts: 4 },
        { q: `2 人の間の道のりが ${D} m になるのは，出発してから何分後ですか。`, a: `$${diff}x=${D}$ より $x=${j}$（${j} 分後）`, sp: 12, pts: 5 },
      ],
      spec: { va, vb, xa, xb, diff, s, j, D },
    };
  } });

/* ---- 水そうに水を入れる（グラフの読み取り） ---- */
T({ id: 'hirei_g_water', kind: 'block', unit: 'hirei', name: '比例のグラフの利用（水そうの水面の高さ）', level: 2, kw: '比例 グラフ 水そう 水面 高さ 変域 満水',
  gen(r) {
    const o = tryUntil(() => ({ H: r.pick([20, 30, 40]), c: r.pick([2, 3, 4, 5, 10]) }), (v) => v.H % v.c === 0 && v.H / v.c >= 4 && v.H / v.c <= 10);
    const { H, c } = o, T0 = H / c, xmax = T0 + 3, sy = H >= 40 ? 10 : 5, ymax = (Math.floor(H / sy) + 1) * sy;
    const h1 = tryUntil(() => c * r.int(2, T0 - 1), (v) => v < H), t1 = h1 / c, t3 = T0 + r.int(1, 2);
    return {
      instr: '空の水そうに，一定の割合で水を入れます。右のグラフは，水を入れはじめてから $x$ 分後の水面の高さを $y$ cm として，$x$ と $y$ の関係を表したものです。次の問いに答えなさい。',
      fig: { t: 'coord', p: { xmin: 0, xmax, ymin: 0, ymax, cell: 24, cellY: 20, sy, xl: '時間（分）', yl: '高さ（cm）', polys: [{ p: [[0, 0], [T0, H], [xmax, H]], open: true }], pts: [{ l: '', x: T0, y: H, g: true }] } },
      items: [
        { q: '水面が上がっているとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${c}x$，$0\\leqq x\\leqq ${T0}$`, sp: 12, pts: 5 },
        { q: `水面の高さが ${h1} cm になるのは，水を入れはじめてから何分後ですか。`, a: `$${c}x=${h1}$ より $x=${t1}$（${t1} 分後）`, sp: 10, pts: 4 },
        { q: `水を入れはじめてから ${t3} 分後の水面の高さは何 cm ですか。`, a: `${T0} 分後に満水（${H} cm）になり，そのあとは変わらないから ${H} cm`, sp: 10, pts: 4 },
      ],
      spec: { H, c, T0, h1, t1, t3 },
    };
  } });

/* ---- 座標平面上の三角形の面積 ---- */
T({ id: 'hirei_g_tri_axis', unit: 'hirei', name: '座標平面上の三角形の面積', level: 2, instr: '次の問いに答えなさい。ただし，座標の 1 目もりを 1 cm とします。', grid: 1, sp: 12, pts: 5, kw: '座標 三角形 面積 底辺 高さ',
  gen(r) {
    const horiz = r.chance(0.6);
    const o = tryUntil(() => {
      const s1 = r.int(-6, 6), s2 = r.int(-6, 6), c0 = r.int(-6, 6), t = r.int(-6, 6);
      return { s1, s2, c0, t };
    }, (v) => Math.abs(v.s1 - v.s2) >= 3 && Math.abs(v.t - v.c0) >= 2 && Math.abs(v.t - v.c0) <= 7);
    const A = horiz ? [o.s1, o.c0] : [o.c0, o.s1], B = horiz ? [o.s2, o.c0] : [o.c0, o.s2], C = horiz ? [r.int(-6, 6), o.t] : [o.t, r.int(-6, 6)];
    const base = Math.abs(o.s1 - o.s2), hh = Math.abs(o.t - o.c0), area = F(base * hh, 2);
    return {
      q: `右の図の三角形 ABC の面積を求めなさい。`,
      a: `底辺 AB $=${base}$ cm，高さ $=${hh}$ cm だから，$\\frac{1}{2}\\times ${base}\\times ${hh}=${tx(area)}$（cm²）`,
      fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: -7, ymax: 7, cell: 19, polys: [{ p: [A, B, C], n: ['A', 'B', 'C'] }] } },
      spec: { A, B, C, area: area.v },
    };
  } });

/* ---- 対称な点の座標 ---- */
T({ id: 'hirei_g_sym', kind: 'block', unit: 'hirei', name: '対称な点の座標', level: 1, kw: '座標 対称 x軸 y軸 原点 対称移動',
  gen(r) {
    const a = r.nz(-5, 5), b = r.nz(-5, 5);
    return {
      instr: `右の図の点 A の座標は $(${a},${b})$ です。次の点の座標を答えなさい。`,
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 20, pts: [{ l: 'A', x: a, y: b }], apts: [{ l: 'B', x: a, y: -b }, { l: 'C', x: -a, y: b }, { l: 'D', x: -a, y: -b }] } },
      items: [
        { q: '点 A と $x$ 軸について対称な点 B', a: `B$(${a},${-b})$`, sp: 6, pts: 3 },
        { q: '点 A と $y$ 軸について対称な点 C', a: `C$(${-a},${b})$`, sp: 6, pts: 3 },
        { q: '点 A と原点について対称な点 D', a: `D$(${-a},${-b})$`, sp: 6, pts: 3 },
      ],
      spec: { a, b },
    };
  } });

/* ---- 変域つきの比例のグラフ ---- */
T({ id: 'hirei_g_range', kind: 'block', unit: 'hirei', name: '変域つきの比例のグラフ', level: 2, kw: '比例 グラフ 変域 線分 式',
  gen(r) {
    const a = r.pick([F(1), F(2), F(3), F(-1), F(-2), F(-3), F(1, 2), F(-1, 2)]);
    const o = tryUntil(() => ({ p: r.int(-3, 0), q: r.int(1, 4) }), (v) => Math.abs(a.mul(v.p).v) <= 6 && Math.abs(a.mul(v.q).v) <= 6 && (a.d === 1 || (v.p % 2 === 0 && v.q % 2 === 0)) && v.p !== v.q);
    const yp = a.mul(o.p), yq = a.mul(o.q), lo = yp.cmp(yq) < 0 ? yp : yq, hi = yp.cmp(yq) < 0 ? yq : yp;
    return {
      instr: `右の図の線分は，$y$ が $x$ に比例する関数のグラフのうち，$x$ の変域が $${o.p}\\leqq x\\leqq ${o.q}$ の部分です。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 20, polys: [{ p: [[o.p, yp.v], [o.q, yq.v]], open: true }], pts: [{ l: '', x: o.p, y: yp.v }, { l: 'Q', x: o.q, y: yq.v, co: true }] } },
      items: [
        { q: '$y$ を $x$ の式で表しなさい。', a: `$${propEq(a)}$`, sp: 10, pts: 4 },
        { q: '$y$ の変域を求めなさい。', a: `$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`, sp: 10, pts: 5 },
      ],
      spec: { n: a.n, d: a.d, p: o.p, q: o.q, lo: lo.v, hi: hi.v, yq: yq.v },
    };
  } });

/* ---- 反比例の利用（長方形の縦と横） ---- */
T({ id: 'hirei_g_inv_word', kind: 'block', unit: 'hirei', name: '反比例のグラフの利用（面積が一定の長方形）', level: 2, kw: '反比例 グラフ 利用 長方形 面積 縦 横 変域',
  gen(r) {
    const S = r.pick([12, 16, 18, 20, 24]), ds = divisors(S).filter((d) => d >= 2 && S / d >= 2 && d <= 12 && S / d <= 12);
    const x0 = r.pick(ds), s = r.pick(ds.filter((d) => d !== x0));
    const [lo, hi] = tryUntil(() => { const p = r.pick(ds), q = r.pick(ds); return [p, q]; }, (v) => v[0] < v[1]);
    return {
      instr: `面積が ${S} cm² の長方形の縦の長さを $x$ cm，横の長さを $y$ cm とします。右の図は，$x$ と $y$ の関係を表したグラフです。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 13, ymin: 0, ymax: 13, cell: 17, fns: [{ l: '', e: `${S}/x` }], pts: [{ l: '', x: x0, y: S / x0, g: true }] } },
      items: [
        { q: '$y$ を $x$ の式で表しなさい。', a: `$y=\\frac{${S}}{x}$`, sp: 10, pts: 4 },
        { q: `縦の長さが ${s} cm のとき，横の長さは何 cm ですか。`, a: `$y=\\frac{${S}}{${s}}=${tx(F(S, s))}$（${tx(F(S, s))} cm）`, sp: 10, pts: 4 },
        { q: `縦の長さを ${lo} cm 以上 ${hi} cm 以下にするとき，横の長さの範囲を求めなさい。`, a: `$${tx(F(S, hi))}\\leqq y\\leqq ${tx(F(S, lo))}$（cm）`, sp: 12, pts: 5 },
      ],
      spec: { S, x0, s, lo, hi },
    };
  } });

/* ---- 直線上を動く点と三角形の面積（文字を使って表す） ---- */
T({ id: 'hirei_g_area_point', kind: 'block', unit: 'hirei', name: '直線上の点と三角形の面積', level: 3, kw: '比例 直線 座標 三角形 面積 文字 入試 点の座標',
  gen(r) {
    const m = r.pick([F(1), F(2), F(3), F(1, 2), F(3, 2)]), a = r.pick([4, 6, 8]);
    const t = m.d === 1 ? r.int(1, 4) : m.d * r.int(1, 2), y = m.mul(t);
    if (Math.abs(y.v) > 8 || t > 9) return this.gen(r);
    const S0 = F(a, 2).mul(y);
    const tdraw = tryUntil(() => (m.d === 1 ? r.int(1, 5) : m.d * r.int(1, 3)), (v) => v !== t && Math.abs(m.mul(v).v) <= 8);
    return {
      instr: `右の図で，直線 $\\ell$ は $${propEq(m)}$ のグラフ，点 A は $x$ 軸上の点で A$(${a},0)$ です。点 P は直線 $\\ell$ 上の $x$ 座標が正の点で，その $x$ 座標を $t$ とします。次の問いに答えなさい。ただし，座標の 1 目もりを 1 cm とします。`,
      fig: { t: 'coord', p: { xmin: -1, xmax: 10, ymin: -1, ymax: 9, cell: 22, fns: [{ l: 'ℓ', e: fnStr(m) }], pts: [{ l: 'A', x: a, y: 0 }, { l: 'P', x: tdraw, y: m.mul(tdraw).v }], apts: [{ l: 'P′', x: t, y: y.v }], apolys: [{ p: [[0, 0], [a, 0], [t, y.v]], n: [] }] } },
      items: [
        { q: '点 P の $y$ 座標を，$t$ を使って表しなさい。', a: `$${polyTx([[m, 't']])}$`, sp: 8, pts: 3 },
        { q: '三角形 OAP の面積を，$t$ を使って表しなさい。', a: `底辺 OA $=${a}$ cm，高さ $=${polyTx([[m, 't']])}$ cm だから，$\\frac{1}{2}\\times ${a}\\times ${m.d === 1 && m.n === 1 ? 't' : '(' + polyTx([[m, 't']]) + ')'}=${polyTx([[F(a, 2).mul(m), 't']])}$（cm²）`, sp: 12, pts: 5 },
        { q: `三角形 OAP の面積が $${tx(S0)}$ cm² になるとき，点 P の座標を求めなさい。`, a: (F(a, 2).mul(m).eq(1) ? `面積は $t$ cm² だから $t=${t}$。` : `$${polyTx([[F(a, 2).mul(m), 't']])}=${tx(S0)}$ より $t=${t}$。`) + `P$(${t},${tx(y)})$`, sp: 14, pts: 6 },
      ],
      spec: { m: [m.n, m.d], a, t, y: y.v, S0: S0.v },
    };
  } });

