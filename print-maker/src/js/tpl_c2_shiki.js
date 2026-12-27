/* ================================================================
   中2　式の計算
   ================================================================ */
'use strict';
const C2CALC = '次の計算をしなさい。';
const c2Vars = (r) => r.pick([['x', 'y'], ['a', 'b']]);
/* 項をまとめずにそのまま並べた TeX：[[3,'x'],[-2,'y'],[5,'x']] → 3x-2y+5x */
const c2Raw = (terms) => terms.map(([c, k], i) => { const f = F(c); return (f.n < 0 ? '-' : i ? '+' : '') + cCoefTx(f.abs(), k); }).join('');
const c2Sum = (terms) => terms.reduce((p, [c, k]) => pAdd(p, pm(c, k)), new Map());
/* 代入の式：-32x+10y に x=3，y=-1 → -32\times 3+10\times (-1) */
function c2SubTx(P, vals) {
  return pTerms(P).map(([k, c], i) => {
    const o = cMonoParse(k), fs = Object.keys(o).sort().map((v) => { const x = F(vals[v]); return o[v] > 1 ? `${x.n < 0 || x.d > 1 ? `(${tx(x)})` : tx(x)}^{${o[v]}}` : txp(x); }), ab = c.abs();
    const head = ab.eq(1) && fs.length ? '' : tx(ab) + (fs.length ? '\\times ' : '');
    return (c.n < 0 ? '-' : i ? '+' : '') + head + fs.join('\\times ');
  }).join('');
}

/* 解説用の小さな道具 */
const c2Mk = (k) => (k === '' ? '1' : pTx(pm(1, k)));                 /* 文字の部分だけの TeX */
const c2Cf = (P) => [...P.values()][0], c2Ky = (P) => [...P.keys()][0];  /* 単項式の係数・文字のキー */
const c2Join = (a, b) => (b.startsWith('-') ? a + b : a + '+' + b);     /* 2 つの式を符号に気をつけてつなぐ */
const c2Sm = (L) => L.map((c, i) => (i ? '+' + txp(F(c)) : tx(F(c)))).join('');   /* 係数のたし算 3+(-2) */
const c2MulE = (A, B) => { const R = pMul(A, B); return `係数は $${tx(c2Cf(A))}\\times ${txp(c2Cf(B))}=${tx(c2Cf(R))}$，文字は $${c2Mk(c2Ky(A))}\\times ${c2Mk(c2Ky(B))}=${c2Mk(c2Ky(R))}$`; };
/* P±Q のかっこをはずす解説（s=1 は＋，s=-1 は－） */
const c2PmE = (P, Q, s) => `【考え方】${s > 0 ? 'かっこをはずして，同類項をまとめる。' : 'かっこの前が − のときは，かっこの中の各項の符号を変えてはずし，同類項をまとめる。'}\n$(${pTx(P)})${s > 0 ? '+' : '-'}(${pTx(Q)})=${c2Join(pTx(P), pTx(pSc(Q, s)))}$\n同類項をまとめて $${pTx(pAdd(P, pSc(Q, s)))}$${s < 0 ? '\n【注意】$-(\\ )$ では，かっこの中のすべての項の符号を変える。' : ''}`;

/* ---- 項と次数 ---- */
T({ id: 'shiki_terms', unit: 'shiki', name: '多項式の項と次数', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, rep: 2, kw: '多項式 単項式 項 次数 何次式',
  gen(r) {
    const [u, v] = c2Vars(r);
    const pool = [u + '2' + v, u + v, u + '2', v + '2', u, v, u + '3', u + v + '2', u + '2' + v + '2'];
    const o = tryUntil(() => { const ks = r.sample(pool, r.int(2, 3)); if (r.chance(0.5)) ks.push(''); return ks.map((k) => [r.nz(-9, 9), k]); },
      (ts) => new Set(ts.map(([, k]) => cMonoDeg(k))).size >= 2);
    const ts = r.shuffle(o), deg = Math.max(...ts.map(([, k]) => cMonoDeg(k))), top = ts.find(([, k]) => cMonoDeg(k) === deg);
    return { q: `多項式 $${c2Raw(ts)}$ の項をすべて答えなさい。また，この多項式は何次式ですか。`,
      a: `項は ${ts.map((t) => `$${c2Raw([t])}$`).join('，')}。${deg} 次式`,
      e: `【考え方】多項式は単項式の和で，その 1 つ 1 つが項。多項式の次数は，各項の次数のうちもっとも大きいもの。\n項は ${ts.map((t) => `$${c2Raw([t])}$`).join('，')}\n各項の次数は ${ts.map(([, k]) => `${cMonoDeg(k)}`).join('，')}（数だけの項の次数は 0）\nもっとも大きいのは ${deg} だから，${deg} 次式` };
  } });

/* ---- 多項式の加法・減法 ---- */
T({ id: 'shiki_addsub', unit: 'shiki', name: '多項式の加法・減法', level: 1, instr: C2CALC, grid: 2, sp: 12, pts: 3, rep: 3, kw: '同類項 多項式 加法 減法 かっこをはずす',
  gen(r) {
    const [u, v] = c2Vars(r), kind = r.int(1, 4);
    if (kind === 1) {
      const o = tryUntil(() => [[r.nz(-9, 9), u], [r.nz(-9, 9), v], [r.nz(-9, 9), u], [r.nz(-9, 9), v]], (t) => t[0][0] + t[2][0] !== 0 && t[1][0] + t[3][0] !== 0);
      const ts = [o[0], o[1], o[2], o[3]]; if (r.chance(0.5)) [ts[1], ts[2]] = [ts[2], ts[1]];
      const cu = ts.filter(([, k]) => k === u).map((t) => t[0]), cv = ts.filter(([, k]) => k === v).map((t) => t[0]);
      return { q: `$${c2Raw(ts)}$`, a: `$${pTx(c2Sum(ts))}$`,
        e: `【考え方】文字の部分が同じ項（同類項）を集めて，係数どうしを計算する。\n$${u}$ の項どうし，$${v}$ の項どうしをまとめて\n$(${c2Sm(cu)})${u}+(${c2Sm(cv)})${v}=${pTx(c2Sum(ts))}$` };
    }
    if (kind === 4) {
      const o = tryUntil(() => ({ P: c2Sum([[r.nz(-5, 5), u + '2'], [r.nz(-9, 9), u], [r.nz(-9, 9), '']]), Q: c2Sum([[r.nz(-5, 5), u + '2'], [r.nz(-9, 9), u], [r.nz(-9, 9), '']]), s: r.pick([1, -1]) }),
        (z) => pAdd(z.P, pSc(z.Q, z.s)).size === 3);
      return { q: `$(${pTx(o.P)})${o.s > 0 ? '+' : '-'}(${pTx(o.Q)})$`, a: `$${pTx(pAdd(o.P, pSc(o.Q, o.s)))}$`, e: c2PmE(o.P, o.Q, o.s) };
    }
    const o = tryUntil(() => ({ P: c2Sum([[r.nz(-9, 9), u], [r.nz(-9, 9), v]]), Q: c2Sum([[r.nz(-9, 9), u], [r.nz(-9, 9), v]]) }), (z) => pAdd(z.P, pSc(z.Q, kind === 2 ? 1 : -1)).size === 2);
    return { q: `$(${pTx(o.P)})${kind === 2 ? '+' : '-'}(${pTx(o.Q)})$`, a: `$${pTx(pAdd(o.P, pSc(o.Q, kind === 2 ? 1 : -1)))}$`, e: c2PmE(o.P, o.Q, kind === 2 ? 1 : -1) };
  } });

/* ---- 単項式の乗法・除法 ---- */
T({ id: 'shiki_mono_mul', unit: 'shiki', name: '単項式の乗法・除法', level: 1, instr: C2CALC, grid: 2, sp: 12, pts: 3, rep: 3, kw: '単項式 乗法 除法 累乗 係数',
  gen(r) {
    const [u, v] = c2Vars(r), kind = r.int(1, 4);
    if (kind === 1) { const A = pm(r.nz(-6, 6), r.pick([u, u + '2', u + v])), B = pm(r.nz(-6, 6), r.pick([v, u, u + v])); return { q: `$${pTx(A)}\\times ${pPar(B)}$`, a: `$${pTx(pMul(A, B))}$`, e: `【考え方】単項式のかけ算は，係数どうし，文字どうしをかける。\n${c2MulE(A, B)}\nよって $${pTx(pMul(A, B))}$` }; }
    if (kind === 2) {
      const A = pm(r.pick([-3, -2, 2, 3, -5]), r.pick([u, u + v, u + '2'])), cA = c2Cf(A), kA = c2Mk(c2Ky(A)), kk = /[\^]|.{2}/.test(kA) ? `(${kA})` : kA;
      return { q: `$(${pTx(A)})^{2}$`, a: `$${pTx(pMul(A, A))}$`,
        e: `【考え方】単項式の累乗は，係数も文字も，それぞれ 2 乗する。\n$(${pTx(A)})^{2}=(${tx(cA)})^{2}\\times ${kk}^{2}$\n${kk !== kA ? `文字の部分は $${kk}^{2}=${c2Mk(c2Ky(pMul(A, A)))}$\n` : ''}$=${cA.n * cA.n}\\times ${c2Mk(c2Ky(pMul(A, A)))}=${pTx(pMul(A, A))}$${cA.n < 0 ? '\n【注意】係数の $(' + tx(cA) + ')^{2}$ は ' + cA.n * cA.n + ' で，符号は + になる。' : ''}` };
    }
    if (kind === 3) {
      const B = pm(r.nz(-6, 6), r.pick([u, u + v, v])), R = pm(r.nz(-6, 6), r.pick([u, v, u + v, u + '2', ''])), A = pMul(R, B);
      return { q: `$${pTx(A)}\\div ${pPar(B)}$`, a: `$${pTx(R)}$`,
        e: `【考え方】単項式のわり算は，係数どうし，文字どうしをわる（分数の形にして約分する）。\n$${pTx(A)}\\div ${pPar(B)}=\\frac{${pTx(A)}}{${pTx(B)}}$\n係数は $${tx(c2Cf(A))}\\div ${txp(c2Cf(B))}=${tx(c2Cf(R))}$，文字は $${c2Mk(c2Ky(A))}\\div ${c2Mk(c2Ky(B))}=${c2Mk(c2Ky(R))}$\nよって $${pTx(R)}$` };
    }
    const d = r.pick([2, 3, 4, 5]), n = r.pick([1, 2, 3].filter((x) => gcd(x, d) === 1)), A = pm(F(n, d), r.pick([u, u + '2'])), B = pm(d * r.nz(-3, 3), r.pick([u + v, v]));
    return { q: `$${pTx(A)}\\times ${pPar(B)}$`, a: `$${pTx(pMul(A, B))}$`, e: `【考え方】単項式のかけ算は，係数どうし，文字どうしをかける。分数の係数は約分する。\n${c2MulE(A, B)}\nよって $${pTx(pMul(A, B))}$` };
  } });

/* ---- 数と多項式の乗法・除法 ---- */
T({ id: 'shiki_num_mul', unit: 'shiki', name: '数×多項式・多項式÷数・かっこのある式', level: 2, instr: C2CALC, grid: 2, sp: 12, pts: 4, rep: 3, kw: '分配法則 多項式 数 かける わる かっこ',
  gen(r) {
    const [u, v] = c2Vars(r), kind = r.int(1, 3);
    const lin = () => c2Sum([[r.int(1, 7), u], [r.nz(-7, 7), v]]);
    if (kind === 1) { const k = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), P = r.chance(0.5) ? pAdd(lin(), pm(r.nz(-6, 6), '')) : lin(); return { q: `$${k}(${pTx(P)})$`, a: `$${pTx(pSc(P, k))}$`,
      e: `【考え方】分配法則を使って，かっこの中の各項に ${k} をかける。\n$${k}(${pTx(P)})=${pTerms(P).map(([key, c]) => `${txp(F(k))}\\times ${pPar(pm(c, key))}`).join('+')}$\n$=${pTx(pSc(P, k))}$${k < 0 ? '\n【注意】負の数をかけるので，かっこの中のすべての項の符号が変わる。' : ''}` }; }
    if (kind === 2) {
      const k = r.pick([2, 3, 4, -2, -3]), R = lin(), P = pSc(R, k), kd = k < 0 ? `(${k})` : `${k}`;
      return { q: `$(${pTx(P)})\\div ${kd}$`, a: `$${pTx(R)}$`,
        e: `【考え方】多項式を数でわるときは，各項をその数でわる。\n$(${pTx(P)})\\div ${kd}=${pTerms(P).map(([key, c]) => `${pPar(pm(c, key))}\\div ${kd}`).join('+')}$\n$=${pTx(R)}$${k < 0 ? '\n【注意】負の数でわるので，各項の符号が変わる。' : ''}` };
    }
    const o = tryUntil(() => ({ m: r.int(2, 5), n: r.nz(-5, 5), P: lin(), Q: lin() }), (z) => pAdd(pSc(z.P, z.m), pSc(z.Q, z.n)).size === 2 && Math.abs(z.n) !== 1);
    return { q: `$${o.m}(${pTx(o.P)})${o.n > 0 ? '+' : '-'}${Math.abs(o.n)}(${pTx(o.Q)})$`, a: `$${pTx(pAdd(pSc(o.P, o.m), pSc(o.Q, o.n)))}$`,
      e: `【考え方】分配法則でかっこをはずし，同類項をまとめる。\n$${o.m}(${pTx(o.P)})${o.n > 0 ? '+' : '-'}${Math.abs(o.n)}(${pTx(o.Q)})=${c2Join(pTx(pSc(o.P, o.m)), pTx(pSc(o.Q, o.n)))}$\n$=${pTx(pAdd(pSc(o.P, o.m), pSc(o.Q, o.n)))}$${o.n < 0 ? '\n【注意】$-' + Math.abs(o.n) + '(\\ )$ では，かっこの中のすべての項の符号が変わる。' : ''}` };
  } });

/* ---- 分数の形の式の計算 ---- */
T({ id: 'shiki_frac', unit: 'shiki', name: '分数の形の式の加減', level: 2, instr: C2CALC, grid: 2, sp: 16, pts: 4, rep: 2, kw: '分数 通分 多項式 加減 分子',
  gen(r) {
    const [u, v] = c2Vars(r);
    const o = tryUntil(() => {
      const [m, n] = r.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 4], [2, 4]]), P = c2Sum([[r.int(1, 6), u], [r.nz(-6, 6), v]]), Q = c2Sum([[r.int(1, 6), u], [r.nz(-6, 6), v]]), s = r.pick([1, -1]);
      return { m, n, P, Q, s, R: pAdd(pSc(P, F(1, m)), pSc(Q, F(s, n))) };
    }, (z) => z.R.size === 2 && [...z.R.values()].some((c) => c.d > 1));
    const { m, n, P, Q, s, R } = o;
    const L = lcm(m, n), pa = L / m, pb = L / n, N = pAdd(pSc(P, pa), pSc(Q, s * pb)), op = s > 0 ? '+' : '-';
    const g = [...N.values()].reduce((x, c) => gcd(x, Math.abs(c.n)), L), cf2 = (k, X) => (k === 1 ? `(${pTx(X)})` : `${k}(${pTx(X)})`);
    const fN = `\\frac{${pTx(N)}}{${L}}`, fR = pTxFrac(R);
    return { q: `$\\frac{${pTx(P)}}{${m}}${s > 0 ? '+' : '-'}\\frac{${pTx(Q)}}{${n}}$`, a: `$${pTxFrac(R)}$`,
      e: `【考え方】分母の ${m} と ${n} の最小公倍数 ${L} で通分し，分子を 1 つにまとめる。\n$\\frac{${cf2(pa, P)}}{${L}}${op}\\frac{${cf2(pb, Q)}}{${L}}=\\frac{${cf2(pa, P)}${op}${cf2(pb, Q)}}{${L}}$\n$=\\frac{${c2Join(pTx(pSc(P, pa)), pTx(pSc(Q, s * pb)))}}{${L}}=${fN}$${g > 1 ? `\n分子の係数と分母を ${g} でわって約分すると $${fR}$` : fN === fR ? '' : `\nよって $${fR}$`}${s < 0 ? '\n【注意】ひく分数の分子は，かっこをつけて各項の符号を変える。' : ''}` };
  } });

/* ---- 単項式の乗除の混じった計算 ---- */
T({ id: 'shiki_mono_mix', unit: 'shiki', name: '単項式の乗除の混じった計算', level: 2, instr: C2CALC, grid: 2, sp: 14, pts: 4, rep: 2, kw: '単項式 乗除 累乗 逆数 分数 係数',
  gen(r) {
    const [u, v] = c2Vars(r);
    const mono = () => { const ks = ['', u, v, u + v, u + '2', u + '2' + v, u + v + '2']; const sq = r.chance(0.3); const base = pm(r.nz(-4, 4), r.pick(ks.slice(1))); return sq ? { p: pMul(base, base), t: `(${pTx(base)})^{2}`, bt: pTx(base) } : { p: pm(r.nz(-9, 9), r.pick(ks)), t: null }; };
    const o = tryUntil(() => {
      const A = mono(), B = mono(), C = mono(), op = r.pick(['dm', 'md', 'dd']);
      let R;
      if (op === 'dm') R = pMul(pDivMono(A.p, B.p), C.p); else if (op === 'md') R = pDivMono(pMul(A.p, B.p), C.p); else R = pDivMono(pDivMono(A.p, B.p), C.p);
      return { A, B, C, op, R };
    }, (z) => { const [[k, c]] = [...z.R]; return z.R.size === 1 && k !== '' && Math.abs(c.n) <= 40 && c.d <= 3 && !z.A.t; }, 3000);
    const { A, B, C, op, R } = o, sh = (m, first) => m.t || (first ? pTx(m.p) : pPar(m.p));
    const ops = op === 'dm' ? ['\\div', '\\times'] : op === 'md' ? ['\\times', '\\div'] : ['\\div', '\\div'];
    const first = (m) => m.t || pTx(m.p), nxt = (m) => m.t || pPar(m.p);
    const numP = op === 'dm' ? pMul(A.p, C.p) : op === 'md' ? pMul(A.p, B.p) : A.p, denP = op === 'dm' ? B.p : op === 'md' ? C.p : pMul(B.p, C.p);
    const numT = op === 'dm' ? `${first(A)}\\times ${nxt(C)}` : op === 'md' ? `${first(A)}\\times ${nxt(B)}` : first(A), denT = op === 'dm' ? first(B) : op === 'md' ? first(C) : `${first(B)}\\times ${nxt(C)}`;
    const cn = c2Cf(numP), cd = c2Cf(denP), kn = c2Ky(numP), kd = c2Ky(denP), cR = c2Cf(R), kR = c2Ky(R);
    const sqL = [A, B, C].filter((m) => m.t).map((m) => `$${m.t}=${pTx(m.p)}$`);
    const cFr = `\\frac{${tx(cn)}}{${tx(cd)}}`, cTx = cd.eq(1) ? tx(cR) : cFr === tx(cR) ? cFr : `${cFr}=${tx(cR)}`, kTx = kd === '' ? c2Mk(kR) : `\\frac{${c2Mk(kn)}}{${c2Mk(kd)}}=${c2Mk(kR)}`;
    return { q: `$${sh(A, true)}${ops[0]} ${sh(B)}${ops[1]} ${sh(C)}$`, a: `$${pTx(R)}$`,
      e: `【考え方】わる式は分数の形（逆数をかける）にして，係数どうし，文字どうしを約分する。\n` + (sqL.length ? `まず 2 乗を計算して，${sqL.join('，')}\n` : '') + `$${sh(A, true)}${ops[0]} ${sh(B)}${ops[1]} ${sh(C)}=\\frac{${numT}}{${denT}}$\n係数は $${cTx}$，文字は $${kTx}$\nよって $${pTx(R)}$${op === 'dd' ? '\n【注意】$A\\div B\\div C$ は，$B\\times C$ でわることと同じ。$C$ をかけてしまわない。' : ''}` };
  } });

/* ---- 式の値 ---- */
T({ id: 'shiki_subst', unit: 'shiki', name: '式を簡単にしてから代入する（式の値）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '式の値 代入 簡単にする 工夫',
  gen(r) {
    const [u, v] = ['x', 'y'], vals = { x: r.pick([F(-3), F(-2), F(2), F(3), F(1, 2), F(-1, 3)]), y: r.pick([F(-2), F(-1), F(3), F(4), F(1, 3)]) };
    if (r.chance(0.5)) {
      const o = tryUntil(() => ({ m: r.int(2, 5), n: r.int(2, 5), P: c2Sum([[r.int(1, 5), u], [r.nz(-5, 5), v]]), Q: c2Sum([[r.int(1, 5), u], [r.nz(-5, 5), v]]) }), (z) => pSub(pSc(z.P, z.m), pSc(z.Q, z.n)).size === 2);
      const S = pSub(pSc(o.P, o.m), pSc(o.Q, o.n)), val = pEval(S, vals);
      return { q: `$x=${tx(vals.x)}$，$y=${tx(vals.y)}$ のとき，$${o.m}(${pTx(o.P)})-${o.n}(${pTx(o.Q)})$ の値を求めなさい。`, a: `$${tx(val)}$`,
        e: `【考え方】代入する前に式を簡単にすると，計算が楽になる。\n$${o.m}(${pTx(o.P)})-${o.n}(${pTx(o.Q)})=${c2Join(pTx(pSc(o.P, o.m)), pTx(pSc(o.Q, -o.n)))}=${pTx(S)}$\nこれに $x=${tx(vals.x)}$，$y=${tx(vals.y)}$ を代入して\n$${c2SubTx(S, vals)}=${tx(val)}$\n【注意】$-${o.n}(\\ )$ では，かっこの中の各項の符号を変える。` };
    }
    const B = pm(r.pick([2, 3, 4, -2, -3]), r.pick(['x', 'y', 'xy'])), R = pm(r.nz(-4, 4), r.pick(['xy', 'xy2', 'x2y'])), A = pMul(R, B), val = pEval(R, vals);
    return { q: `$x=${tx(vals.x)}$，$y=${tx(vals.y)}$ のとき，$${pTx(A)}\\div ${pPar(B)}$ の値を求めなさい。`, a: `$${tx(val)}$`,
      e: `【考え方】代入する前に式を簡単にすると，計算が楽になる。\n$${pTx(A)}\\div ${pPar(B)}=${pTx(R)}$\nこれに $x=${tx(vals.x)}$，$y=${tx(vals.y)}$ を代入して\n$${c2SubTx(R, vals)}=${tx(val)}$\n【注意】負の数や分数を代入するときは，かっこをつける。` };
  } });

/* ---- 等式の変形 ---- */
const C2_FORMULA = [
  { q: 'S=\\frac{1}{2}ah', v: 'h', a: 'h=\\frac{2S}{a}', f: '三角形の面積', e: '左辺と右辺を入れかえて $\\frac{1}{2}ah=S$\n両辺に 2 をかけて $ah=2S$\n両辺を $a$ でわって $h=\\frac{2S}{a}$' },
  { q: '\\ell=2(a+b)', v: 'a', a: 'a=\\frac{\\ell}{2}-b', f: '長方形のまわりの長さ', e: '左辺と右辺を入れかえて $2(a+b)=\\ell$\n両辺を 2 でわって $a+b=\\frac{\\ell}{2}$\n$b$ を移項して $a=\\frac{\\ell}{2}-b$' },
  { q: 'V=\\frac{1}{3}Sh', v: 'h', a: 'h=\\frac{3V}{S}', f: '角すいの体積', e: '左辺と右辺を入れかえて $\\frac{1}{3}Sh=V$\n両辺に 3 をかけて $Sh=3V$\n両辺を $S$ でわって $h=\\frac{3V}{S}$' },
  { q: 'm=\\frac{a+b}{2}', v: 'b', a: 'b=2m-a', f: '2 つの数の平均', e: '左辺と右辺を入れかえて $\\frac{a+b}{2}=m$\n両辺に 2 をかけて $a+b=2m$\n$a$ を移項して $b=2m-a$' },
  { q: 'S=\\frac{1}{2}(a+b)h', v: 'a', a: 'a=\\frac{2S}{h}-b', f: '台形の面積', e: '左辺と右辺を入れかえて $\\frac{1}{2}(a+b)h=S$\n両辺に 2 をかけて $(a+b)h=2S$\n両辺を $h$ でわって $a+b=\\frac{2S}{h}$\n$b$ を移項して $a=\\frac{2S}{h}-b$' },
  { q: 'V=abc', v: 'c', a: 'c=\\frac{V}{ab}', f: '直方体の体積', e: '左辺と右辺を入れかえて $abc=V$\n両辺を $ab$ でわって $c=\\frac{V}{ab}$' },
];
T({ id: 'shiki_transform', unit: 'shiki', name: '等式の変形（〜について解く）', level: 2, instr: '次の等式を，［　］の中の文字について解きなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '等式の変形 について解く 公式 移項',
  gen(r) {
    if (r.chance(0.55)) {
      const o = tryUntil(() => ({ a: r.int(1, 6), b: r.nz(-6, 6), c: r.nz(-12, 12), s: r.pick(['x', 'y']) }), (z) => Math.abs(z.a) !== Math.abs(z.b) && (z.s === 'y' ? Math.abs(z.b) : Math.abs(z.a)) > 1);
      const { a, b, c, s } = o, lhs = pTx(c2Sum([[a, 'x'], [b, 'y']]));
      const ans = s === 'y' ? `y=${polyTx([[F(-a, b), 'x']], F(c, b))}` : `x=${polyTx([[F(-b, a), 'y']], F(c, a))}`;
      const ct = s === 'y' ? b : a, co = s === 'y' ? a : b, ov = s === 'y' ? 'x' : 'y';
      return { q: `$${lhs}=${c}$　［$${s}$］`, a: `$${ans}$`,
        e: `【考え方】$${s}$ の項を左辺に残し，ほかの項を右辺に移項してから，両辺を $${s}$ の係数でわる。\n移項して $${pTx(pm(ct, s))}=${polyTx([[-co, ov]], c)}$\n両辺を ${ct < 0 ? `(${ct})` : ct} でわって $${ans}$${ct < 0 ? '\n【注意】負の数でわるので，右辺のすべての項の符号が変わる。' : ''}` };
    }
    const z = r.pick(C2_FORMULA);
    return { q: `$${z.q}$　［$${z.v}$］`, a: `$${z.a}$`, e: `【考え方】$${z.v}$ だけが左辺に残るように，等式の性質を使って変形する（${z.f}の公式）。\n${z.e}` };
  } });

/* ---- 文字式を使った説明 ---- */
function c2Reasons() {
  const out = [];
  [3, 5, 7].forEach((k) => {
    const h = (k - 1) / 2, terms = [], ts2 = [], strip = (L) => L.map((s) => `$${s.replace(/[()]/g, '')}$`).join('，');
    for (let i = 0; i < k; i++) { terms.push(i === 0 ? 'n' : `(n+${i})`); ts2.push(i - h === 0 ? 'n' : i - h < 0 ? `(n${i - h})` : `(n+${i - h})`); }
    out.push({ q: `連続する ${k} つの整数の和は ${k} の倍数になります。このことを，いちばん小さい整数を $n$ として説明しなさい。`, a: `連続する ${k} つの整数は $n$，$n+1$，${k === 3 ? '' : '…，'}$n+${k - 1}$ と表せる。その和は $${terms.join('+')}=${k}n+${(k * (k - 1)) / 2}=${k}(n+${h})$。$n+${h}$ は整数だから，$${k}(n+${h})$ は ${k} の倍数である。`,
      e: `【考え方】連続する ${k} つの整数を $n$ を使って表し，和を ${k}×（整数）の形にする。\n${k} つの整数は ${strip(terms)}\n和は $${terms.join('+')}=${k}n+${(k * (k - 1)) / 2}$\n${k} でくくって $${k}(n+${h})$\n$n+${h}$ は整数だから，和は ${k} の倍数になる。` });
    out.push({ q: `連続する ${k} つの整数の和は，まん中の数の ${k} 倍になります。このことを，まん中の整数を $n$ として説明しなさい。`, a: `連続する ${k} つの整数は，まん中の数を $n$ とすると $n-${h}$，${k === 3 ? '' : '…，'}$n$，${k === 3 ? '' : '…，'}$n+${h}$ と表せる。その和は $${ts2.join('+')}=${k}n$ だから，まん中の数の ${k} 倍である。`,
      e: `【考え方】まん中の整数を $n$ とすると，ほかの数は $n$ との差で表せる。和を $${k}n$ の形にする。\n${k} つの整数は ${strip(ts2)}\n$n$ 以外の部分は $-${h}$ から $+${h}$ までがたし合わさって 0 になり，和は $${k}n$\n$${k}n$ は，まん中の数 $n$ の ${k} 倍である。` });
  });
  out.push({ q: '2 けたの自然数と，その数の十の位の数と一の位の数を入れかえた数の和は 11 の倍数になります。このことを，十の位の数を $a$，一の位の数を $b$ として説明しなさい。', a: 'もとの数は $10a+b$，入れかえた数は $10b+a$ と表せる。その和は $(10a+b)+(10b+a)=11a+11b=11(a+b)$。$a+b$ は整数だから，$11(a+b)$ は 11 の倍数である。',
    e: '【考え方】もとの数を $10a+b$，入れかえた数を $10b+a$ と表し，和を 11×（整数）の形にする。\n和は $(10a+b)+(10b+a)=11a+11b$\n11 でくくって $11(a+b)$\n$a+b$ は整数だから，11 の倍数になる。' });
  out.push({ q: '2 けたの自然数から，その数の十の位の数と一の位の数を入れかえた数をひいた差は 9 の倍数になります。このことを，十の位の数を $a$，一の位の数を $b$ として説明しなさい。', a: 'もとの数は $10a+b$，入れかえた数は $10b+a$ と表せる。その差は $(10a+b)-(10b+a)=9a-9b=9(a-b)$。$a-b$ は整数だから，$9(a-b)$ は 9 の倍数である。',
    e: '【考え方】もとの数を $10a+b$，入れかえた数を $10b+a$ と表し，差を 9×（整数）の形にする。\n差は $(10a+b)-(10b+a)=9a-9b$\n9 でくくって $9(a-b)$\n$a-b$ は整数だから，9 の倍数になる。' });
  out.push({ q: '奇数と奇数の和は偶数になります。このことを，整数 $m$，$n$ を使って説明しなさい。', a: '2 つの奇数は $2m+1$，$2n+1$ と表せる。その和は $(2m+1)+(2n+1)=2m+2n+2=2(m+n+1)$。$m+n+1$ は整数だから，$2(m+n+1)$ は偶数である。',
    e: '【考え方】奇数は $2m+1$，$2n+1$ と表せる。和を 2×（整数）の形にすれば偶数である。\n和は $(2m+1)+(2n+1)=2m+2n+2$\n2 でくくって $2(m+n+1)$\n$m+n+1$ は整数だから，偶数になる。' });
  out.push({ q: '偶数と奇数の和は奇数になります。このことを，整数 $m$，$n$ を使って説明しなさい。', a: '偶数は $2m$，奇数は $2n+1$ と表せる。その和は $2m+(2n+1)=2m+2n+1=2(m+n)+1$。$m+n$ は整数だから，$2(m+n)+1$ は奇数である。',
    e: '【考え方】偶数は $2m$，奇数は $2n+1$ と表せる。和を 2×（整数）+1 の形にすれば奇数である。\n和は $2m+(2n+1)=2m+2n+1$\n2 でくくって $2(m+n)+1$\n$m+n$ は整数だから，奇数になる。' });
  out.push({ q: '連続する 2 つの奇数の和は 4 の倍数になります。このことを，整数 $n$ を使って説明しなさい。', a: '連続する 2 つの奇数は $2n+1$，$2n+3$ と表せる。その和は $(2n+1)+(2n+3)=4n+4=4(n+1)$。$n+1$ は整数だから，$4(n+1)$ は 4 の倍数である。',
    e: '【考え方】連続する 2 つの奇数は，$2n+1$ とそのつぎの奇数 $2n+3$ と表せる（奇数は 2 ずつ増える）。和を 4×（整数）の形にする。\n和は $(2n+1)+(2n+3)=4n+4$\n4 でくくって $4(n+1)$\n$n+1$ は整数だから，4 の倍数になる。' });
  out.push({ q: '連続する 3 つの偶数の和は 6 の倍数になります。このことを，整数 $n$ を使って説明しなさい。', a: '連続する 3 つの偶数は $2n$，$2n+2$，$2n+4$ と表せる。その和は $2n+(2n+2)+(2n+4)=6n+6=6(n+1)$。$n+1$ は整数だから，$6(n+1)$ は 6 の倍数である。',
    e: '【考え方】連続する 3 つの偶数は，$2n$ とそのつぎの偶数 $2n+2$，$2n+4$ と表せる（偶数は 2 ずつ増える）。和を 6×（整数）の形にする。\n和は $2n+(2n+2)+(2n+4)=6n+6$\n6 でくくって $6(n+1)$\n$n+1$ は整数だから，6 の倍数になる。' });
  return out;
}
const C2_REASONS = c2Reasons();
T({ id: 'shiki_explain', unit: 'shiki', name: '文字式を使った説明（整数の性質）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 6, kw: '説明 文字式 連続する整数 倍数 偶数 奇数 2けたの自然数 入れかえ',
  gen(r) { const z = r.pick(C2_REASONS); return { q: z.q, a: z.a, e: z.e }; } });

/* ---- 図形の量の変化を文字式で ---- */
T({ id: 'shiki_geom', unit: 'shiki', name: '図形の辺を変えたときの体積・面積（何倍か）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '文字式 円柱 円すい 体積 面積 何倍 半径 高さ',
  gen(r) {
    const k = r.pick([2, 3]), m = r.pick([2, 3, 4, 6].filter((x) => x !== k * k)), ratio = F(k * k, m), kind = r.pick(['cyl', 'cone', 'tri']);
    const rs = ratio.d === 1 ? `${ratio.n}` : `\\frac{${ratio.n}}{${ratio.d}}`;
    if (kind === 'tri') {
      const a2 = r.pick([2, 3, 4]), h2 = r.pick([2, 3, 4].filter((x) => x !== a2)), rt = F(a2, h2), rts = rt.d === 1 ? `${rt.n}` : `\\frac{${rt.n}}{${rt.d}}`;
      return { q: `底辺が $a$ cm，高さが $h$ cm の三角形 A があります。底辺を ${a2} 倍，高さを $\\frac{1}{${h2}}$ にした三角形 B の面積は，A の面積の何倍ですか。`,
        a: `$${rts}$ 倍`,
        e: `【考え方】A，B の面積を文字で表して，B の面積が A の面積の何倍かを式で調べる。\nA の面積は $\\frac{1}{2}ah$\nB は底辺が $${a2}a$ cm，高さが $\\frac{h}{${h2}}$ cm だから，面積は $\\frac{1}{2}\\times ${a2}a\\times \\frac{h}{${h2}}=\\frac{${a2}}{${h2}}\\times \\frac{1}{2}ah$\nよって $${rts}$ 倍${gcd(a2, h2) > 1 ? '（約分して）' : ''}` };
    }
    const nm2 = kind === 'cyl' ? '円柱' : '円すい', V = kind === 'cyl' ? '\\pi r^{2}h' : '\\frac{1}{3}\\pi r^{2}h';
    return { q: `底面の半径が $r$ cm，高さが $h$ cm の${nm2} A があります。半径を ${k} 倍，高さを $\\frac{1}{${m}}$ にした${nm2} B の体積は，A の体積の何倍ですか。`,
      a: `$${rs}$ 倍`,
      e: `【考え方】A，B の体積を文字で表して，B の体積が A の体積の何倍かを式で調べる。\nA の体積は $${V}$\nB は半径が $${k}r$ cm，高さが $\\frac{h}{${m}}$ cm だから，体積は $${kind === 'cyl' ? '' : '\\frac{1}{3}'}\\pi (${k}r)^{2}\\times \\frac{h}{${m}}=${kind === 'cyl' ? '' : '\\frac{1}{3}'}\\pi \\times ${k * k}r^{2}\\times \\frac{h}{${m}}=\\frac{${k * k}}{${m}}\\times ${V}$\nよって $${rs}$ 倍${gcd(k * k, m) > 1 ? '（約分して）' : ''}` };
  } });

/* ---- 入試：カレンダーの数 ---- */
T({ id: 'shiki_ex_calendar', kind: 'block', unit: 'shiki', name: 'カレンダーの 9 つの数（文字式の利用）', level: 4, kw: '入試 カレンダー 文字式 説明 和 9倍 正方形で囲む 規則',
  gen(r) {
    const days = r.pick([30, 31]), st = r.int(0, 6), cells = [], rowsN = Math.ceil((st + days) / 7), u = 1;
    for (let d = 1; d <= days; d++) { const i = st + d - 1; cells.push({ d, c: i % 7, w: Math.floor(i / 7) }); }
    const at = (c, w) => cells.find((z) => z.c === c && z.w === w);
    const centers = cells.filter((z) => z.c >= 1 && z.c <= 5 && at(z.c - 1, z.w - 1) && at(z.c + 1, z.w + 1));
    const [shown, used] = r.sample(centers, 2), n2 = used.d, S = 9 * n2;
    const Y = (w) => (rowsN - w) * u, objs = [];
    ['日', '月', '火', '水', '木', '金', '土'].forEach((s, c) => objs.push(DK.txt([c * u + 0.5, Y(-1) - 0.5], s, { sz: 13 })));
    for (let w = 0; w < rowsN; w++) for (let c = 0; c < 7; c++) objs.push(DK.poly([[c, Y(w) - u], [c + u, Y(w) - u], [c + u, Y(w)], [c, Y(w)]], [], 'none', { w: 0.8 }));
    cells.forEach((z) => objs.push(DK.txt([z.c + 0.5, Y(z.w) - 0.5], String(z.d), { sz: 13 })));
    objs.push(DK.poly([[shown.c - 1, Y(shown.w + 1) - u], [shown.c + 2, Y(shown.w + 1) - u], [shown.c + 2, Y(shown.w - 1)], [shown.c - 1, Y(shown.w - 1)]], [], 'none', { w: 2.6 }));
    return {
      instr: '右の図のように，あるカレンダーの 9 つの数を正方形で囲みます。囲んだ 9 つの数のうち，まん中の数を $n$ とします。次の問いに答えなさい。',
      fig: DK.fig(7, rowsN + 1, 30, objs),
      items: [
        { q: '囲んだ 9 つの数のうち，左上の数と右下の数を，それぞれ $n$ を使って表しなさい。', a: '左上は $n-8$，右下は $n+8$', e: '【考え方】カレンダーでは，右どなりの数は $+1$，1 週下の数は $+7$ である。\n左上は，まん中から左へ 1，上へ 1 動くから $n-1-7=n-8$\n右下は，右へ 1，下へ 1 動くから $n+1+7=n+8$', sp: 10, pts: 4 },
        { q: '囲んだ 9 つの数の和は，まん中の数の 9 倍になることを説明しなさい。', a: '9 つの数は $n-8$，$n-7$，$n-6$，$n-1$，$n$，$n+1$，$n+6$，$n+7$，$n+8$ と表せる。その和は $(n-8)+(n-7)+(n-6)+(n-1)+n+(n+1)+(n+6)+(n+7)+(n+8)=9n$ だから，まん中の数の 9 倍である。', e: '【考え方】9 つの数をすべて $n$ で表し，和を $9n$ の形にする。\n上の段は $n-8$，$n-7$，$n-6$，まん中の段は $n-1$，$n$，$n+1$，下の段は $n+6$，$n+7$，$n+8$\n$n$ 以外の部分は，$-8$ と $+8$，$-7$ と $+7$，… が打ち消し合って 0 になる。\nよって和は $9n$ で，まん中の数の 9 倍', sp: 24, pts: 6 },
        { q: `囲んだ 9 つの数の和が ${S} になるとき，まん中の数を求めなさい。`, a: `${n2}`, e: `【考え方】9 つの数の和は，まん中の数 $n$ の 9 倍だから $9n$ と表せる。\n$9n=${S}$\n両辺を 9 でわって $n=${n2}$`, sp: 10, pts: 4 },
        { q: '囲んだ 9 つの数のうち，4 すみの数の和は，まん中の数の何倍ですか。', a: '4 倍', e: '【考え方】4 すみの数を $n$ で表して，たす。\n左上は $n-8$，右上は $n-6$，左下は $n+6$，右下は $n+8$\n和は $(n-8)+(n-6)+(n+6)+(n+8)=4n$\nよって，まん中の数の 4 倍', sp: 12, pts: 4 },
      ],
    };
  } });

/* ---- 入試：陸上トラック ---- */
T({ id: 'shiki_ex_track', kind: 'block', unit: 'shiki', name: '陸上競技のトラック（文字式の利用）', level: 4, kw: '入試 トラック 半円 文字式 まわりの長さ 差 スタート位置 円周',
  gen(r) {
    const aw = r.pick([F(1), F(6, 5), F(5, 4), F(3, 2)]), R0 = 2.2, L0 = 5.2, W0 = 1.1, objs = [];
    const stadium = (rr) => DK.arcPts([L0, 0], rr, -90, 90, 30).concat(DK.arcPts([0, 0], rr, 90, 270, 30));
    objs.push(DK.poly(stadium(R0 + W0), [], 'none', { w: 1.6 }), DK.poly(stadium(R0), [], 'soft', { w: 1.6 }));
    objs.push(DK.seg([0, 0], [0, -R0], { dash: true, w: 1 }), DK.pt([0, 0], '', 'auto', { dot: true }), DK.dim([0, 0], [0, -R0], 'r m', -0.7));
    objs.push(DK.dim([0, R0 + W0], [L0, R0 + W0], 'ℓ m', -0.7), DK.dim([L0, -R0], [L0, -R0 - W0], '', -0.6), DK.txt([L0 - 0.95, -R0 - W0 / 2], 'a m', { sz: 14 }));
    const d2 = aw.mul(2), piTxs = (f) => (f.eq(1) ? '\\pi' : f.d === 1 ? `${f.n}\\pi` : `${decStr(f)}\\pi`);
    return {
      instr: '右の図は，陸上競技のトラックを模式的に表したもので，内側の線は，長さ $\\ell$ m の 2 本のまっすぐな線と，半径 $r$ m の 2 つの半円を組み合わせたものです。外側の線は，内側の線から $a$ m 外側にあります。次の問いに答えなさい。',
      fig: exFit(objs, [], 0.9, 280),
      items: [
        { q: '内側の線の長さを，$r$，$\\ell$ を使って表しなさい。', a: '$2\\ell+2\\pi r$（m）', e: '【考え方】内側の線を，まっすぐな部分と半円の部分に分けて考える。\nまっすぐな部分は，長さ $\\ell$ m が 2 本で $2\\ell$ m\n2 つの半円を合わせると半径 $r$ m の円になるから，円周は $2\\pi r$ m\nよって $2\\ell+2\\pi r$（m）', sp: 12, pts: 4 },
        { q: '外側の線の長さを，$r$，$\\ell$，$a$ を使って表しなさい。', a: '$2\\ell+2\\pi r+2\\pi a$（m）', e: '【考え方】内側と同じように，まっすぐな部分と半円の部分に分ける。外側の半円の半径は，内側より $a$ m 大きい。\nまっすぐな部分は $2\\ell$ m\n外側の半円の半径は $r+a$ だから，2 つの半円を合わせた円周は $2\\pi (r+a)=2\\pi r+2\\pi a$ m\nよって $2\\ell+2\\pi r+2\\pi a$（m）', sp: 12, pts: 4 },
        { q: '外側の線と内側の線の長さの差は，$r$ や $\\ell$ の値に関係なく決まります。その差を $a$ を使って表しなさい。', a: '$2\\pi a$（m）', e: '【考え方】外側の線の長さから内側の線の長さをひいて，同類項をまとめる。\n外側は $2\\ell+2\\pi r+2\\pi a$，内側は $2\\ell+2\\pi r$ だから\n$(2\\ell+2\\pi r+2\\pi a)-(2\\ell+2\\pi r)=2\\pi a$\n$\\ell$ や $r$ の項は消えるので，差は $2\\pi a$ m で，$r$ や $\\ell$ に関係しない。', sp: 14, pts: 5 },
        { q: `外側の線にそって 1 周走る人と，内側の線にそって 1 周走る人が同じ距離を走るようにするには，$a=${decStr(aw)}$ のとき，外側の人のスタートの位置を何 m 前にすればよいですか。π を使って答えなさい。`, a: `$${piTxs(d2)}$ m 前`, e: `【考え方】外側の線は内側より $2\\pi a$ m 長いから，外側の人はその長さだけ前からスタートすればよい。\n$2\\pi a$ に $a=${decStr(aw)}$ を代入して\n$2\\pi \\times ${decStr(aw)}=${piTxs(d2)}$\nよって $${piTxs(d2)}$ m 前`, sp: 12, pts: 4 },
      ],
    };
  } });

/* ---- 入試：直方体の表面積と等式の変形 ---- */
T({ id: 'shiki_ex_surface', kind: 'block', unit: 'shiki', name: '直方体の表面積と等式の変形', level: 4, kw: '入試 等式の変形 表面積 直方体 文字式 について解く 高さ',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(2, 8), b: r.int(2, 8), c: r.int(2, 9) }), (z) => z.a !== z.b);
    const { a, b, c } = o, S = 2 * (a * b + b * c + c * a);
    return {
      instr: '縦 $a$ cm，横 $b$ cm，高さ $c$ cm の直方体の表面積を $S$ cm² とします。次の問いに答えなさい。',
      fig: { t: 'cuboid', p: { a: 6, b: 4, c: 3, la: 'b cm', lb: 'a cm', lc: 'c cm' } },
      items: [
        { q: '$S$ を $a$，$b$，$c$ を使って表しなさい。', a: '$S=2ab+2bc+2ca$', e: '【考え方】直方体の表面は，3 種類の長方形が 2 つずつ（向かい合う面は同じ大きさ）。\n縦×横 が $ab$，横×高さ が $bc$，高さ×縦 が $ca$（cm²）\nそれぞれ 2 つずつだから $S=2ab+2bc+2ca$', sp: 12, pts: 4 },
        { q: '(1) の等式を，$c$ について解きなさい。', a: '$c=\\frac{S-2ab}{2(a+b)}$', e: '【考え方】$c$ をふくむ項を左辺に残し，ほかの項を移項して，$c$ でくくってから両辺をわる。\n$S=2ab+2bc+2ca$ の左辺と右辺を入れかえて $2ab+2bc+2ca=S$\n$2ab$ を移項して $2bc+2ca=S-2ab$\n$c$ でくくって $2c(a+b)=S-2ab$\n両辺を $2(a+b)$ でわって $c=\\frac{S-2ab}{2(a+b)}$', sp: 16, pts: 6 },
        { q: `縦が ${a} cm，横が ${b} cm で，表面積が ${S} cm² の直方体の高さを求めなさい。`, a: `${c} cm`, e: `【考え方】$c=\\frac{S-2ab}{2(a+b)}$ に $S=${S}$，$a=${a}$，$b=${b}$ を代入する。\n$c=\\frac{${S}-2\\times ${a}\\times ${b}}{2\\times (${a}+${b})}$\n$=\\frac{${S - 2 * a * b}}{${2 * (a + b)}}=${c}$\nよって ${c} cm`, sp: 14, pts: 5 },
      ],
    };
  } });

/* ---- 入試：3 けたの数の性質 ---- */
T({ id: 'shiki_ex_digits', kind: 'block', unit: 'shiki', name: '3 けたの自然数の性質（11 の倍数の説明）', level: 4, kw: '入試 3けた 自然数 11の倍数 説明 位 文字式 個数',
  gen(r) {
    const b0 = r.int(3, 9), list = []; for (let a = 1; a <= 9; a++) { const c = b0 - a; if (c >= 0 && c <= 9) list.push(100 * a + 10 * b0 + c); }
    return {
      instr: '百の位の数と一の位の数の和が，十の位の数に等しい 3 けたの自然数（たとえば 473，990 など）について考えます。百の位の数を $a$，一の位の数を $c$ とします。次の問いに答えなさい。',
      items: [
        { q: 'この 3 けたの自然数を，$a$，$c$ を使って表しなさい。', a: '$110a+11c$', e: '【考え方】百の位が $a$，十の位が $a+c$（百の位と一の位の和），一の位が $c$ の数は，$100\\times a+10\\times (a+c)+c$ と表せる。\n$100a+10(a+c)+c=100a+10a+10c+c$\n$=110a+11c$', sp: 12, pts: 4 },
        { q: 'このような 3 けたの自然数は，すべて 11 の倍数になります。そのわけを説明しなさい。', a: '$110a+11c=11(10a+c)$。$10a+c$ は整数だから，$11(10a+c)$ は 11 の倍数である。', e: '【考え方】この数は $110a+11c$ と表せる。11 でくくって 11×（整数）の形にする。\n$110a+11c=11\\times 10a+11c=11(10a+c)$\n$a$，$c$ は整数だから，$10a+c$ も整数。よって 11 の倍数になる。', sp: 18, pts: 6 },
        { q: `このような 3 けたの自然数のうち，十の位の数が ${b0} であるものは全部で何個ありますか。`, a: `${list.length} 個`, e: `【考え方】十の位が ${b0} だから $a+c=${b0}$。これを成り立たせる $a$（1〜9），$c$（0〜9）の組を数える。\n$a$ を小さい方から順に調べて，$c=${b0}-a$ が 0 以上 9 以下になる組をさがす。\n$(a,c)=${list.map((n) => `(${Math.floor(n / 100)},${n % 10})`).join('，')}$\nできる数は ${list.join('，')} の ${list.length} 個`, sp: 12, pts: 5 },
      ],
    };
  } });

