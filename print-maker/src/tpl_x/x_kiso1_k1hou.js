/* ================================================================
   x_kiso1_k1hou.js — 基礎がため 中1：方程式（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso1', SUB = 'hou';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 方程式 ';
  const abs = Math.abs;
  const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
  const lcm = (a, b) => a / gcd(a, b) * b;
  /* x の項（係数 a），符号つきの項（+3，-3），R − k，ax+b */
  const cx = (a) => (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`);
  const st = (k) => (k >= 0 ? `+${k}` : `-${-k}`);
  const sb = (R, k) => `${R}${k >= 0 ? '-' + k : '+' + (-k)}`;
  const lin = (a, b) => cx(a) + (b === 0 ? '' : st(b));
  /* 同じ問題（式）が 1 つの大問に 2 回出ないように，作り直す */
  const T2 = (o) => { const g = o.gen; o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map((i) => i.q.split('$').slice(0, 2).join('$'))).size === res.items.length, 60); T(o); };
  const M = (s) => `$${s}$`;
  const lines = (ls) => ls.map(M).join('\n');
  /* 練習問題 1 つ：方程式 eq，答え x0，解説の式 ls，ひとこと why */
  const prac = (eq, x0, ls, why, sp) => ({ q: M(eq), a: M(`x=${x0}`), e: `【考え方】${why}\n${lines(ls)}`, sp: sp || 14, pts: 2 });
  const fillItem = (q, ans, ls, why) => ({ q, a: seq(...ans), e: `【考え方】${why}\n${lines(ls)}`, sp: 2, pts: 2 });

  /* ---- ステップ：解かどうか確かめる（代入） ---- */
  T2({ id: 'kiso1_hou_check', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式の解かどうかを確かめる（代入）', kw: KW + '解 代入 確かめ',
    gen(r) {
      const mk = (ok) => tryUntil(() => {
        const a = r.int(2, 5), t = r.int(1, 6), b = r.nz(-6, 9), L = a * t + b;
        return { a, t, b, L, c: ok ? L : L + r.pick([-2, -1, 1, 2, 3]), ok };
      }, (z) => z.c >= 1);
      const eqOf = (z) => `${z.a}x${st(z.b)}=${z.c}`;
      const calc = (z) => `${z.a}\\times${z.t}${st(z.b)}`;
      const mark = (z) => (z.ok ? '○' : '×');
      const verdict = (z) => (z.ok ? `左辺と右辺が等しいので，$x=${z.t}$ は解である（○）。` : `左辺と右辺が等しくないので，$x=${z.t}$ は解ではない（×）。`);
      const e = (z) => `【考え方】$x=${z.t}$ を左辺に代入して，右辺と等しくなれば解。\n左辺 $=${calc(z)}=${z.L}$，右辺 $=${z.c}$\n${verdict(z)}`;
      const fill = (z) => ({ q: `$${eqOf(z)}$　$x=${z.t}$ を代入\n左辺 $=${calc(z)}=\\ana$\n右辺 $=${z.c}$　○か×：$\\ana$`, a: `順に $${z.L}$，${mark(z)}`, e: e(z), sp: 2, pts: 2 });
      const pr = (z) => ({ q: `$x=${z.t}$ は，$${eqOf(z)}$ の解か。`, a: mark(z), e: e(z), sp: 16, pts: 2 });
      const four = tryUntil(() => [mk(true), mk(true), mk(false), mk(false), mk(true), mk(false)], (zs) => new Set(zs.map(eqOf)).size === zs.length, 80);
      const ps = r.shuffle(four.slice(0, 4));
      return {
        instr: head('代入して，解かどうかを確かめましょう。解なら○，解でなければ×を書きます。', '$x$ に数を代入して，左辺と右辺が等しくなれば，その数は方程式の解。ちがえば解ではない。', '$3x+1=10$ に $x=3$ を代入 → 左辺 $=3\\times3+1=10$，右辺 $=10$ で等しいから○。'),
        grid: 2, items: [fill(four[4]), fill(four[5])].concat(ps.map(pr)),
      };
    } });

  /* ---- ステップ：等式の性質（たす・ひく・かける・わる） ---- */
  const propBuild = (r) => {
      const A = (lo, hi) => { const a = r.int(2, 9), x0 = r.int(lo, hi); return { eq: `x+${a}=${x0 + a}`, x0, f: `x+${a}=${x0 + a}$　　$x=${x0 + a}-\\ana=\\ana`, fa: [a, x0],
        why: `$x$ にくっついている $+${a}$ を消すために，両辺から ${a} をひく。`, ls: [`x+${a}=${x0 + a}`, `x+${a}-${a}=${x0 + a}-${a}`, `x=${x0}`] }; };
      const B = (lo, hi) => { const x0 = r.int(lo, hi), a = r.int(2, Math.min(8, x0 - 1)); return { eq: `x-${a}=${x0 - a}`, x0, f: `x-${a}=${x0 - a}$　　$x=${x0 - a}+\\ana=\\ana`, fa: [a, x0],
        why: `$x$ からひかれている ${a} を消すために，両辺に ${a} をたす。`, ls: [`x-${a}=${x0 - a}`, `x-${a}+${a}=${x0 - a}+${a}`, `x=${x0}`] }; };
      const C = (lo, hi) => { const a = r.int(2, 9), x0 = r.int(lo, hi); return { eq: `${a}x=${a * x0}`, x0, f: `${a}x=${a * x0}$　　$x=${a * x0}\\div\\ana=\\ana`, fa: [a, x0],
        why: `$x$ に ${a} がかけられているので，両辺を ${a} でわる。`, ls: [`${a}x=${a * x0}`, `${a}x\\div${a}=${a * x0}\\div${a}`, `x=${x0}`] }; };
      const D = (lo, hi) => { const a = r.int(2, 6), x0 = r.int(lo, hi); return { eq: `\\frac{x}{${a}}=${x0}`, x0, f: `\\frac{x}{${a}}=${x0}$　　$x=${x0}\\times\\ana=\\ana`, fa: [a, a * x0],
        why: `$x$ が ${a} でわられているので，両辺に ${a} をかける。`, ls: [`\\frac{x}{${a}}=${x0}`, `\\frac{x}{${a}}\\times${a}=${x0}\\times${a}`, `x=${a * x0}`] }; };
    return { A, B, C, D };
  };
  const fixD = (z, isD) => { if (isD) z.x0 = z.fa[1]; return z; };
  const propFill = (z) => fillItem(`$${z.f}$`, z.fa, z.ls, z.why);
  const propPr = (z) => prac(z.eq, z.x0, z.ls, z.why, 15);

  /* ---- ステップ：等式の性質（たす・ひく） ---- */
  T2({ id: 'kiso1_hou_prop_add', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（x＋a＝b・x－a＝b：両辺にたす・ひく）', kw: KW + '等式の性質 x+a=b',
    gen(r) {
      const { A, B } = propBuild(r);
      const ps = [B(3, 9), A(5, 12), B(5, 14), A(8, 18)];
      return {
        instr: head('等式の性質を使って，方程式を解きましょう。', '等式は，両辺に同じ数をたしても，ひいても成り立つ。これを使って $x=$ の形にする。', '$x+3=8$ → 両辺から 3 をひく → $x=8-3=5$　　$x-2=4$ → 両辺に 2 をたす → $x=4+2=6$'),
        grid: 2, items: [propFill(A(3, 9)), propFill(B(4, 9))].concat(ps.map(propPr)),
      };
    } });

  /* ---- ステップ：等式の性質（かける・わる） ---- */
  T2({ id: 'kiso1_hou_prop_mul', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（ax＝b・x÷a＝b：両辺をわる・かける）', kw: KW + '等式の性質 ax=b',
    gen(r) {
      const { C, D } = propBuild(r);
      const ps = [fixD(D(2, 6), true), C(3, 9), fixD(D(3, 8), true), C(4, 12)];
      return {
        instr: head('等式の性質を使って，方程式を解きましょう。', '等式は，両辺に同じ数をかけても，同じ数（0 以外）でわっても成り立つ。これを使って $x=$ の形にする。', '$2x=6$ → 両辺を 2 でわる → $x=6\\div2=3$　　$\\frac{x}{3}=2$ → 両辺に 3 をかける → $x=2\\times3=6$'),
        grid: 2, items: [propFill(C(2, 9)), propFill(fixD(D(2, 6), true))].concat(ps.map(propPr)),
      };
    } });

  /* ---- ステップ：移項（数の項）ax+b=c ---- */
  T2({ id: 'kiso1_hou_iko_num', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（数の項を移項する）', kw: KW + '移項 ax+b=c',
    gen(r) {
      const mk = (bPos, aLo, aHi, xLo, xHi) => tryUntil(() => {
        const a = r.int(aLo, aHi), x0 = r.int(xLo, xHi), b = bPos ? r.int(1, 9) : -r.int(1, 9);
        return { a, x0, b, c: a * x0 + b };
      }, (z) => z.x0 !== 0 && z.c !== 0);
      const why = (z) => (z.b > 0 ? `数の項 $+${z.b}$ を右辺に移項すると，符号が変わって $-${z.b}$ になる。` : `数の項 $-${-z.b}$ を右辺に移項すると，符号が変わって $+${-z.b}$ になる。`);
      const ls = (z) => [`${lin(z.a, z.b)}=${z.c}`, `${z.a}x=${sb(z.c, z.b)}=${z.c - z.b}`, `x=${z.c - z.b}\\div${z.a}=${z.x0}`];
      const f1 = mk(true, 2, 5, 1, 8), f2 = mk(false, 2, 5, 1, 8);
      const fill = (z) => fillItem(`$${lin(z.a, z.b)}=${z.c}$　　$${z.a}x=${z.c}${z.b > 0 ? '-' : '+'}\\ana=\\ana$　　$x=\\ana$`,
        [abs(z.b), z.c - z.b, z.x0], ls(z), why(z));
      const ps = [mk(true, 2, 5, 2, 8), mk(false, 2, 6, 2, 8), mk(true, 3, 8, 3, 9), mk(true, 2, 5, -6, -2)];
      return {
        instr: head('数の項を移項して，方程式を解きましょう。', '数の項を反対側の辺に移すことを移項という。移項すると符号が変わる。そのあと，両辺を $x$ の係数でわる。', '$3x+4=13$　$3x=13-4$　$3x=9$　$x=3$'),
        grid: 2, items: [fill(f1), fill(f2)].concat(ps.map((z) => prac(lin(z.a, z.b) + '=' + z.c, z.x0, ls(z), why(z), 14))),
      };
    } });

  /* ---- ステップ：移項（x の項）ax=cx+d ・ ax-b=cx ---- */
  T2({ id: 'kiso1_hou_iko_x', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（x の項を移項する）', kw: KW + '移項 xの項 左辺に集める',
    gen(r) {
      /* 型 1：ax=cx+d　型 2：ax-b=cx */
      /* fillIn：穴うめ用。x の前の □ が 1 にならないよう，c ≥ 2 にする */
      const mk = (type, xLo, xHi, fillIn) => {
        const a = r.int(fillIn ? 4 : 3, 8), c = r.int(fillIn ? 2 : 1, a - 2), x0 = r.int(xLo, xHi), n = (a - c) * x0;
        return type === 1 ? { type, a, c, x0, n, eq: `${a}x=${cx(c)}+${n}` } : { type, a, c, x0, n, eq: `${a}x-${n}=${cx(c)}` };
      };
      const ls = (z) => (z.type === 1 ? [z.eq, `${cx(z.a)}-${cx(z.c)}=${z.n}`, `${z.a - z.c}x=${z.n}`, `x=${z.n}\\div${z.a - z.c}=${z.x0}`]
        : [z.eq, `${cx(z.a)}-${cx(z.c)}=${z.n}`, `${z.a - z.c}x=${z.n}`, `x=${z.n}\\div${z.a - z.c}=${z.x0}`]);
      const why = (z) => (z.type === 1 ? `右辺の $${cx(z.c)}$ を左辺に移項すると，符号が変わって $-${cx(z.c)}$ になる。` : `左辺の $-${z.n}$ を右辺に移項して $+${z.n}$ にし，右辺の $${cx(z.c)}$ を左辺に移項して $-${cx(z.c)}$ にする。`);
      const fill = (z) => fillItem(z.type === 1 ? `$${z.eq}$　　$${z.a}x-\\ana x=${z.n}$　　$${z.a - z.c}x=${z.n}$　　$x=\\ana$` : `$${z.eq}$　　$${z.a}x-\\ana x=\\ana$　　$${z.a - z.c}x=${z.n}$　　$x=\\ana$`,
        z.type === 1 ? [z.c, z.x0] : [z.c, z.n, z.x0], ls(z), why(z));
      const ps = [mk(1, 2, 6), mk(2, 2, 6), mk(1, 3, 9), mk(2, 3, 9)];
      return {
        instr: head('$x$ の項を左辺に集めて，方程式を解きましょう。', '$x$ の項は左辺に，数の項は右辺に集める。移項すると符号が変わる。', '$5x=3x+8$　$5x-3x=8$　$2x=8$　$x=4$'),
        grid: 2, items: [fill(mk(1, 2, 6, true)), fill(mk(2, 2, 6, true))].concat(ps.map((z) => prac(z.eq, z.x0, ls(z), why(z), 17))),
      };
    } });

  /* ---- ステップ：両辺に x がある ax+b=cx+d ---- */
  T2({ id: 'kiso1_hou_both', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（両辺に x がある ax＋b＝cx＋d）', kw: KW + '移項 両辺にx',
    gen(r) {
      const mk = (bPos, xLo, xHi) => tryUntil(() => {
        const a = r.int(3, 8), c = r.int(1, a - 2), x0 = r.int(xLo, xHi), b = (bPos ? 1 : -1) * r.int(1, 9), d = (a - c) * x0 + b;
        return { a, b, c, d, x0 };
      }, (z) => z.d !== 0 && abs(z.d) <= 25);
      const eq = (z) => `${lin(z.a, z.b)}=${lin(z.c, z.d)}`;
      const ls = (z) => [eq(z), `${cx(z.a)}-${cx(z.c)}=${sb(z.d, z.b)}`, `${z.a - z.c}x=${z.d - z.b}`, `x=${z.d - z.b}\\div${z.a - z.c}=${z.x0}`];
      const why = (z) => `$x$ の項を左辺に，数の項を右辺に移項する。$${cx(z.c)}$ は $-${cx(z.c)}$，$${st(z.b)}$ は $${st(-z.b)}$ になる。`;
      const prac2 = (z) => prac(eq(z), z.x0, ls(z), why(z), 16);
      const fill = (z) => fillItem(`$${eq(z)}$　　$${cx(z.a)}-${cx(z.c)}=${z.d}${z.b > 0 ? '-' : '+'}\\ana$　　$${z.a - z.c}x=\\ana$　　$x=\\ana$`, [abs(z.b), z.d - z.b, z.x0], ls(z), why(z));
      /* 係数が負になる型：ax+b=cx+d（a<c）。例 2x+7=5x-2 → -3x=-9 → x=-9÷(-3)=3 */
      const mkNeg = () => tryUntil(() => {
        const a = r.int(1, 5), k = r.int(2, 4), c = a + k, x0 = r.int(2, 6), b = r.pick([-1, 1]) * r.int(1, 9), d = b - k * x0;
        chkEq(a * x0 + b, c * x0 + d, '両辺に x');
        return { a, b, c, d, x0, k };
      }, (z) => z.d !== 0 && abs(z.d) <= 25);
      const lsNeg = (z) => [eq(z), `${cx(z.a)}-${cx(z.c)}=${sb(z.d, z.b)}`, `-${z.k}x=${z.d - z.b}`, `x=${z.d - z.b}\\div(-${z.k})=${z.x0}`];
      const whyNeg = (z) => `$x$ の項を左辺に，数の項を右辺に移項する。$x$ の係数が $-${z.k}$ になったら，両辺を $-${z.k}$ でわる（負の数でわると，答えの符号がかわる）。`;
      const neg = () => { const z = mkNeg(); return prac(eq(z), z.x0, lsNeg(z), whyNeg(z), 16); };
      const ps = [prac2(mk(true, 2, 6)), prac2(mk(false, 2, 6)), neg(), prac2(mk(false, -5, -2))];
      return {
        instr: head('$x$ の項を左辺に，数の項を右辺に集めて，方程式を解きましょう。', '$x$ の項は左辺に，数の項は右辺に移項して集める。移項すると符号が変わる。', '$5x+2=3x+8$　$5x-3x=8-2$　$2x=6$　$x=3$'),
        grid: 2, items: [fill(mk(true, 2, 6)), fill(mk(false, 2, 6))].concat(ps),
      };
    } });

  /* ---- ステップ：かっこのある方程式 ---- */
  T2({ id: 'kiso1_hou_paren', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（かっこをはずす）', kw: KW + 'かっこ 分配',
    gen(r) {
      /* 型 1：a(x+sb)=R　型 2：a(x+sb)=cx+d */
      const mk = (type, s, xLo, xHi) => tryUntil(() => {
        const a = r.int(2, 6), b = r.int(1, 6), x0 = r.int(xLo, xHi), k = a * s * b;
        if (type === 1) { const R = a * (x0 + s * b); return { type, a, b, s, k, R, x0 }; }
        const c = r.int(1, a - 2 > 0 ? a - 2 : 1), d = a * (x0 + s * b) - c * x0;
        return { type, a, b, s, k, c, d, x0 };
      }, (z) => (z.type === 1 ? z.R > 0 : z.a - z.c >= 2 && z.d !== 0 && abs(z.d) <= 25));
      const par = (z) => `${z.a}(x${st(z.s * z.b)})`;
      const eq = (z) => (z.type === 1 ? `${par(z)}=${z.R}` : `${par(z)}=${lin(z.c, z.d)}`);
      const ls = (z) => (z.type === 1
        ? [eq(z), `${z.a}x${st(z.k)}=${z.R}`, `${z.a}x=${sb(z.R, z.k)}`, `${z.a}x=${z.R - z.k}`, `x=${z.R - z.k}\\div${z.a}=${z.x0}`]
        : [eq(z), `${z.a}x${st(z.k)}=${lin(z.c, z.d)}`, `${cx(z.a)}-${cx(z.c)}=${sb(z.d, z.k)}`, `${z.a - z.c}x=${z.d - z.k}`, `x=${z.d - z.k}\\div${z.a - z.c}=${z.x0}`]);
      const why = (z) => `かっこの中の $x$ と ${z.b} の両方に ${z.a} をかけて，かっこをはずす。`;
      const fill = (z) => fillItem(`$${eq(z)}$　　$${z.a}x${z.s > 0 ? '+' : '-'}\\ana=${z.R}$　　$${z.a}x=\\ana$　　$x=\\ana$`, [z.a * z.b, z.R - z.k, z.x0], ls(z), why(z));
      const ps = [mk(1, 1, 2, 7), mk(1, -1, 3, 9), mk(2, 1, 2, 6), mk(2, -1, 3, 8)];
      return {
        instr: head('かっこをはずして，方程式を解きましょう。', 'かっこの前の数は，かっこの中の全部にかけてから，かっこをはずす。', '$2(x+3)=14$　$2x+6=14$　$2x=8$　$x=4$'),
        grid: 2, items: [fill(mk(1, 1, 2, 7)), fill(mk(1, -1, 2, 7))].concat(ps.map((z) => prac(eq(z), z.x0, ls(z), why(z), 13))),
      };
    } });

  /* ---- ステップ：分数のある方程式 ---- */
  T2({ id: 'kiso1_hou_frac', unit: U, sub: SUB, level: 1, kind: 'block', name: '方程式を解く（分母をはらう）', kw: KW + '分数 分母をはらう',
    gen(r) {
      /* 型 1：x/a + s·b = c　型 2：kx/a + s·b = c　型 3：x/a ± x/b = c */
      const t1 = (s, mLo, mHi) => tryUntil(() => { const a = r.int(2, 5), b = r.int(1, 5), m = r.int(mLo, mHi), c = m + s * b; return { a, b, s, m, c, x0: a * m }; }, (z) => z.c > 0);
      const t2 = (s) => tryUntil(() => {
        const a = r.int(3, 5), k = r.int(2, 4), b = r.int(1, 4), m = r.int(1, 4), x0 = a * m, c = k * m + s * b;
        return { a, k, b, s, c, x0, m };
      }, (z) => gcd(z.k, z.a) === 1 && z.c > 0);
      const t3 = (s) => tryUntil(() => {
        const [a, b] = r.pick(s > 0 ? [[2, 3], [2, 4], [3, 4], [2, 5], [3, 6]] : [[2, 3], [2, 4], [3, 4], [2, 5], [3, 6]]);
        const L = lcm(a, b), x0 = L * r.int(1, 4), c = x0 / a + s * x0 / b;
        return { a, b, s, L, c, x0 };
      }, (z) => z.c > 0);
      const eq1 = (z) => `\\frac{x}{${z.a}}${st(z.s * z.b)}=${z.c}`;
      const ls1 = (z) => [eq1(z), `x${st(z.s * z.b * z.a)}=${z.c * z.a}`, `x=${sb(z.c * z.a, z.s * z.b * z.a)}`, `x=${z.x0}`];
      const why1 = (z) => `分母の ${z.a} を両辺にかけて，分母をはらう。数の項 ${z.b} にも ${z.a} をかけるのを忘れない。`;
      const eq2 = (z) => `\\frac{${z.k}x}{${z.a}}${st(z.s * z.b)}=${z.c}`;
      const ls2 = (z) => [eq2(z), `${z.k}x${st(z.s * z.b * z.a)}=${z.c * z.a}`, `${z.k}x=${sb(z.c * z.a, z.s * z.b * z.a)}`, `${z.k}x=${z.c * z.a - z.s * z.b * z.a}`, `x=${z.c * z.a - z.s * z.b * z.a}\\div${z.k}=${z.x0}`];
      const eq3 = (z) => `\\frac{x}{${z.a}}${z.s > 0 ? '+' : '-'}\\frac{x}{${z.b}}=${z.c}`;
      const ls3 = (z) => {
        const p = z.L / z.a, q = z.L / z.b, k = p + z.s * q, R = z.c * z.L;
        const head3 = [eq3(z), `${cx(p)}${z.s > 0 ? '+' : '-'}${cx(q)}=${R}`];
        return k === 1 ? head3.concat([`x=${R}`]) : head3.concat([`${k}x=${R}`, `x=${R}\\div${k}=${z.x0}`]);
      };
      const why3 = (z) => `分母 ${z.a} と ${z.b} の最小公倍数 ${z.L} を両辺にかけて，分母をはらう。`;
      const fill = (z) => fillItem(`$${eq1(z)}$　　$x${st(z.s * z.b * z.a).charAt(0)}\\ana=${z.c * z.a}$　　$x=\\ana$`, [z.b * z.a, z.x0], ls1(z), why1(z));
      const f1 = t1(1, 1, 5), f2 = t1(-1, 3, 6);
      const p2a = t2(1), p2b = t2(-1), p3 = t3(r.pick([1, -1]));
      const z0 = t1(1, 2, 8);
      const ps = [prac(eq1(z0), z0.x0, ls1(z0), why1(z0), 12), prac(eq2(p2a), p2a.x0, ls2(p2a), `分母の ${p2a.a} を両辺にかけて，分母をはらう。`, 14),
        prac(eq2(p2b), p2b.x0, ls2(p2b), `分母の ${p2b.a} を両辺にかけて，分母をはらう。`, 14), prac(eq3(p3), p3.x0, ls3(p3), why3(p3), 14)];
      return {
        instr: head('分母をはらって，方程式を解きましょう。', '分母をはらうには，分母の数（分母がちがうときは最小公倍数）を，両辺のすべての項にかける。', '$\\frac{x}{2}+1=4$　両辺に 2 をかけて　$x+2=8$　$x=6$'),
        grid: 2, items: [fill(f1), fill(f2)].concat(ps),
      };
    } });

  /* ---- ステップ：文章題（式をつくる） ---- */
  T2({ id: 'kiso1_hou_word', unit: U, sub: SUB, level: 1, kind: 'block', name: '文章題（方程式をつくって解く）', kw: KW + '文章題 立式 方程式の利用',
    gen(r) {
      const W1 = () => {
        const [N, u1, Mm, u2] = r.pick([['えんぴつ', '本', '消しゴム', '個'], ['ノート', '冊', 'ペン', '本'], ['りんご', '個', 'ジュース', '本']]);
        const a = r.pick([50, 60, 80, 90, 120]), b = r.pick([80, 100, 150, 200]), x0 = r.int(2, 8), c = a * x0 + b;
        return { q: `1 ${u1} ${a} 円の${N}を $x$ ${u1}と，${b} 円の${Mm}を 1 ${u2}買ったところ，代金の合計は ${c} 円でした。$x$ を求めましょう。`,
          fq: `　式：$${a}x+\\ana=\\ana$，　$x=\\ana$`, fa: seq(b, c, x0), ans: `$${x0}$ ${u1}`, x0,
          ls: [`${a}x+${b}=${c}`, `${a}x=${c}-${b}`, `${a}x=${c - b}`, `x=${c - b}\\div${a}=${x0}`], tail: `${N}は ${x0} ${u1}`,
          why: `${N}の代金は $${a}\\times x$ 円。${N}の代金と${Mm}の代金をたすと，合計になる。` };
      };
      const W2 = () => {
        const a = r.int(2, 6), b = r.int(2, 9), x0 = r.int(3, 9), c = a * x0 - b;
        if (c < 1) return W2();
        return { q: `ある数 $x$ の ${a} 倍から ${b} をひくと ${c} になります。$x$ を求めましょう。`, fq: `　式：$${a}x-\\ana=\\ana$，　$x=\\ana$`, fa: seq(b, c, x0), ans: `$${x0}$`, x0,
          ls: [`${a}x-${b}=${c}`, `${a}x=${c}+${b}`, `${a}x=${c + b}`, `x=${c + b}\\div${a}=${x0}`], tail: `ある数は ${x0}`, why: `「$x$ の ${a} 倍」は $${a}x$。「ひくと」は $-$ で表す。` };
      };
      const W3 = () => {
        const [N, u1] = r.pick([['パン', '個'], ['あめ', '個'], ['シール', '枚']]);
        return tryUntil(() => {
          const a = r.pick([50, 70, 90, 120]), b = r.pick([300, 500, 1000]), x0 = r.int(2, 9), c = b - a * x0;
          return { c, q: `1 ${u1} ${a} 円の${N}を $x$ ${u1}買って，${b} 円出したら，おつりは ${c} 円でした。$x$ を求めましょう。`, ans: `$${x0}$ ${u1}`, x0,
            ls: [`${a}x+${c}=${b}`, `${a}x=${b}-${c}`, `${a}x=${b - c}`, `x=${b - c}\\div${a}=${x0}`], tail: `${N}は ${x0} ${u1}`, why: `${N}の代金 $${a}x$ 円 ＋ おつり ${c} 円 ＝ 出したお金 ${b} 円。` };
        }, (z) => z.c > 0);
      };
      const W4 = () => {
        const a = r.int(2, 8), x0 = r.int(3, 12), c = 2 * (2 * x0 + a), h = c / 2;
        return { q: `横の長さが，たての長さより ${a} cm 長い長方形があります。まわりの長さは ${c} cm です。たての長さを $x$ cm として，たての長さを求めましょう。`, ans: `$${x0}$ cm`, x0,
          ls: [`(x+x+${a})\\times2=${c}`, `2x+${a}=${c}\\div2=${h}`, `2x=${h}-${a}=${h - a}`, `x=${h - a}\\div2=${x0}`], tail: `たての長さは ${x0} cm`, why: `横の長さは $(x+${a})$ cm。まわりの長さ ＝（たて ＋ 横）× 2 で式をつくる。` };
      };
      const W5 = () => {
        const a = r.int(3, 6), b = r.int(2, 6), d = r.int(1, 5), x0 = b + d;
        return { q: `あめを子どもに ${a} 個ずつ配ると ${b} 個あまり，${a + 1} 個ずつ配ると ${d} 個たりません。子どもの人数を $x$ 人として，人数を求めましょう。`, ans: `$${x0}$ 人`, x0,
          ls: [`${a + 1}x-${d}=${a}x+${b}`, `${a + 1}x-${a}x=${b}+${d}`, `x=${b + d}`], tail: `子どもは ${x0} 人`, why: `あめの数は，どちらの配り方でも同じ。${a + 1} 個ずつ配るときの $${a + 1}x-${d}$ と，${a} 個ずつ配るときの $${a}x+${b}$ を等しいとおき，$x$ の項を左辺に集める。` };
      };
      const fillW = (w) => ({ q: w.q + w.fq, a: w.fa, e: `【考え方】${w.why}\n${lines(w.ls)}\nよって，${w.tail}。`, sp: 2, pts: 3 });
      const prW = (w) => ({ q: w.q, a: w.ans, e: `【考え方】${w.why}\n式：${lines(w.ls)}\nよって，${w.tail}。`, sp: 20, pts: 4 });
      return {
        instr: head('文章を読んで，方程式をつくって解きましょう。', 'わからない数を $x$ とおき，数量の関係を式に表す。できた方程式を解いて，答えを書く。', '80 円のあめ $x$ 個と 120 円のガム 1 個で 440 円 → $80x+120=440$　$80x=320$　$x=4$'),
        grid: 1, items: [fillW(W1()), fillW(W2()), prW(r.pick([W3, W4, W5])())],
      };
    } });

  /* ---- ステップ：比例式 ---- */
  T2({ id: 'kiso1_hou_ratio', unit: U, sub: SUB, level: 1, kind: 'block', name: '比例式を解く', kw: KW + '比例式 外項 内項',
    gen(r) {
      /* a:b=c:d（a=m·k1，b=n·k1，c=m·k2，d=n·k2）。pos：x にする位置 0〜3 */
      const mk = (pos, kLo, kHi) => tryUntil(() => {
        const m = r.int(1, 4), n = r.int(2, 5), k1 = r.int(kLo, kHi), k2 = r.int(kLo, kHi);
        return { v: [m * k1, n * k1, m * k2, n * k2], pos };
      }, (z) => z.v[0] !== z.v[2] && Math.max(...z.v) <= 60 && z.v[0] !== z.v[1]);
      const show = (z) => z.v.map((t, i) => (i === z.pos ? 'x' : String(t)));
      const eq = (z) => { const s = show(z); return `${s[0]}:${s[1]}=${s[2]}:${s[3]}`; };
      /* 外項の積 a×d，内項の積 b×c */
      const sol = (z) => {
        const s = show(z), v = z.v, x0 = v[z.pos];
        let first, K, P, pk, pp;
        if (z.pos === 0) { first = `x\\times${v[3]}=${v[1]}\\times${v[2]}`; K = v[3]; P = v[1] * v[2]; }
        else if (z.pos === 1) { first = `${v[0]}\\times${v[3]}=x\\times${v[2]}`; K = v[2]; P = v[0] * v[3]; }
        else if (z.pos === 2) { first = `${v[0]}\\times${v[3]}=${v[1]}\\times x`; K = v[1]; P = v[0] * v[3]; }
        else { first = `${v[0]}\\times x=${v[1]}\\times${v[2]}`; K = v[0]; P = v[1] * v[2]; }
        chkEq(P / K, x0, '比例式');
        return { ls: [eq(z), first, `${K}x=${P}`, `x=${P}\\div${K}=${x0}`], K, P, x0, first };
      };
      const nm = (t) => (t === 'x' ? '$x$' : t);
      const why = (z) => { const s = show(z); return `外側は ${nm(s[0])} と ${nm(s[3])}，内側は ${nm(s[1])} と ${nm(s[2])}。外側の 2 つの数の積と，内側の 2 つの数の積は等しい。`; };
      const fill = (z) => { const o = sol(z); const f = z.pos === 0 ? `x\\times${z.v[3]}=${z.v[1]}\\times\\ana` : `${z.v[0]}\\times\\ana=x\\times${z.v[2]}`;
        return fillItem(`$${eq(z)}$　　$${f}$　　$${o.K}x=\\ana$　　$x=\\ana$`, z.pos === 0 ? [z.v[2], o.P, o.x0] : [z.v[3], o.P, o.x0], o.ls, why(z)); };
      const ps = [mk(2, 2, 5), mk(3, 2, 5), mk(0, 2, 6), mk(1, 3, 7)];
      return {
        instr: head('比例式を解きましょう。', '比例式 $a:b=c:d$ では，外側の数の積と内側の数の積が等しい。$a\\times d=b\\times c$', '$x:4=6:8$　$x\\times8=4\\times6$　$8x=24$　$x=3$'),
        grid: 2, items: [fill(mk(0, 2, 5)), fill(mk(1, 2, 5))].concat(ps.map((z) => { const o = sol(z); return prac(eq(z), o.x0, o.ls, why(z), 17); })),
      };
    } });
})();
