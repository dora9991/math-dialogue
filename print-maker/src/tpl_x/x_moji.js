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
        { q: `x\\times ${k}-y\\div ${d}`, a: `${k}x-\\frac{y}{${d}}`, v: (x, y) => [k * x - y / d, x * k - y / d] },
        { q: `a\\times a\\times b\\times(-${k})`, a: `-${k}a^{2}b`, v: (x, y) => [-k * x * x * y, x * x * y * -k] },
        { q: `x\\times x\\div ${dd}`, a: `\\frac{x^{2}}{${dd}}`, v: (x) => [x * x / dd, (x * x) / dd] },
        { q: `a\\div b\\times ${k}`, a: `\\frac{${k}a}{b}`, v: (x, y) => [(k * x) / y, (x / y) * k] },
        { q: `x\\times(-1)+y\\times 0.${k}`, a: `-x+0.${k}y`, v: (x, y) => [-x + (k / 10) * y, x * -1 + y * (k / 10)] },
        { q: `(a-b)\\div ${dd}\\times ${k}`, a: dd % k === 0 || gcd(dd, k) > 1 ? null : `\\frac{${k}(a-b)}{${dd}}`, v: (x, y) => [(k * (x - y)) / dd, ((x - y) / dd) * k] },
        { q: `y\\times ${k}\\times x\\times y`, a: `${k}xy^{2}`, v: (x, y) => [k * x * y * y, y * k * x * y] },
      ]);
      if (!z.a) return this.gen(r);
      [[2, 3], [5, -4], [-3, 7]].forEach(([x, y]) => { const [p, q] = z.v(x, y); if (Math.abs(p - q) > 1e-9) throw new Error('検算NG hyoki'); });
      return { q: M$(z.q), a: M$(z.a) };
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
              f: (a, b) => p * a + q * b, g: (a, b) => { let t = 0; for (let i = 0; i < p; i++) t += a; for (let i = 0; i < q; i++) t += b; return t; } },
            { s: `1 個 $a$ 円のりんごを ${w} 個買い，${P} 円を出しました。`, e: `${P}-${w}a`, m: `おつりの金額（単位は円）。「${P} 円からりんご ${w} 個の代金をひいた残りの金額」でもよい。`,
              f: (a) => P - w * a, g: (a) => { let t = P; for (let i = 0; i < w; i++) t -= a; return t; } },
          ]); },
        () => r.pick([
          { s: '縦 $a$ cm，横 $b$ cm の長方形があります。', e: '2(a+b)', m: '長方形のまわりの長さ（単位は cm）', f: (a, b) => 2 * (a + b), g: (a, b) => a + b + a + b },
          { s: '縦 $a$ cm，横 $b$ cm の長方形があります。', e: 'ab', m: '長方形の面積（単位は cm²）', f: (a, b) => a * b, g: (a, b) => { let t = 0; for (let i = 0; i < a; i++) t += b; return t; } },
        ]),
        () => r.pick([
          { s: '1 辺が $a$ cm の正方形があります。', e: '4a', m: '正方形のまわりの長さ（単位は cm）', f: (a) => 4 * a, g: (a) => a + a + a + a },
          { s: '1 辺が $a$ cm の正方形があります。', e: 'a^{2}', m: '正方形の面積（単位は cm²）', f: (a) => a * a, g: (a) => { let t = 0; for (let i = 0; i < a; i++) t += a; return t; } },
        ]),
        () => { const k = r.int(2, 5), D = r.pick([6, 8, 10, 12]);
          return r.pick([
            { s: '時速 $x$ km で歩く人がいます。', e: `${k}x`, m: `${k} 時間に歩く道のり（単位は km）`, f: (x) => k * x, g: (x) => { let t = 0; for (let i = 0; i < k; i++) t += x; return t; } },
            { s: '時速 $x$ km で歩く人がいます。', e: `\\frac{${D}}{x}`, m: `${D} km の道のりを歩くのにかかる時間（単位は時間）`, f: (x) => D / x, g: (x) => D * (1 / x) },
          ]); },
        () => { const k = r.int(2, 6);
          return { s: `ある学級の男子は $x$ 人，女子は $y$ 人です。この学級の全員に，画用紙を 1 人 ${k} 枚ずつ配ります。`, e: `${k}(x+y)`, m: '配る画用紙の枚数（単位は枚）',
            f: (x, y) => k * (x + y), g: (x, y) => { let t = 0; for (let i = 0; i < x + y; i++) t += k; return t; } }; },
        () => { const p = r.int(1, 4);
          return { s: '定価 $x$ 円の品物があります。', e: `${decStr(F(10 - p, 10))}x`, m: `定価の ${p} 割引きの値段（単位は円）`,
            f: (x) => ((10 - p) * x) / 10, g: (x) => x - (x * p) / 10 }; },
      ];
      const o = r.pick(S)();
      /* 検算：式の値と，場面どおりに数えた値が同じか（いくつかの値で） */
      [[3, 2], [5, 4], [12, 7]].forEach(([u, w]) => { if (Math.abs(o.f(u, w) - o.g(u, w)) > 1e-6) throw new Error('検算NG imi ' + o.e); });
      return { q: `${o.s}このとき，式 $${o.e}$ は何を表していますか。単位もつけて答えなさい。`, a: o.m };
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
        a: `$${head}=${sub}=${ex}=${lt(R)}$` };
    } });

  /* ---- 分数の形の一次式と数の乗除 ---- */
  T({ id: 'moji_x_fracmul', unit: 'moji', level: 2, sub: 'keisan', name: '一次式と数の乗除（分数の形・分数でわる）',
    kw: '一次式 乗法 除法 分数 分配法則 逆数 約分', instr: CAL, grid: 2, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const t = r.pick(['fm', 'mf', 'div', 'neg', 'divn']);
      const base = () => tryUntil(() => L(r.nz(-6, 6), r.nz(-9, 9)), (P) => gcd(Math.abs(P[0].n), Math.abs(P[1].n)) === 1);
      let q, P, op;
      if (t === 'fm' || t === 'mf') {
        const d = r.pick([2, 3, 4, 5, 6]); P = tryUntil(() => L(r.nz(-7, 7), r.nz(-9, 9)), (z) => gcd(gcd(Math.abs(z[0].n), Math.abs(z[1].n)), d) === 1);
        const k = d * r.pick([2, 3, -1, -2]);
        q = t === 'fm' ? `\\frac{${lt(P)}}{${d}}\\times ${txp(F(k))}` : `${txp(F(k))}\\times\\frac{${lt(P)}}{${d}}`;
        if (t === 'mf' && k < 0) q = `${k}\\times\\frac{${lt(P)}}{${d}}`;
        const P0 = P;
        op = (x) => lEv(P0, x).div(d).mul(k);
        P = lSc(P0, F(k, d));
      } else if (t === 'div') {
        const f = tryUntil(() => F(r.int(2, 5), r.int(2, 7)), (g) => g.d > 1 && g.n > 1);
        const s = r.sign(), B0 = base(), X = lSc(B0, f.n);
        q = `(${lt(X)})\\div ${txp(f.mul(s))}`;
        op = (x) => lEv(X, x).div(f.mul(s));
        P = lSc(B0, F(f.d * s));
      } else if (t === 'neg') {
        const f = tryUntil(() => F(r.int(1, 5), r.int(2, 6)), (g) => g.d > 1);
        const s = r.sign(), B0 = base(), X = lSc(B0, f.d);
        q = `${s < 0 ? '-' : ''}\\frac{${f.n}}{${f.d}}(${lt(X)})`;
        op = (x) => lEv(X, x).mul(f).mul(s);
        P = lSc(B0, F(f.n * s));
      } else {
        const k = r.pick([2, 3, 4, 5, 6]), B0 = base(), X = lSc(B0, k);
        q = `(${lt(X)})\\div(-${k})`;
        op = (x) => lEv(X, x).div(-k);
        P = lSc(B0, F(-1));
      }
      /* 検算：いくつかの x で，もとの式の値と答えの値を比べる */
      [-2, 0, 1, 7].forEach((x) => chkEq(op(x), lEv(P, x), 'fracmul ' + t));
      if (!P[0].isInt || !P[1].isInt || P[0].n === 0) throw new Error('答えが整数係数でない');
      return { q: M$(q), a: M$(lt(P)) };
    } });

  /* ---- 単位をそろえて数量を表す（速さ・平均・割合） ---- */
  T({ id: 'moji_x_tani', unit: 'moji', level: 2, sub: 'suryo', name: '単位をそろえて数量を表す（速さ・平均・割合）',
    kw: '単位 そろえる 速さ 分速 時速 平均 割合 増える 時間 分 kg g', instr: EXPR, grid: 1, sp: 10, pts: 4,
    gen(r) {
      const k = r.pick([10, 20, 25, 40, 50]), n = r.int(3, 6), pct = r.pick([5, 10, 15, 20, 30]), K = r.int(2, 9), dv = r.pick([3, 4, 6, 8]);
      const z = r.pick([
        { q: '$a$ 時間 $b$ 分を，分の単位で表した時間', a: '$60a+b$（分）', f: (a, b) => 60 * a + b, g: (a, b) => a * 60 + b },
        { q: '$x$ kg の荷物と $y$ g の荷物の重さの合計（g の単位で）', a: '$1000x+y$（g）', f: (a, b) => 1000 * a + b, g: (a, b) => a * 1000 + b },
        { q: `分速 $a$ m で ${k} 分間歩いたときの道のり（km の単位で）`, a: `$${fracV(k, 1000, 'a')}$（km）${altV(k, 1000, 'a')}`, f: (a) => F(k, 1000).mul(a).v, g: (a) => (a * k) / 1000 },
        { q: '時速 $x$ km で走る自動車が，1 分間に進む道のり（m の単位で）', a: `$${fracV(1000, 60, 'x')}$（m）${altV(1000, 60, 'x')}`, f: (a) => F(1000, 60).mul(a).v, g: (a) => (a * 1000) / 60 },
        { q: `$a$ L の水から ${K} dL を使ったときの，残りの水の量（dL の単位で）`, a: `$10a-${K}$（dL）`, f: (a) => 10 * a - K, g: (a) => a * 10 - K },
        { q: `$a$ m のテープを ${dv} 等分したときの，1 本の長さ（cm の単位で）`, a: `$${fracV(100, dv, 'a')}$（cm）${altV(100, dv, 'a')}`, f: (a) => F(100, dv).mul(a).v, g: (a) => (a * 100) / dv },
        { q: '秒速 $a$ m で $x$ 分間走ったときの道のり（m の単位で）', a: '$60ax$（m）', f: (a, b) => 60 * a * b, g: (a, b) => a * b * 60 },
        { q: '3 回のテストの得点が $a$ 点，$b$ 点，$c$ 点であるときの，3 回の平均点', a: '$\\frac{a+b+c}{3}$（点）', f: (a, b) => (a + b + 7) / 3, g: (a, b) => (a + b + 7) / 3 },
        { q: `${n} 人の平均体重が $x$ kg の班に，体重 $y$ kg の人が 1 人加わったときの，${n + 1} 人の平均体重`, a: `$\\frac{${n}x+y}{${n + 1}}$（kg）`, f: (a, b) => (n * a + b) / (n + 1), g: (a, b) => { let t = b; for (let i = 0; i < n; i++) t += a; return t / (n + 1); } },
        { q: `去年 $x$ 人だった参加者が，今年は ${pct} ％ ふえたときの，今年の参加者の人数`, a: `$${decV(F(100 + pct, 100), 'x')}$（人）（$${fracV(100 + pct, 100, 'x')}$ でもよい）`, f: (a) => F(100 + pct, 100).mul(a).v, g: (a) => a + (a * pct) / 100 },
      ]);
      [[3, 2], [7, 45], [12, 5]].forEach(([u, w]) => { if (Math.abs(z.f(u, w) - z.g(u, w)) > 1e-9) throw new Error('検算NG tani ' + z.q); });
      return { q: z.q, a: z.a };
    } });

  /* ---- 等式・不等式が表す関係を読み取る ---- */
  T({ id: 'moji_x_kankei_imi', unit: 'moji', level: 2, sub: 'suryo', name: '等式・不等式が表す数量の関係を読み取る',
    kw: '等式 不等式 関係 意味 読み取る 代金 所持金 以上 より小さい', instr: Q, grid: 1, sp: 12, pts: 4, aw: 90,
    gen(r) {
      const k = r.int(2, 5), m = r.int(2, 4), P = r.pick([600, 800, 1000, 1200, 1500]), d = r.pick([20, 30, 40, 50, 60]), S = r.pick([2000, 3000, 5000]), c = r.pick([100, 200, 300, 500]), t = r.int(2, 4);
      const shop = '1 個 $a$ 円のパンと，1 本 $b$ 円の牛乳があります。';
      const bro = '兄の所持金は $x$ 円，弟の所持金は $y$ 円です。';
      const z = r.pick([
        { s: shop, e: `${k}a+${m}b=${P}`, m: `パン ${k} 個と牛乳 ${m} 本の代金の合計は，${P} 円である。`, f: (a, b) => k * a + m * b === P, g: (a, b) => a * k + b * m - P === 0 },
        { s: shop, e: `${k}a+${m}b<${P}`, m: `パン ${k} 個と牛乳 ${m} 本の代金の合計は，${P} 円より安い。`, f: (a, b) => k * a + m * b < P, g: (a, b) => P - (a * k + b * m) > 0 },
        { s: shop, e: `${P}-${k}a\\geqq b`, m: `${P} 円を出してパンを ${k} 個買ったときのおつりは，牛乳 1 本の値段以上である（おつりで牛乳が 1 本買える）。`, f: (a, b) => P - k * a >= b, g: (a, b) => { let rest = P; for (let i = 0; i < k; i++) rest -= a; return !(rest < b); } },
        { s: shop, e: `a=b+${d}`, m: `パン 1 個の値段は，牛乳 1 本の値段より ${d} 円高い。`, f: (a, b) => a === b + d, g: (a, b) => a - b === d },
        { s: bro, e: `x-y=${c}`, m: `兄の所持金は，弟の所持金より ${c} 円多い。`, f: (x, y) => x - y === c, g: (x, y) => x === y + c },
        { s: bro, e: `x=${t}y`, m: `兄の所持金は，弟の所持金の ${t} 倍である。`, f: (x, y) => x === t * y, g: (x, y) => x / y === t },
        { s: bro, e: `x+y\\geqq ${S}`, m: `2 人の所持金の合計は，${S} 円以上である。`, f: (x, y) => x + y >= S, g: (x, y) => !(x + y < S) },
        { s: bro, e: `x-${c}<y+${c}`, m: `兄が弟に ${c} 円わたすと，兄の所持金は弟の所持金より少なくなる。`, f: (x, y) => x - c < y + c, g: (x, y) => { const X = x - c, Y = y + c; return Y > X; } },
      ]);
      /* 検算：いろいろな値で，式と言葉の関係の真偽が一致するか */
      for (let u = 0; u <= 3000; u += 50) for (let w = 50; w <= 1500; w += 50) if (z.f(u, w) !== z.g(u, w)) throw new Error('検算NG kankei ' + z.e);
      return { q: `${z.s}このとき，次の式はどんなことを表していますか。\n$${z.e}$`, a: z.m };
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
          a: `横の辺の長さの合計は $(x+${d})\\times 2$，縦の辺の長さの合計は $x+(x-${c})+${c}=2x$ だから，$2(x+${d})+2x=4x+${2 * d}$（cm）`,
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
          a: `道を土地のはしに寄せて考えると，道をのぞいた土地は，縦 $${h}-${w}=${h - w}$（m），横 $(x-${w})$ m の長方形になる。$${h - w}(x-${w})=${h - w}x-${(h - w) * w}$（m²）`,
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
        a: `長方形の面積 $${h}x$ から，△ABE＝$${c * h / 2}$，△ECF＝$\\frac{${e === 1 ? `x-${c}` : `${e}(x-${c})`}}{2}$，△AFD＝$\\frac{${termTx(F(h - e), 'x')}}{2}$ をひく。$${h}x-${c * h / 2}-\\frac{${termTx(F(e), 'x')}-${e * c}}{2}-\\frac{${termTx(F(h - e), 'x')}}{2}=${termTx(F(h, 2), 'x')}-${cst}$（cm²）`,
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
            a: `のりしろは $n$ か所あるから，$${len}n-${termTx(F(g), 'n')}=${ex}$（cm）。${n0} 枚では $${len - g}\\times ${n0}=${val}$（cm）` };
        }
        const k = 3.2 / len, hgt = 0.9, objs = [];
        const W = len * k, G = g * k, step = W - G;
        for (let i = 0; i < 3; i++) objs.push(DK.poly([[0.5 + i * step, 1], [0.5 + i * step + W, 1], [0.5 + i * step + W, 1 + hgt], [0.5 + i * step, 1 + hgt]], [], 'white'));
        for (let i = 1; i < 3; i++) objs.push(DK.poly([[0.5 + i * step, 1], [0.5 + i * step + G, 1], [0.5 + i * step + G, 1 + hgt], [0.5 + i * step, 1 + hgt]], [], 'gray', { w: 1 }));
        objs.push(DK.dim([0.5, 1 + hgt], [0.5 + W, 1 + hgt], `${len} cm`, -0.6));
        objs.push(DK.txt([0.5 + step + G / 2, 0.45], `のりしろ ${g} cm`, { sz: 12 }));
        return { q: `長さ ${len} cm の紙テープを，右の図のように，のりしろを ${g} cm にして横に $n$ 枚つなぎます。つないだテープ全体の長さを，$n$ を使った式で表しなさい。また，${n0} 枚つないだときの長さを求めなさい。`,
          a: `のりしろは $(n-1)$ か所あるから，$${len}n-${g === 1 ? '' : g}(n-1)=${ex}$（cm）。${n0} 枚では $${len - g}\\times ${n0}+${g}=${val}$（cm）`,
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
        a: `画びょうを縦に ${kp} 個ずつとめる場所は，画用紙の枚数より 1 多い $(n+1)$ か所あるから，$${kp}(n+1)=${kp}n+${kp}$（個）。${n0} 枚では $${kp}\\times ${n0 + 1}=${kp * (n0 + 1)}$（個）`,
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
          a: `かっこをはずすとき，$-${b}\\times(${tx(R[1])})$ を $${tx(bs.neg())}$ としているところがまちがい。正しくは $+${tx(bs)}$。$${E}=${goodLine}=${lt(good)}$` };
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
        a: `分子のかっこをはずすとき，$-${m2}\\times(${tx(R[1])})$ を $${tx(c2.neg())}$ としているところがまちがい。正しくは $+${tx(c2)}$。$${E}=${step1}=\\frac{${goodNum}}{${M}}=${fr(num)}$` };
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
        a: `前と後ろの面は，それぞれ ${b} cm と $n$ cm を辺とする長方形で，合わせて $${b === 1 ? '' : `${b}n\\times 2=`}${2 * b}n$。上の面は ${a} cm と $n$ cm を辺とする長方形で $${termTx(F(a), 'n')}$。左右の面は合わせて $${a * b}\\times 2=${2 * a * b}$。合わせて $${(a + 2 * b)}n+${2 * a * b}$（cm²）。$n=${n0}$ のとき $${a + 2 * b}\\times ${n0}+${2 * a * b}=${total}$（cm²）`,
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
        a: `思いうかべた数を $x$，ア を $p$，イ を $q$ とすると，手順4の結果は $\\frac{px+q}{${C}}=\\frac{p}{${C}}x+\\frac{q}{${C}}$。手順5の結果 $\\frac{p}{${C}}x+\\frac{q}{${C}}-${mm}x$ が $x$ によらず ${R} になるには，$\\frac{p}{${C}}=${mm}$，$\\frac{q}{${C}}=${R}$。答え ア ${A}，イ ${B}` };
    } });
})();
