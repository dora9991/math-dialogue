/* ================================================================
   x_kiso2_k2renri.js — 基礎がため 中2：連立方程式（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ステップ：①解の確かめ ②加減法（たす）③加減法（ひく）④一方を何倍か ⑤両方を何倍か
            ⑥代入法（y＝kx）⑦代入法（y＝kx＋m）⑧かっこのある式 ⑨分数のある式 ⑩文章題（式をつくる）
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'renri';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 連立方程式 ';
  const abs = Math.abs;
  const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
  const lcm = (a, b) => abs(a * b) / gcd(a, b);
  const pc = (v) => (v < 0 ? `(${v})` : String(v));            /* 負の数にはかっこをつける */
  const tm = (k, v) => (k === 1 ? v : k === -1 ? '-' + v : k + v);   /* 係数つきの項（1 は省く） */
  const sg = (v) => (v < 0 ? '-' : '+');
  const lin = (a, b) => tm(a, 'x') + (b === 0 ? '' : sg(b) + (abs(b) === 1 ? '' : abs(b)) + 'y');
  const eqS = (e) => `${lin(e[0], e[1])}=${e[2]}`;
  const sysS = (e1, e2) => `\\sys{${eqS(e1)}}{${eqS(e2)}}`;
  const ansXY = (x, y) => `$x=${x}$，$y=${y}$`;
  const pos = (i) => (i === 0 ? '上' : '下');

  /* 同じ問題を 2 度出さない：gen を引きなおして，これまでのものと key がちがうものだけ採用 */
  const mkDraw = (exKeys) => {
    const used = new Set(exKeys);
    return (gen, ok) => { const z = tryUntil(gen, (w) => !used.has(w.key) && (!ok || ok(w))); used.add(z.key); return z; };
  };

  /* ================= 加減法の計画（どの文字を消し，何倍して，たすかひくか） ================= */
  /* e1，e2：[x の係数，y の係数，右辺]。v：消す文字。e1 の v の係数は正 */
  const planFrom = (e1, e2, v) => {
    const iv = v === 'x' ? 0 : 1, io = 1 - iv, ov = v === 'x' ? 'y' : 'x';
    const p1 = e1[iv], p2 = e2[iv];
    chkOk(p1 > 0 && p2 !== 0, '消す文字の係数');
    const L = lcm(p1, p2), m1 = L / p1, m2 = L / abs(p2);
    const E1 = e1.map((t) => t * m1), E2 = e2.map((t) => t * m2);
    let op, K, R;
    if (E1[iv] === -E2[iv]) { op = 'add'; K = E1[io] + E2[io]; R = E1[2] + E2[2]; }
    else {
      chkOk(E1[iv] === E2[iv], '係数がそろっていない');
      const d = E1[io] - E2[io];
      if (d > 0) { op = 'sub12'; K = d; R = E1[2] - E2[2]; } else { op = 'sub21'; K = -d; R = E2[2] - E1[2]; }
    }
    chkOk(K > 0 && R % K === 0, '消したあとの式');
    const val = R / K;
    const u = (e1[2] - e1[io] * val) / p1;
    chkOk(Number.isInteger(u), '消した文字の値');
    const s = {}; s[ov] = val; s[v] = u;
    [e1, e2].forEach((e) => chkEq(e[0] * s.x + e[1] * s.y, e[2], '解の検算'));
    [E1, E2].forEach((e) => chkEq(e[0] * s.x + e[1] * s.y, e[2], '何倍かした式の検算'));
    return { e1, e2, v, ov, iv, io, p1, p2, L, m1, m2, E1, E2, op, K, R, val, u, x: s.x, y: s.y, key: sysS(e1, e2) };
  };

  /* kind：add（係数が逆符号）/ sub（係数が同じ）/ one（一方を何倍か）/ both（両方を何倍か）
     o：hi 解の大きさ，neg 解に負を 1 つ入れる，v 消す文字，upperSmall 上の式を何倍かする，sgn 消す文字の係数の符号 */
  const planKagen = (r, kind, o = {}) => tryUntil(() => {
    const hi = o.hi || 5;
    let x0 = r.int(1, hi), y0 = r.int(1, hi);
    if (o.neg) { if (r.chance(0.5)) x0 = -x0; else y0 = -y0; }
    chkOk(x0 !== y0, '');
    const v = o.v || r.pick(['x', 'y']);
    let pa, pb;
    if (kind === 'add') { pa = r.int(1, 3); pb = -pa; }
    else if (kind === 'sub') { pa = r.int(1, 3); pb = pa; }
    else if (kind === 'one') {
      const p = r.int(1, 2), k = r.int(2, 3), s = o.sgn || r.sign();
      if (o.upperSmall === undefined ? r.chance(0.5) : o.upperSmall) { pa = p; pb = s * p * k; } else { pa = p * k; pb = s * p; }
    } else {
      const [a, b] = r.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3]]);
      pa = a; pb = (o.sgn || r.sign()) * b;
    }
    const qa = r.int(1, 3), qb = r.int(1, 3);
    chkOk(kind === 'one' || kind === 'both' || qa !== qb, '');
    const e1 = v === 'y' ? [qa, pa, 0] : [pa, qa, 0], e2 = v === 'y' ? [qb, pb, 0] : [pb, qb, 0];
    e1[2] = e1[0] * x0 + e1[1] * y0; e2[2] = e2[0] * x0 + e2[1] * y0;
    const P = planFrom(e1, e2, v);
    chkEq(P.x, x0, 'x'); chkEq(P.y, y0, 'y');
    chkOk(P.E1.concat(P.E2).every((t) => abs(t) <= 120), '数が大きすぎる');
    return P;
  }, () => true);

  /* ---- 代入するときの式（known の値 kv を入れる）。box：値を穴にする ---- */
  const subMath = (e, kn, kv, box) => {
    const ik = kn === 'x' ? 0 : 1, iu = 1 - ik, un = kn === 'x' ? 'y' : 'x';
    const ck = e[ik], cu = e[iu];
    chkOk(ck > 0 && cu > 0, '代入する式の係数');
    const vt = box ? '\\ana' : pc(kv);
    const kHead = ck === 1 ? (box ? '\\ana' : String(kv)) : `${ck}\\times ${vt}`;
    const kTail = '+' + (ck === 1 ? vt : `${ck}\\times ${vt}`);
    const uHead = cu === 1 ? un : cu + un, uTail = '+' + uHead;
    const rest = e[2] - ck * kv, uv = rest / cu;
    chkOk(Number.isInteger(uv), '代入して求めた値');
    return { lhs: ik === 0 ? kHead + uTail : uHead + kTail, c: e[2], cu, un, rest, uv };
  };

  /* ---- 加減法の解説（行のリスト） ---- */
  const kgLines = (P, label) => {
    const { v, ov, e1, m1, m2, L, E1, E2, op, K, R, val, p1, p2 } = P;
    const out = [];
    const mult = m1 > 1 || m2 > 1;
    if (!mult) out.push(op === 'add' ? `ここでは $${v}$ を消す。$${v}$ の係数が $${p1}$ と $${p2}$ で，たすと $0$ になる。` : `ここでは $${v}$ を消す。$${v}$ の係数が同じ $${p1}$ だから，ひくと $${v}$ が消える。`);
    else if (m1 > 1 && m2 > 1) out.push(`ここでは $${v}$ を消す。$${v}$ の係数の絶対値 $${p1}$ と $${abs(p2)}$ の最小公倍数 $${L}$ にそろえるため，上の式を $${m1}$ 倍，下の式を $${m2}$ 倍する。`);
    else out.push(`ここでは $${v}$ を消す。$${v}$ の係数の絶対値を $${L}$ にそろえるため，${m1 > 1 ? '上' : '下'}の式を $${m1 > 1 ? m1 : m2}$ 倍する。`);
    if (mult) out.push(`$${sysS(E1, E2)}$`);
    const l1 = lin(E1[0], E1[1]), l2 = lin(E2[0], E2[1]);
    if (op === 'add') out.push(`2 つの式をたすと，$(${l1})+(${l2})=${E1[2]}+${pc(E2[2])}$`);
    else if (op === 'sub12') out.push(`上の式から下の式をひくと，$(${l1})-(${l2})=${E1[2]}-${pc(E2[2])}$`);
    else out.push(`下の式から上の式をひくと，$(${l2})-(${l1})=${E2[2]}-${pc(E1[2])}$`);
    out.push(K === 1 ? `$${ov}=${R}$` : `$${K}${ov}=${R}$ より $${ov}=${val}$`);
    const s = subMath(e1, ov, val, false);
    out.push(`$${ov}=${val}$ を${label || '上の式'}に代入すると，$${s.lhs}=${s.c}$`);
    out.push(s.cu === 1 ? `$${s.un}=${s.rest}$` : `$${s.cu}${s.un}=${s.rest}$ より $${s.un}=${s.uv}$`);
    out.push(`よって $x=${P.x}$，$y=${P.y}$`);
    return out;
  };
  const kgItem = (P, sp, label) => ({ q: `$${sysS(P.e1, P.e2)}$`, a: ansXY(P.x, P.y), e: '【考え方】' + kgLines(P, label).join('\n'), sp: Math.round((sp || 24) * 0.55), pts: 2 });
  const sumWord = (op) => (op === 'add' ? '2 つの式をたすと' : op === 'sub12' ? '上の式から下の式をひくと' : '下の式から上の式をひくと');

  /* 穴うめ：たす／ひいて，消えなかった文字の値を求める（K ≥ 2 のものだけ使う） */
  const fillSum = (P, useE) => {
    const [a, b] = useE ? [P.E1, P.E2] : [P.e1, P.e2];
    return { q: `$${sysS(a, b)}$　${sumWord(P.op)}，$\\ana ${P.ov}=\\ana$，$${P.ov}=\\ana$`, a: seq(P.K, P.R, P.val),
      e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 };
  };
  /* 穴うめ：求めた値を上の式に代入して，もう一方を求める */
  const fillSub = (P) => {
    const s = subMath(P.e1, P.ov, P.val, true);
    const tail = s.cu === 1 ? `$${s.un}=\\ana$` : `$${s.cu}${s.un}=\\ana$，$${s.un}=\\ana$`;
    return { q: `$${sysS(P.e1, P.e2)}$　$${P.ov}=${P.val}$ がわかった。上の式に代入すると，$${s.lhs}=${s.c}$，${tail}`,
      a: s.cu === 1 ? seq(P.val, s.uv) : seq(P.val, s.rest, s.uv), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 };
  };
  const okSum = (P) => P.K >= 2 && P.R > 0 && P.val > 0;

  /* ================= ステップ① 解かどうか確かめる ================= */
  const EX1 = sysS([1, 1, 5], [2, -1, 4]);
  const lhsNum = (e, X, Y) => (e[0] === 1 ? X : `${e[0]}\\times ${X}`) + (e[1] > 0 ? '+' : '-') + (abs(e[1]) === 1 ? Y : `${abs(e[1])}\\times ${Y}`);
  const chkMk = (r, want, hi) => tryUntil(() => {
    const x0 = r.int(1, hi), y0 = r.int(1, hi);
    chkOk(x0 !== y0, '');
    const a1 = r.int(1, 3), b1 = r.int(1, 3), a2 = r.int(1, 3), b2 = r.int(1, 3) * r.sign();
    chkOk(a1 * b2 - a2 * b1 !== 0, '');
    const e1 = [a1, b1, a1 * x0 + b1 * y0], e2 = [a2, b2, a2 * x0 + b2 * y0];
    let X = x0, Y = y0;
    if (want === 'no1') { const g = gcd(a1, b1), t = r.sign(); X = x0 + t * b1 / g; Y = y0 - t * a1 / g; }
    else if (want === 'no2') { const g = gcd(a2, b2), t = r.sign(); X = x0 + t * b2 / g; Y = y0 - t * a2 / g; }
    else if (want === 'swap') { X = y0; Y = x0; }
    chkOk(X >= 1 && Y >= 1 && X <= 12 && Y <= 12, '');
    const L1 = a1 * X + b1 * Y, L2 = a2 * X + b2 * Y, ok1 = L1 === e1[2], ok2 = L2 === e2[2];
    chkOk(want === 'yes' ? ok1 && ok2 : !(ok1 && ok2), '');
    if (want === 'no1') chkOk(ok1, ''); if (want === 'no2') chkOk(ok2, '');
    return { e1, e2, X, Y, L1, L2, ok1, ok2, key: sysS(e1, e2) };
  }, () => true);
  const chkE = (z) => `【考え方】$x$，$y$ の値を 2 つの式の両方に代入して，左辺が右辺と等しいか調べる。\n上の式：$${lhsNum(z.e1, z.X, z.Y)}=${z.L1}$（右辺は $${z.e1[2]}$）${z.ok1 ? '○' : '×'}\n下の式：$${lhsNum(z.e2, z.X, z.Y)}=${z.L2}$（右辺は $${z.e2[2]}$）${z.ok2 ? '○' : '×'}\n${z.ok1 && z.ok2 ? '両方の式で成り立つから，解である。' : '成り立たない式があるから，解でない。'}`;
  const chkFill = (z) => ({ q: `$${sysS(z.e1, z.e2)}$　に $x=${z.X}$，$y=${z.Y}$ を代入する。上の式の左辺は $${lhsNum(z.e1, z.X, z.Y)}=\\ana$，下の式の左辺は $${lhsNum(z.e2, z.X, z.Y)}=\\ana$。右辺とくらべて，解で $\\ana$（ある・ない）。`,
    a: `順に $${z.L1}$，$${z.L2}$，${z.ok1 && z.ok2 ? 'ある' : 'ない'}`, e: chkE(z), sp: 2, pts: 2 });
  const chkPrac = (z) => ({ q: `$${sysS(z.e1, z.e2)}$　$x=${z.X}$，$y=${z.Y}$ は，この連立方程式の解ですか。`, a: z.ok1 && z.ok2 ? '解である' : '解でない', e: chkE(z), sp: 3, pts: 2 });
  const chkPracList = (r, draw, lo) => {
    const kinds = r.shuffle(['yes', 'yes', r.pick(['no1', 'no2', 'swap']), r.pick(['no1', 'no2', 'swap'])]);
    return kinds.map((w, i) => chkPrac(draw(() => chkMk(r, w, lo + (i > 1 ? 1 : 0)))));
  };

  T({ id: 'kiso2_renri_check', unit: U, sub: SUB, level: 1, kind: 'block', name: '連立方程式の解かどうかを確かめる', kw: KW + '解 代入 確かめ',
    gen(r) {
      const draw = mkDraw([EX1]);
      const f1 = chkFill(draw(() => chkMk(r, 'yes', 4))), f2 = chkFill(draw(() => chkMk(r, r.pick(['no1', 'no2']), 4)));
      return {
        instr: head('$x$，$y$ の値が，連立方程式の解かどうかを確かめましょう。', '$x$，$y$ の値を 2 つの式の両方に代入する。どちらも左辺と右辺が等しければ解。', `$\\sys{x+y=5}{2x-y=4}$ に $x=3$，$y=2$ を代入すると，$3+2=5$ ○，$2\\times 3-2=4$ ○ だから，解である。`),
        grid: 2, items: [f1, f2].concat(chkPracList(r, draw, 5)),
      };
    } });

  /* ================= ステップ②〜⑤ 加減法 ================= */
  const EX2 = sysS([2, 1, 7], [1, -1, 2]), EX3 = sysS([3, 2, 13], [1, 2, 7]);
  const EX4 = sysS([3, 1, 11], [2, 2, 10]), EX5 = sysS([2, 3, 12], [3, 2, 13]);
  const addGen = (r) => {
    const draw = mkDraw([EX2]);
    const A = draw(() => planKagen(r, 'add', { hi: 4, v: 'y' }), okSum), B = draw(() => planKagen(r, 'add', { hi: 4, v: 'x' }), okSum);
    return { f: [fillSum(A), fillSub(B)], p: [kgItem(draw(() => planKagen(r, 'add', { hi: 4 }))), kgItem(draw(() => planKagen(r, 'add', { hi: 5 }))),
      kgItem(draw(() => planKagen(r, 'add', { hi: 6 }))), kgItem(draw(() => planKagen(r, 'add', { hi: 6, neg: true })))] };
  };
  T({ id: 'kiso2_renri_add', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（2 つの式をたして文字を消す）', kw: KW + '加減法 たす 消去',
    gen(r) {
      const g = addGen(r);
      return { instr: head('連立方程式を，2 つの式をたして解きましょう。', '係数が $2$ と $-2$ のように，たすと $0$ になる文字は，2 つの式をたして消す。',
        `$\\sys{2x+y=7}{x-y=2}$　たす：$3x=9$，$x=3$　上の式に代入：$2\\times 3+y=7$，$y=1$`), grid: 2, items: g.f.concat(g.p) };
    } });

  const subGen = (r) => {
    const draw = mkDraw([EX3]);
    const A = draw(() => planKagen(r, 'sub', { hi: 4, v: 'y' }), (P) => okSum(P) && P.op === 'sub12'), B = draw(() => planKagen(r, 'sub', { hi: 4, v: 'x' }));
    return { f: [fillSum(A), fillSub(B)], p: [kgItem(draw(() => planKagen(r, 'sub', { hi: 4 }))), kgItem(draw(() => planKagen(r, 'sub', { hi: 5 }))),
      kgItem(draw(() => planKagen(r, 'sub', { hi: 6 }))), kgItem(draw(() => planKagen(r, 'sub', { hi: 6, neg: true })))] };
  };
  T({ id: 'kiso2_renri_sub', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（2 つの式をひいて文字を消す）', kw: KW + '加減法 ひく 消去',
    gen(r) {
      const g = subGen(r);
      return { instr: head('連立方程式を，2 つの式をひいて解きましょう。', '係数が同じ文字は，2 つの式をひいて消す。ひくときは，右辺もひく。',
        `$\\sys{3x+2y=13}{x+2y=7}$　ひく：$2x=6$，$x=3$　上の式に代入：$3\\times 3+2y=13$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  const fillMult4 = (P) => ({ q: `$${sysS(P.e1, P.e2)}$　$${P.v}$ の係数の絶対値をそろえるため，上の式を $\\ana$ 倍すると，$\\ana x+\\ana y=\\ana$`,
    a: seq(P.m1, P.E1[0], P.E1[1], P.E1[2]), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const fillMult5 = (P) => ({ q: `$${sysS(P.e1, P.e2)}$　$${P.v}$ の係数の絶対値を $\\ana$ にそろえるため，上の式を $\\ana$ 倍，下の式を $\\ana$ 倍する。`,
    a: seq(P.L, P.m1, P.m2), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  /* 何倍かしたあとの連立方程式を見せて，たす／ひく以降を穴うめ */
  const fillAfter = (P) => ({ q: `上の式を $${P.m1}$ 倍，下の式を $${P.m2}$ 倍して，$${sysS(P.E1, P.E2)}$ ができた。${sumWord(P.op)}，$\\ana ${P.ov}=\\ana$，$${P.ov}=\\ana$`,
    a: seq(P.K, P.R, P.val), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const fillAfter4 = (P) => ({ q: `上の式を $${P.m1}$ 倍して，$${sysS(P.E1, P.E2)}$ ができた。${sumWord(P.op)}，$\\ana ${P.ov}=\\ana$，$${P.ov}=\\ana$`,
    a: seq(P.K, P.R, P.val), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const posMult = (P) => P.E1.concat(P.E2).every((t) => t > 0);

  const oneGen = (r) => {
    const draw = mkDraw([EX4]);
    const A = draw(() => planKagen(r, 'one', { hi: 4, upperSmall: true, sgn: 1 }), (P) => posMult(P) && P.m2 === 1);
    const B = draw(() => planKagen(r, 'one', { hi: 4, upperSmall: true, sgn: -1 }), (P) => P.m2 === 1 && P.K >= 2 && P.R > 0 && P.val > 0 && P.op === 'add');
    return { f: [fillMult4(A), fillAfter4(B)], p: [kgItem(draw(() => planKagen(r, 'one', { hi: 4 })), 28), kgItem(draw(() => planKagen(r, 'one', { hi: 4 })), 28),
      kgItem(draw(() => planKagen(r, 'one', { hi: 5 })), 28), kgItem(draw(() => planKagen(r, 'one', { hi: 5, neg: true })), 28)] };
  };
  T({ id: 'kiso2_renri_one', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（一方の式を何倍かする）', kw: KW + '加減法 何倍 係数をそろえる',
    gen(r) {
      const g = oneGen(r);
      return { instr: head('連立方程式を，一方の式を何倍かして解きましょう。', '消したい文字の係数の絶対値がちがうときは，一方の式を何倍かしてそろえる。右辺も同じ数をかける。',
        `$\\sys{3x+y=11}{2x+2y=10}$　上の式を $2$ 倍：$\\sys{6x+2y=22}{2x+2y=10}$\n上の式から下の式をひく：$4x=12$，$x=3$　上の式に代入：$3\\times 3+y=11$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  const bothGen = (r) => {
    const draw = mkDraw([EX5]);
    const A = draw(() => planKagen(r, 'both', { hi: 3, sgn: 1 }), (P) => P.m1 > 1 && P.m2 > 1);
    const B = draw(() => planKagen(r, 'both', { hi: 3, sgn: 1 }), (P) => P.K >= 2 && P.R > 0 && P.val > 0);
    return { f: [fillMult5(A), fillAfter(B)], p: [kgItem(draw(() => planKagen(r, 'both', { hi: 3 })), 30), kgItem(draw(() => planKagen(r, 'both', { hi: 3 })), 30),
      kgItem(draw(() => planKagen(r, 'both', { hi: 4 })), 30), kgItem(draw(() => planKagen(r, 'both', { hi: 4 })), 30)] };
  };
  T({ id: 'kiso2_renri_both', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（両方の式を何倍かする）', kw: KW + '加減法 何倍 最小公倍数',
    gen(r) {
      const g = bothGen(r);
      return { instr: head('連立方程式を，両方の式を何倍かして解きましょう。', '消したい文字の係数を，最小公倍数にそろえる。上の式を何倍，下の式を何倍にするかを決める。',
        `$\\sys{2x+3y=12}{3x+2y=13}$　$y$ の係数 $3$，$2$ の最小公倍数は $6$。上の式を $2$ 倍，下の式を $3$ 倍：$\\sys{4x+6y=24}{9x+6y=39}$\n下の式から上の式をひく：$5x=15$，$x=3$　上の式に代入：$2\\times 3+3y=12$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  /* ================= ステップ⑥ 代入法（y＝kx，x＝ky） ================= */
  const EX6 = '\\sys{y=2x}{x+y=9}';
  const dm1Mk = (r, form, hi) => tryUntil(() => {
    const k = r.int(2, 4), a = r.int(1, 3), t0 = r.int(1, hi);
    chkOk(k * t0 <= 12, '');
    const top = r.chance(0.5), sv = form, tv = form === 'y' ? 'x' : 'y';
    const c = (a + k) * t0;
    const eqSub = `${sv}=${k}${tv}`, main = form === 'y' ? [a, 1, c] : [1, a, c];
    const dispS = top ? `\\sys{${eqSub}}{${eqS(main)}}` : `\\sys{${eqS(main)}}{${eqSub}}`;
    const x0 = form === 'y' ? t0 : k * t0, y0 = form === 'y' ? k * t0 : t0;
    chkEq(main[0] * x0 + main[1] * y0, c, '代入法 ⑥ の検算');
    const mainPos = pos(top ? 1 : 0), subPos = pos(top ? 0 : 1);
    const subst = form === 'y' ? `${tm(a, 'x')}+${k}x` : `${k}y+${tm(a, 'y')}`;
    const e = `【考え方】${subPos}の式 $${eqSub}$ を，${mainPos}の式の $${sv}$ に代入する。\n$${subst}=${c}$\n$${a + k}${tv}=${c}$ より $${tv}=${t0}$\n$${eqSub}$ に $${tv}=${t0}$ を代入して，$${sv}=${k}\\times ${t0}=${k * t0}$\nよって $x=${x0}$，$y=${y0}$`;
    const boxed = form === 'y' ? `${tm(a, 'x')}+\\anaw` : `\\anaw+${tm(a, 'y')}`;
    return { key: dispS, x0, y0,
      fill: { q: `$${dispS}$　${mainPos}の式の $${sv}$ を $${k}${tv}$ にかえると，$${boxed}=${c}$，$\\ana ${tv}=${c}$，$${tv}=\\ana$，$${sv}=\\ana$`, a: seq(`${k}${tv}`, a + k, t0, k * t0), e, sp: 2, pts: 2 },
      prac: { q: `$${dispS}$`, a: ansXY(x0, y0), e, sp: 12, pts: 2 } };
  }, () => true);
  T({ id: 'kiso2_renri_dai1', unit: U, sub: SUB, level: 1, kind: 'block', name: '代入法（$y=kx$ の形）', kw: KW + '代入法 代入',
    gen(r) {
      const draw = mkDraw([EX6]);
      const z = [draw(() => dm1Mk(r, 'y', 3)), draw(() => dm1Mk(r, 'x', 3)), draw(() => dm1Mk(r, r.pick(['x', 'y']), 3)), draw(() => dm1Mk(r, r.pick(['x', 'y']), 4)),
        draw(() => dm1Mk(r, 'y', 4)), draw(() => dm1Mk(r, 'x', 4))];
      return { instr: head('連立方程式を，代入法で解きましょう。', '$y=2x$ のように 1 つの文字だけで表された式は，もう一方の式の同じ文字に代入する。',
        '$\\sys{y=2x}{x+y=9}$　下の式の $y$ を $2x$ にかえる：$x+2x=9$，$3x=9$，$x=3$　$y=2\\times 3=6$'), grid: 2, items: [z[0].fill, z[1].fill, z[2].prac, z[3].prac, z[4].prac, z[5].prac] };
    } });

  /* ================= ステップ⑦ 代入法（y＝kx＋m，かっこをつけて代入） ================= */
  const EX7 = '\\sys{y=2x-1}{3x+2y=12}';
  const dm2Mk = (r, form, hi) => tryUntil(() => {
    const sv = form, tv = form === 'y' ? 'x' : 'y';
    const k = r.int(1, 3), m = r.int(1, 3) * r.sign(), s = r.int(1, 3), t = r.int(1, 3);
    const t0 = r.int(1, hi), s0 = k * t0 + m;
    chkOk(s0 >= 1 && s0 <= 12, '');
    const p = form === 'y' ? t : s, q = form === 'y' ? s : t;
    const x0 = form === 'y' ? t0 : s0, y0 = form === 'y' ? s0 : t0;
    const e2 = [p, q, p * x0 + q * y0], c = e2[2];
    chkEq(e2[0] * x0 + e2[1] * y0, c, '代入法 ⑦ の検算');
    chkEq(s0, k * t0 + m, '代入する式');
    const inner = tm(k, tv) + sg(m) + abs(m), eq1 = `${sv}=${inner}`;
    const top = r.chance(0.5);
    const dispS = top ? `\\sys{${eq1}}{${eqS(e2)}}` : `\\sys{${eqS(e2)}}{${eq1}}`;
    const mainPos = pos(top ? 1 : 0), subPos = pos(top ? 0 : 1);
    const sk = s * k, sm = s * m, T = t + sk, coef = (n) => (n === 1 ? '' : n);
    const sTerm = (inn) => `${coef(s)}(${inn})`;
    const subLhs = (inn) => (form === 'y' ? `${tm(p, 'x')}+${sTerm(inn)}` : `${sTerm(inn)}+${coef(q)}y`);
    const expand = form === 'y' ? `${tm(p, 'x')}+${coef(sk)}x${sg(sm)}${abs(sm)}` : `${coef(sk)}y${sg(sm)}${abs(sm)}+${coef(q)}y`;
    const comb = `${tm(T, tv)}${sg(sm)}${abs(sm)}`;
    const e = `【考え方】${subPos}の式 $${eq1}$ を，${mainPos}の式の $${sv}$ に，かっこをつけて代入する。\n$${subLhs(inner)}=${c}$\nかっこをはずすと $${expand}=${c}$，整理して $${comb}=${c}$\n$${T}${tv}=${c - sm}$ より $${tv}=${t0}$\n$${eq1}$ に $${tv}=${t0}$ を代入して，$${sv}=${k === 1 ? t0 : `${k}\\times ${t0}`}${sg(m)}${abs(m)}=${s0}$\nよって $x=${x0}$，$y=${y0}$`;
    return { key: dispS, x0, y0,
      fill: { q: `$${dispS}$　${mainPos}の式の $${sv}$ にかっこをつけて代入すると，$${subLhs('\\anaw')}=${c}$，$\\anaw=${c}$，$${tv}=\\ana$，$${sv}=\\ana$`, a: seq(inner, comb, t0, s0), e, sp: 2, pts: 2 },
      prac: { q: `$${dispS}$`, a: ansXY(x0, y0), e, sp: 14, pts: 2 } };
  }, (z) => true);
  T({ id: 'kiso2_renri_dai2', unit: U, sub: SUB, level: 1, kind: 'block', name: '代入法（$y=kx+m$ の形）', kw: KW + '代入法 かっこ',
    gen(r) {
      const draw = mkDraw([EX7]);
      const z = [draw(() => dm2Mk(r, 'y', 3)), draw(() => dm2Mk(r, 'x', 3)), draw(() => dm2Mk(r, 'y', 3)), draw(() => dm2Mk(r, 'x', 4)),
        draw(() => dm2Mk(r, r.pick(['x', 'y']), 4)), draw(() => dm2Mk(r, r.pick(['x', 'y']), 5))];
      return { instr: head('連立方程式を，代入法で解きましょう。', '$y=2x-1$ のように式の形のときは，かっこをつけて代入する。かっこの外の数は，中の全部にかける。',
        '$\\sys{y=2x-1}{3x+2y=12}$　$3x+2(2x-1)=12$，$3x+4x-2=12$，$7x=14$，$x=2$\n$y=2\\times 2-1=3$'), grid: 2, items: [z[0].fill, z[1].fill, z[2].prac, z[3].prac, z[4].prac, z[5].prac] };
    } });

  /* ================= ステップ⑧ かっこのある連立方程式 ================= */
  const EX8 = '\\sys{2(x+1)+y=9}{x-y=-1}';
  /* 整理した式 S′ のある式の，ある文字を k(…) の形にする。o：wi 式の番号（0 上/1 下），mpos 中の数を正に */
  const parenMk = (r, o) => tryUntil(() => {
    const P = planKagen(r, o.kind || r.pick(['add', 'sub']), { hi: o.hi || 4, neg: o.neg });
    const es = [P.e1, P.e2], cand = [];
    [0, 1].forEach((i) => [0, 1].forEach((j) => { if ((o.wi === undefined || o.wi === i) && es[i][j] >= 2 && es[i][j] <= 4) cand.push([i, j]); }));
    chkOk(cand.length > 0, '');
    const [wi, wj] = r.pick(cand);
    const e = es[wi], k = e[wj], m = r.int(1, 4) * (o.mpos ? 1 : r.sign()), km = k * m, d = e[2] + km;
    const other = e[1 - wj], oTerm = (head) => (head ? tm(other, wj === 0 ? 'y' : 'x') : sg(other) + (abs(other) === 1 ? '' : abs(other)) + (wj === 0 ? 'y' : 'x'));
    const w = wj === 0 ? 'x' : 'y', inner = `${w}${sg(m)}${abs(m)}`;
    const orig = wj === 0 ? `${k}(${inner})${oTerm(false)}=${d}` : `${oTerm(true)}+${k}(${inner})=${d}`;
    const expd = wj === 0 ? `${k}x${sg(km)}${abs(km)}${oTerm(false)}=${d}` : `${oTerm(true)}+${k}y${sg(km)}${abs(km)}=${d}`;
    const boxd = wj === 0 ? `${k}x+\\ana${oTerm(false)}=${d}` : `${oTerm(true)}+${k}y+\\ana=${d}`;
    const disp = wi === 0 ? `\\sys{${orig}}{${eqS(P.e2)}}` : `\\sys{${eqS(P.e1)}}{${orig}}`;
    const lines = [`${pos(wi)}の式のかっこをはずして整理する。`, `$${orig}$`, `$${expd}$`, `$${eqS(e)}$`, `整理した連立方程式は $${sysS(P.e1, P.e2)}$`].concat(kgLines(P, '整理した上の式'));
    const eText = '【考え方】' + lines.join('\n');
    return { P, key: disp, wi, disp, km, c1: e[2], eqTxt: eqS(e), lhsTxt: lin(e[0], e[1]), boxd,
      fill: null, prac: { q: `$${disp}$`, a: ansXY(P.x, P.y), e: eText, sp: 16, pts: 2 }, eText };
  }, (z) => !o.fill || (z.P.op !== 'sub21' || true));
  const parenFill1 = (z) => ({ q: `$${z.disp}$　${pos(z.wi)}の式のかっこをはずすと，$${z.boxd}$，整理して $${z.lhsTxt}=\\ana$`,
    a: seq(z.km, z.c1), e: z.eText, sp: 2, pts: 2 });
  const parenFill2 = (z) => ({ q: `$${z.disp}$　${pos(z.wi)}の式を整理すると，$\\anaw$。これを解いて，$x=\\ana$，$y=\\ana$。`, a: seq(z.eqTxt, z.P.x, z.P.y), e: z.eText, sp: 14, pts: 2 });
  T({ id: 'kiso2_renri_paren', unit: U, sub: SUB, level: 1, kind: 'block', name: 'かっこのある連立方程式（先に整理する）', kw: KW + 'かっこ 分配 整理',
    gen(r) {
      const draw = mkDraw([EX8]);
      const f1 = draw(() => parenMk(r, { kind: 'sub', wi: 0, mpos: true, hi: 4 }), (z) => z.P.e1[2] > 0 && z.P.e2[2] > 0);
      const f2 = draw(() => parenMk(r, { kind: 'add', wi: 1, mpos: true, hi: 4 }), (z) => z.P.e2[2] > 0);
      const pr = [draw(() => parenMk(r, { mpos: true, hi: 4 })), draw(() => parenMk(r, { mpos: true, hi: 5 })), draw(() => parenMk(r, { hi: 4 })), draw(() => parenMk(r, { hi: 5, neg: true }))];
      return { instr: head('かっこのある連立方程式を，先に整理してから解きましょう。', 'かっこの外の数を，かっこの中の全部にかけてかっこをはずし，$ax+by=c$ の形に整理する。',
        '$2(x+1)+y=9$ → $2x+2+y=9$ → $2x+y=7$　　$3(x-2)=3x-6$'), grid: 2, items: [parenFill1(f1), parenFill2(f2)].concat(pr.map((z) => z.prac)) };
    } });

  /* ================= ステップ⑨ 分数のある連立方程式 ================= */
  const EX9 = '\\sys{\\frac{x}{2}+\\frac{y}{3}=3}{3x-y=9}';
  const frMk = (r, pairs, hi) => tryUntil(() => {
    const [p, q] = r.pick(pairs);
    const x0 = p * r.int(1, hi), y0 = q * r.int(1, hi);
    const L = lcm(p, q), A = L / p, B = L / q, c = x0 / p + y0 / q;
    chkOk(Number.isInteger(c) && x0 <= 12 && y0 <= 12, '');
    const e1c = [A, B, L * c], v = r.pick(['x', 'y']);
    let e2;
    if (v === 'x') { const b2 = r.pick([1, 2, 3, 4, -1, -2, -3]); chkOk(b2 !== B, ''); e2 = [A, b2, A * x0 + b2 * y0]; }
    else { const a2 = r.pick([1, 2, 3, 4, -1, -2, -3]); chkOk(a2 !== A, ''); e2 = [a2, B, a2 * x0 + B * y0]; }
    chkOk(e2[2] > 0, '');
    chkEq(A * x0 + B * y0, L * c, '分母をはらった式');
    const P = planFrom(e1c, e2, v);
    const frS = `\\frac{x}{${p}}+\\frac{y}{${q}}=${c}`, disp = `\\sys{${frS}}{${eqS(e2)}}`;
    const lines = [`分母の $${p}$ と $${q}$ の最小公倍数 $${L}$ を，上の式の両辺にかけて分母をはらう。`,
      `$\\frac{x}{${p}}\\times ${L}+\\frac{y}{${q}}\\times ${L}=${c}\\times ${L}$ より $${eqS(e1c)}$`, `整理した連立方程式は $${sysS(e1c, e2)}$`].concat(kgLines(P, '整理した上の式'));
    const e = '【考え方】' + lines.join('\n');
    return { key: disp, P, fill1: { q: `$${disp}$　上の式の両辺に $\\ana$ をかけると，$\\ana x+\\ana y=\\ana$`, a: seq(L, A, B, L * c), e, sp: 2, pts: 2 },
      fill2: { q: `$${disp}$　上の式の両辺に $\\ana$ をかけて分母をはらうと，$\\anaw$。これを解いて，$x=\\ana$，$y=\\ana$。`, a: seq(L, eqS(e1c), x0, y0), e, sp: 14, pts: 2 },
      prac: { q: `$${disp}$`, a: ansXY(x0, y0), e, sp: 16, pts: 2 } };
  }, () => true);
  T({ id: 'kiso2_renri_frac', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数のある連立方程式（分母をはらう）', kw: KW + '分数 分母をはらう 最小公倍数',
    gen(r) {
      const draw = mkDraw([EX9]);
      const easy = [[2, 3], [3, 2]], all = [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [2, 2]];
      const f1 = draw(() => frMk(r, easy, 2)), f2 = draw(() => frMk(r, easy, 2));
      const pr = [draw(() => frMk(r, all, 2)), draw(() => frMk(r, all, 2)), draw(() => frMk(r, all, 3)), draw(() => frMk(r, all, 3))];
      return { instr: head('分数のある連立方程式を，先に分母をはらってから解きましょう。', '分数をふくむ式は，分母の最小公倍数を両辺にかけて，分数のない式にする。右辺にもかける。',
        '$\\sys{\\frac{x}{2}+\\frac{y}{3}=3}{3x-y=9}$　上の式の両辺に $6$ をかける：$3x+2y=18$\n上の式から下の式をひく：$3y=9$，$y=3$　下の式に代入：$3x-3=9$，$x=4$'), grid: 2, items: [f1.fill1, f2.fill2].concat(pr.map((z) => z.prac)) };
    } });

  /* ================= ステップ⑩ 文章題（式をつくる） ================= */
  const PRICE = [['えんぴつ', '本', 'ノート', '冊'], ['みかん', '個', 'りんご', '個'], ['シュークリーム', '個', 'プリン', '個'], ['おにぎり', '個', 'パン', '個']];
  const wdPrice = (r, o) => tryUntil(() => {
    const [A, uA, B, uB] = r.pick(PRICE);
    const x0 = 10 * r.int(4, 12), y0 = 10 * r.int(6, 16);
    const n1 = r.int(1, 4), m1 = r.int(o.big ? 2 : 1, 4), n2 = r.int(o.big ? 2 : 1, 4), m2 = r.int(1, 4);
    chkOk(n1 * m2 - n2 * m1 !== 0 && x0 !== y0, '');
    const t1 = n1 * x0 + m1 * y0, t2 = n2 * x0 + m2 * y0, e1 = [n1, m1, t1], e2 = [n2, m2, t2];
    chkEq(n1 * x0 + m1 * y0, t1, ''); chkEq(n2 * x0 + m2 * y0, t2, '');
    const buy = (n, m, t) => `${A} ${n} ${uA}と${B} ${m} ${uB}を買うと，代金は ${t} 円です。`;
    const story = buy(n1, m1, t1) + buy(n2, m2, t2);
    const defs = `${A} 1 ${uA}の値段を $x$ 円，${B} 1 ${uB}の値段を $y$ 円として`;
    const e = `【考え方】求めるのは ${A} 1 ${uA}の値段と ${B} 1 ${uB}の値段。それを $x$ 円，$y$ 円とおく。\nことばの式：${A}の代金 ＋ ${B}の代金 ＝ 代金\n1 回目：$${lin(n1, m1)}=${t1}$\n2 回目：$${lin(n2, m2)}=${t2}$\nよって $${sysS(e1, e2)}$`;
    return { key: story, story, defs, e1, e2, x0, y0, A, B, uA, uB, e,
      fillQ: `${story}${defs}，連立方程式をつくりましょう。\n$\\sys{${tm(n1, 'x')}+\\ana y=\\ana}{\\ana x+${tm(m2, 'y')}=\\ana}$`, fillA: seq(m1, t1, n2, t2),
      pracQ: `${story}${defs}，連立方程式をつくりなさい。`, noDefQ: `${story}何を $x$，$y$ とするかを決めて，連立方程式をつくりなさい。`,
      a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）`,
      aNoDef: `$x$：${A} 1 ${uA}の値段（円），$y$：${B} 1 ${uB}の値段（円）として，$${sysS(e1, e2)}$（$x$，$y$ を入れかえたときは，文字を入れかえた式でもよい）` };
  }, (z) => !o.big || (z.e1[1] >= 2 && z.e2[0] >= 2));
  const COIN = [['100 円玉', '50 円玉', 100, 50, '枚', 'あり，金額の合計は'], ['100 円玉', '10 円玉', 100, 10, '枚', 'あり，金額の合計は'], ['50 円玉', '10 円玉', 50, 10, '枚', 'あり，金額の合計は'],
    ['大人', '子ども', 600, 300, '人', '入館し，入館料の合計は'], ['大人', '子ども', 500, 200, '人', '入館し，入館料の合計は']];
  const wdCoin = (r) => tryUntil(() => {
    const [A, B, pa, pb, u, mid] = r.pick(COIN);
    const x0 = r.int(2, 9), y0 = r.int(2, 9);
    chkOk(x0 !== y0, '');
    const n = x0 + y0, T = pa * x0 + pb * y0, e1 = [1, 1, n], e2 = [pa, pb, T];
    const story = `${A}と ${B}が合わせて ${n} ${u}${mid} ${T} 円です。`;
    const defs = `${A}を $x$ ${u}，${B}を $y$ ${u}として`;
    const e = `【考え方】求めるのは ${A}の${u === '人' ? '人数' : '枚数'}と ${B}の${u === '人' ? '人数' : '枚数'}。それを $x$ ${u}，$y$ ${u}とおく。\n${u === '人' ? '人数' : '枚数'}の合計：$x+y=${n}$\n金額の合計：$${pa}x+${pb}y=${T}$\nよって $${sysS(e1, e2)}$`;
    return { key: story, story, defs, e1, e2, x0, y0, e,
      fillQ: `${story}${defs}，連立方程式をつくりましょう。\n$\\sys{x+y=\\ana}{\\ana x+\\ana y=\\ana}$`, fillA: seq(n, pa, pb, T),
      pracQ: `${story}${defs}，連立方程式をつくりなさい。`, a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）` };
  }, () => true);
  const SD = [
    (s, d) => ({ story: `大小 2 つの数があり，和が ${s}，差が ${d} です。`, defs: '大きいほうの数を $x$，小さいほうの数を $y$ として', w: '和：$x+y=' + s + '$\n差：$x-y=' + d + '$' }),
    (s, d) => ({ story: `長さ ${s} cm のひもを 2 つに切ったところ，長いほうが短いほうより ${d} cm 長くなりました。`, defs: '長いほうの長さを $x$ cm，短いほうの長さを $y$ cm として', w: '全体の長さ：$x+y=' + s + '$\n長さの差：$x-y=' + d + '$' }),
    (s, d) => ({ story: `父と子の年れいの和は ${s} 才，差は ${d} 才です。`, defs: '父の年れいを $x$ 才，子の年れいを $y$ 才として', w: '年れいの和：$x+y=' + s + '$\n年れいの差：$x-y=' + d + '$' }),
  ];
  const wdSD = (r) => tryUntil(() => {
    const x0 = r.int(6, 20), y0 = r.int(2, 12);
    chkOk(x0 > y0 && (x0 + y0) % 2 === 0 || true, '');
    const s = x0 + y0, d = x0 - y0, f = r.pick(SD)(s, d), e1 = [1, 1, s], e2 = [1, -1, d];
    chkEq(x0 - y0, d, '');
    const e = `【考え方】求めるのは 2 つの数。それを $x$，$y$ とおく。\n${f.w}\nよって $${sysS(e1, e2)}$`;
    return { key: f.story + s + d, story: f.story, defs: f.defs, e1, e2, x0, y0, e, pracQ: `${f.story}${f.defs}，連立方程式をつくりなさい。`, a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）` };
  }, () => true);
  const wdItem = (z, sp) => ({ q: z.pracQ, a: z.a, e: z.e, sp: sp || 14, pts: 2 });
  const wdItem2 = (z, sp) => ({ q: z.noDefQ, a: z.aNoDef, e: z.e, sp: sp || 16, pts: 2 });
  T({ id: 'kiso2_renri_word', unit: U, sub: SUB, level: 1, kind: 'block', name: '文章題（$x$，$y$ を決めて 2 つの式をつくる）', kw: KW + '文章題 立式 式をつくる',
    gen(r) {
      const draw = mkDraw(['x']);
      const f1 = draw(() => wdCoin(r)), f2 = draw(() => wdPrice(r, { big: true }));
      const p1 = draw(() => wdSD(r)), p2 = draw(() => wdCoin(r)), p3 = draw(() => wdPrice(r, {}));
      return { instr: head('文章を読んで，連立方程式をつくりましょう（解かなくてよい）。', '求めるものを $x$，$y$ とおき，同じ大きさになる数量を 2 つ見つけて，式を 2 つつくる。',
        'えんぴつ 1 本 $x$ 円，ノート 1 冊 $y$ 円。えんぴつ 2 本とノート 3 冊で 500 円，えんぴつ 4 本とノート 1 冊で 400 円　→　$\\sys{2x+3y=500}{4x+y=400}$'),
        grid: 1, items: [{ q: f1.fillQ, a: f1.fillA, e: f1.e, sp: 2, pts: 2 }, { q: f2.fillQ, a: f2.fillA, e: f2.e, sp: 2, pts: 2 }, wdItem(p1), wdItem(p2), wdItem2(p3)] };
    } });

  /* ================= しあげ（そのシートの 2 つのステップの問題を，まぜて 4 問） ================= */
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const kgP = (r, draw, kind, o, sp) => kgItem(draw(() => planKagen(r, kind, o)), sp);
  const shiage = (id, name, makers) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ',
    gen(r) { const draw = mkDraw([]); return { instr: SHIAGE, grid: 2, items: r.shuffle(makers.map((f) => f(r, draw))) }; } });
  shiage('kiso2_renri_shiage1', 'しあげ（解の確かめ・加減法（たす））', [
    (r, d) => chkPrac(d(() => chkMk(r, 'yes', 6))), (r, d) => chkPrac(d(() => chkMk(r, r.pick(['no1', 'no2', 'swap']), 6))),
    (r, d) => kgP(r, d, 'add', { hi: 5 }, 22), (r, d) => kgP(r, d, 'add', { hi: 6, neg: true }, 22)]);
  shiage('kiso2_renri_shiage2', 'しあげ（加減法（ひく・一方を何倍か））', [
    (r, d) => kgP(r, d, 'sub', { hi: 5 }, 22), (r, d) => kgP(r, d, 'sub', { hi: 6, neg: true }, 22),
    (r, d) => kgP(r, d, 'one', { hi: 4 }, 26), (r, d) => kgP(r, d, 'one', { hi: 5 }, 26)]);
  shiage('kiso2_renri_shiage3', 'しあげ（両方を何倍か・代入法）', [
    (r, d) => kgP(r, d, 'both', { hi: 3 }, 28), (r, d) => kgP(r, d, 'both', { hi: 4 }, 28),
    (r, d) => d(() => dm1Mk(r, r.pick(['x', 'y']), 4)).prac, (r, d) => d(() => dm1Mk(r, r.pick(['x', 'y']), 4)).prac]);
  shiage('kiso2_renri_shiage4', 'しあげ（代入法（かっこ）・かっこのある式）', [
    (r, d) => d(() => dm2Mk(r, r.pick(['x', 'y']), 4)).prac, (r, d) => d(() => dm2Mk(r, r.pick(['x', 'y']), 5)).prac,
    (r, d) => d(() => parenMk(r, { mpos: true, hi: 4 })).prac, (r, d) => d(() => parenMk(r, { hi: 5 })).prac]);
  shiage('kiso2_renri_shiage5', 'しあげ（分数のある式・文章題）', [
    (r, d) => d(() => frMk(r, [[2, 3], [3, 2], [2, 4], [4, 2]], 3)).prac, (r, d) => d(() => frMk(r, [[2, 3], [3, 2], [3, 3], [2, 2]], 2)).prac,
    (r, d) => wdItem(d(() => wdSD(r))), (r, d) => wdItem(d(() => wdPrice(r, {})))]);
})();
