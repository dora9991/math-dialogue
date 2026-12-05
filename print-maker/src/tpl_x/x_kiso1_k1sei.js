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

  /* ---- ステップ：絶対値 ---- */
  T({ id: 'kiso1_sei_abs', unit: U, sub: SUB, level: 1, kind: 'block', name: '絶対値（0 からの距離）', kw: KW + '絶対値 数直線 原点',
    gen(r) {
      const sh = (v) => (v > 0 ? '+' + v : String(v));
      const absQ = (v) => ({ q: `$${sh(v)}$ の絶対値`, a: `$${abs(v)}$`,
        e: `【考え方】絶対値は，原点 $0$ からの距離。符号をのぞいた数になる。\n$${sh(v)}$ の符号をとって $${abs(v)}$`, sp: 4, pts: 2 });
      const bothQ = (n) => ({ q: `絶対値が $${n}$ の数をすべて答えましょう。`, a: `$-${n}$，$${n}$（順不同）`,
        e: `【考え方】原点 $0$ からの距離が $${n}$ の数は，右に 1 つ，左に 1 つある。\n右へ $${n}$ の数は $${n}$，左へ $${n}$ の数は $-${n}$\nよって $-${n}$，$${n}$`, sp: 4, pts: 2 });
      const f1 = r.int(2, 9), f2 = r.int(2, 9);
      const [p1, p3, p2] = tryUntil(() => [r.int(2, 9), r.int(2, 9), r.int(10, 30)], (z) => z[0] !== f1 && z[1] !== z[0] && z[1] !== f1);
      const items = [
        { q: `$-${f1}$ の絶対値は $\\ana$`, a: `$${f1}$`,
          e: `【考え方】絶対値は，原点 $0$ からの距離。符号をのぞいた数になる。\n$-${f1}$ の符号をとって $${f1}$`, sp: 2, pts: 2 },
        { q: `絶対値が $${f2}$ の数は $\\ana$ と $\\ana$`, a: `$-${f2}$，$${f2}$（順不同）`,
          e: `【考え方】原点 $0$ からの距離が $${f2}$ の数は，右に 1 つ，左に 1 つある。\n右へ $${f2}$ の数は $${f2}$，左へ $${f2}$ の数は $-${f2}$\n小さいほうから順に $-${f2}$，$${f2}$`, sp: 2, pts: 2 },
        absQ(-p1), absQ(p3), absQ(-p2), bothQ(tryUntil(() => r.int(3, 15), (n) => n !== f2)),
      ];
      return {
        instr: head('絶対値を答えましょう。', '絶対値は，数直線上で原点 $0$ からの距離。符号をのぞいた数になる。\n下の数直線で，$-5$ と $5$ はどちらも $0$ から $5$ はなれている。', '$-5$ の絶対値は $5$　　絶対値が $4$ の数は $-4$ と $4$'),
        fig: { t: 'numline', p: { min: -6, max: 6, pts: [{ l: '−5', v: -5 }, { l: '5', v: 5 }] }, sc: 0.65, al: 'c' },
        grid: 2, items,
      };
    } });

  /* ---- ステップ：数の大小 ---- */
  T({ id: 'kiso1_sei_compare', unit: U, sub: SUB, level: 1, kind: 'block', name: '数の大小（不等号）', kw: KW + '大小 不等号 数直線',
    gen(r) {
      /* 2 数 x，y を不等号でむすぶ。lt：左の数のほうが小さいか（順序をランダムに） */
      const sym = (x, y) => (x < y ? '<' : '>');
      const mkPN = () => { const n = -r.int(2, 9), p = r.int(1, 9); return r.chance(0.5) ? [n, p] : [p, n]; };
      const mkNN = (lo, hi) => { const z = tryUntil(() => [r.int(lo, hi), r.int(lo, hi)], (w) => w[0] !== w[1]); return [-z[0], -z[1]]; };
      const mkZN = () => { const n = -r.int(2, 9); return r.chance(0.5) ? [n, 0] : [0, n]; };
      const why = (x, y) => {
        if (x === 0 || y === 0) return '$0$ は負の数より大きい。';
        if ((x < 0) !== (y < 0)) return '負の数は $0$ より小さく，正の数は $0$ より大きい。だから 負の数 $<$ 正の数。';
        const big = abs(x) > abs(y) ? x : y;
        return `負の数どうしは，絶対値が大きいほど小さい。絶対値は $${abs(x)}$ と $${abs(y)}$ で，$${abs(big)}$ のほうが大きいから，$${big}$ のほうが小さい。`;
      };
      const fill = (x, y) => ({ q: `$${x}\\ \\ana\\ ${y}$`, a: `$${sym(x, y)}$`, e: `【考え方】${why(x, y)}\n$${x}${sym(x, y)}${y}$`, sp: 2, pts: 2 });
      const prac = (x, y) => ({ q: `$${x}\\ \\qbox\\ ${y}$`, a: `$${x}${sym(x, y)}${y}$`, e: `【考え方】${why(x, y)}\n$${x}${sym(x, y)}${y}$`, sp: 4, pts: 2 });
      return {
        instr: head('□ に不等号 $<$，$>$ を入れましょう。', '数直線では，右にある数ほど大きい。負の数どうしは，絶対値が大きいほど小さい。', '$-2<3$　　$-5<-3$（下の数直線で，$-5$ は $-3$ より左にあるから小さい）'),
        fig: { t: 'numline', p: { min: -6, max: 6, pts: [{ l: '−5', v: -5 }, { l: '−3', v: -3 }] }, sc: 0.65, al: 'c' },
        grid: 2,
        items: [fill(...mkPN()), fill(...mkNN(2, 9)), prac(...mkPN()), prac(...mkZN()), prac(...mkNN(2, 9)), prac(...mkNN(10, 30))],
      };
    } });

  /* ---- ステップ：かっこをはずして加法・減法 ---- */
  /* 3 つの数 v，演算 o（先頭は +）。実際の項 t = o×v。正の項・負の項がどちらもあって，答えが 0 でない */
  const parenMk = (r, lo, hi) => tryUntil(() => {
    const v = [r.int(lo, hi) * r.sign(), r.int(lo, hi) * r.sign(), r.int(lo, hi) * r.sign()];
    return { v, o: [1, r.sign(), r.sign()] };
  }, ({ v, o }) => {
    const t = v.map((x, i) => x * o[i]);
    const P = t.filter((x) => x > 0).reduce((s, x) => s + x, 0), N = -t.filter((x) => x < 0).reduce((s, x) => s + x, 0);
    return P > 0 && N > 0 && P !== N;
  });
  /* ここから先は，正の答えに + をつけない（かっこをはずす式の，符号を決める行だけは + を書いてよい） */
  const parenBuild = ({ v, o }) => {
    const t = v.map((x, i) => x * o[i]);
    const P = t.filter((x) => x > 0).reduce((s, x) => s + x, 0), N = -t.filter((x) => x < 0).reduce((s, x) => s + x, 0);
    const orig = par(v[0]) + (o[1] > 0 ? '+' : '-') + par(v[1]) + (o[2] > 0 ? '+' : '-') + par(v[2]);
    const nop = String(t[0]) + sg(t[1]) + sg(t[2]);
    const ans = t[0] + t[1] + t[2];
    chkEq(Function('return ' + `(${v[0]})` + (o[1] > 0 ? '+' : '-') + `(${v[1]})` + (o[2] > 0 ? '+' : '-') + `(${v[2]})`)(), ans, 'かっこをはずした式の値');
    chkEq(P - N, ans, '正の項の和 − 負の項の和');
    const hint = [1, 2].map((i) => `$${o[i] > 0 ? '+' : '-'}${par(v[i])}$ は $${sg(t[i])}$`).join('，');
    const e = `【考え方】かっこをはずす。${hint}。\n$${orig}=${nop}$\n正の数の和は $${P}$，負の数の和は $-${N}$ だから，$${P}-${N}=${ans}$`;
    return { orig, nop, ans, e };
  };

  T({ id: 'kiso1_sei_paren', unit: U, sub: SUB, level: 1, kind: 'block', name: 'かっこのない式になおして加減', kw: KW + '加法 減法 かっこをはずす 項',
    gen(r) {
      const mk = (lo, hi) => parenMk(r, lo, hi);
      const fill = (z) => { const b = parenBuild(z); return { q: `$${b.orig}=\\anaw=\\ana$`, a: `順に（$${b.nop}$），$${b.ans}$`, e: b.e, sp: 2, pts: 2 }; };
      const prac = (z) => { const b = parenBuild(z); return { q: `$${b.orig}$`, a: `$${b.ans}$`, e: b.e, sp: 6, pts: 2 }; };
      return {
        instr: head('かっこをはずして，加法・減法の計算をしましょう。', '$+(-3)$ は $-3$，$-(-3)$ は $+3$ とかっこをはずす。\n正の数・負の数をそれぞれまとめて計算する。', '$(-3)-(-5)+(+2)=-3+5+2=7-3=4$'),
        grid: 2,
        items: [fill(mk(1, 6)), fill(mk(1, 6)), prac(mk(1, 6)), prac(mk(2, 8)), prac(mk(3, 12)), prac(mk(5, 15))],
      };
    } });

  /* しあげ用（もとの単元には，3 つの項の加減で，かっこのあるものがないので，ここで作る） */
  T({ id: 'kiso1_sei_sh_paren', unit: U, sub: SUB, level: 1, name: '加減の混じった計算（3 つの項・かっこあり）', instr: '次の計算をしなさい。', grid: 2, sp: 6, pts: 3, kw: KW + 'しあげ 加減 かっこ',
    gen(r) { const b = parenBuild(parenMk(r, 2, 9)); return { q: `$${b.orig}$`, a: `$${b.ans}$`, e: b.e }; } });

  /* ---- ステップ：乗法 ---- */
  T({ id: 'kiso1_sei_mul', unit: U, sub: SUB, level: 1, kind: 'block', name: '乗法（かけ算）の符号', kw: KW + '乗法 かけ算 符号のきまり',
    gen(r) {
      /* 2 数 a，b。same：同符号か */
      const mk = (same, lo, hi) => {
        const x = r.int(lo, hi), y = r.int(lo, hi), s = r.sign();
        return same ? [x * s, y * s] : (r.chance(0.5) ? [x * s, -y * s] : [-x * s, y * s]);
      };
      const why = (a, b) => (a * b < 0 ? '符号がちがうから，答えの符号は $-$。' : '符号が同じだから，答えの符号は $+$。');
      const sgn = (a, b) => (a * b < 0 ? '-' : '+');
      const line = (a, b) => `$${par(a)}\\times ${par(b)}=${sgn(a, b)}(${abs(a)}\\times ${abs(b)})=${a * b}$`;
      const fill = (a, b, hole) => {
        chkEq(a * b, (sgn(a, b) === '-' ? -1 : 1) * abs(a) * abs(b), '乗法の符号');
        return { q: `$${par(a)}\\times ${par(b)}=${sgn(a, b)}(${hole === 0 ? '\\ana' : abs(a)}\\times ${hole === 1 ? '\\ana' : abs(b)})=\\ana$`,
          a: seq(hole === 0 ? abs(a) : abs(b), a * b), e: `【考え方】${why(a, b)}絶対値の積に，その符号をつける。\n${line(a, b)}`, sp: 2, pts: 2 };
      };
      const prac = (a, b) => ({ q: `$${par(a)}\\times ${par(b)}$`, a: `$${a * b}$`, e: `【考え方】${why(a, b)}\n${line(a, b)}`, sp: 6, pts: 2 });
      const ps = [mk(false, 2, 9), mk(true, 2, 9), mk(false, 3, 9), mk(true, 5, 9)];
      return {
        instr: head('かけ算をしましょう。', '同じ符号の数の積は $+$，ちがう符号の数の積は $-$。絶対値の積に，その符号をつける。', '$(-3)\\times (+4)=-(3\\times 4)=-12$　　$(-2)\\times (-5)=+(2\\times 5)=10$'),
        grid: 2,
        items: [fill(...mk(false, 2, 6), 1), fill(...mk(true, 2, 6), 0)].concat(ps.map(([a, b]) => prac(a, b))),
      };
    } });

  /* ---- ステップ：除法 ---- */
  T({ id: 'kiso1_sei_div', unit: U, sub: SUB, level: 1, kind: 'block', name: '除法（わり算）の符号', kw: KW + '除法 わり算 符号のきまり',
    gen(r) {
      /* a ÷ b ＝ k（わりきれる）。b，k は 2 以上 */
      const mk = (same, lo, hi) => {
        const b = r.int(lo, hi), k = r.int(lo, hi), s = r.sign();
        const x = b * k;
        return same ? [x * s, b * s] : (r.chance(0.5) ? [x * s, -b * s] : [-x * s, b * s]);
      };
      const why = (a, b) => (a * b < 0 ? '符号がちがうから，答えの符号は $-$。' : '符号が同じだから，答えの符号は $+$。');
      const sgn = (a, b) => (a * b < 0 ? '-' : '+');
      const line = (a, b) => `$${par(a)}\\div ${par(b)}=${sgn(a, b)}(${abs(a)}\\div ${abs(b)})=${a / b}$`;
      const fill = (a, b) => {
        chkEq(abs(a) / abs(b) * (sgn(a, b) === '-' ? -1 : 1), a / b, '除法の符号');
        return { q: `$${par(a)}\\div ${par(b)}=${sgn(a, b)}(${abs(a)}\\div ${abs(b)})=\\ana$`.replace(`(${abs(a)}\\div ${abs(b)})`, `(${abs(a)}\\div \\ana)`),
          a: seq(abs(b), a / b), e: `【考え方】${why(a, b)}絶対値の商に，その符号をつける。\n${line(a, b)}`, sp: 2, pts: 2 };
      };
      const prac = (a, b) => ({ q: `$${par(a)}\\div ${par(b)}$`, a: `$${a / b}$`, e: `【考え方】${why(a, b)}\n${line(a, b)}`, sp: 6, pts: 2 });
      const ps = [mk(false, 2, 9), mk(true, 2, 9), mk(false, 3, 9), mk(true, 4, 9)];
      return {
        instr: head('わり算をしましょう。', 'わり算の符号もかけ算と同じ。同じ符号の商は $+$，ちがう符号の商は $-$。', '$(-12)\\div (+3)=-(12\\div 3)=-4$　　$(-15)\\div (-5)=+(15\\div 5)=3$'),
        grid: 2,
        items: [fill(...mk(false, 2, 6)), fill(...mk(true, 2, 6))].concat(ps.map(([a, b]) => prac(a, b))),
      };
    } });

  /* ---- ステップ：累乗 ---- */
  T({ id: 'kiso1_sei_power', unit: U, sub: SUB, level: 1, kind: 'block', name: '累乗（同じ数を何回かかける）', kw: KW + '累乗 指数 べき乗',
    gen(r) {
      const rep = (v, n) => Array.from({ length: n }, () => par(v)).join('\\times ');
      const times = (a, n) => Array.from({ length: n }, () => String(a)).join('\\times ');
      /* (−a)^n：かっこの中の数 −a を n 回かける */
      const inP = (a, n, fillIt) => {
        const v = Math.pow(-a, n);
        chkEq(v, (n % 2 === 0 ? 1 : -1) * Math.pow(a, n), '累乗の符号');
        const why = n % 2 === 0 ? `$-$ が ${n} 個（偶数個）だから，答えの符号は $+$。` : `$-$ が ${n} 個（奇数個）だから，答えの符号は $-$。`;
        const e = `【考え方】$(-${a})^{${n}}$ は，$-${a}$ を ${n} 回かける。${why}\n$(-${a})^{${n}}=${rep(-a, n)}=${v}$`;
        return fillIt ? { q: `$(-${a})^{${n}}=${rep(-a, n)}=\\ana$`, a: `$${v}$`, e, sp: 2, pts: 2 }
          : { q: `$(-${a})^{${n}}$`, a: `$${v}$`, e, sp: 6, pts: 2 };
      };
      /* −a^n：a^n に − をつける */
      const outP = (a, n, fillIt) => {
        const v = -Math.pow(a, n);
        const e = `【考え方】$-${a}^{${n}}$ は，$${a}^{${n}}$ に $-$ をつけた数。$${a}$ を ${n} 回かけてから $-$ をつける。\n$-${a}^{${n}}=-(${times(a, n)})=${v}$\n【注意】$(-${a})^{${n}}$ とはちがう。$-$ は「かっこの中」ではなく，外にある。`;
        return fillIt ? { q: `$-${a}^{${n}}=-(${times(a, n)})=\\ana$`, a: `$${v}$`, e, sp: 2, pts: 2 }
          : { q: `$-${a}^{${n}}$`, a: `$${v}$`, e, sp: 6, pts: 2 };
      };
      const n1 = r.pick([2, 3]);
      const [a1, a2, a3, a4, a5, a6] = tryUntil(() => [r.int(2, 5), r.int(2, 5), r.int(2, 7), r.int(2, 7), r.int(2, 4), r.int(2, 3)],
        (z) => z[0] !== z[1] && z[2] !== z[0] && z[3] !== z[1] && z[2] !== z[3] && z[4] !== z[0] && z[1] !== 3 && !(z[0] === 3 && n1 === 2));
      const n6 = r.pick([3, 4]);
      return {
        instr: head('累乗を計算しましょう。', '$(-3)^2$ は $-3$ を 2 回かけたもの。$-3^2$ は，$3^2$ に $-$ をつけたもの。', '$(-3)^2=(-3)\\times (-3)=9$　　$-3^2=-(3\\times 3)=-9$'),
        grid: 2,
        items: [inP(a1, n1, true), outP(a2, 2, true), inP(a3, 2), outP(a4, 2), inP(a5, 3), outP(a6, n6)],
      };
    } });

  /* ---- ステップ：四則の混じった計算（順序） ---- */
  const orderKit = (r) => {
      const p = (v) => (v < 0 ? `(${v})` : String(v));
      const nz = (lo, hi) => r.int(lo, hi) * r.sign();
      /* 各形：expr（式），js（検算用），s1(m)（1 回目の計算の途中），mid（先に計算する部分），res，ord（何を先に計算するか） */
      const forms = {
        am: (lo, hi) => { const a = nz(lo, hi), b = nz(2, 6), c = nz(2, 6), m = b * c; return { expr: `${a}+${p(b)}\\times ${p(c)}`, js: `${a}+(${b})*(${c})`, s1: (h) => `${a}+${p(h)}`, mid: m, res: a + m, ord: '先に かけ算' }; },
        sm: (lo, hi) => { const a = nz(lo, hi), b = nz(2, 6), c = nz(2, 6), m = b * c; return { expr: `${a}-${p(b)}\\times ${p(c)}`, js: `${a}-(${b})*(${c})`, s1: (h) => `${a}-${p(h)}`, mid: m, res: a - m, ord: '先に かけ算', minus: true, a }; },
        ma: (lo, hi) => { const a = nz(2, 6), b = nz(2, 6), c = nz(lo, hi), m = a * b; return { expr: `${a}\\times ${p(b)}+${p(c)}`, js: `(${a})*(${b})+(${c})`, s1: (h) => `${h}+${p(c)}`, mid: m, res: m + c, ord: '先に かけ算' }; },
        sd: (lo, hi) => { const a = nz(lo, hi), c = nz(2, 5), k = nz(2, 6), b = c * k; return { expr: `${a}-${p(b)}\\div ${p(c)}`, js: `${a}-(${b})/(${c})`, s1: (h) => `${a}-${p(h)}`, mid: k, res: a - k, ord: '先に わり算', minus: true, a }; },
        ad: (lo, hi) => { const a = nz(lo, hi), c = nz(2, 5), k = nz(2, 6), b = c * k; return { expr: `${a}+${p(b)}\\div ${p(c)}`, js: `${a}+(${b})/(${c})`, s1: (h) => `${a}+${p(h)}`, mid: k, res: a + k, ord: '先に わり算' }; },
        pm: (lo, hi) => { const a = nz(lo, hi), b = nz(lo, hi), c = nz(2, 6), m = a + b; return { expr: `(${a}${b < 0 ? '-' : '+'}${abs(b)})\\times ${p(c)}`, js: `((${a})+(${b}))*(${c})`, s1: (h) => `${p(h)}\\times ${p(c)}`, mid: m, res: m * c, ord: '先に かっこの中', paren: true }; },
      };
      /* どの練習問題にも，負の数が 1 つはある（式のはじめの −，かっこの中の − をさがす） */
      const build = (key, lo, hi) => {
        const f = tryUntil(() => forms[key](lo, hi), (z) => z.mid !== 0 && z.res !== 0 && abs(z.res) <= 60 && /^-|\(-/.test(z.expr));
        chkEq(Function('return ' + f.js)(), f.res, '四則の検算');
        /* b×c（b÷c）が負で a−(…) になるとき：ひき算をたし算になおす行を入れる */
        f.conv = !!(f.minus && f.mid < 0);
        const l2 = f.conv ? `\n$=${f.a}+${abs(f.mid)}$` : '';
        const e = `【考え方】${f.ord}を計算する（かっこの中 → かけ算・わり算 → たし算・ひき算）。${f.conv ? '\n$-$ のあとが負の数になるときは，ひき算をたし算になおす。' : ''}\n$${f.expr}=${f.s1(f.mid)}$${l2}\n$=${f.res}$`;
        return { f, e };
      };
      return { build };
  };
  const orderFill = (build, key, lo, hi) => {
    const { f, e } = build(key, lo, hi);
    return f.conv ? { q: `$${f.expr}=${f.a}-(\\ana)=${f.a}+\\ana=\\ana$`, a: seq(f.mid, abs(f.mid), f.res), e, sp: 2, pts: 2 }
      : { q: `$${f.expr}=${f.s1(f.mid < 0 && (key === 'am' || key === 'ad') ? '(\\ana)' : '\\ana')}=\\ana$`, a: seq(f.mid, f.res), e, sp: 2, pts: 2 };
  };
  const orderPrac = (build, key, lo, hi, sp) => { const { f, e } = build(key, lo, hi); return { q: `$${f.expr}$`, a: `$${f.res}$`, e, sp, pts: 2 }; };

  T({ id: 'kiso1_sei_order', unit: U, sub: SUB, level: 1, kind: 'block', name: '四則の混じった計算（計算の順序）', kw: KW + '四則 計算の順序 かっこ 乗除先',
    gen(r) {
      const { build } = orderKit(r);
      const fill = (key, lo, hi) => orderFill(build, key, lo, hi);
      const prac = (key, lo, hi) => orderPrac(build, key, lo, hi, 8);
      return {
        instr: head('計算の順序に気をつけて計算しましょう。', 'かっこの中 → かけ算・わり算 → たし算・ひき算 の順に計算する。', '$5+(-3)\\times 4=5+(-12)=-7$　　$5-(-3)\\times 4=5-(-12)=5+12=17$'),
        grid: 2,
        items: [fill('am', 1, 9), fill(r.pick(['sm', 'sd']), 1, 9), prac(r.pick(['ma', 'ad']), 1, 9), prac(r.pick(['pm', 'sm']), 2, 9), prac(r.pick(['sd', 'ma']), 2, 9), prac(r.pick(['pm', 'ad']), 2, 9)],
      };
    } });

  /* ---- しあげ用の小問（整数だけ。ステップの問題とちがう形） ---- */
  T({ id: 'kiso1_sei_sh_order', unit: U, sub: SUB, level: 1, name: '四則の混じった計算（基本・負の数をふくむ）', instr: '次の計算をしなさい。', grid: 2, sp: 8, pts: 3, kw: KW + 'しあげ 四則 計算の順序',
    gen(r) {
      const { build } = orderKit(r);
      const it = orderPrac(build, r.pick(['am', 'sm', 'ma', 'sd', 'ad', 'pm']), 2, 9, 8);
      return { q: it.q, a: it.a, e: it.e };
    } });

  T({ id: 'kiso1_sei_sh_abs', unit: U, sub: SUB, level: 1, name: '絶対値（原点からの距離を比べる）', instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: KW + 'しあげ 絶対値',
    gen(r) {
      const t = r.pick(['far', 'max', 'min']);
      const n = t === 'far' ? 2 : 3;
      const xs = tryUntil(() => Array.from({ length: n }, () => r.int(2, 9) * r.sign()),
        (z) => new Set(z.map(abs)).size === n && z.some((v) => v < 0) && z.some((v) => v > 0));
      const ab = xs.map(abs), list = xs.map((v) => `$${v}$`).join('，');
      const pick = t === 'min' ? Math.min(...ab) : Math.max(...ab), v = xs[ab.indexOf(pick)];
      const absLine = `絶対値は ${xs.map((x) => `$${x}$ が $${abs(x)}$`).join('，')}。`;
      if (t === 'far') return { q: `原点から遠いのは，$${xs[0]}$ と $${xs[1]}$ のどちら？`, a: `$${v}$`,
        e: `【考え方】原点からの距離は，絶対値で表される。\n${absLine}\n$${pick}$ のほうが大きいから，原点から遠いのは $${v}$` };
      return { q: `絶対値が${t === 'max' ? 'いちばん大きい' : 'いちばん小さい'}数は？ ${list}`, a: `$${v}$`,
        e: `【考え方】符号をのぞいた数（絶対値）を比べる。\n${absLine}\n絶対値が${t === 'max' ? '最も大きい' : '最も小さい'}のは $${pick}$ だから，答えは $${v}$` };
    } });

  T({ id: 'kiso1_sei_sh_cmp', unit: U, sub: SUB, level: 1, name: '3 つの整数を小さい順に並べる', instr: '次の数を，小さいほうから順に，不等号を使って並べなさい。', sp: 8, pts: 3, kw: KW + 'しあげ 大小 並べる',
    gen(r) {
      const k = r.int(1, 2);
      const neg = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], k).map((v) => -v), pos = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3 - k);
      const all = r.shuffle(neg.concat(pos)), sorted = all.slice().sort((x, y) => x - y);
      const ln = ['負の数は 0 より小さく，正の数は 0 より大きい。'];
      if (k === 2) ln.push(`負の数どうしは，絶対値が大きいほど小さい。$${sorted[0]}$ と $${sorted[1]}$ では，$${sorted[0]}$ のほうが小さい。`);
      if (k === 1) ln.push(`正の数どうしは，$${sorted[1]}<${sorted[2]}$。`);
      return { q: `$${all.join(',\\ ')}$`, a: `$${sorted.join('<')}$`, e: `【考え方】${ln.join('\n')}\nよって $${sorted.join('<')}$` };
    } });
})();
