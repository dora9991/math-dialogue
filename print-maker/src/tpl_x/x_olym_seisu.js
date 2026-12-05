/* ================================================================
   x_olym_seisu.js — 数学オリンピックに挑戦：整数（補習・得意な人向け）
   すべてオリジナル（数学オリンピック予選などによく出る「考え方の型」を参考にした自作）。
   答えは gen の中で全数調べなど別の方法で検算する。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'seisu';
  const I = '次の問いに答えなさい。';
  const KW = '数学オリンピック 難問 挑戦 整数 ';

  /* ---- 1×2×…×n の末尾に並ぶ 0 の個数（素因数 5 の個数） ---- */
  T({ id: 'olym_seisu_fact_zeros', unit: U, sub: SUB, level: 2, name: '1 から n までの積の末尾に並ぶ 0 の個数', kw: KW + '階乗 末尾の 0 素因数 5 の個数',
    instr: I, grid: 1, sp: 42, pts: 10,
    gen(r) {
      const n = r.pick([30, 40, 50, 60, 70, 75, 80, 90, 100, 120, 125, 130, 150, 200, 250, 300]);
      const c5 = Math.floor(n / 5), c25 = Math.floor(n / 25), c125 = Math.floor(n / 125), ans = c5 + c25 + c125;
      /* 検算：1〜n のそれぞれが 5 で何回わり切れるかを数える */
      let chk = 0; for (let k = 1; k <= n; k++) { let m = k; while (m % 5 === 0) { m /= 5; chk++; } }
      chkEq(chk, ans, 'fact zeros');
      const rem = (d) => (n % d === 0 ? '' : ` あまり ${n % d}`);
      const l125 = c125 ? `\n125（$=5\\times 5\\times 5$）の倍数は，さらにもう 1 個 5 をもつ。$${n}\\div 125=${c125}$${rem(125)} より ${c125} 個` : '';
      return { q: `1 から ${n} までの整数をすべてかけた数 $1\\times 2\\times 3\\times\\cdots\\times ${n}$ は，一の位から 0 が何個つづけて並びますか。`,
        a: `${ans} 個`,
        e: `【考え方】末尾の 0 の個数は，10（$=2\\times 5$）で何回わり切れるかで決まる。素因数 2 は 5 よりたくさんあるから，素因数 5 の個数を数えればよい。\n5 の倍数は $${n}\\div 5=${c5}$${rem(5)} より ${c5} 個\n25（$=5\\times 5$）の倍数は，5 をもう 1 個もつ。$${n}\\div 25=${c25}$${rem(25)} より ${c25} 個${l125}\nよって，素因数 5 は全部で $${c5}+${c25}${c125 ? '+' + c125 : ''}=${ans}$（個）だから，0 は ${ans} 個並ぶ。` };
    } });

  /* ---- ab+a+b=N（両辺に 1 をたして因数分解） ---- */
  T({ id: 'olym_seisu_ab_sum', unit: U, sub: SUB, level: 3, name: 'ab+a+b=N をみたす正の整数の組（1 をたして積の形にする）', kw: KW + '不定方程式 因数分解 積の形 約数 中3',
    instr: I, grid: 1, sp: 42, pts: 10,
    gen(r) {
      const pairsOf = (M) => { const ps = []; for (let d = 2; d * d <= M; d++) if (M % d === 0) ps.push([d, M / d]); return ps; };
      const M = tryUntil(() => r.int(20, 130), (m) => { const k = pairsOf(m).length; return k >= 2 && k <= 4; });
      const N = M - 1, ps = pairsOf(M), sol = ps.map(([x, y]) => [x - 1, y - 1]);
      /* 検算：全数調べ */
      const bf = []; for (let a = 1; a <= N; a++) for (let b = a; b <= N; b++) if (a * b + a + b === N) bf.push([a, b]);
      chkSame(bf, sol, 'ab+a+b');
      const list = (xs) => xs.map(([x, y]) => `(${x},\\ ${y})`).join('，');
      return { q: `$ab+a+b=${N}$ をみたす正の整数 $a$，$b$ の組 $(a,\\ b)$ を，$a\\leqq b$ のものについてすべて求めなさい。`,
        a: `$(a,\\ b)=${list(sol)}$`,
        e: `【考え方】両辺に 1 をたすと，左辺が積の形（因数分解した形）になる。\n$ab+a+b+1=(a+1)(b+1)$ だから，$(a+1)(b+1)=${M}$\n$a$，$b$ は正の整数だから $a+1$，$b+1$ は 2 以上の整数で，$a+1\\leqq b+1$\n${M} を 2 以上の 2 つの整数の積で表すと $(a+1,\\ b+1)=${list(ps)}$\nそれぞれから 1 をひいて $(a,\\ b)=${list(sol)}$` };
    } });
})();
