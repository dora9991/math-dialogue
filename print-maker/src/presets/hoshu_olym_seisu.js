/* ================================================================
   数学オリンピックに挑戦：整数 — 補習プリント（得意な人向け）
   1 枚 ＝ 3〜4 問（考えたあとを書く場所を広くとる）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'seisu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・整数' }, o));
  const I = '次の問いに答えなさい。';
  const S = (id, sp) => [id, { sp }];

  P(1, { name: '整数 ①　くり返し・あまり・位の数', title: '整数 ①',
    memo: '累乗の一の位（周期），各位の数の和が決まった最小の数，あまりの条件，99・72 の倍数の見分け方。',
    blocks: [{ instr: I, grid: 1, items: [S('olym_seisu_pow_last', 36), S('olym_seisu_digit_min', 36), S('olym_seisu_rem', 36), S('olym_seisu_mult_9_11', 36)] }] });

  P(2, { name: '整数 ②　素因数に目をつける', title: '整数 ②',
    memo: '末尾の 0 の個数，最大公約数と最小公倍数，約分できない分数，約数の個数が決まった最小の数。',
    blocks: [{ instr: I, grid: 1, items: [S('olym_seisu_fact_zeros', 36), S('olym_seisu_gcd_lcm', 36), S('olym_seisu_coprime_frac', 36), S('olym_seisu_div_min', 36)] }] });

  P(3, { name: '整数 ③　積の形にする', title: '整数 ③',
    memo: '約数の総和（積の形），ab+a+b=N，x²−y²=N，1/x+1/y=1/n（どれも積の形にして約数の組を調べる）。',
    blocks: [{ instr: I, grid: 1, items: ['olym_seisu_div_sum', 'olym_seisu_ab_sum', 'olym_seisu_sq_diff', 'olym_seisu_unit_frac'] }] });

  P(4, { name: '整数 ④　素数と連続する整数', title: '整数 ④',
    memo: '2 だけが偶数の素数，連続する整数の積の倍数，連続する整数の和で表す方法，pqr=k(p+q+r)。',
    blocks: [{ instr: I, grid: 1, items: [S('olym_seisu_prime_two', 36), S('olym_seisu_always_div', 36), S('olym_seisu_consec_sum', 36), S('olym_seisu_prime_pqr', 36)] }] });
})();
