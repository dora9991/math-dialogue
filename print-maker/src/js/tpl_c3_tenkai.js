/* ================================================================
   中3　式の展開と因数分解
   ================================================================ */
'use strict';
const C3CALC = '次の計算をしなさい。', C3EXP = '次の式を展開しなさい。', C3FAC = '次の式を因数分解しなさい。';
const cP = (p) => `(${pTx(p)})`;
/* x+a の形（a は整数・分数） */
const cLin = (a, v, b) => pAdd(pm(a, v || 'x'), pm(b, ''));
/* 解説用：多項式の項のリスト，項を + でつないだ TeX，負の数にかっこ，符号つきの数，2 乗（かっこは必要なときだけ） */
const tkTerms = (P) => pTerms(P).map(([k, c]) => pm(c, k));
const tkSum = (ps) => ps.map((p, i) => { const s = pTx(p); return i === 0 || s[0] === '-' ? s : '+' + s; }).join('');
const tkLn = (parts, per) => { const out = []; for (let i = 0; i < parts.length; i += per) out.push(`$${i === 0 ? '=' : ''}${parts.slice(i, i + per).map((s, k) => (i + k === 0 || s[0] === '-' ? s : '+' + s)).join('')}$`); return out.join('\n'); };
const tkPn =(n) => (n < 0 ? `(${n})` : `${n}`);
const tkSn = (n) => (n < 0 ? `-${-n}` : `+${n}`);
const tkSq = (p) => { const s = pTx(p); return /^[a-z]$|^\d+$/.test(s) ? `${s}^{2}` : `(${s})^{2}`; };

/* ---- 単項式と多項式の乗除 ---- */
T({ id: 'tenkai_mono_poly', unit: 'tenkai', name: '単項式と多項式の乗法・除法', level: 1, instr: C3CALC, grid: 2, sp: 12, pts: 3, rep: 3, kw: '展開 分配法則 単項式 多項式 乗法 除法',
  gen(r) {
    const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), kind = r.int(1, 3);
    if (kind === 1) { const M = pm(r.nz(-5, 5), r.pick([u, u + v, v])), P = pAdd(pm(r.int(1, 6), u), pm(r.nz(-6, 6), v)); return { q: `$${pTx(M)}${cP(P)}$`, a: `$${pTx(pMul(M, P))}$`, e: `【考え方】分配法則を使って，単項式を多項式の各項にかける。\n${tkLn(tkTerms(P).map((t) => `${pPar(M)}\\times ${pPar(t)}`), 2)}\n$=${pTx(pMul(M, P))}$` }; }
    if (kind === 2) { const M = pm(r.nz(-4, 4), u), P = pSum(pm(r.int(1, 5), u), pm(r.nz(-5, 5), v), pm(r.nz(-6, 6), '')); return { q: `$${pTx(M)}${cP(P)}$`, a: `$${pTx(pMul(M, P))}$`, e: `【考え方】分配法則を使って，単項式を多項式の各項にかける。\n${tkLn(tkTerms(P).map((t) => `${pPar(M)}\\times ${pPar(t)}`), 2)}\n$=${pTx(pMul(M, P))}$` }; }
    const D = pm(r.pick([2, 3, 4, -2, -3]), r.pick([u, u + v])), R = tryUntil(() => pAdd(pm(r.int(1, 5), r.pick([u, v, u + v])), pm(r.nz(-5, 5), r.pick([v, u + '2', '']))), (p) => p.size === 2), A = pMul(R, D);
    return { q: `$${cP(A)}\\div ${pPar(D)}$`, a: `$${pTx(R)}$`, e: `【考え方】多項式を単項式でわるときは，多項式の各項を単項式でわる。\n${tkLn(tkTerms(A).map((t) => `${pPar(t)}\\div ${pPar(D)}`), 1)}\n$=${pTx(R)}$` };
  } });

/* ---- 多項式と多項式の乗法 ---- */
T({ id: 'tenkai_poly_poly', unit: 'tenkai', name: '多項式と多項式の乗法（展開）', level: 1, instr: C3EXP, grid: 2, sp: 12, pts: 3, rep: 3, kw: '展開 多項式 乗法 分配法則',
  gen(r) {
    const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), two = r.chance(0.5);
    const P = two ? pAdd(pm(r.int(1, 4), u), pm(r.nz(-5, 5), v)) : cLin(r.int(1, 4), u, r.nz(-7, 7)), Q = two ? pAdd(pm(r.int(1, 4), u), pm(r.nz(-5, 5), v)) : cLin(r.int(1, 3), u, r.nz(-7, 7));
    const prods = [], R = pMul(P, Q); tkTerms(P).forEach((s) => tkTerms(Q).forEach((t) => prods.push(pMul(s, t))));
    return { q: `$${cP(P)}${cP(Q)}$`, a: `$${pTx(pMul(P, Q))}$`, e: `【考え方】分配法則で，一方のかっこの各項を，もう一方のかっこの各項にかけ，同類項をまとめる。\n${tkLn(prods.map((p) => pTx(p)), 2)}${prods.length === R.size ? '' : `\n同類項をまとめて $${pTx(R)}$`}` };
  } });

/* ---- 乗法公式 ---- */
T({ id: 'tenkai_formula', unit: 'tenkai', name: '乗法公式を使った展開', level: 1, instr: C3EXP, grid: 2, sp: 12, pts: 3, rep: 3, kw: '乗法公式 展開 和の平方 差の平方 和と差の積 (x+a)(x+b)',
  gen(r) {
    const kind = r.int(1, 5), v = r.pick(['x', 'a']), fa = v === 'a' ? 'p' : 'a', fb = v === 'a' ? 'q' : 'b';   /* 公式の文字は，問題の文字 a とぶつからないようにする */
    if (kind === 1) { const a = r.nz(-9, 9), b = r.nz(-9, 9), P = cLin(1, v, a), Q = cLin(1, v, b); return { q: `$${cP(P)}${cP(Q)}$`, a: `$${pTx(pMul(P, Q))}$`, e: `【考え方】乗法公式 $(x+${fa})(x+${fb})=x^{2}+(${fa}+${fb})x+${fa}${fb}$ を使う。\n${tkLn([`${v}^{2}`, `(${a}+${tkPn(b)})${v}`, `${tkPn(a)}\\times ${tkPn(b)}`], 2)}\n$=${pTx(pMul(P, Q))}$` }; }
    if (kind === 2) { const a = r.nz(-9, 9), P = cLin(1, v, a); return { q: `$${cP(P)}^{2}$`, a: `$${pTx(pMul(P, P))}$`, e: `【考え方】乗法公式 $(x+${fa})^{2}=x^{2}+2${fa}x+${fa}^{2}$ を使う（$${fa}$ が負の数でも同じ）。\n${tkLn([`${v}^{2}`, `2\\times ${tkPn(a)}\\times ${v}`, `${tkPn(a)}^{2}`], 2)}\n$=${pTx(pMul(P, P))}$` }; }
    if (kind === 3) { const a = r.int(1, 9), P = cLin(1, v, a), Q = cLin(1, v, -a); return { q: `$${cP(P)}${cP(Q)}$`, a: `$${pTx(pMul(P, Q))}$`, e: `【考え方】乗法公式 $(x+${fa})(x-${fa})=x^{2}-${fa}^{2}$ を使う。\n$${cP(P)}${cP(Q)}=${v}^{2}-${a}^{2}$\n$=${pTx(pMul(P, Q))}$` }; }
    if (kind === 4) { const k = r.int(2, 4), a = tryUntil(() => r.nz(-5, 5), (x) => gcd(x, k) === 1), A = pm(k, v), B = pm(a, r.chance(0.5) ? (v === 'x' ? 'y' : 'b') : ''), P = pAdd(A, B); return { q: `$${cP(P)}^{2}$`, a: `$${pTx(pMul(P, P))}$`, e: `【考え方】乗法公式 $(A+B)^{2}=A^{2}+2AB+B^{2}$ を使う。ここでは $A=${pTx(A)}$，$B=${pTx(B)}$。\n${tkLn([`(${pTx(A)})^{2}`, `2\\times (${pTx(A)})\\times (${pTx(B)})`, `(${pTx(B)})^{2}`], 2)}\n$=${pTx(pMul(P, P))}$` }; }
    const h = r.pick([F(1, 2), F(1, 3), F(3, 2)]), s = r.sign(), c = h.mul(s), P = pAdd(pm(1, v), pm(c, '')); return { q: `$${cP(P)}^{2}$`, a: `$${pTx(pMul(P, P))}$`, e: `【考え方】乗法公式 $(x+${fa})^{2}=x^{2}+2${fa}x+${fa}^{2}$ を使う（$${fa}$ は分数）。\n${tkLn([`${v}^{2}`, `2\\times (${tx(c)})\\times ${v}`, `(${tx(c)})^{2}`], 2)}\n$=${pTx(pMul(P, P))}$` };
  } });

/* ---- 共通因数 ---- */
T({ id: 'tenkai_common', unit: 'tenkai', name: '共通因数をくくり出す', level: 1, instr: C3FAC, grid: 2, sp: 10, pts: 3, rep: 2, kw: '因数分解 共通因数 くくる',
  gen(r) {
    const [u, v] = r.pick([['x', 'y'], ['a', 'b']]);
    const o = tryUntil(() => { const g = r.pick([2, 3, 4, 5, 6]), m = r.pick([u, u + v, '', v]), P = r.chance(0.5) ? pAdd(pm(r.int(1, 5), u), pm(r.nz(-5, 5), v)) : pSum(pm(r.int(1, 4), u), pm(r.nz(-4, 4), v), pm(r.nz(-5, 5), '')); return { G: pm(g, m), P }; },
      (z) => [...z.P.values()].map((c) => Math.abs(c.n)).reduce((a, b) => gcd(a, b)) === 1);
    const { G, P } = o, A = pMul(G, P);
    return { q: `$${pTx(A)}$`, a: `$${pTx(G)}${cP(P)}$`, e: `【考え方】すべての項に共通な因数を，かっこの外にくくり出す。\n共通因数は $${pTx(G)}$\n${tkLn(tkTerms(P).map((t) => `${pTx(G)}\\times ${pPar(t)}`), 2)}\n$=${pTx(G)}${cP(P)}$` };
  } });

/* ---- 因数分解（公式） ---- */
T({ id: 'tenkai_factor', unit: 'tenkai', name: '因数分解（公式を使う）', level: 2, instr: C3FAC, grid: 2, sp: 12, pts: 4, rep: 3, kw: '因数分解 公式 和と積 平方 和と差 x^2+px+q',
  gen(r) {
    const kind = r.int(1, 4), v = r.pick(['x', 'a']), fa = v === 'a' ? 'p' : 'a', fb = v === 'a' ? 'q' : 'b';   /* 公式の文字は，問題の文字 a とぶつからないようにする */
    if (kind === 1) { const o = tryUntil(() => [r.nz(-9, 9), r.nz(-9, 9)], ([a, b]) => a !== b && a + b !== 0); const [a, b] = o, hi = Math.max(a, b), lo = Math.min(a, b); return { q: `$${pTx(pMul(cLin(1, v, a), cLin(1, v, b)))}$`, a: `$${cP(cLin(1, v, Math.max(a, b)))}${cP(cLin(1, v, Math.min(a, b)))}$`, e: `【考え方】$x^{2}+(${fa}+${fb})x+${fa}${fb}=(x+${fa})(x+${fb})$ を使う。積が $${a * b}$，和が $${a + b}$ になる 2 数 $${fa}$，$${fb}$ をさがす。\n積が $${a * b}$ になる 2 数のうち，和が $${a + b}$ になるのは $${hi}$ と $${lo}$\nよって $${cP(cLin(1, v, hi))}${cP(cLin(1, v, lo))}$` }; }
    if (kind === 2) { const a = r.nz(-9, 9), P = cLin(1, v, a); return { q: `$${pTx(pMul(P, P))}$`, a: `$${cP(P)}^{2}$`, e: `【考え方】$x^{2}+2${fa}x+${fa}^{2}=(x+${fa})^{2}$ の形になっていないかを調べる。\n定数項 $${a * a}$ は $${tkPn(a)}^{2}$ で，$${v}$ の係数は $2\\times ${tkPn(a)}=${2 * a}$ だから，平方の形である。\nよって $${cP(P)}^{2}$` }; }
    const w2 = v === 'x' ? 'y' : 'b';
    if (kind === 3) { const k = r.int(1, 3), a = tryUntil(() => r.int(1, 9), (x) => gcd(x, k) === 1), w = r.chance(0.4) ? w2 : ''; const P = pAdd(pm(k, v), pm(a, w)), Q = pAdd(pm(k, v), pm(-a, w)); return { q: `$${pTx(pMul(P, Q))}$`, a: `$${cP(P)}${cP(Q)}$`, e: `【考え方】$A^{2}-B^{2}=(A+B)(A-B)$ を使う。\n$${pTx(pMul(P, Q))}=${tkSq(pm(k, v))}-${tkSq(pm(a, w))}$\n$=${cP(P)}${cP(Q)}$` }; }
    const k = r.int(2, 3), a = tryUntil(() => r.nz(-5, 5), (x) => gcd(x, k) === 1), P = pAdd(pm(k, v), pm(a, w2)); return { q: `$${pTx(pMul(P, P))}$`, a: `$${cP(P)}^{2}$`, e: `【考え方】$A^{2}+2AB+B^{2}=(A+B)^{2}$ の形になっていないかを調べる。\n$${k * k}${v}^{2}=(${k}${v})^{2}$，${a === 1 ? `$${w2}^{2}$ は ${w2} の 2 乗` : `$${pTx(pm(a * a, w2 + '2'))}=(${pTx(pm(a, w2))})^{2}$`} で，$${pTx(pMul(pMul(pm(2, ''), pm(k, v)), pm(a, w2)))}$ は $2\\times ${k}${v}\\times ${a === 1 ? w2 : `(${pTx(pm(a, w2))})`}$ に等しいから，平方の形である。\nよって $${cP(P)}^{2}$` };
  } });

/* ---- 展開を使った式の計算 ---- */
T({ id: 'tenkai_mixed', unit: 'tenkai', name: '乗法公式を使った式の計算', level: 2, instr: C3CALC, grid: 2, sp: 16, pts: 4, rep: 2, kw: '展開 乗法公式 式の計算 同類項 まとめる',
  gen(r) {
    const o = tryUntil(() => {
      const kind = r.int(1, 3), a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), k = r.pick([1, 2, 3]);
      if (kind === 1) { const A = cLin(1, 'x', a), B1 = cLin(1, 'x', b), B2 = cLin(1, 'x', -b); return { q: `${cP(A)}^{2}-${cP(B1)}${cP(B2)}`, R: pSub(pMul(A, A), pMul(B1, B2)), k: 1, L1: `${cP(A)}^{2}`, E1: pMul(A, A), L2: `${cP(B1)}${cP(B2)}`, E2: pMul(B1, B2) }; }
      if (kind === 2) { if (a === b) return null; const A1 = cLin(1, 'x', a), A2 = cLin(1, 'x', b), B = cLin(1, 'x', c); return { q: `${k === 1 ? '' : k}${cP(A1)}${cP(A2)}-${cP(B)}^{2}`, R: pSub(pSc(pMul(A1, A2), k), pMul(B, B)), k, L1: `${cP(A1)}${cP(A2)}`, E1: pMul(A1, A2), L2: `${cP(B)}^{2}`, E2: pMul(B, B) }; }
      const P = pAdd(pm(1, 'a'), pm(-r.int(1, 4), 'b')), M = pm(1, 'a'), Q = pAdd(pm(1, 'a'), pm(r.nz(-4, 4), 'b')); return { q: `${cP(P)}^{2}-a${cP(Q)}`, R: pSub(pMul(P, P), pMul(M, Q)), k: 1, L1: `${cP(P)}^{2}`, E1: pMul(P, P), L2: `a${cP(Q)}`, E2: pMul(M, Q) };
    }, (z) => z && z.R.size >= 1 && z.R.size <= 3);
    return { q: `$${o.q}$`, a: `$${pTx(o.R)}$`, e: `【考え方】乗法公式や分配法則で，それぞれを展開してから，同類項をまとめる。\n$${o.L1}=${pTx(o.E1)}$\n$${o.L2}=${pTx(o.E2)}$\n$=${o.k === 1 ? '' : o.k}(${pTx(o.E1)})-(${pTx(o.E2)})$\n$=${pTx(o.R)}$` };
  } });

/* ---- 共通因数をくくってから公式 ---- */
T({ id: 'tenkai_factor2', unit: 'tenkai', name: 'いろいろな因数分解（共通因数→公式）', level: 2, instr: C3FAC, grid: 2, sp: 14, pts: 4, rep: 2, kw: '因数分解 共通因数 公式 くくる 完全に',
  gen(r) {
    const kind = r.int(1, 3), g = r.pick([2, 3, 4, 5]);
    if (kind === 1) { const a = r.int(1, 6), P = cLin(1, 'x', a), Q = cLin(1, 'x', -a); return { q: `$${pTx(pSc(pMul(P, Q), g))}$`, a: `$${g}${cP(P)}${cP(Q)}$`, e: `【考え方】まず共通因数 ${g} をくくり出し，かっこの中に $A^{2}-B^{2}=(A+B)(A-B)$ を使う。\n$${pTx(pSc(pMul(P, Q), g))}=${g}(${pTx(pMul(P, Q))})$\n$=${g}${cP(P)}${cP(Q)}$` }; }
    if (kind === 2) { const o = tryUntil(() => [r.nz(-6, 6), r.nz(-6, 6)], ([a, b]) => a !== b && a + b !== 0); const P = cLin(1, 'x', Math.max(...o)), Q = cLin(1, 'x', Math.min(...o)), G = pm(1, r.pick(['a', 'y'])), pa = Math.max(...o), pb = Math.min(...o); return { q: `$${pTx(pMul(G, pMul(P, Q)))}$`, a: `$${pTx(G)}${cP(P)}${cP(Q)}$`, e: `【考え方】まず共通因数 $${pTx(G)}$ をくくり出し，かっこの中を $x^{2}+(a+b)x+ab=(x+a)(x+b)$ を使って因数分解する。\n$${pTx(pMul(G, pMul(P, Q)))}=${pTx(G)}(${pTx(pMul(P, Q))})$\nかっこの中は，積が $${pa * pb}$，和が $${pa + pb}$ になる 2 数が $${pa}$ と $${pb}$ だから\n$=${pTx(G)}${cP(P)}${cP(Q)}$` }; }
    const a = r.nz(-5, 5), P = cLin(1, 'x', a); return { q: `$${pTx(pSc(pMul(P, P), g))}$`, a: `$${g}${cP(P)}^{2}$`, e: `【考え方】まず共通因数 ${g} をくくり出し，かっこの中が $(x+a)^{2}$ の形になるかを見る。\n$${pTx(pSc(pMul(P, P), g))}=${g}(${pTx(pMul(P, P))})$\n$=${g}${cP(P)}^{2}$` };
  } });

/* ---- 数の計算のくふう ---- */
T({ id: 'tenkai_numcalc', unit: 'tenkai', name: '乗法公式・因数分解を使った数の計算', level: 2, instr: 'くふうして次の計算をしなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '計算 工夫 乗法公式 因数分解 和と差の積 平方',
  gen(r) {
    const kind = r.int(1, 4);
    if (kind === 1) { const b = r.pick([1, 2, 3, 4]), s = r.sign(), n = 100 + s * b; return { q: `$${n}^{2}$`, a: `$${n * n}$`, e: `【考え方】$${n}=100${s > 0 ? '+' : '-'}${b}$ と考えて，乗法公式 $(x${s > 0 ? '+' : '-'}a)^{2}=x^{2}${s > 0 ? '+' : '-'}2ax+a^{2}$ を使う。\n$${n}^{2}=(100${s > 0 ? '+' : '-'}${b})^{2}$\n$=100^{2}${s > 0 ? '+' : '-'}2\\times 100\\times ${b}+${b}^{2}$\n$=10000${s > 0 ? '+' : '-'}${200 * b}+${b * b}=${n * n}$` }; }
    if (kind === 2) { const m = r.pick([50, 100, 60, 40]), d = r.int(1, 4); return { q: `$${m + d}\\times ${m - d}$`, a: `$${(m + d) * (m - d)}$`, e: `【考え方】$${m + d}=${m}+${d}$，$${m - d}=${m}-${d}$ と考えて，乗法公式 $(x+a)(x-a)=x^{2}-a^{2}$ を使う。\n$${m + d}\\times ${m - d}=(${m}+${d})(${m}-${d})$\n$=${m}^{2}-${d}^{2}=${m * m}-${d * d}=${(m + d) * (m - d)}$` }; }
    if (kind === 3) { const a = r.int(51, 79), b = 100 - a; return { q: `$${a}^{2}-${b}^{2}$`, a: `$${a * a - b * b}$`, e: `【考え方】$A^{2}-B^{2}=(A+B)(A-B)$ を使うと，和が $${a}+${b}=100$ になって計算が楽になる。\n$${a}^{2}-${b}^{2}=(${a}+${b})(${a}-${b})$\n$=100\\times ${a - b}=${a * a - b * b}$` }; }
    const a = r.pick([7.5, 6.5, 8.5, 5.5]), b = r.pick([2.5, 3.5, 1.5].filter((x) => x < a)); return { q: `$${a}^{2}-${b}^{2}$`, a: `$${Math.round((a * a - b * b) * 100) / 100}$`, e: `【考え方】$A^{2}-B^{2}=(A+B)(A-B)$ を使うと，和が整数になって計算が楽になる。\n$${a}^{2}-${b}^{2}=(${a}+${b})(${a}-${b})$\n$=${a + b}\\times ${a - b}=${Math.round((a * a - b * b) * 100) / 100}$` };
  } });

/* ---- 式の値（くふう） ---- */
T({ id: 'tenkai_subst', unit: 'tenkai', name: '因数分解・展開を使った式の値', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, rep: 2, kw: '式の値 因数分解 代入 工夫 a+b ab',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const k = r.pick([2, 3, 4, 5, 7]), x0 = 100 - k, s = r.sign(); const x = s > 0 ? x0 : 100 + k; const kk = s > 0 ? k : -k; return { q: `$x=${x}$ のとき，$x^{2}${kk > 0 ? '+' : '-'}${2 * Math.abs(kk)}x+${k * k}$ の値を求めなさい。`, a: `$10000$`, e: `【考え方】式を因数分解してから代入すると，計算が楽になる。\n$x^{2}${kk > 0 ? '+' : '-'}${2 * Math.abs(kk)}x+${k * k}=(x${kk > 0 ? '+' : '-'}${k})^{2}$\n$x=${x}$ を代入すると $(${x}${kk > 0 ? '+' : '-'}${k})^{2}=100^{2}=10000$` }; }
    if (kind === 2) { const x = r.pick([3.5, 4.5, 6.5, 7.5]), y = r.pick([1.5, 2.5, 0.5].filter((v) => v < x)); return { q: `$x=${x}$，$y=${y}$ のとき，$x^{2}-y^{2}$ の値を求めなさい。`, a: `$${Math.round((x * x - y * y) * 100) / 100}$`, e: `【考え方】$x^{2}-y^{2}$ を因数分解してから代入すると，計算が楽になる。\n$x^{2}-y^{2}=(x+y)(x-y)$\n$x=${x}$，$y=${y}$ を代入すると $(${x}+${y})(${x}-${y})=${x + y}\\times ${x - y}=${Math.round((x * x - y * y) * 100) / 100}$` }; }
    /* a，b が実数になるように（a≠b）：$s^2-4p\geqq 1$。そうでないと「$(a-b)^2$ が負」のような，ありえない問題になる */
    const s = r.int(3, 9), p = r.int(1, Math.min(8, Math.floor((s * s - 1) / 4))), which = r.int(1, 2);
    if (which === 1) return { q: `$a+b=${s}$，$ab=${p}$ のとき，$a^{2}+b^{2}$ の値を求めなさい。`, a: `$${s * s - 2 * p}$`, e: `【考え方】$a^{2}+b^{2}$ を $a+b$ と $ab$ で表せるように変形する。\n$(a+b)^{2}=a^{2}+2ab+b^{2}$ だから $a^{2}+b^{2}=(a+b)^{2}-2ab$\n$a+b=${s}$，$ab=${p}$ を代入して\n$${s}^{2}-2\\times ${p}=${s * s}-${2 * p}=${s * s - 2 * p}$` };
    return { q: `$a+b=${s}$，$ab=${p}$ のとき，$(a-b)^{2}$ の値を求めなさい。`, a: `$${s * s - 4 * p}$`, e: `【考え方】$(a-b)^{2}$ を $a+b$ と $ab$ で表せるように変形する。\n$(a-b)^{2}=a^{2}-2ab+b^{2}=(a^{2}+2ab+b^{2})-4ab=(a+b)^{2}-4ab$\n$a+b=${s}$，$ab=${p}$ を代入して\n$${s}^{2}-4\\times ${p}=${s * s}-${4 * p}=${s * s - 4 * p}$` };
  } });

/* ---- 置き換え ---- */
T({ id: 'tenkai_replace', unit: 'tenkai', name: '式の一部を置き換える（展開・因数分解）', level: 3, instr: '次の問いに答えなさい。', grid: 2, sp: 16, pts: 5, rep: 2, kw: '置き換え 因数分解 展開 まとまり M',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const o = tryUntil(() => [r.nz(-6, 6), r.nz(-6, 6)], ([a, b]) => a !== b && a + b !== 0); const [a, b] = o, M = pAdd(pm(1, 'a'), pm(1, 'b')), P = pAdd(M, pm(a, '')), Q = pAdd(M, pm(b, '')), inM = `M^{2}${a + b > 0 ? '+' : '-'}${Math.abs(a + b) === 1 ? '' : Math.abs(a + b)}M${a * b > 0 ? '+' : '-'}${Math.abs(a * b)}`; return { q: `$(a+b)^{2}${a + b > 0 ? '+' : '-'}${Math.abs(a + b) === 1 ? '' : Math.abs(a + b)}(a+b)${a * b > 0 ? '+' : '-'}${Math.abs(a * b)}$ を因数分解しなさい。`, a: `$${cP(P)}${cP(Q)}$`, e: `【考え方】くり返し出てくる $a+b$ を $M$ とおいて，$M$ の式として因数分解する。\n$a+b=M$ とおくと $${inM}$\n積が $${a * b}$，和が $${a + b}$ になる 2 数は $${a}$ と $${b}$ だから\n$${inM}=(M${tkSn(a)})(M${tkSn(b)})$\n$M$ をもとにもどして $${cP(P)}${cP(Q)}$` }; }
    if (kind === 2) { const c = r.int(1, 6), d = r.int(1, 6), M = pAdd(pm(1, 'x'), pm(1, 'y')), P = pAdd(M, pm(c, '')), Q = pAdd(M, pm(-d, '')); return { q: `$(x+y+${c})(x+y-${d})$ を展開しなさい。`, a: `$${pTx(pMul(P, Q))}$`, e: `【考え方】くり返し出てくる $x+y$ を $M$ とおいて展開し，あとでもどす。\n$x+y=M$ とおくと $(M+${c})(M-${d})=M^{2}${c - d === 0 ? '' : (c - d > 0 ? '+' : '-') + (Math.abs(c - d) === 1 ? '' : Math.abs(c - d)) + 'M'}-${c * d}$\n$M$ をもとにもどすと $(x+y)^{2}${c - d === 0 ? '' : (c - d > 0 ? '+' : '-') + (Math.abs(c - d) === 1 ? '' : Math.abs(c - d)) + '(x+y)'}-${c * d}$\n展開して整理すると $${pTx(pMul(P, Q))}$` }; }
    const o = tryUntil(() => ({ h: r.int(1, 5), a: r.nz(-6, 6), b: r.nz(-6, 6) }), (z) => z.a !== z.b && z.a + z.b !== 0 && z.h + z.a !== 0 && z.h + z.b !== 0 && z.a - z.h !== 0 && z.b - z.h !== 0);
    const { h, a, b } = o, X = cLin(1, 'x', -h), P = pAdd(X, pm(a, '')), Q = pAdd(X, pm(b, '')), E = pMul(P, Q);
    return { q: `$(x-${h})^{2}${a + b > 0 ? '+' : '-'}${Math.abs(a + b) === 1 ? '' : Math.abs(a + b)}(x-${h})${a * b > 0 ? '+' : '-'}${Math.abs(a * b)}$ を因数分解しなさい。`, a: `$${cP(P)}${cP(Q)}$`, e: `【考え方】くり返し出てくる $x-${h}$ を $M$ とおいて，$M$ の式として因数分解する。\n$x-${h}=M$ とおくと $M^{2}${a + b > 0 ? '+' : '-'}${Math.abs(a + b) === 1 ? '' : Math.abs(a + b)}M${a * b > 0 ? '+' : '-'}${Math.abs(a * b)}$\n積が $${a * b}$，和が $${a + b}$ になる 2 数は $${a}$ と $${b}$ だから\n$=(M${tkSn(a)})(M${tkSn(b)})$\n$M$ をもとにもどして\n$(x-${h}${tkSn(a)})(x-${h}${tkSn(b)})$\n$=${cP(P)}${cP(Q)}$` };
  } });

/* ---- 説明 ---- */
const C3_REASONS = [
  { q: '連続する 2 つの奇数の積に 1 をたすと，4 の倍数になります。このことを，整数 $n$ を使って説明しなさい。', a: '2 つの奇数は $2n-1$，$2n+1$ と表せる。$(2n-1)(2n+1)+1=4n^{2}-1+1=4n^{2}$。$n^{2}$ は整数だから，$4n^{2}$ は 4 の倍数である。', e: '【考え方】連続する 2 つの奇数を，整数 $n$ を使って $2n-1$，$2n+1$ と表す。\n積に 1 をたした式を展開して整理し，$4\\times$（整数）の形になることを示す。' },
  { q: '連続する 2 つの偶数の積に 1 をたすと，奇数の 2 乗になります。このことを，整数 $n$ を使って説明しなさい。', a: '2 つの偶数は $2n$，$2n+2$ と表せる。$2n(2n+2)+1=4n^{2}+4n+1=(2n+1)^{2}$。$2n+1$ は奇数だから，奇数の 2 乗である。', e: '【考え方】連続する 2 つの偶数を，整数 $n$ を使って $2n$，$2n+2$ と表す。\n積に 1 をたした式を展開して整理し，$(\\ \\ )^{2}$ の形に因数分解できることを示す。かっこの中が奇数であることにも注意する。' },
  { q: '連続する 3 つの整数で，まん中の数の 2 乗から 1 をひくと，両はしの数の積に等しくなります。このことを，まん中の数を $n$ として説明しなさい。', a: '3 つの整数は $n-1$，$n$，$n+1$ と表せる。両はしの数の積は $(n-1)(n+1)=n^{2}-1$ で，まん中の数の 2 乗から 1 をひいたものに等しい。', e: '【考え方】まん中の数を $n$ とすると，両はしの数は $n-1$，$n+1$ と表せる。\n両はしの数の積 $(n-1)(n+1)$ を展開し，$n^{2}-1$ になることを示す。' },
  { q: '連続する 2 つの整数の大きい方の 2 乗から小さい方の 2 乗をひくと，2 つの整数の和に等しくなります。このことを，小さい方の整数を $n$ として説明しなさい。', a: '2 つの整数は $n$，$n+1$ と表せる。$(n+1)^{2}-n^{2}=n^{2}+2n+1-n^{2}=2n+1=n+(n+1)$ だから，2 つの整数の和に等しい。', e: '【考え方】連続する 2 つの整数は，小さい方を $n$ とすると $n$，$n+1$ と表せる。\n$(n+1)^{2}-n^{2}$ を展開して整理し，その結果が 2 つの整数の和 $n+(n+1)$ と等しくなることを示す。' },
  { q: '差が 2 である 2 つの整数の積に 1 をたすと，その 2 つの整数の間の整数の 2 乗になります。このことを，小さい方の整数を $n$ として説明しなさい。', a: '2 つの整数は $n$，$n+2$ と表せる。$n(n+2)+1=n^{2}+2n+1=(n+1)^{2}$ で，$n+1$ は 2 つの整数の間の整数だから，その 2 乗である。', e: '【考え方】差が 2 である 2 つの整数は，小さい方を $n$ とすると $n$，$n+2$ と表せる。\n積に 1 をたした式を展開して $(\\ \\ )^{2}$ の形に直し，かっこの中が 2 つの整数の間の整数 $n+1$ になることを示す。' },
  { q: '連続する 2 つの奇数の 2 乗の差は，8 の倍数になります。このことを，整数 $n$ を使って説明しなさい。', a: '2 つの奇数は $2n-1$，$2n+1$ と表せる。$(2n+1)^{2}-(2n-1)^{2}=(4n^{2}+4n+1)-(4n^{2}-4n+1)=8n$。$n$ は整数だから，$8n$ は 8 の倍数である。', e: '【考え方】連続する 2 つの奇数を，整数 $n$ を使って $2n-1$，$2n+1$ と表す。\n2 乗の差を展開して整理し，$8\\times$（整数）の形になることを示す。' },
];
T({ id: 'tenkai_explain', unit: 'tenkai', name: '式の展開を使った説明', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '説明 展開 因数分解 連続する整数 奇数 偶数 2乗 倍数',
  gen(r) { const z = r.pick(C3_REASONS); return { q: z.q, a: z.a, e: z.e }; } });

/* ---- 入試：道の面積 ---- */
T({ id: 'tenkai_ex_road', kind: 'block', unit: 'tenkai', name: '池のまわりの道の面積（S＝aℓ）', level: 4, kw: '入試 展開 道 面積 S=aℓ 正方形 円 池 説明',
  gen(r) {
    const circle = r.chance(0.5), objs = [];
    if (!circle) {
      const p = 3.2, aw = 1, x0 = 0, y0 = 0;
      objs.push(DK.poly([[x0 - aw, y0 - aw], [x0 + p + aw, y0 - aw], [x0 + p + aw, y0 + p + aw], [x0 - aw, y0 + p + aw]], [], 'gray', { w: 1.6 }), DK.poly([[x0, y0], [x0 + p, y0], [x0 + p, y0 + p], [x0, y0 + p]], [], 'white', { w: 1.6 }));
      objs.push(DK.poly([[x0 - aw / 2, y0 - aw / 2], [x0 + p + aw / 2, y0 - aw / 2], [x0 + p + aw / 2, y0 + p + aw / 2], [x0 - aw / 2, y0 + p + aw / 2]], [], 'none', { w: 1, dash: true }), DK.dim([x0, y0 + p], [x0 + p, y0 + p], 'p m', -0.35), DK.dim([x0 + p, y0 + p / 2], [x0 + p + aw, y0 + p / 2], 'a m', -0.55), DK.txt([x0 + p / 2, y0 + p / 2], '池', { sz: 15 }));
      const P = r.int(8, 20), A = r.pick([1, 2, 3]), L = 4 * (P + A), S = (P + 2 * A) ** 2 - P * P;
      return {
        instr: '右の図のように，1 辺が $p$ m の正方形の池のまわりに，幅 $a$ m の道があります。道の面積を $S$ m²，道のまん中を通る線（点線）の長さを $\\ell$ m とします。',
        fig: exFit(objs, [], 0.9, 220),
        items: [
          { q: '$S$ を $a$，$p$ を使って表しなさい。', a: '$S=4ap+4a^{2}$', e: '【考え方】道をふくめた大きい正方形の面積から，池の面積をひく。\n道をふくめた正方形の 1 辺は $p+a+a=p+2a$ だから\n$S=(p+2a)^{2}-p^{2}$\n$=p^{2}+4ap+4a^{2}-p^{2}$\n$=4ap+4a^{2}$', sp: 12, pts: 4 },
          { q: '$\\ell$ を $a$，$p$ を使って表しなさい。', a: '$\\ell=4p+4a$', e: '【考え方】点線の正方形の 1 辺の長さを求めて，4 倍する。\n点線は道のまん中を通るから，池のふちから $\\frac{a}{2}$ m はなれている。1 辺は $p+\\frac{a}{2}+\\frac{a}{2}=p+a$ だから\n$\\ell=4(p+a)=4p+4a$', sp: 10, pts: 4 },
          { q: '$S=a\\ell$ となることを説明しなさい。', a: '$a\\ell=a(4p+4a)=4ap+4a^{2}$ で，(1) の $S$ と等しいから，$S=a\\ell$ である。', e: '【考え方】$S$ と $\\ell$ を $a$，$p$ で表した式を使って，$a\\ell$ を展開し，$S$ と比べる。\n道の面積は $S=4ap+4a^{2}$，まん中の線の長さは $\\ell=4p+4a$ と表せる。\n$a\\ell=a(4p+4a)$ を分配法則で展開すると $4ap+4a^{2}$ になり，$S$ と同じ式になる。', sp: 16, pts: 6 },
          { q: `$p=${P}$，$a=${A}$ のとき，道の面積を求めなさい。`, a: `${S} m²`, e: `【考え方】$S=a\\ell$ が成り立つことを使うと，$\\ell$ を求めてかけるだけで面積が出る。\n$\\ell=4(p+a)=4\\times (${P}+${A})=${L}$\n$S=a\\ell=${A}\\times ${L}=${S}$（m²）`, sp: 10, pts: 4 },
        ],
      };
    }
    const R0 = 2.4, aw = 0.9;
    objs.push(DK.circ([0, 0], R0 + aw, { fill: 'gray', w: 1.6 }), DK.circ([0, 0], R0, { fill: 'white', w: 1.6 }), DK.circ([0, 0], R0 + aw / 2, { w: 1, dash: true }), DK.seg([0, 0], [R0, 0], { w: 1.1 }), DK.pt([0, 0], '', 's'), DK.dim([0, 0], [R0, 0], 'r m', -0.7), DK.dim([0, -R0], [0, -R0 - aw], 'a m', 0.9), DK.txt([0, 1], '池', { sz: 15 }));
    const rr = r.int(5, 15), A = r.pick([1, 2, 3]);
    return {
      instr: '右の図のように，半径 $r$ m の円形の池のまわりに，幅 $a$ m の道があります。道の面積を $S$ m²，道のまん中を通る円（点線）の周の長さを $\\ell$ m とします。',
      fig: exFit(objs, [], 0.9, 220),
      items: [
        { q: '$S$ を $a$，$r$ を使って表しなさい。', a: '$S=2\\pi ar+\\pi a^{2}$', e: '【考え方】道をふくめた大きい円の面積から，池の円の面積をひく。\n道をふくめた円の半径は $r+a$ だから\n$S=\\pi (r+a)^{2}-\\pi r^{2}$\n$=\\pi r^{2}+2\\pi ar+\\pi a^{2}-\\pi r^{2}$\n$=2\\pi ar+\\pi a^{2}$', sp: 12, pts: 4 },
        { q: '$\\ell$ を $a$，$r$ を使って表しなさい。', a: '$\\ell=2\\pi r+\\pi a$', e: '【考え方】点線の円の半径を求めて，円周の公式 $2\\pi \\times$（半径）にあてはめる。\n点線は道のまん中を通るから，その円の半径は $r+\\frac{a}{2}$ である。\n$\\ell=2\\pi \\left(r+\\frac{a}{2}\\right)=2\\pi r+\\pi a$', sp: 12, pts: 4 },
        { q: '$S=a\\ell$ となることを説明しなさい。', a: '$a\\ell=a(2\\pi r+\\pi a)=2\\pi ar+\\pi a^{2}$ で，(1) の $S$ と等しいから，$S=a\\ell$ である。', e: '【考え方】$S$ と $\\ell$ を $a$，$r$ で表した式を使って，$a\\ell$ を展開し，$S$ と比べる。\n道の面積は $S=2\\pi ar+\\pi a^{2}$，まん中の円の周の長さは $\\ell=2\\pi r+\\pi a$ と表せる。\n$a\\ell=a(2\\pi r+\\pi a)$ を分配法則で展開すると $2\\pi ar+\\pi a^{2}$ になり，$S$ と同じ式になる。', sp: 16, pts: 6 },
        { q: `$r=${rr}$，$a=${A}$ のとき，道の面積を求めなさい。`, a: `$${(rr + A) ** 2 - rr * rr}\\pi$ m²`, e: `【考え方】$S=\\pi (r+a)^{2}-\\pi r^{2}$ に $r$，$a$ の値を代入して計算する。\n$S=\\pi (${rr}+${A})^{2}-\\pi \\times ${rr}^{2}$\n$=\\pi \\times ${(rr + A) ** 2}-\\pi \\times ${rr * rr}$\n$=${(rr + A) ** 2 - rr * rr}\\pi$（m²）`, sp: 10, pts: 4 },
      ],
    };
  } });

/* ---- 入試：x²−y² と整数 ---- */
T({ id: 'tenkai_ex_int', kind: 'block', unit: 'tenkai', name: '因数分解と整数の問題（x²−y²＝N）', level: 4, kw: '入試 因数分解 整数 自然数 x^2-y^2 和と差 組 約数',
  gen(r) {
    const N = r.pick([24, 32, 40, 45, 48, 60, 64, 72, 96, 105]), sol = [];
    for (let y = 1; y < N; y++) { const x2 = N + y * y, x = Math.round(Math.sqrt(x2)); if (x * x === x2) sol.push([x, y]); }
    const k = r.pick([3, 5, 7]), dpairs = [];
    for (let d = Math.floor(Math.sqrt(N - 1)); d >= 1; d--) if (N % d === 0) dpairs.push([N / d, d]);
    const okp = dpairs.filter(([s, d]) => (s + d) % 2 === 0);
    const h = r.int(2, 9), x1 = 50 + h, y1 = 50 - h;
    chkEq(x1 * x1 - y1 * y1, 200 * h);
    return {
      instr: '次の問いに答えなさい。',
      items: [
        { q: `$x^{2}-y^{2}$ を因数分解して，$x=${x1}$，$y=${y1}$ のときの値を求めなさい。`, a: `$${200 * h}$`, e: `【考え方】2 乗の差の形だから，$A^{2}-B^{2}=(A+B)(A-B)$ を使って因数分解してから代入する。\n$x^{2}-y^{2}=(x+y)(x-y)$\n$=(${x1}+${y1})\\times (${x1}-${y1})=100\\times ${2 * h}=${200 * h}$`, sp: 10, pts: 3 },
        { q: `$x^{2}-y^{2}=${N}$ を満たす自然数 $x$，$y$ の組 $(x,\\ y)$ をすべて求めなさい。`, a: sol.map(([x, y]) => `$(${x},\\ ${y})$`).join('，'), e: `【考え方】左辺を因数分解して $(x+y)(x-y)=${N}$ とし，${N} を 2 つの自然数の積に分けて調べる。\n$x+y>x-y>0$ だから，$(x+y,\\ x-y)$ の組は ${dpairs.map(([s, d]) => `$(${s},\\ ${d})$`).join('，')}\n$x=\\frac{(x+y)+(x-y)}{2}$，$y=\\frac{(x+y)-(x-y)}{2}$ が整数になるのは，2 数の偶奇が同じ組だから，${okp.map(([s, d]) => `$(${s},\\ ${d})$`).join('，')}\nこれらから $(x,\\ y)$ を求めると ${sol.map(([x, y]) => `$(${x},\\ ${y})$`).join('，')}`, sp: 20, pts: 7 },
        { q: `連続する 2 つの整数の 2 乗の差が ${2 * k * 5 + 1} になるとき，その 2 つの整数を求めなさい。ただし，2 つの整数は正とします。`, a: `${k * 5} と ${k * 5 + 1}`, e: `【考え方】小さい方の整数を $n$ とおき，$(n+1)^{2}-n^{2}$ を展開して式をつくる。\n連続する 2 つの整数は $n$，$n+1$ と表せるから\n$(n+1)^{2}-n^{2}=n^{2}+2n+1-n^{2}=2n+1$\n$2n+1=${2 * k * 5 + 1}$ より $n=${k * 5}$\nよって ${k * 5} と ${k * 5 + 1}`, sp: 16, pts: 5 },
      ],
    };
  } });

/* ---- 入試：カレンダーの 4 つの数 ---- */
T({ id: 'tenkai_ex_calendar', kind: 'block', unit: 'tenkai', name: 'カレンダーの 4 つの数の積の差', level: 4, kw: '入試 カレンダー 展開 積 差 説明 文字式 正方形で囲む',
  gen(r) {
    const days = r.pick([30, 31]), st = r.int(0, 6), cells = [], rowsN = Math.ceil((st + days) / 7);
    for (let d = 1; d <= days; d++) { const i = st + d - 1; cells.push({ d, c: i % 7, w: Math.floor(i / 7) }); }
    const at = (c, w) => cells.find((z) => z.c === c && z.w === w), tl = cells.filter((z) => z.c <= 5 && at(z.c + 1, z.w + 1)), sh = r.pick(tl);
    const Y = (w) => rowsN - w, objs = [];
    ['日', '月', '火', '水', '木', '金', '土'].forEach((s, c) => objs.push(DK.txt([c + 0.5, Y(-1) - 0.5], s, { sz: 13 })));
    for (let w = 0; w < rowsN; w++) for (let c = 0; c < 7; c++) objs.push(DK.poly([[c, Y(w) - 1], [c + 1, Y(w) - 1], [c + 1, Y(w)], [c, Y(w)]], [], 'none', { w: 0.8 }));
    cells.forEach((z) => objs.push(DK.txt([z.c + 0.5, Y(z.w) - 0.5], String(z.d), { sz: 13 })));
    objs.push(DK.poly([[sh.c, Y(sh.w + 1) - 1], [sh.c + 2, Y(sh.w + 1) - 1], [sh.c + 2, Y(sh.w)], [sh.c, Y(sh.w)]], [], 'none', { w: 2.6 }));
    const cand = tl.filter((z) => z.d !== sh.d), pick2 = r.pick(cand), P2 = (pick2.d + 1) * (pick2.d + 7);
    return {
      instr: '右の図のように，カレンダーの中の 4 つの数を正方形で囲みます。囲んだ 4 つの数のうち，左上の数を $n$ とします。',
      fig: DK.fig(7, rowsN + 1, 30, objs),
      items: [
        { q: '右上の数，左下の数，右下の数を，それぞれ $n$ を使って表しなさい。', a: '右上 $n+1$，左下 $n+7$，右下 $n+8$', e: '【考え方】カレンダーでは，右どなりの数は 1 大きく，真下の数は 7 大きい。\n右上は左上 $n$ の右どなりだから $n+1$\n左下は $n$ の真下だから $n+7$\n右下は左下 $n+7$ の右どなり（右上 $n+1$ の真下）だから $n+8$', sp: 10, pts: 4 },
        { q: '右上の数と左下の数の積から，左上の数と右下の数の積をひくと，いつも 7 になることを説明しなさい。', a: '$(n+1)(n+7)-n(n+8)=(n^{2}+8n+7)-(n^{2}+8n)=7$ だから，いつも 7 になる。', e: '【考え方】4 つの数を $n$ で表し，「右上×左下」と「左上×右下」をそれぞれ展開して，差を求める。\n右上×左下 $=(n+1)(n+7)$，左上×右下 $=n(n+8)$ だから，$(n+1)(n+7)-n(n+8)$ を展開して整理すると，$n$ をふくまない数 7 だけが残る。', sp: 20, pts: 7 },
        { q: `右上の数と左下の数の積が ${P2} になるとき，左上の数を求めなさい。`, a: `${pick2.d}`, e: `【考え方】右上は $n+1$，左下は $n+7$ で，この 2 数の差は 6 だから，差が 6 で積が ${P2} になる 2 数をさがす。\n${P2} を 2 数の積に分けて，差が 6 になる組を調べると ${pick2.d + 1}×${pick2.d + 7}\n$n+1=${pick2.d + 1}$ より $n=${pick2.d}$\n（右上 ${pick2.d + 1}，左下 ${pick2.d + 7} で，カレンダーの中の数になる）`, sp: 14, pts: 5 },
      ],
    };
  } });

/* ---- 入試：2 けたの数の積のくふう ---- */
T({ id: 'tenkai_ex_digits', kind: 'block', unit: 'tenkai', name: '十の位が同じ 2 けたの数の積（くふうの説明）', level: 4, kw: '入試 展開 2けた 積 工夫 説明 一の位の和が10',
  gen(r) {
    const a = r.int(2, 8), b = r.int(1, 9), c = 10 - b, a2 = r.int(2, 9), b2 = r.int(1, 9), c2 = 10 - b2;
    return {
      instr: `十の位の数が同じで，一の位の数の和が 10 になる 2 つの 2 けたの自然数の積は，たとえば ${10 * a + b}×${10 * a + c} では，「${a}×${a + 1}＝${a * (a + 1)}」と「${b}×${c}＝${b * c}」を並べて ${(10 * a + b) * (10 * a + c)} と計算できます。`,
      items: [
        { q: '十の位の数を $a$，一の位の数をそれぞれ $b$，$c$（$b+c=10$）とします。2 つの数の積が $100a(a+1)+bc$ となることを説明しなさい。', a: '$(10a+b)(10a+c)=100a^{2}+10a(b+c)+bc=100a^{2}+100a+bc=100a(a+1)+bc$。これは，$a(a+1)$ を百の位より上に，$bc$ を下の 2 けたに並べた数である。', e: '【考え方】2 つの数を $10a+b$，$10a+c$ と表して展開し，$b+c=10$ を使って整理する。\n$(10a+b)(10a+c)=100a^{2}+10ac+10ab+bc=100a^{2}+10a(b+c)+bc$\n$b+c=10$ を代入すると $100a^{2}+100a+bc=100a(a+1)+bc$\nこれは，$a(a+1)$ を 100 倍して $bc$ をたした数だから，$a(a+1)$ と $bc$ を並べた数になる。', sp: 22, pts: 7 },
        { q: `この方法で，$${10 * a2 + b2}\\times ${10 * a2 + c2}$ を計算しなさい。`, a: `${(10 * a2 + b2) * (10 * a2 + c2)}`, e: `【考え方】十の位が $a=${a2}$，一の位が $b=${b2}$，$c=${c2}$（$b+c=10$）だから，$100a(a+1)+bc$ にあてはめる。\n$a(a+1)=${a2}\\times ${a2 + 1}=${a2 * (a2 + 1)}$，$bc=${b2}\\times ${c2}=${b2 * c2}$\n$100\\times ${a2 * (a2 + 1)}+${b2 * c2}=${(10 * a2 + b2) * (10 * a2 + c2)}$`, sp: 10, pts: 4 },
      ],
    };
  } });

