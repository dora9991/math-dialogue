/* ================================================================
   中3　二次方程式 — 追加の問題（基本・標準・応用・入試）
   すべてオリジナル（教科書・入試によく出る「型」を参考にした自作）。
   どの問題も答えを先に決めてから組み立て，解を「印刷した式」にそのまま代入して
   （無理数の解は根号の数のまま正確に）検算する。文章題は，条件を全数調べで確かめる。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('niji_word_move', [2, 3]);
  setLvs('niji_ex_box', [2, 3, 3]);
  setLvs('niji_ex_common', [1, 2, 2]);
  setLvs('niji_ex_consec', [2, 3]);
  setLvs('niji_ex_move2', [3, 3]);

  const Q = '次の問いに答えなさい。';
  const SOLVE = '次の方程式を解きなさい。';
  const KANA = ['ア', 'イ', 'ウ', 'エ'];

  /* ---------- 道具 ---------- */
  const sg = (k) => (F(k).n < 0 ? '-' : '+') + tx(F(k).abs());          /* +3，-\frac{1}{2} */
  const fx = (p) => (F(p).n === 0 ? 'x' : `(x${sg(F(p).neg())})`);         /* 解 p に対する因数 (x-p) */
  const co = (k, v) => (k === 1 ? v : k === -1 ? '-' + v : k + v);
  const qtx = (a, b, c) => pTx(pSum(pm(a, 'x2'), pm(b, 'x'), pm(c, '')));
  const R = (v) => rq(F(v));
  const isZ = (p) => p.size === 0;
  const evQ = (a, b, c, X) => rAdd(rAdd(rSc(rMul(X, X), a), rSc(X, b)), R(c));
  const must = (cond, msg) => { if (!cond) throw new Error('検算NG ' + msg); };
  const zero = (p, msg) => must(isZ(p), msg);
  const X1 = pm(1, 'x');
  const lin = (a, b) => pAdd(pm(a, 'x'), pm(b, ''));
  const ratOf = (X) => X.get(1) || F(0);
  /* 整数係数にそろえて，x² の係数を正にし，公約数でわる */
  const norm = (a, b, c) => { let g = gcd(gcd(a, b), c) || 1; if (a < 0) g = -g; return [a / g, b / g, c / g]; };
  /* 有理数の解 n/d に対する因数 (dx-n) */
  const lf = (f) => { f = F(f); if (f.n === 0) return 'x'; return `(${f.d === 1 ? '' : f.d}x${sg(-f.n)})`; };

  /* solveQ の答え（± の形）から，解 X だけを取り出した TeX */
  const pickTx = (S, X) => {
    if (rIsRat(X)) return tx(ratOf(X));
    const k = [...X].find(([m]) => m !== 1)[1], s2 = k.n > 0 ? '+' : '-', str = S.tex.replace(/^x=/, '');
    must(/\\pm /.test(str), 'pickTx');
    const out = str.indexOf('\\pm ') === 0 ? (s2 === '+' ? '' : '-') + str.slice(4) : str.replace('\\pm ', s2);
    return out;
  };
  /* 整数係数の二次方程式を解く：正確な解（根号の数）と，答えの書き方 */
  function solveQ(a0, b0, c0) {
    const [a, b, c] = norm(a0, b0, c0), D = b * b - 4 * a * c;
    if (D < 0) return null;
    const ex = D === 0 ? [R(F(-b, 2 * a))] : [1, -1].map((s) => rSc(rAdd(R(-b), rq(s, D)), F(1, 2 * a)));
    ex.forEach((X) => zero(evQ(a, b, c, X), 'solveQ'));
    const C = D === 0 ? { tex: `x=${tx(F(-b, 2 * a))}`, vals: [-b / (2 * a)] } : cRoots(a, b, c), vs = ex.map(rVal).sort((u, v) => v - u), cv = C.vals.slice().sort((u, v) => v - u);
    must(vs.length === cv.length && vs.every((v, i) => Math.abs(v - cv[i]) < 1e-9), 'cRoots');
    const rat = ex.every(rIsRat), rv = rat ? ex.map(ratOf) : null;
    let how = null;
    if (rat) {
      const srt = rv.slice().sort((u, v) => (u.n === 0 ? -1 : v.n === 0 ? 1 : 0));
      const facs = D === 0 ? [lf(srt[0]), lf(srt[0])] : srt.map(lf);
      const P = D === 0 ? pPow(lin(srt[0].d, -srt[0].n), 2) : pMul(lin(srt[0].d, -srt[0].n), lin(srt[1].d, -srt[1].n));
      if (pEq(P, pSum(pm(a, 'x2'), pm(b, 'x'), pm(c, '')))) how = D === 0 ? `${facs[0]}^{2}=0` : `${facs.join('')}=0`;
    }
    const sol = how ? `$${how}$ より $${C.tex}$` : `解の公式を使うと，根号の中は $${nijiDiscCalc(a, b, c)}$ だから $${C.tex}$`;
    return { a, b, c, D, ex, rat, rv, tex: C.tex, eq: `${qtx(a, b, c)}=0`, how, sol, vals: vs };
  }

  /* solveQ の結果から，解くところの行（因数分解，または解の公式） */
  function solveLines(S) {
    if (S.how) return `$${S.how}$ より $${S.tex}$`;
    const nb = S.b === 0 ? '' : -S.b, sqD = sqTx(S.D), l1 = `x=\\frac{${nb}\\pm \\sqrt{${S.D}}}{${2 * S.a}}`, l2 = `x=\\frac{${nb}\\pm ${sqD}}{${2 * S.a}}`, last = sqD === `\\sqrt{${S.D}}` ? l1 : l2;
    return `解の公式より $${nijiSubstLine(S.a, S.b, S.c)}$\n$${nijiDiscCalc(S.a, S.b, S.c)}$ だから $${l1}$${last === l1 ? '' : `\n$${l2}$`}${last === S.tex ? '' : `\n${S.rat ? '計算して' : '約分して'} $${S.tex}$`}`;
  }

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- 解であるものを選ぶ（代入して確かめる） ---- */
  T({ id: 'niji_x_check', unit: 'niji', level: 1, sub: 'toku', name: '二次方程式の解であるものを選ぶ（代入して確かめる）',
    kw: '二次方程式 解 代入 確かめる 選ぶ 解の意味', instr: Q, grid: 1, sp: 8, pts: 3,
    gen(r) {
      const o = tryUntil(() => ({ p: r.int(-5, 6), q: r.int(-5, 6), form: r.pick(['std', 'std', 'move', 'prod', 'sq']), lo: r.int(-4, 1) }),
        (z) => z.p !== z.q && (z.form !== 'sq' || ((z.p + z.q) % 2 === 0 && z.p + z.q !== 0))
          && (z.form !== 'prod' || (z.p + z.q !== 0 && z.p * z.q !== 0)) && (z.form !== 'move' || (z.p * z.q !== 0 && z.p + z.q !== 0))
          && [z.p, z.q].some((v) => v >= z.lo && v <= z.lo + 5));
      const { p, q, form, lo } = o, b = -(p + q), c = p * q;
      let L, Rr, tex;
      if (form === 'std') { L = pSum(pm(1, 'x2'), pm(b, 'x'), pm(c, '')); Rr = new Map(); tex = `${pTx(L)}=0`; }
      else if (form === 'move') { L = pm(1, 'x2'); Rr = pAdd(pm(-b, 'x'), pm(-c, '')); tex = `x^{2}=${pTx(Rr)}`; }
      else if (form === 'prod') { L = pMul(X1, lin(1, b)); Rr = pm(-c, ''); tex = `x${fx(-b)}=${-c}`; }
      else { const h = (p + q) / 2, k = (p - q) / 2; L = pPow(lin(1, -h), 2); Rr = pm(k * k, ''); tex = `${fx(h)}^{2}=${k * k}`; }
      const cands = [0, 1, 2, 3, 4, 5].map((i) => lo + i);
      const sols = cands.filter((v) => pEval(pSub(L, Rr), { x: v }).n === 0);
      const expect = cands.filter((v) => v === p || v === q);
      must(sols.length === expect.length && sols.every((v, i) => v === expect[i]), 'check');
      return { q: `$${cands.join('$，$')}$ のうち，二次方程式 $${tex}$ の解であるものを，すべて選びなさい。`,
        a: `$${sols.join('$，$')}$`,
        e: `【考え方】それぞれの値を $x$ に代入して，左辺と右辺が等しくなるものを選ぶ。\n${cands.map((v) => { const l = pEval(L, { x: v }), rr = pEval(Rr, { x: v }); return `$x=${v}$ のとき，左辺 $=${tx(l)}$，右辺 $=${tx(rr)}$ で，${l.eq(rr) ? '等しい' : '等しくない'}。`; }).join('\n')}\nよって，解であるものは $${sols.join('$，$')}$` };
    } });

  /* ---- 二次方程式であるものを選ぶ ---- */
  T({ id: 'niji_x_imi', unit: 'niji', level: 1, sub: 'toku', name: '二次方程式であるものを選ぶ（移項して整理する）',
    kw: '二次方程式 意味 一次方程式 整理 移項 選ぶ', instr: Q, grid: 1, sp: 6, pts: 3,
    gen(r) {
      const x2b = (b) => pAdd(pm(1, 'x2'), pm(b, 'x'));
      const POOL = {
        q1: () => { const a = r.nz(-5, 5), c = r.nz(-9, 12); return { t: `x${fx(-a)}=${c}`, L: pMul(X1, lin(1, a)), R: pm(c, '') }; },
        q2: () => { const a = r.int(2, 5), b = r.nz(-6, 6); return { t: `${a}x^{2}=${co(b, 'x')}`, L: pm(a, 'x2'), R: pm(b, 'x') }; },
        q3: () => { const c = r.pick([5, 7, 10, 12, 18, 20]); return { t: `x^{2}=${c}`, L: pm(1, 'x2'), R: pm(c, '') }; },
        q4: () => { const a = r.nz(-5, 5), b = r.nz(-5, 5), c = r.int(2, 6); return { t: `${fx(-a)}${fx(-b)}=${c}x`, L: pMul(lin(1, a), lin(1, b)), R: pm(c, 'x') }; },
        q5: () => { const a = r.nz(-4, 4), k = r.int(2, 4); return { t: `${fx(-a)}^{2}=${k}x^{2}`, L: pPow(lin(1, a), 2), R: pm(k, 'x2') }; },
        l1: () => { const a = r.nz(-4, 4), b = 2 * a + r.nz(-3, 3); return { t: `${fx(-a)}^{2}=${pTx(x2b(b))}`, L: pPow(lin(1, a), 2), R: x2b(b) }; },
        l2: () => { const a = r.nz(-6, 6), b = r.nz(-9, 9); return { t: `${pTx(x2b(a))}=${pTx(pAdd(pm(1, 'x2'), pm(b, '')))}`, L: x2b(a), R: pAdd(pm(1, 'x2'), pm(b, '')) }; },
        l3: () => { const k = r.int(2, 3), c = r.int(1, 9), b = r.nz(-5, 5); return { t: `${k}x^{2}-${c}=x(${k}x${sg(b)})`, L: pAdd(pm(k, 'x2'), pm(-c, '')), R: pMul(X1, lin(k, b)) }; },
        l4: () => { const a = r.nz(-5, 5), b = r.int(1, 9); return { t: `${fx(-a)}${fx(a)}=${pTx(x2b(b))}`, L: pMul(lin(1, a), lin(1, -a)), R: x2b(b) }; },
        l5: () => { const a = r.nz(-6, 6), b = r.nz(-9, 9); return { t: `x${fx(-a)}=${pTx(pAdd(pm(1, 'x2'), pm(b, '')))}`, L: pMul(X1, lin(1, a)), R: pAdd(pm(1, 'x2'), pm(b, '')) }; },
      };
      const o = tryUntil(() => {
        const keys = r.sample(Object.keys(POOL), 4), ops = keys.map((k) => POOL[k]());
        ops.forEach((op) => { op.D = pSub(op.L, op.R); op.quad = op.D.has('x2'); });
        return ops;
      }, (ops) => { const nq = ops.filter((op) => op.quad).length; return nq >= 1 && nq <= 3; });
      o.forEach((op) => { const deg = op.D.has('x2') ? 2 : op.D.has('x') ? 1 : 0; must(deg >= 1 && [...op.D.keys()].every((k) => ['x2', 'x', ''].includes(k)), 'imi deg'); });
      const std = (D) => pTx((D.get('x2') || D.get('x')).n < 0 ? pNeg(D) : D);
      const ans = o.map((op, i) => (op.quad ? i : -1)).filter((i) => i >= 0);
      return { q: `次のア〜エの方程式のうち，二次方程式であるものを，すべて選んで記号で答えなさい。\nア　$${o[0].t}$　　イ　$${o[1].t}$\nウ　$${o[2].t}$　　エ　$${o[3].t}$`,
        a: `${ans.map((i) => KANA[i]).join('，')}`,
        e: `【考え方】整理して $ax^{2}+bx+c=0$（$a\\neq 0$）の形になるものが二次方程式。\n${o.map((op, i) => `${KANA[i]}：整理すると $${std(op.D)}=0$ で，${op.quad ? '$x^{2}$ の項が残るから二次方程式である。' : '$x^{2}$ の項が消えるから二次方程式ではない。'}`).join('\n')}\nよって，二次方程式であるものは ${ans.map((i) => KANA[i]).join('，')}\n【注意】移項する前の見かけで決めず，整理してから $x^{2}$ の項が残るかどうかを調べる。` };
    } });

  /* ---- 平方根の考えで解く（根号を簡単にする・分数になる） ---- */
  T({ id: 'niji_x_sqrt2', unit: 'niji', level: 1, sub: 'toku', name: '平方根の考えで解く（根号を簡単にする・分数の解）',
    kw: '二次方程式 平方根 x^2=k 根号 簡単にする 分数 有理化 (x+m)^2=k', instr: SOLVE, grid: 2, sp: 12, pts: 3, rep: 2,
    gen(r) {
      const kind = r.pick(['k1', 'k2', 'k2b', 'k3', 'k4']);
      const sqf = [2, 3, 5, 6, 7];
      let q, a, e, chk;
      const rt = (N) => (sqTx(N) === `\\sqrt{${N}}` ? '' : `=\\pm ${sqTx(N)}`);
      if (kind === 'k1') {
        const k = r.int(2, 5), s = r.pick(sqf), N = k * k * s;
        if (N > 150) return this.gen(r);
        const alt = r.chance(0.5);
        q = alt ? `x^{2}=${N}` : `x^{2}-${N}=0`; a = `$x=\\pm ${sqTx(N)}$`;
        e = `【考え方】${alt ? '$x^{2}=k$ の形だから，' : `${N} を移項して $x^{2}=k$ の形にし，`}平方根の考えを使う。\n${alt ? '' : `$x^{2}=${N}$\n`}$x=\\pm \\sqrt{${N}}$\n$\\sqrt{${N}}=${sqTx(N)}$ だから $x=\\pm ${sqTx(N)}$`;
        chk = { L: (X) => rSub(rMul(X, X), R(N)), roots: [rq(1, N), rq(-1, N)] };
      } else if (kind === 'k2') {
        const v = r.int(2, 5), u = tryUntil(() => r.int(1, 7), (w) => gcd(w, v) === 1), A = v * v, B = u * u;
        const alt = r.chance(0.5);
        q = alt ? `${A}x^{2}=${B}` : `${A}x^{2}-${B}=0`; a = `$x=\\pm ${tx(F(u, v))}$`;
        e = `【考え方】$x^{2}=k$ の形にして，平方根の考えを使う。\n${alt ? '' : `${B} を移項して $${A}x^{2}=${B}$\n`}両辺を ${A} でわって $x^{2}=${tx(F(B, A))}$\n$x=\\pm \\sqrt{${tx(F(B, A))}}=\\pm ${tx(F(u, v))}$`;
        chk = { L: (X) => rSub(rSc(rMul(X, X), A), R(B)), roots: [R(F(u, v)), R(F(-u, v))] };
      } else if (kind === 'k2b') {
        const o2 = tryUntil(() => ({ A: r.int(2, 7), B: r.int(1, 12) }), (z) => gcd(z.A, z.B) === 1 && sqSimp(z.A * z.B)[1] !== 1 && z.A * z.B <= 60);
        const { A, B } = o2, X = rq(F(1, A), A * B);
        q = `${A}x^{2}=${B}`; a = `$x=\\pm ${rTx(X)}$`;
        e = `【考え方】$x^{2}=k$ の形にして，平方根の考えを使う。答えは分母に根号をふくまない形にする。\n両辺を ${A} でわって $x^{2}=${tx(F(B, A))}$\n$x=\\pm \\sqrt{${tx(F(B, A))}}=\\pm \\frac{${B === 1 ? 1 : `\\sqrt{${B}}`}}{\\sqrt{${A}}}$\n分母を有理化して $x=\\pm \\frac{\\sqrt{${A * B}}}{${A}}$${rTx(X) === `\\frac{\\sqrt{${A * B}}}{${A}}` ? '' : `\n根号の中を簡単にして $x=\\pm ${rTx(X)}$`}`;
        chk = { L: (Y) => rSub(rSc(rMul(Y, Y), A), R(B)), roots: [X, rNeg(X)] };
      } else if (kind === 'k3') {
        const h = r.nz(-6, 6), k = r.int(2, 4), s = r.pick(sqf), N = k * k * s;
        if (N > 80) return this.gen(r);
        q = `(x${sg(h)})^{2}=${N}`; a = `$x=${-h}\\pm ${sqTx(N)}$`;
        e = `【考え方】$x${sg(h)}$ を 1 つのかたまりと考えて，平方根の考えを使う。\n$x${sg(h)}=\\pm \\sqrt{${N}}$\n$\\sqrt{${N}}=${sqTx(N)}$ だから $x${sg(h)}=\\pm ${sqTx(N)}$\n${h > 0 ? h : -h} を移項して $x=${-h}\\pm ${sqTx(N)}$`;
        chk = { L: (X) => rSub(rMul(rAdd(X, R(h)), rAdd(X, R(h))), R(N)), roots: [rAdd(R(-h), rq(1, N)), rAdd(R(-h), rq(-1, N))] };
      } else {
        const h = r.nz(-5, 5), A = r.int(2, 4), N = r.pick([3, 5, 6, 7, 8, 12, 18, 20]);
        q = `${A}(x${sg(h)})^{2}=${A * N}`; a = `$x=${-h}\\pm ${sqTx(N)}$`;
        e = `【考え方】$(x+m)^{2}=k$ の形にして，平方根の考えを使う。\n両辺を ${A} でわって $(x${sg(h)})^{2}=${N}$\n$x${sg(h)}=\\pm \\sqrt{${N}}${rt(N)}$\n${h > 0 ? h : -h} を移項して $x=${-h}\\pm ${sqTx(N)}$`;
        chk = { L: (X) => rSub(rSc(rMul(rAdd(X, R(h)), rAdd(X, R(h))), A), R(A * N)), roots: [rAdd(R(-h), rq(1, N)), rAdd(R(-h), rq(-1, N))] };
      }
      chk.roots.forEach((X) => zero(chk.L(X), 'sqrt2 ' + kind));
      return { q: `$${q}$`, a, e };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 係数を整えてから解く（共通因数・分数・小数） ---- */
  T({ id: 'niji_x_coef', unit: 'niji', level: 2, sub: 'toku', name: '係数を整えてから解く（共通因数・分数・小数の係数）',
    kw: '二次方程式 係数 両辺をわる 分数 小数 共通因数 整理', instr: SOLVE, grid: 2, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const kind = r.pick(['kA', 'kA', 'kB', 'kC', 'kD']);
      let co3, base, how, qTex;
      if (kind === 'kA' || kind === 'kB') {
        const k = r.pick([2, 3, 4, 5, -1, -2, -3]);
        base = kind === 'kA'
          ? tryUntil(() => { const p = r.nz(-7, 7), q = r.nz(-7, 7); return [1, -(p + q), p * q]; }, (z) => z[1] !== 0 && z[1] * z[1] - 4 * z[2] > 0)
          : tryUntil(() => [1, r.nz(-6, 6), r.nz(-6, 6)], (z) => { const D = z[1] * z[1] - 4 * z[2]; return D > 0 && sqSimp(D)[1] !== 1 && D <= 60; });
        co3 = base.map((v) => F(v * k));
        qTex = `${qtx(...co3)}=0`;
        how = k === -1 ? '両辺に $-1$ をかけると' : `両辺を $${k}$ でわると`;
      } else if (kind === 'kC') {
        const d = r.pick([2, 3, 4]);
        base = tryUntil(() => { const p = r.nz(-6, 6), q = r.nz(-6, 6); return [1, -(p + q), p * q]; }, (z) => z[1] !== 0 && z[1] * z[1] - 4 * z[2] > 0 && (z[1] % d !== 0 || z[2] % d !== 0));
        co3 = base.map((v) => F(v, d));
        qTex = `${qtx(...co3)}=0`;
        how = `両辺に $${d}$ をかけると`;
      } else {
        const m = r.pick([1, 2, 3, 5]);
        base = tryUntil(() => { const p = r.nz(-6, 6), q = r.nz(-6, 6); return [1, -(p + q), p * q]; }, (z) => z[1] !== 0 && z[1] * z[1] - 4 * z[2] > 0);
        co3 = base.map((v) => F(v * m, 10));
        const term = (f, v, first) => { const s = decStr(f.abs()); const body = s === '1' && v ? v : s + v; return (f.n < 0 ? '-' : first ? '' : '+') + body; };
        qTex = `${term(co3[0], 'x^{2}', true)}${term(co3[1], 'x')}${term(co3[2], '')}=0`;
        const mul = F(10, m);
        must(co3.every((f) => f.mul(mul).isInt), 'coef dec');
        how = mul.isInt ? `両辺に $${mul.n}$ をかけると` : `両辺に $10$ をかけて，さらに $${m}$ でわると`;
      }
      const S = solveQ(base[0], base[1], base[2]);
      S.ex.forEach((X) => zero(evQ(co3[0], co3[1], co3[2], X), 'coef orig'));
      const idea = kind === 'kC' ? '分数の係数は，両辺に分母の最小公倍数をかけて整数にしてから解く。' : kind === 'kD' ? '小数の係数は，両辺を 10 倍して整数にしてから解く。' : '係数に共通の約数があるときは，両辺をその数でわって，$x^{2}$ の係数を 1 にしてから解く。';
      return { q: `$${qTex}$`, a: `$${S.tex}$`, e: `【考え方】${idea}\n${how} $${S.eq}$\n${solveLines(S)}` };
    } });

  /* ---- おきかえて解く ---- */
  T({ id: 'niji_x_okikae', unit: 'niji', level: 2, sub: 'toku', name: 'おきかえて解く二次方程式（(x+a) を M とおく）',
    kw: '二次方程式 おきかえ M とおく 因数分解 (x+a)^2', instr: SOLVE, grid: 2, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const kind = r.pick(['kA', 'kA', 'kB', 'kC']);
      if (kind === 'kA' || kind === 'kB') {
        const o = tryUntil(() => ({ a: r.nz(-5, 5), m1: kind === 'kB' ? 0 : r.nz(-6, 6), m2: r.nz(-6, 6) }), (z) => z.m1 !== z.m2 && z.m1 + z.m2 !== 0);
        const { a, m1, m2 } = o, b = -(m1 + m2), c = m1 * m2, M = `(x${sg(a)})`;
        const bTerm = b === 1 ? '+' + M : b === -1 ? '-' + M : `${sg(b)}${M}`;
        const qTex = kind === 'kA' ? `${M}^{2}${bTerm}${c === 0 ? '' : sg(c)}=0` : `${M}^{2}=${co(-b, M)}`;
        const xs = [m1 - a, m2 - a].map((v) => F(v));
        const orig = (X) => { const Mx = rAdd(X, R(a)); return rAdd(rAdd(rMul(Mx, Mx), rSc(Mx, b)), R(c)); };
        xs.forEach((v) => zero(orig(R(v)), 'okikae'));
        const mEq = kind === 'kA' ? `M^{2}${b === 1 ? '+M' : b === -1 ? '-M' : sg(b) + 'M'}${c === 0 ? '' : sg(c)}=0` : `M^{2}=${co(-b, 'M')}`;
        const mFac = m1 === 0 ? `M(M${sg(-m2)})=0` : `(M${sg(-m1)})(M${sg(-m2)})=0`;
        const ansT = xs.slice().sort((u, v) => v.cmp(u)).map(tx).join(',\\ '), mm = [m1, m2].sort((u, v) => v - u);
        return { q: `$${qTex}$`, a: `$x=${ansT}$`,
          e: `【考え方】くり返し出てくる $x${sg(a)}$ を $M$ とおいて，$M$ の二次方程式として解く。\n$x${sg(a)}=M$ とおくと $${mEq}$\n${kind === 'kB' ? `移項して $M^{2}${b === 1 ? '+M' : b === -1 ? '-M' : sg(b) + 'M'}=0$\n` : ''}$${mFac}$ より $M=${mm.join(',\\ ')}$\n$x=M${sg(-a)}$ だから，$M=${mm[0]}$ のとき $x=${mm[0] - a}$，$M=${mm[1]}$ のとき $x=${mm[1] - a}$\nよって $x=${ansT}$` };
      }
      /* kC：(px+a) を M とおく（分数の解） */
      const o = tryUntil(() => ({ p: r.pick([2, 3]), a: r.nz(-5, 5), m1: r.nz(-6, 6), m2: r.nz(-6, 6) }), (z) => z.m1 !== z.m2 && z.m1 + z.m2 !== 0 && gcd(z.p, z.a) === 1);
      const { p, a, m1, m2 } = o, b = -(m1 + m2), c = m1 * m2, M = `(${p}x${sg(a)})`;
      const bTerm = b === 1 ? '+' + M : b === -1 ? '-' + M : `${sg(b)}${M}`;
      const xs = [F(m1 - a, p), F(m2 - a, p)];
      const orig = (X) => { const Mx = rAdd(rSc(X, p), R(a)); return rAdd(rAdd(rMul(Mx, Mx), rSc(Mx, b)), R(c)); };
      xs.forEach((v) => zero(orig(R(v)), 'okikae C'));
      const ansT = xs.slice().sort((u, v) => v.cmp(u)).map(tx).join(',\\ '), mm = [m1, m2].sort((u, v) => v - u);
      return { q: `$${M}^{2}${bTerm}${sg(c)}=0$`, a: `$x=${ansT}$`,
        e: `【考え方】くり返し出てくる $${p}x${sg(a)}$ を $M$ とおいて，$M$ の二次方程式として解く。\n$${p}x${sg(a)}=M$ とおくと $M^{2}${b === 1 ? '+M' : b === -1 ? '-M' : sg(b) + 'M'}${sg(c)}=0$\n$(M${sg(-m1)})(M${sg(-m2)})=0$ より $M=${mm.join(',\\ ')}$\n$M=${mm[0]}$ のとき $${p}x${sg(a)}=${mm[0]}$ より $x=${tx(F(mm[0] - a, p))}$\n$M=${mm[1]}$ のとき $${p}x${sg(a)}=${mm[1]}$ より $x=${tx(F(mm[1] - a, p))}$\nよって $x=${ansT}$` };
    } });

  /* ---- 2 つの解から係数を求める ---- */
  T({ id: 'niji_x_tworoots', unit: 'niji', level: 2, sub: 'toku', name: '2 つの解がわかっている二次方程式の係数を求める',
    kw: '二次方程式 2つの解 係数 a b 求める 展開 もとの方程式', instr: Q, grid: 1, sp: 14, pts: 4,
    gen(r) {
      const kind = r.pick(['kA', 'kA', 'kB', 'kC']);
      let A2 = 1, roots, intro = '', pre = '', pre2 = '';
      if (kind === 'kA') {
        roots = tryUntil(() => [r.nz(-7, 7), r.nz(-7, 7)], ([p, q]) => p !== q && p + q !== 0).map((v) => F(v));
      } else if (kind === 'kB') {
        A2 = r.pick([2, 3]);
        roots = tryUntil(() => [F(r.nz(-5, 5)), F(r.nz(-4, 4), A2)], ([p, q]) => !q.isInt && !p.add(q).eq(0) && !p.eq(q) && !p.add(q).mul(A2).eq(0));
      } else {
        const g = tryUntil(() => [r.nz(-5, 5), r.nz(-5, 5)], ([p, q]) => p !== q && p + q !== 0);
        const mode = r.pick(['add', 'mul']), k = mode === 'add' ? r.nz(-3, 3) : r.pick([2, 3, -1]);
        const nr = g.map((v) => (mode === 'add' ? v + k : v * k));
        if (nr[0] === nr[1] || nr[0] + nr[1] === 0 || nr[0] * nr[1] === 0) return this.gen(r);
        roots = nr.map((v) => F(v));
        const gb = -(g[0] + g[1]), gc = g[0] * g[1];
        const S0 = solveQ(1, gb, gc);
        intro = `$x^{2}+ax+b=0$ の 2 つの解が，二次方程式 $${S0.eq}$ の 2 つの解${mode === 'add' ? (k > 0 ? `にそれぞれ ${k} をたした数` : `からそれぞれ ${-k} をひいた数`) : k === -1 ? 'の符号をそれぞれ変えた数' : `をそれぞれ ${k} 倍した数`}になっているとき，$a$，$b$ の値を求めなさい。`;
        pre = `$${S0.eq}$ を解くと ${S0.sol.replace(/^.* より /, '')}。よって，求める方程式の解は $${roots.map(tx).join('$ と $')}$。`;
        pre2 = `まず $${S0.eq}$ を解くと $${S0.tex}$\nこれらを${mode === 'add' ? (k > 0 ? `それぞれ ${k} たすと` : `それぞれ ${-k} ひくと`) : k === -1 ? 'それぞれ符号を変えると' : `それぞれ ${k} 倍すると`}，求める方程式の解は $${roots.map(tx).join('$ と $')}$\n`;
      }
      const P = pSc(pMul(lin(1, roots[0].neg()), lin(1, roots[1].neg())), A2);
      const a = P.get('x') || F(0), b = P.get('') || F(0);
      roots.forEach((v) => chkEq(F(A2).mul(v).mul(v).add(a.mul(v)).add(b), 0, 'tworoots'));
      must(a.isInt && b.isInt, 'tworoots int');
      const lead = A2 === 1 ? 'x^{2}' : `${A2}x^{2}`;
      const q = kind === 'kC' ? `二次方程式 ${intro}` : `二次方程式 $${lead}+ax+b=0$ の解が $${tx(roots[0])}$ と $${tx(roots[1])}$ のとき，$a$，$b$ の値を求めなさい。`;
      const facTx = A2 === 1 ? `${fx(roots[0])}${fx(roots[1])}=0` : `${A2 === roots[1].d ? '' : A2 / roots[1].d}${lf(roots[0])}${lf(roots[1])}=0`;
      const facOk = A2 === 1 || pEq(pSc(pMul(lin(roots[0].d, -roots[0].n), lin(roots[1].d, -roots[1].n)), F(A2, roots[0].d * roots[1].d)), P);
      must(facOk, 'tworoots fac');
      return { q, a: `$a=${tx(a)}$，$b=${tx(b)}$`,
        e: `【考え方】${kind === 'kC' ? 'まず，求める方程式の解を調べ，' : ''}2 つの解から因数分解した形の方程式をつくり，展開して係数を比べる。\n${pre2}解が $${tx(roots[0])}$，$${tx(roots[1])}$ で $x^{2}$ の係数が ${A2} の方程式は $${facTx}$\n展開すると $${pTx(P)}=0$\n$${lead}+ax+b=0$ と係数を比べて $a=${tx(a)}$，$b=${tx(b)}$` };
    } });

  /* ================================================================
     応用（level 3）：小問
     ================================================================ */

  /* ---- 花だんのまわりの通路（図） ---- */
  T({ id: 'niji_x_frame', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（花だんのまわりの通路の幅）',
    kw: '二次方程式 文章題 花だん 通路 まわり 幅 面積 解の吟味', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const o = tryUntil(() => ({ a: r.int(3, 10), b: r.int(5, 16), w: F(r.int(1, 6), 2) }),
        (z) => z.b >= z.a + 2 && z.w.v / (z.b + 2 * z.w.v) >= 0.06 && z.w.v <= z.a / 2);
      const { a, b, w } = o, S = F(a).add(w.mul(2)).mul(F(b).add(w.mul(2))).sub(a * b);
      must(S.isInt, 'frame S');
      const Sq = solveQ(4, 2 * (a + b), -S.n);
      const pos = Sq.ex.filter((X) => rVal(X) > 0);
      must(pos.length === 1 && rIsRat(pos[0]) && ratOf(pos[0]).eq(w), 'frame root');
      Sq.ex.forEach((X) => zero(rSub(rSub(rMul(rAdd(R(a), rSc(X, 2)), rAdd(R(b), rSc(X, 2))), R(a * b)), R(S)), 'frame orig'));
      /* 図：外側（通路）を灰色，内側（花だん）を白に */
      /* 花だんは縦横の比どおり。通路の幅は答えと合わない一定の見た目でかく（図から答えを測れないように） */
      const k = 6 / b, tw = w.v * k; let ww = 0.22 * a * k;
      if (Math.abs(ww - tw) / tw < 0.35) ww = 0.12 * a * k;
      if (Math.abs(ww - tw) / tw < 0.35) ww = 0.34 * a * k;
      must(Math.abs(ww - tw) / tw >= 0.35, 'frame schematic');
      const W = b * k + 2 * ww, H = a * k + 2 * ww;
      const I = [[ww, ww], [W - ww, ww], [W - ww, H - ww], [ww, H - ww]];
      const objs = [DK.poly([[0, 0], [W, 0], [W, H], [0, H]], [], 'gray', { w: 1.6 }), DK.poly(I, [], 'white', { w: 1.3 }),
        DK.txt([W / 2, H / 2 - 0.1], '花だん', { sz: 13 }),
        DK.dim(I[3], I[2], `${b} m`, 1.0), DK.dim(I[1], I[2], `${a} m`, -1.0)];
      const wd = decStr(w);
      return { q: `縦 ${a} m，横 ${b} m の長方形の花だんのまわりに，右の図のように，同じ幅の通路をつくります。通路の面積を ${S.n} m² にするには，通路の幅を何 m にすればよいですか。`,
        a: `${wd} m`,
        e: `【考え方】通路の幅を $x$ m とおき，（通路をふくめた全体の面積）−（花だんの面積）＝（通路の面積）で式をつくる。\n通路の幅を $x$ m とすると，通路をふくめた全体は縦 $(${a}+2x)$ m，横 $(${b}+2x)$ m だから\n$(${a}+2x)(${b}+2x)-${a * b}=${S.n}$\n展開して整理すると $${Sq.eq}$\n${solveLines(Sq)}\n$x>0$ だから，$x=${tx(ratOf(Sq.ex.find((X) => rVal(X) <= 0)))}$ は問題に合わない。\nよって ${wd} m`,
        fig: exFit(objs, [], 0.8, 220) };
    } });

  /* ---- カレンダーの数（表） ---- */
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  T({ id: 'niji_x_calendar', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（カレンダーの数）',
    kw: '二次方程式 文章題 カレンダー 日付 囲む 積 解の吟味 表', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const s0 = r.int(0, 6), len = r.pick([30, 31]);
      const wd = (d) => (s0 + d - 1) % 7, ok = (d) => d >= 1 && d <= len;
      const KINDS = {
        sq2: { shape: (x) => [x, x + 1, x + 7, x + 8], valid: (x) => ok(x) && ok(x + 8) && wd(x) !== 6, f: (x) => x * (x + 8),
          t: (v) => `縦 2 つ，横 2 つの 4 つの日付を正方形で囲みます。囲んだ 4 つの数のうち，いちばん小さい数といちばん大きい数の積が ${v} になるとき，囲んだ 4 つの数を求めなさい。`,
          var: 'いちばん小さい数', ex: '$x$，$x+1$，$x+7$，$x+8$', eqL: 'x(x+8)', co: (v) => [1, 8, -v] },
        sq2b: { shape: (x) => [x, x + 1, x + 7, x + 8], valid: (x) => ok(x) && ok(x + 8) && wd(x) !== 6, f: (x) => (x + 1) * (x + 7),
          t: (v) => `縦 2 つ，横 2 つの 4 つの日付を正方形で囲みます。囲んだ 4 つの数のうち，右上の数と左下の数の積が ${v} になるとき，囲んだ 4 つの数を求めなさい。`,
          var: '左上の数', ex: '左上から順に $x$，$x+1$，$x+7$，$x+8$', eqL: '(x+1)(x+7)', co: (v) => [1, 8, 7 - v] },
        v3: { shape: (x) => [x - 7, x, x + 7], valid: (x) => ok(x - 7) && ok(x + 7), f: (x) => (x - 7) * (x + 7),
          t: (v) => `縦に並んだ 3 つの日付を囲みます。囲んだ 3 つの数のうち，上の数と下の数の積が ${v} になるとき，囲んだ 3 つの数を求めなさい。`,
          var: 'まん中の数', ex: '$x-7$，$x$，$x+7$', eqL: '(x-7)(x+7)', co: (v) => [1, 0, -49 - v] },
        h3: { shape: (x) => [x - 1, x, x + 1], valid: (x) => ok(x - 1) && ok(x + 1) && wd(x) >= 1 && wd(x) <= 5, f: null,
          var: 'まん中の数', ex: '$x-1$，$x$，$x+1$' },
      };
      const kn = r.pick(['sq2', 'sq2', 'sq2b', 'v3', 'h3']), K = KINDS[kn];
      const cands = []; for (let d = 1; d <= len; d++) if (K.valid(d)) cands.push(d);
      const x0 = r.pick(kn === 'h3' ? cands.filter((d) => d >= 5) : cands);
      let val, text, eqTx, co3;
      if (kn === 'h3') {
        const kk = tryUntil(() => r.int(2, 9), (k) => k < x0 && x0 * x0 - 1 - k * x0 !== 0);
        const c = x0 * x0 - 1 - kk * x0;
        K.f = (x) => (x - 1) * (x + 1) - kk * x;
        val = c;
        text = `横に並んだ 3 つの日付を囲みます。囲んだ 3 つの数のうち，左の数と右の数の積が，まん中の数の ${kk} 倍より ${Math.abs(c)} ${c > 0 ? '大きく' : '小さく'}なるとき，囲んだ 3 つの数を求めなさい。`;
        eqTx = `(x-1)(x+1)=${kk}x${sg(c)}`; co3 = [1, -kk, -1 - c];
      } else {
        val = K.f(x0); text = K.t(val); eqTx = `${K.eqL}=${val}`; co3 = K.co(val);
      }
      const hits = []; for (let d = -40; d <= 80; d++) if (K.valid(d) && K.f(d) === val) hits.push(d);
      must(hits.length === 1 && hits[0] === x0, 'calendar unique');
      const S = solveQ(...co3);
      must(S.rat && S.rv.some((f) => f.eq(x0)), 'calendar root');
      const other = S.rv.filter((f) => !f.eq(x0));
      must(other.every((f) => !f.isInt || !K.valid(f.n)), 'calendar other');
      const why = other.length === 0 ? '' : other.every((f) => f.n <= 0) ? `$x$ は正の整数だから` : `$x=${tx(other[0])}$ では囲む数がカレンダーからはみ出すので`;
      const rows = [WD.slice()];
      for (let wk = 0; wk * 7 < s0 + len; wk++) rows.push(WD.map((_, j) => { const d = wk * 7 + j - s0 + 1; return ok(d) ? String(d) : ''; }));
      return { q: `右は，ある月のカレンダーです。このカレンダーで，${text}`,
        a: `${K.shape(x0).join('，')}`,
        e: `【考え方】${K.var}を $x$ とおき，囲んだ数を $x$ で表して，条件を式にする。\n${K.var}を $x$ とすると，囲んだ数は ${K.ex} と表せる。\n$${eqTx}$\n整理して $${S.eq}$\n${solveLines(S)}\n${other.length === 0 ? '' : other.every((f) => f.n <= 0) ? `$x$ は正の整数だから，$x=${tx(other[0])}$ は問題に合わない。` : `$x=${tx(other[0])}$ だと囲む数がカレンダーからはみ出すので，問題に合わない。`}\n$x=${x0}$ のとき，囲んだ数は ${K.shape(x0).join('，')}（カレンダーの中にある）`.replace(/\n\n/g, '\n'),
        fig: { t: 'table', p: { rows, head: true, fcol: false }, al: 'right', sc: 0.8 } };
    } });

  /* ---- 同じ割合で 2 回値下げ・増加 ---- */
  T({ id: 'niji_x_discount', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（同じ割合で 2 回値下げ・2 年続けて増加）',
    kw: '二次方程式 文章題 割合 パーセント 値下げ 値引き 人口 増加 2回 平方根', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const down = r.chance(0.6);
      const o = tryUntil(() => ({ P: r.pick([1000, 2000, 4000, 5000, 8000, 10000, 20000, 40000]), x: r.pick(down ? [5, 10, 15, 20, 25, 30, 40] : [5, 10, 15, 20, 25]) }),
        (z) => F(z.P * (down ? 100 - z.x : 100 + z.x) ** 2, 10000).isInt && (down || z.P >= 2000));
      const { P, x } = o, Qv = F(P * (down ? 100 - x : 100 + x) ** 2, 10000).n;
      const rt = F(Qv, P), uv = F(down ? 100 - x : 100 + x, 100);
      must(uv.mul(uv).eq(rt), 'discount ratio');
      const sols = [uv, uv.neg()].map((u) => (down ? F(1).sub(u) : u.sub(1)).mul(100));
      must(sols.some((s) => s.eq(x)), 'discount root');
      sols.forEach((s) => chkEq(F(P).mul((down ? F(1).sub(s.div(100)) : F(1).add(s.div(100))).pow(2)), Qv, 'discount orig'));
      const bad = sols.find((s) => !s.eq(x));
      must(down ? bad.v > 100 : bad.v < 0, 'discount reject');
      const pm1 = down ? '-' : '+';
      const q = down
        ? `ある品物に定価 ${P} 円をつけて売り出しましたが，売れなかったので，定価の $x$％ 引きの値段にしました。それでも売れなかったので，さらにその値段の $x$％ 引きにしたところ，${Qv} 円になりました。$x$ の値を求めなさい。`
        : `ある町の人口は，2 年前は ${P} 人でした。この町の人口は，2 年続けて，前の年の $x$％ ずつ増え，いまは ${Qv} 人です。$x$ の値を求めなさい。`;
      return { q,
        a: `$x=${x}$`,
        e: `【考え方】${down ? `定価 ${P} 円から $x$％ 引きを 2 回くり返すと，値段は $${P}(1-\\frac{x}{100})^{2}$ 円になる。` : `2 年前の ${P} 人が，毎年 $x$％ ずつ 2 年続けて増えると，$${P}(1+\\frac{x}{100})^{2}$ 人になる。`}これを使って式をつくる。\n$${P}(1${pm1}\\frac{x}{100})^{2}=${Qv}$\n両辺を ${P} でわって $(1${pm1}\\frac{x}{100})^{2}=${tx(rt)}$\n$1${pm1}\\frac{x}{100}=\\pm ${tx(uv)}$\n$1${pm1}\\frac{x}{100}=${tx(uv)}$ のとき $x=${tx(sols[0])}$，$1${pm1}\\frac{x}{100}=-${tx(uv)}$ のとき $x=${tx(sols[1])}$\n${down ? '$x$％ 引きだから $0<x<100$' : '増える割合だから $x>0$'} で，$x=${tx(bad)}$ は問題に合わない。\nよって $x=${x}$` };
    } });

  /* ---- 直線上の点と長方形の面積（座標） ---- */
  T({ id: 'niji_x_linept', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（直線上の点と長方形の面積）',
    kw: '二次方程式 一次関数 グラフ 直線 点 座標 長方形 面積 解の吟味', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const m = r.pick([F(1), F(2), F(1, 2)]), cond = r.pick(['all', 'gt', 'lt']);
      const o = tryUntil(() => ({ t1: r.int(1, 11), t2: r.int(1, 11) }), (z) => {
        if (z.t1 >= z.t2) return false;
        const b = m.mul(z.t1 + z.t2), S = m.mul(z.t1 * z.t2);
        if (!b.isInt || !S.isInt || b.v > 12 || z.t2 > 11) return false;
        if (cond === 'all') return true;
        const P1 = [z.t1, m.mul(z.t2).v], P2 = [z.t2, m.mul(z.t1).v];
        const f = (P) => (cond === 'gt' ? P[0] > P[1] : P[0] < P[1]);
        return P1[0] !== P1[1] && P2[0] !== P2[1] && f(P1) !== f(P2);
      });
      const { t1, t2 } = o, b = m.mul(t1 + t2).n, S = m.mul(t1 * t2).n;
      const yOf = (t) => F(b).sub(m.mul(t));
      const Sq = solveQ(m.n, -b * m.d, S * m.d);
      must(Sq.rat && Sq.rv.length === 2, 'linept rat');
      const roots = Sq.rv.slice().sort((u, v) => u.cmp(v));
      must(roots[0].eq(t1) && roots[1].eq(t2), 'linept roots');
      roots.forEach((t) => { chkEq(t.mul(yOf(t)), S, 'linept area'); must(yOf(t).v > 0 && t.v > 0, 'linept quad'); });
      const keep = roots.filter((t) => cond === 'all' || (cond === 'gt' ? t.cmp(yOf(t)) > 0 : t.cmp(yOf(t)) < 0));
      must(keep.length === (cond === 'all' ? 2 : 1), 'linept keep');
      const mTx = m.eq(1) ? '' : tx(m), lineTx = `y=-${mTx}x+${b}`;
      const ptTx = (t) => `(${tx(t)},\\ ${tx(yOf(t))})`;
      const t0 = F(2 * Math.floor((b / m.v) * 0.3) + 1, 2), y0 = yOf(t0).v;
      const xmax = Math.ceil(b / m.v) + 1, ymax = b + 0.6, cell = Math.max(12, Math.min(22, Math.floor(230 / (xmax + 1))));
      const condTx = cond === 'all' ? '' : `ただし，点 P の $x$ 座標は $y$ 座標より${cond === 'gt' ? '大きい' : '小さい'}ものとします。`;
      return { q: `右の図のように，直線 $${lineTx}$ 上に，$x$ 座標も $y$ 座標も正である点 P をとり，P から $x$ 軸，$y$ 軸にそれぞれ垂線 PA，PB をひきます。O を原点として，長方形 OAPB の面積が ${S} になるとき，点 P の座標を${cond === 'all' ? 'すべて' : ''}求めなさい。${condTx}`,
        a: cond === 'all' ? keep.map((t) => `$${ptTx(t)}$`).join('，') : `$${ptTx(keep[0])}$`,
        e: `【考え方】P の $x$ 座標を $t$ とおいて P の座標を $t$ で表し，長方形 OAPB の面積（OA×OB）の式をつくる。\nP の $x$ 座標を $t$ とすると，P$(t,\\ -${mTx}t+${b})$ だから，OA $=t$，OB $=-${mTx}t+${b}$\n$t(-${mTx}t+${b})=${S}$\n整理すると $${Sq.eq.replace(/x/g, 't')}$\n${solveLines(Sq).replace(/x/g, 't')}\nどちらも $0<t<${tx(F(b).div(m))}$ をみたす（P の座標が正になる）から，P の座標は ${roots.map((t) => `$${ptTx(t)}$`).join('，')}\n${cond === 'all' ? `よって ${keep.map((t) => `$${ptTx(t)}$`).join('，')}` : `このうち，$x$ 座標が $y$ 座標より${cond === 'gt' ? '大きい' : '小さい'}のは $${ptTx(keep[0])}$`}`,
        fig: { t: 'coord', p: { xmin: -0.6, xmax, ymin: -0.6, ymax, cell, fns: [{ e: `(${-m.n}/${m.d})*x+(${b})`, l: '' }],
          pts: [{ x: t0.v, y: y0, l: 'P' }, { x: t0.v, y: 0, l: 'A' }, { x: 0, y: y0, l: 'B' }],
          polys: [{ p: [[0, 0], [t0.v, 0], [t0.v, y0], [0, y0]] }] } } };
    } });

  /* ---- 2 けたの自然数 ---- */
  T({ id: 'niji_x_digits', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（2 けたの自然数と各位の数の 2 乗）',
    kw: '二次方程式 文章題 2けた 自然数 十の位 一の位 2乗 解の吟味', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const rel = r.pick(['sum', 'sum', 'one']);
      const fOf = (t, u) => (rel === 'sum' ? t * t + u * u : u * u);
      const o = tryUntil(() => {
        const t = r.int(1, 9), d = r.nz(-5, 5), u = t + d;
        return { t, d, u, c: fOf(t, u) - (10 * t + u) };
      }, (z) => {
        if (z.u < 0 || z.u > 9 || z.c === 0) return false;
        let n = 0; for (let T = 1; T <= 9; T++) { const U = T + z.d; if (U >= 0 && U <= 9 && fOf(T, U) - (10 * T + U) === z.c) n++; }
        return n === 1;
      });
      const { t, d, u, c } = o, N = 10 * t + u;
      /* 十の位の数を x：一の位は x+d，もとの数は 11x+d */
      const co3 = rel === 'sum' ? [2, 2 * d - 11, d * d - d - c] : [1, 2 * d - 11, d * d - d - c];
      const S = solveQ(...co3);
      must(S.ex.some((X) => rIsRat(X) && ratOf(X).eq(t)), 'digits root');
      S.ex.forEach((X) => zero(rSub(rAdd(rSc(rMul(X, X), rel === 'sum' ? 1 : 0), rMul(rAdd(X, R(d)), rAdd(X, R(d)))), rAdd(rSc(X, 11), R(d + c))), 'digits orig'));
      const oth = S.ex.filter((X) => !(rIsRat(X) && ratOf(X).eq(t)));
      oth.forEach((X) => { const v = rVal(X); must(!rIsRat(X) || !ratOf(X).isInt || v < 1 || v > 9 || v + d < 0 || v + d > 9, 'digits other'); });
      const whyTx = oth.map((X) => {
        const f = ratOf(X), v = f.v;
        if (!rIsRat(X) || !f.isInt) return `$x=${rIsRat(X) ? tx(f) : rTx(X)}$ は整数でないので適さない`;
        if (v < 1 || v > 9) return `$x=${v}$ は 1 から 9 までの整数でないので適さない`;
        return `$x=${v}$ のとき一の位の数が $${v + d}$ になり適さない`;
      }).join('。');
      const dTx = d > 0 ? `この数の一の位の数は十の位の数より ${d} 大きく` : `この数の十の位の数は一の位の数より ${-d} 大きく`;
      const rTx2 = rel === 'sum' ? '各位の数の 2 乗の和' : '一の位の数の 2 乗';
      const lhs = rel === 'sum' ? `x^{2}+(x${sg(d)})^{2}` : `(x${sg(d)})^{2}`;
      return { q: `2 けたの自然数があります。${dTx}，${rTx2}は，もとの数より ${Math.abs(c)} ${c > 0 ? '大きく' : '小さく'}なります。もとの自然数を求めなさい。`,
        a: `${N}`,
        e: `【考え方】十の位の数を $x$ とおき，一の位の数ともとの数を $x$ で表して，条件を式にする。\n十の位の数を $x$ とすると，一の位の数は $x${sg(d)}$，もとの数は $10x+(x${sg(d)})=11x${sg(d)}$ だから\n$${lhs}=11x${sg(d)}${sg(c)}$\n整理すると $${S.eq}$\n${solveLines(S)}\n${whyTx ? whyTx + '。\n' : ''}$x=${t}$ のとき，一の位の数は ${u} だから，もとの自然数は ${N}` };
    } });

  /* ---- 正方形を変形した長方形（無理数の解） ---- */
  T({ id: 'niji_x_sqrect', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（正方形の辺を変えた長方形・根号の答え）',
    kw: '二次方程式 文章題 正方形 長方形 面積 何倍 根号 解の公式 解の吟味', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const kind = r.pick(['half', 'half', 'dbl']);
      const o = tryUntil(() => ({ p: r.int(1, 6), q: r.int(1, 6) }), (z) => (kind === 'half' ? z.p !== z.q : z.p <= z.q) && sqSimp(kind === 'half' ? z.p * z.p + z.q * z.q : (z.p + z.q) ** 2 + 4 * z.p * z.q)[1] !== 1);
      const { p, q } = o;
      /* half：(x+p)(x-q)=x²/2 → x²+2(p-q)x-2pq=0。dbl：(x+p)(x+q)=2x² → x²-(p+q)x-pq=0 */
      const co3 = kind === 'half' ? [1, 2 * (p - q), -2 * p * q] : [1, -(p + q), -p * q];
      const S = solveQ(...co3);
      const orig = (X) => (kind === 'half'
        ? rSub(rMul(rAdd(X, R(p)), rSub(X, R(q))), rSc(rMul(X, X), F(1, 2)))
        : rSub(rMul(rAdd(X, R(p)), rAdd(X, R(q))), rSc(rMul(X, X), 2)));
      S.ex.forEach((X) => zero(orig(X), 'sqrect'));
      const good = S.ex.filter((X) => rVal(X) > (kind === 'half' ? q : 0));
      must(good.length === 1 && S.ex.filter((X) => rVal(X) <= 0).length === 1 && !rIsRat(good[0]), 'sqrect unique');
      const xTx = pickTx(S, good[0]), negTx = pickTx(S, S.ex.find((X) => X !== good[0]));
      const qq = kind === 'half'
        ? `1 辺が $x$ cm の正方形があります。この正方形の縦を ${p} cm 長くし，横を ${q} cm 短くして長方形をつくったところ，長方形の面積は，もとの正方形の面積の $\\frac{1}{2}$ になりました。$x$ の値を求めなさい。`
        : `1 辺が $x$ cm の正方形があります。この正方形の縦を ${p} cm，横を ${q} cm 長くして長方形をつくったところ，長方形の面積は，もとの正方形の面積の 2 倍になりました。$x$ の値を求めなさい。`;
      return { q: qq,
        a: `$x=${xTx}$`,
        e: `【考え方】長方形の縦と横を $x$ で表し，面積の関係を式にする。\n${kind === 'half' ? `縦は $(x+${p})$ cm，横は $(x-${q})$ cm の長方形で，面積はもとの正方形の $\\frac{1}{2}$ だから\n$(x+${p})(x-${q})=\\frac{1}{2}x^{2}$` : `縦は $(x+${p})$ cm，横は $(x+${q})$ cm の長方形で，面積はもとの正方形の 2 倍だから\n$(x+${p})(x+${q})=2x^{2}$`}\n整理すると $${S.eq}$\n${solveLines(S)}\n${kind === 'half' ? `横の長さ $x-${q}$ は正だから $x>${q}$。$x=${negTx}$ は負の数なので問題に合わない。` : `$x>0$ だから，$x=${negTx}$ は問題に合わない。`}\nよって $x=${xTx}$` };
    } });

  /* ---- 円形の池のまわりの道（図） ---- */
  T({ id: 'niji_x_circle', unit: 'niji', level: 3, sub: 'riyo', name: '二次方程式の利用（円形の池のまわりの道）',
    kw: '二次方程式 文章題 円 池 道 面積 円周率 π 何倍 根号', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const k = r.pick([F(1), F(2), F(1, 2), F(3), F(4)]), a = r.int(1, 6);
      /* π(x+a)²-πx²=kπx² → kx²-2ax-a²=0 */
      const co3 = [k.n, -2 * a * k.d, -a * a * k.d];
      const S = solveQ(...co3);
      const orig = (X) => rSub(rSub(rMul(rAdd(X, R(a)), rAdd(X, R(a))), rMul(X, X)), rSc(rMul(X, X), k));
      S.ex.forEach((X) => zero(orig(X), 'circle'));
      const good = S.ex.filter((X) => rVal(X) > 0);
      must(good.length === 1 && S.ex.length === 2, 'circle unique');
      const xTx = pickTx(S, good[0]);
      const kTx = k.eq(1) ? 'と等しく' : `の ${k.isInt ? k.n + ' 倍' : `$\\frac{${k.n}}{${k.d}}$ `}に`;
      /* 図：内側の円（池）と外側の円（道） */
      const xv = rVal(good[0]);
      /* 道の幅と池の半径の比は答えと合わない一定の見た目でかく（図から答えを測れないように） */
      let ratio = 0.3; if (Math.abs(ratio - a / xv) / (a / xv) < 0.35) ratio = 0.6;
      must(Math.abs(ratio - a / xv) / (a / xv) >= 0.35, 'circle schematic');
      const rIn = 2.0, rOut = rIn * (1 + ratio), C = [3.2, 3.2];
      const objs = [DK.circ(C, rOut, { fill: 'gray' }), DK.circ(C, rIn, { fill: 'soft' }), DK.pt(C, '', 'n', { dot: true }),
        DK.seg(C, G2.pr(C, rIn, 30), { w: 1.2 }), DK.seg(G2.pr(C, rIn, 30), G2.pr(C, rOut, 30), { w: 1.2 }),
        DK.txt([C[0], C[1] - rIn * 0.5], '池', { sz: 13 }), DK.txt(G2.add(G2.pr(C, rIn * 0.5, 30), G2.mul(G2.dir(120), 0.5)), 'x m', { sz: 12 }),
        DK.dim(G2.pr(C, rIn, 30), G2.pr(C, rOut, 30), `${a} m`, -0.9)];
      return { q: `右の図のように，半径 $x$ m の円形の池のまわりに，幅 ${a} m の道があります。道の面積が，池の面積${kTx}なるとき，$x$ の値を求めなさい。`,
        a: `$x=${xTx}$`,
        e: `【考え方】道の面積は，（道と池をあわせた円の面積）−（池の面積）で表せる。\n道と池をあわせた円は半径 $(x+${a})$ m だから，道の面積は $\\pi(x+${a})^{2}-\\pi x^{2}$（m²）\n池の面積は $\\pi x^{2}$（m²）だから\n$\\pi(x+${a})^{2}-\\pi x^{2}=${k.eq(1) ? '' : tx(k)}\\pi x^{2}$\n両辺を $\\pi$ でわって整理すると $${S.eq}$\n${solveLines(S)}\n$x>0$ だから，$x=${pickTx(S, S.ex.find((X) => rVal(X) <= 0))}$ は問題に合わない。\nよって $x=${xTx}$`,
        fig: exFit(objs, [], 0.6, 170) };
    } });

  /* ================================================================
     応用（level 3）：大問
     ================================================================ */

  /* ---- 数の表と十字形 ---- */
  T({ id: 'niji_x_b_table', kind: 'block', unit: 'niji', level: 3, sub: 'riyo', name: '数の表と十字形に囲んだ 5 つの数',
    kw: '二次方程式 数の表 十字形 囲む 上下左右 積 展開 解の吟味',
    gen(r) {
      const n = r.pick([5, 6, 7, 8]);
      const col = (x) => ((x - 1) % n) + 1, valid = (x) => Number.isInteger(x) && x > n && col(x) >= 2 && col(x) <= n - 1;
      const o = tryUntil(() => { const x0 = r.int(n + 2, 9 * n), k = r.int(2, 9); return { x0, k, c: x0 * x0 - n * n - k * x0 }; },
        (z) => valid(z.x0) && z.k < z.x0 && z.c !== 0 && Math.abs(z.c) <= 300);
      const { x0, k, c } = o;
      const hits = []; for (let x = 1; x <= 2000; x++) if (valid(x) && (x - n) * (x + n) === k * x + c) hits.push(x);
      must(hits.length === 1 && hits[0] === x0, 'table unique');
      const S = solveQ(1, -k, -(n * n) - c);
      must(S.rat && S.rv.some((f) => f.eq(x0)) && S.rv.filter((f) => !f.eq(x0)).every((f) => f.v < 0), 'table roots');
      const dPoly = pSub(pMul(lin(1, -1), lin(1, 1)), pMul(lin(1, -n), lin(1, n)));
      must(dPoly.size === 1 && dPoly.get('').eq(n * n - 1), 'table diff');
      const ex = n + 2 + r.int(0, n - 3);
      must(valid(ex), 'table ex');
      const rows = [];
      for (let i = 0; i < 5; i++) rows.push(Array.from({ length: n }, (_, j) => String(i * n + j + 1)));
      rows.push(Array.from({ length: n }, () => '⋮'));
      return {
        instr: `右の表のように，自然数を 1 から順に，1 行に ${n} 個ずつ並べます。この表の中で，ある数と，その上下左右にある 4 つの数の，合わせて 5 つの数を十字形に囲みます。たとえば，${ex} を中央にすると，囲んだ数は ${ex - n}，${ex - 1}，${ex}，${ex + 1}，${ex + n} です。中央の数を $x$ として，次の問いに答えなさい。`,
        fig: { t: 'table', p: { rows, head: false, fcol: false }, al: 'right', sc: 0.8 },
        items: [
          { q: '中央の数の上の数と下の数を，それぞれ $x$ を使って表しなさい。', a: `上の数 $x-${n}$，下の数 $x+${n}$`, e: `【考え方】表は 1 行に ${n} 個ずつ並んでいるから，となりの行の同じ列の数は ${n} ちがう。\n1 行上の数は ${n} 小さく，1 行下の数は ${n} 大きい。\nよって，上の数は $x-${n}$，下の数は $x+${n}$`, sp: 8, pts: 3, lv: 1 },
          { q: '左の数と右の数の積から，上の数と下の数の積をひいた差は，中央の数に関係なく，いつも同じ値になります。その値を求めなさい。',
            a: `${n * n - 1}`, e: `【考え方】左の数は $x-1$，右の数は $x+1$，上の数は $x-${n}$，下の数は $x+${n}$。それぞれの積を展開して，差を求める。\n$(x-1)(x+1)=x^{2}-1$，$(x-${n})(x+${n})=x^{2}-${n * n}$\n$(x^{2}-1)-(x^{2}-${n * n})=${n * n - 1}$\n$x$ の式が消えるので，いつも ${n * n - 1}`, sp: 14, pts: 4, lv: 2 },
          { q: `上の数と下の数の積が，中央の数の ${k} 倍より ${Math.abs(c)} ${c > 0 ? '大きく' : '小さく'}なるとき，中央の数を求めなさい。`,
            a: `${x0}`, e: `【考え方】上の数 $x-${n}$ と下の数 $x+${n}$ の積が，中央の数の ${k} 倍より ${Math.abs(c)} ${c > 0 ? '大きく' : '小さく'}なる，という式をつくる。\n$(x-${n})(x+${n})=${k}x${sg(c)}$\n左辺を展開して整理すると $${S.eq}$\n${solveLines(S)}\n$x$ は自然数だから，$x=${S.rv.filter((f) => !f.eq(x0)).map(tx).join(',\\ ')}$ は問題に合わない。\n$x=${x0}$ は左右のはしの列でも 1 行目でもないので，十字形に囲める。\nよって ${x0}`, sp: 20, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 壁とロープで囲む長方形（図） ---- */
  T({ id: 'niji_x_b_fence', kind: 'block', unit: 'niji', level: 3, sub: 'riyo', name: '壁を 1 辺とする長方形の囲い（ロープの長さと面積）',
    kw: '二次方程式 文章題 ロープ 壁 囲い 長方形 面積 解の吟味 すべて',
    gen(r) {
      const o = tryUntil(() => { const s = r.int(5, 14), x1 = r.int(1, s - 1), y1 = r.int(1, s - 1); return { s, x1, x2: s - x1, y1, y2: s - y1 }; },
        (z) => z.x1 < z.x2 && z.y1 < z.y2 && z.x1 !== z.y1 && z.x2 - z.x1 >= 2 && z.y2 - z.y1 >= 2);
      const { s, x1, x2, y1, y2 } = o, L = 2 * s, S1 = 2 * x1 * x2, S2 = 2 * y1 * y2;
      const W = tryUntil(() => r.int(2 * y1 + 1, 2 * y2 - 1), (w) => w % 2 === 1 || w !== 2 * s);
      const A = solveQ(2, -L, S1), B = solveQ(2, -L, S2);
      [[A, S1], [B, S2]].forEach(([Z, Sv]) => Z.ex.forEach((X) => zero(rSub(rMul(X, rSub(R(L), rSc(X, 2))), R(Sv)), 'fence')));
      must(A.rat && A.rv.every((f) => f.v > 0 && f.v < s), 'fence A');
      const okB = B.rv.filter((f) => f.v > 0 && f.v < s && L - 2 * f.v <= W);
      must(B.rat && okB.length === 1 && okB[0].eq(y2), 'fence B');
      const bad = B.rv.find((f) => !f.eq(y2));
      /* 図：上が壁，下に長方形（形は x：壁にそった辺＝1：3 で示す） */
      const xd = 1.6, wd = 4.8, H = xd;
      const objs = [DK.poly([[-0.6, H], [wd + 0.6, H], [wd + 0.6, H + 0.35], [-0.6, H + 0.35]], [], 'hatch', { w: 1.2 }),
        DK.poly([[0, H], [0, 0], [wd, 0], [wd, H]], [], 'soft', { open: true, w: 1.8 }),
        DK.txt([wd / 2, H + 0.75], '壁', { sz: 13 }), DK.dim([0, 0], [0, H], 'x m', -0.9), DK.dim([wd, H], [wd, 0], 'x m', -0.9)];
      return {
        instr: `長さ ${L} m のロープをすべて使って，右の図のように，まっすぐな壁を 1 辺とする長方形の囲いをつくります（壁にそった辺にはロープを使いません）。壁に垂直な辺の長さを $x$ m として，次の問いに答えなさい。`,
        fig: exFit(objs, [], 0.7, 190),
        items: [
          { q: '壁にそった辺の長さを，$x$ を使って表しなさい。', a: `$(${L}-2x)$ m`, e: `【考え方】ロープの長さ ${L} m から，壁に垂直な 2 本の辺の長さをひいた残りが，壁にそった辺になる。\n壁に垂直な辺は 2 本で，あわせて $2x$ m\nよって，壁にそった辺は $(${L}-2x)$ m`, sp: 8, pts: 3, lv: 1 },
          { q: `囲いの面積が ${S1} m² になるときの $x$ の値を，すべて求めなさい。`, a: `$x=${A.rv.map(tx).sort((u, v) => Number(u) - Number(v)).join(',\\ ')}$`, e: `【考え方】面積＝（壁に垂直な辺）×（壁にそった辺）で，$x$ の方程式をつくる。\n壁にそった辺は $(${L}-2x)$ m だから\n$x(${L}-2x)=${S1}$\n整理すると $${A.eq}$\n${solveLines(A)}\nどちらも $0<x<${s}$ をみたすから，問題に合う。\nよって $x=${A.rv.map(tx).sort((u, v) => Number(u) - Number(v)).join(',\\ ')}$`, sp: 18, pts: 5, lv: 2 },
          { q: `壁の長さが ${W} m しかないとき，囲いの面積を ${S2} m² にするには，$x$ の値をいくつにすればよいですか。`, a: `$x=${y2}$`, e: `【考え方】面積の式を解いたあと，壁にそった辺 $(${L}-2x)$ m が壁の長さ ${W} m 以下になるかどうかを調べる。\n$x(${L}-2x)=${S2}$\n整理すると $${B.eq}$\n${solveLines(B)}\n壁にそった辺は ${W} m 以下だから $${L}-2x\\leqq ${W}$\n$x=${tx(bad)}$ のとき壁にそった辺は ${L - 2 * bad.v} m で，${W} m をこえるので適さない。\n$x=${y2}$ のとき ${L - 2 * y2} m で，適する。\nよって $x=${y2}$`, sp: 20, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）：小問
     ================================================================ */

  /* ---- 係数を読みまちがえた 2 人 ---- */
  T({ id: 'niji_x_misread', unit: 'niji', level: 3, sub: 'toku', name: '係数を読みまちがえて解いた 2 人から正しい解を求める',
    kw: '二次方程式 読みまちがえ 係数 正しい解 展開 解の公式', instr: Q, grid: 1, sp: 28, pts: 6,
    gen(r) {
      const wantIrr = r.chance(0.65);
      const o = tryUntil(() => ({ p1: r.nz(-7, 7), q1: r.nz(-7, 7), p2: r.int(-7, 7), q2: r.int(-7, 7) }), (z) => {
        if (z.p1 >= z.q1 || z.p2 >= z.q2) return false;
        const a = -(z.p2 + z.q2), b = z.p1 * z.q1, D = a * a - 4 * b;
        return a !== 0 && a !== -(z.p1 + z.q1) && b !== z.p2 * z.q2 && D > 0 && (sqSimp(D)[1] !== 1) === wantIrr && D <= 120;
      }, 5000);
      const { p1, q1, p2, q2 } = o, a = -(p2 + q2), b = p1 * q1;
      const S = solveQ(1, a, b);
      S.ex.forEach((X) => zero(evQ(1, a, b, X), 'misread'));
      const eA = qtx(1, -(p1 + q1), b), eB = qtx(1, a, p2 * q2);
      return { q: `二次方程式 $x^{2}+ax+b=0$ を，A さんは $a$ の値を読みまちがえて解いたため，解が $${p1}$ と $${q1}$ になりました。B さんは $b$ の値を読みまちがえて解いたため，解が $${p2}$ と $${q2}$ になりました。正しい解を求めなさい。`,
        a: `$${S.tex}$`,
        e: `【考え方】A さんの式は $b$ が，B さんの式は $a$ が正しい。それぞれの解から方程式をつくって，$a$，$b$ を求める。\nA さんの解は $${p1}$ と $${q1}$ だから，A さんが解いた方程式は $${[p1, q1].sort((u, v) => (u === 0 ? -1 : v === 0 ? 1 : 0)).map(fx).join('')}=0$，展開して $${eA}=0$\n定数の項は正しいから $b=${b}$\nB さんの解は $${p2}$ と $${q2}$ だから，B さんが解いた方程式は $${[p2, q2].sort((u, v) => (u === 0 ? -1 : v === 0 ? 1 : 0)).map(fx).join('')}=0$，展開して $${eB}=0$\n$x$ の係数は正しいから $a=${a}$\n正しい方程式は $${S.eq}$\n${solveLines(S)}` };
    } });

  /* ---- 根号をふくむ解から係数ともう 1 つの解 ---- */
  T({ id: 'niji_x_ex_radroot', unit: 'niji', level: 4, sub: 'nyushi', name: '根号をふくむ 1 つの解から係数ともう 1 つの解を求める',
    kw: '入試 二次方程式 解 根号 平方根 代入 係数 もう1つの解 有理化', instr: Q, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ p: r.nz(-4, 4), q: r.pick([1, 1, 2]), s: r.pick([2, 3, 5, 6, 7]), sgn: r.pick([1, -1]) }), (z) => z.q * z.q * z.s <= 28 && z.p * z.p !== z.q * z.q * z.s);
      const { p, q, s, sgn } = o, m = q * q * s, c = p * p - m, a = -2 * p;
      const X = rAdd(R(p), rq(sgn, m)), Y = rAdd(R(p), rq(-sgn, m));
      zero(evQ(1, a, c, X), 'radroot X'); zero(evQ(1, a, c, Y), 'radroot Y');
      /* 代入した式 (p²+m+c)+2p·q√s + a(p+q√s)=0 で，a(…) の係数が 0 でないこと */
      must(Math.abs(rVal(X)) > 1e-9, 'radroot nz');
      const rad = `${q === 1 ? '' : q}\\sqrt{${s}}`, rTxOf = (sg2) => `${p}${sg2 > 0 ? '+' : '-'}${rad}`;
      const xT = rTxOf(sgn), yT = rTxOf(-sgn);
      const sq = rAdd(R(p * p + m), rq(2 * p * sgn, m));   /* x² の値 */
      zero(rSub(rMul(X, X), sq), 'radroot sq');
      const sqTx2 = rTx(sq), lhs = rAdd(sq, R(c));            /* x²+c */
      zero(rAdd(lhs, rSc(X, a)), 'radroot lhs');
      return { q: `$x$ についての二次方程式 $x^{2}+ax${sg(c)}=0$ の解の 1 つが $${xT}$ のとき，$a$ の値と，もう 1 つの解を求めなさい。`,
        a: `$a=${a}$，もう 1 つの解は $x=${yT}$`,
        e: `【考え方】解を方程式に代入して $a$ の値を求め，$a$ がわかったら方程式を解いて，もう 1 つの解を求める。\n$x=${xT}$ を代入すると $(${xT})^{2}+a(${xT})${sg(c)}=0$\n$(${xT})^{2}=${sqTx2}$ だから $${sqTx2}+a(${xT})${sg(c)}=0$\n$a(${xT})=-(${rTx(lhs)})=${rTx(rSc(lhs, -1))}=${-2 * p}(${xT})$\n$${xT}\\neq 0$ だから，両辺を $${xT}$ でわって $a=${a}$\nこのとき方程式は $${qtx(1, a, c)}=0$ だから\n${solveLines(solveQ(1, a, c))}\nよって，もう 1 つの解は $x=${yT}$` };
    } });

  /* ---- 解がすべて整数になる係数（a の符号に制限なし） ---- */
  T({ id: 'niji_x_ex_intpairs', unit: 'niji', level: 4, sub: 'nyushi', name: '解がすべて整数になるような係数 a をすべて求める（a は整数）',
    kw: '入試 二次方程式 整数 解 係数 約数 因数分解 すべて 符号 場合', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.chance(0.6) ? 'neg' : 'cnt';
      const intRoots = (a, c) => { const D = a * a - 4 * c; if (D < 0) return null; const k = Math.round(Math.sqrt(D)); if (k * k !== D || (a + k) % 2 !== 0) return null; return [(-a + k) / 2, (-a - k) / 2]; };
      const divs = (N) => { const d = []; for (let u = 1; u <= N; u++) if (N % u === 0) d.push(u); return d; };
      const sqN = r.chance(0.5);
      const o = tryUntil(() => {
        const N = r.int(4, 48), c = v === 'neg' ? -N : N;
        const as = []; for (let a = -200; a <= 200; a++) if (intRoots(a, c)) as.push(a);
        return { N, c, as };
      }, (z) => { const s = Math.round(Math.sqrt(z.N)); const isSq = s * s === z.N; return isSq === sqN && (v === 'neg' ? z.as.length >= 4 && z.as.length <= 9 : z.as.length >= 6 && z.as.length <= 12); }, 3000);
      const { N, c, as } = o, k = Math.round(Math.sqrt(N)), isSq = k * k === N;
      /* 約数の組から作った a と，全数調べの結果を照らし合わせる */
      let mine;
      if (v === 'neg') mine = divs(N).map((p) => N / p - p);
      else { mine = []; divs(N).filter((u) => u * u <= N).forEach((u) => { mine.push(u + N / u, -(u + N / u)); }); }
      mine = [...new Set(mine)].sort((x, y) => x - y);
      must(mine.join() === as.join(), 'intpairs');
      as.forEach((a) => intRoots(a, c).forEach((x) => chkEq(x * x + a * x + c, 0, 'intpairs root')));
      let rel, list, ans;
      if (v === 'neg') {
        rel = `2 つの解の積は $${c}$（負）だから，解の一方は正，もう一方は負である。\n解を $p$，$-q$（$p$，$q$ は正の整数）とすると，$(x-p)(x+q)=x^{2}+(q-p)x-pq$\nだから $pq=${N}$，$a=q-p$。$p$ は ${N} の正の約数のどれでもよい。`;
        list = `$(p,\\ q)=${divs(N).map((p) => `(${p},\\ ${N / p})`).join(',\\ ')}$ だから，$a=q-p$ はそれぞれ $${divs(N).map((p) => N / p - p).join(',\\ ')}$` + (isSq ? `（$(p,\\ q)=(${k},\\ ${k})$ のときの解は $x=\\pm ${k}$）` : '');
        ans = `$a=${as.join(',\\ ')}$`;
      } else {
        rel = `解を $p$，$q$ とすると，$(x-p)(x-q)=x^{2}-(p+q)x+pq$ だから $pq=${N}$，$a=-(p+q)$\n$pq>0$ だから，$p$，$q$ はどちらも正か，どちらも負である。`;
        const us = divs(N).filter((u) => u * u <= N), prs = us.map((u) => `(${u},\\ ${N / u})`).join(',\\ ');
        list = `どちらも正のとき，$(p,\\ q)=${prs}$ だから，$a=-(p+q)$ は $${us.map((u) => -(u + N / u)).join(',\\ ')}$\nどちらも負のとき，$(p,\\ q)=${us.map((u) => `(${-u},\\ ${-N / u})`).join(',\\ ')}$ だから，$a=-(p+q)$ は $${us.map((u) => u + N / u).join(',\\ ')}$` + (isSq ? `\n（$(p,\\ q)=(${k},\\ ${k})$ や $(${-k},\\ ${-k})$ のときは，解が $x=${k}$ や $x=${-k}$ だけの場合）` : '');
        ans = `${as.length} 個（$a=${as.join(',\\ ')}$）`;
      }
      const ask = v === 'neg' ? '$a$ の値を，すべて求めなさい。' : '$a$ の値は全部で何個ありますか。';
      return { q: `$a$ を整数とします。$x$ についての二次方程式 $x^{2}+ax${sg(c)}=0$ の解がすべて整数となるような ${ask}`,
        a: ans,
        e: `【考え方】解が整数であることから，因数分解した形を展開して係数を比べる。\n${rel}\n${list}\nよって ${ans}` };
    } });

  /* ---- 係数を入れかえた 2 つの二次方程式の共通の解 ---- */
  T({ id: 'niji_x_ex_common2', unit: 'niji', level: 4, sub: 'nyushi', name: '係数を入れかえた 2 つの二次方程式の共通の解（2 式をひく）',
    kw: '入試 二次方程式 共通の解 係数 入れかえ ひく a b もう1つの解', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const k = tryUntil(() => r.int(-7, 7), (v) => ![1, -2, -1, 0].includes(v));
      const first = r.chance(0.5);
      /* first：x²+ax+b=0 の解が 1 と k → a=-(1+k)，b=k。second：x²+bx+a=0 の解が 1 と k → b=-(1+k)，a=k */
      const a = first ? -(1 + k) : k, b = first ? k : -(1 + k);
      must(a !== b && 1 + a + b === 0, 'common2 ab');
      const E1 = solveQ(1, a, b), E2 = solveQ(1, b, a);
      const r1 = E1.rv.map((f) => f.v), r2 = E2.rv.map((f) => f.v);
      const com = r1.filter((x) => r2.includes(x));
      must(com.length === 1 && com[0] === 1, 'common2 one common');
      const other1 = r1.find((x) => x !== 1), other2 = r2.find((x) => x !== 1);
      must((first ? other1 : other2) === k, 'common2 k');
      /* 全数調べ：整数の a≠b で，共通の解がちょうど 1 つ，指定した式のもう 1 つの解が k になるもの */
      let cnt = 0;
      for (let A = -30; A <= 30; A++) for (let B = -30; B <= 30; B++) {
        if (A === B) continue;
        /* x²+Ax+B=0 の有理数の解は整数（全部が整数でないなら，共通の解 1 を含む 2 式にはならない） */
        const ir = (P1, Q1) => { const D = P1 * P1 - 4 * Q1; if (D < 0) return null; const s = Math.round(Math.sqrt(D)); if (s * s !== D || (P1 + s) % 2) return null; return [...new Set([(-P1 + s) / 2, (-P1 - s) / 2])]; };
        const u1 = ir(A, B), u2 = ir(B, A);
        if (!u1 || !u2) continue;
        const cm = u1.filter((x) => u2.includes(x));
        if (cm.length !== 1) continue;
        const ot = (first ? u1 : u2).filter((x) => x !== cm[0]);
        if (ot.length === 1 && ot[0] === k) cnt++;
      }
      must(cnt === 1, 'common2 unique');
      const eq1 = 'x^{2}+ax+b=0', eq2 = 'x^{2}+bx+a=0';
      const given = first ? eq1 : eq2, ask = first ? eq2 : eq1, oth = first ? other2 : other1;
      const facG = `${fx(1)}${fx(k)}`, expG = qtx(1, -(1 + k), k);
      const askEq = first ? qtx(1, b, a) : qtx(1, a, b);
      return { q: `$a$，$b$ は異なる数とします。2 つの二次方程式 $${eq1}$ と $${eq2}$ は，ただ 1 つの共通の解をもちます。$${given}$ の共通の解でない方の解が $${k}$ のとき，$a$，$b$ の値と，$${ask}$ の共通の解でない方の解を求めなさい。`,
        a: `$a=${a}$，$b=${b}$，もう 1 つの解 $x=${oth}$`,
        e: `【考え方】共通の解を $m$ とおいて 2 つの式に代入し，辺々をひいて $m$ を求める。\n共通の解を $m$ とすると $m^{2}+am+b=0$，$m^{2}+bm+a=0$\n辺々ひくと $(a-b)m-(a-b)=0$，すなわち $(a-b)(m-1)=0$\n$a\\neq b$ だから $m=1$\nよって $${given}$ の解は $1$ と $${k}$ だから，$${facG}=0$ を展開して $${expG}=0$\n係数を比べて $a=${a}$，$b=${b}$\nこのとき $${ask}$ は $${askEq}=0$ で，$${fx(1)}${fx(oth)}=0$ より，共通の解 $1$ でない方の解は $x=${oth}$` };
    } });

  /* ---- 文字をふくむ二次方程式の 2 つの解の関係（場合分け） ---- */
  T({ id: 'niji_x_ex_rootrel', unit: 'niji', level: 4, sub: 'nyushi', name: '文字をふくむ二次方程式の 2 つの解の関係から定数をすべて求める',
    kw: '入試 二次方程式 文字 定数 因数分解 解の関係 2乗 何倍 場合分け すべて', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const cond = r.pick(['sq', 'mul']);
      const p = cond === 'sq' ? r.pick([2, 3, 4, 5, 6, 7, 9, -2, -3, -5]) : r.nz(-6, 6);
      const kk = r.pick([2, 3, 4]);
      if (cond === 'mul' && Math.abs(p) === 1 && kk === 4) return this.gen(r);
      /* 解は p と a（a≠p）。答えの a を根号の数で持ち，条件を正確に確かめる */
      const P = R(p), sols = [], parts = [];
      if (cond === 'sq') {
        sols.push({ X: R(p * p), tex: String(p * p) });
        parts.push(`[1] $a$ が $${p}$ の 2 乗のとき，$a=${p < 0 ? `(${p})` : p}^{2}=${p * p}$。`);
        if (p > 0) {
          const t = sqTx(p);
          sols.push({ X: rq(1, p), tex: t }, { X: rq(-1, p), tex: '-' + t });
          parts.push(`[2] $${p}$ が $a$ の 2 乗のとき，$a^{2}=${p}$ より $a=\\pm ${t}$。`);
        } else parts.push(`[2] $${p}$ が $a$ の 2 乗のとき，$a^{2}=${p}$ となるが，2 乗して負になる数はないので，適さない。`);
        sols.forEach((z) => must(isZ(rSub(z.X, rMul(P, P))) || isZ(rSub(P, rMul(z.X, z.X))), 'rootrel sq'));
      } else {
        sols.push({ X: R(kk * p), tex: String(kk * p) }, { X: R(F(p, kk)), tex: tx(F(p, kk)) });
        parts.push(`[1] $a$ が $${p}$ の ${kk} 倍のとき，$a=${kk}\\times ${p < 0 ? `(${p})` : p}=${kk * p}$。`, `[2] $${p}$ が $a$ の ${kk} 倍のとき，$${kk}a=${p}$ より $a=${tx(F(p, kk))}$。`);
        sols.forEach((z) => must(isZ(rSub(z.X, rSc(P, kk))) || isZ(rSub(P, rSc(z.X, kk))), 'rootrel mul'));
      }
      /* どの答えでも，2 つの解 p と a は異なり，印刷した方程式をみたす */
      sols.forEach((z) => {
        must(!isZ(rSub(z.X, P)), 'rootrel distinct');
        const ev = (x) => rAdd(rSub(rMul(x, x), rMul(rAdd(z.X, P), x)), rSc(z.X, p));
        zero(ev(P), 'rootrel p'); zero(ev(z.X), 'rootrel a');
      });
      const vals = sols.slice().sort((u, v) => rVal(v.X) - rVal(u.X));
      const qeq = `x^{2}-(a${sg(p)})x${p > 0 ? '+' : '-'}${Math.abs(p) === 1 ? '' : Math.abs(p)}a=0`;
      const condTx = cond === 'sq' ? '一方の解がもう一方の解の 2 乗' : `一方の解がもう一方の解の ${kk} 倍`;
      return { q: `$a$ を定数とします。$x$ についての二次方程式 $${qeq}$ は異なる 2 つの解をもち，${condTx}になっています。$a$ の値を，すべて求めなさい。`,
        a: `$a=${vals.map((z) => z.tex).join(',\\ ')}$`,
        e: `【考え方】左辺を因数分解して 2 つの解を $a$ で表し，条件にあてはまる場合を 1 つずつ調べる。\n左辺を因数分解すると $${fx(p)}(x-a)=0$ だから，解は $x=${p}$ と $x=a$（$a\\neq ${p}$）。\n${parts.join('\n')}\nどれも $a\\neq ${p}$ をみたす。\nよって $a=${vals.map((z) => z.tex).join(',\\ ')}$` };
    } });

  /* ================================================================
     入試（level 4）：大問（最後の小問が入試レベル）
     ================================================================ */

  /* ---- 2 直線と y 軸に平行な線分（場合分け） ---- */
  T({ id: 'niji_x_ex_b_graph', kind: 'block', unit: 'niji', level: 4, sub: 'nyushi', name: '2 直線にはさまれた線分と三角形の面積（交点の左右で場合分け）',
    kw: '入試 二次方程式 一次関数 グラフ 直線 交点 三角形 面積 場合分け',
    gen(r) {
      const SL = [F(1), F(2), F(1, 2), F(3)];
      const o = tryUntil(() => {
        const m1 = r.pick(SL), m2 = r.pick(SL), xa = r.pick([4, 5, 6, 8]), k = m1.add(m2), b2 = k.mul(xa), t1 = r.int(1, xa - 1), S2 = r.int(2, 40);
        return { m1, m2, xa, k, b2, t1, S1: k.mul(t1 * (xa - t1)).div(2), S2 };
      }, (z) => z.b2.isInt && z.b2.v <= 14 && z.b2.v >= 6 && z.m1.mul(z.xa).isInt && z.m1.mul(z.xa).v <= 12 && z.S1.isInt && 2 * z.t1 !== z.xa && z.S2 !== z.S1.v
        && F(2 * z.S2).div(z.k).isInt && (() => { const D = z.xa * z.xa + 8 * z.S2 / z.k.v; return sqSimp(Math.round(D))[0] >= 1 && Math.round(D) <= 200; })());
      const { m1, m2, xa, k, b2, t1, S1, S2 } = o, ya = m1.mul(xa);
      const area = (t, side) => rSc(rMul(t, side > 0 ? rSub(R(xa), t) : rSub(t, R(xa))), k.div(2));   /* side>0：t<xa */
      /* (2)：0<t<xa */
      const A = solveQ(1, -xa, F(2).mul(S1).div(k).n);
      A.ex.forEach((X) => zero(rSub(area(X, 1), R(S1)), 'graph A'));
      must(A.rat && A.rv.length === 2 && A.rv.every((f) => f.v > 0 && f.v < xa), 'graph A range');
      /* (3)：t<xa の場合と t>xa の場合 */
      const c2 = F(2 * S2).div(k).n;
      const B1 = solveQ(1, -xa, c2), B2 = solveQ(1, -xa, -c2);
      const in1 = B1 ? B1.ex.filter((X) => rVal(X) > 0 && rVal(X) < xa) : [];
      const in2 = B2.ex.filter((X) => rVal(X) > xa);
      in1.forEach((X) => zero(rSub(area(X, 1), R(S2)), 'graph B1'));
      in2.forEach((X) => zero(rSub(area(X, -1), R(S2)), 'graph B2'));
      must(in2.length === 1 && B2.ex.filter((X) => rVal(X) < 0).length === 1, 'graph B2 range');
      must(!B1 || B1.ex.every((X) => (rVal(X) > 0 && rVal(X) < xa)), 'graph B1 range');
      const allT = in1.concat(in2).sort((u, v) => rVal(u) - rVal(v)), allTx = allT.map((X) => pickTx(in1.includes(X) ? B1 : B2, X));
      const h2 = F(xa, 2), rhs1 = h2.mul(h2).sub(c2);
      const case1 = !B1 ? `$(t-${tx(h2)})^{2}=${tx(rhs1)}$ で右辺が負だから，解はない。`
        : `${B1.sol.replace(/x/g, 't')}。${in1.length === 1 ? 'これは' : 'どちらも'} $0<t<${xa}$ をみたす。`;
      const lTx = `y=${m1.eq(1) ? '' : tx(m1)}x`, mTx = `y=${polyTx([[m2.neg(), 'x']], b2)}`;
      const kTx = k.eq(1) ? '' : tx(k), PQ = pTx(pAdd(pm(k.neg(), 't'), pm(b2, '')));
      const t0 = xa * 0.55, P0 = [t0, m1.v * t0], Q0 = [t0, b2.v - m2.v * t0];
      const xmax = Math.ceil(xa * 1.5) + 1, ymax = Math.max(b2.v, ya.v) + 0.6, cell = Math.max(12, Math.min(20, Math.floor(240 / (xmax + 1))));
      const fe = (m, b) => `(${m.n}/${m.d})*x+(${b.n}/${b.d})`;
      return {
        instr: `右の図のように，直線 $${lTx}$ を $\\ell$，直線 $${mTx}$ を $m$ とし，$\\ell$ と $m$ の交点を A とします。$t>0$ として，$x$ 座標が $t$ である $\\ell$ 上の点を P，$m$ 上の点を Q とします。O は原点とし，座標の 1 目もりを 1 cm とします。`,
        fig: { t: 'coord', p: { xmin: -0.6, xmax, ymin: -0.6, ymax, cell, fns: [{ e: fe(m1, F(0)), l: 'ℓ' }, { e: fe(m2.neg(), b2), l: 'm' }],
          pts: [{ x: xa, y: ya.v, l: 'A' }, { x: P0[0], y: P0[1], l: 'P' }, { x: Q0[0], y: Q0[1], l: 'Q' }],
          polys: [{ p: [[0, 0], P0, Q0] }] } },
        items: [
          { q: '点 P が点 A より左にあるとき，線分 PQ の長さを $t$ を使って表しなさい。', a: `PQ $=${PQ}$（cm）`, e: `【考え方】P，Q は同じ $x$ 座標 $t$ をもつから，PQ の長さは $y$ 座標の差で求める。\nP は $\\ell$ 上の点だから P$(t,\\ ${m1.eq(1) ? '' : tx(m1)}t)$，Q は $m$ 上の点だから Q$(t,\\ ${polyTx([[m2.neg(), 't']], b2)})$\nP が A より左にあるとき，Q は P より上にあるから\nPQ $=(${polyTx([[m2.neg(), 't']], b2)})-${m1.eq(1) ? '' : tx(m1)}t=${PQ}$（cm）`, sp: 12, pts: 4, lv: 2 },
          { q: `点 P が点 A より左にあるとき，△OPQ の面積が ${S1.v} cm² になる $t$ の値を，すべて求めなさい。`,
            a: `$t=${A.rv.map(tx).sort((u, v) => Number(u) - Number(v)).join(',\\ ')}$`, e: `【考え方】△OPQ の底辺を PQ，高さを P の $x$ 座標 $t$ として面積の式をつくる。P が A より左にあるから，$t$ は A の $x$ 座標より小さい。\nA の $x$ 座標は，$${m1.eq(1) ? '' : tx(m1)}x=${polyTx([[m2.neg(), 'x']], b2)}$ を解いて $x=${xa}$ だから，$0<t<${xa}$\nPQ $=${PQ}$ だから，$\\frac{1}{2}t(${PQ})=${S1.v}$\n整理すると $${A.eq.replace(/x/g, 't')}$\n${solveLines(A).replace(/x/g, 't')}\nどちらも $0<t<${xa}$ をみたす。\nよって $t=${A.rv.map(tx).sort((u, v) => Number(u) - Number(v)).join(',\\ ')}$`, sp: 22, pts: 5, lv: 3 },
          { q: `△OPQ の面積が ${S2} cm² になる $t$ の値を，すべて求めなさい。`,
            a: `$t=${allTx.join(',\\ ')}$`, e: `【考え方】P が A より左にあるか右にあるかで，PQ の長さの表し方が変わるので，場合に分けて調べる。\nA の $x$ 座標は ${xa} だから，P が A より左（$0<t<${xa}$）か右（$t>${xa}$）かで分ける。\n[1] $0<t<${xa}$ のとき，$\\frac{1}{2}t\\times ${kTx}(${xa}-t)=${S2}$ より $${qtx(1, -xa, c2).replace(/x/g, 't')}=0$，${case1}\n[2] $t>${xa}$ のとき，P が Q より上にあるから PQ $=${pTx(pAdd(pm(k, 't'), pm(b2.neg(), '')))}$。$\\frac{1}{2}t\\times ${kTx}(t-${xa})=${S2}$ より $${B2.eq.replace(/x/g, 't')}$，${B2.sol.replace(/x/g, 't')}。$t>${xa}$ だから $t=${pickTx(B2, in2[0])}$。\nよって $t=${allTx.join(',\\ ')}$`, sp: 28, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- タイルの規則性（黒と白の差・場合分け） ----
     n 番目：白いタイルを縦 n 枚・横 (n+e) 枚または 2n 枚に並べ，そのまわりを黒いタイルで w 周囲む。
     白−黒 = ±D の 2 つの場合を調べる。半分ぐらいは，両方の場合に自然数の解がある D を選ぶ。 */
  T({ id: 'niji_x_ex_b_tile', kind: 'block', unit: 'niji', level: 4, sub: 'nyushi', name: '黒と白のタイルを並べた図形の規則性（枚数の差・場合分け）',
    kw: '入試 二次方程式 規則性 タイル 黒 白 n番目 枚数 差 場合分け 図',
    gen(r) {
      const CFG = [];
      [1, 2].forEach((w) => { [0, 1, 2, 3, 5].forEach((e) => CFG.push({ w, dbl: false, e })); CFG.push({ w, dbl: true, e: 0 }); });
      const colsOf = (c, n) => (c.dbl ? 2 * n : n + c.e);
      const white = (c, n) => n * colsOf(c, n), black = (c, n) => (n + 2 * c.w) * (colsOf(c, n) + 2 * c.w) - white(c, n);
      const hitsOf = (c, D) => { const p = [], m = []; for (let n = 1; n <= 400; n++) { const f = white(c, n) - black(c, n); if (f === D) p.push(n); if (f === -D) m.push(n); } return { p, m }; };
      const wantCross = r.chance(0.5);
      const o = tryUntil(() => {
        const c = r.pick(CFG), Ds = [];
        for (let D = 1; D <= 60; D++) { const h = hitsOf(c, D); const cross = h.p.length > 0 && h.m.length > 0; if (wantCross ? cross : h.p.length + h.m.length === 1) Ds.push(D); }
        return { c, D: r.pick(Ds) };
      }, (z) => z.D !== undefined, 2000);
      const { c, D } = o, kq = r.int(3, 5);
      /* 白 = fa n² + e n（2n のときは 2n²），黒 = bk1 n + bk0 */
      const bk1 = c.dbl ? 6 * c.w : 4 * c.w, bk0 = c.dbl ? 4 * c.w * c.w : 2 * c.w * c.e + 4 * c.w * c.w;
      const fa = c.dbl ? 2 : 1, fb = (c.dbl ? 0 : c.e) - bk1, fc = -bk0;
      for (let n = 1; n <= 30; n++) { chkEq(black(c, n), bk1 * n + bk0, 'tile black'); chkEq(white(c, n) - black(c, n), fa * n * n + fb * n + fc, 'tile f'); }
      const h = hitsOf(c, D), hits = h.p.concat(h.m).sort((u, v) => u - v);
      const nat = (Z) => (Z ? Z.ex.filter((X) => rIsRat(X) && ratOf(X).isInt && ratOf(X).v >= 1).map((X) => ratOf(X).v).sort((u, v) => u - v) : []);
      const P = solveQ(fa, fb, fc - D), Mq = solveQ(fa, fb, fc + D);
      must(nat(P).join() === h.p.join() && nat(Mq).join() === h.m.join(), 'tile cases');
      hits.forEach((n) => chkEq(Math.abs(white(c, n) - black(c, n)), D, 'tile hit'));
      const caseTx = (Z, cc) => {
        const [na, nb, nc] = norm(fa, fb, cc), eqN = `${qtx(na, nb, nc)}=0`.replace(/x/g, 'n');
        if (!Z) { const hh = F(-nb, 2 * na), rhs = hh.mul(hh).sub(F(nc, na)); must(rhs.n < 0, 'tile neg'); return `$${eqN}$，$(n${sg(hh.neg())})^{2}=${tx(rhs)}$ で右辺が負だから，解はない`; }
        const ns = nat(Z);
        return `$${eqN}$，${Z.sol.replace(/x/g, 'n')}。${ns.length ? `$n$ は自然数だから $n=${ns.join(',\\ ')}$` : '$n$ は自然数だから，適するものはない'}`;
      };
      const wTx = c.dbl ? '2n^{2}' : c.e === 0 ? 'n^{2}' : `n(n+${c.e})`;
      const bTx = pTx(lin(bk1, bk0)).replace(/x/g, 'n');
      const colTx = c.dbl ? `2n+${2 * c.w}` : `n+${c.e + 2 * c.w}`;
      const totTx = !c.dbl && c.e === 0 ? `(n+${2 * c.w})^{2}` : `(n+${2 * c.w})(${colTx})`;
      /* 図：1〜3 番目 */
      const objs = []; let ox = 0;
      const rowsMax = 3 + 2 * c.w;
      [1, 2, 3].forEach((n) => {
        const rows = n + 2 * c.w, cols = colsOf(c, n) + 2 * c.w;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const blk = i < c.w || j < c.w || i >= cols - c.w || j >= rows - c.w;
          objs.push(DK.poly([[ox + i, 1.2 + j], [ox + i + 1, 1.2 + j], [ox + i + 1, 2.2 + j], [ox + i, 2.2 + j]], [], blk ? 'dark' : 'none', { w: 0.9 }));
        }
        objs.push(DK.txt([ox + cols / 2, 0.3], `${n} 番目`, { sz: 12 }));
        ox += cols + 1.5;
      });
      const W0 = ox - 1.5, u = Math.max(8, Math.min(14, Math.floor(270 / W0)));
      const nTx = c.dbl ? '縦に $n$ 枚，横に $2n$ 枚' : c.e === 0 ? '縦にも横にも $n$ 枚' : `縦に $n$ 枚，横に $(n+${c.e})$ 枚`;
      return {
        instr: `右の図のように，同じ大きさの黒と白の正方形のタイルをすき間なく並べて，1 番目，2 番目，3 番目，…の図形をつくっていきます。$n$ 番目の図形は，白いタイルを${nTx}並べた長方形${!c.dbl && c.e === 0 ? '（正方形）' : ''}のまわりを，黒いタイルで ${c.w} 周囲んだものです。次の問いに答えなさい。`,
        fig: DK.fig(W0, rowsMax + 1.6, u, objs),
        items: [
          { q: `${kq} 番目の図形の黒いタイルと白いタイルは，それぞれ何枚ですか。`, a: `黒いタイル ${black(c, kq)} 枚，白いタイル ${white(c, kq)} 枚`, e: `【考え方】白いタイルは長方形に並び，黒いタイルは，全体の長方形から白いタイルの数をひいた数になる。\n${kq} 番目の白いタイルは，縦 ${kq} 枚，横 ${colsOf(c, kq)} 枚だから ${kq}×${colsOf(c, kq)}=${white(c, kq)}（枚）\n全体は，縦 ${kq + 2 * c.w} 枚，横 ${colsOf(c, kq) + 2 * c.w} 枚だから ${kq + 2 * c.w}×${colsOf(c, kq) + 2 * c.w}=${(kq + 2 * c.w) * (colsOf(c, kq) + 2 * c.w)}（枚）\n黒いタイルは ${(kq + 2 * c.w) * (colsOf(c, kq) + 2 * c.w)}−${white(c, kq)}=${black(c, kq)}（枚）`, sp: 10, pts: 4, lv: 2 },
          { q: '$n$ 番目の図形の黒いタイルと白いタイルの枚数を，それぞれ $n$ を使って表しなさい。', a: `白いタイル $${wTx}$ 枚，黒いタイル $${bTx}$ 枚`, e: `【考え方】白いタイルは（縦の枚数）×（横の枚数），黒いタイルは（全体の枚数）−（白いタイルの枚数）で表す。\n白いタイルは，${nTx}だから $${wTx}$（枚）\n全体は，縦 $(n+${2 * c.w})$ 枚，横 $(${colTx})$ 枚だから $${totTx}$（枚）\n黒いタイルは $${totTx}-${wTx}=${bTx}$（枚）`, sp: 16, pts: 5, lv: 3 },
          { q: `白いタイルと黒いタイルの枚数の差が ${D} 枚になるのは，何番目の図形ですか。すべて求めなさい。`,
            a: `${hits.map((n) => `${n} 番目`).join('，')}`, e: `【考え方】差が ${D} 枚になるのは，白が多い場合と黒が多い場合の 2 通りあるので，場合に分けて方程式をつくる。\n[1] 白が黒より ${D} 枚多いとき，$${wTx}-(${bTx})=${D}$ より ${caseTx(P, fc - D)}。\n[2] 黒が白より ${D} 枚多いとき，$(${bTx})-${wTx}=${D}$ より ${caseTx(Mq, fc + D)}。\nよって ${hits.map((n) => `${n} 番目`).join('，')}`, sp: 30, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 解の小数部分（平方根との融合） ---- */
  T({ id: 'niji_x_ex_b_frac', kind: 'block', unit: 'niji', level: 4, sub: 'nyushi', name: '二次方程式の解の整数部分・小数部分と式の値',
    kw: '入試 二次方程式 解 平方根 整数部分 小数部分 式の値 有理化 根号',
    gen(r) {
      const o = tryUntil(() => ({ p: r.int(-2, 5), m: r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20]) }), (z) => {
        const s = Math.floor(Math.sqrt(z.m)); return z.p !== 0 && s * s !== z.m && z.p + s >= 1;
      });
      const { p, m } = o, s = Math.floor(Math.sqrt(m)), b0 = -2 * p, c0 = p * p - m, ver = r.pick(['poly', 'inv']);
      const S = solveQ(1, b0, c0), sqm = sqTx(m);
      const A = rAdd(R(p), rq(1, m)), Bf = rAdd(rq(1, m), R(-s));
      zero(evQ(1, b0, c0, A), 'frac A');
      must(Math.abs(rVal(S.ex[0]) - rVal(A)) < 1e-9, 'frac big');
      must(rVal(Bf) > 0 && rVal(Bf) < 1 && Math.floor(rVal(A)) === p + s, 'frac part');
      zero(rSub(rAdd(Bf, R(p + s)), A), 'frac a=n+b');
      let q3, a3, e3;
      if (ver === 'poly') {
        const val = rAdd(rMul(Bf, Bf), rSc(Bf, 2 * s));
        must(rIsRat(val) && ratOf(val).eq(m - s * s), 'frac val');
        q3 = `$a$ の小数部分を $b$ とするとき，$b^{2}+${2 * s}b$ の値を求めなさい。`;
        a3 = `${m - s * s}`;
        e3 = `【考え方】小数部分 $b$ は，$a$ から整数部分 ${p + s} をひいた数。まず $b$ を求め，式を因数分解してから代入する。\n$b=a-${p + s}=${rTx(Bf)}$\n$b^{2}+${2 * s}b=b(b+${2 * s})$\n$=(${rTx(Bf)})(${rTx(Bf)}+${2 * s})=(${sqm}-${s})(${sqm}+${s})$\n$=${m}-${s * s}=${m - s * s}$`;
      } else {
        const inv = rSc(rAdd(rq(1, m), R(s)), F(1, m - s * s));
        const one = rMul(inv, Bf);
        must(rIsRat(one) && ratOf(one).eq(1), 'frac inv');
        q3 = `$a$ の小数部分を $b$ とするとき，$\\frac{1}{b}$ の値を求めなさい。答えは分母に根号をふくまない形で書きなさい。`;
        const [kq, sq2] = sqSimp(m), den = m - s * s, g = gcd(gcd(s, kq), den);
        const numTx = (u, v) => `${u}+${v === 1 ? '' : v}\\sqrt{${sq2}}`;
        const ansTx = den / g === 1 ? numTx(s / g, kq / g) : `\\frac{${numTx(s / g, kq / g)}}{${den / g}}`;
        zero(rSub(inv, rSc(rAdd(R(s / g), rq(kq / g, sq2)), F(g, den))), 'frac ansTx');
        a3 = `$${ansTx}$`;
        e3 = `【考え方】小数部分 $b$ は，$a$ から整数部分 ${p + s} をひいた数。$b$ を求めて $\\frac{1}{b}$ の分母を有理化する。\n$b=a-${p + s}=${rTx(Bf)}$\n$\\frac{1}{${rTx(Bf)}}=\\frac{${numTx(s, kq)}}{(${rTx(Bf)})(${numTx(s, kq)})}$\n$=${den === 1 ? numTx(s, kq) : `\\frac{${numTx(s, kq)}}{${den}}`}$${den === 1 || ansTx === `\\frac{${numTx(s, kq)}}{${den}}` ? '' : `\n約分して $${ansTx}$`}`;
      }
      return {
        instr: `二次方程式 $${S.eq}$ について，次の問いに答えなさい。`,
        items: [
          { q: 'この二次方程式を解きなさい。', a: `$${S.tex}$`, e: `【考え方】解の公式を使って解く（因数分解できるときは因数分解してもよい）。\n${solveLines(S)}`, sp: 12, pts: 4, lv: 2 },
          { q: '2 つの解のうち，大きい方を $a$ とします。$n<a<n+1$ となる整数 $n$ を求めなさい。', a: `$n=${p + s}$`, e: `【考え方】$\\sqrt{${m}}$ をはさむ，2 つの連続する整数の平方を見つける。\n大きい方の解は $a=${p}+${sqm}$${sqm === `\\sqrt{${m}}` ? '' : `\n$${sqm}=\\sqrt{${m}}$ だから $a=${p}+\\sqrt{${m}}$`}\n$${s * s}<${m}<${(s + 1) * (s + 1)}$ より $${s}<\\sqrt{${m}}<${s + 1}$\n各辺に ${p} をたして $${p + s}<${p}+\\sqrt{${m}}<${p + s + 1}$，つまり $${p + s}<a<${p + s + 1}$\nよって $n=${p + s}$`, sp: 14, pts: 5, lv: 3 },
          { q: q3, a: a3, e: e3, sp: 18, pts: 5, lv: 4 },
        ],
      };
    } });
})();
