/* ================================================================
   x_kiso3_k3niji.js — 基礎がため 中3：二次方程式（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso3_niji_shiage1〜3）でも同じものを使う（sh=true のときは，ステップとかさならない数を使う）。
   答えの書き方：2 つの解は「x=2，x=3」にそろえる（x=±2 など別の書き方も答えにそえる）。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'niji';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 二次方程式 ';
  const abs = Math.abs;
  const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
  const sg = (n) => (n < 0 ? `-${-n}` : `+${n}`);          /* +3，-3 */
  const xa = (a) => `x${sg(a)}`;                              /* x+3，x-3 */
  const tm = (p) => (p === 1 ? '+x' : p === -1 ? '-x' : `${sg(p)}x`);
  const quad = (p, q) => `x^{2}${p === 0 ? '' : tm(p)}${q === 0 ? '' : sg(q)}`;   /* x^{2}+px+q */
  const two = (a, b) => `$x=${a}$，$x=${b}$`;                  /* 答え：x=a，x=b */
  const ORD = '（順不同）';
  const sqfree = (n) => { for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) return false; return n > 1; };
  const issq = (n) => Number.isInteger(Math.sqrt(n));

  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る。ban：【例】と同じ問題の k */
  const uniq = (makers, ban) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k) && !(ban || []).includes(it.k))); });
    out.forEach((o) => { delete o.k; });
    return out;
  };

  const MK = {};

  /* ---- ① x^2=k（k は平方数），x^2-k=0 ---- */
  MK.sq1 = (r, sh) => {
    const roots = [2, 4, 5, 6, 8, 9, 10];   /* しあげも同じ範囲（k は 100 以下） */
    const ansP = (m) => `$x=${m}$，$x=-${m}$（$x=\\pm ${m}$ でもよい）`;
    const body = (m) => `2 乗して $${m * m}$ になる数は $${m}$ と $-${m}$（$${m}\\times ${m}=${m * m}$）。\nよって $x=\\pm ${m}$，つまり $x=${m}$，$x=-${m}$`;
    const ePlain = (m) => `【考え方】$x^{2}=${m * m}$ は，2 乗して $${m * m}$ になる数が $x$ ということ。\n${body(m)}`;
    const eMoved = (m) => `【考え方】$${m * m}$ を移項して，$x^{2}=k$ の形にする。\n$x^{2}-${m * m}=0$ → $x^{2}=${m * m}$\n${body(m)}`;
    const f1 = () => { const m = r.pick(roots);
      return { q: `$x^{2}=${m * m}$ より，$x=\\pm\\ana$`, a: seq(m), e: ePlain(m), sp: 2, pts: 2, k: `s${m}` }; };
    const f2 = () => { const m = r.pick(roots);
      return { q: `$x^{2}-${m * m}=0$ より，$x^{2}=\\ana$ だから，$x=\\pm\\ana$`, a: seq(m * m, m), e: eMoved(m), sp: 2, pts: 2, k: `s${m}` }; };
    const p1 = () => { const m = r.pick(roots);
      return { q: `$x^{2}=${m * m}$`, a: ansP(m), e: ePlain(m), sp: 5, pts: 2, k: `s${m}` }; };
    const p3 = () => { const m = r.pick(roots);
      return { q: `$x^{2}-${m * m}=0$`, a: ansP(m), e: eMoved(m), sp: 7, pts: 2, k: `s${m}` }; };
    return { f1, f2, p1, p2: p1, p3, p4: p3 };
  };

  /* ---- ② x^2=k（k は平方数でない），ax^2=k ---- */
  MK.sq2 = (r, sh) => {
    const ks = [2, 3, 6, 7, 10, 11, 13];
    const as = [2, 3, 4];
    const ms = [2, 3, 4, 5, 6, 7, 8];
    const ansR = (k) => `$x=\\sqrt{${k}}$，$x=-\\sqrt{${k}}$（$x=\\pm\\sqrt{${k}}$ でもよい）`;
    const ansP = (m) => `$x=${m}$，$x=-${m}$（$x=\\pm ${m}$ でもよい）`;
    const eR = (k) => `【考え方】$${k}$ は平方数ではないので，$\\sqrt{}$ のまま答える。\n2 乗して $${k}$ になる数は $\\sqrt{${k}}$ と $-\\sqrt{${k}}$ だから\n$x=\\pm\\sqrt{${k}}$，つまり $x=\\sqrt{${k}}$，$x=-\\sqrt{${k}}$`;
    const eA = (a, m) => `【考え方】まず両辺を $x^{2}$ の係数 ${a} でわって，$x^{2}=k$ の形にする。\n$${a}x^{2}=${a * m * m}$ → $x^{2}=${m * m}$\n$${m * m}$ の平方根は $\\pm ${m}$ だから $x=\\pm ${m}$，つまり $x=${m}$，$x=-${m}$`;
    const dr = () => r.pick(ks);
    const da = () => ({ a: r.pick(as), m: r.pick(ms) });
    const f1 = () => { const k = dr();
      return { q: `$x^{2}=${k}$ より，$x=\\pm\\sqrt{\\ana}$`, a: seq(k), e: eR(k), sp: 2, pts: 2, k: `r${k}` }; };
    const f2 = () => { const { a, m } = da();
      return { q: `$${a}x^{2}=${a * m * m}$\n両辺を $\\ana$ でわって $x^{2}=\\ana$ より，$x=\\pm\\ana$`, a: seq(a, m * m, m), e: eA(a, m), sp: 3, pts: 2, k: `s${m}` }; };
    const p1 = () => { const k = dr();
      return { q: `$x^{2}=${k}$`, a: ansR(k), e: eR(k), sp: 5, pts: 2, k: `r${k}` }; };
    const p3 = () => { const { a, m } = da();
      return { q: `$${a}x^{2}=${a * m * m}$`, a: ansP(m), e: eA(a, m), sp: 8, pts: 2, k: `s${m}` }; };
    return { f1, f2, p1, p2: p1, p3, p4: p3 };
  };

  /* ---- ③ (x+a)^2=k（k は平方数） ---- */
  MK.sq3 = (r, sh) => {
    const ms = [2, 3, 5, 6];
    const draw = (neg) => tryUntil(() => ({ m: r.pick(ms), a: (neg ? -1 : 1) * r.int(1, 7) }),
      (g) => abs(g.a) !== g.m && g.m - g.a !== 1 && -g.m - g.a !== 1);
    const e = (g) => { const x1 = g.m - g.a, x2 = -g.m - g.a;
      return `【考え方】$${xa(g.a)}$ を 1 つのかたまりと見て，平方根を考える。\n$(${xa(g.a)})^{2}=${g.m * g.m}$ より $${xa(g.a)}=\\pm ${g.m}$\n$x=${-g.a}+${g.m}=${x1}$，$x=${-g.a}-${g.m}=${x2}$`; };
    const key = (g) => `${g.a},${g.m}`;
    const ans = (g) => `${two(g.m - g.a, -g.m - g.a)}${ORD}`;
    const fill = (neg) => () => { const g = draw(neg), x1 = g.m - g.a, x2 = -g.m - g.a;
      return { q: `$(${xa(g.a)})^{2}=${g.m * g.m}$ より $${xa(g.a)}=\\pm\\ana$\n$x=${-g.a}+\\ana=\\ana$，$x=${-g.a}-\\ana=\\ana$`, a: seq(g.m, g.m, x1, g.m, x2), e: e(g), sp: 3, pts: 2, k: key(g) }; };
    const prac = (neg) => () => { const g = draw(neg);
      return { q: `$(${xa(g.a)})^{2}=${g.m * g.m}$`, a: ans(g), e: e(g), sp: 7, pts: 2, k: key(g) }; };
    return { f1: fill(false), f2: fill(true), p1: prac(false), p2: prac(false), p3: prac(true), p4: prac(true) };
  };

  /* ---- ④ (x+a)(x+b)=0 ---- */
  MK.fac1 = (r, sh) => {
    const draw = (sa, sb, big2) => tryUntil(() => {
      const u = r.int(1, 6), v = r.int(1, 6);
      return r.int(0, 1) ? { a: sa * u, b: sb * v } : { a: sa * v, b: sb * u };
    }, (g) => abs(g.a) !== abs(g.b) && (!big2 || (abs(g.a) >= 2 && abs(g.b) >= 2)));
    const key = (g) => [g.a, g.b].sort((x, y) => x - y).join(',');
    const e = (g) => `【考え方】$AB=0$ ならば，$A=0$ または $B=0$ を使う。\n$${xa(g.a)}=0$ または $${xa(g.b)}=0$\nよって $x=${-g.a}$，$x=${-g.b}$`;
    const fill = (sa, sb) => () => { const g = draw(sa, sb, true);
      return { q: `$(${xa(g.a)})(${xa(g.b)})=0$\n$${xa(g.a)}=0$ より $x=\\ana$，$${xa(g.b)}=0$ より $x=\\ana$`, a: seq(-g.a, -g.b), e: e(g), sp: 2, pts: 2, k: key(g) }; };
    const prac = (sa, sb) => () => { const g = draw(sa, sb);
      return { q: `$(${xa(g.a)})(${xa(g.b)})=0$`, a: `${two(-g.a, -g.b)}${ORD}`, e: e(g), sp: 6, pts: 2, k: key(g) }; };
    return { f1: fill(1, 1), f2: fill(1, -1), p1: prac(-1, -1), p2: prac(1, 1), p3: prac(1, -1), p4: prac(-1, 1) };
  };

  /* ---- ⑤ x^2+px+q=0 を因数分解して解く ---- */
  MK.fac2 = (r, sh) => {
    /* type：pp（どちらも +），nn（どちらも −），pm（p>0，q<0），mp（p<0，q<0）。u，v は (x+u)(x+v) の数 */
    const draw = (type, big2) => tryUntil(() => {
      const hi = r.int(1, 6), lo = r.int(1, 6);   /* |q| は 30 以下 */
      const big = r.int(0, 1) ? [hi, lo] : [lo, hi];
      const [s, t] = big;
      if (type === 'pp') return { u: s, v: t };
      if (type === 'nn') return { u: -s, v: -t };
      if (type === 'pm') return { u: -Math.min(s, t), v: Math.max(s, t) };
      return { u: -Math.max(s, t), v: Math.min(s, t) };
    }, (g) => abs(g.u) !== abs(g.v) && (!big2 || (abs(g.u) >= 2 && abs(g.v) >= 2)));
    const key = (g) => [g.u, g.v].sort((x, y) => x - y).join(',');
    const e = (g) => { const p = g.u + g.v, q = g.u * g.v;
      return `【考え方】かけて $${q}$，たして $${p}$ になる 2 数を見つけて，因数分解する。\n2 数は $${g.u}$ と $${g.v}$ だから，$${quad(p, q)}=(${xa(g.u)})(${xa(g.v)})=0$\nよって $x=${-g.u}$，$x=${-g.v}$`; };
    const f1 = () => { const g = draw('pp', true), p = g.u + g.v, q = g.u * g.v;
      return { q: `$${quad(p, q)}=(x+\\ana)(x+\\ana)=0$\nよって $x=\\ana$，$x=\\ana$`, a: `${seq(g.u, g.v, -g.u, -g.v)}（2 数は順不同）`, e: e(g), sp: 4, pts: 2, k: key(g) }; };
    const f2 = () => { const g = draw('pm', true), p = g.u + g.v, q = g.u * g.v;
      return { q: `$${quad(p, q)}=(x-\\ana)(x+\\ana)=0$\nよって $x=\\ana$，$x=\\ana$`, a: seq(-g.u, g.v, -g.u, -g.v), e: e(g), sp: 4, pts: 2, k: key(g) }; };
    const prac = (type) => () => { const g = draw(type), p = g.u + g.v, q = g.u * g.v;
      return { q: `$${quad(p, q)}=0$`, a: `${two(-g.u, -g.v)}${ORD}`, e: e(g), sp: 10, pts: 2, k: key(g) }; };
    return { f1, f2, p1: prac('pp'), p2: prac('nn'), p3: prac('pm'), p4: prac('mp') };
  };

  /* ---- ⑥ x^2+px=0（共通因数 x をくくり出す） ---- */
  MK.comm = (r, sh) => {
    const ps = [2, 3, 5, 6, 7, 8];
    const draw = (sign) => ({ p: sign * r.pick(ps) });
    const e = (g) => `【考え方】共通因数 $x$ をくくり出して，$x(${xa(g.p)})=0$ の形にする。\n$x=0$ または $${xa(g.p)}=0$\nよって $x=0$，$x=${-g.p}$\n【注意】両辺を $x$ でわってはいけない（$x=0$ の解がなくなる）。`;
    const fill = (sign) => () => { const g = draw(sign);
      return { q: `$x^{2}${tm(g.p)}=x(x${g.p < 0 ? '-' : '+'}\\ana)=0$\nよって $x=0$，$x=\\ana$`, a: seq(abs(g.p), -g.p), e: e(g), sp: 3, pts: 2, k: String(g.p) }; };
    const prac = (sign) => () => { const g = draw(sign);
      return { q: `$x^{2}${tm(g.p)}=0$`, a: `${two(0, -g.p)}${ORD}`, e: e(g), sp: 8, pts: 2, k: String(g.p) }; };
    return { f1: fill(1), f2: fill(-1), p1: prac(1), p2: prac(1), p3: prac(-1), p4: prac(-1) };
  };

  /* ---- ⑦ 左辺が (x+m)^2 の形になる方程式（解は 1 つ） ---- */
  MK.sqf = (r) => {
    const ms = [2, 4, 5, 6, 7, 8];
    const draw = (sign) => ({ m: sign * r.pick(ms) });
    const e = (g) => { const h = g.m, p = 2 * h, q = h * h;
      return `【考え方】$x$ の係数 $${p}$ の半分は $${h}$，$${h < 0 ? `(${h})` : h}^{2}=${q}$ で定数項と同じだから，$(${xa(h)})^{2}$ の形に因数分解できる。\n$${quad(p, q)}=(${xa(h)})^{2}=0$ より $${xa(h)}=0$\nよって $x=${-h}$（解は 1 つだけ）`; };
    const fill = (sign) => () => { const g = draw(sign), h = g.m;
      return { q: `$${quad(2 * h, h * h)}=(x${h < 0 ? '-' : '+'}\\ana)^{2}=0$\nよって $x=\\ana$`, a: seq(abs(h), -h), e: e(g), sp: 3, pts: 2, k: String(h) }; };
    const prac = (sign) => () => { const g = draw(sign), h = g.m;
      return { q: `$${quad(2 * h, h * h)}=0$`, a: `$x=${-h}$（解は 1 つだけ）`, e: e(g), sp: 6, pts: 2, k: String(h) }; };
    return { f1: fill(1), f2: fill(-1), p1: prac(1), p2: prac(1), p3: prac(-1), p4: prac(-1) };
  };

  /* ---- ⑧ 解の公式（a=1） ---- */
  MK.gf = (r) => {
    const FORM = '\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}';
    const pq = (v) => (v < 0 ? `(${v})` : String(v));
    /* A：b が奇数で，そのまま答える形 */
    const drawA = (sb, sc) => tryUntil(() => ({ b: sb * r.pick([1, 3, 5, 7]), c: sc * r.int(1, 6) }),
      (g) => { const D = g.b * g.b - 4 * g.c; return D > 1 && sqfree(D) && !issq(D); });
    /* B：b=2h で，√ をかんたんにして約分する形（D=4m） */
    const drawB = (sh, hmin) => tryUntil(() => ({ h: sh * r.int(hmin || 1, 3), c: r.int(-6, 4) }),
      (g) => { const m = g.h * g.h - g.c; return g.c !== 0 && m >= 2 && sqfree(m) && !issq(m); });
    const eA = (g) => { const D = g.b * g.b - 4 * g.c;
      return `【考え方】解の公式 $x=${FORM}$ に，$a=1$，$b=${g.b}$，$c=${g.c}$ を代入する。\n$b^{2}-4ac=${pq(g.b)}^{2}-4\\times 1\\times ${pq(g.c)}=${D}$\n$x=\\frac{${-g.b}\\pm\\sqrt{${D}}}{2}$`; };
    const eB = (g) => { const m = g.h * g.h - g.c, D = 4 * m, b = 2 * g.h;
      return `【考え方】解の公式 $x=${FORM}$ に，$a=1$，$b=${b}$，$c=${g.c}$ を代入する。\n$b^{2}-4ac=${pq(b)}^{2}-4\\times 1\\times ${pq(g.c)}=${D}$\n$x=\\frac{${-b}\\pm\\sqrt{${D}}}{2}=\\frac{${-b}\\pm ${2}\\sqrt{${m}}}{2}=${-g.h}\\pm\\sqrt{${m}}$（$\\sqrt{${D}}=2\\sqrt{${m}}$ とかんたんにして，2 で約分）`; };
    const ansA = (g) => { const D = g.b * g.b - 4 * g.c;
      return `$x=\\frac{${-g.b}+\\sqrt{${D}}}{2}$，$x=\\frac{${-g.b}-\\sqrt{${D}}}{2}$（$x=\\frac{${-g.b}\\pm\\sqrt{${D}}}{2}$ でもよい）`; };
    const ansB = (g) => { const m = g.h * g.h - g.c;
      return `$x=${-g.h}+\\sqrt{${m}}$，$x=${-g.h}-\\sqrt{${m}}$（$x=${-g.h}\\pm\\sqrt{${m}}$ でもよい）`; };
    const kA = (g) => `${g.b},${g.c}`, kB = (g) => `${2 * g.h},${g.c}`;
    const fillA = (sb, sc) => () => { const g = drawA(sb, sc), D = g.b * g.b - 4 * g.c;
      return { q: `$${quad(g.b, g.c)}=0$\n$b^{2}-4ac=${pq(g.b)}^{2}-4\\times 1\\times ${pq(g.c)}=\\ana$\n$x=\\frac{${-g.b}\\pm\\sqrt{\\ana}}{2}$`, a: seq(D, D), e: eA(g), sp: 25, pts: 2, k: kA(g) }; };
    /* 穴うめ（b が偶数）：√ をかんたんにして約分するところまで。b<0 にして，最後の箱が正になるようにする */
    const fillB = () => { const g = drawB(-1, 2), b = 2 * g.h, m = g.h * g.h - g.c, D = 4 * m;
      return { q: `$${quad(b, g.c)}=0$\n$x=\\frac{${-b}\\pm\\sqrt{\\ana}}{2}=\\frac{${-b}\\pm\\ana\\sqrt{\\ana}}{2}=\\ana\\pm\\sqrt{\\ana}$`, a: seq(D, 2, m, -g.h, m), e: eB(g), sp: 25, pts: 2, k: kB(g) }; };
    const pracA = (sb, sc) => () => { const g = drawA(sb, sc);
      return { q: `$${quad(g.b, g.c)}=0$`, a: ansA(g), e: eA(g), sp: 25, pts: 2, k: kA(g) }; };
    const pracB = (sh) => () => { const g = drawB(sh);
      return { q: `$${quad(2 * g.h, g.c)}=0$`, a: ansB(g), e: eB(g), sp: 25, pts: 2, k: kB(g) }; };
    return { f1: fillA(1, 1), f2: fillB, p1: pracA(-1, 1), p2: pracB(1) };
  };

  /* ---- ⑨ 整理してから解く（右辺を 0 にする） ---- */
  MK.org = (r) => {
    /* 解は x=m，x=-n。T1：x^2+px=q（n>m，p=n-m），T2：x^2-px=q（m>n，p=m-n），T3：x^2=px+q（m>n，p=m-n） */
    const draw = (type) => tryUntil(() => ({ m: r.int(2, 8), n: r.int(1, 8) }),
      (g) => g.m !== g.n && g.m * g.n <= 40 && (type === 1 ? g.n > g.m : g.m - g.n >= 2));
    const view = (type, g) => { const p = type === 1 ? g.n - g.m : g.m - g.n, q = g.m * g.n;
      const left = type === 1 ? `x^{2}${tm(p)}=${q}` : type === 2 ? `x^{2}${tm(-p)}=${q}` : `x^{2}=${p === 1 ? '' : p}x+${q}`;
      const zero = quad(type === 1 ? p : -p, -q);
      return { p, q, left, zero }; };
    const e = (type, g) => { const v = view(type, g);
      return `【考え方】右辺の項をすべて左辺に移項して，右辺を 0 にする（移項すると符号が変わる）。\n$${v.left}$ → $${v.zero}=0$\n$(x-${g.m})(x+${g.n})=0$ より $x=${g.m}$，$x=-${g.n}$`; };
    const key = (type, g) => `${type},${g.m},${g.n}`;
    const f1 = () => { const g = draw(1), v = view(1, g);
      return { q: `$${v.left}$ → $x^{2}${tm(v.p)}-\\ana=0$\n→ $(x-${g.m})(x+${g.n})=0$ → $x=\\ana$，$x=\\ana$`, a: seq(v.q, g.m, -g.n), e: e(1, g), sp: 4, pts: 2, k: key(1, g) }; };
    const f2 = () => { const g = draw(3), v = view(3, g);
      return { q: `$${v.left}$ → $x^{2}-\\ana x-\\ana=0$\n→ $(x-${g.m})(x+${g.n})=0$ → $x=\\ana$，$x=\\ana$`, a: seq(v.p, v.q, g.m, -g.n), e: e(3, g), sp: 4, pts: 2, k: key(3, g) }; };
    const prac = (type) => () => { const g = draw(type), v = view(type, g);
      return { q: `$${v.left}$`, a: `${two(g.m, -g.n)}${ORD}`, e: e(type, g), sp: 6, pts: 2, k: key(type, g) }; };
    return { f1, f2, p1: prac(1), p2: prac(1), p3: prac(3), p4: prac(2) };
  };

  /* ---- ⑩ 文章題（式をつくって解く） ---- */
  MK.word = (r) => {
    const A = () => { const m = r.int(5, 11); return { m, N: m * (m + 1) }; };
    const B = () => tryUntil(() => ({ d: r.int(2, 6), m: r.int(3, 8) }), (g) => g.d * g.m < 30);
    const C = () => tryUntil(() => ({ m: r.int(3, 9), n: r.int(1, 6) }), (g) => g.m - g.n >= 2);
    const eA = (g) => `【考え方】小さい方の整数を $x$ とおくと，大きい方は $x+1$。「積が $${g.N}$」を式に表す。\n$x(x+1)=${g.N}$ → $x^{2}+x-${g.N}=0$\n$(x-${g.m})(x+${g.m + 1})=0$ より $x=${g.m}$，$x=-${g.m + 1}$\n$x$ は正の整数だから，$x=-${g.m + 1}$ は合わない。$x=${g.m}$ で，大きい方は $${g.m + 1}$\n確かめ：$${g.m}\\times ${g.m + 1}=${g.N}$ で，問題に合う。`;
    const eB = (g) => { const S = g.m * (g.m + g.d);
      return `【考え方】縦を $x$ cm とおくと，横は $x+${g.d}$ cm。「面積が $${S}$ cm²」を式に表す。\n$x(x+${g.d})=${S}$ → $x^{2}+${g.d}x-${S}=0$\n$(x-${g.m})(x+${g.m + g.d})=0$ より $x=${g.m}$，$x=-${g.m + g.d}$\n長さは正だから，$x=-${g.m + g.d}$ は合わない。縦 $${g.m}$ cm，横 $${g.m + g.d}$ cm\n確かめ：$${g.m}\\times ${g.m + g.d}=${S}$ で，問題に合う。`; };
    const eC = (g) => { const p = g.m - g.n, q = g.m * g.n;
      return `【考え方】求める数を $x$ とおいて，「2 乗」と「${p} 倍より ${q} 大きい」を式に表す。\n$x^{2}=${p}x+${q}$ → $x^{2}-${p}x-${q}=0$\n$(x-${g.m})(x+${g.n})=0$ より $x=${g.m}$，$x=-${g.n}$\n正の数だから，$x=-${g.n}$ は合わない。$x=${g.m}$\n確かめ：$${g.m}^{2}=${g.m * g.m}$，$${p}\\times ${g.m}+${q}=${g.m * g.m}$ で，問題に合う。`; };
    const qA = (g) => `連続する 2 つの正の整数があり，その積は $${g.N}$ です。小さい方の整数を $x$ として，この 2 つの整数を求めなさい。`;
    const qB = (g) => `横の長さが縦の長さより $${g.d}$ cm 長い長方形があり，面積は $${g.m * (g.m + g.d)}$ cm² です。縦の長さを $x$ cm として，縦と横の長さを求めなさい。`;
    const qC = (g) => `ある正の数を 2 乗すると，その数の $${g.m - g.n}$ 倍より $${g.m * g.n}$ 大きくなります。この数を $x$ として方程式をつくり，この数を求めなさい。`;
    const f1 = () => { const g = A();
      return { q: `${qA(g)}\n式：$x(x+1)=${g.N}$ → $x^{2}+x-${g.N}=0$\n$(x-\\ana)(x+\\ana)=0$ より $x=\\ana$，$x=\\ana$\n$x$ は正の整数だから $x=\\ana$。大きい方は $\\ana$。`,
        a: seq(g.m, g.m + 1, g.m, -(g.m + 1), g.m, g.m + 1), e: eA(g), sp: 3, pts: 2, k: `A${g.m}` }; };
    const f2 = () => { const g = B(), S = g.m * (g.m + g.d);
      return { q: `${qB(g)}\n式：$x(x+\\ana)=\\ana$ → $x^{2}+${g.d}x-${S}=0$ → $(x-${g.m})(x+${g.m + g.d})=0$\n$x=${g.m}$，$x=-${g.m + g.d}$。長さは正だから，縦は $\\ana$ cm，横は $\\ana$ cm。`,
        a: seq(g.d, S, g.m, g.m + g.d), e: eB(g), sp: 3, pts: 2, k: `B${g.d},${g.m}` }; };
    const p1 = () => { const g = C();
      return { q: qC(g), a: `$${g.m}$`, e: eC(g), sp: 8, pts: 2, k: `C${g.m},${g.n}` }; };
    const p2 = () => { const g = B();
      return { q: qB(g), a: `縦 $${g.m}$ cm，横 $${g.m + g.d}$ cm`, e: eB(g), sp: 10, pts: 2, k: `B${g.d},${g.m}` }; };
    const p3 = () => { const g = A();
      return { q: qA(g), a: `$${g.m}$ と $${g.m + 1}$`, e: eA(g), sp: 16, pts: 2, k: `A${g.m}` }; };
    return { f1, f2, p1, p2, p3 };
  };

  /* ================= ステップ ================= */
  T({ id: 'kiso3_niji_sq1', unit: U, sub: SUB, level: 1, kind: 'block', name: 'x²=k の方程式（k が平方数）', kw: KW + '平方根 x2=k',
    gen(r) {
      const m = MK.sq1(r, false);
      return {
        instr: head('$x^{2}=k$ の形の方程式を解きましょう。', '$x^{2}=k$ の解は，2 乗して $k$ になる数。正の数と負の数の 2 つある。\n$x=\\pm 5$ は，$x=5$ と $x=-5$ の 2 つの解をまとめた書き方。', '$x^{2}=49$ → $7\\times 7=49$ だから $x=\\pm 7$　　$x^{2}-9=0$ → $x^{2}=9$ → $x=\\pm 3$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], []),
      };
    } });

  T({ id: 'kiso3_niji_sq2', unit: U, sub: SUB, level: 1, kind: 'block', name: 'x²=k（根号）・ax²=k の方程式', kw: KW + '平方根 根号 √',
    gen(r) {
      const m = MK.sq2(r, false);
      return {
        instr: head('$x^{2}=k$（$k$ は平方数（整数を 2 乗した数）でない）や，$ax^{2}=k$ の方程式を解きましょう。', '$k$ が平方数でないときは，根号を使って $x=\\pm\\sqrt{k}$。\n$ax^{2}=k$ は，まず両辺を $a$ でわって $x^{2}=\\cdots$ にする。', '$x^{2}=5$ → $x=\\pm\\sqrt{5}$　　$2x^{2}=18$ → $x^{2}=9$ → $x=\\pm 3$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['s3']),
      };
    } });

  T({ id: 'kiso3_niji_sq3', unit: U, sub: SUB, level: 1, kind: 'block', name: '(x+a)²=k の方程式', kw: KW + '平方根 かたまり',
    gen(r) {
      const m = MK.sq3(r, false);
      return {
        instr: head('$(x+a)^{2}=k$ の形の方程式を解きましょう。', '$x+a$ を 1 つのかたまりと見て，$x+a=\\pm\\sqrt{k}$。そのあと $a$ を右辺へ移項して $x$ を求める。', '$(x+2)^{2}=16$ → $x+2=\\pm 4$\n$x=-2+4=2$，$x=-2-4=-6$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['2,4']),
      };
    } });

  T({ id: 'kiso3_niji_fac1', unit: U, sub: SUB, level: 1, kind: 'block', name: '(x+a)(x+b)=0 の方程式', kw: KW + '因数分解 AB=0',
    gen(r) {
      const m = MK.fac1(r, false);
      return {
        instr: head('$(x+a)(x+b)=0$ の形の方程式を解きましょう。', 'かけて 0 になるとき，どちらかが 0。$AB=0$ ならば，$A=0$ または $B=0$。', '$(x-2)(x+5)=0$ → $x-2=0$ または $x+5=0$ → $x=2$，$x=-5$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['-2,5']),
      };
    } });

  T({ id: 'kiso3_niji_fac2', unit: U, sub: SUB, level: 1, kind: 'block', name: '因数分解で解く（x²+px+q=0）', kw: KW + '因数分解 解く',
    gen(r) {
      const m = MK.fac2(r, false);
      return {
        instr: head('因数分解を使って，$x^{2}+px+q=0$ を解きましょう。', 'かけて $q$，たして $p$ になる 2 数を見つけて，$(x+\\square)(x+\\square)=0$ の形に因数分解する。\nかけて負なら，2 数の符号はちがう。', '$x^{2}+5x+6=0$：かけて $6$，たして $5$ の 2 数は $2$，$3$ → $(x+2)(x+3)=0$ → $x=-2$，$x=-3$\n$x^{2}-x-12=0$：かけて $-12$，たして $-1$ の 2 数は $3$，$-4$ → $(x+3)(x-4)=0$ → $x=-3$，$x=4$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['2,3', '-4,3']),
      };
    } });

  T({ id: 'kiso3_niji_comm', unit: U, sub: SUB, level: 1, kind: 'block', name: '共通因数 x をくくり出して解く（x²+px=0）', kw: KW + '因数分解 共通因数',
    gen(r) {
      const m = MK.comm(r, false);
      return {
        instr: head('$x^{2}+px=0$ の形の方程式を解きましょう。', '共通因数 $x$ をくくり出して $x(x+p)=0$。解は $x=0$ と $x=-p$。\n両辺を $x$ でわってはいけない（$x=0$ が消えてしまう）。', '$x^{2}+4x=0$ → $x(x+4)=0$ → $x=0$ または $x+4=0$ → $x=0$，$x=-4$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['4']),
      };
    } });

  T({ id: 'kiso3_niji_sqf', unit: U, sub: SUB, level: 1, kind: 'block', name: '平方の形に因数分解して解く', kw: KW + '因数分解 平方 重解',
    gen(r) {
      const m = MK.sqf(r);
      return {
        instr: head('左辺が $(x+m)^{2}$ や $(x-m)^{2}$ の形になる方程式を解きましょう。', '$x$ の係数の半分を $m$ とする。定数項が $m^{2}$ なら，$(x+m)^{2}$ に因数分解できる。\n$(x+m)^{2}=0$ の解は，$x=-m$ の 1 つだけ。', '$x^{2}+6x+9=0$：6 の半分は 3，$3^{2}=9$ → $(x+3)^{2}=0$ → $x+3=0$ → $x=-3$（解は 1 つ）'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['3', '-3']),
      };
    } });

  T({ id: 'kiso3_niji_gf', unit: U, sub: SUB, level: 1, kind: 'block', name: '解の公式で解く', kw: KW + '解の公式 根号 約分',
    gen(r) {
      const m = MK.gf(r);
      return {
        instr: head('解の公式を使って解きましょう。', '$ax^{2}+bx+c=0$ の解は $x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}$。まず $b^{2}-4ac$ を計算する。\n$\\sqrt{12}=2\\sqrt{3}$ のように √ をかんたんにしたら，分母と約分できないか見る。',
          '$x^{2}+3x-1=0$：$b^{2}-4ac=3^{2}-4\\times 1\\times(-1)=13$ → $x=\\frac{-3\\pm\\sqrt{13}}{2}$\n$x^{2}+4x+1=0$：$b^{2}-4ac=4^{2}-4\\times 1\\times 1=12$ → $x=\\frac{-4\\pm 2\\sqrt{3}}{2}=-2\\pm\\sqrt{3}$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['3,-1', '4,1']),
      };
    } });

  T({ id: 'kiso3_niji_org', unit: U, sub: SUB, level: 1, kind: 'block', name: '右辺を 0 にして解く（整理してから解く）', kw: KW + '移項 整理 因数分解',
    gen(r) {
      const m = MK.org(r);
      return {
        instr: head('右辺を 0 にしてから，因数分解で解きましょう。', '右辺の項を左辺に移項して（符号が変わる），右辺を 0 にする。', '$x^{2}+2x=15$ → $x^{2}+2x-15=0$ → $(x-3)(x+5)=0$ → $x=3$，$x=-5$\n$x^{2}=x+6$ → $x^{2}-x-6=0$ → $(x-3)(x+2)=0$ → $x=3$，$x=-2$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p3], ['1,3,5', '3,3,2']),
      };
    } });

  T({ id: 'kiso3_niji_word', unit: U, sub: SUB, level: 1, kind: 'block', name: '二次方程式の文章題（式をつくって解く）', kw: KW + '文章題 利用 式をつくる',
    gen(r) {
      const m = MK.word(r);
      return {
        instr: head('文章を読んで方程式をつくり，解きましょう。', '求めるものを $x$ とおいて，方程式をつくる（連続する 2 つの整数は $x$，$x+1$）。\n解いたら，問題に合うか（正の数か，整数か）を確かめる。', '横が縦より 2 cm 長い長方形の面積が $24$ cm²。縦を $x$ cm とすると $x(x+2)=24$ → $x^{2}+2x-24=0$ → $(x-4)(x+6)=0$\n$x=4$，$x=-6$。長さは正だから $x=-6$ は合わない。縦 $4$ cm，横 $6$ cm。'),
        grid: 1, items: uniq([m.f1, m.p2, m.p1], ['B2,4']),
      };
    } });

  /* ================= しあげ（ステップと同じ問題づくりから 4 問，まぜて出す） ================= */
  const shiage = (id, name, picks, ban) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: 'しあげ　ここまでの問題をまぜて練習しましょう。', grid: 2, items: uniq(picks(r), ban || []) }; } });
  shiage('kiso3_niji_shiage1', 'しあげ①（x²=k の形）', (r) => {
    const a = MK.sq1(r, true), b = MK.sq2(r, true); return [b.p3, a.p3]; });
  shiage('kiso3_niji_shiage2', 'しあげ②（(x+a)²=k・(x+a)(x+b)=0）', (r) => {
    const a = MK.sq3(r, true), b = MK.fac1(r, true); return [b.p3, a.p3]; });
  shiage('kiso3_niji_shiage3', 'しあげ③（因数分解で解く）', (r) => {
    const a = MK.fac2(r, true), b = MK.comm(r, true); return [a.p3, b.p3]; });
})();
