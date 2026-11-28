/* ================================================================
   中3　平方根
   根号をふくむ数は tpl_c_base.js の rq / rAdd / rMul / rTx で正確に計算する
   ================================================================ */
'use strict';
const SQF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
const rqTx = (c, m) => rTx(rq(c, m));
/* √(k²m) の形（例：√12）を表示するための文字列 */
const rawSq = (n) => `\\sqrt{${n}}`;

/* ---- 平方根の意味 ---- */
T({ id: 'heihou_meaning', unit: 'heihou', name: '平方根の意味と根号のはずし方', level: 1, instr: '次の問いに答えなさい。', grid: 2, sp: 10, pts: 3, rep: 3, kw: '平方根 根号 ± 2乗 ルート',
  gen(r) {
    const kind = r.int(1, 6), k = r.int(2, 12);
    if (kind === 1) return { q: `${k * k} の平方根を求めなさい。`, a: `$\\pm ${k}$` };
    if (kind === 2) { const [n, d] = r.pick([[4, 9], [9, 16], [16, 25], [1, 36], [25, 49]]); return { q: `$\\frac{${n}}{${d}}$ の平方根を求めなさい。`, a: `$\\pm \\frac{${Math.sqrt(n)}}{${Math.sqrt(d)}}$` }; }
    if (kind === 3) return { q: `$-\\sqrt{${k * k}}$ を根号を使わずに表しなさい。`, a: `$-${k}$` };
    if (kind === 4) { const [t, v] = r.pick([['0.09', '0.3'], ['0.16', '0.4'], ['0.25', '0.5'], ['0.04', '0.2'], ['1.44', '1.2']]); return { q: `$\\sqrt{${t}}$ を根号を使わずに表しなさい。`, a: `$${v}$` }; }
    if (kind === 5) return { q: `$\\sqrt{(-${k})^{2}}$ を根号を使わずに表しなさい。`, a: `$\\sqrt{${k * k}}=${k}$` };
    const m = r.pick(SQF); return { q: `$(-\\sqrt{${m}})^{2}$ を計算しなさい。`, a: `$${m}$` };
  } });

/* ---- 平方根の大小 ---- */
T({ id: 'heihou_compare', unit: 'heihou', name: '平方根の大小', level: 1, instr: '次の各組の数の大小を，不等号を使って表しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '平方根 大小 不等号 2乗して比べる',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const k = r.int(2, 6), m = tryUntil(() => r.int(k * k - k, k * k + k), (x) => x !== k * k && Math.sqrt(x) % 1 !== 0); const bigger = m > k * k; return { q: `$${k}$，$\\sqrt{${m}}$`, a: bigger ? `$${k}<\\sqrt{${m}}$（$${k}=\\sqrt{${k * k}}$）` : `$\\sqrt{${m}}<${k}$（$${k}=\\sqrt{${k * k}}$）` }; }
    if (kind === 2) { const k = r.int(2, 6), m = tryUntil(() => r.int(k * k - k, k * k + k), (x) => x !== k * k); const bigger = -Math.sqrt(m) > -k; return { q: `$-${k}$，$-\\sqrt{${m}}$`, a: bigger ? `$-${k}<-\\sqrt{${m}}$` : `$-\\sqrt{${m}}<-${k}$` }; }
    const o = tryUntil(() => ({ a: r.int(2, 5), m: r.pick([2, 3, 5]), b: r.int(2, 5), n: r.pick([2, 3, 5, 6, 7]) }), (z) => z.m !== z.n && z.a * z.a * z.m !== z.b * z.b * z.n);
    const L = o.a * o.a * o.m, R = o.b * o.b * o.n;
    return { q: `$${o.a}\\sqrt{${o.m}}$，$${o.b}\\sqrt{${o.n}}$`, a: `$${o.a}\\sqrt{${o.m}}=\\sqrt{${L}}$，$${o.b}\\sqrt{${o.n}}=\\sqrt{${R}}$ だから，${L < R ? `$${o.a}\\sqrt{${o.m}}<${o.b}\\sqrt{${o.n}}$` : `$${o.b}\\sqrt{${o.n}}<${o.a}\\sqrt{${o.m}}$`}` };
  } });

/* ---- a√b の形 ---- */
T({ id: 'heihou_simplify', unit: 'heihou', name: '根号の中を簡単にする（a√b の形）', level: 1, instr: '次の問いに答えなさい。', grid: 2, sp: 10, pts: 3, rep: 3, kw: '平方根 a√b 根号の中 簡単にする 平方数',
  gen(r) {
    const k = r.int(2, 6), m = r.pick([2, 3, 5, 6, 7]);
    if (r.chance(0.6)) return { q: `$\\sqrt{${k * k * m}}$ を $a\\sqrt{b}$ の形に表しなさい。`, a: `$\\sqrt{${k * k * m}}=\\sqrt{${k}^{2}\\times ${m}}=${k}\\sqrt{${m}}$` };
    return { q: `$${k}\\sqrt{${m}}$ を $\\sqrt{a}$ の形に表しなさい。`, a: `$${k}\\sqrt{${m}}=\\sqrt{${k}^{2}\\times ${m}}=\\sqrt{${k * k * m}}$` };
  } });

/* ---- 有理数と無理数 ---- */
const C3_NUMS = [['\\sqrt{4}', true], ['\\sqrt{5}', false], ['0.3', true], ['\\pi', false], ['-\\sqrt{9}', true], ['\\frac{2}{3}', true], ['\\sqrt{0.16}', true], ['\\sqrt{12}', false], ['-\\sqrt{7}', false], ['\\sqrt{\\frac{4}{9}}', true], ['\\sqrt{0.4}', false], ['\\frac{\\sqrt{3}}{2}', false]];
T({ id: 'heihou_rational', unit: 'heihou', name: '有理数と無理数', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, kw: '有理数 無理数 分類 平方根 分数',
  gen(r) {
    const pick = tryUntil(() => r.sample(C3_NUMS, 6), (s) => s.filter((z) => z[1]).length >= 2 && s.filter((z) => !z[1]).length >= 2);
    return { q: `次の数の中から無理数をすべて選びなさい。\n${pick.map((z) => `$${z[0]}$`).join('，　')}`, a: `${pick.filter((z) => !z[1]).map((z) => `$${z[0]}$`).join('，')}（分数で表せない数）` };
  } });

/* ---- 根号をふくむ乗除 ---- */
T({ id: 'heihou_muldiv', unit: 'heihou', name: '根号をふくむ式の乗法・除法', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 12, pts: 3, rep: 3, kw: '平方根 乗法 除法 √a×√b',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const o = tryUntil(() => ({ a: r.pick([2, 3, 5, 6, 8, 10, 12, 15]), b: r.pick([2, 3, 5, 6, 10, 12, 15, 18]) }), (z) => z.a !== z.b && sqSimp(z.a * z.b)[0] > 1); return { q: `$\\sqrt{${o.a}}\\times \\sqrt{${o.b}}$`, a: `$${rTx(rMul(rq(1, o.a), rq(1, o.b)))}$` }; }
    if (kind === 2) { const b = r.pick([2, 3, 5, 6]), k = r.pick([2, 3, 4, 5]), m = r.pick([1, 2, 3, 5].filter((x) => x !== b)); const A = b * k * k * m; return { q: `$\\sqrt{${A}}\\div \\sqrt{${b}}$`, a: `$\\sqrt{${A}\\div ${b}}=\\sqrt{${k * k * m}}=${rqTx(1, k * k * m)}$` }; }
    const c1 = r.int(2, 4), a = r.pick([2, 3, 5, 6]), c2 = r.nz(-3, 3), b = r.pick([2, 3, 6, 10].filter((x) => x !== a)); return { q: `$${c1}\\sqrt{${a}}\\times ${c2 < 0 ? `(${c2}\\sqrt{${b}})` : `${c2 === 1 ? '' : c2}\\sqrt{${b}}`}$`, a: `$${rTx(rMul(rq(c1, a), rq(c2, b)))}$` };
  } });

/* ---- 根号をふくむ加減 ---- */
T({ id: 'heihou_addsub', unit: 'heihou', name: '根号をふくむ式の加法・減法', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 12, pts: 3, rep: 3, kw: '平方根 加法 減法 同類項 a√b にする',
  gen(r) {
    const m = r.pick([2, 3, 5]), ks = r.sample([1, 2, 3, 4, 5], 3), ss = [1, r.sign(), r.sign()], cs = ks.map(() => r.int(1, 3));
    /* c√(k²m) の形の項を 3 つ（1 つめは係数つきの a√m） */
    const parts = [`${cs[0] * ks[0] === 1 ? '' : cs[0] * ks[0]}\\sqrt{${m}}`, `\\sqrt{${ks[1] * ks[1] * m}}`, `\\sqrt{${ks[2] * ks[2] * m}}`];
    const val2 = F(cs[0] * ks[0]).add(F(ss[1] * ks[1])).add(F(ss[2] * ks[2]));
    if (val2.n === 0) return { q: `$${parts[0]}+\\sqrt{${m}}$`, a: `$${rTx(rq(cs[0] * ks[0] + 1, m))}$` };
    const q = parts[0] + (ss[1] > 0 ? '+' : '-') + parts[1] + (ss[2] > 0 ? '+' : '-') + parts[2];
    return { q: `$${q}$`, a: `$${rTx(rq(val2, m))}$` };
  } });

/* ---- 分母の有理化 ---- */
T({ id: 'heihou_rationalize', unit: 'heihou', name: '分母の有理化', level: 2, instr: '次の数の分母を有理化しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '分母の有理化 平方根 分数 根号',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7]), kind = r.int(1, 2);
    if (kind === 1) { const k = r.pick([1, 2, 3, 4, 6]) * (r.chance(0.5) ? m : 1); return { q: `$\\frac{${k}}{\\sqrt{${m}}}$`, a: `$\\frac{${k}\\times \\sqrt{${m}}}{\\sqrt{${m}}\\times \\sqrt{${m}}}=${rTx(rq(F(k, m), m))}$` }; }
    const a = r.pick([2, 3, 5, 7].filter((x) => x !== m)); return { q: `$\\frac{\\sqrt{${a}}}{\\sqrt{${m}}}$`, a: `$\\frac{\\sqrt{${a}}\\times \\sqrt{${m}}}{${m}}=${rTx(rq(F(1, m), a * m))}$` };
  } });

/* ---- 展開・分配法則を使った計算 ---- */
T({ id: 'heihou_mixed', unit: 'heihou', name: '根号をふくむ式の展開', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '平方根 展開 乗法公式 分配法則',
  gen(r) {
    const kind = r.int(1, 4), a = r.pick([2, 3, 5, 6, 7]);
    if (kind === 1) { const k = r.nz(-4, 4), P = rAdd(rq(1, a), rq(k, 1)); return { q: `$(\\sqrt{${a}}${k > 0 ? '+' : '-'}${Math.abs(k)})^{2}$`, a: `$${rTx(rMul(P, P))}$` }; }
    if (kind === 2) { const b = r.pick([2, 3, 5].filter((x) => x !== a)); return { q: `$(\\sqrt{${a}}+\\sqrt{${b}})(\\sqrt{${a}}-\\sqrt{${b}})$`, a: `$${a}-${b}=${a - b}$` }; }
    if (kind === 3) { const b = r.pick([2, 3, 6].filter((x) => x !== a)), c = r.int(1, 4), P = rAdd(rq(1, b), rq(-c, 1)); return { q: `$\\sqrt{${a}}(\\sqrt{${b}}-${c})$`, a: `$${rTx(rMul(rq(1, a), P))}$` }; }
    const c = r.int(1, 5), d = r.nz(-4, 4), P = rAdd(rq(1, a), rq(c, 1)), Q = rAdd(rq(1, a), rq(d, 1)); return { q: `$(\\sqrt{${a}}+${c})(\\sqrt{${a}}${d > 0 ? '+' : '-'}${Math.abs(d)})$`, a: `$${rTx(rMul(P, Q))}$` };
  } });

/* ---- 近似値 ---- */
T({ id: 'heihou_approx', unit: 'heihou', name: '平方根の近似値を使った計算', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '平方根 近似値 √2 √3 √5 小数',
  gen(r) {
    const [m, v] = r.pick([[2, '1.414'], [3, '1.732'], [5, '2.236']]), V = Number(v), kind = r.int(1, 3);
    if (kind === 1) return { q: `$\\sqrt{${m}}=${v}$ として，$\\sqrt{${m * 100}}$ の値を求めなさい。`, a: `$\\sqrt{${m * 100}}=10\\sqrt{${m}}=${(V * 10).toFixed(2)}$` };
    if (kind === 2) return { q: `$\\sqrt{${m}}=${v}$ として，$\\sqrt{0.0${m}}$ の値を求めなさい。`, a: `$\\sqrt{0.0${m}}=\\sqrt{\\frac{${m}}{100}}=\\frac{\\sqrt{${m}}}{10}=${(V / 10).toFixed(4)}$` };
    return { q: `$\\sqrt{${m}}=${v}$ として，$\\frac{${m * 2}}{\\sqrt{${m}}}$ の値を求めなさい。`, a: `$\\frac{${m * 2}}{\\sqrt{${m}}}=2\\sqrt{${m}}=${(V * 2).toFixed(3)}$` };
  } });

/* ---- 平方根と整数（範囲） ---- */
T({ id: 'heihou_int_range', unit: 'heihou', name: '平方根の範囲にある整数', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, rep: 2, kw: '平方根 整数 範囲 自然数 個数 不等式',
  gen(r) {
    if (r.chance(0.5)) { const k = r.int(2, 8); return { q: `$${k}<\\sqrt{a}<${k + 1}$ を満たす自然数 $a$ は何個ありますか。`, a: `各辺を 2 乗すると $${k * k}<a<${(k + 1) ** 2}$ だから，$a=${k * k + 1},\\ \\cdots,\\ ${(k + 1) ** 2 - 1}$ の ${2 * k} 個` }; }
    const o = tryUntil(() => ({ p: r.int(3, 30), q: r.int(20, 90) }), (z) => z.q > z.p + 10 && Math.sqrt(z.p) % 1 !== 0 && Math.sqrt(z.q) % 1 !== 0);
    const ns = []; for (let n = 1; n * n < o.q; n++) if (n * n > o.p) ns.push(n);
    return { q: `$\\sqrt{${o.p}}<n<\\sqrt{${o.q}}$ を満たす整数 $n$ をすべて求めなさい。`, a: `各辺を 2 乗すると $${o.p}<n^{2}<${o.q}$ だから，$n=${ns.join(',\\ ')}$` };
  } });

/* ---- √ の中が自然数の 2 乗になる ---- */
T({ id: 'heihou_integer_n', unit: 'heihou', name: '√ の中が平方数になる自然数 n', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, rep: 2, kw: '平方根 自然数 平方数 素因数分解 最小 整数になる',
  gen(r) {
    if (r.chance(0.5)) { const base = r.pick([12, 18, 20, 24, 28, 45, 50, 54, 63, 72, 75, 90, 98]); const [k, m] = sqSimp(base); return { q: `$\\sqrt{${base}n}$ が自然数となるような，もっとも小さい自然数 $n$ を求めなさい。`, a: `$${base}=${k}^{2}\\times ${m}$ だから，$n=${m}$ のとき $\\sqrt{${base * m}}=${k * m}$。答え $n=${m}$` }; }
    const { N, s, ns } = tryUntil(() => { const N0 = r.pick([50, 60, 72, 80, 98, 75, 84]), s0 = r.pick([2, 3]), n0 = []; for (let n = 1; s0 * n <= N0; n++) { const t = N0 - s0 * n, q = Math.round(Math.sqrt(t)); if (q * q === t) n0.push(n); } return { N: N0, s: s0, ns: n0 }; }, (z) => z.ns.length >= 2 && z.ns.length <= 6);
    return { q: `$\\sqrt{${N}-${s}n}$ が整数となるような自然数 $n$ をすべて求めなさい。`, a: `$${N}-${s}n$ が 0 以上の平方数になればよい。$n=${ns.join(',\\ ')}$` };
  } });

/* ---- 整数部分・小数部分 ---- */
T({ id: 'heihou_frac_part', unit: 'heihou', name: '平方根の整数部分と小数部分', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '平方根 整数部分 小数部分 式の値 因数分解',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15]), k = Math.floor(Math.sqrt(m));
    return { q: `$\\sqrt{${m}}$ の小数部分を $a$ とするとき，$a^{2}+${2 * k}a$ の値を求めなさい。`, a: `$${k}<\\sqrt{${m}}<${k + 1}$ だから，整数部分は ${k}，$a=\\sqrt{${m}}-${k}$。$a^{2}+${2 * k}a=(a+${k})^{2}-${k * k}=(\\sqrt{${m}})^{2}-${k * k}=${m - k * k}$` };
  } });

/* ---- 入試：x=√a+b のときの式の値 ---- */
T({ id: 'heihou_ex_subst', kind: 'block', unit: 'heihou', name: '根号をふくむ数を代入した式の値', level: 4, kw: '入試 平方根 式の値 因数分解 代入 和と積 x+y xy',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7]), c = r.int(1, 4), X = rAdd(rq(1, m), rq(c, 1)), Y = rAdd(rq(1, m), rq(-c, 1));
    return {
      instr: `$x=\\sqrt{${m}}+${c}$，$y=\\sqrt{${m}}-${c}$ のとき，次の式の値を求めなさい。`,
      items: [
        { q: '$xy$', a: `$(\\sqrt{${m}}+${c})(\\sqrt{${m}}-${c})=${m}-${c * c}=${m - c * c}$`, sp: 10, pts: 3 },
        { q: '$x^{2}-y^{2}$', a: `$(x+y)(x-y)=2\\sqrt{${m}}\\times ${2 * c}=${rTx(rq(4 * c, m))}$`, sp: 12, pts: 4 },
        { q: '$x^{2}+y^{2}$', a: `$(x+y)^{2}-2xy=(2\\sqrt{${m}})^{2}-2\\times ${txp(F(m - c * c))}=${4 * m - 2 * (m - c * c)}$`, sp: 12, pts: 4 },
        { q: `$x^{2}-${2 * c}x+${c * c}$`, a: `$(x-${c})^{2}=(\\sqrt{${m}})^{2}=${m}$`, sp: 12, pts: 4 },
      ],
    };
  } });

/* ---- 入試：平方根と自然数の個数 ---- */
T({ id: 'heihou_ex_count', kind: 'block', unit: 'heihou', name: '平方根と自然数の個数', level: 4, kw: '入試 平方根 自然数 個数 整数部分 範囲 平方数',
  gen(r) {
    const k = r.int(3, 9), M = r.pick([50, 100, 150, 200]), c = r.pick([2, 3, 5]), L = r.int(3, 5), U = L + r.int(2, 3);
    let cnt2 = 0; for (let n = 1; n <= M; n++) { const q = Math.round(Math.sqrt(c * n)); if (q * q === c * n) cnt2++; }
    const ns3 = []; for (let n = 1; n < 200; n++) if (L * L < c * n && c * n < U * U) ns3.push(n);
    return {
      instr: '次の問いに答えなさい。',
      items: [
        { q: `$\\sqrt{n}$ の整数部分が ${k} となる自然数 $n$ は何個ありますか。`, a: `$${k}\\leqq \\sqrt{n}<${k + 1}$ より $${k * k}\\leqq n<${(k + 1) ** 2}$。$n=${k * k},\\ \\cdots,\\ ${(k + 1) ** 2 - 1}$ の ${2 * k + 1} 個`, sp: 14, pts: 5 },
        { q: `${M} 以下の自然数 $n$ のうち，$\\sqrt{${c}n}$ が自然数になるものは何個ありますか。`, a: `$${c}n$ が平方数になればよいから，$n=${c}\\times (\\text{自然数})^{2}$ の形。$${c}m^{2}\\leqq ${M}$ を満たす自然数 $m$ を数えて，${cnt2} 個`, sp: 16, pts: 6 },
        { q: `$${L}<\\sqrt{${c}n}<${U}$ を満たす自然数 $n$ は何個ありますか。`, a: `各辺を 2 乗すると $${L * L}<${c}n<${U * U}$。$n=${ns3[0]},\\ \\cdots,\\ ${ns3[ns3.length - 1]}$ の ${ns3.length} 個`, sp: 14, pts: 5 },
      ],
    };
  } });

/* ---- 入試：方眼の上の正方形 ---- */
T({ id: 'heihou_ex_grid', kind: 'block', unit: 'heihou', name: '方眼の上の正方形と平方根', level: 4, kw: '入試 平方根 正方形 方眼 面積 1辺 作図',
  gen(r) {
    const [a, b] = r.pick([[2, 1], [3, 1], [3, 2], [4, 1]]), S = a * a + b * b, [a2, b2] = r.pick([[3, 1], [2, 2], [4, 2], [3, 3], [4, 3]].filter(([x, y]) => x * x + y * y !== S)), S2 = a2 * a2 + b2 * b2;
    const o = [1, 1], P = [o, [o[0] + a, o[1] + b], [o[0] + a - b, o[1] + b + a], [o[0] - b, o[1] + a]].map((q) => [q[0] + b, q[1]]);
    const o2 = [a + b + 3, 1], P2 = [o2, [o2[0] + a2, o2[1] + b2], [o2[0] + a2 - b2, o2[1] + b2 + a2], [o2[0] - b2, o2[1] + a2]].map((q) => [q[0] + b2, q[1]]);
    const W = Math.max(...P2.map((q) => q[0])) + 1, H = Math.max(...P.concat(P2).map((q) => q[1])) + 1;
    const objs = [DK.poly(P, ['A', 'B', 'C', 'D'], 'soft', { w: 1.8 }), DK.ans(DK.poly(P2, [], 'soft', { w: 2 }))];
    return {
      instr: '右の図は，1 目もりが 1 cm の方眼に，正方形 ABCD をかいたものです。',
      fig: DK.fig(W, H, 22, objs, { grid: true }),
      items: [
        { q: '正方形 ABCD の面積を求めなさい。', a: `まわりの正方形（1 辺 ${a + b} cm）から 4 つの直角三角形をひいて，$${(a + b) ** 2}-\\frac{1}{2}\\times ${a}\\times ${b}\\times 4=${S}$（cm²）`, sp: 14, pts: 5 },
        { q: '正方形 ABCD の 1 辺の長さを求めなさい。', a: `面積が ${S} cm² だから，$\\sqrt{${S}}$ cm`, sp: 8, pts: 3 },
        { q: `1 辺の長さが $\\sqrt{${S2}}$ cm の正方形を，方眼の線の交点を頂点としてかきなさい。`, a: `（図の赤い正方形）横に ${a2}，縦に ${b2} 進む辺をもつ正方形をかくと，面積は $${a2}^{2}+${b2}^{2}=${S2}$（cm²）`, sp: 4, pts: 5 },
      ],
    };
  } });

