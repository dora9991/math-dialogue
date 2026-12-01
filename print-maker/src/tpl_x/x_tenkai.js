/* ================================================================
   中3　式の展開と因数分解 — 追加の問題（基本・標準・応用・入試）
   すべて自作。答えは作るときに検算する（いくつかの数を代入して照合・総当たり）。
   平方根・二次方程式より前の単元なので，それらを使わずに解けるものだけ。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('tenkai_ex_road', [2, 2, 3, 2]);
  setLvs('tenkai_ex_int', [1, 4, 2]);
  setLvs('tenkai_ex_calendar', [1, 3, 3]);
  setLvs('tenkai_ex_digits', [3, 2]);

  const Q = '次の問いに答えなさい。', EXP = '次の式を展開しなさい。', FAC = '次の式を因数分解しなさい。', CALC = '次の計算をしなさい。';
  const KUFU = 'くふうして次の計算をしなさい。';

  /* 多項式：PL([2,'x'],[-3,'']) → 2x-3 */
  const PL = (...ts) => pSum(...ts.map(([c, k]) => pm(c, k)));
  const par = (p) => `(${pTx(p)})`;
  /* 検算用の代入点（ここにない文字は使わない） */
  const PTS = [
    { x: F(2), y: F(-3), a: F(5), b: F(-7), n: F(3) },
    { x: F(-5), y: F(4), a: F(-2), b: F(3), n: F(-4) },
    { x: F(1, 3), y: F(7), a: F(11), b: F(-1, 2), n: F(10) },
    { x: F(13), y: F(-1), a: F(-6), b: F(9), n: F(1) },
  ];
  /* 多項式 P と，別の方法で値を出す関数 fn を，いくつかの点で照らし合わせる */
  const chkFn = (P, fn, msg) => PTS.forEach((v) => chkEq(pEval(P, v), fn(v), msg));
  /* 因数の値の積 */
  const prodAt = (fs) => (v) => fs.reduce((acc, f) => acc.mul(pEval(f, v)), F(1));
  /* 符号つきの数：3 → +3，-3 → -3 */
  const sn = (v) => (v < 0 ? `-${-v}` : `+${v}`);
  /* 符号つきの項：cv(1,'x') → +x，cv(-2,'y') → -2y */
  const cv = (c, v) => (c === 1 ? '+' : c === -1 ? '-' : c > 0 ? '+' + c : String(c)) + v;
  /* 図の中の文字（TeX ではない）：x^{2}+8x+15 → x²+8x+15 */
  const plainP = (p) => pTx(p).replace(/\^\{(\d)\}/g, (m, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).replace(/[{}]/g, '').replace(/-/g, '−');
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const isSq = (n) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  /* 解説用：項のリスト，項を + でつないだ TeX，負の数にかっこ，2 乗（かっこは必要なときだけ），符号と係数（±1 は省く） */
  const xTerms = (P) => pTerms(P).map(([k, c]) => pm(c, k));
  const xSum = (ps) => ps.map((p, i) => { const s = pTx(p); return i === 0 || s[0] === '-' ? s : '+' + s; }).join('');
  const xLn = (parts, per) => { const out = []; for (let i = 0; i < parts.length; i += per) out.push(`$${i === 0 ? '=' : ''}${parts.slice(i, i + per).map((s, k) => (i + k === 0 || s[0] === '-' ? s : '+' + s)).join('')}$`); return out.join('\n'); };
  const xPn =(n) => (n < 0 ? `(${n})` : `${n}`);
  const xSq = (p) => { const s = pTx(p); return /^[a-z]$|^\d+$/.test(s) ? `${s}^{2}` : `(${s})^{2}`; };
  const xPn2 = (p) => { const s = pTx(p); return s[0] === '-' ? `(${s})` : s; };
  const xCo = (c, v) => (c === 1 ? '+' : c === -1 ? '-' : c > 0 ? '+' + c : String(c)) + v;

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 多項式×（3 つの項の多項式） ---- */
  T({ id: 'tenkai_x_tri_expand', unit: 'tenkai', level: 1, sub: 'tenkai', name: '多項式と多項式の乗法（3 つの項をふくむ式）', kw: '展開 多項式 乗法 分配法則 3項 同類項',
    instr: EXP, grid: 2, sp: 14, pts: 3, rep: 2,
    gen(r) {
      const [u, v] = r.pick([['x', 'y'], ['a', 'b']]);
      const o = tryUntil(() => {
        let A, B;
        if (r.chance(0.5)) { A = PL([1, u], [r.nz(-6, 6), '']); B = PL([1, u], [r.nz(-4, 4), v], [r.nz(-6, 6), '']); }
        else { A = PL([r.int(1, 3), u], [r.nz(-4, 4), v]); B = PL([r.int(1, 3), u], [r.nz(-4, 4), v], [r.nz(-5, 5), '']); }
        return { A, B, R: pMul(A, B) };
      }, (z) => z.B.size === 3 && z.R.size >= 5 && [...z.R.values()].every((c) => Math.abs(c.n) <= 30)
        && [z.A, z.B].every((P) => [...P.values()].map((c) => Math.abs(c.n)).reduce((m, n) => gcd(m, n)) === 1));
      chkFn(o.R, prodAt([o.A, o.B]), 'tri_expand');
      const prods = []; xTerms(o.A).forEach((s) => xTerms(o.B).forEach((t) => prods.push(pMul(s, t))));
      return { q: `$${par(o.A)}${par(o.B)}$`, a: `$${pTx(o.R)}$`, e: `【考え方】分配法則で，一方のかっこの各項を，もう一方のかっこの各項にかけ，同類項をまとめる。\n${xLn(prods.map((p) => pTx(p)), 3)}\n同類項をまとめて $${pTx(o.R)}$` };
    } });

  /* ---- 乗法公式（係数のある項・2 つの文字） ---- */
  T({ id: 'tenkai_x_formula_k', unit: 'tenkai', level: 1, sub: 'tenkai', name: '乗法公式を使った展開（係数のある項・2 つの文字）', kw: '乗法公式 展開 (2x+3)(2x-5) (x+ay)(x+by) 和と差の積 2文字',
    instr: EXP, grid: 2, sp: 12, pts: 3, rep: 3,
    gen(r) {
      const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), kind = r.int(1, 3);
      let A, B, ex;
      if (kind === 1) {
        const k = r.pick([2, 3]), [p, q] = tryUntil(() => [r.nz(-7, 7), r.nz(-7, 7)], ([p1, q1]) => p1 !== q1 && p1 + q1 !== 0 && gcd(k, Math.abs(p1)) === 1 && gcd(k, Math.abs(q1)) === 1);
        A = PL([k, u], [p, '']); B = PL([k, u], [q, '']);
        ex = `【考え方】$${k}${u}$ を 1 つのまとまりとみて，乗法公式 $(x+a)(x+b)=x^{2}+(a+b)x+ab$ を使う。\n${xLn([`(${k}${u})^{2}`, `(${p}+${xPn(q)})\\times ${k}${u}`, `${xPn(p)}\\times ${xPn(q)}`], 2)}`;
      } else if (kind === 2) {
        const [p, q] = tryUntil(() => [r.nz(-6, 6), r.nz(-6, 6)], ([p1, q1]) => p1 !== q1 && p1 + q1 !== 0);
        A = PL([1, u], [p, v]); B = PL([1, u], [q, v]);
        ex = `【考え方】$${pTx(pm(p, v))}$，$${pTx(pm(q, v))}$ を数 $A$，$B$ のようにみて，乗法公式 $(x+A)(x+B)=x^{2}+(A+B)x+AB$ を使う。\n${xLn([`${u}^{2}`, `(${xSum([pm(p, v), pm(q, v)])})${u}`, `(${pTx(pm(p, v))})(${pTx(pm(q, v))})`], 2)}`;
      } else {
        const k = r.int(1, 3), p = tryUntil(() => r.int(1, 5), (x) => gcd(x, k) === 1 && x !== k), w = r.chance(0.6) ? v : '';
        if (k === 1 && w === '') return this.gen(r);
        A = PL([k, u], [p, w]); B = PL([k, u], [-p, w]);
        if (r.chance(0.5)) [A, B] = [B, A];
        ex = `【考え方】$(A+B)(A-B)=A^{2}-B^{2}$ の形である。ここでは $A=${pTx(pm(k, u))}$，$B=${pTx(pm(p, w))}$。\n$${par(A)}${par(B)}=${xSq(pm(k, u))}-${xSq(pm(p, w))}$`;
      }
      const R = pMul(A, B);
      chkFn(R, prodAt([A, B]), 'formula_k');
      return { q: `$${par(A)}${par(B)}$`, a: `$${pTx(R)}$`, e: `${ex}\n$=${pTx(R)}$` };
    } });

  /* ---- 乗法公式・因数分解の空らん ---- */
  T({ id: 'tenkai_x_blank', unit: 'tenkai', level: 1, sub: 'tenkai', name: '乗法公式・因数分解の式の空らんをうめる', kw: '乗法公式 因数分解 空らん あてはまる数 穴うめ 平方 和と差',
    instr: '次の等式が成り立つように，ア，イにあてはまる正の数を答えなさい。', grid: 2, sp: 8, pts: 3, rep: 2,
    gen(r) {
      const v = r.pick(['x', 'a']), kind = r.int(1, 5), A = '\\text{ア}', I = '\\text{イ}';
      const X = (c, k) => pm(c, k === 1 ? v : k === 2 ? v + '2' : '');
      const Lx = (c, d) => PL([c, v], [d, '']);
      /* mk(ア, イ) → [左辺, 右辺]（空らんに数を入れた式）。q は空らんのままの式 */
      let q, ansA, ansI, mk, nm, ee;
      if (kind === 1) {      /* (x+p)(x+q) = x² ± ア x ± イ */
        const [p, s] = tryUntil(() => [r.nz(-9, 9), r.nz(-9, 9)], ([p1, q1]) => p1 + q1 !== 0 && p1 !== q1);
        const s1 = Math.sign(p + s), s2 = Math.sign(p * s);
        ansA = Math.abs(p + s); ansI = Math.abs(p * s);
        q = `(${v}${sn(p)})(${v}${sn(s)})=${v}^{2}${s1 > 0 ? '+' : '-'}${A}${v}${s2 > 0 ? '+' : '-'}${I}`;
        mk = (a, i) => [pMul(Lx(1, p), Lx(1, s)), pSum(X(1, 2), X(s1 * a, 1), X(s2 * i, 0))];
        nm = (a, i, t) => (t + p) * (t + s) - (t * t + s1 * a * t + s2 * i);
        ee = `【考え方】左辺を展開して，右辺と係数を比べる。\n$(${v}${sn(p)})(${v}${sn(s)})=${v}^{2}+(${p}+${xPn(s)})${v}+${xPn(p)}\\times ${xPn(s)}=${v}^{2}${xCo(p + s, v)}${sn(p * s)}$\n$${v}$ の係数は $${p + s}$，定数項は $${p * s}$ で，ア，イは正の数（符号は式にかいてある）だから\nア＝${ansA}，イ＝${ansI}`;
      } else if (kind === 2) { /* x² ± ア x + c² = (x ± イ)² */
        const p = r.int(2, 9) * r.sign(), sg = Math.sign(p);
        ansA = 2 * Math.abs(p); ansI = Math.abs(p);
        q = `${v}^{2}${p > 0 ? '+' : '-'}${A}${v}+${p * p}=(${v}${p > 0 ? '+' : '-'}${I})^{2}`;
        mk = (a, i) => [pSum(X(1, 2), X(sg * a, 1), X(p * p, 0)), pMul(Lx(1, sg * i), Lx(1, sg * i))];
        nm = (a, i, t) => (t * t + sg * a * t + p * p) - (t + sg * i) ** 2;
        ee = `【考え方】右辺を展開して，左辺と係数を比べる。\n$(${v}${p > 0 ? '+' : '-'}\\text{イ})^{2}=${v}^{2}${p > 0 ? '+' : '-'}2\\text{イ}${v}+(\\text{イ})^{2}$\n定数項を比べて $(\\text{イ})^{2}=${p * p}$，イは正の数だから イ＝${ansI}\n$${v}$ の係数を比べて ア＝$2\\times ${ansI}=${ansA}$`;
      } else if (kind === 3) { /* x² − ア = (x + イ)(x − p) */
        const p = r.int(2, 12);
        ansA = p * p; ansI = p;
        q = `${v}^{2}-${A}=(${v}+${I})(${v}-${p})`;
        mk = (a, i) => [pSum(X(1, 2), X(-a, 0)), pMul(Lx(1, i), Lx(1, -p))];
        nm = (a, i, t) => (t * t - a) - (t + i) * (t - p);
        ee = `【考え方】右辺を展開して，左辺と係数を比べる。\n$(${v}+\\text{イ})(${v}-${p})=${v}^{2}+(\\text{イ}-${p})${v}-${p}\\text{イ}$\n左辺には $${v}$ の項がないから，$\\text{イ}-${p}=0$ より イ＝${ansI}\n定数項を比べて $-\\text{ア}=-${p}\\times ${p}$ より ア＝${ansA}`;
      } else if (kind === 4) { /* x² ± ア x + pq = (x + p)(x ± イ) */
        const [p, s] = tryUntil(() => [r.nz(-9, 9), r.nz(-9, 9)], ([p1, q1]) => p1 + q1 !== 0 && p1 !== q1);
        const s1 = Math.sign(p + s), s2 = Math.sign(s);
        ansA = Math.abs(p + s); ansI = Math.abs(s);
        q = `${v}^{2}${s1 > 0 ? '+' : '-'}${A}${v}${sn(p * s)}=(${v}${sn(p)})(${v}${s2 > 0 ? '+' : '-'}${I})`;
        mk = (a, i) => [pSum(X(1, 2), X(s1 * a, 1), X(p * s, 0)), pMul(Lx(1, p), Lx(1, s2 * i))];
        nm = (a, i, t) => (t * t + s1 * a * t + p * s) - (t + p) * (t + s2 * i);
        ee = `【考え方】右辺を展開して，左辺と係数を比べる。\n定数項が $${p * s}$ で，かっこの 1 つが $${v}${sn(p)}$ だから，もう 1 つは $${v}${sn(s)}$（$${xPn(p)}\\times ${xPn(s)}=${p * s}$）。よって イ＝${ansI}\n$(${v}${sn(p)})(${v}${sn(s)})=${v}^{2}${xCo(p + s, v)}${sn(p * s)}$ で，$${v}$ の係数は $${p + s}$ だから ア＝${ansA}`;
      } else {               /* (ア x ± b)² = k²x² ± イ x + b² */
        const k = r.int(2, 5), b = tryUntil(() => r.nz(-6, 6), (x) => gcd(Math.abs(x), k) === 1), sg = Math.sign(b);
        ansA = k; ansI = 2 * k * Math.abs(b);
        q = `(${A}${v}${b > 0 ? '+' : '-'}${Math.abs(b)})^{2}=${k * k}${v}^{2}${b > 0 ? '+' : '-'}${I}${v}+${b * b}`;
        mk = (a, i) => [pMul(Lx(a, b), Lx(a, b)), pSum(X(k * k, 2), X(sg * i, 1), X(b * b, 0))];
        nm = (a, i, t) => (a * t + b) ** 2 - (k * k * t * t + sg * i * t + b * b);
        ee = `【考え方】左辺を展開して，右辺と係数を比べる。\n$(\\text{ア}${v}${sn(b)})^{2}=(\\text{ア})^{2}${v}^{2}+2\\times \\text{ア}\\times ${xPn(b)}${v}+${b * b}$\n$${v}^{2}$ の係数を比べて $(\\text{ア})^{2}=${k * k}$，アは正の数だから ア＝${ansA}\n$${v}$ の係数は $2\\times ${ansA}\\times ${xPn(b)}=${2 * ansA * b}$ で，符号は式にかいてあるから イ＝${ansI}`;
      }
      const [L, R] = mk(ansA, ansI);
      if (!pEq(L, R)) throw new Error('検算NG blank');
      chkFn(L, (pt) => pEval(R, pt), 'blank');
      /* 答えがただ 1 組か：ア，イに 1〜300 の整数を入れて総当たり（2 次式どうしなので 3 つの値で等しければ恒等式）。
         どの型も，ア・イは 1 次の係数か平方で決まるので，正の数の答えは整数にかぎられる。 */
      let hits = 0, hit = null;
      for (let a = 1; a <= 300; a++) for (let i = 1; i <= 300; i++) if ([2, 3, 7].every((t) => nm(a, i, t) === 0)) { hits++; hit = [a, i]; }
      if (hits !== 1 || hit[0] !== ansA || hit[1] !== ansI) throw new Error('検算NG blank 答えが 1 組でない');
      return { q: `$${q}$`, a: `ア ${ansA}，イ ${ansI}`, e: ee };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 式を簡単にしてから値を求める ---- */
  T({ id: 'tenkai_x_simp_val', unit: 'tenkai', level: 2, sub: 'riyo', name: '式を展開して簡単にしてから式の値を求める', kw: '式の値 展開 整理 代入 分数 乗法公式 簡単にしてから',
    instr: Q, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const FR = [F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(1, 4), F(-1, 4), F(2, 3), F(-2, 3), F(3, 2), F(-3, 2), F(1, 5), F(-1, 5), F(3, 4), F(-3, 4)];
      const o = tryUntil(() => {
        const kind = r.int(1, 3);
        if (kind === 1) {
          const a = r.nz(-7, 7), b = r.nz(-7, 7), c = r.nz(-6, 6), x = r.pick(FR);
          const A = PL([1, 'x'], [a, '']), B = PL([1, 'x'], [b, '']), C = PL([1, 'x'], [c, '']);
          return { e: `${par(A)}${par(B)}-${par(C)}^{2}`, L1: `${par(A)}${par(B)}`, E1: pMul(A, B), L2: `${par(C)}^{2}`, E2: pMul(C, C), S:pSub(pMul(A, B), pMul(C, C)), vals: { x },
            direct: pEval(A, { x }).mul(pEval(B, { x })).sub(pEval(C, { x }).pow(2)), ok: a !== b && a + b - 2 * c !== 0 };
        }
        if (kind === 2) {
          const a = r.nz(-6, 6), b = r.int(1, 6), x = r.pick(FR);
          const A = PL([1, 'x'], [a, '']), B1 = PL([1, 'x'], [b, '']), B2 = PL([1, 'x'], [-b, '']);
          return { e: `${par(A)}^{2}-${par(B1)}${par(B2)}`, L1: `${par(A)}^{2}`, E1: pMul(A, A), L2: `${par(B1)}${par(B2)}`, E2: pMul(B1, B2), S:pSub(pMul(A, A), pMul(B1, B2)), vals: { x },
            direct: pEval(A, { x }).pow(2).sub(pEval(B1, { x }).mul(pEval(B2, { x }))), ok: Math.abs(a) !== b };
        }
        const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), x = r.pick([F(r.nz(-6, 6)), r.pick(FR)]), y = r.pick([F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(2), F(-2), F(3), F(-3)]);
        const A = PL([1, 'x'], [a, 'y']), B = PL([1, 'x'], [b, 'y']), C = PL([1, 'x'], [c, 'y']);
        return { e: `${par(A)}^{2}-${par(B)}${par(C)}`, L1: `${par(A)}^{2}`, E1: pMul(A, A), L2: `${par(B)}${par(C)}`, E2: pMul(B, C), S:pSub(pMul(A, A), pMul(B, C)), vals: { x, y },
          direct: pEval(A, { x, y }).pow(2).sub(pEval(B, { x, y }).mul(pEval(C, { x, y }))), ok: b !== c && 2 * a - b - c !== 0 && a * a - b * c !== 0 && x.d * y.d > 1 };
      }, (z) => z.ok && z.S.size === 2 && pEval(z.S, z.vals).isInt && Math.abs(pEval(z.S, z.vals).n) <= 60);
      const V = pEval(o.S, o.vals);
      chkEq(V, o.direct, 'simp_val');
      const vs = Object.keys(o.vals).map((k) => `$${k}=${tx(o.vals[k])}$`).join('，');
      const vtx = (f) => (f.d === 1 && f.n >= 0 ? `${f.n}` : `(${tx(f)})`);
      const sub = pTerms(o.S).map(([key, c], i) => {
        const mono = cMonoParse(key), vars = Object.keys(mono).sort(), n = c.n, an = Math.abs(n);
        const body = vars.map((w) => `${vtx(o.vals[w])}${mono[w] > 1 ? `^{${mono[w]}}` : ''}`).join('\\times ');
        const t = !vars.length ? `${an}` : an === 1 ? body : `${an}\\times ${body}`;
        return (n < 0 ? '-' : i ? '+' : '') + t;
      }).join('');
      return { q: `${vs} のとき，$${o.e}$ の値を求めなさい。`, a: `$${tx(V)}$`, e: `【考え方】先に式を展開して整理し，同類項をまとめてから代入すると，計算が楽になる。\n$${o.L1}=${pTx(o.E1)}$\n$${o.L2}=${pTx(o.E2)}$\n$${o.e}=(${pTx(o.E1)})-(${pTx(o.E2)})$\n$=${pTx(o.S)}$\n${vs} を代入して\n$${sub}=${tx(V)}$` };
    } });

  /* ---- 面積から辺の長さ（因数分解の利用） ---- */
  T({ id: 'tenkai_x_area_side', unit: 'tenkai', level: 2, sub: 'riyo', name: '長方形・正方形の面積の式から辺の長さを求める（因数分解）', kw: '因数分解 面積 長方形 正方形 辺の長さ 図形 利用',
    instr: Q, sp: 12, pts: 4,
    gen(r) {
      const kind = r.int(1, 3), objs = [];
      if (kind === 2) {        /* 正方形 */
        const a = r.int(1, 9) * (r.chance(0.7) ? 1 : -1), P = PL([1, 'x'], [a, '']), S = pMul(P, P);
        chkFn(S, prodAt([P, P]), 'area_side sq');
        const s = 4.4;
        objs.push(DK.poly([[0, 0], [s, 0], [s, s], [0, s]], [], 'soft'), DK.txt([s / 2, s / 2 + 0.3], plainP(S), { sz: 14 }), DK.txt([s / 2, s / 2 - 0.4], '（cm²）', { sz: 12 }));
        return {
          q: `右の図の正方形の面積は $(${pTx(S)})$ cm² です。この正方形の 1 辺の長さを，$x$ を使って表しなさい。${a < 0 ? `ただし，$x>${-a}$ とします。` : ''}`,
          a: `$${pTx(P)}$ cm`,
          e: `【考え方】正方形の面積は（1 辺）$\\times$（1 辺）だから，面積の式を $(\\ \\ )^{2}$ の形に因数分解する。\n定数項 $${a * a}$ は $${xPn(a)}^{2}$ で，$x$ の係数 $${2 * a}$ は $2\\times ${xPn(a)}$ だから\n$${pTx(S)}=${par(P)}^{2}$\nよって 1 辺は $${pTx(P)}$ cm${a < 0 ? `（$x>${-a}$ だから $${pTx(P)}>0$ で，長さとしてよい）` : ''}`,
          fig: exFit(objs, [], 0.6, 170),
        };
      }
      const a = r.int(1, 8), b = kind === 1 ? tryUntil(() => r.int(1, 9), (x) => x !== a) : r.int(1, 7);
      const H = PL([1, 'x'], [a, '']), W = PL([1, 'x'], [kind === 1 ? b : -b, '']), S = pMul(H, W);
      if (S.size !== 3) return this.gen(r);
      chkFn(S, prodAt([H, W]), 'area_side rect');
      /* 図は形だけ（x は決まっていない）。横が縦より長いか短いかだけを合わせる */
      const wide = (kind === 1 ? b : -b) >= a, w = wide ? 6 : 4.4, h = wide ? 4 : 5.2;
      objs.push(DK.poly([[0, 0], [w, 0], [w, h], [0, h]], [], 'soft'), DK.dimAway([0, 0], [0, h], `(${plainP(H)}) cm`, [w, h / 2], 0.8),
        DK.txt([w / 2, h / 2 + 0.3], plainP(S), { sz: 14 }), DK.txt([w / 2, h / 2 - 0.4], '（cm²）', { sz: 12 }));
      return {
        q: `右の図の長方形の面積は $(${pTx(S)})$ cm² で，縦の長さは $(${pTx(H)})$ cm です。この長方形の横の長さを，$x$ を使って表しなさい。${kind === 3 ? `ただし，$x>${b}$ とします。` : ''}`,
        a: `$${pTx(W)}$ cm`,
        e: `【考え方】長方形の面積は（縦）$\\times$（横）だから，面積の式を因数分解して，縦の長さ $${pTx(H)}$ のほかの因数を見つける。\n$${pTx(S)}$ は，積が $${a * (kind === 1 ? b : -b)}$，和が $${a + (kind === 1 ? b : -b)}$ になる 2 数 $${a}$ と $${kind === 1 ? b : -b}$ で因数分解できて\n$${pTx(S)}=${par(H)}${par(W)}$\n縦が $${pTx(H)}$ cm だから，横は $${pTx(W)}$ cm${kind === 3 ? `（$x>${b}$ だから $${pTx(W)}>0$ で，長さとしてよい）` : ''}`,
        fig: exFit(objs, [], 0.6, 210),
      };
    } });

  /* ---- 共通因数が多項式のとき ---- */
  T({ id: 'tenkai_x_common_poly', unit: 'tenkai', level: 2, sub: 'inshu', name: '共通因数が多項式の因数分解（かっこの式をくくり出す）', kw: '因数分解 共通因数 多項式 かっこ くくる 符号 a-b b-a',
    instr: FAC, grid: 2, sp: 12, pts: 4, rep: 2,
    gen(r) {
      const kind = r.int(1, 3);
      let q, M, N, E, ex;
      if (kind === 1) {        /* c1·x(a+k) + c2(a+k) */
        const [w, m] = r.pick([['x', 'a'], ['a', 'x'], ['y', 'x'], ['x', 'b']]);
        const k = r.nz(-7, 7), c1 = r.int(1, 5), c2 = tryUntil(() => r.nz(-6, 6), (c) => gcd(c1, Math.abs(c)) === 1);
        M = PL([1, m], [k, '']); N = PL([c1, w], [c2, '']);
        q = `${c1 === 1 ? '' : c1}${w}${par(M)}${c2 < 0 ? '-' : '+'}${Math.abs(c2) === 1 ? '' : Math.abs(c2)}${par(M)}`;
        E = pAdd(pMul(pm(c1, w), M), pSc(M, c2));
        ex = `【考え方】どちらの項にもかっこの式 $${par(M)}$ がふくまれているから，これを共通因数としてくくり出す。\n$${q}=${par(M)}\\times ${pPar(pm(c1, w))}+${par(M)}\\times ${pPar(pm(c2, ''))}$`;
      } else if (kind === 2) { /* c1·x(a-b) + c2·y(b-a) */
        const c1 = r.int(1, 4), c2 = tryUntil(() => r.nz(-5, 5), (c) => gcd(c1, Math.abs(c)) === 1);
        M = PL([1, 'a'], [-1, 'b']); N = PL([c1, 'x'], [-c2, 'y']);
        const M2 = PL([1, 'b'], [-1, 'a']);
        q = `${c1 === 1 ? '' : c1}x(a-b)${c2 < 0 ? '-' : '+'}${Math.abs(c2) === 1 ? '' : Math.abs(c2)}y(b-a)`;
        E = pAdd(pMul(pm(c1, 'x'), M), pMul(pm(c2, 'y'), M2));
        ex = `【考え方】$b-a=-(a-b)$ と直して，$(a-b)$ を共通因数にする。\n$${q}=${c1 === 1 ? '' : c1}x(a-b)${-c2 < 0 ? '-' : '+'}${Math.abs(c2) === 1 ? '' : Math.abs(c2)}y(a-b)$\n共通因数 $(a-b)$ をくくり出すと`;
      } else {                 /* c1·x(x+k) + c2(x+k) */
        const k = r.nz(-7, 7), c1 = r.int(1, 4), c2 = tryUntil(() => r.nz(-7, 7), (c) => c !== c1 * k && gcd(c1, Math.abs(c)) === 1);
        M = PL([1, 'x'], [k, '']); N = PL([c1, 'x'], [c2, '']);
        q = `${c1 === 1 ? '' : c1}x${par(M)}${c2 < 0 ? '-' : '+'}${Math.abs(c2) === 1 ? '' : Math.abs(c2)}${par(M)}`;
        E = pAdd(pMul(pm(c1, 'x'), M), pSc(M, c2));
        ex = `【考え方】どちらの項にもかっこの式 $${par(M)}$ がふくまれているから，これを共通因数としてくくり出す。\n$${q}=${par(M)}\\times ${pPar(pm(c1, 'x'))}+${par(M)}\\times ${pPar(pm(c2, ''))}$`;
      }
      chkFn(E, prodAt([M, N]), 'common_poly');
      return { q: `$${q}$`, a: `$${par(M)}${par(N)}$`, e: `${ex}\n$=${par(M)}${par(N)}$` };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 項を組み合わせて公式を使う展開 ---- */
  T({ id: 'tenkai_x_regroup_expand', unit: 'tenkai', level: 3, sub: 'tenkai', name: 'いろいろな展開（項を組み合わせる・3 つの項の平方・4 つの式の積）', kw: '展開 置き換え 組み合わせ 和と差 3項の平方 (x+y-3)(x-y+3) (x+1)(x+2)(x+3)(x+4)',
    instr: EXP, grid: 2, sp: 20, pts: 5,
    gen(r) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), s = r.nz(-6, 6), mode = r.int(1, 2);
        /* mode1：(u+(v+s))(u-(v+s))，mode2：((u+s)+v)((u+s)-v) */
        const A = mode === 1 ? PL([1, u], [1, v], [s, '']) : PL([1, u], [1, v], [s, '']);
        const B = mode === 1 ? PL([1, u], [-1, v], [-s, '']) : PL([1, u], [-1, v], [s, '']);
        const R = pMul(A, B);
        chkFn(R, prodAt([A, B]), 'regroup1');
        const T = mode === 1 ? PL([1, v], [s, '']) : PL([1, u], [s, '']), TT = pMul(T, T);
        return { q: `$${par(A)}${par(B)}$`, a: `$${pTx(R)}$`, e: mode === 1
          ? `【考え方】$${pTx(T)}$ を 1 つのまとまりとみて，$(A+B)(A-B)=A^{2}-B^{2}$ の形にする。\n$=\\{${u}+(${pTx(T)})\\}\\{${u}-(${pTx(T)})\\}$\n$=${u}^{2}-(${pTx(T)})^{2}$\n$=${u}^{2}-(${pTx(TT)})$\n$=${pTx(R)}$`
          : `【考え方】$${pTx(T)}$ を 1 つのまとまりとみて，$(A+B)(A-B)=A^{2}-B^{2}$ の形にする。\n$=\\{(${pTx(T)})+${v}\\}\\{(${pTx(T)})-${v}\\}$\n$=(${pTx(T)})^{2}-${v}^{2}$\n$=(${pTx(TT)})-${v}^{2}$\n$=${pTx(R)}$` };
      }
      if (kind === 2) {
        const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), A = PL([1, u], [r.pick([1, -1, 2, -2, 3, -3]), v], [r.nz(-5, 5), '']), R = pMul(A, A);
        chkFn(R, prodAt([A, A]), 'regroup2');
        const t = [pm(1, u), pm(A.get(v).n, v), pm(A.get('').n, '')];
        return { q: `$${par(A)}^{2}$`, a: `$${pTx(R)}$`, e: `【考え方】3 つの項の和の 2 乗の公式を使う。\n$(A+B+C)^{2}=A^{2}+B^{2}+C^{2}+$\n$2AB+2BC+2CA$\n$A=${pTx(t[0])}$，$B=${pTx(t[1])}$，$C=${pTx(t[2])}$ として\n${xLn([...t.map(xSq), `2\\times ${xPn2(t[0])}\\times ${xPn2(t[1])}`, `2\\times ${xPn2(t[1])}\\times ${xPn2(t[2])}`, `2\\times ${xPn2(t[2])}\\times ${xPn2(t[0])}`], 3)}\n$=${pTx(R)}$` };
      }
      const o = tryUntil(() => { const ps = r.sample([-4, -3, -2, -1, 1, 2, 3, 4, 5], 4).sort((m, n) => m - n); return ps; },
        ([p, q, s, t]) => p + t === q + s);
      const fs = o.map((c) => PL([1, 'x'], [c, ''])), R = fs.reduce((acc, f) => pMul(acc, f), pm(1, ''));
      chkFn(R, prodAt(fs), 'regroup4');
      if ([...R.values()].some((c) => Math.abs(c.n) > 60)) return this.gen(r);
      const sh = r.shuffle([0, 1, 2, 3]);
      const [p0, q0, s0, t0] = o, T0 = p0 + t0, xt = T0 === 0 ? '' : xCo(T0, 'x'), Mx = `x^{2}${xt}`, c1 = p0 * t0, c2 = q0 * s0, cs = c1 + c2, cm = (c) => (c === 1 ? '+M' : c === -1 ? '-M' : c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c)}M`);
      return { q: `$${sh.map((i) => par(fs[i])).join('')}$`, a: `$${pTx(R)}$`, e: `【考え方】かける順序を変えて，$x$ の係数が同じになる組み合わせをつくり，$${Mx}=M$ とおく。\n$${p0}+${xPn(t0)}=${xPn(q0)}+${xPn(s0)}=${T0}$ だから，$(x${sn(p0)})(x${sn(t0)})$ と $(x${sn(q0)})(x${sn(s0)})$ を組み合わせる。\n$(x${sn(p0)})(x${sn(t0)})(x${sn(q0)})(x${sn(s0)})$\n$=(${Mx}${sn(c1)})(${Mx}${sn(c2)})$\n$=(M${sn(c1)})(M${sn(c2)})$\n$=M^{2}${cm(cs)}${sn(c1 * c2)}$\n$M=${Mx}$ をもとにもどすと\n$=(${Mx})^{2}${cs === 1 ? `+(${Mx})` : cs === -1 ? `-(${Mx})` : cs === 0 ? '' : `${cs > 0 ? '+' : '-'}${Math.abs(cs)}(${Mx})`}${sn(c1 * c2)}$\n展開して整理すると $${pTx(R)}$` };
    } });

  /* ---- 項を組み合わせる因数分解 ---- */
  T({ id: 'tenkai_x_factor_group', unit: 'tenkai', level: 3, sub: 'inshu', name: 'いろいろな因数分解（項を組み合わせる）', kw: '因数分解 組み合わせ 項 x^2+6x+9-y^2 xy+3x-2y-6 和と差 平方 くくる',
    instr: FAC, grid: 2, sp: 20, pts: 5,
    gen(r) {
      const [u, v] = r.pick([['x', 'y'], ['a', 'b']]), kind = r.int(1, 5);
      let fs, ex;
      const AB = '$A^{2}-B^{2}=(A+B)(A-B)$';
      if (kind === 1) {                                                                                                          /* (u+s)²−v² */
        const s = r.nz(-6, 6); fs = [PL([1, u], [1, v], [s, '']), PL([1, u], [-1, v], [s, ''])];
        const L = PL([1, u], [s, '']);
        ex = `【考え方】平方の形になる項を組み合わせて，${AB} を使う。\n$${pTx(pMul(L, L))}$ の部分は $(${pTx(L)})^{2}$ になるから\n$${pTx(pMul(fs[0], fs[1]))}$\n$=(${pTx(L)})^{2}-${v}^{2}$\n$=\\{(${pTx(L)})+${v}\\}\\{(${pTx(L)})-${v}\\}$`;
      } else if (kind === 2) {                                                                                                   /* u²−(v−s)² */
        const s = r.int(1, 6); fs = [PL([1, u], [1, v], [-s, '']), PL([1, u], [-1, v], [s, ''])];
        const L = PL([1, v], [-s, '']);
        ex = `【考え方】平方の形になる項を，マイナスをつけてかっこでまとめ，${AB} を使う。\n$${pTx(pNeg(pMul(L, L)))}$ の部分は $-(${pTx(L)})^{2}$ になるから\n$${pTx(pMul(fs[0], fs[1]))}$\n$=${u}^{2}-(${pTx(L)})^{2}$\n$=\\{${u}+(${pTx(L)})\\}\\{${u}-(${pTx(L)})\\}$`;
      } else if (kind === 3) {                                                                                                   /* uv+pu+qv+pq */
        const p = r.nz(-6, 6), q = tryUntil(() => r.nz(-6, 6), (z) => Math.abs(z) !== Math.abs(p)); fs = [PL([1, u], [q, '']), PL([1, v], [p, ''])];
        ex = `【考え方】項を 2 つずつ組み合わせて共通因数をくくり出し，同じ形のかっこをつくる。\n$${pTx(pMul(fs[0], fs[1]))}=${u}(${pTx(fs[1])})${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}(${pTx(fs[1])})$\n共通因数 $(${pTx(fs[1])})$ をくくり出すと`;
      } else if (kind === 4) {                                                                                                   /* (u−v)²−c² */
        const c = r.int(1, 7); fs = [PL([1, u], [-1, v], [c, '']), PL([1, u], [-1, v], [-c, ''])];
        const L = PL([1, u], [-1, v]);
        ex = `【考え方】平方の形になる項をまとめて，${AB} を使う。\n$${pTx(pMul(L, L))}$ の部分は $(${pTx(L)})^{2}$ になるから\n$${pTx(pMul(fs[0], fs[1]))}$\n$=(${pTx(L)})^{2}-${c}^{2}$\n$=\\{(${pTx(L)})+${c}\\}\\{(${pTx(L)})-${c}\\}$`;
      } else {                                                                                                                   /* u²−v²+ku−kv */
        const k = r.nz(-6, 6); fs = [PL([1, u], [-1, v]), PL([1, u], [1, v], [k, ''])];
        ex = `【考え方】$${u}^{2}-${v}^{2}$ と $${xCo(k, u).replace(/^\+/, '')}${xCo(-k, v)}$ に分け，どちらにも $(${u}-${v})$ が出てくるようにする。\n$${pTx(pMul(fs[0], fs[1]))}=(${u}+${v})(${u}-${v})${k < 0 ? '-' : '+'}${Math.abs(k) === 1 ? '' : Math.abs(k)}(${u}-${v})$\n共通因数 $(${u}-${v})$ をくくり出すと`;
      }
      const E = fs.reduce((acc, f) => pMul(acc, f), pm(1, ''));
      chkFn(E, prodAt(fs), 'factor_group');
      return { q: `$${pTx(E)}$`, a: `$${fs.map(par).join('')}$`, e: `${ex}\n$=${fs.map(par).join('')}$` };
    } });

  /* ---- 展開して整理してから因数分解 ---- */
  T({ id: 'tenkai_x_expand_then_factor', unit: 'tenkai', level: 3, sub: 'inshu', name: '展開して整理してから因数分解する', kw: '因数分解 展開 整理 (x+2)(x-6)+16 かっこをはずす いろいろな因数分解',
    instr: FAC, grid: 2, sp: 18, pts: 5,
    gen(r) {
      const kind = r.int(1, 3);
      let q, E, fs, pp, ss;
      if (kind === 1) {
        const o = tryUntil(() => {
          const p = r.nz(-7, 7), s = r.nz(-7, 7), a = r.nz(-8, 8), b = p + s - a, c = p * s - a * b;
          return { p, s, a, b, c };
        }, (z) => z.b !== 0 && z.c !== 0 && Math.abs(z.c) <= 30 && !((z.a === z.p && z.b === z.s) || (z.a === z.s && z.b === z.p)) && z.a !== z.b);
        const { p, s, a, b, c } = o;
        q = `(x${sn(a)})(x${sn(b)})${sn(c)}`;
        E = pAdd(pMul(PL([1, 'x'], [a, '']), PL([1, 'x'], [b, ''])), pm(c, ''));
        fs = [PL([1, 'x'], [Math.max(p, s), '']), PL([1, 'x'], [Math.min(p, s), ''])];
        pp = p; ss = s;
      } else if (kind === 2) {
        const o = tryUntil(() => { const a = r.int(2, 6), t = r.pick([1, 2, 3, 4, 6, 8, 9].filter((d) => (a * a) % d === 0 && d !== a)); return { a, p: t * r.sign(), aa: a * a }; },
          (z) => z.p !== 0 && Math.abs(z.p) !== z.a);
        const { a, p, aa } = o, s = -aa / p, m = p + s;
        q = `(x+${a})(x-${a})${m < 0 ? '-' : '+'}${Math.abs(m) === 1 ? '' : Math.abs(m)}x`;
        E = pAdd(pMul(PL([1, 'x'], [a, '']), PL([1, 'x'], [-a, ''])), pm(m, 'x'));
        fs = [PL([1, 'x'], [Math.max(p, s), '']), PL([1, 'x'], [Math.min(p, s), ''])];
        pp = p; ss = s;
      } else {
        const o = tryUntil(() => {
          const p = r.nz(-6, 6), s = r.nz(-6, 6), a = r.nz(-6, 6), P = p * s;
          if (P % a !== 0) return null;
          const b = P / a, k = p + s - a - b;
          return { p, s, a, b, k };
        }, (z) => z && z.k !== 0 && Math.abs(z.b) <= 9 && !((z.a === z.p && z.b === z.s) || (z.a === z.s && z.b === z.p)) && z.a !== z.b);
        const { p, s, a, b, k } = o;
        q = `(x${cv(a, 'y')})(x${cv(b, 'y')})${cv(k, 'xy')}`;
        E = pAdd(pMul(PL([1, 'x'], [a, 'y']), PL([1, 'x'], [b, 'y'])), pm(k, 'xy'));
        fs = p === s ? null : [PL([1, 'x'], [Math.max(p, s), 'y']), PL([1, 'x'], [Math.min(p, s), 'y'])];
        if (!fs) fs = [PL([1, 'x'], [p, 'y']), PL([1, 'x'], [p, 'y'])];
        pp = p; ss = s;
      }
      chkFn(E, prodAt(fs), 'expand_then_factor');
      const ans = pEq(fs[0], fs[1]) ? `${par(fs[0])}^{2}` : fs.map(par).join('');
      const Ec = [...E.values()].length;
      return { q: `$${q}$`, a: `$${ans}$`, e: `【考え方】まずかっこをはずして整理し，因数分解の公式が使える形にする。\n$${q}$ を展開して整理すると\n$=${pTx(E)}$\n${kind === 3 ? '$y$ を数のようにみて，' : ''}積が $${pp * ss}$，和が $${pp + ss}$ になる 2 数は $${pp}$ と $${ss}$ だから\n$${pTx(E)}=${ans}$` };
    } });

  /* ---- 縦を長く・横を短くしたときの面積の変化 ---- */
  T({ id: 'tenkai_x_square_change', unit: 'tenkai', level: 3, sub: 'riyo', name: '正方形の辺の長さを変えたときの面積の変化（説明）', kw: '正方形 長方形 面積 変化 和と差の積 説明 周の長さ 何倍',
    instr: Q, sp: 30, pts: 6,
    gen(r) {
      const kind = r.int(1, 2), a = kind === 1 ? r.int(1, 6) : r.int(2, 6);
      if (kind === 1) {
        /* 検算：x にいくつか数を入れて差が a² */
        [a + 1, a + 4, 20].forEach((x) => chkEq(x * x - (x + a) * (x - a), a * a, 'square_change1'));
        const X = 3.4, d = 1, ox = X + 2.4, objs = [
          DK.poly([[0, 0], [X, 0], [X, X], [0, X]], [], 'soft'), DK.dimAway([0, 0], [X, 0], 'x cm', [X / 2, X], 0.7), DK.dimAway([0, 0], [0, X], 'x cm', [X, X / 2], 0.7),
          DK.poly([[ox, 0], [ox + X - d, 0], [ox + X - d, X + d], [ox, X + d]], [], 'soft'), DK.dimAway([ox, 0], [ox + X - d, 0], `(x−${a}) cm`, [ox, X], 0.7), DK.dimAway([ox + X - d, 0], [ox + X - d, X + d], `(x+${a}) cm`, [ox, X / 2], 0.7),
          DK.txt([X / 2, X / 2], '正方形', { sz: 13 }), DK.txt([ox + (X - d) / 2, (X + d) / 2], '長方形', { sz: 13 }),
        ];
        return {
          q: `右の図のように，1 辺が $x$ cm の正方形の縦を ${a} cm 長くし，横を ${a} cm 短くして長方形をつくります。長方形の面積は，もとの正方形の面積と比べて，どれだけ大きいか，または小さいかを答えなさい。また，そのわけを説明しなさい。ただし，$x>${a}$ とします。`,
          a: `${a * a} cm² 小さい。（説明）長方形の面積は $(x+${a})(x-${a})=x^{2}-${a * a}$（cm²），正方形の面積は $x^{2}$ cm² だから，長方形の面積は正方形の面積より ${a * a} cm² 小さい。`,
          e: `【考え方】長方形の縦と横を $x$ で表し，面積を展開して，正方形の面積 $x^{2}$ と比べる。\n縦は $(x+${a})$ cm，横は $(x-${a})$ cm だから，面積は $(x+${a})(x-${a})=x^{2}-${a * a}$（cm²）\n正方形の面積 $x^{2}$ cm² との差は $x^{2}-(x^{2}-${a * a})=${a * a}$ だから，長方形の方が ${a * a} cm² 小さい。`,
          fig: exFit(objs, [], 0.9, 250),
        };
      }
      [a + 1, a + 3, 15].forEach((x) => chkEq(((x + a) ** 2 - (x - a) ** 2) / (4 * x), a, 'square_change2'));
      return {
        q: `1 辺が $x$ cm の正方形 P があります。P の各辺を ${a} cm ずつ長くした正方形を Q，${a} cm ずつ短くした正方形を R とします。Q の面積と R の面積の差は，P の周の長さの何倍ですか。式を使って説明しなさい。ただし，$x>${a}$ とします。`,
        a: `${a} 倍。（説明）Q と R の面積の差は $(x+${a})^{2}-(x-${a})^{2}=(x^{2}+${2 * a}x+${a * a})-(x^{2}-${2 * a}x+${a * a})=${4 * a}x$（cm²）。P の周の長さは $4x$ cm で，$${4 * a}x=${a}\\times 4x$ だから，${a} 倍である。`,
        e: `【考え方】Q，R の 1 辺の長さを $x$ で表して面積を展開し，差を $4x$（P の周の長さ）と比べる。\nQ の 1 辺は $x+${a}$，R の 1 辺は $x-${a}$ だから，面積の差は\n$(x+${a})^{2}-(x-${a})^{2}=(x^{2}+${2 * a}x+${a * a})-(x^{2}-${2 * a}x+${a * a})=${4 * a}x$（cm²）\nP の周の長さは $4x$ cm で，$${4 * a}x=${a}\\times 4x$ だから，${a} 倍である。`,
      };
    } });

  /* ---- 整数の性質の説明（いろいろ） ---- */
  T({ id: 'tenkai_x_int_prop', unit: 'tenkai', level: 3, sub: 'riyo', name: '整数の性質を式の展開で説明する（連続する整数・奇数・偶数）', kw: '説明 連続する整数 奇数 偶数 2乗 積 差 倍数 展開 文字式',
    instr: Q, sp: 32, pts: 6,
    gen(r) {
      const kind = r.int(1, 6), NS = [-4, -1, 0, 1, 2, 5, 9, 12];
      if (kind === 1) {
        NS.forEach((n) => chkEq((n + 1) ** 2 - (n - 1) ** 2, 4 * n, 'int1'));
        return { q: '連続する 3 つの整数で，いちばん大きい数の 2 乗からいちばん小さい数の 2 乗をひいた差は，まん中の数の 4 倍になります。このことを，まん中の数を $n$ として説明しなさい。',
          a: '3 つの整数は $n-1$，$n$，$n+1$ と表せる。$(n+1)^{2}-(n-1)^{2}=(n^{2}+2n+1)-(n^{2}-2n+1)=4n$ だから，まん中の数の 4 倍になる。',
          e: '【考え方】まん中の数を $n$ とすると，いちばん大きい数は $n+1$，いちばん小さい数は $n-1$ と表せる。\n$(n+1)^{2}-(n-1)^{2}$ を展開して整理し，$4\\times n$ の形（まん中の数の 4 倍）になることを示す。' };
      }
      if (kind === 2) {
        NS.forEach((n) => chkEq((n + 1) * (n + 2) - n * (n + 3), 2, 'int2'));
        return { q: '連続する 4 つの整数で，まん中の 2 つの数の積から両はしの 2 つの数の積をひいた差は，いつも 2 になります。このことを，いちばん小さい数を $n$ として説明しなさい。',
          a: '4 つの整数は $n$，$n+1$，$n+2$，$n+3$ と表せる。$(n+1)(n+2)-n(n+3)=(n^{2}+3n+2)-(n^{2}+3n)=2$ だから，いつも 2 になる。',
          e: '【考え方】いちばん小さい数を $n$ とすると，4 つの数は $n$，$n+1$，$n+2$，$n+3$ と表せる。\nまん中の 2 つの数の積 $(n+1)(n+2)$ から，両はしの 2 つの数の積 $n(n+3)$ をひいた式を展開して整理し，文字が消えて 2 になることを示す。' };
      }
      if (kind === 3) {
        const m = r.int(2, 5);
        NS.forEach((n) => chkEq((n - m) * (n + m) + m * m, n * n, 'int3'));
        return { q: `差が ${2 * m} である 2 つの整数の積に ${m * m} をたすと，その 2 つの整数のまん中の整数の 2 乗になります。このことを，まん中の整数を $n$ として説明しなさい。`,
          a: `2 つの整数は $n-${m}$，$n+${m}$ と表せる。$(n-${m})(n+${m})+${m * m}=n^{2}-${m * m}+${m * m}=n^{2}$ だから，まん中の整数の 2 乗になる。`,
          e: `【考え方】まん中の整数を $n$ とすると，差が ${2 * m} である 2 つの整数は $n-${m}$，$n+${m}$ と表せる。\n積 $(n-${m})(n+${m})$ に ${m * m} をたした式を展開して整理し，$n^{2}$ になることを示す。` };
      }
      if (kind === 4) {
        NS.forEach((n) => chkEq((2 * n + 1) ** 2 - (2 * n - 1) * (2 * n + 3), 4, 'int4'));
        return { q: '連続する 3 つの奇数で，まん中の数の 2 乗から両はしの 2 つの数の積をひいた差は，いつも 4 になります。このことを，整数 $n$ を使って説明しなさい。',
          a: '3 つの奇数は $2n-1$，$2n+1$，$2n+3$ と表せる。$(2n+1)^{2}-(2n-1)(2n+3)=(4n^{2}+4n+1)-(4n^{2}+4n-3)=4$ だから，いつも 4 になる。',
          e: '【考え方】連続する 3 つの奇数は，整数 $n$ を使って $2n-1$，$2n+1$，$2n+3$ と表せる（まん中は $2n+1$）。\nまん中の数の 2 乗 $(2n+1)^{2}$ から，両はしの数の積 $(2n-1)(2n+3)$ をひいた式を展開して整理し，文字が消えて 4 になることを示す。' };
      }
      if (kind === 5) {
        NS.forEach((n) => chkEq((2 * n + 2) ** 2 - (2 * n) ** 2, 2 * (2 * n + 2 * n + 2), 'int5'));
        return { q: '連続する 2 つの偶数で，大きい方の 2 乗から小さい方の 2 乗をひいた差は，その 2 つの偶数の和の 2 倍になります。このことを，整数 $n$ を使って説明しなさい。',
          a: '2 つの偶数は $2n$，$2n+2$ と表せる。$(2n+2)^{2}-(2n)^{2}=(4n^{2}+8n+4)-4n^{2}=8n+4=2(4n+2)$。2 つの偶数の和は $2n+(2n+2)=4n+2$ だから，差は和の 2 倍である。',
          e: '【考え方】連続する 2 つの偶数は，整数 $n$ を使って $2n$，$2n+2$ と表せる。\n$(2n+2)^{2}-(2n)^{2}$ を展開して整理し，$2\\times$（2 つの偶数の和 $2n+(2n+2)$）の形になることを示す。' };
      }
      NS.forEach((n) => chkEq((3 * n) ** 2 % 9, 0, 'int6'));
      return { q: '連続する 3 つの整数の和の 2 乗は，9 の倍数になります。このことを，まん中の数を $n$ として説明しなさい。',
        a: '3 つの整数は $n-1$，$n$，$n+1$ と表せる。和は $(n-1)+n+(n+1)=3n$ だから，和の 2 乗は $(3n)^{2}=9n^{2}$。$n^{2}$ は整数だから，$9n^{2}$ は 9 の倍数である。',
        e: '【考え方】まん中の数を $n$ とすると，3 つの整数は $n-1$，$n$，$n+1$ と表せる。\nまず 3 つの数の和を $n$ で表す。それを 2 乗して，$9\\times$（整数）の形になることを示す。' };
    } });

  /* ---- 数の計算のくふう（応用） ---- */
  T({ id: 'tenkai_x_numcalc_adv', unit: 'tenkai', level: 3, sub: 'riyo', name: '乗法公式・因数分解を使った数の計算（応用）', kw: '計算 工夫 くふう 乗法公式 因数分解 平方 和と差 3.14 大きな数',
    instr: KUFU, grid: 2, sp: 16, pts: 5,
    gen(r) {
      const kind = r.int(1, 5);
      if (kind === 1) {
        const S = r.pick([100, 100, 50]), a = r.int(Math.ceil(S / 2) + 3, S - 3), b = S - a;
        chkEq(a * a + 2 * a * b + b * b, S * S, 'nc1');
        return { q: `$${a}^{2}+2\\times ${a}\\times ${b}+${b}^{2}$`, a: `$${S * S}$`, e: `【考え方】$A^{2}+2AB+B^{2}=(A+B)^{2}$ の形になっているから，先に因数分解する。\n$${a}^{2}+2\\times ${a}\\times ${b}+${b}^{2}=(${a}+${b})^{2}$\n$=${S}^{2}=${S * S}$` };
      }
      if (kind === 2) {
        const D = r.pick([100, 100, 50, 30]), b = r.int(2, 9), a = D + b;
        chkEq(a * a - 2 * a * b + b * b, D * D, 'nc2');
        return { q: `$${a}^{2}-2\\times ${a}\\times ${b}+${b}^{2}$`, a: `$${D * D}$`, e: `【考え方】$A^{2}-2AB+B^{2}=(A-B)^{2}$ の形になっているから，先に因数分解する。\n$${a}^{2}-2\\times ${a}\\times ${b}+${b}^{2}=(${a}-${b})^{2}$\n$=${D}^{2}=${D * D}$` };
      }
      if (kind === 3) {
        const n = r.int(1001, 2999), k = r.int(1, 4);
        chkEq(n * n - (n - k) * (n + k), k * k, 'nc3');
        return { q: `$${n}^{2}-${n - k}\\times ${n + k}$`, a: `$${k * k}$`, e: `【考え方】$${n - k}\\times ${n + k}=(${n}-${k})(${n}+${k})$ と考えて，乗法公式 $(x-a)(x+a)=x^{2}-a^{2}$ を使う。\n$${n}^{2}-${n - k}\\times ${n + k}=${n}^{2}-(${n}^{2}-${k}^{2})$\n$=${n}^{2}-${n}^{2}+${k * k}=${k * k}$` };
      }
      if (kind === 4) {
        const n = r.int(101, 2999);
        chkEq(n * n - (n - 1) * (n - 1), 2 * n - 1, 'nc4');
        return { q: `$${n}^{2}-${n - 1}^{2}$`, a: `$${2 * n - 1}$`, e: `【考え方】$A^{2}-B^{2}=(A+B)(A-B)$ を使うと，差 $A-B$ が 1 になって計算が楽になる。\n$${n}^{2}-${n - 1}^{2}=(${n}+${n - 1})(${n}-${n - 1})$\n$=${2 * n - 1}\\times 1=${2 * n - 1}$` };
      }
      const [s, d] = r.pick([[10, 2], [10, 4], [10, 6], [20, 2], [20, 4], [20, 6], [30, 2], [30, 4], [20, 8], [10, 8], [20, 10]]);
      const a = (s + d) / 2, b = (s - d) / 2, P = s * d, val = F(314 * P, 100);
      chkEq(F(314 * (a * a - b * b), 100), val, 'nc5');
      return { q: `$3.14\\times ${a}^{2}-3.14\\times ${b}^{2}$`, a: `$${decStr(val)}$`, e: `【考え方】$3.14$ を共通因数としてくくり出し，かっこの中に $A^{2}-B^{2}=(A+B)(A-B)$ を使う。\n$3.14\\times ${a}^{2}-3.14\\times ${b}^{2}=3.14\\times (${a}^{2}-${b}^{2})$\n$=3.14\\times (${a}+${b})(${a}-${b})=3.14\\times ${a + b}\\times ${a - b}$\n$=3.14\\times ${P}=${decStr(val)}$` };
    } });

  /* ---- 読みまちがえた因数分解から正しい式 ---- */
  T({ id: 'tenkai_x_misread', unit: 'tenkai', level: 3, sub: 'inshu', name: '係数を読みまちがえた因数分解から，もとの式を正しく因数分解する', kw: '因数分解 読みまちがい 係数 定数項 和と積 x^2+ax+b',
    instr: Q, sp: 18, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const p = r.nz(-9, 9), q = r.nz(-9, 9), S = p + q, P = p * q;
        const divs = []; for (let d = -Math.abs(P); d <= Math.abs(P); d++) if (d !== 0 && P % d === 0) divs.push(d);
        const rA = r.pick(divs), sA = P / rA;
        const tB = r.nz(-9, 9), uB = S - tB;
        return { p, q, S, P, rA, sA, tB, uB };
      }, (z) => z.S !== 0 && z.rA + z.sA !== z.S && z.rA < z.sA && Math.abs(z.rA) <= 12 && Math.abs(z.sA) <= 12
        && z.uB !== 0 && z.tB * z.uB !== z.P && z.tB <= z.uB && Math.abs(z.uB) <= 12 && z.p <= z.q && z.p !== z.q && Math.abs(z.P) >= 4);
      const { p, q, S, P, rA, sA, tB, uB } = o;
      const L = (c) => PL([1, 'x'], [c, '']);
      /* 検算：A さんの式の定数項・B さんの式の x の係数をもとの式と照らす */
      const EA = pMul(L(rA), L(sA)), EB = pMul(L(tB), L(uB)), E = PL([1, 'x2'], [EB.get('x') ? EB.get('x').n : 0, 'x'], [EA.get('') ? EA.get('').n : 0, '']);
      chkFn(E, prodAt([L(q), L(p)]), 'misread');
      const ord = r.chance(0.5);
      const fA = `${par(L(ord ? rA : sA))}${par(L(ord ? sA : rA))}`, fB = `${par(L(tB))}${par(L(uB))}`;
      return {
        q: `式 $x^{2}+ax+b$ を因数分解するのに，A さんは $x$ の係数 $a$ だけを読みまちがえて $${fA}$ とし，B さんは定数項 $b$ だけを読みまちがえて $${fB}$ としました。もとの式 $x^{2}+ax+b$ を正しく因数分解しなさい。`,
        a: `$${par(L(q))}${par(L(p))}$`,
        e: `【考え方】A さんは $a$ だけ，B さんは $b$ だけを読みまちがえたから，A さんの式の定数項は $b$ に，B さんの式の $x$ の係数は $a$ に，それぞれ等しい。\nA さんの式の定数項は $${xPn(rA)}\\times ${xPn(sA)}=${P}$ だから $b=${P}$\nB さんの式の $x$ の係数は $${tB}+${xPn(uB)}=${S}$ だから $a=${S}$\nもとの式は $${pTx(E)}$ だから，積が $${P}$，和が $${S}$ になる 2 数を求めて $${par(L(q))}${par(L(p))}$`,
      };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- かけ算九九の表の 4 つの数 ---- */
  T({ id: 'tenkai_x_big_kuku', kind: 'block', unit: 'tenkai', level: 3, sub: 'riyo', name: 'かけ算九九の表で囲んだ 4 つの数（説明・大問）', kw: '九九 表 囲む 4つの数 和 差 説明 展開 文字式',
    gen(r) {
      const a = r.int(1, 8), b = r.int(1, 8), k = r.pick([3, 4]), m = k - 1;
      const TL = a * b, TR = a * (b + 1), BL = (a + 1) * b, BR = (a + 1) * (b + 1);
      chkEq(TL + BR - TR - BL, 1, 'kuku1');
      for (let s = 1; s + m <= 9; s++) for (let t = 1; t + m <= 9; t++) chkEq(s * t + (s + m) * (t + m) - s * (t + m) - (s + m) * t, m * m, 'kukuk');
      const objs = [];
      for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) {
        const y0 = 9 - i, hd = i === 0 || j === 0;
        objs.push(DK.poly([[j, y0], [j + 1, y0], [j + 1, y0 + 1], [j, y0 + 1]], [], hd ? 'soft' : 'none', { w: 0.7 }));
        objs.push(DK.txt([j + 0.5, y0 + 0.5], i === 0 && j === 0 ? '×' : i === 0 ? String(j) : j === 0 ? String(i) : String(i * j), { sz: 11 }));
      }
      objs.push(DK.poly([[b, 8 - a], [b + 2, 8 - a], [b + 2, 10 - a], [b, 10 - a]], [], 'none', { w: 2.8 }));
      return {
        instr: '右の図は，かけ算九九の表で，左の列の数に上の行の数をかけた答えが並んでいます。この表の中の，太線のように縦 2 つ，横 2 つに並ぶ 4 つの数を正方形で囲みます。',
        fig: DK.fig(10, 10, 22, objs),
        items: [
          { q: '太線で囲んだ 4 つの数について，左上の数と右下の数の和から，右上の数と左下の数の和をひいた差を求めなさい。',
            a: '1', e: `【考え方】囲んだ 4 つの数の和をそれぞれ求めて，ひく。\n左上と右下の和は $${TL}+${BR}=${TL + BR}$，右上と左下の和は $${TR}+${BL}=${TR + BL}$\nその差は $${TL + BR}-${TR + BL}=1$`, sp: 8, pts: 3, lv: 1 },
          { q: '囲んだ 4 つの数の左上の数が，左の列の数 $a$ に上の行の数 $b$ をかけた $ab$ であるとします。右上の数，左下の数，右下の数を，それぞれ $a$，$b$ を使って表しなさい。',
            a: '右上 $a(b+1)$，左下 $(a+1)b$，右下 $(a+1)(b+1)$', e: '【考え方】表の数は（左の列の数）$\\times$（上の行の数）で，右へ 1 つ進むと上の行の数が 1 ふえ，下へ 1 つ進むと左の列の数が 1 ふえる。\n右上は，左上の右どなりだから，左の列の数は $a$，上の行の数は $b+1$ で $a(b+1)$\n左下は，左上の真下だから，左の列の数は $a+1$，上の行の数は $b$ で $(a+1)b$\n右下は，左の列の数が $a+1$，上の行の数が $b+1$ で $(a+1)(b+1)$', sp: 10, pts: 4, lv: 2 },
          { q: 'どこを囲んでも，左上の数と右下の数の和から，右上の数と左下の数の和をひいた差は，いつも 1 になります。このわけを，$a$，$b$ を使って説明しなさい。',
            a: '$\\{ab+(a+1)(b+1)\\}-\\{a(b+1)+(a+1)b\\}=(ab+ab+a+b+1)-(ab+a+ab+b)=1$ だから，いつも 1 になる。', e: '【考え方】4 つの数を $a$，$b$ で表し，「左上＋右下」から「右上＋左下」をひいた式を展開して整理し，文字が消えて 1 になることを示す。\n左上 $ab$，右上 $a(b+1)$，左下 $(a+1)b$，右下 $(a+1)(b+1)$ をそれぞれ展開して，同類項をまとめる。', sp: 30, pts: 5, lv: 3 },
          { q: `この表の中の，縦 ${k} つ，横 ${k} つに並ぶ ${k * k} 個の数を正方形で囲み，その四すみの 4 つの数について，左上の数と右下の数の和から，右上の数と左下の数の和をひきます。この差は，どこを囲んでもいつも同じ数になります。その数を求めなさい。`,
            a: `${m * m}`, e: `【考え方】四すみの 4 つの数を $a$，$b$ で表し，差を展開して整理する。\n左上を $ab$ とすると，右へ ${m} 進んだ右上は $a(b+${m})$，下へ ${m} 進んだ左下は $(a+${m})b$，右下は $(a+${m})(b+${m})$\n$\\{ab+(a+${m})(b+${m})\\}-\\{a(b+${m})+(a+${m})b\\}$\n$=(2ab+${m}a+${m}b+${m * m})-(2ab+${m}a+${m}b)=${m * m}$`, sp: 16, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 長方形の土地と十字の道 ---- */
  T({ id: 'tenkai_x_big_cross', kind: 'block', unit: 'tenkai', level: 3, sub: 'riyo', name: '長方形の土地に十字の道をつくったときの面積（大問）', kw: '道 面積 長方形 土地 花だん 十字 展開 文字式 幅',
    gen(r) {
      const o = tryUntil(() => ({ A: r.int(8, 20), B: r.int(12, 30) }), (z) => z.A < z.B && z.A * 2 > z.B);
      const { A, B } = o;
      /* 検算：道の面積を「縦の道＋横の道−重なり」で求めた値と照らす */
      [1, 2, 3].forEach((x) => {
        chkEq(A * x + B * x - x * x, (A + B) * x - x * x, 'cross road');
        chkEq(A * B - (A * x + B * x - x * x), (A - x) * (B - x), 'cross bed');
        chkEq(((A + B) * (x + 1) - (x + 1) ** 2) - ((A + B) * x - x * x), A + B - 1 - 2 * x, 'cross +1');
      });
      const W = 8, H = Math.round(80 * A / B) / 10, w = 0.6, rx = Math.round(W * r.pick([0.3, 0.38, 0.55]) * 10) / 10, ry = Math.round(H * r.pick([0.35, 0.55]) * 10) / 10;
      const objs = [
        DK.poly([[0, 0], [rx, 0], [rx, ry], [0, ry]], [], 'soft'), DK.poly([[rx + w, 0], [W, 0], [W, ry], [rx + w, ry]], [], 'soft'),
        DK.poly([[0, ry + w], [rx, ry + w], [rx, H], [0, H]], [], 'soft'), DK.poly([[rx + w, ry + w], [W, ry + w], [W, H], [rx + w, H]], [], 'soft'),
        DK.poly([[0, 0], [W, 0], [W, H], [0, H]], [], 'none'),
        DK.dimAway([0, 0], [W, 0], `${B} m`, [W / 2, H], 0.8), DK.dimAway([0, 0], [0, H], `${A} m`, [W, H / 2], 0.8),
        DK.dimAway([rx, H], [rx + w, H], 'x m', [rx, 0], 0.6), DK.dimAway([W, ry], [W, ry + w], 'x m', [0, ry], 0.6),
      ];
      return {
        instr: `右の図のように，縦 ${A} m，横 ${B} m の長方形の土地に，幅 $x$ m の道を縦と横に 1 本ずつつくり，残りの色のついた部分を花だんにします。ただし，$0<x<${A}$ とします。`,
        fig: exFit(objs, [], 0.9, 240),
        items: [
          { q: '花だんの面積を，$x$ を使って表しなさい。', a: `$x^{2}-${A + B}x+${A * B}$（m²）`, e: `【考え方】道を土地のはしに寄せて考えても，花だんの面積は変わらない。\n道を寄せると，花だんは縦 $(${A}-x)$ m，横 $(${B}-x)$ m の長方形になるから\n$(${A}-x)(${B}-x)=${A * B}-${A}x-${B}x+x^{2}$\n$=x^{2}-${A + B}x+${A * B}$（m²）`, sp: 12, pts: 4, lv: 2 },
          { q: '道の面積を，$x$ を使って表しなさい。', a: `$${A + B}x-x^{2}$（m²）`, e: `【考え方】道の面積＝土地全体の面積－花だんの面積。\n土地全体の面積は $${A}\\times ${B}=${A * B}$（m²），花だんの面積は $x^{2}-${A + B}x+${A * B}$（m²）だから\n$${A * B}-(x^{2}-${A + B}x+${A * B})=${A * B}-x^{2}+${A + B}x-${A * B}$\n$=${A + B}x-x^{2}$（m²）`, sp: 12, pts: 4, lv: 2 },
          { q: '道の幅を 1 m 広げると，道の面積は何 m² 増えますか。$x$ を使って表しなさい。', a: `$${A + B - 1}-2x$（m²）`, e: `【考え方】幅が $(x+1)$ m のときの道の面積から，幅が $x$ m のときの道の面積をひく。\n幅 $w$ m の道の面積は $${A + B}w-w^{2}$（m²）と表せるから，幅が $(x+1)$ m のとき\n$${A + B}(x+1)-(x+1)^{2}=${A + B}x+${A + B}-x^{2}-2x-1=-x^{2}+${A + B - 2}x+${A + B - 1}$（m²）\nふえた面積は $(-x^{2}+${A + B - 2}x+${A + B - 1})-(${A + B}x-x^{2})=${A + B - 1}-2x$（m²）`, sp: 16, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 因数分解できる係数の個数 ---- */
  T({ id: 'tenkai_x_count_coef', unit: 'tenkai', level: 3, sub: 'inshu', name: '因数分解できるような係数・定数項をすべて求める', kw: '因数分解 整数 係数 定数項 すべて 何個 和と積 (x+m)(x+n)',
    instr: Q, sp: 22, pts: 5,
    gen(r) {
      if (r.chance(0.55)) {
        const N = r.pick([12, 18, 20, 24, 28, 30, 32, -12, -18, -20, -24, -28, -30, -36, 36, 16]);
        const set = new Set(), pairs = [];
        for (let m = -Math.abs(N); m <= Math.abs(N); m++) if (m !== 0 && N % m === 0) { const n = N / m; if (m <= n) { pairs.push([m, n]); set.add(m + n); } }
        const vals = [...set].sort((x, y) => x - y);
        /* 別の方法で：a² − 4N が平方数 */
        const chk = []; for (let a = -Math.abs(N) - 2; a <= Math.abs(N) + 2; a++) if (isSq(a * a - 4 * N)) chk.push(a);
        if (chk.join() !== vals.join()) throw new Error('検算NG ex_count');
        return {
          q: `$a$ を整数とします。$x^{2}+ax${sn(N)}$ が，$(x+m)(x+n)$（$m$，$n$ は整数）の形に因数分解できるとき，$a$ の値は全部で何個ありますか。`,
          a: `${vals.length} 個`,
          e: `【考え方】$(x+m)(x+n)=x^{2}+(m+n)x+mn$ だから，$mn=${N}$ で，$a=m+n$ になる。\n積が $${N}$ になる 2 つの整数 $m$，$n$ の組（$m\\leqq n$）と和は\n${pairs.map(([m, n]) => `$(${m},\\ ${n})$ で $${m + n}$`).join('，')}\nだから，$a$ の値は $${vals.join(',\\ ')}$ の ${vals.length} 個`,
        };
      }
      const S = r.pick([6, 7, 8, 9, 10, 11, 12]), sgn = r.sign(), vals = [];
      for (let t = 1; t <= S / 2; t++) vals.push(t * (S - t));
      const chk = []; for (let b = 1; b <= S * S; b++) if (isSq(S * S - 4 * b)) chk.push(b);
      if (chk.join() !== vals.join()) throw new Error('検算NG ex_count2');
      return {
        q: `$b$ を正の整数とします。$x^{2}${sgn > 0 ? '+' : '-'}${S}x+b$ が，$(x+m)(x+n)$（$m$，$n$ は整数）の形に因数分解できるとき，$b$ の値をすべて求めなさい。`,
        a: `$b=${vals.join(',\\ ')}$`,
        e: `【考え方】$(x+m)(x+n)=x^{2}+(m+n)x+mn$ だから，$m+n=${sgn * S}$，$mn=b$ になる。\n$b$ は正だから $mn>0$ で，和が${sgn > 0 ? '正' : '負'}だから $m$，$n$ はどちらも${sgn > 0 ? '正' : '負'}の整数。\n$m+n=${sgn * S}$ になる組（$m\\leqq n$ とする）と，そのときの $b=mn$ は\n${vals.map((v, i) => `$(${sgn > 0 ? i + 1 : -(S - i - 1)},\\ ${sgn > 0 ? S - i - 1 : -(i + 1)})$ で $${v}$`).join('，')}\nよって $b=${vals.join(',\\ ')}$`,
      };
    } });

  /* ---- 素数になる自然数 n ---- */
  T({ id: 'tenkai_x_ex_prime', unit: 'tenkai', level: 4, sub: 'nyushi', name: '因数分解を使って，式の値が素数になる自然数を求める（入試）', kw: '入試 素数 因数分解 自然数 n^2 積 1',
    instr: Q, sp: 22, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ d: r.int(1, 6), e: r.int(1, 9) }), (z) => isPrime(z.d + 1 + z.e) && z.d !== z.e);
      const { d, e } = o, E = PL([1, 'n2'], [e - d, 'n'], [-d * e, '']);
      const hits = []; for (let n = 1; n <= 300; n++) { const v = n * n + (e - d) * n - d * e; if (isPrime(v)) hits.push([n, v]); }
      if (hits.length !== 1 || hits[0][0] !== d + 1 || hits[0][1] !== d + 1 + e) throw new Error('検算NG ex_prime');
      return {
        q: `$n$ を自然数とします。$${pTx(E)}$ の値が素数になるような $n$ の値を求めなさい。また，そのときの素数を答えなさい。`,
        a: `$n=${d + 1}$，素数は $${d + 1 + e}$`,
        e: `【考え方】因数分解して積の形にすると，素数になるのは「1×素数」の形のときだけである。\n$${pTx(E)}=(n-${d})(n+${e})$\n$n$ は自然数だから $n+${e}\\geqq ${1 + e}$ で，$n+${e}$ は 2 以上の整数である。\n$n-${d}\\leqq 0$ のとき，値は 0 以下で素数ではない。$n-${d}\\geqq 2$ のとき，値は 2 以上の 2 つの整数の積だから素数ではない。\nよって $n-${d}=1$ のときだけで，$n=${d + 1}$。素数は $1\\times ${d + 1 + e}=${d + 1 + e}$`,
      };
    } });

  /* ---- 8 の倍数・4 の倍数の証明（偶数の積を使う） ---- */
  T({ id: 'tenkai_x_ex_odd_proof', unit: 'tenkai', level: 4, sub: 'nyushi', name: '奇数の 2 乗と 8 の倍数・連続する整数の 2 乗の和（証明・入試）', kw: '入試 証明 奇数 2乗 8の倍数 4の倍数 連続する整数 偶数 n(n+1)',
    instr: Q, sp: 40, pts: 6,
    gen(r) {
      const kind = r.int(1, 3), even = '$n(n+1)$ は連続する 2 つの整数の積で，どちらか一方は偶数だから，$n(n+1)$ は偶数である。';
      if (kind === 1) {
        const o = r.pick([3, 5, 7, 9, 11, 13, 15, 17]);
        for (let n = -5; n <= 30; n++) chkEq(((2 * n + 1) ** 2 - 1) % 8, 0, 'odd1');
        return { q: `たとえば，$${o}^{2}-1=${o * o - 1}=8\\times ${(o * o - 1) / 8}$ のように，奇数の 2 乗から 1 をひいた数は，8 の倍数になります。このことを証明しなさい。`,
          a: `$n$ を整数とすると，奇数は $2n+1$ と表せる。$(2n+1)^{2}-1=4n^{2}+4n=4n(n+1)$。${even}$m$ を整数として $n(n+1)=2m$ と表せるから，$4n(n+1)=8m$ となり，8 の倍数である。`,
          e: '【考え方】奇数を整数 $n$ を使って $2n+1$ と表し，$(2n+1)^{2}-1$ を展開して $4n(n+1)$ の形にする。\n$n(n+1)$ は連続する 2 つの整数の積だから偶数である。偶数を $2\\times$（整数）と表せば，$4\\times 2\\times$（整数）で，$8\\times$（整数）の形になる。' };
      }
      if (kind === 2) {
        const [p, q] = tryUntil(() => [r.pick([5, 7, 9, 11, 13, 15]), r.pick([3, 5, 7, 9])], ([x, y]) => x > y);
        for (let m = -4; m <= 12; m++) for (let n = -4; n <= 12; n++) chkEq((((2 * m + 1) ** 2 - (2 * n + 1) ** 2) % 8 + 8) % 8, 0, 'odd2');
        return { q: `たとえば，$${p}^{2}-${q}^{2}=${p * p - q * q}=8\\times ${(p * p - q * q) / 8}$ のように，2 つの奇数の 2 乗の差は，8 の倍数になります。このことを証明しなさい。`,
          a: '$m$，$n$ を整数とすると，2 つの奇数は $2m+1$，$2n+1$ と表せる。$(2m+1)^{2}-(2n+1)^{2}=(4m^{2}+4m+1)-(4n^{2}+4n+1)=4\\{m(m+1)-n(n+1)\\}$。$m(m+1)$，$n(n+1)$ はどちらも連続する 2 つの整数の積だから偶数で，その差 $m(m+1)-n(n+1)$ も偶数である。これを $2k$（$k$ は整数）とすると，$4\\times 2k=8k$ となり，8 の倍数である。',
          e: '【考え方】2 つの奇数を，整数 $m$，$n$ を使って $2m+1$，$2n+1$ と表し，2 乗の差を展開して $4\\{m(m+1)-n(n+1)\\}$ の形にする。\n$m(m+1)$，$n(n+1)$ は連続する 2 つの整数の積だからどちらも偶数で，その差も偶数になる。偶数を $2\\times$（整数）と表せば，$4\\times 2\\times$（整数）で，$8\\times$（整数）の形になる。' };
      }
      const n0 = r.int(2, 12), v0 = n0 * n0 + (n0 + 1) ** 2 - 1;
      for (let n = -5; n <= 30; n++) chkEq((n * n + (n + 1) ** 2 - 1) % 4, 0, 'odd3');
      return { q: `たとえば，$${n0}^{2}+${n0 + 1}^{2}-1=${v0}=4\\times ${v0 / 4}$ のように，連続する 2 つの整数の 2 乗の和から 1 をひいた数は，4 の倍数になります。このことを証明しなさい。`,
        a: `$n$ を整数とすると，連続する 2 つの整数は $n$，$n+1$ と表せる。$n^{2}+(n+1)^{2}-1=2n^{2}+2n=2n(n+1)$。${even}$m$ を整数として $n(n+1)=2m$ と表せるから，$2n(n+1)=4m$ となり，4 の倍数である。`,
        e: '【考え方】連続する 2 つの整数を $n$，$n+1$ と表し，$n^{2}+(n+1)^{2}-1$ を展開して $2n(n+1)$ の形にする。\n$n(n+1)$ は連続する 2 つの整数の積だから偶数である。偶数を $2\\times$（整数）と表せば，$2\\times 2\\times$（整数）で，$4\\times$（整数）の形になる。' };
    } });

  /* ---- ab+qa+pb＝K を満たす自然数の組（因数分解して場合分け） ---- */
  T({ id: 'tenkai_x_ex_pair', unit: 'tenkai', level: 4, sub: 'nyushi', name: '式を因数分解して，等式を満たす自然数の組をすべて求める（入試）', kw: '入試 因数分解 自然数 組 すべて 約数 ab+3a+2b 組み合わせ',
    instr: Q, sp: 26, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const p = r.int(1, 5), q = r.int(1, 5), M = r.pick([24, 30, 36, 40, 42, 48, 54, 56, 60, 72]), K = M - p * q;
        const sol = [];
        for (let d = 1; d <= M; d++) if (M % d === 0 && d >= p + 1 && M / d >= q + 1) sol.push([d - p, M / d - q]);
        return { p, q, M, K, sol };
      }, (z) => z.p !== z.q && z.sol.length >= 2 && z.sol.length <= 5 && z.K > 0);
      const { p, q, M, K, sol } = o;
      /* 総当たりで確かめる */
      const brute = []; for (let a = 1; a <= K; a++) for (let b = 1; b <= K; b++) if (a * b + q * a + p * b === K) brute.push([a, b]);
      if (JSON.stringify(brute) !== JSON.stringify(sol)) throw new Error('検算NG ex_pair');
      const E = PL([1, 'ab'], [q, 'a'], [p, 'b']);
      chkFn(pAdd(E, pm(p * q, '')), prodAt([PL([1, 'a'], [p, '']), PL([1, 'b'], [q, ''])]), 'ex_pair 因数分解');
      const pr = sol.map(([a, b]) => `$(${a},\\ ${b})$`).join('，');
      return {
        q: `$a$，$b$ を自然数とします。$${pTx(E)}=${K}$ を満たす $a$，$b$ の組 $(a,\\ b)$ をすべて求めなさい。`,
        a: `${pr}`,
        e: `【考え方】両辺に $${p * q}$ をたして左辺を因数分解し，${M} を 2 つの数の積に分けて調べる。\n$${pTx(E)}+${p * q}=${K}+${p * q}$ より $(a+${p})(b+${q})=${M}$\n$a$，$b$ は自然数だから $a+${p}\\geqq ${p + 1}$，$b+${q}\\geqq ${q + 1}$\nこれに合う，積が ${M} の組 $(a+${p},\\ b+${q})$ は ${sol.map(([a, b]) => `$(${a + p},\\ ${b + q})$`).join('，')}\nよって $(a,\\ b)$ は ${pr}`,
      };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 2 けたの数と入れかえた数の 2 乗の差 ---- */
  T({ id: 'tenkai_x_ex_big_swap', kind: 'block', unit: 'tenkai', level: 4, sub: 'nyushi', name: '2 けたの数と位を入れかえた数の 2 乗の差（入試・大問）', kw: '入試 2けた 入れかえ 2乗の差 因数分解 99の倍数 和と差 すべて求める',
    gen(r) {
      /* k = a² − b²（9 ≧ a > b ≧ 1）ごとの解 */
      const sols = {};
      for (let a = 2; a <= 9; a++) for (let b = 1; b < a; b++) { const k = a * a - b * b; (sols[k] = sols[k] || []).push([a, b]); }
      const ks = Object.keys(sols).map(Number).filter((k) => k >= 8);
      const k = r.chance(0.4) ? r.pick(ks.filter((x) => sols[x].length >= 2)) : r.pick(ks), N = 99 * k;
      const list = sols[k].map(([a, b]) => 10 * a + b).sort((x, y) => x - y);
      /* 総当たり：A = 10..99 で，B も 2 けた，十の位 > 一の位 */
      const brute = []; for (let A = 10; A <= 99; A++) { const a = Math.floor(A / 10), b = A % 10, B = 10 * b + a; if (b >= 1 && a > b && A * A - B * B === N) brute.push(A); }
      if (brute.join() !== list.join()) throw new Error('検算NG ex_big_swap');
      const pr = []; for (let d = 1; d * d < k; d++) if (k % d === 0) pr.push([k / d, d]);
      const ok = pr.filter(([s, d]) => (s + d) % 2 === 0 && (s + d) / 2 <= 9 && (s - d) / 2 >= 1);
      return {
        instr: '2 けたの自然数 A の十の位の数と一の位の数を入れかえてできる 2 けたの自然数を B とします。ただし，A の十の位の数は一の位の数より大きいとします。A の十の位の数を $a$，一の位の数を $b$ とします。',
        items: [
          { q: 'A＋B と A−B を，それぞれ $a$，$b$ を使って，かっこを使った積の形で表しなさい。', a: 'A＋B＝$(10a+b)+(10b+a)=11(a+b)$，A−B＝$(10a+b)-(10b+a)=9(a-b)$', e: '【考え方】A，B を $a$，$b$ で表して，和と差をつくり，共通因数をくくり出す。\nA は十の位が $a$，一の位が $b$ だから $10a+b$。B は十の位が $b$，一の位が $a$ だから $10b+a$\nA＋B $=11a+11b=11(a+b)$\nA−B $=9a-9b=9(a-b)$', sp: 12, pts: 4, lv: 2 },
          { q: '$A^{2}-B^{2}$ は，99 の倍数になります。このことを説明しなさい。', a: '$A^{2}-B^{2}=(A+B)(A-B)=11(a+b)\\times 9(a-b)=99(a+b)(a-b)$。$(a+b)(a-b)$ は整数だから，$A^{2}-B^{2}$ は 99 の倍数である。', e: '【考え方】$A^{2}-B^{2}=(A+B)(A-B)$ と因数分解し，$A+B=11(a+b)$，$A-B=9(a-b)$ を代入して，$99\\times$（整数）の形にする。\n$A^{2}-B^{2}=(A+B)(A-B)=11(a+b)\\times 9(a-b)$\n$11\\times 9=99$ で，$(a+b)(a-b)$ は整数だから，$99\\times$（整数）の形になる。', sp: 30, pts: 5, lv: 3 },
          { q: `$A^{2}-B^{2}=${N}$ となる A をすべて求めなさい。`,
            a: `${list.join('，')}`,
            e: `【考え方】$A^{2}-B^{2}=99(a+b)(a-b)$ を使って $(a+b)(a-b)$ の値を求め，積が ${k} になる 2 数の組を調べる。\n$99(a+b)(a-b)=${N}$ より $(a+b)(a-b)=${k}$\n$a+b>a-b>0$ で，$a+b$ と $a-b$ の和 $2a$ は偶数だから，2 数は偶数どうしか奇数どうしである。\n積が ${k} になる組 $(a+b,\\ a-b)$ は ${pr.map(([s, d]) => `$(${s},\\ ${d})$`).join('，')} で，このうち偶奇が同じで $a\\leqq 9$，$b\\geqq 1$ を満たすのは ${ok.map(([s, d]) => `$(${s},\\ ${d})$`).join('，')}\n$(a,\\ b)$ は ${ok.map(([s, d]) => `$(${(s + d) / 2},\\ ${(s - d) / 2})$`).join('，')} だから，A は ${list.join('，')}`, sp: 22, pts: 6, lv: 4 },
        ],
      };
    } });

  /* ---- 3 つの半円で囲まれた図形（アルベロス） ---- */
  T({ id: 'tenkai_x_big_arbelos', kind: 'block', unit: 'tenkai', level: 3, sub: 'riyo', name: '3 つの半円で囲まれた図形の面積（大問）', kw: '半円 面積 展開 円周率 π 比 図形 文字式',
    gen(r) {
      const [n1, n2] = tryUntil(() => [r.int(1, 5), r.int(1, 5)], ([u, w]) => u !== w && Math.max(u, w) <= 3 * Math.min(u, w));
      const k = r.pick([1, 3, 4, 5, 6, 8]), side = r.pick(['AC', 'CB']);
      /* (3)：S = k × (直径 side の半円) となる比。S = πab，直径 AC の半円 = πa²/2 */
      const g = gcd(2, k), rat = side === 'AC' ? [2 / g, k / g] : [k / g, 2 / g];
      /* 検算：a:b = rat のとき，3 つの半円の面積から S を直接求めて照らす */
      const a0 = rat[0], b0 = rat[1], half = (rr) => F(rr * rr, 2);
      const S0 = half(a0 + b0).sub(half(a0)).sub(half(b0));
      chkEq(S0, a0 * b0, 'arbelos S=πab');
      chkEq(S0, half(side === 'AC' ? a0 : b0).mul(k), 'arbelos ratio');
      const S1 = half(n1 + n2).sub(half(n1)).sub(half(n2));
      chkEq(S1, n1 * n2, 'arbelos (1)');
      /* 図：AB＝8 とし，C は ⑴ の a：b のとおりに置く */
      const L = 8, c = L * n1 / (n1 + n2), objs = [
        DK.sect([L / 2, 0], L / 2, 0, 180, { fill: 'soft' }), DK.sect([c / 2, 0], c / 2, 0, 180, { fill: 'white' }), DK.sect([(c + L) / 2, 0], (L - c) / 2, 0, 180, { fill: 'white' }),
        DK.pt([0, 0], 'A', 'w'), DK.pt([c, 0], 'C', 's'), DK.pt([L, 0], 'B', 'e'),
        DK.dimAway([0, 0], [c, 0], '2a cm', [c / 2, 1], 0.9), DK.dimAway([c, 0], [L, 0], '2b cm', [(c + L) / 2, 1], 0.9),
      ];
      return {
        instr: '右の図のように，線分 AB 上に点 C をとり，AB，AC，CB をそれぞれ直径とする半円を，AB について同じ側にかきます。AC＝$2a$ cm，CB＝$2b$ cm とし，3 つの半円の弧で囲まれた色のついた部分の面積を $S$ cm² とします。円周率は $\\pi$ とします。なお，図の長さの割合は正確とはかぎりません。',
        fig: exFit(objs, [], 0.8, 250),
        items: [
          { q: `$a=${n1}$，$b=${n2}$ のとき，$S$ を求めなさい。`, a: `$${tx(S1)}\\pi$（cm²）`, e: `【考え方】色のついた部分の面積は，AB を直径とする半円から，AC，CB を直径とする 2 つの半円をひいたものである。\nAB＝$2a+2b$ だから，3 つの半円の半径は $a+b=${n1 + n2}$，$a=${n1}$，$b=${n2}$（cm）\n$S=\\frac{1}{2}\\pi \\times ${n1 + n2}^{2}-\\frac{1}{2}\\pi \\times ${n1}^{2}-\\frac{1}{2}\\pi \\times ${n2}^{2}$\n$=\\frac{1}{2}\\pi \\times (${(n1 + n2) ** 2}-${n1 * n1}-${n2 * n2})=${tx(S1)}\\pi$（cm²）`, sp: 12, pts: 4, lv: 2 },
          { q: '$S$ を $a$，$b$ を使って表しなさい。', a: '$S=\\pi ab$（cm²）', e: '【考え方】AB，AC，CB を直径とする半円の半径は，それぞれ $a+b$，$a$，$b$ である。大きい半円から 2 つの小さい半円をひく。\n$S=\\frac{1}{2}\\pi (a+b)^{2}-\\frac{1}{2}\\pi a^{2}-\\frac{1}{2}\\pi b^{2}$\n$=\\frac{1}{2}\\pi (a^{2}+2ab+b^{2}-a^{2}-b^{2})$\n$=\\pi ab$（cm²）', sp: 16, pts: 5, lv: 3 },
          { q: `$S$ が，${side} を直径とする半円の面積${k === 1 ? 'と等しくなる' : `の ${k} 倍になる`}とき，AC：CB を最も簡単な整数の比で表しなさい。`,
            a: `${rat[0]}：${rat[1]}`, e: `【考え方】$S=\\pi ab$ と，${side} を直径とする半円の面積を $a$，$b$ で表して等しいとおき，$a$ と $b$ の関係を求める。\n${side} を直径とする半円の面積は $\\frac{1}{2}\\pi ${side === 'AC' ? 'a' : 'b'}^{2}$ だから，$\\pi ab=${k === 1 ? '' : k + '\\times '}\\frac{1}{2}\\pi ${side === 'AC' ? 'a' : 'b'}^{2}$\n両辺を $\\pi ${side === 'AC' ? 'a' : 'b'}$ でわると $${side === 'AC' ? 'b' : 'a'}=${tx(F(k, 2))}${side === 'AC' ? 'a' : 'b'}$\nAC：CB＝$2a:2b=a:b$ で，$${side === 'AC' ? 'b' : 'a'}=${tx(F(k, 2))}${side === 'AC' ? 'a' : 'b'}$ だから，最も簡単な整数の比にすると ${rat[0]}：${rat[1]}`, sp: 18, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- n³−n などの因数分解と 6 の倍数 ---- */
  T({ id: 'tenkai_x_ex_big_cubic', kind: 'block', unit: 'tenkai', level: 4, sub: 'nyushi', name: '3 次の式を因数分解して 6 の倍数であることを説明する（入試・大問）', kw: '入試 因数分解 共通因数 連続する3つの整数 積 6の倍数 説明 n^3-n',
    gen(r) {
      const kind = r.int(1, 3), k = r.int(3, 9);
      /* 因数（小さい順）と式 */
      const fs = kind === 1 ? [PL([1, 'n'], [-1, '']), pm(1, 'n'), PL([1, 'n'], [1, ''])]
        : kind === 2 ? [pm(1, 'n'), PL([1, 'n'], [1, '']), PL([1, 'n'], [2, ''])]
          : [PL([1, 'n'], [-2, '']), PL([1, 'n'], [-1, '']), pm(1, 'n')];
      const E = fs.reduce((acc, f) => pMul(acc, f), pm(1, ''));
      chkFn(E, prodAt(fs), 'cubic');
      const val = pEval(E, { n: F(k) });
      for (let n = -6; n <= 20; n++) chkEq(pEval(E, { n: F(n) }).n % 6, 0, 'cubic 6');
      const inner = pDivMono(E, pm(1, 'n'));
      const subTx = kind === 1 ? `${k}^{3}-${k}` : kind === 2 ? `${k}^{3}+3\\times ${k}^{2}+2\\times ${k}` : `${k}^{3}-3\\times ${k}^{2}+2\\times ${k}`;
      chkEq(F(kind === 1 ? k ** 3 - k : kind === 2 ? k ** 3 + 3 * k * k + 2 * k : k ** 3 - 3 * k * k + 2 * k), val, 'cubic (1)');
      const facTx = kind === 1 ? 'n(n+1)(n-1)' : kind === 2 ? 'n(n+1)(n+2)' : 'n(n-1)(n-2)';
      const three = kind === 1 ? '$n-1$，$n$，$n+1$' : kind === 2 ? '$n$，$n+1$，$n+2$' : '$n-2$，$n-1$，$n$';
      return {
        instr: `$n$ を整数とします。式 $${pTx(E)}$ について，次の問いに答えなさい。`,
        items: [
          { q: `$n=${k}$ のときの式の値を求めなさい。`, a: `$${tx(val)}$`, e: `【考え方】式の $n$ に ${k} を代入して計算する。\n$${subTx}=${kind === 1 ? `${k ** 3}-${k}` : kind === 2 ? `${k ** 3}+${3 * k * k}+${2 * k}` : `${k ** 3}-${3 * k * k}+${2 * k}`}=${tx(val)}$`, sp: 10, pts: 3, lv: 1 },
          { q: 'この式の値は，いつも 6 の倍数になります。この式を因数分解し，その結果を使って，そのわけを説明しなさい。', a: `$${pTx(E)}=n(${pTx(inner)})=${facTx}$ と因数分解できる。これは，連続する 3 つの整数 ${three} の積である。連続する 2 つの整数のどちらかは 2 の倍数，連続する 3 つの整数のどれかは 3 の倍数だから，この積は 2 の倍数でも 3 の倍数でもある。よって，6 の倍数である。`, e: `【考え方】すべての項に共通な $n$ をくくり出してから，かっこの中を因数分解して，連続する 3 つの整数の積の形にする。\n$${pTx(E)}=n(${pTx(inner)})=${facTx}$\nこれは，連続する 3 つの整数 ${three} の積である。\n連続する 3 つの整数の中には，2 の倍数も 3 の倍数も必ずふくまれるから，積は 2 の倍数であり，3 の倍数でもある。よって 6 の倍数になる。`, sp: 40, pts: 6, lv: 4 },
        ],
      };
    } });
})();
