/* ================================================================
   x_fuku_bunsu.js — 小学校の復習：分数の計算（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'bunsu';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 分数 ';
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const fr = (n, d) => `\\frac{${n}}{${d}}`;

  /* ---- ステップ：分母のちがう分数のたし算（通分） ---- */
  T({ id: 'fuku_bunsu_add_tsubun', unit: U, sub: SUB, level: 1, kind: 'block', name: '分母のちがう分数のたし算（通分）', kw: KW + 'たし算 通分 分母をそろえる 約分',
    gen(r) {
      /* a/b + c/d（どちらも既約の真分数，和は 1 より小さい）。type 0：分母がたがいに素，1：一方がもう一方の倍数，2：共通の約数をもつ */
      const DEN = [[[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [2, 9]], [[2, 4], [2, 6], [3, 6], [3, 9], [2, 8], [4, 8], [5, 10], [3, 12]], [[4, 6], [6, 9], [6, 8], [4, 10], [6, 10], [8, 12], [9, 12]]];
      const mk = (type) => tryUntil(() => {
        const [b, d] = r.shuffle(r.pick(DEN[type])), a = r.int(1, b - 1), c = r.int(1, d - 1), L = lcm(b, d);
        return { a, b, c, d, L, n1: (a * L) / b, n2: (c * L) / d };
      }, (z) => gcd(z.a, z.b) === 1 && gcd(z.c, z.d) === 1 && z.n1 + z.n2 < z.L);
      const sumTx = (z) => tx(F(z.n1 + z.n2, z.L));
      const red = (z) => gcd(z.n1 + z.n2, z.L) > 1;
      const line = (z) => `$${fr(z.a, z.b)}+${fr(z.c, z.d)}=${fr(z.n1, z.L)}+${fr(z.n2, z.L)}=${fr(z.n1 + z.n2, z.L)}${red(z) ? '=' + sumTx(z) : ''}$`;
      const why = (z) => `分母の ${z.b} と ${z.d} を，最小公倍数の ${z.L} にそろえる（通分）。`;
      const fill = (z) => ({ q: `$${fr(z.a, z.b)}+${fr(z.c, z.d)}=${fr('\\ana', z.L)}+${fr('\\ana', z.L)}=${fr('\\ana', z.L)}$`,
        a: seq(z.n1, z.n2, z.n1 + z.n2),
        e: `【考え方】${why(z)}分母に何をかけたかを見て，分子にも同じ数をかける。\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${fr(z.a, z.b)}+${fr(z.c, z.d)}$`, a: `$${sumTx(z)}$`,
        e: `【考え方】${why(z)}\n${line(z)}${red(z) ? '\n【注意】答えは約分して，いちばんかんたんな分数にする。' : ''}`, sp: 14, pts: 2 });
      const fills = tryUntil(() => [mk(0), mk(0)], (v) => v[0].L !== v[1].L);
      const ps = [mk(0), mk(1), mk(1), mk(2)];
      return {
        instr: head('分母のちがう分数のたし算をしましょう。', '分母がちがうときは，通分（分母を同じ数にそろえる）してから，分子どうしをたす。答えが約分できるときは約分する。', '$\\frac{1}{2}+\\frac{1}{3}=\\frac{3}{6}+\\frac{2}{6}=\\frac{5}{6}$'),
        grid: 2,
        items: fills.map(fill).concat(ps.map(prac)),
      };
    } });
})();
