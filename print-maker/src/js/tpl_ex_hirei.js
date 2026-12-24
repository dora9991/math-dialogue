/* ================================================================
   比例・反比例（入試レベル）：座標・グラフ・図形との融合
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const exCell = (n) => Math.max(14, Math.min(24, Math.floor(270 / n)));
const exT = (k, v) => (k === 1 ? v : k + v); /* 係数（正）と文字 */

/* ---- 反比例のグラフ上の 2 点と三角形（台形で考える） ---- */
T({ id: 'hirei_ex_trap', kind: 'block', unit: 'hirei', name: '反比例のグラフ上の 2 点と三角形の面積', level: 4, kw: '入試 反比例 グラフ 三角形 面積 台形 等積 座標',
  gen(r) {
    const o = tryUntil(() => {
      const k = r.pick([12, 18, 24, 30, 36]), ds = divisors(k).filter((d) => d <= 12 && k / d <= 12);
      const [x1, x2] = r.sample(ds, 2).sort((p, q) => p - q); return { k, x1, x2 };
    }, (v) => v.x2 - v.x1 >= 2 && v.k / v.x1 - v.k / v.x2 >= 2 && ((v.k / v.x1 + v.k / v.x2) * (v.x2 - v.x1)) / (v.k / v.x2) <= 13);
    const { k, x1, x2 } = o, y1 = k / x1, y2 = k / x2, S = F((y1 + y2) * (x2 - x1), 2), xP = S.mul(2).div(y2);
    const xm = Math.max(x2 + 1, Math.ceil(xP.v) + 1, 6), ym = Math.max(y1 + 1, 6), n = Math.max(xm, ym);
    return {
      instr: `右の図で，曲線は反比例のグラフで，2 点 A，B はこの曲線上の点です。点 A の座標は $(${x1},${y1})$，点 B の $x$ 座標は ${x2} です。座標の 1 目もりを 1 cm として，次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: ym, cell: exCell(n), fns: [{ l: '', e: `${k}/x` }], pts: [{ l: 'A', x: x1, y: y1 }, { l: 'B', x: x2, y: y2 }], polys: [{ p: [[0, 0], [x1, y1], [x2, y2]] }],
        apts: [{ l: 'P', x: xP.v, y: 0 }], apolys: [{ p: [[x1, y1], [x1, 0]], open: true, dash: true }, { p: [[x2, y2], [x2, 0]], open: true, dash: true }] } },
      items: [
        { q: 'この反比例の式を求めなさい。', a: `$y=\\frac{${k}}{x}$`, e: `【考え方】反比例だから $y=\\frac{a}{x}$ とおき，点 A の座標から $a=xy$ を求める。\n$a=${x1}\\times ${y1}=${k}$\nよって $y=\\frac{${k}}{x}$`, sp: 8, pts: 3 },
        { q: '点 B の $y$ 座標を求めなさい。', a: `$y=${y2}$`, e: `【考え方】点 B は曲線 $y=\\frac{${k}}{x}$ 上の点だから，$x$ 座標を式に代入する。\n$x=${x2}$ を代入すると $y=\\frac{${k}}{${x2}}=${y2}$\nよって $y=${y2}$`, sp: 8, pts: 3 },
        { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, e: `【考え方】A，B から $x$ 軸に垂線 AA′，BB′ をひく。反比例のグラフ上の点では $xy=${k}$ が一定だから，△OAA′ と △OBB′ の面積が等しくなることを使う。\n△OAA′ $=\\frac{1}{2}\\times ${x1}\\times ${y1}=${k / 2}$，△OBB′ $=\\frac{1}{2}\\times ${x2}\\times ${y2}=${k / 2}$\n四角形 OABB′ の面積は，△OAB $+$ △OBB′ $=$ △OAA′ $+$ 台形 AA′B′B\n△OAA′ $=$ △OBB′ だから △OAB $=$ 台形 AA′B′B\n$(${y1}+${y2})\\times (${x2}-${x1})\\div 2=${tx(S)}$\nよって $${tx(S)}$ cm²`, sp: 22, pts: 6 },
        { q: '$x$ 軸上の $x$ 座標が正の部分に点 P をとり，△OBP の面積が △OAB の面積と等しくなるようにします。点 P の $x$ 座標を求めなさい。', a: `$${tx(xP)}$`, e: `【考え方】OP を底辺，点 B の $y$ 座標 ${y2} を高さとして，△OBP の面積を $x$ 座標 $t$ で表す。\nP の $x$ 座標を $t$ とすると，△OBP $=\\frac{1}{2}\\times t\\times ${y2}$\n△OAB の面積 $${tx(S)}$ に等しいから $\\frac{1}{2}\\times t\\times ${y2}=${tx(S)}$\n$t=${tx(xP)}$\nよって $${tx(xP)}$`, sp: 16, pts: 6 },
      ], spec: { k, x1, x2, S: S.v, xP: xP.v },
    };
  } });

/* ---- 比例と反比例の交点（原点について対称）と三角形 ---- */
T({ id: 'hirei_ex_sym', kind: 'block', unit: 'hirei', name: '比例と反比例の交点と三角形の面積', level: 4, kw: '入試 比例 反比例 交点 原点 対称 三角形 面積 座標',
  gen(r) {
    const o = tryUntil(() => ({ xA: r.int(1, 4), yA: r.int(1, 6), c: r.int(2, 4) }), (v) => v.xA !== v.yA && v.xA * v.yA >= 4 && v.xA * v.yA <= 20);
    const { xA, yA, c } = o, a = F(yA, xA), b = xA * yA, S = c * xA;
    return {
      instr: `右の図で，直線 $\\ell$ は比例 $y=ax$ のグラフ，曲線 $m$ は反比例 $y=\\frac{b}{x}$ のグラフで，2 つのグラフは 2 点 A，B で交わっています。点 A の座標は $(${xA},${yA})$ です。また，点 C は $y$ 軸上の点で，座標は $(0,${c})$ です。座標の 1 目もりを 1 cm として，次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 17, fns: [{ l: 'ℓ', e: `${yA}/${xA}*x` }, { l: 'm', e: `${b}/x` }], pts: [{ l: 'A', x: xA, y: yA }, { l: 'B', x: -xA, y: -yA }, { l: 'C', x: 0, y: c }], polys: [{ p: [[xA, yA], [-xA, -yA], [0, c]] }], apts: [{ l: 'D', x: 0, y: -2 * c }] } },
      items: [
        { q: '$a$，$b$ の値を求めなさい。', a: `$a=${tx(a)}$，$b=${b}$`, e: `【考え方】2 つのグラフはどちらも点 A を通るから，A の座標を式に代入して $a$，$b$ を求める。\n$y=ax$ に $x=${xA}$，$y=${yA}$ を代入すると ${xA === 1 ? '' : `$${yA}=${xA}a$ より `}$a=${tx(a)}$\n$y=\\frac{b}{x}$ より $b=xy=${xA}\\times ${yA}=${b}$\nよって $a=${tx(a)}$，$b=${b}$`, sp: 10, pts: 4 },
        { q: '点 B の座標を求めなさい。', a: `B$(${-xA},${-yA})$`, e: `【考え方】比例のグラフも反比例のグラフも原点について対称だから，交点 A，B も原点について対称。\n原点について対称な点は，$x$ 座標，$y$ 座標の符号がどちらも反対になる。\nA$(${xA},${yA})$ より B$(${-xA},${-yA})$`, sp: 10, pts: 4 },
        { q: '△ABC の面積を求めなさい。', a: `$${S}$ cm²`, e: `【考え方】A と B は原点について対称だから，線分 AB は原点 O を通る。△ABC を △OAC と △OBC に分け，OC $=${c}$ cm を共通の底辺とする。\n△OAC の高さは A の $x$ 座標 ${xA}，△OBC の高さは B の $x$ 座標の絶対値 ${xA}\n$\\frac{1}{2}\\times ${c}\\times ${xA}+\\frac{1}{2}\\times ${c}\\times ${xA}=${S}$\nよって $${S}$ cm²`, sp: 16, pts: 5 },
        { q: '$y$ 軸上の $y$ 座標が負の部分に点 D をとり，△ABD の面積が △ABC の面積の 2 倍になるようにします。点 D の座標を求めなさい。', a: `D$(0,${-2 * c})$`, e: `【考え方】C のときと同じく，△ABD を △OAD と △OBD に分け，OD を底辺とする。\n△ABD $=\\frac{1}{2}\\times \\mathrm{OD}\\times ${xA}\\times 2=${exT(xA, '\\mathrm{OD}')}$\n△ABC の 2 倍は $${S}\\times 2=${2 * S}$ だから $${exT(xA, '\\mathrm{OD}')}=${2 * S}$\nOD $=${2 * c}$（D は $y$ 座標が負）\nよって D$(0,${-2 * c})$`, sp: 16, pts: 6 },
      ], spec: { xA, yA, c },
    };
  } });

/* ---- 2 本の比例のグラフと正方形 ---- */
T({ id: 'hirei_ex_square', kind: 'block', unit: 'hirei', name: '2 つの比例のグラフと正方形', level: 4, kw: '入試 比例 グラフ 正方形 座標 文字 比例定数',
  gen(r) {
    const p = r.pick([1, 2, 3]), t0 = r.int(1, p === 1 ? 5 : p === 2 ? 4 : 3), s = p * t0, S = s * s, a = F(p, p + 1);
    const tf = t0, A = [tf, p * tf], B = [tf, 0], C = [(p + 1) * tf, 0], D = [(p + 1) * tf, p * tf], xm = C[0] + 2, ym = A[1] + 2;
    return {
      instr: `右の図で，直線 $\\ell$ は $y=${exT(p, 'x')}$，直線 $m$ は $y=ax$ のグラフです。点 A は $\\ell$ 上，点 D は $m$ 上にあり，点 B，C は $x$ 軸上にあります。四角形 ABCD は正方形で，辺 AB は $y$ 軸に平行です。点 A の $x$ 座標は正とします。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: ym, cell: Math.max(14, Math.min(44, Math.floor(260 / Math.max(xm, ym)))), grid: false, ticks: false, fns: [{ l: 'ℓ', e: `${p}*x` }, { l: 'm', e: `${p}/${p + 1}*x` }], polys: [{ p: [A, B, C, D], n: ['A', 'B', 'C', 'D'] }] } },
      items: [
        { q: '点 A の $x$ 座標を $t$ とするとき，点 D の座標を $t$ を使って表しなさい。', a: `D$(${p + 1}t,${exT(p, 't')})$`, e: `【考え方】A は直線 $\\ell$ 上の点だから $y$ 座標を $t$ で表し，正方形の辺の長さから D の座標を求める。\nA$(t,${exT(p, 't')})$ だから，AB $=${exT(p, 't')}$（B は $x$ 軸上で B$(t,0)$）\n正方形だから AD $=${exT(p, 't')}$。D は A から右へ $${exT(p, 't')}$ の位置だから，$x$ 座標は $t+${exT(p, 't')}=${p + 1}t$\nD の $y$ 座標は A と同じ $${exT(p, 't')}$\nよって D$(${p + 1}t,${exT(p, 't')})$`, sp: 14, pts: 5 },
        { q: '$a$ の値を求めなさい。', a: `$a=${tx(a)}$`, e: `【考え方】D は直線 $m$（$y=ax$）上の点だから，D の座標を代入する。\nD$(${p + 1}t,${exT(p, 't')})$ を $y=ax$ に代入すると $${exT(p, 't')}=a\\times ${p + 1}t$\n両辺を $t$ でわって $${p}=${p + 1}a$（$t>0$ だから）\n$a=${tx(a)}$\nよって $a=${tx(a)}$`, sp: 12, pts: 5 },
        { q: `正方形 ABCD の面積が ${S} cm² のとき，点 C の座標を求めなさい。ただし，座標の 1 目もりを 1 cm とします。`, a: `C$(${(p + 1) * t0},0)$`, e: `【考え方】正方形の面積から 1 辺の長さを求め，$t$ を決めてから C の $x$ 座標を求める。\n面積が ${S} cm² だから 1 辺は ${s} cm（$${s}^{2}=${S}$）\nAB $=${exT(p, 't')}$ だから ${p === 1 ? `$t=${t0}$` : `$${exT(p, 't')}=${s}$ より $t=${t0}$`}\nC の $x$ 座標は D と同じ $${p + 1}t=${(p + 1) * t0}$\nよって C$(${(p + 1) * t0},0)$`, sp: 14, pts: 5 },
      ], spec: { p, t0, S },
    };
  } });

/* ---- 反比例のグラフ上の格子点・周の長さ ---- */
T({ id: 'hirei_ex_lattice', kind: 'block', unit: 'hirei', name: '反比例のグラフ上の格子点と長方形の周', level: 4, kw: '入試 反比例 格子点 整数 座標 長方形 周の長さ 約数',
  gen(r) {
    const o = tryUntil(() => {
      const k = r.pick([12, 18, 20, 24, 28, 30, 36, 40]), ps = divisors(k).filter((d) => d < k / d && k / d <= 12);
      if (ps.length < 2) return null; const [u, g] = r.sample(ps, 2); return { k, u, v: k / u, g };
    }, (z) => z !== null);
    const { k, u, v, g } = o, cnt = 2 * divisors(k).length, L = 2 * (u + v);
    return {
      instr: `右の図の曲線は，反比例のグラフの $x>0$ の部分で，点 $(${g},${k / g})$ を通ります。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 13, ymin: 0, ymax: 13, cell: 18, fns: [{ l: '', e: `${k}/x` }], pts: [{ l: '', x: g, y: k / g }], apts: [{ l: 'P', x: u, y: v, g: true }, { l: 'P', x: v, y: u, g: true }] } },
      items: [
        { q: 'この反比例の比例定数を求めなさい。', a: `$${k}$`, e: `【考え方】反比例 $y=\\frac{a}{x}$ の比例定数は $a=xy$。曲線が通る点の座標をかける。\n点 $(${g},${k / g})$ を通るから $a=${g}\\times ${k / g}=${k}$\nよって $${k}$`, sp: 8, pts: 3 },
        { q: '$x<0$ の部分もふくめたグラフ全体で，$x$ 座標，$y$ 座標がともに整数である点は，全部で何個ありますか。', a: `${cnt} 個`, e: `【考え方】式は $y=\\frac{${k}}{x}$。$x$，$y$ がともに整数になるのは，$xy=${k}$ をみたす整数の組。\n$x>0$ のとき，$x$ は ${k} の約数 ${divisors(k).join('，')} の ${divisors(k).length} 個\n$x<0$ のときも，$x$ が $-$ をつけた約数なら $y$ も整数で，${divisors(k).length} 個\nよって $${divisors(k).length}\\times 2=${cnt}$（個）`, sp: 12, pts: 5 },
        { q: `曲線上の点 P（$x>0$）から $x$ 軸，$y$ 軸に垂線 PA，PB をひきます。四角形 OAPB の周の長さが ${L} になる点 P のうち，$x$ 座標，$y$ 座標がともに整数であるものをすべて求めなさい。`, a: `P$(${u},${v})$，P$(${v},${u})$`, e: `【考え方】P$(x,y)$ とすると四角形 OAPB は縦 $y$，横 $x$ の長方形。周の長さから $x+y$ を求め，積 $xy=${k}$ とあわせて整数の組をさがす。\n周の長さ $2(x+y)=${L}$ より $x+y=${u + v}$\n積が ${k} になる正の整数の組の和は\n${divisors(k).filter((d) => d <= k / d).map((d) => `$${d}+${k / d}=${d + k / d}$`).join('，')}\n和が ${u + v} になるのは $${u}$ と $${v}$ のときだから\nよって P$(${u},${v})$，P$(${v},${u})$`, sp: 16, pts: 6 },
      ], spec: { k, u, v, g, cnt, L },
    };
  } });

/* ---- 動く点と面積（3 つの場合に分ける） ---- */
T({ id: 'hirei_ex_move3', kind: 'block', unit: 'hirei', name: '長方形の周上を動く点と三角形の面積', level: 4, kw: '入試 動点 面積 比例 グラフ 変域 長方形 場合分け',
  gen(r) {
    const o = tryUntil(() => ({ a: r.pick([4, 6, 8]), b: r.pick([6, 8, 10, 12]), v: r.pick([1, 2]) }), (z) => z.a % z.v === 0 && z.b % z.v === 0 && (z.b * z.v) % 2 === 0);
    const { a, b, v } = o, t1 = a / v, t2 = (a + b) / v, t3 = (2 * a + b) / v, m = (b * v) / 2, K = (b * (2 * a + b)) / 2, Ymax = (a * b) / 2;
    const x1 = r.int(1, t1 - 1), Y = m * x1, x2 = t3 - x1;
    const u = Math.max(12, Math.min(24, Math.floor(200 / (b + 2.8)))), O0 = 1.2, A = [O0, O0 + a], B = [O0, O0], C = [O0 + b, O0], D = [O0 + b, O0 + a], P = [O0, O0 + a * 0.45];
    const sy = Ymax <= 12 ? 2 : Ymax <= 30 ? 5 : 10, ym = (Math.floor(Ymax / sy) + 1) * sy, gr = { t: 'coord', p: { xmin: 0, xmax: t3 + 1, ymin: 0, ymax: ym, cell: exCell(t3 + 1), cellY: 18, sy, apolys: [{ p: [[0, 0], [t1, Ymax], [t2, Ymax], [t3, 0]], open: true }], apts: [{ l: '', x: t1, y: Ymax, g: true }, { l: '', x: t2, y: Ymax, g: true }] } };
    return {
      instr: `右の図の長方形 ABCD で，AB $=${a}$ cm，BC $=${b}$ cm です。点 P は A を出発して，辺 AB，BC，CD 上を D まで，毎秒 ${v} cm の速さで動きます。P が A を出発してから $x$ 秒後の △APD の面積を $y$ cm² とします。次の問いに答えなさい。`,
      fig: DK.fig(b + 2.8, a + 2.6, u, [DK.poly([A, P, D], [], 'soft', { w: 1 }), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), DK.pt(P, 'P', 'w'), DK.dim(B, C, `${b} cm`, 0.8), DK.dim(C, D, `${a} cm`, 0.8)]),
      items: [
        { q: 'P が辺 AB 上を動くとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${exT(m, 'x')}$，変域は $0\\leqq x\\leqq ${t1}$`, e: `【考え方】△APD は，辺 AD $=${b}$ cm を底辺とし，P から AD までの距離を高さとする。AB 上では高さが AP と一致する。\n$x$ 秒後の AP $=${exT(v, 'x')}$ cm\n$y=\\frac{1}{2}\\times ${b}\\times ${exT(v, 'x')}=${exT(m, 'x')}$\nP が B に着くのは $${a}\\div ${v}=${t1}$（秒後）だから，変域は $0\\leqq x\\leqq ${t1}$`, sp: 14, pts: 4 },
        { q: 'P が辺 CD 上を動くとき，$y$ を $x$ の式で表しなさい。', a: `$y=${K}-${exT(m, 'x')}$`, e: `【考え方】CD 上では，P から D までの長さ PD が高さになる。P が動いた道のりは $${exT(v, 'x')}$ cm，AB，BC，CD の長さの和は $${a}+${b}+${a}=${2 * a + b}$ cm。\nPD $=(${2 * a + b}-${exT(v, 'x')})$ cm\n$y=\\frac{1}{2}\\times ${b}\\times (${2 * a + b}-${exT(v, 'x')})=${K}-${exT(m, 'x')}$\n（変域は $${t2}\\leqq x\\leqq ${t3}$）`, sp: 16, pts: 5 },
        { q: `$y=${Y}$ となる $x$ の値を，すべて求めなさい。`, a: `$x=${x1}，${x2}$`, e: `【考え方】P が辺 AB，BC，CD 上にあるときに分けて，$y=${Y}$ となる場合をさがす。\n辺 AB 上：$${exT(m, 'x')}=${Y}$ より $x=${x1}$（$0\\leqq x\\leqq ${t1}$ に入る）\n辺 BC 上：$y=${Ymax}$ で一定だから，$y=${Y}$ になることはない\n辺 CD 上：$${K}-${exT(m, 'x')}=${Y}$ より $x=${x2}$（$${t2}\\leqq x\\leqq ${t3}$ に入る）\nよって $x=${x1}，${x2}$`, sp: 18, pts: 6 },
        { q: '$x$ と $y$ の関係を表すグラフを，右の図にかきなさい。', a: `（図の赤い折れ線）点 $(0,0)$，$(${t1},${Ymax})$，$(${t2},${Ymax})$，$(${t3},0)$ を順に結んだ折れ線`, e: `【考え方】AB 上は原点を通る直線 $y=${exT(m, 'x')}$，BC 上は $y=${Ymax}$ で一定，CD 上は $y=${K}-${exT(m, 'x')}$ の直線の一部。折れ曲がる点をとって線分でつなぐ。\n$x=${t1}$ のとき $y=${Ymax}$，$x=${t2}$ のとき $y=${Ymax}$，$x=${t3}$ のとき $y=0$\n点 $(0,0)$，$(${t1},${Ymax})$，$(${t2},${Ymax})$，$(${t3},0)$ を順に線分でむすぶ。`, fig: gr, sp: 4, pts: 5 },
      ], spec: { a, b, v, Y, x1, x2 },
    };
  } });

/* ---- 往復と出会い（グラフの利用） ---- */
const EX_MEET = (() => {
  const o = [];
  for (const L of [1200, 1500, 1800, 2000, 2400]) for (const vA of [80, 90, 100, 120, 150]) for (const vB of [40, 50, 60]) {
    if (vA < 2 * vB + 10) continue; /* 兄が家にもどるまで，弟は図書館に着かない */ const T0 = F(2 * L, vA + vB), ta = F(L, vA);
    if (!T0.isInt || !ta.isInt || (vB * T0.v) % 10 || (2 * L * vB) % vA) continue;
    o.push([L, vA, vB, ta.v, T0.v, vB * T0.v, L - (2 * L * vB) / vA]);
  }
  return o;
})();
T({ id: 'hirei_ex_meet', kind: 'block', unit: 'hirei', name: '往復する兄と弟（グラフと出会い）', level: 4, kw: '入試 グラフ 速さ 往復 出会う 道のり 時間 比例 方程式',
  gen(r) {
    const [L, vA, vB, ta, T0, pos, rest] = r.pick(EX_MEET.filter((z) => z[2] * (2 * z[3] + 2) < z[0])), xm = 2 * ta + 2, sx = xm > 24 ? 5 : xm > 12 ? 2 : 1, xmax = Math.ceil(xm / sx) * sx;
    const sy = [100, 200, 300, 400].find((q) => L % q === 0 && L / q <= 12);
    return {
      instr: `兄と弟が同時に家を出て，家から ${L} m はなれた図書館に向かいました。兄は分速 ${vA} m，弟は分速 ${vB} m で進み，兄は図書館に着くとすぐに，同じ速さで同じ道を家に引き返しました。右のグラフは，家を出てから $x$ 分後の家からの道のりを $y$ m として，2 人の進むようすを表したものです。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax, ymin: 0, ymax: L + sy, cell: Math.max(10, Math.min(22, Math.floor(300 / (xmax / sx)))), cellY: 18, sx, sy, xl: '時間（分）', yl: '道のり（m）', polys: [{ p: [[0, 0], [ta, L], [2 * ta, 0]], n: ['', '兄', ''], open: true }, { p: [[0, 0], [xmax, vB * xmax]], n: ['', '弟'], open: true }], apts: [{ l: '', x: T0, y: pos, g: true }] } },
      items: [
        { q: '兄が図書館に着くのは，家を出てから何分後ですか。', a: `${ta} 分後`, e: `【考え方】時間 $=$ 道のり $\\div$ 速さ。兄は分速 ${vA} m で ${L} m 進む。\n$${L}\\div ${vA}=${ta}$\nよって ${ta} 分後`, sp: 8, pts: 3 },
        { q: '兄と弟が出会うのは，家を出てから何分後ですか。', a: `${T0} 分後`, e: `【考え方】出会うまでに，兄は家から図書館まで行って引き返し，弟は図書館に向かって進んでいる。2 人の進んだ道のりの和が，家と図書館の往復分になる。\n$x$ 分後に出会うとすると，兄が進んだ道のりは $${vA}x$ m，弟は $${vB}x$ m\n往復分は $${L}\\times 2=${2 * L}$（m）だから $${vA}x+${vB}x=${2 * L}$\n$${vA + vB}x=${2 * L}$ より $x=${T0}$\nよって ${T0} 分後`, sp: 18, pts: 6 },
        { q: '2 人が出会ったのは，家から何 m の地点ですか。', a: `${pos} m`, e: `【考え方】家から出会った地点までの道のりは，弟が出会うまでに進んだ道のりと等しい。\n弟は ${T0} 分間に分速 ${vB} m で進むから $${vB}\\times ${T0}=${pos}$\nよって ${pos} m`, sp: 10, pts: 4 },
        { q: '兄が家にもどったとき，弟は図書館まであと何 m のところにいますか。', a: `${rest} m`, e: `【考え方】兄が家にもどる時刻に弟が進んだ道のりを求め，図書館までの道のりからひく。\n兄は往復に $${ta}\\times 2=${2 * ta}$（分）かかり，そのとき弟は家から $${vB}\\times ${2 * ta}=${L - rest}$（m）のところにいる。\n$${L}-${L - rest}=${rest}$\nよって ${rest} m`, sp: 14, pts: 5 },
      ], spec: { L, vA, vB, ta, T0, pos, rest },
    };
  } });

/* ---- 面積を 2 等分する直線（原点を通る） ---- */
T({ id: 'hirei_ex_bisect', kind: 'block', unit: 'hirei', name: '図形の面積を 2 等分する比例のグラフ', level: 4, kw: '入試 比例 直線 面積 2等分 中点 三角形 長方形 座標',
  gen(r) {
    if (r.chance(0.55)) {
      const o = tryUntil(() => ({ A: [r.int(3, 9), r.int(1, 3)], B: [r.int(1, 4), r.int(4, 9)] }), (z) => { const cr = z.A[0] * z.B[1] - z.B[0] * z.A[1]; return cr >= 12 && (z.A[0] + z.B[0]) % 2 === 0 && (z.A[1] + z.B[1]) % 2 === 0 && z.A[0] > z.B[0]; });
      const { A, B } = o, S = F(A[0] * B[1] - B[0] * A[1], 2), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], a = F(M[1], M[0]);
      return {
        instr: `右の図のように，原点 O と 2 点 A$(${A[0]},${A[1]})$，B$(${B[0]},${B[1]})$ を頂点とする △OAB があります。座標の 1 目もりを 1 cm として，次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: 0, xmax: 10, ymin: 0, ymax: 10, cell: 20, polys: [{ p: [[0, 0], A, B], n: ['', 'A', 'B'] }], afns: [{ l: '', e: `${M[1]}/${M[0]}*x` }], apts: [{ l: 'M', x: M[0], y: M[1] }] } },
        items: [
          { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, e: `【考え方】△OAB のまわりを長方形でかこみ，長方形から，まわりの 3 つの直角三角形をひく。\n長方形は 4 点 $(0,0)$，$(${A[0]},0)$，$(${A[0]},${B[1]})$，$(0,${B[1]})$ を頂点とするもので，面積は $${A[0]}\\times ${B[1]}=${A[0] * B[1]}$\n3 つの直角三角形は $\\frac{1}{2}\\times ${A[0]}\\times ${A[1]}$，$\\frac{1}{2}\\times ${A[0] - B[0]}\\times ${B[1] - A[1]}$，$\\frac{1}{2}\\times ${B[0]}\\times ${B[1]}$\n三角形はそれぞれ $${tx(F(A[0] * A[1], 2))}$，$${tx(F((A[0] - B[0]) * (B[1] - A[1]), 2))}$，$${tx(F(B[0] * B[1], 2))}$ だから\n$${A[0] * B[1]}-${tx(F(A[0] * A[1], 2))}-${tx(F((A[0] - B[0]) * (B[1] - A[1]), 2))}-${tx(F(B[0] * B[1], 2))}=${tx(S)}$\nよって $${tx(S)}$ cm²`, sp: 20, pts: 5 },
          { q: '原点 O を通り，△OAB の面積を 2 等分する直線の式を求めなさい。', a: `$y=${polyTx([[a, 'x']])}$`, e: `【考え方】辺 AB の中点を M とすると，△OAM と △OBM は底辺 AM $=$ BM で高さが共通だから面積が等しい。直線 OM が面積を 2 等分する。\nM の座標は $\\left(\\frac{${A[0]}+${B[0]}}{2},\\frac{${A[1]}+${B[1]}}{2}\\right)=(${M[0]},${M[1]})$\n$y=ax$ に M を代入すると $${M[1]}=${M[0]}a$ より $a=${tx(a)}$\nよって $y=${polyTx([[a, 'x']])}$`, sp: 18, pts: 7 },
        ], spec: { kind: 'tri', A, B, S: S.v, a: [a.n, a.d] },
      };
    }
    const o = tryUntil(() => { const x0 = r.int(2, 5), y0 = r.int(1, 5), w = r.int(2, 5), h = r.int(2, 5); return { x0, y0, w, h }; }, (z) => z.x0 + z.w <= 9 && z.y0 + z.h <= 9 && (z.w % 2 === 0 || z.h % 2 === 0) && !(z.x0 * (z.y0 + z.h) === (z.x0 + z.w) * z.y0));
    const { x0, y0, w, h } = o, P = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], cx = F(2 * x0 + w, 2), cy = F(2 * y0 + h, 2), a = cy.div(cx);
    return {
      instr: `右の図のように，4 点 A$(${x0},${y0})$，B$(${x0 + w},${y0})$，C$(${x0 + w},${y0 + h})$，D$(${x0},${y0 + h})$ を頂点とする長方形 ABCD があります。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 10, ymin: 0, ymax: 10, cell: 20, polys: [{ p: P, n: ['A', 'B', 'C', 'D'] }], afns: [{ l: '', e: `(${a.n}/${a.d})*x` }], apts: [{ l: '', x: cx.v, y: cy.v }] } },
      items: [
        { q: '長方形 ABCD の対角線の交点の座標を求めなさい。', a: `$(${tx(cx)},${tx(cy)})$`, e: `【考え方】長方形の対角線は，たがいの中点で交わる。対角線 AC の中点を求める。\nA$(${x0},${y0})$，C$(${x0 + w},${y0 + h})$ だから，中点の座標は\n$\\left(\\frac{${x0}+${x0 + w}}{2},\\frac{${y0}+${y0 + h}}{2}\\right)=(${tx(cx)},${tx(cy)})$\nよって $(${tx(cx)},${tx(cy)})$`, sp: 12, pts: 5 },
        { q: '直線 $y=ax$ が長方形 ABCD の面積を 2 等分するとき，$a$ の値を求めなさい。', a: `$a=${tx(a)}$`, e: `【考え方】長方形は点対称な図形だから，対角線の交点を通る直線は面積を 2 等分する。直線 $y=ax$ が対角線の交点を通るとして $a$ を求める。\n交点 $(${tx(cx)},${tx(cy)})$ を $y=ax$ に代入すると $${tx(cy)}=a\\times ${txp(cx)}$\n$a=${tx(a)}$\nよって $a=${tx(a)}$`, sp: 18, pts: 7 },
      ], spec: { kind: 'rect', P, a: [a.n, a.d] },
    };
  } });

/* ---- かみ合う歯車（反比例の利用） ---- */
T({ id: 'hirei_ex_gear', kind: 'block', unit: 'hirei', name: '4 つの歯車の回転数（反比例の利用）', level: 4, kw: '入試 反比例 歯車 回転数 歯数 かみ合う 同じ軸 利用',
  gen(r) {
    const o = tryUntil(() => {
      const a = r.pick([24, 30, 36, 40, 48, 60]), n = r.pick([10, 12, 15, 20]), c = r.pick([12, 15, 16, 18, 20, 24]), d = r.pick([30, 32, 36, 40, 45, 48, 60]);
      const K = a * n, x0 = r.pick(divisors(K).filter((q) => q >= 12 && q <= 60 && q !== a)); if (!x0) return null;
      const y0 = K / x0, yD = F(y0 * c, d); if (!yD.isInt) return null;
      const ms = []; for (let m = 1; m <= 40; m++) { const x = F(K * c, d * m); if (x.isInt && x.v >= 12 && x.v <= 80 && x.v !== x0) ms.push([m, x.v]); }
      if (!ms.length) return null; const [m, x1] = r.pick(ms);
      return { a, n, c, d, K, x0, y0, yD: yD.v, m, x1 };
    }, (z) => z !== null, 4000);
    const { a, n, c, d, K, x0, y0, yD, m, x1 } = o;
    const rad0 = (q) => 0.6 + q / 22, rA = rad0(a), rB = 2.1, rC = Math.max(0.8, Math.min(1.45, 0.5 + c / 30)), rD = rad0(d), yc = Math.max(rA, rB, rC, rD) + 0.9;
    const cA = [rA + 0.5, yc], cB = [cA[0] + rA + rB, yc], cD = [cB[0] + rC + rD, yc], W = cD[0] + rD + 0.5;
    const fig = DK.fig(W, 2 * yc + 0.6, Math.max(12, Math.min(22, Math.floor(260 / W))), [
      DK.circ(cA, rA, { fill: 'soft' }), DK.circ(cB, rB, { fill: 'soft' }), DK.circ(cB, rC, { dash: true }), DK.circ(cD, rD, { fill: 'soft' }),
      DK.pt(cA, '', 'n'), DK.pt(cB, '', 'n'), DK.pt(cD, '', 'n'),
      DK.txt([cA[0], cA[1] + 0.8], 'A'), DK.txt([cA[0], cA[1] - 0.7], `歯数${a}`, { sz: 12 }), DK.txt([cB[0], cB[1] + rB + 0.45], 'B（歯数 x）', { sz: 12 }),
      DK.txt([cB[0], cB[1] + 0.45], 'C', { sz: 13 }), DK.txt([cD[0], cD[1] + 0.8], 'D'), DK.txt([cD[0], cD[1] - 0.7], `歯数${d}`, { sz: 12 }),
    ]);
    return {
      instr: `右の図のように，4 つの歯車 A，B，C，D があります。A（歯数 ${a}）と B（歯数 $x$）がかみ合い，B と C（歯数 ${c}）は同じ軸についていっしょに回り，C と D（歯数 ${d}）がかみ合っています。A は 1 分間に ${n} 回転します。次の問いに答えなさい。`, fig,
      items: [
        { q: 'B の 1 分間の回転数を $y$ 回として，$y$ を $x$ の式で表しなさい。', a: `$y=\\frac{${K}}{x}$`, e: `【考え方】かみ合う 2 つの歯車では，1 分間に動く歯の数（歯数 $\\times$ 回転数）が等しい。\nA は歯数 ${a}，毎分 ${n} 回転だから，1 分間に動く歯の数は $${a}\\times ${n}=${K}$\nB の動く歯の数も等しいから $xy=${K}$\nよって $y=\\frac{${K}}{x}$`, sp: 12, pts: 4 },
        { q: `B の歯数が ${x0} のとき，D は 1 分間に何回転しますか。`, a: `${yD} 回転`, e: `【考え方】まず B の回転数を求める。B と C は同じ軸だから回転数が等しく，C と D はかみ合うから，歯数 $\\times$ 回転数が等しい。\nB の回転数は $y=\\frac{${K}}{${x0}}=${y0}$（回転）。C も毎分 ${y0} 回転\nD の回転数を $z$ とすると $${c}\\times ${y0}=${d}\\times z$\n$z=${yD}$\nよって ${yD} 回転`, sp: 16, pts: 5 },
        { q: `D を 1 分間に ${m} 回転させるには，B の歯数をいくつにすればよいですか。`, a: `${x1}`, e: `【考え方】D の回転数から C の回転数を求め，それが B の回転数と等しいことから $x$ を求める。\nC の回転数を $w$ とすると $${c}\\times w=${d}\\times ${m}$ より $w=${tx(F(d * m, c))}$\nB も C と同じ回転数だから $\\frac{${K}}{x}=${tx(F(d * m, c))}$\n$x=${x1}$\nよって ${x1}`, sp: 18, pts: 6 },
      ], spec: { a, n, c, d, x0, yD, m, x1 },
    };
  } });

/* ---- 比例定数の範囲（線分と交わる） ---- */
T({ id: 'hirei_ex_range', kind: 'block', unit: 'hirei', name: 'グラフが線分と交わる比例定数の範囲', level: 4, kw: '入試 比例 反比例 比例定数 範囲 線分 交わる 座標',
  gen(r) {
    const o = tryUntil(() => ({ A: [r.int(1, 4), r.int(4, 8)], B: [r.int(5, 9), r.int(1, 4)], y0: r.int(2, 8), x1: r.int(1, 4), x2: r.int(5, 9), vert: r.chance(0.35) }),
      (z) => {
        if (z.A[1] * z.B[0] === z.B[1] * z.A[0] || Math.abs(z.A[1] / z.A[0] - z.B[1] / z.B[0]) <= 0.4) return false;
        const C = z.vert ? [z.y0, z.x1] : [z.x1, z.y0], D = z.vert ? [z.y0, z.x2] : [z.x2, z.y0];
        /* 2 本の線分がはなれていること（1 目もり以上） */
        for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const P = [z.A[0] + (z.B[0] - z.A[0]) * i / 20, z.A[1] + (z.B[1] - z.A[1]) * i / 20], Q = [C[0] + (D[0] - C[0]) * j / 20, C[1] + (D[1] - C[1]) * j / 20]; if (Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 1) return false; }
        return true;
      });
    const { A, B, y0, x1, x2, vert } = o, sA = F(A[1], A[0]), sB = F(B[1], B[0]), lo = sA.cmp(sB) < 0 ? sA : sB, hi = sA.cmp(sB) < 0 ? sB : sA;
    const C = vert ? [y0, x1] : [x1, y0], D = vert ? [y0, x2] : [x2, y0], kl = C[0] * C[1], kh = D[0] * D[1];
    return {
      instr: `右の図のように，2 点 A$(${A[0]},${A[1]})$，B$(${B[0]},${B[1]})$ を結ぶ線分 AB と，2 点 C$(${C[0]},${C[1]})$，D$(${D[0]},${D[1]})$ を結ぶ線分 CD があります。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: 10, ymin: 0, ymax: 10, cell: 20, polys: [{ p: [A, B], open: true }, { p: [C, D], open: true }], pts: [{ l: 'A', x: A[0], y: A[1] }, { l: 'B', x: B[0], y: B[1] }, { l: 'C', x: C[0], y: C[1] }, { l: 'D', x: D[0], y: D[1] }] } },
      items: [
        { q: '比例 $y=ax$ のグラフが線分 AB と交わるとき（端の点をふくむ），$a$ の値の範囲を求めなさい。', a: `$${tx(lo)}\\leqq a\\leqq ${tx(hi)}$`, e: `【考え方】$y=ax$ のグラフは原点を通る直線で，$a=\\frac{y}{x}$。線分の両端を通るときの $a$ の値を求め，その間にあるときに交わる。\nA$(${A[0]},${A[1]})$ を通るとき $a=\\frac{${A[1]}}{${A[0]}}${sA.d === A[0] ? '' : '=' + tx(sA)}$\nB$(${B[0]},${B[1]})$ を通るとき $a=\\frac{${B[1]}}{${B[0]}}${sB.d === B[0] ? '' : '=' + tx(sB)}$\nよって $${tx(lo)}\\leqq a\\leqq ${tx(hi)}$`, sp: 16, pts: 6 },
        { q: '反比例 $y=\\frac{k}{x}$ のグラフが線分 CD と交わるとき（端の点をふくむ），$k$ の値の範囲を求めなさい。', a: `$${kl}\\leqq k\\leqq ${kh}$`, e: `【考え方】$y=\\frac{k}{x}$ のグラフ上の点では $k=xy$。線分 CD の両端を通るときの $k$ の値を求め，その間にあるときに交わる。\nC$(${C[0]},${C[1]})$ を通るとき $k=${C[0]}\\times ${C[1]}=${kl}$\nD$(${D[0]},${D[1]})$ を通るとき $k=${D[0]}\\times ${D[1]}=${kh}$\n線分 CD 上の点の $x$ 座標と $y$ 座標の積は，${kl} から ${kh} まで変わる。\nよって $${kl}\\leqq k\\leqq ${kh}$`, sp: 18, pts: 6 },
      ], spec: { A, B, C, D },
    };
  } });

/* ---- 曲線の下にある格子点の個数 ---- */
T({ id: 'hirei_ex_count', kind: 'block', unit: 'hirei', name: '反比例のグラフと格子点の個数', level: 4, kw: '入試 反比例 格子点 個数 整数 座標 数える',
  gen(r) {
    const k = r.pick([12, 16, 18, 20, 24]), m = r.int(6, 9), on = divisors(k).filter((d) => d <= m && k / d <= m), g = r.pick(on.length ? on : divisors(k).filter((d) => d <= 12 && k / d <= 12));
    const per = []; for (let x = 1; x <= m; x++) per.push(Math.min(m, Math.ceil(k / x) - 1));
    const below = per.reduce((s, v) => s + v, 0);
    return {
      instr: `右の図の曲線は，反比例のグラフの $x>0$ の部分で，点 $(${g},${k / g})$ を通ります。$x$ 座標，$y$ 座標がともに整数である点を格子点といいます。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: m + 1, ymin: 0, ymax: m + 1, cell: exCell(m + 1), fns: [{ l: '', e: `${k}/x` }], pts: [{ l: '', x: g, y: k / g }], polys: [{ p: [[1, 1], [m, 1], [m, m], [1, m]], f: 'none', dash: true }], apts: on.map((d) => ({ l: '', x: d, y: k / d })) } },
      items: [
        { q: 'この反比例の式を求めなさい。', a: `$y=\\frac{${k}}{x}$`, e: `【考え方】反比例だから $y=\\frac{a}{x}$ とおき，曲線が通る点の座標から $a=xy$ を求める。\n点 $(${g},${k / g})$ を通るから $a=${g}\\times ${k / g}=${k}$\nよって $y=\\frac{${k}}{x}$`, sp: 8, pts: 3 },
        { q: `$x$ 座標，$y$ 座標がともに 1 以上 ${m} 以下である格子点のうち，曲線上にある点は何個ありますか。`, a: `${on.length} 個`, e: `【考え方】曲線上の格子点は $xy=${k}$ をみたす。$x$ が ${m} 以下の約数のとき，$y=\\frac{${k}}{x}$ も ${m} 以下かどうかを調べる。\n${(() => { const ds = divisors(k).filter((d) => d <= m).map((d) => `$x=${d}$ のとき $y=${k / d}$（${k / d <= m ? '○' : `${m} 超で×`}）`); const ls = []; for (let i = 0; i < ds.length; i += 2) ls.push(ds.slice(i, i + 2).join('，')); return ls.join('\n'); })()}\nよって ${on.map((d) => `$(${d},${k / d})$`).join('，')} の ${on.length} 個`, sp: 12, pts: 5 },
        { q: `$x$ 座標，$y$ 座標がともに 1 以上 ${m} 以下である格子点のうち，曲線より下側にある点（曲線上の点はふくまない）は何個ありますか。`, a: `${below} 個`, e: `【考え方】曲線より下側の点は $y<\\frac{${k}}{x}$ をみたす。$x=1$ から順に，$y$ が 1 以上 ${m} 以下の整数で $\\frac{${k}}{x}$ より小さいものを数える。\n${per.slice(0, 5).map((v, i) => `$x=${i + 1}$ のとき ${v} 個`).join('，')}\n${per.slice(5).map((v, i) => `$x=${i + 6}$ のとき ${v} 個`).join('，')}\n合わせて $${per.join('+')}=${below}$\nよって ${below} 個`, sp: 18, pts: 6 },
      ], spec: { k, m, on: on.length, below },
    };
  } });

