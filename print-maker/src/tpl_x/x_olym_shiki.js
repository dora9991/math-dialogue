/* ================================================================
   x_olym_shiki.js — 数学オリンピックに挑戦：式と計算（補習・得意な人向け）
   すべてオリジナル（数学オリンピック予選などによく出る「考え方の型」を参考にした自作）。
   答えは gen の中で，そのまま計算する・全部調べる・分数で正確に計算するなど，解説とは別の方法で検算する。
   書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'shiki';
  const I = '次の問いに答えなさい。';
  const KW = '数学オリンピック 難問 挑戦 式と計算 ';

  /* ---------- このファイルの道具 ---------- */
  const sum = (xs) => xs.reduce((s, v) => s + v, 0);
  const jl = (xs) => xs.join('，');
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const ng = (v) => (v < 0 ? `(${v})` : `${v}`);
  const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const lcm2 = (a, b) => (a / gcd2(a, b)) * b;
  const ftx = (v) => tx(F(v));
  const tri = (n) => (n * (n + 1)) / 2;
  /* 1 から n までの和の 1 行（解説用） */
  const gaussL = (n) => `1 から $n$ までの和は $\\frac{n(n+1)}{2}$ だから，$1+2+\\cdots+${n}=\\frac{${n}\\times ${n + 1}}{2}=${tri(n)}$`;

  /* ---- くふうして計算（分配法則・位ごとにまとめる） ---- */
  T({ id: 'olym_shiki_kufu_bunpai', unit: U, sub: SUB, level: 2, name: 'くふうして計算（分配法則・位ごとにまとめる）', kw: KW + 'くふうして計算 分配法則 まとめる 位ごと 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['shift', 'shift', 'rot', 'nines']);
      let ex, ans, L, bf;
      if (v === 'shift') {
        const a = r.int(103, 979), b = a + r.int(11, 480);
        ans = b - a + 1; bf = a * b - (a - 1) * (b + 1);
        ex = `${a}\\times ${b}-${a - 1}\\times ${b + 1}`;
        L = ['【考え方】大きなかけ算をそのまま計算しないで，分配法則を使って「同じ数をかける形」をつくり，まとめて計算する。',
          `$${a - 1}\\times ${b + 1}=${a - 1}\\times ${b}+${a - 1}\\times 1=${a - 1}\\times ${b}+${a - 1}$（分配法則）`,
          `だから，もとの式 $=${a}\\times ${b}-${a - 1}\\times ${b}-${a - 1}$`,
          `$${a}\\times ${b}-${a - 1}\\times ${b}=(${a}-${a - 1})\\times ${b}=${b}$`,
          `よって，もとの式 $=${b}-${a - 1}=${ans}$`];
      } else if (v === 'rot') {
        const k = r.pick([3, 4, 4]), ds = r.sample(range(1, 9), k);
        const nums = ds.map((_, i) => Number(ds.slice(i).concat(ds.slice(0, i)).join('')));
        const t = sum(ds), rep = Number('1'.repeat(k)), pl = ['一の位', '十の位', '百の位', '千の位'].slice(0, k);
        ans = t * rep; bf = sum(nums);
        ex = nums.join('+');
        L = [`【考え方】たし算をする前に，位ごとに数字を見る。どの位にも ${jl(ds)} が 1 回ずつ出てくる。`,
          `${pl.join('，')}の数字の和は，どれも $${ds.join('+')}=${t}$`,
          `だから，和は $${[1000, 100, 10, 1].slice(4 - k).map((p) => (p === 1 ? `${t}` : `${t}\\times ${p}`)).join('+')}=${t}\\times ${rep}$`,
          `よって $${t}\\times ${rep}=${ans}$`];
      } else {
        const d = r.pick([1, 1, 2, 3]), n = r.int(5, 7);
        const terms = range(1, n).map((i) => 10 ** i - d), R = Number('1'.repeat(n) + '0');
        ans = R - d * n; bf = sum(terms);
        ex = terms.join('+');
        L = [`【考え方】どの数も，10，100，1000，… より ${d} だけ小さい。10，100，1000，… の和なら，すぐに計算できる。`,
          `$${terms[0]}=10-${d}$，$${terms[1]}=100-${d}$，$${terms[2]}=1000-${d}$，…，$${terms[n - 1]}=${10 ** n}-${d}$`,
          `$10+100+1000+\\cdots+${10 ** n}=${R}$`,
          `ひく数は ${d} が ${n} 個で，$${d}\\times ${n}=${d * n}$`,
          `よって $${R}-${d * n}=${ans}$`];
      }
      chkEq(bf, ans, 'kufu ' + v);
      return { q: `$${ex}$ を，くふうして計算しなさい。`, a: `$${ans}$`, e: L.join('\n') };
    } });

  /* ---- 符号が入れかわる数の和（いくつかずつ組にする） ---- */
  T({ id: 'olym_shiki_alt_sum', unit: U, sub: SUB, level: 2, name: '符号が入れかわる数の和（いくつかずつ組にする）', kw: KW + '組にする 符号 交互 数の和 くふう 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['alt', 'rev', 'odd', 'pm3']);
      let ex, ans, L, bf = 0;
      if (v === 'alt') {
        const n = r.int(41, 199), ev = n % 2 === 0;
        for (let k = 1; k <= n; k++) bf += k % 2 ? k : -k;
        ex = ev ? `1-2+3-4+5-6+\\cdots+${n - 1}-${n}` : `1-2+3-4+5-6+\\cdots-${n - 1}+${n}`;
        if (ev) {
          ans = -n / 2;
          L = ['【考え方】前から 2 つずつ組にする。$1-2=-1$，$3-4=-1$，… のように，どの組も $-1$ になる。',
            `1 から ${n} までの ${n} 個の数を 2 つずつ組にすると，$${n}\\div 2=${n / 2}$（組）`,
            `もとの式 $=(1-2)+(3-4)+\\cdots+(${n - 1}-${n})=(-1)\\times ${n / 2}$`,
            `よって $${ans}$`];
        } else {
          const h = (n - 1) / 2; ans = h + 1;
          L = ['【考え方】最初の 1 を残して，そのあとを 2 つずつ組にする。$-2+3=1$，$-4+5=1$，… のように，どの組も 1 になる。',
            `2 から ${n} までの ${n - 1} 個の数を 2 つずつ組にすると，$${n - 1}\\div 2=${h}$（組）`,
            `もとの式 $=1+(-2+3)+(-4+5)+\\cdots+(-${n - 1}+${n})=1+1\\times ${h}$`,
            `よって $${ans}$`];
        }
      } else if (v === 'rev') {
        const n = r.int(40, 200), ev = n % 2 === 0;
        for (let k = n, s = 1; k >= 1; k--, s = -s) bf += s * k;
        ex = ev ? `${n}-${n - 1}+${n - 2}-${n - 3}+\\cdots+2-1` : `${n}-${n - 1}+${n - 2}-${n - 3}+\\cdots-2+1`;
        if (ev) {
          ans = n / 2;
          L = [`【考え方】前から 2 つずつ組にする。$${n}-${n - 1}=1$，$${n - 2}-${n - 3}=1$，… のように，どの組も 1 になる。`,
            `${n} から 1 までの ${n} 個の数を 2 つずつ組にすると，$${n}\\div 2=${n / 2}$（組）`,
            `もとの式 $=(${n}-${n - 1})+(${n - 2}-${n - 3})+\\cdots+(2-1)=1\\times ${n / 2}$`,
            `よって $${ans}$`];
        } else {
          const h = (n - 1) / 2; ans = h + 1;
          L = [`【考え方】最後の 1 を残して，前から 2 つずつ組にする。$${n}-${n - 1}=1$，$${n - 2}-${n - 3}=1$，… のように，どの組も 1 になる。`,
            `${n} から 2 までの ${n - 1} 個の数を 2 つずつ組にすると，$${n - 1}\\div 2=${h}$（組）`,
            `もとの式 $=(${n}-${n - 1})+(${n - 2}-${n - 3})+\\cdots+(3-2)+1=1\\times ${h}+1$`,
            `よって $${ans}$`];
        }
      } else if (v === 'odd') {
        const m = r.int(20, 70), ev = m % 2 === 0, last = 2 * m - 1;
        for (let k = 1; k <= m; k++) bf += (k % 2 ? 1 : -1) * (2 * k - 1);
        ex = ev ? `1-3+5-7+9-11+\\cdots+${last - 2}-${last}` : `1-3+5-7+9-11+\\cdots-${last - 2}+${last}`;
        const cnt = `1 から ${last} までの奇数は ${m} 個（$${last}=2\\times ${m}-1$）`;
        if (ev) {
          ans = -m;
          L = ['【考え方】前から 2 つずつ組にする。$1-3=-2$，$5-7=-2$，… のように，どの組も $-2$ になる。',
            `${cnt}。2 つずつ組にすると，$${m}\\div 2=${m / 2}$（組）`,
            `もとの式 $=(1-3)+(5-7)+\\cdots+(${last - 2}-${last})=(-2)\\times ${m / 2}$`,
            `よって $${ans}$`];
        } else {
          const h = (m - 1) / 2; ans = m;
          L = ['【考え方】最初の 1 を残して，そのあとを 2 つずつ組にする。$-3+5=2$，$-7+9=2$，… のように，どの組も 2 になる。',
            `${cnt}。最初の 1 をのぞく ${m - 1} 個を 2 つずつ組にすると，$${m - 1}\\div 2=${h}$（組）`,
            `もとの式 $=1+(-3+5)+(-7+9)+\\cdots+(-${last - 2}+${last})=1+2\\times ${h}$`,
            `よって $${ans}$`];
        }
      } else {
        const m = r.int(12, 40), n3 = 3 * m, t = tri(m - 1);
        for (let k = 1; k <= n3; k++) bf += k % 3 === 0 ? -k : k;
        ex = `1+2-3+4+5-6+7+8-9+\\cdots+${n3 - 2}+${n3 - 1}-${n3}`;
        ans = 3 * t;
        L = ['【考え方】前から 3 つずつ組にする。$1+2-3=0$，$4+5-6=3$，$7+8-9=6$，… のように，組の値は 3 ずつ増えていく。',
          `${n3} 個の数を 3 つずつ組にすると ${m} 組。最後の組は $${n3 - 2}+${n3 - 1}-${n3}=${n3 - 3}$`,
          `もとの式 $=0+3+6+\\cdots+${n3 - 3}=3\\times(1+2+\\cdots+${m - 1})$`,
          gaussL(m - 1),
          `よって $3\\times ${t}=${ans}$`];
      }
      chkEq(bf, ans, 'alt ' + v);
      return { q: `$${ex}$ を計算しなさい。`, a: `$${ans}$`, e: L.join('\n') };
    } });

  /* ---- 分数の和（1 つの分数を 2 つの分数の差に分ける） ---- */
  T({ id: 'olym_shiki_telescope', unit: U, sub: SUB, level: 2, name: '分数の和（1 つの分数を 2 つの分数の差に分ける）', kw: KW + '分数の和 差に分ける 部分分数 消し合う 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['d1', 'd1', 'dk', 'plain']);
      const u1 = (x) => (x === 1 ? '1' : `\\frac{1}{${x}}`);
      let ex, ans, L, bf = F(0);
      if (v === 'd1') {
        const a = r.pick([1, 1, 2, 3, 4, 5]), b = a + r.int(10, 40);
        for (let x = a; x <= b; x++) bf = bf.add(F(1, x * (x + 1)));
        ans = F(1, a).sub(F(1, b + 1));
        const tm = (x) => `\\frac{1}{${x}\\times ${x + 1}}`, raw = `\\frac{${b + 1 - a}}{${a * (b + 1)}}`;
        ex = `${tm(a)}+${tm(a + 1)}+${tm(a + 2)}+\\cdots+${tm(b)}`;
        L = ['【考え方】$\\frac{1}{n\\times(n+1)}=\\frac{1}{n}-\\frac{1}{n+1}$ を使って 1 つ 1 つの分数を差に分けると，となり合うものどうしが消し合う。',
          `たとえば $${u1(a)}-\\frac{1}{${a + 1}}=\\frac{${a + 1}-${a}}{${a}\\times ${a + 1}}=\\frac{1}{${a}\\times ${a + 1}}$`,
          `もとの式 $=(${u1(a)}-\\frac{1}{${a + 1}})+(\\frac{1}{${a + 1}}-\\frac{1}{${a + 2}})+\\cdots+(\\frac{1}{${b}}-\\frac{1}{${b + 1}})$`,
          'まん中の分数はすべて消し合い，最初と最後だけが残る',
          a === 1 ? `よって $1-\\frac{1}{${b + 1}}=${tx(ans)}$` : `よって $\\frac{1}{${a}}-\\frac{1}{${b + 1}}=${raw}${tx(ans) === raw ? '' : '=' + tx(ans)}$`];
      } else if (v === 'dk') {
        const d = r.pick([2, 2, 3]), a = r.pick([1, 2]), n = r.int(6, 16), z = a + (n - 1) * d;
        for (let k = 0; k < n; k++) { const x = a + k * d; bf = bf.add(F(1, x * (x + d))); }
        const inner = F(1, a).sub(F(1, z + d)); ans = inner.mul(F(1, d));
        const tm = (x) => `\\frac{1}{${x}\\times ${x + d}}`;
        ex = `${tm(a)}+${tm(a + d)}+${tm(a + 2 * d)}+\\cdots+${tm(z)}`;
        L = [`【考え方】$\\frac{1}{n}-\\frac{1}{n+${d}}=\\frac{${d}}{n\\times(n+${d})}$ だから，$\\frac{1}{n\\times(n+${d})}=\\frac{1}{${d}}\\times(\\frac{1}{n}-\\frac{1}{n+${d}})$ と差に分けられる。`,
          `もとの式 $=\\frac{1}{${d}}\\times\\{(${u1(a)}-\\frac{1}{${a + d}})+(\\frac{1}{${a + d}}-\\frac{1}{${a + 2 * d}})+\\cdots+(\\frac{1}{${z}}-\\frac{1}{${z + d}})\\}$`,
          `｛ ｝の中は，まん中の分数が消し合って $${u1(a)}-\\frac{1}{${z + d}}=${tx(inner)}$`,
          `よって $\\frac{1}{${d}}\\times ${tx(inner)}=${tx(ans)}$`];
      } else if (r.chance(0.6)) {
        const n = r.int(9, 30);
        for (let k = 1; k <= n; k++) bf = bf.add(F(1, k * (k + 1)));
        ans = F(n, n + 1);
        ex = `\\frac{1}{2}+\\frac{1}{6}+\\frac{1}{12}+\\frac{1}{20}+\\cdots+\\frac{1}{${n * (n + 1)}}`;
        L = ['【考え方】分母を 2 つの数の積で表すと，$2=1\\times 2$，$6=2\\times 3$，$12=3\\times 4$，$20=4\\times 5$，… と，となり合う整数の積になっている。',
          `最後の分母も $${n * (n + 1)}=${n}\\times ${n + 1}$`,
          `$\\frac{1}{k\\times(k+1)}=\\frac{1}{k}-\\frac{1}{k+1}$ を使うと，もとの式 $=(1-\\frac{1}{2})+(\\frac{1}{2}-\\frac{1}{3})+\\cdots+(\\frac{1}{${n}}-\\frac{1}{${n + 1}})$`,
          `まん中の分数はすべて消し合うから $1-\\frac{1}{${n + 1}}$`,
          `よって $${tx(ans)}$`];
      } else {
        const n = r.int(6, 20), dl = (2 * n - 1) * (2 * n + 1);
        for (let k = 1; k <= n; k++) bf = bf.add(F(1, (2 * k - 1) * (2 * k + 1)));
        ans = F(n, 2 * n + 1);
        ex = `\\frac{1}{3}+\\frac{1}{15}+\\frac{1}{35}+\\frac{1}{63}+\\cdots+\\frac{1}{${dl}}`;
        L = ['【考え方】分母を 2 つの数の積で表すと，$3=1\\times 3$，$15=3\\times 5$，$35=5\\times 7$，$63=7\\times 9$，… と，差が 2 の奇数の積になっている。',
          `最後の分母も $${dl}=${2 * n - 1}\\times ${2 * n + 1}$`,
          '$\\frac{1}{k}-\\frac{1}{k+2}=\\frac{2}{k\\times(k+2)}$ だから，$\\frac{1}{k\\times(k+2)}=\\frac{1}{2}\\times(\\frac{1}{k}-\\frac{1}{k+2})$',
          `もとの式 $=\\frac{1}{2}\\times\\{(1-\\frac{1}{3})+(\\frac{1}{3}-\\frac{1}{5})+\\cdots+(\\frac{1}{${2 * n - 1}}-\\frac{1}{${2 * n + 1}})\\}=\\frac{1}{2}\\times(1-\\frac{1}{${2 * n + 1}})$`,
          `よって $\\frac{1}{2}\\times\\frac{${2 * n}}{${2 * n + 1}}=${tx(ans)}$`];
      }
      chkEq(bf, ans, 'telescope ' + v);
      return { q: `$${ex}$ を計算しなさい。`, a: `$${tx(ans)}$`, e: L.join('\n') };
    } });

  /* ---- 2 乗を交互にたしひきした和（平方の差で組にする） ---- */
  T({ id: 'olym_shiki_alt_sq', unit: U, sub: SUB, level: 3, name: '2 乗を交互にたしひきした和（平方の差で組にする）', kw: KW + '平方の差 因数分解 組にする 1 から n までの和 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['neg', 'pos', 'odd']), m = r.int(10, 50), m2 = 2 * m;
      const fm = '平方の差の公式 $a^2-b^2=(a+b)(a-b)$ を使う。';
      let ex, ans, L, bf = 0;
      if (v === 'neg') {
        for (let k = 1; k <= m2; k++) bf += (k % 2 ? 1 : -1) * k * k;
        ans = -tri(m2);
        ex = `1^2-2^2+3^2-4^2+\\cdots+${m2 - 1}^2-${m2}^2`;
        L = [`【考え方】前から 2 つずつ組にして，${fm}`,
          '$1^2-2^2=(1+2)(1-2)=-(1+2)$，$3^2-4^2=(3+4)(3-4)=-(3+4)$，… のように，どの組も「2 つの数の和」に $-$ をつけたものになる',
          `もとの式 $=-(1+2)-(3+4)-\\cdots-(${m2 - 1}+${m2})=-(1+2+3+\\cdots+${m2})$`,
          gaussL(m2), `よって $${ans}$`];
      } else if (v === 'pos') {
        for (let k = 1; k <= m2; k++) bf += (k % 2 ? -1 : 1) * k * k;
        ans = tri(m2);
        ex = `${m2}^2-${m2 - 1}^2+${m2 - 2}^2-${m2 - 3}^2+\\cdots+2^2-1^2`;
        L = [`【考え方】前から 2 つずつ組にして，${fm}`,
          `$${m2}^2-${m2 - 1}^2=(${m2}+${m2 - 1})(${m2}-${m2 - 1})=${m2}+${m2 - 1}$，… のように，どの組も「2 つの数の和」になる`,
          `もとの式 $=(${m2}+${m2 - 1})+(${m2 - 2}+${m2 - 3})+\\cdots+(2+1)=1+2+3+\\cdots+${m2}$`,
          gaussL(m2), `よって $${ans}$`];
      } else {
        const n = m2 + 1;
        for (let k = 1; k <= n; k++) bf += (k % 2 ? 1 : -1) * k * k;
        ans = tri(n);
        ex = `1^2-2^2+3^2-4^2+\\cdots-${m2}^2+${n}^2`;
        L = [`【考え方】最初の $1^2$ を残して，そのあとを 2 つずつ組にし，${fm}`,
          '$-2^2+3^2=(3+2)(3-2)=2+3$，$-4^2+5^2=(5+4)(5-4)=4+5$，… のように，どの組も「2 つの数の和」になる',
          `もとの式 $=1+(2+3)+(4+5)+\\cdots+(${m2}+${n})=1+2+3+\\cdots+${n}$`,
          gaussL(n), `よって $${ans}$`];
      }
      chkEq(bf, ans, 'alt sq ' + v);
      return { q: `$${ex}$ を計算しなさい。`, a: `$${ans}$`, e: L.join('\n') };
    } });

  /* ---- くふうして計算（乗法公式・平方の差） ---- */
  T({ id: 'olym_shiki_kufu_sq', unit: U, sub: SUB, level: 3, name: 'くふうして計算（乗法公式・平方の差を使う）', kw: KW + 'くふうして計算 乗法公式 平方の差 因数分解 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['mid', 'diff', 'prod']);
      let ex, ans, L, bf;
      if (v === 'mid') {
        const x = r.int(1203, 9897), k = r.int(2, 5), j = r.int(0, k - 1);
        ans = F(k * k - j * j); bf = F((j === 0 ? x * x : (x - j) * (x + j)) - (x - k) * (x + k));
        ex = j === 0 ? `${x}^2-${x - k}\\times ${x + k}` : `${x - j}\\times ${x + j}-${x - k}\\times ${x + k}`;
        L = [`【考え方】大きな数のかけ算をそのまま計算しないで，${x} を $a$ とおき，乗法公式 $(a+b)(a-b)=a^2-b^2$ を使う。`];
        if (j) L.push(`$${x - j}\\times ${x + j}=(a-${j})(a+${j})=a^2-${j * j}$`);
        L.push(`$${x - k}\\times ${x + k}=(a-${k})(a+${k})=a^2-${k * k}$`,
          j ? `もとの式 $=(a^2-${j * j})-(a^2-${k * k})=${k * k}-${j * j}$` : `もとの式 $=a^2-(a^2-${k * k})$`,
          `よって $${tx(ans)}$`);
      } else if (v === 'diff') {
        const S = r.pick([200, 300, 400, 500, 600, 800, 1000, 2000, 3000, 4000, 5000]);
        const d = tryUntil(() => r.int(2, 36), (dd) => (S + dd) % 2 === 0 && dd % 10 !== 0);
        const p = (S + d) / 2, q = (S - d) / 2;
        ans = F(S * d); bf = F(p * p - q * q);
        ex = `${p}^2-${q}^2`;
        L = ['【考え方】2 乗をそのまま計算しないで，平方の差の公式 $a^2-b^2=(a+b)(a-b)$ を使う。$a+b$ がきりのよい数になる。',
          `$${p}+${q}=${S}$，$${p}-${q}=${d}$`,
          `もとの式 $=(${p}+${q})(${p}-${q})=${S}\\times ${d}$`,
          `よって $${tx(ans)}$`];
      } else {
        const n = r.int(8, 40);
        bf = F(1); for (let k = 2; k <= n; k++) bf = bf.mul(F(1).sub(F(1, k * k)));
        ans = F(n + 1, 2 * n);
        const fc = (k) => `(1-\\frac{1}{${k}^2})`;
        ex = `${fc(2)}\\times ${fc(3)}\\times ${fc(4)}\\times\\cdots\\times ${fc(n)}`;
        L = ['【考え方】それぞれのかっこを，平方の差の公式で積の形に直すと，となりどうしで約分できる。',
          '$1-\\frac{1}{k^2}=\\frac{k^2-1}{k^2}=\\frac{(k-1)(k+1)}{k\\times k}=\\frac{k-1}{k}\\times\\frac{k+1}{k}$',
          `もとの式 $=(\\frac{1}{2}\\times\\frac{3}{2})\\times(\\frac{2}{3}\\times\\frac{4}{3})\\times(\\frac{3}{4}\\times\\frac{5}{4})\\times\\cdots\\times(\\frac{${n - 1}}{${n}}\\times\\frac{${n + 1}}{${n}})$`,
          `前の分数だけをかけると $\\frac{1}{2}\\times\\frac{2}{3}\\times\\cdots\\times\\frac{${n - 1}}{${n}}=\\frac{1}{${n}}$，後ろの分数だけをかけると $\\frac{3}{2}\\times\\frac{4}{3}\\times\\cdots\\times\\frac{${n + 1}}{${n}}=\\frac{${n + 1}}{2}$`,
          `よって $\\frac{1}{${n}}\\times\\frac{${n + 1}}{2}=${tx(ans)}$`];
      }
      chkEq(bf, ans, 'kufu sq ' + v);
      return { q: `$${ex}$ を，くふうして計算しなさい。`, a: `$${tx(ans)}$`, e: L.join('\n') };
    } });

  /* ---- 連続する 4 つの整数の積＋1 は平方数 ---- */
  T({ id: 'olym_shiki_four_prod', unit: U, sub: SUB, level: 4, name: '連続する 4 つの整数の積に 1 をたした数（平方数になる）', kw: KW + '連続する整数の積 平方数 置きかえ 乗法公式 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['sqrt', 'sqrt', 'which', 'd2']), d = v === 'd2' ? 2 : 1;
      const n = d === 2 ? r.int(5, 99) : r.chance(0.5) ? r.int(11, 99) : r.int(101, 999);
      const c = d ** 4, ans = n * (n + 3 * d) + d * d;
      /* 検算：積をそのまま計算して，ans の 2 乗と比べる */
      const P = n * (n + d) * (n + 2 * d) * (n + 3 * d) + c;
      chkEq(P, ans * ans, 'four prod');
      chkOk(Math.round(Math.sqrt(P)) === ans, 'four prod sqrt');
      const pt = `${n}\\times ${n + d}\\times ${n + 2 * d}\\times ${n + 3 * d}+${c}`;
      const q = v === 'which' ? `$${pt}$ は，ある正の整数を 2 乗した数になっています。その正の整数を求めなさい。` : `$\\sqrt{${pt}}$ の値を求めなさい。`;
      const L = [`【考え方】4 つの数を「外側の 2 つ」と「内側の 2 つ」に分けてかけると，よく似た式になる。$n=${n}$ とおいて，文字で考える。`];
      if (d === 1) L.push('外側：$n(n+3)=n^2+3n$，内側：$(n+1)(n+2)=n^2+3n+2$',
        '$n^2+3n+1=t$ とおくと，外側は $t-1$，内側は $t+1$ だから，$n(n+1)(n+2)(n+3)+1=(t-1)(t+1)+1=t^2-1+1=t^2$',
        `$t=n(n+3)+1=${n}\\times ${n + 3}+1=${ans}$`);
      else L.push('外側：$n(n+6)=n^2+6n$，内側：$(n+2)(n+4)=n^2+6n+8$',
        '$n^2+6n+4=t$ とおくと，外側は $t-4$，内側は $t+4$ だから，$n(n+2)(n+4)(n+6)+16=(t-4)(t+4)+16=t^2-16+16=t^2$',
        `$t=n(n+6)+4=${n}\\times ${n + 6}+4=${ans}$`);
      L.push(v === 'which' ? `よって，求める正の整数は ${ans}` : `$t$ は正だから，$\\sqrt{t^2}=t$。よって ${ans}`);
      return { q, a: `$${ans}$`, e: L.join('\n') };
    } });

  /* ---- x＋1/x の値から x²＋1/x² などを求める ---- */
  T({ id: 'olym_shiki_recip', unit: U, sub: SUB, level: 3, name: 'x＋1/x の値から x²＋1/x² などの値を求める', kw: KW + '式の値 逆数 乗法公式 2 乗する 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['sq3', 'sq3', 'four', 'quad', 'minus']);
      const k = { sq3: r.int(3, 15), four: r.int(3, 10), quad: r.int(3, 15), minus: r.int(1, 12) }[v];
      /* 検算用：実際の x（正の解）で x^m＋1/x^m を小数で計算する */
      const x = v === 'minus' ? (k + Math.sqrt(k * k + 4)) / 2 : (k + Math.sqrt(k * k - 4)) / 2;
      const pw = (m) => x ** m + x ** -m, near = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
      const sqL = '$(x+\\frac{1}{x})^2=x^2+2\\times x\\times\\frac{1}{x}+\\frac{1}{x^2}=x^2+2+\\frac{1}{x^2}$';
      let q, a, L;
      if (v === 'sq3') {
        const k2 = k * k - 2, k3 = k * k2 - k;
        chkOk(near(x + 1 / x, k) && near(pw(2), k2) && near(pw(3), k3), 'recip sq3');
        q = `$x+\\frac{1}{x}=${k}$ のとき，$x^2+\\frac{1}{x^2}$ と $x^3+\\frac{1}{x^3}$ の値をそれぞれ求めなさい。`;
        a = `$x^2+\\frac{1}{x^2}=${k2}$，$x^3+\\frac{1}{x^3}=${k3}$`;
        L = ['【考え方】$x\\times\\frac{1}{x}=1$ だから，$x+\\frac{1}{x}$ を 2 乗したり，ほかの式とかけたりすると，求めたい式が出てくる。',
          sqL, `だから $x^2+\\frac{1}{x^2}=${k}^2-2=${k2}$`,
          '$(x+\\frac{1}{x})(x^2+\\frac{1}{x^2})=x^3+\\frac{1}{x}+x+\\frac{1}{x^3}$',
          `だから $x^3+\\frac{1}{x^3}=${k}\\times ${k2}-${k}=${k3}$`,
          `よって $x^2+\\frac{1}{x^2}=${k2}$，$x^3+\\frac{1}{x^3}=${k3}$`];
      } else if (v === 'four') {
        const k2 = k * k - 2, k4 = k2 * k2 - 2;
        chkOk(near(x + 1 / x, k) && near(pw(2), k2) && near(pw(4), k4), 'recip four');
        q = `$x+\\frac{1}{x}=${k}$ のとき，$x^4+\\frac{1}{x^4}$ の値を求めなさい。`;
        a = `$${k4}$`;
        L = ['【考え方】$x\\times\\frac{1}{x}=1$ を使って，2 乗することを 2 回くり返す。',
          sqL, `だから $x^2+\\frac{1}{x^2}=${k}^2-2=${k2}$`,
          '$(x^2+\\frac{1}{x^2})^2=x^4+2\\times x^2\\times\\frac{1}{x^2}+\\frac{1}{x^4}=x^4+2+\\frac{1}{x^4}$',
          `よって $x^4+\\frac{1}{x^4}=${k2}^2-2=${k4}$`];
      } else if (v === 'quad') {
        const k2 = k * k - 2;
        chkOk(near(x * x - k * x + 1, 0) && near(pw(2), k2), 'recip quad');
        q = `$x^2-${k}x+1=0$ のとき，$x^2+\\frac{1}{x^2}$ の値を求めなさい。`;
        a = `$${k2}$`;
        L = ['【考え方】2 次方程式を解かなくても，両辺を $x$ でわると $x+\\frac{1}{x}$ の値がわかる。',
          '$x=0$ のとき左辺は 1 になって 0 にならないから，$x$ は 0 ではない',
          `両辺を $x$ でわると $x-${k}+\\frac{1}{x}=0$ だから，$x+\\frac{1}{x}=${k}$`,
          sqL, `よって $x^2+\\frac{1}{x^2}=${k}^2-2=${k2}$`];
      } else {
        const k2 = k * k + 2, k4 = k2 * k2 - 2;
        chkOk(near(x - 1 / x, k) && near(pw(2), k2) && near(pw(4), k4), 'recip minus');
        q = `$x-\\frac{1}{x}=${k}$ のとき，$x^2+\\frac{1}{x^2}$ と $x^4+\\frac{1}{x^4}$ の値をそれぞれ求めなさい。`;
        a = `$x^2+\\frac{1}{x^2}=${k2}$，$x^4+\\frac{1}{x^4}=${k4}$`;
        L = ['【考え方】$x\\times\\frac{1}{x}=1$ だから，$x-\\frac{1}{x}$ を 2 乗すると $x^2+\\frac{1}{x^2}$ が出てくる。',
          '$(x-\\frac{1}{x})^2=x^2-2\\times x\\times\\frac{1}{x}+\\frac{1}{x^2}=x^2-2+\\frac{1}{x^2}$',
          `だから $x^2+\\frac{1}{x^2}=${k}^2+2=${k2}$`,
          '$(x^2+\\frac{1}{x^2})^2=x^4+2\\times x^2\\times\\frac{1}{x^2}+\\frac{1}{x^4}=x^4+2+\\frac{1}{x^4}$',
          `だから $x^4+\\frac{1}{x^4}=${k2}^2-2=${k4}$`,
          `よって $x^2+\\frac{1}{x^2}=${k2}$，$x^4+\\frac{1}{x^4}=${k4}$`];
      }
      return { q, a, e: L.join('\n') };
    } });

  /* ---- x＋y と xy から式の値（対称式） ---- */
  T({ id: 'olym_shiki_sym', unit: U, sub: SUB, level: 2, name: 'x＋y と xy の値から式の値を求める（対称式）', kw: KW + '対称式 式の値 乗法公式 和と積 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['sp', 'sp', 'root', 'diff']);
      const near = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
      if (v === 'diff') {
        const d = r.int(1, 9), p = r.int(1, 24), Q = d * d + 2 * p, W = d * d + 4 * p;
        const x = (d + Math.sqrt(d * d + 4 * p)) / 2, y = x - d;
        chkOk(near(x * y, p) && near(x * x + y * y, Q) && near((x + y) ** 2, W), 'sym diff');
        return { q: `$x-y=${d}$，$xy=${p}$ のとき，$x^2+y^2$ と $(x+y)^2$ の値をそれぞれ求めなさい。`,
          a: `$x^2+y^2=${Q}$，$(x+y)^2=${W}$`,
          e: ['【考え方】$(x-y)^2$ と $(x+y)^2$ を展開すると，どちらにも $x^2+y^2$ と $xy$ が出てくる。',
            `$(x-y)^2=x^2-2xy+y^2$ だから，$x^2+y^2=(x-y)^2+2xy=${d}^2+2\\times ${p}=${Q}$`,
            `$(x+y)^2=x^2+2xy+y^2=(x^2+y^2)+2xy=${Q}+2\\times ${p}=${W}$`,
            `よって $x^2+y^2=${Q}$，$(x+y)^2=${W}$`].join('\n') };
      }
      let s, p, x, y, q, a0, b0;
      if (v === 'sp') {
        s = r.int(3, 11); p = tryUntil(() => r.int(-8, 30), (pp) => pp !== 0 && s * s - 4 * pp > 0);
        x = (s + Math.sqrt(s * s - 4 * p)) / 2; y = s - x;
      } else {
        [a0, b0] = tryUntil(() => [r.int(1, 6), r.pick([2, 3, 5, 6, 7, 10, 11])], ([aa, bb]) => aa * aa !== bb);
        s = 2 * a0; p = a0 * a0 - b0; x = a0 + Math.sqrt(b0); y = a0 - Math.sqrt(b0);
      }
      const Q = s * s - 2 * p;
      const w = r.pick(v === 'sp' ? ['diff2', 'x2y', 'inv', 'ratio', 'cube'] : ['x2y', 'cube', 'mix', 'inv']);
      const sec = {
        diff2: { t: '(x-y)^2', val: F(s * s - 4 * p), num: (x - y) ** 2, ln: [`$(x-y)^2=x^2-2xy+y^2=(x^2+y^2)-2xy=${Q}-2\\times ${ng(p)}=${s * s - 4 * p}$`] },
        x2y: { t: 'x^2y+xy^2', val: F(p * s), num: x * x * y + x * y * y, ln: [`$x^2y+xy^2=xy(x+y)=${ng(p)}\\times ${s}=${p * s}$`] },
        inv: { t: '\\frac{1}{x}+\\frac{1}{y}', val: F(s, p), num: 1 / x + 1 / y, ln: [`$\\frac{1}{x}+\\frac{1}{y}=\\frac{y+x}{xy}=${s}\\div ${ng(p)}=${tx(F(s, p))}$`] },
        ratio: { t: '\\frac{y}{x}+\\frac{x}{y}', val: F(Q, p), num: y / x + x / y, ln: [`$\\frac{y}{x}+\\frac{x}{y}=\\frac{y^2+x^2}{xy}=${Q}\\div ${ng(p)}=${tx(F(Q, p))}$`] },
        cube: { t: 'x^3+y^3', val: F(s * Q - p * s), num: x ** 3 + y ** 3, ln: ['$(x+y)(x^2+y^2)=x^3+xy^2+x^2y+y^3=x^3+y^3+xy(x+y)$', `だから $x^3+y^3=${s}\\times ${Q}-${ng(p)}\\times ${s}=${s * Q - p * s}$`] },
        mix: { t: 'x^2-xy+y^2', val: F(Q - p), num: x * x - x * y + y * y, ln: [`$x^2-xy+y^2=(x^2+y^2)-xy=${Q}-${ng(p)}=${Q - p}$`] },
      }[w];
      /* 検算：実際の x，y（小数）で計算した値と比べる */
      chkOk(near(x + y, s) && near(x * y, p) && near(x * x + y * y, Q) && near(sec.num, sec.val.v), 'sym ' + v + ' ' + w);
      const L = ['【考え方】$x^2+y^2$ のように，$x$ と $y$ を入れかえても変わらない式（対称式）は，$x+y$ と $xy$ を使って表せる。'];
      if (v === 'root') {
        const rt = `\\sqrt{${b0}}`;
        q = `$x=${a0}+${rt}$，$y=${a0}-${rt}$ のとき，$x^2+y^2$ と $${sec.t}$ の値をそれぞれ求めなさい。`;
        L.push(`$x+y=(${a0}+${rt})+(${a0}-${rt})=${s}$，$xy=(${a0}+${rt})(${a0}-${rt})=${a0}^2-${b0}=${p}$`);
      } else q = `$x+y=${s}$，$xy=${p}$ のとき，$x^2+y^2$ と $${sec.t}$ の値をそれぞれ求めなさい。`;
      L.push(`$(x+y)^2=x^2+2xy+y^2$ だから，$x^2+y^2=(x+y)^2-2xy=${s}^2-2\\times ${ng(p)}=${Q}$`, ...sec.ln,
        `よって $x^2+y^2=${Q}$，$${sec.t}=${tx(sec.val)}$`);
      return { q, a: `$x^2+y^2=${Q}$，$${sec.t}=${tx(sec.val)}$`, e: L.join('\n') };
    } });

  /* ---- ax＋by＝c の正の整数解の個数 ---- */
  T({ id: 'olym_shiki_lin_count', unit: U, sub: SUB, level: 3, name: 'ax＋by＝c をみたす正の整数の組の個数', kw: KW + '不定方程式 2 元 1 次方程式 整数解 正の整数の組 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['eq', 'eq', 'zero', 'shop']), lo = v === 'zero' ? 0 : 1;
      const [a, b] = tryUntil(() => [r.int(2, 9), r.int(3, 13)], ([p, q]) => p < q && gcd2(p, q) === 1);
      const sols = (cc) => { const o = []; for (let y = lo; b * y <= cc; y++) { const t = cc - b * y; if (t % a === 0 && t / a >= lo) o.push([t / a, y]); } return o; };
      const c = tryUntil(() => r.int(a * b, 9 * a * b), (cc) => { const n = sols(cc).length; return n >= 3 && n <= 8; });
      const S = sols(c), N = S.length, [x0, y0] = S[0];
      /* 検算：x と y の組をすべて調べる。解は y が a ずつ，x が b ずつ変わる */
      let bf = 0; for (let xx = lo; a * xx <= c; xx++) for (let yy = lo; a * xx + b * yy <= c; yy++) if (a * xx + b * yy === c) bf++;
      chkEq(bf, N, 'lin count');
      S.forEach(([xx, yy], i) => { chkEq(xx, x0 - b * i, 'x step'); chkEq(yy, y0 + a * i, 'y step'); });
      chkOk(y0 - lo < a, 'first y');
      const un = v === 'shop' ? '通り' : '組';
      const skip = y0 === lo ? '' : `$y$ が ${y0 - lo <= 4 ? jl(range(lo, y0 - 1)) : `${lo} から ${y0 - 1} まで`} のときはわり切れず，`;
      const L = [v === 'shop' ? `【考え方】あめを $x$ 個，ガムを $y$ 個買うとすると $${10 * a}x+${10 * b}y=${10 * c}$，両辺を 10 でわって $${a}x+${b}y=${c}$。1 組の答えを見つけたら，$x$ を ${b} 減らし $y$ を ${a} 増やしても，$${a}x+${b}y$ の値は変わらない。`
        : `【考え方】1 組の解を見つけたら，$x$ を ${b} 減らし $y$ を ${a} 増やしても，$${a}x+${b}y$ の値は変わらない（$${a}\\times ${b}$ 減って $${b}\\times ${a}$ 増える）。これで解をすべて見つける。`,
        `$${a}x=${c}-${b}y$ だから，$${c}-${b}y$ は ${a} でわり切れる。${skip}$y=${y0}$ のとき $${a}x=${c - b * y0}$ で $x=${x0}$`,
        `ほかの解を $(x',\\ y')$ とすると，$${a}x'+${b}y'=${a}\\times ${x0}+${b}\\times ${y0}$ より $${a}(${x0}-x')=${b}(y'-${y0})$。${a} と ${b} は 1 以外に公約数がないので，$y'-${y0}$ は ${a} の倍数`,
        `$y'$ は ${y0} 以上だから，解は $y$ を ${a} ずつ増やし，$x$ を ${b} ずつ減らしたもので，$(x,\\ y)=${S.map(([xx, yy]) => `(${xx},\\ ${yy})`).join('，')}$（この次は $x$ が${lo ? ' 0 以下' : '負の数'}になる）`,
        `よって ${N} ${un}`];
      const q = v === 'shop' ? `1 個 ${10 * a} 円のあめと 1 個 ${10 * b} 円のガムを，どちらも 1 個以上買って，代金の合計をちょうど ${10 * c} 円にします。あめとガムの個数の組み合わせは何通りありますか。`
        : `$${a}x+${b}y=${c}$ をみたす${lo ? '正の整数' : ' 0 以上の整数'}の組 $(x,\\ y)$ は何組ありますか。`;
      return { q, a: `${N} ${un}`, e: L.join('\n') };
    } });

  /* ---- |x−a|＋|x−b|＋… の最小値（数直線上のきょり） ---- */
  T({ id: 'olym_shiki_absmin', unit: U, sub: SUB, level: 3, name: '|x−a|＋|x−b|＋… の最小値（数直線上のきょりで考える）', kw: KW + '絶対値 数直線 きょりの和 最小値 まん中の点 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['three', 'four', 'five', 'weight']);
      const np = { three: 3, four: 4, five: 5, weight: 3 }[v];
      const ps = tryUntil(() => r.sample(range(-9, 16), np).sort((p, q) => p - q), (z) => z[0] < 0 || r.chance(0.3));
      const ws = v === 'weight' ? r.pick([[2, 1, 2], [3, 1, 1], [1, 1, 3], [1, 3, 1], [3, 2, 2], [2, 2, 3], [1, 2, 4], [4, 2, 1], [2, 4, 1], [1, 4, 2]]) : ps.map(() => 1);
      const Z = []; ps.forEach((p, i) => { for (let k = 0; k < ws[i]; k++) Z.push(p); });
      const W = Z.length, f = (x) => sum(ps.map((p, i) => ws[i] * Math.abs(x - p)));
      const ab = (p) => (p > 0 ? `|x-${p}|` : p < 0 ? `|x+${-p}|` : '|x|');
      const order = r.shuffle(range(0, np - 1)), ex = order.map((i) => (ws[i] === 1 ? '' : ws[i]) + ab(ps[i])).join('+');
      const pairs = range(0, Math.floor(W / 2) - 1).map((i) => [Z[i], Z[W - 1 - i]]), ds = pairs.map(([p, q]) => q - p), mn = sum(ds);
      /* 検算：x を整数で 1 つずつ動かして値を調べる（折れ目は整数なので，最小は整数のところでとる） */
      const xs = range(Z[0] - 5, Z[W - 1] + 5), vals = xs.map(f), bmin = Math.min(...vals), arg = xs.filter((x, i) => vals[i] === bmin);
      chkEq(bmin, mn, 'absmin ' + v);
      if (W % 2) chkSame(arg, [Z[(W - 1) / 2]], 'absmin arg'); else chkSame(arg, range(Z[W / 2 - 1], Z[W / 2]), 'absmin range');
      const L = ['【考え方】$|x-a|$ は，数直線上で $x$ を表す点と $a$ を表す点のきょり。きょりの和が最も小さくなる点を，数直線の上で考える。'];
      const neg = ps.find((p) => p < 0);
      if (neg !== undefined) L[0] += `（$|x+${-neg}|=|x-(${neg})|$ は $x$ と $${neg}$ のきょり）`;
      if (v === 'weight') {
        const wi = ps.findIndex((_, i) => ws[i] > 1);
        L.push(`$${ws[wi]}${ab(ps[wi])}$ は $${Array(ws[wi]).fill(ab(ps[wi])).join('+')}$ のことだから，数直線上の $${ps[wi]}$ の位置に点が ${ws[wi]} 個重なっていると考える${ws.filter((x) => x > 1).length > 1 ? '（ほかの係数も同じように考える）' : ''}`);
      }
      L.push(`数直線上に $${Z.join(',\\ ')}$ を表す ${W} 個の点をとり，$x$ を表す点を X とすると，求める式は X とこれらの点とのきょりの和`);
      /* 同じ位置の 2 点の組（きょり 0）は文章では組にしない */
      const pv = pairs.filter(([p, q]) => p < q), dv = pv.map(([p, q]) => q - p), one = pv.length === 1;
      chkEq(sum(dv), mn, 'absmin dv');
      const pt = pv.map(([p, q]) => `（$${p}$ と $${q}$）`).join('');
      L.push(one ? `両はしの 2 点${pt}を組にすると，X がこの 2 点の間（両はしをふくむ）にあるとき X との 2 つのきょりの和が最も小さく，その値は 2 点の間のきょり ${dv[0]}`
        : `外側から 2 点ずつ組にすると ${pt}。どの組も，X が 2 点の間（両はしをふくむ）にあるとき X との 2 つのきょりの和が最も小さく，その値は 2 点の間のきょり ${jl(dv)}（順に）`);
      let q, a;
      if (W % 2) {
        const m = Z[(W - 1) / 2], rest = pv.length < pairs.length ? `組にならずに残った点はすべて $${m}$ の位置にあり，それらとのきょりも 0 で最も小さい` : 'まん中の点とのきょりも 0 で最も小さい';
        L.push(`まん中の $${m}$ は${one ? 'この 2 点の間にある' : 'どの組の 2 点の間にもある'}ので，$x=${m}$ のとき，${one ? 'この組のきょりの和が' : 'どの組も同時に'}最も小さくなる（${rest}）`,
          `よって $x=${m}$ のとき最小で，最小値は ${one ? mn : `$${dv.join('+')}=${mn}$`}`);
        q = `$x$ がいろいろな値をとるとき，$${ex}$ の値を最も小さくする $x$ の値と，そのときの値（最小値）を求めなさい。ただし，$|a|$ は数 $a$ の絶対値を表します。`;
        a = `$x=${m}$ のとき，最小値 ${mn}`;
      } else {
        const lo = Z[W / 2 - 1], hi = Z[W / 2];
        L.push(`内側の組の 2 点 $${lo}$ と $${hi}$ の間は，外側の組の 2 点の間にもふくまれるので，$${lo}\\leqq x\\leqq ${hi}$ のとき，どちらの組も同時に最も小さくなる`,
          `よって最小値は $${ds.join('+')}=${mn}$ で，そのときの $x$ の範囲は $${lo}\\leqq x\\leqq ${hi}$`);
        q = `$x$ がいろいろな値をとるとき，$${ex}$ の最も小さい値（最小値）を求めなさい。また，最小値になるときの $x$ の値の範囲を，不等号を使って表しなさい。ただし，$|a|$ は数 $a$ の絶対値を表します。`;
        a = `最小値 ${mn}，$${lo}\\leqq x\\leqq ${hi}$`;
      }
      return { q, a, e: L.join('\n') };
    } });

  /* ---------- 3×3 の魔方陣 ---------- */
  const MPOS = ['左上', '上のまん中', '右上', '左のまん中', 'まん中', '右のまん中', '左下', '下のまん中', '右下'];
  const MLN = [[0, 1, 2, '上の横の列'], [3, 4, 5, 'まん中の横の列'], [6, 7, 8, '下の横の列'], [0, 3, 6, '左の縦の列'], [1, 4, 7, 'まん中の縦の列'], [2, 5, 8, '右の縦の列'], [0, 4, 8, '左上から右下へのななめの列'], [2, 4, 6, '右上から左下へのななめの列']];
  const OPP = [[0, 8], [2, 6], [1, 7], [3, 5]];
  /* まん中を c として，ほかのますは c＋u×（係数）＋w×（係数）で表せる（3×3 の魔方陣はすべてこの形） */
  const MCO = [[1, 0], [-1, -1], [0, 1], [-1, 1], [0, 0], [1, -1], [0, -1], [1, 1], [-1, 0]];
  const magicFig = (cells) => {
    const o = [];
    for (let i = 0; i <= 3; i++) { o.push(DK.seg([2 * i, 0], [2 * i, 6], { w: 1.6 })); o.push(DK.seg([0, 2 * i], [6, 2 * i], { w: 1.6 })); }
    cells.forEach((s, k) => { if (s) o.push(DK.txt([2 * (k % 3) + 1, 5 - 2 * Math.floor(k / 3)], s, { sz: 18 })); });
    return exFit(o, [], 0.2, 130);
  };

  T({ id: 'olym_shiki_magic', unit: U, sub: SUB, level: 2, name: '3×3 の魔方陣（一部の数から残りのますを決める）', kw: KW + '魔方陣 3×3 和が等しい まん中の数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['opp', 'opp', 'ctr']);
      const [c, u, w] = tryUntil(() => [r.int(7, 18), r.nz(-7, 7), r.nz(-7, 7)], ([c0, u0, w0]) => {
        const s = MCO.map(([p, q]) => c0 + p * u0 + q * w0); return new Set(s).size === 9 && Math.min(...s) >= 1 && Math.max(...s) <= 36; });
      const val = MCO.map(([p, q]) => c + p * u + q * w), S = 3 * c;
      MLN.forEach((ln) => chkEq(val[ln[0]] + val[ln[1]] + val[ln[2]], S, 'magic line'));
      /* わかっている数から，「まん中の数」→「1 列の和」→「残りが 1 つだけの列」の順に決めていく */
      const solve = (giv) => {
        const kn = Array(9).fill(null), st = []; giv.forEach((i) => { kn[i] = val[i]; });
        let pr = null;
        if (kn[4] === null) { pr = OPP.find(([i, j]) => kn[i] !== null && kn[j] !== null); if (!pr) return null; kn[4] = (kn[pr[0]] + kn[pr[1]]) / 2; }
        let prog = true;
        while (prog) {
          prog = false;
          MLN.forEach((ln) => {
            const un = ln.slice(0, 3).filter((i) => kn[i] === null);
            if (un.length === 1) { const i = un[0], ot = ln.slice(0, 3).filter((j) => j !== i); kn[i] = S - kn[ot[0]] - kn[ot[1]]; st.push({ i, ot, nm: ln[3] }); prog = true; }
          });
        }
        return { kn, st, pr };
      };
      const need = (res, tg) => { const nd = new Set([tg]), out = []; for (let k = res.st.length - 1; k >= 0; k--) { const s = res.st[k]; if (nd.has(s.i)) { out.unshift(s); s.ot.forEach((j) => nd.add(j)); } } return out; };
      const { giv, res, tg, steps } = tryUntil(() => {
        let g;
        if (v === 'opp') { const pr = r.pick(OPP); g = pr.concat([r.pick(range(0, 8).filter((i) => i !== 4 && !pr.includes(i)))]); }
        else { const a1 = r.pick([0, 1, 2, 3, 5, 6, 7, 8]), op = OPP.find((p) => p.includes(a1)), b1 = r.pick([0, 1, 2, 3, 5, 6, 7, 8].filter((i) => !op.includes(i))); g = [4, a1, b1]; }
        const rs = solve(g);
        if (!rs || rs.kn.some((x) => x === null)) return null;
        rs.kn.forEach((x, i) => chkEq(x, val[i], 'magic solve'));
        const cand = range(0, 8).filter((i) => !g.includes(i) && i !== 4 && need(rs, i).length >= 2 && need(rs, i).length <= 3);
        if (!cand.length) return null;
        const t = r.pick(cand);
        return { giv: g, res: rs, tg: t, steps: need(rs, t) };
      }, (o) => o !== null);
      /* 検算：わかっている 3 つのますの式（c，u，w の連立方程式）をクラメルの公式で解き，答えのますの値を求める */
      const M3 = giv.map((i) => [1, MCO[i][0], MCO[i][1]]), rhs = giv.map((i) => val[i]);
      const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(M3); chkOk(D !== 0, 'magic det');
      const col = (k) => M3.map((row, i) => row.map((x, j) => (j === k ? rhs[i] : x)));
      const cs = [0, 1, 2].map((k) => F(det(col(k)), D));
      chkEq(cs[0].add(cs[1].mul(MCO[tg][0])).add(cs[2].mul(MCO[tg][1])), val[tg], 'magic cramer');
      const L = ['【考え方】3×3 の魔方陣では「1 列の和 ＝ まん中の数 × 3」になる（まん中を通る 4 つの列をたすと，まん中の数を 4 回，ほかの 8 つの数を 1 回ずつたしたものになり，9 つの数全部の和（1 列の和の 3 倍）より，まん中の数 3 つ分だけ大きいから）。'];
      if (res.pr) {
        const [i, j] = res.pr;
        L.push(`${MPOS[i]}の ${val[i]} と${MPOS[j]}の ${val[j]} は，まん中をはさんで 1 列に並ぶ。${val[i]}＋（まん中の数）＋${val[j]}＝（まん中の数）×3 だから，（まん中の数）×2＝$${val[i]}+${val[j]}=${val[i] + val[j]}$ で，まん中の数は $${val[i] + val[j]}\\div 2=${c}$`);
      } else L.push(`まん中の数は ${c}`);
      L.push(`1 列の和は $${c}\\times 3=${S}$`);
      steps.forEach((s) => L.push(`${MPOS[s.i]}：${s.nm}の和が ${S} だから，$${S}-${val[s.ot[0]]}-${val[s.ot[1]]}=${val[s.i]}$`));
      L.push(`よって，ア に入る数は ${val[tg]}`);
      const cells = range(0, 8).map((i) => (giv.includes(i) ? String(val[i]) : i === tg ? 'ア' : ''));
      return { q: '右の図の 3×3 のますに，縦・横・ななめのどの列の 3 つの数の和も等しくなるように，数を 1 つずつ入れます。ア に入る数を求めなさい。',
        a: `${val[tg]}`, e: L.join('\n'), fig: magicFig(cells) };
    } });

  /* ---------- 平均の速さ・平均点 ---------- */
  const SPD = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 48, 50, 60, 72, 75, 80, 90];
  const okDec = (f) => { const s = decStr(f); return !!s && (s.split('.')[1] || '').length <= 1; };
  const RT = [], TRI = [], NEED = [];
  SPD.forEach((a) => SPD.forEach((b) => {
    if (a !== b && lcm2(a, b) <= 360 && okDec(F(2 * a * b, a + b))) RT.push([a, b]);
    /* 往復の平均を m にする帰りの速さ b ＝ a×m÷(2a−m) */
    /* 帰りは時速 60 km 以下・行きの 3 倍以下（徒歩や自転車で時速 120 km にならないように） */
    if (a < b && b < 2 * a && (a * b) % (2 * a - b) === 0 && (a * b) / (2 * a - b) <= Math.min(60, 3 * a)) NEED.push([a, b, (a * b) / (2 * a - b)]);
  }));
  SPD.forEach((a) => SPD.forEach((b) => SPD.forEach((c) => {
    if (a < b && b < c && lcm2(lcm2(a, b), c) <= 360) { const h = F(1, a).add(F(1, b)).add(F(1, c)); if (okDec(F(3).div(h))) TRI.push([a, b, c]); }
  })));

  T({ id: 'olym_shiki_avg_speed', unit: U, sub: SUB, level: 2, name: '平均の速さ・平均点（全体で考える）', kw: KW + '平均の速さ 往復 平均点 全体で考える 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['rt', 'rt', 'tri', 'need', 'test']);
      const ds = (f) => decStr(F(f));
      let q, a, L;
      if (v === 'rt') {
        const [s1, s2] = r.pick(RT), Ld = lcm2(s1, s2), t1 = Ld / s1, t2 = Ld / s2, T2 = t1 + t2, ans = F(2 * Ld, T2);
        chkEq(ans, F(2 * s1 * s2, s1 + s2), 'avg rt');
        q = `A 地点と B 地点の間を往復しました。行きは時速 ${s1} km，帰りは時速 ${s2} km で進みました。往復の平均の速さは時速何 km ですか。`;
        a = `時速 ${ds(ans)} km`;
        L = [`【考え方】平均の速さは（全体の道のり）÷（全体の時間）で求める。2 つの速さの平均 $(${s1}+${s2})\\div 2$ ではない。`,
          `片道の道のりを ${Ld} km とする（${s1} と ${s2} の最小公倍数。道のりを何 km としても答えは同じ）`,
          `行きは $${Ld}\\div ${s1}=${t1}$（時間），帰りは $${Ld}\\div ${s2}=${t2}$（時間）`,
          `往復の道のりは $${Ld}\\times 2=${2 * Ld}$（km），時間は $${t1}+${t2}=${T2}$（時間）`,
          `よって $${2 * Ld}\\div ${T2}=${ds(ans)}$ より，時速 ${ds(ans)} km`];
      } else if (v === 'tri') {
        const sp = r.shuffle(r.pick(TRI)), Ld = lcm2(lcm2(sp[0], sp[1]), sp[2]), ts = sp.map((s) => Ld / s), T3 = sum(ts), ans = F(3 * Ld, T3);
        chkEq(ans, F(3).div(F(1, sp[0]).add(F(1, sp[1])).add(F(1, sp[2]))), 'avg tri');
        q = `A 地点から B 地点，C 地点を通って D 地点まで，道のりが等しい AB 間，BC 間，CD 間を，順に時速 ${sp[0]} km，時速 ${sp[1]} km，時速 ${sp[2]} km で進みました。全体の平均の速さは時速何 km ですか。`;
        a = `時速 ${ds(ans)} km`;
        L = ['【考え方】平均の速さは（全体の道のり）÷（全体の時間）で求める。3 つの速さの平均ではない。',
          `AB 間の道のりを ${Ld} km とする（${jl(sp)} の最小公倍数。道のりを何 km としても答えは同じ）`,
          `かかる時間は順に $${Ld}\\div ${sp[0]}=${ts[0]}$，$${Ld}\\div ${sp[1]}=${ts[1]}$，$${Ld}\\div ${sp[2]}=${ts[2]}$（時間）`,
          `全体の道のりは $${Ld}\\times 3=${3 * Ld}$（km），時間は $${ts.join('+')}=${T3}$（時間）`,
          `よって $${3 * Ld}\\div ${T3}=${ds(ans)}$ より，時速 ${ds(ans)} km`];
      } else if (v === 'need') {
        const [s1, m, s2] = r.pick(NEED), Ld = lcm2(lcm2(s1, m), s2), Tt = (2 * Ld) / m, ta = Ld / s1, tb = Tt - ta;
        chkEq(F(2 * s1 * s2, s1 + s2), m, 'avg need');
        chkEq(Ld / tb, s2, 'avg need back');
        q = `A 地点と B 地点の間を往復します。行きは時速 ${s1} km で進みました。往復の平均の速さを時速 ${m} km にするには，帰りは時速何 km で進めばよいですか。`;
        a = `時速 ${s2} km`;
        L = ['【考え方】平均の速さは（全体の道のり）÷（全体の時間）。往復にかけてよい時間を先に求め，そこから帰りにかけられる時間を出す。',
          `計算しやすいように，片道の道のりを ${Ld} km とする（道のりを何 km としても答えは同じ）`,
          `往復 ${2 * Ld} km を平均時速 ${m} km で進むときの時間は $${2 * Ld}\\div ${m}=${Tt}$（時間）`,
          `行きにかかった時間は $${Ld}\\div ${s1}=${ta}$（時間）だから，帰りにかけられる時間は $${Tt}-${ta}=${tb}$（時間）`,
          `よって $${Ld}\\div ${tb}=${s2}$ より，時速 ${s2} km`];
      } else {
        const [p, d, n] = tryUntil(() => [r.int(55, 80), r.int(1, 4), r.int(4, 12)], ([pp, dd, nn]) => pp + nn * dd <= 100 && nn * dd >= 8);
        const sc = p + n * d;
        /* 検算：回数を 2 回から順に調べる */
        const bf = range(2, 60).filter((k) => F((k - 1) * p + sc, k).eq(F(p + d)));
        chkSame(bf, [n], 'avg test');
        q = `何回かテストを受けたところ，平均点は ${p} 点でした。次のテストで ${sc} 点をとったので，平均点は ${p + d} 点になりました。次のテストもふくめて，テストは全部で何回受けましたか。`;
        a = `${n} 回`;
        L = ['【考え方】平均点より高い点をとると，その「多い分」が全部の回数に分けられて，平均点が上がる。',
          `${sc} 点は，それまでの平均 ${p} 点より $${sc}-${p}=${sc - p}$（点）多い`,
          `この ${sc - p} 点が，次のテストもふくめた全部の回数に等しく分けられて，平均点が $${p + d}-${p}=${d}$（点）上がった`,
          `よって，全部の回数は $${sc - p}\\div ${d}=${n}$（回）`];
      }
      return { q, a, e: L.join('\n') };
    } });

  /* ---- 時計の長針と短針 ---- */
  T({ id: 'olym_shiki_clock', unit: U, sub: SUB, level: 3, name: '時計の長針と短針（つくる角・重なる時刻）', kw: KW + '時計算 長針 短針 追いつく 角の大きさ 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['angle', 'meet', 'line', 'right']);
      const L0 = '【考え方】長針は 1 時間（60 分）で 360° 回るから 1 分間に 6°，短針は 1 時間に 30° 回るから 1 分間に 0.5° 進む。だから，長針は短針に 1 分間に $6-0.5=5.5$（度）ずつ追いつく。';
      const mixed = (k) => `${Math.floor(k / 11)}\\frac{${k % 11}}{11}`;
      /* 検算：h 時から k/11 分後に，長針が短針より何度前にあるか（0.5° 単位の整数）を，k を 1 つずつ調べる */
      const scan = (h, targets) => range(1, 659).filter((k) => targets.includes((((k - 60 * h) % 720) + 720) % 720));
      if (v === 'angle') {
        const h = r.int(1, 11), m = tryUntil(() => r.int(1, 59), (mm) => (60 * h + mm - 12 * mm) % 360 !== 0);
        const lg = 6 * m, sh = 30 * h + m / 2, big = Math.max(lg, sh), sm = Math.min(lg, sh), df = big - sm, ans = df > 180 ? 360 - df : df;
        /* 検算：何分たったかから，針の位置を別に計算する */
        const t = 60 * h + m, l2 = ((t % 60) / 60) * 360, s2 = ((t % 720) / 720) * 360, dd = Math.abs(l2 - s2);
        chkOk(Math.abs(Math.min(dd, 360 - dd) - ans) < 1e-9, 'clock angle');
        return { q: `時計が ${h} 時 ${m} 分をさしているとき，長針と短針のつくる角のうち，小さいほうの角は何度ですか。`, a: `${ans}°`,
          e: ['【考え方】12 の位置から時計回りにはかった角度で，長針と短針の位置を表す。長針は 1 分間に 6°，短針は 1 時間に 30°，1 分間に 0.5° 進む。',
            `長針：$6\\times ${m}=${lg}$（度）`,
            `短針：${h} 時ちょうどに $30\\times ${h}=${30 * h}$（度）の位置にあり，${m} 分間で $0.5\\times ${m}=${m / 2}$（度）進むから，$${30 * h}+${m / 2}=${sh}$（度）`,
            `2 つの針の間は $${big}-${sm}=${df}$（度）` + (df > 180 ? `。180° より大きいので，小さいほうの角は $360-${df}=${ans}$（度）` : ''),
            `よって ${ans}°`].join('\n') };
      }
      let h, g, q, L;
      if (v === 'meet') {
        h = r.int(1, 10); g = 30 * h;
        chkSame(scan(h, [0]), [2 * g], 'clock meet');
        q = `${h} 時と ${h + 1} 時の間で，時計の長針と短針が重なる時刻は ${h} 時何分ですか。`;
        L = [L0, `${h} 時ちょうどのとき，長針は 12 を，短針は ${h} をさしていて，長針は短針より $30\\times ${h}=${g}$（度）後ろにある`,
          `重なるのは，長針が ${g}° 追いついたとき。$${g}\\div 5.5=${g}\\times\\frac{2}{11}=\\frac{${2 * g}}{11}=${mixed(2 * g)}$（分）`];
      } else if (v === 'line') {
        h = r.pick([1, 2, 3, 4, 7, 8, 9, 10, 11]); g = h <= 4 ? 30 * h + 180 : 30 * h - 180;
        chkSame(scan(h, [360]), [2 * g], 'clock line');
        q = `${h} 時と ${h + 1} 時の間で，時計の長針と短針が反対の向きに一直線になる時刻は ${h} 時何分ですか。`;
        L = [L0, `${h} 時ちょうどのとき，長針は短針より $30\\times ${h}=${30 * h}$（度）後ろにある`,
          h <= 4 ? `反対の向きになるのは，長針が短針に追いつき，さらに 180° 先へ進んだとき。長針が短針より $${30 * h}+180=${g}$（度）多く進めばよい`
            : `反対の向きになるのは，長針が短針の 180° 後ろまで追いついたとき。長針が短針より $${30 * h}-180=${g}$（度）多く進めばよい`,
          `$${g}\\div 5.5=${g}\\times\\frac{2}{11}=\\frac{${2 * g}}{11}=${mixed(2 * g)}$（分）`];
      } else {
        h = r.pick([1, 4, 5, 6, 7, 10, 11]);
        const gs = [30 * h - 270, 30 * h - 90, 30 * h + 90, 30 * h + 270].filter((x) => x > 0 && x < 330), wh = r.int(0, 1);
        chkOk(gs.length === 2, 'clock right 2');
        chkSame(scan(h, [180, 540]), gs.map((x) => 2 * x), 'clock right');
        g = gs[wh];
        const desc = (x) => ({ '-90': '長針が短針の 90° 後ろ', 90: '長針が短針の 90° 先', 270: '長針が短針の 270° 先，つまり 90° 後ろ', '-270': '長針が短針の 270° 後ろ，つまり 90° 先' })[x - 30 * h];
        q = `${h} 時と ${h + 1} 時の間で，時計の長針と短針が直角になる 2 つの時刻のうち，${wh ? 'おそい' : '早い'}ほうは ${h} 時何分ですか。`;
        L = [L0, `${h} 時ちょうどのとき，長針は短針より $30\\times ${h}=${30 * h}$（度）後ろにある`,
          `直角になるのは，長針が短針より ${gs[0]}° 多く進んだとき（${desc(gs[0])}）と，${gs[1]}° 多く進んだとき（${desc(gs[1])}）。${wh ? 'おそい' : '早い'}ほうは ${g}° 多く進んだとき`,
          `$${g}\\div 5.5=${g}\\times\\frac{2}{11}=\\frac{${2 * g}}{11}=${mixed(2 * g)}$（分）`];
      }
      const at = `${h} 時 $${mixed(2 * g)}$ 分`;
      L.push(`よって ${at}`);
      return { q, a: at, e: L.join('\n') };
    } });

  /* ---- 式をたし合わせて求める（連立方程式の発想） ---- */
  const lin3 = (cf, vs) => polyTx(cf.map((k, i) => [k, vs[i]]));
  T({ id: 'olym_shiki_sys_sum', unit: U, sub: SUB, level: 3, name: '式をたしたりひいたりしてまとめて求める（連立方程式の発想）', kw: KW + '連立方程式 式をたす まとめて求める 文字が 3 つ 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['pair3', 'add', 'add', 'sub', 'cyc4']);
      if (v === 'pair3') {
        const [x, y, z] = r.sample(range(1, 30), 3), A = x + y, B = y + z, C = z + x, S = x + y + z;
        /* 検算：x を 1 つずつ動かして，3 つの式をみたす組をすべてさがす */
        const bf = range(-100, 100).filter((xx) => { const yy = A - xx, zz = B - yy; return zz + xx === C; });
        chkSame(bf, [x], 'pair3');
        return { q: `$x+y=${A}$，$y+z=${B}$，$z+x=${C}$ のとき，$x$，$y$，$z$ の値をそれぞれ求めなさい。`, a: `$x=${x}$，$y=${y}$，$z=${z}$`,
          e: ['【考え方】3 つの式の左辺どうし，右辺どうしをすべてたすと，$x$，$y$，$z$ がどれも 2 回ずつ出てくる。',
            `$2x+2y+2z=${A}+${B}+${C}=${A + B + C}$ だから，$x+y+z=${A + B + C}\\div 2=${S}$`,
            `$x=(x+y+z)-(y+z)=${S}-${B}=${x}$，$y=(x+y+z)-(z+x)=${S}-${C}=${y}$`, `$z=(x+y+z)-(x+y)=${S}-${A}=${z}$`,
            `よって $x=${x}$，$y=${y}$，$z=${z}$`].join('\n') };
      }
      if (v === 'cyc4') {
        const [a, b, c, d] = r.sample(range(1, 25), 4), P = a + b + c, Q = b + c + d, R = c + d + a, S4 = d + a + b, tt = a + b + c + d;
        /* 検算：a，b を動かして，4 つの式をみたす組をすべてさがす */
        const bf = [];
        for (let aa = -50; aa <= 80; aa++) for (let bb = -50; bb <= 80; bb++) { const cc = P - aa - bb, dd = Q - bb - cc; if (cc + dd + aa === R && dd + aa + bb === S4) bf.push([aa, bb, cc, dd]); }
        chkSame(bf, [[a, b, c, d]], 'cyc4');
        return { q: `$a+b+c=${P}$，$b+c+d=${Q}$，$c+d+a=${R}$，$d+a+b=${S4}$ のとき，$a$，$b$，$c$，$d$ の値をそれぞれ求めなさい。`,
          a: `$a=${a}$，$b=${b}$，$c=${c}$，$d=${d}$`,
          e: ['【考え方】4 つの式の左辺どうし，右辺どうしをすべてたすと，$a$，$b$，$c$，$d$ がどれも 3 回ずつ出てくる。',
            `$3(a+b+c+d)=${P}+${Q}+${R}+${S4}=${3 * tt}$ だから，$a+b+c+d=${3 * tt}\\div 3=${tt}$`,
            `$a=(a+b+c+d)-(b+c+d)=${tt}-${Q}=${a}$，$b=(a+b+c+d)-(c+d+a)=${tt}-${R}=${b}$`,
            `$c=(a+b+c+d)-(d+a+b)=${tt}-${S4}=${c}$，$d=(a+b+c+d)-(a+b+c)=${tt}-${P}=${d}$`,
            `よって $a=${a}$，$b=${b}$，$c=${c}$，$d=${d}$`].join('\n') };
      }
      const vs = ['x', 'y', 'z'];
      let e1, e2, k = 0, m = 0;
      if (v === 'add') {
        [e1, e2, m] = tryUntil(() => { const mm = r.int(5, 9), p = [r.int(1, mm - 1), r.int(1, mm - 1), r.int(1, mm - 1)]; return [p, p.map((t) => mm - t), mm]; },
          ([p, q]) => new Set(p).size === 3 && (p[1] * q[2] - p[2] * q[1] !== 0 || p[2] * q[0] - p[0] * q[2] !== 0 || p[0] * q[1] - p[1] * q[0] !== 0));
      } else {
        k = r.int(1, 2);
        [e1, e2] = tryUntil(() => { const p = [r.int(1, 7), r.int(1, 7), r.int(1, 7)]; return [p.map((t) => t + k), p]; }, ([p]) => new Set(p).size === 3);
      }
      const [x, y, z] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)], A = e1[0] * x + e1[1] * y + e1[2] * z, B = e2[0] * x + e2[1] * y + e2[2] * z, S = x + y + z;
      /* 検算：x，y を動かして 2 つの式をみたす整数の組をさがし，x＋y＋z がいつも同じ値かを調べる */
      const sums = new Set(); let cnt = 0;
      for (let xx = -60; xx <= 60; xx++) for (let yy = -60; yy <= 60; yy++) {
        const t = A - e1[0] * xx - e1[1] * yy; if (t % e1[2] !== 0) continue;
        const zz = t / e1[2]; if (e2[0] * xx + e2[1] * yy + e2[2] * zz === B) { sums.add(xx + yy + zz); cnt++; }
      }
      chkSame([...sums], [S], 'sys sum ' + v); chkOk(cnt >= 2, 'sys sum not unique');
      const q = `$${lin3(e1, vs)}=${A}$，$${lin3(e2, vs)}=${B}$ のとき，$x+y+z$ の値を求めなさい。`;
      const head = `【考え方】式が 2 つで文字が 3 つあるので，$x$，$y$，$z$ の値は 1 つには決まらない。しかし，2 つの式を${v === 'add' ? 'たす' : 'ひく'}と，$x$，$y$，$z$ の係数がそろう。`;
      let L;
      if (v === 'add') L = [head, `2 つの式の左辺どうし，右辺どうしをたすと $${m}x+${m}y+${m}z=${A}+${B}=${A + B}$`, `$${m}(x+y+z)=${A + B}$`, `よって $x+y+z=${A + B}\\div ${m}=${S}$`];
      else {
        const lhs = k === 1 ? 'x+y+z' : `${k}x+${k}y+${k}z`;
        L = [head, `$x$，$y$，$z$ の係数は，はじめの式のほうがどれも ${k} ずつ大きい（${e1.map((t, i) => `${t} と ${e2[i]}`).join('，')}）`,
          `はじめの式から 2 番目の式をひくと $${lhs}=${A}-${B}=${A - B}$`];
        if (k === 2) L.push(`$2(x+y+z)=${A - B}$`);
        L.push(k === 1 ? `よって $x+y+z=${S}$` : `よって $x+y+z=${A - B}\\div 2=${S}$`);
      }
      return { q, a: `$${S}$`, e: L.join('\n') };
    } });

  /* ---- 規則的に並んだ数（かっこで区切る・群に分ける） ---- */
  T({ id: 'olym_shiki_group', unit: U, sub: SUB, level: 4, name: '規則的に並んだ数（かっこで区切って考える）', kw: KW + '群数列 規則 かっこで区切る 何番目 1 から n までの和 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['nat', 'odd', 'frac', 'rep']), ask = r.int(0, 1);
      const where = (N) => { let n = 1; while (tri(n) < N) n++; return [n, N - tri(n - 1)]; };
      /* 検算用：かっこ（組）を実際に作る */
      const groups = (n, mk) => range(1, n).map((g) => range(1, g).map((j) => mk(g, j)));
      const flat = (gs) => [].concat(...gs);
      const kHead = (n) => `$\\frac{${n - 1}\\times ${n}}{2}=${tri(n - 1)}$，$\\frac{${n}\\times ${n + 1}}{2}=${tri(n)}$`;
      let q, a, L;
      if (v === 'nat' || v === 'odd') {
        const od = v === 'odd', num = (g, j) => (od ? 2 * (tri(g - 1) + j) - 1 : tri(g - 1) + j);
        const head = od ? '1 から順に奇数を，$(1)$，$(3,\\ 5)$，$(7,\\ 9,\\ 11)$，$(13,\\ 15,\\ 17,\\ 19)$，… のように，左から 1 番目のかっこに 1 個，2 番目のかっこに 2 個，3 番目のかっこに 3 個，… と入れていきます。'
          : '1 から順に整数を，$(1)$，$(2,\\ 3)$，$(4,\\ 5,\\ 6)$，$(7,\\ 8,\\ 9,\\ 10)$，… のように，左から 1 番目のかっこに 1 個，2 番目のかっこに 2 個，3 番目のかっこに 3 個，… と入れていきます。';
        const what = od ? '奇数' : '数';
        if (ask === 0) {
          const n = od ? r.int(6, 25) : r.int(8, 30), gs = groups(n, num), t = tri(n - 1), f = num(n, 1), l = num(n, n), ans = sum(gs[n - 1]);
          chkEq(ans, od ? n ** 3 : (n * (n * n + 1)) / 2, 'group sum');
          chkEq(ans, ((f + l) * n) / 2, 'group sum fl');
          q = `${head}左から ${n} 番目のかっこに入っている${what}の和を求めなさい。`; a = `${ans}`;
          L = [`【考え方】${n} 番目のかっこより前に入っている${what}の個数を考えると，${n} 番目のかっこの最初の${what}がわかる。`,
            `1 番目から ${n - 1} 番目までのかっこに入っている${what}は $1+2+\\cdots+${n - 1}=\\frac{${n - 1}\\times ${n}}{2}=${t}$（個）`,
            od ? `${n} 番目のかっこには，${t + 1} 番目から ${t + n} 番目までの奇数が入る。$k$ 番目の奇数は $2k-1$ だから，最初は $2\\times ${t + 1}-1=${f}$，最後は $2\\times ${t + n}-1=${l}$`
              : `だから，${n} 番目のかっこには ${f} から ${l} までの ${n} 個の整数が入っている`,
            `その和は（最初の数＋最後の数）×（個数）÷2 で，$(${f}+${l})\\times ${n}\\div 2=${ans}$`,
            od ? `よって ${ans}（どのかっこでも，和は（かっこの番号）を 3 回かけた数になる。$1$，$8=2\\times 2\\times 2$，$27=3\\times 3\\times 3$，…）` : `よって ${ans}`];
        } else {
          const N = od ? 2 * r.int(51, 499) - 1 : r.int(60, 600), idx = od ? (N + 1) / 2 : N, [n, j] = where(idx);
          const gs = groups(n, num), g = gs.findIndex((x) => x.includes(N));
          chkEq(g + 1, n, 'group pos g'); chkEq(gs[g].indexOf(N) + 1, j, 'group pos j');
          q = `${head}${N} は，左から何番目のかっこの，左から何番目の${what}ですか。`; a = `${n} 番目のかっこの，左から ${j} 番目`;
          L = [`【考え方】$k$ 番目のかっこまでに入っている${what}の個数は $1+2+\\cdots+k=\\frac{k(k+1)}{2}$。${od ? `まず ${N} が何番目の奇数かを求める。` : 'この数が $k$ 番目のかっこの最後の数になる。'}`];
          if (od) L.push(`$k$ 番目の奇数は $2k-1$ だから，${N} は $(${N}+1)\\div 2=${idx}$（番目）の奇数`);
          L.push(`$k\\times(k+1)$ が $${2 * idx}$ に近くなる $k$ をさがすと，${kHead(n)}`,
            `${idx} は ${tri(n - 1)} より大きく ${tri(n)} 以下だから，${od ? `${idx} 番目の奇数は` : `${idx} は`} ${n} 番目のかっこに入っていて，そのかっこの最初は ${tri(n - 1) + 1} 番目${od ? 'の奇数' : 'の数'}`,
            `だから左から $${idx}-${tri(n - 1)}=${j}$（番目）。よって ${n} 番目のかっこの，左から ${j} 番目`);
        }
      } else if (v === 'frac') {
        const head = '分数を，$\\frac{1}{1}$，$\\frac{1}{2}$，$\\frac{2}{2}$，$\\frac{1}{3}$，$\\frac{2}{3}$，$\\frac{3}{3}$，$\\frac{1}{4}$，$\\frac{2}{4}$，… のように，約分しないで並べます。';
        const g0 = '【考え方】分母が同じ分数を 1 つの組にすると，分母が 1，2，3，… の組に，分数が 1 個，2 個，3 個，… 入っている。';
        if (ask === 0) {
          const N = tryUntil(() => r.int(40, 400), (nn) => { const [n, j] = where(nn); return j < n && gcd2(j, n) === 1; }), [n, j] = where(N);
          const seq = flat(groups(n, (g, jj) => [jj, g]));
          chkSame(seq[N - 1], [j, n], 'frac nth');
          q = `${head}はじめから数えて ${N} 番目の分数を求めなさい。`; a = `$\\frac{${j}}{${n}}$`;
          L = [g0, '分母が $k$ の組までに並ぶ分数の個数は $1+2+\\cdots+k=\\frac{k(k+1)}{2}$',
            `$k\\times(k+1)$ が $${2 * N}$ に近くなる $k$ をさがすと，${kHead(n)} だから，${N} 番目は分母が ${n} の組に入っている`,
            `分母が ${n} の組の最初は ${tri(n - 1) + 1} 番目の $\\frac{1}{${n}}$ だから，${N} 番目はその組の $${N}-${tri(n - 1)}=${j}$（番目）`,
            `よって $\\frac{${j}}{${n}}$`];
        } else {
          const [p, qd] = tryUntil(() => [r.int(1, 29), r.int(8, 30)], ([pp, qq]) => pp < qq && gcd2(pp, qq) === 1), N = tri(qd - 1) + p;
          const seq = flat(groups(qd, (g, jj) => [jj, g]));
          chkEq(seq.findIndex((s) => s[0] === p && s[1] === qd) + 1, N, 'frac pos');
          q = `${head}$\\frac{${p}}{${qd}}$ は，はじめから数えて何番目ですか。`; a = `${N} 番目`;
          L = [g0, `$\\frac{${p}}{${qd}}$ は，分母が ${qd} の組の ${p} 番目`,
            `分母が ${qd - 1} の組までに並ぶ分数は $1+2+\\cdots+${qd - 1}=\\frac{${qd - 1}\\times ${qd}}{2}=${tri(qd - 1)}$（個）`,
            `よって $${tri(qd - 1)}+${p}=${N}$（番目）`];
        }
      } else {
        const head = '1，1，2，1，2，3，1，2，3，4，1，2，… のように，数が規則正しく並んでいます。';
        const g0 = '【考え方】1 から始まるところで区切ると，$(1)$，$(1,\\ 2)$，$(1,\\ 2,\\ 3)$，… となり，$k$ 番目の組には 1 から $k$ までの $k$ 個の数が入っている。';
        if (ask === 0) {
          const N = r.int(40, 400), [n, j] = where(N), seq = flat(groups(n, (g, jj) => jj));
          chkEq(seq[N - 1], j, 'rep nth');
          q = `${head}はじめから数えて ${N} 番目の数を求めなさい。`; a = `${j}`;
          L = [g0, '$k$ 番目の組までに並ぶ数の個数は $1+2+\\cdots+k=\\frac{k(k+1)}{2}$',
            `$k\\times(k+1)$ が $${2 * N}$ に近くなる $k$ をさがすと，${kHead(n)} だから，${N} 番目は ${n} 番目の組に入っている`,
            `${n} 番目の組は ${tri(n - 1) + 1} 番目から始まるから，${N} 番目はその組の $${N}-${tri(n - 1)}=${j}$（番目）の数`,
            `${n} 番目の組は 1，2，3，… と 1 から順に並んでいるので，その ${j} 番目の数は ${j}。よって ${j}`];
        } else {
          const N = r.int(24, 60), [n, j] = where(N), seq = flat(groups(n, (g, jj) => jj)), ans = sum(seq.slice(0, N));
          const gsum = range(1, n - 1).map(tri), G = sum(gsum);
          chkEq(ans, G + tri(j), 'rep sum');
          q = `${head}はじめから ${N} 番目までの数をすべてたすと，和はいくつになりますか。`; a = `${ans}`;
          L = [g0 + '$k$ 番目の組の数の和は $1+2+\\cdots+k=\\frac{k(k+1)}{2}$。',
            `${n - 1} 番目の組までに並ぶ数は $\\frac{${n - 1}\\times ${n}}{2}=${tri(n - 1)}$（個）だから，${N} 番目は ${n} 番目の組の ${j} 番目の数${j === n ? '（その組の最後）' : ''}`,
            `1 番目から ${n - 1} 番目までの組の和は，順に ${jl(gsum)} で，合わせて $${gsum.join('+')}=${G}$`,
            `${n} 番目の組の 1 から ${j} までの和は ${j === 1 ? '1' : `$\\frac{${j}\\times ${j + 1}}{2}=${tri(j)}$`}`,
            `よって $${G}+${tri(j)}=${ans}$`];
        }
      }
      return { q, a, e: L.join('\n') };
    } });

  /* ---------- 覆面算（筆算の図） ---------- */
  const hissan = (rows, op, res) => {
    const W = Math.max(...rows.concat([res]).map((s) => s.length)) + 1, dy = 1.25, o = [];
    const put = (s, y) => s.split('').forEach((ch, i) => o.push(DK.txt([W - s.length + i, y], ch, { sz: 18 })));
    rows.forEach((s, i) => put(s, -i * dy));
    const yl = -(rows.length - 1) * dy;
    o.push(DK.txt([0, yl], op, { sz: 18 }));
    o.push(DK.seg([-0.5, yl - dy / 2], [W - 0.5, yl - dy / 2], { w: 1.6 }));
    put(res, yl - dy);
    return exFit(o, [], 0.4, 112);
  };
  /* すべての文字の数字の決め方を調べる（ちがう文字はちがう数字，2 けた以上の数のいちばん上の位は 0 でない） */
  const cryptAll = (words, ok) => {
    const letters = [...new Set(words.join('').split(''))], lead = new Set(words.filter((w) => w.length > 1).map((w) => w[0])), out = [];
    const mp = {}, used = Array(10).fill(false);
    const go = (i) => {
      if (i === letters.length) { const val = (w) => Number(w.split('').map((ch) => mp[ch]).join('')); if (ok(val)) out.push(Object.assign({}, mp)); return; }
      for (let d = 0; d <= 9; d++) { if (used[d] || (d === 0 && lead.has(letters[i]))) continue; used[d] = true; mp[letters[i]] = d; go(i + 1); used[d] = false; }
    };
    go(0); return out;
  };
  const CQ = (lets) => `右の計算の ${jl(lets)} は 0 から 9 のどれかの数字で，同じ文字は同じ数字，ちがう文字はちがう数字を表します。2 けた以上の数のいちばん上の位は 0 ではありません。`;

  T({ id: 'olym_shiki_fukumen', unit: U, sub: SUB, level: 4, name: '覆面算（文字が表す数字を決める）', kw: KW + '覆面算 文字 数字 位ごと 11 の倍数 99 の倍数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['cyc', 'cyc', 'rep', 'rev', 'sum', 'sum', 'sum']);
      let fig, sols, L, ask = 'ABC', lets = ['A', 'B', 'C'];
      if (v === 'cyc') {
        const R = r.pick(['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']);
        sols = cryptAll(['AB', 'BC', 'CA', R], (val) => val('AB') + val('BC') + val('CA') === val(R));
        chkEq(sols.length, 1, 'cyc unique');
        const s11 = range(10, 24).map((s) => 11 * s), hit = s11.filter((x, i) => sum(String(x).split('').map(Number)) === i + 10);
        chkSame(hit, [198], 'cyc 198');
        fig = hissan(['AB', 'BC', 'CA'], '＋', R);
        L = ['【考え方】位ごとに見ると，たす 3 つの数の十の位にも一の位にも，A，B，C が 1 回ずつ出てくる。',
          'AB＋BC＋CA＝（A＋B＋C）×10＋（A＋B＋C）＝（A＋B＋C）×11',
          `答えの ${R} も A，B，C を 1 回ずつ使った 3 けたの数だから，その各位の数字の和も A＋B＋C`,
          `A＋B＋C を $s$ とすると，$11\\times s$ は 3 けたで，各位の数字の和が $s$ になる数。$s$ は 10 以上 24 以下（$9+8+7=24$）で，$11\\times s$ は ${jl(s11)}。各位の数字の和が $s$ になるのは $11\\times 18=198$ だけ`,
          `${R}＝198 だから，${R[0]}＝1，${R[1]}＝9，${R[2]}＝8`];
      } else if (v === 'rep') {
        const [k, LT] = r.pick([[3, 'B'], [3, 'C'], [6, 'C']]), R = LT.repeat(3), pos = LT === 'B' ? 1 : 2, pn = LT === 'B' ? '十の位' : '一の位';
        sols = cryptAll(['ABC', R], (val) => val('ABC') * k === val(R));
        chkEq(sols.length, 1, 'rep unique');
        const cands = range(1, 9).filter((D) => (111 * D) % k === 0 && (111 * D) / k >= 100 && (111 * D) / k <= 999).map((D) => [D, (111 * D) / k]);
        const good = cands.filter(([D, X]) => Number(String(X)[pos]) === D);
        chkEq(good.length, 1, 'rep good');
        fig = hissan(['ABC', String(k)], '×', R);
        L = [`【考え方】${R} は ${LT}×111 と表せる。ABC×${k}＝${LT}×111 だから，ABC＝${LT}×111÷${k}。`,
          `${LT} を 1 から 9 まで調べると，${LT}×111÷${k} が 3 けたの整数になるのは ${cands.map(([D, X]) => `${LT}＝${D} のとき ${X}`).join('，')}`,
          `ABC の${pn}の数字は ${LT} だから，${pn}の数字が ${LT} と同じものをさがすと ${good[0][1]}（${LT}＝${good[0][0]}）だけ`,
          `確かめると $${good[0][1]}\\times ${k}=${good[0][1] * k}$ で，A，B，C はたがいにちがう数字になっている`];
      } else if (v === 'rev') {
        sols = cryptAll(['ABC', 'CBA', 'CAB'], (val) => val('ABC') - val('CBA') === val('CAB'));
        chkEq(sols.length, 1, 'rev unique');
        fig = hissan(['ABC', 'CBA'], '−', 'CAB');
        L = ['【考え方】ABC−CBA を位ごとに考えると，十の位の B は消えて，99 の倍数になる。',
          'ABC−CBA＝（100×A＋10×B＋C）−（100×C＋10×B＋A）＝99×A−99×C＝99×（A−C）',
          'A−C は 9 以下だから，CAB は 99×2 から 99×9 までの 3 けたの 99 の倍数で，198，297，396，495，594，693，792，891 のどれか。どれも十の位が 9 だから A＝9',
          'CAB＝99×（9−C）で，C＝1，2，3，4，5，6，7，8 のとき 99×（9−C）は順に 792，693，594，495，396，297，198，99。百の位の数字が C になるのは 495（C＝4）だけ',
          'CAB＝495 だから，C＝4，A＝9，B＝5'];
      } else {
        const four = r.chance(0.4), nL = four ? 4 : 3;
        lets = ['A', 'B', 'C', 'D'].slice(0, nL); ask = lets.join('');
        const dg = tryUntil(() => [r.int(1, 9)].concat(r.sample(range(0, 9), nL - 1)), (z) => new Set(z).size === nL);
        const rows = range(0, nL - 1).map((i) => ask.slice(0, nL - i)), cf = four ? [1111, 111, 11, 1] : [111, 11, 1], N = sum(dg.map((d, i) => d * cf[i]));
        sols = cryptAll(rows, (val) => sum(rows.map(val)) === N);
        chkEq(sols.length, 1, 'sum unique');
        fig = hissan(rows, '＋', String(N));
        L = [four ? '【考え方】位ごとに見ると，A は 4 つの数すべてに，B は 3 つの数に，C は 2 つの数に，D は 1 つの数に出てくる。' : '【考え方】位ごとに見ると，A は 3 つの数すべてに，B は 2 つの数に，C は 1 つの数に出てくる。',
          `${rows.join('＋')}＝${lets.map((ch, i) => (cf[i] === 1 ? ch : `${ch}×${cf[i]}`)).join('＋')}＝${N}`];
        let rem = N;
        lets.forEach((ch, i) => {
          if (i === nL - 1) return;
          const big = cf[i], qn = Math.floor(rem / big), rm = rem % big, rest = lets.slice(i + 1).map((c2, k2) => (cf[i + 1 + k2] === 1 ? c2 : `${c2}×${cf[i + 1 + k2]}`)).join('＋');
          const mx = sum(cf.slice(i + 1).map((x) => 9 * x));
          chkEq(qn, dg[i], 'sum digit');
          L.push(i === nL - 2 ? `${lets[nL - 1]} は 9 以下で 11 より小さいから，${ch} は ${rem}÷11 の商，${lets[nL - 1]} はあまり。$${rem}\\div 11=${qn}$ あまり ${rm} より，${ch}＝${qn}，${lets[nL - 1]}＝${rm}`
            : `${rest} は ${mx} 以下で ${big} より小さいから，${ch} は ${rem}÷${big} の商。$${rem}\\div ${big}=${qn}$ あまり ${rm} より，${ch}＝${qn}，${rest}＝${rm}`);
          rem = rm;
        });
        chkEq(rem, dg[nL - 1], 'sum last');
        L.push(`${jl(lets)} はたがいにちがう数字になっている`);
      }
      const sol = sols[0], ans = Number(ask.split('').map((ch) => sol[ch]).join(''));
      L.push(`よって ${ask}＝${ans}`);
      return { q: CQ(lets) + `${ask} が表す ${ask.length} けたの整数を求めなさい。`, a: `${ans}`, e: L.join('\n'), fig };
    } });
})();
