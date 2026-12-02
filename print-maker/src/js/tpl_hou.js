/* ================================================================
   方程式（解を先に決めて式を組み立てる → 検算つき）
   ================================================================ */
'use strict';
const SOLVE = '次の方程式を解きなさい。';
const lin = (a, b) => polyTx([[a, 'x']], b);
const sg = (n) => (n < 0 ? '-' + (-n) : '+' + n);
const ansX = (x) => M$('x=' + tx(x));
const assertEq = (l, r, msg) => { if (F(l).cmp(F(r)) !== 0) throw new Error('検算NG ' + (msg || '')); };
/* 解説用の小道具 */
const hhPm = (k) => (k > 0 ? `両辺から ${k} をひくと` : `両辺に ${-k} を加えると`);
const hhDiv = (k, v, x0) => `$${lin(k, 0)}=${v}$` + (k === 1 ? '' : `\n両辺を ${k} でわって $x=${x0}$`);
const hhAx = (c) => (c > 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x';
const hhK = (k, s) => (k === 1 ? s : `${k}(${s})`);

T({ id: 'hou_basic', unit: 'hou', name: '方程式（たす・ひく・かける・わる）', level: 1, instr: SOLVE, grid: 2, sp: 12, pts: 3, rep: 3, kw: '一次方程式 等式の性質',
  gen(r) {
    const t = r.int(1, 4), x0 = r.nz(-9, 9);
    let q, e;
    if (t === 1) { const a = r.nz(-9, 9); q = `x${sg(a)}=${x0 + a}`; e = `【考え方】等式の性質を使って，$x=$ の形にする。\n${hhPm(a)}\n$x=${x0 + a}${sg(-a)}$\nよって $x=${x0}$`; }
    else if (t === 2) { const a = r.sign() * r.int(2, 9); q = `${a}x=${a * x0}`; e = `【考え方】等式の性質を使って，両辺を $x$ の係数でわる。\n両辺を ${a} でわると\n$x=\\frac{${a * x0}}{${a}}$\nよって $x=${x0}$`; }
    else if (t === 3) { const a = r.int(2, 6); q = `\\frac{x}{${a}}=${x0}`; return { q: M$(q), a: ansX(F(a * x0)), e: `【考え方】等式の性質を使って，両辺に分母の ${a} をかける。\n両辺に ${a} をかけると\n$x=${x0}\\times ${txp(F(a))}$\nよって $x=${a * x0}$` }; }
    else { const a = r.nz(-9, 9); q = `${a}+x=${a + x0}`; e = `【考え方】等式の性質を使って，$x=$ の形にする。\n${hhPm(a)}\n$x=${a + x0}${sg(-a)}$\nよって $x=${x0}$`; }
    return { q: M$(q), a: ansX(F(x0)), e };
  } });

T({ id: 'hou_two_step', unit: 'hou', name: '方程式（ax＋b＝c）', level: 1, instr: SOLVE, grid: 2, sp: 14, pts: 3, rep: 3, kw: '一次方程式 移項',
  gen(r) {
    const a = r.sign() * r.int(2, 7), x0 = r.nz(-8, 8), b = r.nz(-12, 12), c = a * x0 + b;
    assertEq(a * x0 + b, c);
    return { q: M$(`${lin(a, b)}=${c}`), a: ansX(F(x0)),
      e: `【考え方】数の項 ${b} を右辺に移項してから，両辺を $x$ の係数でわる。\n移項すると $${lin(a, 0)}=${c}${sg(-b)}$\n$${lin(a, 0)}=${c - b}$\n両辺を ${a} でわって $x=${x0}$` };
  } });

T({ id: 'hou_transposition', unit: 'hou', name: '方程式（移項・両辺にxがある）', level: 2, instr: SOLVE, grid: 2, sp: 16, pts: 4, rep: 3, kw: '移項 一次方程式',
  gen(r) {
    const [a, c] = tryUntil(() => [r.nz(-7, 7), r.nz(-7, 7)], (p) => p[0] !== p[1]);
    const x0 = r.nz(-8, 8), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    if (Math.abs(d) > 30) return this.gen(r);
    assertEq(a * x0 + b, c * x0 + d);
    return { q: M$(`${lin(a, b)}=${lin(c, d)}`), a: ansX(F(x0)),
      e: `【考え方】$x$ の項を左辺に，数の項を右辺に移項して集める。\n移項すると $${lin(a, 0)}${hhAx(c)}=${d}${sg(-b)}$\n$${lin(a - c, 0)}=${d - b}$` + (a - c === 1 ? '' : `\n両辺を ${a - c} でわって $x=${x0}$`) };
  } });

T({ id: 'hou_paren', unit: 'hou', name: '方程式（かっこがある）', level: 2, instr: SOLVE, grid: 2, sp: 18, pts: 4, rep: 2, kw: 'かっこ 分配法則 一次方程式',
  gen(r) {
    const x0 = r.nz(-6, 6);
    if (r.chance(0.5)) {
      const a = r.sign() * r.int(2, 5), b = r.nz(-6, 6), c = tryUntil(() => r.nz(-4, 4), (v) => v !== a);
      const d = a * (x0 + b) - c * x0;
      assertEq(a * (x0 + b), c * x0 + d);
      return { q: M$(`${a}(${lin(1, b)})=${lin(c, d)}`), a: ansX(F(x0)),
        e: `【考え方】かっこをはずして，$x$ の項を左辺に，数の項を右辺に集める。\nかっこをはずすと $${lin(a, a * b)}=${lin(c, d)}$\n移項すると $${lin(a, 0)}${hhAx(c)}=${d}${sg(-a * b)}$\n${hhDiv(a - c, d - a * b, x0)}` };
    }
    const a = r.int(2, 6), c = tryUntil(() => r.int(2, 5), (v) => v !== a), b = r.nz(-5, 5), d = r.nz(-5, 5);
    const e = (a - c) * x0 + a * b - c * d;
    assertEq(a * (x0 + b) - c * (x0 + d), e);
    return { q: M$(`${a}(${lin(1, b)})-${c}(${lin(1, d)})=${e}`), a: ansX(F(x0)),
      e: `【考え方】かっこをはずして，同じ文字の項・数の項をまとめる。\nかっこをはずすと $${lin(a, a * b)}-${c}x${sg(-c * d)}=${e}$\n$${lin(a - c, a * b - c * d)}=${e}$\n$${lin(a - c, 0)}=${e - a * b + c * d}$` + (a - c === 1 ? '' : `\n両辺を ${a - c} でわって $x=${x0}$`) +
        '\n【注意】$-' + c + '(x' + sg(d) + ')$ は，かっこの中の全部の符号が変わる。' };
  } });

T({ id: 'hou_decimal', unit: 'hou', name: '方程式（係数が小数）', level: 2, instr: SOLVE, grid: 2, sp: 20, pts: 4, kw: '小数 係数 一次方程式',
  gen(r) {
    const [a, c] = tryUntil(() => [r.nz(-9, 9), r.nz(-9, 9)], (p) => p[0] !== p[1]);
    const x0 = r.nz(-9, 9), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    if (Math.abs(d) > 19 || d === 0) return this.gen(r);
    assertEq(a * x0 + b, c * x0 + d);
    const dp = (co, k) => (co < 0 ? '-' : '') + decStr(F(Math.abs(co), 10)) + 'x' + (k < 0 ? '-' : '+') + decStr(F(Math.abs(k), 10));
    return { q: M$(`${dp(a, b)}=${dp(c, d)}`), a: ansX(F(x0)),
      e: `【考え方】両辺を 10 倍して，係数を整数になおす。\n両辺を 10 倍すると $${lin(a, b)}=${lin(c, d)}$\n移項すると $${lin(a, 0)}${hhAx(c)}=${d}${sg(-b)}$\n${hhDiv(a - c, d - b, x0)}` };
  } });

T({ id: 'hou_fraction', unit: 'hou', name: '方程式（係数が分数）', level: 2, instr: SOLVE, grid: 1, sp: 22, pts: 5, kw: '分数 係数 分母をはらう',
  gen(r) {
    if (r.chance(0.55)) {
      const o = tryUntil(() => {
        const p = r.pick([2, 3, 4, 5, 6]), q = r.pick([2, 3, 4, 5, 6]), a = r.int(1, 4), c = r.int(1, 4), x0 = r.nz(-6, 6), b = r.nz(-8, 8);
        if ((a * x0 + b) % p !== 0) return null;
        return { p, q, a, c, x0, b, d: q * ((a * x0 + b) / p) - c * x0 };
      }, (o) => o && o.p !== o.q && o.d !== 0 && Math.abs(o.d) <= 12 && F(o.a, o.p).cmp(F(o.c, o.q)) !== 0);
      assertEq(F(o.a * o.x0 + o.b, o.p), F(o.c * o.x0 + o.d, o.q));
      const L = lcm(o.p, o.q), mp = L / o.p, mq = L / o.q;
      return { q: M$(`\\frac{${lin(o.a, o.b)}}{${o.p}}=\\frac{${lin(o.c, o.d)}}{${o.q}}`), a: ansX(F(o.x0)),
        e: `【考え方】両辺に分母 ${o.p} と ${o.q} の最小公倍数 ${L} をかけて，分母をはらう。\n両辺に ${L} をかけると $${hhK(mp, lin(o.a, o.b))}=${hhK(mq, lin(o.c, o.d))}$\nかっこをはずすと $${lin(o.a * mp, o.b * mp)}=${lin(o.c * mq, o.d * mq)}$\n移項すると $${lin(o.a * mp, 0)}${hhAx(o.c * mq)}=${o.d * mq}${sg(-o.b * mp)}$\n${hhDiv(o.a * mp - o.c * mq, o.d * mq - o.b * mp, o.x0)}` };
    }
    const { c1, c2, x0, b, d } = tryUntil(() => {
      const c1 = F(r.nz(-5, 5), r.pick([2, 3, 4, 5])), c2 = F(r.nz(-5, 5), r.pick([2, 3, 4, 5]));
      const x0 = lcm(c1.d, c2.d) * r.nz(-2, 2), b = r.nz(-6, 6);
      const d = c1.mul(x0).sub(c2.mul(x0)).add(b);
      return { c1, c2, x0, b, d };
    }, (o) => o.c1.d !== 1 && o.c2.cmp(o.c1) !== 0 && o.d.isInt && o.d.n !== 0 && Math.abs(o.d.n) <= 15 && Math.abs(o.x0) <= 12);
    assertEq(c1.mul(x0).add(b), c2.mul(x0).add(d));
    const L2 = lcm(c1.d, c2.d), k1 = c1.mul(L2).n, k2 = c2.mul(L2).n, d2 = d.n;
    return { q: M$(`${polyTx([[c1, 'x']], b)}=${polyTx([[c2, 'x']], d)}`), a: ansX(F(x0)),
      e: `【考え方】両辺に分母の最小公倍数 ${L2} をかけて，分母をはらう。\n両辺に ${L2} をかけると $${lin(k1, b * L2)}=${lin(k2, d2 * L2)}$\n移項すると $${lin(k1, 0)}${hhAx(k2)}=${d2 * L2}${sg(-b * L2)}$\n${hhDiv(k1 - k2, (d2 - b) * L2, x0)}\n【注意】数の項にも ${L2} をかけ忘れないようにする。` };
  } });

T({ id: 'hou_ratio', unit: 'hou', name: '比例式', level: 2, instr: SOLVE, grid: 2, sp: 14, pts: 4, kw: '比例式 比 内項 外項',
  gen(r) {
    const [a, b] = tryUntil(() => [r.int(1, 7), r.int(2, 8)], (p) => gcd(p[0], p[1]) === 1 && p[0] !== p[1]);
    const k = r.int(2, 6), t = r.int(1, 3);
    const idea = '【考え方】$a:b=c:d$ ならば $ad=bc$（外項の積＝内項の積）を使う。';
    if (t === 1) return { q: M$(`${a}:${b}=x:${b * k}`), a: ansX(F(a * k)),
      e: `${idea}\n$${a}\\times ${b * k}=${b}x$\n$${b}x=${a * b * k}$\n両辺を ${b} でわって $x=${a * k}$` };
    if (t === 2) return { q: M$(`x:${b * k}=${a}:${b}`), a: ansX(F(a * k)),
      e: `${idea}\n$x\\times ${b}=${b * k}\\times ${a}$\n$${b}x=${a * b * k}$\n両辺を ${b} でわって $x=${a * k}$` };
    const q = r.nz(-4, 4), x0 = a * k - q;
    if (x0 <= 0) return this.gen(r);
    return { q: M$(`(x${sg(q)}):${b * k}=${a}:${b}`), a: ansX(F(x0)),
      e: `${idea}\n$(x${sg(q)})\\times ${b}=${b * k}\\times ${a}$\n$${b}(x${sg(q)})=${a * b * k}$\n両辺を ${b} でわって $x${sg(q)}=${a * k}$\n移項して $x=${a * k}${sg(-q)}=${x0}$` };
  } });

T({ id: 'hou_solution_check', unit: 'hou', name: '方程式の解を選ぶ', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, kw: '解 代入',
  gen(r) {
    const [a, c] = tryUntil(() => [r.nz(-5, 5), r.nz(-5, 5)], (p) => p[0] !== p[1]);
    const x0 = r.nz(-5, 5), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    const opts = [x0];
    while (opts.length < 4) { const v = x0 + r.nz(-4, 4); if (!opts.includes(v)) opts.push(v); }
    const sh = r.shuffle(opts), lb = ['ア', 'イ', 'ウ', 'エ'];
    return { q: `方程式 $${lin(a, b)}=${lin(c, d)}$ の解は，次のア〜エのうちどれですか。\n${sh.map((v, i) => `${lb[i]} $x=${v}$`).join('　　')}`, a: `${lb[sh.indexOf(x0)]}（$x=${x0}$）`,
      e: `【考え方】方程式を解いて，その解と同じものを選ぶ。\n移項すると $${lin(a, 0)}${hhAx(c)}=${d}${sg(-b)}$\n${a - c === 1 ? `$x=${x0}$` : `$${lin(a - c, 0)}=${d - b}$ より $x=${x0}$`}\n確かめ：$x=${x0}$ を代入すると，左辺 $=${a * x0 + b}$，右辺 $=${c * x0 + d}$ で等しい。\nよって ${lb[sh.indexOf(x0)]}` };
  } });

const SHOP = [['りんご', 'みかん', '個'], ['ケーキ', 'クッキー', '個'], ['ノート', 'えんぴつ', '冊と本'], ['おにぎり', 'パン', '個']];
T({ id: 'hou_word_price', unit: 'hou', name: '方程式の利用（代金と個数）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '文章題 代金 個数',
  gen(r) {
    const [n1, n2] = r.pick([['りんご', 'みかん'], ['ケーキ', 'クッキー'], ['ドーナツ', 'あめ'], ['おにぎり', 'パン']]);
    const p1 = tryUntil(() => r.pick([120, 150, 180, 200, 250]), () => true), p2 = tryUntil(() => r.pick([40, 50, 60, 80, 100]), (v) => v <= p1 - 40);
    const n = r.int(8, 15), x0 = r.int(2, n - 3), T0 = p1 * x0 + p2 * (n - x0);
    assertEq(p1 * x0 + p2 * (n - x0), T0);
    return { q: `1 個 ${p1} 円の${n1}と，1 個 ${p2} 円の${n2}を合わせて ${n} 個買ったところ，代金の合計は ${T0} 円でした。${n1}を $x$ 個買ったとして方程式をつくり，${n1}を何個買ったか求めなさい。`,
      a: `${x0} 個`,
      e: `【考え方】${n1}を $x$ 個とすると，${n2}は $(${n}-x)$ 個。代金の合計で式をつくる。\n$${p1}x+${p2}(${n}-x)=${T0}$\n$${p1}x+${p2 * n}-${p2}x=${T0}$\n$${p1 - p2}x=${T0 - p2 * n}$ より $x=${x0}$\n${n2}は $${n}-${x0}=${n - x0}$（個）で，個数は 0 以上の整数だから問題に合う。\nよって ${n1}は ${x0} 個` };
  } });

T({ id: 'hou_word_distribute', unit: 'hou', name: '方程式の利用（過不足）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '文章題 過不足 配る',
  gen(r) {
    const [item, unit] = r.pick([['あめ', '個'], ['色紙', '枚'], ['えんぴつ', '本']]);
    const q0 = r.int(3, 6), p0 = q0 + r.int(1, 3), x0 = r.int(6, 20), s0 = r.int(2, 9);
    const e0 = (p0 - q0) * x0 - s0;
    if (e0 <= 0 || e0 > 20) return this.gen(r);
    const total = p0 * x0 - s0;
    assertEq(p0 * x0 - s0, q0 * x0 + e0);
    return { q: `子どもたちに${item}を配ります。1 人に ${p0} ${unit}ずつ配ると ${s0} ${unit}足りなくなり，1 人に ${q0} ${unit}ずつ配ると ${e0} ${unit}余ります。子どもの人数を $x$ 人として方程式をつくり，子どもの人数と${item}の数を求めなさい。`,
      a: `子ども ${x0} 人，${item} ${total} ${unit}`, aw: 70,
      e: `【考え方】子どもの人数を $x$ 人とし，配る${item}の全部の数が 2 通りの配り方で等しいことを使う。\n${p0} ${unit}ずつ配ると ${s0} ${unit}足りないから，${item}は $(${p0}x-${s0})$ ${unit}\n${q0} ${unit}ずつ配ると ${e0} ${unit}余るから，${item}は $(${q0}x+${e0})$ ${unit}\n$${p0}x-${s0}=${q0}x+${e0}$\n$${lin(p0 - q0, 0)}=${s0 + e0}$` + (p0 - q0 === 1 ? '' : ` より $x=${x0}$`) + `\n${item}の数は $${p0}\\times ${x0}-${s0}=${total}$（${unit}）で，人数は正の整数だから問題に合う。\nよって 子ども ${x0} 人，${item} ${total} ${unit}` };
  } });

T({ id: 'hou_word_int', unit: 'hou', name: '方程式の利用（整数の問題）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 5, kw: '文章題 連続する整数',
  gen(r) {
    const t = r.int(1, 3), x0 = r.int(3, 30);
    if (t === 1) { const S = 3 * x0 + 3; return { q: `連続する 3 つの整数の和が ${S} です。3 つの整数のうち最も小さい整数を $x$ として方程式をつくり，3 つの整数を求めなさい。`, a: `${x0}，${x0 + 1}，${x0 + 2}`, aw: 60,
      e: `【考え方】最も小さい整数を $x$ とすると，あとの 2 つは $x+1$，$x+2$ と表せる。\n$x+(x+1)+(x+2)=${S}$\n$3x+3=${S}$\n$3x=${S - 3}$ より $x=${x0}$\nよって 3 つの整数は ${x0}，${x0 + 1}，${x0 + 2}` }; }
    if (t === 2) { const e0 = x0 * 2, S = 3 * e0 + 6; return { q: `連続する 3 つの偶数の和が ${S} です。3 つの偶数のうち最も小さい偶数を $x$ として方程式をつくり，3 つの偶数を求めなさい。`, a: `${e0}，${e0 + 2}，${e0 + 4}`, aw: 60,
      e: `【考え方】最も小さい偶数を $x$ とすると，あとの 2 つは $x+2$，$x+4$ と表せる。\n$x+(x+2)+(x+4)=${S}$\n$3x+6=${S}$\n$3x=${S - 6}$ より $x=${e0}$\n${e0} は偶数だから問題に合う。\nよって 3 つの偶数は ${e0}，${e0 + 2}，${e0 + 4}` }; }
    const k = r.int(2, 5), l = k + r.int(1, 3), n = r.int(1, 9);
    const y0 = r.int(3, 12), mm = (l - k) * y0 - n;
    if (mm <= 0 || mm > 30) return this.gen(r);
    assertEq(k * y0 + mm, l * y0 - n);
    return { q: `ある数 $x$ の ${k} 倍に ${mm} を加えた数は，$x$ の ${l} 倍から ${n} をひいた数に等しくなります。ある数を求めなさい。`, a: `${y0}`,
      e: `【考え方】ある数を $x$ とおいて，「等しい」関係を式に表す。\n$${k}x+${mm}=${l}x-${n}$\n移項すると $${lin(k, 0)}${hhAx(l)}=${-n}${sg(-mm)}$\n${hhDiv(k - l, -n - mm, y0)}\nよって ${y0}` };
  } });

T({ id: 'hou_word_age', unit: 'hou', name: '方程式の利用（年齢）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 22, pts: 6, kw: '文章題 年齢 何年後',
  gen(r) {
    /* 年齢の差 m-c=(k-1)(c+x0) は 24〜40，母は x0 年後も 60 歳以下 */
    const { c, k, x0, m } = tryUntil(() => {
      const c = r.int(3, 15), k = r.pick([2, 3, 3, 4]), x0 = r.int(2, 20);
      return { c, k, x0, m: k * (c + x0) - x0 };
    }, (o) => o.m - o.c >= 24 && o.m - o.c <= 40 && o.m + o.x0 <= 60, 5000);
    assertEq(m + x0, k * (c + x0));
    if (m - c < 24 || m - c > 40 || m + x0 > 60 || c < 1) throw new Error('検算NG age');
    return { q: `現在，母は ${m} 歳，子は ${c} 歳です。母の年齢が子の年齢の ${k} 倍になるのは，今から何年後ですか。`,
      a: `${x0} 年後`,
      e: `【考え方】$x$ 年後の母と子の年齢を式に表し，母の年齢が子の ${k} 倍になる式をつくる。\n$x$ 年後，母は $(${m}+x)$ 歳，子は $(${c}+x)$ 歳\n$${m}+x=${k}(${c}+x)$\n$${m}+x=${k * c}+${k}x$\n移項すると $x-${k}x=${k * c}-${m}$\n${hhDiv(1 - k, k * c - m, x0)}\n${x0} 年後，母は ${m + x0} 歳，子は ${c + x0} 歳で問題に合う。\nよって ${x0} 年後` };
  } });

T({ id: 'hou_word_rect', unit: 'hou', name: '方程式の利用（長方形の周）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 22, pts: 5, kw: '文章題 長方形 周の長さ',
  gen(r) {
    const d = r.int(2, 9), x0 = r.int(d + 2, d + 12), P = 2 * (x0 + x0 - d);
    assertEq(2 * (x0 + (x0 - d)), P);
    return { q: `縦の長さが横の長さより ${d} cm 短い長方形があります。この長方形の周の長さが ${P} cm のとき，横の長さを求めなさい。`, a: `${x0} cm`,
      e: `【考え方】長方形の周の長さ＝(縦＋横)×2 を使って式をつくる。\n横の長さを $x$ cm とすると，縦の長さは $(x-${d})$ cm\n$2\\{x+(x-${d})\\}=${P}$\n両辺を 2 でわって $x+(x-${d})=${P / 2}$\n$2x-${d}=${P / 2}$ より $2x=${P / 2 + d}$，$x=${x0}$\n縦の長さは $${x0}-${d}=${x0 - d}$（cm）で，正の数だから問題に合う。\nよって 横の長さは ${x0} cm` };
  } });

T({ id: 'hou_word_speed', unit: 'hou', name: '方程式の利用（速さ）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 速さ 追いつく 出会う',
  gen(r) {
    if (r.chance(0.5)) {
      const cands = [];
      for (const a of [60, 70, 80, 90, 100]) for (const b of [150, 180, 200, 210, 240, 250, 300]) for (let x0 = 3; x0 <= 15; x0++) { const t = ((b - a) * x0) / a; if (Number.isInteger(t) && t >= 3 && t <= 15) cands.push([a, b, x0, t]); }
      const [a, b, x0, t] = r.pick(cands);
      assertEq(a * (x0 + t), b * x0);
      return { q: `弟が家を出発して，分速 ${a} m で歩いて行きました。その ${t} 分後に，兄が同じ道を分速 ${b} m の自転車で追いかけました。兄が出発してから何分後に弟に追いつきますか。`, a: `${x0} 分後`,
      e: `【考え方】追いつくとき，弟が歩いた道のりと兄が進んだ道のりが等しい。\n兄が出発して $x$ 分後に追いつくとすると，弟は ${t} 分先に出発しているから，歩いた時間は $(x+${t})$ 分\n道のりが等しいから $${a}(x+${t})=${b}x$\n$${a}x+${a * t}=${b}x$\n$${b - a}x=${a * t}$ より $x=${x0}$\n$x>0$ だから問題に合う。よって ${x0} 分後` };
    }
    const a = r.pick([50, 60, 70, 80]), b = r.pick([60, 70, 90, 100]), x0 = r.int(5, 20), L = (a + b) * x0;
    return { q: `${L} m はなれた A 地点と B 地点があります。太郎さんは A 地点から B 地点へ分速 ${a} m で，花子さんは B 地点から A 地点へ分速 ${b} m で，同時に出発しました。2 人が出会うのは，出発してから何分後ですか。`, a: `${x0} 分後`,
      e: `【考え方】出会うとき，2 人が進んだ道のりの和が A 地点と B 地点の間の道のりに等しい。\n$x$ 分後に出会うとすると，道のり＝速さ×時間 より，太郎さんは $${a}x$ m，花子さんは $${b}x$ m 進む。\n$${a}x+${b}x=${L}$\n$${a + b}x=${L}$ より $x=${x0}$\n$x>0$ だから問題に合う。よって ${x0} 分後` };
  } });

T({ id: 'hou_word_percent', unit: 'hou', name: '方程式の利用（原価・定価・利益）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 割合 原価 定価 利益 割引',
  gen(r) {
    const p = r.pick([2, 3, 4, 5]), q = r.pick([1, 2, 3]);
    const k = (10 + p) * (10 - q) - 100;
    if (k <= 0) return this.gen(r);
    const x0 = r.pick([500, 600, 800, 1000, 1200, 1500, 2000]), profit = (x0 * k) / 100;
    if (!Number.isInteger(profit)) return this.gen(r);
    return { q: `ある品物に，原価の ${p} 割の利益を見込んで定価をつけました。この品物を定価の ${q} 割引きで売ったところ，利益は ${profit} 円になりました。この品物の原価を求めなさい。`,
      a: `${x0} 円`,
      e: `【考え方】定価＝原価×(1＋利益の割合)，売り値＝定価×(1－割引の割合)，利益＝売り値－原価 を使う。\n原価を $x$ 円とすると，定価は $${(10 + p) / 10}x$ 円，売り値は $${(10 + p) / 10}x\\times ${(10 - q) / 10}=${(100 + k) / 100}x$ 円\n$${(100 + k) / 100}x-x=${profit}$\n$${k / 100}x=${profit}$\n両辺に 100 をかけて $${k}x=${profit * 100}$\n両辺を ${k} でわって $x=${x0}$\n原価は正の数だから問題に合う。よって ${x0} 円` };
  } });

T({ id: 'hou_find_const', unit: 'hou', name: '解から文字の値を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '解 代入 文字の値 入試',
  gen(r) {
    const c = r.nz(-4, 4), a = tryUntil(() => r.nz(-6, 6), (v) => v !== c), x0 = r.nz(-6, 6), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    if (Math.abs(d) > 30) return this.gen(r);
    assertEq(a * x0 + b, c * x0 + d);
    if (r.chance(0.5)) return { q: `$x=${x0}$ が方程式 $ax${sg(b)}=${lin(c, d)}$ の解であるとき，$a$ の値を求めなさい。`, a: `$a=${a}$`,
      e: `【考え方】$x=${x0}$ が解だから，方程式の $x$ に ${x0} を代入すると等式が成り立つ。\n$a\\times ${txp(F(x0))}${sg(b)}=${c}\\times ${txp(F(x0))}${sg(d)}$\n右辺を計算して $${polyTx([[x0, 'a']], b)}=${c * x0 + d}$\n$${polyTx([[x0, 'a']])}=${c * x0 + d - b}$` + (x0 === 1 ? '' : `\n両辺を ${x0} でわって $a=${a}$`) };
    // 定数項が a の形
    const a2 = r.nz(-5, 5), c2 = tryUntil(() => r.nz(-5, 5), (v) => v !== a2), x1 = r.nz(-6, 6), d2 = r.nz(-9, 9), aa = c2 * x1 + d2 - a2 * x1;
    assertEq(a2 * x1 + aa, c2 * x1 + d2);
    return { q: `$x=${x1}$ が方程式 $${lin(a2, 0)}+a=${lin(c2, d2)}$ の解であるとき，$a$ の値を求めなさい。`, a: `$a=${aa}$`,
      e: `【考え方】$x=${x1}$ が解だから，方程式の $x$ に ${x1} を代入すると等式が成り立つ。\n$${a2}\\times ${txp(F(x1))}+a=${c2}\\times ${txp(F(x1))}${sg(d2)}$\n計算して $${a2 * x1}+a=${c2 * x1 + d2}$\n$a=${c2 * x1 + d2}-${txp(F(a2 * x1))}=${aa}$` };
  } });

