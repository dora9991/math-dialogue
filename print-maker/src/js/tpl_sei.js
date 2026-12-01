/* ================================================================
   正負の数
   ================================================================ */
'use strict';
const CALC = '次の計算をしなさい。';
const isPrime = (n) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
const tv = (v) => { const f = F(v); return (decStr(f) !== null && f.d !== 1) ? decStr(f) : tx(f); };

/* ---- 解説（e）用の道具 ---- */
/* 素因数分解 [[素数, 指数], …] とその TeX */
const seiFz = (n) => { const fs = []; let m = n; for (let p = 2; p <= m; p++) { let c = 0; while (m % p === 0) { m /= p; c++; } if (c) fs.push([p, c]); } return fs; };
const seiFzTx = (fs) => fs.map(([p, c]) => (c > 1 ? p + '^{' + c + '}' : String(p))).join('\\times ');
/* 符号つきの数を（ ）で書く：(+3)，(-3)。fmt は数の書き方（tx か decStr） */
const seiSg = (f, fmt) => { f = F(f); fmt = fmt || tx; return f.n < 0 ? '(-' + fmt(f.abs()) + ')' : '(+' + fmt(f) + ')'; };
/* 2 数 x，y（Fr）の和の計算の続き：同符号は 絶対値の和，異符号は 絶対値の差 に大きいほうの符号 */
const seiAddRest = (x, y, fmt) => {
  x = F(x); y = F(y); fmt = fmt || tx;
  const s = x.add(y), ax = x.abs(), ay = y.abs();
  if (s.n === 0) return '0';
  if ((x.n < 0) === (y.n < 0)) return (x.n < 0 ? '-' : '+') + '(' + fmt(ax) + '+' + fmt(ay) + ')=' + fmt(s);
  const big = ax.cmp(ay) > 0 ? ax : ay, small = ax.cmp(ay) > 0 ? ay : ax;
  return (s.n < 0 ? '-' : '+') + '(' + fmt(big) + '-' + fmt(small) + ')=' + fmt(s);
};
/* 式木を，かっこの中 → 累乗 → 乗除 → 加減 の順に 1 段階ずつ計算した TeX の列（もとの式は含まない） */
const seiTx = (e, lead) => {
  switch (e.k) {
    case 'n': return (e.v.n < 0 && !lead) ? '(' + tx(e.v) + ')' : tx(e.v);
    case 'g': { const inner = seiTx(e.e, true); return (e.plus && inner[0] !== '-') ? '(+' + inner + ')' : '(' + inner + ')'; }
    case 'ng': return '-' + seiTx(e.e, false);
    case 'p': { const b = e.b.k === 'n' && (e.b.v.n < 0 || e.b.v.d !== 1) ? '(' + tx(e.b.v) + ')' : seiTx(e.b, false); return b + '^{' + e.e + '}'; }
    case 'b': return seiTx(e.l, lead && (e.op === '+' || e.op === '-')) + ({ '+': '+', '-': '-', '*': '\\times ', '/': '\\div ' })[e.op] + seiTx(e.r, false);
  }
  return '';
};
const seiMap = (e, f) => {
  let t = e;
  if (e.k === 'g') t = { k: 'g', e: seiMap(e.e, f), plus: e.plus };
  else if (e.k === 'ng') t = Ng(seiMap(e.e, f));
  else if (e.k === 'p') t = Pw(seiMap(e.b, f), e.e);
  else if (e.k === 'b') t = Bo(e.op, seiMap(e.l, f), seiMap(e.r, f));
  return f(t) || t;
};
const seiSteps = (e0) => {
  const num = (t) => t.k === 'n';
  const st = [
    (t) => (t.k === 'g' ? (t.e.k === 'n' ? t.e : N(evalE(t))) : null),
    (t) => (t.k === 'p' && num(t.b) ? N(evalE(t)) : (t.k === 'ng' && num(t.e) ? N(evalE(t)) : null)),
    (t) => (t.k === 'b' && (t.op === '*' || t.op === '/') && num(t.l) && num(t.r) ? N(evalE(t)) : null),
    (t) => (t.k === 'b' && (t.op === '+' || t.op === '-') && num(t.l) && num(t.r) ? N(evalE(t)) : null),
  ];
  let cur = e0; const out = [];
  st.forEach((f) => { cur = seiMap(cur, f); out.push(seiTx(cur, true)); });
  const res = []; let prev = null;
  out.forEach((s, i) => { if (i === 0 && s === seiTx(e0, true)) { prev = s; return; } if (s !== prev) res.push(s); prev = s; });
  return res;
};
/* 式木の解説行：[$もとの式=1 段目$, $=2 段目$, …] */
const seiLines = (e0) => { const s = seiSteps(e0); return s.map((z, i) => '$' + (i === 0 ? txE(e0) : '') + '=' + z + '$').join('\n'); };

T({ id: 'sei_meaning', unit: 'sei', name: '正負の数で表す', level: 1, instr: '次の問いに答えなさい。', sp: 8, pts: 2, kw: '符号 反対の性質 意味',
  gen(r) {
    const a = r.int(2, 9), b = r.int(2, 9) + 10 * r.int(0, 1);
    const sc = r.pick([
      [`東へ ${a} km 進むことを $+${a}$ km と表すとき，西へ ${b} km 進むことを，正の符号・負の符号を使って表しなさい。`, `$-${b}$ km`, `東へ進むことを正の数で表すから，反対の向きの西へ進むことは負の数で表す。\nよって $-${b}$ km`],
      [`${a}00 円の収入を $+${a}00$ 円と表すとき，${b}00 円の支出はどのように表せますか。`, `$-${b}00$ 円`, `収入を正の数で表すから，反対の支出は負の数で表す。\nよって $-${b}00$ 円`],
      [`気温が ${a}℃ 上がることを $+${a}$℃ と表すとき，${b}℃ 下がることはどのように表せますか。`, `$-${b}$℃`, `上がることを正の数で表すから，反対の下がることは負の数で表す。\nよって $-${b}$℃`],
      [`地上 ${a} m を $+${a}$ m と表すとき，地下 ${b} m はどのように表せますか。`, `$-${b}$ m`, `地上を正の数で表すから，反対の地下は負の数で表す。\nよって $-${b}$ m`],
      [`ある品物が ${a} 個増えることを $+${a}$ 個と表すとき，${b} 個減ることはどのように表せますか。`, `$-${b}$ 個`, `増えることを正の数で表すから，反対の減ることは負の数で表す。\nよって $-${b}$ 個`],
      [`「$-${b}$ 円の収入」とは，どんなことを表していますか。`, `${b} 円の支出`, `負の符号は，正の数と反対の意味を表す。\n収入の反対は支出だから，$-${b}$ 円の収入は ${b} 円の支出を表す。`],
      [`「$-${a}$℃ 上がる」とは，どんなことを表していますか。`, `${a}℃ 下がる`, `負の符号は，正の数と反対の意味を表す。\n上がるの反対は下がるだから，$-${a}$℃ 上がるは ${a}℃ 下がることを表す。`],
    ]);
    return { q: sc[0], a: sc[1], e: `【考え方】正の数と負の数は，反対の性質をもつ量を表す。\n${sc[2]}` };
  } });

T({ id: 'sei_classify', unit: 'sei', name: '数の分類（自然数・整数）', level: 1, instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: '自然数 整数 負の数',
  gen(r) {
    const pool = [[-3, '-3'], [0, '0'], [2.5, '2.5'], [7, '7'], [-0.5, '-\\frac{1}{2}'], [12, '12'], [-8, '-8'], [0.75, '\\frac{3}{4}'], [0.6, '0.6'], [15, '15'], [-1.5, '-1.5'], [1, '1']];
    const cats = [['自然数', (v) => Number.isInteger(v) && v > 0], ['整数', (v) => Number.isInteger(v)], ['負の数', (v) => v < 0], ['整数でない数', (v) => !Number.isInteger(v)]];
    const [cn, cf] = r.pick(cats);
    const pk = tryUntil(() => r.sample(pool, 6), (l) => l.filter((x) => cf(x[0])).length >= 1 && l.filter((x) => !cf(x[0])).length >= 1);
    return { q: `次の数のうち，${cn}をすべて選びなさい。\n$${pk.map((x) => x[1]).join(',\\ ')}$`, a: pk.filter((x) => cf(x[0])).map((x) => M$(x[1])).join('，') };
  } });

T({ id: 'sei_numline_read', unit: 'sei', name: '数直線の点が表す数', level: 1, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 読み取り',
  gen(r) {
    const vals = r.sample([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 4);
    const nmz = ['A', 'B', 'C', 'D'];
    return { q: '右の数直線上の点 A，B，C，D が表す数を，それぞれ答えなさい。', a: nmz.map((n, i) => `${n}：$${vals[i]}$`).join('，'),
      fig: { t: 'numline', p: { min: -7, max: 7, pts: nmz.map((n, i) => ({ l: n, v: vals[i] })) } } };
  } });

T({ id: 'sei_numline_dec', unit: 'sei', name: '数直線（小数・半分の目盛り）', level: 2, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 小数',
  gen(r) {
    const halves = [-5.5, -4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5];
    const ints = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
    const vals = r.shuffle(r.sample(halves, 2).concat(r.sample(ints, 1)));
    const nmz = ['A', 'B', 'C'];
    return { q: '右の数直線上の点 A，B，C が表す数を，それぞれ答えなさい。', a: nmz.map((n, i) => `${n}：$${vals[i]}$`).join('，'),
      fig: { t: 'numline', p: { min: -6, max: 6, pts: nmz.map((n, i) => ({ l: n, v: vals[i] })) } } };
  } });

T({ id: 'sei_numline_plot', unit: 'sei', name: '数を数直線上に表す', level: 1, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 かく',
  gen(r) {
    const vals = r.shuffle(r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 2).concat(r.sample([-4.5, -2.5, -1.5, 0.5, 1.5, 3.5], 1)));
    const show = vals.map((v) => (v > 0 ? '+' : '') + v);
    return { q: `次の数を，右の数直線上に ● で表しなさい。\n$${show.join(',\\ ')}$`, a: '（図の赤い点）',
      fig: { t: 'numline', p: { min: -6, max: 6, pts: [], apts: vals.map((v) => ({ l: (v > 0 ? '+' : '') + v, v })) } } };
  } });

T({ id: 'sei_abs', unit: 'sei', name: '絶対値', level: 1, instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: '絶対値',
  gen(r) {
    const t = r.int(1, 3);
    if (t === 1) { const v = r.sign() * r.int(2, 15); return { q: `$${v}$ の絶対値を答えなさい。`, a: `$${Math.abs(v)}$` }; }
    if (t === 2) { const f = F(r.sign() * r.int(1, 5), r.pick([2, 3, 4, 5, 7])); return { q: `$${tx(f)}$ の絶対値を答えなさい。`, a: `$${tx(f.abs())}$` }; }
    const k = r.int(2, 12);
    return { q: `絶対値が $${k}$ である数をすべて答えなさい。`, a: `$-${k}$，$${k}$` };
  } });

T({ id: 'sei_abs_count', unit: 'sei', name: '絶対値と整数の個数', level: 2, instr: '次の問いに答えなさい。', sp: 8, pts: 4, kw: '絶対値 整数 個数 不等号',
  gen(r) {
    const t = r.int(1, 3);
    if (t === 1) { const k = r.int(3, 9); return { q: `絶対値が $${k}$ より小さい整数は，全部で何個ありますか。`, a: `$${2 * k - 1}$ 個` }; }
    if (t === 2) { const k = r.int(2, 8); return { q: `絶対値が $${k}$ 以下の整数は，全部で何個ありますか。`, a: `$${2 * k + 1}$ 個` }; }
    const a = r.int(2, 7), b = r.int(2, 7);
    return { q: `$-${a}$ より大きく $${b}$ より小さい整数は，全部で何個ありますか。`, a: `$${a + b - 1}$ 個` };
  } });

T({ id: 'sei_compare', unit: 'sei', name: '数の大小（不等号）', level: 1, instr: '□にあてはまる不等号を書き入れなさい。', grid: 2, sp: 6, pts: 3, kw: '大小 不等号',
  gen(r) {
    const type = r.pick(['int', 'dec', 'frac']);
    let x, y;
    if (type === 'int') { do { x = F(r.int(-9, 9)); y = F(r.int(-9, 9)); } while (x.eq(y) || (x.n >= 0 && y.n >= 0)); }
    else if (type === 'dec') { do { x = F(r.int(-30, 30), 10); y = F(r.int(-30, 30), 10); } while (x.eq(y) || (x.n >= 0 && y.n >= 0)); }
    else { do { x = F(r.nz(-5, 5), r.pick([2, 3, 4, 5, 6])); y = F(r.nz(-5, 5), r.pick([2, 3, 4, 5, 6])); } while (x.eq(y) || (x.n >= 0 && y.n >= 0)); }
    const sh = (v) => (type === 'dec' ? decStr(v) : tx(v));
    const s1 = sh(x), s2 = sh(y);
    return { q: `$${s1}\\ \\qbox\\ ${s2}$`, a: `$${s1}${x.cmp(y) > 0 ? '>' : '<'}${s2}$` };
  } });

T({ id: 'sei_order', unit: 'sei', name: '数を小さい順に並べる', level: 2, instr: '次の数を，小さいほうから順に，不等号を使って並べなさい。', sp: 8, pts: 4, kw: '大小 並べる 不等号',
  gen(r) {
    const pool = [];
    for (const v of [-3, -2, -1, 0, 1, 2]) pool.push({ v: F(v), s: String(v) });
    for (const v of [-1.5, -0.7, -0.3, 0.4, 0.8, 1.2, -2.4]) pool.push({ v: F(Math.round(v * 10), 10), s: String(v) });
    for (const [n, d] of [[-1, 2], [1, 3], [-2, 3], [3, 4], [-3, 2], [2, 5], [-1, 4]]) pool.push({ v: F(n, d), s: tx(F(n, d)) });
    const pk = tryUntil(() => r.sample(pool, 4), (l) => { const vs = l.map((x) => x.v); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (vs[i].eq(vs[j])) return false; return true; });
    const sorted = pk.slice().sort((p, q) => p.v.cmp(q.v));
    return { q: `$${pk.map((x) => x.s).join(',\\ ')}$`, a: `$${sorted.map((x) => x.s).join('<')}$` };
  } });

T({ id: 'sei_add', unit: 'sei', name: '加法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: '足し算 加法',
  gen(r) {
    const a = r.nz(-15, 15), b = r.nz(-15, 15);
    const e = Bo('+', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_sub', unit: 'sei', name: '減法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: '引き算 減法',
  gen(r) {
    const a = r.nz(-15, 15), b = r.nz(-15, 15);
    const e = Bo('-', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_addsub', unit: 'sei', name: '加減の混じった計算', level: 2, instr: CALC, grid: 2, sp: 16, pts: 4, rep: 2, kw: '加減 項',
  gen(r) {
    const style = r.pick(['plain', 'paren']);
    const t = [r.nz(-12, 12), r.nz(-12, 12), r.nz(-12, 12), r.nz(-12, 12)];
    let s = '', val = 0;
    if (style === 'plain') {
      t.forEach((v, i) => { val += v; s += i === 0 ? String(v) : (v < 0 ? '-' + Math.abs(v) : '+' + v); });
    } else {
      s = txs(F(t[0])); val = t[0];
      for (let i = 1; i < 4; i++) { const op = r.pick(['+', '-']); s += op + txs(F(t[i])); val += op === '+' ? t[i] : -t[i]; }
    }
    return { q: M$(s), a: M$(String(val)) };
  } });

T({ id: 'sei_mul', unit: 'sei', name: '乗法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: 'かけ算 乗法',
  gen(r) {
    const a = r.sign() * r.int(2, 9), b = r.sign() * r.int(2, 9);
    const e = Bo('*', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_mul3', unit: 'sei', name: '3つの数の乗法', level: 2, instr: CALC, grid: 2, sp: 14, pts: 3, kw: 'かけ算 符号',
  gen(r) {
    const a = r.sign() * r.int(2, 5), b = r.sign() * r.int(2, 5), c = r.sign() * r.int(2, 5);
    const e = Bo('*', Bo('*', Lp(a), Lp(b)), Lp(c));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_div', unit: 'sei', name: '除法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 2, kw: 'わり算 除法',
  gen(r) {
    const b = r.nz(-9, 9), q = r.nz(-9, 9);
    if (Math.abs(b) === 1) return this.gen(r);
    const e = Bo('/', Sg(b * q), Sg(b));
    return { q: M$(txE(e)), a: M$(String(q)) };
  } });

T({ id: 'sei_frac_addsub', unit: 'sei', name: '分数の加減', level: 2, instr: CALC, grid: 2, sp: 18, pts: 4, rep: 2, kw: '分数 通分',
  gen(r) {
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    const mk = () => { const d = r.pick(dens); let k; do { k = r.int(1, d - 1); } while (gcd(k, d) !== 1); return F(r.sign() * k, d); };
    const [x, y] = tryUntil(() => [mk(), mk()], (p) => lcm(p[0].d, p[1].d) <= 36 && p[0].d !== 1);
    const op = r.pick(['+', '-']);
    const e = r.chance(0.5) ? Bo(op, Sg(x), Sg(y)) : Bo(op, N(x), y.n < 0 ? Gp(N(y)) : N(y));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_frac_muldiv', unit: 'sei', name: '分数の乗除', level: 2, instr: CALC, grid: 2, sp: 18, pts: 4, rep: 2, kw: '分数 約分',
  gen(r) {
    const mk = () => F(r.nz(-8, 8), r.pick([2, 3, 4, 5, 6, 8, 9]));
    const op = r.pick(['*', '/']);
    const [x, y] = tryUntil(() => [mk(), mk()], (p) => { const v = op === '*' ? p[0].mul(p[1]) : p[0].div(p[1]); return Math.abs(v.n) <= 24 && v.d <= 12 && p[0].d !== 1 && p[1].d !== 1; });
    const e = Bo(op, Lp(x), Lp(y));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_decimal', unit: 'sei', name: '小数の計算', level: 2, instr: CALC, grid: 2, sp: 16, pts: 4, kw: '小数',
  gen(r) {
    const t = r.int(1, 3);
    let e;
    if (t === 1) { e = Bo(r.pick(['+', '-']), Sg(F(r.nz(-49, 49), 10)), Sg(F(r.nz(-49, 49), 10))); }
    else if (t === 2) { e = Bo('*', Sg(F(r.nz(-9, 9), 10)), Sg(F(r.nz(-9, 9), 10))); }
    else { const b = F(r.nz(-9, 9), 10); if (Math.abs(b.n) === 1) return this.gen(r); const q = r.nz(-9, 9); e = Bo('/', Sg(b.mul(q)), Sg(b)); }
    const v = evalE(e);
    return { q: M$(txE(e, true)), a: M$(decStr(v)) };
  } });

T({ id: 'sei_power', unit: 'sei', name: '累乗', level: 1, instr: CALC, grid: 2, sp: 12, pts: 3, kw: '累乗 2乗 3乗',
  gen(r) {
    const t = r.int(1, 4);
    let e;
    if (t === 1) e = Pw(Gp(N(-r.int(2, 9))), 2);
    else if (t === 2) e = Pw(Gp(N(-r.int(2, 4))), 3);
    else if (t === 3) e = Pw(N(r.int(2, 9)), 2);
    else e = Pw(Gp(N(-1)), r.int(2, 9));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_power2', unit: 'sei', name: '累乗（符号に注意）', level: 2, instr: CALC, grid: 2, sp: 12, pts: 4, kw: '累乗 符号 -2の2乗',
  gen(r) {
    const t = r.int(1, 4);
    let e;
    if (t === 1) e = Ng(Pw(N(r.int(2, 9)), 2));
    else if (t === 2) e = Ng(Pw(Gp(N(-r.int(2, 6))), 2));
    else if (t === 3) { const d = r.pick([2, 3, 4, 5]); e = Pw(Gp(N(-r.int(1, d - 1), d)), 2); if (gcd(e.b.e.v.n, e.b.e.v.d) !== 1 || e.b.e.v.d === 1) return this.gen(r); }
    else e = Ng(Pw(N(r.int(2, 3)), 3 + r.int(0, 1)));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_mixed1', unit: 'sei', name: '四則の混じった計算', level: 2, instr: CALC, grid: 2, sp: 20, pts: 4, rep: 2, kw: '四則 混合 乗除 加減',
  gen(r) {
    const pat = r.int(1, 5);
    const v = () => r.pick([-1, 1]) * r.int(2, 9);
    const built = tryUntil(() => {
      let e;
      if (pat === 1) e = Bo('+', Lf(r.nz(-9, 9)), Bo('*', Lp(v()), Lp(v())));
      else if (pat === 2) { const d = v(), q = v(); e = Bo('-', Bo('*', Lf(r.nz(-9, 9)), Lp(v())), Bo('/', Lp(d * q), Lp(d))); }
      else if (pat === 3) { const b = v(), q = v(); e = Bo('+', Bo('/', Lf(b * q), Lp(b)), Bo('*', Lp(v()), Lp(v()))); }
      else if (pat === 4) e = Bo('-', Lf(r.nz(-9, 9)), Bo('*', Lp(v()), Gp(Bo('+', Lf(r.nz(-9, 9)), Lp(r.nz(-9, 9))))));
      else { const c = v(); e = Bo('+', Bo('/', Gp(Bo('-', Lf(r.nz(-9, 9)), Lp(r.nz(-9, 9)))), Lp(c)), Bo('*', Lp(v()), Lp(v()))); }
      return e;
    }, (e) => { if (!divsExact(e)) return false; const v2 = evalE(e); return v2.isInt && Math.abs(v2.n) <= 60; });
    return { q: M$(txE(built)), a: M$(tx(evalE(built))) };
  } });

T({ id: 'sei_mixed2', unit: 'sei', name: '累乗をふくむ四則計算', level: 3, instr: CALC, grid: 2, sp: 22, pts: 5, rep: 2, kw: '累乗 四則 かっこ 入試',
  gen(r) {
    const pat = r.int(1, 4);
    const sg = () => r.sign();
    const built = tryUntil(() => {
      let e;
      if (pat === 1) { const c = r.int(2, 6), d = r.pick([2, 4, 8]); e = Bo('-', Bo('*', Pw(Gp(N(sg() * r.int(2, 5))), 2), Lp(sg() * r.int(2, 6))), Bo('/', Pw(Gp(N(sg() * c)), 2), N(d))); }
      else if (pat === 2) e = Bo('+', Ng(Pw(N(r.int(2, 4)), 2)), Bo('*', Lp(sg() * r.int(2, 6)), Gp(Bo('-', N(r.int(1, 9)), Lp(r.int(1, 12))))));
      else if (pat === 3) { const g = r.int(2, 4); e = Bo('+', Bo('-', Lf(r.int(3, 9)), Bo('*', Pw(Gp(N(-r.int(2, 4))), 2), Lp(r.int(2, 5)))), Bo('/', Lp(r.int(2, 6) * g), Gp(N(-g)))); }
      else e = Bo('+', Bo('/', Pw(Gp(Bo('-', N(r.int(1, 5)), N(r.int(4, 9)))), 2), Lp(sg() * r.pick([2, 4, 8]))), Bo('*', Lp(sg() * r.int(2, 6)), Lp(sg() * r.int(2, 6))));
      return e;
    }, (e) => { if (!divsExact(e)) return false; const v2 = evalE(e); return v2.isInt && Math.abs(v2.n) <= 80; });
    return { q: M$(txE(built)), a: M$(tx(evalE(built))) };
  } });

T({ id: 'sei_distrib', unit: 'sei', name: '分配法則でくふうして計算', level: 2, instr: '次の計算を，くふうしてしなさい。', sp: 20, pts: 4, kw: '分配法則 くふう',
  gen(r) {
    const L = r.pick([12, 12, 24, 36, 18, 20]);
    const divs = [2, 3, 4, 5, 6, 8, 9, 10, 12, 18].filter((d) => L % d === 0);
    const mk = () => { const d = r.pick(divs); let k; do { k = r.int(1, d - 1); } while (gcd(k, d) !== 1); return F(k, d); };
    const f = [mk(), mk(), mk()];
    const o1 = r.pick(['+', '-']), o2 = r.pick(['+', '-']);
    const inner = Bo(o2, Bo(o1, N(f[0]), N(f[1])), N(f[2]));
    const mult = r.chance(0.5) ? -L : L;
    const e = Bo('*', Gp(inner), Lp(mult));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))) };
  } });

T({ id: 'sei_prime', unit: 'sei', name: '素因数分解', level: 2, instr: '次の数を素因数分解しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '素因数分解 素数',
  gen(r) {
    const primes = [2, 2, 2, 3, 3, 5, 7, 11, 13];
    const n = tryUntil(() => { const k = r.int(3, 5); let v = 1; for (let i = 0; i < k; i++) v *= r.pick(primes); return v; }, (v) => v >= 24 && v <= 400 && !isPrime(v));
    let m = n; const fs = [];
    for (let p = 2; p <= m; p++) { let c = 0; while (m % p === 0) { m /= p; c++; } if (c) fs.push([p, c]); }
    const ans = fs.map(([p, c]) => (c > 1 ? p + '^{' + c + '}' : String(p))).join('\\times ');
    return { q: M$(String(n)), a: M$(n + '=' + ans) };
  } });

T({ id: 'sei_prime_judge', unit: 'sei', name: '素数をえらぶ', level: 1, instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: '素数',
  gen(r) {
    const pool = [21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49, 51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 81, 83, 87, 89, 91, 93, 97];
    const pk = tryUntil(() => r.sample(pool, 6).sort((a, b) => a - b), (l) => { const c = l.filter(isPrime).length; return c >= 2 && c <= 4; });
    return { q: `次の数のうち，素数をすべて選びなさい。\n$${pk.join(',\\ ')}$`, a: pk.filter(isPrime).map((v) => M$(String(v))).join('，') };
  } });

T({ id: 'sei_prime_sq', unit: 'sei', name: '2乗になる最小の自然数（素因数分解の利用）', level: 3, instr: '次の問いに答えなさい。', sp: 20, pts: 6, kw: '素因数分解 平方数 入試 2乗',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
    const s = tryUntil(() => r.int(2, 8), (v) => m * v * v <= 600);
    const n = m * s * s;
    if (r.chance(0.5)) return { q: `$${n}$ にできるだけ小さい自然数をかけて，ある自然数の $2$ 乗にします。かける自然数を求めなさい。`, a: `$${m}$（$${n}\\times ${m}=${n * m}=${m * s}^{2}$）` };
    return { q: `$${n}$ をできるだけ小さい自然数でわって，ある自然数の $2$ 乗にします。わる自然数を求めなさい。`, a: `$${m}$（$${n}\\div ${m}=${s * s}=${s}^{2}$）` };
  } });

T({ id: 'sei_avg_base', unit: 'sei', name: '基準との差から平均を求める', level: 2, instr: '次の問いに答えなさい。', sp: 14, pts: 4, kw: '平均 基準 仮平均',
  gen(r) {
    const n = r.pick([4, 5, 6]);
    const sc = r.pick([['身長', 'cm', [150, 155, 160]], ['得点', '点', [60, 70, 50]], ['体重', 'kg', [40, 45, 50]]]);
    const base = r.pick(sc[2]);
    const d = tryUntil(() => { const a = []; for (let i = 0; i < n - 1; i++) a.push(r.nz(-9, 9)); const s = a.reduce((x, y) => x + y, 0); const last = -(s % n); const need = last === 0 ? n * r.pick([-1, 1]) : last; const arr = a.concat([need]); return arr; },
      (a) => a.every((v) => v !== 0 && Math.abs(v) <= 12) && a.reduce((x, y) => x + y, 0) % n === 0 && a.reduce((x, y) => x + y, 0) !== 0);
    const sum = d.reduce((x, y) => x + y, 0);
    const show = d.map((v) => (v > 0 ? '+' : '') + v).join(',\\ ');
    return { q: `${n}人の生徒の${sc[0]}を，${base}${sc[1]}を基準として，基準との差を正の数・負の数で表すと，次のようになりました。${n}人の${sc[0]}の平均は何${sc[1]}ですか。\n$${show}$`,
      a: `$${base}+(${sum})\\div ${n}=${base + sum / n}$ （${sc[1]}）` };
  } });

T({ id: 'sei_max_product', unit: 'sei', name: '積の最大・最小', level: 3, instr: '次の問いに答えなさい。', sp: 18, pts: 6, kw: '積 最大 最小 入試',
  gen(r) {
    const cnt = r.pick([2, 3]);
    const pk = tryUntil(() => r.sample([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], 5).sort((a, b) => a - b), (l) => l.filter((v) => v < 0).length >= 2 && l.filter((v) => v > 0).length >= 2);
    const prods = [];
    const rec = (start, chosen) => { if (chosen.length === cnt) { prods.push(chosen.reduce((x, y) => x * y, 1)); return; } for (let i = start; i < pk.length; i++) rec(i + 1, chosen.concat([pk[i]])); };
    rec(0, []);
    return { q: `次の 5 つの数から，異なる ${cnt} つの数を選んでかけ合わせます。積が最も大きくなるときの積と，最も小さくなるときの積を，それぞれ答えなさい。\n$${pk.join(',\\ ')}$`,
      a: `最大：$${Math.max.apply(null, prods)}$，最小：$${Math.min.apply(null, prods)}$` };
  } });

T({ id: 'sei_temp_diff', unit: 'sei', name: '正負の数の利用（差を求める）', level: 1, instr: '次の問いに答えなさい。', sp: 10, pts: 3, kw: '気温 差 利用',
  gen(r) {
    const a = r.int(3, 15), b = r.int(2, 12);
    const sc = r.pick([
      [`ある日の最高気温は $${a}$℃，最低気温は $-${b}$℃ でした。この日の気温の差は何℃ですか。`, '℃'],
      [`海面を $0$ m として，山頂の高さは $+${a}0$ m，湖の底の高さは $-${b}0$ m です。山頂と湖の底の高さの差は何 m ですか。`, ' m'],
      [`テストの得点を基準点との差で表すと，A さんは $+${a}$ 点，B さんは $-${b}$ 点でした。二人の得点の差は何点ですか。`, ' 点'],
    ]);
    const isTen = sc[1] === ' m';
    return { q: sc[0], a: `$${a}${isTen ? '0' : ''}-(-${b}${isTen ? '0' : ''})=${isTen ? (a + b) * 10 : a + b}$（${sc[1].trim()}）` };
  } });

T({ id: 'sei_numline_dist', unit: 'sei', name: '数直線上の距離', level: 2, instr: '次の問いに答えなさい。', sp: 10, pts: 4, kw: '数直線 距離 絶対値',
  gen(r) {
    if (r.chance(0.5)) { const a = r.int(2, 9), b = r.int(2, 9); return { q: `数直線上で，$-${a}$ を表す点と $+${b}$ を表す点の間の距離を求めなさい。`, a: `$${a + b}$` }; }
    const c = r.nz(-6, 6), d = r.int(2, 7);
    return { q: `数直線上で，$${c}$ を表す点からの距離が $${d}$ である点が表す数を，すべて求めなさい。`, a: `$${c - d}$，$${c + d}$` };
  } });

