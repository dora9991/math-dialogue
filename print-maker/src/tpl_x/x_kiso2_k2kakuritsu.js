/* ================================================================
   x_kiso2_k2kakuritsu.js — 基礎がため 中2：確率（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'kakuritsu';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 確率 ';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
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
  const BX = '\\ana';

  /* ---- 樹形図（draw 図）。root = { ch: [ { l: 'ラベル', ch: [...] }, ... ] } ---- */
  const treeFig = (root, heads, o) => {
    o = o || {};
    const dx = o.dx || 2.3, sy = o.sy || 1, u = o.u || 26;
    let leaf = 0, maxd = 0;
    const lay = (nd, d) => {
      nd.d = d; maxd = Math.max(maxd, d);
      if (!nd.ch || !nd.ch.length) nd.y = leaf++;
      else { nd.ch.forEach((c) => lay(c, d + 1)); nd.y = (nd.ch[0].y + nd.ch[nd.ch.length - 1].y) / 2; }
    };
    lay(root, 0);
    const X = (nd) => 0.5 + nd.d * dx, Y = (nd) => (leaf - 1 - nd.y) * sy + 0.5;
    const objs = [DK.circ([X(root), Y(root)], 0.1, { fill: 'dark' })];
    const walk = (nd) => (nd.ch || []).forEach((c) => {
      objs.push(DK.seg([X(nd) + (nd.d ? 0.5 : 0.1), Y(nd)], [X(c) - 0.5, Y(c)], { w: 1.3 }));
      objs.push(DK.txt([X(c), Y(c)], c.l, { sz: o.sz || 15 }));
      walk(c);
    });
    walk(root);
    const top = (leaf - 1) * sy + 0.5 + 0.95;
    heads.forEach((h, i) => objs.push(DK.txt([0.5 + (i + 1) * dx, top], h, { sz: 12 })));
    return DK.fig(1 + maxd * dx + 0.5, top + 0.5, u, objs, { sc: o.sc || 1, al: 'c' });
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
  const COL1 = ['赤', '白', '青'], COL2 = ['黒', '黄', '緑'];
  const ballQ = (z) => `${z.cs.map((c, i) => `${z.cols[i]}玉が ${c} 個`).join('，')}入っている袋から玉を 1 個取り出すとき，${z.cols[z.ask]}玉が出る確率`;
  const ballMk = (r, nc, lo, hi, red, cols, bad) => tryUntil(
    () => ({ cs: Array.from({ length: nc }, () => r.int(lo, hi)), ask: r.int(0, nc - 1), cols }),
    (z) => { const N = sum(z.cs), k = z.cs[z.ask]; return (gcd(k, N) > 1) === red && N <= 16 && !(bad && bad(z)); });
  const ballE = (z) => {
    const N = sum(z.cs), k = z.cs[z.ask], c = z.cols[z.ask];
    return `【考え方】確率 ＝（あてはまる場合の数）÷（全部の場合の数）。\n玉は全部で $${z.cs.join('+')}=${N}$（個）だから，取り出し方は ${N} 通り。\n${c}玉は ${k} 個だから，${k} 通り。\nよって ${pr(k, N)}`;
  };
  /* 約分しない形（step 1）の穴うめ・練習 */
  const ballFill = (z) => {
    const N = sum(z.cs), k = z.cs[z.ask];
    return { q: `${ballQ(z)}\n全部で $${z.cs.join('+')}=\\ana$（通り）。確率は $\\frac{\\ana}{\\ana}$`, a: seq(N, k, N), e: ballE(z), sp: 2, pts: 2 };
  };
  const ballPrac = (z) => ({ q: ballQ(z), a: ans(z.cs[z.ask], sum(z.cs)), e: ballE(z), sp: 6, pts: 2 });
  const reduceE = (z, k, N) => {
    const g = gcd(k, N);
    return `【考え方】確率は ${z ? `玉の数から $\\frac{${k}}{${N}}$` : `$\\frac{${k}}{${N}}$`}。分母と分子を同じ数 ${g} でわって約分する。\n$\\frac{${k}}{${N}}=\\frac{${k}\\div ${g}}{${N}\\div ${g}}=${rd(k, N)}$`;
  };

  T2({ id: 'kiso2_kakuritsu_basic', unit: U, sub: SUB, level: 1, kind: 'block', name: '確率の求め方（あてはまる場合 ÷ 全部の場合）', kw: KW + '確率の求め方 場合の数 袋 玉',
    gen(r) {
      const bad = (z) => z.cs.length === 2 && z.cs[0] === 2 && z.cs[1] === 3 && z.ask === 0;
      const mk = (nc, lo, hi) => ballMk(r, nc, lo, hi, false, COL1, bad);
      return {
        instr: head('次の確率を求めましょう。', '確率 ＝（あてはまる場合の数）÷（全部の場合の数）。\nどの玉が出ることも，同じ程度に起こるものとして考える。',
          '赤玉 2 個，白玉 3 個の袋から玉を 1 個取り出すとき，赤玉が出る確率 → 全部で $2+3=5$（通り），赤玉は 2 通り　$\\frac{2}{5}$'),
        grid: 2,
        items: [ballFill(mk(2, 1, 5)), ballFill(mk(3, 1, 4)), ballPrac(mk(2, 2, 6)), ballPrac(mk(2, 1, 6)), ballPrac(mk(3, 1, 4)), ballPrac(mk(3, 2, 5))],
      };
    } });

  /* ================= ステップ 2：約分して答える ================= */
  const KUJI1 = [[2, 6], [3, 6], [2, 8], [4, 8], [3, 9], [6, 9], [2, 10], [6, 10], [3, 12], [4, 12], [6, 12], [8, 12], [5, 15], [6, 15], [4, 16], [6, 18], [8, 20]];
  const KUJI2 = [[4, 6], [6, 8], [8, 10], [9, 12], [10, 15], [12, 16], [12, 18], [15, 20], [9, 15], [10, 12]];
  const kujiQ = (k, N) => `当たりが ${k} 本入っている ${N} 本のくじから 1 本引くとき，当たる確率`;
  const kujiE = (k, N) => reduceE(null, k, N);
  const kujiFillA = (k, N) => { const g = gcd(k, N); return { q: `${kujiQ(k, N)}\n$\\frac{${k}}{${N}}=\\frac{${k}\\div ${g}}{${N}\\div ${g}}=\\frac{\\ana}{\\ana}$`, a: seq(k / g, N / g), e: kujiE(k, N), sp: 2, pts: 2 }; };
  const kujiFillB = (k, N) => { const g = gcd(k, N); return { q: `${kujiQ(k, N)}\n$\\frac{${k}}{${N}}=\\frac{${k}\\div \\ana}{${N}\\div \\ana}=\\frac{\\ana}{\\ana}$`, a: seq(g, k / g, N / g), e: kujiE(k, N), sp: 2, pts: 2 }; };
  const kujiPrac = (k, N) => ({ q: kujiQ(k, N), a: ans(k, N), e: kujiE(k, N), sp: 6, pts: 2 });
  const ballRdPrac = (z) => { const N = sum(z.cs), k = z.cs[z.ask]; return { q: ballQ(z), a: ans(k, N), e: `【考え方】玉は全部で $${z.cs.join('+')}=${N}$（個）。${z.cols[z.ask]}玉は ${k} 個だから，確率は $\\frac{${k}}{${N}}$。\n分母と分子を同じ数 ${gcd(k, N)} でわって約分する。\n$\\frac{${k}}{${N}}=\\frac{${k}\\div ${gcd(k, N)}}{${N}\\div ${gcd(k, N)}}=${rd(k, N)}$`, sp: 6, pts: 2 }; };

  T2({ id: 'kiso2_kakuritsu_reduce', unit: U, sub: SUB, level: 1, kind: 'block', name: '確率を約分した形で答える', kw: KW + '約分 くじ 玉 確率',
    gen(r) {
      const smallp = r.sample(KUJI1.filter((p) => p[1] <= 12), 2);
      const ps = r.sample(KUJI1.filter((p) => !smallp.includes(p)), 2);
      const z1 = ballMk(r, 2, 1, 9, true, COL1, null), z2 = ballMk(r, 2, 1, 9, true, COL1, null);
      return {
        instr: head('次の確率を求めて，約分した形で答えましょう。', '確率の分数は，約分して答える。\n分母と分子を，同じ数でわる。',
          '当たりが 4 本入っている 10 本のくじから 1 本引くとき，当たる確率 → $\\frac{4}{10}=\\frac{4\\div 2}{10\\div 2}=\\frac{2}{5}$'),
        grid: 2,
        items: [kujiFillA(smallp[0][0], smallp[0][1]), kujiFillB(smallp[1][0], smallp[1][1])].concat(
          [kujiPrac(ps[0][0], ps[0][1]), kujiPrac(ps[1][0], ps[1][1]), ballRdPrac(z1), ballRdPrac(z2)]),
      };
    } });

  /* ================= ステップ 3：さいころ 1 個 ================= */
  const D1 = [1, 2, 3, 4, 5, 6];
  const d1Pool = (r) => [
    { t: '3 の倍数', f: (x) => x % 3 === 0 }, { t: '奇数', f: (x) => x % 2 === 1 }, { t: '6 の約数', f: (x) => 6 % x === 0 }, { t: '5 の約数', f: (x) => 5 % x === 0 },
    (() => { const n = r.pick([3, 4, 5]); return { t: `${n} 以上`, f: (x) => x >= n }; })(),
    (() => { const n = r.pick([2, 3, 4]); return { t: `${n} 以下`, f: (x) => x <= n }; })(),
  ];
  const D1_SH = [{ t: '4 の約数', f: (x) => 4 % x === 0 }, { t: '5 以下', f: (x) => x <= 5 }, { t: '4 の倍数', f: (x) => x % 4 === 0 }, { t: '5 の倍数', f: (x) => x % 5 === 0 }];
  const d1Q = (ev, full) => (full ? `さいころを 1 個投げるとき，${ev.t}の目が出る確率` : `${ev.t}の目が出る確率`);
  const d1E = (ev) => { const c = cnt(D1, ev.f); return `【考え方】さいころの目の出方は 1，2，3，4，5，6 の 6 通り。\n${ev.t}の目は ${jn(c.h)} の ${c.k} 通り。\nよって ${pr(c.k, 6)}`; };
  const d1FillA = (ev) => { const c = cnt(D1, ev.f); return { q: `${d1Q(ev)}\nあてはまる目は $${lst(c.h)}$ の $\\ana$ 通り。\n確率は $\\frac{\\ana}{6}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 6)), e: d1E(ev), sp: 2, pts: 2 }; };
  const d1FillB = (ev) => { const c = cnt(D1, ev.f); return { q: `${d1Q(ev)}\nあてはまる目は $\\ana$ 通り。\n確率は $\\frac{\\ana}{6}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 6)), e: d1E(ev), sp: 2, pts: 2 }; };
  const d1Prac = (ev, full) => { const c = cnt(D1, ev.f); return { q: d1Q(ev, full), a: ans(c.k, 6), e: d1E(ev), sp: 6, pts: 2 }; };

  T2({ id: 'kiso2_kakuritsu_dice1', unit: U, sub: SUB, level: 1, kind: 'block', name: 'さいころ 1 個の確率', kw: KW + 'さいころ 1個 倍数 約数 以上 以下',
    gen(r) {
      const p = r.shuffle(d1Pool(r));
      return {
        instr: head('さいころを 1 個投げるとき，次の確率を求めましょう。', 'さいころの目の出方は，1，2，3，4，5，6 の 6 通り。\nあてはまる目を書き出して数え，約分する。',
          '偶数の目が出る確率 → 偶数は $2,\\ 4,\\ 6$ の 3 通り　$\\frac{3}{6}=\\frac{1}{2}$'),
        grid: 2, items: [d1FillA(p[0]), d1FillB(p[1]), d1Prac(p[2]), d1Prac(p[3]), d1Prac(p[4]), d1Prac(p[5])],
      };
    } });

  /* ================= ステップ 4・5：硬貨と樹形図 ================= */
  const coinEvents2 = {
    a: { t: '2 回とも裏が出る', f: (o) => o === '裏裏' }, b: { t: '1 回目が裏，2 回目が表になる', f: (o) => o === '裏表' },
    c: { t: '表と裏が 1 回ずつ出る', f: (o) => o[0] !== o[1] }, d: { t: '2 回とも同じ面が出る', f: (o) => o[0] === o[1] },
    e: { t: '1 回目が表になる', f: (o) => o[0] === '表' }, f: { t: '2 回目が裏になる', f: (o) => o[1] === '裏' },
    g: { t: '1 回目が裏になる', f: (o) => o[0] === '裏' }, h: { t: '2 回目が表になる', f: (o) => o[1] === '表' },
  };
  const coinQ = (n, ev, full) => (full ? `硬貨を ${n} 回続けて投げるとき，${ev.t}確率` : `${ev.t}確率`);
  const coinE = (n, ev, tail) => {
    const c = cnt(coinAll(n), ev.f);
    return `【考え方】樹形図の右はしの数が，出方の数。\n出方は全部で ${c.N} 通り。\n${ev.t}のは ${jn(c.h)} の ${c.k} 通り。\nよって ${pr(c.k, c.N)}${tail || ''}`;
  };
  /* 穴うめ A：全部の通り数 □，あてはまる通り数 □，確率 □/□（約分するときは ＝□） */
  const treeFillA = (qq, cond, c, e) => ({ q: `${qq}\n全部で $\\ana$ 通り，あてはまるのは $\\ana$ 通り。\n確率は $\\frac{\\ana}{\\ana}${isRd(c.k, c.N) ? '=\\ana' : ''}$`,
    a: seq.apply(null, [c.N, c.k, c.k, c.N].concat(isRd(c.k, c.N) ? [rd(c.k, c.N)] : [])), e, sp: 2, pts: 2 });
  /* 穴うめ B：全部の通り数は分母に出ている */
  const treeFillB = (qq, cond, c, e) => ({ q: `${qq}\nあてはまるのは $\\ana$ 通り。\n確率は $\\frac{\\ana}{${c.N}}${isRd(c.k, c.N) ? '=\\ana' : ''}$`,
    a: seq.apply(null, [c.k, c.k].concat(isRd(c.k, c.N) ? [rd(c.k, c.N)] : [])), e, sp: 2, pts: 2 });
  const coinItem = (n, ev, kind, full) => {
    const c = cnt(coinAll(n), ev.f), qq = coinQ(n, ev, full), e = coinE(n, ev);
    if (kind === 'A') return treeFillA(qq, ev.t, c, e);
    if (kind === 'B') return treeFillB(qq, ev.t, c, e);
    return { q: qq, a: ans(c.k, c.N), e, sp: 6, pts: 2 };
  };

  T2({ id: 'kiso2_kakuritsu_coin2', unit: U, sub: SUB, level: 1, kind: 'block', name: '硬貨を 2 回投げる（樹形図）', fixed: true, kw: KW + '硬貨 樹形図 表 裏 2回',
    gen(r) {
      const A = r.pick(['a', 'b']), B = r.pick(['c', 'd', 'e', 'f']);
      const rest = r.shuffle(['a', 'b', 'c', 'd', 'e', 'f'].filter((x) => x !== A && x !== B));
      return {
        instr: head('硬貨を 2 回続けて投げるとき，次の確率を樹形図を使って求めましょう。', '樹形図の右はしの数が，全部の出方の数。\nあてはまる出方を書き出して数え，約分する。',
          '2 回とも表が出る確率 → 全部で 4 通り，表表の 1 通り　$\\frac{1}{4}$'),
        fig: coinTree(2, { u: 24 }), grid: 3,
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
        instr: head('硬貨を 3 回続けて投げるとき，次の確率を樹形図を使って求めましょう。', '樹形図は 1 回ごとに，表と裏の 2 つに分かれる。\n右はしの数が全部の出方の数。あてはまる出方を数える。',
          '表が 2 回，裏が 1 回出る確率 → 全部で 8 通り，表表裏，表裏表，裏表表の 3 通り　$\\frac{3}{8}$'),
        fig: coinTree(3, { sy: 0.62, sz: 12, dx: 2 }), grid: 3,
        items: [coinItem(3, coinEvents3[A], 'A'), coinItem(3, coinEvents3[B], 'B')].concat(rest.map((k) => coinItem(3, coinEvents3[k], 'P'))),
      };
    } });

  /* ================= ステップ 6・7：さいころ 2 個（表） ================= */
  const D2 = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) D2.push([a, b]);
  const d2Table = (op) => ({ t: 'table', p: { rows: [['大＼小'].concat(D1.map(String))].concat(D1.map((a) => [String(a)].concat(D1.map((b) => String(op(a, b)))))) }, sc: 0.68 });
  const pairs = (h) => h.map(([a, b]) => `(${a}，${b})`).join('，');
  const d2Item = (op, word, k, kind) => {
    const c = cnt(D2, ([a, b]) => op(a, b) === k), qq = `目の${word}が ${k} になる確率`;
    const e = `【考え方】表の中で ${k} になっている所を数える。\n(大の目，小の目) が ${pairs(c.h)} の ${c.k} か所。全部で $6\\times 6=36$（通り）。\nよって ${pr(c.k, 36)}`;
    if (kind === 'A') return { q: `${qq}\n表の ${k} は $\\ana$ か所。確率は $\\frac{\\ana}{36}=\\ana$`, a: seq(c.k, c.k, rd(c.k, 36)), e, sp: 2, pts: 2 };
    if (kind === 'B') return { q: `${qq}\n表の ${k} は $\\ana$ か所。確率は $\\frac{\\ana}{36}$`, a: seq(c.k, c.k), e, sp: 2, pts: 2 };
    return { q: qq, a: ans(c.k, 36), e, sp: 6, pts: 2 };
  };
  const d2Pools = (op, ks, redOnly) => ks.filter((k) => (isRd(cnt(D2, ([a, b]) => op(a, b) === k).k, 36) === redOnly));
  const SUM = (a, b) => a + b, PRD = (a, b) => a * b;

  T2({ id: 'kiso2_kakuritsu_dice2_sum', unit: U, sub: SUB, level: 1, kind: 'block', name: 'さいころ 2 個（目の和を表で調べる）', kw: KW + 'さいころ 2個 和 表 36通り',
    gen(r) {
      const ks = [2, 3, 5, 6, 7, 8, 9, 11, 12];
      const A = r.pick(d2Pools(SUM, ks, true)), B = r.pick(d2Pools(SUM, ks, false));
      const rest = r.sample(ks.filter((k) => k !== A && k !== B), 4);
      return {
        instr: head('大小 2 つのさいころを投げるとき，次の確率を表を使って求めましょう。', '下の表は，大のさいころ（たて）と小のさいころ（よこ）の目の和。\n全部の出方は $6\\times 6=36$（通り）。表で数えて，約分する。',
          '目の和が 4 になる確率 → 表の 4 は 3 か所　$\\frac{3}{36}=\\frac{1}{12}$'),
        fig: d2Table(SUM), grid: 3,
        items: [d2Item(SUM, '和', A, 'A'), d2Item(SUM, '和', B, 'B')].concat(rest.map((k) => d2Item(SUM, '和', k, 'P'))),
      };
    } });

  const oddProd = () => { const c = cnt(D2, ([a, b]) => (a * b) % 2 === 1); return c; };
  const oddItem = () => { const c = oddProd(); return { q: '目の積が奇数になる確率', a: ans(c.k, 36),
    e: `【考え方】表の中で，奇数になっている所を数える。\n奇数は ${c.h.map(([a, b]) => a * b).join('，')} の ${c.k} か所。全部で $6\\times 6=36$（通り）。\nよって ${pr(c.k, 36)}`, sp: 6, pts: 2 }; };
  T2({ id: 'kiso2_kakuritsu_dice2_prod', unit: U, sub: SUB, level: 1, kind: 'block', name: 'さいころ 2 個（目の積を表で調べる）', kw: KW + 'さいころ 2個 積 表 36通り 奇数',
    gen(r) {
      const ks = [4, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30];
      const A = r.pick(d2Pools(PRD, [4, 8, 10, 12, 15, 18, 20, 24, 30], true)), B = r.pick(d2Pools(PRD, [9, 16, 25], false));
      const rest = r.sample(ks.filter((k) => k !== A && k !== B), 3);
      return {
        instr: head('大小 2 つのさいころを投げるとき，次の確率を表を使って求めましょう。', '下の表は，大のさいころ（たて）と小のさいころ（よこ）の目の積。\n全部の出方は 36 通り。表で数えて，約分する。',
          '目の積が 6 になる確率 → 表の 6 は 4 か所　$\\frac{4}{36}=\\frac{1}{9}$'),
        fig: d2Table(PRD), grid: 3,
        items: [d2Item(PRD, '積', A, 'A'), d2Item(PRD, '積', B, 'B')].concat(rest.map((k) => d2Item(PRD, '積', k, 'P')), [oddItem()]),
      };
    } });

  /* ================= ステップ 8：玉を 2 回，もどさないで引く ================= */
  const SETUPS = [
    { names: ['赤1', '赤2', '白'], desc: '赤玉 2 個（赤1，赤2）と白玉 1 個が入っている袋', cols: ['赤', '白'] },
    { names: ['赤', '白1', '白2'], desc: '赤玉 1 個と白玉 2 個（白1，白2）が入っている袋', cols: ['赤', '白'] },
    { names: ['赤', '白', '青'], desc: '赤玉，白玉，青玉が 1 個ずつ入っている袋', cols: ['赤', '白', '青'] },
  ];
  const ballPairs = (S) => { const o = []; S.names.forEach((x) => S.names.forEach((y) => { if (x !== y) o.push([x, y]); })); return o; };
  const colOf = (n) => n[0];
  const ballEvents = (S) => {
    const ev = [], cs = S.cols;
    cs.forEach((x) => {
      ev.push({ t: `1 回目が${x}玉になる`, f: ([p]) => colOf(p) === x }, { t: `2 回目が${x}玉になる`, f: ([, q]) => colOf(q) === x });
      if (S.names.filter((n) => colOf(n) === x).length >= 2) ev.push({ t: `2 回とも${x}玉が出る`, f: ([p, q]) => colOf(p) === x && colOf(q) === x, both: x });
    });
    cs.forEach((x, i) => cs.forEach((y, j) => {
      if (i < j) ev.push({ t: `${x}玉と${y}玉が 1 個ずつ出る`, f: ([p, q]) => colOf(p) !== colOf(q) && [colOf(p), colOf(q)].includes(x) && [colOf(p), colOf(q)].includes(y) });
      if (i !== j) ev.push({ t: `1 回目が${x}玉，2 回目が${y}玉になる`, f: ([p, q]) => colOf(p) === x && colOf(q) === y });
    }));
    return ev;
  };
  const ball2Tree = (S) => treeFig({ ch: S.names.map((n) => ({ l: n, ch: S.names.filter((m) => m !== n).map((m) => ({ l: m })) })) }, ['1 回目', '2 回目'], { sy: 0.75, dx: 2.4, sz: 13, u: 24 });
  const ball2Item = (S, ev, kind) => {
    const all = ballPairs(S), c = cnt(all, ev.f), qq = `${ev.t}確率`;
    const e = `【考え方】樹形図の右はしの数が，出方の数。\n出方は全部で ${c.N} 通り。\n${ev.t}のは ${jn(c.h.map((p) => p.join('')))} の ${c.k} 通り。\nよって ${pr(c.k, c.N)}`;
    return kind === 'A' ? treeFillA(qq, ev.t, c, e) : kind === 'B' ? treeFillB(qq, ev.t, c, e) : { q: qq, a: ans(c.k, c.N), e, sp: 6, pts: 2 };
  };
  T2({ id: 'kiso2_kakuritsu_ball2', unit: U, sub: SUB, level: 1, kind: 'block', name: '玉を 2 回，もどさないで引く（樹形図）', fixed: true, kw: KW + '玉 もどさない 樹形図 2回',
    gen(r) {
      const S = r.pick(SETUPS), all = ballPairs(S);
      const evs = ballEvents(S).filter((ev) => { const k = cnt(all, ev.f).k; return k >= 1 && k < all.length && !(S === SETUPS[0] && ev.both === '赤'); });
      const pick = r.sample(evs, 6);
      return {
        instr: head(`${S.desc}から，玉を 1 個ずつ 2 回，もどさないで引くとき，次の確率を樹形図を使って求めましょう。`, '「もどさない」ときは，1 回目に引いた玉は 2 回目には出ない。\n同じ色の玉は 赤1，赤2 のように区別して，樹形図で数える。',
          '赤玉 2 個（赤1，赤2）と白玉 1 個の袋から，玉を 1 個ずつ 2 回，もどさないで引くとき，2 回とも赤玉が出る確率 → 全部で 6 通り，赤1赤2，赤2赤1 の 2 通り　$\\frac{2}{6}=\\frac{1}{3}$'),
        fig: ball2Tree(S), grid: 3,
        items: [ball2Item(S, pick[0], 'A'), ball2Item(S, pick[1], 'B')].concat(pick.slice(2).map((ev) => ball2Item(S, ev, 'P'))),
      };
    } });

  /* ================= ステップ 9：起こらない確率 ================= */
  const NOT1 = [['明日雨が降る', '明日雨が降らない'], ['このくじが当たる', 'このくじがはずれる'], ['電車が遅れる', '電車が遅れない'], ['シュートが入る', 'シュートが入らない']];
  const NOT2 = [['矢が的に当たる', '矢が的に当たらない'], ['種が芽を出す', '種が芽を出さない']];
  const PR1 = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 7], [5, 8], [4, 9], [3, 10], [7, 12]];
  const notE = (k, N) => `【考え方】起こらない確率 ＝ 1 −（起こる確率）。\n$1-\\frac{${k}}{${N}}=\\frac{${N}}{${N}}-\\frac{${k}}{${N}}=\\frac{${N - k}}{${N}}$`;
  const notItem = (ctx, k, N, kind) => {
    const qq = `${ctx[0]}確率が $\\frac{${k}}{${N}}$ のとき，${ctx[1]}確率`;
    if (kind === 'F') return { q: `${qq}\n$1-\\frac{${k}}{${N}}=\\frac{\\ana}{${N}}-\\frac{${k}}{${N}}=\\frac{\\ana}{${N}}$`, a: seq(N, N - k), e: notE(k, N), sp: 2, pts: 2 };
    return { q: qq, a: ans(N - k, N), e: notE(k, N), sp: 6, pts: 2 };
  };
  const notCount = (r, kind, cols) => {
    if (kind === 'kuji') { const N = r.int(5, 12), k = tryUntil(() => r.int(1, N - 2), (x) => gcd(x, N) === 1);
      return { q: `当たりが ${k} 本入っている ${N} 本のくじから 1 本引くとき，はずれる確率`, a: ans(N - k, N),
        e: `【考え方】当たる確率は $\\frac{${k}}{${N}}$。はずれる確率は，起こらない確率だから 1 から引く。\n$1-\\frac{${k}}{${N}}=\\frac{${N}}{${N}}-\\frac{${k}}{${N}}=\\frac{${N - k}}{${N}}$`, sp: 6, pts: 2 }; }
    const a = r.int(1, 6), b = tryUntil(() => r.int(1, 6), (x) => gcd(a, a + x) === 1), N = a + b, c = cols;
    return { q: `${c[0]}玉が ${a} 個，${c[1]}玉が ${b} 個入っている袋から玉を 1 個取り出すとき，${c[0]}玉が出ない確率`, a: ans(N - a, N),
      e: `【考え方】玉は全部で $${a}+${b}=${N}$（個）。${c[0]}玉が出る確率は $\\frac{${a}}{${N}}$。出ない確率は 1 から引く。\n$1-\\frac{${a}}{${N}}=\\frac{${N}}{${N}}-\\frac{${a}}{${N}}=\\frac{${N - a}}{${N}}$`, sp: 6, pts: 2 };
  };
  T2({ id: 'kiso2_kakuritsu_not', unit: U, sub: SUB, level: 1, kind: 'block', name: '起こらない確率（1 からひく）', kw: KW + '起こらない確率 余事象 1からひく',
    gen(r) {
      const ps = r.sample(PR1.filter((p) => !(p[0] === 2 && p[1] === 5)), 4), cx = r.shuffle(NOT1.slice());
      return {
        instr: head('起こらない確率を求めましょう。', 'あることが起こらない確率 ＝ 1 −（起こる確率）。\n起こる確率と起こらない確率をたすと 1 になる。',
          '雨が降る確率が $\\frac{2}{5}$ のとき，降らない確率 → $1-\\frac{2}{5}=\\frac{5}{5}-\\frac{2}{5}=\\frac{3}{5}$'),
        grid: 2,
        items: [notItem(cx[0], ps[0][0], ps[0][1], 'F'), notItem(cx[1], ps[1][0], ps[1][1], 'F'), notItem(cx[2], ps[2][0], ps[2][1], 'P'), notItem(cx[3], ps[3][0], ps[3][1], 'P'),
          notCount(r, 'kuji'), notCount(r, 'ball', COL1)],
      };
    } });

  /* ================= ステップ 10：少なくとも 1 回 ================= */
  const atCoin = (n, face, kind) => {
    const opp = face === '表' ? '裏' : '表', N = 2 ** n, prod = Array(n).fill(2).join('\\times ');
    const qq = `硬貨を ${n} 回続けて投げるとき，少なくとも 1 回は${face}が出る確率`;
    const e = `【考え方】「少なくとも 1 回は${face}」の反対は「${n} 回とも${opp}」。\n全部の出方は $${prod}=${N}$（通り）。${n} 回とも${opp}は 1 通りだから，その確率は $\\frac{1}{${N}}$。\nよって $1-\\frac{1}{${N}}=\\frac{${N - 1}}{${N}}$`;
    if (kind === 'F') return { q: `${qq}\n全部で $${prod}=\\ana$（通り）。${n} 回とも${opp}は 1 通りだから\n$1-\\frac{1}{\\ana}=\\frac{\\ana}{${N}}$`, a: seq(N, N, N - 1), e, sp: 2, pts: 2 };
    return { q: qq, a: ans(N - 1, N), e, sp: 6, pts: 2 };
  };
  const atDice = (k) => ({ q: `大小 2 つのさいころを投げるとき，少なくとも 1 つは ${k} の目が出る確率`, a: ans(11, 36),
    e: `【考え方】「少なくとも 1 つは ${k} の目」の反対は「どちらも ${k} 以外の目」。\n全部の出方は $6\\times 6=36$（通り）。どちらも ${k} 以外は $5\\times 5=25$（通り）だから，その確率は $\\frac{25}{36}$。\nよって $1-\\frac{25}{36}=\\frac{36}{36}-\\frac{25}{36}=\\frac{11}{36}$`, sp: 6, pts: 2 });
  T2({ id: 'kiso2_kakuritsu_atleast', unit: U, sub: SUB, level: 1, kind: 'block', name: '「少なくとも 1 回」の確率', fixed: true, kw: KW + '少なくとも 1回 余事象 硬貨 さいころ',
    gen(r) {
      const ks = r.sample([1, 2, 3], 2), ords = r.shuffle([0, 1, 2]);
      const pr3 = [() => atCoin(4, '表', 'P'), () => atDice(ks[0]), () => atDice(ks[1])];
      return {
        instr: head('「少なくとも 1 回は…」の確率を求めましょう。', '「少なくとも 1 回は起こる」の反対は，「1 回も起こらない」。\n（少なくとも 1 回は起こる確率）＝ 1 −（1 回も起こらない確率）。',
          '硬貨を 3 回投げて，少なくとも 1 回は表が出る確率 → 反対は 3 回とも裏。全部で $2\\times 2\\times 2=8$（通り）で，3 回とも裏は 1 通り　$1-\\frac{1}{8}=\\frac{7}{8}$'),
        grid: 2,
        items: [atCoin(2, '表', 'F'), atCoin(3, '裏', 'F')].concat(ords.map((i) => pr3[i]()), [atCoin(2, '裏', 'P')]),
      };
    } });

  /* ================= しあげ用（ステップと同じ問題づくりから 4 問） ================= */
  const mixOrder = (r, items) => r.shuffle(items);
  T({ id: 'kiso2_kakuritsu_shiage1', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（確率の求め方・約分）', kw: KW + 'しあげ',
    gen(r) {
      const bad = null;
      const ps = r.sample(KUJI2, 2);
      return { instr: SHIAGE, grid: 2, items: mixOrder(r, [
        ballPrac(ballMk(r, 2, 1, 6, false, COL2, bad)), ballPrac(ballMk(r, 3, 1, 4, false, COL2, bad)),
        kujiPrac(ps[0][0], ps[0][1]), ballRdPrac(ballMk(r, 2, 1, 9, true, COL2, null))]) };
    } });

  T({ id: 'kiso2_kakuritsu_shiage2', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（さいころ・硬貨）', kw: KW + 'しあげ',
    gen(r) {
      const dp = r.sample(D1_SH, 2), cp = r.sample(['g', 'h'], 2);
      return { instr: SHIAGE, grid: 2, items: mixOrder(r, [d1Prac(dp[0], true), d1Prac(dp[1], true),
        Object.assign(coinItem(2, coinEvents2[cp[0]], 'P', true), { fig: coinTree(2, { sc: 0.6 }) }), Object.assign(coinItem(2, coinEvents2[cp[1]], 'P', true), { fig: coinTree(2, { sc: 0.6 }) })]) };
    } });

  T({ id: 'kiso2_kakuritsu_shiage5', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（起こらない確率・少なくとも）', kw: KW + 'しあげ',
    gen(r) {
      const ps = r.sample(PR1.filter((p) => !(p[0] === 2 && p[1] === 5)), 2), cx = r.shuffle(NOT2.slice());
      return { instr: SHIAGE, grid: 2, items: mixOrder(r, [notItem(cx[0], ps[0][0], ps[0][1], 'P'), notItem(cx[1], ps[1][0], ps[1][1], 'P'), atCoin(4, '裏', 'P'), atDice(r.pick([4, 5, 6]))]) };
    } });
})();
