/* ================================================================
   中2　一次関数
   ================================================================ */
'use strict';
/* y=ax+b の TeX と，グラフ用の式（exprFn で読める形） */
const c2Ytx = (a, b) => `y=${polyTx([[F(a), 'x']], F(b))}`;
const c2Fe = (a, b) => { a = F(a); b = F(b); return `(${a.n}/${a.d})*x+(${b.n}/${b.d})`; };
const c2Pt = (x, y) => `(${tx(x)},\\ ${tx(y)})`;
/* 座標平面（-6〜6） */
const c2Plane = (o) => Object.assign({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 20 }, o);
/* 傾き n/d（d は 1〜3）・切片 b の直線で，y 軸との交点と (d, b+n) がともに -6〜6 に入るもの */
function c2LatLine(r, sign) {
  return tryUntil(() => { const d = r.pick([1, 1, 2, 3]), n = (sign || r.sign()) * r.int(1, 4), b = r.nz(-4, 4); return { a: F(n, d), b, d, n }; },
    (z) => Math.abs(z.b + z.n) <= 5 && gcd(z.n, z.d) === 1 && !(z.a.isInt && Math.abs(z.a.v) > 3));
}

/* ---- 一次関数かどうか ---- */
const C2_REL = [
  { t: '1 本 60 円の鉛筆を $x$ 本買うときの代金 $y$ 円', e: 'y=60x' },
  { t: '長さ 20 cm のろうそくが 1 分間に 0.5 cm ずつ短くなるとき，火をつけてから $x$ 分後のろうそくの長さ $y$ cm', e: 'y=-0.5x+20' },
  { t: '1000 円を出して $x$ 円の品物を買ったときのおつり $y$ 円', e: 'y=-x+1000' },
  { t: '水が 5 L 入った水そうに，毎分 2 L の割合で水を入れるときの，$x$ 分後の水の量 $y$ L', e: 'y=2x+5' },
  { t: '面積が 24 cm² の長方形の，縦の長さ $x$ cm と横の長さ $y$ cm', e: 'y=\\frac{24}{x}' },
  { t: '1 辺が $x$ cm の正方形の面積 $y$ cm²', e: 'y=x^{2}' },
  { t: '120 km の道のりを時速 $x$ km で進むときにかかる時間 $y$ 時間', e: 'y=\\frac{120}{x}' },
  { t: '周の長さが 30 cm の長方形の，縦の長さ $x$ cm と横の長さ $y$ cm', e: 'y=-x+15' },
  { t: '底辺が 6 cm，高さが $x$ cm の三角形の面積 $y$ cm²', e: 'y=3x' },
  { t: '1 辺が $x$ cm の立方体の体積 $y$ cm³', e: 'y=x^{3}' },
  { t: '気温が 20℃ の地点から，高さが 100 m 上がるごとに気温が 0.6℃ ずつ下がるときの，$x$ m 上がった地点の気温 $y$℃', e: 'y=-0.006x+20' },
];
const c2IsLin = (e) => /^y=(-?[\d.]*(?:\\pi )?x)?([+-][\d.]+)?$/.test(e) && !/frac|\^/.test(e);
T({ id: 'ichiji_judge', unit: 'ichiji', name: 'y が x の一次関数であるものを選ぶ', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 4, kw: '一次関数 選ぶ 比例 反比例 y=ax+b 関係',
  gen(r) {
    const L = ['ア', 'イ', 'ウ', 'エ'], pick = tryUntil(() => r.sample(C2_REL, 4), (s) => s.some((z) => c2IsLin(z.e)) && s.some((z) => !c2IsLin(z.e)));
    const ok = pick.map((z, i) => (c2IsLin(z.e) ? L[i] : null)).filter(Boolean);
    return { q: `次のア〜エのうち，$y$ が $x$ の一次関数であるものをすべて選びなさい。\n${pick.map((z, i) => `${L[i]}　${z.t}`).join('\n')}`,
      a: `${ok.join('，')}`,
      e: `【考え方】それぞれ $y$ を $x$ の式で表し，$y=ax+b$（$a$，$b$ は定数，$a\\neq 0$）の形になるかを調べる。\n${pick.map((z, i) => `${L[i]}　$${z.e}$ より，${c2IsLin(z.e) ? (/^y=-?[0-9.]*x$/.test(z.e) ? '比例の式で，$b=0$ の一次関数' : '$y=ax+b$ の形だから一次関数') : /frac/.test(z.e) ? '$x$ が分母にあるから，一次関数ではない（反比例）' : '$x$ の 2 乗や 3 乗が出てくるから，一次関数ではない'}`).join('\n')}\nよって ${ok.join('，')}` };
  } });

/* ---- 変化の割合と y の増加量 ---- */
T({ id: 'ichiji_rate', unit: 'ichiji', name: '変化の割合と y の増加量', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '一次関数 変化の割合 増加量 傾き',
  gen(r) {
    const a = F(r.nz(-5, 5), r.pick([1, 1, 2, 3])), b = r.nz(-8, 8), d = a.d * r.int(a.d === 1 ? 2 : 1, 3), x1 = r.int(-4, 3), x2 = x1 + d;
    const y1 = a.mul(x1).add(b), y2 = a.mul(x2).add(b), dy = y2.sub(y1);
    return { q: `一次関数 $${c2Ytx(a, b)}$ で，$x$ の値が $${x1}$ から $${x2}$ まで増加するときの $y$ の増加量を求めなさい。また，変化の割合を答えなさい。`,
      a: `増加量 $${tx(dy)}$，変化の割合 $${tx(a)}$`,
      e: `【考え方】$x$ の値が $${x1}$，$${x2}$ のときの $y$ の値をそれぞれ求め，その差を考える。\n$x=${x1}$ のとき $y=${tx(y1)}$，$x=${x2}$ のとき $y=${tx(y2)}$\n$y$ の増加量は $${tx(y2)}-${txp(y1)}=${tx(dy)}$\n$x$ の増加量は $${x2}-${txp(x1)}=${d}$ だから，変化の割合は $\\frac{${tx(dy)}}{${d}}=${tx(a)}$\n【注意】一次関数の変化の割合は一定で，$x$ の係数 $${tx(a)}$ に等しい。` };
  } });

/* ---- 傾きと切片 ---- */
T({ id: 'ichiji_slope', unit: 'ichiji', name: 'グラフの傾きと切片', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '一次関数 グラフ 傾き 切片 右上がり 右下がり',
  gen(r) {
    const a = F(r.nz(-5, 5), r.pick([1, 1, 2, 3, 4])), b = F(r.nz(-9, 9), r.pick([1, 1, 1, 2]));
    return { q: `一次関数 $${c2Ytx(a, b)}$ のグラフの傾きと切片を答えなさい。また，このグラフは右上がりか右下がりか答えなさい。`,
      a: `傾き $${tx(a)}$，切片 $${tx(b)}$，${a.n > 0 ? '右上がり' : '右下がり'}`,
      e: `【考え方】$y=ax+b$ のグラフは，傾きが $a$，切片が $b$ の直線である。\n$${c2Ytx(a, b)}$ の $x$ の係数が傾き，定数項が切片だから，傾き $${tx(a)}$，切片 $${tx(b)}$\n傾きが${a.n > 0 ? '正' : '負'}だから，グラフは${a.n > 0 ? '右上がり' : '右下がり'}の直線になる。` };
  } });

/* ---- 一次関数の式を求める ---- */
T({ id: 'ichiji_eq_from', unit: 'ichiji', name: '一次関数の式を求める（傾き・2 点・平行）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 4, rep: 2, kw: '一次関数 式を求める 傾き 切片 2点 平行 通る',
  gen(r) {
    const kind = r.int(1, 4);
    const o = tryUntil(() => { const a = F(r.nz(-4, 4), r.pick([1, 1, 2, 3])), b = r.nz(-7, 7), p1 = a.d * r.int(-3, 3), p2 = p1 + a.d * r.int(1, 3); return { a, b: F(b), p1, p2, q1: a.mul(p1).add(b), q2: a.mul(p2).add(b) }; }, (z) => z.p1 !== 0);
    const { a, b, p1, p2, q1, q2 } = o, ans = `$${c2Ytx(a, b)}$`;
    if (kind === 1) return { q: `グラフの傾きが $${tx(a)}$ で，点 $${c2Pt(p1, q1)}$ を通る直線の式を求めなさい。`, a: `$y=${polyTx([[a, 'x']])}+b$ に $x=${p1}$，$y=${tx(q1)}$ を代入して $b=${tx(b)}$。答え ${ans}` };
    if (kind === 2) return { q: `2 点 $${c2Pt(p1, q1)}$，$${c2Pt(p2, q2)}$ を通る直線の式を求めなさい。`, a: `傾きは $\\frac{${tx(q2)}-${txp(q1)}}{${p2}-${txp(p1)}}=${tx(a)}$。$y=${polyTx([[a, 'x']])}+b$ に $x=${p1}$，$y=${tx(q1)}$ を代入して $b=${tx(b)}$。答え ${ans}` };
    if (kind === 3) { const k = r.nz(-6, 6); return { q: `直線 $${c2Ytx(a, k)}$ に平行で，点 $${c2Pt(p1, q1)}$ を通る直線の式を求めなさい。`, a: `平行な直線は傾きが等しいから，傾きは $${tx(a)}$。$y=${polyTx([[a, 'x']])}+b$ に $x=${p1}$，$y=${tx(q1)}$ を代入して $b=${tx(b)}$。答え ${ans}` }; }
    return { q: `$x=${p1}$ のとき $y=${tx(q1)}$，$x=${p2}$ のとき $y=${tx(q2)}$ である一次関数の式を求めなさい。`, a: `変化の割合は $\\frac{${tx(q2)}-${txp(q1)}}{${p2}-${txp(p1)}}=${tx(a)}$。$y=${polyTx([[a, 'x']])}+b$ に $x=${p1}$，$y=${tx(q1)}$ を代入して $b=${tx(b)}$。答え ${ans}` };
  } });

/* ---- グラフから式を読む ---- */
T({ id: 'ichiji_graph_read', kind: 'block', unit: 'ichiji', name: 'グラフから直線の式を読みとる', level: 2, kw: '一次関数 グラフ 読みとる 式 傾き 切片 交点',
  gen(r) {
    const o = tryUntil(() => ({ L1: c2LatLine(r, 1), L2: c2LatLine(r, -1) }), (z) => z.L1.b !== z.L2.b);
    const { L1, L2 } = o, X = F(L2.b - L1.b).div(L1.a.sub(L2.a)), Y = L1.a.mul(X).add(L1.b);
    return {
      instr: '右の図の直線 ①，② は，一次関数のグラフです。次の問いに答えなさい。',
      fig: { t: 'coord', p: c2Plane({ fns: [{ l: '①', e: c2Fe(L1.a, L1.b) }, { l: '②', e: c2Fe(L2.a, L2.b) }], apts: [{ l: '', x: X.v, y: Y.v }] }) },
      items: [
        { q: '直線 ① の式を求めなさい。', a: `切片は ${L1.b}，点 $${c2Pt(0, L1.b)}$ から右へ ${L1.d} 進むと上へ ${L1.n} 進むから傾きは $${tx(L1.a)}$。$${c2Ytx(L1.a, L1.b)}$`, sp: 12, pts: 4 },
        { q: '直線 ② の式を求めなさい。', a: `切片は ${L2.b}，点 $${c2Pt(0, L2.b)}$ から右へ ${L2.d} 進むと下へ ${-L2.n} 進むから傾きは $${tx(L2.a)}$。$${c2Ytx(L2.a, L2.b)}$`, sp: 12, pts: 4 },
        { q: '直線 ① と ② の交点の座標を求めなさい。', a: `2 つの式を連立方程式として解くと $x=${tx(X)}$，$y=${tx(Y)}$。答え $${c2Pt(X, Y)}$`, sp: 14, pts: 5 },
      ],
    };
  } });

/* ---- グラフをかく ---- */
T({ id: 'ichiji_graph_draw', unit: 'ichiji', name: '一次関数のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 6, kw: '一次関数 グラフ かく 傾き 切片',
  gen(r) {
    const o = tryUntil(() => ({ L1: c2LatLine(r, 1), L2: c2LatLine(r, -1) }), (z) => z.L1.b !== z.L2.b);
    const { L1, L2 } = o, s = (L) => `点 $${c2Pt(0, L.b)}$ と点 $${c2Pt(L.d, L.b + L.n)}$ を通る直線`;
    return { q: `次の一次関数のグラフを，右の図にかきなさい。\nア　$${c2Ytx(L1.a, L1.b)}$　　イ　$${c2Ytx(L2.a, L2.b)}$`, a: `（図の赤い直線）ア は${s(L1)}，イ は${s(L2)}`,
      fig: { t: 'coord', p: c2Plane({ afns: [{ l: 'ア', e: c2Fe(L1.a, L1.b) }, { l: 'イ', e: c2Fe(L2.a, L2.b) }], apts: [{ l: '', x: 0, y: L1.b }, { l: '', x: L1.d, y: L1.b + L1.n }, { l: '', x: 0, y: L2.b }, { l: '', x: L2.d, y: L2.b + L2.n }] }) } };
  } });

/* ---- 変域 ---- */
T({ id: 'ichiji_range', unit: 'ichiji', name: 'x の変域から y の変域を求める', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '一次関数 変域 x y 範囲 不等号',
  gen(r) {
    const a = F(r.nz(-4, 4), r.pick([1, 1, 2])), b = r.nz(-6, 6), p = a.d * r.int(-3, 0), q = p + a.d * r.int(2, 4), yp = a.mul(p).add(b), yq = a.mul(q).add(b), lo = a.n > 0 ? yp : yq, hi = a.n > 0 ? yq : yp;
    return { q: `一次関数 $${c2Ytx(a, b)}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域を求めなさい。`,
      a: `$x=${p}$ のとき $y=${tx(yp)}$，$x=${q}$ のとき $y=${tx(yq)}$。傾きが${a.n > 0 ? '正' : '負'}だから，$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$` };
  } });

/* ---- 2 直線の交点 ---- */
T({ id: 'ichiji_intersect', unit: 'ichiji', name: '2 直線の交点の座標', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '一次関数 交点 連立方程式 グラフ 2直線',
  gen(r) {
    const o = tryUntil(() => ({ a1: F(r.nz(-3, 3), r.pick([1, 2])), b1: r.nz(-5, 5), a2: F(r.nz(-3, 3), r.pick([1, 2, 3])), b2: r.nz(-5, 5) }), (z) => !z.a1.eq(z.a2) && z.b1 !== z.b2 && (() => { const X = F(z.b2 - z.b1).div(z.a1.sub(z.a2)), Y = z.a1.mul(X).add(z.b1); return Math.abs(X.v) < 5 && Math.abs(Y.v) < 5 && X.d <= 5; })());
    const { a1, b1, a2, b2 } = o, X = F(b2 - b1).div(a1.sub(a2)), Y = a1.mul(X).add(b1);
    return { q: `右の図のように，2 直線 $\\ell：${c2Ytx(a1, b1)}$，$m：${c2Ytx(a2, b2)}$ が点 P で交わっています。点 P の座標を求めなさい。`,
      a: `$${c2Sys(`y=${polyTx([[a1, 'x']], b1)}`, `y=${polyTx([[a2, 'x']], b2)}`)}$ を解いて $x=${tx(X)}$，$y=${tx(Y)}$。答え $P${c2Pt(X, Y)}$`,
      fig: { t: 'coord', p: c2Plane({ grid: false, ticks: false, fns: [{ l: 'ℓ', e: c2Fe(a1, b1) }, { l: 'm', e: c2Fe(a2, b2) }], pts: [{ l: 'P', x: X.v, y: Y.v }] }) } };
  } });

/* ---- 二元一次方程式のグラフ ---- */
T({ id: 'ichiji_eq_graph', unit: 'ichiji', name: '二元一次方程式のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 6, kw: '二元一次方程式 グラフ ax+by=c y=k x=h 直線',
  gen(r) {
    const o = tryUntil(() => ({ a: r.nz(-4, 4), b: r.nz(-4, 4), c: r.nz(-12, 12) }), (z) => { const m = F(-z.a, z.b), k = F(z.c, z.b); return k.isInt && Math.abs(k.v) <= 5 && m.d <= 3 && Math.abs(k.v + m.n) <= 5 && Math.abs(z.a) !== Math.abs(z.b); });
    const { a, b, c } = o, m = F(-a, b), k = F(c, b), h = r.nz(-5, 5), isX = r.chance(0.5);
    const second = isX ? `x=${h}` : `y=${h}`;
    return { q: `次の方程式のグラフを，右の図にかきなさい。\nア　$${c2Eq(a, b, c)}$　　イ　$${second}$`,
      a: `（図の赤い直線）ア は $y$ について解くと $${c2Ytx(m, k)}$ で，傾き $${tx(m)}$，切片 ${tx(k)} の直線。イ は${isX ? `点 $(${h},\\ 0)$ を通り $y$ 軸に平行な直線` : `点 $(0,\\ ${h})$ を通り $x$ 軸に平行な直線`}`,
      fig: { t: 'coord', p: c2Plane({ afns: [{ l: 'ア', e: c2Fe(m, k) }, { l: 'イ', e: isX ? `x=${h}` : `${h}` }] }) } };
  } });

/* ---- 2 直線と x 軸でできる三角形 ---- */
T({ id: 'ichiji_triangle', kind: 'block', unit: 'ichiji', name: '2 直線と x 軸でできる三角形（面積・2 等分）', level: 3, kw: '一次関数 三角形 面積 交点 2等分 中点 直線の式',
  gen(r) {
    const o = tryUntil(() => ({ xa: r.int(-6, -1), xb: r.int(1, 8), xp: r.int(-3, 5), yp: r.int(2, 8) }), (z) => z.xa < z.xp && z.xp < z.xb && (z.xb - z.xa) % 2 === 0 && z.xp !== (z.xa + z.xb) / 2 && F(z.yp, z.xp - z.xa).d <= 4 && F(-z.yp, z.xb - z.xp).d <= 4);
    const { xa, xb, xp, yp } = o, a1 = F(yp, xp - xa), b1 = a1.mul(-xa), a2 = F(-yp, xb - xp), b2 = a2.mul(-xb), S = F((xb - xa) * yp, 2), M = (xa + xb) / 2, am = F(yp, xp - M), bm = am.mul(-M);
    const ymax = yp + 2, xmin = Math.min(xa, 0) - 2, xmax = xb + 2;
    return {
      instr: `右の図で，直線 $\\ell$ は $${c2Ytx(a1, b1)}$，直線 $m$ は $${c2Ytx(a2, b2)}$ のグラフで，2 直線の交点を P，$\\ell$，$m$ と $x$ 軸との交点をそれぞれ A，B とします。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin, xmax, ymin: -2, ymax, cell: Math.max(13, Math.min(20, Math.floor(280 / (xmax - xmin)))), grid: false, ticks: false, fns: [{ l: 'ℓ', e: c2Fe(a1, b1) }, { l: 'm', e: c2Fe(a2, b2) }], pts: [{ l: 'A', x: xa, y: 0 }, { l: 'B', x: xb, y: 0 }, { l: 'P', x: xp, y: yp }], polys: [{ p: [[xa, 0], [xb, 0], [xp, yp]] }], afns: [{ l: '', e: c2Fe(am, bm), dash: true }] } },
      items: [
        { q: '点 P の座標を求めなさい。', a: `2 つの式を連立方程式として解くと，$P${c2Pt(xp, yp)}$`, sp: 12, pts: 4 },
        { q: '△PAB の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。', a: `A$(${xa},\\ 0)$，B$(${xb},\\ 0)$ だから AB $=${xb - xa}$，高さは P の $y$ 座標 ${yp}。面積は $\\frac{1}{2}\\times ${xb - xa}\\times ${yp}=${tx(S)}$（cm²）`, sp: 14, pts: 5 },
        { q: '点 P を通り，△PAB の面積を 2 等分する直線の式を求めなさい。', a: `AB の中点 $M(${M},\\ 0)$ を通ればよい。2 点 P，M を通る直線だから，$${c2Ytx(am, bm)}$`, sp: 14, pts: 6 },
      ],
    };
  } });

/* ---- 水そうの水（表から式・変域・グラフ） ---- */
T({ id: 'ichiji_water', kind: 'block', unit: 'ichiji', name: '水そうの水の量（一次関数の利用）', level: 3, kw: '一次関数 利用 水そう 水を抜く 変域 グラフ 表',
  gen(r) {
    const o = tryUntil(() => ({ c: r.pick([2, 3, 4, 5, 6]), a0: r.pick([30, 36, 40, 45, 48, 50, 60, 72]) }), (z) => z.a0 % z.c === 0 && z.a0 / z.c >= 6 && z.a0 / z.c <= 16);
    const { c, a0 } = o, T0 = a0 / c, k = r.int(1, T0 - 2) * c, tk = (a0 - k) / c, xs = [0, 2, 4, 6];
    const sx = 1, sy = a0 >= 40 ? 10 : 5, ymax = Math.ceil(a0 / sy) * sy + sy;
    return {
      instr: `水が入っている水そうから，一定の割合で水を抜いていきます。水を抜きはじめてから $x$ 分後の水の量を $y$ L とすると，$x$ と $y$ の関係は次の表のようになりました。`,
      fig: { t: 'table', p: { rows: [['$x$（分）', ...xs.map(String)], ['$y$（L）', ...xs.map((x) => String(a0 - c * x))]] } },
      items: [
        { q: '$y$ を $x$ の式で表しなさい。', a: `$x$ が 2 増えると $y$ は ${2 * c} 減るから，変化の割合は $${-c}$。$x=0$ のとき $y=${a0}$ だから，$${c2Ytx(-c, a0)}$`, sp: 12, pts: 4 },
        { q: '水そうが空になるまでの，$x$ の変域を求めなさい。', a: `$y=0$ のとき $0=${-c}x+${a0}$ より $x=${T0}$。答え $0\\leqq x\\leqq ${T0}$`, sp: 12, pts: 4 },
        { q: `水の量が ${k} L になるのは，水を抜きはじめてから何分後ですか。`, a: `$${k}=${-c}x+${a0}$ より $x=${tk}$（${tk} 分後）`, sp: 10, pts: 4 },
        { q: '$x$ と $y$ の関係を表すグラフを，(2) の変域の範囲で右の図にかきなさい。', a: `（図の赤い線分）点 $(0,\\ ${a0})$ と点 $(${T0},\\ 0)$ を結ぶ線分`, sp: 4, pts: 5,
          fig: { t: 'coord', p: { xmin: 0, xmax: T0 + 2, ymin: 0, ymax, sx, sy, cell: Math.max(13, Math.min(20, Math.floor(300 / (T0 + 2)))), cellY: 18, xl: '（分）', yl: '（L）', tkx: T0 + 2 > 12 ? 2 : 1, apolys: [{ p: [[0, a0], [T0, 0]], open: true }], apts: [{ l: '', x: 0, y: a0 }, { l: '', x: T0, y: 0 }] } } },
      ],
    };
  } });

/* ---- ばねの長さ ---- */
T({ id: 'ichiji_spring', kind: 'block', unit: 'ichiji', name: 'ばねの長さ・ろうそくの長さ（表から式）', level: 3, kw: '一次関数 利用 ばね おもり ろうそく 表 式 長さ',
  gen(r) {
    if (r.chance(0.5)) {
      const L0 = r.int(8, 20), per = r.pick([F(1, 10), F(1, 20), F(1, 5), F(3, 20), F(1, 4)]), step = 20, xs = [0, 20, 40, 60], m = r.pick([100, 120, 140, 160, 200]), yL = per.mul(m).add(L0);
      const t = r.pick([5, 6, 8, 10, 12].filter((v) => per.mul(10 * v).isInt)) || 10, L2 = per.mul(10 * t).add(L0);
      return {
        instr: 'あるばねに $x$ g のおもりをつるしたときのばねの長さを $y$ cm とすると，$x$ と $y$ の関係は次の表のようになりました。ただし，おもりの重さは 200 g までとします。',
        fig: { t: 'table', p: { rows: [['$x$（g）', ...xs.map(String)], ['$y$（cm）', ...xs.map((x) => decStr(per.mul(x).add(L0)))]] } },
        items: [
          { q: '$y$ を $x$ の式で表しなさい。', a: `$x$ が ${step} 増えると $y$ は ${decStr(per.mul(step))} 増えるから，変化の割合は $${decStr(per)}$。$x=0$ のとき $y=${L0}$ だから，$y=${decStr(per)}x+${L0}$`, sp: 12, pts: 4 },
          { q: `${m} g のおもりをつるしたときの，ばねの長さを求めなさい。`, a: `$y=${decStr(per)}\\times ${m}+${L0}=${decStr(yL)}$（cm）`, sp: 10, pts: 4 },
          { q: `ばねの長さが ${decStr(L2)} cm になるのは，何 g のおもりをつるしたときですか。`, a: `$${decStr(L2)}=${decStr(per)}x+${L0}$ より $x=${10 * t}$（${10 * t} g）`, sp: 10, pts: 4 },
        ],
      };
    }
    const oc = tryUntil(() => ({ L0: r.pick([15, 18, 20, 24, 25, 30]), per: r.pick([F(1, 2), F(3, 2), F(1), F(2, 5), F(3, 5)]) }), (z) => F(z.L0).div(z.per).v >= 18 && decStr(F(z.L0).div(z.per)) !== null);
    /* x の係数（1 や -1 は書かない） */
    const cx = (f) => (f.eq(1) ? '' : f.eq(-1) ? '-' : decStr(f));
    const { L0, per } = oc, xs = [0, 5, 10, 15], T0 = F(L0).div(per), t = r.int(4, Math.floor(T0.v) - 1), Lt = per.mul(t).neg().add(L0);
    return {
      instr: 'ろうそくに火をつけてから $x$ 分後のろうそくの長さを $y$ cm とすると，$x$ と $y$ の関係は次の表のようになりました。ろうそくは一定の割合で短くなるものとします。',
      fig: { t: 'table', p: { rows: [['$x$（分）', ...xs.map(String)], ['$y$（cm）', ...xs.map((x) => decStr(per.mul(x).neg().add(L0)))]] } },
      items: [
        { q: '$y$ を $x$ の式で表しなさい。', a: `$x$ が 5 増えると $y$ は ${decStr(per.mul(5))} 減るから，変化の割合は $${decStr(per.neg())}$。$x=0$ のとき $y=${L0}$ だから，$y=${cx(per.neg())}x+${L0}$`, sp: 12, pts: 4 },
        { q: `火をつけてから ${t} 分後のろうそくの長さを求めなさい。`, a: `$y=${decStr(per.neg())}\\times ${t}+${L0}=${decStr(Lt)}$（cm）`, sp: 10, pts: 4 },
        { q: 'ろうそくが燃えつきるのは，火をつけてから何分後ですか。', a: `$0=${cx(per.neg())}x+${L0}$ より $x=${decStr(T0)}$（${decStr(T0)} 分後）`, sp: 10, pts: 4 },
      ],
    };
  } });

/* ---- 兄と弟（グラフの利用） ---- */
T({ id: 'ichiji_walk', kind: 'block', unit: 'ichiji', name: '兄と弟の道のりのグラフ（追いつく）', level: 3, kw: '一次関数 利用 グラフ 道のり 時間 追いつく 兄 弟 ダイヤグラム',
  gen(r) {
    const o = tryUntil(() => { const v1 = r.pick([50, 60, 75, 80]), v2 = r.pick([150, 160, 180, 200, 240, 250]), s = r.int(4, 12), D = r.pick([1800, 2000, 2400, 3000]); const t = (v2 * s) / (v2 - v1); return { v1, v2, s, D, t, T1: D / v1, T2: s + D / v2 }; },
      (z) => Number.isInteger(z.t) && Number.isInteger(z.T1) && z.T1 <= 40 && Number.isInteger(z.T2) && z.v1 * z.t < z.D);
    const { v1, v2, s, D, t, T1, T2 } = o, meet = v1 * t, b2 = -v2 * s;
    const sx = T1 > 30 ? 5 : 2, sy = D >= 3000 ? 500 : D >= 2000 ? 400 : 300, ymax = Math.ceil(D / sy) * sy;
    return {
      instr: `弟は家から ${D} m はなれた図書館に向かって歩いて出発しました。その ${s} 分後に，兄は家から自転車で弟を追いかけました。右のグラフは，弟が家を出発してから $x$ 分後の，家からの道のりを $y$ m として，2 人の進むようすを表したものです。2 人はそれぞれ一定の速さで進むものとします。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: Math.ceil((T1 + 1) / sx) * sx, ymin: 0, ymax, sx, sy, cell: 16, cellY: 20, xl: '（分）', yl: '（m）', polys: [{ p: [[0, 0], [T1, D]], open: true }, { p: [[s, 0], [T2, D]], open: true }], pts: [{ l: '弟', x: T1, y: D }, { l: '兄', x: T2, y: D }] } },
      items: [
        { q: '弟の歩く速さと，兄の自転車の速さを，それぞれ求めなさい。', a: `弟は ${T1} 分で ${D} m 進むから分速 ${v1} m，兄は ${T2 - s} 分で ${D} m 進むから分速 ${v2} m`, sp: 12, pts: 4 },
        { q: `兄のグラフの式を，$x$ の変域とあわせて答えなさい。`, a: `傾きは ${v2} で，点 $(${s},\\ 0)$ を通るから $y=${v2}x${b2 < 0 ? b2 : '+' + b2}$（$${s}\\leqq x\\leqq ${T2}$）`, sp: 14, pts: 5 },
        { q: '兄が弟に追いつくのは，弟が家を出発してから何分後ですか。また，それは家から何 m の地点ですか。', a: `$${c2Sys(`y=${v1}x`, `y=${v2}x${b2}`)}$ を解くと $x=${t}$，$y=${meet}$。答え ${t} 分後，家から ${meet} m の地点`, sp: 16, pts: 6 },
      ],
    };
  } });

/* ---- 入試：台形の周上を動く点 ---- */
T({ id: 'ichiji_ex_move', kind: 'block', unit: 'ichiji', name: '台形の辺上を動く点と三角形の面積', level: 4, kw: '入試 一次関数 動点 台形 面積 変域 グラフ 場合分け',
  gen(r) {
    const [dx, h, cd] = r.pick([[3, 4, 5], [6, 8, 10], [4, 3, 5], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15]]), w2 = r.int(2, 8), w1 = w2 + dx;
    const A = [0, h], B = [0, 0], C = [w1, 0], D = [w2, h], y1 = F(h * w1, 2), y2 = F(h * w2, 2), X2 = w1 + cd;
    /* P が CD 上：C からの長さ s で，AB からのきょり w1 - s·dx/cd */
    const a2 = F(-h * dx, 2 * cd), b2 = y1.sub(a2.mul(w1));
    const kk = tryUntil(() => F(r.int(1, Math.floor(y1.v) - 1)), (k) => k.cmp(y2) > 0 && k.cmp(y1) < 0 && k.sub(b2).div(a2).d <= 4 && k.mul(2).div(h).d <= 4, 3000);
    const x1 = kk.mul(2).div(h), x2 = kk.sub(b2).div(a2);
    /* 長さは 4 つの辺の外側の弧 */
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'soft'), DK.ra(B, A, C), DK.ra(A, B, D),
      DK.dim(B, C, `${w1} cm`, 0.8), DK.dim(A, D, `${w2} cm`, -0.9), DK.dim(A, B, `${h} cm`, 0.7), DK.dimAway(C, D, `${cd} cm`, B)];
    /* P の名前：台形の内側のいちばん広いすきまに（外側は辺 CD の長さの弧があるので，外向きの線を仮に足して選ばせない） */
    /* P は，名前が台形の中に入る高さ（下の辺から 1.6 cm 以上）にとる */
    const P = G2.lerp(C, D, Math.max(0.28, Math.min(0.6, 1.6 / h))), out = [(D[1] - C[1]) / cd, -(D[0] - C[0]) / cd];
    objs.push(cPtG(P, 'P', [A, B, C, D, G2.add(P, G2.add(out, G2.mul(G2.sub(D, C), 0.6 / cd))), G2.add(P, G2.add(out, G2.mul(G2.sub(C, D), 0.6 / cd)))]), DK.seg(A, P, { dash: true, w: 1.2 }), DK.seg(B, P, { dash: true, w: 1.2 }));
    return {
      instr: `右の図の台形 ABCD は，AD∥BC，∠A＝∠B＝90° です。点 P は B を出発して，辺 BC，CD 上を C を通って D まで，毎秒 1 cm の速さで動きます。P が B を出発してから $x$ 秒後の △ABP の面積を $y$ cm² とします。次の問いに答えなさい。`,
      fig: exFit(objs, [[-3.3, h / 2]], 1.0, 250),
      items: [
        { q: `点 P が辺 BC 上にあるとき，$y$ を $x$ の式で表しなさい。また，$x$ の変域を答えなさい。`, a: `BP $=x$ だから $y=\\frac{1}{2}\\times ${h}\\times x=${polyTx([[F(h, 2), 'x']])}$（$0\\leqq x\\leqq ${w1}$）`, sp: 14, pts: 5 },
        { q: `点 P が辺 CD 上にあるとき，$y$ を $x$ の式で表しなさい。また，$x$ の変域を答えなさい。`, a: `$x=${w1}$ のとき $y=${tx(y1)}$，$x=${X2}$（P が D）のとき $y=\\frac{1}{2}\\times ${h}\\times ${w2}=${tx(y2)}$ で，この間は一次関数だから，$${c2Ytx(a2, b2)}$（$${w1}\\leqq x\\leqq ${X2}$）`, sp: 18, pts: 6 },
        { q: `△ABP の面積が ${tx(kk)} cm² になるのは，P が B を出発してから何秒後ですか。すべて答えなさい。`, a: `BC 上では $${polyTx([[F(h, 2), 'x']])}=${tx(kk)}$ より $x=${tx(x1)}$，CD 上では $${polyTx([[a2, 'x']], b2)}=${tx(kk)}$ より $x=${tx(x2)}$。答え $${tx(x1)}$ 秒後と $${tx(x2)}$ 秒後`, sp: 18, pts: 6 },
        { q: '$x$ と $y$ の関係を表すグラフを，右の図にかきなさい。', a: `（図の赤い折れ線）点 $(0,\\ 0)$，$(${w1},\\ ${tx(y1)})$，$(${X2},\\ ${tx(y2)})$ を順に結ぶ`, sp: 4, pts: 5,
          fig: { t: 'coord', p: { xmin: 0, xmax: X2 + 1, ymin: 0, ymax: Math.ceil(y1.v / 5) * 5 + 5, sx: 1, sy: y1.v > 40 ? 10 : 5, cell: Math.max(12, Math.min(20, Math.floor(300 / (X2 + 1)))), cellY: 22, xl: '（秒）', yl: '（cm²）', tkx: X2 > 14 ? 2 : 1, apolys: [{ p: [[0, 0], [w1, y1.v], [X2, y2.v]], open: true }] } } },
      ],
    };
  } });

/* ---- 入試：等積変形 ---- */
T({ id: 'ichiji_ex_equal_area', kind: 'block', unit: 'ichiji', name: '座標平面の三角形と等積変形', level: 4, kw: '入試 一次関数 等積変形 平行線 面積 三角形 座標 y軸',
  gen(r) {
    /* B を通り OA に平行な直線と y 軸との交点が P：y 座標は (p1·q2 − q1·p2) / p1（正になるようにとる） */
    const o = tryUntil(() => ({ p1: r.int(2, 7), q1: r.int(1, 5), p2: r.int(1, 6), q2: r.int(2, 8) }), (z) => {
      const cross = z.p1 * z.q2 - z.q1 * z.p2, yP = F(cross, z.p1);
      return cross > 0 && yP.d <= 3 && yP.v <= 12 && z.p2 !== z.p1 && F(z.q2 - z.q1, z.p2 - z.p1).d <= 4 && !(z.q1 * z.p2 === z.q2 * z.p1);
    });
    const { p1, q1, p2, q2 } = o, S = F(p1 * q2 - q1 * p2, 2), m = F(q2 - q1, p2 - p1), k = F(q1).sub(m.mul(p1)), yP = F(p1 * q2 - q1 * p2, p1);
    const ymax = Math.max(q1, q2, yP.v) + 2, xmax = Math.max(p1, p2) + 2;
    return {
      instr: `右の図のように，座標平面上に 3 点 O$(0,\\ 0)$，A$${c2Pt(p1, q1)}$，B$${c2Pt(p2, q2)}$ があります。座標の 1 目もりを 1 cm とします。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -2, xmax, ymin: Math.min(0, q2) - 2, ymax: Math.ceil(ymax), cell: 18, polys: [{ p: [[0, 0], [p1, q1], [p2, q2]] }], pts: [{ l: 'A', x: p1, y: q1 }, { l: 'B', x: p2, y: q2 }], apts: [{ l: 'P', x: 0, y: yP.v }], apolys: [{ p: [[0, 0], [p1, q1], [0, yP.v]], f: 'none', dash: true }] } },
      items: [
        { q: '直線 AB の式を求めなさい。', a: `傾きは $\\frac{${q2}-${txp(q1)}}{${p2}-${p1}}=${tx(m)}$，A を通るから $${c2Ytx(m, k)}$`, sp: 12, pts: 4 },
        { q: '△OAB の面積を求めなさい。', a: `△OAB を囲む長方形から 3 つの直角三角形をひくなどして，$${tx(S)}$ cm²`, sp: 14, pts: 5 },
        { q: '$y$ 軸上の正の部分に点 P をとり，△OAP の面積が △OAB の面積と等しくなるようにします。点 P の座標を求めなさい。', a: `点 B を通り直線 OA に平行な直線と $y$ 軸との交点を P とすればよい（OA を底辺とすると高さが等しい）。OA の傾きは $${tx(F(q1, p1))}$ だから，その直線は $y=${polyTx([[F(q1, p1), 'x']], F(q2).sub(F(q1, p1).mul(p2)))}$ で，P$${c2Pt(0, yP)}$`, sp: 20, pts: 6 },
      ],
    };
  } });

/* ---- 入試：料金プラン ---- */
T({ id: 'ichiji_ex_fee', kind: 'block', unit: 'ichiji', name: '2 つの料金プランとグラフ（2 回交わる）', level: 4, kw: '入試 一次関数 料金 プラン グラフ 交点 どちらが安い 折れ線',
  gen(r) {
    const o = tryUntil(() => { const u = r.pick([10, 15, 20, 25, 30]), a0 = r.pick([500, 800, 1000, 1200, 1500]), T0 = r.pick([60, 80, 90, 100, 120]), v = u + r.pick([10, 15, 20, 25, 30]), b0 = a0 + u * r.pick([30, 40, 50, 60]); const x1 = (b0 - a0) / u, x2 = (b0 - a0 - v * T0) / (u - v); return { u, a0, T0, v, b0, x1, x2 }; },
      (z) => Number.isInteger(z.x1) && Number.isInteger(z.x2) && z.x1 < z.T0 && z.x2 > z.T0 && z.x2 <= 200);
    const { u, a0, T0, v, b0, x1, x2 } = o, xm = Math.ceil((x2 + 20) / 20) * 20, ym = Math.ceil((u * xm + a0) / 1000) * 1000;
    /* B のグラフは図の上の端で止める（傾きを変えない） */
    const xB = Math.min(xm, T0 + (ym - b0) / v), lineB = [[0, b0], [T0, b0], [xB, b0 + v * (xB - T0)]];
    return {
      instr: `ある会社の携帯電話の料金には，次の 2 つのプランがあります。\nプラン A：基本料金 ${a0} 円に，通話 1 分ごとに ${u} 円が加わる。\nプラン B：${T0} 分までの通話は定額 ${b0} 円で，${T0} 分をこえると，こえた 1 分ごとに ${v} 円が加わる。\n1 か月の通話時間を $x$ 分，料金を $y$ 円とし，右の図は 2 つのプランのグラフです。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: ym, sx: 20, sy: 1000, cell: 26, cellY: 26, tky: 1, xl: '（分）', yl: '（円）', polys: [{ p: [[0, a0], [xm, a0 + u * xm]], open: true, n: ['', 'A'] }, { p: lineB, open: true, dash: true, n: ['', '', 'B'] }] } },
      items: [
        { q: 'プラン A について，$y$ を $x$ の式で表しなさい。', a: `$y=${u}x+${a0}$`, sp: 8, pts: 4 },
        { q: `プラン B で，$x\\geqq ${T0}$ のとき，$y$ を $x$ の式で表しなさい。`, a: `$y=${v}(x-${T0})+${b0}=${v}x${b0 - v * T0 < 0 ? b0 - v * T0 : '+' + (b0 - v * T0)}$`, sp: 12, pts: 5 },
        { q: 'プラン B の料金がプラン A の料金より安くなるのは，通話時間が何分より長く，何分より短いときですか。', a: `A と B の料金が等しくなるのは，$${u}x+${a0}=${b0}$ より $x=${x1}$ と，$${u}x+${a0}=${v}x${b0 - v * T0 < 0 ? b0 - v * T0 : '+' + (b0 - v * T0)}$ より $x=${x2}$ のとき。グラフで B が A より下にあるのはその間だから，${x1} 分より長く ${x2} 分より短いとき`, sp: 20, pts: 7 },
      ],
    };
  } });

/* ---- 入試：バスと歩く人 ---- */
T({ id: 'ichiji_ex_bus', kind: 'block', unit: 'ichiji', name: '往復するバスと歩く人（グラフの交点）', level: 4, kw: '入試 一次関数 グラフ バス 往復 すれちがう 追いこす ダイヤグラム',
  gen(r) {
    const o = tryUntil(() => {
      const D = r.pick([2400, 3000, 3600]), vb = r.pick([300, 400, 600]), vw = r.pick([60, 75, 80, 100, 120]), t0 = r.int(0, 5), st = r.int(2, 6), T1 = D / vb;
      const m1 = (D + vw * t0) / (vb + vw), m2 = (vb * (T1 + st) - vw * t0) / (vb - vw), Tw = t0 + D / vw;
      return { D, vb, vw, t0, st, T1, m1, m2, Tw };
    }, (z) => Number.isInteger(z.T1) && Number.isInteger(z.m1) && z.m1 > z.t0 && z.m1 < z.T1 && Number.isInteger(z.m2) && z.m2 > z.T1 + z.st && z.m2 < 2 * z.T1 + z.st && Number.isInteger(z.Tw) && z.Tw > z.m2 && z.Tw <= 60, 3000);
    const { D, vb, vw, t0, st, T1, m1, m2, Tw } = o, bus = [[0, 0], [T1, D], [T1 + st, D], [2 * T1 + st, 0], [2 * T1 + 2 * st, 0], [3 * T1 + 2 * st, D]];
    const xm = Math.ceil((Tw + 2) / 5) * 5, pos2 = D - vw * (m2 - t0);
    return {
      instr: `駅と公園の間は ${D} m はなれていて，バスが一定の速さで往復しています。右の図は，バスが駅を出発してから $x$ 分後の，駅からの道のりを $y$ m として，バスの進むようすを表したものです（バスは駅と公園でそれぞれ ${st} 分間止まります）。また，花子さんは，バスが駅を出発してから ${t0} 分後に公園を出発し，分速 ${vw} m で駅に向かって歩きます。`,
      fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: Math.ceil(D / 600) * 600, sx: 5, sy: 600, cell: 26, cellY: 22, xl: '（分）', yl: '（m）', polys: [{ p: bus.filter((q) => q[0] <= xm), open: true }], apolys: [{ p: [[t0, D], [Tw, 0]], open: true }] } },
      items: [
        { q: 'バスの速さは分速何 m ですか。', a: `${T1} 分で ${D} m 進むから，分速 ${vb} m`, sp: 8, pts: 3 },
        { q: '花子さんの進むようすを表すグラフを，右の図にかきなさい。', a: `（図の赤い線分）点 $(${t0},\\ ${D})$ と点 $(${Tw},\\ 0)$ を結ぶ線分`, sp: 4, pts: 4 },
        { q: '花子さんが，公園に向かうバスとはじめてすれちがうのは，バスが駅を出発してから何分後ですか。また，それは駅から何 m の地点ですか。', a: `バスは $y=${vb}x$，花子さんは $y=-${vw}x+${D + vw * t0}$。これを解くと $x=${m1}$，$y=${vb * m1}$。答え ${m1} 分後，駅から ${vb * m1} m の地点`, sp: 18, pts: 6 },
        { q: '花子さんが，駅にもどるバスに追いこされるのは，バスが駅を出発してから何分後ですか。', a: `駅にもどるバスは $y=-${vb}x+${vb * (2 * T1 + st)}$。花子さんの式と連立方程式として解くと $x=${m2}$（このとき駅から ${pos2} m）。答え ${m2} 分後`, sp: 18, pts: 6 },
      ],
    };
  } });

