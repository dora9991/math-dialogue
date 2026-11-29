/* ================================================================
   中3　関数 y=ax²
   ================================================================ */
'use strict';
const cAx2 = (a) => `y=${polyTx([[F(a), 'x^{2}']])}`;
const cFe2 = (a) => { a = F(a); return `(${a.n}/${a.d})*x^2`; };
const cPt = (x, y) => `(${tx(x)},\\ ${tx(y)})`;
/* 放物線がよく見える座標平面 */
const cPara = (o) => Object.assign({ xmin: -5, xmax: 5, ymin: -2, ymax: 10, cell: 20 }, o);

/* ---- 式を求める・値 ---- */
T({ id: 'kansu2_eq', unit: 'kansu2', name: 'y=ax² の式を求める', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '関数 y=ax^2 2乗に比例 比例定数 式 値',
  gen(r) {
    const a = F(r.nz(-4, 4), r.pick([1, 1, 2, 3])), p = r.pick([-3, -2, 2, 3, 4].filter((x) => a.mul(x * x).isInt)), q = a.mul(p * p), x2 = r.pick([-4, -3, -1, 1, 3, 5].filter((x) => x !== p)), y2 = a.mul(x2 * x2);
    return { q: `$y$ は $x$ の 2 乗に比例し，$x=${p}$ のとき $y=${tx(q)}$ です。$y$ を $x$ の式で表しなさい。また，$x=${x2}$ のときの $y$ の値を求めなさい。`,
      a: `$y=ax^{2}$ に代入して $${tx(q)}=a\\times ${txp(F(p))}^{2}$ より $a=${tx(a)}$。$${cAx2(a)}$。$x=${x2}$ のとき $y=${tx(y2)}$` };
  } });

/* ---- 表 ---- */
T({ id: 'kansu2_table', unit: 'kansu2', name: 'y=ax² の表を完成させる', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 4, kw: '関数 y=ax^2 表 対応 2乗',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 2])), xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4], hide = r.sample([0, 1, 2, 3, 5, 6, 7, 8], 4);
    const rows = [['$x$', ...xs.map(String)], ['$y$', ...xs.map((x, i) => (hide.includes(i) ? { v: `$${tx(a.mul(x * x))}$`, b: 1 } : `$${tx(a.mul(x * x))}$`))]];
    return { q: `関数 $${cAx2(a)}$ について，下の表の空らんをうめなさい。`, a: `（表の赤い数）$x$ の値を 2 乗して $${tx(a)}$ をかける`, fig: { t: 'table', p: { rows } } };
  } });

/* ---- グラフから a を読む ---- */
T({ id: 'kansu2_graph_read', unit: 'kansu2', name: 'グラフから y=ax² の式を読みとる', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '関数 y=ax^2 グラフ 放物線 式 読みとる 通る点',
  gen(r) {
    const as = tryUntil(() => [F(r.int(1, 3), r.pick([1, 2, 4])), F(-r.int(1, 2), r.pick([1, 2]))], (v) => v[0].cmp(F(1, 4)) >= 0);
    const pt = (a) => { for (const x of [1, 2, 3, 4]) { const y = a.mul(x * x); if (y.isInt && Math.abs(y.v) <= 9 && Math.abs(y.v) >= 1) return [x, y.v]; } return null; }, P1 = pt(as[0]), P2 = pt(as[1]);
    return { q: '右の図の放物線 ①，② は，関数 $y=ax^{2}$ のグラフです。それぞれの式を求めなさい。',
      a: `① は点 $(${P1[0]},\\ ${P1[1]})$ を通るから $${P1[1]}=a\\times ${P1[0]}^{2}$，$${cAx2(as[0])}$。② は点 $(${P2[0]},\\ ${P2[1]})$ を通るから $${cAx2(as[1])}$`,
      fig: { t: 'coord', p: cPara({ ymin: -9, ymax: 9, cell: 17, fns: [{ l: '①', e: cFe2(as[0]) }, { l: '②', e: cFe2(as[1]) }], pts: [{ l: '', x: P1[0], y: P1[1] }, { l: '', x: P2[0], y: P2[1] }] }) } };
  } });

/* ---- 変域 ---- */
T({ id: 'kansu2_range', unit: 'kansu2', name: 'y=ax² の変域', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '関数 y=ax^2 変域 最大値 最小値 0をふくむ',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 1, 2])), p = r.int(-4, 1), q = r.int(Math.max(p + 2, 1), 4), ys = [p, q].map((x) => a.mul(x * x));
    const has0 = p <= 0 && q >= 0, cand = has0 ? ys.concat([F(0)]) : ys, lo = cand.reduce((m, v) => (v.cmp(m) < 0 ? v : m)), hi = cand.reduce((m, v) => (v.cmp(m) > 0 ? v : m));
    return { q: `関数 $${cAx2(a)}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域を求めなさい。`,
      a: `$x=${p}$ のとき $y=${tx(ys[0])}$，$x=${q}$ のとき $y=${tx(ys[1])}$${has0 ? `。$x=0$ のとき $y=0$ で，これが${a.n > 0 ? '最小値' : '最大値'}` : ''}。$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$` };
  } });

/* ---- 変化の割合 ---- */
T({ id: 'kansu2_rate', unit: 'kansu2', name: 'y=ax² の変化の割合', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '関数 y=ax^2 変化の割合 増加量 一定でない',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 1, 2])), p = r.int(-4, 3), q = p + r.int(2, 4), y1 = a.mul(p * p), y2 = a.mul(q * q), rt = y2.sub(y1).div(q - p);
    return { q: `関数 $${cAx2(a)}$ で，$x$ の値が ${p} から ${q} まで増加するときの変化の割合を求めなさい。`, a: `$y$ の増加量は $${tx(y2)}-${txp(y1)}=${tx(y2.sub(y1))}$ だから，変化の割合は $\\frac{${tx(y2.sub(y1))}}{${q - p}}=${tx(rt)}$` };
  } });

/* ---- 落下 ---- */
T({ id: 'kansu2_fall', kind: 'block', unit: 'kansu2', name: '物の落下と y=ax²（平均の速さ）', level: 2, kw: '関数 y=ax^2 落下 距離 平均の速さ 変化の割合 利用',
  gen(r) {
    const a = 5, t1 = r.int(2, 4), D = a * r.int(4, 9) ** 2, p = r.int(1, 3), q = p + r.int(1, 3);
    return {
      instr: `ボールを高いところから落とすとき，落とし始めてから $x$ 秒間に落ちる距離を $y$ m とすると，$y=5x^{2}$ の関係があるものとします。`,
      items: [
        { q: `落とし始めてから ${t1} 秒間に落ちる距離を求めなさい。`, a: `$y=5\\times ${t1}^{2}=${a * t1 * t1}$（m）`, sp: 8, pts: 3 },
        { q: `${D} m 落ちるのは，落とし始めてから何秒後ですか。`, a: `$5x^{2}=${D}$，$x^{2}=${D / 5}$，$x>0$ より $x=${Math.sqrt(D / 5)}$（${Math.sqrt(D / 5)} 秒後）`, sp: 10, pts: 4 },
        { q: `落とし始めて ${p} 秒後から ${q} 秒後までの平均の速さを求めなさい。`, a: `$\\frac{5\\times ${q}^{2}-5\\times ${p}^{2}}{${q}-${p}}=${a * (q + p)}$ だから，秒速 ${a * (q + p)} m`, sp: 12, pts: 4 },
      ],
    };
  } });

/* ---- グラフをかく ---- */
T({ id: 'kansu2_graph_draw', unit: 'kansu2', name: 'y=ax² のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 5, kw: '関数 y=ax^2 グラフ かく 放物線 対称',
  gen(r) {
    const a1 = r.pick([F(1, 2), F(1), F(2), F(1, 4)]), a2 = r.pick([F(-1, 2), F(-1), F(-2)]);
    const pts = (a) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((x) => a.mul(x * x).isInt && Math.abs(a.mul(x * x).v) <= 8).map((x) => ({ l: '', x, y: a.mul(x * x).v }));
    return { q: `次の関数のグラフを，右の図にかきなさい。\nア　$${cAx2(a1)}$　　イ　$${cAx2(a2)}$`, a: '（図の赤い放物線）原点を通り，$y$ 軸について対称な放物線。ア は上に開き，イ は下に開く',
      fig: { t: 'coord', p: cPara({ ymin: -8, ymax: 8, cell: 16, afns: [{ l: 'ア', e: cFe2(a1) }, { l: 'イ', e: cFe2(a2) }], apts: pts(a1).concat(pts(a2)) }) } };
  } });

/* ---- 放物線と直線 ---- */
T({ id: 'kansu2_line_intersect', kind: 'block', unit: 'kansu2', name: '放物線と直線の交点・三角形の面積', level: 3, kw: '関数 y=ax^2 放物線 直線 交点 三角形 面積 原点',
  gen(r) {
    const a = r.pick([F(1, 2), F(1), F(1, 4), F(2)]), o = tryUntil(() => ({ p: -r.int(1, 4), q: r.int(1, 4) }), (z) => a.mul(z.p * z.p).isInt && a.mul(z.q * z.q).isInt && z.p !== -z.q && Math.max(a.mul(z.p * z.p).v, a.mul(z.q * z.q).v) <= 16);
    const { p, q } = o, A = [p, a.mul(p * p)], B = [q, a.mul(q * q)], m = a.mul(p + q), k = a.mul(-p * q), S = k.mul(q - p).div(2), ym = Math.max(A[1].v, B[1].v) + 2;
    return {
      instr: `右の図のように，関数 $${cAx2(a)}$ のグラフ上に 2 点 A，B があり，A の $x$ 座標は ${p}，B の $x$ 座標は ${q} です。O は原点です。`,
      fig: { t: 'coord', p: { xmin: p - 2, xmax: q + 2, ymin: -2, ymax: Math.ceil(ym), cell: Math.max(12, Math.min(22, Math.floor(280 / (q - p + 4)))), cellY: Math.max(8, Math.min(20, Math.floor(220 / (ym + 2)))), grid: false, ticks: false, fns: [{ l: '', e: cFe2(a) }, { l: '', e: `(${m.n}/${m.d})*x+(${k.n}/${k.d})` }], pts: [{ l: 'A', x: p, y: A[1].v }, { l: 'B', x: q, y: B[1].v }], polys: [{ p: [[0, 0], [p, A[1].v], [q, B[1].v]] }] } },
      items: [
        { q: '2 点 A，B の座標を求めなさい。', a: `A$${cPt(p, A[1])}$，B$${cPt(q, B[1])}$`, sp: 10, pts: 4 },
        { q: '直線 AB の式を求めなさい。', a: `傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(m)}$。A を通るから $y=${polyTx([[m, 'x']], k)}$`, sp: 18, pts: 5 },
        { q: '△OAB の面積を求めなさい。', a: `直線 AB と $y$ 軸の交点を C$(0,\\ ${tx(k)})$ とすると，△OAB＝△OAC＋△OBC $=\\frac{1}{2}\\times ${tx(k)}\\times ${-p}+\\frac{1}{2}\\times ${tx(k)}\\times ${q}=${tx(S)}$`, sp: 24, pts: 6 },
      ],
    };
  } });

/* ---- 変域から a を求める ---- */
T({ id: 'kansu2_param_range', unit: 'kansu2', name: '変域から比例定数を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '関数 y=ax^2 変域 比例定数 a 一次関数 一致',
  gen(r) {
    if (r.chance(0.5)) { const p = -r.int(1, 3), q = r.int(Math.abs(p) + 1, 5), a = F(r.int(1, 3), r.pick([1, 2, 4])), M = a.mul(q * q); if (!M.isInt) return this.gen(r); return { q: `関数 $y=ax^{2}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域は $0\\leqq y\\leqq ${M.v}$ です。$a$ の値を求めなさい。`, a: `$x=0$ で $y=0$ が最小だから $a>0$。$x$ の絶対値がもっとも大きい $x=${q}$ で $y=${M.v}$ になるから，$${M.v}=a\\times ${q}^{2}$ より $a=${tx(a)}$` }; }
    /* y=ax²（a>0）の変域は 0〜a·max(p²,q²)，y=-2x+b の変域は b-2q〜b-2p。これが一致 */
    const p = -r.int(1, 2), q = r.int(2, 3), bb = 2 * q, top = bb - 2 * p, big = Math.max(p * p, q * q), aa = F(top, big);
    return { q: `2 つの関数 $y=ax^{2}$ と $y=-2x+b$ で，$x$ の変域がともに $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域が一致しました。$a$，$b$ の値を求めなさい。ただし，$a>0$ とします。`,
      a: `$y=ax^{2}$ の $y$ の変域は $0\\leqq y\\leqq ${big}a$，$y=-2x+b$ の $y$ の変域は $b-${2 * q}\\leqq y\\leqq b+${-2 * p}$。一致するから $b-${2 * q}=0$，$${big}a=b+${-2 * p}$ より $b=${bb}$，$a=${tx(aa)}$` };
  } });

/* ---- 停止距離 ---- */
T({ id: 'kansu2_brake', unit: 'kansu2', name: 'y=ax² の利用（制動距離）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 5, kw: '関数 y=ax^2 利用 制動距離 速さ 2倍 比例定数',
  gen(r) {
    const v0 = r.pick([20, 30, 40, 50]), d0 = r.pick([2, 3, 4, 5, 6]), a = F(d0, v0 * v0), v1 = r.pick([60, 70, 80, 90, 100].filter((v) => a.mul(v * v).isInt || decStr(a.mul(v * v)))), d1 = a.mul(v1 * v1), k = r.pick([2, 3]);
    return { q: `自動車がブレーキをかけてから止まるまでに進む距離（制動距離）は，速さの 2 乗に比例するものとします。時速 ${v0} km で走っているときの制動距離が ${d0} m の自動車について，時速 $x$ km のときの制動距離を $y$ m として，$y$ を $x$ の式で表しなさい。また，時速 ${v1} km のときの制動距離を求めなさい。さらに，速さを ${k} 倍にすると，制動距離は何倍になるかを答えなさい。`,
      a: `$y=ax^{2}$ に代入して $${d0}=a\\times ${v0}^{2}$ より $a=${tx(a)}$，式は $y=${tx(a)}x^{2}$。時速 ${v1} km のとき，$y=${tx(a)}\\times ${v1}^{2}=${decStr(d1) || tx(d1)}$（m）。速さを ${k} 倍にすると，制動距離は $${k}^{2}=${k * k}$（倍）` };
  } });

/* ---- 入試：面積を 2 等分する直線 ---- */
T({ id: 'kansu2_ex_bisect', kind: 'block', unit: 'kansu2', name: '放物線と三角形・面積を 2 等分する直線', level: 4, kw: '入試 関数 y=ax^2 三角形 面積 2等分 中点 原点を通る直線',
  gen(r) {
    const a = r.pick([F(1, 2), F(1), F(1, 4)]), o = tryUntil(() => ({ p: -r.int(1, 4), q: r.int(2, 6) }), (z) => a.mul(z.p * z.p).isInt && a.mul(z.q * z.q).isInt && z.p !== -z.q && a.mul(z.q * z.q).v <= 16 && a.mul(z.p * z.p).v <= 16);
    const { p, q } = o, A = [F(p), a.mul(p * p)], B = [F(q), a.mul(q * q)], m = a.mul(p + q), k = a.mul(-p * q), S = k.mul(q - p).div(2), Mx = F(p + q, 2), My = A[1].add(B[1]).div(2), sl = My.div(Mx);
    const ym = Math.max(A[1].v, B[1].v) + 2;
    return {
      instr: `右の図のように，関数 $${cAx2(a)}$ のグラフ上に，$x$ 座標がそれぞれ ${p}，${q} である 2 点 A，B をとります。O は原点です。座標の 1 目もりを 1 cm とします。`,
      fig: { t: 'coord', p: { xmin: p - 2, xmax: q + 2, ymin: -2, ymax: Math.ceil(ym), cell: Math.max(12, Math.min(22, Math.floor(280 / (q - p + 4)))), cellY: Math.max(8, Math.min(18, Math.floor(220 / (ym + 2)))), grid: false, ticks: false, fns: [{ l: '', e: cFe2(a) }], pts: [{ l: 'A', x: p, y: A[1].v }, { l: 'B', x: q, y: B[1].v }], polys: [{ p: [[0, 0], [p, A[1].v], [q, B[1].v]] }], afns: [{ l: '', e: `(${sl.n}/${sl.d})*x`, dash: true }], apts: [{ l: 'M', x: Mx.v, y: My.v }] } },
      items: [
        { q: '直線 AB の式を求めなさい。', a: `A$${cPt(p, A[1])}$，B$${cPt(q, B[1])}$ を通るから，$y=${polyTx([[m, 'x']], k)}$`, sp: 12, pts: 5 },
        { q: '△OAB の面積を求めなさい。', a: `直線 AB と $y$ 軸の交点 $(0,\\ ${tx(k)})$ で 2 つに分けて，$\\frac{1}{2}\\times ${tx(k)}\\times (${-p}+${q})=${tx(S)}$（cm²）`, sp: 14, pts: 5 },
        { q: '原点 O を通り，△OAB の面積を 2 等分する直線の式を求めなさい。', a: `線分 AB の中点 M$${cPt(Mx, My)}$ を通ればよいから，$y=${polyTx([[sl, 'x']])}$`, sp: 14, pts: 6 },
      ],
    };
  } });

/* ---- 入試：面積が等しい三角形の頂点 ---- */
T({ id: 'kansu2_ex_equal', kind: 'block', unit: 'kansu2', name: '放物線上の点と等積変形', level: 4, kw: '入試 関数 y=ax^2 等積変形 平行線 放物線上の点 面積が等しい',
  gen(r) {
    const a = r.pick([F(1), F(1, 2)]), o = tryUntil(() => ({ p: r.int(1, 3), q: r.int(3, 5) }), (z) => z.q > z.p && a.mul(z.p * z.p).isInt && a.mul(z.q * z.q).isInt && a.mul(z.q * z.q).v <= 16);
    /* 点 B を通り OA に平行な直線 y=apx+(aq²-apq) と放物線 → x²-px-(q²-pq)=0 → x=q，x=p-q。△OAB＝apq(q-p)/2 */
    const { p, q } = o, A = [p, a.mul(p * p)], B = [q, a.mul(q * q)], sOA = a.mul(p), Px = p - q, P = [Px, a.mul(Px * Px)], c0 = B[1].sub(sOA.mul(q));
    const S = a.mul(p * q * (q - p)).div(2), ym = Math.max(B[1].v, P[1].v) + 2;
    return {
      instr: `右の図のように，関数 $${cAx2(a)}$ のグラフ上に，$x$ 座標がそれぞれ ${p}，${q} である 2 点 A，B をとります。O は原点です。`,
      fig: { t: 'coord', p: { xmin: Px - 2, xmax: q + 2, ymin: -2, ymax: Math.ceil(ym), cell: Math.max(12, Math.min(22, Math.floor(280 / (q - Px + 4)))), cellY: Math.max(8, Math.min(18, Math.floor(220 / (ym + 2)))), grid: false, ticks: false, fns: [{ l: '', e: cFe2(a) }], pts: [{ l: 'A', x: p, y: A[1].v }, { l: 'B', x: q, y: B[1].v }], polys: [{ p: [[0, 0], [p, A[1].v], [q, B[1].v]] }], apts: [{ l: 'P', x: Px, y: P[1].v }], apolys: [{ p: [[0, 0], [p, A[1].v], [Px, P[1].v]], f: 'none', dash: true }] } },
      items: [
        { q: '△OAB の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。', a: `$${tx(S)}$ cm²`, sp: 14, pts: 5 },
        { q: 'グラフ上の点 P（B とは異なる点）で，△OAP の面積が △OAB の面積と等しくなるものを求めなさい。', a: `点 B を通り直線 OA（傾き $${tx(sOA)}$）に平行な直線 $y=${polyTx([[sOA, 'x']], c0)}$ と放物線の交点のうち，B でない方が P。$${polyTx([[a, 'x^{2}']])}=${polyTx([[sOA, 'x']], c0)}$ を解いて $x=${q},\\ ${Px}$。答え P$${cPt(Px, P[1])}$`, sp: 22, pts: 7 },
      ],
    };
  } });

/* ---- 入試：放物線と正方形 ---- */
T({ id: 'kansu2_ex_square', kind: 'block', unit: 'kansu2', name: '放物線上の点でつくる長方形・正方形', level: 4, kw: '入試 関数 y=ax^2 正方形 長方形 周の長さ 放物線 x軸',
  gen(r) {
    const a = r.pick([F(1, 2), F(1, 4), F(1, 3)]), ts = F(2).div(a), tL = tryUntil(() => r.int(1, 8), (t) => a.mul(t * t).isInt && t !== ts.v), per = F(4 * tL).add(a.mul(2 * tL * tL));
    return {
      instr: `関数 $${cAx2(a)}$ のグラフ上に $x$ 座標が $t$（$t>0$）の点 P と，$x$ 座標が $-t$ の点 Q をとり，P，Q から $x$ 軸に垂線 PR，QS をひいて長方形 PQSR をつくります。`,
      fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: -1, ymax: 10, cell: 17, cellY: 17, grid: false, ticks: false, fns: [{ l: '', e: cFe2(a) }], polys: [{ p: [[3, a.mul(9).v], [-3, a.mul(9).v], [-3, 0], [3, 0]] }], pts: [{ l: 'P', x: 3, y: a.mul(9).v }, { l: 'Q', x: -3, y: a.mul(9).v }, { l: 'R', x: 3, y: 0 }, { l: 'S', x: -3, y: 0 }] } },
      items: [
        { q: '長方形 PQSR の周の長さを，$t$ を使って表しなさい。', a: `PQ $=2t$，PR $=${tx(a)}t^{2}$ だから，$2(2t+${tx(a)}t^{2})=${polyTx([[a.mul(2), 't^{2}'], [4, 't']])}$`, sp: 12, pts: 4 },
        { q: '長方形 PQSR が正方形になるときの $t$ の値を求めなさい。', a: `PQ＝PR より $2t=${tx(a)}t^{2}$，$t>0$ だから $t=${tx(ts)}$`, sp: 12, pts: 5 },
        { q: `長方形 PQSR の周の長さが ${tx(per)} になるときの $t$ の値を求めなさい。`, a: `$${polyTx([[a.mul(2), 't^{2}'], [4, 't']])}=${tx(per)}$ を解くと，$t>0$ より $t=${tL}$`, sp: 14, pts: 5 },
      ],
    };
  } });

/* ---- 入試：重なる部分の面積 ---- */
T({ id: 'kansu2_ex_move', kind: 'block', unit: 'kansu2', name: '動く図形の重なる部分の面積（y=ax²）', level: 4, kw: '入試 関数 y=ax^2 重なる部分 面積 動く 直角二等辺三角形 正方形 グラフ',
  gen(r) {
    /* 直角二等辺三角形（等しい辺 s）が正方形（1 辺 s）に向かって毎秒 1 cm で動く。0≦x≦s で重なりは y=x²/2 */
    const s = r.pick([4, 6, 8]), kk = tryUntil(() => F(r.int(1, (s * s) / 2 - 1)), (v) => Number.isInteger(Math.sqrt(2 * v.v))), xk = Math.sqrt(2 * kk.v), objs = [];
    /* 図は重なる前（Q が A の 1 cm 手前）のようす */
    const sc = 5 / (2 * s + 1), Sq = [[s, 0], [2 * s, 0], [2 * s, s], [s, s]].map((q) => G2.mul(q, sc)), Tri = [[-1, 0], [s - 1, 0], [-1, s]].map((q) => G2.mul(q, sc));
    objs.push(DK.seg(G2.mul([-2, 0], sc), G2.mul([2 * s + 1.5, 0], sc), { w: 1.2 }), DK.txt(G2.mul([2 * s + 2.3, 0], sc), 'ℓ', { sz: 16 }), DK.poly(Sq, ['', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.poly(Tri, ['P', '', 'R'], 'soft', { w: 1.6 }), DK.pt(Tri[1], 'Q', 'sw'), DK.pt(Sq[0], 'A', 'se'), DK.ra(Tri[0], Tri[1], Tri[2]), DK.ra(Sq[0], Sq[1], Sq[3]), DK.seg(G2.mul([-0.5, s * 0.3], sc), G2.mul([s * 0.35, s * 0.3], sc), { arrow: 'end', w: 1.3 }));
    return {
      instr: `右の図のように，直線 $\\ell$ 上に，等しい辺が ${s} cm の直角二等辺三角形 PQR と，1 辺 ${s} cm の正方形 ABCD があります。三角形は直線 $\\ell$ にそって矢印の向きに毎秒 1 cm で動き，頂点 Q が A に重なってから $x$ 秒後の，2 つの図形が重なる部分の面積を $y$ cm² とします（ただし $0\\leqq x\\leqq ${s}$）。`,
      fig: exFit(objs, [], 0.9, 260),
      items: [
        { q: '$y$ を $x$ の式で表しなさい。', a: '重なる部分は，等しい辺が $x$ cm の直角二等辺三角形だから，$y=\\frac{1}{2}x^{2}$', sp: 12, pts: 5 },
        { q: `$x=${s / 2}$ のときの $y$ の値を求めなさい。`, a: `$y=\\frac{1}{2}\\times ${s / 2}^{2}=${tx(F(s * s, 8))}$`, sp: 10, pts: 3 },
        { q: `重なる部分の面積が ${tx(kk)} cm² になるのは，Q が A に重なってから何秒後ですか。`, a: `$\\frac{1}{2}x^{2}=${tx(kk)}$，$x^{2}=${2 * kk.v}$，$0\\leqq x\\leqq ${s}$ より $x=${xk}$（${xk} 秒後）`, sp: 12, pts: 5 },
      ],
    };
  } });

