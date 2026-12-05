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
      a: `$${cAx2(a)}$，$x=${x2}$ のとき $y=${tx(y2)}$`,
      e: `【考え方】$y=ax^{2}$ に $x=${p}$，$y=${tx(q)}$ を代入して $a$ を求める。\n$${tx(q)}=a\\times ${txp(F(p))}^{2}$ より $${p * p}a=${tx(q)}$\nよって $a=${tx(a)}$ で，$${cAx2(a)}$\n$x=${x2}$ を代入して $y=${tx(a)}\\times ${txp(F(x2))}^{2}=${tx(y2)}$` };
  } });

/* ---- 表 ---- */
T({ id: 'kansu2_table', unit: 'kansu2', name: 'y=ax² の表を完成させる', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 4, kw: '関数 y=ax^2 表 対応 2乗',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 2])), xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4], hide = r.sample([0, 1, 2, 3, 5, 6, 7, 8], 4);
    const rows = [['$x$', ...xs.map(String)], ['$y$', ...xs.map((x, i) => (hide.includes(i) ? { v: `$${tx(a.mul(x * x))}$`, b: 1 } : `$${tx(a.mul(x * x))}$`))]];
    return { q: `関数 $${cAx2(a)}$ について，下の表の空らんをうめなさい。`, a: `（表の赤い数）$x$ の値を 2 乗して $${tx(a)}$ をかける`,
      e: `【考え方】$x$ の値を 2 乗して $${tx(a)}$ をかけると，対応する $y$ の値になる。\n` + hide.slice().sort((u, v) => u - v).map((i) => `$x=${xs[i]}$ のとき $y=${tx(a)}\\times ${txp(F(xs[i]))}^{2}=${tx(a.mul(xs[i] * xs[i]))}$`).reduce((s, t, i) => s + (i % 2 ? '　　' : (i ? '\n' : '')) + t, '') + '\n$x$ と $-x$ では $y$ の値が等しい（絶対値が等しい $x$ は同じ $y$ になる）。', fig: { t: 'table', p: { rows } } };
  } });

/* ---- グラフから a を読む ---- */
T({ id: 'kansu2_graph_read', unit: 'kansu2', name: 'グラフから y=ax² の式を読みとる', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '関数 y=ax^2 グラフ 放物線 式 読みとる 通る点',
  gen(r) {
    const as = tryUntil(() => [F(r.int(1, 3), r.pick([1, 2, 4])), F(-r.int(1, 2), r.pick([1, 2]))], (v) => v[0].cmp(F(1, 4)) >= 0);
    const pt = (a) => { for (const x of [1, 2, 3, 4]) { const y = a.mul(x * x); if (y.isInt && Math.abs(y.v) <= 9 && Math.abs(y.v) >= 1) return [x, y.v]; } return null; }, P1 = pt(as[0]), P2 = pt(as[1]);
    return { q: '右の図の放物線 ①，② は，関数 $y=ax^{2}$ のグラフです。それぞれの式を求めなさい。',
      a: `① $${cAx2(as[0])}$，② $${cAx2(as[1])}$`,
      e: `【考え方】グラフが通る点の座標を $y=ax^{2}$ に代入して $a$ を求める。\n上に開く放物線は点 $(${P1[0]},\\ ${P1[1]})$ を通るから $${P1[1]}=a\\times ${P1[0]}^{2}$ より $a=${tx(as[0])}$\n下に開く放物線は点 $(${P2[0]},\\ ${P2[1]})$ を通るから $${P2[1]}=a\\times ${P2[0]}^{2}$ より $a=${tx(as[1])}$\n上に開くから $a>0$，下に開くから $a<0$ で，向きとも合う。`,
      fig: { t: 'coord', p: cPara({ ymin: -9, ymax: 9, cell: 17, fns: [{ l: '①', e: cFe2(as[0]) }, { l: '②', e: cFe2(as[1]) }], pts: [{ l: '', x: P1[0], y: P1[1] }, { l: '', x: P2[0], y: P2[1] }] }) } };
  } });

/* ---- 変域 ---- */
T({ id: 'kansu2_range', unit: 'kansu2', name: 'y=ax² の変域', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '関数 y=ax^2 変域 最大値 最小値 0をふくむ',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 1, 2])), p = r.int(-4, 1), q = r.int(Math.max(p + 2, 1), 4), ys = [p, q].map((x) => a.mul(x * x));
    const has0 = p <= 0 && q >= 0, cand = has0 ? ys.concat([F(0)]) : ys, lo = cand.reduce((m, v) => (v.cmp(m) < 0 ? v : m)), hi = cand.reduce((m, v) => (v.cmp(m) > 0 ? v : m));
    return { q: `関数 $${cAx2(a)}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域を求めなさい。`,
      a: `$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`,
      e: `【考え方】$x$ の変域の両端の値を代入して $y$ の値を調べる。` + (has0 ? '$x$ の変域に 0 がふくまれるときは，$x=0$ の値も考える。' : '') + `\n$x=${p}$ のとき $y=${tx(ys[0])}$，$x=${q}$ のとき $y=${tx(ys[1])}$\n`
        + (has0 ? `変域に $x=0$ がふくまれ，$x=0$ のとき $y=0$ で，これが $y$ の${a.n > 0 ? '最小値' : '最大値'}になる。\n${a.n > 0 ? '最大値' : '最小値'}は両端の値のうち${a.n > 0 ? '大きい' : '小さい'}方の $${tx(a.n > 0 ? hi : lo)}$\n` : `$x>0$ の範囲では，$x$ が増加すると $y$ は${a.n > 0 ? '増加' : '減少'}するから，両端の値の間に $y$ がある。\n`)
        + `よって $${tx(lo)}\\leqq y\\leqq ${tx(hi)}$` + (has0 && p < 0 ? `\n【注意】両端の値だけで $${tx(ys[0].cmp(ys[1]) < 0 ? ys[0] : ys[1])}\\leqq y\\leqq ${tx(ys[0].cmp(ys[1]) > 0 ? ys[0] : ys[1])}$ としてはいけない。` : '') };
  } });

/* ---- 変化の割合 ---- */
T({ id: 'kansu2_rate', unit: 'kansu2', name: 'y=ax² の変化の割合', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '関数 y=ax^2 変化の割合 増加量 一定でない',
  gen(r) {
    const a = F(r.nz(-3, 3), r.pick([1, 1, 2])), p = r.int(-4, 3), q = p + r.int(2, 4), y1 = a.mul(p * p), y2 = a.mul(q * q), rt = y2.sub(y1).div(q - p);
    return { q: `関数 $${cAx2(a)}$ で，$x$ の値が ${p} から ${q} まで増加するときの変化の割合を求めなさい。`, a: `$${tx(rt)}$`,
      e: `【考え方】変化の割合 $=\\frac{y\\text{ の増加量}}{x\\text{ の増加量}}$ を使う。\n$x=${p}$ のとき $y=${tx(y1)}$，$x=${q}$ のとき $y=${tx(y2)}$\n$x$ の増加量は $${q}-${txp(F(p))}=${q - p}$，$y$ の増加量は $${tx(y2)}-${txp(y1)}=${tx(y2.sub(y1))}$\nよって変化の割合は $\\frac{${tx(y2.sub(y1))}}{${q - p}}=${tx(rt)}$` };
  } });

/* ---- 落下 ---- */
T({ id: 'kansu2_fall', kind: 'block', unit: 'kansu2', name: '物の落下と y=ax²（平均の速さ）', level: 2, kw: '関数 y=ax^2 落下 距離 平均の速さ 変化の割合 利用',
  gen(r) {
    const a = 5, t1 = r.int(2, 4), D = a * r.int(4, 9) ** 2, p = r.int(1, 3), q = p + r.int(1, 3);
    return {
      instr: `ボールを高いところから落とすとき，落とし始めてから $x$ 秒間に落ちる距離を $y$ m とすると，$y=5x^{2}$ の関係があるものとします。`,
      items: [
        { q: `落とし始めてから ${t1} 秒間に落ちる距離を求めなさい。`, a: `$${a * t1 * t1}$ m`, sp: 8, pts: 3,
          e: `【考え方】$y=5x^{2}$ に $x=${t1}$ を代入する。\n$y=5\\times ${t1}^{2}=5\\times ${t1 * t1}=${a * t1 * t1}$` },
        { q: `${D} m 落ちるのは，落とし始めてから何秒後ですか。`, a: `${Math.sqrt(D / 5)} 秒後`, sp: 10, pts: 4,
          e: `【考え方】$y=5x^{2}$ に $y=${D}$ を代入して，$x$ の方程式を解く。\n$5x^{2}=${D}$ より $x^{2}=${D / 5}$\n$x>0$ だから $x=${Math.sqrt(D / 5)}$\n【注意】時間は負にならないので，$x=-${Math.sqrt(D / 5)}$ は答えにしない。` },
        { q: `落とし始めて ${p} 秒後から ${q} 秒後までの平均の速さを求めなさい。`, a: `秒速 ${a * (q + p)} m`, sp: 12, pts: 4,
          e: `【考え方】平均の速さ ＝ 進んだ距離 ÷ かかった時間。これは $y=5x^{2}$ の変化の割合と同じ。\n${p} 秒後までに落ちた距離は $5\\times ${p}^{2}=${a * p * p}$（m），${q} 秒後までは $5\\times ${q}^{2}=${a * q * q}$（m）\nこの間に落ちた距離は $${a * q * q}-${a * p * p}=${a * (q * q - p * p)}$（m）で，時間は $${q}-${p}=${q - p}$（秒）\nよって $\\frac{${a * (q * q - p * p)}}{${q - p}}=${a * (q + p)}$（m/秒）` },
      ],
    };
  } });

/* ---- グラフをかく ---- */
T({ id: 'kansu2_graph_draw', unit: 'kansu2', name: 'y=ax² のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 5, kw: '関数 y=ax^2 グラフ かく 放物線 対称',
  gen(r) {
    const a1 = r.pick([F(1, 2), F(1), F(2), F(1, 4)]), a2 = r.pick([F(-1, 2), F(-1), F(-2)]);
    const pts = (a) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((x) => a.mul(x * x).isInt && Math.abs(a.mul(x * x).v) <= 8).map((x) => ({ l: '', x, y: a.mul(x * x).v }));
    return { q: `次の関数のグラフを，右の図にかきなさい。\nア　$${cAx2(a1)}$　　イ　$${cAx2(a2)}$`, a: '（図の赤い放物線）原点を通り，$y$ 軸について対称な放物線。ア は上に開き，イ は下に開く',
      e: `【考え方】原点を通り $y$ 軸について対称な放物線。$x$ の値ごとに $y$ の値を求めて点をとり，なめらかな曲線で結ぶ。\nア $a>0$ だから上に開く。点 ` + pts(a1).filter((u) => u.x >= 0).map((u) => `$(${u.x},\\ ${u.y})$`).join('，') + ` をとり，$y$ 軸について対称な点もとる。\nイ $a<0$ だから下に開く。点 ` + pts(a2).filter((u) => u.x >= 0).map((u) => `$(${u.x},\\ ${u.y})$`).join('，') + ` をとり，$y$ 軸について対称な点もとる。\n【注意】グラフは原点を通る。最後は点と点を折れ線でなく，なめらかな曲線で結ぶ。`,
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
        { q: '2 点 A，B の座標を求めなさい。', a: `A$${cPt(p, A[1])}$，B$${cPt(q, B[1])}$`, sp: 10, pts: 4,
          e: `【考え方】A，B は放物線上の点だから，$x$ 座標を $${cAx2(a)}$ に代入して $y$ 座標を求める。\nA：$y=${a.eq(1) ? '' : `${tx(a)}\\times `}${txp(F(p))}^{2}=${tx(A[1])}$\nB：$y=${a.eq(1) ? '' : `${tx(a)}\\times `}${q}^{2}=${tx(B[1])}$` },
        { q: '直線 AB の式を求めなさい。', a: `$y=${polyTx([[m, 'x']], k)}$`, sp: 18, pts: 5,
          e: `【考え方】A，B の座標から傾きを求め，A の座標を代入して切片を求める。\nA$${cPt(p, A[1])}$，B$${cPt(q, B[1])}$ だから，傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(m)}$\n$y=${polyTx([[m, 'x']])}+b$ に $x=${p}$，$y=${tx(A[1])}$ を代入して $${tx(A[1])}=${tx(m)}\\times ${txp(F(p))}+b$ より $b=${tx(k)}$\nよって $y=${polyTx([[m, 'x']], k)}$` },
        { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$`, sp: 24, pts: 6,
          e: `【考え方】直線 AB と $y$ 軸の交点 C をとり，△OAB を △OAC と △OBC に分けて，OC を底辺として面積を求める。\n直線 AB の切片より C$(0,\\ ${tx(k)})$ で，OC $=${tx(k)}$\n△OAC は底辺 OC，高さ（A の $x$ 座標の絶対値）${-p} だから $\\frac{1}{2}\\times ${tx(k)}\\times ${-p}=${tx(k.mul(-p).div(2))}$\n△OBC は底辺 OC，高さ ${q} だから $\\frac{1}{2}\\times ${tx(k)}\\times ${q}=${tx(k.mul(q).div(2))}$\nよって △OAB $=${tx(k.mul(-p).div(2))}+${tx(k.mul(q).div(2))}=${tx(S)}$` },
      ],
    };
  } });

/* ---- 変域から a を求める ---- */
T({ id: 'kansu2_param_range', unit: 'kansu2', name: '変域から比例定数を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '関数 y=ax^2 変域 比例定数 a 一次関数 一致',
  gen(r) {
    if (r.chance(0.5)) { const p = -r.int(1, 3), q = r.int(Math.abs(p) + 1, 5), a = F(r.int(1, 3), r.pick([1, 2, 4])), M = a.mul(q * q); if (!M.isInt) return this.gen(r); return { q: `関数 $y=ax^{2}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域は $0\\leqq y\\leqq ${M.v}$ です。$a$ の値を求めなさい。`, a: `$a=${tx(a)}$`,
      e: `【考え方】$x$ の変域が 0 をふくむから，$x=0$ のとき $y=0$ が最小値か最大値になる。\n最小値が 0 だから $a>0$ で，グラフは上に開く。\n$x$ の絶対値がもっとも大きい $x=${q}$ のとき $y$ は最大値 ${M.v} になるから，$${M.v}=a\\times ${q}^{2}$\n$${q * q}a=${M.v}$ より $a=${tx(a)}$` }; }
    /* y=ax²（a>0）の変域は 0〜a·max(p²,q²)，y=-2x+b の変域は b-2q〜b-2p。これが一致 */
    const p = -r.int(1, 2), q = r.int(2, 3), bb = 2 * q, top = bb - 2 * p, big = Math.max(p * p, q * q), aa = F(top, big);
    return { q: `2 つの関数 $y=ax^{2}$ と $y=-2x+b$ で，$x$ の変域がともに $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域が一致しました。$a$，$b$ の値を求めなさい。ただし，$a>0$ とします。`,
      a: `$a=${tx(aa)}$，$b=${bb}$`,
      e: `【考え方】2 つの関数の $y$ の変域をそれぞれ $a$，$b$ で表し，両端が等しいとして方程式をつくる。\n$y=ax^{2}$ は $a>0$ で $x$ の変域に 0 をふくむから，最小値は 0。最大値は $x$ の絶対値が大きい方の端 $x^{2}=${big}$ のときで $${big}a$ だから，$0\\leqq y\\leqq ${big}a$\n$y=-2x+b$ は $x$ が増加すると $y$ は減少するから，$x=${q}$ で最小値 $b-${2 * q}$，$x=${p}$ で最大値 $b+${-2 * p}$ となり，$b-${2 * q}\\leqq y\\leqq b+${-2 * p}$\n最小値が等しいから $b-${2 * q}=0$ より $b=${bb}$\n最大値が等しいから $${big}a=b+${-2 * p}=${top}$ より $a=${tx(aa)}$` };
  } });

/* ---- 停止距離 ---- */
T({ id: 'kansu2_brake', unit: 'kansu2', name: 'y=ax² の利用（制動距離）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 5, kw: '関数 y=ax^2 利用 制動距離 速さ 2倍 比例定数',
  gen(r) {
    const v0 = r.pick([20, 30, 40, 50]), d0 = r.pick([2, 3, 4, 5, 6]), a = F(d0, v0 * v0), v1 = r.pick([60, 70, 80, 90, 100].filter((v) => a.mul(v * v).isInt || decStr(a.mul(v * v)))), d1 = a.mul(v1 * v1), k = r.pick([2, 3]);
    return { q: `自動車がブレーキをかけてから止まるまでに進む距離（制動距離）は，速さの 2 乗に比例するものとします。時速 ${v0} km で走っているときの制動距離が ${d0} m の自動車について，時速 $x$ km のときの制動距離を $y$ m として，$y$ を $x$ の式で表しなさい。また，時速 ${v1} km のときの制動距離を求めなさい。さらに，速さを ${k} 倍にすると，制動距離は何倍になるかを答えなさい。`,
      a: `$y=${tx(a)}x^{2}$，${decStr(d1) || '$' + tx(d1) + '$'} m，${k * k} 倍`,
      e: `【考え方】$y=ax^{2}$ に 1 組の $x$，$y$ の値を代入して $a$ を求め，式をつくってから値を代入する。\n$${d0}=a\\times ${v0}^{2}$ より $a=\\frac{${d0}}{${v0 * v0}}${a.d === v0 * v0 ? '' : `=${tx(a)}`}$ だから，式は $y=${tx(a)}x^{2}$\n$x=${v1}$ を代入して $y=${tx(a)}\\times ${v1}^{2}=${decStr(d1) || tx(d1)}$（m）\n速さ $x$ を ${k} 倍にすると $y=${tx(a)}\\times (${k}x)^{2}=${k * k}\\times ${tx(a)}x^{2}$ となり，制動距離は $${k}^{2}=${k * k}$（倍）になる。` };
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
        { q: '直線 AB の式を求めなさい。', a: `$y=${polyTx([[m, 'x']], k)}$`, sp: 12, pts: 5,
          e: `【考え方】A，B の座標を求め，傾きと切片を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(A[1])}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(B[1])}$\n傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(m)}$\n$y=${polyTx([[m, 'x']])}+b$ に A$${cPt(p, A[1])}$ を代入して $${tx(A[1])}=${tx(m)}\\times ${txp(F(p))}+b$ より $b=${tx(k)}$\nよって $y=${polyTx([[m, 'x']], k)}$` },
        { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, sp: 14, pts: 5,
          e: `【考え方】直線 AB と $y$ 軸の交点を C として，$y$ 軸で △OAB を 2 つの三角形に分ける。\n直線 AB の切片より C$(0,\\ ${tx(k)})$ で，OC $=${tx(k)}$ cm\n△OAC と △OBC は OC を底辺とすると，高さはそれぞれ ${-p} cm，${q} cm\n△OAB $=\\frac{1}{2}\\times ${tx(k)}\\times ${-p}+\\frac{1}{2}\\times ${tx(k)}\\times ${q}=\\frac{1}{2}\\times ${tx(k)}\\times (${-p}+${q})=${tx(S)}$` },
        { q: '原点 O を通り，△OAB の面積を 2 等分する直線の式を求めなさい。', a: `$y=${polyTx([[sl, 'x']])}$`, sp: 14, pts: 6,
          e: `【考え方】頂点 O を通って △OAB の面積を 2 等分する直線は，対辺 AB の中点 M を通る（底辺が等しく高さが同じ 2 つの三角形に分かれる）。\nM の $x$ 座標は $\\frac{${p}+${q}}{2}=${tx(Mx)}$，$y$ 座標は $\\frac{${tx(A[1])}+${tx(B[1])}}{2}=${tx(My)}$ だから M$${cPt(Mx, My)}$\n直線 OM は原点を通るから $y=sx$ とおくと，$${tx(My)}=s\\times ${txp(Mx)}$ より $s=${tx(sl)}$\nよって $y=${polyTx([[sl, 'x']])}$` },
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
        { q: '△OAB の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。', a: `$${tx(S)}$ cm²`, sp: 14, pts: 5,
          e: `【考え方】直線 AB と $y$ 軸の交点を C として，△OAB を △OBC から △OAC をひいた形で求める。\nA$${cPt(p, A[1])}$，B$${cPt(q, B[1])}$ だから，直線 AB の傾きは $\\frac{${tx(B[1])}-${tx(A[1])}}{${q}-${p}}=${tx(a.mul(p + q))}$，A を通るから切片は $${tx(A[1])}-${tx(a.mul(p + q))}\\times ${p}=${tx(a.mul(-p * q))}$\nC$(0,\\ ${tx(a.mul(-p * q))})$ で，OC $=${tx(a.mul(p * q))}$ cm\n△OAB＝△OBC－△OAC $=\\frac{1}{2}\\times ${tx(a.mul(p * q))}\\times ${q}-\\frac{1}{2}\\times ${tx(a.mul(p * q))}\\times ${p}=${tx(S)}$` },
        { q: 'グラフ上の点 P（B とは異なる点）で，△OAP の面積が △OAB の面積と等しくなるものを求めなさい。', a: `P$${cPt(Px, P[1])}$`, sp: 22, pts: 7,
          e: `【考え方】OA を共通の底辺とみると，点 B を通り OA に平行な直線上の点 P なら △OAP＝△OAB（等積変形）。\n直線 OA の傾きは $\\frac{${tx(A[1])}}{${p}}=${tx(sOA)}$。B$${cPt(q, B[1])}$ を通る平行な直線は $y=${polyTx([[sOA, 'x']], c0)}$\n放物線との交点は $${polyTx([[a, 'x^{2}']])}=${polyTx([[sOA, 'x']], c0)}$ を整理して $x^{2}-${p === 1 ? '' : p}x-${q * q - p * q}=0$，$(x-${q})(x+${q - p})=0$ より $x=${q},\\ ${Px}$\n$x=${q}$ は B だから，P の $x$ 座標は $${Px}$。$y=${a.eq(1) ? '' : `${tx(a)}\\times `}${txp(F(Px))}^{2}=${tx(P[1])}$ より P$${cPt(Px, P[1])}$` },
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
        { q: '長方形 PQSR の周の長さを，$t$ を使って表しなさい。', a: `$${polyTx([[a.mul(2), 't^{2}'], [4, 't']])}$`, sp: 12, pts: 4,
          e: `【考え方】P，Q の座標を $t$ で表し，縦と横の長さを求める。\nP$(t,\\ ${tx(a)}t^{2})$，Q$(-t,\\ ${tx(a)}t^{2})$ だから，横の長さ PQ $=t-(-t)=2t$\n縦の長さ PR は P の $y$ 座標に等しく，PR $=${tx(a)}t^{2}$\n周の長さ $=2(2t+${tx(a)}t^{2})=${polyTx([[a.mul(2), 't^{2}'], [4, 't']])}$` },
        { q: '長方形 PQSR が正方形になるときの $t$ の値を求めなさい。', a: `$t=${tx(ts)}$`, sp: 12, pts: 5,
          e: `【考え方】正方形になるのは，横の長さ PQ と縦の長さ PR が等しいとき。\nPQ $=2t$，PR $=${tx(a)}t^{2}$ だから $2t=${tx(a)}t^{2}$\n$t>0$ だから両辺を $t$ でわって $2=${tx(a)}t$\nよって $t=${tx(ts)}$` },
        { q: `長方形 PQSR の周の長さが ${tx(per)} になるときの $t$ の値を求めなさい。`, a: `$t=${tL}$`, sp: 14, pts: 5,
          e: `【考え方】周の長さの式が ${tx(per)} になるとして，$t$ の方程式を解く。\n$${polyTx([[a.mul(2), 't^{2}'], [4, 't']])}=${tx(per)}$ を $t^{2}$ の係数が 1 になるように整理すると $t^{2}+${tx(ts)}t-${tx(per.div(a.mul(2)))}=0$\n因数分解して $(t-${tL})(t+${tx(ts.add(tL))})=0$ より $t=${tL},\\ -${tx(ts.add(tL))}$\n$t>0$ だから $t=${tL}$` },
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
        { q: '$y$ を $x$ の式で表しなさい。', a: '$y=\\frac{1}{2}x^{2}$', sp: 12, pts: 5,
          e: '【考え方】$x$ 秒後に重なる部分の形に注目する。\n三角形は毎秒 1 cm で動くから，$x$ 秒後には Q が A から $x$ cm 進んでいる。\nこのとき重なる部分は，等しい辺が $x$ cm の直角二等辺三角形になる。\nよって面積は $y=\\frac{1}{2}\\times x\\times x=\\frac{1}{2}x^{2}$' },
        { q: `$x=${s / 2}$ のときの $y$ の値を求めなさい。`, a: `$y=${tx(F(s * s, 8))}$`, sp: 10, pts: 3,
          e: `【考え方】$y=\\frac{1}{2}x^{2}$ に $x=${s / 2}$ を代入する。\n$y=\\frac{1}{2}\\times ${s / 2}^{2}=\\frac{1}{2}\\times ${s * s / 4}=${tx(F(s * s, 8))}$` },
        { q: `重なる部分の面積が ${tx(kk)} cm² になるのは，Q が A に重なってから何秒後ですか。`, a: `${xk} 秒後`, sp: 12, pts: 5,
          e: `【考え方】$y=\\frac{1}{2}x^{2}$ に $y=${tx(kk)}$ を代入して $x$ を求める。\n$\\frac{1}{2}x^{2}=${tx(kk)}$ の両辺に 2 をかけて $x^{2}=${2 * kk.v}$\n$0\\leqq x\\leqq ${s}$ だから $x=${xk}$` },
      ],
    };
  } });

