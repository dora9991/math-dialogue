/* ================================================================
   x_kiso3_k3heihou.js — 基礎がため 中3：平方根（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso3_heihou_shiage1〜5）でも同じものを使う。
   同じ問題が 1 まいの中で重ならないように，ステップは数の一覧の偶数番め，しあげは奇数番めから選ぶ（half）。
   【例】に使った数は一覧に入れない。
   答えの書き方：根号の中は最も小さい自然数／分母に根号を残さない／文字の項の係数 1 は書かない。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'heihou';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 平方根 根号 ';
  const abs = Math.abs;
  const R = (n) => `\\sqrt{${n}}`;
  /* √n = k√s（s は平方因数をもたない） */
  const simp = (n) => { let k = 1, s = n; for (let d = 2; d * d <= s; d++) while (s % (d * d) === 0) { s /= d * d; k *= d; } return [k, s]; };
  const isSq = (n) => simp(n)[1] === 1;
  /* 項の和：tsum([[有理数部分, 1], [係数, √の中]])。s=1 は数の項。係数 0 の項ははぶく */
  const tsum = (ts) => {
    let out = '';
    ts.forEach(([c, s]) => {
      if (!c) return;
      const m = s === 1 ? String(abs(c)) : (abs(c) === 1 ? '' : String(abs(c))) + R(s);
      out += (c < 0 ? '-' : (out ? '+' : '')) + m;
    });
    return out || '0';
  };
  /* 数の一覧の半分（w=0：ステップ用，w=1：しあげ用） */
  const half = (list, w) => (w === undefined ? list : list.filter((_, i) => i % 2 === w));
  const ALT = '（項の順はちがってもよい）';

  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る */
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k))); });
    out.forEach((o) => { delete o.k; });
    return out;
  };
  const num = (v) => String(v);

  const MK = {};

  /* ---- 1 平方根を求める（±） ---- */
  MK.root = (r, w) => {
    const SM = half([4, 16, 25, 36, 49, 64, 81, 100], w), LG = half([121, 144, 169, 196, 225], w);
    const NS = half([2, 3, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21], w);
    const ePerf = (n, s) => `【考え方】2 乗して ${n} になる数を探す。正の数と負の数の 2 つある。\n$${s}^{2}=${n}$，$(-${s})^{2}=${n}$ だから $\\pm ${s}$`;
    const eNs = (n) => `【考え方】2 乗して ${n} になる整数はない。このときは，根号を使って書く。\n$(\\sqrt{${n}})^{2}=${n}$，$(-\\sqrt{${n}})^{2}=${n}$ だから $\\pm\\sqrt{${n}}$`;
    const perf = (list) => () => { const n = r.pick(list), s = Math.sqrt(n);
      return { n, s, k: 'p' + n }; };
    const f1 = () => { const g = perf(SM)();
      return { q: `$${g.n}$ の平方根は，$\\ana^{2}=${g.n}$ だから $\\pm\\ana$`, a: seq(g.s, g.s), e: ePerf(g.n, g.s), sp: 2, pts: 2, k: g.k }; };
    const f2 = () => { const n = r.pick(NS);
      return { q: `$${n}$ の平方根は，整数にならないので，根号を使って $\\pm\\sqrt{\\ana}$`, a: seq(n), e: eNs(n), sp: 2, pts: 2, k: 'n' + n }; };
    const pp = (list) => () => { const g = perf(list)();
      return { q: `$${g.n}$ の平方根を求めなさい。`, a: `$\\pm ${g.s}$`, e: ePerf(g.n, g.s), sp: 4, pts: 2, k: g.k }; };
    const pn = () => { const n = r.pick(NS);
      return { q: `$${n}$ の平方根を求めなさい。`, a: `$\\pm\\sqrt{${n}}$`, e: eNs(n), sp: 4, pts: 2, k: 'n' + n }; };
    return { f1, f2, p1: pp(SM), p2: pn, p3: pp(LG), p4: pn };
  };

  /* ---- 2 √a の値（正）と −√a ---- */
  MK.val = (r, w) => {
    const V = half([4, 9, 16, 36, 49, 64, 81, 100, 121, 144, 169, 196], w), W = half([225, 256, 289, 324, 361, 400], w);
    const eV = (form, n, s) => {
      const base = `【考え方】根号の中を（整数）² の形にして，根号をはずす。$\\sqrt{\\ }$ の値は 0 以上。\n`;
      if (form === 'p') return `${base}$\\sqrt{${n}}=\\sqrt{${s}^{2}}=${s}$`;
      if (form === 'm') return `${base}$-\\sqrt{${n}}=-\\sqrt{${s}^{2}}=-${s}$（符号 $-$ は根号の外についている）`;
      return `${base}$\\pm\\sqrt{${n}}=\\pm\\sqrt{${s}^{2}}=\\pm ${s}$（$+${s}$ と $-${s}$ の 2 つ）`;
    };
    const FM = { p: (n) => R(n), m: (n) => `-${R(n)}`, pm: (n) => `\\pm${R(n)}` };
    const AN = { p: (s) => String(s), m: (s) => `-${s}`, pm: (s) => `\\pm ${s}` };
    const f = (form) => () => { const n = r.pick(V), s = Math.sqrt(n);
      return { q: `$${FM[form](n)}=${form === 'p' ? '' : form === 'm' ? '-' : '\\pm'}\\sqrt{\\ana^{2}}=${form === 'p' ? '' : form === 'm' ? '-' : '\\pm'}\\ana$`, a: seq(s, s), e: eV(form, n, s), sp: 2, pts: 2, k: num(n) }; };
    const p = (form, list) => () => { const n = r.pick(list), s = Math.sqrt(n);
      return { q: `$${FM[form](n)}$ を，根号を使わずに表しなさい。`, a: `$${AN[form](s)}$`, e: eV(form, n, s), sp: 3, pts: 2, k: num(n) }; };
    return { f1: f('p'), f2: f('m'), p1: p('p', V), p2: p('m', V), p3: p('pm', V), p4: p('m', W) };
  };

  /* ---- 3 根号をはずす：(√a)²，(−√a)²，√(n²)，√((−n)²) ---- */
  MK.sq = (r, w) => {
    const A = half([2, 5, 6, 7, 10, 11, 13, 15], w), N = half([2, 5, 6, 7, 8, 9, 10, 11, 12], w);
    const eRoot = (a, neg) => `【考え方】${neg ? '$(-\\sqrt{a})^{2}=(-\\sqrt{a})\\times(-\\sqrt{a})$ で，マイナスどうしのかけ算は + になる。' : '$(\\sqrt{a})^{2}=\\sqrt{a}\\times\\sqrt{a}=a$。2 乗すると根号がなくなる。'}\n$${neg ? `(-\\sqrt{${a}})^{2}=(-\\sqrt{${a}})\\times(-\\sqrt{${a}})` : `(\\sqrt{${a}})^{2}=\\sqrt{${a}}\\times\\sqrt{${a}}`}=${a}$`;
    const eIn = (n, neg) => `【考え方】根号の中の 2 乗を先に計算して，そのあと根号をはずす。$\\sqrt{\\ }$ の値は 0 以上。\n$${neg ? `\\sqrt{(-${n})^{2}}=\\sqrt{${n * n}}` : `\\sqrt{${n}^{2}}=\\sqrt{${n * n}}`}=${n}$`;
    const f1 = () => { const a = r.pick(A);
      return { q: `$(\\sqrt{${a}})^{2}=\\sqrt{${a}}\\times\\sqrt{${a}}=\\ana$`, a: seq(a), e: eRoot(a, false), sp: 2, pts: 2, k: 'r' + a }; };
    const f2 = () => { const n = r.pick(N);
      return { q: `$\\sqrt{(-${n})^{2}}=\\sqrt{\\ana}=\\ana$`, a: seq(n * n, n), e: eIn(n, true), sp: 2, pts: 2, k: 's' + n }; };
    const p1 = () => { const a = r.pick(A);
      return { q: `$(\\sqrt{${a}})^{2}$`, a: `$${a}$`, e: eRoot(a, false), sp: 3, pts: 2, k: 'r' + a }; };
    const p2 = () => { const a = r.pick(A);
      return { q: `$(-\\sqrt{${a}})^{2}$`, a: `$${a}$`, e: eRoot(a, true), sp: 3, pts: 2, k: 'r' + a }; };
    const p3 = () => { const n = r.pick(N);
      return { q: `$\\sqrt{${n}^{2}}$`, a: `$${n}$`, e: eIn(n, false), sp: 3, pts: 2, k: 's' + n }; };
    const p4 = () => { const n = r.pick(N);
      return { q: `$\\sqrt{(-${n})^{2}}$`, a: `$${n}$`, e: eIn(n, true), sp: 3, pts: 2, k: 's' + n }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 4 平方根の大小 ---- */
  MK.cmp = (r, w) => {
    const NN = half([2, 4, 5, 6, 7, 8, 9, 10, 11, 12], w);
    /* n² のまわりで，平方数でない m（7 は【例】に使った） */
    const near = (n) => tryUntil(() => n * n + r.int(-6, 6), (m) => m >= 2 && !isSq(m) && m !== 7 && m !== n * n);
    const drawN = (list, min) => tryUntil(() => r.pick(list), (n) => n >= (min || 0));
    const sgn = (x, y) => (x < y ? '<' : '>');
    /* 値の大小の記号（x，y は数）。root(m) と n */
    const eP = (n, m) => `【考え方】$${n}=\\sqrt{${n * n}}$ と考えて，根号の中の大小をくらべる。\n$\\sqrt{${m}}$ と $\\sqrt{${n * n}}$ は，$${m}${sgn(m, n * n)}${n * n}$ だから $\\sqrt{${m}}${sgn(m, n * n)}${n}$`;
    const eN = (n, m) => `【考え方】まず $${n}=\\sqrt{${n * n}}$ として，マイナスのつかない数どうしの大小を調べる。マイナスをつけると大小が逆になる。\n$\\sqrt{${n * n}}${sgn(n * n, m)}\\sqrt{${m}}$ だから，$-${n}${sgn(-n, -Math.sqrt(m))}-\\sqrt{${m}}$`;
    const ask = (a, b) => `$${a}$ と $${b}$ の大小を，不等号を使って表しなさい。`;
    /* 正の数：√m と n（並べる順はランダム） */
    const prac = (list, min) => () => { const n = drawN(list, min), m = near(n), rootFirst = r.chance(0.5);
      const left = rootFirst ? R(m) : String(n), right = rootFirst ? String(n) : R(m);
      const lv = rootFirst ? Math.sqrt(m) : n, rv = rootFirst ? n : Math.sqrt(m);
      const s = lv < rv ? '<' : '>', s2 = lv < rv ? '>' : '<';
      return { q: ask(left, right), a: `$${left}${s}${right}$（$${right}${s2}${left}$ でもよい）`, e: eP(n, m), sp: 3, pts: 2, k: 'p' + n }; };
    const f1 = () => { const n = drawN(NN), m = near(n);
      const s = Math.sqrt(m) < n ? '<' : '>';
      return { q: `$${n}=\\sqrt{\\ana}$ だから，$\\sqrt{${m}}\\ \\ana\\ ${n}$`, a: seq(n * n, s), e: eP(n, m), sp: 2, pts: 2, k: 'p' + n }; };
    /* √a と √b */
    const p2 = () => { const a = tryUntil(() => r.pick(half([2, 3, 5, 6, 10, 11, 13, 14, 15, 17, 19, 21], w)), (z) => z !== 7);
      const b = tryUntil(() => a + r.sign() * r.int(1, 5), (z) => z >= 2 && z !== 7 && z !== a);
      const s = a < b ? '<' : '>', s2 = a < b ? '>' : '<';
      return { q: ask(R(a), R(b)), a: `$${R(a)}${s}${R(b)}$（$${R(b)}${s2}${R(a)}$ でもよい）`,
        e: `【考え方】根号の中が大きいほど，その数も大きい。\n$${a}${s}${b}$ だから $${R(a)}${s}${R(b)}$`, sp: 3, pts: 2, k: 'r' + Math.min(a, b) + 'x' + Math.max(a, b) }; };
    /* マイナスがつく：−n と −√m */
    const neg = () => { const n = drawN(NN, 2), m = near(n), rootFirst = r.chance(0.5);
      const left = rootFirst ? `-${R(m)}` : `-${n}`, right = rootFirst ? `-${n}` : `-${R(m)}`;
      const lv = rootFirst ? -Math.sqrt(m) : -n, rv = rootFirst ? -n : -Math.sqrt(m);
      const s = lv < rv ? '<' : '>', s2 = lv < rv ? '>' : '<';
      return { q: ask(left, right), a: `$${left}${s}${right}$（$${right}${s2}${left}$ でもよい）`, e: eN(n, m), sp: 4, pts: 2, k: 'n' + n }; };
    const f2 = () => { const n = drawN(NN, 2), m = near(n);
      const s1 = n * n < m ? '<' : '>', s2 = -n < -Math.sqrt(m) ? '<' : '>';
      return { q: `$-${n}$ と $-\\sqrt{${m}}$ の大小：$\\sqrt{${n * n}}\\ \\ana\\ \\sqrt{${m}}$ だから，$-${n}\\ \\ana\\ -\\sqrt{${m}}$`, a: seq(s1, s2), e: eN(n, m), sp: 2, pts: 2, k: 'n' + n }; };
    return { f1, f2, p1: prac(NN, 0), p2, p3: prac(NN, 6), p4: neg };
  };

  /* ---- 5 乗法・除法（√a × √b，√a ÷ √b） ---- */
  MK.muldiv = (r, w) => {
    const M1 = half([[2, 3], [2, 5], [2, 7], [3, 7], [5, 7], [2, 11], [3, 11], [5, 6], [6, 7], [2, 13], [3, 13], [5, 11]], w);
    const M2 = half([[3, 12], [5, 20], [2, 18], [3, 27], [6, 24], [8, 18], [2, 50], [5, 45], [7, 28], [10, 40]], w);
    const D1 = half([[6, 2], [10, 2], [14, 2], [15, 3], [30, 5], [35, 5], [22, 2], [33, 3], [42, 6]], w);
    const D2 = half([[8, 2], [12, 3], [18, 2], [27, 3], [32, 2], [45, 5], [50, 2], [48, 3], [75, 3], [28, 7]], w);
    const eM = (a, b) => { const p = a * b, k = Math.sqrt(p);
      return `【考え方】$\\sqrt{a}\\times\\sqrt{b}=\\sqrt{a\\times b}$ を使う。\n$\\sqrt{${a}}\\times\\sqrt{${b}}=\\sqrt{${a}\\times ${b}}=\\sqrt{${p}}${Number.isInteger(k) ? `=${k}` : ''}$`; };
    const eD = (a, b) => { const p = a / b, k = Math.sqrt(p);
      return `【考え方】$\\sqrt{a}\\div\\sqrt{b}=\\sqrt{a\\div b}$ を使う。\n$\\sqrt{${a}}\\div\\sqrt{${b}}=\\sqrt{${a}\\div ${b}}=\\sqrt{${p}}${Number.isInteger(k) ? `=${k}` : ''}$`; };
    const mult = (list) => () => { const [x, y] = r.pick(list), sw = r.chance(0.5), a = sw ? y : x, b = sw ? x : y;
      return { a, b, k: 'm' + Math.min(a, b) + 'x' + Math.max(a, b) }; };
    const div = (list) => () => { const [a, b] = r.pick(list); return { a, b, k: 'd' + a + '/' + b }; };
    const ansM = (a, b) => { const p = a * b, k = Math.sqrt(p); return Number.isInteger(k) ? String(k) : R(p); };
    const ansD = (a, b) => { const p = a / b, k = Math.sqrt(p); return Number.isInteger(k) ? String(k) : R(p); };
    const f1 = () => { const g = mult(M1)();
      return { q: `$\\sqrt{${g.a}}\\times\\sqrt{${g.b}}=\\sqrt{${g.a}\\times\\ana}=\\sqrt{\\ana}$`, a: seq(g.b, g.a * g.b), e: eM(g.a, g.b), sp: 2, pts: 2, k: g.k }; };
    const f2 = () => { const g = div(D2)();
      return { q: `$\\sqrt{${g.a}}\\div\\sqrt{${g.b}}=\\sqrt{${g.a}\\div\\ana}=\\sqrt{\\ana}=\\ana$`, a: seq(g.b, g.a / g.b, Math.sqrt(g.a / g.b)), e: eD(g.a, g.b), sp: 2, pts: 2, k: g.k }; };
    const pm = (list) => () => { const g = mult(list)();
      return { q: `$\\sqrt{${g.a}}\\times\\sqrt{${g.b}}$`, a: `$${ansM(g.a, g.b)}$`, e: eM(g.a, g.b), sp: 4, pts: 2, k: g.k }; };
    const pd = (list) => () => { const g = div(list)();
      return { q: `$\\sqrt{${g.a}}\\div\\sqrt{${g.b}}$`, a: `$${ansD(g.a, g.b)}$`, e: eD(g.a, g.b), sp: 4, pts: 2, k: g.k }; };
    return { f1, f2, p1: pm(M1), p2: pm(M2), p3: pd(D1), p4: pd(D2) };
  };

  /* ---- 6 a√b の形に（根号の中を簡単にする） ---- */
  MK.simp = (r, w) => {
    const T1 = half([8, 12, 24, 28, 44, 52], w), T2 = half([18, 27, 45, 63, 99, 117], w);
    const T3 = half([32, 48, 50, 75, 80, 98], w), T4 = half([72, 108, 128, 147, 162, 175], w);
    const e = (n) => { const [k, s] = simp(n); const k2 = k * k;
      /* 小さい平方数で分けるとまだ簡単にできる，という注意（あるときだけ） */
      let small = 0; for (let m = 2; m < k; m++) if (n % (m * m) === 0) { small = m; break; }
      const note = small ? `\n【注意】$${small * small}$ で分けると $\\sqrt{${small * small}\\times ${n / (small * small)}}=${small}\\sqrt{${n / (small * small)}}$ で，根号の中がまだ簡単にできる。いちばん大きい平方数 $${k2}$ で分ける。` : '';
      return `【考え方】根号の中を（平方数）×（ほかの数）に分けて，平方数の平方根を根号の外に出す。\n$\\sqrt{${n}}=\\sqrt{${k2}\\times ${s}}=\\sqrt{${k2}}\\times\\sqrt{${s}}=${k}\\sqrt{${s}}$${note}`; };
    const f = (list) => () => { const n = r.pick(list), [k, s] = simp(n);
      return { q: `$\\sqrt{${n}}=\\sqrt{\\ana\\times ${s}}=\\ana\\sqrt{${s}}$`, a: seq(k * k, k), e: e(n), sp: 2, pts: 2, k: num(n) }; };
    const p = (list) => () => { const n = r.pick(list), [k, s] = simp(n);
      return { q: `$\\sqrt{${n}}$ を $a\\sqrt{b}$ の形に表しなさい。`, a: `$${k}\\sqrt{${s}}$`, e: e(n), sp: 6, pts: 2, k: num(n) }; };
    return { f1: f(T1), f2: f(T4), p1: p(T1), p2: p(T2), p3: p(T3), p4: p(T4) };
  };

  /* ---- 7 分母の有理化 ---- */
  MK.rat = (r, w) => {
    const PLAIN = half([[3, 2], [7, 2], [9, 2], [2, 3], [4, 3], [5, 3], [7, 3], [2, 5], [3, 5], [4, 5], [6, 5], [5, 6], [7, 6], [2, 7], [3, 7], [4, 7]], w);
    const RED = half([[6, 2], [8, 2], [6, 3], [9, 3], [12, 3], [10, 5], [15, 5]], w);
    const RR = half([[2, 3], [3, 2], [3, 5], [5, 3], [2, 7], [7, 2], [3, 7], [7, 3], [5, 7], [7, 5]], w);
    const eP = (a, b) => `【考え方】分母と分子に $\\sqrt{${b}}$ をかけて，分母から根号をなくす。\n$\\frac{${a}}{\\sqrt{${b}}}=\\frac{${a}\\times\\sqrt{${b}}}{\\sqrt{${b}}\\times\\sqrt{${b}}}=\\frac{${a}\\sqrt{${b}}}{${b}}$\nよって $\\frac{${a}\\sqrt{${b}}}{${b}}$`;
    const eR = (a, b) => `【考え方】分母と分子に $\\sqrt{${b}}$ をかけて，分母から根号をなくす。そのあと約分する。\n$\\frac{${a}}{\\sqrt{${b}}}=\\frac{${a}\\times\\sqrt{${b}}}{\\sqrt{${b}}\\times\\sqrt{${b}}}=\\frac{${a}\\sqrt{${b}}}{${b}}$\n$${a}\\div ${b}=${a / b}$ だから $${a / b}\\sqrt{${b}}$`;
    const eRR = (a, b) => `【考え方】分母と分子に $\\sqrt{${b}}$ をかけて，分母から根号をなくす。\n$\\frac{\\sqrt{${a}}}{\\sqrt{${b}}}=\\frac{\\sqrt{${a}}\\times\\sqrt{${b}}}{\\sqrt{${b}}\\times\\sqrt{${b}}}=\\frac{\\sqrt{${a * b}}}{${b}}$\nよって $\\frac{\\sqrt{${a * b}}}{${b}}$`;
    const plain = () => { const [a, b] = r.pick(PLAIN); return { a, b, k: `${a}/${b}` }; };
    const red = () => { const [a, b] = r.pick(RED); return { a, b, k: `${a}/${b}` }; };
    const rr = () => { const [a, b] = r.pick(RR); return { a, b, k: `${a}/${b}` }; };
    const f1 = () => { const g = plain();
      return { q: `$\\frac{${g.a}}{\\sqrt{${g.b}}}=\\frac{${g.a}\\times\\sqrt{${g.b}}}{\\sqrt{${g.b}}\\times\\sqrt{${g.b}}}=\\frac{\\anaw}{\\ana}$`, a: seq(`${g.a}\\sqrt{${g.b}}`, g.b), e: eP(g.a, g.b), sp: 3, pts: 2, k: g.k }; };
    const f2 = () => { const g = red();
      return { q: `$\\frac{${g.a}}{\\sqrt{${g.b}}}=\\frac{${g.a}\\times\\sqrt{${g.b}}}{\\sqrt{${g.b}}\\times\\sqrt{${g.b}}}=\\frac{${g.a}\\sqrt{${g.b}}}{\\ana}=\\ana\\sqrt{${g.b}}$`, a: seq(g.b, g.a / g.b), e: eR(g.a, g.b), sp: 3, pts: 2, k: g.k }; };
    const p1 = () => { const g = plain();
      return { q: `$\\frac{${g.a}}{\\sqrt{${g.b}}}$`, a: `$\\frac{${g.a}\\sqrt{${g.b}}}{${g.b}}$`, e: eP(g.a, g.b), sp: 12, pts: 2, k: g.k }; };
    const p2 = () => { const g = red();
      return { q: `$\\frac{${g.a}}{\\sqrt{${g.b}}}$`, a: `$${g.a / g.b}\\sqrt{${g.b}}$`, e: eR(g.a, g.b), sp: 12, pts: 2, k: g.k }; };
    const pr = () => { const g = rr();
      return { q: `$\\frac{\\sqrt{${g.a}}}{\\sqrt{${g.b}}}$`, a: `$\\frac{\\sqrt{${g.a * g.b}}}{${g.b}}$`, e: eRR(g.a, g.b), sp: 12, pts: 2, k: g.k }; };
    return { f1, f2, p1, p2, p3: pr, p4: pr };
  };

  /* ---- 8 加法・減法 ---- */
  MK.addsub = (r, w) => {
    const SP = half([5, 6, 7, 10, 11, 13], w), SS = half([3, 5, 6, 7, 10], w);
    const coef = (lo, hi) => r.int(lo, hi);
    const eSum = (terms, s, res) => { const cs = terms.map((c, i) => (i === 0 ? String(c) : c < 0 ? `-${-c}` : `+${c}`)).join('');
      return `【考え方】根号の中が同じ数だから，係数どうしを計算してまとめる。\n$${tsumLine(terms, s)}=(${cs})${R(s)}=${res}$`; };
    const tsumLine = (terms, s) => terms.map((c, i) => (i === 0 ? '' : c < 0 ? '-' : '+') + (abs(c) === 1 ? '' : abs(c)) + R(s)).join('');
    const eSimp = (line, conv, mid, cs, s, res) => `【考え方】根号の中がちがうときは，$a\\sqrt{b}$ の形に直して，根号の中をそろえる。$\\sqrt{${s}}$ は $1\\sqrt{${s}}$ と考える。\n${conv}\n$${line}=${mid}=(${cs})${R(s)}=${res}$`;
    const f1 = () => { const s = r.pick(SP), p = coef(2, 6), q = coef(2, 6);
      return { q: `$${p}${R(s)}+${q}${R(s)}=(${p}+\\ana)${R(s)}=\\ana${R(s)}$`, a: seq(q, p + q), e: eSum([p, q], s, `${p + q}${R(s)}`), sp: 2, pts: 2, k: `a${s}${p}${q}` }; };
    const f2 = () => { const s = r.pick(SS), k = r.int(2, 3), q = coef(2, 5), n = k * k * s;
      return { q: `$${R(n)}+${q}${R(s)}=\\ana${R(s)}+${q}${R(s)}=\\ana${R(s)}$`, a: seq(k, k + q),
        e: eSimp(`${R(n)}+${q}${R(s)}`, `$${R(n)}=${k}${R(s)}$`, `${k}${R(s)}+${q}${R(s)}`, `${k}+${q}`, s, `${k + q}${R(s)}`), sp: 3, pts: 2, k: `b${n}${q}` }; };
    const p1 = () => { const s = r.pick(SP), p = coef(2, 8), q = coef(2, 8);
      return { q: `$${p}${R(s)}+${q}${R(s)}$`, a: `$${p + q}${R(s)}$`, e: eSum([p, q], s, `${p + q}${R(s)}`), sp: 5, pts: 2, k: `a${s}${p}${q}` }; };
    const p2 = () => { const s = r.pick(SP), q = coef(2, 6), p = q + coef(2, 5);
      return { q: `$${p}${R(s)}-${q}${R(s)}$`, a: `$${p - q}${R(s)}$`, e: eSum([p, -q], s, `${p - q}${R(s)}`), sp: 5, pts: 2, k: `c${s}${p}${q}` }; };
    const p3 = () => { const s = r.pick(SP), p = coef(3, 8), q = coef(2, 6), t = coef(2, 6);
      return { q: `$${p}${R(s)}-${q}${R(s)}+${t}${R(s)}$`, a: `$${p - q + t}${R(s)}$`, e: eSum([p, -q, t], s, `${p - q + t}${R(s)}`), sp: 5, pts: 2, k: `d${s}${p}${q}${t}` }; };
    const p4 = () => { const s = r.pick(SS), kind = r.pick(['a', 'b', 'c']);
      if (kind === 'a') { const k = r.int(2, 4), q = coef(2, 5), n = k * k * s;
        return { q: `$${R(n)}+${q}${R(s)}$`, a: `$${k + q}${R(s)}$`, e: eSimp(`${R(n)}+${q}${R(s)}`, `$${R(n)}=${k}${R(s)}$`, `${k}${R(s)}+${q}${R(s)}`, `${k}+${q}`, s, `${k + q}${R(s)}`), sp: 6, pts: 2, k: `b${n}${q}` }; }
      if (kind === 'b') { const k = r.int(2, 3), p = k + coef(2, 4), n = k * k * s;
        return { q: `$${p}${R(s)}-${R(n)}$`, a: `$${p - k}${R(s)}$`, e: eSimp(`${p}${R(s)}-${R(n)}`, `$${R(n)}=${k}${R(s)}$`, `${p}${R(s)}-${k}${R(s)}`, `${p}-${k}`, s, `${p - k}${R(s)}`), sp: 6, pts: 2, k: `e${n}${p}` }; }
      const k = r.int(3, 5), n = k * k * s;
      return { q: `$${R(n)}-${R(s)}$`, a: `$${k - 1}${R(s)}$`, e: eSimp(`${R(n)}-${R(s)}`, `$${R(n)}=${k}${R(s)}$`, `${k}${R(s)}-${R(s)}`, `${k}-1`, s, `${k - 1}${R(s)}`), sp: 6, pts: 2, k: `f${n}`  }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 9 分配法則（√ をふくむ式のかっこをはずす） ---- */
  MK.dist = (r, w) => {
    const D1 = half([3, 5, 6, 7, 10, 11, 13, 14], w);
    const D2 = half([[3, 5], [7, 2], [2, 7], [3, 7], [7, 3], [5, 7], [2, 3], [3, 2], [5, 2], [7, 5], [2, 11], [3, 10]], w);
    const D3 = half([[6, 2], [3, 6], [6, 3], [2, 10], [10, 2], [5, 10], [10, 5], [7, 14], [3, 15], [15, 3]], w);
    const sg = (m) => (m < 0 ? '-' : '+');
    /* a(√a ± p) */
    const e1 = (a, p, m) => `【考え方】分配法則で，かっこの中の項にそれぞれ $\\sqrt{${a}}$ をかける。$\\sqrt{${a}}\\times\\sqrt{${a}}=${a}$\n$\\sqrt{${a}}(\\sqrt{${a}}${sg(m)}${p})=\\sqrt{${a}}\\times\\sqrt{${a}}${sg(m)}\\sqrt{${a}}\\times ${p}=${a}${sg(m)}${p}\\sqrt{${a}}$`;
    /* √a(√b ± c)（ab は平方因数なし） */
    const e2 = (a, b, c, m) => `【考え方】分配法則で，かっこの中の項にそれぞれ $\\sqrt{${a}}$ をかける。$\\sqrt{${a}}\\times\\sqrt{${b}}=\\sqrt{${a * b}}$\n$\\sqrt{${a}}(\\sqrt{${b}}${sg(m)}${c})=\\sqrt{${a}}\\times\\sqrt{${b}}${sg(m)}\\sqrt{${a}}\\times ${c}=\\sqrt{${a * b}}${sg(m)}${c}\\sqrt{${a}}$`;
    const e3 = (a, b, c, m) => { const [k, s] = simp(a * b);
      return `【考え方】分配法則で展開してから，根号の中を簡単にする。\n$\\sqrt{${a}}(\\sqrt{${b}}${sg(m)}${c})=\\sqrt{${a * b}}${sg(m)}${c}\\sqrt{${a}}$\n$\\sqrt{${a * b}}=${k}\\sqrt{${s}}$ だから $${k}\\sqrt{${s}}${sg(m)}${c}\\sqrt{${a}}$`; };
    const d1 = (m) => () => { const a = r.pick(D1), p = r.int(2, 5);
      return { a, p, m, k: `1${a}${m}${p}` }; };
    const d2 = (m) => () => { const [a, b] = r.pick(D2), c = r.int(2, 5);
      return { a, b, c, m, k: `2${a}${b}${m}${c}` }; };
    const d3 = (m) => () => { const [a, b] = r.pick(D3), c = r.int(2, 4);
      return { a, b, c, m, k: `3${a}${b}${m}${c}` }; };
    const A1 = (g) => `${tsum([[g.a, 1], [g.m * g.p, g.a]])}`;
    const A2 = (g) => `${tsum([[1, g.a * g.b], [g.m * g.c, g.a]])}`;
    const sq = (n) => R(n);
    const Q2 = (g) => `\\sqrt{${g.a}}(\\sqrt{${g.b}}${sg(g.m)}${g.c})`;
    const f1 = () => { const g = d1(1)();
      return { q: `$\\sqrt{${g.a}}(\\sqrt{${g.a}}+${g.p})=(\\sqrt{${g.a}})^{2}+\\sqrt{${g.a}}\\times ${g.p}=\\ana+\\ana\\sqrt{${g.a}}$`, a: seq(g.a, g.p), e: e1(g.a, g.p, 1), sp: 4, pts: 2, k: g.k }; };
    const f2 = () => { const g = d2(-1)();
      return { q: `$${Q2(g)}=\\sqrt{${g.a}}\\times\\sqrt{${g.b}}-\\sqrt{${g.a}}\\times ${g.c}=\\sqrt{\\ana}-\\ana\\sqrt{${g.a}}$`, a: seq(g.a * g.b, g.c), e: e2(g.a, g.b, g.c, -1), sp: 4, pts: 2, k: g.k }; };
    const p1 = () => { const g = d1(1)();
      return { q: `$\\sqrt{${g.a}}(\\sqrt{${g.a}}+${g.p})$`, a: `$${A1(g)}$${ALT}`, e: e1(g.a, g.p, 1), sp: 11, pts: 2, k: g.k }; };
    const p2 = () => { const g = d1(-1)();
      return { q: `$\\sqrt{${g.a}}(\\sqrt{${g.a}}-${g.p})$`, a: `$${A1(g)}$${ALT}`, e: e1(g.a, g.p, -1), sp: 11, pts: 2, k: g.k }; };
    const p3 = () => { const g = d2(r.sign())();
      return { q: `$${Q2(g)}$`, a: `$${A2(g)}$${ALT}`, e: e2(g.a, g.b, g.c, g.m), sp: 11, pts: 2, k: g.k }; };
    const p4 = () => { const g = d3(r.sign())(), [k, s] = simp(g.a * g.b);
      return { q: `$${Q2(g)}$`, a: `$${tsum([[k, s], [g.m * g.c, g.a]])}$${ALT}`, e: e3(g.a, g.b, g.c, g.m), sp: 13, pts: 2, k: g.k }; };
    void sq;
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 10 乗法公式（√ をふくむ式の展開） ---- */
  MK.form = (r, w) => {
    const A = half([3, 7, 10, 11, 13, 14, 15, 17, 19, 21], w);
    const P = (a, p, q) => `(\\sqrt{${a}}${p < 0 ? '-' : '+'}${abs(p)})(\\sqrt{${a}}${q < 0 ? '-' : '+'}${abs(q)})`;
    const sqE = (a, p) => `【考え方】$(x${p < 0 ? '-' : '+'}a)^{2}=x^{2}${p < 0 ? '-' : '+'}2ax+a^{2}$ に，$x=\\sqrt{${a}}$，$a=${abs(p)}$ を入れる。\n$(\\sqrt{${a}}${p < 0 ? '-' : '+'}${abs(p)})^{2}=(\\sqrt{${a}})^{2}${p < 0 ? '-' : '+'}2\\times ${abs(p)}\\times\\sqrt{${a}}+${abs(p)}^{2}$\n$=${a}${p < 0 ? '-' : '+'}${2 * abs(p)}\\sqrt{${a}}+${p * p}=${tsum([[a + p * p, 1], [2 * p, a]])}$`;
    const dsE = (a, p) => `【考え方】$(x+a)(x-a)=x^{2}-a^{2}$ に，$x=\\sqrt{${a}}$，$a=${p}$ を入れる。\n$(\\sqrt{${a}}+${p})(\\sqrt{${a}}-${p})=(\\sqrt{${a}})^{2}-${p}^{2}=${a}-${p * p}=${a - p * p}$`;
    const g1 = (mixed) => () => { const a = r.pick(A);
      const p = r.int(1, 5);
      let q = r.int(1, 5); if (mixed) q = -r.int(1, 5);
      return { a, p, q, k: `1${a}${p}${q}` }; };
    const ok1 = (mixed) => tryUntil(() => g1(mixed)(), (g) => g.p !== abs(g.q) && (!mixed || abs(g.p + g.q) >= 2) && g.p + g.q !== 0);
    const res1 = (g) => tsum([[g.a + g.p * g.q, 1], [g.p + g.q, g.a]]);
    const f1 = () => { const g = ok1(false);
      return { q: `$${P(g.a, g.p, g.q)}$\n$=\\ana+\\ana\\sqrt{${g.a}}+\\ana=\\anaw$`, a: seq(g.a, g.p + g.q, g.p * g.q, res1(g)), e: e1c(g), sp: 8, pts: 2, k: g.k }; };
    /* 解説（かんたんな形で書き直し） */
    const e1c = (g) => { const { a, p, q } = g;
      const ql = q < 0 ? `(${q})` : String(q);
      const sumTxt = q < 0 ? `${p}${q}` : `${p}+${q}`;
      return `【考え方】$(x+a)(x+b)=x^{2}+(a+b)x+ab$ に，$x=\\sqrt{${a}}$ を入れる。\n$${P(a, p, q)}=(\\sqrt{${a}})^{2}+(${sumTxt})\\sqrt{${a}}+${p}\\times ${ql}$\n$=${a}${(p + q) < 0 ? '-' : '+'}${abs(p + q) === 1 ? '' : abs(p + q)}\\sqrt{${a}}${p * q < 0 ? '-' : '+'}${abs(p * q)}=${res1(g)}$`; };
    const gSq = (neg) => () => { const a = r.pick(A), p = r.int(1, 5) * (neg ? -1 : 1); return { a, p, k: `2${a}${abs(p)}` }; };
    const resSq = (g) => tsum([[g.a + g.p * g.p, 1], [2 * g.p, g.a]]);
    const f2 = () => { const g = gSq(true)(), p = abs(g.p);
      return { q: `$(\\sqrt{${g.a}}-${p})^{2}=(\\sqrt{${g.a}})^{2}-2\\times ${p}\\times\\sqrt{${g.a}}+${p}^{2}$\n$=\\ana-\\ana\\sqrt{${g.a}}+\\ana=\\anaw$`, a: seq(g.a, 2 * p, p * p, resSq(g)), e: sqE(g.a, g.p), sp: 8, pts: 2, k: g.k }; };
    const p1 = () => { const g = ok1(false);
      return { q: `$${P(g.a, g.p, g.q)}$`, a: `$${res1(g)}$${ALT}`, e: e1c(g), sp: 14, pts: 2, k: g.k }; };
    const p2 = () => { const g = gSq(false)();
      return { q: `$(\\sqrt{${g.a}}+${g.p})^{2}$`, a: `$${resSq(g)}$${ALT}`, e: sqE(g.a, g.p), sp: 14, pts: 2, k: g.k }; };
    const p3 = () => { const a = r.pick(A), p = r.int(2, 6);
      return { q: `$(\\sqrt{${a}}+${p})(\\sqrt{${a}}-${p})$`, a: `$${a - p * p}$`, e: dsE(a, p), sp: 11, pts: 2, k: `3${a}${p}` }; };
    const p4 = () => { const g = ok1(true);
      return { q: `$${P(g.a, g.p, g.q)}$`, a: `$${res1(g)}$${ALT}`, e: e1c(g), sp: 14, pts: 2, k: g.k }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ================= ステップ ================= */
  const ORDER = ['f1', 'f2', 'p1', 'p2', 'p3', 'p4'];
  const step = (id, name, kw, key, hd) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) { const m = MK[key](r, 0); return { instr: hd, grid: 2, items: uniq(ORDER.map((o) => m[o])) }; } });

  step('kiso3_heihou_root', '平方根を求める（±）', '平方根 プラスマイナス 2乗', 'root',
    head('平方根を求めましょう。',
      '2 乗して $a$ になる数を，$a$ の平方根という。正の数の平方根は 2 つあり，$\\pm$ をつけて書く。\n整数にならないときは，根号を使って $\\pm\\sqrt{a}$ と書く。',
      '$9$ の平方根は，$3^{2}=9$，$(-3)^{2}=9$ だから $\\pm 3$　　$5$ の平方根は $\\pm\\sqrt{5}$'));

  step('kiso3_heihou_val', '√a の値と −√a', '根号 正の平方根 負の平方根', 'val',
    head('根号を使わずに表しましょう。',
      '$\\sqrt{a}$ は $a$ の正の平方根。負の平方根は $-\\sqrt{a}$ と書く。\n$a$ の平方根（2 つ）は，$\\pm\\sqrt{a}$ と書ける。',
      '$\\sqrt{25}=\\sqrt{5^{2}}=5$　　$-\\sqrt{25}=-5$　　$\\pm\\sqrt{25}=\\pm 5$'));

  step('kiso3_heihou_sq', '根号をはずす（(√a)² と √(n²)）', '根号 2乗 はずす', 'sq',
    head('根号をはずして，数で表しましょう。',
      '$(\\sqrt{a})^{2}=a$，$(-\\sqrt{a})^{2}=a$（2 乗すると根号がなくなる）。\n根号の中が 2 乗の形のときは，先に計算してから根号をはずす。値は 0 以上。',
      '$(\\sqrt{3})^{2}=3$　　$(-\\sqrt{3})^{2}=3$\n$\\sqrt{4^{2}}=\\sqrt{16}=4$　　$\\sqrt{(-4)^{2}}=\\sqrt{16}=4$'));

  step('kiso3_heihou_cmp', '平方根の大小', '平方根 大小 不等号', 'cmp',
    head('2 つの数の大小を，不等号（$<$，$>$）で表しましょう。',
      '$0<a<b$ なら $\\sqrt{a}<\\sqrt{b}$。根号のない数は，$\\sqrt{\\ }$ の形に直してくらべる。\nマイナスをつけると，大小が逆になる。',
      '$\\sqrt{7}$ と $3$：$3=\\sqrt{9}$，$7<9$ だから $\\sqrt{7}<3$\n$-\\sqrt{7}$ と $-3$：$\\sqrt{7}<3$ だから $-\\sqrt{7}>-3$'));

  step('kiso3_heihou_muldiv', '根号の乗法・除法', '根号 かけ算 わり算 乗法 除法', 'muldiv',
    head('根号のついた数の，かけ算・わり算をしましょう。',
      '$\\sqrt{a}\\times\\sqrt{b}=\\sqrt{a\\times b}$，$\\sqrt{a}\\div\\sqrt{b}=\\sqrt{a\\div b}$。根号の中どうしを計算する。\n答えの根号の中が平方数になったら，根号をはずす。',
      '$\\sqrt{3}\\times\\sqrt{5}=\\sqrt{15}$　　$\\sqrt{2}\\times\\sqrt{8}=\\sqrt{16}=4$\n$\\sqrt{21}\\div\\sqrt{3}=\\sqrt{7}$　　$\\sqrt{20}\\div\\sqrt{5}=\\sqrt{4}=2$'));

  step('kiso3_heihou_simp', '根号の中を簡単にする（a√b）', '根号 a√b 平方数 簡単にする', 'simp',
    head('根号の中を簡単にして，$a\\sqrt{b}$ の形に直しましょう。',
      '根号の中を（平方数）×（ほかの数）に分ける（平方数は $4$，$9$，$16$，$25$，…）。\n平方数の平方根を根号の外に出して，根号の中をできるだけ小さい自然数にする。',
      '$\\sqrt{20}=\\sqrt{4\\times 5}=\\sqrt{4}\\times\\sqrt{5}=2\\sqrt{5}$'));

  step('kiso3_heihou_rat', '分母の有理化', '有理化 分母 根号', 'rat',
    head('分母を有理化しましょう。',
      '分母と分子に，分母と同じ根号の数をかけて，分母から根号をなくす。\n約分できるときは約分する。',
      '$\\frac{5}{\\sqrt{2}}=\\frac{5\\times\\sqrt{2}}{\\sqrt{2}\\times\\sqrt{2}}=\\frac{5\\sqrt{2}}{2}$　　$\\frac{\\sqrt{2}}{\\sqrt{5}}=\\frac{\\sqrt{2}\\times\\sqrt{5}}{\\sqrt{5}\\times\\sqrt{5}}=\\frac{\\sqrt{10}}{5}$\n$\\frac{4}{\\sqrt{2}}=\\frac{4\\sqrt{2}}{2}=2\\sqrt{2}$'));

  step('kiso3_heihou_addsub', '根号の加法・減法', '根号 たし算 ひき算 加法 減法 同類項', 'addsub',
    head('根号をふくむ式の，たし算・ひき算をしましょう。',
      '根号の中が同じ数の項は，係数どうしを計算してまとめる。\nちがうときは，先に $a\\sqrt{b}$ の形に直す（$\\sqrt{2}$ は $1\\sqrt{2}$ と考える）。',
      '$2\\sqrt{3}+5\\sqrt{3}=(2+5)\\sqrt{3}=7\\sqrt{3}$\n$\\sqrt{8}+\\sqrt{2}=2\\sqrt{2}+\\sqrt{2}=(2+1)\\sqrt{2}=3\\sqrt{2}$'));

  step('kiso3_heihou_dist', '根号をふくむ式の分配法則', '根号 分配法則 かっこ', 'dist',
    head('かっこをはずして，計算しましょう。',
      '分配法則 $a(b+c)=ab+ac$ を使う。$\\sqrt{a}\\times\\sqrt{a}=a$，$\\sqrt{a}\\times\\sqrt{b}=\\sqrt{ab}$。\n根号の中が簡単にできるときは，最後に簡単にする。',
      '$\\sqrt{2}(\\sqrt{2}+4)=\\sqrt{2}\\times\\sqrt{2}+\\sqrt{2}\\times 4=2+4\\sqrt{2}$\n$\\sqrt{5}(\\sqrt{3}-2)=\\sqrt{15}-2\\sqrt{5}$\n$\\sqrt{2}(\\sqrt{6}+1)=\\sqrt{12}+\\sqrt{2}=2\\sqrt{3}+\\sqrt{2}$'));

  step('kiso3_heihou_form', '根号をふくむ式の乗法公式', '根号 乗法公式 展開', 'form',
    head('乗法公式を使って，かっこをはずしましょう。',
      '$(x+a)(x+b)=x^{2}+(a+b)x+ab$，$(x+a)^{2}=x^{2}+2ax+a^{2}$，$(x-a)^{2}=x^{2}-2ax+a^{2}$\n$(x+a)(x-a)=x^{2}-a^{2}$。$x$ に根号のついた数を入れて使う。',
      '$(\\sqrt{2}+4)(\\sqrt{2}-1)=2+(4-1)\\sqrt{2}+4\\times(-1)=-2+3\\sqrt{2}$\n$(\\sqrt{6}+1)^{2}=6+2\\sqrt{6}+1=7+2\\sqrt{6}$　　$(\\sqrt{5}+2)(\\sqrt{5}-2)=5-4=1$'));

  /* ================= しあげ（ステップと同じ問題づくりから 4 問，まぜて出す） ================= */
  const shiage = (id, name, picks) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: 'しあげ　ここまでの問題をまぜて練習しましょう。', grid: 2, items: r.shuffle(uniq(picks(r))) }; } });
  shiage('kiso3_heihou_shiage1', 'しあげ①（平方根を求める・√ の値）', (r) => {
    const a = MK.root(r, 1), b = MK.val(r, 1); return [r.pick([a.p1, a.p3]), a.p2, b.p1, r.pick([b.p2, b.p3])]; });
  shiage('kiso3_heihou_shiage2', 'しあげ②（根号をはずす・大小）', (r) => {
    const a = MK.sq(r, 1), b = MK.cmp(r, 1); return [r.pick([a.p1, a.p2]), r.pick([a.p3, a.p4]), r.pick([b.p1, b.p3]), r.pick([b.p2, b.p4])]; });
  shiage('kiso3_heihou_shiage3', 'しあげ③（乗法・除法・a√b）', (r) => {
    const a = MK.muldiv(r, 1), b = MK.simp(r, 1); return [r.pick([a.p1, a.p2]), r.pick([a.p3, a.p4]), r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; });
  shiage('kiso3_heihou_shiage4', 'しあげ④（有理化・加法・減法）', (r) => {
    const a = MK.rat(r, 1), b = MK.addsub(r, 1); return [r.pick([a.p1, a.p2]), a.p3, r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; });
  shiage('kiso3_heihou_shiage5', 'しあげ⑤（分配法則・乗法公式）', (r) => {
    const a = MK.dist(r, 1), b = MK.form(r, 1); return [r.pick([a.p1, a.p2]), r.pick([a.p3, a.p4]), r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; });
})();
