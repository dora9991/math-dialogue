/* ================================================================
   x_kiso3_k3tenkai.js — 基礎がため 中3：展開と因数分解（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso3_tenkai_shiage1〜5）でも同じものを使う。
   答えの書き方：展開の答えは x の次数の高い順／1x とは書かない／(x+2)(x+3) と (x+3)(x+2) はどちらも正解。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'tenkai';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 展開 因数分解 ';
  const abs = Math.abs;
  const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
  const par = (n) => (n < 0 ? `(${n})` : String(n));
  const sg = (n) => (n < 0 ? `-${-n}` : `+${n}`);   /* 符号つき：+3，-3 */
  const X2 = 'x^{2}';

  /* 項（符号つき）：term(5,'x') → '+5x'，term(-1,'x') → '-x'，first=true なら先頭の + を省く。v='' は数の項 */
  const term = (c, v, first) => {
    if (c === 0) return '';
    const m = v ? (abs(c) === 1 ? v : abs(c) + v) : String(abs(c));
    return (c < 0 ? '-' : first ? '' : '+') + m;
  };
  const pl = (list) => { let s = ''; list.forEach(([c, v]) => { if (c !== 0) s += term(c, v, s === ''); }); return s || '0'; };
  const csum = (cs) => cs.map((c, i) => (i === 0 ? String(c) : c < 0 ? `-${-c}` : `+${c}`)).join('');
  const cv = (c, v) => (c === 1 ? '' : String(c)) + v;

  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る。ban：【例】と同じ問題の k */
  const uniq = (makers, ban) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k) && !(ban || []).includes(it.k))); });
    out.forEach((o) => { delete o.k; });
    return out;
  };

  const MK = {};

  /* ---- 1 単項式 × 多項式 ---- */
  MK.mul = (r) => {
    const kk = (n, neg, p, q, minus) => `${neg ? '-' : ''}${n}x(${p},${minus ? '-' : '+'}${q})`;
    const make = (neg, minus, plo, phi) => () => {
      const ng = neg === 'r' ? r.chance(0.5) : neg, mn = minus === 'r' ? r.chance(0.5) : minus;
      const n = r.int(2, 5), p = r.int(plo, phi), q = r.int(2, 6);
      const s = ng ? -1 : 1;
      const outer = `${ng ? '-' : ''}${n}x`, outP = ng ? `(-${n}x)` : `${n}x`;
      const q0 = `${outer}(${cv(p, 'x')}${mn ? '-' : '+'}${q})`;
      const mid = `${outP}\\times ${cv(p, 'x')}${mn ? (ng ? `+${outP}\\times(-${q})` : `-${outP}\\times ${q}`) : `+${outP}\\times ${q}`}`;
      const c1 = s * n * p, c2 = s * n * (mn ? -q : q);
      const res = pl([[c1, X2], [c2, 'x']]);
      return { n, p, q, ng, mn, q0, mid, res, c1, c2, k: kk(n, ng, p, q, mn) };
    };
    const E = (g) => `【考え方】かっこの外の $${g.ng ? `-${g.n}x` : `${g.n}x`}$ を，かっこの中のすべての項にかける。${g.ng ? 'マイナスの数をかけるときは，符号に気をつける。' : ''}\n$${g.q0}=${g.mid}$\n$=${g.res}$`;
    const fill = (minus, plo) => () => { const g = make(false, minus, plo, plo === 1 ? 1 : 4)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=\\ana x^{2}${minus ? '-' : '+'}\\ana x$`, a: seq(g.c1, abs(g.c2)), e: E(g), sp: 2, pts: 2, k: g.k }; };
    const prac = (neg, minus, plo, phi) => () => { const g = make(neg, minus, plo, phi)();
      return { q: `$${g.q0}$`, a: `$${g.res}$`, e: E(g), sp: 5, pts: 2, k: g.k }; };
    return { f1: fill(false, 1), f2: fill(true, 2), p1: prac(false, false, 1, 1), p2: prac(false, false, 2, 4), p3: prac(false, true, 2, 4), p4: prac(true, 'r', 1, 4),
      ban: [kk(3, false, 1, 2, false), kk(2, true, 3, 4, true)] };
  };

  /* ---- 2 多項式 ÷ 単項式 ---- */
  MK.div = (r) => {
    const make = (minus) => () => {
      const k = r.int(2, 6), m = r.int(2, 5), n = r.int(2, 6);
      const q0 = `(${pl([[k * m, X2], [minus ? -k * n : k * n, 'x']])})\\div ${k}x`;
      const mid = `\\frac{${k * m}x^{2}}{${k}x}${minus ? '-' : '+'}\\frac{${k * n}x}{${k}x}`;
      const res = pl([[m, 'x'], [minus ? -n : n, '']]);
      return { k, m, n, minus, q0, mid, res, key: `${k}|${m}|${n}|${minus}` };
    };
    const E = (g) => `【考え方】多項式を単項式でわるときは，多項式の各項を，その単項式でわる。\n$${g.q0}=${g.mid}$\n$=${g.res}$`;
    const fill = (minus) => () => { const g = make(minus)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=\\ana x${minus ? '-' : '+'}\\ana$`, a: seq(g.m, g.n), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (minus, kLo) => () => { const g = tryUntil(make(minus), (z) => z.k >= kLo);
      return { q: `$${g.q0}$`, a: `$${g.res}$`, e: E(g), sp: 5, pts: 2, k: g.key }; };
    return { f1: fill(false), f2: fill(true), p1: prac(false, 2), p2: prac(false, 4), p3: prac(true, 2), p4: prac(true, 4),
      ban: ['2|3|4|false', '5|2|3|true'] };
  };

  /* ---- 3 (x+a)(y+b) ---- */
  MK.pp = (r) => {
    const make = (sa, sb) => () => {
      const a = sa * r.int(2, 6), b = sb * r.int(2, 6);
      const q0 = `(x${sg(a)})(y${sg(b)})`;
      const mid = `x\\times y+x\\times ${par(b)}+${par(a)}\\times y+${par(a)}\\times ${par(b)}`;
      const res = pl([[1, 'xy'], [b, 'x'], [a, 'y'], [a * b, '']]);
      return { a, b, q0, mid, res, key: `${a}|${b}` };
    };
    const E = (g) => `【考え方】前のかっこの $x$ と $${g.a > 0 ? g.a : g.a}$ を，後ろのかっこの $y$ と $${g.b}$ に，1 つずつかける（4 つの積ができる）。\n$${g.q0}=${g.mid}$\n$=${g.res}$`;
    const f1 = () => { const g = make(1, 1)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=xy+\\ana x+\\ana y+\\ana$`, a: seq(g.b, g.a, g.a * g.b), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(1, -1)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=xy-\\ana x+\\ana y-\\ana$`, a: seq(-g.b, g.a, -g.a * g.b), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (sa, sb) => () => { const g = make(sa, sb)();
      return { q: `$${g.q0}$`, a: `$${g.res}$（項の順はちがってもよい）`, e: E(g), sp: 6, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(1, 1), p2: prac(1, -1), p3: prac(-1, 1), p4: prac(-1, -1), ban: ['2|3', '-2|-4'] };
  };

  /* ---- 4 (x+a)(x+b) の展開 ---- */
  MK.fm = (r) => {
    const make = (draw) => () => {
      const [a, b] = tryUntil(draw, ([u, v]) => u !== v && u + v !== 0 && abs(u + v) >= 2);
      const q0 = `(x${sg(a)})(x${sg(b)})`;
      const mid = `x^{2}+(${csum([a, b])})x+${par(a)}\\times ${par(b)}`;
      const res = pl([[1, X2], [a + b, 'x'], [a * b, '']]);
      return { a, b, q0, mid, res, key: `${Math.min(a, b)}|${Math.max(a, b)}` };
    };
    const E = (g) => `【考え方】乗法公式 $(x+a)(x+b)=x^{2}+(a+b)x+ab$ を使う。ここでは $a=${g.a}$，$b=${g.b}$。\n$${g.q0}=${g.mid}$\n$=${g.res}$`;
    const pos = (lo, hi) => () => [r.int(lo, hi), r.int(lo, hi)];
    const mixed = () => { const u = r.int(2, 8), v = r.int(1, 8); return r.chance(0.5) ? [-u, v] : [v, -u]; };
    const neg = () => [-r.int(1, 8), -r.int(1, 8)];
    const f1 = () => { const g = make(pos(2, 6))();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=x^{2}+\\ana x+\\ana$`, a: seq(g.a + g.b, g.a * g.b), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(() => { const u = r.int(2, 5), v = r.int(u + 2, 9); return [-u, v]; })();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=x^{2}+\\ana x-\\ana$`, a: seq(g.a + g.b, -g.a * g.b), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (draw) => () => { const g = make(draw)();
      return { q: `$${g.q0}$`, a: `$${g.res}$`, e: E(g), sp: 6, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(pos(1, 5)), p2: prac(pos(3, 9)), p3: prac(mixed), p4: prac(neg), ban: ['2|3', '-5|-2'] };
  };

  /* ---- 5 (x±a)² の展開 ---- */
  MK.sq = (r) => {
    const make = (s, lo, hi) => () => {
      const a = r.int(lo, hi);
      const q0 = `(x${s > 0 ? '+' : '-'}${a})^{2}`;
      const mid = `x^{2}${s > 0 ? '+' : '-'}2\\times ${a}\\times x+${a}^{2}`;
      const res = `x^{2}${s > 0 ? '+' : '-'}${2 * a}x+${a * a}`;
      return { a, s, q0, mid, res, key: `${s}${a}` };
    };
    const E = (g) => `【考え方】乗法公式 $(x${g.s > 0 ? '+' : '-'}a)^{2}=x^{2}${g.s > 0 ? '+' : '-'}2ax+a^{2}$ を使う。ここでは $a=${g.a}$。\n$${g.q0}=${g.mid}$\n$=${g.res}$`;
    const f1 = () => { const g = make(1, 2, 9)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=x^{2}+\\ana x+\\ana$`, a: seq(2 * g.a, g.a * g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(-1, 2, 9)();
      return { q: `$${g.q0}$\n$=${g.mid}$\n$=x^{2}-\\ana x+\\ana$`, a: seq(2 * g.a, g.a * g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (s) => () => { const g = make(s, 2, 9)();
      return { q: `$${g.q0}$`, a: `$${g.res}$`, e: E(g), sp: 5, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(1), p2: prac(1), p3: prac(-1), p4: prac(-1), ban: ['13', '-5'] };
  };

  /* ---- 6 (x+a)(x−a) の展開 ---- */
  MK.dif = (r) => {
    const make = (first) => () => {
      const a = r.int(2, 12);
      const q0 = first > 0 ? `(x+${a})(x-${a})` : `(x-${a})(x+${a})`;
      return { a, q0, key: String(a) };
    };
    const E = (g) => `【考え方】和と差の積の乗法公式 $(x+a)(x-a)=x^{2}-a^{2}$ を使う。ここでは $a=${g.a}$。\n$${g.q0}=x^{2}-${g.a}^{2}$\n$=x^{2}-${g.a * g.a}$`;
    const f1 = () => { const g = make(1)();
      return { q: `$${g.q0}$\n$=x^{2}-\\ana^{2}$\n$=x^{2}-\\ana$`, a: seq(g.a, g.a * g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = tryUntil(make(-1), (z) => z.a <= 9);
      return { q: `$${g.q0}$\n$=x^{2}-\\ana^{2}$\n$=x^{2}-\\ana$`, a: seq(g.a, g.a * g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (first) => () => { const g = make(first)();
      return { q: `$${g.q0}$`, a: `$x^{2}-${g.a * g.a}$`, e: E(g), sp: 5, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(1), p2: prac(1), p3: prac(-1), p4: prac(-1), ban: ['4', '7'] };
  };

  /* ---- 7 共通因数でくくる ---- */
  MK.com = (r) => {
    const cop = (m, n) => gcd(m, n) === 1;
    /* k(mx±n) の形のくくる前の式 */
    const lin = (minus) => () => { const k = r.int(2, 9), m = r.int(2, 4); const n = tryUntil(() => r.int(2, 5), (z) => cop(m, z));
      return { k, m, n, minus, v: '', expr: pl([[k * m, 'x'], [minus ? -k * n : k * n, '']]), fac: `${k}`, inner: `${cv(m, 'x')}${minus ? '-' : '+'}${n}`, ans: `${k}(${cv(m, 'x')}${minus ? '-' : '+'}${n})` }; };
    const quad = (minus) => () => { const k = r.int(2, 6), m = r.int(2, 4); const n = tryUntil(() => r.int(2, 5), (z) => cop(m, z));
      return { k, m, n, minus, v: 'x', expr: pl([[k * m, X2], [minus ? -k * n : k * n, 'x']]), fac: `${k}x`, inner: `${cv(m, 'x')}${minus ? '-' : '+'}${n}`, ans: `${k}x(${cv(m, 'x')}${minus ? '-' : '+'}${n})` }; };
    const E = (g) => `【考え方】どの項にも入っている数や文字（共通因数）を，いちばん大きいものでくくり出す。\n${g.v ? `$${g.k * g.m}$ と $${g.k * g.n}$ の最大公約数は $${g.k}$，$x^{2}$ と $x$ に共通なのは $x$ だから，共通因数は $${g.fac}$` : `$${g.k * g.m}$ と $${g.k * g.n}$ の最大公約数は $${g.k}$ だから，共通因数は $${g.fac}$`}\n$${g.expr}=${g.fac}\\times ${cv(g.m, g.v ? 'x' : 'x')}${g.minus ? '-' : '+'}${g.fac}\\times ${g.n}=${g.ans}$`;
    const E1 = (g) => `【考え方】どの項にも入っている数や文字（共通因数）を，いちばん大きいものでくくり出す。\n$${g.x2 ? '' : ''}$`;
    void E1;
    const f1 = () => { const g = lin(false)();
      return { q: `$${g.expr}=${g.k}\\times\\anaw+${g.k}\\times\\ana=${g.k}(\\anaw)$`, a: seq(cv(g.m, 'x'), g.n, g.inner), e: E(g), sp: 2, pts: 2, k: g.expr }; };
    const f2 = () => { const g = quad(true)();
      return { q: `$${g.expr}=${g.fac}\\times\\anaw-${g.fac}\\times\\ana=${g.fac}(\\anaw)$`, a: seq(cv(g.m, 'x'), g.n, g.inner), e: E(g), sp: 2, pts: 2, k: g.expr }; };
    const prac = (mk) => () => { const g = mk();
      return { q: `$${g.expr}$`, a: `$${g.ans}$`, e: E(g), sp: 6, pts: 2, k: g.expr }; };
    /* x²+nx → x(x+n) */
    const solo = () => { const n = r.int(2, 9);
      const g = { k: 1, m: 1, n, minus: false, v: 'x', expr: `x^{2}+${n}x`, fac: 'x', ans: `x(x+${n})` };
      return { q: `$${g.expr}$`, a: `$${g.ans}$`,
        e: `【考え方】どの項にも入っている数や文字（共通因数）を，いちばん大きいものでくくり出す。\n$x^{2}$ と $${n}x$ に共通なのは $x$ だから，共通因数は $x$\n$${g.expr}=x\\times x+x\\times ${n}=x(x+${n})$`, sp: 6, pts: 2, k: g.expr }; };
    const k1 = () => { const k = r.int(2, 9), n = r.int(2, 6);
      const g = { k, m: 1, n, minus: false, v: '', expr: `${k}x+${k * n}`, fac: `${k}`, ans: `${k}(x+${n})` };
      return { q: `$${g.expr}$`, a: `$${g.ans}$`,
        e: `【考え方】どの項にも入っている数や文字（共通因数）を，いちばん大きいものでくくり出す。\n$${k}$ と $${k * n}$ の最大公約数は $${k}$ だから，共通因数は $${k}$\n$${g.expr}=${k}\\times x+${k}\\times ${n}=${g.ans}$`, sp: 6, pts: 2, k: g.expr }; };
    return { f1, f2, p1: k1, p2: prac(lin(true)), p3: solo, p4: prac(quad(false)), ban: ['10x+15', 'x^{2}+4x'] };
  };

  /* ---- 8 x²+(a+b)x+ab の因数分解（かけて ab，たして a+b） ---- */
  MK.fac = (r) => {
    /* かけて P になる 2 数の組（和が S の符号になるものだけ）：[[u, v, u+v], …] */
    const cand = (P, S) => {
      const out = [];
      for (let d = 1; d * d <= abs(P); d++) if (abs(P) % d === 0) {
        const e = abs(P) / d;
        if (P > 0) { const s = S > 0 ? 1 : -1; out.push([s * d, s * e]); }
        else { out.push([-d, e]); if (d !== e) out.push([d, -e]); }
      }
      return out.map(([u, v]) => [u, v, u + v]);
    };
    const pr = (u, v) => `${u},\\ ${v}`;
    const make = (draw) => () => {
      const [a, b] = tryUntil(draw, ([u, v]) => u !== v && u + v !== 0 && abs(u + v) >= 2 && abs(u * v) <= 48);
      const S = a + b, P = a * b;
      return { a, b, S, P, expr: pl([[1, X2], [S, 'x'], [P, '']]), key: `${S}|${P}`, pairs: cand(P, S) };
    };
    const tableLine = (g) => g.pairs.map(([u, v, s]) => `$${pr(u, v)}\\to ${s}$`).join('　');
    const E = (g) => { const u = Math.min(g.a, g.b), v = Math.max(g.a, g.b);
      const why = g.P > 0 ? (g.S > 0 ? 'かけて正で，たして正だから，2 数はどちらも正の数。' : 'かけて正で，たして負だから，2 数はどちらも負の数。') : 'かけて負だから，2 数の符号はちがう。';
      return `【考え方】かけて $${g.P}$，たして $${g.S}$ になる 2 数をさがす。${why}\n$${g.P}$ になる組と，たした数：${tableLine(g)}\nたして $${g.S}$ になるのは $${u}$ と $${v}$ だから\n$${g.expr}=(x${sg(u)})(x${sg(v)})$`; };
    const ans = (g) => { const u = Math.min(g.a, g.b), v = Math.max(g.a, g.b);
      return `$(x${sg(u)})(x${sg(v)})$（$(x${sg(v)})(x${sg(u)})$ でもよい）`; };
    /* 穴うめ：正しい組の和を箱にする */
    const tableBox = (g) => g.pairs.map(([u, v, s]) => `$${pr(u, v)}\\to ${s === g.S ? '\\ana' : s}$`).join('　');
    const f1 = () => { const g = make(() => [r.int(2, 6), r.int(2, 6)])();
      const u = Math.min(g.a, g.b), v = Math.max(g.a, g.b);
      return { q: `$${g.expr}$\nかけて $${g.P}$ になる組：${tableBox(g)}\n$=(x+\\ana)(x+\\ana)$`, a: seq(g.S, u, v) + '（あとの 2 つは順不同）', e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(() => { const u = r.int(2, 4), v = r.int(u + 2, 6); return [-u, v]; })();
      return { q: `$${g.expr}$\nかけて $${g.P}$ になる組：${tableBox(g)}\n$=(x-\\ana)(x+\\ana)$`, a: seq(g.S, -g.a, g.b) + '（あとの 2 つは順不同ではなく，この順）', e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (draw) => () => { const g = make(draw)();
      return { q: `$${g.expr}$`, a: ans(g), e: E(g), sp: 8, pts: 2, k: g.key }; };
    const mixed = () => { const u = r.int(2, 8), v = r.int(1, 8); return r.chance(0.5) ? [-u, v] : [v, -u]; };
    return { f1, f2, p1: prac(() => [r.int(1, 5), r.int(1, 6)]), p2: prac(() => [r.int(3, 9), r.int(2, 6)]), p3: prac(mixed), p4: prac(() => [-r.int(1, 8), -r.int(1, 6)]),
      ban: ['7|12', '-8|12'] };
  };

  /* ---- 9 平方の公式で因数分解 ---- */
  MK.sqf = (r) => {
    const make = (s, lo, hi) => () => {
      const a = r.int(lo, hi);
      return { a, s, expr: `x^{2}${s > 0 ? '+' : '-'}${2 * a}x+${a * a}`, ans: `(x${s > 0 ? '+' : '-'}${a})^{2}`, key: `${s}${a}` };
    };
    const E = (g) => `【考え方】数の項が $${g.a * g.a}=${g.a}^{2}$，$x$ の係数が $${g.s > 0 ? '' : '-'}${2 * g.a}=${g.s > 0 ? '' : '-'}2\\times ${g.a}$ だから，平方の公式 $x^{2}${g.s > 0 ? '+' : '-'}2ax+a^{2}=(x${g.s > 0 ? '+' : '-'}a)^{2}$ の形（$a=${g.a}$）。\n$${g.expr}=${g.ans}$`;
    const f1 = () => { const g = make(1, 2, 9)();
      return { q: `$${g.expr}=x^{2}+2\\times ${g.a}\\times x+\\ana^{2}=(x+\\ana)^{2}$`, a: seq(g.a, g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(-1, 2, 9)();
      return { q: `$${g.expr}=x^{2}-2\\times\\ana\\times x+${g.a}^{2}=(x-\\ana)^{2}$`, a: seq(g.a, g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (s) => () => { const g = make(s, 2, 9)();
      return { q: `$${g.expr}$`, a: `$${g.ans}$`, e: E(g), sp: 6, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(1), p2: prac(1), p3: prac(-1), p4: prac(-1), ban: ['13', '-5'] };
  };

  /* ---- 10 和と差の積の公式で因数分解 ---- */
  MK.dsf = (r) => {
    const make = (lo, hi) => () => { const a = r.int(lo, hi); return { a, expr: `x^{2}-${a * a}`, ans: `(x+${a})(x-${a})`, key: String(a) }; };
    const E = (g) => `【考え方】$${g.a * g.a}=${g.a}^{2}$ だから，$x^{2}-${g.a}^{2}$ の形。和と差の積の公式 $x^{2}-a^{2}=(x+a)(x-a)$ を使う（$a=${g.a}$）。\n$${g.expr}=x^{2}-${g.a}^{2}=${g.ans}$`;
    const f1 = () => { const g = make(2, 9)();
      return { q: `$${g.expr}=x^{2}-\\ana^{2}=(x+\\ana)(x-\\ana)$`, a: seq(g.a, g.a, g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const f2 = () => { const g = make(2, 9)();
      return { q: `$${g.expr}=(x+\\ana)(x-\\ana)$`, a: seq(g.a, g.a), e: E(g), sp: 2, pts: 2, k: g.key }; };
    const prac = (lo, hi) => () => { const g = make(lo, hi)();
      return { q: `$${g.expr}$`, a: `$${g.ans}$（$(x-${g.a})(x+${g.a})$ でもよい）`, e: E(g), sp: 6, pts: 2, k: g.key }; };
    return { f1, f2, p1: prac(2, 8), p2: prac(2, 8), p3: prac(6, 12), p4: prac(6, 12), ban: ['4', '7'] };
  };

  /* ================= ステップ ================= */
  const step = (id, name, kwx, mk, instr, point, ex, order) => T({ id: `kiso3_tenkai_${id}`, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kwx,
    gen(r) { const m = MK[mk](r); return { instr: head(instr, point, ex), grid: 2, items: uniq(order.map((k) => m[k]), m.ban) }; } });
  const six = ['f1', 'f2', 'p1', 'p2', 'p3', 'p4'];

  step('mul', '単項式 × 多項式', '分配法則 かっこ 単項式', 'mul', 'かっこをはずして，式を展開しましょう。',
    'かっこの外の単項式を，かっこの中のすべての項にかける。かっこをはずして，和や差の形にすることを「展開する」という。',
    '$3x(x+2)=3x\\times x+3x\\times 2=3x^{2}+6x$\n$-2x(3x-4)=(-2x)\\times 3x+(-2x)\\times(-4)=-6x^{2}+8x$', six);
  step('div', '多項式 ÷ 単項式', '除法 わり算 単項式', 'div', '多項式を単項式でわる計算をしましょう。',
    '多項式を単項式でわるときは，多項式の各項を，その単項式でわる（分数の形にして約分する）。',
    '$(6x^{2}+8x)\\div 2x=\\frac{6x^{2}}{2x}+\\frac{8x}{2x}=3x+4$\n$(10x^{2}-15x)\\div 5x=\\frac{10x^{2}}{5x}-\\frac{15x}{5x}=2x-3$', six);
  step('pp', '(x+a)(y+b) の展開', '多項式 乗法 分配法則', 'pp', '2 つのかっこをはずして，展開しましょう。',
    '前のかっこの各項を，後ろのかっこの各項に，1 つずつかける（全部で 4 つの積ができる）。',
    '$(x+2)(y+3)=x\\times y+x\\times 3+2\\times y+2\\times 3=xy+3x+2y+6$\n$(x-2)(y-4)=x\\times y+x\\times(-4)+(-2)\\times y+(-2)\\times(-4)=xy-4x-2y+8$', six);
  step('fm', '乗法公式 (x+a)(x+b)', '乗法公式 展開 和 積', 'fm', '乗法公式を使って，展開しましょう。',
    '$(x+a)(x+b)=x^{2}+(a+b)x+ab$\n$x$ の係数は $a$ と $b$ の和，数の項は $a$ と $b$ の積になる。',
    '$(x+2)(x+3)=x^{2}+(2+3)x+2\\times 3=x^{2}+5x+6$\n$(x-5)(x-2)=x^{2}+(-5-2)x+(-5)\\times(-2)=x^{2}-7x+10$', six);
  step('sq', '乗法公式 (x±a)²', '乗法公式 展開 平方 2乗', 'sq', '乗法公式を使って，展開しましょう。',
    '$(x+a)^{2}=x^{2}+2ax+a^{2}$　　$(x-a)^{2}=x^{2}-2ax+a^{2}$\nまん中の項 $2ax$ をわすれない。$(x+a)^{2}$ は $x^{2}+a^{2}$ ではない。',
    '$(x+3)^{2}=x^{2}+2\\times 3\\times x+3^{2}=x^{2}+6x+9$\n$(x-5)^{2}=x^{2}-2\\times 5\\times x+5^{2}=x^{2}-10x+25$', six);
  step('dif', '乗法公式 (x+a)(x−a)', '乗法公式 展開 和と差の積', 'dif', '乗法公式を使って，展開しましょう。',
    '$(x+a)(x-a)=x^{2}-a^{2}$\n和と差の積は，$x$ の 2 乗から，$a$ の 2 乗をひいた形になる。',
    '$(x+4)(x-4)=x^{2}-4^{2}=x^{2}-16$\n$(x-7)(x+7)=x^{2}-7^{2}=x^{2}-49$', six);
  step('com', '共通因数でくくる', '因数分解 共通因数 くくる', 'com', '共通因数をくくり出して，因数分解しましょう。',
    '式を積の形に直すことを「因数分解」という。どの項にも入っている数や文字（共通因数）を，いちばん大きいものでくくり出す。',
    '$10x+15=5\\times 2x+5\\times 3=5(2x+3)$\n$x^{2}+4x=x\\times x+x\\times 4=x(x+4)$', six);
  step('fac', '因数分解（かけて ab，たして a+b）', '因数分解 和 積 かけて たして', 'fac', 'かけて，たして，因数分解しましょう。',
    '$x^{2}+(a+b)x+ab=(x+a)(x+b)$\nかけて $ab$，たして $a+b$ になる 2 数 $a$，$b$ をさがす。$(x+a)(x+b)$ と $(x+b)(x+a)$ はどちらも正解。',
    '$x^{2}+7x+12$：かけて $12$ になる組と，たした数を書く。\n$1,\\ 12\\to 13$　$2,\\ 6\\to 8$　$3,\\ 4\\to 7$　たして $7$ は $3,\\ 4$ だから $(x+3)(x+4)$\n$x^{2}-8x+12$：かけて $12$，たして $-8$ だから，どちらも負の数。$-2,\\ -6$ で $(x-2)(x-6)$', six);
  step('sqf', '因数分解（平方の公式）', '因数分解 平方 2乗 公式', 'sqf', '平方の公式を使って，因数分解しましょう。',
    '$x^{2}+2ax+a^{2}=(x+a)^{2}$　　$x^{2}-2ax+a^{2}=(x-a)^{2}$\n数の項が $a^{2}$ で，$x$ の係数が $2a$（か $-2a$）のときに使える。',
    '$x^{2}+6x+9$：$9=3^{2}$，$6=2\\times 3$ だから $(x+3)^{2}$\n$x^{2}-10x+25$：$25=5^{2}$，$10=2\\times 5$ だから $(x-5)^{2}$', six);
  step('dsf', '因数分解（和と差の積）', '因数分解 和と差の積 公式', 'dsf', '和と差の積の公式を使って，因数分解しましょう。',
    '$x^{2}-a^{2}=(x+a)(x-a)$\n$x^{2}$ から，ある数の 2 乗をひいた形のときに使える。',
    '$x^{2}-16=x^{2}-4^{2}=(x+4)(x-4)$\n$x^{2}-49=x^{2}-7^{2}=(x+7)(x-7)$', ['f1', 'f2', 'p1', 'p2', 'p3', 'p4']);

  /* ================= しあげ（ステップと同じ問題づくりから 4 問，まぜて出す） ================= */
  const shiage = (id, name, picks, ban) => T({ id: `kiso3_tenkai_${id}`, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: 'しあげ　ここまでの問題をまぜて練習しましょう。', grid: 2, items: r.shuffle(uniq(picks(r), ban)) }; } });
  const pk = (r, a, ...ks) => r.pick(ks).map ? null : null;
  void pk;
  shiage('shiage1', 'しあげ①（単項式 × 多項式・多項式 ÷ 単項式）', (r) => {
    const a = MK.mul(r), b = MK.div(r); return [r.pick([a.p2, a.p3]), a.p4, r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; },
  [...MK.mul(rng(1)).ban, ...MK.div(rng(1)).ban]);
  shiage('shiage2', 'しあげ②（多項式の展開・(x+a)(x+b)）', (r) => {
    const a = MK.pp(r), b = MK.fm(r); return [r.pick([a.p2, a.p3]), a.p4, r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; },
  [...MK.pp(rng(1)).ban, ...MK.fm(rng(1)).ban]);
  shiage('shiage3', 'しあげ③（(x±a)²・(x+a)(x−a)）', (r) => {
    const a = MK.sq(r), b = MK.dif(r); return [a.p1, a.p3, r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; },
  [...MK.sq(rng(1)).ban, ...MK.dif(rng(1)).ban]);
  shiage('shiage4', 'しあげ④（共通因数・かけて ab，たして a+b）', (r) => {
    const a = MK.com(r), b = MK.fac(r); return [r.pick([a.p1, a.p2]), r.pick([a.p3, a.p4]), r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; },
  [...MK.com(rng(1)).ban, ...MK.fac(rng(1)).ban]);
  shiage('shiage5', 'しあげ⑤（平方の公式・和と差の積）', (r) => {
    const a = MK.sqf(r), b = MK.dsf(r); return [a.p1, a.p3, r.pick([b.p1, b.p2]), r.pick([b.p3, b.p4])]; },
  [...MK.sqf(rng(1)).ban, ...MK.dsf(rng(1)).ban]);
})();
