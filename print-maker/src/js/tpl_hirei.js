/* ================================================================
   比例・反比例
   ================================================================ */
'use strict';
const invTx = (k) => (k < 0 ? '-' : '') + '\\frac{' + Math.abs(k) + '}{x}';
const divisors = (n) => { const o = []; for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) o.push(d); return o; };
const cpt = (l, x, y) => `${l}$(${x},${y})$`;
/* 文字 a の前の係数（1 は省き，-1 は - だけ，負の数や分数はかっこ） */
const hCf = (v) => { v = F(v); return v.eq(1) ? '' : v.eq(-1) ? '-' : txp(v); };

T({ id: 'hirei_judge', unit: 'hirei', name: '比例・反比例の見分け', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: '比例 反比例 関数 見分ける',
  gen(r) {
    const p = r.pick([50, 80, 120, 150]), S = r.pick([12, 18, 24, 36]), d = r.pick([12, 24, 36, 60]), P = r.pick([20, 24, 30]), V = r.pick([50, 80, 100]), rt = r.pick([3, 4, 5, 6]), Tp = r.pick([120, 180, 240]);
    const all = [
      ['p', `1 個 ${p} 円のノートを $x$ 冊買ったときの代金 $y$ 円`, `$y=${p}x$ だから比例`],
      ['i', `面積が ${S} cm² の長方形の縦の長さ $x$ cm と横の長さ $y$ cm`, `$xy=${S}$ より $y=\\frac{${S}}{x}$ だから反比例`],
      ['i', `${d} km の道のりを時速 $x$ km で進むときにかかる時間 $y$ 時間`, `$y=\\frac{${d}}{x}$ だから反比例`],
      ['p', `1 辺の長さが $x$ cm の正方形の周の長さ $y$ cm`, `$y=4x$ だから比例`],
      ['n', `1 辺の長さが $x$ cm の正方形の面積 $y$ cm²`, `$y=x^{2}$ で，比例でも反比例でもない`],
      ['n', `周の長さが ${P} cm の長方形の縦の長さ $x$ cm と横の長さ $y$ cm`, `$y=${P / 2}-x$ で，比例でも反比例でもない`],
      ['n', `${V} L の水が入った水そうから $x$ L 使ったときの残りの水 $y$ L`, `$y=${V}-x$ で，比例でも反比例でもない`],
      ['p', `毎分 ${rt} L ずつ水を入れるとき，$x$ 分間に入る水の量 $y$ L`, `$y=${rt}x$ だから比例`],
      ['i', `${Tp} ページの本を毎日 $x$ ページずつ読むとき，読み終わるまでの日数 $y$ 日`, `$y=\\frac{${Tp}}{x}$ だから反比例`],
    ];
    const pk = tryUntil(() => r.sample(all, 4), (l) => l.some((z) => z[0] === 'p') && l.some((z) => z[0] === 'i'));
    const lb = ['ア', 'イ', 'ウ', 'エ'];
    const pn = pk.map((z, i) => (z[0] === 'p' ? lb[i] : null)).filter(Boolean), iv = pk.map((z, i) => (z[0] === 'i' ? lb[i] : null)).filter(Boolean);
    return { q: `次のア〜エのうち，$y$ が $x$ に比例するものと，$y$ が $x$ に反比例するものを，それぞれすべて選びなさい。\n${pk.map((z, i) => `${lb[i]}　${z[1]}`).join('\n')}`,
      a: `比例：${pn.join('，')}　　反比例：${iv.join('，')}`,
      e: `【考え方】それぞれ $y$ を $x$ の式で表し，$y=ax$ の形なら比例，$y=\\frac{a}{x}$ の形なら反比例と判断する。\n${pk.map((z, i) => `${lb[i]}：${z[2]}`).join('\n')}\nよって，比例は ${pn.join('，')}，反比例は ${iv.join('，')}` };
  } });

T({ id: 'hirei_eq_prop', unit: 'hirei', name: '比例の式を求める', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '比例定数 式',
  gen(r) {
    let a;
    if (r.chance(0.65)) a = F(r.sign() * r.int(2, 9)); else a = F(r.sign() * r.int(1, 5), r.pick([2, 3, 4, 5]));
    const x0 = a.d === 1 ? r.nz(-6, 6) : a.d * r.nz(-3, 3), y0 = a.mul(x0);
    return { q: `$y$ は $x$ に比例し，$x=${x0}$ のとき $y=${tx(y0)}$ です。$y$ を $x$ の式で表しなさい。`, a: `$y=${polyTx([[a, 'x']])}$`,
      e: `【考え方】比例だから $y=ax$ とおき，$x$，$y$ の値を代入して比例定数 $a$ を求める。\n$y=ax$ に $x=${x0}$，$y=${tx(y0)}$ を代入すると\n$${tx(y0)}=${hCf(x0)}a$ より $a=${tx(a)}$\nよって $y=${polyTx([[a, 'x']])}$` };
  } });

T({ id: 'hirei_eq_inv', unit: 'hirei', name: '反比例の式を求める', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '反比例 比例定数 式',
  gen(r) {
    const x0 = r.nz(-6, 6), y0 = r.nz(-9, 9), k = x0 * y0;
    if (Math.abs(k) < 4 || Math.abs(k) > 40) return this.gen(r);
    return { q: `$y$ は $x$ に反比例し，$x=${x0}$ のとき $y=${y0}$ です。$y$ を $x$ の式で表しなさい。`, a: `$y=${invTx(k)}$`,
      e: `【考え方】反比例だから $y=\\frac{a}{x}$ とおく。比例定数は $a=xy$（積）で求められる。\n$a=xy=${x0}\\times ${txp(y0)}=${k}$\nよって $y=${invTx(k)}$` };
  } });

T({ id: 'hirei_eval', unit: 'hirei', name: '比例・反比例の式で値を求める', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '代入 比例 反比例',
  gen(r) {
    if (r.chance(0.5)) {
      const a = F(r.sign() * r.int(1, 5), r.pick([1, 2, 3, 4])), x0 = a.d * r.nz(-4, 4);
      return { q: `$y=${polyTx([[a, 'x']])}$ で，$x=${x0}$ のとき，$y$ の値を求めなさい。`, a: `$y=${tx(a.mul(x0))}$`,
        e: `【考え方】式に $x$ の値を代入して $y$ を求める。\n$y=${polyTx([[a, 'x']])}$ に $x=${x0}$ を代入すると\n$y=${txp(a)}\\times ${txp(x0)}=${tx(a.mul(x0))}$\nよって $y=${tx(a.mul(x0))}$` };
    }
    const k = r.sign() * r.pick([6, 8, 10, 12, 15, 18, 20, 24]);
    const x0 = r.sign() * r.pick(divisors(k).filter((d) => d > 1));
    return { q: `$y=${invTx(k)}$ で，$x=${x0}$ のとき，$y$ の値を求めなさい。`, a: `$y=${tx(F(k, x0))}$`,
      e: `【考え方】式に $x$ の値を代入して $y$ を求める。\n$y=${invTx(k)}$ に $x=${x0}$ を代入すると\n$y=\\frac{${k}}{${x0}}=${tx(F(k, x0))}$\nよって $y=${tx(F(k, x0))}$` };
  } });

T({ id: 'hirei_range', unit: 'hirei', name: '変域から y の変域を求める', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '変域 比例 反比例',
  gen(r) {
    if (r.chance(0.55)) {
      const a = r.nz(-4, 4), p = r.int(-4, 0), q = r.int(1, 5), lo = Math.min(a * p, a * q), hi = Math.max(a * p, a * q);
      return { q: `$y=${polyTx([[a, 'x']])}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域を求めなさい。`, a: `$${lo}\\leqq y\\leqq ${hi}$`,
        e: `【考え方】比例のグラフは直線だから，$x$ の変域の両端の値を代入して $y$ の値を求める。\n$x=${p}$ のとき $y=${txp(a)}\\times ${txp(p)}=${a * p}$\n$x=${q}$ のとき $y=${txp(a)}\\times ${q}=${a * q}$\n比例定数が${a > 0 ? '正' : '負'}だから，$x$ が増えると $y$ は${a > 0 ? '増える' : '減る'}。\nよって $${lo}\\leqq y\\leqq ${hi}$` };
    }
    const k = r.sign() * r.pick([6, 12, 12, 18, 24]);
    const ds = divisors(k).filter((d) => d <= 12);
    const [p, q] = tryUntil(() => [r.pick(ds), r.pick(ds)], (v) => v[0] < v[1]);
    const v1 = F(k, q), v2 = F(k, p);
    const lo = v1.cmp(v2) < 0 ? v1 : v2, hi = v1.cmp(v2) < 0 ? v2 : v1;
    return { q: `$y=${invTx(k)}$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域を求めなさい。`, a: `$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`,
      e: `【考え方】$x>0$ の範囲では，反比例のグラフは $x$ が増えると $y$ が${k > 0 ? '減る' : '増える'}（比例定数が${k > 0 ? '正' : '負'}）。両端の値を代入して比べる。\n$x=${p}$ のとき $y=\\frac{${k}}{${p}}=${tx(v2)}$\n$x=${q}$ のとき $y=\\frac{${k}}{${q}}=${tx(v1)}$\nよって $${tx(lo)}\\leqq y\\leqq ${tx(hi)}$` };
  } });

T({ id: 'hirei_table', unit: 'hirei', name: '比例の表をうめる', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 5, kw: '表 比例 空欄',
  gen(r) {
    const a = r.pick([-4, -3, -2, 2, 3, 4, 5]), xs = [-3, -2, -1, 0, 1, 2, 3];
    const nzIdx = [0, 1, 2, 4, 5, 6];
    const blanks = tryUntil(() => r.sample([0, 1, 2, 3, 4, 5, 6], 3), (b) => nzIdx.filter((i) => !b.includes(i)).length >= 2);
    const rows = [['x'].concat(xs.map((v) => `$${v}$`)), ['y'].concat(xs.map((v, i) => (blanks.includes(i) ? { v: `$${a * v}$`, b: 1 } : `$${a * v}$`)))];
    return { q: `次の表は，$y$ が $x$ に比例する関係を表したものです。表の空欄をうめ，$y$ を $x$ の式で表しなさい。`, a: `$y=${a}x$（空欄は表の赤字）`, fig: { t: 'table', p: { rows } },
      e: (() => { const i0 = nzIdx.filter((i) => !blanks.includes(i))[0], bs = blanks.slice().sort((u, v) => u - v); return `【考え方】比例だから $y=ax$。表でわかっている $x$，$y$ の組から比例定数 $a=\\frac{y}{x}$ を求める。\n$x=${xs[i0]}$ のとき $y=${a * xs[i0]}$ だから $a=\\frac{${a * xs[i0]}}{${xs[i0]}}=${a}$\nよって $y=${a}x$\n空欄は，$y=${a}x$ に $x$ の値を代入して\n${bs.map((i) => `$x=${xs[i]}$ のとき $y=${a * xs[i]}$`).join('，')}`; })() };
  } });

T({ id: 'hirei_table_inv', unit: 'hirei', name: '反比例の表をうめる', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 5, kw: '表 反比例 空欄',
  gen(r) {
    const [k0, base] = r.pick([[12, [2, 3, 4, 6]], [24, [2, 3, 4, 6]], [6, [1, 2, 3, 6]], [8, [1, 2, 4, 8]], [36, [2, 3, 4, 6]]]);
    const k = r.pick([k0, -k0]);
    const xs = base.slice().reverse().map((v) => -v).concat(base);
    const idx = xs.map((_, i) => i);
    const blanks = tryUntil(() => r.sample(idx, 3), (b) => idx.filter((i) => !b.includes(i)).length >= 2);
    const rows = [['x'].concat(xs.map((v) => `$${v}$`)), ['y'].concat(xs.map((v, i) => (blanks.includes(i) ? { v: `$${k / v}$`, b: 1 } : `$${k / v}$`)))];
    return { q: `次の表は，$y$ が $x$ に反比例する関係を表したものです。表の空欄をうめ，$y$ を $x$ の式で表しなさい。`, a: `$y=${invTx(k)}$（空欄は表の赤字）`, fig: { t: 'table', p: { rows } },
      e: (() => { const i0 = idx.filter((i) => !blanks.includes(i))[0], bs = blanks.slice().sort((u, v) => u - v); return `【考え方】反比例だから $y=\\frac{a}{x}$。表でわかっている $x$，$y$ の組から比例定数 $a=xy$ を求める。\n$x=${xs[i0]}$ のとき $y=${k / xs[i0]}$ だから $a=${xs[i0]}\\times ${txp(k / xs[i0])}=${k}$\nよって $y=${invTx(k)}$\n空欄は，$y=${invTx(k)}$ に $x$ の値を代入して\n${bs.map((i) => `$x=${xs[i]}$ のとき $y=${k / xs[i]}$`).join('，')}`; })() };
  } });

T({ id: 'hirei_coord_read', unit: 'hirei', name: '点の座標を読み取る', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 4, kw: '座標 点 読み取り',
  gen(r) {
    const quad = r.shuffle([[1, 1], [-1, 1], [-1, -1], [1, -1]]);
    const nmz = ['A', 'B', 'C', 'D'];
    const pts = quad.map((qd, i) => ({ l: nmz[i], x: qd[0] * r.int(1, 5), y: qd[1] * r.int(1, 5) }));
    return { q: '右の図の点 A，B，C，D の座標を答えなさい。', a: pts.map((p) => cpt(p.l, p.x, p.y)).join('，'), fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, pts } },
      e: `【考え方】点の座標は（$x$ 座標，$y$ 座標）。原点から $x$ 軸方向（横）と $y$ 軸方向（縦）に何目もりずつ進んだ位置かを読む。\n${pts.map((p) => `点 ${p.l}：原点から ${p.x > 0 ? '右' : '左'}へ ${Math.abs(p.x)}，${p.y > 0 ? '上' : '下'}へ ${Math.abs(p.y)} だから $(${p.x},${p.y})$`).join('\n')}` };
  } });

T({ id: 'hirei_coord_plot', unit: 'hirei', name: '点を座標平面にかく', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 4, kw: '座標 点 かく',
  gen(r) {
    const nmz = ['A', 'B', 'C', 'D'];
    const cells = r.sample([[1, 1], [-1, 1], [-1, -1], [1, -1]], 3);
    const pts = cells.map((c, i) => ({ l: nmz[i], x: c[0] * r.int(1, 5), y: c[1] * r.int(0, 5) || c[1] * 2 }));
    return { q: `次の点を，右の図にかき入れなさい。\n${pts.map((p) => cpt(p.l, p.x, p.y)).join('，')}`, a: '（図の赤い点）', fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, pts: [], apts: pts } },
      e: `【考え方】点 $(x,y)$ は，原点から $x$ 座標の分だけ横へ，$y$ 座標の分だけ縦へ進んだ位置にかく。\n${pts.map((p) => `点 ${p.l}：原点から ${p.x > 0 ? '右' : '左'}へ ${Math.abs(p.x)}，${p.y > 0 ? '上' : '下'}へ ${Math.abs(p.y)} の位置`).join('\n')}\nこの位置に点をかき入れ，それぞれ ${pts.map((p) => p.l).join('，')} と書く。` };
  } });

T({ id: 'hirei_graph_read', unit: 'hirei', name: '比例のグラフの式を読み取る', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: 'グラフ 比例 直線 式',
  gen(r) {
    const [p1, p2] = tryUntil(() => {
      const a = [r.int(1, 3), r.int(1, 5)], b = [r.int(1, 3), -r.int(1, 5)];
      return [a, b];
    }, (v) => Math.abs(v[0][1] / v[0][0]) !== Math.abs(v[1][1] / v[1][0]) && Math.abs(v[0][1] / v[0][0]) <= 5 && Math.abs(v[1][1] / v[1][0]) <= 5);
    const labs = r.chance(0.5) ? ['ア', 'イ'] : ['イ', 'ア'];
    const L = [{ l: labs[0], pt: p1 }, { l: labs[1], pt: p2 }].sort((u, v) => (u.l < v.l ? -1 : 1));
    const mkE = (pt) => `${pt[1]}/${pt[0]}*x`;
    return { q: '右の図の直線ア，イは，どちらも原点を通る比例のグラフです。それぞれについて，$y$ を $x$ の式で表しなさい。',
      a: L.map((z) => `${z.l}：$y=${polyTx([[F(z.pt[1], z.pt[0]), 'x']])}$`).join('　　'),
      e: `【考え方】原点を通る直線は $y=ax$。グラフが通る，格子点（$x$，$y$ が整数の点）の座標を読み，$a=\\frac{y}{x}$ を求める。\n${L.map((z) => `直線${z.l}は点 $(${z.pt[0]},${z.pt[1]})$ を通るから $a=\\frac{${z.pt[1]}}{${z.pt[0]}}${`\\frac{${z.pt[1]}}{${z.pt[0]}}` === tx(F(z.pt[1], z.pt[0])) ? '' : `=${tx(F(z.pt[1], z.pt[0]))}`}$\nよって ${z.l}：$y=${polyTx([[F(z.pt[1], z.pt[0]), 'x']])}$`).join('\n')}`,
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, fns: L.map((z) => ({ l: z.l, e: mkE(z.pt) })), pts: L.map((z) => ({ l: '', x: z.pt[0], y: z.pt[1] })) } } };
  } });

T({ id: 'hirei_graph_read_inv', unit: 'hirei', name: '反比例のグラフの式を読み取る', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: 'グラフ 反比例 双曲線 式',
  gen(r) {
    const k = r.sign() * r.pick([4, 6, 8, 12]);
    const cand = divisors(k).filter((d) => d <= 8 && Math.abs(k) / d <= 8);
    const xs = r.sample(cand, 2);
    const pts = xs.map((d) => ({ l: '', x: d, y: k / d }));
    return { q: '右の図の曲線は，反比例のグラフです。$y$ を $x$ の式で表しなさい。', a: `$y=${invTx(k)}$`,
      e: `【考え方】反比例だから $y=\\frac{a}{x}$ とおく。グラフが通る格子点の座標を読み，$a=xy$ を求める。\n曲線は点 $(${pts[0].x},${pts[0].y})$ を通るから\n$a=${pts[0].x}\\times ${txp(pts[0].y)}=${k}$\nよって $y=${invTx(k)}$`,
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 19, fns: [{ l: '', e: `${k}/x` }], pts } } };
  } });

T({ id: 'hirei_graph_draw', unit: 'hirei', name: '比例のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 4, kw: 'グラフ かく 比例',
  gen(r) {
    const a = F(r.sign() * r.int(1, 5), r.pick([1, 1, 2, 3]));
    const x1 = a.d * r.pick([1, 2]), y1 = a.mul(x1);
    if (Math.abs(y1.v) > 6 || Math.abs(x1) > 6) return this.gen(r);
    return { q: `$y=${polyTx([[a, 'x']])}$ のグラフを，右の図にかきなさい。`, a: `（図の赤い直線）原点と点 $(${x1},${tx(y1)})$ を通る直線`,
      e: `【考え方】比例のグラフは原点を通る直線。原点ともう 1 点をとって直線でむすぶ。\n$x=${x1}$ のとき $y=${txp(a)}\\times ${x1}=${tx(y1)}$ だから，点 $(${x1},${tx(y1)})$ を通る。\n原点 O と点 $(${x1},${tx(y1)})$ を通る直線を引き，両方向にのばす。`,
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, afns: [{ l: '', e: `(${a.n}/${a.d})*x` }], apts: [{ l: '', x: x1, y: y1.v }, { l: '', x: -x1, y: -y1.v }] } } };
  } });

T({ id: 'hirei_graph_draw_inv', unit: 'hirei', name: '反比例のグラフをかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 5, kw: 'グラフ かく 反比例 双曲線',
  gen(r) {
    const k = r.sign() * r.pick([4, 6, 8]);
    const ds = divisors(k).filter((d) => d <= 8);
    const apts = [];
    ds.forEach((d) => { apts.push({ l: '', x: d, y: k / d }); apts.push({ l: '', x: -d, y: -k / d }); });
    return { q: `$y=${invTx(k)}$ のグラフを，右の図にかきなさい。`, a: '（図の赤い曲線）赤い点を通る，なめらかな 2 つの曲線',
      e: `【考え方】反比例のグラフは双曲線。$x$ の値に対する $y$ の値を求めて点をとり，なめらかな曲線でむすぶ。\n${ds.map((d) => `$x=${d}$ のとき $y=${k / d}$`).join('，')}\n${ds.map((d) => `$x=${-d}$ のとき $y=${-k / d}$`).join('，')}\nこれらの点を通る，なめらかな 2 つの曲線をかく。（$x$ 軸，$y$ 軸とは交わらない。）`,
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 19, afns: [{ l: '', e: `${k}/x` }], apts } } };
  } });

T({ id: 'hirei_word_prop', kind: 'block', unit: 'hirei', name: '比例の利用（文章題）', level: 2, kw: '比例 文章題 利用 針金 水そう',
  gen(r) {
    const sc = r.int(1, 3);
    if (sc === 1) {
      const c = r.pick([5, 6, 8, 12, 15, 20, 25]), a = r.int(2, 6), x2 = r.int(7, 30);
      return { instr: `太さが同じ針金があり，針金の重さは長さに比例します。この針金 ${a} m の重さは ${c * a} g です。次の問いに答えなさい。`, items: [
        { q: `針金 $x$ m の重さを $y$ g として，$y$ を $x$ の式で表しなさい。`, a: `$y=${c}x$`, e: `【考え方】重さは長さに比例するから，$y=ax$ とおいて $a$ を求める。\n$x=${a}$ のとき $y=${c * a}$ だから $${c * a}=${a}a$\n$a=${c}$\nよって $y=${c}x$`, sp: 10, pts: 4 },
        { q: `この針金の重さが ${c * x2} g のとき，針金の長さは何 m ですか。`, a: `${x2} m`, e: `【考え方】求めた式 $y=${c}x$ に $y$ の値を代入して，$x$ を求める。\n$y=${c * x2}$ を代入すると $${c * x2}=${c}x$\n$x=${x2}$\nよって ${x2} m`, sp: 12, pts: 5 }] };
    }
    if (sc === 2) {
      const c = r.pick([4, 6, 8, 12, 15]), m = r.int(2, 6), t2 = r.int(8, 25);
      return { instr: `空の水そうに，一定の割合で水を入れます。水を入れはじめてから $x$ 分後の水の量を $y$ L とすると，$y$ は $x$ に比例し，${m} 分後に ${c * m} L になりました。次の問いに答えなさい。`, items: [
        { q: `$y$ を $x$ の式で表しなさい。`, a: `$y=${c}x$`, e: `【考え方】$y$ は $x$ に比例するから，$y=ax$ とおいて $a$ を求める。\n$x=${m}$ のとき $y=${c * m}$ だから $${c * m}=${m}a$\n$a=${c}$\nよって $y=${c}x$`, sp: 10, pts: 4 },
        { q: `水の量が ${c * t2} L になるのは，水を入れはじめてから何分後ですか。`, a: `${t2} 分後`, e: `【考え方】求めた式 $y=${c}x$ に $y$ の値を代入して，$x$ を求める。\n$y=${c * t2}$ を代入すると $${c * t2}=${c}x$\n$x=${t2}$\nよって ${t2} 分後`, sp: 12, pts: 5 }] };
    }
    const w = r.pick([20, 25, 40, 50]), l = r.pick([2, 4, 5, 10]), f = F(l, w), g = w * r.int(2, 6);
    return { instr: `つるまきばねにおもりをつるすと，ばねののびは，おもりの重さに比例します。おもりの重さが ${w} g のとき，ばねののびは ${l} cm でした。次の問いに答えなさい。`, items: [
      { q: `おもりの重さ $x$ g のときのばねののびを $y$ cm として，$y$ を $x$ の式で表しなさい。`, a: `$y=${polyTx([[f, 'x']])}$`, e: `【考え方】のびは重さに比例するから，$y=ax$ とおいて $a$ を求める。\n$x=${w}$ のとき $y=${l}$ だから $${l}=${w}a$\n$a=${tx(f)}$\nよって $y=${polyTx([[f, 'x']])}$`, sp: 10, pts: 4 },
      { q: `おもりの重さが ${g} g のとき，ばねののびは何 cm ですか。`, a: `${tx(f.mul(g))} cm`, e: `【考え方】求めた式に $x$ の値を代入して，$y$ を求める。\n$y=${polyTx([[f, 'x']])}$ に $x=${g}$ を代入すると\n$y=${tx(f)}\\times ${g}=${tx(f.mul(g))}$\nよって ${tx(f.mul(g))} cm`, sp: 12, pts: 5 }] };
  } });

T({ id: 'hirei_word_inv', kind: 'block', unit: 'hirei', name: '反比例の利用（文章題）', level: 2, kw: '反比例 文章題 利用 歯車 仕事',
  gen(r) {
    const sc = r.int(1, 3);
    if (sc === 1) {
      const V = r.pick([120, 180, 240, 360]), ds = divisors(V).filter((d) => d >= 4 && d <= 30 && d !== 1);
      const [v1, v2] = tryUntil(() => [r.pick(ds), r.pick(ds)], (p) => p[0] !== p[1]);
      return { instr: `容積が ${V} L の空の水そうに，毎分 $x$ L ずつ水を入れて満水にするのにかかる時間を $y$ 分とします。次の問いに答えなさい。`, items: [
        { q: `$y$ を $x$ の式で表しなさい。`, a: `$y=\\frac{${V}}{x}$`, e: `【考え方】時間 $y=$ 容積 ÷ 毎分の水の量 $x$ で表す。\n$y=${V}\\div x$\nよって $y=\\frac{${V}}{x}$`, sp: 10, pts: 4 },
        { q: `毎分 ${v1} L ずつ水を入れると，満水になるまで何分かかりますか。`, a: `${V / v1} 分`, e: `【考え方】求めた式 $y=\\frac{${V}}{x}$ に $x$ の値を代入する。\n$x=${v1}$ を代入すると $y=\\frac{${V}}{${v1}}=${V / v1}$\nよって ${V / v1} 分`, sp: 12, pts: 5 }] };
    }
    if (sc === 2) {
      const g = r.pick([24, 30, 36, 40, 48]), n = r.pick([10, 12, 15, 20]), K = g * n;
      const g2 = r.pick(divisors(K).filter((d) => d >= 12 && d <= 60 && d !== g));
      return { instr: `歯数が ${g} の歯車 A が毎分 ${n} 回転しています。A とかみ合っている歯数 $x$ の歯車 B が毎分 $y$ 回転するとき，次の問いに答えなさい。（歯車の回転数と歯数は反比例します。）`, items: [
        { q: `$y$ を $x$ の式で表しなさい。`, a: `$y=\\frac{${K}}{x}$`, e: `【考え方】かみ合う歯車では，（歯数）×（回転数）が一定。$a=xy$ を求める。\n歯車 A は歯数 ${g}，毎分 ${n} 回転だから $a=${g}\\times ${n}=${K}$\nよって $y=\\frac{${K}}{x}$`, sp: 10, pts: 4 },
        { q: `歯車 B の歯数が ${g2} のとき，B は毎分何回転しますか。`, a: `毎分 ${K / g2} 回転`, e: `【考え方】求めた式 $y=\\frac{${K}}{x}$ に $x$ の値を代入する。\n$x=${g2}$ を代入すると $y=\\frac{${K}}{${g2}}=${K / g2}$\nよって 毎分 ${K / g2} 回転`, sp: 12, pts: 5 }] };
    }
    const p = r.pick([3, 4, 5, 6]), d = r.pick([6, 8, 10, 12]), K = p * d;
    const x2 = r.pick(divisors(K).filter((v) => v !== p && v >= 2 && v <= 24));
    return { instr: `ある仕事を $x$ 人でするとき，かかる日数を $y$ 日とします。この仕事を ${p} 人ですると ${d} 日かかります。1 人あたりの仕事の量は同じとして，次の問いに答えなさい。`, items: [
      { q: `$y$ を $x$ の式で表しなさい。`, a: `$y=\\frac{${K}}{x}$`, e: `【考え方】人数と日数の積（仕事全体の量）が一定だから反比例。$a=xy$ を求める。\n${p} 人で ${d} 日かかるから $a=${p}\\times ${d}=${K}$\nよって $y=\\frac{${K}}{x}$`, sp: 10, pts: 4 },
      { q: `この仕事を ${x2} 人ですると，何日かかりますか。`, a: `${K / x2} 日`, e: `【考え方】求めた式 $y=\\frac{${K}}{x}$ に $x$ の値を代入する。\n$x=${x2}$ を代入すると $y=\\frac{${K}}{${x2}}=${K / x2}$\nよって ${K / x2} 日`, sp: 12, pts: 5 }] };
  } });

T({ id: 'hirei_graph_point', kind: 'block', unit: 'hirei', name: '比例と反比例のグラフ（交点と面積）', level: 3, kw: '比例 反比例 グラフ 交点 面積 入試 座標',
  gen(r) {
    const o = tryUntil(() => {
      const a = r.pick([2, 3, 4, 6]), b = r.pick([2, 3, 4, 6]), ab = a * b;
      const ks = divisors(ab).filter((k) => k <= 8 && ab / k <= 8 && k !== a);
      if (!ks.length) return null;
      return { a, b, ab, k: r.pick(ks) };
    }, (v) => v && v.ab <= 24 && v.a !== v.b);
    const { a, b, ab, k } = o;
    const B = [-k, -ab / k];
    const area = F(Math.abs(a * B[1] - b * B[0]), 2);
    const slope = F(b, a);
    const sAB = F(b - B[1], a + k), cAB = F(b).sub(sAB.mul(a)), oc = cAB.abs();
    return {
      instr: `右の図で，直線 $\\ell$ は原点 O を通る比例のグラフ，曲線 $m$ は反比例のグラフで，2 つのグラフは点 A で交わっています。点 A の座標は $(${a},${b})$ です。また，点 B は曲線 $m$ 上の点で，$x$ 座標は $-${k}$ です。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -8, xmax: 8, ymin: -8, ymax: 8, cell: 19, fns: [{ l: 'ℓ', e: `${b}/${a}*x` }, { l: 'm', e: `${ab}/x` }], pts: [{ l: 'A', x: a, y: b }, { l: 'B', x: B[0], y: B[1] }] } },
      items: [
        { q: `直線 $\\ell$ の式を求めなさい。`, a: `$y=${polyTx([[slope, 'x']])}$`, e: `【考え方】直線 $\\ell$ は原点を通る比例のグラフだから $y=ax$ とおき，点 A の座標を代入して $a$ を求める。\n$x=${a}$，$y=${b}$ を代入すると $${b}=${a}a$\n$a=${tx(slope)}$\nよって $y=${polyTx([[slope, 'x']])}$`, sp: 10, pts: 4 },
        { q: `曲線 $m$ の式を求めなさい。`, a: `$y=\\frac{${ab}}{x}$`, e: `【考え方】曲線 $m$ は反比例のグラフだから $y=\\frac{a}{x}$ とおき，点 A の座標から $a=xy$ を求める。\n$a=${a}\\times ${b}=${ab}$\nよって $y=\\frac{${ab}}{x}$`, sp: 10, pts: 4 },
        { q: `点 B の $y$ 座標を求めなさい。`, a: `$-${ab / k}$`, e: `【考え方】点 B は曲線 $m$ 上の点だから，$y=\\frac{${ab}}{x}$ に $x$ 座標を代入する。\n$x=-${k}$ を代入すると $y=\\frac{${ab}}{-${k}}=-${ab / k}$\nよって $-${ab / k}$`, sp: 10, pts: 4 },
        { q: `三角形 OAB の面積を求めなさい。`, a: `$${tx(area)}$`, e: `【考え方】直線 AB と $y$ 軸の交点を C とし，△OAB を △OAC と △OBC に分けて，OC を底辺として考える。\nA$(${a},${b})$，B$(${B[0]},${B[1]})$ だから，直線 AB の傾きは $\\frac{${b}-(${B[1]})}{${a}-(${B[0]})}=${tx(sAB)}$\n$y=${polyTx([[sAB, 'x']])}+c$ に A を代入すると $${b}=${txp(sAB)}\\times ${a}+c$ より $c=${tx(cAB)}$\nC$(0,${tx(cAB)})$ だから OC$=${tx(oc)}$\n△OAC の高さは A の $x$ 座標 ${a}，△OBC の高さは B の $x$ 座標の絶対値 ${k}\n$\\frac{1}{2}\\times ${tx(oc)}\\times ${a}+\\frac{1}{2}\\times ${tx(oc)}\\times ${k}=${tx(area)}$\nよって $${tx(area)}$`, sp: 26, pts: 6 },
      ],
    };
  } });

T({ id: 'hirei_tri_area', unit: 'hirei', name: '直線と座標軸で囲まれた三角形の面積', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 6, kw: '面積 三角形 直線 座標 入試',
  gen(r) {
    const m = r.pick([1, 2, 3, -1, -2, -3, F(3, 2), F(-3, 2), F(1, 2), F(-1, 2)]), mf = F(m);
    const k = mf.d === 1 ? r.int(2, 4) : mf.d * r.int(1, 2);
    if (Math.abs(mf.mul(k).v) > 7 || k > 6) return this.gen(r);
    const yk = mf.mul(k), area = yk.abs().mul(k).div(2);
    const neg = mf.n < 0;
    return { q: `右の図のように，直線 $y=${polyTx([[mf, 'x']])}$ と直線 $x=${k}$ があります。この 2 つの直線と $x$ 軸で囲まれた三角形の面積を求めなさい。ただし，座標の 1 目もりを 1 cm とします。`,
      a: `$${tx(area)}$ cm²`,
      e: `【考え方】2 直線の交点と $x$ 軸上の点を頂点とする三角形。底辺を $x$ 軸上の線分，高さを交点の $y$ 座標の絶対値とする。\n$x=${k}$ のとき $y=${txp(mf)}\\times ${k}=${tx(yk)}$ だから，交点は $(${k},${tx(yk)})$\n直線 $y=${polyTx([[mf, 'x']])}$ は原点を通るから，三角形の頂点は原点 O，$(${k},0)$，$(${k},${tx(yk)})$\n底辺 ${k} cm（$x$ 軸上），高さ $${tx(yk.abs())}$ cm\n$\\frac{1}{2}\\times ${k}\\times ${tx(yk.abs())}=${tx(area)}$\nよって $${tx(area)}$ cm²`,
      fig: { t: 'coord', p: { xmin: -3, xmax: 7, ymin: neg ? -7 : -3, ymax: neg ? 3 : 7, cell: 22, fns: [{ l: '', e: `(${mf.n}/${mf.d})*x` }, { l: '', e: `x=${k}` }] } } };
  } });

