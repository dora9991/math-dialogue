/* ================================================================
   中3　平方根
   根号をふくむ数は tpl_c_base.js の rq / rAdd / rMul / rTx で正確に計算する
   ================================================================ */
'use strict';
const SQF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
const rqTx = (c, m) => rTx(rq(c, m));
/* √(k²m) の形（例：√12）を表示するための文字列 */
const rawSq = (n) => `\\sqrt{${n}}`;
/* ---- 解説（e）用の補助（hh〜）---- */
/* 係数：1 は省略，-1 は - だけ */
const hhCf = (c) => (c === 1 ? '' : c === -1 ? '-' : String(c));
/* 素因数分解の TeX：72 → 2^{3}\times 3^{2} */
const hhFactTx = (n) => { const fs = []; let m = n; for (let p = 2; p * p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) fs.push([p, e]); } if (m > 1) fs.push([m, 1]); return fs.map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join('\\times '); };
/* 指数が奇数の素数の一覧（72 → [2]） */
const hhOdd = (n) => { const o = []; let m = n; for (let p = 2; p * p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e % 2 === 1) o.push(p); } if (m > 1) o.push(m); return o; };
/* √n を簡単にする式：√12=√(2^2×3)=2√3 */
const hhSq = (n) => { const [k, s] = sqSimp(n); if (s === 1) return `\\sqrt{${n}}=${k}`; if (k === 1) return `\\sqrt{${n}}`; return `\\sqrt{${n}}=\\sqrt{${k}^{2}\\times ${s}}=${k}\\sqrt{${s}}`; };
/* 項の和の TeX：[[係数, 根号などの部分('' なら定数)], …]，係数 0 は省く */
const hhSum = (ts) => { let o = ''; ts.forEach(([c, b]) => { if (c === 0) return; const ab = Math.abs(c), body = (b !== '' && ab === 1) ? b : `${ab}${b}`; o += (o === '' ? (c < 0 ? '-' : '') : (c < 0 ? '-' : '+')) + body; }); return o || '0'; };
/* √(分数) を簡単にする式（f は正の分数） */
const hhRt = (f) => {
  if (f.d === 1) return hhSq(f.n);
  const nd = f.n * f.d, fin = rTx(rq(F(1, f.d), nd)), [k, s] = sqSimp(nd);
  const parts = [`\\sqrt{\\frac{${f.n}}{${f.d}}}`, `\\frac{\\sqrt{${nd}}}{${f.d}}`];
  if (k > 1) parts.push(s === 1 ? `\\frac{${k}}{${f.d}}` : `\\frac{${k}\\sqrt{${s}}}{${f.d}}`);
  if (parts[parts.length - 1] !== fin) parts.push(fin);
  return parts.join('=');
};
const hhGcd = (a, b) => (b === 0 ? Math.abs(a) : hhGcd(b, a % b));

/* ---- 平方根の意味 ---- */
T({ id: 'heihou_meaning', unit: 'heihou', name: '平方根の意味と根号のはずし方', level: 1, instr: '次の問いに答えなさい。', grid: 2, sp: 10, pts: 3, rep: 3, kw: '平方根 根号 ± 2乗 ルート',
  gen(r) {
    const kind = r.int(1, 6), k = r.int(2, 12);
    if (kind === 1) return { q: `${k * k} の平方根を求めなさい。`, a: `$\\pm ${k}$`, e: `【考え方】2 乗して ${k * k} になる数は，正の数と負の数の 2 つある。\n$${k}^{2}=${k * k}$，$(-${k})^{2}=${k * k}$\nよって $\\pm ${k}$\n【注意】$+${k}$ だけでなく，$-${k}$ も答えに入れる。` };
    if (kind === 2) { const [n, d] = r.pick([[4, 9], [9, 16], [16, 25], [1, 36], [25, 49]]); return { q: `$\\frac{${n}}{${d}}$ の平方根を求めなさい。`, a: `$\\pm \\frac{${Math.sqrt(n)}}{${Math.sqrt(d)}}$`, e: `【考え方】2 乗して $\\frac{${n}}{${d}}$ になる数は，正の数と負の数の 2 つある。\n$\\frac{${n}}{${d}}=\\frac{${Math.sqrt(n)}^{2}}{${Math.sqrt(d)}^{2}}=(\\frac{${Math.sqrt(n)}}{${Math.sqrt(d)}})^{2}$\nよって $\\pm \\frac{${Math.sqrt(n)}}{${Math.sqrt(d)}}$` }; }
    if (kind === 3) return { q: `$-\\sqrt{${k * k}}$ を根号を使わずに表しなさい。`, a: `$-${k}$`, e: `【考え方】$\\sqrt{${k * k}}$ は ${k * k} の正の平方根。符号 $-$ は根号の外についている。\n$${k}^{2}=${k * k}$ だから $\\sqrt{${k * k}}=${k}$\nよって $-\\sqrt{${k * k}}=-${k}$` };
    if (kind === 4) { const [t, v] = r.pick([['0.09', '0.3'], ['0.16', '0.4'], ['0.25', '0.5'], ['0.04', '0.2'], ['1.44', '1.2']]); return { q: `$\\sqrt{${t}}$ を根号を使わずに表しなさい。`, a: `$${v}$`, e: `【考え方】2 乗して ${t} になる正の数を考える。\n$${v}^{2}=${t}$\nよって $\\sqrt{${t}}=${v}$` }; }
    if (kind === 5) return { q: `$\\sqrt{(-${k})^{2}}$ を根号を使わずに表しなさい。`, a: `$${k}$`, e: `【考え方】先に $(-${k})^{2}$ を計算する。\n$(-${k})^{2}=${k * k}$ だから $\\sqrt{(-${k})^{2}}=\\sqrt{${k * k}}$\n$${k}^{2}=${k * k}$ で，根号は正の平方根を表すから $${k}$\n【注意】$\\sqrt{(-${k})^{2}}=-${k}$ としない。$\\sqrt{\\ }$ の値は 0 以上。` };
    const m = r.pick(SQF); return { q: `$(-\\sqrt{${m}})^{2}$ を計算しなさい。`, a: `$${m}$`, e: `【考え方】$(-a)^{2}=a^{2}$ と，$(\\sqrt{a})^{2}=a$ を使う。\n$(-\\sqrt{${m}})^{2}=(\\sqrt{${m}})^{2}$\nよって $${m}$` };
  } });

/* ---- 平方根の大小 ---- */
T({ id: 'heihou_compare', unit: 'heihou', name: '平方根の大小', level: 1, instr: '次の各組の数の大小を，不等号を使って表しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '平方根 大小 不等号 2乗して比べる',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const k = r.int(2, 6), m = tryUntil(() => r.int(k * k - k, k * k + k), (x) => x !== k * k && Math.sqrt(x) % 1 !== 0); const bigger = m > k * k; return { q: `$${k}$，$\\sqrt{${m}}$`, a: bigger ? `$${k}<\\sqrt{${m}}$` : `$\\sqrt{${m}}<${k}$`, e: `【考え方】正の数どうしは，2 乗してくらべる。\n$${k}^{2}=${k * k}$，$(\\sqrt{${m}})^{2}=${m}$ で，$${k * k}${bigger ? '<' : '>'}${m}$\nだから $${k}${bigger ? '<' : '>'}\\sqrt{${m}}$\nよって ${bigger ? `$${k}<\\sqrt{${m}}$` : `$\\sqrt{${m}}<${k}$`}` }; }
    if (kind === 2) { const k = r.int(2, 6), m = tryUntil(() => r.int(k * k - k, k * k + k), (x) => x !== k * k); const bigger = -Math.sqrt(m) > -k; return { q: `$-${k}$，$-\\sqrt{${m}}$`, a: bigger ? `$-${k}<-\\sqrt{${m}}$` : `$-\\sqrt{${m}}<-${k}$`, e: `【考え方】負の数は，絶対値が大きいほど小さい。絶対値 $${k}$ と $\\sqrt{${m}}$ を 2 乗してくらべる。\n$${k}^{2}=${k * k}$，$(\\sqrt{${m}})^{2}=${m}$ で，$${k * k}${m > k * k ? '<' : '>'}${m}$ だから $${k}${m > k * k ? '<' : '>'}\\sqrt{${m}}$\n絶対値は $\\sqrt{${m}}$ のほうが${m > k * k ? '大きい' : '小さい'}から，$-\\sqrt{${m}}$ のほうが${m > k * k ? '小さい' : '大きい'}\nよって ${bigger ? `$-${k}<-\\sqrt{${m}}$` : `$-\\sqrt{${m}}<-${k}$`}` }; }
    const o = tryUntil(() => ({ a: r.int(2, 5), m: r.pick([2, 3, 5]), b: r.int(2, 5), n: r.pick([2, 3, 5, 6, 7]) }), (z) => z.m !== z.n && z.a * z.a * z.m !== z.b * z.b * z.n);
    const L = o.a * o.a * o.m, R = o.b * o.b * o.n;
    return { q: `$${o.a}\\sqrt{${o.m}}$，$${o.b}\\sqrt{${o.n}}$`, a: L < R ? `$${o.a}\\sqrt{${o.m}}<${o.b}\\sqrt{${o.n}}$` : `$${o.b}\\sqrt{${o.n}}<${o.a}\\sqrt{${o.m}}$`,
      e: `【考え方】根号の外の数を根号の中に入れて，根号の中の数をくらべる。\n$${o.a}\\sqrt{${o.m}}=\\sqrt{${o.a}^{2}\\times ${o.m}}=\\sqrt{${L}}$\n$${o.b}\\sqrt{${o.n}}=\\sqrt{${o.b}^{2}\\times ${o.n}}=\\sqrt{${R}}$\n$${L}${L < R ? '<' : '>'}${R}$ だから ${L < R ? `$${o.a}\\sqrt{${o.m}}<${o.b}\\sqrt{${o.n}}$` : `$${o.b}\\sqrt{${o.n}}<${o.a}\\sqrt{${o.m}}$`}` };
  } });

/* ---- a√b の形 ---- */
T({ id: 'heihou_simplify', unit: 'heihou', name: '根号の中を簡単にする（a√b の形）', level: 1, instr: '次の問いに答えなさい。', grid: 2, sp: 10, pts: 3, rep: 3, kw: '平方根 a√b 根号の中 簡単にする 平方数',
  gen(r) {
    const k = r.int(2, 6), m = r.pick([2, 3, 5, 6, 7]);
    if (r.chance(0.6)) return { q: `$\\sqrt{${k * k * m}}$ を $a\\sqrt{b}$ の形に表しなさい。`, a: `$${k}\\sqrt{${m}}$`, e: `【考え方】根号の中を（平方数）×（ほかの数）に分けて，平方数を根号の外に出す。\n$${k * k * m}=${k}^{2}\\times ${m}$ だから\n$\\sqrt{${k * k * m}}=\\sqrt{${k}^{2}\\times ${m}}=${k}\\sqrt{${m}}$\n【注意】根号の外に出すときは $${k}^{2}$ ではなく $${k}$ を出す。` };
    return { q: `$${k}\\sqrt{${m}}$ を $\\sqrt{a}$ の形に表しなさい。`, a: `$\\sqrt{${k * k * m}}$`, e: `【考え方】根号の外の数を 2 乗して，根号の中に入れる。\n$${k}=\\sqrt{${k}^{2}}$ だから\n$${k}\\sqrt{${m}}=\\sqrt{${k}^{2}}\\times \\sqrt{${m}}=\\sqrt{${k}^{2}\\times ${m}}=\\sqrt{${k * k * m}}$\n【注意】$${k}$ をそのまま入れて $\\sqrt{${k * m}}$ としない。2 乗して入れる。` };
  } });

/* ---- 有理数と無理数 ---- */
const C3_NUMS = [['\\sqrt{4}', true, '$\\sqrt{4}=2$ は有理数'], ['\\sqrt{5}', false, '$\\sqrt{5}$ は 5 が平方数でないから無理数'], ['0.3', true, '$0.3=\\frac{3}{10}$ は有理数'], ['\\pi', false, '$\\pi$ は円周率で無理数'], ['-\\sqrt{9}', true, '$-\\sqrt{9}=-3$ は有理数'], ['\\frac{2}{3}', true, '$\\frac{2}{3}$ は分数だから有理数'], ['\\sqrt{0.16}', true, '$\\sqrt{0.16}=0.4$ は有理数'], ['\\sqrt{12}', false, '$\\sqrt{12}=2\\sqrt{3}$ は無理数'], ['-\\sqrt{7}', false, '$-\\sqrt{7}$ は 7 が平方数でないから無理数'], ['\\sqrt{\\frac{4}{9}}', true, '$\\sqrt{\\frac{4}{9}}=\\frac{2}{3}$ は有理数'], ['\\sqrt{0.4}', false, '$\\sqrt{0.4}=\\frac{\\sqrt{10}}{5}$ は無理数'], ['\\frac{\\sqrt{3}}{2}', false, '$\\frac{\\sqrt{3}}{2}$ は分子が無理数だから無理数']];
T({ id: 'heihou_rational', unit: 'heihou', name: '有理数と無理数', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 3, kw: '有理数 無理数 分類 平方根 分数',
  gen(r) {
    const pick = tryUntil(() => r.sample(C3_NUMS, 6), (s) => s.filter((z) => z[1]).length >= 2 && s.filter((z) => !z[1]).length >= 2);
    return { q: `次の数の中から無理数をすべて選びなさい。\n${pick.map((z) => `$${z[0]}$`).join('，　')}`, a: pick.filter((z) => !z[1]).map((z) => `$${z[0]}$`).join('，'),
      e: `【考え方】根号をはずしたり簡単にしたりして，整数や分数（有限小数）で表せれば有理数，表せなければ無理数。\n${[0, 2, 4].map((i) => `${pick[i][2]}，${pick[i + 1][2]}`).join('\n')}\nよって ${pick.filter((z) => !z[1]).map((z) => `$${z[0]}$`).join('，')}` };
  } });

/* ---- 根号をふくむ乗除 ---- */
T({ id: 'heihou_muldiv', unit: 'heihou', name: '根号をふくむ式の乗法・除法', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 12, pts: 3, rep: 3, kw: '平方根 乗法 除法 √a×√b',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const o = tryUntil(() => ({ a: r.pick([2, 3, 5, 6, 8, 10, 12, 15]), b: r.pick([2, 3, 5, 6, 10, 12, 15, 18]) }), (z) => z.a !== z.b && sqSimp(z.a * z.b)[0] > 1); return { q: `$\\sqrt{${o.a}}\\times \\sqrt{${o.b}}$`, a: `$${rTx(rMul(rq(1, o.a), rq(1, o.b)))}$`, e: `【考え方】$\\sqrt{a}\\times \\sqrt{b}=\\sqrt{a\\times b}$ を使い，根号の中を簡単にする。\n$\\sqrt{${o.a}}\\times \\sqrt{${o.b}}=\\sqrt{${o.a}\\times ${o.b}}=\\sqrt{${o.a * o.b}}$\n$${hhSq(o.a * o.b)}$` }; }
    if (kind === 2) { const b = r.pick([2, 3, 5, 6]), k = r.pick([2, 3, 4, 5]), m = r.pick([1, 2, 3, 5].filter((x) => x !== b)); const A = b * k * k * m; return { q: `$\\sqrt{${A}}\\div \\sqrt{${b}}$`, a: `$${rqTx(1, k * k * m)}$`, e: `【考え方】$\\sqrt{a}\\div \\sqrt{b}=\\sqrt{a\\div b}$ を使う。\n$\\sqrt{${A}}\\div \\sqrt{${b}}=\\sqrt{${A}\\div ${b}}=\\sqrt{${k * k * m}}$\n$${hhSq(k * k * m)}$` }; }
    const c1 = r.int(2, 4), a = r.pick([2, 3, 5, 6]), c2 = r.nz(-3, 3), b = r.pick([2, 3, 6, 10].filter((x) => x !== a)); const [kk, ss] = sqSimp(a * b), pc = c1 * c2;
    return { q: `$${c1}\\sqrt{${a}}\\times ${c2 < 0 ? `(${hhCf(c2)}\\sqrt{${b}})` : `${c2 === 1 ? '' : c2}\\sqrt{${b}}`}$`, a: `$${rTx(rMul(rq(c1, a), rq(c2, b)))}$`,
      e: `【考え方】係数どうし，根号の中どうしをかける。\n$(${c1}\\times ${c2 < 0 ? `(${c2})` : c2})\\times (\\sqrt{${a}}\\times \\sqrt{${b}})=${hhCf(pc)}\\sqrt{${a * b}}$\n${kk > 1 ? `$\\sqrt{${a * b}}=${kk}\\sqrt{${ss}}$ だから $${hhCf(pc)}\\times ${kk}\\sqrt{${ss}}=${rTx(rMul(rq(c1, a), rq(c2, b)))}$` : `よって $${rTx(rMul(rq(c1, a), rq(c2, b)))}$`}` };
  } });

/* ---- 根号をふくむ加減 ---- */
T({ id: 'heihou_addsub', unit: 'heihou', name: '根号をふくむ式の加法・減法', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 12, pts: 3, rep: 3, kw: '平方根 加法 減法 同類項 a√b にする',
  gen(r) {
    const m = r.pick([2, 3, 5]), ks = r.sample([1, 2, 3, 4, 5], 3), ss = [1, r.sign(), r.sign()], cs = ks.map(() => r.int(1, 3));
    /* c√(k²m) の形の項を 3 つ（1 つめは係数つきの a√m） */
    const parts = [`${cs[0] * ks[0] === 1 ? '' : cs[0] * ks[0]}\\sqrt{${m}}`, `\\sqrt{${ks[1] * ks[1] * m}}`, `\\sqrt{${ks[2] * ks[2] * m}}`];
    const val2 = F(cs[0] * ks[0]).add(F(ss[1] * ks[1])).add(F(ss[2] * ks[2]));
    const c0 = cs[0] * ks[0], sm = `\\sqrt{${m}}`;
    if (val2.n === 0) return { q: `$${parts[0]}+\\sqrt{${m}}$`, a: `$${rTx(rq(cs[0] * ks[0] + 1, m))}$`, e: `【考え方】根号の中が同じ数だから，同類項のように係数をまとめる。\n$${hhCf(c0)}${sm}+${sm}=(${c0}+1)${sm}$\nよって $${rTx(rq(cs[0] * ks[0] + 1, m))}$` };
    const q = parts[0] + (ss[1] > 0 ? '+' : '-') + parts[1] + (ss[2] > 0 ? '+' : '-') + parts[2];
    const conv = [1, 2].filter((i) => ks[i] > 1).map((i) => `$\\sqrt{${ks[i] * ks[i] * m}}=${ks[i]}${sm}$`).join('，');
    return { q: `$${q}$`, a: `$${rTx(rq(val2, m))}$`,
      e: `【考え方】根号の中を同じ数 ${m} にそろえてから，同類項のように係数をまとめる。\n${conv ? `${conv}\n` : ''}$${hhSum([[c0, sm], [ss[1] * ks[1], sm], [ss[2] * ks[2], sm]])}=(${c0}${ss[1] > 0 ? '+' : '-'}${ks[1]}${ss[2] > 0 ? '+' : '-'}${ks[2]})${sm}$\nよって $${rTx(rq(val2, m))}$` };
  } });

/* ---- 分母の有理化 ---- */
T({ id: 'heihou_rationalize', unit: 'heihou', name: '分母の有理化', level: 2, instr: '次の数の分母を有理化しなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '分母の有理化 平方根 分数 根号',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7]), kind = r.int(1, 2);
    if (kind === 1) { const k = r.pick([1, 2, 3, 4, 6]) * (r.chance(0.5) ? m : 1); return { q: `$\\frac{${k}}{\\sqrt{${m}}}$`, a: `$${rTx(rq(F(k, m), m))}$`,
      e: `【考え方】分母と分子に $\\sqrt{${m}}$ をかけて，分母から根号をなくす。\n$\\frac{${k}}{\\sqrt{${m}}}=\\frac{${k}\\times \\sqrt{${m}}}{\\sqrt{${m}}\\times \\sqrt{${m}}}=\\frac{${hhCf(k)}\\sqrt{${m}}}{${m}}$\n${hhGcd(k, m) > 1 ? '約分して' : 'よって'} $${rTx(rq(F(k, m), m))}$` }; }
    const a = r.pick([2, 3, 5, 7].filter((x) => x !== m)); const [ka, sa] = sqSimp(a * m);
    return { q: `$\\frac{\\sqrt{${a}}}{\\sqrt{${m}}}$`, a: `$${rTx(rq(F(1, m), a * m))}$`,
      e: `【考え方】分母と分子に $\\sqrt{${m}}$ をかけて，分母から根号をなくす。\n$\\frac{\\sqrt{${a}}}{\\sqrt{${m}}}=\\frac{\\sqrt{${a}}\\times \\sqrt{${m}}}{\\sqrt{${m}}\\times \\sqrt{${m}}}=\\frac{\\sqrt{${a * m}}}{${m}}$\n${ka > 1 ? `$\\sqrt{${a * m}}=${ka}${sa > 1 ? `\\sqrt{${sa}}` : ''}$ だから $\\frac{${ka}${sa > 1 ? `\\sqrt{${sa}}` : ''}}{${m}}=${rTx(rq(F(1, m), a * m))}$` : `よって $${rTx(rq(F(1, m), a * m))}$`}` };
  } });

/* ---- 展開・分配法則を使った計算 ---- */
T({ id: 'heihou_mixed', unit: 'heihou', name: '根号をふくむ式の展開', level: 2, instr: '次の計算をしなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '平方根 展開 乗法公式 分配法則',
  gen(r) {
    const kind = r.int(1, 4), a = r.pick([2, 3, 5, 6, 7]);
    if (kind === 1) { const k = r.nz(-4, 4), P = rAdd(rq(1, a), rq(k, 1)); return { q: `$(\\sqrt{${a}}${k > 0 ? '+' : '-'}${Math.abs(k)})^{2}$`, a: `$${rTx(rMul(P, P))}$`,
      e: `【考え方】乗法公式 $(x${k > 0 ? '+' : '-'}y)^{2}=x^{2}${k > 0 ? '+' : '-'}2xy+y^{2}$ を使う。\n$(\\sqrt{${a}}${k > 0 ? '+' : '-'}${Math.abs(k)})^{2}=(\\sqrt{${a}})^{2}${k > 0 ? '+' : '-'}2\\times ${Math.abs(k)}\\times \\sqrt{${a}}+${k * k}$\n$=${hhSum([[a, ''], [2 * k, `\\sqrt{${a}}`], [k * k, '']])}$\nよって $${rTx(rMul(P, P))}$` }; }
    if (kind === 2) { const b = r.pick([2, 3, 5].filter((x) => x !== a)); return { q: `$(\\sqrt{${a}}+\\sqrt{${b}})(\\sqrt{${a}}-\\sqrt{${b}})$`, a: `$${a - b}$`, e: `【考え方】乗法公式 $(x+y)(x-y)=x^{2}-y^{2}$ を使う。\n$(\\sqrt{${a}}+\\sqrt{${b}})(\\sqrt{${a}}-\\sqrt{${b}})=(\\sqrt{${a}})^{2}-(\\sqrt{${b}})^{2}$\n$=${a}-${b}=${a - b}$` }; }
    if (kind === 3) { const b = r.pick([2, 3, 6].filter((x) => x !== a)), c = r.int(1, 4), P = rAdd(rq(1, b), rq(-c, 1)), [kb, sb] = sqSimp(a * b); return { q: `$\\sqrt{${a}}(\\sqrt{${b}}-${c})$`, a: `$${rTx(rMul(rq(1, a), P))}$`,
      e: `【考え方】分配法則で展開してから，根号の中を簡単にする。\n$\\sqrt{${a}}(\\sqrt{${b}}-${c})=\\sqrt{${a}}\\times \\sqrt{${b}}-${hhCf(c)}\\sqrt{${a}}=\\sqrt{${a * b}}-${hhCf(c)}\\sqrt{${a}}$\n${kb > 1 ? `$\\sqrt{${a * b}}=${kb}\\sqrt{${sb}}$ だから ` : 'よって '}$${rTx(rMul(rq(1, a), P))}$` }; }
    const c = r.int(1, 5), d = r.nz(-4, 4), P = rAdd(rq(1, a), rq(c, 1)), Q = rAdd(rq(1, a), rq(d, 1)); return { q: `$(\\sqrt{${a}}+${c})(\\sqrt{${a}}${d > 0 ? '+' : '-'}${Math.abs(d)})$`, a: `$${rTx(rMul(P, Q))}$`,
      e: `【考え方】乗法公式 $(x+a)(x+b)=x^{2}+(a+b)x+ab$ を使う（$x=\\sqrt{${a}}$）。\n$(\\sqrt{${a}}+${c})(\\sqrt{${a}}${d > 0 ? '+' : '-'}${Math.abs(d)})=(\\sqrt{${a}})^{2}+(${c}${d > 0 ? '+' : '-'}${Math.abs(d)})\\sqrt{${a}}+${c}\\times ${d < 0 ? `(${d})` : d}$\n$=${hhSum([[a, ''], [c + d, `\\sqrt{${a}}`], [c * d, '']])}$\nよって $${rTx(rMul(P, Q))}$` };
  } });

/* ---- 近似値 ---- */
T({ id: 'heihou_approx', unit: 'heihou', name: '平方根の近似値を使った計算', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '平方根 近似値 √2 √3 √5 小数',
  gen(r) {
    const [m, v] = r.pick([[2, '1.414'], [3, '1.732'], [5, '2.236']]), V = Number(v), kind = r.int(1, 3);
    if (kind === 1) return { q: `$\\sqrt{${m}}=${v}$ として，$\\sqrt{${m * 100}}$ の値を求めなさい。`, a: `$${(V * 10).toFixed(2)}$`, e: `【考え方】根号の中を $100=10^{2}$ を使って $a\\sqrt{${m}}$ の形に直し，$\\sqrt{${m}}$ に近似値をあてはめる。\n$\\sqrt{${m * 100}}=\\sqrt{10^{2}\\times ${m}}=10\\sqrt{${m}}$\n$=10\\times ${v}=${(V * 10).toFixed(2)}$` };
    if (kind === 2) return { q: `$\\sqrt{${m}}=${v}$ として，$\\sqrt{0.0${m}}$ の値を求めなさい。`, a: `$${(V / 10).toFixed(4)}$`, e: `【考え方】$0.0${m}=\\frac{${m}}{100}$ と考えて，$\\sqrt{${m}}$ を使う。\n$\\sqrt{0.0${m}}=\\sqrt{\\frac{${m}}{100}}=\\frac{\\sqrt{${m}}}{10}$\n$=${v}\\div 10=${(V / 10).toFixed(4)}$` };
    return { q: `$\\sqrt{${m}}=${v}$ として，$\\frac{${m * 2}}{\\sqrt{${m}}}$ の値を求めなさい。`, a: `$${(V * 2).toFixed(3)}$`, e: `【考え方】分母を有理化して，$a\\sqrt{${m}}$ の形にする。\n$\\frac{${m * 2}}{\\sqrt{${m}}}=\\frac{${m * 2}\\times \\sqrt{${m}}}{\\sqrt{${m}}\\times \\sqrt{${m}}}=\\frac{${m * 2}\\sqrt{${m}}}{${m}}=2\\sqrt{${m}}$\n$=2\\times ${v}=${(V * 2).toFixed(3)}$` };
  } });

/* ---- 平方根と整数（範囲） ---- */
T({ id: 'heihou_int_range', unit: 'heihou', name: '平方根の範囲にある整数', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, rep: 2, kw: '平方根 整数 範囲 自然数 個数 不等式',
  gen(r) {
    if (r.chance(0.5)) { const k = r.int(2, 8); return { q: `$${k}<\\sqrt{a}<${k + 1}$ を満たす自然数 $a$ は何個ありますか。`, a: `${2 * k} 個`, e: `【考え方】各辺を 2 乗して，$a$ の範囲を求める。\n各辺は正だから，2 乗すると $${k}^{2}<a<${k + 1}^{2}$，つまり $${k * k}<a<${(k + 1) ** 2}$\n$a=${k * k + 1},\\ \\cdots,\\ ${(k + 1) ** 2 - 1}$ だから，$${(k + 1) ** 2 - 1}-${k * k}=${2 * k}$ より ${2 * k} 個` }; }
    const o = tryUntil(() => ({ p: r.int(3, 30), q: r.int(20, 90) }), (z) => z.q > z.p + 10 && Math.sqrt(z.p) % 1 !== 0 && Math.sqrt(z.q) % 1 !== 0);
    const ns = []; for (let n = 1; n * n < o.q; n++) if (n * n > o.p) ns.push(n);
    return { q: `$\\sqrt{${o.p}}<n<\\sqrt{${o.q}}$ を満たす整数 $n$ をすべて求めなさい。`, a: `$n=${ns.join(',\\ ')}$`, e: `【考え方】各辺を 2 乗して，$n^{2}$ の範囲を求める。\n各辺は正だから，2 乗すると $${o.p}<n^{2}<${o.q}$\nこの範囲にある平方数は ${ns.map((n) => `$${n}^{2}=${n * n}$`).join('，')}\nよって $n=${ns.join(',\\ ')}$` };
  } });

/* ---- √ の中が自然数の 2 乗になる ---- */
T({ id: 'heihou_integer_n', unit: 'heihou', name: '√ の中が平方数になる自然数 n', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, rep: 2, kw: '平方根 自然数 平方数 素因数分解 最小 整数になる',
  gen(r) {
    if (r.chance(0.5)) { const base = r.pick([12, 18, 20, 24, 28, 45, 50, 54, 63, 72, 75, 90, 98]); const [k, m] = sqSimp(base); return { q: `$\\sqrt{${base}n}$ が自然数となるような，もっとも小さい自然数 $n$ を求めなさい。`, a: `$n=${m}$`, e: `【考え方】根号の中を素因数分解して，すべての素数の指数が偶数になるように $n$ を決める。\n$${base}=${hhFactTx(base)}$ で，指数が奇数の素数は ${hhOdd(base).join('，')}\nだから $n=${m}$ のとき $\\sqrt{${base * m}}=\\sqrt{${k * m}^{2}}=${k * m}$ で自然数になる。\nよって $n=${m}$` }; }
    const { N, s, ns } = tryUntil(() => { const N0 = r.pick([50, 60, 72, 80, 98, 75, 84]), s0 = r.pick([2, 3]), n0 = []; for (let n = 1; s0 * n <= N0; n++) { const t = N0 - s0 * n, q = Math.round(Math.sqrt(t)); if (q * q === t) n0.push(n); } return { N: N0, s: s0, ns: n0 }; }, (z) => z.ns.length >= 2 && z.ns.length <= 6);
    return { q: `$\\sqrt{${N}-${s}n}$ が整数となるような自然数 $n$ をすべて求めなさい。`, a: `$n=${ns.join(',\\ ')}$`,
      e: `【考え方】根号の中 $${N}-${s}n$ が 0 以上の平方数になればよい。候補をしぼって調べる。\n$${N}-${s}n$ は 0 以上 ${N - s} 以下の整数だから，その範囲の平方数 ${Array.from({ length: Math.floor(Math.sqrt(N - s)) + 1 }, (_, k) => k * k).join('，')}\nこのうち，${N} からひいて ${s} の倍数になるもの ${Array.from({ length: Math.floor(Math.sqrt(N - s)) + 1 }, (_, k) => k * k).filter((v) => (N - v) % s === 0).join('，')} を調べる。\n${ns.map((n) => { const t = N - s * n, q = Math.round(Math.sqrt(t)); return `$n=${n}$ のとき $${N}-${s}\\times ${n}=${t}=${q}^{2}$`; }).reduce((acc, x, i) => { const L = Math.floor(i / 3); acc[L] = (acc[L] ? acc[L] + '，' : '') + x; return acc; }, []).join('\n')}\nよって $n=${ns.join(',\\ ')}$` };
  } });

/* ---- 整数部分・小数部分 ---- */
T({ id: 'heihou_frac_part', unit: 'heihou', name: '平方根の整数部分と小数部分', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '平方根 整数部分 小数部分 式の値 因数分解',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15]), k = Math.floor(Math.sqrt(m));
    return { q: `$\\sqrt{${m}}$ の小数部分を $a$ とするとき，$a^{2}+${2 * k}a$ の値を求めなさい。`, a: `$${m - k * k}$`,
      e: `【考え方】$\\sqrt{${m}}$ の整数部分を求めて小数部分 $a$ を表し，$a^{2}+${2 * k}a$ は $(a+${k})^{2}$ を使って式を変形する。\n$${k * k}<${m}<${(k + 1) ** 2}$ より $${k}<\\sqrt{${m}}<${k + 1}$ だから，整数部分は ${k}\n小数部分は $a=\\sqrt{${m}}-${k}$ で，$a+${k}=\\sqrt{${m}}$\n$a^{2}+${2 * k}a=(a+${k})^{2}-${k * k}=(\\sqrt{${m}})^{2}-${k * k}=${m}-${k * k}=${m - k * k}$` };
  } });

/* ---- 入試：x=√a+b のときの式の値 ---- */
T({ id: 'heihou_ex_subst', kind: 'block', unit: 'heihou', name: '根号をふくむ数を代入した式の値', level: 4, kw: '入試 平方根 式の値 因数分解 代入 和と積 x+y xy',
  gen(r) {
    const m = r.pick([2, 3, 5, 6, 7]), c = r.int(1, 4), X = rAdd(rq(1, m), rq(c, 1)), Y = rAdd(rq(1, m), rq(-c, 1));
    return {
      instr: `$x=\\sqrt{${m}}+${c}$，$y=\\sqrt{${m}}-${c}$ のとき，次の式の値を求めなさい。`,
      items: [
        { q: '$xy$', a: `$${m - c * c}$`, e: `【考え方】$(a+b)(a-b)=a^{2}-b^{2}$ を使う。\n$xy=(\\sqrt{${m}}+${c})(\\sqrt{${m}}-${c})=(\\sqrt{${m}})^{2}-${c}^{2}$\n$=${m}-${c * c}=${m - c * c}$`, sp: 10, pts: 3 },
        { q: '$x^{2}-y^{2}$', a: `$${rTx(rq(4 * c, m))}$`, e: `【考え方】$x^{2}-y^{2}=(x+y)(x-y)$ と因数分解してから代入する。\n$x+y=(\\sqrt{${m}}+${c})+(\\sqrt{${m}}-${c})=2\\sqrt{${m}}$，$x-y=(\\sqrt{${m}}+${c})-(\\sqrt{${m}}-${c})=${2 * c}$\n$x^{2}-y^{2}=(x+y)(x-y)=2\\sqrt{${m}}\\times ${2 * c}=${rTx(rq(4 * c, m))}$`, sp: 12, pts: 4 },
        { q: '$x^{2}+y^{2}$', a: `$${4 * m - 2 * (m - c * c)}$`, e: `【考え方】$x^{2}+y^{2}=(x+y)^{2}-2xy$ と変形して，$x+y$ と $xy$ を代入する。\n$x+y=2\\sqrt{${m}}$，$xy=(\\sqrt{${m}})^{2}-${c}^{2}=${m - c * c}$\n$x^{2}+y^{2}=(2\\sqrt{${m}})^{2}-2\\times ${txp(F(m - c * c))}$\n$=${4 * m}-${txp(F(2 * (m - c * c)))}=${4 * m - 2 * (m - c * c)}$`, sp: 12, pts: 4 },
        { q: `$x^{2}-${2 * c}x+${c * c}$`, a: `$${m}$`, e: `【考え方】先に因数分解してから代入する。\n$x^{2}-${2 * c}x+${c * c}=(x-${c})^{2}$\n$x-${c}=\\sqrt{${m}}$ だから $(x-${c})^{2}=(\\sqrt{${m}})^{2}=${m}$`, sp: 12, pts: 4 },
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
        { q: `$\\sqrt{n}$ の整数部分が ${k} となる自然数 $n$ は何個ありますか。`, a: `${2 * k + 1} 個`, e: `【考え方】整数部分が ${k} とは $${k}\\leqq \\sqrt{n}<${k + 1}$ ということ。各辺を 2 乗して $n$ の範囲を求める。\n各辺は正だから，2 乗すると $${k * k}\\leqq n<${(k + 1) ** 2}$\n$n=${k * k},\\ \\cdots,\\ ${(k + 1) ** 2 - 1}$ だから，$${(k + 1) ** 2 - 1}-${k * k}+1=${2 * k + 1}$ より ${2 * k + 1} 個`, sp: 14, pts: 5 },
        { q: `${M} 以下の自然数 $n$ のうち，$\\sqrt{${c}n}$ が自然数になるものは何個ありますか。`, a: `${cnt2} 個`, e: `【考え方】$${c}n$ が自然数の 2 乗になる $n$ の形を考える。\n${c} は素数だから，$${c}n$ が平方数になるのは $n=${c}\\times m^{2}$（$m$ は自然数）のとき\n$${c}m^{2}\\leqq ${M}$ を満たす $m$ を調べると，$m=${cnt2}$ のとき $${c}\\times ${cnt2}^{2}=${c * cnt2 * cnt2}$，$m=${cnt2 + 1}$ のとき $${c}\\times ${cnt2 + 1}^{2}=${c * (cnt2 + 1) ** 2}$ だから $m=1,\\ \\cdots,\\ ${cnt2}$\nよって ${cnt2} 個`, sp: 16, pts: 6 },
        { q: `$${L}<\\sqrt{${c}n}<${U}$ を満たす自然数 $n$ は何個ありますか。`, a: `${ns3.length} 個`, e: `【考え方】各辺を 2 乗して，$n$ の範囲を求める。\n各辺は正だから，2 乗すると $${L * L}<${c}n<${U * U}$\n各辺を ${c} でわって $${tx(F(L * L, c))}<n<${tx(F(U * U, c))}$\nこの範囲の自然数は $n=${ns3[0]},\\ \\cdots,\\ ${ns3[ns3.length - 1]}$ だから，${ns3.length} 個`, sp: 14, pts: 5 },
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
        { q: '正方形 ABCD の面積を求めなさい。', a: `${S} cm²`, e: `【考え方】正方形 ABCD のまわりに大きな正方形をかき，その面積から，すみの 4 つの合同な直角三角形の面積をひく。\n図で，直角三角形の直角をはさむ 2 辺は ${a} cm と ${b} cm だから，まわりの正方形の 1 辺は ${a} + ${b} = ${a + b}（cm）\n$${(a + b) ** 2}-\\frac{1}{2}\\times ${a}\\times ${b}\\times 4=${(a + b) ** 2}-${2 * a * b}=${S}$（cm²）`, sp: 14, pts: 5 },
        { q: '正方形 ABCD の 1 辺の長さを求めなさい。', a: `$\\sqrt{${S}}$ cm`, e: `【考え方】正方形の 1 辺の長さは，面積の正の平方根。\n1 辺を $x$ cm とすると，面積が ${S} cm² だから $x^{2}=${S}$\n$x>0$ より $x=\\sqrt{${S}}$`, sp: 8, pts: 3 },
        { q: `1 辺の長さが $\\sqrt{${S2}}$ cm の正方形を，方眼の線の交点を頂点としてかきなさい。`, a: `（図の赤い正方形）横に ${a2}，縦に ${b2} 進む辺をもつ正方形をかくと，面積は $${a2}^{2}+${b2}^{2}=${S2}$（cm²）`, e: `【考え方】面積が ${S2} cm² の正方形を，方眼の線の交点を頂点としてかく。\n横に ${a2}，縦に ${b2} 進む線分を 1 辺とする正方形は，まわりの 1 辺 ${a2 + b2} cm の正方形から 4 つの直角三角形をひいて，$${(a2 + b2) ** 2}-\\frac{1}{2}\\times ${a2}\\times ${b2}\\times 4=${S2}$（cm²）\nつまり面積が ${S2} cm² だから，1 辺は $\\sqrt{${S2}}$ cm になる。この線分を 1 辺として，直角に残りの 3 辺をかく。`, sp: 4, pts: 5 },
      ],
    };
  } });

