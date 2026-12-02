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
/* n を小さい素数から順にわっていく計算の TeX（3 つごとに改行）。商が素数になったら止める */
const seiDivChain = (n) => {
  const ps = []; seiFz(n).forEach(([p, c]) => { for (let i = 0; i < c; i++) ps.push(p); });
  const dv = []; let mm = n; ps.slice(0, -1).forEach((p) => { dv.push(`${mm}\\div ${p}=${mm / p}`); mm /= p; });
  const rows = []; for (let i = 0; i < dv.length; i += 3) rows.push('$' + dv.slice(i, i + 3).join(',\\ ') + '$');
  return rows.join('\n');
};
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
let seiDecimal = false; /* 真なら，小数で書ける数は小数で書く */
const seiTx = (e, lead) => {
  switch (e.k) {
    case 'n': { if (e.rawDiv) { const L = e.rawDiv[0], Rr = e.rawDiv[1]; return ((L.n < 0 && !lead) ? '(' + tx(L) + ')' : tx(L)) + '\\times ' + (Rr.n < 0 ? '(' + tx(Rr) + ')' : tx(Rr)); } const s =seiDecimal ? (decStr(e.v) || tx(e.v)) : tx(e.v); return (e.v.n < 0 && !lead) ? '(' + s + ')' : s; }
    case 'g': { const inner = seiTx(e.e, true); return (e.plus && inner[0] !== '-') ? '(+' + inner + ')' : '(' + inner + ')'; }
    case 'ng': return '-' + seiTx(e.e, false);
    case 'p': { const b = e.b.k === 'n' && (e.b.v.n < 0 || e.b.v.d !== 1) ? '(' + (seiDecimal ? (decStr(e.b.v) || tx(e.b.v)) : tx(e.b.v)) + ')' : seiTx(e.b, false); return b + '^{' + e.e + '}'; }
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
    /* 分数のわり算：わる数の逆数をかける形に直す（小数の計算では使わない） */
    (t) => (!seiDecimal && t.k === 'b' && t.op === '/' && num(t.l) && num(t.r) && (t.l.v.d !== 1 || t.r.v.d !== 1) ? Object.assign(N(evalE(t)), { rawDiv: [t.l.v, F(t.r.v.d, t.r.v.n)] }) : null),
    (t) => (t.k === 'b' && (t.op === '*' || t.op === '/') && num(t.l) && num(t.r) ? N(evalE(t)) : null),
    (t) => (t.k === 'n' && t.rawDiv ? N(t.v) : null),
    (t) => (t.k === 'b' && (t.op === '+' || t.op === '-') && num(t.l) && num(t.r) ? N(evalE(t)) : null),
  ];
  let cur = e0; const out = [];
  st.forEach((f, i) => {
    /* 最後が分数をふくむ加減のとき：通分した式 → 約分する前の結果 を先に出す */
    if (i === 5 && !seiDecimal && cur.k === 'b' && (cur.op === '+' || cur.op === '-') && num(cur.l) && num(cur.r) && (cur.l.v.d !== 1 || cur.r.v.d !== 1)) {
      const x = cur.l.v, y = cur.r.v, gc = (p, q) => (q ? gc(q, p % q) : p), D = x.d / gc(x.d, y.d) * y.d;
      const a = x.n * (D / x.d), b = y.n * (D / y.d), fr = (n) => '\\frac{' + Math.abs(n) + '}{' + D + '}', sgn = (n) => (n < 0 ? '-' : '');
      const tot = cur.op === '+' ? a + b : a - b, neg2 = cur.op === '+' ? b < 0 : b >= 0;
      if (x.d !== D || y.d !== D) out.push(sgn(a) + fr(a) + (neg2 ? '-' : '+') + fr(b));
      out.push(sgn(tot) + fr(tot));
    }
    cur = seiMap(cur, f); out.push(seiTx(cur, true));
  });
  const res = []; let prev = null;
  out.forEach((s, i) => { if (i === 0 && s === seiTx(e0, true)) { prev = s; return; } if (s !== prev) res.push(s); prev = s; });
  return res;
};
/* 式木の解説行：[$もとの式=1 段目$, $=2 段目$, …] */
const seiLines = (e0, dm) => {
  seiDecimal = !!dm;
  try { const s = seiSteps(e0); return s.map((z, i) => '$' + (i === 0 ? txE(e0, dm) : '') + '=' + z + '$').join('\n'); } finally { seiDecimal = false; }
};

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
    const defs = { 自然数: '1，2，3，… のように，正の整数のこと', 整数: '正の整数，0，負の整数のこと（小数や分数は整数ではない）', 負の数: '0 より小さい数のこと（負の符号 − がつく数）', 整数でない数: '小数や分数のように，整数にならない数のこと' };
    const ans = pk.filter((x) => cf(x[0])).map((x) => M$(x[1])).join('，'), hasZero = pk.some((x) => x[0] === 0 && cf(x[0]));
    const note = cn === '自然数' && pk.some((x) => x[0] === 0) ? '\n【注意】0 は自然数にふくまれない。' : (hasZero && cn === '整数' ? '\n【注意】0 は整数にふくまれる。' : '');
    return { q: `次の数のうち，${cn}をすべて選びなさい。\n$${pk.map((x) => x[1]).join(',\\ ')}$`, a: ans,
      e: `【考え方】${cn}とは，${defs[cn]}。\n1 つずつ見ていくと，あてはまるのは ${ans}${note}` };
  } });

T({ id: 'sei_numline_read', unit: 'sei', name: '数直線の点が表す数', level: 1, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 読み取り',
  gen(r) {
    const vals = r.sample([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 4);
    const nmz = ['A', 'B', 'C', 'D'];
    const how = (v) => (v > 0 ? `0 から右へ ${v} 目もり` : v < 0 ? `0 から左へ ${-v} 目もり` : '原点そのもの');
    return { q: '右の数直線上の点 A，B，C，D が表す数を，それぞれ答えなさい。', a: nmz.map((n, i) => `${n}：$${vals[i]}$`).join('，'),
      e: `【考え方】原点 0 を基準に，右側が正の数，左側が負の数。1 目もりは 1 を表す。\n${nmz.map((n, i) => `${n} は ${how(vals[i])}`).slice(0, 2).join('，')}\n${nmz.map((n, i) => `${n} は ${how(vals[i])}`).slice(2).join('，')}\nよって ${nmz.map((n, i) => `${n}：$${vals[i]}$`).join('，')}`,
      fig: { t: 'numline', p: { min: -7, max: 7, pts: nmz.map((n, i) => ({ l: n, v: vals[i] })) } } };
  } });

T({ id: 'sei_numline_dec', unit: 'sei', name: '数直線（小数・半分の目盛り）', level: 2, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 小数',
  gen(r) {
    const halves = [-5.5, -4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5];
    const ints = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
    const vals = r.shuffle(r.sample(halves, 2).concat(r.sample(ints, 1)));
    const nmz = ['A', 'B', 'C'];
    const how = (v) => { if (Number.isInteger(v)) return `0 から${v > 0 ? '右' : '左'}へ ${Math.abs(v)} 目もり`; const lo = Math.floor(v), hi = lo + 1; return `$${lo}$ と $${hi}$ の真ん中`; };
    return { q: '右の数直線上の点 A，B，C が表す数を，それぞれ答えなさい。', a: nmz.map((n, i) => `${n}：$${vals[i]}$`).join('，'),
      e: `【考え方】整数の目もりの真ん中の点は，${'$0.5$'} ずつずれた数を表す。\n${nmz.map((n, i) => `${n} は ${how(vals[i])}だから $${vals[i]}$`).join('\n')}`,
      fig: { t: 'numline', p: { min: -6, max: 6, pts: nmz.map((n, i) => ({ l: n, v: vals[i] })) } } };
  } });

T({ id: 'sei_numline_plot', unit: 'sei', name: '数を数直線上に表す', level: 1, instr: '次の問いに答えなさい。', sp: 4, pts: 4, kw: '数直線 かく',
  gen(r) {
    const vals = r.shuffle(r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 2).concat(r.sample([-4.5, -2.5, -1.5, 0.5, 1.5, 3.5], 1)));
    const show = vals.map((v) => (v > 0 ? '+' : '') + v);
    const how = (v) => (Number.isInteger(v) ? `0 から${v > 0 ? '右' : '左'}へ ${Math.abs(v)} 目もり` : `$${Math.floor(v)}$ と $${Math.floor(v) + 1}$ の真ん中`);
    return { q: `次の数を，右の数直線上に ● で表しなさい。\n$${show.join(',\\ ')}$`, a: '（図の赤い点）',
      e: `【考え方】正の数は 0 より右側，負の数は 0 より左側にとる。\n${vals.map((v, i) => `$${show[i]}$ は ${how(v)}`).join('\n')}`,
      fig: { t: 'numline', p: { min: -6, max: 6, pts: [], apts: vals.map((v) => ({ l: (v > 0 ? '+' : '') + v, v })) } } };
  } });

T({ id: 'sei_abs', unit: 'sei', name: '絶対値', level: 1, instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: '絶対値',
  gen(r) {
    const t = r.int(1, 3);
    if (t === 1) { const v = r.sign() * r.int(2, 15); return { q: `$${v}$ の絶対値を答えなさい。`, a: `$${Math.abs(v)}$`, e: `【考え方】絶対値は，数直線上で，原点 0 からその数までの距離。符号をとった数になる。\n$${v}$ は原点から $${Math.abs(v)}$ だけはなれているから，絶対値は $${Math.abs(v)}$` }; }
    if (t === 2) { const f = F(r.sign() * r.int(1, 5), r.pick([2, 3, 4, 5, 7])); return { q: `$${tx(f)}$ の絶対値を答えなさい。`, a: `$${tx(f.abs())}$`, e: `【考え方】絶対値は，数直線上で，原点 0 からその数までの距離。符号をとった数になる。\n$${tx(f)}$ は原点から $${tx(f.abs())}$ だけはなれているから，絶対値は $${tx(f.abs())}$` }; }
    const k = r.int(2, 12);
    return { q: `絶対値が $${k}$ である数をすべて答えなさい。`, a: `$-${k}$，$${k}$`, e: `【考え方】原点からの距離が $${k}$ である点は，原点の右と左に 1 つずつある。\n右へ $${k}$ の点は $${k}$，左へ $${k}$ の点は $-${k}$\nよって $-${k}$，$${k}$\n【注意】正の数 $${k}$ だけでなく，負の数 $-${k}$ も答える。` };
  } });

T({ id: 'sei_abs_count', unit: 'sei', name: '絶対値と整数の個数', level: 2, instr: '次の問いに答えなさい。', sp: 8, pts: 4, kw: '絶対値 整数 個数 不等号',
  gen(r) {
    const t = r.int(1, 3);
    if (t === 1) { const k = r.int(3, 9); return { q: `絶対値が $${k}$ より小さい整数は，全部で何個ありますか。`, a: `$${2 * k - 1}$ 個`, e: `【考え方】絶対値が $${k}$ より小さい整数は，原点からの距離が $${k}$ より小さい整数。\n$-${k - 1}$ から $${k - 1}$ までの整数で，負の数が $${k - 1}$ 個，$0$ が 1 個，正の数が $${k - 1}$ 個。\n$${k - 1}\\times 2+1=${2 * k - 1}$（個）\n【注意】$-${k}$ と $${k}$ は，絶対値が $${k}$ で「より小さい」にならないので入らない。` }; }
    if (t === 2) { const k = r.int(2, 8); return { q: `絶対値が $${k}$ 以下の整数は，全部で何個ありますか。`, a: `$${2 * k + 1}$ 個`, e: `【考え方】絶対値が $${k}$ 以下の整数は，原点からの距離が $${k}$ 以下の整数。\n$-${k}$ から $${k}$ までの整数で，負の数が $${k}$ 個，$0$ が 1 個，正の数が $${k}$ 個。\n$${k}\\times 2+1=${2 * k + 1}$（個）\n【注意】$0$ をかぞえ忘れない。` }; }
    const a = r.int(2, 7), b = r.int(2, 7);
    return { q: `$-${a}$ より大きく $${b}$ より小さい整数は，全部で何個ありますか。`, a: `$${a + b - 1}$ 個`, e: `【考え方】$-${a}$ と $${b}$ は入らないので，$-${a - 1}$ から $${b - 1}$ までの整数をかぞえる。\n負の数が $${a - 1}$ 個，$0$ が 1 個，正の数が $${b - 1}$ 個。\n$${a - 1}+1+${b - 1}=${a + b - 1}$（個）` };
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
    const sgnc = x.cmp(y) > 0 ? '>' : '<';
    let why;
    if (x.n >= 0 || y.n >= 0) why = `${x.n >= 0 ? (x.n === 0 ? '0' : '正の数') : '負の数'}と${y.n >= 0 ? (y.n === 0 ? '0' : '正の数') : '負の数'}では，負の数のほうが小さい。`;
    else {
      const ax = x.abs(), ay = y.abs(), bigger = ax.cmp(ay) > 0 ? ax : ay, L = lcm(ax.d, ay.d);
      const cm = (type === 'frac' && ax.d !== ay.d) ? `絶対値を通分して比べると $\\frac{${ax.n * (L / ax.d)}}{${L}}$ と $\\frac{${ay.n * (L / ay.d)}}{${L}}$ で，` : `絶対値は $${sh(ax)}$ と $${sh(ay)}$ で，`;
      why = `負の数どうしでは，絶対値が大きいほど小さい。\n${cm}$${sh(bigger)}$ のほうが大きいから，$${sh(bigger.eq(ax) ? x : y)}$ のほうが小さい。`;
    }
    return { q: `$${s1}\\ \\qbox\\ ${s2}$`, a: `$${s1}${sgnc}${s2}$`, e: `【考え方】${why}\nよって $${s1}${sgnc}${s2}$` };
  } });

T({ id: 'sei_order', unit: 'sei', name: '数を小さい順に並べる', level: 2, instr: '次の数を，小さいほうから順に，不等号を使って並べなさい。', sp: 8, pts: 4, kw: '大小 並べる 不等号',
  gen(r) {
    const pool = [];
    for (const v of [-3, -2, -1, 0, 1, 2]) pool.push({ v: F(v), s: String(v) });
    for (const v of [-1.5, -0.7, -0.3, 0.4, 0.8, 1.2, -2.4]) pool.push({ v: F(Math.round(v * 10), 10), s: String(v) });
    for (const [n, d] of [[-1, 2], [1, 3], [-2, 3], [3, 4], [-3, 2], [2, 5], [-1, 4]]) pool.push({ v: F(n, d), s: tx(F(n, d)) });
    const pk = tryUntil(() => r.sample(pool, 4), (l) => { const vs = l.map((x) => x.v); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (vs[i].eq(vs[j])) return false; return true; });
    const sorted = pk.slice().sort((p, q) => p.v.cmp(q.v));
    const appr = pk.filter((x) => x.s.indexOf('frac') >= 0).map((x) => `$${x.s}$ は ${decStr(x.v) !== null ? '$' + decStr(x.v) + '$' : '約 $' + x.v.v.toFixed(2) + '$'}`);
    const negs = sorted.filter((x) => x.v.n < 0), nonn = sorted.filter((x) => x.v.n >= 0);
    return { q: `$${pk.map((x) => x.s).join(',\\ ')}$`, a: `$${sorted.map((x) => x.s).join('<')}$`,
      e: `【考え方】負の数 < 0 < 正の数 で，負の数どうしは絶対値が大きいほど小さい。分数は小数になおして比べる。\n${appr.length ? appr.join('，') + '\n' : ''}${[negs.length ? `負の数を小さい順に並べると $${negs.map((x) => x.s).join('<')}$` : '', nonn.length ? `0 以上の数を小さい順に並べると $${nonn.map((x) => x.s).join('<')}$` : ''].filter((z) => z).join('，')}\nよって $${sorted.map((x) => x.s).join('<')}$` };
  } });

T({ id: 'sei_add', unit: 'sei', name: '加法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: '足し算 加法',
  gen(r) {
    const a = r.nz(-15, 15), b = r.nz(-15, 15);
    const e = Bo('+', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】${(a < 0) === (b < 0) ? '同符号の 2 数の和は，絶対値の和に共通の符号をつける。' : (a + b === 0 ? '絶対値が等しい異符号の 2 数の和は 0 になる。' : '異符号の 2 数の和は，絶対値の差に，絶対値の大きいほうの符号をつける。')}\n$${txE(e)}=${seiAddRest(a, b)}$` };
  } });

T({ id: 'sei_sub', unit: 'sei', name: '減法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: '引き算 減法',
  gen(r) {
    const a = r.nz(-15, 15), b = r.nz(-15, 15);
    const e = Bo('-', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】ひく数の符号を変えて，加法になおす。\n$${txE(e)}=${seiSg(a)}+${seiSg(-b)}$\n$=${seiAddRest(a, -b)}$` };
  } });

T({ id: 'sei_addsub', unit: 'sei', name: '加減の混じった計算', level: 2, instr: CALC, grid: 2, sp: 16, pts: 4, rep: 2, kw: '加減 項',
  gen(r) {
    const style = r.pick(['plain', 'paren']);
    const t = [r.nz(-12, 12), r.nz(-12, 12), r.nz(-12, 12), r.nz(-12, 12)];
    let s = '', val = 0;
    const cs = [t[0]];
    if (style === 'plain') {
      t.forEach((v, i) => { val += v; s += i === 0 ? String(v) : (v < 0 ? '-' + Math.abs(v) : '+' + v); });
      cs.push(t[1], t[2], t[3]);
    } else {
      s = txs(F(t[0])); val = t[0];
      for (let i = 1; i < 4; i++) { const op = r.pick(['+', '-']); s += op + txs(F(t[i])); val += op === '+' ? t[i] : -t[i]; cs.push(op === '+' ? t[i] : -t[i]); }
    }
    const pos = cs.filter((v) => v > 0), neg = cs.filter((v) => v < 0), P = pos.reduce((x, y) => x + y, 0), Q = -neg.reduce((x, y) => x + y, 0);
    const flat = cs.map((v, i) => (i === 0 ? String(v) : (v < 0 ? '-' + (-v) : '+' + v))).join('');
    const lines = [];
    if (style !== 'plain') lines.push(`かっこをはずして $${flat}$`);
    const posS = pos.length > 1 ? `${pos.join('+')}=${P}` : `${P}`, negS = neg.length > 1 ? `-(${neg.map((v) => -v).join('+')})=${-Q}` : `${-Q}`;
    if (pos.length && neg.length) lines.push(`正の項の和は $${posS}$，負の項の和は $${negS}$`, `$${P}${-Q < 0 ? '-' + Q : ''}=${val}$`);
    else if (pos.length) lines.push(`$${pos.join('+')}=${val}$`);
    else lines.push(`$-(${neg.map((v) => -v).join('+')})=${val}$`);
    return { q: M$(s), a: M$(String(val)),
      e: `【考え方】${style === 'plain' ? '正の項どうし，負の項どうしを集めて計算する。' : '加法にそろえ，かっこをはずして，正の項どうし，負の項どうしを集めて計算する。'}\n${lines.join('\n')}` };
  } });

T({ id: 'sei_mul', unit: 'sei', name: '乗法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 3, kw: 'かけ算 乗法',
  gen(r) {
    const a = r.sign() * r.int(2, 9), b = r.sign() * r.int(2, 9);
    const e = Bo('*', Sg(a), Sg(b));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】${(a < 0) === (b < 0) ? '同符号の 2 数の積は，絶対値の積に正の符号をつける。' : '異符号の 2 数の積は，絶対値の積に負の符号をつける。'}\n$${txE(e)}=${a * b < 0 ? '-' : '+'}(${Math.abs(a)}\\times ${Math.abs(b)})=${a * b}$` };
  } });

T({ id: 'sei_mul3', unit: 'sei', name: '3つの数の乗法', level: 2, instr: CALC, grid: 2, sp: 14, pts: 3, kw: 'かけ算 符号',
  gen(r) {
    const a = r.sign() * r.int(2, 5), b = r.sign() * r.int(2, 5), c = r.sign() * r.int(2, 5);
    const e = Bo('*', Bo('*', Lp(a), Lp(b)), Lp(c)), nn = [a, b, c].filter((v) => v < 0).length, pv = a * b * c;
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】積の符号は，負の数の個数で決まる（偶数個なら正，奇数個なら負）。\n負の数が ${nn} 個（${nn % 2 ? '奇数' : '偶数'}）だから，積は${nn % 2 ? '負' : '正'}の数。\n$${txE(e)}=${nn % 2 ? '-' : '+'}(${Math.abs(a)}\\times ${Math.abs(b)}\\times ${Math.abs(c)})=${pv}$` };
  } });

T({ id: 'sei_div', unit: 'sei', name: '除法', level: 1, instr: CALC, grid: 2, sp: 14, pts: 3, rep: 2, kw: 'わり算 除法',
  gen(r) {
    const b = r.nz(-9, 9), q = r.nz(-9, 9);
    if (Math.abs(b) === 1) return this.gen(r);
    const e = Bo('/', Sg(b * q), Sg(b));
    return { q: M$(txE(e)), a: M$(String(q)),
      e: `【考え方】${(b * q < 0) === (b < 0) ? '同符号の 2 数の商は，絶対値の商に正の符号をつける。' : '異符号の 2 数の商は，絶対値の商に負の符号をつける。'}\n$${txE(e)}=${q < 0 ? '-' : '+'}(${Math.abs(b * q)}\\div ${Math.abs(b)})=${q}$` };
  } });

T({ id: 'sei_frac_addsub', unit: 'sei', name: '分数の加減', level: 2, instr: CALC, grid: 2, sp: 18, pts: 4, rep: 2, kw: '分数 通分',
  gen(r) {
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    const mk = () => { const d = r.pick(dens); let k; do { k = r.int(1, d - 1); } while (gcd(k, d) !== 1); return F(r.sign() * k, d); };
    const [x, y] = tryUntil(() => [mk(), mk()], (p) => lcm(p[0].d, p[1].d) <= 36 && p[0].d !== 1);
    const op = r.pick(['+', '-']);
    const e = r.chance(0.5) ? Bo(op, Sg(x), Sg(y)) : Bo(op, N(x), y.n < 0 ? Gp(N(y)) : N(y));
    const w = op === '+' ? y : y.neg(), L = lcm(x.d, w.d), n1 = x.n * (L / x.d), n2 = w.n * (L / w.d), S = n1 + n2;
    const fr = (n) => (n < 0 ? '-' : '') + `\\frac{${Math.abs(n)}}{${L}}`, ans = tx(F(S, L));
    const l1 = `${tx(x)}+${txp(w)}`, rhs = [];
    if (l1 !== txE(e)) rhs.push(l1);
    if (x.d !== w.d) rhs.push(`${fr(n1)}+${n2 < 0 ? '(' + fr(n2) + ')' : fr(n2)}`);
    rhs.push(`\\frac{${n1}${n2 < 0 ? '-' + (-n2) : '+' + n2}}{${L}}${ans !== `\\frac{${S}}{${L}}` ? '=' + ans : ''}`);
    const lines = rhs.map((z, i) => `$${i === 0 ? txE(e) : ''}=${z}$`);
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】${op === '-' ? 'ひく数の符号を変えて加法になおし，' : ''}${x.d !== w.d ? '分母がちがうので通分して，' : ''}分子どうしを計算する。\n${lines.join('\n')}` };
  } });

T({ id: 'sei_frac_muldiv', unit: 'sei', name: '分数の乗除', level: 2, instr: CALC, grid: 2, sp: 18, pts: 4, rep: 2, kw: '分数 約分',
  gen(r) {
    const mk = () => F(r.nz(-8, 8), r.pick([2, 3, 4, 5, 6, 8, 9]));
    const op = r.pick(['*', '/']);
    const [x, y] = tryUntil(() => [mk(), mk()], (p) => { const v = op === '*' ? p[0].mul(p[1]) : p[0].div(p[1]); return Math.abs(v.n) <= 24 && v.d <= 12 && p[0].d !== 1 && p[1].d !== 1; });
    const e = Bo(op, Lp(x), Lp(y)), v = evalE(e);
    const z = op === '*' ? y : F(y.d, y.n), mulLine = `${v.n < 0 ? '-' : ''}\\frac{${Math.abs(x.n)}\\times ${Math.abs(z.n)}}{${x.d}\\times ${z.d}}=${tx(v)}`;
    return { q: M$(txE(e)), a: M$(tx(v)),
      e: op === '*' ? `【考え方】符号を決めて，分子どうし，分母どうしをかける。途中で約分する。\n$${txE(e)}=${mulLine}$`
        : `【考え方】わる数の逆数をかけて，乗法になおす。\n$${txE(e)}=${txp(x)}\\times ${txp(z)}$\n$=${mulLine}$` };
  } });

T({ id: 'sei_decimal', unit: 'sei', name: '小数の計算', level: 2, instr: CALC, grid: 2, sp: 16, pts: 4, kw: '小数',
  gen(r) {
    const t = r.int(1, 3);
    let e;
    if (t === 1) { e = Bo(r.pick(['+', '-']), Sg(F(r.nz(-49, 49), 10)), Sg(F(r.nz(-49, 49), 10))); }
    else if (t === 2) { e = Bo('*', Sg(F(r.nz(-9, 9), 10)), Sg(F(r.nz(-9, 9), 10))); }
    else { const b = F(r.nz(-9, 9), 10); if (Math.abs(b.n) === 1) return this.gen(r); const q = r.nz(-9, 9); e = Bo('/', Sg(b.mul(q)), Sg(b)); }
    const v = evalE(e), X = e.l.e.v, Y = e.r.e.v, d = (f) => decStr(f), sg = v.n < 0 ? '-' : '+', ls = [];
    let how;
    if (t === 1) {
      const W = e.op === '+' ? Y : Y.neg();
      how = e.op === '+' ? '同符号なら絶対値の和，異符号なら絶対値の差に，大きいほうの符号をつけて計算する。' : 'ひく数の符号を変えて加法になおし，符号の規則で計算する。';
      if (e.op === '-') ls.push(`$${txE(e, true)}=${seiSg(X, d)}+${seiSg(W, d)}$`);
      ls.push(`$${e.op === '-' ? '' : txE(e, true)}=${seiAddRest(X, W, d)}$`);
    } else if (t === 2) {
      how = '積の符号を決め，絶対値の積に符号をつける。小数点の位置は，小数点以下の桁数の合計で決める。';
      ls.push(`$${txE(e, true)}=${sg}(${d(X.abs())}\\times ${d(Y.abs())})=${d(v)}$`);
    } else {
      how = '商の符号を決め，絶対値の商に符号をつける。わる数・わられる数を 10 倍して整数にしてから計算する。';
      ls.push(`$${txE(e, true)}=${sg}(${d(X.abs())}\\div ${d(Y.abs())})=${sg}(${X.abs().mul(10).n}\\div ${Y.abs().mul(10).n})=${d(v)}$`);
    }
    return { q: M$(txE(e, true)), a: M$(decStr(v)), e: `【考え方】${how}\n${ls.join('\n')}` };
  } });

T({ id: 'sei_power', unit: 'sei', name: '累乗', level: 1, instr: CALC, grid: 2, sp: 12, pts: 3, kw: '累乗 2乗 3乗',
  gen(r) {
    const t = r.int(1, 4);
    let e;
    if (t === 1) e = Pw(Gp(N(-r.int(2, 9))), 2);
    else if (t === 2) e = Pw(Gp(N(-r.int(2, 4))), 3);
    else if (t === 3) e = Pw(N(r.int(2, 9)), 2);
    else e = Pw(Gp(N(-1)), r.int(2, 9));
    const bv = e.b.k === 'g' ? e.b.e.v : e.b.v, nn = e.e, bs = bv.n < 0 ? `(${tx(bv)})` : tx(bv), val = evalE(e);
    return { q: M$(txE(e)), a: M$(tx(val)),
      e: t === 4 ? `【考え方】負の数を偶数回かけると正，奇数回かけると負になる。$(-1)$ を何回かけても，絶対値は 1 のまま。\n$(-1)^{${nn}}$ は $-1$ を ${nn} 回かける（${nn} は${nn % 2 ? '奇' : '偶'}数）から，$${tx(val)}$`
        : `【考え方】累乗は，同じ数を指数の回数だけかける。$${bs}^{${nn}}$ は $${bs}$ を ${nn} 回かける。\n$${txE(e)}=${new Array(nn).fill(bs).join('\\times ')}=${tx(val)}$` };
  } });

T({ id: 'sei_power2', unit: 'sei', name: '累乗（符号に注意）', level: 2, instr: CALC, grid: 2, sp: 12, pts: 4, kw: '累乗 符号 -2の2乗',
  gen(r) {
    const t = r.int(1, 4);
    let e;
    if (t === 1) e = Ng(Pw(N(r.int(2, 9)), 2));
    else if (t === 2) e = Ng(Pw(Gp(N(-r.int(2, 6))), 2));
    else if (t === 3) { const d = r.pick([2, 3, 4, 5]); e = Pw(Gp(N(-r.int(1, d - 1), d)), 2); if (gcd(e.b.e.v.n, e.b.e.v.d) !== 1 || e.b.e.v.d === 1) return this.gen(r); }
    else e = Ng(Pw(N(r.int(2, 3)), 3 + r.int(0, 1)));
    const val = evalE(e), inner = e.k === 'ng' ? e.e : e, bb = inner.b.k === 'g' ? inner.b.e.v : inner.b.v, nn = inner.e;
    const bs = bb.n < 0 ? `(${tx(bb)})` : tx(bb), prod = new Array(nn).fill(bb.n < 0 || bb.d !== 1 ? bs : tx(bb)).join('\\times ');
    let ed;
    if (e.k === 'ng' && inner.b.k === 'n') ed = `【考え方】$-${bs}^{${nn}}$ は，$${bs}^{${nn}}$ に負の符号をつけたもの。累乗を先に計算する。\n$${txE(e)}=-(${prod})=${tx(val)}$\n【注意】$(-${tx(bb)})^{${nn}}$ とはちがう。底は $${tx(bb)}$ だけで，$-$ は底にふくまれない。`;
    else if (e.k === 'ng') ed = `【考え方】$-(${tx(bb)})^{${nn}}$ は，$(${tx(bb)})^{${nn}}$ を先に計算して，負の符号をつける。\n$(${tx(bb)})^{${nn}}=${prod}=${tx(bb.pow(nn))}$ だから\n$${txE(e)}=${tx(val)}$`;
    else ed = `【考え方】累乗は，同じ数を指数の回数だけかける。分数の累乗は，分子も分母も累乗する。\n$${txE(e)}=${prod}=${tx(val)}$`;
    return { q: M$(txE(e)), a: M$(tx(val)), e: ed };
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
    return { q: M$(txE(built)), a: M$(tx(evalE(built))),
      e: `【考え方】計算の順序は，かっこの中 → 乗法・除法 → 加法・減法。\n${seiLines(built)}` };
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
    return { q: M$(txE(built)), a: M$(tx(evalE(built))),
      e: `【考え方】計算の順序は，累乗・かっこの中 → 乗法・除法 → 加法・減法。\n${seiLines(built)}${pat === 2 ? `\n【注意】$-${built.l.e.b.v.n}^{2}$ のように底にかっこがないときは，$-(${built.l.e.b.v.n}\\times ${built.l.e.b.v.n})$ と計算する。` : ''}` };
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
    const e = Bo('*', Gp(inner), Lp(mult)), ms = mult < 0 ? `(${mult})` : String(mult);
    const vs = f.map((z) => z.mul(mult)), txv = (z) => (z.n < 0 ? `(${tx(z)})` : tx(z));
    return { q: M$(txE(e)), a: M$(tx(evalE(e))),
      e: `【考え方】分配法則 $(a+b)\\times c=a\\times c+b\\times c$ を使い，かっこの中の各項に $${mult}$ をかける。\n$${tx(f[0])}\\times ${ms}${o1}${tx(f[1])}\\times ${ms}${o2}${tx(f[2])}\\times ${ms}$\n$=${tx(vs[0])}${o1}${txv(vs[1])}${o2}${txv(vs[2])}$\n$=${tx(evalE(e))}$` };
  } });

T({ id: 'sei_prime', unit: 'sei', name: '素因数分解', level: 2, instr: '次の数を素因数分解しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '素因数分解 素数',
  gen(r) {
    const primes = [2, 2, 2, 3, 3, 5, 7, 11, 13];
    const n = tryUntil(() => { const k = r.int(3, 5); let v = 1; for (let i = 0; i < k; i++) v *= r.pick(primes); return v; }, (v) => v >= 24 && v <= 400 && !isPrime(v));
    let m = n; const fs = [];
    for (let p = 2; p <= m; p++) { let c = 0; while (m % p === 0) { m /= p; c++; } if (c) fs.push([p, c]); }
    const ans = fs.map(([p, c]) => (c > 1 ? p + '^{' + c + '}' : String(p))).join('\\times ');
    const ps = []; fs.forEach(([p, c]) => { for (let i = 0; i < c; i++) ps.push(p); });
    const dv = []; let mm = n; ps.slice(0, -1).forEach((p) => { dv.push(`${mm}\\div ${p}=${mm / p}`); mm /= p; });
    const dvl = dv.length > 3 ? `$${dv.slice(0, 3).join(',\\ ')}$\n$${dv.slice(3).join(',\\ ')}$` : `$${dv.join(',\\ ')}$`;
    return { q: M$(String(n)), a: M$(n + '=' + ans),
      e: `【考え方】2，3，5，7，… と小さい素数から順にわっていき，商が素数になるまで続ける。\n${dvl}\n最後の商 $${mm}$ は素数。よって $${n}=${ans}$（同じ数の積は累乗で書く）` };
  } });

T({ id: 'sei_prime_judge', unit: 'sei', name: '素数をえらぶ', level: 1, instr: '次の問いに答えなさい。', sp: 6, pts: 3, kw: '素数',
  gen(r) {
    const pool = [21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49, 51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 81, 83, 87, 89, 91, 93, 97];
    const pk = tryUntil(() => r.sample(pool, 6).sort((a, b) => a - b), (l) => { const c = l.filter(isPrime).length; return c >= 2 && c <= 4; });
    const comp = pk.filter((v) => !isPrime(v)).map((v) => { const p = seiFz(v)[0][0]; return `$${v}=${p}\\times ${v / p}$`; });
    const ans = pk.filter(isPrime).map((v) => M$(String(v))).join('，');
    return { q: `次の数のうち，素数をすべて選びなさい。\n$${pk.join(',\\ ')}$`, a: ans,
      e: `【考え方】素数は，1 と自分自身のほかに約数をもたない 2 以上の整数。小さい素数でわり切れるかを調べる。\n素数でない数は，${comp.join('，')}\nよって素数は ${ans}` };
  } });

T({ id: 'sei_prime_sq', unit: 'sei', name: '2乗になる最小の自然数（素因数分解の利用）', level: 3, instr: '次の問いに答えなさい。', sp: 20, pts: 6, kw: '素因数分解 平方数 入試 2乗',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
    const s = tryUntil(() => r.int(2, 8), (v) => m * v * v <= 600);
    const n = m * s * s;
    const fn = seiFz(n), odd = fn.filter(([, c]) => c % 2).map(([p]) => p);
    const head = `【考え方】素因数分解して，すべての素数の指数が偶数になるようにする。\n$${n}=${seiFzTx(fn)}$\n指数が奇数の素数は ${odd.map((p) => `$${p}$`).join('，')} だけ。`;
    if (r.chance(0.5)) return { q: `$${n}$ にできるだけ小さい自然数をかけて，ある自然数の $2$ 乗にします。かける自然数を求めなさい。`, a: `$${m}$`,
      e: `${head}\nこれを 1 つずつかけると指数がすべて偶数になるから，$${n}\\times ${m}=${seiFzTx(seiFz(n * m)) === `${m * s}^{2}` ? '' : seiFzTx(seiFz(n * m)) + '='}${m * s}^{2}$\nよって $${m}$` };
    return { q: `$${n}$ をできるだけ小さい自然数でわって，ある自然数の $2$ 乗にします。わる自然数を求めなさい。`, a: `$${m}$`,
      e: `${head}\nこれを 1 つずつわると指数がすべて偶数になるから，$${n}\\div ${m}=${seiFzTx(seiFz(s * s)) === `${s}^{2}` ? '' : seiFzTx(seiFz(s * s)) + '='}${s}^{2}$\nよって $${m}$` };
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
      a: `$${base + sum / n}$ ${sc[1]}`,
      e: `【考え方】基準との差の平均を求めて，基準の値にたす。\n基準との差の合計は $${d.map((v) => `(${v > 0 ? '+' : ''}${v})`).join('+')}=${sum}$\n差の平均は $${sum}\\div ${n}=${sum / n}$ だから，平均は $${base}+${sum / n < 0 ? '(' + sum / n + ')' : sum / n}=${base + sum / n}$（${sc[1]}）` };
  } });

T({ id: 'sei_max_product', unit: 'sei', name: '積の最大・最小', level: 3, instr: '次の問いに答えなさい。', sp: 18, pts: 6, kw: '積 最大 最小 入試',
  gen(r) {
    const cnt = r.pick([2, 3]);
    const pk = tryUntil(() => r.sample([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], 5).sort((a, b) => a - b), (l) => l.filter((v) => v < 0).length >= 2 && l.filter((v) => v > 0).length >= 2);
    const prods = [], combos = [];
    const rec = (start, chosen) => { if (chosen.length === cnt) { prods.push(chosen.reduce((x, y) => x * y, 1)); combos.push(chosen); return; } for (let i = start; i < pk.length; i++) rec(i + 1, chosen.concat([pk[i]])); };
    rec(0, []);
    const mx = Math.max.apply(null, prods), mn = Math.min.apply(null, prods), cmx = combos[prods.indexOf(mx)], cmn = combos[prods.indexOf(mn)];
    const pr = (c) => c.map((v) => (v < 0 ? `(${v})` : String(v))).join('\\times ');
    return { q: `次の 5 つの数から，異なる ${cnt} つの数を選んでかけ合わせます。積が最も大きくなるときの積と，最も小さくなるときの積を，それぞれ答えなさい。\n$${pk.join(',\\ ')}$`,
      a: `最大：$${mx}$，最小：$${mn}$`,
      e: `【考え方】積の符号は負の数の個数で決まる（偶数個なら正，奇数個なら負）。最大は，積が正で絶対値が最大になる選び方，最小は，積が負で絶対値が最大になる選び方。\n最大：負の数を偶数個選び，絶対値の大きい数をとると $${pr(cmx)}=${mx}$\n最小：負の数を奇数個選び，絶対値の大きい数をとると $${pr(cmn)}=${mn}$` };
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
    const z = isTen ? '0' : '', tot = isTen ? (a + b) * 10 : a + b;
    return { q: sc[0], a: `$${tot}$${sc[1]}`,
      e: `【考え方】2 つの数の差は，大きいほうから小さいほうをひいて求める。\n$${a}${z}-(-${b}${z})=${a}${z}+${b}${z}=${tot}$\nよって ${tot}${sc[1]}` };
  } });

T({ id: 'sei_numline_dist', unit: 'sei', name: '数直線上の距離', level: 2, instr: '次の問いに答えなさい。', sp: 10, pts: 4, kw: '数直線 距離 絶対値',
  gen(r) {
    if (r.chance(0.5)) { const a = r.int(2, 9), b = r.int(2, 9); return { q: `数直線上で，$-${a}$ を表す点と $+${b}$ を表す点の間の距離を求めなさい。`, a: `$${a + b}$`,
      e: `【考え方】原点をはさんだ 2 点の間の距離は，それぞれの絶対値の和になる。\n$-${a}$ から原点までが $${a}$，原点から $+${b}$ までが $${b}$ だから，$${a}+${b}=${a + b}$` }; }
    const c = r.nz(-6, 6), d = r.int(2, 7);
    return { q: `数直線上で，$${c}$ を表す点からの距離が $${d}$ である点が表す数を，すべて求めなさい。`, a: `$${c - d}$，$${c + d}$`,
      e: `【考え方】$${c}$ の点から，右へ $${d}$，左へ $${d}$ はなれた点が 2 つある。\n右へ：$${c}+${d}=${c + d}$，左へ：$${c}-${d}=${c - d}$\nよって $${c - d}$，$${c + d}$` };
  } });

