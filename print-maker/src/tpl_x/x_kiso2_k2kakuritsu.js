/* ================================================================
   x_kiso2_k2kakuritsu.js — 基礎がため 中2：確率（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'kakuritsu';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 確率 ';
  const fr = (k, n) => `\\frac{${k}}{${n}}`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const rd = (k, n) => tx(F(k, n));
  const isRd = (k, n) => gcd(k, n) > 1;
  const ans = (k, n) => `$${rd(k, n)}$`;
  /* 「k/N」または「k/N＝約分した形」の数式（$ なし） */
  const eqs = (k, n) => `${fr(k, n)}${isRd(k, n) ? '=' + rd(k, n) : ''}`;
  const pr = (k, n) => `$${eqs(k, n)}$`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const lst = (a) => a.join(',\\ ');
  const jn = (a) => a.join('，');
  /* 同じ問題が 1 つの大問に 2 回出ないように，作り直す */
  const T2 = (o) => {
    const g = o.gen;
    o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map((i) => i.q)).size === res.items.length, 80);
    T(o);
  };

  /* ---- 樹形図（draw 図）。root = { ch: [ { l: 'ラベル', ch: [...] }, ... ] } ----
     線の両はしはラベルの幅から決めて，ラベルと線が重ならないようにする。gap：グループの間のあき（葉 1 つぶん単位） */
  const treeFig = (root, heads, o) => {
    o = o || {};
    const dx = o.dx || 2.3, sy = o.sy || 1, u = o.u || 26, sz = o.sz || 14, gap = o.gap || 0, pad = o.pad || 0.3;
    const half = (l) => { let w = 0; for (const ch of String(l)) w += ch.charCodeAt(0) > 255 ? 1 : 0.55; return (w * sz) / 2 / u; };
    let leaf = 0, maxd = 0;
    const lay = (nd, d) => {
      nd.d = d; maxd = Math.max(maxd, d);
      if (!nd.ch || !nd.ch.length) nd.y = leaf++;
      else {
        if (d >= 1 && leaf > 0) leaf += gap;
        nd.ch.forEach((c) => lay(c, d + 1)); nd.y = (nd.ch[0].y + nd.ch[nd.ch.length - 1].y) / 2;
      }
    };
    lay(root, 0);
    const X = (nd) => 0.5 + nd.d * dx, Y = (nd) => (leaf - 1 - nd.y) * sy + 0.5;
    const objs = [DK.circ([X(root), Y(root)], 0.1, { fill: 'dark' })];
    const walk = (nd) => (nd.ch || []).forEach((c) => {
      objs.push(DK.seg([X(nd) + (nd.d ? half(nd.l) + pad : 0.15), Y(nd)], [X(c) - half(c.l) - pad, Y(c)], { w: 1.3 }));
      objs.push(DK.txt([X(c), Y(c)], c.l, { sz }));
      walk(c);
    });
    walk(root);
    const top = (leaf - 1) * sy + 0.5 + 0.95;
    if (!o.noHead) heads.forEach((h, i) => objs.push(DK.txt([0.5 + (i + 1) * dx, top], h, { sz: 12 })));
    return DK.fig(1 + maxd * dx + 0.5, (o.noHead ? top - 0.95 : top) + 0.5, u, objs, { sc: o.sc || 1, al: 'c' });
  };
  /* 硬貨 n 回の樹形図と出方の一覧（表裏の文字列） */
  const coinAll = (n) => { let o = ['']; for (let i = 0; i < n; i++) o = [].concat.apply([], o.map((s) => [s + '表', s + '裏'])); return o; };
  const coinTree = (n, o) => {
    const mk = (d) => (d === n ? {} : { ch: ['表', '裏'].map((l) => Object.assign({ l }, mk(d + 1))) });
    return treeFig(mk(0), n === 2 ? ['1 回目', '2 回目'] : ['1 回目', '2 回目', '3 回目'], o);
  };
  /* 場合の数を数える（条件の起こる出方の一覧と数） */
  const cnt = (all, f) => { const h = all.filter(f); return { h, k: h.length, N: all.length }; };

  /* ================= ステップ 1：確率の求め方 ================= */
  const COL1 = ['赤', '白', '青'];
  const reduceE = (k, N) => {
    const g = gcd(k, N);
    return `【考え方】確率は $\\frac{${k}}{${N}}$。分母と分子を同じ数 ${g} でわって約分する。\n$\\frac{${k}}{${N}}=\\frac{${k}\\div ${g}}{${N}\\div ${g}}=${rd(k, N)}$`;
  };

  T2({ id: 'kiso2_kakuritsu_basic', unit: U, sub: SUB, level: 1, kind: 'block', name: '確率の求め方（あてはまる場合 ÷ 全部の場合）', kw: KW + '確率の求め方 場合の数 袋 玉',
    gen(r) {
      const mkBag = () => tryUntil(() => [r.int(1, 6), r.int(1, 6), r.int(1, 6)], (cs) => { const N = sum(cs); return N <= 13 && cs.every((c) => gcd(c, N) === 1); });
      const bags = { A: mkBag(), B: mkBag() };
      const item = (b, i, fill) => {
        const cs = bags[b], N = sum(cs), k = cs[i], qq = `袋 ${b} から，${COL1[i]}玉が出る確率`;
        chkEq(N, cs[0] + cs[1] + cs[2], '玉の総数');
        const e = `【考え方】確率 ＝（あてはまる場合の数）÷（全部の場合の数）。\n袋 ${b} の玉は全部で $${cs.join('+')}=${N}$（個）だから，取り出し方は ${N} 通り。\n${COL1[i]}玉は ${k} 個だから，${k} 通り。\nよって $\\frac{${k}}{${N}}$`;
        return fill ? { q: `${qq}\n全部の通り数は\n$${cs.join('+')}=\\ana$（通り）\n確率は $\\frac{\\ana}{\\ana}$`, a: seq(N, k, N), e, sp: 0, pts: 2 }
          : { q: qq, a: ans(k, N), e, sp: 8, pts: 2 };
      };
      const desc = (b) => `袋 ${b} には，赤玉 ${bags[b][0]} 個，白玉 ${bags[b][1]} 個，青玉 ${bags[b][2]} 個`;
      return {
        instr: head(`${desc('A')}，${desc('B')}が入っています。それぞれの袋から玉を 1 個取り出すとき，次の確率を求めましょう。`, '確率 ＝（あてはまる場合の数）÷（全部の場合の数）。\nどの玉が出ることも，同じ程度に起こるものとして考える。',
          '赤玉 2 個，白玉 3 個の袋から玉を 1 個取り出すとき，赤玉が出る確率 → 全部で $2+3=5$（通り），赤玉は 2 通り　$\\frac{2}{5}$'),
        grid: 3,
        items: [item('A', 0, true), item('B', 1, true), item('A', 1), item('A', 2), item('B', 0), item('B', 2)],
      };
    } });

  /* ================= ステップ 2：約分して答える ================= */
  const KUJI1 = [[2, 6], [3, 6], [2, 8], [4, 8], [3, 9], [6, 9], [2, 10], [6, 10], [3, 12], [4, 12], [6, 12], [8, 12], [5, 15], [6, 15], [4, 16], [6, 18], [8, 20]];
  const kujiQ = (k, N) => `${N} 本のうち，当たりが ${k} 本`;
  const kujiFillA = (k, N) => { const g = gcd(k, N); return { q: `${kujiQ(k, N)}\n$\\frac{${k}}{${N}}=\\frac{${k}\\div ${g}}{${N}\\div ${g}}=\\frac{\\ana}{\\ana}$`, a: seq(k / g, N / g), e: reduceE(k, N), sp: 0, pts: 2 }; };
  const kujiFillB = (k, N) => { const g = gcd(k, N); return { q: `${kujiQ(k, N)}\n$\\frac{${k}}{${N}}=\\frac{${k}\\div \\ana}{${N}\\div \\ana}=\\frac{\\ana}{\\ana}$`, a: seq(g, k / g, N / g), e: reduceE(k, N), sp: 0, pts: 2 }; };
  const kujiPrac = (k, N) => ({ q: kujiQ(k, N), a: ans(k, N), e: reduceE(k, N), sp: 8, pts: 2 });

  T2({ id: 'kiso2_kakuritsu_reduce', unit: U, sub: SUB, level: 1, kind: 'block', name: '確率を約分した形で答える', kw: KW + '約分 くじ 玉 確率',
    gen(r) {
      const small = KUJI1.filter((p) => p[1] <= 12);
      const val = (p) => `${p[0] / gcd(p[0], p[1])}/${p[1] / gcd(p[0], p[1])}`;
      /* 同じ値の分数は，1 つの大問に 2 個まで */
      const ps = tryUntil(() => { const s = r.sample(small, 2); return s.concat(r.sample(KUJI1.filter((p) => !s.includes(p)), 4)); },
        (a) => { const m = {}; a.forEach((p) => { m[val(p)] = (m[val(p)] || 0) + 1; }); return Object.keys(m).every((k) => m[k] <= 2); });
      return {
        instr: head('くじを 1 本引くとき，当たる確率を求めて，約分した形で答えましょう。', '確率の分数は，分母と分子を同じ数でわって約分する。',
          '10 本のくじのうち，当たりが 4 本 → $\\frac{4}{10}=\\frac{4\\div 2}{10\\div 2}=\\frac{2}{5}$'),
        grid: 3,
        items: [kujiFillA(ps[0][0], ps[0][1]), kujiFillB(ps[1][0], ps[1][1])].concat(ps.slice(2).map((p) => kujiPrac(p[0], p[1]))),
      };
    } });

  /* ================= ステップ 3：さいころ 1 個（確率 0・1 もふくむ） ================= */
  const D1 = [1, 2, 3, 4, 5, 6];
  const d1Pool = (r) => [
    { t: '3 の倍数', f: (x) => x % 3 === 0 }, { t: '奇数', f: (x) => x % 2 === 1 }, { t: '6 の約数', f: (x) => 6 % x === 0 }, { t: '5 の約数', f: (x) => 5 % x === 0 },
    (() => { const n = r.pick([3, 4, 5]); return { t: `${n} 以上`, f: (x) => x >= n }; })(),
    (() => { const n = r.pick([2, 3, 4]); return { t: `${n} 以下`, f: (x) => x <= n }; })(),
  ];
  const d1Q = (ev) => `${ev.t}の目が出る確率`;
  const d1E = (ev) => { const c = cnt(D1, ev.f); return `【考え方】全部で 6 通り。\n${ev.t}の目は ${jn(c.h)} の ${c.k} 通り。\nよって ${pr(c.k, 6)}`; };
  const d1FillA = (ev) => { const c = cnt(D1, ev.f); return { q: `${d1Q(ev)}\nあてはまる目は $${lst(c.h)}$ の $\\ana$ 通り。\n確率は $\\frac{\\ana}{6}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 6)), e: d1E(ev), sp: 0, pts: 2 }; };
  const d1FillB = (ev) => { const c = cnt(D1, ev.f); return { q: `${d1Q(ev)}\nあてはまる目は $\\ana$ 通り。\n確率は $\\frac{\\ana}{6}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 6)), e: d1E(ev), sp: 0, pts: 2 }; };
  const d1Prac = (ev) => { const c = cnt(D1, ev.f); return { q: d1Q(ev), a: ans(c.k, 6), e: d1E(ev), sp: 0, pts: 2 }; };
  /* 境界：7 の目（0 通り）／ 6 以下の目（6 通りすべて） */
  const d1Zero = () => {
    const c = cnt(D1, (x) => x === 7); chkEq(c.k, 0, '7 の目');
    return { q: '7 の目が出る確率', a: '$0$', e: '【考え方】全部で 6 通り。\nさいころに 7 の目はないから，あてはまる目は 0 通り。\nよって $\\frac{0}{6}=0$', sp: 0, pts: 2 };
  };
  const d1One = () => {
    const c = cnt(D1, (x) => x <= 6); chkEq(c.k, 6, '6 以下の目');
    return { q: '6 以下の目が出る確率', a: '$1$', e: '【考え方】全部で 6 通り。\n6 以下の目は 1，2，3，4，5，6 のすべての 6 通り。\nよって $\\frac{6}{6}=1$', sp: 0, pts: 2 };
  };

  T2({ id: 'kiso2_kakuritsu_dice1', unit: U, sub: SUB, level: 1, kind: 'block', name: 'さいころ 1 個の確率（0 と 1 もふくむ）', kw: KW + 'さいころ 1個 倍数 約数 以上 以下 確率0 確率1',
    gen(r) {
      const p = r.shuffle(d1Pool(r));
      return {
        instr: head('さいころを 1 個投げるとき，次の確率を求めましょう。', '目の出方は 1〜6 の 6 通り。あてはまる目を書き出して数え，約分する。\n決して起こらないことの確率は 0，必ず起こることの確率は 1。',
          '偶数の目が出る確率 → 偶数は $2,\\ 4,\\ 6$ の 3 通り　$\\frac{3}{6}=\\frac{1}{2}$'),
        grid: 3, items: [d1FillA(p[0]), d1FillB(p[1]), d1Prac(p[2]), d1Prac(p[3])].concat(r.shuffle([d1Zero(), d1One()])),
      };
    } });

  /* ================= ステップ 4・5：硬貨と樹形図 ================= */
  const coinEvents2 = {
    a: { t: '2 回とも裏が出る', f: (o) => o === '裏裏' }, b: { t: '1 回目が裏，2 回目が表になる', f: (o) => o === '裏表' },
    c: { t: '表と裏が 1 回ずつ出る', f: (o) => o[0] !== o[1] }, d: { t: '2 回とも同じ面が出る', f: (o) => o[0] === o[1] },
    e: { t: '1 回目が表になる', f: (o) => o[0] === '表' }, f: { t: '2 回目が裏になる', f: (o) => o[1] === '裏' },
    g: { t: '1 回目が裏になる', f: (o) => o[0] === '裏' }, h: { t: '2 回目が表になる', f: (o) => o[1] === '表' },
  };
  const coinQ = (n, ev) => `${ev.t}確率`;
  const coinE = (n, ev) => {
    const c = cnt(coinAll(n), ev.f);
    return `【考え方】出方は全部で ${c.N} 通り。\n${ev.t}のは ${jn(c.h)} の ${c.k} 通り。\nよって ${pr(c.k, c.N)}`;
  };
  /* 穴うめ A：あてはまる通り数 □，確率 □/□（約分するときは ＝□） */
  const treeFillA = (qq, c, e) => ({ q: `${qq}\nあてはまる出方は $\\ana$ 通り\n確率は $\\frac{\\ana}{\\ana}${isRd(c.k, c.N) ? '=\\ana' : ''}$`,
    a: seq.apply(null, [c.k, c.k, c.N].concat(isRd(c.k, c.N) ? [rd(c.k, c.N)] : [])), e, sp: 0, pts: 2 });
  /* 穴うめ B：全部の通り数は分母に出ている */
  const treeFillB = (qq, c, e) => ({ q: `${qq}\nあてはまる出方は $\\ana$ 通り\n確率は $\\frac{\\ana}{${c.N}}${isRd(c.k, c.N) ? '=\\ana' : ''}$`,
    a: seq.apply(null, [c.k, c.k].concat(isRd(c.k, c.N) ? [rd(c.k, c.N)] : [])), e, sp: 0, pts: 2 });
  const coinItem = (n, ev, kind) => {
    const c = cnt(coinAll(n), ev.f), qq = coinQ(n, ev), e = coinE(n, ev);
    if (kind === 'A') return treeFillA(qq, c, e);
    if (kind === 'B') return treeFillB(qq, c, e);
    return { q: qq, a: ans(c.k, c.N), e, sp: 0, pts: 2 };
  };

  T2({ id: 'kiso2_kakuritsu_coin2', unit: U, sub: SUB, level: 1, kind: 'block', name: '硬貨を 2 回投げる（樹形図）', fixed: true, kw: KW + '硬貨 樹形図 表 裏 2回',
    gen(r) {
      const A = r.pick(['a', 'b']), B = r.pick(['c', 'd', 'e', 'f']);
      const rest = r.shuffle(['a', 'b', 'c', 'd', 'e', 'f'].filter((x) => x !== A && x !== B));
      return {
        instr: head('硬貨を 2 回続けて投げるとき，次の確率を樹形図を使って求めましょう。', '樹形図の右はしの数が全部の出方の数。あてはまる出方を数えて約分する。',
          '2 回とも表が出る確率 → 全部で 4 通り，表表の 1 通り　$\\frac{1}{4}$'),
        fig: coinTree(2, { u: 26, sy: 0.76, dx: 2.4, gap: 0.3, noHead: true }), grid: 3,
        items: [coinItem(2, coinEvents2[A], 'A'), coinItem(2, coinEvents2[B], 'B')].concat(rest.map((k) => coinItem(2, coinEvents2[k], 'P'))),
      };
    } });

  const coinEvents3 = {
    a: { t: '3 回とも表が出る', f: (o) => o === '表表表' }, b: { t: '3 回とも裏が出る', f: (o) => o === '裏裏裏' },
    c: { t: '表が 1 回だけ出る', f: (o) => o.split('表').length - 1 === 1 }, d: { t: '3 回とも同じ面が出る', f: (o) => o[0] === o[1] && o[1] === o[2] },
    e: { t: '1 回目が表になる', f: (o) => o[0] === '表' }, f: { t: '1 回目と 3 回目がどちらも表になる', f: (o) => o[0] === '表' && o[2] === '表' },
  };
  T2({ id: 'kiso2_kakuritsu_coin3', unit: U, sub: SUB, level: 1, kind: 'block', name: '硬貨を 3 回投げる（樹形図）', fixed: true, kw: KW + '硬貨 樹形図 表 裏 3回',
    gen(r) {
      const A = r.pick(['a', 'b']), B = r.pick(['d', 'e', 'f']);
      const rest = r.shuffle(['a', 'b', 'c', 'd', 'e', 'f'].filter((x) => x !== A && x !== B));
      return {
        instr: head('硬貨を 3 回続けて投げるとき，次の確率を樹形図を使って求めましょう。', '1 回ごとに表と裏に分かれる。右はしの数が全部の出方の数。',
          '表が 2 回，裏が 1 回出る確率 → 全部で 8 通り，表表裏，表裏表，裏表表の 3 通り　$\\frac{3}{8}$'),
        fig: coinTree(3, { sy: 0.64, dx: 2.3, u: 28, gap: 0.25, noHead: true }), grid: 3,
        items: [coinItem(3, coinEvents3[A], 'A'), coinItem(3, coinEvents3[B], 'B')].concat(rest.map((k) => coinItem(3, coinEvents3[k], 'P'))),
      };
    } });

  /* ================= ステップ 5〜6：起こらない確率 ================= */
  const NOT1 = [['雨が降る', '降らない'], ['くじが当たる', 'はずれる'], ['電車が遅れる', '遅れない'], ['シュートが入る', '入らない']];
  const PR1 = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 7], [5, 8], [4, 9], [3, 10], [7, 12]];
  const notE = (k, N) => `【考え方】起こらない確率 ＝ 1 −（起こる確率）。\n$1-\\frac{${k}}{${N}}=\\frac{${N}}{${N}}-\\frac{${k}}{${N}}=\\frac{${N - k}}{${N}}$`;
  const notItem = (ctx, k, N) => {
    const qq = `${ctx[0]}確率 $\\frac{${k}}{${N}}$ のとき，${ctx[1]}確率`;
    return { q: `${qq}\n$1-\\frac{${k}}{${N}}=\\frac{\\ana}{${N}}-\\frac{${k}}{${N}}=\\frac{\\ana}{${N}}$`, a: seq(N, N - k), e: notE(k, N), sp: 0, pts: 2 };
  };
  /* さいころ：「n の目が出ない」など（数えて 1 − p） */
  const notDie = (ev) => {
    const c = cnt(D1, ev.f), k = c.k, m = cnt(D1, (x) => !ev.f(x)).k;
    chkEq(m, 6 - k, '余事象');
    return { q: `さいころを 1 個投げるとき，${ev.t}が出ない確率`, a: ans(m, 6),
      e: `【考え方】目は全部で 6 通り。${ev.t}は ${jn(c.h)} の ${k} 通りだから，出る確率は $\\frac{${k}}{6}$。\n出ない確率は 1 から引く。\n$1-\\frac{${k}}{6}=\\frac{6}{6}-\\frac{${k}}{6}=${eqs(m, 6)}$`, sp: 2, pts: 2 };
  };
  /* 3 色の袋：赤玉が出ない確率（個数から 1 − p） */
  const notBag = (r) => {
    const cs = tryUntil(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5)], (x) => sum(x) <= 12), i = r.int(0, 2), N = sum(cs), k = cs[i];
    const balls = []; cs.forEach((c, j) => { for (let t = 0; t < c; t++) balls.push(COL1[j]); });
    const m = balls.filter((b) => b !== COL1[i]).length;
    chkEq(m, N - k, '余事象'); chkEq(balls.length, N, '玉の数');
    return { q: `赤玉 ${cs[0]} 個，白玉 ${cs[1]} 個，青玉 ${cs[2]} 個の袋から玉を 1 個取り出すとき，${COL1[i]}玉が出ない確率`, a: ans(m, N),
      e: `【考え方】玉は全部で $${cs.join('+')}=${N}$（個）。${COL1[i]}玉は ${k} 個だから，出る確率は $\\frac{${k}}{${N}}$。\n出ない確率は 1 から引く。\n$1-\\frac{${k}}{${N}}=\\frac{${N}}{${N}}-\\frac{${k}}{${N}}=${eqs(m, N)}$`, sp: 2, pts: 2 };
  };
  const NOTD = [1, 2, 3, 4, 5, 6].map((n) => ({ t: `${n} の目`, f: (x) => x === n })).concat([{ t: '3 の倍数の目', f: (x) => x % 3 === 0 }, { t: '5 以上の目', f: (x) => x >= 5 }]);
  T2({ id: 'kiso2_kakuritsu_not', unit: U, sub: SUB, level: 1, kind: 'block', name: '起こらない確率（1 からひく）', kw: KW + '起こらない確率 余事象 1からひく',
    gen(r) {
      const ps = r.sample(PR1.filter((p) => !(p[0] === 2 && p[1] === 5)), 1), cx = r.shuffle(NOT1.slice());
      return {
        instr: head('起こらない確率を求めましょう。', 'あることが起こらない確率 ＝ 1 −（起こる確率）。',
          '雨が降る確率が $\\frac{2}{5}$ のとき，降らない確率 → $1-\\frac{2}{5}=\\frac{5}{5}-\\frac{2}{5}=\\frac{3}{5}$'),
        grid: 3,
        items: [notItem(cx[0], ps[0][0], ps[0][1]), notDie(r.pick(NOTD)), notBag(r)],
      };
    } });

  /* ================= ステップ 7：さいころ 2 個（表） ================= */
  const D2 = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) D2.push([a, b]);
  const d2Table = (op) => ({ t: 'table', p: { rows: [['大＼小'].concat(D1.map(String))].concat(D1.map((a) => [String(a)].concat(D1.map((b) => String(op(a, b)))))) }, sc: 0.68 });
  const pairs = (h) => h.map(([a, b]) => `(${a}，${b})`).join('，');
  const d2Item = (op, word, k, kind) => {
    const c = cnt(D2, ([a, b]) => op(a, b) === k), qq = `目の${word}が ${k} になる確率`;
    const e = `【考え方】表の中で ${k} になっている所を数える。\n(大の目，小の目) が ${pairs(c.h)} の ${c.k} か所。全部で $6\\times 6=36$（通り）。\nよって ${pr(c.k, 36)}`;
    if (kind === 'A') return { q: `${qq}\n表の ${k} は $\\ana$ か所。\n確率は $\\frac{\\ana}{36}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 36)), e, sp: 0, pts: 2 };
    if (kind === 'B') return { q: `${qq}\n表の ${k} は $\\ana$ か所。\n確率は $\\frac{\\ana}{36}$`, a: seq(c.k, c.k), e, sp: 0, pts: 2 };
    return { q: qq, a: ans(c.k, 36), e, sp: 0, pts: 2 };
  };
  const d2Pools = (op, ks, redOnly) => ks.filter((k) => (isRd(cnt(D2, ([a, b]) => op(a, b) === k).k, 36) === redOnly));
  const SUM = (a, b) => a + b;

  T2({ id: 'kiso2_kakuritsu_dice2_sum', unit: U, sub: SUB, level: 1, kind: 'block', name: 'さいころ 2 個（目の和を表で調べる）', kw: KW + 'さいころ 2個 和 表 36通り',
    gen(r) {
      const ks = [2, 3, 5, 6, 7, 8, 9, 11, 12];
      const A = r.pick(d2Pools(SUM, ks, true)), B = r.pick(d2Pools(SUM, ks, false));
      const rest = r.sample(ks.filter((k) => k !== A && k !== B), 4);
      return {
        instr: head('大小 2 つのさいころを投げる。表は目の和（たて：大，よこ：小）。確率を求めましょう。', '全部の出方は $6\\times 6=36$（通り）。表で数えて，約分する。',
          '目の和が 4 になる確率 → 表の 4 は 3 か所　$\\frac{3}{36}=\\frac{1}{12}$'),
        fig: d2Table(SUM), grid: 3,
        items: [d2Item(SUM, '和', A, 'A'), d2Item(SUM, '和', B, 'B')].concat(rest.map((k) => d2Item(SUM, '和', k, 'P'))),
      };
    } });

  /* ================= ステップ：同時に 2 個取り出す（順序を考えない） ================= */
  const C2 = (n) => (n * (n - 1)) / 2;
  const pairsOf = (names) => { const o = []; names.forEach((x, i) => names.slice(i + 1).forEach((y) => o.push([x, y]))); return o; };
  const pj = (h) => h.map((p) => p.join('')).join('，');
  const sumTo = (n) => Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join('+');
  T2({ id: 'kiso2_kakuritsu_pair', unit: U, sub: SUB, level: 1, kind: 'block', name: '同時に 2 個取り出す（組を数える）', kw: KW + '同時に 2個 組 選ぶ 順序 通り 樹形図',
    gen(r) {
      const cp = r.pick([['赤', '白'], ['赤', '青'], ['黒', '白']]), a = r.pick([3, 2]), b = 5 - a, cols = cp, cn = [a, b];
      const names = []; cols.forEach((c, i) => { for (let j = 1; j <= cn[i]; j++) names.push(c + j); });
      const all = pairsOf(names), col = (n) => n[0];
      chkEq(all.length, C2(5), '組の数');
      chkEq(all.length, 10, '組の数');
      const N = all.length, rule = `$${sumTo(5)}=${N}$（通り）`;
      const desc = `${cols[0]}玉 ${a} 個，${cols[1]}玉 ${b} 個の袋から，同時に 2 個取り出します。`;
      const both = (i) => ({ t: `2 個とも${cols[i]}玉が出る`, f: ([p, q]) => col(p) === cols[i] && col(q) === cols[i], kk: C2(cn[i]) });
      const diff = { t: `${cols[0]}玉と${cols[1]}玉が 1 個ずつ出る`, f: ([p, q]) => col(p) !== col(q), kk: a * b };
      const same = { t: '同じ色の玉が出る', f: ([p, q]) => col(p) === col(q), kk: C2(a) + C2(b) };
      const bagE = (ev) => { const c = cnt(all, ev.f); chkEq(c.k, ev.kk, ev.t);
        return `【考え方】同じ色の玉は ${cols[0]}1，${cols[0]}2 のように番号で区別する。\n全部の組は ${rule}\n${ev.t}組は ${pj(c.h)} の ${c.k} 通り。\nよって ${pr(c.k, N)}`; };
      const bagPrac = (ev) => { const c = cnt(all, ev.f); return { q: `${ev.t}確率`, a: ans(c.k, N), e: bagE(ev), sp: 2, pts: 2 }; };
      const fi = r.pick([0, 1]), ev0 = both(fi), c0 = cnt(all, ev0.f); chkEq(c0.k, ev0.kk, ev0.t);
      const fillBag = { q: `${ev0.t}確率\n${ev0.t}組は ${pj(c0.h)} の $\\ana$ 通り。\n確率は $\\frac{\\ana}{${N}}$`, a: seq(c0.k, c0.k), e: bagE(ev0), sp: 0, pts: 2 };
      const fillCnt = { q: `取り出し方は全部で何通りか。\n${pj(all.slice(0, 3))}，… 全部で $\\ana$ 通り。`, a: seq(N),
        e: `【考え方】同じ色の玉は ${cols[0]}1，${cols[0]}2 のように番号で区別し，組を書き出す。\n${pj(all)} の ${N} 通り。\n（${rule}）`, sp: 0, pts: 2 };
      const L = r.pick(['A', 'B', 'C', 'D', 'E']), ppl = pairsOf(['A', 'B', 'C', 'D', 'E']), cl = cnt(ppl, (p) => p.includes(L));
      const person = { q: `A，B，C，D，E の 5 人から 2 人を選ぶとき，${L} が選ばれる確率`, a: ans(cl.k, ppl.length),
        e: `【考え方】(A，B) と (B，A) は同じ組。全部の組は ${rule}\n${L} をふくむ組は ${pj(cl.h)} の ${cl.k} 通り。\nよって ${pr(cl.k, ppl.length)}`, sp: 2, pts: 2 };
      return {
        instr: head(`${desc}次の問いに答えましょう。`, '同時に取り出すときは，(A，B) と (B，A) は同じ 1 通り。\n組を書き出して数える。',
          'A，B，C，D から 2 個を同時に取り出す → AB，AC，AD，BC，BD，CD の 6 通り'),
        grid: 3, items: [fillCnt, fillBag, bagPrac(both(1 - fi)), bagPrac(diff), bagPrac(same), person],
      };
    } });

  /* ================= ステップ 8：玉を 2 回，もどさないで引く ================= */
  const SETUPS = [
    { names: ['赤1', '赤2', '白'], desc: '赤玉 2 個と白玉 1 個の袋', cols: ['赤', '白'] },
    { names: ['赤', '白1', '白2'], desc: '赤玉 1 個と白玉 2 個の袋', cols: ['赤', '白'] },
    { names: ['赤', '白', '青'], desc: '赤玉，白玉，青玉 1 個ずつの袋', cols: ['赤', '白', '青'] },
  ];
  const ballPairs = (S) => { const o = []; S.names.forEach((x) => S.names.forEach((y) => { if (x !== y) o.push([x, y]); })); return o; };
  const colOf = (n) => n[0];
  const ballEvents = (S) => {
    const ev = [], cs = S.cols;
    cs.forEach((x) => {
      ev.push({ t: `1 回目が${x}玉になる`, f: ([p]) => colOf(p) === x }, { t: `2 回目が${x}玉になる`, f: ([, q]) => colOf(q) === x });
      const m = S.names.filter((n) => colOf(n) === x);
      if (m.length >= 2) {
        ev.push({ t: `2 回とも${x}玉が出る`, f: ([p, q]) => colOf(p) === x && colOf(q) === x });
        ev.push({ t: `1 回目が${m[0]}，2 回目が${m[1]}になる`, f: ([p, q]) => p === m[0] && q === m[1] });
      }
    });
    cs.forEach((x, i) => cs.forEach((y, j) => {
      if (i < j) ev.push({ t: `${x}玉と${y}玉が 1 個ずつ出る`, f: ([p, q]) => colOf(p) !== colOf(q) && [colOf(p), colOf(q)].includes(x) && [colOf(p), colOf(q)].includes(y) });
      if (i !== j) ev.push({ t: `1 回目が${x}玉，2 回目が${y}玉になる`, f: ([p, q]) => colOf(p) === x && colOf(q) === y });
    }));
    return ev;
  };
  const ball2Tree = (S) => treeFig({ ch: S.names.map((n) => ({ l: n, ch: S.names.filter((m) => m !== n).map((m) => ({ l: m })) })) }, ['1 回目', '2 回目'], { sy: 0.72, dx: 2.7, sz: 14, u: 30, gap: 0.3, noHead: true });
  const ball2Item = (S, ev, kind) => {
    const all = ballPairs(S), c = cnt(all, ev.f), qq = `${ev.t}確率`;
    const e = `【考え方】出方は全部で ${c.N} 通り。\n${ev.t}のは ${jn(c.h.map((p) => p.join('')))} の ${c.k} 通り。\nよって ${pr(c.k, c.N)}`;
    return kind === 'A' ? treeFillA(qq, c, e) : kind === 'B' ? treeFillB(qq, c, e) : { q: qq, a: ans(c.k, c.N), e, sp: 0, pts: 2 };
  };
  T2({ id: 'kiso2_kakuritsu_ball2', unit: U, sub: SUB, level: 1, kind: 'block', name: '玉を 2 回，もどさないで引く（樹形図）', fixed: true, kw: KW + '玉 もどさない 樹形図 2回',
    gen(r) {
      const S = r.pick(SETUPS), all = ballPairs(S);
      const key = (f) => all.filter(f).map((p) => p.join('')).sort().join('|');
      /* 【例】（赤1，赤2，白 の 2 回とも赤）と同じ出方，その色をかえたものは出さない */
      const exCol = S === SETUPS[0] ? '赤' : S === SETUPS[1] ? '白' : null;
      const seen = new Set(exCol ? [key(([p, q]) => colOf(p) === exCol && colOf(q) === exCol)] : []);
      const pick = [];
      /* 出方の集合が同じ問題は 1 つしか出さない（文章ではなく，数えた出方で比べる） */
      r.shuffle(ballEvents(S)).forEach((ev) => {
        const k = cnt(all, ev.f).k, ky = key(ev.f);
        if (k >= 1 && k < all.length && !seen.has(ky)) { seen.add(ky); pick.push(ev); }
      });
      if (pick.length < 6) throw new Error('ball2: 問題が足りない');
      const six = pick.slice(0, 6);
      return {
        instr: head(`${S.desc}から，もどさないで 1 個ずつ 2 回引くとき，次の確率を求めましょう。`, '「もどさない」ときは，引いた玉は袋にもどらない。同じ色の玉は 赤1，赤2 のように区別する。',
          '赤1，赤2，白 の袋で，2 回とも赤玉 → 全部で 6 通り，赤1赤2，赤2赤1 の 2 通り　$\\frac{2}{6}=\\frac{1}{3}$'),
        fig: ball2Tree(S), grid: 3,
        items: [ball2Item(S, six[0], 'A'), ball2Item(S, six[1], 'B')].concat(six.slice(2).map((ev) => ball2Item(S, ev, 'P'))),
      };
    } });

  /* ================= ステップ 10：少なくとも 1 回 ================= */
  const atCoin = (n, face, kind) => {
    const opp = face === '表' ? '裏' : '表', N = 2 ** n, prod = Array(n).fill(2).join('\\times ');
    const qq = `硬貨 ${n} 回で，少なくとも 1 回は${face}`;
    chkEq(cnt(coinAll(n), (o) => o.includes(face)).k, N - 1, '少なくとも');
    chkEq(cnt(coinAll(n), (o) => !o.includes(face)).k, 1, '反対');
    const e = `【考え方】「少なくとも 1 回は${face}」の反対は「${n} 回とも${opp}」。\n全部の出方は $${prod}=${N}$（通り）。\n${n} 回とも${opp}は 1 通りだから，その確率は $\\frac{1}{${N}}$。\nよって $1-\\frac{1}{${N}}=\\frac{${N - 1}}{${N}}$`;
    if (kind === 'F') return { q: `${qq}\n全部で $${prod}=\\ana$ 通り\n$1-\\frac{1}{\\ana}=\\frac{\\ana}{${N}}$`, a: seq(N, N, N - 1), e, sp: 0, pts: 2 };
    return { q: qq, a: ans(N - 1, N), e, sp: 2, pts: 2 };
  };
  T2({ id: 'kiso2_kakuritsu_atleast', unit: U, sub: SUB, level: 1, kind: 'block', name: '「少なくとも 1 回」の確率', fixed: true, kw: KW + '少なくとも 1回 余事象 硬貨',
    gen(r) {
      const opp = (f) => (f === '表' ? '裏' : '表');
      const f2 = r.pick(['表', '裏']), f4 = r.pick(['表', '裏']), m = r.pick([2, 4]);
      /* 穴うめは 2 回と 4 回，練習は 3 回（裏）と，穴うめと逆の面の 2 回か 4 回。【例】は 3 回の表 */
      const pracs = [[3, '裏'], m === 2 ? [2, opp(f2)] : [4, opp(f4)]].sort((x, y) => x[0] - y[0]);
      return {
        instr: head('次の「少なくとも 1 回は…」の確率を求めましょう。', '「少なくとも 1 回は起こる」の確率 ＝ 1 −（1 回も起こらない確率）。',
          '3 回投げて少なくとも 1 回は表 → 反対は 3 回とも裏。$2\\times 2\\times 2=8$ 通りで 1 通り　$1-\\frac{1}{8}=\\frac{7}{8}$'),
        grid: 2,
        items: [atCoin(2, f2, 'F'), atCoin(4, f4, 'F')].concat(pracs.map(([n, f]) => atCoin(n, f, 'P'))),
      };
    } });

})();
