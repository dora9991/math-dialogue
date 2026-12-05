/* ================================================================
   中1　文字と式 — 追加の問題（基本・標準・応用・入試）
   すべて自作。方程式はまだ学習していないので，方程式を解かせる問いは入れない。
   答えは作るときに検算する（式の値を別の計算と照合・図形の面積や個数は座標・全数で数え直す）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('moji_pattern', [2, 2, 3]);
  setLvs('moji_digits', [1, 1, 3]);
  setLvs('moji_ap_pattern_dots', [1, 2, 3]);
  setLvs('moji_ap_calendar', [2, 3, 2]);
  setLvs('moji_ex_tiles', [2, 3, 3, 4]);
  setLvs('moji_ex_match_grid', [2, 3, 3, 4]);
  setLvs('moji_ex_integer', [2, 3, 4]);
  setLvs('moji_ex_percent', [2, 2, 3, 3]);
  setLvs('moji_ex_perimeter', [3, 2, 3]);
  setLvs('moji_ex_snake', [2, 3, 4]);
  setLvs('moji_ex_plans', [2, 3, 3]);
  setLvs('moji_ex_mean', [2, 3, 2, 3]);
  setLvs('moji_ex_stairs', [2, 3, 4, 4]);
  setLvs('moji_ex_planting', [3, 2, 2, 2]);

  const Q = '次の問いに答えなさい。';
  const CAL = '次の計算をしなさい。';
  const EXPR = '次の数量を，文字を使った式で表しなさい。';
  const KANA = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];

  /* 一次式 ax+b を [Fr, Fr] で持つ */
  const L = (a, b) => [F(a), F(b)];
  const lt = (p, v = 'x') => polyTx([[p[0], v]], p[1]);
  const lAdd = (p, q) => [p[0].add(q[0]), p[1].add(q[1])];
  const lSc = (p, k) => [p[0].mul(k), p[1].mul(k)];
  const lEv = (p, x) => p[0].mul(x).add(p[1]);
  const lEq = (p, q) => p[0].eq(q[0]) && p[1].eq(q[1]);
  /* 項の TeX：c は Fr，v は文字（'' なら数の項）。fr が真なら \frac{kx}{d} の形で書く */
  const termTx = (c, v, fr) => {
    c = F(c);
    if (!v) return tx(c);
    if (fr && c.d > 1) { const k = Math.abs(c.n); return (c.n < 0 ? '-' : '') + `\\frac{${k === 1 ? '' : k}${v}}{${c.d}}`; }
    if (c.eq(1)) return v;
    if (c.eq(-1)) return '-' + v;
    return tx(c) + v;
  };
  /* 項の並びを式にする（2 つめからは符号をつける） */
  const joinT = (ts) => ts.map((s, i) => (i === 0 || s[0] === '-' ? s : '+' + s)).join('');
  /* 1 つの項の TeX を読み直して係数を返す（検算用。termTx とは別の読み方） */
  const parseTerm = (s) => {
    let m = s.match(/^(-?)\\frac\{(\d*)([a-z])\}\{(\d+)\}$/);
    if (m) return { v: m[3], c: F((m[1] ? -1 : 1) * (m[2] ? +m[2] : 1), +m[4]) };
    m = s.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}([a-z])$/);
    if (m) return { v: m[4], c: F((m[1] ? -1 : 1) * +m[2], +m[3]) };
    m = s.match(/^(-?)(\d*)([a-z])$/);
    if (m) return { v: m[3], c: F((m[1] ? -1 : 1) * (m[2] ? +m[2] : 1)) };
    m = s.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);
    if (m) return { v: '', c: F((m[1] ? -1 : 1) * +m[2], +m[3]) };
    m = s.match(/^(-?)(\d+)$/);
    if (m) return { v: '', c: F((m[1] ? -1 : 1) * +m[2]) };
    throw new Error('項が読めない ' + s);
  };
  /* k·v/d を分数の形で（k/d が整数なら kv） */
  const fracV = (k, d, v) => { const f = F(k, d); if (f.d === 1) return termTx(f, v); return `\\frac{${f.n === 1 ? '' : f.n}${v}}{${f.d}}`; };
  /* 小数で書ける係数は小数で */
  /* fracV の別の書き方（係数を分数にして前に出す）を「でもよい」で添える */
  const altV = (k, d, v) => { const f = F(k, d); return f.d === 1 ? '' : `（$${tx(f)}${v}$ でもよい）`; };
  const decV = (f, v) => { const s = decStr(F(f)); return (s === '1' ? '' : s) + v; };

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- 文字式の表し方（いくつかの決まりを組み合わせる） ---- */
  T({ id: 'moji_x_hyoki', unit: 'moji', level: 1, sub: 'hyoki', name: '文字式の表し方（積・商・累乗・小数を組み合わせる）',
    kw: '文字式 表し方 省略 累乗 分数 小数 マイナス1 組み合わせ', instr: '次の式を，文字式の表し方にしたがって書きなさい。', grid: 2, sp: 12, pts: 3,
    gen(r) {
      const k = r.int(2, 9), d = tryUntil(() => r.int(2, 9), (v) => v !== k), dd = r.pick([3, 4, 5, 6, 7]);
      const z = r.pick([
        /* [問題, 答え, 検算用：答えの値を a=2,b=3,c=5 で直接計算した値, 問題の値] */
        { q: `x\\times ${k}-y\\div ${d}`, a: `${k}x-\\frac{y}{${d}}`, e: `【考え方】項ごとに，× を省いて数を前に書き，÷ は分数の形にする。\n$x\\times ${k}=${k}x$，$y\\div ${d}=\\frac{y}{${d}}$ だから $${k}x-\\frac{y}{${d}}$`, v: (x, y) => [k * x - y / d, x * k - y / d] },
        { q: `a\\times a\\times b\\times(-${k})`, a: `-${k}a^{2}b`, e: `【考え方】数を前に書き，同じ文字の積は累乗で表し，文字はアルファベット順にならべる。\n数は $-${k}$，$a$ が 2 個で $a^{2}$，$b$ が 1 個だから $-${k}a^{2}b$`, v: (x, y) => [-k * x * x * y, x * x * y * -k] },
        { q: `x\\times x\\div ${dd}`, a: `\\frac{x^{2}}{${dd}}`, e: `【考え方】同じ文字の積は累乗にし，÷ は分数の形で書く。\n$x\\times x=x^{2}$ を分子，${dd} を分母にして $\\frac{x^{2}}{${dd}}$`, v: (x) => [x * x / dd, (x * x) / dd] },
        { q: `a\\div b\\times ${k}`, a: `\\frac{${k}a}{b}`, e: `【考え方】左から順に，÷ は分数に，× は分子にかけて考える。\n$a\\div b=\\frac{a}{b}$ に ${k} をかけると $\\frac{a}{b}\\times ${k}=\\frac{${k}a}{b}$\n（数は分子に書く）`, v: (x, y) => [(k * x) / y, (x / y) * k] },
        { q: `x\\times(-1)+y\\times 0.${k}`, a: `-x+0.${k}y`, e: `【考え方】$-1$ との積は 1 を省いて $-$ だけを書く。小数の係数は数を前にして，1 は省かない。\n$x\\times(-1)=-x$，$y\\times 0.${k}=0.${k}y$ だから $-x+0.${k}y$`, v: (x, y) => [-x + (k / 10) * y, x * -1 + y * (k / 10)] },
        { q: `(a-b)\\div ${dd}\\times ${k}`, a: dd % k === 0 || gcd(dd, k) > 1 ? null : `\\frac{${k}(a-b)}{${dd}}`, e: `【考え方】左から順に，÷ は分数に，× は分子にかけて考える。\n$(a-b)\\div ${dd}=\\frac{a-b}{${dd}}$ に ${k} をかけると $\\frac{${k}(a-b)}{${dd}}$\n（数は分子の式の前に書く）`, v: (x, y) => [(k * (x - y)) / dd, ((x - y) / dd) * k] },
        { q: `y\\times ${k}\\times x\\times y`, a: `${k}xy^{2}`, e: `【考え方】数を前に書き，同じ文字の積は累乗にして，文字はアルファベット順にならべる。\n数は ${k}，$x$ が 1 個，$y$ が 2 個だから $${k}xy^{2}$`, v: (x, y) => [k * x * y * y, y * k * x * y] },
      ]);
      if (!z.a) return this.gen(r);
      [[2, 3], [5, -4], [-3, 7]].forEach(([x, y]) => { const [p, q] = z.v(x, y); if (Math.abs(p - q) > 1e-9) throw new Error('検算NG hyoki'); });
      return { q: M$(z.q), a: M$(z.a), e: z.e };
    } });

  /* ---- 項と係数 ---- */
  T({ id: 'moji_x_kou', unit: 'moji', level: 1, sub: 'keisan', name: '式の項と係数',
    kw: '項 係数 一次式 文字の項 数の項 分数の係数 マイナス1', instr: Q, grid: 1, sp: 8, pts: 3, rep: 2, aw: 75,
    gen(r) {
      const coef = () => {
        const k = r.pick(['int', 'int', 'one', 'frac', 'fracf', 'fracf']);
        if (k === 'int') return { c: F(r.sign() * r.int(2, 9)), fr: false };
        if (k === 'one') return { c: F(r.sign()), fr: false };
        const c = tryUntil(() => F(r.sign() * r.int(1, 5), r.int(2, 7)), (f) => f.d > 1);
        return { c, fr: k === 'fracf' };
      };
      const cst = () => (r.chance(0.8) ? F(r.nz(-9, 9)) : tryUntil(() => F(r.nz(-5, 5), r.int(2, 5)), (f) => f.d > 1));
      const two = r.chance(0.35);
      let terms, ask;
      if (!two) {
        const v = r.pick(['x', 'a', 'y']), c1 = coef();
        terms = [{ ...c1, v }, { c: cst(), v: '' }];
        if (r.chance(0.3)) terms.reverse();
        ask = [v];
      } else {
        const [v1, v2] = r.pick([['a', 'b'], ['x', 'y']]), c1 = coef(), c2 = coef();
        terms = [{ ...c1, v: v1 }, { ...c2, v: v2 }, { c: cst(), v: '' }];
        ask = [v1, v2];
      }
      const ts = terms.map((t) => termTx(t.c, t.v, t.fr)), E = joinT(ts);
      /* 検算：項の TeX を読み直した係数が，作った係数と同じか */
      ts.forEach((s, i) => { const p = parseTerm(s); if (p.v !== terms[i].v) throw new Error('検算NG kou 文字'); chkEq(p.c, terms[i].c, 'kou 係数'); });
      const cOf = (v) => terms.find((t) => t.v === v).c;
      return {
        q: `式 $${E}$ の項をすべて答えなさい。また，${ask.map((v) => `$${v}$`).join('，')} の係数を${ask.length > 1 ? 'それぞれ' : ''}答えなさい。`,
        a: `項：${ts.map((s) => `$${s}$`).join('，')}　／　${ask.map((v) => `$${v}$ の係数：$${tx(cOf(v))}$`).join('，')}`,
        e: `【考え方】項は，式を加法の形に直したときの，たし合わされている 1 つ 1 つ。ひき算は負の数をたすと考える。係数は，文字をふくむ項の数の部分。\n` + ((ex) => (ex === E ? `項は ${ts.map((s) => `$${s}$`).join('，')}` : `$${E}=${ex}$ だから，項は ${ts.map((s) => `$${s}$`).join('，')}`))(ts.map((s, i) => (i > 0 && s[0] === '-' ? `(${s})` : s)).join('+')) + '\n' +
          ask.map((v) => { const t = terms.find((u) => u.v === v), c = t.c, s = ts[terms.indexOf(t)]; return `$${v}$ の項は $${s}$` + (t.fr && c.d > 1 ? `（$${tx(c)}${v}$ と同じ）` : Math.abs(c.n) === 1 && c.d === 1 ? `（$${c.n < 0 ? '-' : ''}1\\times ${v}$ と考える）` : '') + `で，係数は $${tx(c)}$`; }).join('\n'),
      };
    } });

  /* ---- 一次式を選ぶ ---- */
  T({ id: 'moji_x_ichiji_sel', unit: 'moji', level: 1, sub: 'keisan', name: '一次式であるものを選ぶ',
    kw: '一次式 1次の項 数の項 選ぶ 2乗 分母に文字', instr: Q, grid: 1, sp: 6, pts: 3,
    gen(r) {
      const k = () => r.int(2, 9), m = () => r.int(1, 9), d = () => r.int(2, 7);
      const POOL = [
        () => { const a = k(); return { t: `${a}x`, f: (x) => a * x }; },
        () => { const b = m(); return { t: `-x+${b}`, f: (x) => -x + b }; },
        () => { const dd = d(), b = m(); return { t: `\\frac{x}{${dd}}-${b}`, f: (x) => x / dd - b }; },
        () => { const a = k(), b = m(); return { t: `${b}-${a}x`, f: (x) => b - a * x }; },
        () => { const c = tryUntil(() => F(r.int(1, 6), d()), (z) => z.d > 1); return { t: `-\\frac{${c.n}}{${c.d}}x`, f: (x) => -c.v * x }; },
        () => { const [a, b, dd] = tryUntil(() => [k(), m(), d()], ([u, v, w]) => gcd(gcd(u, v), w) === 1); return { t: `\\frac{${a}x+${b}}{${dd}}`, f: (x) => (a * x + b) / dd }; },
        () => { const b = m(); return { t: `x^{2}+${b}`, f: (x) => x * x + b }; },
        () => { const a = k(); return { t: `\\frac{${a}}{x}`, f: (x) => a / x }; },
        () => { const b = r.nz(-9, 9); return { t: `${b}`, f: () => b }; },
        () => { const a = k(); return { t: `${a}x^{2}-x`, f: (x) => a * x * x - x }; },
        () => { const a = k(), b = m(); return { t: `\\frac{${a}}{x}+${b}`, f: (x) => a / x + b }; },
        () => { const a = k(); return { t: `-x^{2}`, f: (x) => -x * x + 0 * a }; },
      ];
      /* 一次式かどうかを，値の変わり方で別に判定する（2 階の差が 0 で，傾きが 0 でない） */
      const isLin = (f) => [1, 2, 3, 4, 5].every((x) => Math.abs(f(x) - 2 * f(x + 1) + f(x + 2)) < 1e-9) && Math.abs(f(2) - f(1)) > 1e-9;
      const LIN = [0, 1, 2, 3, 4, 5];
      const pick = tryUntil(() => r.sample(POOL.map((_, i) => i), 6), (s) => { const n = s.filter((i) => LIN.includes(i)).length; return n >= 2 && n <= 4; });
      const ex = pick.map((i) => ({ i, ...POOL[i]() }));
      ex.forEach((e) => { if (isLin(e.f) !== LIN.includes(e.i)) throw new Error('検算NG 一次式の判定 ' + e.t); });
      const ans = ex.map((e, j) => (LIN.includes(e.i) ? KANA[j] : null)).filter(Boolean);
      const cell = (j) => `${KANA[j]}　$${ex[j].t}$`;
      return {
        q: `次のア〜カの式のうち，一次式であるものをすべて選び，記号で答えなさい。\n${[0, 1, 2].map(cell).join('　　')}\n${[3, 4, 5].map(cell).join('　　')}`,
        a: ans.join('，'),
        e: '【考え方】一次式は，$ax+b$（$a$ は 0 でない数）の形の式で，文字の次数が 1 の項だけでできている。\n' + [0, 1, 2, 3, 4, 5].map((j) => `${KANA[j]}：` + (LIN.includes(ex[j].i) ? '一次式である' : { 6: '$x^{2}$ の項があるので一次式でない', 7: '分母に文字があるので一次式でない', 8: '文字がなく数だけなので一次式でない', 9: '$x^{2}$ の項があるので一次式でない', 10: '分母に文字があるので一次式でない', 11: '$x^{2}$ の項があるので一次式でない' }[ex[j].i])).join('\n') + `\nよって ${ans.join('，')}`,
      };
    } });

  /* ---- 式の意味を読み取る ---- */
  T({ id: 'moji_x_imi', unit: 'moji', level: 1, sub: 'suryo', name: '文字式が表す数量を読み取る',
    kw: '式の意味 表す 数量 読み取る 代金 周の長さ 面積 道のり', instr: Q, grid: 1, sp: 10, pts: 3, aw: 85,
    gen(r) {
      const S = [
        () => { const p = r.int(2, 5), q = r.int(2, 5), P = r.pick([500, 1000]), w = r.int(2, 4);
          return r.pick([
            { s: '1 個 $a$ 円のりんごと，1 個 $b$ 円のなしがあります。', e: `${p}a+${q}b`, m: `りんご ${p} 個となし ${q} 個の代金の合計（単位は円）`,
              x: `【考え方】式の各部分が，場面の何にあたるかを調べる。代金＝単価×個数 である。\n$${p}a$ は，1 個 $a$ 円のりんご ${p} 個の代金\n$${q}b$ は，1 個 $b$ 円のなし ${q} 個の代金\nそれをたしているから，代金の合計（円）`,
              f: (a, b) => p * a + q * b, g: (a, b) => { let t = 0; for (let i = 0; i < p; i++) t += a; for (let i = 0; i < q; i++) t += b; return t; } },
            { s: `1 個 $a$ 円のりんごを ${w} 個買い，${P} 円を出しました。`, e: `${P}-${w}a`, m: `おつりの金額（単位は円）。「${P} 円からりんご ${w} 個の代金をひいた残りの金額」でもよい。`,
              x: `【考え方】式の各部分が，場面の何にあたるかを調べる。\n$${w}a$ は，1 個 $a$ 円のりんご ${w} 個の代金\n出した ${P} 円からその代金をひいているから，おつり（円）`,
              f: (a) => P - w * a, g: (a) => { let t = P; for (let i = 0; i < w; i++) t -= a; return t; } },
          ]); },
        () => r.pick([
          { s: '縦 $a$ cm，横 $b$ cm の長方形があります。', e: '2(a+b)', m: '長方形のまわりの長さ（単位は cm）', x: '【考え方】式の各部分が，図形の何にあたるかを調べる。\n$a+b$ は縦と横の長さの和で，まわりの長さの半分\nそれを 2 倍しているから，まわりの長さ（cm）', f: (a, b) => 2 * (a + b), g: (a, b) => a + b + a + b },
          { s: '縦 $a$ cm，横 $b$ cm の長方形があります。', e: 'ab', m: '長方形の面積（単位は cm²）', x: '【考え方】式の各部分が，図形の何にあたるかを調べる。\n長方形の面積＝縦×横 で，$a\\times b=ab$\nよって面積（cm²）', f: (a, b) => a * b, g: (a, b) => { let t = 0; for (let i = 0; i < a; i++) t += b; return t; } },
        ]),
        () => r.pick([
          { s: '1 辺が $a$ cm の正方形があります。', e: '4a', m: '正方形のまわりの長さ（単位は cm）', x: '【考え方】式の各部分が，図形の何にあたるかを調べる。\n正方形は 4 つの辺の長さが等しいから，まわりの長さは $a\\times 4=4a$\nよってまわりの長さ（cm）', f: (a) => 4 * a, g: (a) => a + a + a + a },
          { s: '1 辺が $a$ cm の正方形があります。', e: 'a^{2}', m: '正方形の面積（単位は cm²）', x: '【考え方】式の各部分が，図形の何にあたるかを調べる。\n正方形の面積＝1 辺×1 辺 で，$a\\times a=a^{2}$\nよって面積（cm²）', f: (a) => a * a, g: (a) => { let t = 0; for (let i = 0; i < a; i++) t += a; return t; } },
        ]),
        () => { const k = r.int(2, 5), D = r.pick([6, 8, 10, 12]);
          return r.pick([
            { s: '時速 $x$ km で歩く人がいます。', e: `${k}x`, m: `${k} 時間に歩く道のり（単位は km）`, x: `【考え方】式の形から，速さ・時間・道のりのどの関係かを見る。\n道のり＝速さ×時間 で，時速 $x$ km で ${k} 時間歩くと $x\\times ${k}=${k}x$\nよって道のり（km）`, f: (x) => k * x, g: (x) => { let t = 0; for (let i = 0; i < k; i++) t += x; return t; } },
            { s: '時速 $x$ km で歩く人がいます。', e: `\\frac{${D}}{x}`, m: `${D} km の道のりを歩くのにかかる時間（単位は時間）`, x: `【考え方】式の形から，速さ・時間・道のりのどの関係かを見る。\n時間＝道のり÷速さ で，${D} km の道のりを時速 $x$ km で歩くと $${D}\\div x=\\frac{${D}}{x}$\nよって時間（時間）`, f: (x) => D / x, g: (x) => D * (1 / x) },
          ]); },
        () => { const k = r.int(2, 6);
          return { s: `ある学級の男子は $x$ 人，女子は $y$ 人です。この学級の全員に，画用紙を 1 人 ${k} 枚ずつ配ります。`, e: `${k}(x+y)`, m: '配る画用紙の枚数（単位は枚）',
            x: `【考え方】式の各部分が，場面の何にあたるかを調べる。\n$x+y$ は，男子と女子を合わせた学級全員の人数\n全員に 1 人 ${k} 枚ずつ配るから，${k} をかけて，配る画用紙の枚数（枚）`,
            f: (x, y) => k * (x + y), g: (x, y) => { let t = 0; for (let i = 0; i < x + y; i++) t += k; return t; } }; },
        () => { const p = r.int(1, 4);
          return { s: '定価 $x$ 円の品物があります。', e: `${decStr(F(10 - p, 10))}x`, m: `定価の ${p} 割引きの値段（単位は円）`,
            x: `【考え方】割合の数が，定価の何倍にあたるかを読み取る。\n${p} 割引きは，定価の $\\frac{${p}}{10}=0.${p}$ をひくことだから，定価の $(1-0.${p})=${decStr(F(10 - p, 10))}$ 倍の値段\nよって ${p} 割引きの値段（円）`,
            f: (x) => ((10 - p) * x) / 10, g: (x) => x - (x * p) / 10 }; },
      ];
      const o = r.pick(S)();
      /* 検算：式の値と，場面どおりに数えた値が同じか（いくつかの値で） */
      [[3, 2], [5, 4], [12, 7]].forEach(([u, w]) => { if (Math.abs(o.f(u, w) - o.g(u, w)) > 1e-6) throw new Error('検算NG imi ' + o.e); });
      return { q: `${o.s}このとき，式 $${o.e}$ は何を表していますか。単位もつけて答えなさい。`, a: o.m, e: o.x };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 2 つの一次式 A，B を使った計算 ---- */
  T({ id: 'moji_x_two', unit: 'moji', level: 2, sub: 'keisan', name: '2 つの一次式 A，B を使った式の計算（3A−2B など）',
    kw: '一次式 A B 加減 かっこ 分配法則 2つの式', instr: Q, grid: 1, sp: 16, pts: 4,
    gen(r) {
      const o = tryUntil(() => {
        const A = L(r.nz(-6, 6), r.nz(-9, 9)), B = L(r.nz(-6, 6), r.nz(-9, 9));
        const p = r.pick([2, 3, 4, -1, -2, 1]), q = r.pick([2, 3, -1, -2, -3, -4]);
        return { A, B, p, q, R: lAdd(lSc(A, p), lSc(B, q)) };
      }, (z) => z.R[0].n !== 0 && !(z.p === 1 && z.q === -1) && !lEq(z.A, z.B) && z.R[1].n !== 0);
      const { A, B, p, q, R } = o;
      /* 検算：いくつかの x で，A，B の値から直接計算した値と比べる */
      [-3, 0, 2, 5].forEach((x) => chkEq(lEv(A, x).mul(p).add(lEv(B, x).mul(q)), lEv(R, x), 'two'));
      const cfx = (c, v) => (c === 1 ? v : c === -1 ? '-' + v : c + v);
      const head = cfx(p, 'A') + (q > 0 ? '+' : '-') + (Math.abs(q) === 1 ? 'B' : Math.abs(q) + 'B');
      const pa = (k, P) => (k === 1 ? `(${lt(P)})` : k === -1 ? `-(${lt(P)})` : `${k}(${lt(P)})`);
      const sub = pa(p, A) + (q > 0 ? '+' : '-') + pa(Math.abs(q), B);
      const ex = joinT([termTx(A[0].mul(p), 'x'), tx(A[1].mul(p)), termTx(B[0].mul(q), 'x'), tx(B[1].mul(q))]);
      return { q: `$A=${lt(A)}$，$B=${lt(B)}$ のとき，$${head}$ を計算しなさい。`,
        a: `$${lt(R)}$`,
        e: `【考え方】$A$，$B$ にもとの式を代入し，分配法則でかっこをはずして，同類項をまとめる。\n$${head}=${sub}$\n$=${ex}$\n$=${lt(R)}$` };
    } });

  /* ---- 分数の形の一次式と数の乗除 ---- */
  T({ id: 'moji_x_fracmul', unit: 'moji', level: 2, sub: 'keisan', name: '一次式と数の乗除（分数の形・分数でわる）',
    kw: '一次式 乗法 除法 分数 分配法則 逆数 約分', instr: CAL, grid: 2, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const t = r.pick(['fm', 'mf', 'div', 'neg', 'divn']);
      const base = () => tryUntil(() => L(r.nz(-6, 6), r.nz(-9, 9)), (P) => gcd(Math.abs(P[0].n), Math.abs(P[1].n)) === 1);
      let q, P, op, ee;
      if (t === 'fm' || t === 'mf') {
        const d = r.pick([2, 3, 4, 5, 6]); P = tryUntil(() => L(r.nz(-7, 7), r.nz(-9, 9)), (z) => gcd(gcd(Math.abs(z[0].n), Math.abs(z[1].n)), d) === 1);
        const k = d * r.pick([2, 3, -1, -2]);
        q = t === 'fm' ? `\\frac{${lt(P)}}{${d}}\\times ${txp(F(k))}` : `${txp(F(k))}\\times\\frac{${lt(P)}}{${d}}`;
        if (t === 'mf' && k < 0) q = `${k}\\times\\frac{${lt(P)}}{${d}}`;
        const P0 = P;
        op = (x) => lEv(P0, x).div(d).mul(k);
        P = lSc(P0, F(k, d));
        const mm = k / d;
        ee = `【考え方】分母の $${d}$ と $${txp(F(k))}$ を約分して，かっこの中の各項にかける（分配法則）。\n$${q}=${mm === -1 ? '-' : mm}(${lt(P0)})$\n$=${lt(P)}$`;
      } else if (t === 'div') {
        const f = tryUntil(() => F(r.int(2, 5), r.int(2, 7)), (g) => g.d > 1 && g.n > 1);
        const s = r.sign(), B0 = base(), X = lSc(B0, f.n);
        q = `(${lt(X)})\\div ${txp(f.mul(s))}`;
        op = (x) => lEv(X, x).div(f.mul(s));
        P = lSc(B0, F(f.d * s));
        ee = `【考え方】分数でわるときは，その逆数をかける。\n$${q}=(${lt(X)})\\times ${txp(F(1).div(f.mul(s)))}$\n各項に $${txp(F(1).div(f.mul(s)))}$ をかけて約分すると $${lt(P)}$`;
      } else if (t === 'neg') {
        const f = tryUntil(() => F(r.int(1, 5), r.int(2, 6)), (g) => g.d > 1);
        const s = r.sign(), B0 = base(), X = lSc(B0, f.d);
        q = `${s < 0 ? '-' : ''}\\frac{${f.n}}{${f.d}}(${lt(X)})`;
        op = (x) => lEv(X, x).mul(f).mul(s);
        P = lSc(B0, F(f.n * s));
        ee = `【考え方】かっこの中の各項に分数をかける（分配法則）。分母と約分できる。\n$${q}=${s < 0 ? '-' : ''}${f.n === 1 ? '' : f.n}(${lt(B0)})$\n$=${lt(P)}$`;
      } else {
        const k = r.pick([2, 3, 4, 5, 6]), B0 = base(), X = lSc(B0, k);
        q = `(${lt(X)})\\div(-${k})`;
        op = (x) => lEv(X, x).div(-k);
        P = lSc(B0, F(-1));
        ee = `【考え方】かっこの中の各項を $-${k}$ でわる。負の数でわると符号が変わる。\n$${tx(X[0])}x\\div(-${k})=${termTx(P[0], 'x')}$，$${tx(X[1])}\\div(-${k})=${tx(P[1])}$\nよって $${lt(P)}$`;
      }
      /* 検算：いくつかの x で，もとの式の値と答えの値を比べる */
      [-2, 0, 1, 7].forEach((x) => chkEq(op(x), lEv(P, x), 'fracmul ' + t));
      if (!P[0].isInt || !P[1].isInt || P[0].n === 0) throw new Error('答えが整数係数でない');
      return { q: M$(q), a: M$(lt(P)), e: ee };
    } });

  /* ---- 単位をそろえて数量を表す（速さ・平均・割合） ---- */
  T({ id: 'moji_x_tani', unit: 'moji', level: 2, sub: 'suryo', name: '単位をそろえて数量を表す（速さ・平均・割合）',
    kw: '単位 そろえる 速さ 分速 時速 平均 割合 増える 時間 分 kg g', instr: EXPR, grid: 1, sp: 10, pts: 4,
    gen(r) {
      const k = r.pick([10, 20, 25, 40, 50]), n = r.int(3, 6), pct = r.pick([5, 10, 15, 20, 30]), K = r.int(2, 9), dv = r.pick([3, 4, 6, 8]);
      const z = r.pick([
        { q: '$a$ 時間 $b$ 分を，分の単位で表した時間', a: '$60a+b$（分）', x: '【考え方】単位を分にそろえてから，たす。\n1 時間＝60 分だから，$a$ 時間は $60a$ 分\nこれに $b$ 分をたして $60a+b$（分）', f: (a, b) => 60 * a + b, g: (a, b) => a * 60 + b },
        { q: '$x$ kg の荷物と $y$ g の荷物の重さの合計（g の単位で）', a: '$1000x+y$（g）', x: '【考え方】単位を g にそろえてから，たす。\n1 kg＝1000 g だから，$x$ kg は $1000x$ g\nこれに $y$ g をたして $1000x+y$（g）', f: (a, b) => 1000 * a + b, g: (a, b) => a * 1000 + b },
        { q: `分速 $a$ m で ${k} 分間歩いたときの道のり（km の単位で）`, a: `$${fracV(k, 1000, 'a')}$（km）${altV(k, 1000, 'a')}`, x: `【考え方】道のり＝速さ×時間 で m の道のりを求めてから，km に直す。\n歩いた道のりは $a\\times ${k}=${k}a$（m）\n1000 m＝1 km だから，1000 でわって $${k}a\\div 1000=${fracV(k, 1000, 'a')}$（km）`, f: (a) => F(k, 1000).mul(a).v, g: (a) => (a * k) / 1000 },
        { q: '時速 $x$ km で走る自動車が，1 分間に進む道のり（m の単位で）', a: `$${fracV(1000, 60, 'x')}$（m）${altV(1000, 60, 'x')}`, x: `【考え方】1 時間に進む道のりを m に直し，60 分でわって 1 分間の道のりを求める。\n時速 $x$ km は，1 時間（60 分）に $1000x$ m 進む速さ\n1 分間では $1000x\\div 60=${fracV(1000, 60, 'x')}$（m）`, f: (a) => F(1000, 60).mul(a).v, g: (a) => (a * 1000) / 60 },
        { q: `$a$ L の水から ${K} dL を使ったときの，残りの水の量（dL の単位で）`, a: `$10a-${K}$（dL）`, x: `【考え方】単位を dL にそろえてから，ひく。\n1 L＝10 dL だから，$a$ L は $10a$ dL\nここから ${K} dL をひいて $10a-${K}$（dL）`, f: (a) => 10 * a - K, g: (a) => a * 10 - K },
        { q: `$a$ m のテープを ${dv} 等分したときの，1 本の長さ（cm の単位で）`, a: `$${fracV(100, dv, 'a')}$（cm）${altV(100, dv, 'a')}`, x: `【考え方】単位を cm にそろえてから，等分する。\n1 m＝100 cm だから，$a$ m は $100a$ cm\n${dv} 等分するので $100a\\div ${dv}=${fracV(100, dv, 'a')}$（cm）`, f: (a) => F(100, dv).mul(a).v, g: (a) => (a * 100) / dv },
        { q: '秒速 $a$ m で $x$ 分間走ったときの道のり（m の単位で）', a: '$60ax$（m）', x: '【考え方】秒速なので，時間を秒にそろえてから，道のり＝速さ×時間 を使う。\n1 分＝60 秒だから，$x$ 分は $60x$ 秒\n道のりは $a\\times 60x=60ax$（m）', f: (a, b) => 60 * a * b, g: (a, b) => a * b * 60 },
        { q: '3 回のテストの得点が $a$ 点，$b$ 点，$c$ 点であるときの，3 回の平均点', a: '$\\frac{a+b+c}{3}$（点）', x: '【考え方】平均＝合計÷個数 を使う。\n3 回の得点の合計は $a+b+c$（点）\n3 回で割って $\\frac{a+b+c}{3}$（点）', f: (a, b) => (a + b + 7) / 3, g: (a, b) => (a + b + 7) / 3 },
        { q: `${n} 人の平均体重が $x$ kg の班に，体重 $y$ kg の人が 1 人加わったときの，${n + 1} 人の平均体重`, a: `$\\frac{${n}x+y}{${n + 1}}$（kg）`, x: `【考え方】平均＝合計÷人数 で，合計は 平均×人数 で求める。\nはじめの ${n} 人の体重の合計は $x\\times ${n}=${n}x$（kg）\n1 人加わると，合計は $${n}x+y$（kg），人数は ${n + 1} 人\nよって $(${n}x+y)\\div ${n + 1}=\\frac{${n}x+y}{${n + 1}}$（kg）`, f: (a, b) => (n * a + b) / (n + 1), g: (a, b) => { let t = b; for (let i = 0; i < n; i++) t += a; return t / (n + 1); } },
        { q: `去年 $x$ 人だった参加者が，今年は ${pct} ％ ふえたときの，今年の参加者の人数`, a: `$${decV(F(100 + pct, 100), 'x')}$（人）（$${fracV(100 + pct, 100, 'x')}$ でもよい）`, x: `【考え方】${pct} ％ふえたので，今年は去年の $(1+\\frac{${pct}}{100})$ 倍になる。\n${pct} ％は $\\frac{${pct}}{100}=${decStr(F(pct, 100))}$ だから，$1+${decStr(F(pct, 100))}=${decStr(F(100 + pct, 100))}$（倍）\nよって $x\\times ${decStr(F(100 + pct, 100))}=${decV(F(100 + pct, 100), 'x')}$（人）`, f: (a) => F(100 + pct, 100).mul(a).v, g: (a) => a + (a * pct) / 100 },
      ]);
      [[3, 2], [7, 45], [12, 5]].forEach(([u, w]) => { if (Math.abs(z.f(u, w) - z.g(u, w)) > 1e-9) throw new Error('検算NG tani ' + z.q); });
      return { q: z.q, a: z.a, e: z.x };
    } });

  /* ---- 等式・不等式が表す関係を読み取る ---- */
  T({ id: 'moji_x_kankei_imi', unit: 'moji', level: 2, sub: 'suryo', name: '等式・不等式が表す数量の関係を読み取る',
    kw: '等式 不等式 関係 意味 読み取る 代金 所持金 以上 より小さい', instr: Q, grid: 1, sp: 12, pts: 4, aw: 90,
    gen(r) {
      const k = r.int(2, 5), m = r.int(2, 4), P = r.pick([600, 800, 1000, 1200, 1500]), d = r.pick([20, 30, 40, 50, 60]), S = r.pick([2000, 3000, 5000]), c = r.pick([100, 200, 300, 500]), t = r.int(2, 4);
      const shop = '1 個 $a$ 円のパンと，1 本 $b$ 円の牛乳があります。';
      const bro = '兄の所持金は $x$ 円，弟の所持金は $y$ 円です。';
      const z = r.pick([
        { s: shop, e: `${k}a+${m}b=${P}`, m: `パン ${k} 個と牛乳 ${m} 本の代金の合計は，${P} 円である。`, x: `【考え方】式の各部分が何にあたるかを読み取り，等号（＝）は「等しい」ことを表すと考える。\n$${k}a$ は，1 個 $a$ 円のパン ${k} 個の代金，$${m}b$ は，1 本 $b$ 円の牛乳 ${m} 本の代金\nその合計が ${P} に等しい（＝）から，代金の合計は ${P} 円である。`, f: (a, b) => k * a + m * b === P, g: (a, b) => a * k + b * m - P === 0 },
        { s: shop, e: `${k}a+${m}b<${P}`, m: `パン ${k} 個と牛乳 ${m} 本の代金の合計は，${P} 円より安い。`, x: `【考え方】式の各部分が何にあたるかを読み取り，不等号の向きに注意する。\n$${k}a+${m}b$ は，パン ${k} 個と牛乳 ${m} 本の代金の合計\n$<$ は「より小さい」を表すから，合計は ${P} 円より安い。`, f: (a, b) => k * a + m * b < P, g: (a, b) => P - (a * k + b * m) > 0 },
        { s: shop, e: `${P}-${k}a\\geqq b`, m: `${P} 円を出してパンを ${k} 個買ったときのおつりは，牛乳 1 本の値段以上である（おつりで牛乳が 1 本買える）。`, x: `【考え方】式の各部分が何にあたるかを読み取り，不等号の向きに注意する。\n$${P}-${k}a$ は，${P} 円を出してパン ${k} 個を買ったときのおつり\n$\\geqq$ は「以上」を表すから，おつりは牛乳 1 本の値段 $b$ 円以上である。`, f: (a, b) => P - k * a >= b, g: (a, b) => { let rest = P; for (let i = 0; i < k; i++) rest -= a; return !(rest < b); } },
        { s: shop, e: `a=b+${d}`, m: `パン 1 個の値段は，牛乳 1 本の値段より ${d} 円高い。`, x: `【考え方】式の各部分が何にあたるかを読み取る。\n$a$ はパン 1 個の値段，$b+${d}$ は牛乳 1 本の値段 $b$ 円より ${d} 円高い値段\nこの 2 つが等しいから，パンは牛乳より ${d} 円高い。`, f: (a, b) => a === b + d, g: (a, b) => a - b === d },
        { s: bro, e: `x-y=${c}`, m: `兄の所持金は，弟の所持金より ${c} 円多い。`, x: `【考え方】式の各部分が何にあたるかを読み取る。\n$x-y$ は，兄の所持金から弟の所持金をひいた差\nその差が ${c} 円に等しいから，兄の方が ${c} 円多い。`, f: (x, y) => x - y === c, g: (x, y) => x === y + c },
        { s: bro, e: `x=${t}y`, m: `兄の所持金は，弟の所持金の ${t} 倍である。`, x: `【考え方】式の各部分が何にあたるかを読み取る。\n$${t}y$ は，弟の所持金 $y$ 円の ${t} 倍\nそれが兄の所持金 $x$ 円に等しいから，兄の所持金は弟の ${t} 倍である。`, f: (x, y) => x === t * y, g: (x, y) => x / y === t },
        { s: bro, e: `x+y\\geqq ${S}`, m: `2 人の所持金の合計は，${S} 円以上である。`, x: `【考え方】式の各部分が何にあたるかを読み取り，不等号の向きに注意する。\n$x+y$ は，兄と弟の所持金の合計\n$\\geqq$ は「以上」を表すから，合計は ${S} 円以上である。`, f: (x, y) => x + y >= S, g: (x, y) => !(x + y < S) },
        { s: bro, e: `x-${c}<y+${c}`, m: `兄が弟に ${c} 円わたすと，兄の所持金は弟の所持金より少なくなる。`, x: `【考え方】式の各部分が何にあたるかを読み取り，不等号の向きに注意する。\n$x-${c}$ は，兄が ${c} 円わたしたあとの兄の所持金，$y+${c}$ は，弟が ${c} 円受け取ったあとの弟の所持金\n$<$ は「より小さい」を表すから，わたしたあとの兄の所持金は弟の所持金より少ない。`, f: (x, y) => x - c < y + c, g: (x, y) => { const X = x - c, Y = y + c; return Y > X; } },
      ]);
      /* 検算：いろいろな値で，式と言葉の関係の真偽が一致するか */
      for (let u = 0; u <= 3000; u += 50) for (let w = 50; w <= 1500; w += 50) if (z.f(u, w) !== z.g(u, w)) throw new Error('検算NG kankei ' + z.e);
      return { q: `${z.s}このとき，次の式はどんなことを表していますか。\n$${z.e}$`, a: z.m, e: z.x };
    } });

  /* ================================================================
     応用（level 3）
     ================================================================ */

  /* ---- 図形のまわりの長さ・面積を文字式で（図つき） ---- */
  T({ id: 'moji_x_zukei', unit: 'moji', level: 3, sub: 'suryo', name: '図形のまわりの長さ・面積を文字式で表す（図つき）',
    kw: '図形 まわりの長さ 周 面積 道 三角形 長方形 正方形 文字式 図', instr: Q, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const kind = r.pick(['peri', 'road', 'tri']);
      const shoe = (ps) => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
      const peri = (ps) => ps.reduce((s, p, i) => s + G2.dist(p, ps[(i + 1) % ps.length]), 0);
      if (kind === 'peri') {
        const c = r.int(2, 5), d = r.int(2, 6);
        /* 検算：いくつかの x で，多角形のまわりの長さを座標から求めて比べる */
        const poly = (x) => [[0, 0], [x + d, 0], [x + d, c], [x, c], [x, x], [0, x]];
        [c + 1, c + 3, c + 7].forEach((x) => { if (Math.abs(peri(poly(x)) - (4 * x + 2 * d)) > 1e-9) throw new Error('検算NG peri'); });
        const X = c + r.int(2, 3), k = 5.4 / Math.max(X, 1), m = 0.9;
        const ps = poly(X).map(([u, v]) => [m + u * k, m + v * k]);
        const inn = [m + X * k * 0.5, m + X * k * 0.5];
        const objs = [DK.poly(ps, [], 'soft'), DK.seg(ps[3], [m + X * k, m], { dash: true, w: 1.1 }),
          DK.dimAway(ps[5], ps[0], 'x cm', inn, 0.6), DK.dimAway(ps[1], ps[2], `${c} cm`, inn, 0.6), DK.dimAway([m + X * k, m], ps[1], `${d} cm`, inn, 0.6)];
        return { q: `右の図は，1 辺が $x$ cm の正方形の右側に，縦 ${c} cm，横 ${d} cm の長方形を，下の辺がそろうようにくっつけた図形です。この図形のまわりの長さを，$x$ を使った式で表しなさい。ただし，$x>${c}$ とします。`,
          a: `$4x+${2 * d}$（cm）`,
          e: `【考え方】まわりの長さを，横の辺の合計と縦の辺の合計に分けて求める。\n横の辺は，下の辺が $(x+${d})$ cm で，上側の 2 つの辺 $x$ cm と ${d} cm を合わせた長さも同じだから，合計は $(x+${d})\\times 2$（cm）\n縦の辺は，右側が ${c} cm と $(x-${c})$ cm，左側が $x$ cm だから，合計は $${c}+(x-${c})+x=2x$（cm）\nまわりの長さは $2(x+${d})+2x=4x+${2 * d}$（cm）`,
          fig: DK.fig((X + d) * k + 2 * m, X * k + 2 * m, 24, objs) };
      }
      if (kind === 'road') {
        const h = r.pick([6, 8, 9, 10, 12]), w = r.pick([1, 2, 3].filter((v) => v < h / 3));
        const A = (x) => h * x - w * x - w * h + w * w;      /* 全体 − 縦の道 − 横の道 + 重なり */
        [w + 1, w + 5, 20].forEach((x) => chkEq((h - w) * x - w * (h - w), A(x), 'road'));
        const X = Math.round(h * 1.6), k = 7 / X, m = 0.8;
        const P = (u, v) => [m + u * k, m + v * k];
        const vx = Math.round(X * 0.38), hy = Math.round(h * 0.55);
        const objs = [DK.poly([P(0, 0), P(X, 0), P(X, h), P(0, h)], [], 'none'),
          DK.poly([P(vx, 0), P(vx + w, 0), P(vx + w, h), P(vx, h)], [], 'gray', { w: 1 }),
          DK.poly([P(0, hy), P(X, hy), P(X, hy + w), P(0, hy + w)], [], 'gray', { w: 1 }),
          DK.dimAway(P(0, h), P(0, 0), `${h} m`, P(X / 2, h / 2), 0.6), DK.dimAway(P(0, 0), P(X, 0), 'x m', P(X / 2, h / 2), 0.6),
          DK.dimAway(P(vx, h), P(vx + w, h), `${w} m`, P(X / 2, h / 2), 0.6)];
        return { q: `縦 ${h} m，横 $x$ m の長方形の土地に，右の図のように，幅 ${w} m の道を縦と横に 1 本ずつつくりました（色のついた部分）。道をのぞいた土地の面積を，$x$ を使った式で表しなさい。ただし，道の幅はどこも ${w} m で，$x>${w}$ とします。`,
          a: `$${h - w}x-${(h - w) * w}$（m²）`,
          e: `【考え方】道を土地のはしに寄せて考えると，道をのぞいた土地は 1 つの長方形になる。\n縦は $${h}-${w}=${h - w}$（m），横は $(x-${w})$ m\n面積は $${h - w}(x-${w})$\n$=${h - w}x-${(h - w) * w}$（m²）`,
          fig: DK.fig(X * k + 2 * m, h * k + 2 * m, 26, objs) };
      }
      /* tri：長方形 ABCD の中の △AEF */
      const o = tryUntil(() => ({ h: r.pick([4, 6, 8, 10]), c: r.int(2, 6), e: r.int(1, 7) }), (z) => z.e < z.h && (z.c * (z.h - z.e)) % 2 === 0 && z.e !== z.h / 2);
      const { h, c, e } = o;
      const pts = (x) => [[0, h], [c, 0], [x, e]];
      [c + 1, c + 4, 30].forEach((x) => chkEq(F(Math.round(shoe(pts(x)) * 2), 2), F(h, 2).mul(x).sub(F(c * (h - e), 2)), 'tri 面積'));
      const X = c + Math.max(3, Math.round(h * 0.6)), k = 5 / h, m = 0.9;
      const P = (u, v) => [m + u * k, m + v * k];
      const A = P(0, h), B = P(0, 0), C = P(X, 0), D = P(X, h), E = P(c, 0), Fp = P(X, e), ctr = P(X / 2, h / 2);
      const objs = [DK.poly([A, B, C, D], [], 'none'), DK.poly([A, E, Fp], [], 'soft'),
        DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se'), DK.pt(D, 'D', 'ne'), DK.pt(E, 'E', 's'), DK.pt(Fp, 'F', 'e'),
        DK.dimAway(A, B, `${h} cm`, ctr, 0.6), DK.dimAway(B, E, `${c} cm`, ctr, 0.6), DK.dimAway(Fp, C, `${e} cm`, ctr, 0.6), DK.dimAway(D, A, 'x cm', ctr, 0.6)];
      const cst = c * (h - e) / 2;
      return { q: `右の図のように，縦 ${h} cm，横 $x$ cm の長方形 ABCD があります。辺 BC 上に BE＝${c} cm となる点 E，辺 CD 上に CF＝${e} cm となる点 F をとります。△AEF の面積を，$x$ を使った式で表しなさい。ただし，$x>${c}$ とします。`,
        a: `$${termTx(F(h, 2), 'x')}-${cst}$（cm²）`,
        e: `【考え方】長方形 ABCD の面積から，まわりの 3 つの直角三角形 △ABE，△ECF，△AFD の面積をひく。\n長方形の面積は $${h}\\times x=${h}x$（cm²）\n△ABE＝$\\frac{1}{2}\\times ${c}\\times ${h}=${c * h / 2}$，△ECF＝$\\frac{1}{2}\\times(x-${c})\\times ${e}=\\frac{${e === 1 ? `x-${c}` : `${e}(x-${c})`}}{2}$，△AFD＝$\\frac{1}{2}\\times x\\times ${h - e}=\\frac{${termTx(F(h - e), 'x')}}{2}$\n$${h}x-${c * h / 2}-\\frac{${termTx(F(e), 'x')}-${e * c}}{2}-\\frac{${termTx(F(h - e), 'x')}}{2}$\n$=${h}x-${c * h / 2}-\\frac{${termTx(F(e), 'x')}}{2}+\\frac{${e * c}}{2}-\\frac{${termTx(F(h - e), 'x')}}{2}$\n$=${termTx(F(h, 2), 'x')}-${cst}$（cm²）`,
        fig: DK.fig(X * k + 2 * m, h * k + 2 * m, 26, objs) };
    } });

  /* ---- 紙テープ・画用紙をつなぐ（のりしろ・画びょう） ---- */
  T({ id: 'moji_x_tape', unit: 'moji', level: 3, sub: 'kisoku', name: '紙テープ・画用紙をつなぐ（のりしろ・画びょうの数）',
    kw: '規則性 のりしろ 紙テープ つなぐ 画用紙 画びょう 輪 n枚 文字式', instr: Q, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const kind = r.pick(['line', 'ring', 'pin']), n0 = r.int(12, 40);
      if (kind === 'line' || kind === 'ring') {
        const len = r.pick([10, 12, 15, 18, 20, 25]), g = r.pick([1, 2, 3]);
        /* 検算：1 枚ずつつないで長さを数える */
        const sim = (n) => { let t = len; for (let i = 2; i <= n; i++) t += len - g; return kind === 'ring' ? t - g : t; };
        const ex = kind === 'line' ? lt(L(len - g, g), 'n') : `${len - g}n`;
        for (let n = 2; n <= 12; n++) chkEq(sim(n), kind === 'line' ? (len - g) * n + g : (len - g) * n, 'tape');
        const val = sim(n0);
        if (kind === 'ring') {
          return { q: `長さ ${len} cm の紙テープ $n$ 枚を，のりしろを ${g} cm にして横につなぎ，最後のテープのはしと最初のテープのはしも，のりしろ ${g} cm でつないで輪にします。この輪の長さ（1 周の長さ）を，$n$ を使った式で表しなさい。また，${n0} 枚で輪をつくったときの長さを求めなさい。`,
            a: `$${ex}$（cm），${val} cm`,
            e: `【考え方】テープ $n$ 枚の長さの合計から，のりしろの分をひく。\n輪にするので，のりしろは $n$ か所ある。\n長さは $${len}n-${termTx(F(g), 'n')}=${ex}$（cm）\n$n=${n0}$ のとき $${len - g}\\times ${n0}=${val}$ より ${val} cm` };
        }
        const k = 3.2 / len, hgt = 0.9, objs = [];
        const W = len * k, G = g * k, step = W - G;
        for (let i = 0; i < 3; i++) objs.push(DK.poly([[0.5 + i * step, 1], [0.5 + i * step + W, 1], [0.5 + i * step + W, 1 + hgt], [0.5 + i * step, 1 + hgt]], [], 'white'));
        for (let i = 1; i < 3; i++) objs.push(DK.poly([[0.5 + i * step, 1], [0.5 + i * step + G, 1], [0.5 + i * step + G, 1 + hgt], [0.5 + i * step, 1 + hgt]], [], 'gray', { w: 1 }));
        objs.push(DK.dim([0.5, 1 + hgt], [0.5 + W, 1 + hgt], `${len} cm`, -0.6));
        objs.push(DK.txt([0.5 + step + G / 2, 0.45], `のりしろ ${g} cm`, { sz: 12 }));
        return { q: `長さ ${len} cm の紙テープを，右の図のように，のりしろを ${g} cm にして横に $n$ 枚つなぎます。つないだテープ全体の長さを，$n$ を使った式で表しなさい。また，${n0} 枚つないだときの長さを求めなさい。`,
          a: `$${ex}$（cm），${val} cm`,
          e: `【考え方】テープ $n$ 枚の長さの合計から，のりしろの分をひく。\nのりしろは，つなぎ目の数だけあるから $(n-1)$ か所\n長さは $${len}n-${g === 1 ? '' : g}(n-1)=${ex}$（cm）\n$n=${n0}$ のとき $${len - g}\\times ${n0}+${g}=${val}$ より ${val} cm`,
          fig: DK.fig(0.5 * 2 + W + 2 * step, 3.1, 26, objs) };
      }
      /* pin：画用紙を重ねてはり，重なりに k 個ずつ画びょうをとめる */
      const kp = r.pick([2, 3]);
      const sim = (n) => { const s = new Set(); for (let i = 0; i < n; i++) for (let j = 0; j < kp; j++) { s.add(`${i},${j}`); s.add(`${i + 1},${j}`); } return s.size; };
      for (let n = 1; n <= 12; n++) chkEq(sim(n), kp * (n + 1), 'pin');
      const W = 2.2, H = 2.8, G = 0.4, step = W - G, objs = [];
      for (let i = 0; i < 3; i++) objs.push(DK.poly([[0.6 + i * step, 0.6], [0.6 + i * step + W, 0.6], [0.6 + i * step + W, 0.6 + H], [0.6 + i * step, 0.6 + H]], [], 'white'));
      const ys = kp === 2 ? [0.6 + 0.25, 0.6 + H - 0.25] : [0.6 + 0.25, 0.6 + H / 2, 0.6 + H - 0.25];
      for (let i = 0; i <= 3; i++) {
        const xc = i === 0 ? 0.6 + G / 2 : i === 3 ? 0.6 + 2 * step + W - G / 2 : 0.6 + i * step + G / 2;
        ys.forEach((y) => objs.push(DK.circ([xc, y], 0.11, { fill: 'dark' })));
      }
      return { q: `同じ大きさの長方形の画用紙を，右の図のように，となりの画用紙と少しずつ重ねて，横一列にはっていきます。画びょうは，重なった部分と左右のはしに，それぞれ縦に ${kp} 個ずつとめます。画用紙を $n$ 枚はるときに使う画びょうの個数を，$n$ を使った式で表しなさい。また，${n0} 枚はるときの画びょうの個数を求めなさい。`,
        a: `$${kp}n+${kp}$（個），${kp * (n0 + 1)} 個`,
        e: `【考え方】画びょうをとめる場所の数を数えて，1 か所の個数（${kp} 個）をかける。\n場所は，重なった部分が $(n-1)$ か所と，左右のはしの 2 か所で，あわせて $(n+1)$ か所\n個数は $${kp}(n+1)=${kp}n+${kp}$（個）\n$n=${n0}$ のとき $${kp}\\times ${n0 + 1}=${kp * (n0 + 1)}$ より ${kp * (n0 + 1)} 個`,
        fig: DK.fig(1.2 + W + 2 * step, H + 1.2, 26, objs) };
    } });

  /* ---- 計算のまちがいを見つけて直す ---- */
  T({ id: 'moji_x_mistake', unit: 'moji', level: 3, sub: 'keisan', name: '一次式の計算のまちがいを見つけて正しく計算する',
    kw: 'まちがい 誤り 符号 かっこ 分配法則 分数 通分 説明 一次式', instr: Q, grid: 1, sp: 24, pts: 6, aw: 80,
    gen(r) {
      const head = '次の計算には，まちがいがあります。まちがっているところを説明し，正しく計算しなさい。';
      if (r.chance(0.5)) {
        /* a(px+q)−b(rx+s)：−b×s の符号をまちがえる（s は負） */
        const o = tryUntil(() => ({ a: r.int(2, 5), b: r.int(2, 5), P: L(r.nz(-5, 5), r.nz(-8, 8)), R: L(r.int(1, 5), -r.int(1, 8)) }),
          (z) => z.a * z.P[0].n - z.b * z.R[0].n !== 0 && gcd(z.R[0].n, -z.R[1].n) === 1);
        const { a, b, P, R } = o;
        const good = lAdd(lSc(P, a), lSc(R, -b)), bad = [good[0], good[1].sub(R[1].mul(-b)).add(R[1].mul(b))];
        [-2, 1, 4].forEach((x) => chkEq(lEv(P, x).mul(a).sub(lEv(R, x).mul(b)), lEv(good, x), 'mistake1'));
        if (lEq(good, bad) || good[0].n === 0) return this.gen(r);
        const bs = R[1].mul(-b);   /* 正しくは正の数 */
        const wrongLine = joinT([termTx(P[0].mul(a), 'x'), tx(P[1].mul(a)), termTx(R[0].mul(-b), 'x'), tx(bs.neg())]);
        const goodLine = joinT([termTx(P[0].mul(a), 'x'), tx(P[1].mul(a)), termTx(R[0].mul(-b), 'x'), tx(bs)]);
        const E = `${a}(${lt(P)})-${b}(${lt(R)})`;
        return { q: `${head}\n$${E}$\n$=${wrongLine}$\n$=${lt(bad)}$`,
          a: `かっこをはずすとき，$-${b}\\times(${tx(R[1])})$ を $${tx(bs.neg())}$ としているところがまちがい。正しくは $+${tx(bs)}$。$${E}=${goodLine}=${lt(good)}$`,
          e: `【考え方】かっこをはずすときは，かっこの前の数を中のすべての項にかける。ひく数をかけるときは符号に注意する。\n$-${b}\\times(${tx(R[1])})$ は，負の数に負の数をかけるから $+${tx(bs)}$ になる。\nよって正しくは $${E}$ から $${goodLine}$ となり，$${lt(good)}$` };
      }
      /* 分数の式の差：2 つめの分子の数の項の符号をまちがえる */
      const o = tryUntil(() => { const [d1, d2] = r.sample([2, 3, 4, 5, 6], 2); return { d1, d2, P: L(r.int(1, 5), r.nz(-7, 7)), R: L(r.int(1, 5), -r.int(1, 7)) }; },
        (z) => gcd(gcd(z.P[0].n, Math.abs(z.P[1].n)), z.d1) === 1 && gcd(gcd(z.R[0].n, Math.abs(z.R[1].n)), z.d2) === 1 && lcm(z.d1, z.d2) <= 15 && z.d1 % z.d2 !== 0 && z.d2 % z.d1 !== 0);
      const { d1, d2, P, R } = o, M = lcm(d1, d2), m1 = M / d1, m2 = M / d2;
      const num = lAdd(lSc(P, m1), lSc(R, -m2)), bad = [num[0], num[1].add(R[1].mul(m2)).add(R[1].mul(m2))];
      if (num[0].n === 0 || lEq(num, bad)) return this.gen(r);
      [-3, 0, 2, 5].forEach((x) => chkEq(lEv(P, x).div(d1).sub(lEv(R, x).div(d2)), lEv(num, x).div(M), 'mistake2'));
      const fr = (p) => { const g = gcd(gcd(Math.abs(p[0].n), Math.abs(p[1].n)), M); return g === M ? lt(lSc(p, F(1, M))) : `\\frac{${lt(lSc(p, F(1, g)))}}{${M / g}}`; };
      const c2 = R[1].mul(-m2);  /* 正しくは正の数 */
      const E = `\\frac{${lt(P)}}{${d1}}-\\frac{${lt(R)}}{${d2}}`;
      const step1 = `\\frac{${m1}(${lt(P)})-${m2}(${lt(R)})}{${M}}`;
      const wrongNum = joinT([termTx(P[0].mul(m1), 'x'), tx(P[1].mul(m1)), termTx(R[0].mul(-m2), 'x'), tx(c2.neg())]);
      const goodNum = joinT([termTx(P[0].mul(m1), 'x'), tx(P[1].mul(m1)), termTx(R[0].mul(-m2), 'x'), tx(c2)]);
      return { q: `${head}\n$${E}$\n$=${step1}$\n$=\\frac{${wrongNum}}{${M}}$\n$=${fr(bad)}$`,
        a: `分子のかっこをはずすとき，$-${m2}\\times(${tx(R[1])})$ を $${tx(c2.neg())}$ としているところがまちがい。正しくは $+${tx(c2)}$。$${E}=${step1}=\\frac{${goodNum}}{${M}}=${fr(num)}$`,
        e: `【考え方】通分して 1 つの分数にするとき，ひく分数の分子は，かっこをつけて全体の符号を変える。\n$-${m2}\\times(${tx(R[1])})$ は，負の数に負の数をかけるから $+${tx(c2)}$ になる。\nよって正しくは $${E}$ から $\\frac{${goodNum}}{${M}}$ となり，$${fr(num)}$` };
    } });

  /* ================================================================
     入試（level 4）
     ================================================================ */

  /* ---- 立方体を並べた直方体の，色をぬった部分の面積（図つき） ---- */
  T({ id: 'moji_x_ex_cubes', unit: 'moji', level: 4, sub: 'nyushi', name: '立方体を並べた直方体の色をぬる面の面積（入試）',
    kw: '入試 規則性 立方体 直方体 表面積 色をぬる 床 面の数 文字式 図', instr: Q, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const [a, b] = r.pick([[2, 2], [2, 3], [3, 2], [3, 3], [2, 1], [3, 1], [1, 3]]), n0 = r.int(12, 30);
      /* 検算：立方体を 1 つずつ置いて，床以外で外に出ている面を数える */
      const cnt = (n) => {
        const has = (x, y, z) => x >= 0 && x < n && y >= 0 && y < a && z >= 0 && z < b;
        let s = 0;
        for (let x = 0; x < n; x++) for (let y = 0; y < a; y++) for (let z = 0; z < b; z++) {
          [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([u, v, w]) => {
            if (!has(x + u, y + v, z + w) && !(w === -1 && z === 0)) s++;
          });
        }
        return s;
      };
      for (let n = 1; n <= 9; n++) chkEq(cnt(n), (a + 2 * b) * n + 2 * a * b, 'cubes');
      /* 図：n = 4 のときの斜めから見た図 */
      const nf = 4, dv = [0.5, 0.38], m = 0.5, objs = [];
      const P = (x, y, z) => [m + x + y * dv[0], m + z + y * dv[1]];
      objs.push(DK.poly([P(0, 0, 0), P(nf, 0, 0), P(nf, 0, b), P(0, 0, b)], [], 'white'));
      objs.push(DK.poly([P(0, 0, b), P(nf, 0, b), P(nf, a, b), P(0, a, b)], [], 'soft'));
      objs.push(DK.poly([P(nf, 0, 0), P(nf, a, 0), P(nf, a, b), P(nf, 0, b)], [], 'gray'));
      for (let i = 1; i < nf; i++) { objs.push(DK.seg(P(i, 0, 0), P(i, 0, b), { w: 1 })); objs.push(DK.seg(P(i, 0, b), P(i, a, b), { w: 1 })); }
      for (let j = 1; j < b; j++) { objs.push(DK.seg(P(0, 0, j), P(nf, 0, j), { w: 1 })); objs.push(DK.seg(P(nf, 0, j), P(nf, a, j), { w: 1 })); }
      for (let t = 1; t < a; t++) { objs.push(DK.seg(P(0, t, b), P(nf, t, b), { w: 1 })); objs.push(DK.seg(P(nf, t, 0), P(nf, t, b), { w: 1 })); }
      const fw = nf + a * dv[0] + 2 * m, fh = b + a * dv[1] + 2 * m;
      const dep = a === 1 ? '奥行きは 1 個' : `奥行きに ${a} 個`, hi = b === 1 ? '高さは 1 段' : `高さを ${b} 段`;
      const total = (a + 2 * b) * n0 + 2 * a * b;
      return { q: `1 辺が 1 cm の立方体を，${dep}，${hi}にして，横に $n$ 列並べて直方体をつくり，床の上に置きます（右の図は $n=4$ のとき）。この直方体の表面のうち，床に接している面をのぞいた部分に色をぬります。色をぬる部分の面積を，$n$ を使った式で表しなさい。また，$n=${n0}$ のときの面積を求めなさい。`,
        a: `$${a + 2 * b}n+${2 * a * b}$（cm²），${total} cm²`,
        e: `【考え方】床に接する面をのぞいた面を，前と後ろ，上，左右に分けて，面積を求める。\n前と後ろの面は，それぞれ ${b} cm と $n$ cm を辺とする長方形で，合わせて $${termTx(F(b), 'n')}\\times 2=${termTx(F(2 * b), 'n')}$\n上の面は ${a} cm と $n$ cm を辺とする長方形で $${termTx(F(a), 'n')}$\n左右の面は ${a} cm と ${b} cm を辺とする長方形で，合わせて $${a * b}\\times 2=${2 * a * b}$\n合計は $${a + 2 * b}n+${2 * a * b}$（cm²）で，$n=${n0}$ のとき $${a + 2 * b}\\times ${n0}+${2 * a * b}=${total}$ より ${total} cm²`,
        fig: DK.fig(fw, fh, Math.min(34, Math.floor(210 / fw)), objs) };
    } });

  /* ---- 碁石の数え方を式から読み取る ---- */
  const WAYS = {
    sq: [
      { e: '4(n-1)', v: (n) => 4 * (n - 1), w: '1 辺に並ぶ $n$ 個の碁石から，となりの辺と重なるすみの 1 個を除いた $(n-1)$ 個ずつを 1 つのまとまりとすると，そのまとまりが 4 つある。' },
      { e: '4(n-2)+4', v: (n) => 4 * (n - 2) + 4, w: '4 すみの碁石を除くと，各辺に $(n-2)$ 個ずつあり，それが 4 辺分ある。それに 4 すみの 4 個を加えた。' },
      { e: '2n+2(n-2)', v: (n) => 2 * n + 2 * (n - 2), w: '上と下の辺には $n$ 個ずつあり，左と右の辺には，上下のすみを除いた $(n-2)$ 個ずつある。' },
      { e: '4n-4', v: (n) => 4 * n - 4, w: '4 つの辺に $n$ 個ずつあるとして $4n$ 個と数えると，4 すみの碁石を 2 回ずつ数えているので，その 4 個をひいた。' },
    ],
    tri: [
      { e: '3(n-1)', v: (n) => 3 * (n - 1), w: '1 辺に並ぶ $n$ 個の碁石から，となりの辺と重なる頂点の 1 個を除いた $(n-1)$ 個ずつを 1 つのまとまりとすると，そのまとまりが 3 つある。' },
      { e: '3(n-2)+3', v: (n) => 3 * (n - 2) + 3, w: '3 つの頂点の碁石を除くと，各辺に $(n-2)$ 個ずつあり，それが 3 辺分ある。それに頂点の 3 個を加えた。' },
      { e: '3n-3', v: (n) => 3 * n - 3, w: '3 つの辺に $n$ 個ずつあるとして $3n$ 個と数えると，3 つの頂点の碁石を 2 回ずつ数えているので，その 3 個をひいた。' },
      { e: 'n+(n-1)+(n-2)', v: (n) => n + (n - 1) + (n - 2), w: '底辺に $n$ 個，左の辺に底辺の左はしを除いた $(n-1)$ 個，右の辺に両はしを除いた $(n-2)$ 個ある。' },
    ],
  };
  T({ id: 'moji_x_ex_goishi_way', unit: 'moji', level: 3, sub: 'kisoku', name: '碁石の個数を表した式から数え方を読み取る（説明）',
    kw: '碁石 数え方 式の意味 説明 正方形 正三角形 すみ 重なり 規則性 図', instr: Q, grid: 1, sp: 30, pts: 5, aw: 80,
    gen(r) {
      const sh = r.pick(['sq', 'tri']), z = r.pick(WAYS[sh]), n0 = r.int(12, 40), nf = 5, objs = [];
      /* 検算：図形の周の上の碁石を，座標で全部数える */
      const dots = (n) => {
        const o = [];
        if (sh === 'sq') { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i === 0 || j === 0 || i === n - 1 || j === n - 1) o.push([i, j]); }
        else { for (let j = 0; j < n; j++) for (let i = 0; i + j < n; i++) if (i === 0 || j === 0 || i + j === n - 1) o.push([i + j / 2, j * Math.sqrt(3) / 2]); }
        return o;
      };
      for (let n = 3; n <= 12; n++) chkEq(dots(n).length, z.v(n), 'goishi ' + z.e);
      const sp = 0.85, m = 0.6;
      dots(nf).forEach(([u, v]) => objs.push(DK.circ([m + u * sp, m + v * sp], 0.27, { fill: 'gray' })));
      const ext = dots(nf).reduce((s, [u, v]) => [Math.max(s[0], u), Math.max(s[1], v)], [0, 0]);
      const name = sh === 'sq' ? '正方形' : '正三角形';
      return { q: `碁石を，右の図のように，${name}の各辺に $n$ 個ずつ並ぶようにならべます（図は $n=5$ のとき）。A さんは，碁石の個数を $${z.e}$（個）と表しました。A さんはどのように数えたのか，説明しなさい。また，1 辺に ${n0} 個ずつ並べるときの碁石の個数を求めなさい。`,
        a: `${z.w}　／　$n=${n0}$ のとき $${z.e.replace(/(\d)n/g, '$1\\times n').replace(/(\d)\(/g, '$1\\times(').replace(/n/g, String(n0))}=${z.v(n0)}$（個）`,
        e: `【考え方】式の各部分が，図のどの部分の碁石の個数にあたるかを読み取る。かけ算の形は同じ個数のまとまりがいくつあるか，たし算・ひき算の形は部分に分けて数えたり重なりを引いたりしていることを表す。\nA さんの式 $${z.e}$ は，${z.w}\n$n=${n0}$ を式に代入すると $${z.e.replace(/(\d)n/g, '$1\\times n').replace(/(\d)\(/g, '$1\\times(').replace(/n/g, String(n0))}=${z.v(n0)}$（個）`,
        fig: DK.fig(ext[0] * sp + 2 * m, ext[1] * sp + 2 * m, 26, objs), spec: { sh, e: z.e } };
    } });

  /* ---- 数当て：結果がいつも同じになるようにする ---- */
  T({ id: 'moji_x_ex_trick', unit: 'moji', level: 4, sub: 'nyushi', name: '計算の手順で結果がいつも同じになるようにする（入試）',
    kw: '入試 数当て 手順 いつも同じ 文字式 係数 消える 説明 思いうかべた数', instr: Q, grid: 1, sp: 26, pts: 5,
    gen(r) {
      const C = r.pick([2, 3, 4, 5]), mm = r.int(2, 5), t = r.nz(-6, 9), ord = r.pick(['mul', 'add']), two = true;   /* 入試として，□ が 2 つのほうだけを出す（1 つのほうは残してある） */
      let steps, cst, line;
      if (ord === 'mul') {
        /* x → ×(mm·C) → +(t·C) → ÷C → −mm·x ＝ t */
        const A = mm * C, B = t * C;
        steps = [`その数を ${A} 倍する。`, B > 0 ? `${B} をたす。` : `${-B} をひく。`, `${C} でわる。`];
        cst = t; line = `\\frac{${A}x${B > 0 ? '+' : '-'}${Math.abs(B)}}{${C}}=${lt(L(mm, t))}`;
        const f = (x) => F(A * x + B, C).sub(mm * x);
        [-5, 0, 3, 11].forEach((x) => chkEq(f(x), t, 'trick mul'));
      } else {
        /* x → +s → ×(mm·C) → ÷C → −mm·x ＝ mm·s */
        const s = t, A = mm * C;
        steps = [s > 0 ? `${s} をたす。` : `${-s} をひく。`, `${A} 倍する。`, `${C} でわる。`];
        cst = mm * s; line = `\\frac{${A}(x${s > 0 ? '+' : '-'}${Math.abs(s)})}{${C}}=${mm}(x${s > 0 ? '+' : '-'}${Math.abs(s)})=${lt(L(mm, mm * s))}`;
        const f = (x) => F(A * (x + s), C).sub(mm * x);
        [-5, 0, 3, 11].forEach((x) => chkEq(f(x), cst, 'trick add'));
      }
      if (!two) {
        return { q: `次の手順で計算します。\n手順1　ある数を思いうかべる。\n手順2　${steps[0]}\n手順3　${steps[1]}\n手順4　${steps[2]}\n手順5　手順4の結果から，最初に思いうかべた数の □ 倍をひく。\n最初に思いうかべた数がどんな数であっても，手順5の結果がいつも同じ数になるようにします。□ にあてはまる数と，そのときの手順5の結果を求めなさい。`,
          a: `思いうかべた数を $x$ とすると，手順4の結果は $${line}$。手順5で $x$ の項がなくなればよいから，□ は ${mm}，結果はいつも $${cst}$　（答え □ ${mm}，結果 $${cst}$）` };
      }
      /* 手順2の数を □ にして，結果を指定する（mul の形） */
      const R = r.int(2, 9), A = mm * C, B = R * C;
      const f = (x) => F(A * x + B, C).sub(mm * x);
      [-4, 1, 6].forEach((x) => chkEq(f(x), R, 'trick two'));
      return { q: `次の手順で計算します。\n手順1　ある数を思いうかべる。\n手順2　その数を ア 倍する。\n手順3　イ をたす。\n手順4　${C} でわる。\n手順5　手順4の結果から，最初に思いうかべた数の ${mm} 倍をひく。\n最初に思いうかべた数がどんな数であっても，手順5の結果がいつも ${R} になるようにします。ア，イにあてはまる自然数を求めなさい。`,
        a: `ア ${A}，イ ${B}`,
        e: `【考え方】思いうかべた数を $x$，ア を $p$，イ を $q$ として手順 5 の結果を $x$ で表し，$x$ の項がなくなり，結果が ${R} になるように $p$，$q$ を決める。\n手順4の結果は $\\frac{px+q}{${C}}=\\frac{p}{${C}}x+\\frac{q}{${C}}$\n手順5の結果は $\\frac{p}{${C}}x+\\frac{q}{${C}}-${mm}x=(\\frac{p}{${C}}-${mm})x+\\frac{q}{${C}}$\n$x$ によらず ${R} になるには，$\\frac{p}{${C}}-${mm}=0$ より $p=${A}$，$\\frac{q}{${C}}=${R}$ より $q=${B}$` };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：文字式の表し方・式の値） ---- */
(() => {
  'use strict';
  const Q = '次の問いに答えなさい。';
  const KANA = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
  const LET = ['a', 'b', 'c', 'x', 'y'];
  const OPX = '\\times ', OPD = '\\div ';
  const opName = (o) => (o === OPX ? '×' : '÷');

  /* ---- 検算用：TeX の式（数・文字・×・÷・かっこ・\frac・累乗・省略したかけ算）を読んで，値（Fr）を求める ---- */
  const tokz = (s) => {
    const z = s.replace(/\\[ ,;]/g, '').replace(/\s+/g, '');
    const re = /\\times|\\div|\\frac|\d+(?:\.\d+)?|[a-z]|[(){}^+-]/g, out = [];
    let m, last = 0;
    while ((m = re.exec(z))) { if (m.index !== last) throw new Error('読めない式 ' + s); out.push(m[0]); last = re.lastIndex; }
    if (last !== z.length) throw new Error('読めない式 ' + s);
    return out;
  };
  const val = (s, env) => {
    const t = tokz(s);
    let i = 0;
    const peek = () => t[i];
    const eat = (x) => { if (t[i] !== x) throw new Error('読めない式 ' + s); i++; };
    const isAtom = (x) => x !== undefined && (/^[a-z]$/.test(x) || /^\d/.test(x) || x === '(' || x === '\\frac');
    let expr = null;
    const atom = () => {
      const x = t[i++];
      if (x === '(') { const v = expr(); eat(')'); return v; }
      if (x === '\\frac') { eat('{'); const n = expr(); eat('}'); eat('{'); const d = expr(); eat('}'); return n.div(d); }
      if (/^\d/.test(x)) { const [p, q = ''] = x.split('.'); return F(+(p + q), 10 ** q.length); }
      if (/^[a-z]$/.test(x)) { if (!(x in env)) throw new Error('値がない ' + x); return F(env[x]); }
      throw new Error('読めない式 ' + s);
    };
    const power = () => { let v = atom(); if (peek() === '^') { i++; eat('{'); const n = +t[i++]; eat('}'); v = v.pow(n); } return v; };
    const unary = () => { if (peek() === '-') { i++; return unary().neg(); } return power(); };
    const term = () => {
      let v = unary();
      for (;;) {
        if (peek() === '\\times') { i++; v = v.mul(unary()); } else if (peek() === '\\div') { i++; v = v.div(unary()); } else if (isAtom(peek())) v = v.mul(power()); else return v;
      }
    };
    expr = () => { let v = term(); while (peek() === '+' || peek() === '-') { const o = t[i++], w = term(); v = o === '+' ? v.add(w) : v.sub(w); } return v; };
    const v = expr();
    if (i !== t.length) throw new Error('読めない式 ' + s);
    return v;
  };
  /* 文字に入れる値（3 組）。どの組でも値が等しければ「同じ式」とみなす */
  const ENVS = [
    { a: F(11), b: F(13), c: F(17), d: F(19), m: F(23), n: F(29), x: F(31), y: F(37), z: F(41) },
    { a: F(-3, 2), b: F(5, 7), c: F(-7, 3), d: F(2, 11), m: F(-13, 5), n: F(17, 4), x: F(-19, 6), y: F(23, 9), z: F(-5, 13) },
    { a: F(-43), b: F(47), c: F(-53), d: F(59), m: F(-61), n: F(67), x: F(-71), y: F(73), z: F(-79) },
  ];
  const same = (s, t) => ENVS.every((e) => val(s, e).eq(val(t, e)));
  /* 文字式の表し方の決まりにしたがっているか（×・÷がない，1 を書かない，数は前，同じ文字の積は累乗） */
  const okForm = (s) => {
    if (/\\times|\\div/.test(s)) return false;
    if (/(^|[-+({])1(?=[a-z(]|\\frac)/.test(s)) return false;
    const t = s.replace(/\^\{\d+\}/g, '');
    if (/[a-z)}]\d/.test(t)) return false;
    for (const seg of t.replace(/\\frac/g, ' ').match(/[a-z0-9.]+/g) || []) { const ls = seg.replace(/[0-9.]/g, ''); if (new Set(ls).size !== ls.length) return false; }
    return true;
  };
  /* ×・÷の記号だけで書かれているか（省略したかけ算・分数・累乗がない） */
  const symOnly = (s) => { const t = s.replace(/\\times|\\div/g, ' '); return !/\\frac|\^/.test(t) && !/[0-9a-z)][a-z(]/.test(t) && !/[a-z)]\d/.test(t); };

  /* ================================================================
     文字式の表し方（hyoki）　応用
     ================================================================ */

  /* ---- × と ÷ が混じった 3 つの式を表し，同じ式を見つける ---- */
  T({ id: 'moji_x_g_hyoki_hikaku', unit: 'moji', level: 3, sub: 'hyoki', name: '× と ÷ が混じった式を表し，同じ式を表すものを見つける',
    kw: '文字式 表し方 わり算 かけ算 かっこ 順序 同じ式 くらべる', instr: Q, grid: 1, sp: 22, pts: 6, aw: 110,
    gen(r) {
      const [u, v, w] = r.sample(LET, 3).sort(), k = r.int(2, 9);
      const fams = [
        { eq: [0, 2], e: [[`${u}\\div ${v}\\times ${w}`, `\\frac{${u}${w}}{${v}}`], [`${u}\\div(${v}\\times ${w})`, `\\frac{${u}}{${v}${w}}`], [`${u}\\times ${w}\\div ${v}`, `\\frac{${u}${w}}{${v}}`]] },
        { eq: [0, 2], e: [[`${u}\\div ${v}\\div ${w}`, `\\frac{${u}}{${v}${w}}`], [`${u}\\div(${v}\\div ${w})`, `\\frac{${u}${w}}{${v}}`], [`${u}\\div(${v}\\times ${w})`, `\\frac{${u}}{${v}${w}}`]] },
        { eq: [0, 2], e: [[`${u}\\div ${k}\\times ${v}`, `\\frac{${u}${v}}{${k}}`], [`${u}\\div(${k}\\times ${v})`, `\\frac{${u}}{${k}${v}}`], [`${v}\\div ${k}\\times ${u}`, `\\frac{${u}${v}}{${k}}`]] },
        { eq: [0, 2], e: [[`${k}\\div ${u}\\times ${v}`, `\\frac{${k}${v}}{${u}}`], [`${k}\\div(${u}\\times ${v})`, `\\frac{${k}}{${u}${v}}`], [`${v}\\times ${k}\\div ${u}`, `\\frac{${k}${v}}{${u}}`]] },
        { eq: [0, 2], e: [[`${u}+${v}\\times ${k}`, `${u}+${k}${v}`], [`(${u}+${v})\\times ${k}`, `${k}(${u}+${v})`], [`${v}\\times ${k}+${u}`, `${k}${v}+${u}`]] },
        { eq: [0, 2], e: [[`${u}-${v}\\div ${k}`, `${u}-\\frac{${v}}{${k}}`], [`(${u}-${v})\\div ${k}`, `\\frac{${u}-${v}}{${k}}`], [`${u}-(${v}\\div ${k})`, `${u}-\\frac{${v}}{${k}}`]] },
        { eq: [0, 1], e: [[`${u}\\times(-${k})\\div ${v}`, `-\\frac{${k}${u}}{${v}}`], [`${u}\\div ${v}\\times(-${k})`, `-\\frac{${k}${u}}{${v}}`], [`${u}\\div(${v}\\times(-${k}))`, `-\\frac{${u}}{${k}${v}}`]] },
      ];
      const f = r.pick(fams), ord = r.shuffle([0, 1, 2]), ex = ord.map((i) => f.e[i]);
      /* 検算：答えが決まりどおりで，もとの式と同じ値か。同じ値になる組が，作ったとおり 1 組だけか */
      ex.forEach(([q, a]) => { if (!symOnly(q) || !okForm(a) || !same(q, a)) throw new Error('検算NG hikaku ' + q); });
      const pr = [];
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (same(ex[i][0], ex[j][0])) pr.push([i, j]);
      const want = f.eq.map((i) => ord.indexOf(i)).sort();
      if (pr.length !== 1 || pr[0][0] !== want[0] || pr[0][1] !== want[1]) throw new Error('検算NG hikaku 組');
      return {
        q: `次のア〜ウの式を，それぞれ文字式の表し方にしたがって書きなさい。また，ア〜ウのうち，同じ式を表しているものはどれとどれですか。\n${ex.map(([q], i) => `${KANA[i]}　$${q}$`).join('　　　')}`,
        a: `${ex.map(([, a], i) => `${KANA[i]} $${a}$`).join('，')}。同じ式を表しているのは ${KANA[pr[0][0]]} と ${KANA[pr[0][1]]}`,
        e: `【考え方】かっこの中は先に表す。×，÷ だけの式は左から順に計算する。× は省き，÷ は分数にして，数を前に書く。\n${ex.map(([q, a], i) => `${KANA[i]}：$${q}=${a}$`).join('\n')}\nよって，同じ式を表しているのは ${KANA[pr[0][0]]} と ${KANA[pr[0][1]]}`,
      };
    } });

  /* ---- 表し方のまちがいを見つけて直す ---- */
  T({ id: 'moji_x_g_hyoki_ayamari', unit: 'moji', level: 3, sub: 'hyoki', name: '文字式の表し方のまちがいを見つけて正しく直す',
    kw: '文字式 表し方 まちがい 誤り 直す 累乗 分数 1 を省く 数を前 かっこ', instr: Q, grid: 1, sp: 22, pts: 6, aw: 110,
    gen(r) {
      const L3 = () => r.sample(LET, 3).sort();
      const POOL = [
        () => { const [u, v, w] = L3(); return { q: `${u}\\div ${v}\\times ${w}`, ok: `\\frac{${u}${w}}{${v}}`, bad: `\\frac{${u}}{${v}${w}}`, y: `左から順に計算するから，$${w}$ は分母ではなく分子にかける` }; },
        () => { const [u, v] = L3(); return { q: `${u}\\times(-1)\\times ${v}`, ok: `-${u}${v}`, bad: `-1${u}${v}`, y: '$-1$ との積は，1 を書かずに $-$ だけを書く' }; },
        () => { const [u, v] = L3(); return { q: `${u}\\times ${v}\\times ${u}`, ok: `${u}^{2}${v}`, bad: `2${u}${v}`, y: `$${u}\\times ${u}$ は $2${u}$ ではなく，同じ文字の積だから累乗 $${u}^{2}$ で表す` }; },
        () => { const [u, v] = L3(), k = r.int(2, 9); return { q: `(${u}+${v})\\div ${k}`, ok: `\\frac{${u}+${v}}{${k}}`, bad: `${u}+\\frac{${v}}{${k}}`, y: `かっこの中の式全体を ${k} でわるから，$${u}+${v}$ 全体が分子になる` }; },
        () => { const [u] = L3(), [k, m] = tryUntil(() => [r.int(2, 7), r.int(2, 7)], ([p, q]) => p !== q && gcd(p, q) === 1); return { q: `${u}\\div ${k}\\times ${m}`, ok: `\\frac{${m}${u}}{${k}}`, bad: `\\frac{${u}}{${k * m}}`, y: `左から順に，$${u}\\div ${k}$ に ${m} をかけるから，${m} は分子にかける` }; },
        () => { const [u] = L3(), k = r.pick([2, 4, 5, 7]); return { q: `${u}\\times ${u}\\times ${u}\\div ${k}`, ok: `\\frac{${u}^{3}}{${k}}`, bad: `\\frac{3${u}}{${k}}`, y: `$${u}$ を 3 回かけたものは $3${u}$ ではなく，累乗 $${u}^{3}$ で表す` }; },
        () => { const [u, v] = L3(), k = r.int(2, 9); return { q: `(${u}-${v})\\times ${k}`, ok: `${k}(${u}-${v})`, bad: `${k}${u}-${v}`, y: `$(${u}-${v})$ 全体に ${k} をかけるから，かっこは省けない` }; },
        () => { const [u, v] = L3(), k = r.int(2, 9); return { q: `${u}\\div ${k}\\div ${v}`, ok: `\\frac{${u}}{${k}${v}}`, bad: `\\frac{${u}${v}}{${k}}`, y: `続けて ${k} と $${v}$ でわっているから，どちらも分母にくる` }; },
        () => { const [u, v] = L3(), k = r.int(2, 9); return { q: `${u}\\times ${v}\\times ${k}`, ok: `${k}${u}${v}`, bad: `${u}${v}${k}`, y: `数は文字の前に書く` }; },
        () => { const [u, v] = L3(); return { q: `(${u}+${v})\\times(${u}+${v})`, ok: `(${u}+${v})^{2}`, bad: `2(${u}+${v})`, y: `同じ式の積は 2 倍ではなく，累乗 $(${u}+${v})^{2}$ で表す` }; },
      ];
      const idx = r.sample(POOL.map((_, i) => i), 4), nw = r.pick([1, 2, 2, 3]);
      const wrong = new Set(r.sample([0, 1, 2, 3], nw));
      const ex = idx.map((i, j) => { const z = POOL[i](); return { ...z, w: wrong.has(j), show: wrong.has(j) ? z.bad : z.ok }; });
      /* 検算：正しい書き方は決まりどおりでもとの式と同じ値。示した式が「正しい」のは，値が同じで決まりどおりのときだけ */
      ex.forEach((z) => {
        if (!symOnly(z.q) || !okForm(z.ok) || !same(z.q, z.ok)) throw new Error('検算NG ayamari ok ' + z.q);
        const right = okForm(z.show) && same(z.q, z.show);
        if (right === z.w) throw new Error('検算NG ayamari 判定 ' + z.show);
      });
      return {
        q: `次のア〜エは，×，÷ の記号を使った式を，文字式の表し方にしたがって書き直したものです。まちがっているものをすべて選び，記号で答えなさい。また，選んだものを正しく書き直しなさい。\n${ex.map((z, j) => `${KANA[j]}　$${z.q}$　→　$${z.show}$`).join('\n')}`,
        a: ex.map((z, j) => (z.w ? `${KANA[j]}（正しくは $${z.ok}$）` : null)).filter(Boolean).join('，'),
        e: `【考え方】文字式の表し方の決まり（× を省く，数を前に書く，同じ文字の積は累乗，÷ は分数）にしたがって，もとの式と同じ式になっているかを 1 つずつ調べる。\n${ex.map((z, j) => `${KANA[j]}：` + (z.w ? `${z.y}。正しくは $${z.ok}$` : '正しい')).join('\n')}\nよって ${ex.map((z, j) => (z.w ? KANA[j] : null)).filter(Boolean).join('，')}`,
      };
    } });

  /* ---- 文字式を ×・÷ で表し，同じ式を表すものを選ぶ（大問） ---- */
  T({ id: 'moji_x_g_hyoki_kigo', kind: 'block', unit: 'moji', level: 3, sub: 'hyoki', name: '文字式を ×・÷ の記号で表し，同じ式を表すものを選ぶ（大問）',
    kw: '文字式 記号 × ÷ 表し直す 同じ式 選ぶ 分数 累乗 マイナス 大問',
    gen(r) {
      const [u, v, w] = r.sample(LET, 3).sort(), k = r.int(2, 9);
      const pat = r.pick([
        { num: ['K', u], den: [v, w], neg: r.chance(0.5) },
        { num: ['K', u, u], den: [v], neg: true },
        { num: [u, u, v], den: ['K'], neg: r.chance(0.5) },
        { num: [u], den: ['K', v], neg: true },
        { num: ['K', 'S'], den: [w], neg: false },
        { num: [u, v], den: ['K', w], neg: r.chance(0.5) },
        { num: ['K', u, v], den: [w], neg: r.chance(0.5) },
      ]);
      const ttx = (t, ng) => (t === 'K' ? (ng ? `(-${k})` : String(k)) : t === 'S' ? `(${u}+${v})` : t);
      /* 指数の表 {K, 文字, S: 指数} から，項（数→文字の順→かっこ）の TeX をつくる */
      const mono = (ex, sg) => {
        let s = (ex.K || 0) * sg > 0 ? String(k) : '';
        Object.keys(ex).filter((t) => /^[a-z]$/.test(t) && ex[t] * sg > 0).sort().forEach((t) => { const n = ex[t] * sg; s += t + (n > 1 ? `^{${n}}` : ''); });
        if ((ex.S || 0) * sg > 0) s += ttx('S');
        return s;
      };
      const nota = (ex, neg) => { const nu = mono(ex, 1) || '1', de = mono(ex, -1); return (neg ? '-' : '') + (de ? `\\frac{${nu}}{${de}}` : nu); };
      const facs = [...pat.num.map((t) => ({ t, o: 1 })), ...pat.den.map((t) => ({ t, o: -1 }))];
      const expOf = (fs) => { const ex = {}; fs.forEach((f) => { ex[f.t] = (ex[f.t] || 0) + f.o; }); return ex; };
      const E = nota(expOf(facs), pat.neg);
      const hasK = facs.some((f) => f.t === 'K'), kNum = pat.num.includes('K');
      /* ×，÷ でつなぐ。ng：'none' 符号なし / 'pre' 先頭に (-1)× / 'K' 数を負の数にする */
      const chain = (seq, ng) => (ng === 'pre' ? `(-1)${OPX}` : '') + seq.map((f, i) => (i === 0 ? '' : f.o > 0 ? OPX : OPD) + ttx(f.t, ng === 'K' && f.t === 'K')).join('');
      const grouped = (ng, bad) => {
        const ns = facs.filter((f) => f.o > 0), ds = facs.filter((f) => f.o < 0);
        return (ng === 'pre' ? `(-1)${OPX}` : '') + ns.map((f, i) => (i ? OPX : '') + ttx(f.t, ng === 'K' && f.t === 'K')).join('') + `${OPD}(` + ds.map((f, i) => (i ? (bad ? OPD : OPX) : '') + ttx(f.t, false)).join('') + ')';
      };
      const ngC = pat.neg ? (kNum ? 'K' : 'pre') : 'none';
      const canon = chain(facs, ngC), alt = pat.den.length >= 2 ? grouped(pat.neg ? (kNum ? 'K' : 'pre') : 'none', false) : '';
      if (!okForm(E) || !symOnly(canon) || !same(canon, E) || (alt && (!symOnly(alt) || !same(alt, E)))) throw new Error('検算NG kigo 記号');
      /* 選択肢の候補：同じ式（並べかえ・かっこでまとめる）と，ちがう式（記号を 1 つ入れかえる・かっこの中を ÷ にする・符号を落とす） */
      const ngs = pat.neg ? (hasK ? ['pre', 'K'] : ['pre']) : ['none'];
      const shuf = () => tryUntil(() => r.shuffle(facs).map((f) => ({ ...f })), (s) => s[0].o > 0);
      const cand = [];
      const add = (s, eq, ex, neg) => { if (s !== canon && !cand.some((c) => c.s === s)) cand.push({ s, eq, ex, neg }); };
      for (let i = 0; i < 8; i++) add(chain(shuf(), r.pick(ngs)), true, expOf(facs), pat.neg);
      if (alt) add(grouped(pat.neg ? (kNum ? r.pick(['pre', 'K']) : 'pre') : 'none', false), true, expOf(facs), pat.neg);
      for (let i = 0; i < 10; i++) {
        const s = shuf(), j = r.int(1, s.length - 1);
        s[j].o *= -1;
        const ex = expOf(s);
        if (Object.values(ex).some((n) => n === 0)) continue;
        add(chain(s, r.pick(ngs)), false, ex, pat.neg);
      }
      if (alt) { const ds = facs.filter((f) => f.o < 0); add(grouped(pat.neg ? 'pre' : 'none', true), false, expOf([...facs.filter((f) => f !== ds[1]), { t: ds[1].t, o: 1 }]), pat.neg); }
      if (pat.neg) add(chain(shuf(), 'none'), false, expOf(facs), false);
      cand.forEach((c) => { c.nt = nota(c.ex, c.neg); });
      let opts = null;
      try {
        opts = tryUntil(() => r.sample(cand, 4), (s) => {
          const ne = s.filter((c) => !c.eq);
          return s.length === 4 && ne.length >= 1 && ne.length <= 3 && new Set(ne.map((c) => c.nt)).size === ne.length;
        }, 1000);
      } catch (e) { return this.gen(r); }   /* 選択肢がそろわない（まれ）ときは，式から作り直す */
      /* 検算：選択肢が E と同じかどうかを値で調べ，作ったときの区別と一致するか。ちがう式の表し方も値で照合 */
      opts.forEach((c) => {
        if (!symOnly(c.s) || same(c.s, E) !== c.eq) throw new Error('検算NG kigo 判定 ' + c.s);
        if (!okForm(c.nt) || !same(c.nt, c.s)) throw new Error('検算NG kigo 書き直し ' + c.s);
      });
      const yes = opts.map((c, j) => (c.eq ? KANA[j] : null)).filter(Boolean);
      const no = opts.map((c, j) => (c.eq ? null : `${KANA[j]} $${c.nt}$`)).filter(Boolean);
      return {
        instr: `式 $${E}$ と，下のア〜エの式について，次の問いに答えなさい。\n${opts.map((c, j) => `${KANA[j]}　$${c.s}$`).slice(0, 2).join('　　　')}\n${opts.map((c, j) => `${KANA[j]}　$${c.s}$`).slice(2).join('　　　')}`,
        items: [
          { q: `式 $${E}$ を，×，÷ の記号を使って表しなさい。`, a: `$${canon}$${alt ? `（$${alt}$ などでもよい）` : '（ほかの表し方でもよい）'}`, sp: 14, pts: 4, lv: 2, aw: 75,
            e: `【考え方】分数は（分子）÷（分母）と考え，省かれている × を書きもどす。${pat.neg ? `負の数は $(-1)\\times$ の形か，数を $(-${k})$ の形にして表す。` : ''}\n$${E}$ の分子は ${pat.num.map((t) => (t === 'K' ? String(k) : t === 'S' ? `$(${u}+${v})$` : `$${t}$`)).join('，')}${pat.num.length > 1 ? ' の積' : ''}，分母は ${pat.den.map((t) => (t === 'K' ? String(k) : t === 'S' ? `$(${u}+${v})$` : `$${t}$`)).join('，')}${pat.den.length > 1 ? ' の積' : ''}${pat.neg ? '。全体に $-$ がついている' : ''}\nよって $${canon}$` },
          { q: `ア〜エのうち，式 $${E}$ と同じ式を表しているものをすべて選び，記号で答えなさい。`, a: yes.join('，'), sp: 14, pts: 5, lv: 3,
            e: `【考え方】ア〜エを，それぞれ文字式の表し方にしたがって書き直し，式 $${E}$ と同じになるかを調べる。\n${opts.map((c, j) => `${KANA[j]}：$${c.nt}$` + (c.eq ? '（同じ）' : '（ちがう）')).join('\n')}\nよって ${yes.join('，')}` },
          { q: `ア〜エのうち，式 $${E}$ と同じ式を表していないものを，それぞれ文字式の表し方にしたがって書きなさい。`, a: no.join('，'), sp: 18, pts: 5, lv: 3, aw: 90,
            e: `【考え方】前の問いで同じ式でなかったものを，× を省き，÷ は分数にして，数を前に書く。\n${opts.map((c, j) => (c.eq ? null : `${KANA[j]}：$${c.s}=${c.nt}$`)).filter(Boolean).join('\n')}` },
        ],
      };
    } });

  /* ================================================================
     文字式の表し方（hyoki）　入試
     ================================================================ */

  /* ---- □ に × か ÷ を入れてできる式（かっこのある式） ---- */
  T({ id: 'moji_x_exg_hyoki_shikaku', kind: 'block', unit: 'moji', level: 4, sub: 'nyushi', name: '□ に × か ÷ を入れてできる式を文字式で表す（かっこのある式・入試）',
    kw: '入試 文字式 表し方 □ × ÷ 記号を入れる かっこ 分母 分子 すべて 場合',
    gen(r) {
      const tpls = [
        { s: 'a\\square(b\\square c)\\square d', mk: (o) => `a${o[0]}(b${o[1]}c)${o[2]}d`, ex: (s) => ({ b: s[0], c: s[0] * s[1], d: s[2] }) },
        { s: 'a\\square b\\square(c\\square d)', mk: (o) => `a${o[0]}b${o[1]}(c${o[2]}d)`, ex: (s) => ({ b: s[0], c: s[1], d: s[1] * s[2] }) },
        { s: 'a\\square(b\\square c\\square d)', mk: (o) => `a${o[0]}(b${o[1]}c${o[2]}d)`, ex: (s) => ({ b: s[0], c: s[0] * s[1], d: s[0] * s[2] }) },
      ];
      const T0 = r.pick(tpls), all = [];
      for (let m = 0; m < 8; m++) {
        const s = [m & 4 ? -1 : 1, m & 2 ? -1 : 1, m & 1 ? -1 : 1], o = s.map((x) => (x > 0 ? OPX : OPD)), e = T0.ex(s);
        const nu = 'a' + ['b', 'c', 'd'].filter((t) => e[t] > 0).join(''), de = ['b', 'c', 'd'].filter((t) => e[t] < 0).join('');
        const nt = de ? `\\frac{${nu}}{${de}}` : nu, q = T0.mk(o);
        /* 検算：□ に記号を入れた式と，指数から作った表し方が同じ値か */
        if (!okForm(nt) || !same(q, nt)) throw new Error('検算NG shikaku ' + q);
        all.push({ o, e, nt, q, nu, de, name: o.map(opName).join('，') });
      }
      if (new Set(all.map((z) => z.nt)).size !== 8) throw new Error('検算NG shikaku 重なり');
      /* (1) かっこを無視して左から計算すると答えがかわる入れ方 */
      const A0 = tryUntil(() => r.pick(all), (z) => !same(z.q.replace(/[()]/g, ''), z.nt));
      const A1 = tryUntil(() => r.pick(all), (z) => z !== A0 && z.de.length >= 1);
      const hit1 = all.filter((z) => same(z.q, A1.nt));
      if (hit1.length !== 1 || hit1[0] !== A1) throw new Error('検算NG shikaku 逆');
      const [X, Y] = r.sample(['b', 'c', 'd'], 2);
      const hits = all.filter((z) => z.e[X] > 0 && z.e[Y] < 0);
      /* 検算：表し方の文字列で，X が分子，Y が分母にあるものを別に数える */
      const hits2 = all.filter((z) => z.nu.includes(X) && z.de.includes(Y));
      if (hits.length !== 2 || hits2.length !== 2 || hits.some((z, i) => z !== hits2[i])) throw new Error('検算NG shikaku 条件');
      return {
        instr: `式 $${T0.s}$ の 3 つの □ に，× か ÷ の記号を 1 つずつ入れて式をつくります。同じ記号を何回使ってもかまいません。次の問いに答えなさい。`,
        items: [
          { q: `□ に，左から順に ${A0.name} を入れてできる式を，文字式の表し方にしたがって書きなさい。`, a: `$${A0.nt}$`, sp: 16, pts: 4, lv: 3,
            e: `【考え方】□ に記号を入れた式をつくり，かっこの中を先にまとめてから，÷ のうしろは分母に，× は分子にして，分数の形で書く。\n$${A0.q}$\n${A0.de ? `$${A0.de.split('').join('$，$')}$ は分母，残りの文字は分子にくる` : 'わる文字がないので，分母はない'}から $${A0.nt}$` },
          { q: `文字式の表し方にしたがって書くと $${A1.nt}$ になるのは，□ に左から順にどの記号を入れたときですか。`, a: `左から ${A1.name}（$${A1.q}=${A1.nt}$）`, sp: 18, pts: 5, lv: 4, aw: 75,
            e: `【考え方】$b$，$c$，$d$ のそれぞれが分子・分母のどちらにあるかから，□ に入れる記号を決める。\n$${A1.nt}$ では ${['b', 'c', 'd'].map((t) => `$${t}$ は${A1.e[t] > 0 ? '分子' : '分母'}`).join('，')}\n× でかける文字は分子に，÷ でわる文字は分母にくる。かっこの前が ÷ のときは，かっこの中の × と ÷ の役わりが入れかわる（かっこの中で × の文字は分母，÷ の文字は分子）。\nこうなるように，かっこの前後の ÷ や × を選ぶと，左から ${A1.name}\n確かめると $${A1.q}=${A1.nt}$` },
          { q: `□ への記号の入れ方は 8 通りあります。そのうち，文字式の表し方にしたがって書いたときに，$${X}$ が分子に，$${Y}$ が分母にある式をすべて書きなさい。`,
            a: hits.map((z) => `$${z.nt}$（左から ${z.name}）`).join('，'), sp: 24, pts: 6, lv: 4, aw: 110,
            e: `【考え方】8 通りの入れ方を 1 つずつ文字式の表し方で書き，$${X}$ が分子，$${Y}$ が分母にあるものを選ぶ。\n$${X}$ が分子，$${Y}$ が分母になる入れ方は，残りの 1 つの文字が分子か分母かで 2 通りある。\n${hits.map((z) => `左から ${z.name}：$${z.q}=${z.nt}$`).join('\n')}` },
        ],
      };
    } });

  /* ---- 3 つの数・文字を並べて × か ÷ を入れ，同じ式になるものを数える ---- */
  T({ id: 'moji_x_exg_hyoki_narabe', unit: 'moji', level: 4, sub: 'nyushi', name: '3 つの文字を並べて × か ÷ を入れた式のうち，同じ式になるもの（入試）',
    kw: '入試 文字式 表し方 並べる × ÷ 同じ式 何通り すべて書く 分母 分子', instr: Q, grid: 1, sp: 30, pts: 6, aw: 130,
    gen(r) {
      const useK = r.chance(0.5), k = r.int(2, 9);
      const el = useK ? [String(k), ...r.pick([['a', 'b'], ['x', 'y']])] : r.pick([['a', 'b', 'c'], ['x', 'y', 'z']]);
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], all = [];
      perms.forEach((p) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([s1, s2]) => {
        const q = el[p[0]] + (s1 > 0 ? OPX : OPD) + el[p[1]] + (s2 > 0 ? OPX : OPD) + el[p[2]];
        const e = { [el[p[0]]]: 1, [el[p[1]]]: s1, [el[p[2]]]: s2 };
        const nu = el.filter((t) => e[t] > 0).join(''), de = el.filter((t) => e[t] < 0).join('');
        all.push({ q, nt: de ? `\\frac{${nu}}{${de}}` : nu, nd: de.length, nuL: el.filter((t) => e[t] > 0), deL: el.filter((t) => e[t] < 0) });
      }));
      const tg = tryUntil(() => r.pick(all), (z) => z.nd >= 1);
      const hits = all.filter((z) => z.nt === tg.nt);
      /* 検算：24 通りの式を値で調べ，目的の式と同じ値になるものを数え直す */
      const hits2 = all.filter((z) => same(z.q, tg.nt));
      if (!okForm(tg.nt) || hits.length !== hits2.length || hits.some((z, i) => z !== hits2[i])) throw new Error('検算NG narabe');
      const exs = tryUntil(() => r.sample(all.filter((z) => z.nt !== tg.nt && z.nd >= 1), 2), (s) => s[0].nt !== s[1].nt);
      const elTx = el.map((t) => `$${t}$`).join('，');
      return {
        q: `${elTx} の 3 つを 1 回ずつ使って 1 列に並べ，その間の 2 か所に × か ÷ の記号を 1 つずつ入れて，$${exs[0].q}$ や $${exs[1].q}$ のような式をつくります。このようにしてできる式のうち，文字式の表し方にしたがって書くと $${tg.nt}$ になるものは何通りありますか。また，それらの式をすべて書きなさい。`,
        a: `${hits.length} 通り。${hits.map((z) => `$${z.q}$`).join('，')}`,
        e: `【考え方】$${tg.nt}$ で分子にある文字・数と分母にある文字・数を調べ，24 通りの式のうちそうなるものを探す。\n$${tg.nt}$ は，${tg.nuL.map((t) => `$${t}$`).join('，')} が分子，${tg.deL.map((t) => `$${t}$`).join('，')} が分母にある式\n分母にあるものは ÷ でわり，分子にあるものは × でかける式を選ぶ（わる順やかける順がちがっても，同じ式になることがある）。\n${hits.map((z) => `$${z.q}$`).join('，')} の ${hits.length} 通り`,
      };
    } });

  /* ================================================================
     式の値（atai）　応用
     ================================================================ */

  /* ---- 負の数・分数を代入した式の値の大小 ---- */
  T({ id: 'moji_x_g_atai_daisho', unit: 'moji', level: 3, sub: 'atai', name: '負の数・分数を代入したときの式の値の大小',
    kw: '式の値 代入 大小 負の数 分数 累乗 逆数 もっとも大きい 小さい順', instr: Q, grid: 1, sp: 24, pts: 6, aw: 110,
    gen(r) {
      const xv = r.pick([F(-2), F(-3), F(-1, 2), F(-1, 3), F(-2, 3), F(-3, 2)]);
      const POOL = [
        { e: 'x', f: (x) => x }, { e: '-x', f: (x) => x.neg() }, { e: 'x^{2}', f: (x) => x.pow(2) }, { e: '-x^{2}', f: (x) => x.pow(2).neg() },
        { e: 'x^{3}', f: (x) => x.pow(3) }, { e: '(-x)^{3}', f: (x) => x.neg().pow(3) }, { e: '\\frac{1}{x}', f: (x) => F(1).div(x) },
        { e: '-\\frac{1}{x}', f: (x) => F(1).div(x).neg() }, { e: '2x+1', f: (x) => x.mul(2).add(1) }, { e: '1-x', f: (x) => F(1).sub(x) },
        { e: '\\frac{x}{2}', f: (x) => x.div(2) }, { e: '\\frac{2}{x}', f: (x) => F(2).div(x) },
      ];
      const mode = r.pick(['mm', 'mm', 'ord']), n = mode === 'mm' ? 5 : 4;
      const ch = tryUntil(() => r.sample(POOL, n), (s) => { const vs = s.map((z) => z.f(xv)); return vs.every((p, i) => vs.every((q, j) => i === j || !p.eq(q))); });
      /* 検算：式の文字列を読み直して代入した値と，関数で求めた値を照合 */
      const vs = ch.map((z) => { const v = val(z.e, { x: xv }); chkEq(v, z.f(xv), 'daisho ' + z.e); return v; });
      const idx = vs.map((_, i) => i).sort((i, j) => vs[i].cmp(vs[j]));
      const list = ch.map((z, i) => `${KANA[i]}　$${z.e}$`).join('　　　');
      const vals = ch.map((z, i) => `${KANA[i]} $${tx(vs[i])}$`).join('，');
      const lines = ch.map((z, i) => `${KANA[i]}：$${z.e === 'x' ? `x=${tx(vs[i])}` : `${z.e.replace(/\{x\}/g, `{${tx(xv)}}`).replace(/x/g, `(${tx(xv)})`)}=${tx(vs[i])}`}$`).join('\n');
      if (mode === 'mm') {
        return { q: `$x=${tx(xv)}$ のとき，次のア〜オの式のうち，値がもっとも大きいものと，もっとも小さいものを，それぞれ記号で答えなさい。\n${list}`,
          a: `もっとも大きいもの ${KANA[idx[n - 1]]}，もっとも小さいもの ${KANA[idx[0]]}`,
          e: `【考え方】それぞれの式の $x$ に $${tx(xv)}$ を，かっこをつけて代入して値を求め，大小を比べる。\n${lines}\nよって，もっとも大きいものは ${KANA[idx[n - 1]]}，もっとも小さいものは ${KANA[idx[0]]}` };
      }
      return { q: `$x=${tx(xv)}$ のとき，次のア〜エの式の値を，小さい順に左から並べ，記号で答えなさい。\n${list}`,
        a: `${idx.map((i) => KANA[i]).join('，')}`,
        e: `【考え方】それぞれの式の $x$ に $${tx(xv)}$ を，かっこをつけて代入して値を求め，小さい順に並べる。\n${lines}\n値の小さい順に ${idx.map((i) => KANA[i]).join('，')}` };
    } });

  /* ---- 代入のまちがいを見つけて直す ---- */
  T({ id: 'moji_x_g_atai_ayamari', unit: 'moji', level: 3, sub: 'atai', name: '式の値の求め方のまちがいを見つけて正しく求める',
    kw: '式の値 代入 まちがい 誤り かっこ 負の数 2乗 累乗 分数 説明', instr: Q, grid: 1, sp: 26, pts: 6, aw: 130,
    gen(r) {
      const V = [
        () => { const k = r.int(2, 6); return { e: '-x^{2}', env: { x: F(-k) }, at: `$x=${-k}$`, work: `-x^{2}=-(${-k})^{2}=${k * k}`, model: `(${-k})^{2}`, right: `-(${-k})^{2}`, st: `=-${k * k}`,
          why: `$-(${-k})^{2}$ は，$(${-k})^{2}=${k * k}$ に $-$ をつけた数なので，$${k * k}$ とするのはまちがい。` }; },
        () => { const k = r.int(2, 6), p = r.int(2, 9), q = r.int(2, 5); return { e: `${p}-${q}x`, env: { x: F(-k) }, at: `$x=${-k}$`, work: `${p}-${q}x=${p}-${q}-${k}=${p - q - k}`, model: `${p}-${q}-${k}`, right: `${p}-${q}\\times(-${k})`, st: `=${p}+${q * k}=${p + q * k}`,
          why: `$${q}x$ は $${q}\\times x$ のことなので，$${q}\\times(-${k})$ と，かっこをつけて代入しなければならないのに，$${q}-${k}$ としているのがまちがい。` }; },
        () => { const k = r.int(2, 6); return { e: 'x^{2}', env: { x: F(-k) }, at: `$x=${-k}$`, work: `x^{2}=-${k}^{2}=${-k * k}`, model: `-${k}^{2}`, right: `(-${k})^{2}`, st: `=${k * k}`,
          why: `負の数を代入するときは，かっこをつけて $(-${k})^{2}$ としなければならない。$-${k}^{2}$ は $-(${k}\\times ${k})$ のことなので，まちがい。` }; },
        () => { const [p, q] = tryUntil(() => [r.int(1, 4), r.int(2, 5)], ([a, b]) => a !== b && gcd(a, b) === 1); const c = p * r.int(2, 4);
          const xx = F(-p, q); return { e: `\\frac{${c}}{x}`, env: { x: xx }, at: `$x=${tx(xx)}$`, work: `\\frac{${c}}{x}=${c}\\times(${tx(xx)})=${tx(F(c).mul(xx))}`, model: `${c}\\times(${tx(xx)})`, right: `${c}\\div(${tx(xx)})=${c}\\times(${tx(F(1).div(xx))})`, st: `=${tx(F(c).div(xx))}`,
            why: `$\\frac{${c}}{x}$ は $${c}\\div x$ のことなので，$${c}$ を $${tx(xx)}$ でわらなければならないのに，かけているのがまちがい。` }; },
        () => { const k = r.int(2, 5), m = r.int(2, 4); return { e: `${k}x^{2}`, env: { x: F(-m) }, at: `$x=${-m}$`, work: `${k}x^{2}=(${k}\\times(-${m}))^{2}=${k * k * m * m}`, model: `(${k}\\times(-${m}))^{2}`, right: `${k}\\times(-${m})^{2}`, st: `=${k}\\times ${m * m}=${k * m * m}`,
          why: `$${k}x^{2}$ は $${k}\\times x\\times x$ のことで，2 乗するのは $x$ だけなのに，$${k}x$ 全体を 2 乗しているのがまちがい。` }; },
        () => { const p = r.int(2, 9), q = r.int(1, 9); return { e: '-a+b', env: { a: F(-p), b: F(q) }, at: `$a=${-p}$，$b=${q}$`, work: `-a+b=-${p}+${q}=${q - p}`, model: `-${p}+${q}`, right: `-(-${p})+${q}`, st: `=${p}+${q}=${p + q}`,
          why: `$-a$ は $(-1)\\times a$ のことなので，$a=${-p}$ を代入すると $-(-${p})=${p}$ になるのに，$-${p}$ としているのがまちがい。` }; },
        () => { const p = r.int(2, 5), q = r.int(2, 5); return { e: 'ab^{2}', env: { a: F(p), b: F(-q) }, at: `$a=${p}$，$b=${-q}$`, work: `ab^{2}=${p}\\times(-${q})\\times 2=${-2 * p * q}`, model: `${p}\\times(-${q})\\times 2`, right: `${p}\\times(-${q})^{2}`, st: `=${p}\\times ${q * q}=${p * q * q}`,
          why: `$b^{2}$ は $b\\times b$ のことなのに，$b\\times 2$ として計算しているのがまちがい。` }; },
      ];
      const z = r.pick(V)();
      /* 検算：正しい値（式を読んで代入）と，正しい計算の式の値が一致し，A さんの値（まちがった考え方の式の値）とはちがう */
      const good = val(z.e, z.env), wrongV = val(z.model, {});
      const work = z.work.split('='), shown = val(work[work.length - 1], {});
      z.right.split('=').forEach((s) => chkEq(val(s, {}), good, 'atai ayamari right'));
      chkEq(wrongV, shown, 'atai ayamari wrong');
      if (good.eq(wrongV)) throw new Error('検算NG atai ayamari 同じ値');
      return {
        q: `${z.at} のとき，式 $${z.e}$ の値を，A さんは次のように求めました。\n$${z.work}$\nA さんの求め方のまちがいを説明し，正しい値を求めなさい。`,
        a: `${z.why}正しくは $${z.right}=${tx(good)}$`,
        e: `【考え方】文字に負の数や分数を代入するときは，かっこをつけて，式の意味（累乗・かけ算・わり算）にしたがって計算する。\n${z.why}\n正しい計算は $${z.right}$\n$${z.st}$`,
      };
    } });

  /* ---- 式の値を表にして変化を読む（大問） ---- */
  T({ id: 'moji_x_g_atai_hyou', kind: 'block', unit: 'moji', level: 3, sub: 'atai', name: '式の値を表にして，値の変わり方を読み取る（大問）',
    kw: '式の値 表 代入 変わり方 ずつ増える 減る 規則 はじめて こえる 大問',
    gen(r) {
      const p = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), q = r.nz(-9, 9), form = r.pick(['pq', 'qp']);
      const E = form === 'pq' ? polyTx([[p, 'x']], q) : `${q}${p > 0 ? '+' : '-'}${Math.abs(p)}x`;
      const f = (x) => p * x + q;
      const xs = [-3, -2, -1, 0, 1, 2, 3];
      /* 検算：表の値を，式を読み直して代入した値と照合 */
      xs.forEach((x) => chkEq(val(E, { x: F(x) }), f(x), 'hyou 表'));
      const bl = tryUntil(() => r.sample([0, 1, 2, 3, 4, 5, 6], 3).sort((a, b) => a - b), (s) => s[0] <= 2 && s.some((i) => i >= 4));
      const rows = [['$x$', ...xs.map((x) => `$${x}$`)], [`$${E}$`, ...xs.map((x, i) => (bl.includes(i) ? KANA[bl.indexOf(i)] : `$${f(x)}$`))]];
      /* (3) 表のつづき：はじめて N をこえる（下まわる）x */
      const x0 = r.int(7, 13), N = p < 0 ? f(x0) + r.int(1, -p) : f(x0) - r.int(1, p);
      let hit = null;
      for (let x = 4; x <= 100 && hit === null; x++) if (p < 0 ? f(x) < N : f(x) > N) hit = x;
      if (hit !== x0) throw new Error('検算NG hyou はじめて');
      const dir = p > 0 ? '大きく' : '小さく';
      return {
        instr: `式 $${E}$ について，$x$ にいろいろな数を代入して，式の値を調べたところ，下の表のようになりました。次の問いに答えなさい。`,
        fig: { t: 'table', p: { rows } },
        items: [
          { q: `表の ${bl.map((_, j) => KANA[j]).join('，')} にあてはまる数を，それぞれ求めなさい。`, a: bl.map((i, j) => `${KANA[j]} $${f(xs[i])}$`).join('，'), sp: 16, pts: 4, lv: 2,
            e: `【考え方】空らんの $x$ の値を，式 $${E}$ に代入して計算する。負の数にはかっこをつける。\n${bl.map((i, j) => `${KANA[j]}：$x=${xs[i]}$ のとき $${p}\\times ${txp(F(xs[i]))}${q > 0 ? '+' : '-'}${Math.abs(q)}=${f(xs[i])}$`).join('\n')}` },
          { q: `$x$ の値が 1 ずつ増えると，式の値はどのように変わりますか。また，そうなるわけを，式 $${E}$ の形をもとに説明しなさい。`,
            a: `$${Math.abs(p)}$ ずつ${p > 0 ? '増える' : '減る'}。（わけ）$x$ が 1 増えると，$${termX(p)}$ の部分は $${Math.abs(p)}$ だけ${p > 0 ? '増え' : '減り'}，数の項 $${q}$ は変わらないから。`, sp: 24, pts: 5, lv: 3, aw: 110,
            e: `【考え方】$x$ が 1 増えたときに，式の各項がどう変わるかを調べる。\n$x$ が 1 増えると，$${termX(p)}$ の部分は $${Math.abs(p)}$ だけ${p > 0 ? '増え' : '減り'}，数の項 $${q}$ は変わらない。\nよって式の値は $${Math.abs(p)}$ ずつ${p > 0 ? '増える' : '減る'}。（表でも，右へ 1 つ進むごとに $${Math.abs(p)}$ ずつ${p > 0 ? '増え' : '減っ'}ている）` },
          { q: `$x$ の値を 4，5，6，… と 1 ずつ大きくしていくとき，式の値がはじめて $${N}$ より${dir}なるのは，$x$ がいくつのときですか。`,
            a: `$x=${x0}$`, sp: 22, pts: 5, lv: 3, aw: 75,
            e: `【考え方】$x$ が 1 増えるごとに式の値は $${Math.abs(p)}$ ずつ${p > 0 ? '増える' : '減る'}ことを使い，$x=4$ から順に調べる。\n$x=4$ のとき $${f(4)}$ で，そこから $${Math.abs(p)}$ ずつ${p > 0 ? '増えて' : '減って'}いく。\n$x=${x0 - 1}$ のとき $${f(x0 - 1)}$ は $${N}$ より${dir}なっていないが，$x=${x0}$ のとき $${f(x0)}$ は $${N}$ より${dir}なる。\nよって $x=${x0}$` },
        ],
      };
    } });
  function termX(p) { return p === 1 ? 'x' : p === -1 ? '-x' : `${p}x`; }

  /* ================================================================
     式の値（atai）　入試
     ================================================================ */

  /* 解説用：条件（a<0<b，a<b<0，b<0<a の順）ごとの a，b の符号と，式の符号の理由 */
  const SGA = ['負', '負', '正'], SGB = ['正', '負', '負'];
  const fugoWhy = (e, i) => {
    const sA = SGA[i], sB = SGB[i], pr = (x, y) => (x === y ? '正' : '負'), rv = (s) => (s === '正' ? '負' : '正'), lt0 = i !== 2;
    const both = '正にも負にもなる';
    switch (e) {
      case 'ab': return `$a$ は${sA}，$b$ は${sB}の数だから，積 $ab$ はつねに${pr(sA, sB)}`;
      case 'a+b': return sA === sB ? `$a$，$b$ はどちらも${sA}の数だから，和もつねに${sA}` : `$a$ は${sA}，$b$ は${sB}の数で，和は絶対値によって${both}`;
      case 'a-b': return `$a${lt0 ? '<' : '>'}b$ だから，$a-b$ はつねに${lt0 ? '負' : '正'}`;
      case 'b-a': return `$a${lt0 ? '<' : '>'}b$ だから，$b-a$ はつねに${lt0 ? '正' : '負'}`;
      case 'a^{2}b': return `$a^{2}$ は正だから，$a^{2}b$ の符号は $b$ と同じで，つねに${sB}`;
      case 'ab^{2}': return `$b^{2}$ は正だから，$ab^{2}$ の符号は $a$ と同じで，つねに${sA}`;
      case '-ab': return `$ab$ は${pr(sA, sB)}だから，$-ab$ はつねに${rv(pr(sA, sB))}`;
      case '\\frac{a}{b}': return `商の符号は積と同じ。$a$ は${sA}，$b$ は${sB}の数だから，つねに${pr(sA, sB)}`;
      case 'a^{2}-b': return sB === '負' ? '$a^{2}$ は正，$-b$ も正だから，つねに正' : `$a^{2}$ は正，$-b$ は負だから，${both}`;
      case 'b-a^{2}': return sB === '負' ? '$b$ は負，$-a^{2}$ も負だから，つねに負' : `$b$ は正，$-a^{2}$ は負だから，${both}`;
      case 'a^{3}': return `$a$ は${sA}の数だから，$a^{3}$ もつねに${sA}`;
      case 'ab-a': return sB === '正' ? `$ab-a=a(b-1)$ で，$b-1$ は正にも負にもなるから，${both}` : `$ab-a=a(b-1)$ で，$a$ は${sA}，$b-1$ は負だから，つねに${pr(sA, '負')}`;
      case 'b^{2}-a': return sA === '負' ? '$b^{2}$ は正，$-a$ も正だから，つねに正' : `$b^{2}$ は正，$-a$ は負だから，${both}`;
      case '\\frac{1}{a}+\\frac{1}{b}': return sA === sB ? `$\\frac{1}{a}$，$\\frac{1}{b}$ はどちらも${sA}の数だから，和もつねに${sA}` : `$\\frac{1}{a}$ と $\\frac{1}{b}$ は符号がちがうから，和は${both}`;
      case 'a-2b': return sA === sB ? `$a$ は${sA}，$-2b$ は${rv(sB)}だから，${both}` : `$a$ は${sA}，$-2b$ も${sA}だから，つねに${sA}`;
      case 'a+b^{2}': return sA === '正' ? '$a$ は正，$b^{2}$ も正だから，つねに正' : `$a$ は負，$b^{2}$ は正だから，${both}`;
      default: return '';
    }
  };

  /* ---- a，b の符号の条件から，式の値の符号を判断する ---- */
  T({ id: 'moji_x_exg_atai_fugo', unit: 'moji', level: 4, sub: 'nyushi', name: '文字の符号の条件から，値がつねに正（負）になる式を選ぶ（入試）',
    kw: '入試 式の値 符号 正 負 つねに 不等号 a<0<b 選ぶ', instr: Q, grid: 1, sp: 22, pts: 6, aw: 60,
    gen(r) {
      const CS = [
        { tx: 'a<0<b', ok: (a, b) => a < 0 && b > 0 },
        { tx: 'a<b<0', ok: (a, b) => a < b && b < 0 },
        { tx: 'b<0<a', ok: (a, b) => b < 0 && a > 0 },
      ];
      const ci = r.int(0, 2), C = CS[ci];
      /* 手で調べた分類（p 正・n 負・m どちらにもなる），条件 a<0<b，a<b<0，b<0<a の順 */
      const POOL = [
        { e: 'ab', c: 'npn' }, { e: 'a+b', c: 'mnm' }, { e: 'a-b', c: 'nnp' }, { e: 'b-a', c: 'ppn' }, { e: 'a^{2}b', c: 'pnn' },
        { e: 'ab^{2}', c: 'nnp' }, { e: '-ab', c: 'pnp' }, { e: '\\frac{a}{b}', c: 'npn' }, { e: 'a^{2}-b', c: 'mpp' }, { e: 'b-a^{2}', c: 'mnn' },
        { e: 'a^{3}', c: 'nnp' }, { e: 'ab-a', c: 'mpn' }, { e: 'b^{2}-a', c: 'ppm' }, { e: '\\frac{1}{a}+\\frac{1}{b}', c: 'mnm' },
        { e: 'a-2b', c: 'nmp' }, { e: 'a+b^{2}', c: 'mmp' },
      ];
      const tg = r.pick(['p', 'n']);
      const ch = tryUntil(() => r.sample(POOL, 5), (s) => { const n = s.filter((z) => z.c[ci] === tg).length; return n >= 1 && n <= 3 && s.some((z) => z.c[ci] === 'm'); });
      /* 検算：条件を満たすいろいろな a，b を代入して符号を調べ，手の分類と一致するか */
      const VS = [F(1, 10), F(1, 3), F(1, 2), F(2, 3), F(1), F(3, 2), F(2), F(3), F(10)];
      const ALL = [...VS, ...VS.map((v) => v.neg())];
      ch.forEach((z) => {
        let pos = 0, neg = 0, zero = 0;
        ALL.forEach((a) => ALL.forEach((b) => { if (!C.ok(a.v, b.v)) return; const s = val(z.e, { a, b }).n; if (s > 0) pos++; else if (s < 0) neg++; else zero++; }));
        const got = zero === 0 && neg === 0 ? 'p' : zero === 0 && pos === 0 ? 'n' : 'm';
        if (got !== z.c[ci]) throw new Error('検算NG fugo ' + z.e + ' ' + C.tx);
      });
      const ans = ch.map((z, i) => (z.c[ci] === tg ? KANA[i] : null)).filter(Boolean);
      return {
        q: `$a$，$b$ が $${C.tx}$ を満たす数であるとき，次のア〜オの式のうち，その値がつねに${tg === 'p' ? '正' : '負'}の数になるものをすべて選び，記号で答えなさい。\n${ch.map((z, i) => `${KANA[i]}　$${z.e}$`).join('　　　')}`,
        a: ans.join('，'),
        e: `【考え方】条件から $a$，$b$ の符号と大小を読み取り，式の符号を 1 つずつ考える。\n条件 $${C.tx}$ より，$a$ は${SGA[ci]}の数，$b$ は${SGB[ci]}の数で，$a${ci === 2 ? '>' : '<'}b$\n` + ch.map((z, i) => `${KANA[i]}：${fugoWhy(z.e, ci)}`).join('\n') + `\nよって，つねに${tg === 'p' ? '正' : '負'}の数になるのは ${ans.join('，')}`,
      };
    } });

  /* ---- 文字の値の範囲から，式の値の大小を判断する ---- */
  T({ id: 'moji_x_exg_atai_hani', unit: 'moji', level: 4, sub: 'nyushi', name: '文字の値の範囲から，式の値の大小を判断する（入試）',
    kw: '入試 式の値 大小 範囲 -1<a<0 累乗 逆数 小さい順 並べる', instr: Q, grid: 1, sp: 24, pts: 6, aw: 120,
    gen(r) {
      const R = r.pick([
        { tx: '-1<a<0', S: [F(-9, 10), F(-2, 3), F(-1, 2), F(-1, 3), F(-1, 10), F(-1, 100)], ex: F(-1, 2), nt: '$-1<a<0$ のとき，$a^{2}$ は 0 より大きく $-a$ より小さい。$a^{3}$ は $a$ より 0 に近い。$\\frac{1}{a}$ は $-1$ より小さい。' },
        { tx: 'a<-1', S: [F(-11, 10), F(-3, 2), F(-2), F(-3), F(-10), F(-100)], ex: F(-2), nt: '$a<-1$ のとき，$-a$ は 1 より大きく，$a^{2}$ は $-a$ より大きい。$\\frac{1}{a}$ は $-1$ と 0 の間の数。' },
        { tx: '0<a<1', S: [F(1, 100), F(1, 10), F(1, 3), F(1, 2), F(2, 3), F(9, 10)], ex: F(1, 2), nt: '$0<a<1$ のとき，$a^{3}$，$a^{2}$ は $a$ より小さく（$a^{3}<a^{2}<a$），$\\frac{1}{a}$ は 1 より大きい。' },
      ]);
      const POOL = ['a', '-a', 'a^{2}', '-a^{2}', 'a^{3}', '\\frac{1}{a}', '-\\frac{1}{a}', '\\frac{1}{a^{2}}'];
      const n = r.pick([4, 5]);
      /* 検算：範囲のいろいろな値で大小の順を調べ，どの値でも同じ順（等しいものなし）になる組だけを使う */
      const ordAt = (s, a) => { const v = s.map((e) => val(e, { a })); for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (v[i].eq(v[j])) return null; return v.map((_, i) => i).sort((i, j) => v[i].cmp(v[j])).join(','); };
      const ch = tryUntil(() => r.sample(POOL, n), (s) => { const o = ordAt(s, R.ex); return o !== null && R.S.every((a) => ordAt(s, a) === o); });
      const idx = ordAt(ch, R.ex).split(',').map(Number);
      const exv = ch.map((e, i) => `${KANA[i]} $${tx(val(e, { a: R.ex }))}$`).join('，');
      return {
        q: `$${R.tx}$ のとき，次の${n === 4 ? 'ア〜エ' : 'ア〜オ'}の式の値を，小さい順に左から並べ，記号で答えなさい。\n${ch.map((e, i) => `${KANA[i]}　$${e}$`).join('　　　')}`,
        a: `${idx.map((i) => KANA[i]).join('，')}`,
        e: `【考え方】範囲の中の数を 1 つ選んで代入し，値の大小を調べる（この範囲では，どの数でも大小の順は同じ）。\n${R.nt}\nたとえば $a=${tx(R.ex)}$ とすると，${exv}\n値の小さい順に ${idx.map((i) => KANA[i]).join('，')}`,
      };
    } });

  /* ---- 与えられた数から代入する値を選び，式の値を最大・最小にする ---- */
  T({ id: 'moji_x_exg_atai_erabu', unit: 'moji', level: 4, sub: 'nyushi', name: '代入する数を選んで，式の値をもっとも大きく（小さく）する（入試）',
    kw: '入試 式の値 代入 選ぶ 最大 最小 もっとも大きい 小さい 2つの文字 符号', instr: Q, grid: 1, sp: 24, pts: 6, aw: 90,
    gen(r) {
      const POOL = [
        { e: 'a^{2}b', f: (a, b) => a * a * b }, { e: 'ab^{2}', f: (a, b) => a * b * b }, { e: 'a-b^{2}', f: (a, b) => a - b * b },
        { e: 'a^{2}-2b', f: (a, b) => a * a - 2 * b }, { e: 'ab-a', f: (a, b) => a * b - a }, { e: '-a^{2}b', f: (a, b) => -a * a * b },
        { e: 'a^{2}+ab', f: (a, b) => a * a + a * b }, { e: 'a^{3}-b', f: (a, b) => a * a * a - b },
      ];
      const o = tryUntil(() => {
        const S = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 4).sort((p, q) => p - q), z = r.pick(POOL), mx = r.chance(0.5);
        const res = [];
        S.forEach((a) => S.forEach((b) => { if (a !== b) res.push({ a, b, v: z.f(a, b) }); }));
        res.sort((p, q) => (mx ? q.v - p.v : p.v - q.v));
        return { S, z, mx, res };
      }, ({ S, res }) => S.some((v) => v < 0) && S.some((v) => v > 0) && res[0].v !== res[1].v);
      const { S, z, mx, res } = o, best = res[0];
      /* 検算：式の文字列を読み直して，12 通りすべての値を照合 */
      res.forEach((t) => chkEq(val(z.e, { a: F(t.a), b: F(t.b) }), t.v, 'erabu'));
      return {
        q: `$a$，$b$ に，${S.map((v) => `$${v}$`).join('，')} の 4 つの数のうちから，異なる数を 1 つずつ代入します。式 $${z.e}$ の値がもっとも${mx ? '大きく' : '小さく'}なるときの $a$，$b$ の値と，そのときの式の値を求めなさい。`,
        a: `$a=${best.a}$，$b=${best.b}$ のとき，式の値は $${best.v}$`,
        e: `【考え方】$a$，$b$ の選び方は，異なる数の組で $4\\times 3=12$ 通り。それぞれの式の値を求めて比べる。\n` + S.map((a) => `$a=${a}$：` + res.filter((t) => t.a === a).sort((p, q) => p.b - q.b).map((t) => `$b=${t.b}$ で $${t.v}$`).join('，')).join('\n') + `\n値がもっとも${mx ? '大きい' : '小さい'}のは $a=${best.a}$，$b=${best.b}$ のときで，式の値は $${best.v}$`,
      };
    } });
})();
