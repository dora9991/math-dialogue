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

  /* ================================================================
     ここから追加分。どれも gen の中で全数調べ（またはそれに近い別の計算）をして，
     解説で使う考え方の答えと照らし合わせる。
     ================================================================ */
  const isPr = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const facOf = (n) => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } f.push([p, e]); } if (m > 1) f.push([m, 1]); return f; };
  const pwTx = (p, e) => (e === 1 ? `${p}` : `${p}^{${e}}`);
  const facTx = (f) => f.map(([p, e]) => pwTx(p, e)).join('\\times ');
  const nDiv = (n) => { let c = 0; for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2; return c; };
  const digs = (n) => String(n).split('').map(Number);
  const dsum = (n) => digs(n).reduce((s, x) => s + x, 0);
  const JN = (xs) => xs.join('，');
  const tupTx = (xs) => xs.map((t) => `(${t.join(',\\ ')})`).join('，');
  const sgn = (v) => (v > 0 ? `+${v}` : v < 0 ? `${v}` : '');
  const retry = () => { throw new Error('retry'); };

  /* ---- 累乗の一の位・下 2 けた（くり返しの周期） ---- */
  T({ id: 'olym_seisu_pow_last', unit: U, sub: SUB, level: 2, name: '累乗の一の位・下 2 けた（くり返しの周期を見つける）', kw: KW + '累乗 一の位 下2けた 周期 くり返し 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const two = r.chance(0.4), md = two ? 100 : 10, what = two ? '下 2 けた' : '一の位';
      const t = two ? r.pick([7, 43, 57, 93, 49, 51, 99]) : r.pick([2, 3, 4, 7, 8, 9]);
      const b = r.chance(0.5) ? t : md * r.int(1, 9) + t, n = r.int(30, 2030);
      const cyc = []; let v = t;
      do { cyc.push(v); v = (v * t) % md; } while (v !== t);
      const per = cyc.length, qu = Math.floor(n / per), rem = n % per, ans = cyc[(rem === 0 ? per : rem) - 1];
      /* 検算：b を n 回かけながら，下のけただけを残していく */
      let chk = 1; for (let k = 0; k < n; k++) chk = (chk * b) % md;
      chkEq(chk, ans, 'pow last');
      const sh = (x) => (two ? String(x).padStart(2, '0') : String(x));
      const prod = cyc.slice(0, per - 1).map((x) => `$${x}\\times ${t}=${x * t}$`).join('，');
      const l2 = b !== t ? `\n${b} の${what}は ${sh(t)} だから，${t} を次々にかけたときの${what}を調べればよい。` : '';
      const l4 = rem ? `$${n}\\div ${per}=${qu}$ あまり ${rem} だから，${n} 個かけた数の${what}は，くり返しの ${rem} 番目と同じ`
        : `$${n}\\div ${per}=${qu}$ でわり切れるから，${n} 個かけた数の${what}は，くり返しの最後（${per} 番目）と同じ`;
      return { q: two ? `$${b}^{${n}}$（${b} を ${n} 個かけた数）の下 2 けたを求めなさい。ただし，下 2 けたとは十の位と一の位の数字の並びのことで，たとえば 2307 の下 2 けたは 07 です。`
        : `$${b}^{${n}}$（${b} を ${n} 個かけた数）の一の位の数を求めなさい。`,
        a: sh(ans),
        e: `【考え方】積の${what}は，かけ合わせる数の${what}だけで決まる。${b} を次々にかけていくと，${what}は同じ並びをくり返す。${l2}\n${prod} より，${b} を 1 個，2 個，3 個，… かけた数の${what}は ${cyc.map(sh).join('，')}，${sh(cyc[0])}，… と ${per} 個ずつくり返す。\n${l4}\nよって，$${b}^{${n}}$ の${what}は ${sh(ans)}` };
    } });

  /* ---- 約数の個数と約数の総和 ---- */
  T({ id: 'olym_seisu_div_sum', unit: U, sub: SUB, level: 2, name: '約数の個数と約数の総和（素因数分解を使う）', kw: KW + '約数 約数の個数 約数の和 総和 素因数分解 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const { ps, es, N } = tryUntil(() => {
        const ps = r.pick([[2, 3], [2, 3], [2, 5], [2, 7], [3, 5], [3, 7], [2, 11], [2, 13], [2, 3, 5], [2, 3, 7]]);
        const es = ps.map((p) => r.int(1, p === 2 ? 4 : (p === 3 ? 3 : 2)));
        return { ps, es, N: ps.reduce((s, p, i) => s * p ** es[i], 1) };
      }, (o) => o.N >= 40 && o.N <= 1000 && o.es.reduce((s, e) => s * (e + 1), 1) >= 8);
      const pw = ps.map((p, i) => Array.from({ length: es[i] + 1 }, (_, k) => p ** k));
      const sums = pw.map((xs) => xs.reduce((s, x) => s + x, 0));
      const cnt = es.reduce((s, e) => s * (e + 1), 1), sum = sums.reduce((s, x) => s * x, 1);
      /* 検算：1 から N までを全部調べる */
      let bc = 0, bs = 0; for (let d = 1; d <= N; d++) if (N % d === 0) { bc++; bs += d; }
      chkEq(bc, cnt, 'div count'); chkEq(bs, sum, 'div sum');
      return { q: `${N} の約数は何個ありますか。また，${N} の約数をすべてたすと，和はいくつになりますか。`,
        a: `${cnt} 個，和は ${sum}`,
        e: `【考え方】素因数分解すると，約数は「それぞれの素数の部分」を 1 つずつ選んでかけた数として，もれなく重なりなく表せる。\n$${N}=${facTx(ps.map((p, i) => [p, es[i]]))}$\n${N} の約数は，${pw.map((xs) => JN(xs) + ' のどれか').join('と ')}をかけた数だから，個数は $${es.map((e) => e + 1).join('\\times ')}=${cnt}$（個）\n約数の和は，$${pw.map((xs) => '(' + xs.join('+') + ')').join('\\times ')}$ を分配法則で展開した式と同じ（展開した 1 つ 1 つの項が約数になる）\n$=${sums.join('\\times ')}=${sum}$\nよって，約数は ${cnt} 個，その和は ${sum}` };
    } });

  /* ---- 各位の数の和が決まった数のうち最小のもの ---- */
  T({ id: 'olym_seisu_digit_min', unit: U, sub: SUB, level: 2, name: '各位の数の和が決まった数のうち最小のもの', kw: KW + '各位の数の和 最小 けた数 数字 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      if (r.chance(0.5)) {
        const S = r.int(19, 44), k = Math.ceil(S / 9), lead = S - 9 * (k - 1);
        const ans = Number(String(lead) + '9'.repeat(k - 1));
        /* 検算：1 から順に調べる */
        let bf = 0; for (let n = 1; n < 100000; n++) if (dsum(n) === S) { bf = n; break; }
        chkEq(bf, ans, 'digit min');
        return { q: `各位の数の和が ${S} になる正の整数のうち，最も小さいものを求めなさい。`,
          a: `${ans}`,
          e: `【考え方】けた数が少ないほど小さい数になる。けた数を少なくするには，各位にできるだけ大きい数字（9）を使う。\n各位の数字は 9 以下だから，${k - 1} けた以下の数の各位の数の和は $9\\times ${k - 1}=${9 * (k - 1)}$ 以下で，${S} にならない。よって ${k} けた以上必要。\n${k} けたの数では，最上位以外の ${k - 1} けたの和は最大で ${9 * (k - 1)} だから，最上位の数字は $${S}-${9 * (k - 1)}=${lead}$ 以上\n最上位を ${lead} にすると，残りの ${k - 1} けたはすべて 9 になる\nよって，最も小さいものは ${ans}` };
      }
      const S = r.int(18, 35), top = [9, 8, 7, 6, 5];
      const M = (j) => top.slice(0, j).reduce((s, x) => s + x, 0);
      let k = 1; while (M(k) < S) k++;
      const lead = S - M(k - 1), rest = top.slice(0, k - 1);
      const ans = Number(String(lead) + rest.slice().reverse().join(''));
      /* 検算：1 から順に調べる（数字がすべてちがう・和が S） */
      let bf = 0;
      for (let n = 1; n < 100000; n++) { const d = digs(n); if (new Set(d).size === d.length && dsum(n) === S) { bf = n; break; } }
      chkEq(bf, ans, 'digit min distinct');
      return { q: `各位の数字がすべてちがい，各位の数の和が ${S} になる正の整数のうち，最も小さいものを求めなさい。`,
        a: `${ans}`,
        e: `【考え方】けた数をできるだけ少なくし，そのうえで上の位ほど小さい数字にする。\nちがう数字を ${k - 1} 個使うと，和は最大でも $${rest.join('+')}=${M(k - 1)}$ だから，${k - 1} けた以下では和が ${S} にならない。よって ${k} けた以上必要。\n${k} けたの数では，最上位以外の ${k - 1} けたの和は最大で ${M(k - 1)} だから，最上位の数字は $${S}-${M(k - 1)}=${lead}$ 以上\n最上位を ${lead} にすると，残りの ${k - 1} けたは ${JN(rest)} に決まる（どれも ${lead} とちがう）\nこれを小さい順に並べて，最も小さいものは ${ans}` };
    } });

  /* ---- わったあまりの条件が 2 つ・3 つある 3 けたの数 ---- */
  T({ id: 'olym_seisu_rem', unit: U, sub: SUB, level: 3, name: 'わったあまりの条件が 2 つ・3 つある 3 けたの数（最小のものと個数）', kw: KW + 'あまり 余り 公倍数 最小公倍数 条件 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const lcmA = (xs) => xs.reduce((s, x) => s / gcd2(s, x) * x, 1);
      const typ = r.pick(['same', 'short', 'crt', 'crt']);
      let ms, rs, c = 0;
      if (typ === 'crt') {
        ms = r.pick([[5, 7], [7, 9], [8, 9], [5, 9], [4, 9], [7, 8], [5, 8], [4, 7], [3, 5, 7], [3, 4, 5], [3, 4, 7], [3, 5, 8], [4, 5, 7], [4, 5, 9], [3, 7, 8]]);
        rs = tryUntil(() => ms.map((m) => r.int(1, m - 1)), (x) => !x.every((v) => v === x[0]) && !x.every((v, i) => ms[i] - v === ms[0] - x[0]));
      } else {
        ms = r.pick([[6, 8], [6, 9], [8, 12], [4, 10], [4, 6, 9], [3, 4, 5], [4, 5, 6], [3, 5, 6], [6, 8, 9], [4, 6, 10], [5, 6, 8]]);
        c = r.int(1, Math.min(...ms) - 1);
        rs = ms.map((m) => (typ === 'same' ? c : m - c));
      }
      const L = lcmA(ms);
      const seqTo = (st, step, until) => { const xs = []; for (let x = st; x <= until; x += step) xs.push(x); return xs; };
      const show3 = (xs, step) => { const ys = xs.slice(); while (ys.length < 3) ys.push(ys[ys.length - 1] + step); return JN(ys) + '，…'; };
      let x0; const head = [];
      if (typ === 'same') {
        x0 = c;
        head.push(`【考え方】どの数でわってもあまりが ${c} だから，${c} をひくとどの数でもわり切れる。`,
          `求める数から ${c} をひいた数は ${JN(ms)} の公倍数，つまり最小公倍数 ${L} の倍数`);
      } else if (typ === 'short') {
        x0 = L - c;
        head.push(`【考え方】どの数でわっても，あまりはわる数より ${c} 小さい（あと ${c} あればわり切れる）。だから ${c} をたすと，どの数でもわり切れる。`,
          `求める数に ${c} をたした数は ${JN(ms)} の公倍数，つまり最小公倍数 ${L} の倍数`);
      } else {
        const ord = ms.map((m, i) => [m, rs[i]]).sort((p, q) => q[0] - p[0]);
        const [[m1, r1], [m2, r2]] = ord;
        const s1 = []; let x = r1; for (;;) { s1.push(x); if (x % m2 === r2) break; x += m1; }
        head.push('【考え方】条件をすべてみたす最も小さい数を，わる数の大きい条件から順にさがす。1 つ見つかれば，あとはわる数の最小公倍数ずつ大きくなる。',
          `${m1} でわると ${r1} あまる数 ${show3(s1, m1)} のうち，${m2} でわると ${r2} あまる最小の数は ${x}`);
        if (ord.length === 3) {
          const [m3, r3] = ord[2], s2 = []; let y = x;
          for (;;) { s2.push(y); if (y % m3 === r3) break; y += m1 * m2; }
          head.push(`この 2 つの条件をみたす数は ${x} に ${m1 * m2}（${m2} と ${m1} の最小公倍数）ずつたした数 ${show3(s2, m1 * m2)} で，このうち ${m3} でわると ${r3} あまる最小の数は ${y}`);
          x = y;
        }
        x0 = x;
      }
      const xmin = x0 + L * Math.max(0, Math.ceil((100 - x0) / L)), xmax = x0 + L * Math.floor((999 - x0) / L), cnt = (xmax - xmin) / L + 1;
      /* 検算：3 けたの数を全部調べる */
      const bf = []; for (let y = 100; y <= 999; y++) if (ms.every((m, i) => y % m === rs[i])) bf.push(y);
      chkEq(bf[0], xmin, 'rem min'); chkEq(bf[bf.length - 1], xmax, 'rem max'); chkEq(bf.length, cnt, 'rem count');
      chkOk(cnt >= 2, 'rem cnt');
      if (typ === 'same') head.push(`よって求める数は，${L} の倍数に ${c} をたした数：${JN(seqTo(L + c, L, xmin))}，…`);
      else if (typ === 'short') head.push(`よって求める数は，${L} の倍数から ${c} をひいた数：${JN(seqTo(L - c, L, xmin))}，…`);
      else head.push(`よって，条件をすべてみたす数は ${x0} に ${L}（${JN(ms)} の最小公倍数）ずつたした数：${JN(seqTo(x0, L, xmin))}，…`);
      const cond = typ === 'same' ? `${ms.map((m) => `${m} でわっても`).join('，')} ${c} あまる` : `${ms.map((m, i) => `${m} でわると ${rs[i]} あま`).join('り，')}る`;
      return { q: `${cond} 3 けたの整数のうち，最も小さいものを求めなさい。また，このような 3 けたの整数は全部で何個ありますか。`,
        a: `最も小さいもの ${xmin}，全部で ${cnt} 個`,
        e: head.concat([`3 けたで最も小さいのは ${xmin}，最も大きいのは ${xmax}（あと ${L} 大きい ${xmax + L} は 4 けた）`,
          `3 けたのものは ${xmin} から ${L} ずつ大きくなって ${xmax} までだから，$(${xmax}-${xmin})\\div ${L}+1=${cnt}$（個）`,
          `よって，最も小さいものは ${xmin}，全部で ${cnt} 個`]).join('\n') };
    } });

  /* ---- 最大公約数と最小公倍数から 2 つの数を求める ---- */
  T({ id: 'olym_seisu_gcd_lcm', unit: U, sub: SUB, level: 3, name: '最大公約数と最小公倍数から 2 つの数を求める', kw: KW + '最大公約数 最小公倍数 公約数 素因数分解 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const { G, K } = tryUntil(() => ({ G: r.int(2, 15), K: r.pick([6, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30, 36, 40, 42, 45]) }), (o) => o.G * o.K <= 600);
      const L = G * K;
      const prs = []; for (let a = 1; a * a < K; a++) if (K % a === 0) prs.push([a, K / a]);
      const good = prs.filter(([a, b]) => gcd2(a, b) === 1), bad = prs.filter(([a, b]) => gcd2(a, b) > 1);
      const sol = good.map(([a, b]) => [G * a, G * b]);
      /* 検算：全数調べ */
      const bf = []; for (let A = 1; A <= L; A++) for (let B = A + 1; B <= L; B++) { const g = gcd2(A, B); if (g === G && A * B / g === L) bf.push([A, B]); }
      chkSame(bf, sol, 'gcd lcm');
      const l4 = bad.length ? `このうち $${tupTx(bad)}$ は $a$ と $b$ が 1 以外の公約数をもつので，最大公約数が ${G} にならず不適` : `どの組も，$a$ と $b$ は 1 以外の公約数をもたない`;
      return { q: `最大公約数が ${G}，最小公倍数が ${L} である 2 つの正の整数 $A$，$B$（$A<B$）の組 $(A,\\ B)$ をすべて求めなさい。`,
        a: `$(A,\\ B)=${tupTx(sol)}$`,
        e: `【考え方】最大公約数が ${G} だから，$A=${G}\\times a$，$B=${G}\\times b$（$a<b$ で，$a$ と $b$ は 1 以外に公約数をもたない）と表せる。このとき最小公倍数は $${G}\\times a\\times b$ になる。\n$${G}\\times a\\times b=${L}$ より $a\\times b=${K}$\n$a\\times b=${K}$，$a<b$ となる組は $(a,\\ b)=${tupTx(prs)}$\n${l4}\nよって $(a,\\ b)=${tupTx(good)}$ で，$(A,\\ B)=${tupTx(sol)}$` };
    } });

  /* ---- 分母が N の既約分数の個数と和 ---- */
  T({ id: 'olym_seisu_coprime_frac', unit: U, sub: SUB, level: 3, name: '分母が N の約分できない分数の個数と和', kw: KW + '既約分数 約分 個数 和 倍数の個数 組にする 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const N = tryUntil(() => { const [p, q] = r.pick([[2, 3], [2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [2, 11], [2, 13]]); return p ** r.int(1, 5) * q ** r.int(1, 3); },
        (n) => n >= 20 && n <= 150);
      const f = facOf(N), p = f[0][0], q = f[1][0];
      const np = N / p, nq = N / q, npq = N / (p * q), red = np + nq - npq, cnt = N - red;
      /* 検算：分子を 1 から N−1 まで全部調べる */
      let bc = 0, bs = 0; for (let k = 1; k < N; k++) if (gcd2(k, N) === 1) { bc++; bs += k; }
      chkEq(bc, cnt, 'coprime count'); chkEq(F(bs, N), F(cnt, 2), 'coprime sum');
      chkOk(cnt % 2 === 0, 'even');
      return { q: `分母が ${N} の分数 $\\frac{1}{${N}}，\\frac{2}{${N}}，\\frac{3}{${N}}，\\cdots，\\frac{${N - 1}}{${N}}$ のうち，約分できないものは何個ありますか。また，約分できないものをすべてたすと，和はいくつになりますか。`,
        a: `${cnt} 個，和は ${cnt / 2}`,
        e: `【考え方】分子と ${N} との公約数が 1 だけのとき約分できない。約分できるものの個数を全体からひいて数える。\n$${N}=${facTx(f)}$ だから，分子が ${p} の倍数か ${q} の倍数なら約分でき，どちらでもなければ約分できない\n分子を 1 から ${N} まで考える（${N} 自身は ${p} の倍数なので，数えた結果は変わらない）。${p} の倍数は ${np} 個，${q} の倍数は ${nq} 個，両方の倍数（${p * q} の倍数）は ${npq} 個\n${p} か ${q} の倍数は $${np}+${nq}-${npq}=${red}$（個）だから，約分できないものは $${N}-${red}=${cnt}$（個）\n$\\frac{k}{${N}}$ が約分できなければ $\\frac{${N}-k}{${N}}$ も約分できない（$k$ が ${p} の倍数でも ${q} の倍数でもなければ，$${N}-k$ もそう）。この 2 つの和は 1\n${cnt} 個は 2 つずつ ${cnt / 2} 組に分けられ，どの組も和が 1 だから，和は ${cnt / 2}\nよって，${cnt} 個，和は ${cnt / 2}` };
    } });

  /* ---- 9・11・8 の倍数の見分け方（□，△ に入る数字） ---- */
  T({ id: 'olym_seisu_mult_9_11', unit: U, sub: SUB, level: 3, name: '倍数の見分け方で □，△ に入る数字を決める（99 の倍数・72 の倍数）', kw: KW + '倍数の見分け方 9の倍数 11の倍数 8の倍数 99 72 数字 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const show = (ds, i, j) => ds.map((d, k) => (k === i ? '□' : k === j ? '△' : String(d))).join('');
      if (r.chance(0.55)) {
        /* 99 の倍数：9 の倍数（各位の和）と 11 の倍数（1 つおきの和の差） */
        const o = tryUntil(() => {
          const D = r.pick([5, 6]);
          const X = 99 * r.int(Math.ceil(10 ** (D - 1) / 99), Math.floor((10 ** D - 1) / 99)), ds = digs(X);
          const i = r.int(1, D - 1), j = r.int(1, D - 1);
          if ((i - j) % 2 === 0) retry();
          const par = (k) => (D - 1 - k) % 2;
          let Ks = 0, Dq = 0, Dt = 0;
          ds.forEach((d, k) => { if (k === i || k === j) return; Ks += d; if (par(k) === par(i)) Dq += d; else Dt += d; });
          const c = Dq - Dt;
          const sC = []; for (let s = 0; s <= 18; s++) if ((s + Ks) % 9 === 0) sC.push(s);
          const dC = []; for (let d = -9; d <= 9; d++) if (((d + c) % 11 + 11) % 11 === 0) dC.push(d);
          const cm = []; sC.forEach((s) => dC.forEach((d) => { if ((s - d) % 2 === 0) cm.push({ s, d, x: (s + d) / 2, y: (s - d) / 2 }); }));
          const ok = cm.filter((z) => z.x >= 0 && z.x <= 9 && z.y >= 0 && z.y <= 9);
          const bf = []; for (let a = 0; a <= 9; a++) for (let b = 0; b <= 9; b++) { const e = ds.slice(); e[i] = a; e[j] = b; if (Number(e.join('')) % 99 === 0) bf.push([a, b]); }
          return { D, ds, i, j, Ks, Dq, Dt, c, sC, dC, cm, ok, bf };
        }, (o) => o.ok.length === 1 && o.cm.length <= 2 && o.bf.length === 1);
        const { D, ds, i, j, Ks, Dq, Dt, c, sC, dC, cm, ok, bf } = o, z = ok[0];
        /* 検算：□，△ に 0〜9 を全部入れて 99 でわり切れるものと一致 */
        chkSame(bf, [[z.x, z.y]], '99 digits');
        const w = cm.filter((y) => y !== z)[0];
        const l6 = w ? `これに合うのは（$\\square+\\triangle=${w.s}$，$\\square-\\triangle=${w.d}$）と（$\\square+\\triangle=${z.s}$，$\\square-\\triangle=${z.d}$）で，前者は $\\square=${w.x}$，$\\triangle=${w.y}$ となり 0 から 9 までの数字にならない`
          : `これに合うのは $\\square+\\triangle=${z.s}$，$\\square-\\triangle=${z.d}$ だけ`;
        const half = z.d === 0 ? `${z.s}\\div 2` : `(${z.s}${sgn(z.d)})\\div 2`;
        return { q: `${D} けたの整数 ${show(ds, i, j)} が 99 の倍数になるとき，□，△ にあてはまる数字を求めなさい。ただし，□，△ には 0 から 9 までの数字が 1 つずつ入ります（同じ数字でもかまいません）。`,
          a: `$\\square=${z.x}$，$\\triangle=${z.y}$`,
          e: `【考え方】$99=9\\times 11$ だから，9 の倍数であり，11 の倍数でもあればよい。\n9 の倍数になるのは，各位の数の和 $\\square+\\triangle+${Ks}$ が 9 の倍数のとき。$\\square+\\triangle$ は 0 以上 18 以下だから，$\\square+\\triangle=${sC.join('$ または $')}$\n11 の倍数になるのは，一の位から 1 つおきにとった位の数の和と，残りの位の数の和の差が 11 の倍数（0 もふくむ）のとき\n□ をふくむほうの和は $\\square${Dq ? '+' + Dq : ''}$，△ をふくむほうの和は $\\triangle${Dt ? '+' + Dt : ''}$ で，その差 $\\square-\\triangle${sgn(c)}$ が 11 の倍数。$\\square-\\triangle$ は $-9$ 以上 9 以下だから，$\\square-\\triangle=${dC.join('$ または $')}$\n$\\square+\\triangle$ と $\\square-\\triangle$ をたすと $2\\times\\square$ で偶数だから，この 2 つは偶数どうしか奇数どうし。${l6}\nよって $\\square=${half}=${z.x}$，$\\triangle=${z.s}-${z.x}=${z.y}$` };
      }
      /* 72 の倍数：8 の倍数（下 3 けた）と 9 の倍数（各位の和） */
      const o = tryUntil(() => {
        const X = 72 * r.int(139, 1388), ds = digs(X), j = r.pick([3, 4]);
        if (ds[2] === 0) retry();
        const Ts = []; for (let b = 0; b <= 9; b++) { const e = ds.slice(); e[j] = b; if (Number(e.slice(2).join('')) % 8 === 0) Ts.push(b); }
        const bf = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) { const e = ds.slice(); e[0] = a; e[j] = b; if (Number(e.join('')) % 72 === 0) bf.push([a, b]); }
        return { ds, j, Ts, bf };
      }, (o) => o.bf.length >= 1 && o.bf.length <= 2);
      const { ds, j, Ts, bf } = o;
      const Ks = ds.reduce((s, d, k) => (k === 0 || k === j ? s : s + d), 0);
      const sol = Ts.map((b) => [9 - ((Ks + b) % 9), b]);
      /* 検算：□，△ に全部入れて 72 でわり切れるものと一致 */
      chkSame(bf.slice().sort((p, q) => p[1] - q[1]), sol, '72 digits');
      const l3 = (b) => { const e = ds.slice(); e[j] = b; return Number(e.slice(2).join('')); };
      return { q: `5 けたの整数 ${show(ds, 0, j)} が 72 の倍数になるとき，□，△ にあてはまる数字の組（□，△）をすべて求めなさい。ただし，□ は 1 から 9 まで，△ は 0 から 9 までの数字です。`,
        a: `$(\\square,\\ \\triangle)=${tupTx(sol)}$`,
        e: [`【考え方】$72=8\\times 9$ だから，8 の倍数であり，9 の倍数でもあればよい。`,
          `1000 は 8 の倍数だから，下 3 けた ${show(ds, -1, j).slice(2)} が 8 の倍数なら全体も 8 の倍数になる`,
          `${show(ds, -1, j).slice(2)} の △ に 0 から 9 を入れて調べると，8 の倍数になるのは ${Ts.map((b) => `$${l3(b)}=8\\times ${l3(b) / 8}$`).join('，')} だけだから，△＝${JN(Ts)}`,
          `9 の倍数になるのは，各位の数の和 $\\square+\\triangle+${Ks}$ が 9 の倍数のとき（□ は 1 から 9 まで）`]
          .concat(sol.map(([a, b]) => `△＝${b} のとき，$\\square+${Ks + b}$ が 9 の倍数だから $\\square=${a}$`),
            [`よって $(\\square,\\ \\triangle)=${tupTx(sol)}$`]).join('\n') };
    } });

  /* ---- 平方の差 x²−y²＝N ---- */
  T({ id: 'olym_seisu_sq_diff', unit: U, sub: SUB, level: 3, name: '平方の差 x²−y²＝N をみたす正の整数の組（因数分解して約数の組）', kw: KW + '平方の差 因数分解 和と差の積 偶奇 不定方程式 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const { N, prs, good } = tryUntil(() => {
        const N = r.chance(0.5) ? 2 * r.int(11, 127) + 1 : 4 * r.int(6, 75);
        const prs = []; for (let d = 1; d * d < N; d++) if (N % d === 0) prs.push([d, N / d]);
        return { N, prs, good: prs.filter(([a, b]) => (a - b) % 2 === 0) };
      }, (o) => !Number.isInteger(Math.sqrt(o.N)) && o.good.length >= 2 && o.good.length <= 3 && o.prs.length <= 6);
      const bad = prs.filter(([a, b]) => (a - b) % 2 !== 0);
      const sol = good.map(([a, b]) => [(a + b) / 2, (b - a) / 2]);
      /* 検算：全数調べ */
      const bf = []; for (let x = N; x >= 1; x--) for (let y = x - 1; y >= 1; y--) if (x * x - y * y === N) bf.push([x, y]);
      chkSame(bf, sol, 'sq diff');
      const l5 = bad.length ? `。このうち偶奇がちがう ${bad.map(([a, b]) => `$${a}\\times ${b}$`).join('，')} は不適` : `（${N} は奇数なので，どの組も奇数どうし）`;
      return { q: `$x^2-y^2=${N}$ をみたす正の整数 $x$，$y$ の組 $(x,\\ y)$ をすべて求めなさい。`,
        a: `$(x,\\ y)=${tupTx(sol)}$`,
        e: `【考え方】左辺を因数分解すると積の形になる。${N} を 2 つの数の積に分けて調べる。\n$x^2-y^2=(x+y)(x-y)$ だから $(x+y)(x-y)=${N}$\n$x+y$ は正だから $x-y$ も正。また $y>0$ より $x-y<x+y$\n$(x+y)+(x-y)=2x$ は偶数だから，$x+y$ と $x-y$ は偶数どうしか奇数どうし\n${N} を（小さいほう）×（大きいほう）に分けると ${prs.map(([a, b]) => `$${a}\\times ${b}$`).join('，')}${l5}\n$(x-y,\\ x+y)=${tupTx(good)}$ から，$(x,\\ y)=${tupTx(sol)}$` };
    } });

  /* ---- 連続する整数の積の性質（いつもわり切る最大の数） ---- */
  const W3 = (tx) => `$${tx}$ は連続する 3 つの整数の積。連続する 3 つの整数には 2 の倍数と 3 の倍数が必ずふくまれるから，積は $2\\times 3=6$ の倍数`;
  const W4 = (tx) => [`$${tx}$ は連続する 4 つの整数の積。連続する 4 つの整数には偶数が 2 つあり，その一方は 4 の倍数だから，積は $2\\times 4=8$ の倍数`,
    'また 3 の倍数もふくむから，積は $8\\times 3=24$ の倍数'];
  const FAM = [
    { tx: 'n(n+1)(n+2)', f: (n) => n * (n + 1) * (n + 2), dom: 'pos', ans: 6, why: [W3('n(n+1)(n+2)')] },
    { tx: '(n+1)(n+2)(n+3)', f: (n) => (n + 1) * (n + 2) * (n + 3), dom: 'pos', ans: 6, why: [W3('(n+1)(n+2)(n+3)')] },
    { tx: '(n+2)(n+3)(n+4)', f: (n) => (n + 2) * (n + 3) * (n + 4), dom: 'pos', ans: 6, why: [W3('(n+2)(n+3)(n+4)')] },
    { tx: '(n+3)(n+4)(n+5)', f: (n) => (n + 3) * (n + 4) * (n + 5), dom: 'pos', ans: 6, why: [W3('(n+3)(n+4)(n+5)')] },
    { tx: 'n(n+1)(n+2)', f: (n) => n * (n + 1) * (n + 2), dom: 'even', ans: 24,
      why: ['$n$ が偶数だから，$n$ と $n+2$ は連続する 2 つの偶数で，その一方は 4 の倍数。よって $n(n+2)$ は $2\\times 4=8$ の倍数',
        'また，$n$，$n+1$，$n+2$ は連続する 3 つの整数だから 3 の倍数をふくむ。よって積は $8\\times 3=24$ の倍数'] },
    { tx: 'n(n+1)(n+2)(n+3)', f: (n) => n * (n + 1) * (n + 2) * (n + 3), dom: 'pos', ans: 24, why: W4('n(n+1)(n+2)(n+3)') },
    { tx: '(n+1)(n+2)(n+3)(n+4)', f: (n) => (n + 1) * (n + 2) * (n + 3) * (n + 4), dom: 'pos', ans: 24, why: W4('(n+1)(n+2)(n+3)(n+4)') },
    { tx: '(n+2)(n+3)(n+4)(n+5)', f: (n) => (n + 2) * (n + 3) * (n + 4) * (n + 5), dom: 'pos', ans: 24, why: W4('(n+2)(n+3)(n+4)(n+5)') },
    { tx: 'n(n+1)(n+2)(n+3)(n+4)', f: (n) => n * (n + 1) * (n + 2) * (n + 3) * (n + 4), dom: 'pos', ans: 120,
      why: ['$n(n+1)(n+2)(n+3)(n+4)$ は連続する 5 つの整数の積。偶数が 2 つ以上あり，となり合う 2 つの偶数の一方は 4 の倍数だから，積は $2\\times 4=8$ の倍数',
        'また 3 の倍数と 5 の倍数もふくむから，積は $8\\times 3\\times 5=120$ の倍数'] },
    { tx: '(n-1)n(n+1)', f: (n) => (n - 1) * n * (n + 1), dom: 'odd3', ans: 24,
      why: ['$n$ が奇数だから，$n-1$ と $n+1$ は連続する 2 つの偶数で，その一方は 4 の倍数。よって $(n-1)(n+1)$ は $2\\times 4=8$ の倍数',
        'また，$n-1$，$n$，$n+1$ は連続する 3 つの整数だから 3 の倍数をふくむ。よって積は $8\\times 3=24$ の倍数'] },
    { tx: 'n(n+1)(2n+1)', f: (n) => n * (n + 1) * (2 * n + 1), dom: 'pos', ans: 6,
      why: ['$2n+1=(n+2)+(n-1)$ だから，$n(n+1)(2n+1)=n(n+1)(n+2)+(n-1)n(n+1)$',
        '右辺の 2 つの項は，どちらも連続する 3 つの整数の積で 6 の倍数（$n=1$ のときの $(n-1)n(n+1)=0$ も 6 の倍数）。よって $n(n+1)(2n+1)$ も 6 の倍数'] },
    { tx: '(n-1)n^2(n+1)', f: (n) => (n - 1) * n * n * (n + 1), dom: 'pos2', ans: 12,
      why: ['$(n-1)n^2(n+1)=n\\times(n-1)n(n+1)$ で，$(n-1)n(n+1)$ は連続する 3 つの整数の積だから 3 の倍数',
        '$n$ が偶数なら $n^2$ が 4 の倍数。$n$ が奇数なら $n-1$，$n+1$ は連続する 2 つの偶数で，その積は 4 の倍数（8 の倍数）',
        'よって，いつも $3\\times 4=12$ の倍数'] },
    { tx: '(n-1)(n+1)', f: (n) => (n - 1) * (n + 1), dom: 'odd3', ans: 8,
      why: ['$n$ が奇数だから，$n-1$ と $n+1$ は連続する 2 つの偶数',
        '連続する 2 つの偶数の一方は 4 の倍数だから，積は $2\\times 4=8$ の倍数'] },
    { tx: '(n-2)n(n+2)', f: (n) => (n - 2) * n * (n + 2), dom: 'odd3', ans: 3,
      why: ['$n-2$ は $n+1$ より 3 小さいので，3 でわったあまりは $n+1$ と同じ',
        '$n$，$n+1$，$n+2$ のどれかは 3 の倍数だから，$n-2$，$n$，$n+2$ のどれかも 3 の倍数。よって積は 3 の倍数',
        '一方，$n$ が奇数なので 3 つの数はどれも奇数で，積は 2 ではわり切れない'] },
    { tx: 'n(n+2)(n+4)', f: (n) => n * (n + 2) * (n + 4), dom: 'even', ans: 48,
      why: ['$n=2m$（$m$ は正の整数）とおくと $n(n+2)(n+4)=2m\\times 2(m+1)\\times 2(m+2)=8m(m+1)(m+2)$',
        '$m(m+1)(m+2)$ は連続する 3 つの整数の積で 6 の倍数だから，全体は $8\\times 6=48$ の倍数'] },
  ];
  const DOM = { pos: ['どんな正の整数', 1, 1], pos2: [' 2 以上のどんな整数', 2, 1], odd3: [' 3 以上のどんな奇数', 3, 2], even: ['どんな正の偶数', 2, 2] };
  T({ id: 'olym_seisu_always_div', unit: U, sub: SUB, level: 3, name: 'いつもわり切る最大の数', kw: KW + '連続する整数の積 倍数 6の倍数 24の倍数 偶数 奇数 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const fm = r.pick(FAM), [dtx, n0, step] = DOM[fm.dom];
      /* 検算：n を 150 通り入れた値の最大公約数 */
      let g = 0; for (let k = 0; k < 150; k++) g = gcd2(g, fm.f(n0 + step * k));
      chkEq(g, fm.ans, 'always div');
      /* 最大であることを示す値（最大公約数が答えになるまで n を足していく） */
      const vs = []; let h = 0;
      for (let k = 0; k < 40 && h !== fm.ans; k++) { const n = n0 + step * k, v = fm.f(n), h2 = gcd2(h, v); if (h === 0 || h2 < h) { vs.push([n, v]); h = h2; } }
      chkEq(h, fm.ans, 'always div witness');
      const lmax = vs.length === 1 ? `$n=${vs[0][0]}$ のとき $${fm.tx}=${vs[0][1]}$ だから，${fm.ans} より大きい整数でいつもわり切れることはない`
        : `$n=${vs.map((x) => x[0]).join(',\\ ')}$ のときの値は ${JN(vs.map((x) => x[1]))} で，これらの最大公約数は ${fm.ans}。だから ${fm.ans} より大きい整数でいつもわり切れることはない`;
      return { q: `$n$ が${dtx}でも，$${fm.tx}$ をわり切る正の整数のうち，最も大きいものを求めなさい。`,
        a: `${fm.ans}`,
        e: ['【考え方】連続する整数の積には 2 の倍数や 3 の倍数が必ずふくまれることを使う。最も大きいことは，$n$ に小さい値を入れて確かめる。']
          .concat(fm.why, [lmax, `よって，最も大きいものは ${fm.ans}`]).join('\n') };
    } });

  /* ---- 約数の個数が決まった最小の数 ---- */
  T({ id: 'olym_seisu_div_min', unit: U, sub: SUB, level: 4, name: '約数がちょうど k 個ある最小の数（指数の組み合わせを調べる）', kw: KW + '約数の個数 最小 素因数分解 指数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const odd = r.chance(0.4);
      const k = odd ? r.pick([6, 8, 9, 10, 12, 16, 18]) : r.pick([8, 10, 12, 14, 15, 16, 18, 20, 24, 28, 30]);
      const P = odd ? [3, 5, 7, 11, 13] : [2, 3, 5, 7, 11];
      const parts = [];
      const rec = (m, mx, acc) => { if (m === 1) { parts.push(acc.slice()); return; } for (let f = Math.min(m, mx); f >= 2; f--) if (m % f === 0) { acc.push(f); rec(m / f, f, acc); acc.pop(); } };
      rec(k, k, []);
      const val = (pt) => pt.reduce((s, f, i) => s * P[i] ** (f - 1), 1);
      const vals = parts.map(val), ans = Math.min(...vals);
      /* 検算：1（奇数なら 1，3，5，…）から順に約数の個数を数える */
      let bf = 0; for (let n = 1; n < 100000; n += odd ? 2 : 1) if (nDiv(n) === k) { bf = n; break; }
      chkEq(bf, ans, 'div min');
      const one = (pt, i) => `$${pt.join('\\times ')}$ → $${pt.map((f, j) => pwTx(P[j], f - 1)).join('\\times ')}=${vals[i]}$`;
      const rows = []; for (let i = 0; i < parts.length; i += 2) rows.push(parts.slice(i, i + 2).map((pt, j) => one(pt, i + j)).join('，'));
      return { q: `約数（1 とその数自身もふくむ）がちょうど ${k} 個ある${odd ? '奇数' : '正の整数'}のうち，最も小さいものを求めなさい。`,
        a: `${ans}`,
        e: [`【考え方】$p^{a}\\times q^{b}\\times\\cdots$（$p$，$q$，… は素数）と素因数分解される数の約数の個数は $(a+1)\\times(b+1)\\times\\cdots$ 個。`,
          `約数が ${k} 個だから，${k} を 2 以上の整数の積に分けると（分けないものもふくめて）${parts.map((pt) => `$${pt.join('\\times ')}$`).join('，')}`,
          `それぞれ，大きい指数に小さい素数 ${odd ? '3，5，7，…（奇数なので 2 は使えない）を' : '2，3，5，… を'}あてたものが最も小さい`,
          '（指数を入れかえて，大きい指数を小さい素数にあてるほうが，数が小さくなるから）']
          .concat(rows, [`いちばん小さいのは ${ans} だから，求める数は ${ans}`]).join('\n') };
    } });

  /* ---- 連続する正の整数の和で表す方法 ---- */
  T({ id: 'olym_seisu_consec_sum', unit: U, sub: SUB, level: 4, name: '連続する正の整数の和で表す方法の数', kw: KW + '連続する整数の和 積の形 偶奇 約数 奇数の約数 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const { N, prs, good } = tryUntil(() => {
        const N = r.int(30, 200);
        const prs = []; for (let k = 2; k * k < 2 * N; k++) if ((2 * N) % k === 0) prs.push([k, 2 * N / k]);
        return { N, prs, good: prs.filter(([k, m]) => (k + m) % 2 === 1) };
      }, (o) => o.good.length >= 2 && o.good.length <= 5 && o.prs.length <= 7);
      const ways = good.map(([k, m]) => [(m - k + 1) / 2, k]);   // [最初の数 a, 個数 k]
      /* 検算：最初の数を 1 から順に，たしていって全部調べる */
      const bf = []; for (let a = 1; a < N; a++) { let s = 0; for (let b = a; s < N; b++) { s += b; if (s === N && b > a) bf.push([a, b - a + 1]); } }
      bf.sort((p, q) => p[1] - q[1]);
      chkSame(bf, ways, 'consec sum');
      const sumTx = (a, k) => (k === 2 ? `${a}+${a + 1}` : k <= 5 ? Array.from({ length: k }, (_, i) => a + i).join('+') : `${a}+${a + 1}+\\cdots+${a + k - 1}`);
      const bad = prs.filter(([k, m]) => (k + m) % 2 === 0);
      const l4 = bad.length ? `。このうち偶奇がちがうのは ${good.map(([k, m]) => `$${k}\\times ${m}$`).join('，')} だけ` : '（どれも偶奇がちがう）';
      return { q: `${N} を，2 個以上の連続する正の整数の和で表す方法は何通りありますか。たとえば 15 は $7+8$，$4+5+6$，$1+2+3+4+5$ の 3 通りに表せます。`,
        a: `${ways.length} 通り`,
        e: `【考え方】連続する整数の和を「最初の数」と「個数」で表し，2 倍して積の形にする。\n$a$ から始まる $k$ 個（$k\\geqq 2$）の連続する整数の和は，逆の順に並べたものとたすと，どの組も $a+(a+k-1)=2a+k-1$ になるから，和の 2 倍は $k(2a+k-1)$\nよって $k(2a+k-1)=${2 * N}$。$2a+k-1$ は $k$ より大きく，2 つの差 $2a-1$ は奇数だから，$k$ と $2a+k-1$ は一方が偶数で一方が奇数\n${2 * N} を（小さいほう $k$）×（大きいほう）に分けると（$k\\geqq 2$）${prs.map(([k, m]) => `$${k}\\times ${m}$`).join('，')}${l4}\nそれぞれ $a$ を求めると ${ways.map(([a, k]) => `$k=${k}$ のとき $a=${a}$（$${sumTx(a, k)}$）`).join('，')}\nよって ${ways.length} 通り` };
    } });

  /* ---- 1/x＋1/y＝1/n ---- */
  T({ id: 'olym_seisu_unit_frac', unit: U, sub: SUB, level: 4, name: '1/x＋1/y＝1/n をみたす正の整数の組（積の形にする）', kw: KW + '単位分数 分数の方程式 不定方程式 因数分解 約数 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const list = r.chance(0.6);
      const n = list ? r.pick([4, 6, 8, 9, 10, 14, 15, 16, 21, 22, 25, 26, 27, 33, 34, 35, 38, 39, 49])
        : r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 44, 45]);
      const n2 = n * n, ds = []; for (let d = 1; d <= n; d++) if (n2 % d === 0) ds.push(d);
      const sol = ds.map((d) => [n + d, n + n2 / d]);
      /* 検算：x≦y なら x≦2n。x を 1 から 2n まで，y を全部調べる */
      const bf = []; for (let x = 1; x <= 2 * n; x++) for (let y = x; y <= n2 + n; y++) if (n * (x + y) === x * y) bf.push([x, y]);
      chkSame(bf, sol, 'unit frac');
      const fr = `$\\frac{1}{x}+\\frac{1}{y}=\\frac{1}{${n}}$`;
      const head = [`【考え方】分母をはらって整理し，$(x-${n})(y-${n})=${n2}$ という積の形にする。`,
        `両辺に $${n}xy$ をかけると $${n}y+${n}x=xy$，つまり $xy-${n}x-${n}y=0$`,
        `両辺に ${n2} をたすと $xy-${n}x-${n}y+${n2}=${n2}$ で，左辺を因数分解して $(x-${n})(y-${n})=${n2}$`,
        `$\\frac{1}{y}>0$ より $\\frac{1}{x}<\\frac{1}{${n}}$ だから $x>${n}$。同じように $y>${n}$。よって $x-${n}$，$y-${n}$ は正の整数で，$x-${n}\\leqq y-${n}$`];
      if (list) {
        return { q: `${fr} をみたす正の整数 $x$，$y$ の組 $(x,\\ y)$ を，$x\\leqq y$ のものについてすべて求めなさい。`,
          a: `$(x,\\ y)=${tupTx(sol)}$`,
          e: head.concat([`${n2} を 2 つの正の整数の積（小さいほうが $x-${n}$）に分けると ${ds.map((d) => `$${d}\\times ${n2 / d}$`).join('，')}`,
            `それぞれ ${n} をたして $(x,\\ y)=${tupTx(sol)}$`]).join('\n') };
      }
      return { q: `${fr} をみたす正の整数 $x$，$y$ の組 $(x,\\ y)$ のうち，$x\\leqq y$ のものは何組ありますか。`,
        a: `${ds.length} 組`,
        e: head.concat([`$(x-${n})^2\\leqq(x-${n})(y-${n})=${n2}$ だから，$x-${n}$ は ${n2} の約数のうち ${n} 以下のもの：${JN(ds)}`,
          `この 1 つ 1 つに $y-${n}$ が 1 つずつ決まるから，${ds.length} 組`]).join('\n') };
    } });

  /* ---- 素数の条件：2 だけが偶数の素数 ---- */
  T({ id: 'olym_seisu_prime_two', unit: U, sub: SUB, level: 2, name: '素数の和の偶奇（2 だけが偶数の素数）', kw: KW + '素数 偶数 奇数 偶奇 素数の和 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      if (r.chance(0.5)) {
        const N = tryUntil(() => 2 * r.int(7, 60) + 1, (x) => isPr(x - 2));
        /* 検算：和が N になる素数の組を全部さがす */
        const bf = []; for (let p = 2; p <= N - p; p++) if (isPr(p) && isPr(N - p)) bf.push([p, N - p]);
        chkSame(bf, [[2, N - 2]], 'prime sum');
        return { q: `2 つの素数の和が ${N} です。この 2 つの素数の積を求めなさい。`,
          a: `${2 * (N - 2)}`,
          e: `【考え方】2 以外の素数はすべて奇数。奇数と奇数の和は偶数になる。\n${N} は奇数だから，2 つの素数がどちらも奇数ということはない。よって一方は，ただ 1 つの偶数の素数 2\nもう一方は $${N}-2=${N - 2}$ で，${N - 2} は素数だから条件に合う\nよって，積は $2\\times ${N - 2}=${2 * (N - 2)}$` };
      }
      const M = r.pick([20, 22, 24, 26, 28, 30, 32, 34, 36, 40, 42, 44, 46, 50]), N = M + 2;
      const qs = []; for (let q = 3; 2 * q < M; q++) if (isPr(q)) qs.push(q);
      const good = qs.filter((q) => isPr(M - q)).map((q) => [q, M - q]);
      const sol = good.map(([q, s]) => [2, q, s]);
      /* 検算：3 つのちがう素数の組を全部さがす */
      const bf = []; for (let p = 2; p < N; p++) for (let q = p + 1; q < N; q++) { const s = N - p - q; if (s > q && isPr(p) && isPr(q) && isPr(s)) bf.push([p, q, s]); }
      chkSame(bf, sol, 'three primes');
      chkOk(sol.length >= 2 && sol.length <= 5, 'three primes count');
      const note = isPr(M / 2) ? `\n【注意】$q=r=${M / 2}$ も和は ${M} になるが，3 つがちがう素数という条件に合わない。` : '';
      return { q: `3 つのちがう素数 $p$，$q$，$r$（$p<q<r$）の和が ${N} です。このような組 $(p,\\ q,\\ r)$ をすべて求めなさい。`,
        a: `$(p,\\ q,\\ r)=${tupTx(sol)}$`,
        e: `【考え方】2 以外の素数はすべて奇数。奇数を 3 つたすと奇数になる。\n${N} は偶数だから，3 つとも奇数ということはない。よって 1 つは偶数の素数 2 で，いちばん小さいから $p=2$\n$q+r=${N}-2=${M}$ で，$q<r$ だから $q$ は 3 以上 ${M / 2} 未満の素数\n$q$ が ${JN(qs)} のとき，$r$ は ${JN(qs.map((q) => M - q))}\nこのうち $r$ も素数になるのは $(q,\\ r)=${tupTx(good)}$\nよって $(p,\\ q,\\ r)=${tupTx(sol)}$${note}` };
    } });

  /* ---- 素数の条件：pqr＝k(p+q+r) ---- */
  T({ id: 'olym_seisu_prime_pqr', unit: U, sub: SUB, level: 4, name: '素数 p，q，r が pqr＝k(p+q+r) をみたす組', kw: KW + '素数 素因数 不定方程式 因数分解 積の形 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      /* 解がある素数 k だけ（13，37，53 などは解がないので使わない） */
      const k = r.pick([3, 5, 7, 11, 17, 19, 23, 29, 31, 41, 43, 47, 59, 71, 79, 83, 101]), K1 = k + 1;
      const fp = []; for (let d = 1; d * d <= K1; d++) if (K1 % d === 0) fp.push([d, K1 / d]);
      const st = fp.map(([u, v]) => [u + 1, v + 1]);
      const good = st.filter(([s, t]) => isPr(s) && isPr(t)), bad = st.filter(([s, t]) => !(isPr(s) && isPr(t)));
      const sol = good.map(([s, t]) => [k, s, t].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      /* 検算：300 未満の素数で全部調べる */
      const P = []; for (let x = 2; x < 300; x++) if (isPr(x)) P.push(x);
      const bf = [];
      P.forEach((p, i) => P.slice(i).forEach((q, j) => P.slice(i + j).forEach((s) => { if (p * q * s === k * (p + q + s)) bf.push([p, q, s]); })));
      chkSame(bf, sol, 'pqr');
      chkOk(sol.length >= 1, 'pqr none');
      const nb = bad.map(([s, t]) => `$(${s},\\ ${t})$ は ${isPr(s) ? t : s} が素数でない`).join('，');
      return { q: `素数 $p$，$q$，$r$（$p\\leqq q\\leqq r$）が $pqr=${k}(p+q+r)$ をみたすとき，組 $(p,\\ q,\\ r)$ をすべて求めなさい。`,
        a: `$(p,\\ q,\\ r)=${tupTx(sol)}$`,
        e: `【考え方】右辺は ${k} の倍数だから，左辺の $pqr$ も ${k} の倍数。素数の積 $pqr$ の素因数は $p$，$q$，$r$ だけだから，どれか 1 つは ${k}。\n残りの 2 つを $s$，$t$（$s\\leqq t$）とすると，$${k}st=${k}(${k}+s+t)$ より $st=s+t+${k}$\n$st-s-t+1=${K1}$ だから，左辺を因数分解して $(s-1)(t-1)=${K1}$\n$s$，$t$ は 2 以上だから $s-1$，$t-1$ は正の整数で，${K1} を（小さいほう）×（大きいほう）に分けると ${fp.map(([u, v]) => `$${u}\\times ${v}$`).join('，')}。よって $(s,\\ t)=${tupTx(st)}$\nこのうち 2 つとも素数なのは $(s,\\ t)=${tupTx(good)}$${bad.length ? `（${nb}）` : ''}\n${k} と合わせて小さい順に並べると $(p,\\ q,\\ r)=${tupTx(sol)}$` };
    } });
})();
