/* ================================================================
   x_kiso2_k2shiki.js — 基礎がため 中2：式の計算（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso2_shiki_shiage1〜5）でも同じものを使う。
   答えの書き方：係数 1 は書かない／文字はアルファベット順／項は文字の項 → 数の項の順。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'shiki';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 式の計算 ';
  const abs = Math.abs;
  const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
  const par = (n) => (n < 0 ? `(${n})` : String(n));

  /* 項（符号つき）：term(5,'x') → '+5x'，term(-1,'x') → '-x'，first=true なら先頭の + を省く。v='' は数の項 */
  const term = (c, v, first) => {
    if (c === 0) return '';
    const m = v ? (abs(c) === 1 ? v : abs(c) + v) : String(abs(c));
    return (c < 0 ? '-' : first ? '' : '+') + m;
  };
  /* [[係数, 文字], …] → 式（係数 0 の項ははぶく） */
  const pl = (list) => { let s = ''; list.forEach(([c, v]) => { if (c !== 0) s += term(c, v, s === ''); }); return s || '0'; };
  /* 係数の計算式：csum([5,-2,3]) → '5-2+3' */
  const csum = (cs) => cs.map((c, i) => (i === 0 ? String(c) : c < 0 ? `-${-c}` : `+${c}`)).join('');
  /* 係数つきの文字（括弧用）：cv(3,'a') → '3a'，cv(1,'a') → 'a' */
  const cv = (c, v) => (c === 1 ? '' : String(c)) + v;
  const pair = (r) => r.sample(['a', 'b', 'x', 'y', 'm', 'n'], 2).sort();
  const ALT = '（項の順はちがってもよい）';

  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る。ban：【例】と同じ問題の k */
  const uniq = (makers, ban) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k) && !(ban || []).includes(it.k))); });
    out.forEach((o) => { delete o.k; });
    return out;
  };

  const MK = {};

  /* ---- 項と次数 ---- */
  MK.terms = (r) => {
    const draw = (n, cubic) => {
      const [v, w] = pair(r);
      const pool = [{ s: v, d: 1 }, { s: w, d: 1 }, { s: `${v}^{2}`, d: 2 }, { s: `${v}${w}`, d: 2 }, { s: `${w}^{2}`, d: 2 }, { s: '', d: 0 }];
      let pick = r.sample(pool, n);
      if (cubic) pick = r.sample(r.sample(pool, n - 1).concat([{ s: `${v}^{2}${w}`, d: 3 }]), n);
      return pick.map((m) => ({ c: r.nz(-7, 7), s: m.s, d: m.d }));
    };
    const tx = (t) => term(t.c, t.s, true);
    const P = (ts) => pl(ts.map((t) => [t.c, t.s]));
    const sumForm = (ts) => ts.map((t, i) => (i === 0 || t.c > 0 ? tx(t) : `(${tx(t)})`)).join('+');
    const termsE = (ts) => `【考え方】項は，＋や−で区切られた 1 つ 1 つ。前の符号もふくめて書く。\n${P(ts) === sumForm(ts) ? '' : `$${P(ts)}=${sumForm(ts)}$ だから，`}項は $${ts.map(tx).join('$，$')}$`;
    const degE = (ts) => {
      const mx = Math.max(...ts.map((t) => t.d));
      return `【考え方】項の次数は，かけてある文字の個数（数だけの項は 0）。式の次数は，いちばん大きい項の次数。\n${ts.map((t) => `$${tx(t)}$ は ${t.d}`).join('，')}\nいちばん大きいのは ${mx} だから，${mx} 次式`;
    };
    const f1 = () => { const ts = draw(3);
      return { q: `$${P(ts)}$ の項は，$${tx(ts[0])}$，$\\anaw$，$\\anaw$。`, a: seq(tx(ts[1]), tx(ts[2])), e: termsE(ts), sp: 2, pts: 2, k: P(ts) }; };
    const f2 = () => { const ts = draw(3);
      const mx = Math.max(...ts.map((t) => t.d));
      return { q: `$${P(ts)}$ の各項の次数は，$${ts[0].d}$，$\\ana$，$\\ana$ だから，$\\ana$ 次式。`, a: seq(ts[1].d, ts[2].d, mx), e: degE(ts), sp: 2, pts: 2, k: P(ts) }; };
    const boxes = (n) => `$${Array(n).fill('\\anaw').join('，')}$`;
    const p1 = () => { const ts = draw(3);
      return { q: `$${P(ts)}$ の項をすべて答えなさい。\n答　${boxes(3)}`, a: ts.map((t) => `$${tx(t)}$`).join('，') + '（順不同）', e: termsE(ts), sp: 2, pts: 2, k: P(ts) }; };
    const p2 = () => { const ts = draw(4);
      return { q: `$${P(ts)}$ の項をすべて答えなさい。\n答　${boxes(4)}`, a: ts.map((t) => `$${tx(t)}$`).join('，') + '（順不同）', e: termsE(ts), sp: 2, pts: 2, k: P(ts) }; };
    const p3 = () => { const ts = draw(3); const mx = Math.max(...ts.map((t) => t.d));
      return { q: `$${P(ts)}$ は何次式ですか。`, a: `$${mx}$ 次式`, e: degE(ts), sp: 3, pts: 2, k: P(ts) }; };
    const p4 = () => { const ts = draw(4, true); const mx = Math.max(...ts.map((t) => t.d));
      return { q: `$${P(ts)}$ は何次式ですか。`, a: `$${mx}$ 次式`, e: degE(ts), sp: 3, pts: 2, k: P(ts) }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 同類項をまとめる ---- */
  MK.like = (r) => {
    const co = () => r.int(2, 6);
    const E = (v, w, cs, expr, res) => `【考え方】文字の部分が同じ項（同類項）どうしを，係数をたしたりひいたりしてまとめる。\n$${expr}=(${csum(cs[0])})${v}+(${csum(cs[1])})${w}=${res}$`;
    const f1 = () => { const [v, w] = pair(r); const p = co(), q = co(), s = co(), t = co();
      const expr = pl([[p, v], [q, w], [s, v], [t, w]]), res = pl([[p + s, v], [q + t, w]]);
      return { q: `$${expr}$\n$=(${p}+\\ana)${v}+(${q}+\\ana)${w}=\\anaw$`, a: seq(s, t, res),
        e: E(v, w, [[p, s], [q, t]], expr, res), sp: 3, pts: 2, k: expr }; };
    const f2 = () => { const [v, w] = pair(r); const s = co(), t = co(), p = s + r.int(1, 5), q = t + r.int(1, 5);
      const expr = pl([[p, v], [q, w], [-s, v], [-t, w]]), res = pl([[p - s, v], [q - t, w]]);
      return { q: `$${expr}$\n$=(${p}-\\ana)${v}+(${q}-\\ana)${w}=\\anaw$`, a: seq(s, t, res),
        e: E(v, w, [[p, -s], [q, -t]], expr, res), sp: 3, pts: 2, k: expr }; };
    const p1 = () => { const [v, w] = pair(r); const p = co(), q = co(), s = co(), t = co();
      const orders = [[[p, v], [q, w], [s, v], [t, w]], [[p, v], [s, v], [q, w], [t, w]], [[q, w], [p, v], [t, w], [s, v]]];
      const expr = pl(r.pick(orders)), res = pl([[p + s, v], [q + t, w]]);
      return { q: `$${expr}$`, a: `$${res}$${ALT}`, e: E(v, w, [[p, s], [q, t]], expr, res), sp: 3, pts: 2, k: expr }; };
    /* x^2 の項と x の項がまじる（同類項は，文字と次数が同じ項） */
    const p2 = () => { const [v] = pair(r); const v2 = `${v}^{2}`; const s = r.int(1, 4), p = s + r.int(1, 4), q = r.int(1, 5), t = r.int(1, 5);
      const expr = pl([[p, v2], [q, v], [-s, v2], [t, v]]), res = pl([[p - s, v2], [q + t, v]]);
      return { q: `$${expr}$`, a: `$${res}$${ALT}`,
        e: `【考え方】文字の部分が同じ項（$${v2}$ どうし，$${v}$ どうし）をまとめる。$${v2}$ と $${v}$ はちがう項。係数が 1 のときは 1 を書かない。\n$${expr}=(${csum([p, -s])})${v2}+(${csum([q, t])})${v}=${res}$`, sp: 3, pts: 2, k: expr }; };
    /* 文字の項と数の項（ax + b − cx + d） */
    const p3 = () => { const [v] = pair(r); const s = r.int(1, 5), p = s + r.int(1, 5), q = r.int(1, 8), t = r.int(1, 8);
      const expr = pl([[p, v], [q, ''], [-s, v], [t, '']]), res = pl([[p - s, v], [q + t, '']]);
      return { q: `$${expr}$`, a: `$${res}$（数の項が先でもよい）`,
        e: `【考え方】文字の項どうし，数の項どうしを，それぞれまとめる。\n$${expr}=(${csum([p, -s])})${v}+(${csum([q, t])})=${res}$`, sp: 3, pts: 2, k: expr }; };
    /* 係数が負になる項をふくむ */
    const p4 = () => { const [v, w] = pair(r); const s = co(), p = s + r.int(1, 5), q = co(), t = tryUntil(() => co(), (z) => z !== q);
      const expr = pl([[p, v], [-q, w], [-s, v], [t, w]]), res = pl([[p - s, v], [t - q, w]]);
      return { q: `$${expr}$`, a: `$${res}$${ALT}`, e: E(v, w, [[p, -s], [-q, t]], expr, res), sp: 3, pts: 2, k: expr }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 多項式の加法・減法（ax + by の形） ---- */
  MK.addsub = (r) => {
    const c = () => r.int(1, 6), c2 = () => r.int(2, 6);
    const lin = (v, w, a, b) => pl([[a, v], [b, w]]);
    /* 結果の係数が 0 にならない組をつくる */
    const mk = (minus, fa, fb) => {
      const [v, w] = pair(r);
      const g = tryUntil(() => ({ a1: fa.a1(), a2: fa.a2(), b1: fb.b1(), b2: fb.b2() }),
        (z) => (minus ? z.a1 - z.b1 > 0 : z.a1 + z.b1 !== 0) && (minus ? z.a2 - z.b2 : z.a2 + z.b2) !== 0);
      return { v, w, ...g };
    };
    const ex = (g, minus) => {
      const A = lin(g.v, g.w, g.a1, g.a2), B = lin(g.v, g.w, g.b1, g.b2);
      const sg = minus ? -1 : 1;
      const open = pl([[g.a1, g.v], [g.a2, g.w], [sg * g.b1, g.v], [sg * g.b2, g.w]]);
      const A1 = g.a1 + sg * g.b1, A2 = g.a2 + sg * g.b2;
      return { A, B, open, res: lin(g.v, g.w, A1, A2),
        coef: `$${g.v}$ の項：$${csum([g.a1, sg * g.b1])}=${A1}$，$${g.w}$ の項：$${csum([g.a2, sg * g.b2])}=${A2}$` };
    };
    const eAdd = (g) => { const x = ex(g, false);
      return `【考え方】＋( ) のかっこは，そのままはずす。はずしたら同類項をまとめる。\n$(${x.A})+(${x.B})=${x.open}$\n${x.coef}\nよって $${x.res}$`; };
    const eSub = (g) => { const x = ex(g, true);
      return `【考え方】−( ) のかっこは，中の項の符号をすべて変えてはずす。はずしたら同類項をまとめる。\n$(${x.A})-(${x.B})=${x.open}$\n${x.coef}\nよって $${x.res}$`; };
    const key = (g, op) => `(${lin(g.v, g.w, g.a1, g.a2)})${op}(${lin(g.v, g.w, g.b1, g.b2)})`;
    const gen = (minus, fa, fb, kind) => () => {
      const g = mk(minus, fa, fb), x = ex(g, minus);
      const o = minus ? '-' : '+';
      const base = { a: `$${x.res}$${kind === 'p' ? ALT : ''}`, e: minus ? eSub(g) : eAdd(g), pts: 2, k: key(g, o) };
      if (kind === 'p') return { ...base, q: `$(${x.A})${o}(${x.B})$`, sp: 8 };
      /* 減法の穴うめ②：かっこをはずしたあとの，符号つきの項を箱に書く */
      if (minus && kind === 'f2') return { ...base, q: `$(${x.A})-(${x.B})$\n$=${pl([[g.a1, g.v], [g.a2, g.w]])}\\ \\anaw\\ \\anaw=\\anaw$`,
        a: seq(term(-g.b1, g.v), term(-g.b2, g.w), x.res), sp: 3 };
      const second = (kind === 'f1')
        ? `\\ana ${g.v}${minus ? '-' : '+'}\\ana ${g.w}`
        : `\\ana ${g.v}${minus ? '+' : '-'}\\ana ${g.w}`; /* f2：2 つめの式の b2 が負 */
      return { ...base, q: `$(${x.A})${o}(${x.B})$\n$=${pl([[g.a1, g.v], [g.a2, g.w]])}${minus ? '-' : '+'}${second}=\\anaw$`,
        a: seq(kind === 'f1' ? g.b1 : g.b1, kind === 'f1' ? g.b2 : abs(g.b2), x.res), sp: 3 };
    };
    /* 係数の組：fa=1 つめの式，fb=2 つめの式 */
    const posA = { a1: () => r.int(3, 7), a2: () => r.int(2, 7) }, posB2 = { b1: c2, b2: c2 };
    const A_all = { a1: () => r.int(2, 8), a2: () => r.int(2, 8) };
    const B_pos = { b1: c, b2: c };
    const B_neg = { b1: c, b2: () => -c() };
    const A_neg = { a1: () => r.int(2, 8), a2: () => -r.int(1, 6) };
    return {
      /* 加法：穴うめ（2 つめの式の係数はどちらも 2 以上），練習（正の式 → 負の項をふくむ式） */
      add: { f1: gen(false, A_all, posB2, 'f1'), f2: gen(false, A_all, { b1: c2, b2: () => -c2() }, 'f2'),
        p1: gen(false, A_all, B_pos, 'p'), p2: gen(false, A_all, B_pos, 'p'), p3: gen(false, A_all, B_neg, 'p'), p4: gen(false, A_neg, B_neg, 'p') },
      /* 減法：1 つめの式の係数は 2 つめより大きくなるようにする（a の係数が正） */
      sub: { f1: gen(true, { a1: () => r.int(5, 9), a2: () => r.int(5, 9) }, posB2, 'f1'),
        f2: gen(true, { a1: () => r.int(5, 9), a2: () => r.int(2, 6) }, { b1: c2, b2: () => -c2() }, 'f2'),
        p1: gen(true, { a1: () => r.int(5, 9), a2: () => r.int(2, 9) }, B_pos, 'p'), p2: gen(true, { a1: () => r.int(5, 9), a2: () => r.int(2, 9) }, B_pos, 'p'),
        p3: gen(true, { a1: () => r.int(5, 9), a2: () => r.int(2, 9) }, B_neg, 'p'),
        /* かっこの中が負の項ではじまる：(…)−(−2a−3b) */
        p4: gen(true, { a1: () => r.int(2, 9), a2: () => -r.int(1, 6) }, { b1: () => -c(), b2: () => r.pick([-1, 1]) * c() }, 'p') },
      posA,
    };
  };

  /* ---- 数 × 多項式 ---- */
  MK.nummul = (r) => {
    const say = 'かっこの外の数を，かっこの中のすべての項にかける。';
    const draw = (negN, minus) => { const [v, w] = pair(r); const n = r.int(2, 6), c = r.int(1, 5), d = r.int(1, 6); return { v, w, n, c, d, negN, minus }; };
    const inner = (g) => `${cv(g.c, g.v)}${g.minus ? '-' : '+'}${cv(g.d, g.w)}`;
    const outer = (g) => (g.negN ? `-${g.n}` : String(g.n));
    const q0 = (g) => `${outer(g)}(${inner(g)})`;
    const res = (g) => { const s = g.negN ? -g.n : g.n; return pl([[s * g.c, g.v], [s * (g.minus ? -g.d : g.d), g.w]]); };
    const mid = (g) => { const N = g.negN ? `(-${g.n})` : String(g.n);
      return g.negN && g.minus ? `${N}\\times ${cv(g.c, g.v)}+${N}\\times (-${cv(g.d, g.w)})`
        : `${N}\\times ${cv(g.c, g.v)}${g.minus ? '-' : '+'}${N}\\times ${cv(g.d, g.w)}`; };
    const e = (g) => `【考え方】${say}${g.negN ? '負の数をかけるときは，符号に気をつける。' : ''}\n$${q0(g)}=${mid(g)}=${res(g)}$`;
    /* 穴うめ：negN なら，マイナスの数をかける（箱は結果だけ。2 つめの箱は＋のあとで，正の数になる） */
    const fill = (minus, negN) => () => { const g = draw(!!negN, minus);
      return { q: `$${q0(g)}=${mid(g)}=\\ana ${g.v}${minus && !negN ? '-' : '+'}\\ana ${g.w}$`, a: seq((negN ? -g.n : g.n) * g.c, g.n * g.d), e: e(g), sp: 2, pts: 2, k: q0(g) }; };
    const prac = (negN, minus) => () => { const g = draw(negN, minus);
      return { q: `$${q0(g)}$`, a: `$${res(g)}$${ALT}`, e: e(g), sp: 3, pts: 2, k: q0(g) }; };
    return { f: fill, p: prac };
  };

  /* ---- 分数の形の式の加減（分母 d と 2d） ---- */
  MK.frac = (r) => {
    const draw = (minus, negB) => {
      const [v, w] = pair(r);
      return tryUntil(() => {
        const d = r.pick([2, 3]), c1 = r.int(1, 4), c2 = r.int(1, 4), e1 = r.int(1, 4), e2 = r.int(1, 4);
        const sg = minus ? -1 : 1, b2 = negB ? -e2 : e2;
        const A = 2 * c1 + sg * e1, B = 2 * c2 + sg * b2;
        return { v, w, d, c1, c2, e1, e2: b2, minus, A, B };
      }, (g) => !(g.c1 === g.e1 && g.c2 === g.e2) && g.A > 0 &&g.B !== 0 && gcd(gcd(g.A, g.B), 2 * g.d) === 1
        && gcd(gcd(g.c1, g.c2), g.d) === 1 && gcd(gcd(g.e1, g.e2), 2 * g.d) === 1);
    };
    const N1 = (g) => pl([[g.c1, g.v], [g.c2, g.w]]);
    const N2 = (g) => pl([[g.e1, g.v], [g.e2, g.w]]);
    const q0 = (g) => `\\frac{${N1(g)}}{${g.d}}${g.minus ? '-' : '+'}\\frac{${N2(g)}}{${2 * g.d}}`;
    const D = (g) => 2 * g.d;
    const res = (g) => `\\frac{${pl([[g.A, g.v], [g.B, g.w]])}}{${D(g)}}`;
    const e = (g) => { const sg = g.minus ? -1 : 1;
      const open = pl([[2 * g.c1, g.v], [2 * g.c2, g.w], [sg * g.e1, g.v], [sg * g.e2, g.w]]);
      return `【考え方】分母を ${D(g)} にそろえる（通分）。分子は ( ) をつけて 1 つにまとめ，同類項をまとめる。${g.minus ? '\n−( ) は符号を変えてはずす。' : ''}\n$${q0(g)}=\\frac{2(${N1(g)})${g.minus ? '-' : '+'}(${N2(g)})}{${D(g)}}$\n$=\\frac{${open}}{${D(g)}}=${res(g)}$`; };
    const fill = (minus) => () => { const g = draw(minus, false);
      return { q: `$${q0(g)}$\n$=\\frac{\\ana(${N1(g)})${minus ? '-' : '+'}(${N2(g)})}{${D(g)}}=\\frac{\\anaw}{${D(g)}}$`,
        a: seq(2, pl([[g.A, g.v], [g.B, g.w]])), e: e(g), sp: 10, pts: 2, k: q0(g) }; };
    const prac = (minus, negB) => () => { const g = draw(minus, negB);
      return { q: `$${q0(g)}$`, a: `$${res(g)}$（分子の項の順はちがってもよい）`, e: e(g), sp: 11, pts: 2, k: q0(g) }; };
    return { f: fill, p: prac };
  };

  /* ---- 単項式の乗法 ---- */
  MK.mulm = (r) => {
    const co = () => r.int(2, 6);
    const e = (c1, c2, ltr) => `【考え方】係数どうし，文字どうしをかける。\n係数：$${par(c1)}\\times ${par(c2)}=${c1 * c2}$　　文字：$${ltr.q}$`;
    const f1 = () => { const [v, w] = pair(r), a = co(), b = co();
      return { q: `$${a}${v}\\times ${b}${w}=(${a}\\times\\ana)\\times(${v}\\times ${w})=\\ana ${v}${w}$`, a: seq(b, a * b),
        e: `【考え方】係数どうし，文字どうしをかける。\n$${a}${v}\\times ${b}${w}=(${a}\\times ${b})\\times(${v}\\times ${w})=${a * b}${v}${w}$`, sp: 2, pts: 2, k: `${a}${v}x${b}${w}` }; };
    /* 穴うめ②：マイナスの数をかける（符号を先に決める） */
    const f2 = () => { const [v] = pair(r), a = co(), b = co();
      return { q: `$${a}${v}\\times(-${b}${v})=(${a}\\times\\ana)\\times(${v}\\times ${v})=\\ana ${v}^{2}$`, a: seq(-b, -a * b),
        e: `【考え方】係数どうし，文字どうしをかける。符号は，係数のかけ算で先に決める。\n$${a}${v}\\times(-${b}${v})=(${a}\\times(-${b}))\\times(${v}\\times ${v})=-${a * b}${v}^{2}$`, sp: 2, pts: 2, k: `${a}${v}x(-${b}${v})` }; };
    const p1 = () => { const [v, w] = pair(r), a = co(), b = co();
      return { q: `$${a}${v}\\times ${b}${w}$`, a: `$${a * b}${v}${w}$`,
        e: `【考え方】係数どうし，文字どうしをかける。\n$${a}${v}\\times ${b}${w}=(${a}\\times ${b})\\times(${v}\\times ${w})=${a * b}${v}${w}$`, sp: 3, pts: 2, k: [`${a}${v}`, `${b}${w}`].sort().join('x') }; };
    const p2 = () => { const [v] = pair(r), a = co(), b = co();
      return { q: `$${a}${v}\\times ${b}${v}$`, a: `$${a * b}${v}^{2}$`,
        e: `【考え方】係数どうし，文字どうしをかける。同じ文字を 2 つかけると 2 乗になる。\n$${a}${v}\\times ${b}${v}=(${a}\\times ${b})\\times(${v}\\times ${v})=${a * b}${v}^{2}$`, sp: 3, pts: 2, k: [`${a}${v}`, `${b}${v}`].sort().join('x') }; };
    const p3 = () => { const [v, w] = pair(r), a = co(), b = co();
      return { q: `$(-${a}${v})\\times ${b}${w}$`, a: `$-${a * b}${v}${w}$`,
        e: `【考え方】係数どうし，文字どうしをかける。符号は，係数のかけ算で決まる。\n$(-${a}${v})\\times ${b}${w}=(-${a})\\times ${b}\\times(${v}\\times ${w})=-${a * b}${v}${w}$`, sp: 3, pts: 2, k: `(-${a}${v})x${b}${w}` }; };
    const p4 = () => { const [v] = pair(r), a = co(), b = co();
      return { q: `$${a}${v}\\times(-${b}${v})$`, a: `$-${a * b}${v}^{2}$`,
        e: `【考え方】係数どうし，文字どうしをかける。符号は，係数のかけ算で決まる。\n$${a}${v}\\times(-${b}${v})=${a}\\times(-${b})\\times(${v}\\times ${v})=-${a * b}${v}^{2}$`, sp: 3, pts: 2, k: `${a}${v}x(-${b}${v})` }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 単項式の除法（÷ はかける逆数 → 約分） ---- */
  MK.divm = (r) => {
    const kd = () => ({ k: r.int(2, 6), d: r.int(2, 5) });
    const E = (dividend, divisor, ans) => `【考え方】÷ は，わる式の逆数をかけることと同じ。分数の形にして，係数と文字をそれぞれ約分する。\n$${dividend}\\div ${divisor}=${dividend}\\times\\frac{1}{${divisor}}=\\frac{${dividend}}{${divisor}}=${ans}$`;
    const f1 = () => { const [v, w] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}${w}`, B = `${k}${v}`;
      return { q: `$${A}\\div ${B}=${A}\\times\\frac{1}{${B}}=\\frac{${A}}{${B}}=\\ana ${w}$`, a: seq(d), e: E(A, B, `${d}${w}`), sp: 2, pts: 2, k: `${A}/${B}` }; };
    const f2 = () => { const [v] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}^{2}`, B = `${k}${v}`;
      return { q: `$${A}\\div ${B}=${A}\\times\\frac{1}{${B}}=\\frac{${A}}{${B}}=\\ana ${v}$`, a: seq(d), e: E(A, B, `${d}${v}`), sp: 2, pts: 2, k: `${A}/${B}` }; };
    const p1 = () => { const [v, w] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}${w}`, B = `${k}${v}`;
      return { q: `$${A}\\div ${B}$`, a: `$${d}${w}$`, e: E(A, B, `${d}${w}`), sp: 3, pts: 2, k: `${A}/${B}` }; };
    const p2 = () => { const [v] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}^{2}`, B = `${k}${v}`;
      return { q: `$${A}\\div ${B}$`, a: `$${d}${v}$`, e: E(A, B, `${d}${v}`), sp: 3, pts: 2, k: `${A}/${B}` }; };
    /* わる式が，もう一方の文字 */
    const p3 = () => { const [v, w] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}${w}`, B = `${k}${w}`;
      return { q: `$${A}\\div ${B}$`, a: `$${d}${v}$`, e: E(A, B, `${d}${v}`), sp: 3, pts: 2, k: `${A}/${B}` }; };
    const p4 = () => { const [v, w] = pair(r), { k, d } = kd();
      const A = `${k * d}${v}^{2}${w}`, B = `${k}${v}`;
      return { q: `$${A}\\div ${B}$`, a: `$${d}${v}${w}$`, e: E(A, B, `${d}${v}${w}`), sp: 3, pts: 2, k: `${A}/${B}` }; };
    return { f1, f2, p1, p2, p3, p4 };
  };

  /* ---- 式の値（2 つの文字） ---- */
  MK.val = (r) => {
    const say = (v, a, w, b) => `$${v}$ に $${a}$，$${w}$ に $${b}$ を代入する。`;
    const mk = (cond) => { const [v, w] = pair(r);
      return tryUntil(() => ({ v, w, c1: r.int(1, 5), c2: r.int(1, 5), a: r.int(1, 5), b: r.int(1, 5) }), cond); };
    const expr = (g, minus) => `${cv(g.c1, g.v)}${minus ? '-' : '+'}${cv(g.c2, g.w)}`;
    const calc = (g, minus, b) => {
      const t1 = g.c1 * g.a, t2 = g.c2 * b;
      const val = minus ? t1 - t2 : t1 + t2;
      const mulT = (c, n) => (c === 1 ? par(n) : `${c}\\times ${par(n)}`);
      const mid = `${mulT(g.c1, g.a)}${minus ? '-' : '+'}${mulT(g.c2, b)}`;
      const lastTerm = minus ? (t2 < 0 ? `${t1}+${-t2}` : `${t1}-${t2}`) : (t2 < 0 ? `${t1}+(${t2})` : `${t1}+${t2}`);
      const parts = [expr(g, minus), mid, lastTerm, String(val)].filter((s, i, arr) => i === 0 || s !== arr[i - 1]);
      return { val, line: parts.join('=') };
    };
    const E = (g, minus, b, neg) => { const c = calc(g, minus, b);
      return `【考え方】${say(g.v, g.a, g.w, b)}${neg ? '負の数を代入するときは，かっこをつける。' : (g.c1 > 1 || g.c2 > 1 ? 'かけ算を先に計算する。' : '')}\n$${c.line}$`; };
    const fill = (minus) => () => {
      const g = mk((z) => z.c1 * z.a > z.c2 * z.b + 1 && z.c1 >= 2 && z.c2 >= 2);
      const val = calc(g, minus, g.b).val;
      return { q: `$${g.v}=${g.a}$，$${g.w}=${g.b}$ のとき，$${expr(g, minus)}=${g.c1}\\times\\ana${minus ? '-' : '+'}${g.c2}\\times\\ana=\\ana$`,
        a: seq(g.a, g.b, val), e: E(g, minus, g.b, false), sp: 4, pts: 2, k: `${g.v}${g.a}${g.w}${g.b}${expr(g, minus)}` }; };
    const prac = (minus, negB) => () => {
      const g = mk((z) => (negB ? z.c1 * z.a + (minus ? 1 : -1) * z.c2 * z.b > 0 : (minus ? z.c1 * z.a > z.c2 * z.b : true)));
      const b = negB ? -g.b : g.b;
      return { q: `$${g.v}=${g.a}$，$${g.w}=${b}$ のとき，$${expr(g, minus)}$ の値`, a: `$${calc(g, minus, b).val}$`, e: E(g, minus, b, negB), sp: 5, pts: 2, k: `${g.v}${g.a}${g.w}${b}${expr(g, minus)}` }; };
    return { f: fill, p: prac };
  };

  /* ---- 等式の変形（1：移項する，2：両辺を係数でわる） ---- */
  MK.eq = (r) => {
    const eA = (q, ans, mv, c) => `【考え方】$${mv}$ だけを左辺に残すので，$${c}$ を移項する（符号を変えて右辺へ）。\n$${q}$\n$${ans}$`;
    /* ax + y = c → y = c − ax（［y］），x + ay = c → x = c − ay（［x］） */
    const A = (swap) => { const a = r.int(2, 6), c = r.int(a + 3, 20);
      const x = swap ? 'y' : 'x', y = swap ? 'x' : 'y';
      return { a, c, x, y, qe: `${a}${x}+${y}=${c}`, ans: `${y}=${c}-${a}${x}` }; };
    const B = (swap) => { const a = r.int(2, 6), k = r.int(2, 5);
      const x = swap ? 'x' : 'y', y = swap ? 'y' : 'x';  /* a x = b y 型：x について解く／y について解く */
      return { a, k, x, y, qe: `${a}${x}=${a * k}${y}`, ans: `${x}=${k}${y}` }; };
    const eAfull = (g) => `【考え方】$${g.y}$ だけを左辺に残すので，$${g.a}${g.x}$ を移項する（符号を変えて右辺へ）。\n$${g.qe}$\n$${g.ans}$（$${g.y}=-${g.a}${g.x}+${g.c}$ でもよい）`;
    const eBfull = (g) => `【考え方】両辺を $${g.x}$ の係数 ${g.a} でわる。\n$${g.qe}$\n$${g.x}=\\frac{${g.a * g.k}${g.y}}{${g.a}}=${g.k}${g.y}$`;
    const fA = () => { const g = A(false);
      return { q: `$${g.qe}$　［$${g.y}$］\n移項して，$${g.y}=${g.c}-\\anaw$`, a: seq(`${g.a}${g.x}`), e: eAfull(g), sp: 5, pts: 2, k: g.qe }; };
    const fB = () => { const g = B(false);
      return { q: `$${g.qe}$　［$${g.x}$］\n両辺を $\\ana$ でわって，$${g.x}=\\frac{${g.a * g.k}${g.y}}{${g.a}}=\\ana ${g.y}$`, a: seq(g.a, g.k), e: eBfull(g), sp: 5, pts: 2, k: g.qe }; };
    const pA = (swap) => () => { const g = A(swap);
      return { q: `$${g.qe}$　［$${g.y}$］`, a: `$${g.ans}$（$${g.y}=-${g.a}${g.x}+${g.c}$ でもよい）`, e: eAfull(g), sp: 5, pts: 2, k: g.qe }; };
    const pB = (swap) => () => { const g = B(swap);
      return { q: `$${g.qe}$　［$${g.x}$］`, a: `$${g.ans}$`, e: eBfull(g), sp: 5, pts: 2, k: g.qe }; };
    void eA;
    return { fA, fB, pA, pB };
  };

  /* ================= ステップ ================= */
  T({ id: 'kiso2_shiki_terms', unit: U, sub: SUB, level: 1, kind: 'block', name: '多項式の項と次数', kw: KW + '単項式 多項式 項 次数',
    gen(r) {
      const m = MK.terms(r);
      return {
        instr: head('多項式の項と次数を答えましょう。', '項は，＋や−で区切られた 1 つ 1 つ（前の符号もふくむ）。項の次数は，かけてある文字の個数。\n式の次数は，次数がいちばん大きい項の次数。', '$3a^{2}b-2a+5$ の項は $3a^{2}b$，$-2a$，$5$。次数は $3$，$1$，$0$ だから，3 次式'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['3a^{2}b-2a+5']),
      };
    } });

  T({ id: 'kiso2_shiki_like', unit: U, sub: SUB, level: 1, kind: 'block', name: '同類項をまとめる（2 つの文字）', kw: KW + '同類項 係数 まとめる',
    gen(r) {
      const m = MK.like(r);
      return {
        instr: head('同類項をまとめて，式を簡単にしましょう。', '文字の部分が同じ項（同類項）は，係数どうしをたしたりひいたりして，1 つの項にまとめる。', '$5a+3b+2a-b=(5+2)a+(3-1)b=7a+2b$　　$4a+2-a+5=3a+7$\n$3x^{2}+2x-x^{2}+4x=(3-1)x^{2}+(2+4)x=2x^{2}+6x$　（$x^{2}$ と $x$ はちがう項）\n$4b-3b=(4-3)b=b$　（係数が 1 のときは，$1b$ ではなく $b$ と書く）'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['5a+3b+2a-b', '4a+2-a+5', '3x^{2}+2x-x^{2}+4x']),
      };
    } });

  T({ id: 'kiso2_shiki_add', unit: U, sub: SUB, level: 1, kind: 'block', name: '多項式の加法', kw: KW + '多項式 加法 かっこ たし算',
    gen(r) {
      const m = MK.addsub(r).add;
      return {
        instr: head('かっこをはずして，多項式のたし算をしましょう。', '＋( ) は，そのままかっこをはずす。はずしたら，同類項をまとめる。', '$(2a+3b)+(4a-b)=2a+3b+4a-b=6a+2b$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['(2a+3b)+(4a-b)']),
      };
    } });

  T({ id: 'kiso2_shiki_sub', unit: U, sub: SUB, level: 1, kind: 'block', name: '多項式の減法', kw: KW + '多項式 減法 かっこ ひき算',
    gen(r) {
      const m = MK.addsub(r).sub;
      return {
        instr: head('かっこをはずして，多項式のひき算をしましょう。', '−( ) は，かっこの中の項の符号をすべて変えてはずす。はずしたら，同類項をまとめる。', '$(4a+3b)-(a-2b)=4a+3b-a+2b=3a+5b$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['(4a+3b)-(a-2b)']),
      };
    } });

  T({ id: 'kiso2_shiki_nummul', unit: U, sub: SUB, level: 1, kind: 'block', name: '数 × 多項式', kw: KW + '分配法則 かっこ 多項式 乗法',
    gen(r) {
      const m = MK.nummul(r);
      return {
        instr: head('かっこをはずして，式を簡単にしましょう。', 'かっこの外の数を，かっこの中のすべての項にかける。', '$2(3a-4b)=2\\times 3a-2\\times 4b=6a-8b$\n$-2(3a-b)=(-2)\\times 3a+(-2)\\times(-b)=-6a+2b$'),
        grid: 2, items: uniq([m.f(false, false), m.f(true, true), m.p(false, false), m.p(false, true), m.p(true, false), m.p(true, true)], ['2(3a-4b)', '-2(3a-b)']),
      };
    } });

  T({ id: 'kiso2_shiki_frac', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数の形の式の加減（通分）', kw: KW + '分数 通分 多項式 加法 減法',
    gen(r) {
      const m = MK.frac(r);
      return {
        instr: head('通分して，1 つの分数の形にまとめましょう。', '分母をそろえる（通分）。分子に ( ) をつけて，たしひきしてから同類項をまとめる。', '$\\frac{a+b}{2}+\\frac{a-b}{4}=\\frac{2(a+b)+(a-b)}{4}=\\frac{3a+b}{4}$\n$\\frac{a+b}{2}-\\frac{a-b}{4}=\\frac{2(a+b)-(a-b)}{4}=\\frac{a+3b}{4}$'),
        grid: 2, items: uniq([m.f(false), m.f(true), m.p(false, false), m.p(true, false), m.p(false, true), m.p(true, true)], []),
      };
    } });

  T({ id: 'kiso2_shiki_mulm', unit: U, sub: SUB, level: 1, kind: 'block', name: '単項式の乗法', kw: KW + '単項式 乗法 かけ算 係数',
    gen(r) {
      const m = MK.mulm(r);
      return {
        instr: head('単項式どうしのかけ算をしましょう。', '係数どうし，文字どうしをかける。同じ文字を 2 つかけると 2 乗になる。\n符号を先に決める。', '$3a\\times 4b=(3\\times 4)\\times(a\\times b)=12ab$\n$2x\\times(-5x)=2\\times(-5)\\times(x\\times x)=-10x^{2}$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['2xx(-5x)']),
      };
    } });

  T({ id: 'kiso2_shiki_divm', unit: U, sub: SUB, level: 1, kind: 'block', name: '単項式の除法', kw: KW + '単項式 除法 わり算 約分 逆数',
    gen(r) {
      const m = MK.divm(r);
      return {
        instr: head('単項式どうしのわり算をしましょう。', '÷ は，わる式の逆数をかけることと同じ。分数の形にして，係数と文字をそれぞれ約分する。', '$8ab\\div 2a=8ab\\times\\frac{1}{2a}=\\frac{8ab}{2a}=4b$\n$6x^{2}\\div 3x=\\frac{6\\times x\\times x}{3\\times x}=2x$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p1, m.p2, m.p3, m.p4], ['8ab/2a', '6x^{2}/3x']),
      };
    } });

  T({ id: 'kiso2_shiki_val', unit: U, sub: SUB, level: 1, kind: 'block', name: '式の値（2 つの文字）', kw: KW + '式の値 代入',
    gen(r) {
      const m = MK.val(r);
      return {
        instr: head('式の値を求めましょう。', '文字に数を代入して（おきかえて）計算する。負の数は，かっこをつけて代入する。', '$a=2$，$b=-3$ のとき，$3a-2b=3\\times 2-2\\times(-3)=6+6=12$'),
        grid: 2, items: uniq([m.f(false), m.f(true), m.p(false, false), m.p(true, false), m.p(false, true), m.p(true, true)], ['a2b-33a-2b']),
      };
    } });

  T({ id: 'kiso2_shiki_eq', unit: U, sub: SUB, level: 1, kind: 'block', name: '等式の変形（〜について解く）', kw: KW + '等式 変形 移項 解く',
    gen(r) {
      const m = MK.eq(r);
      return {
        instr: head('等式を，［　］の中の文字について解きましょう。', '「$y$ について解く」とは，「$y=\\cdots$」の形に直すこと。移項して，係数でわる。', '$3x+y=7$　［$y$］ → $y=7-3x$　　$3y=12x$　［$y$］ → $y=4x$'),
        grid: 2, items: uniq([m.fA, m.fB, m.pA(false), m.pA(false), m.pB(false), m.pB(false)], ['3x+y=7', '3y=12x']),
      };
    } });

  /* ================= しあげ（ステップと同じ問題づくりから 4 問，まぜて出す） ================= */
  const shiage = (id, name, title, picks, ban) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: title, grid: 2, items: uniq(picks(r), ban) }; } });
  const mix = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  shiage('kiso2_shiki_shiage1', 'しあげ①（項と次数・同類項）', mix, (r) => {
    const a = MK.terms(r), b = MK.like(r); return [r.pick([a.p2, a.p4]), r.pick([b.p2, b.p4])]; }, ['3a^{2}b-2a+5', '5a+3b+2a-b', '3x^{2}+2x-x^{2}+4x']);
  shiage('kiso2_shiki_shiage2', 'しあげ②（多項式の加法・減法）', mix, (r) => {
    const m = MK.addsub(r); return [r.pick([m.add.p1, m.add.p3]), r.pick([m.sub.p1, m.sub.p3])]; }, ['(2a+3b)+(4a-b)', '(4a+3b)-(a-2b)']);
  shiage('kiso2_shiki_shiage4', 'しあげ④（単項式の乗法・除法）', mix, (r) => {
    const a = MK.mulm(r), b = MK.divm(r); return [r.pick([a.p1, a.p3, a.p4]), r.pick([b.p1, b.p3, b.p4])]; }, ['2xx(-5x)', '8ab/2a']);
})();
