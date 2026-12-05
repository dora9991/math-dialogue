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
      e: `【考え方】原点を通る直線 $y=ax$ は，グラフが通る点の座標から $a=\\frac{y}{x}$ を求めて式と見くらべる。（右上がりなら $a>0$，右下がりなら $a<0$）\n${L.map((z) => `${z.l}：点 $(${z.f.d},${z.f.n})$ を通るから $a=\\frac{${z.f.n}}{${z.f.d}}${z.f.d === 1 ? '=' + z.f.n : ''}$ で $${propEq(z.f)}$`).join('\n')}\nよって，${L.map((z) => `${z.l}は $${propEq(z.f)}$`).join('，')}`,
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
      e: `【考え方】反比例 $y=\\frac{a}{x}$ のグラフは，通る点の座標から $a=xy$ を求めて式と見くらべる。（第 1・第 3 象限にあれば $a>0$，第 2・第 4 象限にあれば $a<0$）\n${L.map((z) => `${z.l}：点 $(${z.pt[0]},${z.pt[1]})$ を通るから $a=${z.pt[0]}\\times ${txp(z.pt[1])}=${z.k}$ で $y=${invTx(z.k)}$`).join('\n')}\nよって，${L.map((z) => `${z.l}は $y=${invTx(z.k)}$`).join('，')}`,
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
        { q: '直線 $\\ell$ の式を，$y=ax$ の形で求めなさい。', a: `$${propEq(f)}$`, e: `【考え方】原点を通る比例のグラフだから $y=ax$ とおき，点 A の座標を代入して $a$ を求める。\n$x=${A[0]}$，$y=${A[1]}$ を代入すると $${A[1]}=${hCf(A[0])}a$\n$a=${tx(f)}$\nよって $${propEq(f)}$`, sp: 10, pts: 4 },
        { q: `直線 $\\ell$ 上の点 B の $x$ 座標が $${xB}$ のとき，点 B の $y$ 座標を求めなさい。`, a: `$y=${tx(yB)}$`, e: `【考え方】点 B は直線 $\\ell$ 上の点だから，式 $${propEq(f)}$ に $x$ 座標を代入する。\n$x=${xB}$ を代入すると $y=${txp(f)}\\times ${txp(xB)}=${tx(yB)}$\nよって $y=${tx(yB)}$`, sp: 10, pts: 4 },
        { q: `直線 $\\ell$ 上の点 C の $y$ 座標が $${yC}$ のとき，点 C の $x$ 座標を求めなさい。`, a: `$x=${tx(xC)}$`, e: `【考え方】点 C は直線 $\\ell$ 上の点だから，式 $${propEq(f)}$ に $y$ 座標を代入して $x$ を求める。\n$y=${yC}$ を代入すると $${yC}=${hCf(f)}x$\n${Math.abs(f.v) === 1 ? '$x$ について解くと' : `両辺を $${txp(f)}$ でわって`} $x=${tx(xC)}$\nよって $x=${tx(xC)}$`, sp: 10, pts: 4 },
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
        { q: 'この反比例の式を求めなさい。', a: `$y=\\frac{${k}}{x}$`, e: `【考え方】反比例だから $y=\\frac{a}{x}$ とおき，曲線上の点 P の座標から $a=xy$ を求める。\n点 P$(${a},${b})$ より $a=${a}\\times ${b}=${k}$\nよって $y=\\frac{${k}}{x}$`, sp: 10, pts: 4 },
        { q: '四角形 OAPB の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。', a: `$${k}$ cm²`, e: `【考え方】PA は $x$ 軸に，PB は $y$ 軸に垂直だから，四角形 OAPB は長方形。\n点 A は $(${a},0)$，点 B は $(0,${b})$ だから OA $=${a}$ cm，OB $=${b}$ cm\n$${a}\\times ${b}=${k}$\nよって $${k}$ cm²（比例定数 $a=xy$ と等しい）`, sp: 10, pts: 4 },
        { q: '曲線上の点で，$x$ 座標，$y$ 座標がともに正の整数である点は，点 P をふくめて全部で何個ありますか。', a: `${lat.length} 個`, e: `【考え方】$xy=${k}$ となる正の整数の組 $(x,y)$ を，$x$ が小さい順にさがす。\n${k} の約数を $x$ とすると，$y=\\frac{${k}}{x}$ だから\n${lat.map((z) => `$(${z[0]},${z[1]})$`).join('，')}\nよって ${lat.length} 個`, sp: 12, pts: 5 },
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
        { q: '点 A の座標を求めなさい。', a: `A$(${x0},${y0})$`, e: `【考え方】点 A は直線 $\\ell$ と曲線 $m$ の交点だから，図から交点の座標を読み，両方の式に代入して確かめる。\n図より，2 つのグラフは点 $(${x0},${y0})$ で交わっている。\n$y=${a === 1 ? '' : a}x$ に $x=${x0}$ を代入すると $y=${y0}$\n$y=\\frac{${k}}{x}$ に $x=${x0}$ を代入すると $y=${y0}$\nよって A$(${x0},${y0})$`, sp: 8, pts: 4 },
        { q: '点 P，点 Q の座標をそれぞれ求めなさい。', a: `P$(${P[0]},${P[1]})$，Q$(${Q[0]},${Q[1]})$`, e: `【考え方】P，Q の $x$ 座標は ${t}。P は直線 $\\ell$ 上，Q は曲線 $m$ 上だから，それぞれの式に $x=${t}$ を代入する。\nP：$y=${a}\\times ${t}=${P[1]}$ より P$(${P[0]},${P[1]})$\nQ：$y=\\frac{${k}}{${t}}=${Q[1]}$ より Q$(${Q[0]},${Q[1]})$`, sp: 10, pts: 4 },
        { q: '線分 PQ の長さを求めなさい。', a: `$${len}$ cm`, e: `【考え方】P，Q は同じ直線 $x=${t}$ 上にあるから，PQ の長さは $y$ 座標の差。\nP の $y$ 座標は ${P[1]}，Q の $y$ 座標は ${Q[1]}\n$${Math.max(P[1], Q[1])}-${Math.min(P[1], Q[1])}=${len}$\nよって ${len} cm`, sp: 10, pts: 4 },
        { q: '三角形 OPQ の面積を求めなさい。', a: `$${tx(F(len * t, 2))}$ cm²`, e: `【考え方】PQ は $y$ 軸に平行だから，PQ を底辺とすると，高さは O から直線 $x=${t}$ までの距離。\n底辺 PQ $=${len}$ cm，高さ $=${t}$ cm\n$\\frac{1}{2}\\times ${len}\\times ${t}=${tx(F(len * t, 2))}$\nよって $${tx(F(len * t, 2))}$ cm²`, sp: 16, pts: 6 },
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
        { q: '点 P が辺 BC 上を動くとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${c === 1 ? '' : c}x$，変域は $0\\leqq x\\leqq ${tB}$`, e: `【考え方】辺 BC 上では，三角形 ABP の底辺を AB，高さを BP とする。BP は（速さ）×（時間）で表す。\n$x$ 秒後の BP $=${v === 1 ? '' : v}x$ cm\n$y=\\frac{1}{2}\\times ${a}\\times ${v === 1 ? '' : v}x=${c === 1 ? '' : c}x$\n点 P が C に着くのは $${b}\\div ${v}=${tB}$（秒後）だから，変域は $0\\leqq x\\leqq ${tB}$`, sp: 14, pts: 5 },
        { q: `$x=${s}$ のときの $y$ の値を求めなさい。`, a: `$y=${yS}$`, e: `【考え方】点 P は辺 BC 上にあるから，$y=${c === 1 ? '' : c}x$ に $x=${s}$ を代入する。\n$y=${c}\\times ${s}=${yS}$\nよって $y=${yS}$`, sp: 10, pts: 4 },
        { q: '点 P が辺 CD 上を動くとき，$y$ の値を求めなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${S}$，変域は $${tB}\\leqq x\\leqq ${tEnd}$`, e: `【考え方】辺 CD 上では，P が動いても底辺 AB と，AB から P までの高さ（BC の長さ）は変わらない。\n底辺 AB $=${a}$ cm，高さ BC $=${b}$ cm だから $y=\\frac{1}{2}\\times ${a}\\times ${b}=${S}$\nP が D に着くのは $(${b}+${a})\\div ${v}=${tEnd}$（秒後）\nよって $y=${S}$，変域は $${tB}\\leqq x\\leqq ${tEnd}$`, sp: 12, pts: 5 },
        { q: '$x$ と $y$ の関係を表すグラフを，右の図にかきなさい。', a: '（図の赤い折れ線）原点と点 $(' + tB + ',' + S + ')$ を結ぶ線分と，点 $(' + tB + ',' + S + ')$ から $x=' + tEnd + '$ まで $x$ 軸に平行な線分', e: `【考え方】$0\\leqq x\\leqq ${tB}$ では $y=${c === 1 ? '' : c}x$（原点を通る直線の一部），$${tB}\\leqq x\\leqq ${tEnd}$ では $y=${S}$（$x$ 軸に平行）。\n原点 $(0,0)$ と点 $(${tB},${S})$ を線分でむすぶ。\n点 $(${tB},${S})$ と点 $(${tEnd},${S})$ を線分でむすぶ。`, fig: plane, sp: 4, pts: 6 },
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
        { q: 'A さん，B さんの歩く速さは，それぞれ分速何 m ですか。', a: `A さん：分速 ${va} m，B さん：分速 ${vb} m`, e: `【考え方】速さ $=$ 道のり $\\div$ 時間。グラフが通る，目もりの交点にある点を読む。\nA さん：${xa} 分で ${va * xa} m 進むから $${va * xa}\\div ${xa}=${va}$（分速 ${va} m）\nB さん：${xb} 分で ${vb * xb} m 進むから $${vb * xb}\\div ${xb}=${vb}$（分速 ${vb} m）`, sp: 10, pts: 4 },
        { q: '出発してから $x$ 分後の，2 人の間の道のりを $y$ m として，$y$ を $x$ の式で表しなさい。', a: `$y=${diff}x$`, e: `【考え方】同じ場所から同じ方向に進むから，2 人の間の道のりは進んだ道のりの差。\n$x$ 分後に A さんは $${va}x$ m，B さんは $${vb}x$ m 進む。\n$y=${vb}x-${va}x=${diff}x$\nよって $y=${diff}x$`, sp: 10, pts: 4 },
        { q: `出発して ${s} 分後，2 人の間の道のりは何 m ですか。`, a: `${diff * s} m`, e: `【考え方】$y=${diff}x$ に $x$ の値を代入する。\n$x=${s}$ を代入すると $y=${diff}\\times ${s}=${diff * s}$\nよって ${diff * s} m`, sp: 10, pts: 4 },
        { q: `2 人の間の道のりが ${D} m になるのは，出発してから何分後ですか。`, a: `${j} 分後`, e: `【考え方】$y=${diff}x$ に $y$ の値を代入して，$x$ を求める。\n$y=${D}$ を代入すると $${D}=${diff}x$\n$x=${j}$\nよって ${j} 分後`, sp: 12, pts: 5 },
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
        { q: '水面が上がっているとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${c}x$，$0\\leqq x\\leqq ${T0}$`, e: `【考え方】水面が上がっているところは原点を通る直線だから $y=ax$。通る点の座標から $a$ を求める。\nグラフは点 $(${T0},${H})$ を通るから $${H}=${T0}a$ より $a=${c}$\nよって $y=${c}x$\n水面が上がるのは ${T0} 分後（満水）までだから $0\\leqq x\\leqq ${T0}$`, sp: 12, pts: 5 },
        { q: `水面の高さが ${h1} cm になるのは，水を入れはじめてから何分後ですか。`, a: `${t1} 分後`, e: `【考え方】水面が上がっている間の式 $y=${c}x$ に $y$ の値を代入する。\n$y=${h1}$ を代入すると $${h1}=${c}x$\n$x=${t1}$\n$${t1}\\leqq ${T0}$ だから問題に合う。\nよって ${t1} 分後`, sp: 10, pts: 4 },
        { q: `水を入れはじめてから ${t3} 分後の水面の高さは何 cm ですか。`, a: `${H} cm`, e: `【考え方】${t3} 分は，水面が上がる変域 $0\\leqq x\\leqq ${T0}$ の外にあるので，グラフの水平な部分を読む。\n${T0} 分後に満水（${H} cm）になり，そのあとは高さが変わらない。\nよって ${H} cm`, sp: 10, pts: 4 },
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
      a: `$${tx(area)}$ cm²`,
      e: horiz
        ? `【考え方】図から頂点の座標を読む。A，B の $y$ 座標が等しいので，AB を底辺（$x$ 軸に平行）とし，高さは C と直線 AB の $y$ 座標の差。\nA$(${A[0]},${A[1]})$，B$(${B[0]},${B[1]})$，C$(${C[0]},${C[1]})$\n底辺 AB $=|${A[0]}-${txp(B[0])}|=${base}$ cm\n高さ $=|${C[1]}-${txp(A[1])}|=${hh}$ cm\n$\\frac{1}{2}\\times ${base}\\times ${hh}=${tx(area)}$\nよって $${tx(area)}$ cm²`
        : `【考え方】図から頂点の座標を読む。A，B の $x$ 座標が等しいので，AB を底辺（$y$ 軸に平行）とし，高さは C と直線 AB の $x$ 座標の差。\nA$(${A[0]},${A[1]})$，B$(${B[0]},${B[1]})$，C$(${C[0]},${C[1]})$\n底辺 AB $=|${A[1]}-${txp(B[1])}|=${base}$ cm\n高さ $=|${C[0]}-${txp(A[0])}|=${hh}$ cm\n$\\frac{1}{2}\\times ${base}\\times ${hh}=${tx(area)}$\nよって $${tx(area)}$ cm²`,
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
        { q: '点 A と $x$ 軸について対称な点 B', a: `B$(${a},${-b})$`, e: `【考え方】$x$ 軸について対称な点は，$x$ 座標は同じで，$y$ 座標の符号が反対になる。\nA$(${a},${b})$ の $y$ 座標 $${b}$ の符号を変える。\nよって B$(${a},${-b})$`, sp: 6, pts: 3 },
        { q: '点 A と $y$ 軸について対称な点 C', a: `C$(${-a},${b})$`, e: `【考え方】$y$ 軸について対称な点は，$y$ 座標は同じで，$x$ 座標の符号が反対になる。\nA$(${a},${b})$ の $x$ 座標 $${a}$ の符号を変える。\nよって C$(${-a},${b})$`, sp: 6, pts: 3 },
        { q: '点 A と原点について対称な点 D', a: `D$(${-a},${-b})$`, e: `【考え方】原点について対称な点は，$x$ 座標，$y$ 座標の符号がどちらも反対になる。\nA$(${a},${b})$ の $x$ 座標 $${a}$，$y$ 座標 $${b}$ の符号をどちらも変える。\nよって D$(${-a},${-b})$`, sp: 6, pts: 3 },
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
        { q: '$y$ を $x$ の式で表しなさい。', a: `$${propEq(a)}$`, e: `【考え方】比例のグラフだから $y=ax$ とおき，線分が通る点 Q の座標を代入して $a$ を求める。\n点 Q$(${o.q},${tx(yq)})$ を通るから ${o.q === 1 ? '' : `$${tx(yq)}=${o.q}a$\n`}$a=${tx(a)}$\nよって $${propEq(a)}$`, sp: 10, pts: 4 },
        { q: '$y$ の変域を求めなさい。', a: `$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`, e: `【考え方】直線の一部だから，$x$ の変域の両端の点の $y$ 座標を比べる。\n$x=${o.p}$ のとき $y=${tx(yp)}$，$x=${o.q}$ のとき $y=${tx(yq)}$\n比例定数が${a.n > 0 ? '正' : '負'}だから，$x$ が増えると $y$ は${a.n > 0 ? '増える' : '減る'}。\nよって $${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`, sp: 10, pts: 5 },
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
        { q: '$y$ を $x$ の式で表しなさい。', a: `$y=\\frac{${S}}{x}$`, e: `【考え方】長方形の面積は（縦）×（横）だから，$xy=${S}$ が成り立つ。\n$y$ について解くと $y=\\frac{${S}}{x}$（反比例）`, sp: 10, pts: 4 },
        { q: `縦の長さが ${s} cm のとき，横の長さは何 cm ですか。`, a: `$${tx(F(S, s))}$ cm`, e: `【考え方】$y=\\frac{${S}}{x}$ に $x$ の値を代入する。\n$x=${s}$ を代入すると $y=\\frac{${S}}{${s}}=${tx(F(S, s))}$\nよって $${tx(F(S, s))}$ cm`, sp: 10, pts: 4 },
        { q: `縦の長さを ${lo} cm 以上 ${hi} cm 以下にするとき，横の長さの範囲を求めなさい。`, a: `$${tx(F(S, hi))}\\leqq y\\leqq ${tx(F(S, lo))}$（cm）`, e: `【考え方】$x>0$ では，$x$ が増えると $y$ は減る。両端の値を代入して比べる。\n$x=${lo}$ のとき $y=\\frac{${S}}{${lo}}=${tx(F(S, lo))}$\n$x=${hi}$ のとき $y=\\frac{${S}}{${hi}}=${tx(F(S, hi))}$\nよって $${tx(F(S, hi))}\\leqq y\\leqq ${tx(F(S, lo))}$（cm）`, sp: 12, pts: 5 },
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
        { q: '点 P の $y$ 座標を，$t$ を使って表しなさい。', a: `$${polyTx([[m, 't']])}$`, e: `【考え方】点 P は直線 $\\ell$ 上の点だから，$y=${polyTx([[m, 'x']])}$ に $x=t$ を代入すると $y$ 座標が $t$ で表せる。\n$x=t$ を代入して $y=${polyTx([[m, 't']])}$\nよって $${polyTx([[m, 't']])}$`, sp: 8, pts: 3 },
        { q: '三角形 OAP の面積を，$t$ を使って表しなさい。', a: `$${polyTx([[F(a, 2).mul(m), 't']])}$ cm²`, e: `【考え方】OA は $x$ 軸上にあるから，OA を底辺，点 P の $y$ 座標を高さとする。\n底辺 OA $=${a}$ cm，高さ $=${polyTx([[m, 't']])}$ cm（$t>0$ だから正）\n$\\frac{1}{2}\\times ${a}\\times ${m.d === 1 && m.n === 1 ? 't' : '(' + polyTx([[m, 't']]) + ')'}=${polyTx([[F(a, 2).mul(m), 't']])}$\nよって $${polyTx([[F(a, 2).mul(m), 't']])}$ cm²`, sp: 12, pts: 5 },
        { q: `三角形 OAP の面積が $${tx(S0)}$ cm² になるとき，点 P の座標を求めなさい。`, a: `P$(${t},${tx(y)})$`, e: `【考え方】面積を表す式 $${polyTx([[F(a, 2).mul(m), 't']])}$ が $${tx(S0)}$ に等しいとして，$t$ を求める。\n${F(a, 2).mul(m).eq(1) ? `面積は $t$ cm² だから $t=${t}$` : `$${polyTx([[F(a, 2).mul(m), 't']])}=${tx(S0)}$ より $t=${t}$`}\nこのとき $y=${polyTx([[m, 't']])}$ に $t=${t}$ を代入して $y=${tx(y)}$\nよって P$(${t},${tx(y)})$`, sp: 14, pts: 6 },
      ],
      spec: { m: [m.n, m.d], a, t, y: y.v, S0: S0.v },
    };
  } });

