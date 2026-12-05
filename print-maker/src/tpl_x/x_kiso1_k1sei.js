/* ================================================================
   x_kiso1_k1sei.js — 基礎がため 中1：正負の数（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq, par, sg } = HS;
  const U = 'kiso1', SUB = 'sei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 正負の数 ';
  const abs = Math.abs;

  /* ---- ステップ：同じ符号の 2 つの数のたし算 ---- */
  T({ id: 'kiso1_sei_add_same', unit: U, sub: SUB, level: 1, kind: 'block', name: '同じ符号の 2 つの数のたし算', kw: KW + '加法 たし算 同符号',
    gen(r) {
      const mk = (neg, lo, hi) => { const a = r.int(lo, hi), b = r.int(lo, hi); return neg ? [-a, -b] : [a, b]; };
      const why = (a) => (a < 0 ? 'どちらも $-$ の数だから，答えの符号は $-$。' : 'どちらも $+$ の数だから，答えの符号は $+$。');
      const line = (a, b) => `$${par(a)}+${par(b)}=${a < 0 ? '-' : '+'}(${abs(a)}+${abs(b)})=${sg(a + b)}$`;
      const fill = (a, b, hole) => {
        const s = a < 0 ? '-' : '+';
        return { q: `$${par(a)}+${par(b)}=${s}(${hole === 0 ? '\\ana' : abs(a)}+${hole === 1 ? '\\ana' : abs(b)})=\\ana$`,
          a: seq(hole === 0 ? abs(a) : abs(b), sg(a + b)),
          e: `【考え方】${why(a)}符号をのぞいた数（絶対値）をたす。\n${line(a, b)}`, sp: 2, pts: 2 };
      };
      const prac = (a, b) => ({ q: `$${par(a)}+${par(b)}$`, a: `$${sg(a + b)}$`, e: `【考え方】${why(a)}\n${line(a, b)}`, sp: 6, pts: 2 });
      const [a1, b1] = mk(true, 2, 6), [a2, b2] = mk(false, 2, 6);
      const ps = [mk(true, 2, 9), mk(false, 2, 9), mk(true, 6, 15), mk(true, 11, 25)];
      return {
        instr: head('同じ符号の 2 つの数のたし算をしましょう。', '同じ符号の数のたし算は，符号をのぞいた数（絶対値）をたして，同じ符号をつける。', '$(-3)+(-5)=-(3+5)=-8$'),
        grid: 2,
        items: [fill(a1, b1, 1), fill(a2, b2, 0)].concat(ps.map(([a, b]) => prac(a, b))),
      };
    } });

  /* ---- ステップ：ちがう符号の 2 つの数のたし算 ---- */
  T({ id: 'kiso1_sei_add_diff', unit: U, sub: SUB, level: 1, kind: 'block', name: 'ちがう符号の 2 つの数のたし算', kw: KW + '加法 たし算 異符号',
    gen(r) {
      /* 絶対値がちがう，符号がちがう 2 数。negBig：絶対値の大きいほうが負 */
      const mk = (negBig, lo, hi) => {
        const [s, l] = tryUntil(() => [r.int(lo, hi), r.int(lo, hi)].sort((x, y) => x - y), (z) => z[0] !== z[1]);
        const big = negBig ? -l : l, small = negBig ? s : -s;
        return r.chance(0.5) ? [big, small] : [small, big];
      };
      const bigOf = (a, b) => (abs(a) > abs(b) ? a : b), smallOf = (a, b) => (abs(a) > abs(b) ? b : a);
      const why = (a, b) => `絶対値は ${abs(a)} と ${abs(b)}。大きいのは ${abs(bigOf(a, b))} のほうだから，答えの符号は $${bigOf(a, b) < 0 ? '-' : '+'}$。`;
      const line = (a, b) => `$${par(a)}+${par(b)}=${bigOf(a, b) < 0 ? '-' : '+'}(${abs(bigOf(a, b))}-${abs(smallOf(a, b))})=${sg(a + b)}$`;
      const fill = (a, b, hole) => {
        const B = bigOf(a, b), S = smallOf(a, b), s = B < 0 ? '-' : '+';
        return { q: `$${par(a)}+${par(b)}=${s}(${hole === 0 ? '\\ana' : abs(B)}-${hole === 1 ? '\\ana' : abs(S)})=\\ana$`,
          a: seq(hole === 0 ? abs(B) : abs(S), sg(a + b)),
          e: `【考え方】${why(a, b)}絶対値の大きいほうから小さいほうをひく。\n${line(a, b)}`, sp: 2, pts: 2 };
      };
      const prac = (a, b) => ({ q: `$${par(a)}+${par(b)}$`, a: `$${sg(a + b)}$`, e: `【考え方】${why(a, b)}\n${line(a, b)}`, sp: 6, pts: 2 });
      const f1 = mk(true, 2, 8), f2 = mk(false, 2, 8);
      const ps = [mk(true, 2, 9), mk(false, 2, 9), mk(true, 5, 15), mk(false, 8, 20)];
      return {
        instr: head('ちがう符号の 2 つの数のたし算をしましょう。', 'ちがう符号の数のたし算は，絶対値の大きいほうから小さいほうをひいて，絶対値の大きいほうの符号をつける。', '$(-7)+(+3)=-(7-3)=-4$　　$(-2)+(+6)=+(6-2)=+4$'),
        grid: 2,
        items: [fill(f1[0], f1[1], 1), fill(f2[0], f2[1], 0)].concat(ps.map(([a, b]) => prac(a, b))),
      };
    } });

  /* ---- ステップ：ひき算をたし算になおす ---- */
  T({ id: 'kiso1_sei_sub', unit: U, sub: SUB, level: 1, kind: 'block', name: 'ひき算（たし算になおして計算する）', kw: KW + '減法 ひき算 符号を変える',
    gen(r) {
      /* a − b（b の符号は neg で決める）。答えが 0 にならない組 */
      const mk = (negB, lo, hi) => tryUntil(() => [r.int(lo, hi) * r.sign(), r.int(lo, hi) * (negB ? -1 : 1)], (z) => z[0] - z[1] !== 0 && abs(z[0]) !== abs(z[1]));
      const chg = (b) => `$${par(b)}$ をひく → $${par(-b)}$ をたす。`;
      const line = (a, b) => `$${par(a)}-${par(b)}=${par(a)}+${par(-b)}=${sg(a - b)}$`;
      const fill = (a, b) => ({ q: `$${par(a)}-${par(b)}=${par(a)}+(\\ana)=\\ana$`, a: seq(sg(-b), sg(a - b)),
        e: `【考え方】ひく数の符号を変えて，たし算になおす。${chg(b)}\n${line(a, b)}`, sp: 2, pts: 2 });
      const prac = (a, b) => ({ q: `$${par(a)}-${par(b)}$`, a: `$${sg(a - b)}$`, e: `【考え方】${chg(b)}\n${line(a, b)}`, sp: 6, pts: 2 });
      const f1 = mk(false, 2, 8), f2 = mk(true, 2, 8);
      const ps = [mk(false, 2, 9), mk(true, 2, 9), mk(false, 5, 15), mk(true, 5, 15)];
      return {
        instr: head('ひき算をしましょう。', 'ひき算は，ひく数の符号を変えて，たし算になおす。', '$(+3)-(+5)=(+3)+(-5)=-2$　　$(-4)-(-6)=(-4)+(+6)=+2$'),
        grid: 2,
        items: [fill(f1[0], f1[1]), fill(f2[0], f2[1])].concat(ps.map(([a, b]) => prac(a, b))),
      };
    } });
})();
