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

  /* 連立方程式を「同じ式」かどうかで比べるための文字列：各式を係数の最大公約数でわり，最初の 0 でない係数を正にして，2 式を順不同でならべる */
  const normEq = (e) => {
    const g = gcd(gcd(e[0], e[1]), e[2]) || 1;
    let t = e.map((v) => v / g);
    const f = t[0] !== 0 ? t[0] : t[1];
    if (f < 0) t = t.map((v) => -v);
    return t.map((v) => v + 0).join(',');
  };
  const nkey = (e1, e2) => [normEq(e1), normEq(e2)].sort().join('|');
  /* 同じ問題を 2 度出さない：gen を引きなおして，これまでのもの（【例】をふくむ）と nk（なければ key）がちがうものだけ採用 */
  const mkDraw = (exKeys) => {
    const used = new Set(exKeys);
    const kOf = (w) => w.nk || w.key;
    return (gen, ok) => { const z = tryUntil(gen, (w) => !used.has(kOf(w)) && (!ok || ok(w))); used.add(kOf(z)); return z; };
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
    return { e1, e2, v, ov, iv, io, p1, p2, L, m1, m2, E1, E2, op, K, R, val, u, x: s.x, y: s.y, key: sysS(e1, e2), nk: nkey(e1, e2) };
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
    const qmax = kind === 'both' ? 4 : 3;      /* both は，6 問ぜんぶちがう連立方程式が出せるように，もう一方の文字の係数を 4 まで広げる */
    const qa = r.int(1, qmax), qb = r.int(1, qmax);
    chkOk(kind === 'one' || kind === 'both' || qa !== qb, '');
    /* 消す文字より，もう一方の文字のほうが簡単にそろうような問題にしない */
    chkOk(!(kind === 'one' || kind === 'both') || (qa !== qb && lcm(qa, qb) >= lcm(pa, abs(pb))), '');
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
    /* 何倍かした場合：代入するのは「もとの」上の式（何倍した式ではない）。もとの連立方程式を先に書く */
    if (mult && !label) { out.push(`もとの連立方程式 $${sysS(P.e1, P.e2)}$`); label = `もとの上の式 $${eqS(e1)}$ `; }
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
  /* 練習問題は，答えの穴（$x=\ana$，$y=\ana$）を式のよこにおく（答の枠の行を省いて，1 ページにおさめる） */
  const qxy = (s) => `$${s}$　$x=\\ana$，$y=\\ana$`;
  const axy = (x, y) => seq(x, y);
  const kgItem = (P, sp, label) => ({ q: qxy(sysS(P.e1, P.e2)), a: axy(P.x, P.y), e: '【考え方】' + kgLines(P, label).join('\n'), sp: sp === undefined ? 3 : sp, pts: 2 });   /* sp：途中式を書く余白（mm） */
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
    return { q: `$${sysS(P.e1, P.e2)}$　$${P.ov}=${P.val}$。上の式に代入して，$${s.lhs}=${s.c}$，${tail}`,
      a: s.cu === 1 ? seq(P.val, s.uv) : seq(P.val, s.rest, s.uv), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 };
  };
  const okSum = (P) => P.K >= 2 && P.R > 0 && P.val > 0;

  /* ================= ステップ① 解かどうか確かめる ================= */
  const EX1 = nkey([1, 1, 5], [2, -1, 4]);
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
    return { e1, e2, X, Y, L1, L2, ok1, ok2, key: sysS(e1, e2), nk: nkey(e1, e2) };
  }, () => true);
  const chkE = (z) => `【考え方】$x$，$y$ の値を 2 つの式の両方に代入して，左辺が右辺と等しいか調べる。\n上の式：$${lhsNum(z.e1, z.X, z.Y)}=${z.L1}$（右辺は $${z.e1[2]}$）${z.ok1 ? '○' : '×'}\n下の式：$${lhsNum(z.e2, z.X, z.Y)}=${z.L2}$（右辺は $${z.e2[2]}$）${z.ok2 ? '○' : '×'}\n${z.ok1 && z.ok2 ? '両方の式で成り立つから，解である。' : '成り立たない式があるから，解でない。'}`;
  const chkFill = (z) => ({ q: `$${sysS(z.e1, z.e2)}$　$x=${z.X}$，$y=${z.Y}$ を代入。\n上の式：$${lhsNum(z.e1, z.X, z.Y)}=\\ana$\n下の式：$${lhsNum(z.e2, z.X, z.Y)}=\\ana$\n解で $\\ana$（ある・ない）。`,
    a: `順に $${z.L1}$，$${z.L2}$，${z.ok1 && z.ok2 ? 'ある' : 'ない'}`, e: chkE(z), sp: 2, pts: 2 });
  const chkPrac = (z) => ({ q: `$${sysS(z.e1, z.e2)}$　$x=${z.X}$，$y=${z.Y}$ は，\n解で $\\ana$（ある・ない）。`, a: z.ok1 && z.ok2 ? 'ある' : 'ない', e: chkE(z), sp: 8, pts: 2 });
  const chkPracList = (r, draw, lo) => {
    /* 穴うめが 4 行ぶんの高さなので，練習は 2 問（1 ページにおさめるため） */
    const kinds = r.shuffle(['yes', r.pick(['no1', 'no2', 'swap'])]);
    return kinds.map((w) => chkPrac(draw(() => chkMk(r, w, lo))));
  };

  T({ id: 'kiso2_renri_check', unit: U, sub: SUB, level: 1, kind: 'block', name: '連立方程式の解かどうかを確かめる', kw: KW + '解 代入 確かめ',
    gen(r) {
      const draw = mkDraw([EX1]);
      const f1 = chkFill(draw(() => chkMk(r, 'yes', 4))), f2 = chkFill(draw(() => chkMk(r, r.pick(['no1', 'no2']), 4)));
      return {
        instr: head('$x$，$y$ の値が，連立方程式の解かどうかを確かめましょう。', '$x$，$y$ の値を 2 つの式の両方に代入する。どちらも左辺と右辺が等しければ解。\n1 つでも成り立たなければ解ではない。', `$\\sys{x+y=5}{2x-y=4}$ に $x=3$，$y=2$ を代入すると，$3+2=5$ ○，$2\\times 3-2=4$ ○ だから，解である。`),
        grid: 2, items: [f1, f2].concat(chkPracList(r, draw, 5)),
      };
    } });

  /* ================= ステップ②〜⑤ 加減法 ================= */
  const EX2 = nkey([2, 1, 7], [1, -1, 2]), EX3 = nkey([3, 2, 13], [1, 2, 7]);
  const EX4 = nkey([3, 1, 11], [2, 2, 10]), EX5 = nkey([2, 3, 12], [3, 2, 13]);
  /* 練習は 3 問（途中式を 4〜6 行書けるように，余白 sp を広くとる） */
  const SP_ADD = 12, SP_SUB = 12, SP_ONE = 12, SP_BOTH = 4;
  const addGen = (r) => {
    const draw = mkDraw([EX2]);
    const A = draw(() => planKagen(r, 'add', { hi: 4, v: 'y' }), okSum), B = draw(() => planKagen(r, 'add', { hi: 4, v: 'x' }), okSum);
    return { f: [fillSum(A), fillSub(B)], p: [kgItem(draw(() => planKagen(r, 'add', { hi: 4 })), SP_ADD), kgItem(draw(() => planKagen(r, 'add', { hi: 5 })), SP_ADD),
      kgItem(draw(() => planKagen(r, 'add', { hi: 6, neg: true })), SP_ADD)] };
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
    return { f: [fillSum(A), fillSub(B)], p: [kgItem(draw(() => planKagen(r, 'sub', { hi: 4 })), SP_SUB), kgItem(draw(() => planKagen(r, 'sub', { hi: 5 })), SP_SUB),
      kgItem(draw(() => planKagen(r, 'sub', { hi: 6, neg: true })), SP_SUB)] };
  };
  T({ id: 'kiso2_renri_sub', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（2 つの式をひいて文字を消す）', kw: KW + '加減法 ひく 消去',
    gen(r) {
      const g = subGen(r);
      return { instr: head('連立方程式を，2 つの式をひいて解きましょう。', '係数が同じ文字は，2 つの式をひいて消す。ひくときは，右辺もひく。どちらからひいてもよい。',
        `$\\sys{3x+2y=13}{x+2y=7}$　ひく：$2x=6$，$x=3$　上の式に代入：$3\\times 3+2y=13$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  const fillMult4 = (P) => ({ q: `$${sysS(P.e1, P.e2)}$　上の式を $\\ana$ 倍すると，$\\ana x+\\ana y=\\ana$`,
    a: seq(P.m1, P.E1[0], P.E1[1], P.E1[2]), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const fillMult5 = (P) => ({ q: `$${sysS(P.e1, P.e2)}$　$${P.v}$ の係数をそろえる。上の式を $\\ana$ 倍，下の式を $\\ana$ 倍する。`,
    a: seq(P.m1, P.m2), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  /* 何倍かしたあとの連立方程式を見せて，たす／ひく以降を穴うめ */
  const fillAfter = (P) => ({ q: `上の式を $${P.m1}$ 倍，下の式を $${P.m2}$ 倍して，$${sysS(P.E1, P.E2)}$。${sumWord(P.op)}，$\\ana ${P.ov}=\\ana$，$${P.ov}=\\ana$`,
    a: seq(P.K, P.R, P.val), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const fillAfter4 = (P) => ({ q: `上の式を $${P.m1}$ 倍して，$${sysS(P.E1, P.E2)}$。${sumWord(P.op)}，$\\ana ${P.ov}=\\ana$，$${P.ov}=\\ana$`,
    a: seq(P.K, P.R, P.val), e: '【考え方】' + kgLines(P).join('\n'), sp: 2, pts: 2 });
  const posMult = (P) => P.E1.concat(P.E2).every((t) => t > 0);

  const oneGen = (r) => {
    const draw = mkDraw([EX4]);
    const A = draw(() => planKagen(r, 'one', { hi: 4, upperSmall: true, sgn: 1 }), (P) => posMult(P) && P.m2 === 1);
    const B = draw(() => planKagen(r, 'one', { hi: 4, upperSmall: true, sgn: -1 }), (P) => P.m2 === 1 && P.K >= 2 && P.R > 0 && P.val > 0 && P.op === 'add');
    return { f: [fillMult4(A), fillAfter4(B)], p: [kgItem(draw(() => planKagen(r, 'one', { hi: 4 })), SP_ONE), kgItem(draw(() => planKagen(r, 'one', { hi: 5 })), SP_ONE),
      kgItem(draw(() => planKagen(r, 'one', { hi: 5, neg: true })), SP_ONE)] };
  };
  T({ id: 'kiso2_renri_one', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（一方の式を何倍かする）', kw: KW + '加減法 何倍 係数をそろえる',
    gen(r) {
      const g = oneGen(r);
      return { instr: head('連立方程式を，一方の式を何倍かして解きましょう。', '係数の絶対値がちがうときは，一方の式を何倍かしてそろえる（右辺も何倍）。',
        `$\\sys{3x+y=11}{2x+2y=10}$　上の式を $2$ 倍：$\\sys{6x+2y=22}{2x+2y=10}$\n上の式から下の式をひく：$4x=12$，$x=3$　上の式に代入：$3\\times 3+y=11$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  const bothGen = (r) => {
    const draw = mkDraw([EX5]);
    /* 【例】の右辺（12，13）は使わない */
    const noEx = (P) => !(Math.min(P.e1[2], P.e2[2]) === 12 && Math.max(P.e1[2], P.e2[2]) === 13);
    const A = draw(() => planKagen(r, 'both', { hi: 3, sgn: 1 }), (P) => noEx(P) && P.m1 > 1 && P.m2 > 1);
    const B = draw(() => planKagen(r, 'both', { hi: 3, sgn: 1 }), (P) => noEx(P) && P.K >= 2 && P.R > 0 && P.val > 0);
    return { f: [fillMult5(A), fillAfter(B)], p: [kgItem(draw(() => planKagen(r, 'both', { hi: 3 }), noEx), SP_BOTH), kgItem(draw(() => planKagen(r, 'both', { hi: 4 }), noEx), SP_BOTH),
      kgItem(draw(() => planKagen(r, 'both', { hi: 4 }), noEx), SP_BOTH)] };
  };
  T({ id: 'kiso2_renri_both', unit: U, sub: SUB, level: 1, kind: 'block', name: '加減法（両方の式を何倍かする）', kw: KW + '加減法 何倍 最小公倍数',
    gen(r) {
      const g = bothGen(r);
      return { instr: head('連立方程式を，両方の式を何倍かして解きましょう。', '消したい文字の係数の絶対値を，最小公倍数にそろえる。',
        `$\\sys{2x+3y=12}{3x+2y=13}$　$y$ の係数 $3$，$2$ の最小公倍数は $6$。上の式を $2$ 倍，下の式を $3$ 倍：$\\sys{4x+6y=24}{9x+6y=39}$\n下の式から上の式をひく：$5x=15$，$x=3$　上の式に代入：$2\\times 3+3y=12$，$y=2$`), grid: 2, items: g.f.concat(g.p) };
    } });

  /* ================= ステップ⑥ 代入法（y＝kx，x＝ky） ================= */
  const EX6 = nkey([2, -1, 0], [1, 1, 9]);
  const SP_D1 = 4, SP_D2 = 10;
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
    return { key: dispS, nk: nkey(form === 'y' ? [k, -1, 0] : [1, -k, 0], main), x0, y0,
      fill: { q: `$${dispS}$　代入すると，$${boxed}=${c}$，$\\ana ${tv}=${c}$，$${tv}=\\ana$，$${sv}=\\ana$`, a: seq(`${k}${tv}`, a + k, t0, k * t0), e, sp: 2, pts: 2 },
      prac: { q: qxy(dispS), a: axy(x0, y0), e, sp: 2, pts: 2 } };
  }, () => true);
  T({ id: 'kiso2_renri_dai1', unit: U, sub: SUB, level: 1, kind: 'block', name: '代入法（$y=kx$ の形）', kw: KW + '代入法 代入',
    gen(r) {
      const draw = mkDraw([EX6]);
      const z = [draw(() => dm1Mk(r, 'y', 3)), draw(() => dm1Mk(r, 'x', 3)), draw(() => dm1Mk(r, r.pick(['x', 'y']), 3)), draw(() => dm1Mk(r, r.pick(['x', 'y']), 4)),
        draw(() => dm1Mk(r, 'y', 4))];
      const pr = [z[2], z[3], z[4]].map((w) => Object.assign(w.prac, { sp: SP_D1 }));
      return { instr: head('連立方程式を，代入法で解きましょう。', '$y=2x$ のように 1 つの文字だけで表された式は，もう一方の式の同じ文字に代入する。',
        '$\\sys{y=2x}{x+y=9}$　下の式の $y$ を $2x$ にかえる：$x+2x=9$，$3x=9$，$x=3$　$y=2\\times 3=6$'), grid: 2, items: [z[0].fill, z[1].fill].concat(pr) };
    } });

  /* ================= ステップ⑦ 代入法（y＝kx＋m，かっこをつけて代入） ================= */
  const EX7 = nkey([2, -1, 1], [3, 2, 12]);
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
    return { key: dispS, nk: nkey(form === 'y' ? [k, -1, -m] : [1, -k, m], e2), x0, y0,
      fill: { q: `$${dispS}$　代入すると，$${subLhs('\\anaw')}=${c}$，$\\anaw=${c}$，$${tv}=\\ana$，$${sv}=\\ana$`, a: `順に $${inner}$，$${comb}$（$${expand}$ でもよい），$${t0}$，$${s0}$`, e, sp: 2, pts: 2 },
      prac: { q: qxy(dispS), a: axy(x0, y0), e, sp: 4, pts: 2 } };
  }, (z) => true);
  T({ id: 'kiso2_renri_dai2', unit: U, sub: SUB, level: 1, kind: 'block', name: '代入法（$y=kx+m$ の形）', kw: KW + '代入法 かっこ',
    gen(r) {
      const draw = mkDraw([EX7]);
      const z = [draw(() => dm2Mk(r, 'y', 3)), draw(() => dm2Mk(r, 'x', 3)), draw(() => dm2Mk(r, 'y', 3)), draw(() => dm2Mk(r, 'x', 4)),
        draw(() => dm2Mk(r, r.pick(['x', 'y']), 5))];
      const pr = [z[2], z[3], z[4]].map((w) => Object.assign(w.prac, { sp: SP_D2 }));
      return { instr: head('連立方程式を，代入法で解きましょう。', '$y=2x-1$ のような式は，かっこをつけて代入する。外の数は，中の全部にかける。',
        '$\\sys{y=2x-1}{3x+2y=12}$　$3x+2(2x-1)=12$，$3x+4x-2=12$，$7x-2=12$，$7x=14$，$x=2$\n$y=2\\times 2-1=3$'), grid: 2, items: [z[0].fill, z[1].fill].concat(pr) };
    } });

  /* ================= ステップ⑧ かっこのある連立方程式 ================= */
  const EX8 = nkey([2, 1, 7], [1, -1, -1]);
  const SP_PAREN = 10;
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
    const g = gcd(gcd(e[0], e[1]), e[2]);
    const alt = g > 1 ? `（$${eqS(e.map((t) => t / g))}$ など同じ式でもよい）` : '';
    return { P, key: disp, nk: P.nk, wi, disp, km, c1: e[2], alt, eqTxt: eqS(e), lhsTxt: lin(e[0], e[1]), boxd,
      fill: null, prac: { q: qxy(disp), a: axy(P.x, P.y), e: eText, sp: SP_PAREN, pts: 2 }, eText };
  }, (z) => !o.fill || (z.P.op !== 'sub21' || true));
  const parenFill1 = (z) => ({ q: `$${z.disp}$　${pos(z.wi)}の式のかっこをはずすと，$${z.boxd}$，整理して $${z.lhsTxt}=\\ana$`,
    a: seq(z.km, z.c1), e: z.eText, sp: 2, pts: 2 });
  const parenFill2 = (z) => ({ q: `$${z.disp}$　${pos(z.wi)}の式を整理すると，$\\anaw$。これを解いて，$x=\\ana$，$y=\\ana$。`, a: seq(z.eqTxt, z.P.x, z.P.y) + z.alt, e: z.eText, sp: 6, pts: 2 });
  T({ id: 'kiso2_renri_paren', unit: U, sub: SUB, level: 1, kind: 'block', name: 'かっこのある連立方程式（先に整理する）', kw: KW + 'かっこ 分配 整理',
    gen(r) {
      const draw = mkDraw([EX8]);
      const f1 = draw(() => parenMk(r, { kind: 'sub', wi: 0, mpos: true, hi: 4 }), (z) => z.P.e1[2] > 0 && z.P.e2[2] > 0);
      const f2 = draw(() => parenMk(r, { kind: 'add', wi: 1, mpos: true, hi: 4 }), (z) => z.P.e2[2] > 0);
      /* 整理してから解くので 1 問が重く，1 ページにおさめるため練習は 2 問 */
      const pr = [draw(() => parenMk(r, { mpos: true, hi: 4 })), draw(() => parenMk(r, { hi: 5 }), (z) => z.km < 0)];
      return { instr: head('かっこのある連立方程式を，先に整理してから解きましょう。', 'かっこの外の数を，かっこの中の全部にかけてかっこをはずし，$ax+by=c$ の形に整理する。',
        '$2(x+1)+y=9$ → $2x+2+y=9$ → $2x+y=7$　　$3(x-2)=3x-6$'), grid: 2, items: [parenFill1(f1), parenFill2(f2)].concat(pr.map((z) => z.prac)) };
    } });

  /* ================= ステップ⑨ 分数のある連立方程式 ================= */
  const EX9 = nkey([3, 2, 18], [3, -1, 9]);
  const SP_FRAC = 2;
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
    return { key: disp, nk: P.nk, top: `${p},${q},${c}`, P, fill1: { q: `$${disp}$　上の式の両辺に $\\ana$ をかけると，$\\ana x+\\ana y=\\ana$`, a: seq(L, A, B, L * c), e, sp: 2, pts: 2 },
      fill2: { q: `$${disp}$　上の式の両辺に $\\ana$ をかけると，$\\anaw$。解いて，$x=\\ana$，$y=\\ana$。`, a: seq(L, eqS(e1c), x0, y0), e, sp: 6, pts: 2 },
      prac: { q: qxy(disp), a: axy(x0, y0), e, sp: SP_FRAC, pts: 2 } };
  }, () => true);
  T({ id: 'kiso2_renri_frac', unit: U, sub: SUB, level: 1, kind: 'block', name: '分数のある連立方程式（分母をはらう）', kw: KW + '分数 分母をはらう 最小公倍数',
    gen(r) {
      const draw = mkDraw([EX9]);
      const easy = [[2, 3], [3, 2]], all = [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [2, 2]];
      /* 上の式（分数の式）は 1 問ごとにちがうものにし，【例】の x/2+y/3=3 は使わない */
      const tops = new Set(['2,3,3']);
      const dr = (gen) => { const z = draw(gen, (w) => !tops.has(w.top)); tops.add(z.top); return z; };
      const f1 = dr(() => frMk(r, easy, 2)), f2 = dr(() => frMk(r, easy, 2));
      /* 文章題のステップと同じシートにおさめるため，練習は 2 問 */
      const pr = [dr(() => frMk(r, all, 2)), dr(() => frMk(r, all, 3))];
      return { instr: head('分数のある連立方程式を，先に分母をはらってから解きましょう。', '分数をふくむ式は，分母の最小公倍数を両辺にかけて，分数のない式にする。右辺にもかける。',
        '$\\sys{\\frac{x}{2}+\\frac{y}{3}=3}{3x-y=9}$　上の式の両辺に $6$ をかける：$3x+2y=18$\n上の式から下の式をひく：$3y=9$，$y=3$　下の式に代入：$3x-3=9$，$x=4$'), grid: 2, items: [f1.fill1, f2.fill2].concat(pr.map((z) => z.prac)) };
    } });

  /* ================= ステップ⑩ 文章題（式をつくる） ================= */
  /* 【例】のえんぴつ・ノートは使わない。「それぞれ 1 個の値段」と言えるように，数えかたはぜんぶ「個」 */
  const PRICE = [['みかん', '個', 'りんご', '個'], ['シュークリーム', '個', 'プリン', '個'], ['おにぎり', '個', 'パン', '個'], ['クッキー', '個', 'ケーキ', '個'], ['ドーナツ', '個', 'アイス', '個']];
  const wdPrice = (r, o) => tryUntil(() => {
    const [A, uA, B, uB] = r.pick(PRICE);
    const x0 = 10 * r.int(4, 12), y0 = 10 * r.int(6, 16);
    const n1 = r.int(1, 4), m1 = r.int(o.big ? 2 : 1, 4), n2 = r.int(o.big ? 2 : 1, 4), m2 = r.int(1, 4);
    chkOk(n1 * m2 - n2 * m1 !== 0 && x0 !== y0, '');
    const t1 = n1 * x0 + m1 * y0, t2 = n2 * x0 + m2 * y0, e1 = [n1, m1, t1], e2 = [n2, m2, t2];
    chkEq(n1 * x0 + m1 * y0, t1, ''); chkEq(n2 * x0 + m2 * y0, t2, '');
    const buy = (n, m, t) => `${A} ${n} ${uA}と${B} ${m} ${uB}を買うと ${t} 円。`;
    const story = buy(n1, m1, t1) + buy(n2, m2, t2);
    const defs = `${A} 1 ${uA}を $x$ 円，${B} 1 ${uB}を $y$ 円とする。`;
    const e = `【考え方】求めるのは ${A} 1 ${uA}の値段と ${B} 1 ${uB}の値段。それを $x$ 円，$y$ 円とおく。\nことばの式：${A}の代金 ＋ ${B}の代金 ＝ 代金\n1 回目：$${lin(n1, m1)}=${t1}$\n2 回目：$${lin(n2, m2)}=${t2}$\nよって $${sysS(e1, e2)}$`;
    return { key: story, story, defs, e1, e2, x0, y0, A, B, uA, uB, e,
      fillQ: `${story}${defs}\n式：$${tm(n1, 'x')}+\\ana y=\\ana$，$\\ana x+${tm(m2, 'y')}=\\ana$`, fillA: seq(m1, t1, n2, t2),
      pracQ: `${story}${defs}`, noDefQ: `${story}それぞれ 1 個の値段を求めます。何を $x$，$y$ とするかを決めて，式をつくりなさい。\n$x$：＿＿＿＿＿＿＿＿，$y$：＿＿＿＿＿＿＿＿`,
      a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）`,
      aNoDef: `$x$：${A} 1 ${uA}の値段（円），$y$：${B} 1 ${uB}の値段（円）として，$${sysS(e1, e2)}$（$x$，$y$ を入れかえたときは，文字を入れかえた式でもよい）` };
  }, (z) => !o.big || (z.e1[1] >= 2 && z.e2[0] >= 2));
  const COIN = [['100 円玉', '50 円玉', 100, 50, '枚'], ['100 円玉', '10 円玉', 100, 10, '枚'], ['50 円玉', '10 円玉', 50, 10, '枚'],
    ['大人', '子ども', 600, 300, '人'], ['大人', '子ども', 500, 200, '人']];
  const wdCoin = (r) => tryUntil(() => {
    const [A, B, pa, pb, u] = r.pick(COIN);
    const x0 = r.int(2, 9), y0 = r.int(2, 9);
    chkOk(x0 !== y0, '');
    const n = x0 + y0, T = pa * x0 + pb * y0, e1 = [1, 1, n], e2 = [pa, pb, T];
    const story = u === '人' ? `${A} 1 人 ${pa} 円，${B} 1 人 ${pb} 円で，${A}と${B}が合わせて ${n} 人入館し，入館料の合計は ${T} 円。`
      : `${A}と ${B}が合わせて ${n} ${u}あり，金額の合計は ${T} 円。`;
    const defs = `${A}を $x$ ${u}，${B}を $y$ ${u}とする。`;
    const e = `【考え方】求めるのは ${A}の${u === '人' ? '人数' : '枚数'}と ${B}の${u === '人' ? '人数' : '枚数'}。それを $x$ ${u}，$y$ ${u}とおく。\n${u === '人' ? '人数' : '枚数'}の合計：$x+y=${n}$\n金額の合計：$${pa}x+${pb}y=${T}$\nよって $${sysS(e1, e2)}$`;
    return { key: story, story, defs, e1, e2, x0, y0, e,
      fillQ: `${story}${defs}\n式：$x+y=\\ana$，$\\ana x+\\ana y=\\ana$`, fillA: seq(n, pa, pb, T),
      pracQ: `${story}${defs}`, a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）` };
  }, () => true);
  /* いつも x（大きいほう）> y，差は 1 以上。父と子は，ほんとうにありそうな年れい */
  const SD = [
    { who: '2 つの数', g: (r) => [r.int(6, 20), r.int(2, 12)],
      f: (s, d) => ({ story: `大小 2 つの数があり，和が ${s}，差が ${d} です。`, defs: '大きいほうの数を $x$，小さいほうの数を $y$ とする。', w: '和：$x+y=' + s + '$\n差：$x-y=' + d + '$' }) },
    { who: '長いほうと短いほうの長さ', g: (r) => [r.int(6, 20), r.int(2, 12)],
      f: (s, d) => ({ story: `長さ ${s} cm のひもを 2 つに切ったところ，長いほうが短いほうより ${d} cm 長くなりました。`, defs: '長いほうを $x$ cm，短いほうを $y$ cm とする。', w: '全体の長さ：$x+y=' + s + '$\n長さの差：$x-y=' + d + '$' }) },
    { who: '父と子の年れい', g: (r) => [r.int(30, 45), r.int(5, 15)],
      f: (s, d) => ({ story: `父と子の年れいの和は ${s} 才，差は ${d} 才です。`, defs: '父を $x$ 才，子を $y$ 才とする。', w: '年れいの和：$x+y=' + s + '$\n年れいの差：$x-y=' + d + '$' }) },
    { who: '兄と弟の年れい', g: (r) => [r.int(9, 16), r.int(5, 12)],
      f: (s, d) => ({ story: `兄と弟の年れいの和は ${s} 才，差は ${d} 才です。`, defs: '兄を $x$ 才，弟を $y$ 才とする。', w: '年れいの和：$x+y=' + s + '$\n年れいの差：$x-y=' + d + '$' }) },
  ];
  const wdSD = (r) => tryUntil(() => {
    const T0 = r.pick(SD), [x0, y0] = T0.g(r);
    chkOk(x0 - y0 >= 1, '差は 1 以上');
    const s = x0 + y0, d = x0 - y0, f = T0.f(s, d), e1 = [1, 1, s], e2 = [1, -1, d];
    chkEq(x0 - y0, d, '');
    const e = `【考え方】求めるのは${T0.who}。それを $x$，$y$ とおく。\n${f.w}\nよって $${sysS(e1, e2)}$`;
    return { key: f.story + s + d, story: f.story, defs: f.defs, e1, e2, x0, y0, e, pracQ: `${f.story}${f.defs}`, a: `$${sysS(e1, e2)}$（上下の式を入れかえてもよい）` };
  }, () => true);
  const BOX2 = '\n式：$\\anaw$，$\\anaw$';
  const wdAns = (z) => seq(eqS(z.e1), eqS(z.e2)) + '（上下の式を入れかえてもよい）';
  const wdItem = (z) => ({ q: z.pracQ + BOX2, a: wdAns(z), e: z.e, sp: 2, pts: 2 });
  const wdItem2 = (z) => ({ q: z.noDefQ + BOX2, a: `$x$：${z.A} 1 ${z.uA}の値段（円），$y$：${z.B} 1 ${z.uB}の値段（円）として，` + wdAns(z) + '（$x$，$y$ を入れかえたときは，文字を入れかえた式でもよい）', e: z.e, sp: 2, pts: 2 });
  /* 文章題は 2 列にして，式を書く欄をひろくとる */
  T({ id: 'kiso2_renri_word', unit: U, sub: SUB, level: 1, kind: 'block', name: '文章題（$x$，$y$ を決めて 2 つの式をつくる）', kw: KW + '文章題 立式 式をつくる',
    gen(r) {
      const draw = mkDraw(['x']);
      const f1 = draw(() => wdCoin(r)), f2 = draw(() => wdPrice(r, { big: true }));
      const p1 = draw(() => wdSD(r)), p3 = draw(() => wdPrice(r, {}), (z) => z.A !== f2.A);
      return { instr: head('文章を読んで，連立方程式をつくりましょう（解かなくてよい）。', '求めるものを $x$，$y$ とおき，等しい関係を 2 つ見つけて，式を 2 つつくる。',
        'えんぴつ 1 本を $x$ 円，ノート 1 冊を $y$ 円とする。2 本と 3 冊で 500 円，4 本と 1 冊で 400 円　→　$\\sys{2x+3y=500}{4x+y=400}$'),
        grid: 2, items: [{ q: f1.fillQ, a: f1.fillA, e: f1.e, sp: 2, pts: 2 }, { q: f2.fillQ, a: f2.fillA, e: f2.e, sp: 2, pts: 2 }, wdItem(p1), wdItem2(p3)] };
    } });

})();
