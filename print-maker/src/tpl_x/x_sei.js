/* ================================================================
   中1　正負の数 — 追加の問題（標準・応用・入試）
   すべてオリジナル（教科書・入試によく出る「型」を参考にした自作）。
   どの問題も，答えを先に決めて組み立てるか，別の計算（全数調べ・式木の計算）で検算する。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('sei_ex_janken', [2, 3, 3]);
  setLvs('sei_ex_table', [2, 2, 3]);
  setLvs('sei_ex_prime', [2, 3, 3]);
  setLvs('sei_ex_seq', [2, 3, 4]);
  setLvs('sei_ex_ops', [3, 4]);
  setLvs('sei_ex_abs', [2, 3, 4]);
  setLvs('sei_ex_timezone', [2, 2, 3]);

  const Q = '次の問いに答えなさい。';
  const CALC = '次の計算をしなさい。';
  const prime = (n) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
  /* 素因数分解：[[素数, 指数], …] */
  const fz = (n) => { const fs = []; let m = n; for (let p = 2; p <= m; p++) { let c = 0; while (m % p === 0) { m /= p; c++; } if (c) fs.push([p, c]); } return fs; };
  const fzTx = (fs) => fs.map(([p, c]) => (c > 1 ? `${p}^{${c}}` : String(p))).join('\\times ');
  const fzVal = (fs) => fs.reduce((v, [p, c]) => v * Math.pow(p, c), 1);
  const sgn = (v) => (v > 0 ? '+' + v : String(v));         /* 符号つき（+3，-3，0） */
  const t10 = (v) => decStr(F(v, 10));                       /* 10 倍の整数 → 小数の文字列 */
  const sumA = (a) => a.reduce((x, y) => x + y, 0);

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 乗除の混じった計算（3 つの数） ---- */
  T({ id: 'sei_x_muldiv', unit: 'sei', level: 2, sub: 'johjo', name: '乗法と除法の混じった計算（3 つの数）',
    kw: '乗法 除法 混じった 乗除 逆数 分数 符号 3つの数', instr: CALC, grid: 2, sp: 18, pts: 4, rep: 2,
    gen(r) {
      const kind = r.pick(['int', 'int', 'frac', 'mix']);
      const ops = r.pick([['/', '*'], ['*', '/'], ['/', '/']]);
      const fr = () => F(r.sign() * r.int(1, 9), r.pick([2, 3, 4, 5, 6, 8, 9]));
      const e = tryUntil(() => {
        let v;
        if (kind === 'int') v = [r.nz(-36, 36), r.nz(-9, 9), r.nz(-9, 9)].map((x) => F(x));
        else if (kind === 'frac') v = [fr(), fr(), fr()];
        else v = r.shuffle([F(r.nz(-24, 24)), fr(), fr()]);
        return { v, e: Bo(ops[1], Bo(ops[0], Lp(v[0]), Lp(v[1])), Lp(v[2])) };
      }, (z) => {
        if (z.v.some((x) => x.d === 1 && Math.abs(x.n) === 1)) return false;
        if (new Set(z.v.map((x) => x.abs().v)).size < 3) return false;
        const negs = z.v.filter((x) => x.n < 0).length;
        if (negs === 0) return false;
        /* 左から順に計算して検算（式木とは別の計算） */
        let w = z.v[0];
        for (let i = 0; i < 2; i++) w = ops[i] === '*' ? w.mul(z.v[i + 1]) : w.div(z.v[i + 1]);
        chkEq(w, evalE(z.e), 'muldiv');
        if (kind === 'int') return divsExact(z.e) && w.isInt && Math.abs(w.n) <= 60;
        if (kind === 'frac') return z.v.every((x) => x.d !== 1) && Math.abs(w.n) <= 20 && w.d <= 9 && !(w.d === 1 && Math.abs(w.n) === 1 && r.chance(0.5));
        return z.v.filter((x) => x.d !== 1).length === 2 && Math.abs(w.n) <= 30 && w.d <= 9;
      }, 4000);
      return { q: M$(txE(e.e)), a: M$(tx(evalE(e.e))) };
    } });

  /* ---- 分数・小数をふくむ四則の混じった計算 ---- */
  T({ id: 'sei_x_fracmix', unit: 'sei', level: 2, sub: 'konzai', name: '分数・小数をふくむ四則の混じった計算',
    kw: '四則 混じった 分数 小数 累乗 計算の順序 乗除を先に', instr: CALC, grid: 2, sp: 22, pts: 4, rep: 2,
    gen(r) {
      const pat = r.int(1, 4);
      const fr = (ds) => tryUntil(() => F(r.sign() * r.int(1, 8), r.pick(ds || [2, 3, 4, 5, 6, 8])), (f) => f.d !== 1);
      const z = tryUntil(() => {
        let e;
        if (pat === 1) e = Bo(r.pick(['+', '-']), Lf(fr()), Bo('*', Lp(fr()), Lp(fr())));
        else if (pat === 2) e = Bo(r.pick(['+', '-']), Bo('/', Lp(fr()), Lp(fr())), Lp(fr()));
        else if (pat === 3) e = Bo(r.pick(['+', '-']), Bo('*', Pw(Gp(N(fr([2, 3, 4]))), 2), Lp(r.pick([-1, 1]) * r.int(2, 12))), Lp(fr([2, 3, 4, 6])));
        else {
          const a = F(r.nz(-9, 9), 10), b = F(r.pick([-1, 1]) * r.int(2, 9)), c = F(r.nz(-36, 36), 10), d = F(r.pick([-1, 1]) * r.int(2, 9), 10);
          e = Bo(r.pick(['+', '-']), Bo('*', Lp(a), Lp(b)), Bo('/', Lp(c), Lp(d)));
        }
        return e;
      }, (e) => {
        let v; try { v = evalE(e); } catch (x) { return false; }
        if (pat === 4) { const q = evalE(e.r); return decStr(q) !== null && q.d <= 10 && decStr(v) !== null && v.d <= 10 && Math.abs(v.v) <= 30 && !v.eq(0); }
        return Math.abs(v.n) <= 30 && v.d <= 12 && !v.eq(0);
      }, 4000);
      /* 検算：同じ式を，項ごとに別に計算する */
      const v = evalE(z);
      const L = evalE(z.l), R = evalE(z.r);
      chkEq(z.op === '+' ? L.add(R) : L.sub(R), v, 'fracmix');
      const dm = pat === 4;
      return { q: M$(txE(z, dm)), a: M$(dm && decStr(v) !== null ? decStr(v) : tx(v)) };
    } });

  /* ---- 数の範囲と四則（いつもできるか・反例） ---- */
  const SETS = [
    { nm: '自然数', ok: (f) => f.isInt && f.n > 0 },
    { nm: '整数', ok: (f) => f.isInt },
    { nm: '数全体', ok: () => true },
  ];
  const OPS = [['加法', '＋', (a, b) => a.add(b)], ['減法', '−', (a, b) => a.sub(b)], ['乗法', '×', (a, b) => a.mul(b)], ['除法', '÷', (a, b) => a.div(b)]];
  /* その範囲の数どうしの計算の結果が，いつもその範囲に入るかを，小さい数で全部調べる */
  const DOM = (() => { const d = []; for (let n = -8; n <= 8; n++) for (const k of [1, 2, 3, 4]) d.push(F(n, k)); return d; })();
  const closedEx = (S, op) => {
    for (const a of DOM) for (const b of DOM) {
      if (!S.ok(a) || !S.ok(b)) continue;
      if (op[0] === '除法' && b.eq(0)) continue;
      if (!S.ok(op[2](a, b))) return [a, b];
    }
    return null;
  };
  T({ id: 'sei_x_numset', unit: 'sei', level: 2, sub: 'imi', name: '数の範囲と四則（計算がいつもできるか）',
    kw: '数の集合 自然数 整数 数全体 四則 いつもできる 反例 範囲', instr: Q, sp: 12, pts: 4, aw: 70,
    gen(r) {
      if (r.chance(0.5)) {
        const S = r.pick(SETS.slice(0, 2)), order = r.shuffle(OPS), K = ['ア', 'イ', 'ウ', 'エ'];
        const ans = order.map((op, i) => [K[i], op]).filter(([, op]) => !closedEx(S, op));
        const w = S.nm === '自然数' ? '自然数' : S.nm === '整数' ? '整数' : '数';
        const ch = order.map((op, i) => `${K[i]}　${w}${op[1]}${w}`).join('　　');
        return { q: `${S.nm}の範囲で計算します。次のア〜エの計算のうち，計算の結果がいつも${S.nm === '数全体' ? '数' : S.nm}になるものを，すべて選びなさい。ただし，0 でわることは考えません。\n${ch}`,
          a: ans.map(([k]) => k).join('，') + `（${ans.map(([, op]) => op[0]).join('・')}）` };
      }
      const cs = [[SETS[0], OPS[1]], [SETS[0], OPS[3]], [SETS[1], OPS[3]]];
      const [S, op] = r.pick(cs);
      chkEq(closedEx(S, op) ? 1 : 0, 1, 'numset');
      /* 反例をつくる */
      const ex = tryUntil(() => {
        if (S.nm === '自然数' && op[0] === '減法') { const a = r.int(1, 9), b = r.int(a + 1, a + 9); return [a, b]; }
        if (S.nm === '自然数') { const b = r.int(2, 9), a = r.int(1, 20); return [a, b]; }
        const b = r.nz(-9, 9), a = r.nz(-20, 20); return [a, b];
      }, ([a, b]) => !S.ok(op[2](F(a), F(b))) && (S.nm === '自然数' || a < 0 || b < 0));
      const res = op[2](F(ex[0]), F(ex[1]));
      chkEq(S.ok(res) ? 1 : 0, 0, 'numset ex');
      const sym = op[0] === '減法' ? '-' : '\\div ';
      return { q: `${S.nm}どうしの${op[0]}の結果は，いつも${S.nm}になるとはかぎりません。そのことを示す例を 1 つあげなさい。`,
        a: `（例）$${ex[0] < 0 ? `(${ex[0]})` : ex[0]}${sym}${ex[1] < 0 ? `(${ex[1]})` : ex[1]}=${tx(res)}$ で，$${tx(res)}$ は${S.nm}ではない。（ほかにも，正しい例であればよい）` };
    } });

  /* ---- 素因数分解を使って最大公約数・最小公倍数 ---- */
  T({ id: 'sei_x_gcdlcm', unit: 'sei', level: 2, sub: 'inzu', name: '素因数分解を使って最大公約数・最小公倍数を求める',
    kw: '素因数分解 最大公約数 最小公倍数 約数 倍数 利用', instr: Q, sp: 16, pts: 4,
    gen(r) {
      const z = tryUntil(() => {
        const g = r.pick([4, 6, 8, 9, 12, 14, 15, 18, 20, 24]), m = r.int(2, 9), n = r.int(2, 9);
        return { g, m, n, a: g * m, b: g * n };
      }, (v) => v.m < v.n && gcd(v.m, v.n) === 1 && v.b <= 216 && v.a >= 24 && fz(v.a).length >= 2 && fz(v.b).length >= 2);
      const { a, b } = z, fa = fz(a), fb = fz(b);
      const ps = [...new Set(fa.concat(fb).map(([p]) => p))].sort((x, y) => x - y);
      const ex = (fs, p) => (fs.find(([q]) => q === p) || [p, 0])[1];
      const G = ps.map((p) => [p, Math.min(ex(fa, p), ex(fb, p))]).filter(([, c]) => c > 0);
      const L = ps.map((p) => [p, Math.max(ex(fa, p), ex(fb, p))]);
      chkEq(fzVal(G), gcd(a, b), 'gcd');
      chkEq(fzVal(L), lcm(a, b), 'lcm');
      chkEq(fzVal(fa), a, 'fa'); chkEq(fzVal(fb), b, 'fb');
      return { q: `$${a}$ と $${b}$ をそれぞれ素因数分解して，$${a}$ と $${b}$ の最大公約数と最小公倍数を求めなさい。`,
        a: `$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より，最大公約数は $${fzTx(G)}=${gcd(a, b)}$，最小公倍数は $${fzTx(L)}=${lcm(a, b)}$` };
    } });

  /* ================================================================
     応用（level 3）：小問
     ================================================================ */

  /* ---- カードを □ に入れて，式の値を最大・最小にする ---- */
  const CARD_FORMS = [
    /* why(c)：考え方の文と，その考え方で出てくる値の候補（検算用） */
    { tx: '\\qbox\\times \\qbox-\\qbox\\times \\qbox', f: (a, b, c, d) => a * b - c * d, e: (a, b, c, d) => Bo('-', Bo('*', Lp(a), Lp(b)), Bo('*', Lp(c), Lp(d))),
      why: (c) => {
        const prs = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], vals = [];
        const txt = prs.map(([p, q]) => {
          const P = c[p[0]] * c[p[1]], R = c[q[0]] * c[q[1]]; vals.push(P - R, R - P);
          return `$${sh(c[p[0]])}\\times ${sh(c[p[1]])}=${P}$ と $${sh(c[q[0]])}\\times ${sh(c[q[1]])}=${R}$ → $${pmTx(P - R)}$`;
        });
        return { txt: `2 枚ずつの積を 2 つつくり，一方から他方をひく。組み方は 3 通りで，${txt.join('，')}`, vals };
      } },
    { tx: '(\\qbox+\\qbox)\\times (\\qbox-\\qbox)', f: (a, b, c, d) => (a + b) * (c - d), e: (a, b, c, d) => Bo('*', Gp(Bo('+', Lp(a), Lp(b))), Gp(Bo('-', Lp(c), Lp(d)))),
      why: (c) => {
        const vals = [], txt = [];
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
          const rest = [0, 1, 2, 3].filter((k) => k !== i && k !== j), s = c[i] + c[j], t = Math.abs(c[rest[0]] - c[rest[1]]);
          vals.push(s * t, -s * t);
          txt.push(`$${c[i]},\\ ${c[j]}$ → 和 $${s}$，差 $${pmTx(t)}$，値 $${pmTx(s * t)}$`);
        }
        return { txt: `たす 2 枚を決めると，和と，残り 2 枚の差（ひく順で符号が変わる）が決まる。${txt.join('／')}`, vals };
      } },
    { tx: '\\qbox\\times \\qbox\\times \\qbox-\\qbox', f: (a, b, c, d) => a * b * c - d, e: (a, b, c, d) => Bo('-', Bo('*', Bo('*', Lp(a), Lp(b)), Lp(c)), Lp(d)),
      why: (c) => {
        const vals = [], txt = c.map((d, i) => {
          const o = c.filter((_, k) => k !== i), v = o[0] * o[1] * o[2] - d; vals.push(v);
          return `$${d}$ のとき $${o.map(sh).join('\\times ')}-${sh(d)}=${v}$`;
        });
        return { txt: `ひく 1 枚を決めると値が決まる（かける順は値に関係ない）。ひく数が ${txt.join('，')}`, vals };
      } },
  ];
  const sh = (x) => (x < 0 ? `(${x})` : String(x));
  const pmTx = (v) => (v === 0 ? '0' : `\\pm ${Math.abs(v)}`);
  const perms4 = (a) => { const out = []; const rec = (rest, cur) => { if (!rest.length) { out.push(cur); return; } rest.forEach((x, i) => rec(rest.filter((_, j) => j !== i), cur.concat([x]))); }; rec(a, []); return out; };
  T({ id: 'sei_x_card', unit: 'sei', level: 3, sub: 'riyo', name: '4 枚のカードを式に入れて，値を最大・最小にする',
    kw: 'カード 最大 最小 正負の数 式の値 入れ方 調べる 四則', instr: Q, sp: 24, pts: 6,
    gen(r) {
      const fm = r.pick(CARD_FORMS), want = r.pick(['大き', '小さ']);
      const z = tryUntil(() => {
        const c = r.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 4).sort((x, y) => x - y);
        const all = perms4(c).map((p) => ({ p, v: fm.f(...p) }));
        const best = all.reduce((m, o) => ((want === '大き' ? o.v > m.v : o.v < m.v) ? o : m), all[0]);
        return { c, all, best };
      }, (o) => o.c.filter((v) => v < 0).length >= 2 && o.c.filter((v) => v > 0).length >= 1 && Math.abs(o.best.v) <= 80
        && o.best.v !== fm.f(...o.c) && o.best.v !== fm.f(...o.c.slice().reverse()));
      const { c, best } = z;
      const e = fm.e(...best.p);
      chkEq(evalE(e), best.v, 'card');
      /* 考え方の候補の中の最大・最小が，全部調べた値と同じか */
      const wy = fm.why(c);
      chkEq(want === '大き' ? Math.max(...wy.vals) : Math.min(...wy.vals), best.v, 'card why');
      /* 例の式：カードの数を □ に入れた形（かっこの中にかっこがあれば { } にする） */
      let k = 0, exTx = '';
      fm.tx.split(/(\([^()]*\))/).forEach((part) => {
        const neg = (part.match(/\\qbox/g) || []).some((_, j) => best.p[k + j] < 0);
        let t = part.replace(/\\qbox/g, () => sh(best.p[k++]));
        if (part[0] === '(' && neg) t = '\\{' + t.slice(1, -1) + '\\}';
        exTx += t;
      });
      return { q: `$${c.join(',\\ ')}$ の数が書かれた 4 枚のカードがあります。この 4 枚のカードを，次の式の □ に 1 枚ずつ入れて計算します。計算の結果が最も${want}くなるときの値を求めなさい。\n$${fm.tx}$`,
        a: `$${best.v}$（${wy.txt}。このうち最も${want}いのは $${best.v}$ で，たとえば $${exTx}=${best.v}$）`, aw: 70 };
    } });

  /* ---- 基準との差の表と平均から，わからない数を求める ---- */
  const AVG_SC = [
    { what: '得点', u: '点', who: '生徒', base: [60, 65, 70, 75], lo: -15, hi: 15 },
    { what: '記録', u: 'cm', who: '選手', base: [360, 380, 400, 420], lo: -30, hi: 30, ttl: '走り幅とびの' },
    { what: '身長', u: 'cm', who: '生徒', base: [150, 155, 160], lo: -10, hi: 10 },
  ];
  const un = (s) => (s.u === '点' ? ' 点' : ` ${s.u} `);   /* 「69 点のとき」「161 cm のとき」 */
  const unq = (s) => (s.u === '点' ? '点' : ` ${s.u} `);  /* 「何点」「何 cm 」 */
  T({ id: 'sei_x_avgfind', unit: 'sei', level: 3, sub: 'riyo', name: '基準との差の表と平均から，わからない値を求める',
    kw: '平均 基準 差 表 仮平均 逆算 得点 正負の数 利用', instr: Q, sp: 26, pts: 6,
    gen(r) { return avgGen(r); } });
  function avgGen(r) {
    const s = r.pick(AVG_SC), nm = ['A', 'B', 'C', 'D', 'E'], what = (s.ttl || '') + s.what;
    if (r.chance(0.5)) {
      const base = r.pick(s.base);
      const z = tryUntil(() => {
        const d = [0, 1, 2, 3].map(() => r.nz(s.lo, s.hi)), avgD = r.nz(-6, 6);
        return { d: d.concat([avgD * 5 - sumA(d)]), avgD };
      }, (v) => v.d[4] !== 0 && Math.abs(v.d[4]) <= s.hi + 4, 2000);
      const { d, avgD } = z, avg = base + avgD, ansV = base + d[4];
      chkEq(F(sumA(d.map((x) => base + x)), 5), avg, 'avgfind1');
      const rows = [[s.who, ...nm], [`基準との差（${s.u}）`, ...d.slice(0, 4).map((x) => `$${sgn(x)}$`), { v: `$${sgn(d[4])}$`, b: 1 }]];
      return { q: `次の表は，5 人の${s.who}の${what}について，${base}${un(s)}を基準にして，基準との差を正の数・負の数で表したものです。E の欄は消えてしまっています。5 人の${what}の平均が ${avg}${un(s)}のとき，E の${what}は何${unq(s)}ですか。`,
        a: `平均は基準より $${avg}-${base}=${sgn(avgD)}$（${s.u}）だから，基準との差の合計は $${txp(F(avgD))}\\times 5=${avgD * 5}$。A〜D の差の合計は $${sumA(d.slice(0, 4))}$ だから，E の差は $${avgD * 5}-${txp(F(sumA(d.slice(0, 4))))}=${d[4]}$。E の${what}は $${base}+${txp(F(d[4]))}=${ansV}$（${s.u}）`,
        fig: { t: 'table', p: { rows } } };
    }
    /* A を基準にした差の表と平均から，A の値を求める */
    const z = tryUntil(() => {
      const d = [0].concat([1, 2, 3, 4].map(() => r.nz(s.lo, s.hi))), A = r.pick(s.base) + r.int(-8, 8);
      return { d, A };
    }, (v) => sumA(v.d) % 5 === 0 && sumA(v.d) !== 0 && new Set(v.d).size === 5, 3000);
    const { d, A } = z, avg = A + sumA(d) / 5;
    chkEq(F(sumA(d.map((x) => A + x)), 5), avg, 'avgfind2');
    const rows = [[s.who, ...nm], [`A との差（${s.u}）`, ...d.map((x) => `$${sgn(x)}$`)]];
    return { q: `次の表は，5 人の${s.who} A〜E の${what}について，A の${what}を基準にして，A との差を正の数・負の数で表したものです。5 人の${what}の平均が ${avg}${un(s)}のとき，A の${what}は何${unq(s)}ですか。`,
      a: `A との差の合計は $${sumA(d)}$ で，その平均は $${txp(F(sumA(d)))}\\div 5=${sumA(d) / 5}$。つまり 5 人の平均は A の${what}より ${Math.abs(sumA(d) / 5)}${un(s)}${sumA(d) > 0 ? '大きい' : '小さい'}から，A の${what}は $${avg}-${txp(F(sumA(d) / 5))}=${A}$（${s.u}）`,
      fig: { t: 'table', p: { rows } } };
  }

  /* ---- 数直線上を交互に動く点（規則性） ---- */
  T({ id: 'sei_x_pmove', unit: 'sei', level: 3, sub: 'riyo', name: '数直線上を正・負の方向に交互に動く点（規則性）',
    kw: '数直線 点 動く 交互 規則性 組にする 正の方向 負の方向 位置', instr: Q, sp: 26, pts: 6,
    gen(r) {
      const m = r.pick([1, 1, 2, 3]), first = r.pick([1, -1]);   /* first：1 回目の向き */
      const dir1 = first > 0 ? '正' : '負', dir2 = first > 0 ? '負' : '正';
      const pos = (n) => { let p = 0; for (let k = 1; k <= n; k++) p += (k % 2 === 1 ? first : -first) * k * m; return p; };
      const step = m === 1 ? '回数と同じ数だけ' : `回数の ${m} 倍の数だけ`;
      const intro = `数直線上の原点に点 P があります。P を，1 回目は${dir1}の方向に ${m}，2 回目は${dir2}の方向に ${2 * m}，3 回目は${dir1}の方向に ${3 * m}，……のように，${step}，${dir1}の方向と${dir2}の方向に交互に動かします。`;
      const pair = -first * m;   /* 2 回で動く量 */
      const pairTx = `(${first > 0 ? '+' : '-'}${m})+(${first > 0 ? '-' : '+'}${2 * m})=${sgn(pair)}`;
      if (r.chance(0.6)) {
        const n = r.int(21, 69), k = Math.floor(n / 2), P = pos(n);
        chkEq(P, n % 2 === 0 ? pair * k : pair * k + first * n * m, 'pmove');
        const ans = n % 2 === 0
          ? `1 回目と 2 回目，3 回目と 4 回目，……を組にすると，1 組で $${pairTx}$ だけ動く。${n} 回では ${k} 組だから，$${txp(F(pair))}\\times ${k}=${P}$`
          : `1 回目と 2 回目，3 回目と 4 回目，……を組にすると，1 組で $${pairTx}$ だけ動く。${n - 1} 回目までで ${k} 組だから $${txp(F(pair))}\\times ${k}=${pair * k}$。${n} 回目に${dir1}の方向に ${n * m} 動くから，$${pair * k}+${txp(F(first * n * m))}=${P}$`;
        return { q: `${intro}P を ${n} 回動かしたとき，P の位置を表す数を求めなさい。`, a: `$${P}$（${ans}）` };
      }
      /* 位置から回数を求める：偶数回目の位置は pair×組の数 */
      const k = r.int(8, 30), target = pair * k;
      let first_n = 0; for (let n = 1; n <= 200; n++) if (pos(n) === target) { first_n = n; break; }
      chkEq(first_n, 2 * k, 'pmove inv');
      return { q: `${intro}P の位置を表す数がはじめて $${target}$ になるのは，P を何回動かしたときですか。`,
        a: `${2 * k} 回（1 回目と 2 回目，3 回目と 4 回目，……を組にすると，1 組で $${pairTx}$ だけ動くので，偶数回目の位置は $${sgn(pair)}$，$${sgn(2 * pair)}$，$${sgn(3 * pair)}$，…。奇数回目の位置は${first > 0 ? '正' : '負'}の数になる。$${target}\\div ${txp(F(pair))}=${k}$（組）だから，$${k}\\times 2=${2 * k}$（回）` + '）' };
    } });

  /* ---- タイルを並べて正方形・紙を正方形に切り分ける（素因数分解の利用） ---- */
  T({ id: 'sei_x_tiles', unit: 'sei', level: 3, sub: 'inzu', name: '素因数分解の利用（タイルで正方形をつくる・正方形に切り分ける）',
    kw: '素因数分解 最小公倍数 最大公約数 タイル 正方形 敷きつめる 切り分ける 利用', instr: Q, sp: 26, pts: 6,
    gen(r) {
      const big = r.chance(0.5);
      const z = tryUntil(() => {
        const g = big ? r.int(2, 12) : r.int(4, 18), m = r.int(2, 9), n = r.int(2, 9);
        return { g, m, n, a: g * m, b: g * n };
      }, (v) => v.m < v.n && gcd(v.m, v.n) === 1 && v.a >= 8 && (big ? v.b <= 60 : v.b <= 150) && !prime(v.a) && !prime(v.b) && v.g > 1);
      const { a, b } = z, fa = fz(a), fb = fz(b);
      if (big) {
        const L = lcm(a, b), cnt = (L / a) * (L / b);
        /* 検算：正方形の 1 辺を 1 から順に調べる */
        let s = 1; while (s % a !== 0 || s % b !== 0) s++;
        chkEq(s, L, 'tiles lcm');
        return { q: `縦 ${a} cm，横 ${b} cm の長方形のタイルがたくさんあります。このタイルを同じ向きにすきまなく並べて，できるだけ小さい正方形をつくります。正方形の 1 辺の長さと，使うタイルの枚数を求めなさい。`,
          a: `正方形の 1 辺は ${a} と ${b} の最小公倍数。$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より ${L} cm。タイルは縦に $${L}\\div ${a}=${L / a}$（枚），横に $${L}\\div ${b}=${L / b}$（枚）並ぶから，$${L / a}\\times ${L / b}=${cnt}$（枚）。答え 1 辺 ${L} cm，${cnt} 枚` };
      }
      const G = gcd(a, b), cnt = (a / G) * (b / G);
      let s = Math.min(a, b); while (a % s !== 0 || b % s !== 0) s--;
      chkEq(s, G, 'tiles gcd');
      return { q: `縦 ${a} cm，横 ${b} cm の長方形の紙があります。この紙を，あまりが出ないように，同じ大きさのできるだけ大きい正方形に切り分けます。正方形の 1 辺の長さと，正方形が何枚できるかを求めなさい。`,
        a: `正方形の 1 辺は ${a} と ${b} の最大公約数。$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より ${G} cm。縦に $${a}\\div ${G}=${a / G}$（枚），横に $${b}\\div ${G}=${b / G}$（枚）だから，$${a / G}\\times ${b / G}=${cnt}$（枚）。答え 1 辺 ${G} cm，${cnt} 枚` };
    } });

  /* ================================================================
     応用（level 3）：大問
     ================================================================ */

  /* ---- 最高気温・最低気温の表 ---- */
  T({ id: 'sei_x_b_temp', unit: 'sei', level: 3, kind: 'block', sub: 'riyo', name: '最高気温と最低気温の表（気温の差・平均の変化）',
    kw: '気温 最高気温 最低気温 差 表 平均 小数 正負の数 利用',
    gen(r) {
      const city = ['A 市', 'B 市', 'C 市', 'D 市', 'E 市'];
      const z = tryUntil(() => {
        const lo = city.map(() => r.int(-89, 39)), hi = lo.map((l) => l + r.int(40, 160));
        return { lo, hi, df: hi.map((h, i) => h - lo[i]) };
      }, (v) => {
        const mx = Math.max(...v.df);
        return v.lo.filter((x) => x < 0).length >= 3 && v.df.filter((x) => x === mx).length === 1 && v.lo.every((x) => x !== 0 && x % 10 !== 0)
          && v.hi.every((x) => x % 10 !== 0) && v.lo.indexOf(Math.min(...v.lo)) !== v.df.indexOf(mx);
      }, 3000);
      const { lo, hi, df } = z;
      const i1 = tryUntil(() => r.int(0, 4), (i) => lo[i] < 0 && df[i] !== Math.max(...df));
      const im = df.indexOf(Math.max(...df));
      const i3 = r.int(0, 4), dAvg = r.pick([2, 4, 6, 8, 12]) * r.sign(), lo3 = lo[i3] + 5 * dAvg;
      /* 検算：5 都市の平均の変化を直接計算 */
      const lo2 = lo.slice(); lo2[i3] = lo3;
      chkEq(F(sumA(lo2) - sumA(lo), 5), dAvg, 'temp avg');
      chkEq(hi[i1] - lo[i1], df[i1], 'temp diff');
      const rows = [['都市', ...city], ['最高気温（℃）', ...hi.map((v) => `$${t10(v)}$`)], ['最低気温（℃）', ...lo.map((v) => `$${t10(v)}$`)]];
      return {
        instr: '次の表は，ある日の 5 つの都市の最高気温と最低気温を表したものです。次の問いに答えなさい。',
        fig: { t: 'table', p: { rows } },
        items: [
          { q: `${city[i1]}の最高気温と最低気温の差は何℃ですか。`, a: `$${t10(hi[i1])}-(${t10(lo[i1])})=${t10(df[i1])}$（℃）`, sp: 10, pts: 3, lv: 1 },
          { q: '最高気温と最低気温の差がもっとも大きい都市はどこですか。また，その差は何℃ですか。',
            a: `${city[im]}，${t10(df[im])}℃（差は順に ${df.map((v) => t10(v)).join('，')}（℃））`, sp: 14, pts: 4, lv: 2 },
          { q: `次の日，${city[i3]}以外の 4 つの都市の最低気温は前の日と同じで，5 つの都市の最低気温の平均は，前の日より $${t10(Math.abs(dAvg))}$℃ ${dAvg > 0 ? '高く' : '低く'}なりました。次の日の ${city[i3]}の最低気温は何℃ですか。`,
            a: `5 つの都市の最低気温の合計は $${t10(dAvg)}\\times 5=${t10(5 * dAvg)}$（℃）変わる。それは ${city[i3]}だけの変化だから，$${t10(lo[i3])}${dAvg > 0 ? '+' + t10(5 * dAvg) : '+(' + t10(5 * dAvg) + ')'}=${t10(lo3)}$（℃）`, sp: 26, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）：小問
     ================================================================ */

  /* ---- 1 から N までの積は 2（3）で何回わり切れるか・末尾の 0 の数 ---- */
  T({ id: 'sei_x_ex_factorial', unit: 'sei', level: 4, sub: 'nyushi', name: '1 から N までの積の素因数の個数（何回わり切れるか・末尾の 0）',
    kw: '素因数分解 積 わり切れる 回数 末尾 0 の個数 倍数 入試', instr: Q, sp: 26, pts: 5,
    gen(r) {
      const kind = r.pick(['p', 'p', 'zero']);
      const p = kind === 'zero' ? 5 : r.pick([2, 3]);
      const n = kind === 'zero' ? r.int(26, 99) : p === 2 ? r.int(20, 50) : r.int(20, 60);
      /* 全部数える：1〜n それぞれの素因数 p の個数の和 */
      let brute = 0; for (let k = 1; k <= n; k++) { let m = k; while (m % p === 0) { m /= p; brute++; } }
      const parts = []; for (let q = p; q <= n; q *= p) parts.push([q, Math.floor(n / q)]);
      chkEq(sumA(parts.map((x) => x[1])), brute, 'factorial');
      const prod = `1\\times 2\\times 3\\times \\cdots\\times ${n}`;
      const list = parts.map(([q, c]) => `${q} の倍数は ${c} 個`).join('，');
      const sumTx = parts.length > 1 ? `$${parts.map((x) => x[1]).join('+')}=${brute}$` : `$${brute}$`;
      if (kind === 'zero') {
        let b2 = 0; for (let k = 1; k <= n; k++) { let m = k; while (m % 2 === 0) { m /= 2; b2++; } }
        if (b2 <= brute) throw new Error('2 の個数');
        return { q: `$${prod}$ を計算すると，一の位から 0 が何個続きますか。`,
          a: `${brute} 個（一の位から続く 0 の個数は，素因数分解したときの 2 と 5 の組の数。2 は 5 より多いので，5 の個数を数える。1 から ${n} までに，${list}ある（${parts.length > 1 ? '25 の倍数は 5 を 2 個ふくむ' : '25 の倍数はない'}）から，${sumTx}（個））` };
      }
      return { q: `$${prod}$ を計算した数は，$${p}$ で何回まで続けてわり切れますか。`,
        a: `${brute} 回（1 から ${n} までに，${list}ある。${p} の倍数は ${p} を 1 個以上，${p * p} の倍数は 2 個以上，……ふくむから，${sumTx}（回））` };
    } });

  /* ---- 1〜N に ＋・− をつけて和を K にする ---- */
  T({ id: 'sei_x_ex_signs', unit: 'sei', level: 4, sub: 'nyushi', name: '1 から N までの整数に符号をつけて和を決める（− をつける数）',
    kw: '符号 正負 和 和と差 組み合わせ 最も少ない 個数 入試', instr: Q, sp: 26, pts: 5, aw: 70,
    gen(r) {
      const n = r.int(8, 12), S = (n * (n + 1)) / 2;
      const z = tryUntil(() => ({ K: r.chance(0.7) ? -r.int(1, S - 2 * n) : r.int(1, S - 2 * n) }), (v) => (S - v.K) % 2 === 0 && (S - v.K) / 2 > 2 * n && (S - v.K) / 2 < S - n);
      const K = z.K, M = (S - K) / 2;
      /* 全部調べる：− をつける数の組で，和が M になるもののうち，個数が最小のもの */
      let best = null;
      for (let mask = 1; mask < (1 << n); mask++) {
        let s = 0, c = 0; for (let i = 0; i < n; i++) if (mask & (1 << i)) { s += i + 1; c++; }
        if (s === M && (!best || c < best.c)) best = { mask, c };
      }
      if (!best) throw new Error('signs');
      /* 確かめ：その符号のつけ方で和が K になる */
      let tot = 0; for (let i = 0; i < n; i++) tot += (best.mask & (1 << i)) ? -(i + 1) : i + 1;
      chkEq(tot, K, 'signs');
      const c = best.c, top = (k) => { let s = 0; for (let i = 0; i < k; i++) s += n - i; return s; };
      chkEq(top(c - 1) < M && top(c) >= M ? 1 : 0, 1, 'signs min');
      const minus = []; for (let i = n - 1; i >= 0; i--) if (best.mask & (1 << i)) minus.push(i + 1);
      const topL = []; for (let i = 0; i < c - 1; i++) topL.push(n - i);
      return { q: `$${n}$ 個の整数 $1,\\ 2,\\ 3,\\ \\cdots,\\ ${n}$ のそれぞれに，＋ か − のどちらかの符号をつけて，すべての和を求めたところ，$${K}$ になりました。− の符号をつけた整数の和を求めなさい。また，− の符号をつけた整数は，最も少なくて何個ですか。`,
        a: `−をつけた整数の和 ${M}，個数は最も少なくて ${c} 個（＋をつけた数の和と−をつけた数の和を合わせると $1+2+\\cdots+${n}=${S}$，＋の和から−の和をひくと $${K}$ だから，−の和は $\\{${S}-(${K})\\}\\div 2=${M}$。大きい方から ${c - 1} 個とっても $${topL.join('+')}=${top(c - 1)}$ で ${M} にとどかないので ${c} 個以上必要で，たとえば $${minus.join('+')}=${M}$ のように ${c} 個でできる）` };
    } });

  /* ---- 和と積から，異なる 3 つの整数を求める ---- */
  T({ id: 'sei_x_ex_three', unit: 'sei', level: 4, sub: 'nyushi', name: '和と積がわかっている，異なる 3 つの整数（場合分け）',
    kw: '3つの整数 和 積 約数 符号 場合分け 調べる 入試', instr: Q, sp: 26, pts: 5, aw: 60,
    gen(r) {
      const z = tryUntil(() => {
        const t = r.sample([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y);
        return { t, s: sumA(t), p: t[0] * t[1] * t[2] };
      }, (v) => {
        if (Math.abs(v.p) > 36 || Math.abs(v.p) < 6 || v.t.filter((x) => x < 0).length === 0 || Math.abs(v.s) > 9) return false;
        /* 全部調べる：和 s・積 p の異なる 3 つの整数（小さい順）がこの 1 組だけか */
        const P = Math.abs(v.p); let cnt = 0;
        for (let a = -P; a <= P; a++) for (let b = a + 1; b <= P; b++) { const c = v.s - a - b; if (c > b && a * b * c === v.p) cnt++; }
        return cnt === 1;
      }, 5000);
      const { t, s, p } = z, P = Math.abs(p);
      /* 絶対値の組（小さい順・重複あり）：|p| を 3 つの自然数の積に分ける */
      const dec = []; for (let a = 1; a <= P; a++) for (let b = a; b <= P; b++) if (P % (a * b) === 0 && P / (a * b) >= b) dec.push([a, b, P / (a * b)]);
      chkEq(t[0] * t[1] * t[2], p, 'three p'); chkEq(sumA(t), s, 'three s');
      const neg = p < 0 ? '負の数は 1 個か 3 個' : '負の数は 0 個か 2 個';
      return { q: `異なる 3 つの整数があります。この 3 つの整数の和は $${s}$，積は $${p}$ です。この 3 つの整数を求めなさい。`,
        a: `$${t.join('$，$')}$（積が $${p}$ だから，3 つの数の絶対値の積は ${P} で，${neg}。絶対値の組は ${dec.map((d) => d.join('と')).join('，')} の ${dec.length} 通り。それぞれ符号をつけて，異なる 3 つの数で和が $${s}$ になるものを調べると，$${t.map((x) => txp(F(x))).join('+')}=${s}$ だけ）` };
    } });
})();
