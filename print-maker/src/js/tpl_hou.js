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
      return { q: M$(`\\frac{${lin(o.a, o.b)}}{${o.p}}=\\frac{${lin(o.c, o.d)}}{${o.q}}`), a: ansX(F(o.x0)) };
    }
    const { c1, c2, x0, b, d } = tryUntil(() => {
      const c1 = F(r.nz(-5, 5), r.pick([2, 3, 4, 5])), c2 = F(r.nz(-5, 5), r.pick([2, 3, 4, 5]));
      const x0 = lcm(c1.d, c2.d) * r.nz(-2, 2), b = r.nz(-6, 6);
      const d = c1.mul(x0).sub(c2.mul(x0)).add(b);
      return { c1, c2, x0, b, d };
    }, (o) => o.c1.d !== 1 && o.c2.cmp(o.c1) !== 0 && o.d.isInt && o.d.n !== 0 && Math.abs(o.d.n) <= 15 && Math.abs(o.x0) <= 12);
    assertEq(c1.mul(x0).add(b), c2.mul(x0).add(d));
    return { q: M$(`${polyTx([[c1, 'x']], b)}=${polyTx([[c2, 'x']], d)}`), a: ansX(F(x0)) };
  } });

T({ id: 'hou_ratio', unit: 'hou', name: '比例式', level: 2, instr: SOLVE, grid: 2, sp: 14, pts: 4, kw: '比例式 比 内項 外項',
  gen(r) {
    const [a, b] = tryUntil(() => [r.int(1, 7), r.int(2, 8)], (p) => gcd(p[0], p[1]) === 1 && p[0] !== p[1]);
    const k = r.int(2, 6), t = r.int(1, 3);
    if (t === 1) return { q: M$(`${a}:${b}=x:${b * k}`), a: ansX(F(a * k)) };
    if (t === 2) return { q: M$(`x:${b * k}=${a}:${b}`), a: ansX(F(a * k)) };
    const q = r.nz(-4, 4), x0 = a * k - q;
    if (x0 <= 0) return this.gen(r);
    return { q: M$(`(x${sg(q)}):${b * k}=${a}:${b}`), a: ansX(F(x0)) };
  } });

T({ id: 'hou_solution_check', unit: 'hou', name: '方程式の解を選ぶ', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, kw: '解 代入',
  gen(r) {
    const [a, c] = tryUntil(() => [r.nz(-5, 5), r.nz(-5, 5)], (p) => p[0] !== p[1]);
    const x0 = r.nz(-5, 5), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    const opts = [x0];
    while (opts.length < 4) { const v = x0 + r.nz(-4, 4); if (!opts.includes(v)) opts.push(v); }
    const sh = r.shuffle(opts), lb = ['ア', 'イ', 'ウ', 'エ'];
    return { q: `方程式 $${lin(a, b)}=${lin(c, d)}$ の解は，次のア〜エのうちどれですか。\n${sh.map((v, i) => `${lb[i]} $x=${v}$`).join('　　')}`, a: `${lb[sh.indexOf(x0)]}（$x=${x0}$）` };
  } });

const SHOP = [['りんご', 'みかん', '個'], ['ケーキ', 'クッキー', '個'], ['ノート', 'えんぴつ', '冊と本'], ['おにぎり', 'パン', '個']];
T({ id: 'hou_word_price', unit: 'hou', name: '方程式の利用（代金と個数）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '文章題 代金 個数',
  gen(r) {
    const [n1, n2] = r.pick([['りんご', 'みかん'], ['ケーキ', 'クッキー'], ['ドーナツ', 'あめ'], ['おにぎり', 'パン']]);
    const p1 = tryUntil(() => r.pick([120, 150, 180, 200, 250]), () => true), p2 = tryUntil(() => r.pick([40, 50, 60, 80, 100]), (v) => v <= p1 - 40);
    const n = r.int(8, 15), x0 = r.int(2, n - 3), T0 = p1 * x0 + p2 * (n - x0);
    assertEq(p1 * x0 + p2 * (n - x0), T0);
    return { q: `1 個 ${p1} 円の${n1}と，1 個 ${p2} 円の${n2}を合わせて ${n} 個買ったところ，代金の合計は ${T0} 円でした。${n1}を $x$ 個買ったとして方程式をつくり，${n1}を何個買ったか求めなさい。`,
      a: `${n1}を $x$ 個買ったとすると，${n2}は $(${n}-x)$ 個だから，$${p1}x+${p2}(${n}-x)=${T0}$。これを解いて $x=${x0}$。${n2}は ${n - x0} 個となり，この解は問題に合っている。答え ${x0} 個` };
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
      a: `子どもの人数を $x$ 人とすると，$${p0}x-${s0}=${q0}x+${e0}$。これを解いて $x=${x0}$。${item}の数は $${p0}\\times ${x0}-${s0}=${total}$（${unit}）で，この解は問題に合っている。答え 子ども ${x0} 人，${item} ${total} ${unit}`, aw: 70 };
  } });

T({ id: 'hou_word_int', unit: 'hou', name: '方程式の利用（整数の問題）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 5, kw: '文章題 連続する整数',
  gen(r) {
    const t = r.int(1, 3), x0 = r.int(3, 30);
    if (t === 1) { const S = 3 * x0 + 3; return { q: `連続する 3 つの整数の和が ${S} です。3 つの整数のうち最も小さい整数を $x$ として方程式をつくり，3 つの整数を求めなさい。`, a: `最も小さい整数を $x$ とすると，$x+(x+1)+(x+2)=${S}$。これを解いて $x=${x0}$。3 つの整数は ${x0}，${x0 + 1}，${x0 + 2} で，この解は問題に合っている。答え ${x0}，${x0 + 1}，${x0 + 2}`, aw: 60 }; }
    if (t === 2) { const e0 = x0 * 2, S = 3 * e0 + 6; return { q: `連続する 3 つの偶数の和が ${S} です。3 つの偶数のうち最も小さい偶数を $x$ として方程式をつくり，3 つの偶数を求めなさい。`, a: `最も小さい偶数を $x$ とすると，$x+(x+2)+(x+4)=${S}$。これを解いて $x=${e0}$。${e0} は偶数だから，この解は問題に合っている。答え ${e0}，${e0 + 2}，${e0 + 4}`, aw: 60 }; }
    const k = r.int(2, 5), l = k + r.int(1, 3), n = r.int(1, 9);
    const y0 = r.int(3, 12), mm = (l - k) * y0 - n;
    if (mm <= 0 || mm > 30) return this.gen(r);
    assertEq(k * y0 + mm, l * y0 - n);
    return { q: `ある数 $x$ の ${k} 倍に ${mm} を加えた数は，$x$ の ${l} 倍から ${n} をひいた数に等しくなります。ある数を求めなさい。`, a: `ある数を $x$ とすると，$${k}x+${mm}=${l}x-${n}$。これを解いて $x=${y0}$。この解は問題に合っている。答え ${y0}` };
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
      a: `今から $x$ 年後に母の年齢が子の年齢の ${k} 倍になるとすると，$${m}+x=${k}(${c}+x)$。これを解いて $x=${x0}$。${x0} 年後，母は ${m + x0} 歳，子は ${c + x0} 歳で，この解は問題に合っている。答え ${x0} 年後` };
  } });

T({ id: 'hou_word_rect', unit: 'hou', name: '方程式の利用（長方形の周）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 22, pts: 5, kw: '文章題 長方形 周の長さ',
  gen(r) {
    const d = r.int(2, 9), x0 = r.int(d + 2, d + 12), P = 2 * (x0 + x0 - d);
    assertEq(2 * (x0 + (x0 - d)), P);
    return { q: `縦の長さが横の長さより ${d} cm 短い長方形があります。この長方形の周の長さが ${P} cm のとき，横の長さを求めなさい。`, a: `横の長さを $x$ cm とすると，縦の長さは $(x-${d})$ cm だから，$2\\{x+(x-${d})\\}=${P}$。これを解いて $x=${x0}$。縦の長さは ${x0 - d} cm となり，この解は問題に合っている。答え ${x0} cm` };
  } });

T({ id: 'hou_word_speed', unit: 'hou', name: '方程式の利用（速さ）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 速さ 追いつく 出会う',
  gen(r) {
    if (r.chance(0.5)) {
      const cands = [];
      for (const a of [60, 70, 80, 90, 100]) for (const b of [150, 180, 200, 210, 240, 250, 300]) for (let x0 = 3; x0 <= 15; x0++) { const t = ((b - a) * x0) / a; if (Number.isInteger(t) && t >= 3 && t <= 15) cands.push([a, b, x0, t]); }
      const [a, b, x0, t] = r.pick(cands);
      assertEq(a * (x0 + t), b * x0);
      return { q: `弟が家を出発して，分速 ${a} m で歩いて行きました。その ${t} 分後に，兄が同じ道を分速 ${b} m の自転車で追いかけました。兄が出発してから何分後に弟に追いつきますか。`, a: `兄が出発してから $x$ 分後に追いつくとすると，$${a}(x+${t})=${b}x$。これを解いて $x=${x0}$。この解は問題に合っている。答え ${x0} 分後` };
    }
    const a = r.pick([50, 60, 70, 80]), b = r.pick([60, 70, 90, 100]), x0 = r.int(5, 20), L = (a + b) * x0;
    return { q: `${L} m はなれた A 地点と B 地点があります。太郎さんは A 地点から B 地点へ分速 ${a} m で，花子さんは B 地点から A 地点へ分速 ${b} m で，同時に出発しました。2 人が出会うのは，出発してから何分後ですか。`, a: `出発してから $x$ 分後に出会うとすると，$${a}x+${b}x=${L}$。これを解いて $x=${x0}$。この解は問題に合っている。答え ${x0} 分後` };
  } });

T({ id: 'hou_word_percent', unit: 'hou', name: '方程式の利用（原価・定価・利益）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 割合 原価 定価 利益 割引',
  gen(r) {
    const p = r.pick([2, 3, 4, 5]), q = r.pick([1, 2, 3]);
    const k = (10 + p) * (10 - q) - 100;
    if (k <= 0) return this.gen(r);
    const x0 = r.pick([500, 600, 800, 1000, 1200, 1500, 2000]), profit = (x0 * k) / 100;
    if (!Number.isInteger(profit)) return this.gen(r);
    return { q: `ある品物に，原価の ${p} 割の利益を見込んで定価をつけました。この品物を定価の ${q} 割引きで売ったところ，利益は ${profit} 円になりました。この品物の原価を求めなさい。`,
      a: `原価を $x$ 円とすると，定価は $${(10 + p) / 10}x$ 円だから，$${(10 + p) / 10}x\\times ${(10 - q) / 10}-x=${profit}$。$${k / 100}x=${profit}$ より $x=${x0}$。この解は問題に合っている。答え ${x0} 円` };
  } });

T({ id: 'hou_find_const', unit: 'hou', name: '解から文字の値を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '解 代入 文字の値 入試',
  gen(r) {
    const c = r.nz(-4, 4), a = tryUntil(() => r.nz(-6, 6), (v) => v !== c), x0 = r.nz(-6, 6), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    if (Math.abs(d) > 30) return this.gen(r);
    assertEq(a * x0 + b, c * x0 + d);
    if (r.chance(0.5)) return { q: `$x=${x0}$ が方程式 $ax${sg(b)}=${lin(c, d)}$ の解であるとき，$a$ の値を求めなさい。`, a: `$a\\times ${txp(F(x0))}${sg(b)}=${c === 1 ? '' : c === -1 ? '-' : c + '\\times '}${txp(F(x0))}${sg(d)}$ より $a=${a}$` };
    // 定数項が a の形
    const a2 = r.nz(-5, 5), c2 = tryUntil(() => r.nz(-5, 5), (v) => v !== a2), x1 = r.nz(-6, 6), d2 = r.nz(-9, 9), aa = c2 * x1 + d2 - a2 * x1;
    assertEq(a2 * x1 + aa, c2 * x1 + d2);
    return { q: `$x=${x1}$ が方程式 $${lin(a2, 0)}+a=${lin(c2, d2)}$ の解であるとき，$a$ の値を求めなさい。`, a: `$a=${aa}$` };
  } });

