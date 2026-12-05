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
      const vv = e.v, w1 = ops[0] === '*' ? vv[0].mul(vv[1]) : vv[0].div(vv[1]), res = evalE(e.e), sy = (o) => (o === '*' ? '\\times ' : '\\div ');
      let ex;
      if (kind === 'int') {
        ex = `【考え方】乗法と除法だけの式は，左から順に計算する。積・商の符号は，負の数の個数で決まる。\n$${txE(e.e)}=${tx(w1)}${sy(ops[1])}${txp(vv[2])}$\n$=${tx(res)}$`;
      } else {
        const ts = [vv[0], ops[0] === '*' ? vv[1] : F(vv[1].d, vv[1].n), ops[1] === '*' ? vv[2] : F(vv[2].d, vv[2].n)], nneg = ts.filter((f) => f.n < 0).length;
        ex = `【考え方】わり算は，わる数の逆数をかけて乗法になおす。積の符号は，負の数の個数で決まる。\n$${txE(e.e)}=${ts.map(txp).join('\\times ')}$\n負の数が ${nneg} 個だから積は${nneg % 2 ? '負' : '正'}。$=${nneg % 2 ? '-' : ''}\\left(${ts.map((f) => tx(f.abs())).join('\\times ')}\\right)=${tx(res)}$`;
      }
      return { q: M$(txE(e.e)), a: M$(tx(res)), e: ex };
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
      return { q: M$(txE(z, dm)), a: M$(dm && decStr(v) !== null ? decStr(v) : tx(v)),
        e: `【考え方】計算の順序（累乗・かっこの中 → 乗法・除法 → 加法・減法）を守る。${dm ? '小数の積・商は，小数点の位置に注意する。' : '分数の加減は通分して計算する。'}\n${seiLines(z, dm)}` };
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
        const tsym = { 加法: '+', 減法: '-', 乗法: '\\times ', 除法: '\\div ' };
        const why = order.map((op, i) => {
          const cx = closedEx(S, op);
          if (!cx) return `${K[i]}（${op[0]}）：どんな${S.nm}どうしでも，結果は${S.nm}になる。`;
          const res = op[2](cx[0], cx[1]);
          return `${K[i]}（${op[0]}）：$${txp(cx[0])}${tsym[op[0]]}${txp(cx[1])}=${tx(res)}$ のように，${res.n < 0 ? '負の数になる' : '整数にならない'}ことがある。`;
        });
        return { q: `${S.nm}の範囲で計算します。次のア〜エの計算のうち，計算の結果がいつも${S.nm === '数全体' ? '数' : S.nm}になるものを，すべて選びなさい。ただし，0 でわることは考えません。\n${ch}`,
          a: ans.map(([k]) => k).join('，'),
          e: `【考え方】結果が${S.nm}にならない例が 1 つでもあれば，「いつも${S.nm}になる」とはいえない。\n${why.join('\n')}\nよって ${ans.map(([k]) => k).join('，')}` };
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
        a: `（例）$${ex[0] < 0 ? `(${ex[0]})` : ex[0]}${sym}${ex[1] < 0 ? `(${ex[1]})` : ex[1]}=${tx(res)}$（ほかにも，正しい例であればよい）`,
        e: `【考え方】${S.nm}どうしの${op[0]}で，結果が${S.nm}にならない例を 1 つ見つければよい。\n$${ex[0] < 0 ? `(${ex[0]})` : ex[0]}${sym}${ex[1] < 0 ? `(${ex[1]})` : ex[1]}=${tx(res)}$ で，$${tx(res)}$ は${res.n < 0 ? '負の数だから自然数ではない' : (S.nm === '整数' ? '分数だから整数ではない' : '整数ではないから自然数ではない')}。\nよって，${S.nm}どうしの${op[0]}の結果は，いつも${S.nm}になるとはかぎらない。` };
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
        a: `$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より，最大公約数は $${fzTx(G)}=${gcd(a, b)}$，最小公倍数は $${fzTx(L)}=${lcm(a, b)}$`,
        e: `【考え方】素因数分解して，各素数の指数をくらべる。最大公約数は共通な素数を指数の小さいほうで，最小公倍数はすべての素数を指数の大きいほうでかける。\n$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$\n${ps.map((p) => `$${p}$ の指数は ${ex(fa, p)} と ${ex(fb, p)}（小さいほう ${Math.min(ex(fa, p), ex(fb, p))}，大きいほう ${Math.max(ex(fa, p), ex(fb, p))}）`).join('，')}\n最大公約数は $${fzTx(G)}=${gcd(a, b)}$，最小公倍数は $${fzTx(L)}=${lcm(a, b)}$` };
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
        a: `$${best.v}$`, aw: 70,
        e: (() => {
          const parts = wy.txt.replace('。', '。\n').split('\n'), cand = parts[1] ? parts[1].split('／') : [], rows = [];
          for (let i = 0; i < cand.length; i += 2) rows.push(cand.slice(i, i + 2).join('／'));
          return `【考え方】${parts[0]}${cand.length ? '\n' + rows.join('\n') : ''}\nこのうち最も${want}いのは $${best.v}$ で，たとえば $${exTx}=${best.v}$`;
        })() };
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
        a: `$${ansV}$ ${s.u}`,
        e: `【考え方】基準との差の平均を求め，差の合計から E の差を出す。\n平均は基準より $${avg}-${base}=${sgn(avgD)}$（${s.u}）だから，基準との差の合計は $${txp(F(avgD))}\\times 5=${avgD * 5}$\nA〜D の差の合計は $${sumA(d.slice(0, 4))}$ だから，E の差は $${avgD * 5}-${txp(F(sumA(d.slice(0, 4))))}=${d[4]}$\nE の${what}は $${base}+${txp(F(d[4]))}=${ansV}$（${s.u}）`,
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
      a: `$${A}$ ${s.u}`,
      e: `【考え方】5 人の平均は，A の${what}に A との差の平均をたしたもの。\nA との差の合計は $${d.map((x) => txp(F(x))).join('+')}=${sumA(d)}$ で，その平均は $${txp(F(sumA(d)))}\\div 5=${sumA(d) / 5}$\nつまり 5 人の平均は A の${what}より ${Math.abs(sumA(d) / 5)}${un(s)}${sumA(d) > 0 ? '大きい' : '小さい'}から，A の${what}は $${avg}-${txp(F(sumA(d) / 5))}=${A}$（${s.u}）`,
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
          ? `1 組で $${pairTx}$ だけ動く。\n${n} 回では ${k} 組だから，$${txp(F(pair))}\\times ${k}=${P}$`
          : `1 組で $${pairTx}$ だけ動く。\n${n - 1} 回目までで ${k} 組だから $${txp(F(pair))}\\times ${k}=${pair * k}$\n${n} 回目に${dir1}の方向に ${n * m} 動くから，$${pair * k}+${txp(F(first * n * m))}=${P}$`;
        return { q: `${intro}P を ${n} 回動かしたとき，P の位置を表す数を求めなさい。`, a: `$${P}$`,
          e: `【考え方】1 回目と 2 回目，3 回目と 4 回目，……を 2 回ずつ組にして，1 組で動く量を使う。\n${ans}` };
      }
      /* 位置から回数を求める：偶数回目の位置は pair×組の数 */
      const k = r.int(8, 30), target = pair * k;
      let first_n = 0; for (let n = 1; n <= 200; n++) if (pos(n) === target) { first_n = n; break; }
      chkEq(first_n, 2 * k, 'pmove inv');
      return { q: `${intro}P の位置を表す数がはじめて $${target}$ になるのは，P を何回動かしたときですか。`,
        a: `${2 * k} 回`,
        e: `【考え方】1 回目と 2 回目，3 回目と 4 回目，……を 2 回ずつ組にして，偶数回目の位置を調べる。\n1 組で $${pairTx}$ だけ動くので，偶数回目の位置は $${sgn(pair)}$，$${sgn(2 * pair)}$，$${sgn(3 * pair)}$，…。奇数回目の位置は${first > 0 ? '正' : '負'}の数になる。\n$${target}\\div ${txp(F(pair))}=${k}$（組）だから，$${k}\\times 2=${2 * k}$（回）` };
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
          a: `1 辺 ${L} cm，${cnt} 枚`,
          e: `【考え方】正方形の 1 辺は，タイルの縦と横の両方の倍数になるから，できるだけ小さいのは ${a} と ${b} の最小公倍数。\n$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より最小公倍数は ${L}，つまり 1 辺は ${L} cm\nタイルは縦に $${L}\\div ${a}=${L / a}$（枚），横に $${L}\\div ${b}=${L / b}$（枚）並ぶから，$${L / a}\\times ${L / b}=${cnt}$（枚）` };
      }
      const G = gcd(a, b), cnt = (a / G) * (b / G);
      let s = Math.min(a, b); while (a % s !== 0 || b % s !== 0) s--;
      chkEq(s, G, 'tiles gcd');
      return { q: `縦 ${a} cm，横 ${b} cm の長方形の紙があります。この紙を，あまりが出ないように，同じ大きさのできるだけ大きい正方形に切り分けます。正方形の 1 辺の長さと，正方形が何枚できるかを求めなさい。`,
        a: `1 辺 ${G} cm，${cnt} 枚`,
        e: `【考え方】正方形の 1 辺は，紙の縦と横の両方の約数になるから，できるだけ大きいのは ${a} と ${b} の最大公約数。\n$${a}=${fzTx(fa)}$，$${b}=${fzTx(fb)}$ より最大公約数は ${G}，つまり 1 辺は ${G} cm\n縦に $${a}\\div ${G}=${a / G}$（枚），横に $${b}\\div ${G}=${b / G}$（枚）できるから，$${a / G}\\times ${b / G}=${cnt}$（枚）` };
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
          { q: `${city[i1]}の最高気温と最低気温の差は何℃ですか。`, a: `$${t10(df[i1])}$℃`,
            e: `【考え方】気温の差は，最高気温から最低気温をひいて求める。\n$${t10(hi[i1])}-(${t10(lo[i1])})=${t10(hi[i1])}+${t10(-lo[i1])}=${t10(df[i1])}$（℃）`, sp: 10, pts: 3, lv: 1 },
          { q: '最高気温と最低気温の差がもっとも大きい都市はどこですか。また，その差は何℃ですか。',
            a: `${city[im]}，${t10(df[im])}℃`,
            e: `【考え方】5 つの都市すべてについて，最高気温から最低気温をひいて差を求め，くらべる。\n${city.map((c, i) => `${c}：$${t10(hi[i])}-${lo[i] < 0 ? '(' + t10(lo[i]) + ')' : t10(lo[i])}=${t10(df[i])}$`).join('，')}\n差がもっとも大きいのは ${city[im]} で，${t10(df[im])}℃`, sp: 14, pts: 4, lv: 2 },
          { q: `次の日，${city[i3]}以外の 4 つの都市の最低気温は前の日と同じで，5 つの都市の最低気温の平均は，前の日より $${t10(Math.abs(dAvg))}$℃ ${dAvg > 0 ? '高く' : '低く'}なりました。次の日の ${city[i3]}の最低気温は何℃ですか。`,
            a: `$${t10(lo3)}$℃`,
            e: `【考え方】平均が変わった分に 5 をかけると，合計の変化がわかる。\n平均が $${t10(dAvg)}$℃ 変わったので，5 つの都市の最低気温の合計は $${t10(dAvg)}\\times 5=${t10(5 * dAvg)}$（℃）変わる。\nそれは ${city[i3]}だけの変化だから，$${t10(lo[i3])}${dAvg > 0 ? '+' + t10(5 * dAvg) : '+(' + t10(5 * dAvg) + ')'}=${t10(lo3)}$（℃）`, sp: 26, pts: 6, lv: 3 },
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
          a: `${brute} 個`,
          e: `【考え方】一の位から続く 0 の個数は，素因数分解したときの 2 と 5 の組の数。2 は 5 より多いので，5 の個数を数える。\n1 から ${n} までに，${list}ある（${parts.length > 1 ? '25 の倍数は 5 を 2 個ふくむ' : '25 の倍数はない'}）\n${sumTx}（個）` };
      }
      return { q: `$${prod}$ を計算した数は，$${p}$ で何回まで続けてわり切れますか。`,
        a: `${brute} 回`,
        e: `【考え方】積にふくまれる $${p}$ の個数を数える。\n1 から ${n} までに，${list}ある。\n${p} の倍数は ${p} を 1 個以上，${p * p} の倍数は 2 個以上，……ふくむから，${sumTx}（回）` };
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
        a: `−をつけた整数の和 ${M}，個数は最も少なくて ${c} 個`,
        e: `【考え方】＋をつけた数の和と−をつけた数の和を合わせると 1 から ${n} までの和になることを使う。\n$1+2+\\cdots+${n}=${S}$。＋の和から−の和をひくと $${K}$ だから，−の和は $\\{${S}-(${K})\\}\\div 2=${M}$\n個数を最も少なくするには，大きい数から選ぶ。大きい方から ${c - 1} 個とっても ${c - 1 > 0 ? `$${topL.join('+')}=${top(c - 1)}$` : '0'} で ${M} にとどかないので ${c} 個以上必要\n${c} 個でできる：たとえば $${minus.join('+')}=${M}$` };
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
      /* 解説用：積が p の異なる 3 つの整数のうち，和が s にならないもの（例を 2 つ） */
      const rej = []; dec.forEach((d) => { for (let m = 0; m < 8; m++) { const c = d.map((x, i) => (m >> i & 1 ? -x : x)); if (c[0] * c[1] * c[2] === p && new Set(c).size === 3 && sumA(c) !== s) rej.push(c.sort((x, y) => x - y)); } });
      const rejEx = rej.filter((c, i) => rej.findIndex((o) => o.join() === c.join()) === i).slice(0, 2).map((c) => `$${c.map((x) => txp(F(x))).join('+')}=${sumA(c)}$`).join('，');
      return { q: `異なる 3 つの整数があります。この 3 つの整数の和は $${s}$，積は $${p}$ です。この 3 つの整数を求めなさい。`,
        a: `$${t.join('$，$')}$`,
        e: `【考え方】積から，絶対値の組と符号の場合を決めて，和が $${s}$ になるものを調べる。\n積が $${p}$ だから，3 つの数の絶対値の積は ${P} で，${neg}。\n絶対値の組は ${dec.map((d) => d.join('と')).join('，')} の ${dec.length} 通り。\nそれぞれ符号をつけて，異なる 3 つの数で和が $${s}$ になるものを調べる。${rejEx ? `たとえば ${rejEx} は和が $${s}$ にならない。\n` : ''}和が $${s}$ になるのは $${t.map((x) => txp(F(x))).join('+')}=${s}$ だけ。\nよって $${t.join('$，$')}$` };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：意味・分類・数直線／加法・減法／乗法・除法） ---- */
(() => {
  'use strict';
  const Q = '次の問いに答えなさい。';
  const sumA = (a) => a.reduce((x, y) => x + y, 0);
  const sg = (v) => (v > 0 ? '+' + v : String(v));                       /* 整数を符号つきで（+3，-3，0） */
  const fv = (f) => { f = F(f); const d = decStr(f); return f.d !== 1 && d !== null ? d : tx(f); };   /* 小数で書ける数は小数で */
  const fsg = (f) => { f = F(f); return (f.n > 0 ? '+' : '') + fv(f); };  /* 符号つき */
  const par = (f) => { f = F(f); return f.n < 0 ? '(' + fv(f) + ')' : fv(f); };   /* 負ならかっこ */
  const LP = (f) => { f = F(f); return f.n < 0 ? Gp(N(f)) : N(f); };
  const ABC = ['A', 'B', 'C', 'D', 'E'];
  const range = (lo, hi) => { const o = []; for (let v = lo; v <= hi; v++) o.push(v); return o; };
  const combos = (arr, k) => { const out = []; const rec = (s, cur) => { if (cur.length === k) { out.push(cur); return; } for (let i = s; i < arr.length; i++) rec(i + 1, cur.concat([arr[i]])); }; rec(0, []); return out; };
  const perms = (arr, k) => { const out = []; const rec = (rest, cur) => { if (cur.length === k) { out.push(cur); return; } rest.forEach((x, i) => rec(rest.filter((_, j) => j !== i), cur.concat([x]))); }; rec(arr, []); return out; };

  /* ================================================================
     意味・分類・数直線（imi）
     ================================================================ */

  /* ---- 1 目もりの大きさが 1 でない数直線を読む ---- */
  T({ id: 'sei_x_g_imi_scale', unit: 'sei', level: 2, sub: 'imi', name: '1 目もりの大きさが 1 でない数直線を読む（点が表す数・2 点間の距離）',
    kw: '数直線 目もり 1目もりの大きさ 読み取り 点が表す数 距離', instr: Q, sp: 22, pts: 6, aw: 80,
    gen(r) {
      const n = 12;   /* 目もりは 0〜n 番目 */
      const z = tryUntil(() => {
        const s = r.pick([F(2), F(3), F(4), F(5), F(10), F(20), F(1, 2)]);
        const i0 = r.int(3, 9), dk = r.sign() * r.int(2, 4), j = i0 + dk;
        const half = s.d === 1 && [2, 4, 10, 20].includes(s.n);
        const cand = [];   /* 点の位置（目もりの番号の 2 倍） */
        for (let t2 = 2; t2 <= 2 * n - 2; t2++) {
          if (t2 % 2 === 1 && !half) continue;
          if (t2 % 2 === 0 && (t2 / 2 === i0 || t2 / 2 === j)) continue;
          cand.push(t2);
        }
        const pos = r.sample(cand, 3).sort((a, b) => a - b);
        return { s, i0, dk, j, pos, half };
      }, (o) => {
        if (o.j < 0 || o.j > n) return false;
        for (let k = 1; k < 3; k++) if (o.pos[k] - o.pos[k - 1] < 3) return false;
        const vals = o.pos.map((t2) => o.s.mul(F(t2 - 2 * o.i0, 2)));
        if (!vals.some((v) => v.n < 0) || !vals.some((v) => v.n > 0)) return false;
        if (o.half && !o.pos.some((t2) => t2 % 2 === 1)) return false;
        return true;
      }, 3000);
      const { s, i0, dk, j, pos } = z;
      const lab = s.mul(dk);                                   /* 0 でないほうの目もりに書く数 */
      const names = r.shuffle(['A', 'B', 'C']);
      const val = {};
      pos.forEach((t2, k) => { val[names[k]] = s.mul(F(t2 - 2 * i0, 2)); });
      /* 検算：書いてある 2 つの数から 1 目もりの大きさを求め直して，点の数を計算し直す */
      const step = lab.div(j - i0);
      chkEq(step, s, 'scale step');
      pos.forEach((t2, k) => chkEq(step.mul(F(t2, 2)).sub(step.mul(i0)), val[names[k]], 'scale val'));
      const [p1, p2] = r.sample(['A', 'B', 'C'], 2).sort();
      const dist = val[p1].sub(val[p2]).abs();
      const t1 = pos[names.indexOf(p1)], t2b = pos[names.indexOf(p2)];
      chkEq(s.mul(F(Math.abs(t1 - t2b), 2)), dist, 'scale dist');
      /* 図：横に n+2 目もり。0 と，もう 1 つの目もりにだけ数を書く */
      const y = 1.25, X = (t) => 1 + t;
      const objs = [DK.seg([0.3, y], [n + 1.7, y], { arrow: 'end', w: 1.6 })];
      for (let t = 0; t <= n; t++) objs.push(DK.seg([X(t), y - 0.2], [X(t), y + 0.2], { w: 1.2 }));
      objs.push(DK.txt([X(i0), y - 0.7], '0'));
      objs.push(DK.txt([X(j), y - 0.7], nm(fv(lab))));
      pos.forEach((t2, k) => objs.push(DK.pt([X(t2 / 2), y], names[k], 'n', { dot: true })));
      return {
        q: `次の数直線で，点 A，B，C が表す数を，それぞれ答えなさい。また，2 点 ${p1}，${p2} の間の距離を求めなさい。ただし，点は，目もりの上か，となり合う目もりのまん中にあります。`,
        a: `A：$${fv(val.A)}$，B：$${fv(val.B)}$，C：$${fv(val.C)}$，${p1}，${p2} の間の距離：$${fv(dist)}$`,
        e: `【考え方】0 ともう 1 つの目もりに書かれた数から，1 目もりの大きさを求める。\n0 から${dk > 0 ? '右' : '左'}へ ${Math.abs(dk)} 目もりのところが $${fv(lab)}$ だから，1 目もりは $${fv(lab.abs())}\\div ${Math.abs(dk)}=${fv(s)}$\n${['A', 'B', 'C'].map((nmz) => { const t2 = pos[names.indexOf(nmz)], kk = F(t2 - 2 * i0, 2); return `${nmz} は 0 から${kk.n < 0 ? '左' : '右'}へ ${fv(kk.abs())} 目もりだから $${fv(s)}\\times ${par(kk)}=${fv(val[nmz])}$`; }).join('\n')}\n${p1} と ${p2} は ${fv(F(Math.abs(t1 - t2b), 2))} 目もり離れているから，距離は $${fv(s)}\\times ${fv(F(Math.abs(t1 - t2b), 2))}=${fv(dist)}$`,
        fig: DK.fig(n + 2, 2.4, 24, objs, { al: 'c' }),
      };
    } });

  /* ---- 基準を変えて表し直す ---- */
  const RB = [
    { what: '重さ', u: 'g', head: '品物', nm: ABC, who: '5 個の品物 A〜E の', base: [200, 250, 300, 500], up: '重い', dn: '軽い', R: 12, k: [3, 10], oth: 'ほかの 4 個の品物' },
    { what: '身長', u: 'cm', head: '生徒', nm: ABC, who: '5 人の生徒 A〜E の', base: [150, 155, 160], up: '高い', dn: '低い', R: 12, k: [2, 8], oth: 'ほかの 4 人' },
    { what: '得点', u: '点', head: '生徒', nm: ABC, who: '5 人の生徒 A〜E の', base: [60, 65, 70], up: '高い', dn: '低い', R: 15, k: [3, 10], oth: 'ほかの 4 人' },
    { what: '入場者数', u: '人', head: '曜日', nm: ['月', '火', '水', '木', '金'], who: 'ある施設の月曜日から金曜日までの', base: [200, 300, 400], up: '多い', dn: '少ない', R: 40, k: [10, 30], oth: 'ほかの曜日' },
  ];
  T({ id: 'sei_x_g_imi_rebase', unit: 'sei', level: 2, sub: 'imi', name: '基準を変えて，正の数・負の数で表し直す（基準との差の表）',
    kw: '基準 基準との差 正の数 負の数 表し直す 反対の性質 表', instr: Q, sp: 28, pts: 6, aw: 100,
    gen(r) {
      const S = r.pick(RB), b1 = r.pick(S.base), day = S.head === '曜日';
      const nmT = (k) => (day ? S.nm[k] + '曜日' : S.nm[k] + ' ');
      const un = S.u === '点' || S.u === '人' ? ` ${S.u}` : ` ${S.u} `;   /* 数のあとに言葉が続くとき（200 g を・60 点を） */
      const uq = ` ${S.u}`;                                              /* 答えの数のあと（205 g，） */
      const mode = r.chance(0.5) ? 'base' : 'mem';
      const z = tryUntil(() => {
        const d = r.sample(range(-S.R, S.R).filter((v) => v !== 0), 5);
        const ref = r.int(0, 4), k = r.sign() * r.int(S.k[0], S.k[1]);
        return { d, ref, k };
      }, (o) => {
        const sh = mode === 'base' ? o.k : o.d[o.ref];
        const nd = o.d.map((v) => v - sh).filter((_, i) => mode === 'base' || i !== o.ref);
        return o.d.some((v) => v < 0) && o.d.some((v) => v > 0) && nd.some((v) => v < 0) && nd.some((v) => v > 0) && nd.every((v) => Math.abs(v) <= S.R + 12);
      });
      const { d, ref, k } = z;
      const act = d.map((v) => b1 + v);                 /* 実際の値 */
      const b2 = mode === 'base' ? b1 + k : act[ref];   /* 新しい基準 */
      const idx = range(0, 4).filter((i) => mode === 'base' || i !== ref);
      const nd = idx.map((i) => act[i] - b2);
      /* 検算：差の表から直接ずらした値と比べる */
      idx.forEach((i, t) => chkEq(nd[t], d[i] - (b2 - b1), 'rebase'));
      const rows = [[S.head, ...S.nm], [`基準との差（${S.u}）`, ...d.map((v) => `$${sg(v)}$`)]];
      const lead = `次の表は，${S.who}${S.what}を，${b1}${un}を基準にして，基準より${S.up}ときは正の数，${S.dn}ときは負の数で表したものです。`;
      const ask = mode === 'base'
        ? `基準を ${b2}${un}に変えて，同じように表すと，${day ? 'それぞれの曜日は' : 'A〜E は'}どのように表されますか。`
        : `${nmT(ref)}の${S.what}を基準にして，同じように表すと，${S.oth}はそれぞれどのように表されますか。`;
      const ans = idx.map((i, t) => `${S.nm[i]} $${sg(nd[t])}$${uq}`).join('，');
      return {
        q: lead + ask,
        a: ans,
        e: `【考え方】まず，もとの基準 ${b1}${un}と表の差から実際の${S.what}を求め，それを新しい基準 ${b2}${un}とくらべる。\n実際の${S.what}は，順に ${S.nm.map((nn, i) => `${nn} $${b1}+${par(d[i])}=${act[i]}$`).join('，')}\n新しい基準との差は，（実際の値）−（${b2}）で，${idx.map((i, t) => `${S.nm[i]} $${act[i]}-${b2}=${sg(nd[t])}$`).join('，')}\nよって ${ans}`,
        fig: { t: 'table', p: { rows } },
      };
    } });

  /* ---- 数直線上の 2 点（大問） ---- */
  T({ id: 'sei_x_g_imi_b_numline', unit: 'sei', level: 3, kind: 'block', sub: 'imi', name: '数直線上の 2 点（読み取り・距離・間の整数・等しい距離にある点）',
    kw: '数直線 点 距離 整数 等しい距離 真ん中 反対の方向',
    gen(r) {
      const z = tryUntil(() => ({ a2: -r.int(1, 12), b2: r.int(1, 12), v2: r.int(0, 2), v3: r.int(0, 2) }), (o) => {
        const hA = o.a2 % 2 !== 0, hB = o.b2 % 2 !== 0;
        if (!hA && !hB) return false;
        if (o.a2 === -1 || o.b2 === 1) return false;
        if (o.v2 === 1 && !(hA && hB)) return false;
        if (o.v2 === 2 && (o.a2 > -5 || !hA)) return false;   /* 「間にある」で端の数がまぎれないよう，A は整数でない数 */
        if (o.v3 === 0 && (o.a2 + o.b2) % 2 !== 0) return false;
        return true;
      });
      const A = F(z.a2, 2), B = F(z.b2, 2), AB = B.sub(A);
      const ints = range(Math.ceil(A.v - 1e-9), Math.floor(B.v + 1e-9)).filter((v) => v > A.v + 1e-9 && v < B.v - 1e-9);
      let q2, a2, e2;
      if (z.v2 === 0) {
        q2 = '2 点 A，B の間の距離を求めなさい。';
        a2 = `$${fv(AB)}$`;
        e2 = `【考え方】原点をはさんだ 2 点の間の距離は，それぞれの絶対値の和。\nA から原点までが $${fv(A.neg())}$，原点から B までが $${fv(B)}$ だから，$${fv(A.neg())}+${fv(B)}=${fv(AB)}$`;
      } else if (z.v2 === 1) {
        chkEq(ints.length, Math.floor(B.v) - Math.ceil(A.v) + 1, 'b_numline ints');
        q2 = '2 点 A，B の間にある整数は，全部で何個ありますか。';
        a2 = `${ints.length} 個`;
        e2 = `【考え方】A は $${fv(A)}$，B は $${fv(B)}$ で，どちらも整数ではないので，間にある整数を順に書き出す。\n$${ints.join(',\\ ')}$ だから，${ints.length} 個`;
      } else {
        const ng = ints.filter((v) => v < 0);
        q2 = '2 点 A，B の間にある整数のうち，負の数をすべて答えなさい。';
        a2 = ng.map((v) => `$${v}$`).join('，');
        e2 = `【考え方】A は $${fv(A)}$ で，0 より左にある。A と 0 の間の整数をさがす。\n$${fv(A)}$ より大きく 0 より小さい整数は ${a2}`;
      }
      let q3, a3, e3;
      if (z.v3 === 0) {
        const M = A.add(B).div(2);
        chkEq(M.sub(A), B.sub(M), 'b_numline mid');
        q3 = '2 点 A，B から等しい距離にある点が表す数を求めなさい。';
        a3 = `$${fv(M)}$`;
        e3 = `【考え方】A，B の真ん中の点を求める。\nA，B の間の距離は $${fv(AB)}$ だから，真ん中の点は A から正の方向に $${fv(AB)}$ の半分の $${fv(AB.div(2))}$ だけ進んだ点\n$${fv(A)}+${fv(AB.div(2))}=${fv(M)}$`;
      } else if (z.v3 === 1) {
        const C = A.sub(AB);
        chkEq(A.sub(C), AB, 'b_numline C');
        q3 = '点 A から見て点 B と反対の方向にあり，A からの距離が 2 点 A，B の間の距離と等しい点を C とします。C が表す数を求めなさい。';
        a3 = `$${fv(C)}$`;
        e3 = `【考え方】A，B の間の距離を求めて，A から B と反対の向きにその距離だけ進む。\nA，B の間の距離は $${fv(AB)}$。B は A の右にあるから，C は A から負の方向に $${fv(AB)}$ だけ進んだ点\n$${fv(A)}-${fv(AB)}=${fv(C)}$`;
      } else {
        const D = B.add(AB);
        chkEq(D.sub(B), AB, 'b_numline D');
        q3 = '点 B から見て点 A と反対の方向にあり，B からの距離が 2 点 A，B の間の距離と等しい点を D とします。D が表す数を求めなさい。';
        a3 = `$${fv(D)}$`;
        e3 = `【考え方】A，B の間の距離を求めて，B から A と反対の向きにその距離だけ進む。\nA，B の間の距離は $${fv(AB)}$。A は B の左にあるから，D は B から正の方向に $${fv(AB)}$ だけ進んだ点\n$${fv(B)}+${fv(AB)}=${fv(D)}$`;
      }
      return {
        instr: '次の数直線上に，2 点 A，B があります。次の問いに答えなさい。',
        fig: { t: 'numline', p: { min: -7, max: 7, pts: [{ l: 'A', v: A.v }, { l: 'B', v: B.v }] } },
        items: [
          { q: '点 A，B が表す数を，それぞれ答えなさい。', a: `A：$${fv(A)}$，B：$${fv(B)}$`,
            e: `【考え方】原点 0 を基準に，右側が正の数，左側が負の数。目もりの間の点は，整数の間の真ん中（$0.5$ ずつ）を読む。\n点 A は $${fv(A)}$，点 B は $${fv(B)}$`, sp: 8, pts: 4, lv: 2, aw: 50 },
          { q: q2, a: a2, e: e2, sp: 16, pts: 4, lv: 2 },
          { q: q3, a: a3, e: e3, sp: 20, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 入試：2 点からの距離の条件（場合分け） ---- */
  T({ id: 'sei_x_exg_imi_dist', unit: 'sei', level: 4, sub: 'nyushi', name: '数直線上で，2 点からの距離の和・差・比が決まった点（場合分け）',
    kw: '数直線 距離 和 差 2倍 3倍 場合分け 外側 内側 入試', instr: Q, sp: 30, pts: 6, aw: 50,
    gen(r) {
      const kind = r.pick(['sum', 'ratio', 'diff']);
      const z = tryUntil(() => {
        const A = r.int(-9, 4), B = A + r.int(4, 12);
        return { A, B, s: B - A + 2 * r.int(1, 5), k: r.pick([2, 3]), near: r.pick(['A', 'B']), d: r.int(1, 11) };
      }, (o) => {
        if (o.B > 9 || o.A === 0 || o.B === 0) return false;
        const L = o.B - o.A;
        if (kind === 'ratio' && (L % (o.k + 1) !== 0 || L % (o.k - 1) !== 0)) return false;
        if (kind === 'diff' && (o.d >= L || (o.A + o.B + o.d) % 2 !== 0)) return false;
        return true;
      }, 3000);
      const { A, B, s, k, near, d } = z, L = B - A;
      const head = `数直線上に，$${A}$ を表す点 A と，$${B}$ を表す点 B があります。数直線上の点 P について，`;
      /* 全部調べる：P を 0.5 きざみで動かし，条件に合う点を集める（2 倍した整数で計算） */
      const cond = (P2) => {
        const pa = Math.abs(P2 - 2 * A), pb = Math.abs(P2 - 2 * B);
        if (kind === 'sum') return pa + pb === 2 * s;
        if (kind === 'diff') return Math.abs(pa - pb) === 2 * d;
        return near === 'B' ? pa === k * pb : pb === k * pa;
      };
      const brute = range(-160, 160).filter(cond).map((P2) => F(P2, 2));
      let sol, cText, why;
      if (kind === 'sum') {
        const e = (s - L) / 2;
        sol = [F(A - e), F(B + e)];
        cText = `P と A の間の距離と，P と B の間の距離の和が $${s}$ になるとき`;
        why = `A，B の間の距離は ${L}。P が A と B の間にあると距離の和はいつも ${L} だから，P は A，B の外側にある。はみ出す分は $(${s}-${L})\\div 2=${e}$ だから，P は A から負の方向に ${e}，または B から正の方向に ${e} だけ進んだ点`;
      } else if (kind === 'diff') {
        const M = F(A + B, 2);
        sol = [M.sub(F(d, 2)), M.add(F(d, 2))];
        cText = `P と A の間の距離と，P と B の間の距離の差（大きいほうから小さいほうをひいた差）が $${d}$ になるとき`;
        why = `P が A，B の外側にあると距離の差はいつも A，B の間の距離 ${L} になるので，P は A と B の間にある。A，B から等しい距離にある点 $${fv(M)}$ から，どちらかの向きに $${d}\\div 2=${fv(F(d, 2))}$ だけ進んだ点`;
      } else {
        const N0 = near === 'B' ? B : A, Fr0 = near === 'B' ? A : B, dir = near === 'B' ? 1 : -1;
        const inP = N0 - dir * (L / (k + 1)), outP = N0 + dir * (L / (k - 1));
        sol = [F(Math.min(inP, outP)), F(Math.max(inP, outP))];
        cText = `P と ${Fr0 === A ? 'A' : 'B'} の間の距離が，P と ${near} の間の距離の ${k} 倍になるとき`;
        why = `P は ${near} のほうに近い。P が A と B の間にあるとき，A，B の間の ${L} を ${k + 1} 等分した 1 つ分の ${L / (k + 1)} が P と ${near} の間の距離だから，P は $${inP}$。P が ${near} の外側にあるとき，2 つの距離の差が ${L} で，それが P と ${near} の間の距離${k === 2 ? 'と等しい' : `の ${k - 1} 倍`}から，P と ${near} の間の距離は ${L / (k - 1)} で，P は $${outP}$`;
      }
      chkEq(brute.length, 2, 'dist count');
      sol.sort((x, y) => x.cmp(y));
      brute.forEach((v, i) => chkEq(v, sol[i], 'dist brute'));
      sol.forEach((v) => { if (!v.isInt) throw new Error('dist int'); });
      return {
        q: `${head}${cText}，P が表す数をすべて求めなさい。`,
        a: `$${fv(sol[0])}$，$${fv(sol[1])}$`,
        e: `【考え方】点 P が A，B の間にある場合と外側にある場合に分けて，距離の関係を考える。\n${why.split('。').join('。\n')}。\nよって $${fv(sol[0])}$，$${fv(sol[1])}$`,
      };
    } });

  /* ---- 入試：条件から点の位置を決める ---- */
  T({ id: 'sei_x_exg_imi_clues', unit: 'sei', level: 3, sub: 'imi', name: '数直線上の 4 つの点（条件を整理して位置を決める）',
    kw: '数直線 点 条件 原点 反対側 等しい距離 整理 入試', instr: Q, sp: 32, pts: 6,
    gen(r) {
      const tp = r.int(1, 3);
      const z = tryUntil(() => {
        let cl;
        const dir = r.sign(), p = r.int(2, 9);
        if (tp === 1) cl = [{ t: 'fix', p: 'A', v: r.nz(-9, 9) }, { t: 'move', p: 'B', f: 'A', d: p, dir }, { t: 'opp', p: 'C', f: 'B' }, { t: 'mid', p: 'D', f: 'A', g: 'C' }];
        else if (tp === 2) cl = [{ t: 'fix', p: 'A', v: r.nz(-6, 6) }, { t: 'opp', p: 'B', f: 'A' }, { t: 'move', p: 'C', f: 'B', d: p, dir }, { t: 'ext', p: 'D', f: 'C', g: 'A' }];
        else cl = [{ t: 'fix', p: 'A', v: 2 * r.nz(-6, 6) }, { t: 'half', p: 'B', f: 'A' }, { t: 'move', p: 'C', f: 'B', d: p, dir }, { t: 'opp', p: 'D', f: 'C' }];
        /* 条件を順に使って位置を決める */
        const V = {};
        cl.forEach((c) => {
          if (c.t === 'fix') V[c.p] = F(c.v);
          else if (c.t === 'move') V[c.p] = V[c.f].add(c.d * c.dir);
          else if (c.t === 'opp') V[c.p] = V[c.f].neg();
          else if (c.t === 'mid') V[c.p] = V[c.f].add(V[c.g]).div(2);
          else if (c.t === 'ext') V[c.p] = V[c.f].mul(2).sub(V[c.g]);
          else if (c.t === 'half') V[c.p] = V[c.f].div(2);
        });
        return { cl, V };
      }, (o) => {
        const vs = ['A', 'B', 'C', 'D'].map((k) => o.V[k]);
        if (vs.some((v) => !v.isInt || Math.abs(v.n) > 15)) return false;
        if (new Set(vs.map((v) => v.n)).size < 4) return false;
        if (o.cl.some((c) => c.t === 'opp' && o.V[c.f].n === 0)) return false;
        return true;
      });
      const { cl, V } = z;
      const txtOf = (c) => {
        if (c.t === 'fix') return `点 ${c.p} は $${c.v}$ を表す。`;
        if (c.t === 'move') return `点 ${c.p} は，点 ${c.f} から${c.dir > 0 ? '正' : '負'}の方向に ${c.d} だけ進んだ点である。`;
        if (c.t === 'opp') return `点 ${c.p} は，原点について点 ${c.f} と反対側にあり，原点からの距離が点 ${c.f} と等しい点である。`;
        if (c.t === 'mid') return `点 ${c.p} は，2 点 ${c.f}，${c.g} から等しい距離にある点である。`;
        if (c.t === 'ext') return `点 ${c.p} は，点 ${c.f} から見て点 ${c.g} と反対の方向にあり，点 ${c.f} からの距離が 2 点 ${c.f}，${c.g} の間の距離と等しい点である。`;
        return `点 ${c.p} は，原点と点 ${c.f} から等しい距離にある点である。`;
      };
      const shown = r.shuffle(cl);
      /* 検算：並べかえた条件を，わかるものから順に使って，もう一度位置を決める（距離の条件で確かめる） */
      const W = {};
      for (let round = 0; round < 4; round++) shown.forEach((c) => {
        if (W[c.p]) return;
        if (c.t === 'fix') W[c.p] = F(c.v);
        else if (W[c.f] && (!c.g || W[c.g])) {
          for (let v = -40; v <= 40; v++) {
            const x = F(v), df = x.sub(W[c.f]);
            let ok;
            if (c.t === 'move') ok = df.eq(c.d * c.dir);
            else if (c.t === 'opp') ok = !x.eq(0) && x.add(W[c.f]).eq(0);
            else if (c.t === 'mid') ok = x.sub(W[c.f]).abs().eq(x.sub(W[c.g]).abs());
            else if (c.t === 'ext') ok = df.abs().eq(W[c.f].sub(W[c.g]).abs()) && !x.eq(W[c.g]);
            else ok = x.abs().eq(x.sub(W[c.f]).abs());
            if (ok) { W[c.p] = x; break; }
          }
        }
      });
      ['A', 'B', 'C', 'D'].forEach((k) => { if (!W[k]) throw new Error('clues 解けない'); chkEq(W[k], V[k], 'clues ' + k); });
      const askD = r.chance(0.5);
      const pr = askD ? null : r.pick([['A', 'D'], ['B', 'D'], ['A', 'C'], ['B', 'C']]);
      const ans = askD ? V.D : V[pr[0]].sub(V[pr[1]]).abs();
      const ask = askD ? '点 D が表す数を求めなさい。' : `2 点 ${pr[0]}，${pr[1]} の間の距離を求めなさい。`;
      return {
        q: `数直線上に 4 つの点 A，B，C，D があり，次のことがわかっています。\n${shown.map((c) => '・' + txtOf(c)).join('\n')}\n${ask}`,
        a: `$${fv(ans)}$`,
        e: `【考え方】条件を，位置がわかる点から順に使って，各点が表す数を求める。\n${cl.map((c) => {
          const v = V[c.p].n, vf = c.f ? V[c.f].n : 0;
          if (c.t === 'fix') return `点 ${c.p} は $${v}$`;
          if (c.t === 'move') return `点 ${c.p} は，点 ${c.f} から${c.dir > 0 ? '正' : '負'}の方向に ${c.d} だから $${vf}${c.dir > 0 ? '+' : '-'}${c.d}=${v}$`;
          if (c.t === 'opp') return `点 ${c.p} は，原点について点 ${c.f} と反対側で距離が等しいから，$${vf}$ の符号を変えて $${v}$`;
          if (c.t === 'mid') return `点 ${c.p} は，点 ${c.f}（$${vf}$）と点 ${c.g}（$${V[c.g].n}$）の真ん中だから $(${vf}+${par(F(V[c.g].n))})\\div 2=${v}$`;
          if (c.t === 'ext') { const dd = Math.abs(vf - V[c.g].n); return `点 ${c.f} と点 ${c.g} の間の距離は $${dd}$。点 ${c.p} は，点 ${c.f} から点 ${c.g} と反対の方向に $${dd}$ だけ進んだ点だから $${vf}${v - vf > 0 ? '+' : '-'}${dd}=${v}$`; }
          return `点 ${c.p} は，原点と点 ${c.f}（$${vf}$）から等しい距離にあるから，$${vf}\\div 2=${v}$`;
        }).join('\n')}\nよって ${askD ? '点 D が表す数' : `2 点 ${pr[0]}，${pr[1]} の間の距離`}は $${fv(ans)}$` ,
      };
    } });

  /* ================================================================
     加法・減法（kagen）
     ================================================================ */

  /* ---- □ にあてはまる数・まちがえた計算 ---- */
  T({ id: 'sei_x_g_kagen_blank', unit: 'sei', level: 3, sub: 'kagen', name: '□ にあてはまる数・まちがえた計算から正しい答え（加法・減法）',
    kw: '加法 減法 □ あてはまる数 逆算 まちがえた計算 正しい答え', instr: Q, sp: 20, pts: 6,
    gen(r) {
      const dec = r.chance(0.3);
      const val = () => (dec ? tryUntil(() => F(r.nz(-49, 49), 10), (f) => f.d !== 1) : F(r.nz(-15, 15)));
      if (r.chance(0.5)) {
        const n = r.pick([3, 4, 4]);
        const z = tryUntil(() => {
          const t = range(1, n).map(() => val()), sgs = [1].concat(range(2, n).map(() => r.pick([1, -1]))), bi = r.int(0, n - 1);
          return { t, sgs, bi };
        }, (o) => o.bi > 0 || r.chance(0.3));
        const { t, sgs, bi } = z;
        let R = F(0), So = F(0);
        t.forEach((v, i) => { R = R.add(v.mul(sgs[i])); if (i !== bi) So = So.add(v.mul(sgs[i])); });
        const parts = t.map((v, i) => {
          const body = i === bi ? '\\qbox' : (i === 0 ? fv(v) : `(${fsg(v)})`);
          return (i === 0 ? '' : (sgs[i] > 0 ? '+' : '-')) + body;
        });
        const x = t[bi], sB = sgs[bi];
        /* 検算：□ の数を求める式を別に計算する */
        const x2 = sB > 0 ? R.sub(So) : So.sub(R);
        chkEq(x2, x, 'blank');
        const how = sB > 0
          ? `□ 以外の部分を計算すると $${fv(So)}$ だから，□ $=${fv(R)}-${par(So)}=${fv(x)}$`
          : `□ 以外の部分を計算すると $${fv(So)}$ で，そこから □ をひくと $${fv(R)}$ だから，□ $=${fv(So)}-${par(R)}=${fv(x)}$`;
        return { q: `次の式の □ にあてはまる数を求めなさい。\n$${parts.join('')}=${fv(R)}$`, a: `$${fv(x)}$`,
          e: `【考え方】□ 以外の部分を先に計算して，逆算する。\n${how}` };
      }
      const b = val(), w = val(), subMist = r.chance(0.5);
      /* subMist：ひくところをたした（x+b=w） ／ そうでなければ：たすところをひいた（x−b=w） */
      const x = subMist ? w.sub(b) : w.add(b);
      const c = subMist ? x.sub(b) : x.add(b);
      chkEq(subMist ? x.add(b) : x.sub(b), w, 'mistake w');
      const q = subMist
        ? `ある数から $${fv(b)}$ をひくところを，まちがえて $${fv(b)}$ をたしてしまったため，答えは $${fv(w)}$ になりました。正しい計算の答えを求めなさい。`
        : `ある数に $${fv(b)}$ をたすところを，まちがえて $${fv(b)}$ をひいてしまったため，答えは $${fv(w)}$ になりました。正しい計算の答えを求めなさい。`;
      const e = subMist
        ? `【考え方】まちがえた計算を逆にたどって，もとの「ある数」を求める。\nある数に $${par(b)}$ をたして $${fv(w)}$ になったから，ある数は $${fv(w)}-${par(b)}=${fv(x)}$\n正しい答えは $${fv(x)}-${par(b)}=${fv(c)}$`
        : `【考え方】まちがえた計算を逆にたどって，もとの「ある数」を求める。\nある数から $${par(b)}$ をひいて $${fv(w)}$ になったから，ある数は $${fv(w)}+${par(b)}=${fv(x)}$\n正しい答えは $${fv(x)}+${par(b)}=${fv(c)}$`;
      return { q, a: `$${fv(c)}$`, e };
    } });

  /* ---- カードを選んで □ に入れ，加減の式の値を最大・最小にする ---- */
  const KF = [
    { tx: '\\qbox-\\qbox+\\qbox', sg: [1, -1, 1], n: 5, f: (p) => p[0] - p[1] + p[2], ex: (s) => `${s[0]}-${s[1]}+${s[2]}` },
    { tx: '\\qbox-\\qbox-\\qbox', sg: [1, -1, -1], n: 5, f: (p) => p[0] - p[1] - p[2], ex: (s) => `${s[0]}-${s[1]}-${s[2]}` },
    { tx: '\\qbox-(\\qbox-\\qbox)', sg: [1, -1, 1], n: 5, f: (p) => p[0] - (p[1] - p[2]), ex: (s, p) => (p[1] < 0 || p[2] < 0 ? `${s[0]}-\\{${s[1]}-${s[2]}\\}` : `${s[0]}-(${s[1]}-${s[2]})`),
      note: '$\\qbox-(\\qbox-\\qbox)$ は，1 番目と 3 番目の数をたして 2 番目の数をひく計算と同じ。' },
    { tx: '-\\qbox+\\qbox-\\qbox', sg: [-1, 1, -1], n: 5, f: (p) => -p[0] + p[1] - p[2], ex: (s) => `-${s[0]}+${s[1]}-${s[2]}` },
    { tx: '\\qbox+\\qbox-\\qbox-\\qbox', sg: [1, 1, -1, -1], n: 6, f: (p) => p[0] + p[1] - p[2] - p[3], ex: (s) => `${s[0]}+${s[1]}-${s[2]}-${s[3]}` },
  ];
  const shN = (x) => (x < 0 ? `(${x})` : String(x));
  T({ id: 'sei_x_g_kagen_card', unit: 'sei', level: 3, sub: 'kagen', name: 'カードを選んで □ に入れ，加減の式の値を最大・最小にする',
    kw: 'カード 加法 減法 最大 最小 選び方 入れ方 □', instr: Q, sp: 22, pts: 6,
    gen(r) {
      const fm = r.pick(KF), want = r.pick(['大き', '小さ']), k = fm.sg.length;
      const z = tryUntil(() => r.sample(range(-9, 9).filter((v) => v !== 0), fm.n).sort((a, b) => a - b),
        (c) => c.filter((v) => v < 0).length >= 2 && c.filter((v) => v > 0).length >= 2);
      const c = z;
      /* 全部調べる */
      let best = null;
      perms(c, k).forEach((p) => { const v = fm.f(p); if (!best || (want === '大き' ? v > best.v : v < best.v)) best = { v, p }; });
      /* 別の考え方：＋の場所には大きい（小さい）数，−の場所には小さい（大きい）数を入れる */
      const plus = fm.sg.map((s, i) => i).filter((i) => fm.sg[i] > 0), minus = fm.sg.map((s, i) => i).filter((i) => fm.sg[i] < 0);
      const asc = c.slice(), g = new Array(k);
      const big = want === '大き' ? plus : minus, small = want === '大き' ? minus : plus;
      big.forEach((i, t) => { g[i] = asc[asc.length - 1 - t]; });
      small.forEach((i, t) => { g[i] = asc[t]; });
      chkEq(fm.f(g), best.v, 'kagen card greedy');
      const hint = want === '大き' ? 'たす数はできるだけ大きく，ひく数はできるだけ小さくする' : 'たす数はできるだけ小さく，ひく数はできるだけ大きくする';
      return {
        q: `$${c.join(',\\ ')}$ の数が 1 つずつ書かれた ${fm.n} 枚のカードがあります。このうち ${k} 枚を選んで，次の式の □ に 1 枚ずつ入れて計算します。計算の結果が最も${want}くなるときの値を求めなさい。\n$${fm.tx}$`,
        a: `$${best.v}$`,
        e: `【考え方】${hint}。\n${fm.note ? fm.note + '\n' : ''}${want === '大き' ? 'たす数には大きい数，ひく数には小さい数' : 'たす数には小さい数，ひく数には大きい数'}を入れると，$${fm.ex(g.map(shN), g)}=${best.v}$`,
      };
    } });

  /* ---- ゲームの得点表（大問） ---- */
  T({ id: 'sei_x_g_kagen_b_score', unit: 'sei', level: 3, kind: 'block', sub: 'kagen', name: 'ゲームの得点表（空らんの得点・合計・単独 1 位になる条件）',
    kw: 'ゲーム 得点 表 合計 空らん 加法 減法 1位 条件',
    gen(r) {
      const z = tryUntil(() => ({ sc: [0, 1, 2].map(() => [0, 1, 2].map(() => r.nz(-9, 9))), a4: r.nz(-9, 9), b4: r.nz(-9, 9) }), (o) => {
        const T3 = o.sc.map(sumA), m4 = Math.max(T3[0] + o.a4, T3[1] + o.b4), need = m4 - T3[2] + 1;
        return new Set(T3).size === 3 && o.sc.flat().filter((v) => v < 0).length >= 3 && T3[2] < Math.max(T3[0], T3[1])
          && need >= -6 && need <= 12 && need !== 0 && T3[0] + o.a4 !== T3[1] + o.b4 && T3.some((v) => v < 0) && Math.abs(o.sc[1][1]) >= 2;
      }, 4000);
      const { sc, a4, b4 } = z, T3 = sc.map(sumA);
      const m4 = Math.max(T3[0] + a4, T3[1] + b4);
      /* 全部調べる：C の 4 回目の得点を −30〜30 で動かす */
      const need = range(-30, 30).find((x) => T3[2] + x > T3[0] + a4 && T3[2] + x > T3[1] + b4);
      chkEq(need, m4 - T3[2] + 1, 'score need');
      const cell = (v) => `$${sg(v)}$`;
      const rows = [['', '1 回目', '2 回目', '3 回目', '合計'],
        ['A', ...sc[0].map(cell), { v: cell(T3[0]), b: 1 }],
        ['B', cell(sc[1][0]), { v: cell(sc[1][1]), b: 1 }, cell(sc[1][2]), cell(T3[1])],
        ['C', ...sc[2].map(cell), cell(T3[2])]];
      const b13 = sc[1][0] + sc[1][2];
      chkEq(T3[1] - b13, sc[1][1], 'score b2');
      const lead = m4 === T3[0] + a4 ? 'A' : 'B';
      return {
        instr: 'A，B，C の 3 人がゲームを 3 回行い，1 回ごとの得点を正の数・負の数で記録したところ，次の表のようになりました。表の一部は空らんになっています。次の問いに答えなさい。',
        fig: { t: 'table', p: { rows } },
        items: [
          { q: 'A の 3 回の得点の合計を求めなさい。', a: `$${T3[0]}$ 点`,
            e: `【考え方】合計は，3 回の得点をすべてたして求める。\n$(${sg(sc[0][0])})+(${sg(sc[0][1])})+(${sg(sc[0][2])})=${T3[0]}$（点）`, sp: 12, pts: 4, lv: 1 },
          { q: 'B の 2 回目の得点を求めなさい。', a: `$${sg(sc[1][1])}$ 点`,
            e: `【考え方】（合計）−（わかっている 2 回の得点の和）が，空らんの得点。\nB の 1 回目と 3 回目の和は $(${sg(sc[1][0])})+(${sg(sc[1][2])})=${b13}$\n合計が $${T3[1]}$ だから，2 回目は $${T3[1]}-${shN(b13)}=${sc[1][1]}$（点）`, sp: 16, pts: 4, lv: 2 },
          { q: `4 回目のゲームで，A は $${sg(a4)}$ 点，B は $${sg(b4)}$ 点でした。4 回の得点の合計で C が単独で 1 位になるためには，C は 4 回目に何点以上とればよいですか。ただし，得点は整数とします。`,
            a: `$${need}$ 点以上`,
            e: `【考え方】単独 1 位になるには，C の 4 回の合計が，A，B の合計のどちらよりも大きければよい。\n4 回の合計は，A が $${T3[0]}+${shN(a4)}=${T3[0] + a4}$（点），B が $${T3[1]}+${shN(b4)}=${T3[1] + b4}$（点）\nC の合計が ${lead} の $${m4}$ 点より大きくなればよい。C は 3 回で $${T3[2]}$ 点だから，4 回目は $${m4}-${shN(T3[2])}=${m4 - T3[2]}$（点）より大きい整数\nしたがって，$${m4 - T3[2]}+1=${need}$ 点以上`, sp: 26, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 入試：和・差が決まった整数の選び方の数 ---- */
  T({ id: 'sei_x_exg_kagen_count', unit: 'sei', level: 4, sub: 'nyushi', name: '絶対値が N 以下の整数から，和・差が決まった数を選ぶ選び方の数',
    kw: '絶対値 整数 選び方 和 差 何通り 数え上げ 入試', instr: Q, sp: 30, pts: 6,
    gen(r) {
      const kind = r.pick(['sum', 'sum', 'diff', 'tri']);
      const n = kind === 'tri' ? r.int(3, 5) : r.int(3, 7);
      const U = range(-n, n);
      let q, cnt, list, s = 0, d = 0;
      if (kind === 'sum') {
        s = tryUntil(() => r.int(-(2 * n - 2), 2 * n - 2), (v) => v !== 0 || r.chance(0.2));
        const pr = combos(U, 2).filter((p) => p[0] + p[1] === s);
        const lo = Math.max(-n, s - n), hi = Math.min(n, s + n);
        const f = (hi - lo + 1 - (s % 2 === 0 ? 1 : 0)) / 2;
        chkEq(pr.length, f, 'count sum');
        cnt = pr.length; list = pr.map((p) => `$${p[0]}$ と $${p[1]}$`);
        q = `絶対値が $${n}$ 以下の整数の中から，異なる 2 つの整数を選びます。選んだ 2 つの整数の和が $${s}$ になるような選び方は，全部で何通りありますか。`;
      } else if (kind === 'diff') {
        d = r.int(2, 2 * n - 1);
        const pr = combos(U, 2).filter((p) => p[1] - p[0] === d);
        chkEq(pr.length, 2 * n + 1 - d, 'count diff');
        cnt = pr.length; list = pr.map((p) => `$${p[0]}$ と $${p[1]}$`);
        q = `絶対値が $${n}$ 以下の整数の中から，異なる 2 つの整数を選びます。選んだ 2 つの整数のうち，大きいほうから小さいほうをひいた差が $${d}$ になるような選び方は，全部で何通りありますか。`;
      } else {
        s = n >= 4 ? r.int(-2, 2) : 0;
        const tr = combos(U, 3).filter((p) => sumA(p) === s);
        let alt = 0;
        for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const c = s - U[i] - U[j]; if (c > U[j] && c <= n) alt++; }
        chkEq(tr.length, alt, 'count tri');
        cnt = tr.length; list = tr.map((p) => `$${p.join(',\\ ')}$`);
        q = `絶対値が $${n}$ 以下の整数の中から，異なる 3 つの整数を選びます。選んだ 3 つの整数の和が $${s}$ になるような選び方は，全部で何通りありますか。`;
      }
      if (cnt < 2) throw new Error('count small');
      const how = kind === 'sum' ? `和が $${s}$ になる 2 つの整数の組を，小さいほうから順に書き出す。（同じ数は選べない${s % 2 === 0 ? `ので，$${s / 2}$ と $${s / 2}$ は除く` : ''}）`
        : kind === 'diff' ? `差が $${d}$ になる 2 つの整数の組を，小さいほうから順に書き出す。`
          : `和が $${s}$ になる 3 つの整数の組を，小さい順に書き出して数える。`;
      return { q, a: `${cnt} 通り`, e: `【考え方】${how}\n${list.join(kind === 'tri' ? '　／　' : '，')}\n全部で ${cnt} 通り` };
    } });

  /* ---- 入試：差の関係から，最大・最小・順位・合計 ---- */
  const RK = [
    { what: '身長', u: 'cm', up: '高い', dn: '低い', base: [148, 150, 152, 155, 158] },
    { what: '得点', u: '点', up: '高い', dn: '低い', base: [58, 60, 62, 65, 70] },
    { what: '体重', u: 'kg', up: '重い', dn: '軽い', base: [42, 45, 48, 50] },
  ];
  T({ id: 'sei_x_exg_kagen_rank', unit: 'sei', level: 3, sub: 'kagen', name: '5 人の差の関係を整理する（最も大きい人と小さい人の差・順位・合計）',
    kw: '基準 差 関係 整理 順位 最大 最小 合計 正負の数 入試', instr: Q, sp: 32, pts: 6, aw: 60,
    gen(r) {
      /* uS：数のあとに言葉が続くとき（4 cm 高い・4 点高い）／uq：「何」のあと（何 cm・何点）／ua：答えの数のあと */
      const S = r.pick(RK), uS = S.u === '点' ? ' 点' : ` ${S.u} `, uq = S.u === '点' ? '点' : ` ${S.u} `, ua = ` ${S.u}`;
      const v = r.sample(range(-9, 9), 5);
      const ord = r.shuffle(range(0, 4));
      const clues = [];
      for (let i = 1; i < 5; i++) {
        let X = ord[i], Y = ord[r.int(0, i - 1)];
        if (r.chance(0.5)) [X, Y] = [Y, X];
        clues.push({ X, Y, df: v[X] - v[Y], t: r.chance(0.5) ? 0 : 1 });
      }
      const shown = r.shuffle(clues);
      const txtOf = (c) => (c.t === 0
        ? `${ABC[c.X]} は ${ABC[c.Y]} より ${Math.abs(c.df)}${uS}${c.df > 0 ? S.up : S.dn}。`
        : `${ABC[c.Y]} の${S.what}を基準にすると，${ABC[c.X]} の${S.what}は $${sg(c.df)}$${uS}と表される。`);
      /* 検算：条件だけから，A を 0 としたときの値を決め直す */
      const W = [0, null, null, null, null];
      for (let round = 0; round < 5; round++) shown.forEach((c) => {
        if (W[c.Y] !== null && W[c.X] === null) W[c.X] = W[c.Y] + c.df;
        else if (W[c.X] !== null && W[c.Y] === null) W[c.Y] = W[c.X] - c.df;
      });
      W.forEach((w, i) => { if (w === null) throw new Error('rank 解けない'); chkEq(w - W[0], v[i] - v[0], 'rank'); });
      const hi = v.indexOf(Math.max(...v)), lo = v.indexOf(Math.min(...v));
      const ref = r.int(0, 4);
      const rel = v.map((x, i) => `${ABC[i]} $${sg(x - v[ref])}$`).join('，');
      /* 解説用：基準の人から，条件を 1 つずつたどって各人の差を求める */
      const wv = [null, null, null, null, null], wsteps = []; wv[ref] = 0;
      for (let round = 0; round < 5; round++) shown.forEach((c) => {
        let from, to, d;
        if (wv[c.Y] !== null && wv[c.X] === null) { from = c.Y; to = c.X; d = c.df; }
        else if (wv[c.X] !== null && wv[c.Y] === null) { from = c.X; to = c.Y; d = -c.df; }
        else return;
        wv[to] = wv[from] + d;
        wsteps.push(`${ABC[to]} は ${ABC[from]} より ${Math.abs(d)}${uS}${d > 0 ? S.up : S.dn}から $${wv[from]}${d > 0 ? '+' : '-'}${Math.abs(d)}=${sg(wv[to])}$`);
      });
      wv.forEach((w, i) => chkEq(w, v[i] - v[ref], 'rank wv'));
      const wlines = []; for (let i = 0; i < wsteps.length; i += 2) wlines.push(wsteps.slice(i, i + 2).join('，'));
      const kind = r.pick(['diff', 'order', 'sum']);
      let ask, a, ex;
      if (kind === 'diff') {
        ask = `${S.what}が最も${S.up}人はだれですか。また，${S.what}が最も${S.up}人と最も${S.dn}人の差は何${uq}ですか。`;
        a = `${ABC[hi]}，${v[hi] - v[lo]}${ua}`;
        ex = `最も${S.up}人は ${ABC[hi]}（$${sg(v[hi] - v[ref])}$），最も${S.dn}人は ${ABC[lo]}（$${sg(v[lo] - v[ref])}$）だから，差は $${sg(v[hi] - v[ref])}-(${sg(v[lo] - v[ref])})=${v[hi] - v[lo]}$`;
      } else if (kind === 'order') {
        const od = range(0, 4).sort((x, y) => v[y] - v[x]);
        ask = `5 人を，${S.what}の${S.up}ほうから順に並べなさい。`;
        a = `${od.map((i) => ABC[i]).join('，')}`;
        ex = `基準との差が大きい（${S.what}が${S.up}）ほうから並べると，${od.map((i) => `${ABC[i]} $${sg(v[i] - v[ref])}$`).join('，')} の順だから，${a}`;
      } else {
        const bv = r.pick(S.base), tot = 5 * bv + sumA(v.map((x) => x - v[ref]));
        chkEq(tot, sumA(v.map((x) => bv + x - v[ref])), 'rank sum');
        ask = `${ABC[ref]} の${S.what}が ${bv}${uS}のとき，5 人の${S.what}の合計は何${uq}ですか。`;
        a = `${tot}${ua}`;
        ex = `差の合計は $${v.map((x) => shN(x - v[ref])).join('+')}=${sumA(v.map((x) => x - v[ref]))}$ だから，合計は $${bv}\\times 5+${shN(sumA(v.map((x) => x - v[ref])))}=${tot}$`;
      }
      return { q: `A，B，C，D，E の 5 人の${S.what}について，次のことがわかっています。\n${shown.map((c) => '・' + txtOf(c)).join('\n')}\n${ask}`, a,
        e: `【考え方】${ABC[ref]} の${S.what}を基準（$0$）にして，条件から順に，ほかの人を基準との差で表す。\n${wlines.join('\n')}\nよって ${ABC[ref]} を基準にすると，${rel}（${S.u}）\n${ex}` };
    } });

  /* ================================================================
     乗法・除法（johjo）
     ================================================================ */

  /* ---- まちがえて計算した（逆数） ---- */
  const PP = [F(-2, 3), F(-3, 4), F(-4, 5), F(-3, 2), F(2, 3), F(3, 4), F(-5, 6), F(-6), F(-4), F(5, 2), F(-2, 5), F(-5, 4), F(4, 3), F(-8), F(-4, 3)];
  T({ id: 'sei_x_g_johjo_mistake', unit: 'sei', level: 3, sub: 'johjo', name: 'まちがえた乗除から正しい答えを求める（逆数）',
    kw: '乗法 除法 逆数 まちがえた計算 正しい答え 分数', instr: Q, sp: 22, pts: 6,
    gen(r) {
      const kind = r.int(1, 4);
      const z = tryUntil(() => ({ p: r.pick(PP), x: F(r.nz(-12, 12), r.pick([1, 1, 2, 3])) }), (o) => {
        const w = (kind === 1 || kind === 4) ? o.x.div(o.p) : o.x.mul(o.p), c = (kind === 1 || kind === 4) ? o.x.mul(o.p) : o.x.div(o.p);
        return Math.abs(w.n) <= 40 && w.d <= 9 && Math.abs(c.n) <= 40 && c.d <= 9 && !w.eq(c) && (kind <= 2 || o.p.d !== 1 || r.chance(0.3));
      }, 4000);
      const { p, x } = z, ip = F(1).div(p);
      /* kind 1：かけるところをわった　2：わるところをかけた　3：わるところを逆数でわった　4：かけるところを逆数をかけた */
      const w = kind === 1 ? x.div(p) : kind === 2 ? x.mul(p) : kind === 3 ? x.div(ip) : x.mul(ip);
      const c = kind === 1 || kind === 4 ? x.mul(p) : x.div(p);
      const pt = tx(p);
      let q, how;
      if (kind === 1) {
        q = `ある数に $${pt}$ をかけるところを，まちがえて $${pt}$ でわったため，答えは $${tx(w)}$ になりました。正しい計算の答えを求めなさい。`;
        how = `ある数は $${txp(w)}\\times ${txp(p)}=${tx(x)}$ だから，正しい答えは $${txp(x)}\\times ${txp(p)}=${tx(c)}$`;
      } else if (kind === 2) {
        q = `ある数を $${pt}$ でわるところを，まちがえて $${pt}$ をかけたため，答えは $${tx(w)}$ になりました。正しい計算の答えを求めなさい。`;
        how = `ある数は $${txp(w)}\\div ${txp(p)}=${tx(x)}$ だから，正しい答えは $${txp(x)}\\div ${txp(p)}=${tx(c)}$`;
      } else if (kind === 3) {
        q = `ある数を $${pt}$ でわるところを，まちがえて $${pt}$ の逆数でわったため，答えは $${tx(w)}$ になりました。正しい計算の答えを求めなさい。`;
        how = `$${pt}$ の逆数 $${tx(ip)}$ でわることは $${txp(p)}$ をかけることと同じだから，ある数は $${txp(w)}\\div ${txp(p)}=${tx(x)}$。正しい答えは $${txp(x)}\\div ${txp(p)}=${tx(c)}$`;
      } else {
        q = `ある数に $${pt}$ をかけるところを，まちがえて $${pt}$ の逆数をかけたため，答えは $${tx(w)}$ になりました。正しい計算の答えを求めなさい。`;
        how = `$${pt}$ の逆数 $${tx(ip)}$ をかけることは $${txp(p)}$ でわることと同じだから，ある数は $${txp(w)}\\times ${txp(p)}=${tx(x)}$。正しい答えは $${txp(x)}\\times ${txp(p)}=${tx(c)}$`;
      }
      /* 検算：求めたある数で，まちがえた計算をやり直す */
      const w2 = kind === 1 ? x.div(p) : kind === 2 ? x.mul(p) : kind === 3 ? x.mul(p) : x.div(p);
      chkEq(w2, w, 'mistake w');
      return { q, a: `$${tx(c)}$`, e: `【考え方】まちがえた計算を逆にたどって，もとの「ある数」を求める。\n${how.split('。').join('。\n')}` };
    } });

  /* ---- 符号の判断（文字を使わない） ---- */
  const SGN = (s) => (s > 0 ? '正' : '負');
  T({ id: 'sei_x_g_johjo_sign', unit: 'sei', level: 3, sub: 'johjo', name: '積・商・和の符号から，数の符号を判断する',
    kw: '符号 積 商 和 正の数 負の数 判断 同符号 異符号 絶対値', instr: Q, sp: 24, pts: 6, aw: 70,
    gen(r) {
      if (r.chance(0.3)) {
        /* 2 つの数 */
        const sS = r.sign(), sP = r.sign(), quo = r.chance(0.4);
        const CH = ['2 つとも正の数である。', '2 つとも負の数である。', '一方は正の数，もう一方は負の数で，正の数のほうが絶対値が大きい。', '一方は正の数，もう一方は負の数で，負の数のほうが絶対値が大きい。'];
        const cls = (x, y) => (x > 0 && y > 0 ? 0 : x < 0 && y < 0 ? 1 : (x + y > 0 ? 2 : (x + y < 0 ? 3 : 4)));
        const found = new Set();
        for (const x of range(-6, 6)) for (const y of range(-6, 6)) {
          if (!x || !y) continue;
          const pv = quo ? F(x, y) : F(x * y);
          if (Math.sign(x + y) === sS && Math.sign(pv.n) === sP) found.add(cls(x, y));
        }
        if (found.size !== 1) throw new Error('sign2');
        const ans = [...found][0];
        const order = r.shuffle([0, 1, 2, 3]), K = ['ア', 'イ', 'ウ', 'エ'];
        const kAns = K[order.indexOf(ans)];
        const why = ans <= 1 ? `${quo ? '商' : '積'}が正だから 2 つは同じ符号。和が${SGN(sS)}だから，2 つとも${SGN(sS)}の数`
          : `${quo ? '商' : '積'}が負だから 2 つは異なる符号。和が${SGN(sS)}だから，${SGN(sS)}の数のほうが絶対値が大きい`;
        return { q: `0 でない 2 つの数があります。この 2 つの数の和は${SGN(sS)}の数で，${quo ? '一方を他方でわった商' : '積'}は${SGN(sP)}の数です。この 2 つの数について正しく述べたものを，次のア〜エから 1 つ選びなさい。\n${order.map((i, t) => `${K[t]}　${CH[i]}`).join('\n')}`,
          a: kAns,
          e: `【考え方】積・商の符号から 2 つの数が同符号か異符号かがわかり，和の符号からどちらの符号かがわかる。\n${why}\nよって ${kAns}` };
      }
      /* 3 つの数 A，B，C */
      const s = [r.sign(), r.sign(), r.sign()];
      const PR = [[0, 1], [0, 2], [1, 2]];
      const [P1, P2] = r.sample(PR, 2);
      const rel = (pq) => s[pq[0]] * s[pq[1]];
      const pairTxt = (pq) => {
        const sv = rel(pq);
        if (r.chance(0.5)) return { t: `${ABC[pq[0]]} と ${ABC[pq[1]]} の積は${SGN(sv)}の数です。`, w: `${ABC[pq[0]]} と ${ABC[pq[1]]} の積が${SGN(sv)}` };
        const [u, v] = r.chance(0.5) ? pq : [pq[1], pq[0]];
        return { t: `${ABC[u]} を ${ABC[v]} でわった商は${SGN(sv)}の数です。`, w: `${ABC[u]} を ${ABC[v]} でわった商が${SGN(sv)}` };
      };
      const c1 = pairTxt(P1), c2 = pairTxt(P2);
      const same = PR.filter((pq) => rel(pq) > 0), opp = PR.filter((pq) => rel(pq) < 0);
      const types = ['tri'];
      if (same.length) types.push('sum');
      if (opp.length) types.push('gt');
      const t3 = r.pick(types);
      let c3, chk3, w3;
      const sgOf = (i) => `${ABC[i]} は${SGN(s[i])}の数`;
      if (t3 === 'tri') {
        const sv = s[0] * s[1] * s[2], ng = s.filter((x) => x < 0).length;
        c3 = { t: `3 つの数 A，B，C の積は${SGN(sv)}の数です。` };
        chk3 = (x) => Math.sign(x[0] * x[1] * x[2]) === sv;
        w3 = `3 つの数の積が${SGN(sv)}だから，負の数は ${sv > 0 ? '0 個か 2 個' : '1 個か 3 個'}。よって，負の数が ${ng} 個のほう`;
      } else if (t3 === 'sum') {
        const pq = r.pick(same);
        c3 = { t: `${ABC[pq[0]]} と ${ABC[pq[1]]} の和は${SGN(s[pq[0]])}の数です。` };
        chk3 = (x) => Math.sign(x[pq[0]] + x[pq[1]]) === s[pq[0]];
        w3 = `同じ符号の ${ABC[pq[0]]} と ${ABC[pq[1]]} の和が${SGN(s[pq[0]])}だから，どちらも${SGN(s[pq[0]])}の数`;
      } else {
        const pq = r.pick(opp), pos = s[pq[0]] > 0 ? pq[0] : pq[1], neg = pos === pq[0] ? pq[1] : pq[0];
        c3 = r.chance(0.5) ? { t: `${ABC[pos]} は ${ABC[neg]} より大きい数です。` } : { t: `${ABC[neg]} は ${ABC[pos]} より小さい数です。` };
        chk3 = (x) => x[pos] > x[neg];
        w3 = `符号の異なる ${ABC[pos]} と ${ABC[neg]} では，${ABC[pos]} のほうが大きいから ${ABC[pos]} が正の数`;
      }
      /* 全部調べる：−4〜4（0 以外）の数で条件を満たす組の符号 */
      const pats = new Set();
      const V = range(-4, 4).filter((v) => v !== 0);
      V.forEach((a) => V.forEach((b) => V.forEach((c) => {
        const x = [a, b, c];
        if (Math.sign(x[P1[0]] * x[P1[1]]) !== rel(P1) || Math.sign(x[P2[0]] * x[P2[1]]) !== rel(P2) || !chk3(x)) return;
        pats.add(x.map(Math.sign).join(','));
      })));
      if (pats.size !== 1 || [...pats][0] !== s.join(',')) throw new Error('sign3');
      const relW = (pq) => `，${ABC[pq[0]]} と ${ABC[pq[1]]} は${rel(pq) > 0 ? '同じ符号' : '異なる符号'}`;
      const conds = r.shuffle([c1.t, c2.t, c3.t]);
      const patT = (f) => `A ${SGN(f * s[0])}，B ${SGN(f * s[1])}，C ${SGN(f * s[2])}`;
      return { q: `0 でない 3 つの数 A，B，C について，次のことがわかっています。\n${conds.map((t) => '・' + t).join('\n')}\nA，B，C は，それぞれ正の数ですか，負の数ですか。`,
        a: [0, 1, 2].map(sgOf).join('，'),
        e: `【考え方】積・商が正なら 2 つは同符号，負なら異符号。これを順に使って，3 つの数の符号の組み合わせをしぼる。\n${c1.w}だから，${relW(P1).slice(1)}。${c2.w}だから，${relW(P2).slice(1)}。\nよって符号は（${patT(1)}）か（${patT(-1)}）のどちらか。\n${w3}。\nよって ${[0, 1, 2].map(sgOf).join('，')}` };
    } });

  /* ---- かけ算・わり算の表（大問） ---- */
  T({ id: 'sei_x_g_johjo_b_table', unit: 'sei', level: 3, kind: 'block', sub: 'johjo', name: 'かけ算・わり算の表の空らん（ア・イ・ウにあてはまる数）',
    kw: '積 商 表 空らん 乗法 除法 逆算 あてはまる数',
    gen(r) {
      const mul = r.chance(0.55);
      const z = tryUntil(() => {
        if (mul) {
          const c = r.sample(range(-9, 9).filter((v) => Math.abs(v) >= 2), 3), rw = r.sample(range(-9, 9).filter((v) => Math.abs(v) >= 2), 3);
          return { c, rw };
        }
        const c = r.sample([-6, -4, -3, -2, 2, 3, 4, 6], 3), L = c.reduce((a, b) => lcm(a, Math.abs(b)), 1);
        const rw = r.sample([-4, -3, -2, -1, 1, 2, 3, 4], 3).map((k) => k * L);
        return { c, rw };
      }, (o) => o.c.some((v) => v < 0) && o.c.some((v) => v > 0) && o.rw.some((v) => v < 0) && o.rw.some((v) => v > 0)
        && (mul || o.rw.every((v) => Math.abs(v) <= 48)));
      const { c, rw } = z;
      const op = (a, b) => (mul ? F(a * b) : F(a, b));
      const cellV = (i, j) => op(rw[i], c[j]);
      /* 論理上の表：行 0 に ア（=cell(0,0)），列 1 の見出しが イ，行 2 の見出しは空らんで ウ（=cell(2,2)） */
      const rp = r.shuffle([0, 1, 2]), cp = r.shuffle([0, 1, 2]);   /* 表示の順 */
      const lab = (i, j) => {
        if (i === 0 && j === 0) return 'ア';
        if (i === 2 && j === 2) return 'ウ';
        if (i === 0 && j === 1) return `$${tx(cellV(0, 1))}$`;
        if (i === 1) return `$${tx(cellV(1, j))}$`;
        if (i === 2 && j === 0) return `$${tx(cellV(2, 0))}$`;
        return '';
      };
      const head = [mul ? '×' : '÷', ...cp.map((j) => (j === 1 ? 'イ' : `$${c[j]}$`))];
      const rows = [head, ...rp.map((i) => [i === 2 ? '' : `$${rw[i]}$`, ...cp.map((j) => lab(i, j))])];
      const A = cellV(0, 0), I = F(c[1]), r3 = F(rw[2]), U = cellV(2, 2);
      /* 検算：表に見えている数だけから求め直す */
      const I2 = mul ? cellV(0, 1).div(rw[0]) : F(rw[0]).div(cellV(0, 1));
      const r32 = mul ? cellV(2, 0).div(c[0]) : cellV(2, 0).mul(c[0]);
      chkEq(I2, I, 'table イ'); chkEq(r32, r3, 'table r3');
      chkEq(mul ? r32.mul(c[2]) : r32.div(c[2]), U, 'table ウ');
      [A, U, cellV(0, 1), cellV(1, 0), cellV(1, 1), cellV(1, 2), cellV(2, 0)].forEach((v) => { if (!v.isInt) throw new Error('table int'); });
      const sym = mul ? '\\times ' : '\\div ';
      return {
        instr: mul
          ? '次の表で，それぞれのますには，その行のいちばん左の数と，その列のいちばん上の数の積が入ります。表の一部は空らんになっています。次の問いに答えなさい。'
          : '次の表で，それぞれのますには，その行のいちばん左の数を，その列のいちばん上の数でわった商が入ります。表の一部は空らんになっています。次の問いに答えなさい。',
        fig: { t: 'table', p: { rows } },
        items: [
          { q: 'アにあてはまる数を求めなさい。', a: `$${tx(A)}$`,
            e: `【考え方】ア は，その行のいちばん左の数と，その列のいちばん上の数から${mul ? '積' : '商'}を求める。\n$${txp(F(rw[0]))}${sym}${txp(F(c[0]))}=${tx(A)}$`, sp: 10, pts: 3, lv: 1 },
          { q: 'イにあてはまる数を求めなさい。', a: `$${tx(I)}$`,
            e: mul ? `【考え方】イ は，ある数に $${rw[0]}$ をかけると $${tx(cellV(0, 1))}$ になる数。かけ算の逆算で求める。\n$${tx(cellV(0, 1))}\\div ${txp(F(rw[0]))}=${tx(I)}$`
              : `【考え方】イ は，$${rw[0]}$ を イ でわると $${tx(cellV(0, 1))}$ になる。わり算の逆算で求める。\n$${rw[0]}\\div ${txp(cellV(0, 1))}=${tx(I)}$`, sp: 16, pts: 4, lv: 2 },
          { q: 'ウにあてはまる数を求めなさい。', a: `$${tx(U)}$`,
            e: mul ? `【考え方】まず，ウの行のいちばん左の数を，同じ行の見える数から逆算で求める。\n左の数は $${tx(cellV(2, 0))}\\div ${txp(F(c[0]))}=${rw[2]}$\nウは $${txp(r3)}\\times ${txp(F(c[2]))}=${tx(U)}$`
              : `【考え方】まず，ウの行のいちばん左の数を，同じ行の見える数から逆算で求める。\n左の数は $${tx(cellV(2, 0))}\\times ${txp(F(c[0]))}=${rw[2]}$\nウは $${txp(r3)}\\div ${txp(F(c[2]))}=${tx(U)}$`, sp: 22, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 入試：積の符号に条件をつけて，最大・最小を選ぶ ---- */
  const NPOOL = [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].map((v) => F(v)).concat([[-1, 2], [1, 2], [-2, 3], [2, 3], [-3, 4], [3, 4], [-3, 2], [3, 2], [-1, 3], [1, 3]].map(([n, d]) => F(n, d)));
  T({ id: 'sei_x_exg_johjo_negmax', unit: 'sei', level: 4, sub: 'nyushi', name: '数を選んでかけ合わせる（積の符号に条件がある最大・最小）',
    kw: '積 最大 最小 符号 選び方 分数 負の数 入試', instr: Q, sp: 30, pts: 6,
    gen(r) {
      const mode = r.pick(['max', 'min', 'negmax', 'posmin']), k = r.chance(0.75) ? 3 : 4;
      const prodOf = (s) => s.reduce((a, b) => a.mul(b), F(1));
      const z = tryUntil(() => r.sample(NPOOL, 6), (c) => {
        if (new Set(c.map((v) => v.v)).size < 6) return false;
        const ng = c.filter((v) => v.n < 0).length;
        if (ng < 2 || ng > 4 || !c.some((v) => v.d !== 1) || !c.some((v) => Math.abs(v.v) < 1)) return false;
        const all = combos(c, k).map((s) => ({ s, p: prodOf(s) }));
        const cand = all.filter((o) => (mode === 'negmax' ? o.p.n < 0 : mode === 'posmin' ? o.p.n > 0 : true));
        if (!cand.length) return false;
        const better = (a, b) => ((mode === 'max' || mode === 'negmax') ? a.p.cmp(b.p) > 0 : a.p.cmp(b.p) < 0);
        const best = cand.reduce((m, o) => (better(o, m) ? o : m), cand[0]);
        if (cand.filter((o) => o.p.eq(best.p)).length !== 1) return false;
        if (Math.abs(best.p.n) > 60 || best.p.d > 16) return false;
        /* 最大・最小は，絶対値の大きい k 個をそのまま選ぶだけで決まる問題にしない */
        if (mode === 'max' || mode === 'min') {
          const top = c.slice().sort((a, b) => b.abs().cmp(a.abs())).slice(0, k);
          if (prodOf(top).eq(best.p)) return false;
        }
        return true;
      }, 4000);
      const c = z.slice().sort((a, b) => a.cmp(b));
      const all = combos(c, k).map((s) => ({ s, p: prodOf(s) }));
      const cand = all.filter((o) => (mode === 'negmax' ? o.p.n < 0 : mode === 'posmin' ? o.p.n > 0 : true));
      const better = (a, b) => ((mode === 'max' || mode === 'negmax') ? a.p.cmp(b.p) > 0 : a.p.cmp(b.p) < 0);
      const best = cand.reduce((m, o) => (better(o, m) ? o : m), cand[0]);
      /* 検算：式にして計算し直す */
      const e = best.s.slice(1).reduce((acc, v) => Bo('*', acc, LP(v)), LP(best.s[0]));
      chkEq(evalE(e), best.p, 'negmax');
      const ask = mode === 'max' ? '積が最も大きくなるときの積を求めなさい。' : mode === 'min' ? '積が最も小さくなるときの積を求めなさい。'
        : mode === 'negmax' ? '積が負の数になる選び方のうち，積が最も大きくなるときの積を求めなさい。' : '積が正の数になる選び方のうち，積が最も小さくなるときの積を求めなさい。';
      const hint = mode === 'max' ? '積を正にして，絶対値をできるだけ大きくする' : mode === 'min' ? '積を負にして，絶対値をできるだけ大きくする'
        : mode === 'negmax' ? '負の数のうちで大きいのは，絶対値が小さいもの。負の数を奇数個選んで，絶対値をできるだけ小さくする' : '正の数のうちで小さいのは，絶対値が小さいもの。負の数を偶数個選んで，絶対値をできるだけ小さくする';
      /* 解説用：ほかの選び方（絶対値の大きい数をそのまま選ぶ・次点）がなぜだめかを示す */
      const mkE = (s) => s.slice(1).reduce((acc, v) => Bo('*', acc, LP(v)), LP(s[0]));
      const topS = c.slice().sort((x, y) => y.abs().cmp(x.abs())).slice(0, k), topP = prodOf(topS);
      const bigW = (mode === 'max' || mode === 'negmax') ? '大きい' : '小さい';
      let why = '';
      if (!topP.eq(best.p)) {
        const bad = (mode === 'max' ? topP.n < 0 : mode === 'min' ? topP.n > 0 : mode === 'negmax' ? topP.n > 0 : topP.n < 0);
        const rsn = mode === 'max' ? '積が負になるので最大にならない' : mode === 'min' ? '積が正になるので最小にならない'
          : bad ? (mode === 'negmax' ? '積が正になり，条件に合わない' : '積が負になり，条件に合わない') : `絶対値が大きすぎて，${bigW}ほうの積にならない`;
        why = `\nたとえば絶対値の大きい ${k} つを選ぶと，$${txE(mkE(topS))}=${tx(topP)}$ で，${rsn}。`;
      }
      const srt = cand.slice().sort((x, y) => (x.p.eq(y.p) ? 0 : better(x, y) ? -1 : 1));
      if (srt.length > 1) why += `\n次に${bigW}のは $${txE(mkE(srt[1].s))}=${tx(srt[1].p)}$ で，$${tx(best.p)}$ より${(mode === 'max' || mode === 'negmax') ? '小さい' : '大きい'}。`;
      return {
        q: `次の 6 つの数から，異なる ${k} つの数を選んでかけ合わせます。${ask}\n$${c.map(tx).join(',\\ ')}$`,
        a: `$${tx(best.p)}$`,
        e: `【考え方】${hint}。${why}\nよって，$${txE(e)}=${tx(best.p)}$ と選ぶときで，最も${bigW}積は $${tx(best.p)}$`,
      };
    } });

  /* ---- 入試：積が決まった異なる 3 つの整数の和の最大・最小 ---- */
  T({ id: 'sei_x_exg_johjo_prodsum', unit: 'sei', level: 4, sub: 'nyushi', name: '積が決まった異なる 3 つの整数の，和の最大・最小',
    kw: '積 3つの整数 和 最大 最小 約数 符号 場合分け 入試', instr: Q, sp: 30, pts: 6, aw: 60,
    gen(r) {
      const Nn = r.sign() * r.pick([6, 8, 10, 12, 18, 20, 24, 30]), P = Math.abs(Nn);
      const ask = r.pick(['max', 'min', 'both']);
      /* 全部調べる：−|N|〜|N| の異なる 3 つの整数（小さい順） */
      const sets = [];
      for (let a = -P; a <= P; a++) for (let b = a + 1; b <= P; b++) for (let c = b + 1; c <= P; c++) if (a * b * c === Nn) sets.push([a, b, c]);
      /* 別の数え方：絶対値の組（約数）に符号をつける */
      const alt = new Set();
      for (let x = 1; x <= P; x++) for (let y = x; y <= P; y++) {
        if (P % (x * y) !== 0) continue;
        const w = P / (x * y); if (w < y) continue;
        for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sw of [1, -1]) {
          const t = [sx * x, sy * y, sw * w].sort((p, q) => p - q);
          if (t[0] * t[1] * t[2] === Nn && t[0] < t[1] && t[1] < t[2]) alt.add(t.join(','));
        }
      }
      chkEq(alt.size, sets.length, 'prodsum count');
      sets.forEach((t) => { if (!alt.has(t.join(','))) throw new Error('prodsum set'); });
      const sums = sets.map(sumA), mx = Math.max(...sums), mn = Math.min(...sums);
      const tMx = sets[sums.indexOf(mx)], tMn = sets[sums.indexOf(mn)];
      const st = (t) => `$${t.join(',\\ ')}$`;
      const qa = ask === 'max' ? '最も大きい値を求めなさい。' : ask === 'min' ? '最も小さい値を求めなさい。' : '最も大きい値と最も小さい値を，それぞれ求めなさい。';
      const aMx = `最も大きい値 $${mx}$`, aMn = `最も小さい値 $${mn}$`, wMx = `最も大きいのは ${st(tMx)} のとき`, wMn = `最も小さいのは ${st(tMn)} のとき`;
      const grpLines = [0, 1, 2, 3].map((g) => {
        const L = sets.filter((t) => t.filter((x) => x < 0).length === g);
        if (!L.length) return [];
        const rows = []; for (let i = 0; i < L.length; i += 4) rows.push(L.slice(i, i + 4).map((t) => `$${t.join(',\\ ')}$`).join(' ／ '));
        return rows.map((row, i) => (i === 0 ? `負の数が ${g} 個：` : '　') + row);
      }).reduce((p, q) => p.concat(q), []).join('\n');
      const note = '絶対値の組は積の約数で決まり，負の数の個数は積の符号で決まる。$-1$ と $1$ を両方使えることに注意する';
      return {
        q: `異なる 3 つの整数があり，その積は $${Nn}$ です。この 3 つの整数の和として考えられる値のうち，${qa}`,
        a: ask === 'max' ? aMx : ask === 'min' ? aMn : `${aMx}，${aMn}`,
        e: `【考え方】${note}。\n積が $${Nn}$ になる異なる 3 つの整数の組は，負の数の個数で分けて書き出すと\n${grpLines}\n${ask === 'max' ? `${wMx}で，和は $${tMx.map((v) => txp(F(v))).join('+')}=${mx}$` : ask === 'min' ? `${wMn}で，和は $${tMn.map((v) => txp(F(v))).join('+')}=${mn}$` : `${wMx}で $${tMx.map((v) => txp(F(v))).join('+')}=${mx}$，${wMn}で $${tMn.map((v) => txp(F(v))).join('+')}=${mn}$`}`,
      };
    } });
})();
