/* ================================================================
   x_kiso3_k3kansu2.js — 基礎がため 中3：関数 y=ax²（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso3_kansu2_shiage<n>）でも同じものを使う。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'kansu2';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 関数 y=ax^2 放物線 ';
  const abs = Math.abs;

  /* 負の数はかっこをつける */
  const pr = (v) => (v < 0 ? `(${v})` : `${v}`);
  /* 比例定数 a（整数）→ ax²：1 → x²，−1 → −x² */
  const ax2 = (a) => (a === 1 ? 'x^{2}' : a === -1 ? '-x^{2}' : `${a}x^{2}`);
  /* 比例定数 A={n,d}（分数もある）→ TeX */
  const fr = (A) => (A.d === 1 ? `${A.n}` : `${A.n < 0 ? '-' : ''}\\frac{${abs(A.n)}}{${A.d}}`);
  const axf = (A) => (A.d === 1 ? ax2(A.n) : `${fr(A)}x^{2}`);
  /* 同じ数の問題が出ないように，作り方の関数のリストから 1 問ずつ作る（問題文ではなく，各問の数の組 k で比べる） */
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k))); });
    return out;
  };

  /* ---- 放物線の図（自作）：x は −4〜4，a>0 のときは y を −1〜9，a<0 のときは y を −9〜1 の範囲に。
     曲線は細かい点をつないでなめらかに。目もりの数字は 0 以外のすべて（曲線や点にかからない側を選ぶ）。
     pt：通る点 (x0,y0) に ● をつける（図の中の格子点）。置けない数字があれば ok:false。 ---- */
  const bx = (cx0, cy0, hw, hh) => [cx0 - hw, cy0 - hh, cx0 + hw, cy0 + hh];
  const ovl = (p, q) => p[0] < q[2] + 0.05 && p[2] > q[0] - 0.05 && p[1] < q[3] + 0.05 && p[3] > q[1] - 0.05;
  const hitPts = (b, ps) => {
    for (let i = 0; i + 1 < ps.length; i++) {
      for (let t = 0; t < 4; t++) {
        const x = ps[i][0] + (ps[i + 1][0] - ps[i][0]) * t / 4, y = ps[i][1] + (ps[i + 1][1] - ps[i][1]) * t / 4;
        if (x > b[0] - 0.05 && x < b[2] + 0.05 && y > b[1] - 0.05 && y < b[3] + 0.05) return true;
      }
    }
    return false;
  };
  const para = (A, pt) => {
    const Rx = 4, u = 20, a = A.n / A.d, pos = a > 0, ylo = pos ? -1 : -9, yhi = pos ? 9 : 1;
    const C = (x, y) => [x + Rx, y - ylo];
    const xe = Math.min(Rx, Math.sqrt((pos ? yhi : ylo) / a));
    const ps = [], N = Math.ceil(2 * xe / 0.05);
    for (let i = 0; i <= N; i++) { const x = -xe + 2 * xe * i / N; ps.push([x, a * x * x]); }
    const fixed = [bx(Rx + 1.3, pos ? -0.55 : 0.55, 0.4, 0.4), bx(0.55, yhi + 1.15, 0.4, 0.4)];
    if (pt) fixed.push(bx(pt.x, pt.y, 0.25, 0.25));
    const placed = [];
    const free = (b) => !hitPts(b, ps) && !fixed.some((f) => ovl(b, f)) && !placed.some((q) => ovl(b, q));
    const place = (cands, hw, hh) => { for (const [cx0, cy0] of cands) { const b = bx(cx0, cy0, hw, hh); if (free(b)) { placed.push(b); return [cx0, cy0]; } } return null; };
    let ok = true;
    const why = [];
    const objs = [];
    objs.push(DK.poly(ps.map((p) => C(p[0], p[1])), [], 'none', { open: true, w: 1.9, k: 'q' }));
    objs.push(DK.seg(C(-Rx - 0.4, 0), C(Rx + 0.8, 0), { w: 1.5, arrow: 'end' }), DK.seg(C(0, ylo - 0.4), C(0, yhi + 0.8), { w: 1.5, arrow: 'end' }));
    objs.push(DK.txt(C(Rx + 1.3, pos ? -0.55 : 0.55), '𝑥', { sz: 15 }), DK.txt(C(0.55, yhi + 1.15), '𝑦', { sz: 15 }));
    const tk = (k) => ({ s: (k < 0 ? '−' : '') + abs(k), hw: (6.5 * String(abs(k)).length + (k < 0 ? 6 : 0)) / u / 2 });
    for (let k = (pos ? 1 : ylo); k <= (pos ? yhi : -1); k++) {
      /* y の目もりの数字は，すべて図の左がわ（枠の外）の 1 列にそろえる（曲線にかからない） */
      const { s, hw } = tk(k), py = place([[-(Rx + 0.3 + hw), k]], hw, 0.26);
      if (!py) { ok = false; why.push('y' + k); } else objs.push(DK.txt(C(py[0], py[1]), s, { sz: 12 }));
    }
    for (let k = -Rx; k <= Rx; k++) {
      if (k === 0) continue;
      const { s, hw } = tk(k), side = pos ? -0.72 : 0.72, px = place([[k, side], [k, -side]], hw, 0.28);
      if (!px) { ok = false; why.push('x' + k); } else objs.push(DK.txt(C(px[0], px[1]), s, { sz: 12 }));
    }
    const po = place(pos ? [[-0.38, -0.36], [0.38, -0.36]] : [[-0.38, 0.36], [0.38, 0.36]], 0.22, 0.28);
    if (!po) { ok = false; why.push('O'); } else objs.push(DK.txt(C(po[0], po[1]), 'O', { sz: 12 }));
    if (pt) objs.push(DK.pt(C(pt.x, pt.y), '', 'auto', { dot: true, k: 'q' }));
    return { ok, why, fig: DK.fig(2 * Rx, yhi - ylo, u, objs, { grid: true }) };
  };

  const MK = {};

  /* ---------------- ステップ1：x の値から y の値 ---------------- */
  MK.val = (r) => {
    const say = '【考え方】式の $x$ に数を入れる。2 乗を先に計算してから，$a$ をかける。';
    const body = (v) => `$y=${ax2(v.a)}$ に $x=${v.x}$ を入れると　$y=${v.a}\\times ${pr(v.x)}^{2}=${v.a}\\times ${v.x * v.x}=${v.a * v.x * v.x}$`;
    const d = (aL, xL) => () => tryUntil(() => ({ a: r.pick(aL), x: r.pick(xL) }), (v) => !(v.a === 2 && abs(v.x) === 4) && !(v.a === -3 && abs(v.x) === 2));
    const f = (xL) => () => { const v = d([2, 3, 4, 5], xL)();
      return { q: `$y=${ax2(v.a)}$ で，$x=${v.x}$ のとき　$y=${v.a}\\times ${pr(v.x)}^{2}=${v.a}\\times\\ana=\\ana$`, a: seq(v.x * v.x, v.a * v.x * v.x), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: `${v.a},${abs(v.x)}` }; };
    const p = (aL, xL) => () => { const v = d(aL, xL)();
      return { q: `$y=${ax2(v.a)}$ で，$x=${v.x}$ のとき`, a: `$y=${v.a * v.x * v.x}$`, e: `${say}\n${body(v)}`, sp: 11, pts: 2, k: `${v.a},${abs(v.x)}` }; };
    return { f1: f([2, 3, 4]), f2: f([-4, -3, -2]), p: [p([2, 3, 4, 5, 6], [2, 3, 5]), p([2, 3, 4, 5, 6], [-5, -4, -3]), p([-2, -3, -4, -5], [2, 3, 4]), p([-2, -4, -5, -6], [-4, -3, -2])] };
  };

  /* ---------------- ステップ2：x，y の値から a を求め，式をつくる ---------------- */
  MK.eqa = (r) => {
    const say = '【考え方】$y=ax^{2}$ に，$x$ と $y$ の値を入れて $a$ を求める。';
    const body = (v) => `$y=ax^{2}$ に $x=${v.x}$，$y=${v.y}$ を入れると　$${v.y}=a\\times ${pr(v.x)}^{2}=${v.x * v.x}a$\n$a=${v.y}\\div ${v.x * v.x}=${v.a}$\nよって $y=${ax2(v.a)}$`;
    const d = (aL, xL) => () => tryUntil(() => { const a = r.pick(aL), x = r.pick(xL); return { a, x, y: a * x * x }; }, (v) => !(v.x * v.x === 9 && v.y === 18) && !(v.x * v.x === 4 && v.y === -12));
    const one = (a) => (a === 1 ? '（$y=1x^{2}$ と書かない）' : '');
    const f = (aL) => () => { const v = d(aL, [2, 3])(); chkEq(v.a * v.x * v.x, v.y, 'y=ax²');
      return { q: `$y$ は $x$ の 2 乗に比例し，$x=${v.x}$ のとき $y=${v.y}$\n$${v.y}=a\\times ${v.x}^{2}=\\ana a$\n$a=${v.y}\\div\\ana=\\ana$\n$y=\\ana x^{2}$`, a: seq(v.x * v.x, v.x * v.x, v.a, v.a), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: `${v.x * v.x},${v.y}` }; };
    const p = (aL, xL) => () => { const v = d(aL, xL)();
      return { q: `$y$ は $x$ の 2 乗に比例し，$x=${v.x}$ のとき $y=${v.y}$`, a: `$y=${ax2(v.a)}$${one(v.a)}`, e: `${say}\n${body(v)}`, sp: 12, pts: 2, k: `${v.x * v.x},${v.y}` }; };
    return { f1: f([3, 4, 5]), f2: f([-2, -3, -4]), p: [p([2, 3, 4, 5], [2, 3, 4]), p([-2, -3, -4, -5], [2, 3, 4]), p([1, 2, 3, 4, 5], [-4, -3, -2]), p([-1, -2, -4, -5], [-4, -3, -2])] };
  };

  /* ---------------- ステップ3：表をうめる ---------------- */
  MK.tab = (r) => {
    const say = '【考え方】$x$ の値を式に入れて $y$ を求める。$x$ と $-x$ では $y$ の値が同じになる。';
    const calc = (a, x) => (x === 0 ? `$x=0$ のとき $y=0$` : `$x=${x}$ のとき $y=${a}\\times ${pr(x)}^{2}=${a}\\times ${x * x}=${a * x * x}$`);
    /* 表の a は，穴うめの a ともちがう数（答えが表に出ないように）。例の a=2 もさける */
    const fa1 = r.pick([2, 3, 4]), fa2 = r.pick([-2, -3, -4]);
    const f = (aL) => () => { const a = r.pick(aL), x = r.pick([2, 3]);
      return { q: `$y=${ax2(a)}$ で\n$x=${x}$ のとき　$y=${a}\\times ${x}^{2}=\\ana$\n$x=${-x}$ のとき　$y=\\ana$\n$x=0$ のとき　$y=\\ana$`, a: seq(a * x * x, a * x * x, 0),
        e: `${say}\n${calc(a, x)}\n$x=${-x}$ のとき $y=${a}\\times (${-x})^{2}=${a * x * x}$（$x=${x}$ のときと同じ）\n$x=0$ のとき $y=0$`, sp: 2, pts: 2, k: `f,${a},${x}` }; };
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    const p = (aL) => () => { const a = r.pick(aL);
      /* 空らんは 3 つ。そのうち 1 組は x と −x の両方を空らんにして，a×x² を計算させる */
      const i0 = r.pick([0, 1, 2]), rest = [0, 1, 2, 3, 4, 5, 6].filter((i) => i !== i0 && i !== 6 - i0);
      const hide = [i0, 6 - i0, r.pick(rest)].sort((u, v) => u - v);
      const rows = [['$x$'].concat(xs.map((x) => `$${x}$`)), ['$y$'].concat(xs.map((x, i) => (hide.includes(i) ? { v: `$${a * x * x}$`, b: 1 } : `$${a * x * x}$`)))];
      return { q: `$y=${ax2(a)}$ の表の空らんに書きこみなさい。`, a: `左から順に ${hide.map((i) => `$${a * xs[i] * xs[i]}$`).join('，')}`, fig: { t: 'table', p: { rows } },
        e: `${say}\n` + hide.map((i) => calc(a, xs[i])).join('\n'), sp: 2, pts: 2, k: `${a},${hide.join('')}` }; };
    return { f1: f([fa1]), f2: f([fa2]), p: [p([1, 3, 4, 5]), p([1, 3, 4, 5].filter((a) => a !== fa1)), p([-1, -2, -3, -4, -5]), p([-1, -2, -3, -4, -5].filter((a) => a !== fa2))] };
  };

  /* ---------------- ステップ4：グラフの向きと開き方 ---------------- */
  MK.dir = (r) => {
    const fn = (a) => `$y=${ax2(a)}$`;
    const dirOf = (a) => (a > 0 ? '上' : '下');
    const why = (a) => `${fn(a)} は $a=${a}$ で${a > 0 ? '正' : '負'}の数だから，${dirOf(a)}に開く`;
    const f = (sg) => () => { const a = sg * r.pick(sg > 0 ? [3, 4, 5] : [2, 4, 5]);
      return { q: `${fn(a)} の $a$ は $\\ana$\n${a > 0 ? '正' : '負'}の数だから，$\\anaw$ に開く`, a: `順に $${a}$，${dirOf(a)}`, e: `【考え方】$a$ が正の数なら上に開き，負の数なら下に開く。\n${why(a)}`, sp: 2, pts: 2, k: `d1,${a}` }; };
    /* 1 つの式の向き */
    const p1 = () => { const a = r.pick([-5, -4, -2, -1, 1, 4, 5, 6]);
      return { q: `${fn(a)} のグラフは，上に開きますか，下に開きますか。`, a: `${dirOf(a)}に開く`, e: `【考え方】$a$ の符号を見る。\n${why(a)}`, sp: 6, pts: 2, k: `d1,${a}` }; };
    /* 2 つの式から，ある向きに開くほう */
    const p2 = () => { const ap = r.pick([2, 3, 4, 5]), an = -r.pick([2, 4, 5]), up = r.pick([true, false]);
      const pair = r.shuffle([ap, an]), ans = up ? ap : an;
      return { q: `${fn(pair[0])} と ${fn(pair[1])} のうち，${up ? '上' : '下'}に開くのはどちらですか。`, a: fn(ans),
        e: `【考え方】$a$ が正の数なら上に開き，負の数なら下に開く。\n${why(ap)}\n${why(an)}\nよって，${up ? '上' : '下'}に開くのは ${fn(ans)}`, sp: 6, pts: 2, k: `p2,${[ap, an].join(',')},${up}` }; };
    /* 2 つの式のうち，せまく（広く）開くほう：絶対値の大きさで決める（mixed：符号がちがう 2 つ） */
    const p34 = (mixed, tag) => () => { const v = tryUntil(() => { const m = r.pick([1, 2, 3, 4, 5]), n = r.pick([1, 2, 3, 4, 5]), sa = mixed ? r.pick([1, -1]) : 1;
      return { x: sa * m, y: (mixed ? -sa : 1) * n, narrow: r.pick([true, false]) }; }, (w) => abs(w.x) !== abs(w.y) && !(mixed && abs(w.x) + abs(w.y) === 6 && abs(w.x * w.y) === 8) && !(!mixed && abs(w.x) + abs(w.y) === 9 && abs(w.x * w.y) === 18));
      const one = (a) => (a === 1 ? '（$y=1x^{2}$ と書かない）' : '');
      const big = abs(v.x) > abs(v.y) ? v.x : v.y, small = abs(v.x) > abs(v.y) ? v.y : v.x, ans = v.narrow ? big : small;
      return { q: `${fn(v.x)} と ${fn(v.y)} のうち，${v.narrow ? 'せまく' : '広く'}開くのはどちらですか。`, a: fn(ans) + one(ans),
        e: `【考え方】$a$ の絶対値（符号をのぞいた数）が大きいほど，せまく開く。\n$a$ の絶対値は，${fn(v.x)} が $${abs(v.x)}$，${fn(v.y)} が $${abs(v.y)}$\n絶対値が大きいのは ${fn(big)} だから，${fn(big)} の方がせまく，${fn(small)} の方が広く開く\nよって，${v.narrow ? 'せまく' : '広く'}開くのは ${fn(ans)}`, sp: 6, pts: 2, k: `${tag},${[v.x, v.y].sort((s, t) => s - t).join(',')},${v.narrow}` }; };
    return { f1: f(1), f2: f(-1), p: [p1, p2, p34(false, 'p3'), p34(true, 'p4')] };
  };

  /* ---------------- ステップ5：グラフから式 ---------------- */
  MK.gr = (r) => {
    const say = '【考え方】グラフが通る点（目もりの交点にある点）の $x$，$y$ を読みとり，$y=ax^{2}$ に入れて $a$ を求める。';
    /* a の候補 → 読みとる点（x0>0 の格子点，枠の中。x0 は 2 以上を先に探し，なければ 1） */
    const okx = (A, x) => (A.n * x * x) % A.d === 0 && abs(A.n * x * x / A.d) >= 1 && abs(A.n * x * x / A.d) <= 9;
    const pick = (A, fx) => {
      const big = [2, 3, 4].filter((x) => okx(A, x));
      const x0 = fx || (big.length ? r.pick(big) : 1);
      return { x0, y0: A.n * x0 * x0 / A.d };
    };
    /* fx：x の値を決めてしまう（穴うめ用） */
    const d = (nL, fx) => () => { let last = '';
      for (let i = 0; i < 200; i++) {
        const A = r.pick(nL);
        if (fx && !okx(A, fx)) continue;
        const v = Object.assign({ A }, pick(A, fx));
        if ((A.n === -3 && A.d === 1) || (A.n === 1 && A.d === 2)) continue;
        const q = para(A, { x: v.x0, y: v.y0 });
        if (q.ok) return v;
        last = `${A.n}/${A.d} (${v.x0},${v.y0}) ${q.why.join(',')}`;
      }
      throw new Error('グラフの図が作れない ' + last); };
    const body = (v) => {
      const s = v.x0 * v.x0, aa = `${fr(v.A)}`;
      return `放物線は点 $(${v.x0},\\ ${v.y0})$ を通っている。\n$y=ax^{2}$ に $x=${v.x0}$，$y=${v.y0}$ を入れると　$${v.y0}=a\\times ${v.x0}^{2}$ より ` + (s === 1 ? `$a=${v.y0}$` : `$${s}a=${v.y0}$，$a=${v.y0}\\div ${s}=${aa}$`) + `\nよって $y=${axf(v.A)}$`;
    };
    const mk = (v) => para(v.A, { x: v.x0, y: v.y0 }).fig;
    const k = (v) => `${v.A.n}/${v.A.d}`;
    /* x=1 の穴うめは a=y，x=2 の穴うめは a=y÷4 */
    const f = (nL, fx) => () => { const v = d(nL, fx)(), s = v.x0 * v.x0;
      const q = s === 1 ? `点 $(${v.x0},\\ \\ana)$ を通る\n$\\ana=a\\times ${v.x0}^{2}$ より $a=\\ana$\n$y=\\ana x^{2}$`
        : `点 $(${v.x0},\\ \\ana)$ を通る\n$\\ana=a\\times ${v.x0}^{2}=\\ana a$\n$a=\\ana\\div\\ana=\\ana$\n$y=\\ana x^{2}$`;
      return { q, a: s === 1 ? seq(v.y0, v.y0, v.A.n, v.A.n) : seq(v.y0, v.y0, s, v.y0, s, v.A.n, v.A.n), fig: mk(v), e: `${say}\n${body(v)}`, sp: 2, pts: 3, k: k(v) }; };
    const one = (A) => (A.d === 1 && (A.n === 1 || A.n === -1) ? `（$y=${A.n < 0 ? '-' : ''}1x^{2}$ と書かない）` : '');
    const p = (nL) => () => { const v = d(nL)();
      return { q: '図の放物線の式', a: `$y=${axf(v.A)}$${one(v.A)}`, fig: mk(v), e: `${say}\n${body(v)}`, sp: 3, pts: 3, k: k(v) }; };
    const I = (n, dd) => ({ n, d: dd || 1 });
    return { f1: f([I(2), I(3), I(4), I(5), I(6)], 1), f2: f([I(-2), I(2)], 2), p: [p([I(1), I(2), I(3), I(4), I(5)]), p([I(-1), I(-2), I(-4), I(-5)]), p([I(-1, 2), I(1, 4), I(-1, 4), I(1, 3), I(-1, 3)])] };
  };

  /* ---------------- ステップ6：変域（x の変域に 0 をふくまない） ---------------- */
  const rg = (lo, hi) => `${lo}\\leqq y\\leqq ${hi}`;
  MK.rng = (r) => {
    const say = '【考え方】変域に $0$ をふくまないときは，両端の $x$ の値を式に入れて $y$ を求める。$y$ の小さい方を左に書く。';
    const d = (aL, neg) => () => tryUntil(() => { const a = r.pick(aL), p = r.int(1, 3), q = r.int(p + 1, 4);
      return neg ? { a, p: -q, q: -p } : { a, p, q }; }, (v) => !((v.a === 2 || v.a === -1) && abs(v.p) + abs(v.q) === 4 && abs(v.p * v.q) === 3));
    /* 同じ a で，端の |x| の組が同じ（向きだけちがう）問題は同じものとして数える */
    const kk = (v) => `${v.a},${Math.min(abs(v.p), abs(v.q))},${Math.max(abs(v.p), abs(v.q))}`;
    const body = (v) => { const y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, lo = Math.min(y1, y2), hi = Math.max(y1, y2);
      return `$x=${v.p}$ のとき $y=${v.a}\\times ${pr(v.p)}^{2}=${y1}$，$x=${v.q}$ のとき $y=${v.a}\\times ${pr(v.q)}^{2}=${y2}$\n変域に $0$ をふくまないから，$y$ は両端の値の間の値をとる\n小さい方を左に書いて　$${rg(lo, hi)}$`; };
    const ans = (v) => { const y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q; return `$${rg(Math.min(y1, y2), Math.max(y1, y2))}$`; };
    const f = (aL) => () => { const v = d(aL, false)(), y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q;
      return { q: `$y=${ax2(v.a)}$，$${v.p}\\leqq x\\leqq ${v.q}$ のとき\n$x=${v.p}$ のとき　$y=${v.a}\\times ${v.p}^{2}=\\ana$\n$x=${v.q}$ のとき　$y=${v.a}\\times ${v.q}^{2}=\\ana$\n$\\ana\\leqq y\\leqq\\ana$`, a: seq(y1, y2, Math.min(y1, y2), Math.max(y1, y2)), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: kk(v) }; };
    const p = (aL, neg) => () => { const v = d(aL, neg)();
      return { q: `$y=${ax2(v.a)}$ で，$x$ の変域が $${v.p}\\leqq x\\leqq ${v.q}$ のとき`, a: ans(v), e: `${say}\n${body(v)}`, sp: 13, pts: 2, k: kk(v) }; };
    return { f1: f([2, 3, 4]), f2: f([-2, -3, -4]), p: [p([1, 2, 3, 4], false), p([2, 3, 4], true), p([-1, -2, -3], false), p([-2, -3, -4], true)] };
  };

  /* ---------------- ステップ7：変域（x の変域に 0 をふくむ → 0 が最小値・最大値） ---------------- */
  MK.rng0 = (r) => {
    const body = (v) => { const y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, pos = v.a > 0, cross = v.p < 0 && v.q > 0;
      const ends = cross ? `$x=${v.p}$ のとき $y=${v.a}\\times ${pr(v.p)}^{2}=${y1}$，$x=${v.q}$ のとき $y=${v.a}\\times ${v.q}^{2}=${y2}$`
        : (v.p === 0 ? `$x=${v.q}$ のとき $y=${v.a}\\times ${v.q}^{2}=${y2}$` : `$x=${v.p}$ のとき $y=${v.a}\\times ${pr(v.p)}^{2}=${y1}$`);
      const other = cross ? (pos ? Math.max(y1, y2) : Math.min(y1, y2)) : (v.p === 0 ? y2 : y1);
      return `変域に $x=0$ をふくむ。$x^{2}$ は $0$ 以上で，$a$ が${pos ? '正' : '負'}の数だから，$y$ は $0$ 以${pos ? '上' : '下'}。\n$x=0$ のとき $y=0$ だから，${pos ? '最小' : '最大'}値は $0$\n${ends}\n` + (cross ? `${pos ? '最大' : '最小'}値は 2 つのうち${pos ? '大きい' : '小さい'}方の $${other}$\n` : `${pos ? '最大' : '最小'}値は $${other}$\n`)
        + `よって $${pos ? rg(0, other) : rg(other, 0)}$`; };
    const say = '【考え方】$x=0$ をふくむ変域では，$x=0$ のときの $y=0$ が，$a$ が正なら最小値，$a$ が負なら最大値になる。';
    const ans = (v) => { const y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, o = (v.p < 0 && v.q > 0) ? (v.a > 0 ? Math.max(y1, y2) : Math.min(y1, y2)) : (v.p === 0 ? y2 : y1); return `$${v.a > 0 ? rg(0, o) : rg(o, 0)}$`; };
    const cr = (aL, negBig) => () => tryUntil(() => { const a = r.pick(aL), p = -r.int(1, 4), q = r.int(1, 4); return { a, p, q }; },
      (v) => abs(v.p) !== v.q && (negBig === null || (abs(v.p) > v.q) === negBig) && !(v.a === 1 && v.p === -2 && v.q === 3));
    const ed = (aL, left) => () => tryUntil(() => { const a = r.pick(aL), m = r.int(2, 4), side = left === null ? r.pick([true, false]) : left; return side ? { a, p: -m, q: 0 } : { a, p: 0, q: m }; },
      (v) => !(v.a === -1 && v.p === 0 && v.q === 3));
    const dsp = (v) => `$${v.p}\\leqq x\\leqq ${v.q}$`;
    const f1 = () => { const v = cr([2, 3, 4], false)(), y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q;
      return { q: `$y=${ax2(v.a)}$，${dsp(v)} のとき\n$x=${v.p}$ のとき $y=\\ana$\n$x=${v.q}$ のとき $y=\\ana$\n最小値 $\\ana$，最大値 $\\ana$\n$\\ana\\leqq y\\leqq\\ana$`, a: seq(y1, y2, 0, Math.max(y1, y2), 0, Math.max(y1, y2)), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: `${v.a},${v.p},${v.q}` }; };
    const f2 = () => { const v = cr([-2, -3, -4], null)(), y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q;
      return { q: `$y=${ax2(v.a)}$，${dsp(v)} のとき\n$x=${v.p}$ のとき $y=\\ana$\n$x=${v.q}$ のとき $y=\\ana$\n最大値 $\\ana$，最小値 $\\ana$\n$\\ana\\leqq y\\leqq\\ana$`, a: seq(y1, y2, 0, Math.min(y1, y2), Math.min(y1, y2), 0), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: `${v.a},${v.p},${v.q}` }; };
    const p = (mk) => () => { const v = mk();
      return { q: `$y=${ax2(v.a)}$ で，$x$ の変域が ${dsp(v)} のとき`, a: ans(v), e: `${say}\n${body(v)}`, sp: 13, pts: 2, k: `${v.a},${v.p},${v.q}` }; };
    return { f1, f2, p: [p(cr([1, 2, 3], null)), p(ed([1, 2, 3], null)), p(cr([-1, -2, -3], null)), p(ed([-1, -2, -3], null))] };
  };

  /* ---------------- ステップ8：変化の割合 ---------------- */
  MK.rate = (r) => {
    const say = '【考え方】変化の割合 ＝ $y$ の増加量 ÷ $x$ の増加量。増加量は（あとの値）−（前の値）で求める。';
    const d = (aL, neg) => () => tryUntil(() => { const a = r.pick(aL), p = r.int(1, 4), q = p + r.int(1, 3);
      return neg ? { a, p: -q, q: -p } : { a, p, q }; }, (v) => !(v.a === 3 && v.p === 1 && v.q === 2) && !(v.a === -1 && v.p === 2 && v.q === 4) && abs(v.p) <= 4 && abs(v.q) <= 5);
    const body = (v) => { const y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, dx = v.q - v.p, dy = y2 - y1;
      chkEq(dy / dx, v.a * (v.p + v.q), '変化の割合');
      return `$x=${v.p}$ のとき $y=${v.a}\\times ${pr(v.p)}^{2}=${y1}$，$x=${v.q}$ のとき $y=${v.a}\\times ${pr(v.q)}^{2}=${y2}$\n$x$ の増加量は $${v.q}-${pr(v.p)}=${dx}$，$y$ の増加量は $${y2}-${pr(y1)}=${dy}$\n変化の割合は $${dy}\\div ${dx}=${dy / dx}$`; };
    const f = (aL, neg, par) => () => { const v = d(aL, neg)(), y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, dx = v.q - v.p, dy = y2 - y1;
      return { q: `$y=${ax2(v.a)}$ で，$x$ が $${v.p}$ から $${v.q}$ まで増加\n$x=${v.p}$ のとき　$y=${v.a}\\times ${pr(v.p)}^{2}=\\ana$\n$x=${v.q}$ のとき　$y=${v.a}\\times ${pr(v.q)}^{2}=\\ana$\n$x$ の増加量　$${v.q}-${pr(v.p)}=\\ana$\n$y$ の増加量　$\\ana-${par ? '(\\ana)' : '\\ana'}=\\ana$\n変化の割合　$\\ana\\div\\ana=\\ana$`,
        a: seq(y1, y2, dx, y2, y1, dy, dy, dx, dy / dx), e: `${say}\n${body(v)}`, sp: 2, pts: 2, k: `${v.a},${v.p},${v.q}` }; };
    const p = (aL, neg, scaf) => () => { const v = d(aL, neg)(), y1 = v.a * v.p * v.p, y2 = v.a * v.q * v.q, dx = v.q - v.p, dy = y2 - y1;
      const st = `$y=${ax2(v.a)}$ で，$x$ が $${v.p}$ から $${v.q}$ まで増加するときの変化の割合`;
      /* 最初の練習だけ，増加量のらん（かるい手びき）をつける */
      if (scaf) return { q: `${st}\n$y$ の増加量 $\\ana$，$x$ の増加量 $\\ana$\n変化の割合 $\\ana$`, a: seq(dy, dx, dy / dx), e: `${say}\n${body(v)}`, sp: 4, pts: 2, k: `${v.a},${v.p},${v.q}` };
      return { q: st, a: `$${v.a * (v.p + v.q)}$`, e: `${say}\n${body(v)}`, sp: 25, pts: 2, k: `${v.a},${v.p},${v.q}` }; };
    return { f1: f([2, 3, 4], false, false), f2: f([-2, -3, -4], true, true), p: [p([1, 2, 3, 4], false), p([1, 2, 3], true, true), p([-1, -2, -3], false), p([-2, -3, -4], true)] };
  };

  /* ================= ステップ（大問） ================= */
  T({ id: 'kiso3_kansu2_val', unit: U, sub: SUB, level: 1, kind: 'block', name: 'x の値から y の値を求める', kw: KW + '代入 2乗 y の値',
    gen(r) {
      const m = MK.val(r);
      return {
        instr: head('$y=ax^{2}$ の式に $x$ の値を入れて，$y$ の値を求めましょう。', '$x^{2}$ は $x$ を 2 回かけた数。$(-3)^{2}=(-3)\\times(-3)=9$ のように，負の数を 2 乗すると正の数になる。\n2 乗を先に計算してから，$a$ をかける。',
          '$y=2x^{2}$ で $x=4$ のとき　$y=2\\times 4^{2}=2\\times 16=32$\n$y=-3x^{2}$ で $x=-2$ のとき　$y=-3\\times(-2)^{2}=-3\\times 4=-12$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_eqa', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例定数 a を求めて式をつくる', kw: KW + '2乗に比例 比例定数 式',
    gen(r) {
      const m = MK.eqa(r);
      return {
        instr: head('$y$ が $x$ の 2 乗に比例するとき，$y=ax^{2}$ の $a$ を求めて，式をつくりましょう。', '$y=ax^{2}$ に，$x$ と $y$ の値を入れて $a$ を求める。$a$ の前にある数（$x^{2}$ の値）で $y$ をわる。\n$a=1$ は $y=x^{2}$，$a=-1$ は $y=-x^{2}$ と書く（$1x^{2}$ とは書かない）。',
          '$x=3$ のとき $y=18$ → $18=a\\times 3^{2}=9a$，$a=18\\div 9=2$ → $y=2x^{2}$\n$x=-2$ のとき $y=-12$ → $-12=a\\times(-2)^{2}=4a$，$a=-12\\div 4=-3$ → $y=-3x^{2}$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_tab', unit: U, sub: SUB, level: 1, kind: 'block', name: 'y=ax² の表をうめる', kw: KW + '表 対応 x と -x',
    gen(r) {
      const m = MK.tab(r); m.p = [m.p[1], m.p[3]]; /* 表は 1 つで 1 行ぶん広いので，練習は 2 問（正の a と負の a） */
      return {
        instr: head('$y=ax^{2}$ の式から，表の空らんをうめましょう。', '$x$ の値を式に入れて $y$ を求める。$x$ と $-x$ では $y$ の値が同じ。$x=0$ のとき $y=0$。',
          '$y=2x^{2}$ で　$x=1$ のとき $y=2\\times 1^{2}=2$　$x=-1$ のとき $y=2\\times(-1)^{2}=2$（同じ）\n$x=0$ のとき $y=0$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_dir', unit: U, sub: SUB, level: 1, kind: 'block', name: 'グラフの向きと開き方', kw: KW + 'グラフ 開く向き 開き方 絶対値',
    gen(r) {
      const m = MK.dir(r);
      return {
        instr: head('$y=ax^{2}$ のグラフが，上に開くか下に開くか，どちらがせまく開くかを調べましょう。', '$a$ が正の数なら上に開き，負の数なら下に開く。$a$ の絶対値（符号をのぞいた数）が大きいほど，せまく開く。',
          '$y=2x^{2}$ は $a=2$ で正の数だから，上に開く　　$y=-3x^{2}$ は $a=-3$ で負の数だから，下に開く\n$y=3x^{2}$ と $y=6x^{2}$ では，絶対値が大きい $6$ の方が，せまく開く\n$y=-4x^{2}$ と $y=2x^{2}$ では，絶対値が小さい $2$ の方が広く開く'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_gr', unit: U, sub: SUB, level: 1, kind: 'block', name: 'グラフから式を求める', kw: KW + 'グラフ 読み取り 通る点 式',
    gen(r) {
      const m = MK.gr(r);
      return {
        instr: head('図の放物線は $y=ax^{2}$ のグラフです。$a$ の値を求めて，式を答えましょう。', 'グラフが通る点のうち，目もりの交点にある点の $x$，$y$ を読みとる。それを $y=ax^{2}$ に入れて $a$ を求める。',
          '点 $(2,\\ -12)$ を通る → $-12=a\\times 2^{2}$ より $4a=-12$，$a=-3$ → $y=-3x^{2}$\n点 $(2,\\ 2)$ を通る → $2=a\\times 2^{2}$ より $4a=2$，$a=\\frac{1}{2}$ → $y=\\frac{1}{2}x^{2}$'),
        /* 図は 1 つで 1 ページの 3 割近くあるので，1 行（穴うめ 2 ＋ 練習 1）にする。練習は 3 つの型からえらぶ */
        grid: 3, items: uniq([m.f1, m.f2, r.pick(m.p)]),
      };
    } });

  T({ id: 'kiso3_kansu2_rng', unit: U, sub: SUB, level: 1, kind: 'block', name: 'y の変域を求める（0 をふくまない）', kw: KW + '変域 両端',
    gen(r) {
      const m = MK.rng(r); m.p = [m.p[1], m.p[2]]; /* ページに入れるため練習は 2 問（x が負の範囲・a が負） */
      return {
        instr: head('$y=ax^{2}$ で，$x$ の変域から $y$ の変域を求めましょう。（$x$ の変域に $0$ をふくまない場合）', '両端の $x$ の値を式に入れて，$y$ の値を求める。$y$ の小さい方を左に，大きい方を右に書く。',
          '$y=2x^{2}$，$1\\leqq x\\leqq 3$ → $x=1$ のとき $y=2$，$x=3$ のとき $y=18$ → $2\\leqq y\\leqq 18$\n$y=-x^{2}$，$-3\\leqq x\\leqq -1$ → $x=-3$ のとき $y=-9$，$x=-1$ のとき $y=-1$ → $-9\\leqq y\\leqq -1$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_rng0', unit: U, sub: SUB, level: 1, kind: 'block', name: 'y の変域を求める（0 をふくむ）', kw: KW + '変域 0をふくむ 最大値 最小値',
    gen(r) {
      const m = MK.rng0(r); m.p = [m.p[1], m.p[2]]; /* ページに入れるため練習は 2 問（a>0 で端が 0・a<0 でまたぐ） */
      return {
        instr: head('$y=ax^{2}$ で，$x$ の変域に $0$ をふくむときの，$y$ の変域を求めましょう。', '$x=0$ のとき $y=0$。これが，$a$ が正なら最小値，$a$ が負なら最大値になる。もう一方は，両端の $y$ の値で決める。',
          '$y=x^{2}$，$-2\\leqq x\\leqq 3$ → $x=-2$ のとき $y=4$，$x=3$ のとき $y=9$。最小値 $0$，最大値 $9$ → $0\\leqq y\\leqq 9$\n$y=-x^{2}$，$0\\leqq x\\leqq 3$ → $x=3$ のとき $y=-9$。最大値 $0$，最小値 $-9$ → $-9\\leqq y\\leqq 0$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso3_kansu2_rate', unit: U, sub: SUB, level: 1, kind: 'block', name: '変化の割合を求める', kw: KW + '変化の割合 増加量',
    gen(r) {
      const m = MK.rate(r); m.p = [m.p[1], m.p[2]]; /* ページに入れるため練習は 2 問（x が負の範囲・a が負） */
      return {
        instr: head('$y=ax^{2}$ で，$x$ が増加するときの変化の割合を求めましょう。', '変化の割合 ＝ $y$ の増加量 ÷ $x$ の増加量。増加量は（あとの値）−（前の値）で求める。',
          '$y=3x^{2}$，$x$：$1$ → $2$　$y$：$3$ → $12$　$12-3=9$，$2-1=1$，$9\\div 1=9$\n$y=-x^{2}$，$x$：$2$ → $4$　$y$：$-4$ → $-16$　$-16-(-4)=-12$，$4-2=2$，$-12\\div 2=-6$'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });
})();
