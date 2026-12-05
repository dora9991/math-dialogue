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

  const mixed = (w, n, d) => `${w}\\frac{${n}}{${d}}`;
  /* 通分用の分母の組（見本と同じ） */
  const DEN2 = [[[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [2, 9]], [[2, 4], [2, 6], [3, 6], [3, 9], [2, 8], [4, 8], [5, 10], [3, 12]], [[4, 6], [6, 9], [6, 8], [4, 10], [6, 10], [8, 12], [9, 12]]];

  /* ---- ステップ：約分 ---- */
  T({ id: 'fuku_bunsu_yakubun', unit: U, sub: SUB, level: 1, kind: 'block', name: '約分（分母と分子を同じ数でわる）', kw: KW + '約分 約数 かんたんな分数',
    gen(r) {
      const mk = (qlo, qhi, glo, ghi) => tryUntil(() => {
        const q = r.int(qlo, qhi), p = r.int(1, q - 1), g = r.int(glo, ghi);
        return { p, q, g, n: p * g, d: q * g };
      }, (z) => gcd(z.p, z.q) === 1 && z.d <= 63);
      const line = (z) => `$${fr(z.n, z.d)}=${fr(`${z.n}\\div ${z.g}`, `${z.d}\\div ${z.g}`)}=${fr(z.p, z.q)}$`;
      const why = (z) => `${z.n} と ${z.d} はどちらも ${z.g} でわれる。分母と分子を同じ数 ${z.g} でわる（約分）。`;
      const fill1 = (z) => ({ q: `$${fr(z.n, z.d)}=${fr(`${z.n}\\div ${z.g}`, `${z.d}\\div ${z.g}`)}=${fr('\\ana', '\\ana')}$`, a: seq(z.p, z.q),
        e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `$${fr(z.n, z.d)}=${fr(`${z.n}\\div\\ana`, `${z.d}\\div\\ana`)}=${fr(z.p, z.q)}$`, a: seq(z.g, z.g),
        e: `【考え方】${z.n} と ${z.d} を同じ数でわって ${fr(z.p, z.q).replace(/^/, '$').replace(/$/, '$')} になる。わった数は ${z.g}。\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${fr(z.n, z.d)}$`, a: `$${fr(z.p, z.q)}$`,
        e: `【考え方】${why(z)}\n${line(z)}\n【注意】わった数が小さいときは，もう一度約分できないか確かめる。`, sp: 10, pts: 2 });
      const f1 = mk(3, 5, 2, 3), f2 = tryUntil(() => mk(3, 6, 2, 4), (z) => z.g !== f1.g);
      const ps = [mk(3, 7, 2, 3), mk(3, 8, 3, 5), mk(4, 9, 4, 6), mk(5, 9, 5, 7)];
      ps.forEach((z) => chkEq(F(z.n, z.d), F(z.p, z.q), 'yakubun'));
      return {
        instr: head('約分をして，かんたんな分数にしましょう。', '約分は，分母と分子を同じ数（共通の約数）でわること。これ以上われなくなるまで，かんたんにする。', '$\\frac{6}{8}=\\frac{6\\div 2}{8\\div 2}=\\frac{3}{4}$'),
        grid: 2,
        items: [fill1(f1), fill2(f2)].concat(ps.map(prac)),
      };
    } });

  /* ---- ステップ：通分して大きさをくらべる ---- */
  T({ id: 'fuku_bunsu_daishou', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数の大小（通分してくらべる）', kw: KW + '大小 くらべる 通分 不等号',
    gen(r) {
      const mk = (type) => tryUntil(() => {
        const [b, d] = r.shuffle(r.pick(DEN2[type])), a = r.int(1, b - 1), c = r.int(1, d - 1), L = lcm(b, d);
        return { a, b, c, d, L, n1: (a * L) / b, n2: (c * L) / d };
      }, (z) => gcd(z.a, z.b) === 1 && gcd(z.c, z.d) === 1 && z.n1 !== z.n2);
      const sgn = (z) => (z.n1 < z.n2 ? '<' : '>');
      const why = (z) => `分母の ${z.b} と ${z.d} を，最小公倍数の ${z.L} にそろえて（通分），分子の大きさをくらべる。`;
      const line = (z) => `$${fr(z.a, z.b)}=${fr(z.n1, z.L)}$，$${fr(z.c, z.d)}=${fr(z.n2, z.L)}$ で，${z.n1} ${z.n1 < z.n2 ? '＜' : '＞'} ${z.n2} だから，$${fr(z.a, z.b)}${sgn(z)}${fr(z.c, z.d)}$`;
      const fill = (z) => ({ q: `$${fr(z.a, z.b)}=${fr('\\ana', z.L)}$，$${fr(z.c, z.d)}=${fr('\\ana', z.L)}$ だから，$${fr(z.a, z.b)}\\ \\ana\\ ${fr(z.c, z.d)}$`,
        a: seq(z.n1, z.n2, sgn(z)), e: `【考え方】${why(z)}分母と分子に同じ数をかける。分子が大きいほうが大きい分数。\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${fr(z.a, z.b)}\\ \\blank\\ ${fr(z.c, z.d)}$`, a: `$${sgn(z)}$`, e: `【考え方】${why(z)}\n${line(z)}`, sp: 9, pts: 2 });
      const fills = tryUntil(() => [mk(0), mk(0)], (v) => v[0].L !== v[1].L);
      const ps = [mk(0), mk(1), mk(1), mk(2)];
      return {
        instr: head('空らんに ＜ か ＞ を書いて，分数の大きさをくらべましょう。', '分母がちがう分数は，通分（分母を同じ数にそろえる）してから，分子の大きさをくらべる。分子が大きいほうが大きい。', '$\\frac{2}{3}=\\frac{8}{12}$，$\\frac{3}{4}=\\frac{9}{12}$ だから，$\\frac{2}{3}<\\frac{3}{4}$'),
        grid: 2,
        items: fills.map(fill).concat(ps.map(prac)),
      };
    } });

  /* ---- ステップ：分母が同じ分数のたし算・ひき算 ---- */
  T({ id: 'fuku_bunsu_same_den', unit: U, sub: SUB, level: 1, kind: 'block', name: '分母が同じ分数のたし算・ひき算', kw: KW + 'たし算 ひき算 同分母 約分',
    gen(r) {
      const mkAdd = (red) => tryUntil(() => { const n = r.int(5, 12), a = r.int(1, n - 2), b = r.int(1, n - 1 - a); return { n, a, b, s: a + b }; },
        (z) => z.s < z.n && (gcd(z.s, z.n) > 1) === red);
      const mkSub = (red) => tryUntil(() => { const n = r.int(5, 12), a = r.int(2, n - 1), b = r.int(1, a - 1); return { n, a, b, s: a - b }; },
        (z) => (gcd(z.s, z.n) > 1) === red);
      const lineA = (z) => `$${fr(z.a, z.n)}+${fr(z.b, z.n)}=${fr(`${z.a}+${z.b}`, z.n)}=${fr(z.s, z.n)}${gcd(z.s, z.n) > 1 ? '=' + tx(F(z.s, z.n)) : ''}$`;
      const lineS = (z) => `$${fr(z.a, z.n)}-${fr(z.b, z.n)}=${fr(`${z.a}-${z.b}`, z.n)}=${fr(z.s, z.n)}${gcd(z.s, z.n) > 1 ? '=' + tx(F(z.s, z.n)) : ''}$`;
      const wA = '分母はそのままで，分子どうしをたす。', wS = '分母はそのままで，分子どうしをひく。';
      const note = (z) => (gcd(z.s, z.n) > 1 ? '\n【注意】答えが約分できるときは，約分する。' : '');
      const fillA = (z) => ({ q: `$${fr(z.a, z.n)}+${fr(z.b, z.n)}=${fr('\\ana', z.n)}$`, a: seq(z.s), e: `【考え方】${wA}分母 ${z.n} は変えない。\n${lineA(z)}`, sp: 2, pts: 2 });
      const fillS = (z) => ({ q: `$${fr(z.a, z.n)}-${fr(z.b, z.n)}=${fr(`${z.a}-${z.b}`, z.n)}=${fr('\\ana', '\\ana')}$`, a: seq(F(z.s, z.n).n, F(z.s, z.n).d),
        e: `【考え方】${wS}できた ${fr(z.s, z.n).replace(/^/, '$').replace(/$/, '$')} は約分できる。分母と分子を ${gcd(z.s, z.n)} でわる。\n${lineS(z)}`, sp: 2, pts: 3 });
      const pracA = (z) => ({ q: `$${fr(z.a, z.n)}+${fr(z.b, z.n)}$`, a: `$${tx(F(z.s, z.n))}$`, e: `【考え方】${wA}\n${lineA(z)}${note(z)}`, sp: 12, pts: 2 });
      const pracS = (z) => ({ q: `$${fr(z.a, z.n)}-${fr(z.b, z.n)}$`, a: `$${tx(F(z.s, z.n))}$`, e: `【考え方】${wS}\n${lineS(z)}${note(z)}`, sp: 12, pts: 2 });
      const fa = mkAdd(false), fs = mkSub(true);
      const pa = [mkAdd(false), mkSub(false), mkAdd(true), mkSub(true)];
      chkEq(F(fa.a, fa.n).add(F(fa.b, fa.n)), F(fa.s, fa.n), 'same add');
      chkEq(F(fs.a, fs.n).sub(F(fs.b, fs.n)), F(fs.s, fs.n), 'same sub');
      return {
        instr: head('分母が同じ分数の計算をしましょう。', '分母が同じときは，分母はそのままで，分子どうしをたしたり，ひいたりする。答えが約分できるときは約分する。', '$\\frac{2}{7}+\\frac{3}{7}=\\frac{2+3}{7}=\\frac{5}{7}$　　$\\frac{5}{8}-\\frac{1}{8}=\\frac{4}{8}=\\frac{1}{2}$'),
        grid: 2,
        items: [fillA(fa), fillS(fs), pracA(pa[0]), pracS(pa[1]), pracA(pa[2]), pracS(pa[3])],
      };
    } });

  /* ---- ステップ：分母のちがう分数のひき算（通分） ---- */
  T({ id: 'fuku_bunsu_sub_tsubun', unit: U, sub: SUB, level: 1, kind: 'block', name: '分母のちがう分数のひき算（通分）', kw: KW + 'ひき算 通分 分母をそろえる 約分',
    gen(r) {
      const mk = (type) => tryUntil(() => {
        const [b, d] = r.shuffle(r.pick(DEN2[type])), a = r.int(1, b - 1), c = r.int(1, d - 1), L = lcm(b, d);
        return { a, b, c, d, L, n1: (a * L) / b, n2: (c * L) / d };
      }, (z) => gcd(z.a, z.b) === 1 && gcd(z.c, z.d) === 1 && z.n1 > z.n2);
      const red = (z) => gcd(z.n1 - z.n2, z.L) > 1;
      const line = (z) => `$${fr(z.a, z.b)}-${fr(z.c, z.d)}=${fr(z.n1, z.L)}-${fr(z.n2, z.L)}=${fr(z.n1 - z.n2, z.L)}${red(z) ? '=' + tx(F(z.n1 - z.n2, z.L)) : ''}$`;
      const why = (z) => `分母の ${z.b} と ${z.d} を，最小公倍数の ${z.L} にそろえる（通分）。`;
      const fill = (z) => ({ q: `$${fr(z.a, z.b)}-${fr(z.c, z.d)}=${fr('\\ana', z.L)}-${fr('\\ana', z.L)}=${fr('\\ana', z.L)}$`, a: seq(z.n1, z.n2, z.n1 - z.n2),
        e: `【考え方】${why(z)}分母に何をかけたかを見て，分子にも同じ数をかける。そのあと分子どうしをひく。\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${fr(z.a, z.b)}-${fr(z.c, z.d)}$`, a: `$${tx(F(z.n1 - z.n2, z.L))}$`,
        e: `【考え方】${why(z)}\n${line(z)}${red(z) ? '\n【注意】答えは約分して，いちばんかんたんな分数にする。' : ''}`, sp: 14, pts: 2 });
      const fills = tryUntil(() => [mk(0), mk(0)], (v) => v[0].L !== v[1].L && !red(v[0]) && !red(v[1]));
      const ps = [mk(0), mk(1), mk(1), mk(2)];
      ps.forEach((z) => chkEq(F(z.a, z.b).sub(F(z.c, z.d)), F(z.n1 - z.n2, z.L), 'sub tsubun'));
      return {
        instr: head('分母のちがう分数のひき算をしましょう。', '分母がちがうときは，通分（分母を同じ数にそろえる）してから，分子どうしをひく。答えが約分できるときは約分する。', '$\\frac{3}{4}-\\frac{1}{6}=\\frac{9}{12}-\\frac{2}{12}=\\frac{7}{12}$'),
        grid: 2,
        items: fills.map(fill).concat(ps.map(prac)),
      };
    } });

  /* ---- ステップ：分数のかけ算（約分してから） ---- */
  T({ id: 'fuku_bunsu_kake', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数のかけ算（約分してからかける）', kw: KW + 'かけ算 乗法 約分 分数×整数 分数×分数',
    gen(r) {
      /* 分数×整数：分母 b と整数 k が共通の約数 g をもち，約分すると整数にならない */
      const mkI = () => tryUntil(() => {
        const b = r.int(4, 12), a = r.int(1, b - 1), k = r.int(2, 9), g = gcd(b, k);
        return { a, b, k, g, k2: k / g, b2: b / g };
      }, (z) => gcd(z.a, z.b) === 1 && z.g > 1 && z.b2 > 1);
      const lineI = (z) => `$${fr(z.a, z.b)}\\times ${z.k}=${fr(`${z.a}\\times ${z.k2}`, z.b2)}=${fr(z.a * z.k2, z.b2)}$`;
      const whyI = (z) => `分母の ${z.b} とかける数の ${z.k} は ${z.g} でわれるので，先に ${z.g} で約分する（${z.b}÷${z.g}＝${z.b2}，${z.k}÷${z.g}＝${z.k2}）。`;
      /* 分数×分数：たすきに約分できる */
      const mkF = (both) => tryUntil(() => {
        const b = r.int(3, 12), d = r.int(3, 12), a = r.int(1, b - 1), c = r.int(1, d - 1);
        const g1 = gcd(a, d), g2 = gcd(c, b);
        return { a, b, c, d, g1, g2, a2: a / g1, d2: d / g1, c2: c / g2, b2: b / g2 };
      }, (z) => gcd(z.a, z.b) === 1 && gcd(z.c, z.d) === 1 && (both ? z.g1 > 1 && z.g2 > 1 : z.g1 > 1 !== z.g2 > 1));
      const lineF = (z) => `$${fr(z.a, z.b)}\\times${fr(z.c, z.d)}=${fr(`${z.a2}\\times ${z.c2}`, `${z.b2}\\times ${z.d2}`)}=${fr(z.a2 * z.c2, z.b2 * z.d2)}$`;
      const whyF = (z) => (z.g1 > 1 ? `分子の ${z.a} と分母の ${z.d} を ${z.g1} で約分する。` : '') + (z.g2 > 1 ? `分子の ${z.c} と分母の ${z.b} を ${z.g2} で約分する。` : '');
      const fillI = (z) => ({ q: `$${fr(z.a, z.b)}\\times ${z.k}=${fr(`${z.a}\\times\\ana`, z.b2)}=${fr('\\ana', z.b2)}$`, a: seq(z.k2, z.a * z.k2),
        e: `【考え方】${whyI(z)}\n${lineI(z)}`, sp: 2, pts: 3 });
      const fillF = (z) => ({ q: `$${fr(z.a, z.b)}\\times${fr(z.c, z.d)}=${fr(`${z.a2}\\times ${z.c2}`, `${z.b2}\\times ${z.d2}`)}=${fr('\\ana', '\\ana')}$`, a: seq(z.a2 * z.c2, z.b2 * z.d2),
        e: `【考え方】かける前に約分する。${whyF(z)}\n${lineF(z)}`, sp: 2, pts: 3 });
      const pracI = (z) => ({ q: `$${fr(z.a, z.b)}\\times ${z.k}$`, a: `$${tx(F(z.a * z.k, z.b))}$`, e: `【考え方】${whyI(z)}\n${lineI(z)}${z.a * z.k2 > z.b2 ? '\n【注意】分子が分母より大きい分数（仮分数）のままで，答えとしてよい。' : ''}`, sp: 12, pts: 2 });
      const pracF = (z) => ({ q: `$${fr(z.a, z.b)}\\times${fr(z.c, z.d)}$`, a: `$${tx(F(z.a * z.c, z.b * z.d))}$`, e: `【考え方】かける前に約分する。${whyF(z)}\n${lineF(z)}`, sp: 12, pts: 2 });
      const fi = mkI(), ff = mkF(false), pi = mkI();
      const ps = [pracI(pi), pracF(mkF(false)), pracF(mkF(true)), pracF(mkF(true))];
      [fi, pi].forEach((z) => chkEq(F(z.a, z.b).mul(z.k), F(z.a * z.k2, z.b2), 'kake I'));
      chkEq(F(ff.a, ff.b).mul(F(ff.c, ff.d)), F(ff.a2 * ff.c2, ff.b2 * ff.d2), 'kake F');
      return {
        instr: head('分数のかけ算をしましょう。', '分数のかけ算は，分母どうし，分子どうしをかける。計算のとちゅうで約分できるときは，先に約分してからかけると楽になる。', '$\\frac{3}{8}\\times\\frac{4}{9}=\\frac{3\\times 4}{8\\times 9}=\\frac{1}{6}$　（3 と 9，4 と 8 を約分）'),
        grid: 2,
        items: [fillI(fi), fillF(ff)].concat(ps),
      };
    } });

  /* ---- ステップ：分数のわり算（逆数をかける） ---- */
  T({ id: 'fuku_bunsu_wari', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数のわり算（わる数の逆数をかける）', kw: KW + 'わり算 除法 逆数 分数÷分数',
    gen(r) {
      const mk = () => tryUntil(() => ({ a: r.int(1, 8), b: r.int(2, 9), c: r.int(1, 8), d: r.int(2, 9) }),
        (z) => z.a < z.b && z.c < z.d && gcd(z.a, z.b) === 1 && gcd(z.c, z.d) === 1 && !F(z.a * z.d, z.b * z.c).isInt && z.a * z.d <= 60 && z.b * z.c <= 60);
      const red = (z) => gcd(z.a * z.d, z.b * z.c) > 1;
      const res = (z) => F(z.a * z.d, z.b * z.c);
      const line = (z) => `$${fr(z.a, z.b)}\\div${fr(z.c, z.d)}=${fr(z.a, z.b)}\\times${fr(z.d, z.c)}=${fr(`${z.a}\\times ${z.d}`, `${z.b}\\times ${z.c}`)}=${fr(z.a * z.d, z.b * z.c)}${red(z) ? '=' + tx(res(z)) : ''}$`;
      const why = (z) => `わる数 $${fr(z.c, z.d)}$ の分母と分子を入れかえた $${fr(z.d, z.c)}$（逆数）をかける。`;
      const fill1 = (z) => ({ q: `$${fr(z.a, z.b)}\\div${fr(z.c, z.d)}=${fr(z.a, z.b)}\\times${fr('\\ana', '\\ana')}=${fr('\\ana', '\\ana')}$`, a: seq(z.d, z.c, res(z).n, res(z).d),
        e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `$${fr(z.a, z.b)}\\div${fr(z.c, z.d)}=${fr(z.a, z.b)}\\times${fr(z.d, z.c)}=${fr('\\ana', '\\ana')}$`, a: seq(res(z).n, res(z).d),
        e: `【考え方】${why(z)}あとはかけ算。\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${fr(z.a, z.b)}\\div${fr(z.c, z.d)}$`, a: `$${tx(res(z))}$`, e: `【考え方】${why(z)}\n${line(z)}${red(z) ? '\n【注意】答えが約分できるときは，約分する。' : ''}`, sp: 12, pts: 2 });
      /* 整数でわる：÷k ＝ ×1/k */
      const mkK = () => tryUntil(() => ({ a: r.int(1, 8), b: r.int(2, 9), k: r.int(2, 6) }), (z) => z.a < z.b && gcd(z.a, z.b) === 1);
      const pracK = (z) => { const f = F(z.a, z.b * z.k); return { q: `$${fr(z.a, z.b)}\\div ${z.k}$`, a: `$${tx(f)}$`,
        e: `【考え方】整数 ${z.k} は $${fr(z.k, 1)}$ と考えるので，逆数の $${fr(1, z.k)}$ をかける。\n$${fr(z.a, z.b)}\\div ${z.k}=${fr(z.a, z.b)}\\times${fr(1, z.k)}=${fr(z.a, `${z.b}\\times ${z.k}`)}=${fr(z.a, z.b * z.k)}${gcd(z.a, z.b * z.k) > 1 ? '=' + tx(f) : ''}$`, sp: 12, pts: 2 }; };
      const f1 = mk(), f2 = tryUntil(mk, (z) => z.a !== f1.a || z.c !== f1.c);
      const ps = [mk(), mk(), mk()];
      [f1, f2].concat(ps).forEach((z) => chkEq(F(z.a, z.b).div(F(z.c, z.d)), res(z), 'wari'));
      return {
        instr: head('分数のわり算をしましょう。', '分数のわり算は，わる数の逆数（分母と分子を入れかえた数）をかける。$\\frac{c}{d}$ の逆数は $\\frac{d}{c}$。', '$\\frac{2}{3}\\div\\frac{4}{5}=\\frac{2}{3}\\times\\frac{5}{4}=\\frac{10}{12}=\\frac{5}{6}$'),
        grid: 2,
        items: [fill1(f1), fill2(f2)].concat(ps.map(prac), [pracK(mkK())]).slice(0, 6),
      };
    } });

  /* ---- ステップ：帯分数と仮分数 ---- */
  T({ id: 'fuku_bunsu_obun', unit: U, sub: SUB, level: 1, kind: 'block', name: '帯分数と仮分数', kw: KW + '帯分数 仮分数 なおす 整数と分数',
    gen(r) {
      const mk = () => tryUntil(() => { const w = r.int(1, 5), d = r.int(2, 9), n = r.int(1, d - 1); return { w, d, n, imp: w * d + n }; }, () => true);
      const toImp = (z) => `$${mixed(z.w, z.n, z.d)}=${fr(`${z.w}\\times ${z.d}+${z.n}`, z.d)}=${fr(z.imp, z.d)}$`;
      const toMix = (z) => `$${fr(z.imp, z.d)}=${mixed(z.w, z.n, z.d)}$（$${z.imp}\\div ${z.d}=${z.w}$ あまり $${z.n}$）`;
      const fill1 = (z) => ({ q: `$${mixed(z.w, z.n, z.d)}=${fr(`${z.w}\\times ${z.d}+${z.n}`, z.d)}=${fr('\\ana', z.d)}$`, a: seq(z.imp),
        e: `【考え方】整数の ${z.w} に分母 ${z.d} をかけて，分子 ${z.n} をたす。\n${toImp(z)}`, sp: 2, pts: 2 });
      const fill2 = (z) => ({ q: `$${fr(z.imp, z.d)}=${z.imp}\\div ${z.d}=${z.w}\\ \\text{あまり}\\ ${z.n}$，　$${fr(z.imp, z.d)}=\\ana\\frac{\\ana}{${z.d}}$`, a: seq(z.w, z.n),
        e: `【考え方】分子 ${z.imp} を分母 ${z.d} でわる。商 ${z.w} が整数の部分，あまり ${z.n} が分数の分子になる。\n${toMix(z)}`, sp: 2, pts: 2 });
      const pracI = (z) => ({ q: `$${mixed(z.w, z.n, z.d)}$`, a: `$${fr(z.imp, z.d)}$`, e: `【考え方】整数 × 分母 ＋ 分子 を分子にする。\n${toImp(z)}`, sp: 9, pts: 2 });
      const pracM = (z) => ({ q: `$${fr(z.imp, z.d)}$`, a: `$${mixed(z.w, z.n, z.d)}$`, e: `【考え方】分子を分母でわり，商を整数の部分，あまりを分子にする。\n${toMix(z)}`, sp: 9, pts: 2 });
      const f1 = mk(), f2 = tryUntil(mk, (z) => z.d !== f1.d);
      const pi = tryUntil(() => [mk(), mk()], (v) => v[0].d !== v[1].d), pm = tryUntil(() => [mk(), mk()], (v) => v[0].d !== v[1].d);
      return {
        instr: head('帯分数は仮分数に，仮分数は帯分数になおしましょう。', '帯分数（整数と分数の和）を仮分数（分子が分母より大きい分数）になおすには，整数×分母＋分子 を分子にする。仮分数を帯分数にするには，分子÷分母 のわり算をする。', '$2\\frac{1}{3}=\\frac{2\\times 3+1}{3}=\\frac{7}{3}$　　$\\frac{11}{4}=2\\frac{3}{4}$（$11\\div 4=2$ あまり $3$）'),
        grid: 2,
        items: [fill1(f1), fill2(f2), pracI(pi[0]), pracI(pi[1]), pracM(pm[0]), pracM(pm[1])],
      };
    } });

  /* ---- ステップ：分数と小数 ---- */
  T({ id: 'fuku_bunsu_shosu', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数と小数', kw: KW + '小数 分数 なおす わり算 約分',
    gen(r) {
      /* 分数→小数：分母 2, 4, 5, 20, 25（小数第 2 位までで終わる） */
      const mkD = (dens) => tryUntil(() => { const b = r.pick(dens), a = r.int(1, b + (b < 10 ? b : 0) - 1); return { a, b, v: decStr(F(a, b)) }; }, (z) => gcd(z.a, z.b) === 1 && z.v !== null && !F(z.a, z.b).isInt);
      /* 小数→分数：k/10 or k/100 */
      const mkF = (place) => tryUntil(() => { const den = place === 1 ? 10 : 100, k = r.int(1, den - 1); return { k, den, f: F(k, den), v: decStr(F(k, den)) }; },
        (z) => gcd(z.k, z.den) > 1 && (z.den === 10 || z.k % 10 !== 0) && z.v !== null);
      const lineD = (z) => `$${fr(z.a, z.b)}=${z.a}\\div ${z.b}=${z.v}$`;
      const lineF = (z) => `$${z.v}=${fr(z.k, z.den)}=${tx(z.f)}$`;
      const fillD = (z) => ({ q: `$${fr(z.a, z.b)}=${z.a}\\div ${z.b}=\\ana$`, a: seq(z.v), e: `【考え方】分数は，分子÷分母 のわり算で小数になおせる。\n${lineD(z)}`, sp: 2, pts: 2 });
      const fillF = (z) => ({ q: `$${z.v}=${fr('\\ana', z.den)}=${fr('\\ana', '\\ana')}$`, a: seq(z.k, z.f.n, z.f.d),
        e: `【考え方】小数第 ${z.den === 10 ? 1 : 2} 位までなので，分母を ${z.den} にして分子を ${z.k} とする。そのあと約分する（${z.k} と ${z.den} を ${gcd(z.k, z.den)} でわる）。\n${lineF(z)}`, sp: 2, pts: 3 });
      const pracD = (z) => ({ q: `$${fr(z.a, z.b)}$`, a: `$${z.v}$`, e: `【考え方】分子÷分母 のわり算をする。\n${lineD(z)}`, sp: 9, pts: 2 });
      const pracF = (z) => ({ q: `$${z.v}$`, a: `$${tx(z.f)}$`, e: `【考え方】${z.den === 10 ? '分母を 10' : '分母を 100'} にして，約分する。\n${lineF(z)}`, sp: 9, pts: 2 });
      const d1 = mkD([2, 4, 5]), f1 = mkF(1);
      const pd = tryUntil(() => [mkD([2, 4, 5]), mkD([20, 25])], (v) => v[0].b !== v[1].b), pf = [mkF(1), mkF(2)];
      pd.concat([d1]).forEach((z) => chkEq(F(z.a, z.b).v, Number(z.v), 'shosu D'));
      pf.concat([f1]).forEach((z) => chkEq(z.f.v, Number(z.v), 'shosu F'));
      return {
        instr: head('分数は小数に，小数は分数になおしましょう。', '分数を小数にするには，分子÷分母 を計算する。小数を分数にするには，$0.3=\\frac{3}{10}$，$0.07=\\frac{7}{100}$ のように分母を 10 や 100 にして，約分する。', '$\\frac{3}{4}=3\\div 4=0.75$　　$0.6=\\frac{6}{10}=\\frac{3}{5}$'),
        grid: 2,
        items: [fillD(d1), fillF(f1), pracD(pd[0]), pracD(pd[1]), pracF(pf[0]), pracF(pf[1])],
      };
    } });
})();
