/* ================================================================
   文字と式
   ================================================================ */
'use strict';
const LETTERS = ['a', 'b', 'c', 'x', 'y', 'm', 'n'];
const pl1 = (a, b, v) => polyTx([[a, v || 'x']], b);

T({ id: 'moji_notation', unit: 'moji', name: '文字式の表し方（×・÷の省略）', level: 1, instr: '次の式を，文字式の表し方にしたがって書きなさい。', grid: 2, sp: 12, pts: 3, rep: 3, kw: '文字式 省略 乗法 除法',
  gen(r) {
    const [u, v] = r.sample(LETTERS, 2).sort();
    const k = r.int(2, 9), k2 = r.int(2, 5);
    const pats = [
      () => [`${v}\\times ${u}\\times ${k}`, `${k}${u}${v}`],
      () => [`${u}\\times(-1)\\times ${v}`, `-${u}${v}`],
      () => [`${u}\\times ${u}\\times ${u}`, `${u}^{3}`],
      () => [`${k}\\times ${u}\\times ${u}`, `${k}${u}^{2}`],
      () => [`${u}\\times ${v}\\times ${u}`, `${u}^{2}${v}`],
      () => [`${u}\\div ${k}`, `\\frac{${u}}{${k}}`],
      () => [`(${u}+${v})\\div ${k}`, `\\frac{${u}+${v}}{${k}}`],
      () => [`${u}\\div(-${k})`, `-\\frac{${u}}{${k}}`],
      () => [`${u}\\times 0.1`, `0.1${u}`],
      () => [`(${u}+${v})\\times(-${k})`, `-${k}(${u}+${v})`],
      () => [`${k}\\times ${u}-${v}\\times ${k2}`, `${k}${u}-${k2}${v}`],
      () => [`${u}\\times ${v}\\div ${k}`, `\\frac{${u}${v}}{${k}}`],
      () => [`${k}\\times(${u}-${v})\\div ${k2 + k}`, `\\frac{${k}(${u}-${v})}{${k2 + k}}`],
    ];
    const [q, a] = r.pick(pats)();
    return { q: M$(q), a: M$(a) };
  } });

T({ id: 'moji_notation_rev', unit: 'moji', name: '文字式を×・÷の記号で表す', level: 1, instr: '次の式を，×，÷の記号を使って表しなさい。', grid: 2, sp: 12, pts: 3, kw: '文字式 記号',
  gen(r) {
    const [u, v] = r.sample(LETTERS, 2).sort();
    const k = r.int(2, 9), k2 = tryUntil(() => r.int(3, 9), (x) => x !== k);
    const pats = [
      () => [`-${k}${u}${v}`, `(-${k})\\times ${u}\\times ${v}`],
      () => [`\\frac{${k}${u}}{${k2}}`, `${k}\\times ${u}\\div ${k2}`],
      () => [`${k}(${u}+${v})`, `${k}\\times(${u}+${v})`],
      () => [`${u}^{2}${v}`, `${u}\\times ${u}\\times ${v}`],
      () => [`-\\frac{${u}}{${k}}`, `(-1)\\times ${u}\\div ${k}`],
      () => [`${k}${u}^{2}`, `${k}\\times ${u}\\times ${u}`],
      () => [`\\frac{${u}+${v}}{${k}}`, `(${u}+${v})\\div ${k}`],
    ];
    const [q, a] = r.pick(pats)();
    return { q: M$(q), a: M$(a) };
  } });

T({ id: 'moji_subst', unit: 'moji', name: '式の値（一次式）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 3, rep: 2, kw: '代入 式の値',
  gen(r) {
    const ex = r.pick([
      { t: '2x+5', f: (x) => x.mul(2).add(5), s: (x) => `2\\times ${txp(x)}+5` },
      { t: '-3x+1', f: (x) => x.mul(-3).add(1), s: (x) => `-3\\times ${txp(x)}+1` },
      { t: '4-x', f: (x) => F(4).sub(x), s: (x) => `4-${txp(x)}` },
      { t: '5x-2', f: (x) => x.mul(5).sub(2), s: (x) => `5\\times ${txp(x)}-2` },
      { t: '-x+7', f: (x) => x.neg().add(7), s: (x) => `-${txp(x)}+7` },
      { t: '-4x-3', f: (x) => x.mul(-4).sub(3), s: (x) => `-4\\times ${txp(x)}-3` },
      { t: '\\frac{x}{2}-3', ev: 1, f: (x) => x.div(2).sub(3), s: (x) => `\\frac{${tx(x)}}{2}-3` },
      { t: '-\\frac{2}{3}x+1', ev: 3, f: (x) => x.mul(F(-2, 3)).add(1), s: (x) => `-\\frac{2}{3}\\times ${txp(x)}+1` },
    ]);
    let x = F(r.nz(-6, 6));
    if (ex.ev === 1) x = F(2 * r.nz(-4, 4));
    if (ex.ev === 3) x = F(3 * r.nz(-3, 3));
    return { q: `$x=${tx(x)}$ のとき，$${ex.t}$ の値を求めなさい。`, a: `$${ex.s(x)}=${tx(ex.f(x))}$` };
  } });

T({ id: 'moji_subst2', unit: 'moji', name: '式の値（2乗・分数・2つの文字）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, kw: '代入 式の値 2乗',
  gen(r) {
    const one = [
      { t: 'x^{2}-4', f: (x) => x.pow(2).sub(4), s: (x) => `(${tx(x)})^{2}-4` },
      { t: '-x^{2}', f: (x) => x.pow(2).neg(), s: (x) => `-(${tx(x)})^{2}` },
      { t: '3x^{2}-2x', f: (x) => x.pow(2).mul(3).sub(x.mul(2)), s: (x) => `3\\times(${tx(x)})^{2}-2\\times ${txp(x)}` },
      { t: '-x^{2}+5x', f: (x) => x.pow(2).neg().add(x.mul(5)), s: (x) => `-(${tx(x)})^{2}+5\\times ${txp(x)}` },
      { t: '\\frac{6}{x}', dv: 6, f: (x) => F(6).div(x), s: (x) => `\\frac{6}{${tx(x)}}` },
      { t: '-\\frac{12}{x}+1', dv: 12, f: (x) => F(-12).div(x).add(1), s: (x) => `-\\frac{12}{${tx(x)}}+1` },
    ];
    if (r.chance(0.65)) {
      const ex = r.pick(one);
      const x = ex.dv ? F(r.pick([-1, 1]) * r.pick([2, 3, 4, 6].filter((d) => ex.dv % d === 0))) : F(r.nz(-5, 5));
      return { q: `$x=${tx(x)}$ のとき，$${ex.t}$ の値を求めなさい。`, a: `$${ex.s(x)}=${tx(ex.f(x))}$` };
    }
    const two = [
      { t: '3a-2b', f: (a, b) => a.mul(3).sub(b.mul(2)), s: (a, b) => `3\\times ${txp(a)}-2\\times ${txp(b)}` },
      { t: 'ab+a', f: (a, b) => a.mul(b).add(a), s: (a, b) => `${txp(a)}\\times ${txp(b)}+${txp(a)}` },
      { t: '2a^{2}-b', f: (a, b) => a.pow(2).mul(2).sub(b), s: (a, b) => `2\\times(${tx(a)})^{2}-${txp(b)}` },
      { t: 'a^{2}+b^{2}', f: (a, b) => a.pow(2).add(b.pow(2)), s: (a, b) => `(${tx(a)})^{2}+(${tx(b)})^{2}` },
      { t: '-a+4b', f: (a, b) => a.neg().add(b.mul(4)), s: (a, b) => `-${txp(a)}+4\\times ${txp(b)}` },
    ];
    const ex = r.pick(two);
    const a = F(r.nz(-4, 4)), b = F(r.nz(-4, 4));
    return { q: `$a=${tx(a)}$，$b=${tx(b)}$ のとき，$${ex.t}$ の値を求めなさい。`, a: `$${ex.s(a, b)}=${tx(ex.f(a, b))}$` };
  } });

T({ id: 'moji_express', unit: 'moji', name: '数量を文字式で表す（基本）', level: 1, instr: '次の数量を，文字を使った式で表しなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '文章 数量 文字式',
  gen(r) {
    const k = r.int(2, 9), m = r.int(1, 9), P = r.pick([500, 1000, 1500, 2000]);
    return r.pick([
      { q: `1 個 $a$ 円のりんごを ${k} 個買い，${P} 円出したときのおつり`, a: `$${P}-${k}a$（円）` },
      { q: `時速 $x$ km で ${k} 時間歩いたときの道のり`, a: `$${k}x$（km）` },
      { q: `縦 $a$ cm，横 $b$ cm の長方形の周の長さ`, a: `$2(a+b)$（cm）` },
      { q: `$x$ 人の生徒に，折り紙を 1 人 ${k} 枚ずつ配ったら ${m} 枚余ったときの，折り紙の枚数`, a: `$${k}x+${m}$（枚）` },
      { q: `ある数 $x$ の ${k} 倍から ${m} をひいた数`, a: `$${k}x-${m}$` },
      { q: `1 本 $x$ 円のえんぴつ ${k} 本と，1 冊 $y$ 円のノート ${m} 冊を買ったときの代金の合計`, a: `$${k}x+${m === 1 ? '' : m}y$（円）` },
      { q: `$a$ 個のあめを ${k} 人で同じ数ずつ分けるときの，1 人分の個数`, a: `$\\frac{a}{${k}}$（個）` },
    ]);
  } });

T({ id: 'moji_express2', unit: 'moji', name: '数量を文字式で表す（割合・単位）', level: 2, instr: '次の数量を，文字を使った式で表しなさい。', grid: 1, sp: 10, pts: 4, kw: '割合 単位 食塩水 割引',
  gen(r) {
    const k = r.int(2, 6), W = r.pick([100, 200, 300, 400, 500]), p = r.int(1, 3);
    return r.pick([
      { q: `$a$ km の道のりを，時速 $x$ km で進むときにかかる時間`, a: `$\\frac{a}{x}$（時間）` },
      { q: `定価 $x$ 円の品物を ${p} 割引きで買ったときの代金`, a: `$${1 - p / 10}x$（円）` },
      { q: `十の位の数が $a$，一の位の数が $b$ である 2 けたの自然数`, a: `$10a+b$` },
      { q: `$a$ m のひもから，$b$ cm のひもを ${k} 本切り取ったときの残りの長さ（cm）`, a: `$100a-${k}b$（cm）` },
      { q: `$x$ ％の食塩水 ${W} g にふくまれる食塩の重さ`, a: `$${W === 100 ? '' : W / 100}x$（g）` },
      { q: `底辺 $a$ cm，高さ $h$ cm の三角形の面積`, a: `$\\frac{1}{2}ah$（cm²）` },
      { q: `$x$ 円の ${p * 10} ％にあたる金額`, a: `$${p / 10}x$（円）` },
    ]);
  } });

T({ id: 'moji_simplify', unit: 'moji', name: '一次式の加減（同類項）', level: 1, instr: CALC, grid: 2, sp: 12, pts: 3, rep: 3, kw: '同類項 一次式',
  gen(r) {
    const tk = tryUntil(() => {
      const a1 = r.nz(-9, 9), a2 = r.nz(-9, 9), b1 = r.nz(-9, 9), b2 = r.nz(-9, 9);
      return [{ c: a1, v: 'x' }, { c: a2, v: 'x' }, { c: b1, v: '' }, { c: b2, v: '' }];
    }, (t) => t[0].c + t[1].c !== 0 && Math.abs(t[0].c) + Math.abs(t[1].c) > 2);
    const sh = r.shuffle(tk);
    let s = '';
    sh.forEach((t, i) => {
      const ab = Math.abs(t.c);
      const body = t.v ? (ab === 1 ? t.v : ab + t.v) : String(ab);
      s += i === 0 ? (t.c < 0 ? '-' : '') + body : (t.c < 0 ? '-' : '+') + body;
    });
    return { q: M$(s), a: M$(polyTx([[tk[0].c + tk[1].c, 'x']], tk[2].c + tk[3].c)) };
  } });

T({ id: 'moji_paren', unit: 'moji', name: '一次式の加減（かっこをはずす）', level: 2, instr: CALC, grid: 2, sp: 18, pts: 4, rep: 3, kw: 'かっこ 分配法則 一次式',
  gen(r) {
    const P = () => ({ a: r.nz(-6, 6), b: r.nz(-9, 9) });
    const p1 = P(), p2 = P(), t = r.int(1, 4);
    const pl = (p) => polyTx([[p.a, 'x']], p.b);
    let tex, a, b;
    if (t === 1) { tex = `(${pl(p1)})+(${pl(p2)})`; a = p1.a + p2.a; b = p1.b + p2.b; }
    else if (t === 2) { tex = `(${pl(p1)})-(${pl(p2)})`; a = p1.a - p2.a; b = p1.b - p2.b; }
    else {
      const c1 = r.pick([2, 3, 4, -2, -3]), c2 = r.pick([2, 3, 4]), s2 = r.pick([1, -1]);
      tex = `${c1}(${pl(p1)})${s2 > 0 ? '+' : '-'}${c2}(${pl(p2)})`;
      a = c1 * p1.a + s2 * c2 * p2.a; b = c1 * p1.b + s2 * c2 * p2.b;
    }
    if (a === 0) return this.gen(r);
    return { q: M$(tex), a: M$(polyTx([[a, 'x']], b)) };
  } });

T({ id: 'moji_muldiv', unit: 'moji', name: '一次式と数の乗除', level: 2, instr: CALC, grid: 2, sp: 14, pts: 4, kw: '一次式 乗除 係数',
  gen(r) {
    const t = r.int(1, 4);
    let q, res;
    if (t === 1) { const d = r.pick([2, 3, 4, 5, 6]), c = d * r.nz(-4, 4), m = F(r.sign(), d); q = `${c}x\\times ${txp(m)}`; res = F(c).mul(m); }
    else if (t === 2) { const k = r.pick([2, 3, 4, 6, 8]), c = k * r.nz(-6, 6); q = `(${c}x)\\div ${k}`; res = F(c, k); }
    else if (t === 3) { const f = tryUntil(() => F(r.sign() * r.pick([2, 3, 4, 5]), r.pick([3, 5, 7])), (g) => g.d > 1); const c = f.n * r.nz(-3, 3); q = `${c}x\\div ${txp(f)}`; res = F(c).div(f); }
    else { const f = tryUntil(() => F(r.sign() * r.int(1, 5), r.pick([2, 3, 4, 6])), (g) => g.d > 1); const k = r.pick([2, 3, 4, 6, 8, 12]); q = `${tx(f)}x\\times ${k}`; res = f.mul(k); }
    if (res.n === 0) return this.gen(r);
    return { q: M$(q), a: M$(polyTx([[res, 'x']])) };
  } });

T({ id: 'moji_frac', unit: 'moji', name: '分数をふくむ式の加減', level: 3, instr: CALC, grid: 1, sp: 18, pts: 5, kw: '分数 通分 一次式',
  gen(r) {
    const [d1, d2] = tryUntil(() => [r.pick([2, 3, 4, 5, 6]), r.pick([2, 3, 4, 6, 8])], (p) => p[0] !== p[1]);
    const a1 = r.int(1, 5), b1 = r.nz(-6, 6), a2 = r.int(1, 5), b2 = r.nz(-6, 6);
    const s1 = r.pick([1, 1, -1]), s2 = r.pick([1, -1]);
    const L = lcm(d1, d2);
    let A = s1 * a1 * (L / d1) + s2 * a2 * (L / d2), B = s1 * b1 * (L / d1) + s2 * b2 * (L / d2);
    if (A === 0) return this.gen(r);
    const g = gcd(gcd(A, B), L);
    A /= g; B /= g; const L2 = L / g;
    const tex = (s1 < 0 ? '-' : '') + `\\frac{${polyTx([[a1, 'x']], b1)}}{${d1}}` + (s2 > 0 ? '+' : '-') + `\\frac{${polyTx([[a2, 'x']], b2)}}{${d2}}`;
    const ans = L2 === 1 ? polyTx([[A, 'x']], B) : `\\frac{${polyTx([[A, 'x']], B)}}{${L2}}`;
    return { q: M$(tex), a: M$(ans) };
  } });

T({ id: 'moji_ineq', unit: 'moji', name: '数量の関係を等式・不等式で表す', level: 2, instr: '次の数量の関係を，等式または不等式で表しなさい。', grid: 1, sp: 12, pts: 4, kw: '等式 不等式 数量関係',
  gen(r) {
    const k = r.int(2, 9), m = r.int(2, 6), P = r.pick([800, 1000, 1200, 1500, 2000]), c = r.int(2, 9) * 5;
    return r.pick([
      { q: `1 個 $a$ 円のおかし ${k} 個と，1 本 $b$ 円のジュース ${m} 本の代金の合計が，${P} 円以下である。`, a: `$${k}a+${m}b\\leqq ${P}$` },
      { q: `ある数 $x$ の ${k} 倍に ${m} を加えた数は，${c} より大きい。`, a: `$${k}x+${m}>${c}$` },
      { q: `$x$ 人の生徒に，えんぴつを 1 人 ${k} 本ずつ配ると，$y$ 本のえんぴつでは ${m} 本足りなかった。`, a: `$${k}x-y=${m}$（$y=${k}x-${m}$ でもよい）` },
      { q: `$x$ km の道のりを，時速 $y$ km で進んだら，かかった時間は ${k} 時間より短かった。`, a: `$\\frac{x}{y}<${k}$` },
      { q: `$a$ 円の品物を ${m} 個買って，${P} 円出したら，おつりが $b$ 円だった。`, a: `$${P}-${m}a=b$` },
      { q: `$x$ の ${k} 倍から ${m} をひいた数は，$y$ 以上である。`, a: `$${k}x-${m}\\geqq y$` },
    ]);
  } });

T({ id: 'moji_pattern', kind: 'block', unit: 'moji', name: '規則性（マッチ棒の本数）', level: 3, kw: '規則性 マッチ棒 文字式 入試 n',
  gen(r) {
    const shape = r.pick(['sq', 'tri', 'hex']);
    const info = { sq: { name: '正方形', k: 3 }, tri: { name: '正三角形', k: 2 }, hex: { name: '正六角形', k: 5 } }[shape];
    const k = info.k, n2 = r.int(10, 30), n3 = r.int(12, 40), K = k * n3 + 1;
    return {
      instr: `マッチ棒を使って，下の図のように${info.name}を横一列にならべていきます。${info.name}を $n$ 個つくるときについて，次の問いに答えなさい。`,
      fig: { t: 'match', p: { shape, n: 3 } },
      items: [
        { q: `必要なマッチ棒の本数を，$n$ を使った式で表しなさい。`, a: `$${k}n+1$（本）`, sp: 14, pts: 4 },
        { q: `$n=${n2}$ のとき，必要なマッチ棒は何本ですか。`, a: `$${k}\\times ${n2}+1=${k * n2 + 1}$（本）`, sp: 14, pts: 4 },
        { q: `マッチ棒が ${K} 本あるとき，${info.name}は何個つくれますか。`, a: `$${k}n+1$ が ${K} になるのは，$(${K}-1)\\div ${k}=${n3}$ より ${n3} 個`, sp: 16, pts: 5 },
      ],
    };
  } });

T({ id: 'moji_digits', kind: 'block', unit: 'moji', name: '整数の性質を文字式で説明する', level: 3, kw: '整数 倍数 説明 文字式 入試',
  gen(r) {
    const sum = r.chance(0.5);
    return {
      instr: `十の位の数が $a$，一の位の数が $b$ である 2 けたの自然数があります。次の問いに答えなさい。ただし，$a$，$b$ は 1 けたの自然数とします。`,
      items: [
        { q: `この自然数を，$a$，$b$ を使った式で表しなさい。`, a: `$10a+b$`, sp: 8, pts: 3 },
        { q: `十の位の数と一の位の数を入れかえてできる自然数を，$a$，$b$ を使った式で表しなさい。`, a: `$10b+a$`, sp: 8, pts: 3 },
        sum
          ? { q: `もとの自然数と，入れかえてできる自然数の和は $11$ の倍数になります。そのわけを説明しなさい。`, a: `$(10a+b)+(10b+a)=11a+11b=11(a+b)$ で，$a+b$ は整数だから，和は $11$ の倍数になる。`, sp: 30, pts: 6 }
          : { q: `もとの自然数から，入れかえてできる自然数をひいた差は $9$ の倍数になります。そのわけを説明しなさい。`, a: `$(10a+b)-(10b+a)=9a-9b=9(a-b)$ で，$a-b$ は整数だから，差は $9$ の倍数になる。`, sp: 30, pts: 6 },
      ],
    };
  } });

