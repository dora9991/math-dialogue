/* ================================================================
   x_kiso1_k1hirei.js — 基礎がため 中1：比例と反比例（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso1', SUB = 'hirei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 比例 反比例 ';
  const abs = Math.abs;
  /* y=ax の右辺（a は整数） */
  const ax = (a) => (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`);
  /* 負の数はかっこをつける */
  const pr = (v) => (v < 0 ? `(${v})` : `${v}`);
  /* y=k/x の右辺 */
  const inv = (k) => (k < 0 ? '-' : '') + `\\frac{${abs(k)}}{x}`;
  /* n 個の問題を作り，key がすべてちがうものになるまで引き直す */
  const distinct = (mk, n, key) => tryUntil(() => Array.from({ length: n }, () => mk()), (L) => new Set(L.map(key)).size === L.length);
  const NM = ['A', 'B', 'C', 'D', 'E', 'F'];
  const sgnBox = (v) => (v < 0 ? '-' : '') + '\\ana';
  const lr = (x) => (x > 0 ? '右' : '左'), ud = (y) => (y > 0 ? '上' : '下');
  /* 原点からの動きを言葉にする：右へ 3，上へ 2 */
  const move = (x, y) => (x === 0 ? '横へは $0$' : `${lr(x)}へ ${abs(x)}`) + '，' + (y === 0 ? '縦へは $0$' : `${ud(y)}へ ${abs(y)}`);
  const cds = (x, y) => `$(${x},${y})$`;

  /* ---- ステップ：点の座標を読む ---- */
  T({ id: 'kiso1_hirei_coord_read', unit: U, sub: SUB, level: 1, kind: 'block', name: '点の座標を読む', kw: KW + '座標 点 読み取り',
    gen(r) {
      const pts = tryUntil(() => {
        const q = r.shuffle([[1, 1], [-1, 1], [-1, -1], [1, -1]]);
        const L = q.slice(0, 3).map(([sx, sy]) => ({ x: sx * r.int(2, 5), y: sy * r.int(2, 5) }));
        L.push(r.chance(0.5) ? { x: r.sign() * r.int(2, 5), y: 0 } : { x: 0, y: r.sign() * r.int(2, 5) });
        return L.map((p, i) => Object.assign(p, { l: NM[i] }));
      }, (L) => L.every((p, i) => L.every((s, j) => i === j || (p.x - s.x) ** 2 + (p.y - s.y) ** 2 >= 4)));
      const fill = (p) => ({
        q: `点 ${p.l} は，原点から ${lr(p.x)}へ $\\ana$，${ud(p.y)}へ $\\ana$。　${p.l}$(${sgnBox(p.x)},\\ ${sgnBox(p.y)})$`,
        a: seq(abs(p.x), abs(p.y), abs(p.x), abs(p.y)),
        e: `【考え方】原点から横（右が $+$，左が $-$）と縦（上が $+$，下が $-$）に，何目もりずつ進むかを読む。\n点 ${p.l}：原点から ${move(p.x, p.y)}。よって ${p.l}${cds(p.x, p.y)}`, sp: 2, pts: 2 });
      const prac = (p) => ({ q: `点 ${p.l} の座標を答えなさい。　${p.l}$(\\qbox,\\ \\qbox)$`, a: `${p.l}${cds(p.x, p.y)}`,
        e: `【考え方】原点から横（右が $+$，左が $-$）と縦（上が $+$，下が $-$）に，何目もりずつ進むかを読む。\n点 ${p.l}：原点から ${move(p.x, p.y)}。よって ${p.l}${cds(p.x, p.y)}`, sp: 2, pts: 2 });
      return {
        instr: head('右の図の点の座標を読みましょう。', '点の座標は（$x$ 座標，$y$ 座標）の順に書く。右と上が $+$，左と下が $-$。', '原点から右へ $3$，上へ $2$ 進んだ点 → $(3,2)$　　左へ $4$，下へ $1$ → $(-4,-1)$'),
        fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 11, pts: pts.map((p) => ({ l: p.l, x: p.x, y: p.y })) } },
        grid: 1,
        items: [fill(pts[0]), fill(pts[1]), prac(pts[2]), prac(pts[3])],
      };
    } });

  /* ---- ステップ：点をかき入れる ---- */
  T({ id: 'kiso1_hirei_coord_plot', unit: U, sub: SUB, level: 1, kind: 'block', name: '点を座標平面にかき入れる', kw: KW + '座標 点 かく',
    gen(r) {
      const pts = tryUntil(() => {
        const q = r.shuffle([[1, 1], [-1, 1], [-1, -1], [1, -1]]);
        const L = q.slice(0, 3).map(([sx, sy]) => ({ x: sx * r.int(2, 5), y: sy * r.int(2, 5) }));
        L.push(r.chance(0.5) ? { x: r.sign() * r.int(2, 5), y: 0 } : { x: 0, y: r.sign() * r.int(2, 5) });
        return L.map((p, i) => Object.assign(p, { l: NM[i] }));
      }, (L) => L.every((p, i) => L.every((s, j) => i === j || (p.x - s.x) ** 2 + (p.y - s.y) ** 2 >= 4)));
      const how = (p) => `点 ${p.l}：原点から ${move(p.x, p.y)} の位置に点をかき，${p.l} と書く。`;
      const fill = (p) => ({
        q: `${p.l}${cds(p.x, p.y)} は，原点から ${lr(p.x)}へ $\\ana$，${ud(p.y)}へ $\\ana$ の点`,
        a: seq(abs(p.x), abs(p.y)),
        e: `【考え方】$x$ 座標は横（右が $+$，左が $-$），$y$ 座標は縦（上が $+$，下が $-$）に進む目もりの数。\n${how(p)}`, sp: 2, pts: 2 });
      const prac = (p) => ({ q: `${p.l}${cds(p.x, p.y)} を図にかき入れなさい。`, a: '（図の赤い点）',
        e: `【考え方】$x$ 座標は横（右が $+$，左が $-$），$y$ 座標は縦（上が $+$，下が $-$）に進む目もりの数。\n${how(p)}`, sp: 2, pts: 2 });
      return {
        instr: head('次の点を，右の図にかき入れましょう。', '$x$ 座標は横の目もり，$y$ 座標は縦の目もり。原点から，そのぶんだけ進んだ所が点の位置。', '$(3,2)$ → 原点から右へ $3$，上へ $2$ 進んだ所に点をかく。'),
        fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 11, pts: [], apts: pts.map((p) => ({ l: p.l, x: p.x, y: p.y })) } },
        grid: 1,
        items: [fill(pts[0]), fill(pts[1]), { q: `${pts[2].l}${cds(pts[2].x, pts[2].y)}，${pts[3].l}${cds(pts[3].x, pts[3].y)} を図にかき入れなさい。`, a: '（図の赤い点）',
          e: `【考え方】$x$ 座標は横（右が $+$，左が $-$），$y$ 座標は縦（上が $+$，下が $-$）に進む目もりの数。\n${how(pts[2])}\n${how(pts[3])}`, sp: 2, pts: 4 }],
      };
    } });

  /* ---- ステップ：比例定数 a を求める ---- */
  T({ id: 'kiso1_hirei_prop_a', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例の式 y=ax（a を求める）', kw: KW + '比例定数 式 y=ax',
    gen(r) {
      const mkFill = () => { const a = r.int(2, 9), x = r.int(2, 6); return { a, x, y: a * x }; };
      const mkP = (sa, sx) => () => { const a = sa * r.int(2, 9), x = sx * r.int(2, 6); return { a, x, y: a * x }; };
      const fl = distinct(mkFill, 2, (z) => z.a);
      const ps = tryUntil(() => [mkP(1, 1)(), mkP(1, 1)(), mkP(-1, 1)(), mkP(1, -1)()].concat([]), (L) => new Set(L.map((z) => z.a + ',' + z.x)).size === 4 && !fl.some((f) => L.some((z) => z.a === f.a && z.x === f.x)));
      fl.concat(ps).forEach((z) => chkEq(z.y / z.x, z.a, 'a=y/x'));
      const why = '【考え方】比例だから $y=ax$ とおく。$x$，$y$ の値を代入して $a$ を求める。';
      const fill = (z) => ({ q: `$y$ は $x$ に比例し，$x=${z.x}$ のとき $y=${z.y}$ です。\n$${z.y}=${z.x}\\times a$ より $a=${z.y}\\div ${z.x}=\\ana$\nよって $y=\\ana x$`,
        a: seq(z.a, z.a), e: `${why}\n$${z.y}=${z.x}\\times a$ より $a=${z.y}\\div ${z.x}=${z.a}$\nよって $y=${z.a}x$`, sp: 2, pts: 2 });
      const prac = (z) => ({ q: `$y$ は $x$ に比例し，$x=${z.x}$ のとき $y=${z.y}$ です。$y$ を $x$ の式で表しなさい。`, a: `$y=${z.a}x$`,
        e: `${why}\n$${z.y}=${pr(z.x)}\\times a$ より $a=${z.y}\\div ${pr(z.x)}=${z.a}$\nよって $y=${z.a}x$`, sp: 7, pts: 2 });
      return {
        instr: head('比例の式 $y=ax$ の比例定数 $a$ を求めましょう。', '$y$ が $x$ に比例するとき，$y=ax$ と書ける。$x$，$y$ の値を代入して，$a$ を求める。', '$x=3$ のとき $y=12$ → $12=3\\times a$ より $a=12\\div 3=4$ → $y=4x$'),
        grid: 2,
        items: fl.map(fill).concat(ps.map(prac)),
      };
    } });

  /* ---- ステップ：比例の式に代入 ---- */
  T({ id: 'kiso1_hirei_prop_eval', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例の式に値を代入する', kw: KW + '代入 式 y=ax',
    gen(r) {
      const fl = distinct(() => ({ a: r.int(2, 9), x: r.int(2, 6) }), 2, (z) => z.a);
      const mk = (sa, sx) => () => ({ a: sa * r.int(2, 6), x: sx * r.int(2, 5) });
      const ps = tryUntil(() => [mk(1, 1)(), mk(-1, 1)(), mk(1, -1)()], (L) => new Set(L.map((z) => z.a)).size === 3 && !fl.some((f) => L.some((z) => z.a === f.a)));
      const yx = tryUntil(() => ({ a: r.int(2, 9), x: r.int(2, 7) }), (z) => !fl.concat(ps).some((f) => f.a === z.a));
      const why = '【考え方】式の $x$ に数を入れて，$y$ の値を求める。';
      const fill = (z) => ({ q: `$y=${z.a}x$ で，$x=${z.x}$ のとき　$y=${z.a}\\times\\ana=\\ana$`, a: seq(z.x, z.a * z.x),
        e: `${why}\n$y=${z.a}x$ に $x=${z.x}$ を代入すると $y=${z.a}\\times ${z.x}=${z.a * z.x}$`, sp: 2, pts: 2 });
      const prac = (z) => ({ q: `$y=${ax(z.a)}$ で，$x=${z.x}$ のとき，$y$ の値を求めなさい。`, a: `$y=${z.a * z.x}$`,
        e: `${why}\n$y=${ax(z.a)}$ に $x=${z.x}$ を代入すると $y=${pr(z.a)}\\times ${pr(z.x)}=${z.a * z.x}$`, sp: 6, pts: 2 });
      const last = { q: `$y=${yx.a}x$ で，$y=${yx.a * yx.x}$ のとき，$x$ の値を求めなさい。`, a: `$x=${yx.x}$`,
        e: `【考え方】今度は $y$ の値を式に入れて，$x$ を求める。\n$y=${yx.a}x$ に $y=${yx.a * yx.x}$ を代入すると $${yx.a * yx.x}=${yx.a}x$\n$x=${yx.a * yx.x}\\div ${yx.a}=${yx.x}$`, sp: 7, pts: 2 };
      return {
        instr: head('比例の式に数を代入して，$x$ や $y$ の値を求めましょう。', '式の $x$ に数を入れると $y$ が，$y$ に数を入れると $x$ が求められる。', '$y=3x$ で $x=4$ のとき $y=3\\times 4=12$　　$y=3x$ で $y=15$ のとき $15=3x$ より $x=5$'),
        grid: 2,
        items: fl.map(fill).concat(ps.map(prac), [last]),
      };
    } });

  /* ---- 表の組み立て ---- */
  const mkTable = (xs, ys, bx, by) => ({ t: 'table', p: { rows: [
    ['x'].concat(xs.map((v, i) => (bx.includes(i) ? { v: `$${v}$`, b: 1 } : `$${v}$`))),
    ['y'].concat(ys.map((v, i) => (by.includes(i) ? { v: `$${v}$`, b: 1 } : `$${v}$`))),
  ] } });

  /* ---- ステップ：比例の表 ---- */
  T({ id: 'kiso1_hirei_prop_table', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例の表をうめる', kw: KW + '表 比例定数 空欄',
    gen(r) {
      const fMk = () => { const a = r.int(2, 6), xs = r.sample([2, 3, 4, 5, 6], 3).sort((p, q) => p - q), j = r.pick([1, 2]); return { a, xs, j }; };
      const fl = distinct(fMk, 2, (z) => z.a);
      const pMk = (sa, neg) => () => {
        const a = sa * r.int(2, 5), xs = r.sample(neg ? [-4, -3, -2, -1, 1, 2, 3, 4] : [1, 2, 3, 4, 5, 6], 4).sort((p, q) => p - q);
        const [i, j] = r.sample([0, 1, 2, 3], 2);
        return { a, xs, i, j };
      };
      const ps = tryUntil(() => [pMk(1, false)(), pMk(1, true)(), pMk(-1, false)(), pMk(-1, true)()],
        (L) => new Set(L.map((z) => z.a + ':' + z.xs)).size === 4 && !fl.some((f) => L.some((z) => z.a === f.a)));
      const why = '【考え方】比例だから，$y\\div x$ はいつも同じ数 $a$。わかっている組から $a$ を求め，$y=ax$ で空欄をうめる。';
      const fill = (z) => {
        const ys = z.xs.map((x) => z.a * x);
        return { q: `$a=${ys[0]}\\div ${z.xs[0]}=\\ana$\n$y=\\ana\\times ${z.xs[z.j]}=\\ana$`, a: seq(z.a, z.a, ys[z.j]),
          fig: mkTable(z.xs, ys, [], [z.j]),
          e: `${why}\n$a=${ys[0]}\\div ${z.xs[0]}=${z.a}$\n空欄は $y=${z.a}\\times ${z.xs[z.j]}=${ys[z.j]}$`, sp: 2, pts: 2 };
      };
      const prac = (z) => {
        const ys = z.xs.map((x) => z.a * x), k = [0, 1, 2, 3].find((c) => c !== z.i && c !== z.j);
        const blanks = [[z.i, 'y'], [z.j, 'x']].sort((p, q) => p[0] - q[0]);
        const ans = blanks.map(([c, w]) => (w === 'y' ? ys[c] : z.xs[c]));
        const lines = blanks.map(([c, w]) => (w === 'y' ? `$x=${z.xs[c]}$ のとき $y=${pr(z.a)}\\times ${pr(z.xs[c])}=${ys[c]}$`
          : `$y=${ys[c]}$ のとき $${ys[c]}=${pr(z.a)}\\times x$ より $x=${ys[c]}\\div ${pr(z.a)}=${z.xs[c]}$`));
        return { q: '表の空欄をうめなさい。', a: seq(...ans), fig: mkTable(z.xs, ys, [z.j], [z.i]),
          e: `${why}\n$a=${ys[k]}\\div ${pr(z.xs[k])}=${z.a}$\n空欄は $y=${ax(z.a)}$ を使って\n${lines.join('\n')}`, sp: 2, pts: 2 };
      };
      return {
        instr: head('比例の表の空欄をうめましょう。', '比例では $y\\div x$ がいつも同じ数 $a$（比例定数）。$a$ を求めて，$y=ax$ で空欄をうめる。', '$x=2$ のとき $y=6$ → $a=6\\div 2=3$。$x=3$ のとき $y=3\\times 3=9$'),
        grid: 2,
        items: fl.map(fill).concat([ps[0], ps[2]].map(prac)),
      };
    } });

  /* ---- ステップ：比例のグラフをかく ---- */
  T({ id: 'kiso1_hirei_graph_draw', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例のグラフをかく', kw: KW + 'グラフ 直線 原点 かく',
    gen(r) {
      const ptOf = (a) => { const x = abs(a) === 1 ? 3 : 2; return { x, y: a * x }; };
      const aF = r.shuffle([2, 3]), aN = r.shuffle([-2, -3]);
      const fills = [aF[0], aN[0]];
      const pr4 = r.shuffle([1, -1, aF[1], aN[1]]);
      const fig = (a) => { const p = ptOf(a); return { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 12,
        afns: [{ l: '', e: `${a}*x` }], apts: [{ l: '', x: p.x, y: p.y }, { l: '', x: -p.x, y: -p.y }] } }; };
      const how = (a) => { const p = ptOf(a); return `【考え方】比例のグラフは原点を通る直線。原点と，もう 1 点を通るようにかく。\n$x=${p.x}$ のとき $y=${pr(a)}\\times ${p.x}=${p.y}$ だから，点 $(${p.x},${p.y})$ を通る。\n原点と点 $(${p.x},${p.y})$ を通る直線をひく。`; };
      const fill = (a) => { const p = ptOf(a), s = a < 0 ? '-' : ''; return { q: `$y=${ax(a)}$ のグラフ\n$x=${p.x}$ のとき $y=${s}\\ana$。原点と点 $(${p.x},\\ ${s}\\ana)$ を通る直線をかく。`, a: seq(abs(p.y), abs(p.y)), fig: fig(a), e: how(a), sp: 2, pts: 2 }; };
      const prac = (a) => ({ q: `$y=${ax(a)}$ のグラフを，図にかきなさい。`, a: `（図の赤い直線）原点と点 $(${ptOf(a).x},${ptOf(a).y})$ を通る直線`, fig: fig(a), e: how(a), sp: 2, pts: 3 });
      return {
        instr: head('比例のグラフをかきましょう。', '比例のグラフは，原点を通る直線。原点と，もう 1 つの点を通るようにかく。', '$y=2x$：$x=1$ のとき $y=2$ → 原点と点 $(1,2)$ を通る直線'),
        grid: 3,
        items: fills.map(fill).concat(pr4.slice(0, 1).map(prac)),
      };
    } });

  /* ---- ステップ：グラフから比例の式を読む ---- */
  T({ id: 'kiso1_hirei_graph_read', unit: U, sub: SUB, level: 1, kind: 'block', name: 'グラフから比例の式を求める', kw: KW + 'グラフ 直線 式 読み取り',
    gen(r) {
      const labs = r.shuffle(['ア', 'イ', 'ウ', 'エ']);
      const aN = r.sample([-1, -2, -3], 2);
      const L = [2, 3].concat(aN).map((a, i) => {
        const xs = a === 3 ? [2] : a === -3 ? [2] : a === -1 ? [2, 3, 4] : [2, 3];
        const x = r.pick(xs);
        return { l: labs[i], a, x, y: a * x };
      });
      const why = '【考え方】グラフが通る格子点（$x$，$y$ がどちらも整数の点）を読み，$a=y\\div x$ を求める。';
      const fill = (z) => ({ q: `直線${z.l}は点 $(\\ana,\\ \\ana)$ を通る。$a=\\ana\\div\\ana=\\ana$ だから $y=\\ana x$`, a: seq(z.x, z.y, z.y, z.x, z.a, z.a),
        e: `${why}\n直線${z.l}は点 $(${z.x},${z.y})$ を通るから $a=${z.y}\\div ${z.x}=${z.a}$\nよって $y=${ax(z.a)}$`, sp: 2, pts: 2 });
      const prac = (z) => ({ q: `直線${z.l}の式を $y=ax$ の形で求めなさい。`, a: `$y=${ax(z.a)}$`,
        e: `${why}\n直線${z.l}は点 $(${z.x},${z.y})$ を通るから $a=${z.y}\\div ${z.x}=${z.a}$\nよって $y=${ax(z.a)}$`, sp: 6, pts: 2 });
      return {
        instr: head('右の図の直線の式を求めましょう。', '原点を通る直線は $y=ax$。通る格子点の $x$，$y$ を読んで，$a=y\\div x$ を求める。', '点 $(2,6)$ を通る → $a=6\\div 2=3$ → $y=3x$'),
        fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 12, fns: L.map((z) => ({ l: z.l, e: `${z.a}*x` })), pts: L.map((z) => ({ l: '', x: z.x, y: z.y })) } },
        grid: 1,
        items: [fill(L[0]), fill(L[1]), prac(L[2]), prac(L[3])],
      };
    } });

  /* ---- ステップ：反比例の式 ---- */
  T({ id: 'kiso1_hirei_inv_a', unit: U, sub: SUB, level: 1, kind: 'block', name: '反比例の式 y=a/x（a を求める）', kw: KW + '反比例 比例定数 式',
    gen(r) {
      const mk = (sx, sy) => () => ({ x: sx * r.int(2, 7), y: sy * r.int(2, 7) });
      const fl = distinct(mk(1, 1), 2, (z) => z.x * z.y);
      const ps = tryUntil(() => [mk(1, 1)(), mk(1, 1)(), mk(1, -1)(), mk(-1, -1)()],
        (L) => new Set(L.map((z) => abs(z.x * z.y))).size === 4 && !fl.some((f) => L.some((z) => abs(z.x * z.y) === f.x * f.y)) && L.every((z) => abs(z.x * z.y) <= 36));
      const why = '【考え方】反比例だから $y=\\frac{a}{x}$ とおく。$a=x\\times y$（積）で求める。';
      const fill = (z) => ({ q: `$y$ は $x$ に反比例し，$x=${z.x}$ のとき $y=${z.y}$ です。\n$a=${z.x}\\times ${z.y}=\\ana$　よって $y=\\frac{\\ana}{x}$`, a: seq(z.x * z.y, z.x * z.y),
        e: `${why}\n$a=${z.x}\\times ${z.y}=${z.x * z.y}$\nよって $y=${inv(z.x * z.y)}$`, sp: 2, pts: 2 });
      const prac = (z) => ({ q: `$y$ は $x$ に反比例し，$x=${z.x}$ のとき $y=${z.y}$ です。$y$ を $x$ の式で表しなさい。`, a: `$y=${inv(z.x * z.y)}$`,
        e: `${why}\n$a=${pr(z.x)}\\times ${pr(z.y)}=${z.x * z.y}$\nよって $y=${inv(z.x * z.y)}$`, sp: 7, pts: 2 });
      return {
        instr: head('反比例の式 $y=\\frac{a}{x}$ を求めましょう。', '$y$ が $x$ に反比例するとき，$y=\\frac{a}{x}$ と書ける。$a$ は $x$ と $y$ の積 $x\\times y$。', '$x=3$ のとき $y=4$ → $a=3\\times 4=12$ → $y=\\frac{12}{x}$'),
        grid: 2,
        items: fl.map(fill).concat([ps[0], ps[2]].map(prac)),
      };
    } });

  /* ---- ステップ：反比例の表 ---- */
  T({ id: 'kiso1_hirei_inv_table', unit: U, sub: SUB, level: 1, kind: 'block', name: '反比例の表をうめる', kw: KW + '表 反比例 比例定数 空欄',
    gen(r) {
      const KS = [12, 18, 20, 24, 30, 36];
      const dv = (k, lim) => { const o = []; for (let d = 1; d <= lim; d++) if (k % d === 0) o.push(d); return o; };
      const fMk = () => {
        const k = r.pick(KS), xs = tryUntil(() => r.sample(dv(k, 12), 3).sort((p, q) => p - q), (L) => L[0] >= 2 && k / L[1] >= 2 && k / L[2] >= 2);
        return { k, xs, j: r.pick([1, 2]) };
      };
      const fl = distinct(fMk, 2, (z) => z.k);
      const pMk = (sk, neg) => () => {
        const k = r.pick(KS);
        let xs;
        if (neg) { const ps = r.sample(dv(k, 12), 2); xs = ps.concat(r.sample(dv(k, 12).filter((d) => !ps.includes(d)), 2).map((v) => -v)); xs.sort((p, q) => p - q); }
        else xs = r.sample(dv(k, 12), 4).sort((p, q) => p - q);
        const [i, j] = r.sample([0, 1, 2, 3], 2);
        return { k: sk * k, xs, i, j };
      };
      const ps = tryUntil(() => [pMk(1, false)(), pMk(1, false)(), pMk(-1, false)(), pMk(1, true)()],
        (L) => new Set(L.map((z) => z.k + ':' + z.xs)).size === 4 && !fl.some((f) => L.some((z) => abs(z.k) === f.k)) && new Set(L.map((z) => abs(z.k))).size >= 3);
      const why = '【考え方】反比例だから，$x\\times y$ はいつも同じ数 $a$。わかっている組から $a$ を求め，$y=\\frac{a}{x}$ で空欄をうめる。';
      const fill = (z) => {
        const ys = z.xs.map((x) => z.k / x);
        return { q: `$a=${z.xs[0]}\\times ${ys[0]}=\\ana$\n$y=\\ana\\div ${z.xs[z.j]}=\\ana$`, a: seq(z.k, z.k, ys[z.j]),
          fig: mkTable(z.xs, ys, [], [z.j]),
          e: `${why}\n$a=${z.xs[0]}\\times ${ys[0]}=${z.k}$\n空欄は $y=${z.k}\\div ${z.xs[z.j]}=${ys[z.j]}$`, sp: 2, pts: 2 };
      };
      const prac = (z) => {
        const ys = z.xs.map((x) => z.k / x), k0 = [0, 1, 2, 3].find((c) => c !== z.i && c !== z.j);
        const blanks = [[z.i, 'y'], [z.j, 'x']].sort((p, q) => p[0] - q[0]);
        ys.forEach((y, c) => chkEq(y * z.xs[c], z.k, 'xy=a'));
        const ans = blanks.map(([c, w]) => (w === 'y' ? ys[c] : z.xs[c]));
        const lines = blanks.map(([c, w]) => (w === 'y' ? `$x=${z.xs[c]}$ のとき $y=${z.k}\\div ${pr(z.xs[c])}=${ys[c]}$`
          : `$y=${ys[c]}$ のとき $x=${z.k}\\div ${pr(ys[c])}=${z.xs[c]}$`));
        return { q: '表の空欄をうめなさい。', a: seq(...ans), fig: mkTable(z.xs, ys, [z.j], [z.i]),
          e: `${why}\n$a=${pr(z.xs[k0])}\\times ${pr(ys[k0])}=${z.k}$\n空欄は $y=${inv(z.k)}$（つまり $x=a\\div y$）を使って\n${lines.join('\n')}`, sp: 2, pts: 2 };
      };
      return {
        instr: head('反比例の表の空欄をうめましょう。', '反比例では $x\\times y$ がいつも同じ数 $a$。$a$ を求めて，$y=a\\div x$，$x=a\\div y$ で空欄をうめる。', '$x=2$ のとき $y=6$ → $a=2\\times 6=12$。$x=3$ のとき $y=12\\div 3=4$'),
        grid: 2,
        items: fl.map(fill).concat([ps[0], ps[3]].map(prac)),
      };
    } });

  /* ---- ステップ：比例の変域 ---- */
  T({ id: 'kiso1_hirei_range', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例の y の変域', kw: KW + '変域 不等号 比例',
    gen(r) {
      const mkR = (sa, lo, hi) => () => { const a = sa * r.int(2, 4), p = r.int(lo, hi), q = tryUntil(() => r.int(1, 6), (v) => v > p); return { a, p, q }; };
      const fl = [mkR(1, 1, 3)(), mkR(-1, 1, 3)()];
      const ps = tryUntil(() => [mkR(1, -4, -1)(), mkR(1, 0, 0)(), mkR(-1, -4, -1)(), mkR(-1, 0, 0)()],
        (L) => new Set(L.map((z) => z.a + ',' + z.p + ',' + z.q)).size === 4);
      const yv = (z) => [z.a * z.p, z.a * z.q];
      const lohi = (z) => { const [u, v] = yv(z); return [Math.min(u, v), Math.max(u, v)]; };
      fl.concat(ps).forEach((z) => { const v = []; for (let x = z.p; x <= z.q; x++) v.push(z.a * x); chkEq(Math.min(...v), lohi(z)[0], '変域の下端'); chkEq(Math.max(...v), lohi(z)[1], '変域の上端'); });
      const why = (z) => `【考え方】$x$ の両はしの値を代入して $y$ を求める。比例定数が${z.a > 0 ? '正' : '負'}だから，$x$ が大きいほど $y$ は${z.a > 0 ? '大きく' : '小さく'}なる。`;
      const body = (z) => { const [lo, hi] = lohi(z); return `$x=${z.p}$ のとき $y=${pr(z.a)}\\times ${pr(z.p)}=${z.a * z.p}$\n$x=${z.q}$ のとき $y=${pr(z.a)}\\times ${z.q}=${z.a * z.q}$\nよって $${lo}\\leqq y\\leqq ${hi}$`; };
      const fill = (z) => {
        const s = z.a < 0 ? '-' : '', [lo, hi] = lohi(z);
        const first = [abs(z.a * z.p), abs(z.a * z.q)];
        const ord = [abs(lo), abs(hi)];
        return { q: `$y=${ax(z.a)}$ で，$${z.p}\\leqq x\\leqq ${z.q}$ のとき\n$x=${z.p}$ のとき $y=${s}\\ana$，$x=${z.q}$ のとき $y=${s}\\ana$ だから　$${s}\\ana\\leqq y\\leqq ${s}\\ana$`,
          a: seq(first[0], first[1], ord[0], ord[1]), e: `${why(z)}\n${body(z)}`, sp: 2, pts: 2 };
      };
      const prac = (z) => ({ q: `$y=${ax(z.a)}$ で，$x$ の変域が $${z.p}\\leqq x\\leqq ${z.q}$ のとき，$y$ の変域を求めなさい。`, a: `$${lohi(z)[0]}\\leqq y\\leqq ${lohi(z)[1]}$`, e: `${why(z)}\n${body(z)}`, sp: 9, pts: 2 });
      return {
        instr: head('比例の式で，$y$ の変域を求めましょう。', '$x$ の両はしの値を式に代入して，$y$ の範囲を求める。比例定数が負のときは，大小に注意。', '$y=2x$，$1\\leqq x\\leqq 3$ → $y=2$，$y=6$ だから $2\\leqq y\\leqq 6$\n$y=-2x$，$1\\leqq x\\leqq 3$ → $y=-2$，$y=-6$ だから $-6\\leqq y\\leqq -2$'),
        grid: 2,
        items: fl.map(fill).concat([ps[0], ps[2]].map(prac)),
      };
    } });
})();
